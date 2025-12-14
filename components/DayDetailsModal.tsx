'use client'

import { Trade } from '@/lib/supabase'
import { format } from 'date-fns'

interface DayDetailsModalProps {
    date: string | null
    trades: Trade[]
    onClose: () => void
    onTradeClick?: (trade: Trade) => void
}

export default function DayDetailsModal({ date, trades, onClose, onTradeClick }: DayDetailsModalProps) {
    if (!date || trades.length === 0) return null

    const totalPnl = trades.reduce((sum, t) => sum + t.net_pnl, 0)
    const wins = trades.filter(t => t.net_pnl > 0).length
    const winRate = (wins / trades.length) * 100

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content day-modal" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                    <h2>{format(new Date(date), 'MMMM dd, yyyy')}</h2>
                    <button className="close-btn" onClick={onClose}>✕</button>
                </div>

                <div className="modal-body">
                    <div className="day-summary">
                        <div className="summary-stat">
                            <span className="summary-label">Net P&L</span>
                            <span className={`summary-value ${totalPnl >= 0 ? 'positive' : 'negative'}`}>
                                {totalPnl >= 0 ? '+' : ''}${totalPnl.toFixed(2)}
                            </span>
                        </div>
                        <div className="summary-stat">
                            <span className="summary-label">Trades</span>
                            <span className="summary-value">{trades.length}</span>
                        </div>
                        <div className="summary-stat">
                            <span className="summary-label">Win Rate</span>
                            <span className="summary-value">{winRate.toFixed(1)}%</span>
                        </div>
                    </div>

                    <div className="day-trades-list">
                        <h3>Trades for this day:</h3>
                        {trades.map((trade) => (
                            <div
                                key={trade.id}
                                className="day-trade-item"
                                onClick={() => onTradeClick?.(trade)}
                            >
                                <div className="trade-time">
                                    {format(new Date(trade.exit_time), 'HH:mm:ss')}
                                </div>
                                <div className="trade-symbol">{trade.symbol || '-'}</div>
                                <div className={`trade-direction ${trade.direction.toLowerCase()}`}>
                                    {trade.direction}
                                </div>
                                <div className={`trade-pnl ${trade.net_pnl >= 0 ? 'positive' : 'negative'}`}>
                                    {trade.net_pnl >= 0 ? '+' : ''}${trade.net_pnl.toFixed(2)}
                                </div>
                                <div className="trade-action">👁️</div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    )
}
