import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder.supabase.co'
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'placeholder-key'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export type Trade = {
    id: string
    trade_date: string
    entry_time: string
    exit_time: string
    direction: 'LONG' | 'SHORT'
    entry_price: number
    exit_price: number
    quantity: number
    net_pnl: number
    fees: number
    trade_hash: string
    created_at: string
    symbol?: string
}
