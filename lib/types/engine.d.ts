/**
 * The cost engine: an incremental scan of every stored session log that folds
 * each `assistant/message` event's disjoint token counts into per
 * `provider/model` aggregates, cached per session and keyed by the backend's
 * snapshot revision so an unchanged log is never parsed twice.
 *
 * Only tokens the logs themselves carry are counted: every assistant message
 * an agent turn produced, including tool-loop steps and subagent sessions.
 * Direct harness calls that append no assistant message (compaction
 * summarization, automatic title generation) are outside the logs and stay
 * outside the total.
 *
 * @module dsh-cost-panel/engine
 */
import { PriceTable, type PriceEntry } from './pricing.ts';
/** Disjoint token counts aggregated for one `provider/model` pair. */
export interface UsageAgg {
    /** Uncached input tokens. */
    input: number;
    /** Output tokens. */
    output: number;
    /** Cache read-back tokens. */
    cacheRead: number;
    /** Cache write tokens. */
    cacheWrite: number;
    /** Model calls the counts cover. */
    requests: number;
}
/** One aggregated `provider/model` pair, as the report serves it. */
export interface ModelCost {
    provider: string;
    model: string;
    usage: UsageAgg;
    /** Dollars under the resolving card; null when unpriced. */
    usd: number | null;
    /** Which source billed the pair, or absent when unpriced. */
    source?: 'user' | 'auto';
    /** The card that billed it, for display. */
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
/** The whole report the HTTP face serves. */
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
}
/** Per-session cache row: the revision the aggregate was computed at, plus the
 *  session's time span (for the windowed report). */
export interface SessionCacheRow {
    revision: string;
    /** The session's start (the header's creation stamp), epoch ms. */
    start?: number;
    /** The session's end (its newest event stamp), epoch ms. */
    end?: number;
    /** `provider/model` -> aggregate. */
    cost: Record<string, UsageAgg>;
}
/**
 * A report's time window (epoch ms, inclusive on both ends). A session counts
 * when its span overlaps the window: `end >= from && start <= to`. A bound
 * left absent means that side of the window is open.
 */
export interface TimeWindow {
    from?: number;
    to?: number;
}
/** The durable scan cache on disk. */
export interface ScanCache {
    v: 1;
    sessions: Record<string, SessionCacheRow>;
}
/** The subset of the persistence seam the engine needs. */
export interface SessionLogReader {
    /** @returns the metadata and revision of every materialized session. */
    listSnapshots(signal?: AbortSignal): Promise<readonly {
        header: {
            id: string;
            seedLength?: number;
            createdAt: number;
        };
        revision: string;
    }[]>;
    /**
     * Inspect one stored log without publishing it.
     * @param id - the session id.
     * @returns the header and the event log.
     */
    inspect(id: string, signal?: AbortSignal): Promise<{
        meta: {
            id: string;
            seedLength?: number;
        };
        events: readonly LogEvent[];
    }>;
}
/** The event fields the engine reads; the durable SessionEvent is wider. */
export interface LogEvent {
    type: string;
    /** The event's stamp (epoch ms), when the log carries one. */
    ts?: number;
    data?: {
        usage?: {
            inputTokens: number;
            outputTokens: number;
            cacheReadTokens?: number;
            cacheWriteTokens?: number;
        };
        message?: {
            source?: {
                kind?: string;
                provider?: string;
                model?: string;
            };
        };
    };
}
/**
 * Aggregate one session log's assistant messages into `provider/model` usage.
 * The header's seed prefix (fork-inherited events the parent already billed)
 * is skipped.
 * @param events - the session's event log.
 * @param seedLength - leading events to skip, when the header names one.
 * @returns the per-`provider/model` aggregates.
 */
export declare function extractSessionCost(events: readonly LogEvent[], seedLength?: number): Record<string, UsageAgg>;
/**
 * The incremental session-cost cache: one aggregate row per stored session,
 * keyed by snapshot revision, serialized to one JSON file.
 */
export declare class CostEngine {
    private readonly persistence;
    private readonly cache;
    private scanning;
    private scanChain;
    private scanStartedAt;
    private lastScanFinishedAt;
    private readonly cachePath;
    private readonly log;
    /**
     * @param persistence - the seam to scan through.
     * @param cachePath - where the durable aggregate cache lives.
     * @param log - warning sink for contained scan failures.
     * @param loadCache - durable cache loader (the file-backed one by default).
     * @param saveCache - durable cache saver.
     */
    constructor(persistence: SessionLogReader, cachePath: string, log: (message: string, error?: unknown) => void, loadCache?: (path: string) => ScanCache, saveCache?: (path: string, cache: ScanCache) => void);
    private saveCache?;
    /**
     * Scan the sessions whose revision moved (or that appeared) since the last
     * scan. Reentrant calls queue behind the in-flight pass instead of racing.
     */
    refresh(): Promise<void>;
    /** Whether a scan pass is currently in flight. */
    get isScanning(): boolean;
    /** @returns when the last finished pass settled (epoch ms), or null before the first. */
    get lastScanFinished(): number | null;
    /**
     * Fold the per-session aggregates into the report shape, billed through
     * the given price table.
     * @param prices - the table that bills priced pairs.
     * @param window - when set, only sessions whose span overlaps it count.
     * @returns the full report.
     */
    report(prices: PriceTable, window?: TimeWindow): CostReport;
    /** One serial scan pass over the moved sessions. */
    private scanOnce;
    /**
     * Parse one session's log and replace its cache row at the pass's revision.
     * The row's time span (header creation stamp to newest event stamp) rides
     * along for the windowed report. A session that vanished between the
     * listing and the inspect drops out on the next pass instead of poisoning
     * the cache.
     * @param item - the session to (re)scan.
     */
    private scanSession;
    /** Revisions from the current pass's snapshot listing; null between passes. */
    private lastRevision;
    /** Write the durable cache; a failure only costs the next cold start. */
    private persist;
}
