'use client'

import { useState, useEffect } from 'react'
import Sidebar from '@/components/Sidebar'
import QuickStatsBar from '@/components/QuickStatsBar'
import MetricsGrid from '@/components/MetricsGrid'
import EquityCurve from '@/components/EquityCurve'
import DrawdownChart from '@/components/DrawdownChart'
import CalendarView from '@/components/CalendarView'
import TimeAnalytics from '@/components/TimeAnalytics'
import PnLDistribution from '@/components/PnLDistribution'
import TradeTable from '@/components/TradeTable'
import DateRangeFilter from '@/components/DateRangeFilter'
import TradeDetailsModal from '@/components/TradeDetailsModal'
import DayDetailsModal from '@/components/DayDetailsModal'
import SymbolBreakdown from '@/components/SymbolBreakdown'
import { Trade } from '@/lib/supabase'
import { filterTradesByDateRange } from '@/lib/calculations'

export default function Home() {
    const [refreshKey, setRefreshKey] = useState(0)
    const [allTrades, setAllTrades] = useState<Trade[]>([])
    const [filteredTrades, setFilteredTrades] = useState<Trade[]>([])
    const [loading, setLoading] = useState(true)

    const [selectedTrade, setSelectedTrade] = useState<Trade | null>(null)
    const [selectedDay, setSelectedDay] = useState<{ date: string; trades: Trade[] } | null>(null)

    const fetchTrades = async () => {
        setLoading(true)
        try {
            const response = await fetch('/api/trades', { cache: 'no-store' })
            const data = await response.json()
            setAllTrades(data)
            setFilteredTrades(data)
        } catch (error) {
            console.error('Failed to fetch trades:', error)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchTrades()
    }, [refreshKey])

    const handleUploadComplete = () => {
        console.log('Upload complete, refreshing...')
        setRefreshKey(prev => prev + 1)
    }

    const handleDateFilter = (startDate: Date | null, endDate: Date | null) => {
        const filtered = filterTradesByDateRange(allTrades, startDate, endDate)
        setFilteredTrades(filtered)
    }

    const handleDayClick = (date: string, trades: Trade[]) => {
        setSelectedDay({ date, trades })
    }

    return (
        <div className="app-container">
            {/* Sidebar */}
            <Sidebar
                onUploadComplete={handleUploadComplete}
                onDateFilter={handleDateFilter}
            />

            {/* Main Content */}
            <main className="main-content">
                {/* Quick Stats Bar */}
                <QuickStatsBar />

                {/* Dashboard Grid */}
                <div className="dashboard-grid">
                    {/* Metrics Section */}
                    <section className="metrics-section">
                        <MetricsGrid refreshTrigger={refreshKey} />
                    </section>

                    {/* Charts Row 1: Equity + Drawdown */}
                    <section className="charts-row">
                        <EquityCurve refreshTrigger={refreshKey} />
                        <DrawdownChart refreshTrigger={refreshKey} />
                    </section>

                    {/* Charts Row 2: Time Analytics + Distribution */}
                    <section className="charts-row">
                        <TimeAnalytics refreshTrigger={refreshKey} />
                        <PnLDistribution refreshTrigger={refreshKey} />
                    </section>

                    {/* Performance Breakdown */}
                    {!loading && filteredTrades.length > 0 && (
                        <>
                            <section className="breakdown-section">
                                <SymbolBreakdown trades={filteredTrades} />
                            </section>

                            <section className="breakdown-section">
                                <CalendarView refreshTrigger={refreshKey} onDayClick={handleDayClick} />
                            </section>
                        </>
                    )}

                    {/*Trade Journal */}
                    {!loading && filteredTrades.length > 0 && (
                        <section className="journal-section">
                            <TradeTable
                                trades={filteredTrades}
                                onTradeClick={setSelectedTrade}
                            />
                        </section>
                    )}
                </div>
            </main>

            {/* Modals */}
            <TradeDetailsModal
                trade={selectedTrade}
                onClose={() => setSelectedTrade(null)}
            />
            <DayDetailsModal
                date={selectedDay?.date || null}
                trades={selectedDay?.trades || []}
                onClose={() => setSelectedDay(null)}
                onTradeClick={setSelectedTrade}
            />
        </div>
    )
}
