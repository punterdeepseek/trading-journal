'use client'

import { useEffect, useState } from 'react'
import { Trade } from '@/lib/supabase'
import { groupTradesByDate, getTradesForDate } from '@/lib/calculations'
import { format, startOfMonth, endOfMonth, eachDayOfInterval } from 'date-fns'

interface CalendarViewProps {
    refreshTrigger?: number
    onDayClick?: (date: string, trades: Trade[]) => void
}

export default function CalendarView({ refreshTrigger, onDayClick }: CalendarViewProps) {
    const [trades, setTrades] = useState<Trade[]>([])
    const [tradesByDate, setTradesByDate] = useState<Record<string, number>>({})
    const [currentMonth, setCurrentMonth] = useState(new Date())
    const [loading, setLoading] = useState(true)

    const fetchData = async () => {
        setLoading(true)
        try {
            const response = await fetch('/api/trades', { cache: 'no-store' })
            const data: Trade[] = await response.json()
            setTrades(data)
            const grouped = groupTradesByDate(data)
            setTradesByDate(grouped)
        } catch (error) {
            console.error('Failed to fetch calendar data:', error)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchData()
    }, [refreshTrigger])

    const daysInMonth = eachDayOfInterval({
        start: startOfMonth(currentMonth),
        end: endOfMonth(currentMonth),
    })

    const getIntensity = (pnl: number): number => {
        const abs = Math.abs(pnl)
        if (abs < 50) return 1
        if (abs < 150) return 2
        if (abs < 300) return 3
        return 4
    }

    const previousMonth = () => {
        setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1))
    }

    const nextMonth = () => {
        setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1))
    }

    const handleDayClick = (dateKey: string) => {
        const dayTrades = getTradesForDate(trades, dateKey)
        if (dayTrades.length > 0 && onDayClick) {
            onDayClick(dateKey, dayTrades)
        }
    }

    if (loading) {
        return (
            <div className="chart-card">
                <h2>Calendar View</h2>
                <div className="chart-skeleton" />
            </div>
        )
    }

    return (
        <div className="chart-card">
            <div className="calendar-header">
                <h2>{format(currentMonth, 'MMMM yyyy')}</h2>
                <div className="calendar-nav">
                    <button onClick={previousMonth} className="nav-button">←</button>
                    <button onClick={nextMonth} className="nav-button">→</button>
                </div>
            </div>

            <div className="calendar-grid">
                <div className="calendar-weekdays">
                    {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                        <div key={day} className="weekday">{day}</div>
                    ))}
                </div>

                <div className="calendar-days">
                    {/* Empty cells for days before month starts */}
                    {Array.from({ length: daysInMonth[0].getDay() }).map((_, i) => (
                        <div key={`empty-${i}`} className="calendar-day empty" />
                    ))}

                    {/* Actual days */}
                    {daysInMonth.map(day => {
                        const dateKey = format(day, 'yyyy-MM-dd')
                        const pnl = tradesByDate[dateKey]
                        const hasTrades = pnl !== undefined
                        const isProfit = pnl > 0
                        const intensity = hasTrades ? getIntensity(pnl) : 0

                        return (
                            <div
                                key={dateKey}
                                className={`calendar-day ${hasTrades ? (isProfit ? 'profit' : 'loss') : ''} ${hasTrades ? 'clickable' : ''} intensity-${intensity}`}
                                title={hasTrades ? `${format(day, 'MMM d')}: $${pnl.toFixed(2)}` : undefined}
                                onClick={() => hasTrades && handleDayClick(dateKey)}
                            >
                                <span className="day-number">{format(day, 'd')}</span>
                                {hasTrades && (
                                    <span className="day-pnl">${pnl > 0 ? `+${pnl.toFixed(0)}` : pnl.toFixed(0)}</span>
                                )}
                            </div>
                        )
                    })}
                </div>
            </div>
        </div>
    )
}
