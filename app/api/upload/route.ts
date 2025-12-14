import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'
import { parseTradovatePDF, parseTabularPDF } from '@/lib/parse-pdf'
import { generateTradeHash } from '@/lib/hash'

export const dynamic = 'force-dynamic'

export async function POST(request: NextRequest) {
    try {
        const formData = await request.formData()
        const file = formData.get('file') as File

        if (!file) {
            return NextResponse.json(
                { error: 'No file provided' },
                { status: 400 }
            )
        }

        if (file.type !== 'application/pdf') {
            return NextResponse.json(
                { error: 'File must be a PDF' },
                { status: 400 }
            )
        }

        // Convert file to buffer
        const arrayBuffer = await file.arrayBuffer()
        const buffer = Buffer.from(arrayBuffer)

        // Parse PDF - try primary parser first, then fallback
        let trades
        try {
            trades = await parseTradovatePDF(buffer)
        } catch (error) {
            console.log('Primary parser failed, trying tabular parser...')
            try {
                trades = await parseTabularPDF(buffer)
            } catch (fallbackError) {
                return NextResponse.json(
                    { error: 'Could not parse PDF. Please ensure it is a valid Tradovate Performance Report.' },
                    { status: 400 }
                )
            }
        }

        if (trades.length === 0) {
            return NextResponse.json(
                { error: 'No trades found in PDF' },
                { status: 400 }
            )
        }

        // Prepare trades for database insertion
        const tradesWithHashes = trades.map(trade => {
            const tradeHash = generateTradeHash(trade)
            const tradeDate = new Date(trade.entry_time).toISOString().split('T')[0]

            return {
                trade_date: tradeDate,
                entry_time: new Date(trade.entry_time).toISOString(),
                exit_time: new Date(trade.exit_time).toISOString(),
                direction: trade.direction,
                entry_price: trade.entry_price,
                exit_price: trade.exit_price,
                quantity: trade.quantity,
                net_pnl: trade.net_pnl,
                fees: trade.fees,
                trade_hash: tradeHash,
                symbol: trade.symbol || null,
            }
        })

        // Insert trades - duplicates will be ignored by unique constraint on trade_hash
        let uploaded = 0
        let duplicates = 0

        for (const trade of tradesWithHashes) {
            const { error } = await supabase
                .from('trades')
                .insert(trade)

            if (error) {
                // Check if it's a duplicate (unique constraint violation)
                if (error.code === '23505') {
                    duplicates++
                } else {
                    console.error('Insert error:', error)
                }
            } else {
                uploaded++
            }
        }

        return NextResponse.json({
            success: true,
            uploaded,
            duplicates,
            total: trades.length,
        })

    } catch (error) {
        console.error('Upload error:', error)
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        )
    }
}
