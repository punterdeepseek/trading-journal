'use client'

import { useState } from 'react'
import UploadZone from './UploadZone'
import DateRangeFilter from './DateRangeFilter'

interface SidebarProps {
    onUploadComplete: () => void
    onDateFilter: (startDate: Date | null, endDate: Date | null) => void
}

export default function Sidebar({ onUploadComplete, onDateFilter }: SidebarProps) {
    const [collapsed, setCollapsed] = useState(false)

    return (
        <>
            <aside className={`sidebar ${collapsed ? 'collapsed' : ''}`}>
                <button className="collapse-button" onClick={() => setCollapsed(!collapsed)}>
                    {collapsed ? '→' : '←'}
                </button>

                {!collapsed && (
                    <div className="sidebar-content">
                        <div className="sidebar-section">
                            <h3 className="sidebar-title">📤 Upload Data</h3>
                            <UploadZone onUploadComplete={onUploadComplete} compact />
                        </div>

                        <div className="sidebar-section">
                            <h3 className="sidebar-title">📅 Date Range</h3>
                            <DateRangeFilter onFilterChange={onDateFilter} />
                        </div>

                        <div className="sidebar-section">
                            <h3 className="sidebar-title">⚙️ Settings</h3>
                            <button
                                className="sidebar-button"
                                onClick={() => window.open('/api/export-csv', '_blank')}
                            >
                                Export CSV
                            </button>
                            <button className="sidebar-button" disabled style={{ opacity: 0.5, cursor: 'not-allowed' }}>
                                Clear All Data
                            </button>
                        </div>

                        <div className="sidebar-footer">
                            <p className="sidebar-version">Trading Journal v2.0</p>
                            <p className="sidebar-credit">Institutional Edition</p>
                        </div>
                    </div>
                )}
            </aside>

            {/* Mobile overlay */}
            <div className={`sidebar-overlay ${collapsed ? '' : 'active'}`} onClick={() => setCollapsed(true)} />
        </>
    )
}
