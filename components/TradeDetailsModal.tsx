'use client'

import { Trade } from '@/lib/supabase'
import { format } from 'date-fns'

interface TradeDetailsModalProps {
    trade: Trade | null
    onClose: () => void
}

export default function TradeDetailsModal({ trade, onClose }: TradeDetailsModalProps) {
    if (!trade) return null

    const duration = () => {
        const diff = new Date(trade.exit_time).getTime() - new Date(trade.entry_time).getTime()
        const hours = Math.floor(diff / 3600000)
        const minutes = Math.floor((diff % 3600000) / 60000)
        const seconds = Math.floor((diff % 60000) / 1000)

        if (hours > 0) return `${hours}h ${minutes}m ${seconds}s`
        if (minutes > 0) return `${minutes}m ${seconds}s`
        return `${seconds}s`
    }


    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                    <h2>Trade Details</h2>
                    <button className="close-btn" onClick={onClose}>✕</button>
                </div>

                <div className="modal-body">
                    <div className="detail-section">
                        <div className="detail-row">
                            <span className="detail-label">Symbol</span>
                            <span className="detail-value">{trade.symbol || 'N/A'}</span>
                        </div>
                        <div className="detail-row">
                            <span className="detail-label">Direction</span>
                            <span className="detail-value">
                                <span className={`direction-badge ${trade.direction.toLowerCase()}`}>
                                    {trade.direction}
                                </span>
                            </span>
                        </div>
                    </div>

                    <div className="detail-section">
                        <h3>Timing</h3>
                        <div className="detail-row">
                            <span className="detail-label">Entry Time</span>
                            <span className="detail-value">
                                {format(new Date(trade.entry_time), 'MMM dd, yyyy HH:mm:ss')}
                            </span>
                        </div>
                        <div className="detail-row">
                            <span className="detail-label">Exit Time</span>
                            <span className="detail-value">
                                {format(new Date(trade.exit_time), 'MMM dd, yyyy HH:mm:ss')}
                            </span>
                        </div>
                        <div className="detail-row">
                            <span className="detail-label">Duration</span>
                            <span className="detail-value">{duration()}</span>
                        </div>
                    </div>

                    <div className="detail-section">
                        <h3>Prices</h3>
                        <div className="detail-row">
                            <span className="detail-label">Entry Price</span>
                            <span className="detail-value">${trade.entry_price.toFixed(2)}</span>
                        </div>
                        <div className="detail-row">
                            <span className="detail-label">Exit Price</span>
                            <span className="detail-value">${trade.exit_price.toFixed(2)}</span>
                        </div>
                        <div className="detail-row">
                            <span className="detail-label">Quantity</span>
                            <span className="detail-value">{trade.quantity} contract{trade.quantity > 1 ? 's' : ''}</span>
                        </div>
                    </div>

                    <div className="detail-section">
                        <h3>Performance</h3>
                        <div className="detail-row">
                            <span className="detail-label">Net P&L</span>
                            <span className={`detail-value pnl-${trade.net_pnl >= 0 ? 'positive' : 'negative'}`}>
                                {trade.net_pnl >= 0 ? '+' : ''}${trade.net_pnl.toFixed(2)}
                            </span>
                        </div>

                        <div className="detail-row">
                            <span className="detail-label">Fees</span>
                            <span className="detail-value">${trade.fees.toFixed(2)}</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
