import { createHash } from 'crypto'

export interface ParsedTrade {
    entry_time: string
    exit_time: string
    direction: 'LONG' | 'SHORT'
    entry_price: number
    exit_price: number
    quantity: number
    net_pnl: number
    fees: number
    symbol?: string
}

/**
 * Generate a unique hash for a trade to enable deduplication
 * Hash is based on: entry_time + exit_time + entry_price + exit_price + direction
 */
export function generateTradeHash(trade: ParsedTrade): string {
    const hashInput = `${trade.entry_time}|${trade.exit_time}|${trade.entry_price}|${trade.exit_price}|${trade.direction}`
    return createHash('sha256').update(hashInput).digest('hex')
}
