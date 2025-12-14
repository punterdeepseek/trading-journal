-- Trading Journal Database Schema
-- Run this SQL in your Supabase SQL Editor

-- Add symbol column to existing trades table
ALTER TABLE trades ADD COLUMN IF NOT EXISTS symbol TEXT;

-- Create index on symbol for faster queries
CREATE INDEX IF NOT EXISTS idx_trades_symbol ON trades(symbol);

-- Update the schema comment
COMMENT ON COLUMN trades.symbol IS 'Trading symbol/contract (e.g., NQZ5, MNQZ5)';
