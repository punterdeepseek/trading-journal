'use client'

import { Trade } from '@/lib/supabase'
import { useMemo } from 'react'
import { normalizeSymbol } from '@/lib/symbol-utils'

interface SymbolBreakdownProps {
    trades: Trade[]
}

interface SymbolStats {
    symbol: string
    contracts: string[]
    trades: number
    winRate: number
    netPnl: number
    avgWin: number
    avgLoss: number
    largestWin: number
    largestLoss: number
}

export default function SymbolBreakdown({ trades }: SymbolBreakdownProps) {
    const symbolStats = useMemo(() => {
        const grouped = trades.reduce((acc, trade) => {
            const baseSymbol = normalizeSymbol(trade.symbol || 'Unknown')
            if (!acc[baseSymbol]) {
                acc[baseSymbol] = {
                    trades: [],
                    contracts: new Set<string>()
                }
            }
            acc[baseSymbol].trades.push(trade)
            if (trade.symbol) {
                acc[baseSymbol].contracts.add(trade.symbol)
            }
            return acc
        }, {} as Record<string, { trades: Trade[]; contracts: Set<string> }>)

        return Object.entries(grouped).map(([symbol, data]) => {
            const symbolTrades = data.trades
            const wins = symbolTrades.filter(t => t.net_pnl > 0)
            const losses = symbolTrades.filter(t => t.net_pnl < 0)

            const winRate = symbolTrades.length > 0 ? (wins.length / symbolTrades.length) * 100 : 0
            const netPnl = symbolTrades.reduce((sum, t) => sum + t.net_pnl, 0)
            const avgWin = wins.length > 0 ? wins.reduce((sum, t) => sum + t.net_pnl, 0) / wins.length : 0
            const avgLoss = losses.length > 0 ? Math.abs(losses.reduce((sum, t) => sum + t.net_pnl, 0) / losses.length) : 0
            const largestWin = wins.length > 0 ? Math.max(...wins.map(t => t.net_pnl)) : 0
            const largestLoss = losses.length > 0 ? Math.abs(Math.min(...losses.map(t => t.net_pnl))) : 0

            return {
                symbol,
                contracts: Array.from(data.contracts),
                trades: symbolTrades.length,
                winRate,
                netPnl,
                avgWin,
                avgLoss,
                largestWin,
                largestLoss,
            }
        }).sort((a, b) => b.netPnl - a.netPnl) // Sort by net P&L descending
    }, [trades])

    if (symbolStats.length === 0) {
        return (
            <div className="chart-card">
                <h2>Performance by Symbol</h2>
                <div className="empty-state">
                    <p>Upload trades to see performance by symbol</p>
                </div>
            </div>
        )
    }

    return (
        <div className="chart-card">
            <h2>Performance by Symbol</h2>

            <div className="symbol-breakdown-grid">
                {symbolStats.map((stat) => (
                    <div key={stat.symbol} className="symbol-card">
                        <div className="symbol-header">
                            <h3>{stat.symbol}</h3>
                            <span className={`symbol-pnl ${stat.netPnl >= 0 ? 'positive' : 'negative'}`}>
                                {stat.netPnl >= 0 ? '+' : ''}${stat.netPnl.toFixed(2)}
                            </span>
                        </div>

                        <div className="symbol-stats">
                            <div className="stat-item">
                                <span className="stat-label">Trades</span>
                                <span className="stat-value">{stat.trades}</span>
                            </div>
                            <div className="stat-item">
                                <span className="stat-label">Win Rate</span>
                                <span className="stat-value">{stat.winRate.toFixed(1)}%</span>
                            </div>
                            <div className="stat-item">
                                <span className="stat-label">Avg Win</span>
                                <span className="stat-value positive">${stat.avgWin.toFixed(2)}</span>
                            </div>
                            <div className="stat-item">
                                <span className="stat-label">Avg Loss</span>
                                <span className="stat-value negative">${stat.avgLoss.toFixed(2)}</span>
                            </div>
                            <div className="stat-item">
                                <span className="stat-label">Best Trade</span>
                                <span className="stat-value positive">${stat.largestWin.toFixed(2)}</span>
                            </div>
                            <div className="stat-item">
                                <span className="stat-label">Worst Trade</span>
                                <span className="stat-value negative">${stat.largestLoss.toFixed(2)}</span>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}
