'use client'

import { useEffect, useState } from 'react'
import { Trade } from '@/lib/supabase'
import { calculatePnLDistribution } from '@/lib/calculations'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts'

interface PnLDistributionProps {
    refreshTrigger?: number
}

export default function PnLDistribution({ refreshTrigger }: PnLDistributionProps) {
    const [data, setData] = useState<Array<{ range: string; count: number }>>([])
    const [loading, setLoading] = useState(true)

    const fetchData = async () => {
        setLoading(true)
        try {
            const response = await fetch('/api/trades', { cache: 'no-store' })
            const trades: Trade[] = await response.json()
            const distribution = calculatePnLDistribution(trades, 50)
            setData(distribution)
        } catch (error) {
            console.error('Failed to fetch P&L distribution:', error)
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
                <h2>P&L Distribution</h2>
                <div className="chart-skeleton" />
            </div>
        )
    }

    if (data.length === 0) {
        return (
            <div className="chart-card">
                <h2>P&L Distribution</h2>
                <div className="empty-state">
                    <p>Upload trades to see distribution</p>
                </div>
            </div>
        )
    }

    return (
        <div className="chart-card">
            <h2>Win/Loss Distribution</h2>
            <p className="chart-subtitle">Shows how your wins and losses are distributed</p>

            <ResponsiveContainer width="100%" height={300}>
                <BarChart data={data}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#222" />
                    <XAxis
                        dataKey="range"
                        stroke="#666"
                        style={{ fontSize: '10px' }}
                        angle={-45}
                        textAnchor="end"
                        height={80}
                    />
                    <YAxis
                        stroke="#666"
                        style={{ fontSize: '12px' }}
                        label={{ value: 'Trade Count', angle: -90, position: 'insideLeft', style: { fill: '#666' } }}
                    />
                    <Tooltip
                        contentStyle={{
                            backgroundColor: 'rgba(10, 14, 39, 0.95)',
                            border: '1px solid #333',
                            borderRadius: '8px',
                            color: '#fff'
                        }}
                        formatter={(value: number) => [value, 'Trades']}
                    />
                    <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                        {data.map((entry, index) => {
                            const isNegative = entry.range.startsWith('-')
                            return <Cell key={`cell-${index}`} fill={isNegative ? '#f6465d' : '#0ecb81'} />
                        })}
                    </Bar>
                </BarChart>
            </ResponsiveContainer>
        </div>
    )
}
