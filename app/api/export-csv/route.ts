import { NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export const dynamic = 'force-dynamic'

export async function GET() {
    try {
        const { data, error } = await supabase
            .from('trades')
            .select('*')
            .order('exit_time', { ascending: false })

        if (error) {
            return NextResponse.json(
                { error: 'Failed to fetch trades' },
                { status: 500 }
            )
        }

        if (!data || data.length === 0) {
            return NextResponse.json(
                { error: 'No trades to export' },
                { status: 404 }
            )
        }

        // Convert to CSV
        const headers = [
            'Date',
            'Symbol',
            'Direction',
            'Entry Time',
            'Exit Time',
            'Entry Price',
            'Exit Price',
            'Quantity',
            'Net P&L',
            'Fees',
            'Duration (min)'
        ]

        const rows = data.map(trade => {
            const duration = (new Date(trade.exit_time).getTime() - new Date(trade.entry_time).getTime()) / 60000
            return [
                trade.trade_date,
                trade.symbol || 'N/A',
                trade.direction,
                trade.entry_time,
                trade.exit_time,
                trade.entry_price,
                trade.exit_price,
                trade.quantity,
                trade.net_pnl,
                trade.fees,
                duration.toFixed(2)
            ]
        })

        const csv = [
            headers.join(','),
            ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
        ].join('\n')

        return new NextResponse(csv, {
            headers: {
                'Content-Type': 'text/csv',
                'Content-Disposition': `attachment; filename="trading-journal-${new Date().toISOString().split('T')[0]}.csv"`
            }
        })

    } catch (error) {
        console.error('CSV export error:', error)
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        )
    }
}
