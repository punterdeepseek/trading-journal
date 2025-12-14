-- Trading Journal Database Schema
-- Run this SQL in your Supabase SQL Editor

-- Create trades table
CREATE TABLE IF NOT EXISTS trades (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  trade_date DATE NOT NULL,
  entry_time TIMESTAMPTZ NOT NULL,
  exit_time TIMESTAMPTZ NOT NULL,
  direction TEXT NOT NULL CHECK (direction IN ('LONG', 'SHORT')),
  entry_price DECIMAL(10, 2) NOT NULL,
  exit_price DECIMAL(10, 2) NOT NULL,
  quantity INTEGER NOT NULL DEFAULT 1,
  net_pnl DECIMAL(10, 2) NOT NULL,
  fees DECIMAL(10, 2) DEFAULT 0,
  trade_hash TEXT NOT NULL UNIQUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create index on trade_date for faster queries
CREATE INDEX idx_trades_date ON trades(trade_date DESC);
CREATE INDEX idx_trades_exit_time ON trades(exit_time DESC);

-- Enable Row Level Security (optional - for future auth)
ALTER TABLE trades ENABLE ROW LEVEL SECURITY;

-- Create policy to allow all operations (since no auth for now)
CREATE POLICY "Allow all operations" ON trades
  FOR ALL
  USING (true)
  WITH CHECK (true);

-- Comments for documentation
COMMENT ON TABLE trades IS 'Stores all trading activity parsed from Tradovate PDF reports';
COMMENT ON COLUMN trades.trade_hash IS 'SHA-256 hash used for deduplication (entry_time|exit_time|entry_price|exit_price|direction)';
COMMENT ON COLUMN trades.net_pnl IS 'Net profit/loss including fees';
