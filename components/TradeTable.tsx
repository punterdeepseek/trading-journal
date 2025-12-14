'use client'

import { Trade } from '@/lib/supabase'
import { format } from 'date-fns'
import { useState } from 'react'

interface TradeTableProps {
    trades: Trade[]
    onTradeClick?: (trade: Trade) => void
}

export default function TradeTable({ trades, onTradeClick }: TradeTableProps) {
    const [sortColumn, setSortColumn] = useState<keyof Trade>('exit_time')
    const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc')
    const [filterSymbol, setFilterSymbol] = useState<string>('all')
    const [filterDirection, setFilterDirection] = useState<string>('all')

    // Get unique symbols
    const symbols = Array.from(new Set(trades.map(t => t.symbol).filter(Boolean))) as string[]

    // Sort trades
    const sorted = [...trades].sort((a, b) => {
        const aVal = a[sortColumn]
        const bVal = b[sortColumn]

        if (aVal === undefined || aVal === null) return 1
        if (bVal === undefined || bVal === null) return -1

        if (aVal < bVal) return sortDirection === 'asc' ? -1 : 1
        if (aVal > bVal) return sortDirection === 'asc' ? 1 : -1
        return 0
    })

    // Filter trades
    const filtered = sorted.filter(trade => {
        if (filterSymbol !== 'all' && trade.symbol !== filterSymbol) return false
        if (filterDirection !== 'all' && trade.direction !== filterDirection) return false
        return true
    })

    const handleSort = (column: keyof Trade) => {
        if (sortColumn === column) {
            setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc')
        } else {
            setSortColumn(column)
            setSortDirection('desc')
        }
    }

    const formatDuration = (entry: string, exit: string) => {
        const diff = new Date(exit).getTime() - new Date(entry).getTime()
        const minutes = Math.floor(diff / 60000)
        const seconds = Math.floor((diff % 60000) / 1000)
        return `${minutes}m ${seconds}s`
    }

    return (
        <div className="trade-table-container">
            <div className="table-header">
                <h2>Trade History</h2>
                <div className="table-filters">
                    <select value={filterSymbol} onChange={(e) => setFilterSymbol(e.target.value)} className="filter-select">
                        <option value="all">All Symbols</option>
                        {symbols.map(symbol => (
                            <option key={symbol} value={symbol}>{symbol}</option>
                        ))}
                    </select>
                    <select value={filterDirection} onChange={(e) => setFilterDirection(e.target.value)} className="filter-select">
                        <option value="all">All Directions</option>
                        <option value="LONG">LONG</option>
                        <option value="SHORT">SHORT</option>
                    </select>
                </div>
            </div>

            <div className="table-wrapper">
                <table className="trade-table">
                    <thead>
                        <tr>
                            <th onClick={() => handleSort('exit_time')}>
                                Date/Time {sortColumn === 'exit_time' && (sortDirection === 'asc' ? '↑' : '↓')}
                            </th>
                            <th onClick={() => handleSort('symbol')}>
                                Symbol {sortColumn === 'symbol' && (sortDirection === 'asc' ? '↑' : '↓')}
                            </th>
                            <th onClick={() => handleSort('direction')}>
                                Direction {sortColumn === 'direction' && (sortDirection === 'asc' ? '↑' : '↓')}
                            </th>
                            <th onClick={() => handleSort('entry_price')}>
                                Entry {sortColumn === 'entry_price' && (sortDirection === 'asc' ? '↑' : '↓')}
                            </th>
                            <th onClick={() => handleSort('exit_price')}>
                                Exit {sortColumn === 'exit_price' && (sortDirection === 'asc' ? '↑' : '↓')}
                            </th>
                            <th>Duration</th>
                            <th onClick={() => handleSort('net_pnl')}>
                                P&L {sortColumn === 'net_pnl' && (sortDirection === 'asc' ? '↑' : '↓')}
                            </th>
                            <th>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filtered.length === 0 ? (
                            <tr>
                                <td colSpan={8} className="empty-table">No trades found</td>
                            </tr>
                        ) : (
                            filtered.map((trade) => (
                                <tr key={trade.id} className="trade-row">
                                    <td className="date-cell">
                                        {format(new Date(trade.exit_time), 'MM/dd/yy HH:mm')}
                                    </td>
                                    <td className="symbol-cell">
                                        {trade.symbol || '-'}
                                    </td>
                                    <td className="direction-cell">
                                        <span className={`direction-badge ${trade.direction.toLowerCase()}`}>
                                            {trade.direction}
                                        </span>
                                    </td>
                                    <td className="price-cell">${trade.entry_price.toFixed(2)}</td>
                                    <td className="price-cell">${trade.exit_price.toFixed(2)}</td>
                                    <td className="duration-cell">
                                        {formatDuration(trade.entry_time, trade.exit_time)}
                                    </td>
                                    <td className={`pnl-cell ${trade.net_pnl >= 0 ? 'positive' : 'negative'}`}>
                                        {trade.net_pnl >= 0 ? '+' : ''}${trade.net_pnl.toFixed(2)}
                                    </td>
                                    <td className="action-cell">
                                        <button
                                            className="view-button"
                                            onClick={() => onTradeClick?.(trade)}
                                            aria-label="View trade details"
                                        >
                                            👁️
                                        </button>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            <div className="table-footer">
                Showing {filtered.length} of {trades.length} trades
            </div>
        </div>
    )
}
