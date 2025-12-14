'use client'

import { useEffect, useState } from 'react'

interface QuickStats {
    todayPnl: number
    todayTrades: number
    todayWinRate: number
    currentStreak: number
    streakType: 'win' | 'loss' | 'none'
}

export default function QuickStatsBar() {
    const [stats, setStats] = useState<QuickStats>({
        todayPnl: 0,
        todayTrades: 0,
        todayWinRate: 0,
        currentStreak: 0,
        streakType: 'none',
    })

    useEffect(() => {
        fetchStats()
    }, [])

    const fetchStats = async () => {
        try {
            const response = await fetch('/api/trades', { cache: 'no-store' })
            const trades = await response.json()

            const today = new Date().toISOString().split('T')[0]
            const todayTrades = trades.filter((t: any) => t.trade_date === today)

            const todayPnl = todayTrades.reduce((sum: number, t: any) => sum + t.net_pnl, 0)
            const wins = todayTrades.filter((t: any) => t.net_pnl > 0).length
            const todayWinRate = todayTrades.length > 0 ? (wins / todayTrades.length) * 100 : 0

            // Calculate current streak
            const sorted = trades.sort((a: any, b: any) =>
                new Date(b.exit_time).getTime() - new Date(a.exit_time).getTime()
            )

            let currentStreak = 0
            let streakType: 'win' | 'loss' | 'none' = 'none'

            for (const trade of sorted) {
                if (currentStreak === 0) {
                    currentStreak = 1
                    streakType = trade.net_pnl > 0 ? 'win' : 'loss'
                } else if ((streakType === 'win' && trade.net_pnl > 0) || (streakType === 'loss' && trade.net_pnl < 0)) {
                    currentStreak++
                } else {
                    break
                }
            }

            setStats({
                todayPnl,
                todayTrades: todayTrades.length,
                todayWinRate,
                currentStreak,
                streakType,
            })
        } catch (error) {
            console.error('Failed to fetch stats:', error)
        }
    }

    return (
        <div className="quick-stats-bar">
            <div className="stats-section">
                <div className="stat-item">
                    <span className="stat-label">Today&apos;s P&L</span>
                    <span className={`stat-value ${stats.todayPnl >= 0 ? 'positive' : 'negative'}`}>
                        {stats.todayPnl >= 0 ? '+' : ''}${stats.todayPnl.toFixed(2)}
                    </span>
                </div>

                <div className="stat-divider" />

                <div className="stat-item">
                    <span className="stat-label">Trades Today</span>
                    <span className="stat-value">{stats.todayTrades}</span>
                </div>

                <div className="stat-divider" />

                <div className="stat-item">
                    <span className="stat-label">Win Rate Today</span>
                    <span className="stat-value">{stats.todayWinRate.toFixed(0)}%</span>
                </div>

                <div className="stat-divider" />

                <div className="stat-item">
                    <span className="stat-label">Current Streak</span>
                    <span className={`stat-value ${stats.streakType === 'win' ? 'positive' : stats.streakType === 'loss' ? 'negative' : ''}`}>
                        {stats.currentStreak > 0 ? `${stats.currentStreak}${stats.streakType === 'win' ? 'W' : 'L'}` : '-'}
                    </span>
                </div>
            </div>

            <div className="stats-actions">
                <div className="live-indicator">
                    <span className="pulse" />
                    <span>Live</span>
                </div>
            </div>
        </div>
    )
}
