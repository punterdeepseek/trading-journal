/**
 * Normalize futures contract symbols to their base symbol
 * Examples:
 * - MNQZ5, MNQH6, MNQ25 → MNQ
 * - NQZ5, NQH6, NQ25 → NQ  
 * - ESH6, ESM6 → ES
 */
export function normalizeSymbol(symbol: string): string {
    if (!symbol) return 'UNKNOWN'

    // Remove trailing digits and month codes (H, M, U, Z followed by year)
    // Common futures month codes: H (Mar), M (Jun), U (Sep), Z (Dec)
    const normalized = symbol.replace(/[HMUZ]?\d+$/, '')

    return normalized || symbol
}

/**
 * Get display name for symbol with contract info
 */
export function getSymbolDisplay(symbol: string): { base: string; contract: string } {
    if (!symbol) return { base: 'UNKNOWN', contract: '' }

    const base = normalizeSymbol(symbol)
    const contract = symbol.replace(base, '')

    return { base, contract }
}
