'use client'

import { useEffect, useState } from 'react'
import { Trade } from '@/lib/supabase'
import { groupTradesByHour, groupTradesByDayOfWeek } from '@/lib/calculations'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

interface TimeAnalyticsProps {
    refreshTrigger?: number
}

export default function TimeAnalytics({ refreshTrigger }: TimeAnalyticsProps) {
    const [hourlyData, setHourlyData] = useState<Array<{ hour: string; pnl: number; trades: number }>>([])
    const [dailyData, setDailyData] = useState<Array<{ day: string; pnl: number; winRate: number }>>([])
    const [view, setView] = useState<'hour' | 'day'>('hour')
    const [loading, setLoading] = useState(true)

    const fetchData = async () => {
        setLoading(true)
        try {
            const response = await fetch('/api/trades', { cache: 'no-store' })
            const trades: Trade[] = await response.json()

            const hourly = groupTradesByHour(trades)
            const daily = groupTradesByDayOfWeek(trades)

            const hourlyFormatted = Object.entries(hourly).map(([hour, stats]) => ({
                hour: `${hour}:00`,
                pnl: stats.pnl,
                trades: stats.trades,
            })).sort((a, b) => parseInt(a.hour) - parseInt(b.hour))

            const daysOrder = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
            const dailyFormatted = daysOrder
                .filter(day => daily[day])
                .map(day => ({
                    day,
                    pnl: daily[day].pnl,
                    winRate: daily[day].winRate,
                }))

            setHourlyData(hourlyFormatted)
            setDailyData(dailyFormatted)
        } catch (error) {
            console.error('Failed to fetch time analytics:', error)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchData()
    }, [refreshTrigger])

    if (loading) {
        return (
            <div className="chart-card">
                <h2>Time Analytics</h2>
                <div className="chart-skeleton" />
            </div>
        )
    }

    const currentData = view === 'hour' ? hourlyData : dailyData

    return (
        <div className="chart-card">
            <div className="chart-header">
                <h2>Performance by Time</h2>
                <div className="view-toggle">
                    <button
                        className={`toggle-btn ${view === 'hour' ? 'active' : ''}`}
                        onClick={() => setView('hour')}
                    >
                        By Hour
                    </button>
                    <button
                        className={`toggle-btn ${view === 'day' ? 'active' : ''}`}
                        onClick={() => setView('day')}
                    >
                        By Day
                    </button>
                </div>
            </div>

            {currentData.length === 0 ? (
                <div className="empty-state">
                    <p>Upload trades to see time analytics</p>
                </div>
            ) : (
                <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={currentData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#222" />
                        <XAxis
                            dataKey={view === 'hour' ? 'hour' : 'day'}
                            stroke="#666"
                            style={{ fontSize: '12px' }}
                        />
                        <YAxis
                            stroke="#666"
                            style={{ fontSize: '12px' }}
                            tickFormatter={(value) => `$${value}`}
                        />
                        <Tooltip
                            contentStyle={{
                                backgroundColor: 'rgba(10, 14, 39, 0.95)',
                                border: '1px solid #333',
                                borderRadius: '8px',
                                color: '#fff'
                            }}
                            formatter={(value: number, name: string) => {
                                if (name === 'pnl') return [`$${value.toFixed(2)}`, 'P&L']
                                if (name === 'winRate') return [`${value.toFixed(1)}%`, 'Win Rate']
                                return [value, name]
                            }}
                        />
                        <Bar
                            dataKey="pnl"
                            fill="#00d4ff"
                            radius={[4, 4, 0, 0]}
                        />
                    </BarChart>
                </ResponsiveContainer>
            )}
        </div>
    )
}
