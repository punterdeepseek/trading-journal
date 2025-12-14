import { NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'
import { calculateMetrics } from '@/lib/calculations'
import { Trade } from '@/lib/supabase'

export const dynamic = 'force-dynamic'

export async function GET() {
    try {
        const { data, error } = await supabase
            .from('trades')
            .select('*')

        if (error) {
            console.error('Database error:', error)
            return NextResponse.json(
                { error: 'Failed to fetch trades' },
                { status: 500 }
            )
        }

        const metrics = calculateMetrics(data as Trade[] || [])

        return NextResponse.json(metrics)
    } catch (error) {
        console.error('API error:', error)
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        )
    }
}
