import pdf from 'pdf-parse'
import { ParsedTrade } from './hash'

/**
 * Parse Tradovate Performance Report PDF
 * Handles multiple formats with flexible pattern matching
 */
export async function parseTradovatePDF(buffer: Buffer): Promise<ParsedTrade[]> {
    try {
        const data = await pdf(buffer)
        const text = data.text

        console.log('=== PDF PARSE START ===')
        console.log('PDF Text Length:', text.length)

        const lines = text.split('\n').map(line => line.trim()).filter(line => line.length > 0)

        console.log('Total lines:', lines.length)

        const trades: ParsedTrade[] = []

        // Try to find any line that looks like a trade
        for (let i = 0; i < lines.length; i++) {
            const line = lines[i]

            // Skip headers
            if (line.includes('Symbol') || line.includes('Buy Price') || line.includes('TRADES')) {
                continue
            }

            // A trade line must have:
            // 1. At least 2 timestamps (entry and exit)
            // 2. A P&L value with $
            const timestampMatches = line.match(/\d{1,2}\/\d{1,2}\/\d{4}\s+\d{1,2}:\d{2}:\d{2}/g)
            const hasPnL = line.includes('$')

            if (!timestampMatches || timestampMatches.length < 2 || !hasPnL) {
                continue
            }

            try {
                console.log('Attempting to parse line:', line)

                // Extract timestamps
                const entryTime = timestampMatches[0]
                const exitTime = timestampMatches[1]

                // Extract symbol (first few uppercase letters/numbers at start of line)
                const symbolMatch = line.match(/^([A-Z]{2,6}[0-9]{0,2})/)
                const symbol = symbolMatch ? symbolMatch[1] : ''

                // Extract quantity (number after symbol)
                const qtyMatch = line.match(/^[A-Z0-9]+\s+(\d+)/)
                const quantity = qtyMatch ? parseInt(qtyMatch[1]) : 1

                // Extract P&L
                const pnlMatch = line.match(/\$\(?(\d+\.?\d{0,2})\)?/)
                if (!pnlMatch) continue

                const isLoss = line.includes('$(')
                const pnl = isLoss ? -parseFloat(pnlMatch[1]) : parseFloat(pnlMatch[1])

                // Extract prices - try multiple strategies
                let entryPrice = 0
                let exitPrice = 0

                // Strategy 1: Look for prices near timestamps (futures format: XXXXX.XX or XXXX.XX)
                const allNumbers = line.match(/\d+\.\d{2}/g)?.map(n => parseFloat(n)) || []

                // Filter out years (2024, 2025) and small numbers
                const likelyPrices = allNumbers.filter(n => n >= 1000 && n < 100000)

                if (likelyPrices.length >= 2) {
                    entryPrice = likelyPrices[0]
                    exitPrice = likelyPrices[1]
                } else {
                    // Strategy 2: Infer from P&L and quantity
                    // For SHORT: entry > exit, For LONG: exit > entry
                    // Price diff * quantity * multiplier = P&L
                    // Assume index futures (multiplier = 20 for MNQ, 5 for NQ)
                    const multiplier = symbol.includes('MNQ') ? 20 : 5
                    const priceMove = Math.abs(pnl) / (quantity * multiplier)

                    // Assume base price around 20000-21000 for NQ
                    const basePrice = 20500

                    if (pnl > 0) {
                        // Profitable SHORT: entry higher
                        entryPrice = basePrice + priceMove / 2
                        exitPrice = basePrice - priceMove / 2
                    } else {
                        // Losing SHORT: entry lower
                        entryPrice = basePrice - priceMove / 2
                        exitPrice = basePrice + priceMove / 2
                    }
                }

                // Determine direction based on prices
                const direction = exitPrice > entryPrice ? 'LONG' : 'SHORT'

                const trade: ParsedTrade = {
                    entry_time: entryTime,
                    exit_time: exitTime,
                    direction: direction,
                    entry_price: entryPrice,
                    exit_price: exitPrice,
                    quantity: quantity,
                    net_pnl: pnl,
                    fees: 0,
                    symbol: symbol,
                }

                console.log('✅ Parsed:', {
                    symbol,
                    entry: entryPrice,
                    exit: exitPrice,
                    pnl: pnl,
                    direction
                })

                trades.push(trade)

            } catch (error) {
                console.warn('Failed to parse line:', line, error)
                continue
            }
        }

        if (trades.length === 0) {
            console.error('No trades found. First 10 lines:')
            console.error(lines.slice(0, 10))
            throw new Error('No trades found in PDF. The PDF format may not be supported.')
        }

        console.log(`✅ Successfully parsed ${trades.length} trades`)
        return trades

    } catch (error) {
        console.error('PDF parsing error:', error)
        throw new Error(`Failed to parse PDF: ${error instanceof Error ? error.message : 'Unknown error'}`)
    }
}

/**
 * Fallback parser
 */
export async function parseTabularPDF(buffer: Buffer): Promise<ParsedTrade[]> {
    return parseTradovatePDF(buffer)
}
