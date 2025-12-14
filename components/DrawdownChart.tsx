'use client'

import { useEffect, useState } from 'react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart } from 'recharts'
import { Trade } from '@/lib/supabase'
import { calculateDrawdownSeries } from '@/lib/calculations'
import { format } from 'date-fns'

interface DrawdownChartProps {
    refreshTrigger?: number
}

export default function DrawdownChart({ refreshTrigger }: DrawdownChartProps) {
    const [data, setData] = useState<Array<{ date: string; drawdown: number; drawdownPercent: number }>>([])
    const [loading, setLoading] = useState(true)

    const fetchData = async () => {
        setLoading(true)
        try {
            const response = await fetch('/api/trades', { cache: 'no-store' })
            const trades: Trade[] = await response.json()
            const ddData = calculateDrawdownSeries(trades)

            const formatted = ddData.map(point => ({
                date: format(new Date(point.date), 'MM/dd'),
                drawdown: -point.drawdown, // Negative for chart display
                drawdownPercent: -point.drawdownPercent,
            }))

            setData(formatted)
        } catch (error) {
            console.error('Failed to fetch drawdown data:', error)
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
                <h2>Drawdown</h2>
                <div className="chart-skeleton" />
            </div>
        )
    }

    if (data.length === 0) {
        return (
            <div className="chart-card">
                <h2>Drawdown</h2>
                <div className="empty-state">
                    <p>Upload trades to see drawdown chart</p>
                </div>
            </div>
        )
    }

    return (
        <div className="chart-card">
            <h2>Drawdown Analysis</h2>
            <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={data}>
                    <defs>
                        <linearGradient id="colorDD" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#f6465d" stopOpacity={0.3} />
                            <stop offset="95%" stopColor="#f6465d" stopOpacity={0} />
                        </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#222" />
                    <XAxis
                        dataKey="date"
                        stroke="#666"
                        style={{ fontSize: '12px' }}
                    />
                    <YAxis
                        stroke="#666"
                        style={{ fontSize: '12px' }}
                        tickFormatter={(value) => `${value.toFixed(0)}%`}
                    />
                    <Tooltip
                        contentStyle={{
                            backgroundColor: 'rgba(10, 14, 39, 0.95)',
                            border: '1px solid #333',
                            borderRadius: '8px',
                            color: '#fff'
                        }}
                        formatter={(value: number) => [`${value.toFixed(2)}%`, 'Drawdown']}
                    />
                    <Area
                        type="monotone"
                        dataKey="drawdownPercent"
                        stroke="#f6465d"
                        strokeWidth={2}
                        fill="url(#colorDD)"
                    />
                </AreaChart>
            </ResponsiveContainer>
        </div>
    )
}
