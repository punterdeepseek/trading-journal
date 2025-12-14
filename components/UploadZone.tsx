'use client'

import { useState, useCallback } from 'react'

interface UploadZoneProps {
    onUploadComplete: () => void
    compact?: boolean
}

export default function UploadZone({ onUploadComplete, compact = false }: UploadZoneProps) {
    const [isDragging, setIsDragging] = useState(false)
    const [isUploading, setIsUploading] = useState(false)
    const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

    const uploadFile = useCallback(async (file: File) => {
        setIsUploading(true)
        setMessage(null)

        try {
            const formData = new FormData()
            formData.append('file', file)

            const response = await fetch('/api/upload', {
                method: 'POST',
                body: formData,
            })

            const result = await response.json()

            if (!response.ok) {
                throw new Error(result.error || 'Upload failed')
            }

            setMessage({
                type: 'success',
                text: `✓ Uploaded ${result.uploaded} new trades (${result.duplicates} duplicates skipped)`,
            })

            onUploadComplete()
        } catch (error) {
            setMessage({
                type: 'error',
                text: error instanceof Error ? error.message : 'Upload failed',
            })
        } finally {
            setIsUploading(false)
        }
    }, [onUploadComplete])

    const handleDragOver = useCallback((e: React.DragEvent) => {
        e.preventDefault()
        setIsDragging(true)
    }, [])

    const handleDragLeave = useCallback((e: React.DragEvent) => {
        e.preventDefault()
        setIsDragging(false)
    }, [])

    const handleDrop = useCallback(async (e: React.DragEvent) => {
        e.preventDefault()
        setIsDragging(false)

        const files = Array.from(e.dataTransfer.files)
        const pdfFile = files.find(file => file.type === 'application/pdf')

        if (!pdfFile) {
            setMessage({ type: 'error', text: 'Please drop a PDF file' })
            return
        }

        await uploadFile(pdfFile)
    }, [uploadFile])

    const handleFileInput = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (file) {
            await uploadFile(file)
        }
    }, [uploadFile])

    return (
        <div className="upload-zone-container">
            <div
                className={`upload-zone ${isDragging ? 'dragging' : ''} ${isUploading ? 'uploading' : ''}`}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
            >
                <input
                    type="file"
                    id="file-input"
                    accept=".pdf"
                    onChange={handleFileInput}
                    style={{ display: 'none' }}
                />

                <div className="upload-icon">
                    {isUploading ? (
                        <div className="spinner" />
                    ) : (
                        <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                        </svg>
                    )}
                </div>

                <h3>{isUploading ? 'Uploading...' : 'Drop PDF Here'}</h3>
                <p>Drag and drop your Tradovate Performance Report</p>

                <label htmlFor="file-input" className="upload-button">
                    Or Click to Browse
                </label>
            </div>

            {message && (
                <div className={`message ${message.type}`}>
                    {message.text}
                </div>
            )}
        </div>
    )
}
