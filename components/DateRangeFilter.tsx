'use client'

import { useState } from 'react'

interface DateRangeFilterProps {
    onFilterChange: (startDate: Date | null, endDate: Date | null) => void
}

export default function DateRangeFilter({ onFilterChange }: DateRangeFilterProps) {
    const [startDate, setStartDate] = useState<string>('')
    const [endDate, setEndDate] = useState<string>('')

    const handleQuickFilter = (days: number | null) => {
        if (days === null) {
            // All time
            setStartDate('')
            setEndDate('')
            onFilterChange(null, null)
        } else {
            const end = new Date()
            const start = new Date()
            start.setDate(start.getDate() - days)

            setStartDate(start.toISOString().split('T')[0])
            setEndDate(end.toISOString().split('T')[0])
            onFilterChange(start, end)
        }
    }

    const handleApply = () => {
        const start = startDate ? new Date(startDate) : null
        const end = endDate ? new Date(endDate) : null
        onFilterChange(start, end)
    }

    const handleReset = () => {
        setStartDate('')
        setEndDate('')
        onFilterChange(null, null)
    }

    return (
        <div className="date-range-filter">
            <div className="quick-filters">
                <button onClick={() => handleQuickFilter(1)} className="quick-filter-btn">
                    Today
                </button>
                <button onClick={() => handleQuickFilter(7)} className="quick-filter-btn">
                    Last 7 Days
                </button>
                <button onClick={() => handleQuickFilter(30)} className="quick-filter-btn">
                    Last 30 Days
                </button>
                <button onClick={() => handleQuickFilter(90)} className="quick-filter-btn">
                    Last 90 Days
                </button>
                <button onClick={() => handleQuickFilter(null)} className="quick-filter-btn">
                    All Time
                </button>
            </div>

            <div className="custom-range">
                <div className="date-input-group">
                    <label htmlFor="start-date">From</label>
                    <input
                        id="start-date"
                        type="date"
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                        className="date-input"
                    />
                </div>
                <div className="date-input-group">
                    <label htmlFor="end-date">To</label>
                    <input
                        id="end-date"
                        type="date"
                        value={endDate}
                        onChange={(e) => setEndDate(e.target.value)}
                        className="date-input"
                    />
                </div>
                <button onClick={handleApply} className="apply-btn">
                    Apply
                </button>
                {(startDate || endDate) && (
                    <button onClick={handleReset} className="reset-btn">
                        Reset
                    </button>
                )}
            </div>
        </div>
    )
}
