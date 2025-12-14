import { Trade } from './supabase'

export interface Metrics {
    totalPnl: number
    winRate: number
    profitFactor: number
    totalTrades: number
    maxDrawdown: number
    maxDrawdownPercent: number
    sharpeRatio: number
    sortinoRatio: number
    calmarRatio: number
    avgWin: number
    avgLoss: number
    largestWin: number
    largestLoss: number
    winStreak: number
    lossStreak: number
    expectancy: number
    recoveryFactor: number
    avgTradeDuration: number
    bestHour: string
    bestDay: string
}

/**
 * Calculate comprehensive trading metrics
 */
export function calculateMetrics(trades: Trade[]): Metrics {
    if (trades.length === 0) {
        return {
            totalPnl: 0, winRate: 0, profitFactor: 0, totalTrades: 0,
            maxDrawdown: 0, maxDrawdownPercent: 0, sharpeRatio: 0,
            sortinoRatio: 0, calmarRatio: 0, avgWin: 0, avgLoss: 0,
            largestWin: 0, largestLoss: 0, winStreak: 0, lossStreak: 0,
            expectancy: 0, recoveryFactor: 0, avgTradeDuration: 0,
            bestHour: '-', bestDay: '-',
        }
    }

    const sorted = [...trades].sort((a, b) =>
        new Date(a.exit_time).getTime() - new Date(b.exit_time).getTime()
    )

    const totalPnl = sorted.reduce((sum, t) => sum + t.net_pnl, 0)
    const wins = sorted.filter(t => t.net_pnl > 0)
    const losses = sorted.filter(t => t.net_pnl < 0)

    const winRate = (wins.length / sorted.length) * 100
    const grossProfit = wins.reduce((sum, t) => sum + t.net_pnl, 0)
    const grossLoss = Math.abs(losses.reduce((sum, t) => sum + t.net_pnl, 0))
    const profitFactor = grossLoss === 0 ? (grossProfit > 0 ? 999 : 0) : grossProfit / grossLoss

    const avgWin = wins.length > 0 ? grossProfit / wins.length : 0
    const avgLoss = losses.length > 0 ? grossLoss / losses.length : 0
    const largestWin = wins.length > 0 ? Math.max(...wins.map(t => t.net_pnl)) : 0
    const largestLoss = losses.length > 0 ? Math.abs(Math.min(...losses.map(t => t.net_pnl))) : 0

    const { maxDrawdown, maxDrawdownPercent } = calculateDrawdown(sorted)
    const sharpeRatio = calculateSharpeRatio(sorted)
    const sortinoRatio = calculateSortinoRatio(sorted)
    const calmarRatio = totalPnl > 0 && maxDrawdown > 0 ? (totalPnl / maxDrawdown) : 0
    const { winStreak, lossStreak } = calculateStreaks(sorted)
    const expectancy = (winRate / 100) * avgWin - ((100 - winRate) / 100) * avgLoss
    const recoveryFactor = maxDrawdown > 0 ? totalPnl / maxDrawdown : 0
    const avgTradeDuration = calculateAvgDuration(sorted)
    const bestHour = getBestHour(sorted)
    const bestDay = getBestDay(sorted)

    return {
        totalPnl, winRate, profitFactor, totalTrades: sorted.length,
        maxDrawdown, maxDrawdownPercent, sharpeRatio, sortinoRatio, calmarRatio,
        avgWin, avgLoss, largestWin, largestLoss, winStreak, lossStreak,
        expectancy, recoveryFactor, avgTradeDuration, bestHour, bestDay,
    }
}

/**
 * Calculate drawdown with percentage
 */
function calculateDrawdown(trades: Trade[]): { maxDrawdown: number; maxDrawdownPercent: number } {
    let peak = 0
    let maxDrawdown = 0
    let maxDrawdownPercent = 0
    let cumulative = 0

    trades.forEach(trade => {
        cumulative += trade.net_pnl
        if (cumulative > peak) {
            peak = cumulative
        }
        const drawdown = peak - cumulative
        const drawdownPercent = peak > 0 ? (drawdown / peak) * 100 : 0

        if (drawdown > maxDrawdown) {
            maxDrawdown = drawdown
            maxDrawdownPercent = drawdownPercent
        }
    })

    return { maxDrawdown, maxDrawdownPercent }
}

/**
 * Calculate drawdown series for charting
 */
export function calculateDrawdownSeries(trades: Trade[]): Array<{ date: string; drawdown: number; drawdownPercent: number }> {
    const sorted = [...trades].sort((a, b) =>
        new Date(a.exit_time).getTime() - new Date(b.exit_time).getTime()
    )

    let peak = 0
    let cumulative = 0

    return sorted.map(trade => {
        cumulative += trade.net_pnl
        if (cumulative > peak) {
            peak = cumulative
        }
        const drawdown = peak - cumulative
        const drawdownPercent = peak > 0 ? (drawdown / peak) * 100 : 0

        return {
            date: trade.exit_time,
            drawdown,
            drawdownPercent,
        }
    })
}

/**
 * Sharpe Ratio (annualized)
 */
function calculateSharpeRatio(trades: Trade[]): number {
    if (trades.length < 2) return 0
    const returns = trades.map(t => t.net_pnl)
    const avgReturn = returns.reduce((sum, r) => sum + r, 0) / returns.length
    const squaredDiffs = returns.map(r => Math.pow(r - avgReturn, 2))
    const variance = squaredDiffs.reduce((sum, d) => sum + d, 0) / returns.length
    const stdDev = Math.sqrt(variance)
    if (stdDev === 0) return 0
    return (avgReturn / stdDev) * Math.sqrt(252)
}

/**
 * Sortino Ratio (downside deviation only)
 */
function calculateSortinoRatio(trades: Trade[]): number {
    if (trades.length < 2) return 0
    const returns = trades.map(t => t.net_pnl)
    const avgReturn = returns.reduce((sum, r) => sum + r, 0) / returns.length
    const downside = returns.filter(r => r < 0)
    if (downside.length === 0) return 999

    const squaredDiffs = downside.map(r => Math.pow(r - avgReturn, 2))
    const downsideVariance = squaredDiffs.reduce((sum, d) => sum + d, 0) / downside.length
    const downsideDev = Math.sqrt(downsideVariance)
    if (downsideDev === 0) return 999
    return (avgReturn / downsideDev) * Math.sqrt(252)
}

/**
 * Calculate streaks
 */
function calculateStreaks(trades: Trade[]): { winStreak: number; lossStreak: number } {
    let currentWinStreak = 0
    let currentLossStreak = 0
    let maxWinStreak = 0
    let maxLossStreak = 0

    trades.forEach(trade => {
        if (trade.net_pnl > 0) {
            currentWinStreak++
            currentLossStreak = 0
            maxWinStreak = Math.max(maxWinStreak, currentWinStreak)
        } else if (trade.net_pnl < 0) {
            currentLossStreak++
            currentWinStreak = 0
            maxLossStreak = Math.max(maxLossStreak, currentLossStreak)
        }
    })

    return { winStreak: maxWinStreak, lossStreak: maxLossStreak }
}

/**
 * Average trade duration in minutes
 */
function calculateAvgDuration(trades: Trade[]): number {
    if (trades.length === 0) return 0
    const totalMinutes = trades.reduce((sum, t) => {
        const duration = new Date(t.exit_time).getTime() - new Date(t.entry_time).getTime()
        return sum + (duration / 60000) // Convert to minutes
    }, 0)
    return totalMinutes / trades.length
}

/**
 * Best performing hour
 */
function getBestHour(trades: Trade[]): string {
    const hourlyPnl: Record<number, number> = {}
    trades.forEach(t => {
        const hour = new Date(t.exit_time).getHours()
        hourlyPnl[hour] = (hourlyPnl[hour] || 0) + t.net_pnl
    })

    const best = Object.entries(hourlyPnl).sort((a, b) => b[1] - a[1])[0]
    return best ? `${best[0]}:00` : '-'
}

/**
 * Best performing day
 */
function getBestDay(trades: Trade[]): string {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
    const dailyPnl: Record<number, number> = {}

    trades.forEach(t => {
        const day = new Date(t.exit_time).getDay()
        dailyPnl[day] = (dailyPnl[day] || 0) + t.net_pnl
    })

    const best = Object.entries(dailyPnl).sort((a, b) => b[1] - a[1])[0]
    return best ? days[parseInt(best[0])] : '-'
}

/**
 * Group trades by hour for heatmap
 */
export function groupTradesByHour(trades: Trade[]): Record<number, { trades: number; pnl: number; winRate: number }> {
    const hourly: Record<number, Trade[]> = {}

    trades.forEach(t => {
        const hour = new Date(t.exit_time).getHours()
        if (!hourly[hour]) hourly[hour] = []
        hourly[hour].push(t)
    })

    const result: Record<number, { trades: number; pnl: number; winRate: number }> = {}
    Object.entries(hourly).forEach(([hour, hourTrades]) => {
        const wins = hourTrades.filter(t => t.net_pnl > 0).length
        result[parseInt(hour)] = {
            trades: hourTrades.length,
            pnl: hourTrades.reduce((sum, t) => sum + t.net_pnl, 0),
            winRate: (wins / hourTrades.length) * 100,
        }
    })

    return result
}

/**
 * Group trades by day of week
 */
export function groupTradesByDayOfWeek(trades: Trade[]): Record<string, { trades: number; pnl: number; winRate: number }> {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
    const daily: Record<number, Trade[]> = {}

    trades.forEach(t => {
        const day = new Date(t.exit_time).getDay()
        if (!daily[day]) daily[day] = []
        daily[day].push(t)
    })

    const result: Record<string, { trades: number; pnl: number; winRate: number }> = {}
    Object.entries(daily).forEach(([day, dayTrades]) => {
        const wins = dayTrades.filter(t => t.net_pnl > 0).length
        result[days[parseInt(day)]] = {
            trades: dayTrades.length,
            pnl: dayTrades.reduce((sum, t) => sum + t.net_pnl, 0),
            winRate: (wins / dayTrades.length) * 100,
        }
    })

    return result
}

/**
 * Calculate P&L distribution for histogram
 */
export function calculatePnLDistribution(trades: Trade[], bucketSize: number = 50): Array<{ range: string; count: number }> {
    const pnls = trades.map(t => t.net_pnl)
    const min = Math.min(...pnls)
    const max = Math.max(...pnls)

    const buckets: Record<string, number> = {}
    const minBucket = Math.floor(min / bucketSize) * bucketSize
    const maxBucket = Math.ceil(max / bucketSize) * bucketSize

    for (let i = minBucket; i <= maxBucket; i += bucketSize) {
        const range = `${i} to ${i + bucketSize}`
        buckets[range] = 0
    }

    pnls.forEach(pnl => {
        const bucket = Math.floor(pnl / bucketSize) * bucketSize
        const range = `${bucket} to ${bucket + bucketSize}`
        buckets[range] = (buckets[range] || 0) + 1
    })

    return Object.entries(buckets).map(([range, count]) => ({ range, count }))
}

// Keep existing functions
export function calculateCumulativePnl(trades: Trade[]): Array<{ date: string; cumulative: number }> {
    const sorted = [...trades].sort((a, b) =>
        new Date(a.exit_time).getTime() - new Date(b.exit_time).getTime()
    )
    let cumulative = 0
    return sorted.map(trade => {
        cumulative += trade.net_pnl
        return { date: trade.exit_time, cumulative }
    })
}

export function groupTradesByDate(trades: Trade[]): Record<string, number> {
    const grouped: Record<string, number> = {}
    trades.forEach(trade => {
        const date = new Date(trade.trade_date).toISOString().split('T')[0]
        grouped[date] = (grouped[date] || 0) + trade.net_pnl
    })
    return grouped
}

export function getTradesForDate(trades: Trade[], date: string): Trade[] {
    const targetDate = new Date(date).toISOString().split('T')[0]
    return trades.filter(trade => {
        const tradeDate = new Date(trade.trade_date).toISOString().split('T')[0]
        return tradeDate === targetDate
    })
}

export function filterTradesByDateRange(
    trades: Trade[],
    startDate: Date | null,
    endDate: Date | null
): Trade[] {
    if (!startDate && !endDate) return trades
    return trades.filter(trade => {
        const tradeDate = new Date(trade.exit_time)
        if (startDate && tradeDate < startDate) return false
        if (endDate && tradeDate > endDate) return false
        return true
    })
}
