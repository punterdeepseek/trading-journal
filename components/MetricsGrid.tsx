'use client'

import { useEffect, useState } from 'react'
import { Metrics } from '@/lib/calculations'

interface MetricsGridProps {
    refreshTrigger?: number
}

export default function MetricsGrid({ refreshTrigger }: MetricsGridProps) {
    const [metrics, setMetrics] = useState<Metrics | null>(null)
    const [loading, setLoading] = useState(true)
    const [expanded, setExpanded] = useState(false)

    const fetchMetrics = async () => {
        setLoading(true)
        try {
            console.log('Fetching metrics...')
            const response = await fetch('/api/metrics', { cache: 'no-store' })
            const data = await response.json()
            console.log('Metrics received:', data)
            setMetrics(data)
        } catch (error) {
            console.error('Failed to fetch metrics:', error)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchMetrics()
    }, [refreshTrigger])

    if (loading) {
        return (
            <div className="metrics-grid">
                {[1, 2, 3, 4].map(i => (
                    <div key={i} className="metric-card loading">
                        <div className="skeleton" />
                    </div>
                ))}
            </div>
        )
    }

    if (!metrics) return null

    return (
        <>
            <div className="metrics-grid">
                <div className="metric-card">
                    <div className="metric-icon">💰</div>
                    <div className="metric-label">Net P&L</div>
                    <div className={`metric-value ${metrics.totalPnl >= 0 ? 'positive' : 'negative'}`}>
                        ${metrics.totalPnl.toFixed(2)}
                    </div>
                </div>

                <div className="metric-card">
                    <div className="metric-icon">📊</div>
                    <div className="metric-label">Win Rate</div>
                    <div className="metric-value">
                        {metrics.winRate.toFixed(1)}%
                    </div>
                    <div className="progress-bar">
                        <div
                            className="progress-fill"
                            style={{ width: `${Math.min(metrics.winRate, 100)}%` }}
                        />
                    </div>
                </div>

                <div className="metric-card">
                    <div className="metric-icon">⚖️</div>
                    <div className="metric-label">Profit Factor</div>
                    <div className="metric-value">
                        {metrics.profitFactor === 999 ? '∞' : metrics.profitFactor.toFixed(2)}
                    </div>
                </div>

                <div className="metric-card">
                    <div className="metric-icon">🎯</div>
                    <div className="metric-label">Total Trades</div>
                    <div className="metric-value">
                        {metrics.totalTrades}
                    </div>
                </div>

                {/* New Advanced Metrics */}
                <div className="metric-card">
                    <div className="metric-icon">📉</div>
                    <div className="metric-label">Max Drawdown</div>
                    <div className="metric-value negative">
                        ${metrics.maxDrawdown.toFixed(2)}
                    </div>
                </div>

                <div className="metric-card">
                    <div className="metric-icon">📈</div>
                    <div className="metric-label">Sharpe Ratio</div>
                    <div className="metric-value">
                        {metrics.sharpeRatio.toFixed(2)}
                    </div>
                    <div className="metric-hint">
                        {metrics.sharpeRatio > 1 ? 'Excellent' : metrics.sharpeRatio > 0.5 ? 'Good' : 'Needs Improvement'}
                    </div>
                </div>

                <div className="metric-card">
                    <div className="metric-icon">💵</div>
                    <div className="metric-label">Expectancy</div>
                    <div className={`metric-value ${metrics.expectancy >= 0 ? 'positive' : 'negative'}`}>
                        ${metrics.expectancy.toFixed(2)}
                    </div>
                    <div className="metric-hint">Per Trade</div>
                </div>

                <div className="metric-card">
                    <div className="metric-icon">🔥</div>
                    <div className="metric-label">Win Streak</div>
                    <div className="metric-value">
                        {metrics.winStreak}
                    </div>
                    <div className="metric-hint">Max: {metrics.winStreak} | Loss: {metrics.lossStreak}</div>
                </div>
            </div>

            {/* Expandable Details */}
            <div className="metrics-details">
                <button
                    className="expand-button"
                    onClick={() => setExpanded(!expanded)}
                >
                    {expanded ? '▼ Hide Details' : '▶ Show More Details'}
                </button>

                {expanded && (
                    <div className="expanded-metrics">
                        <div className="metric-row">
                            <span className="metric-label">Average Win</span>
                            <span className="metric-value positive">${metrics.avgWin.toFixed(2)}</span>
                        </div>
                        <div className="metric-row">
                            <span className="metric-label">Average Loss</span>
                            <span className="metric-value negative">${metrics.avgLoss.toFixed(2)}</span>
                        </div>
                        <div className="metric-row">
                            <span className="metric-label">Largest Win</span>
                            <span className="metric-value positive">${metrics.largestWin.toFixed(2)}</span>
                        </div>
                        <div className="metric-row">
                            <span className="metric-label">Largest Loss</span>
                            <span className="metric-value negative">${metrics.largestLoss.toFixed(2)}</span>
                        </div>
                        <div className="metric-row">
                            <span className="metric-label">Avg Win / Avg Loss Ratio</span>
                            <span className="metric-value">
                                {metrics.avgLoss > 0 ? (metrics.avgWin / metrics.avgLoss).toFixed(2) : 'N/A'}
                            </span>
                        </div>
                    </div>
                )}
            </div>
        </>
    )
}
