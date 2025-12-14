import { NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export const dynamic = 'force-dynamic'

export async function GET() {
    console.log('\n\n=== TRADES API CALLED ===')
    console.log('Time:', new Date().toISOString())
    console.log('Supabase URL:', process.env.NEXT_PUBLIC_SUPABASE_URL)
    console.log('Supabase Key (first 20 chars):', process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.substring(0, 20))

    try {
        const { data, error } = await supabase
            .from('trades')
            .select('*')
            .order('exit_time', { ascending: false })

        console.log('Query completed')
        console.log('Data:', data ? `${data.length} trades` : 'null')
        console.log('Error:', error)

        if (data && data.length > 0) {
            console.log('First trade:', JSON.stringify(data[0]))
        }

        if (error) {
            console.error('Database error:', error)
            return NextResponse.json(
                { error: 'Failed to fetch trades', details: error },
                { status: 500 }
            )
        }

        console.log('Returning trades:', data?.length || 0)
        return NextResponse.json(data || [])
    } catch (error) {
        console.error('API error:', error)
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        )
    }
}
