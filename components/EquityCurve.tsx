'use client'

import { useEffect, useState } from 'react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart } from 'recharts'
import { Trade } from '@/lib/supabase'
import { calculateCumulativePnl } from '@/lib/calculations'
import { format } from 'date-fns'

interface EquityCurveProps {
    refreshTrigger?: number
}

export default function EquityCurve({ refreshTrigger }: EquityCurveProps) {
    const [data, setData] = useState<Array<{ date: string; cumulative: number }>>([])
    const [loading, setLoading] = useState(true)

    const fetchData = async () => {
        setLoading(true)
        try {
            const response = await fetch('/api/trades', { cache: 'no-store' })
            const trades: Trade[] = await response.json()
            const curveData = calculateCumulativePnl(trades)

            // Format dates for display
            const formatted = curveData.map(point => ({
                date: format(new Date(point.date), 'MM/dd'),
                cumulative: point.cumulative,
            }))

            setData(formatted)
        } catch (error) {
            console.error('Failed to fetch equity curve data:', error)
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
                <h2>Equity Curve</h2>
                <div className="chart-skeleton" />
            </div>
        )
    }

    if (data.length === 0) {
        return (
            <div className="chart-card">
                <h2>Equity Curve</h2>
                <div className="empty-state">
                    <p>Upload your first PDF to see your equity curve</p>
                </div>
            </div>
        )
    }

    return (
        <div className="chart-card">
            <h2>Equity Curve</h2>
            <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={data}>
                    <defs>
                        <linearGradient id="colorPnl" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#00d4ff" stopOpacity={0.3} />
                            <stop offset="95%" stopColor="#00d4ff" stopOpacity={0} />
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
                        tickFormatter={(value) => `$${value}`}
                    />
                    <Tooltip
                        contentStyle={{
                            backgroundColor: 'rgba(10, 14, 39, 0.95)',
                            border: '1px solid #333',
                            borderRadius: '8px',
                            color: '#fff'
                        }}
                        formatter={(value: number) => [`$${value.toFixed(2)}`, 'P&L']}
                    />
                    <Area
                        type="monotone"
                        dataKey="cumulative"
                        stroke="#00d4ff"
                        strokeWidth={2}
                        fill="url(#colorPnl)"
                    />
                </AreaChart>
            </ResponsiveContainer>
        </div>
    )
}
