/**
 * The report wire contract and fetch helpers, shared by the header panel and
 * the settings card. The types mirror the host's CostReport plus the
 * auto-fetch diagnostics the JSON face appends.
 *
 * @module dsh-cost-panel/client/report
 */
/** Disjoint token counts aggregated for one provider/model pair. */
export interface UsageAgg {
    input: number;
    output: number;
    cacheRead: number;
    cacheWrite: number;
    requests: number;
}
/** One price card as the report echoes it back. */
export interface PriceEntry {
    input: number;
    output: number;
    cacheRead?: number;
    cacheWrite?: number;
}
/** One aggregated provider/model pair. */
export interface ModelCost {
    provider: string;
    model: string;
    usage: UsageAgg;
    /** Null while unpriced. */
    usd: number | null;
    source?: 'user' | 'auto';
    price?: PriceEntry;
}
/** One provider's rollup. */
export interface ProviderCost {
    provider: string;
    usage: UsageAgg;
    usd: number;
    unpricedUsdShare: boolean;
    models: ModelCost[];
}
/** The report body the /cost-panel/report route serves. */
export interface CostReport {
    currency: 'USD';
    generatedAt: number;
    totalUsd: number;
    total: UsageAgg;
    providers: ProviderCost[];
    unpriced: ModelCost[];
    scan: {
        sessions: number;
        scanning: boolean;
        scanStartedAt: number | null;
        lastScanFinishedAt: number | null;
    };
    autoFetch: {
        enabled: boolean;
        fresh: boolean;
        fetchedAt: number | null;
        results: {
            provider: string;
            endpoint: string;
            ok: boolean;
            models: number;
            note?: string;
            fetchedAt: number;
        }[];
    };
}
/** The optional time window a report fetch can request (epoch ms, inclusive). */
export interface ReportWindow {
    from?: number;
    to?: number;
}
/**
 * Fetch the current report.
 * @param signal - cancellation.
 * @param window - when set, only sessions overlapping the window are billed.
 * @returns the report body.
 */
export declare function fetchReport(signal?: AbortSignal, window?: ReportWindow): Promise<CostReport>;
/**
 * Ask the host to re-probe the configured routes for prices.
 * @param signal - cancellation.
 * @returns the host's acknowledgment.
 */
export declare function requestRefetch(signal?: AbortSignal): Promise<{
    accepted: boolean;
}>;
/**
 * Format one dollar amount for display.
 * @param usd - the amount in USD.
 * @returns a compact human string.
 */
export declare function formatUsd(usd: number): string;
/**
 * Format one token count compactly.
 * @param tokens - the count.
 * @returns a compact human string.
 */
export declare function formatTokens(tokens: number): string;
/**
 * Format an epoch-ms stamp as a relative "how long ago" label.
 * @param at - the stamp.
 * @param now - the reference clock.
 * @returns a short relative label, or an empty string for null.
 */
export declare function timeAgo(at: number | null, now: number): string;
