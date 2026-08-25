/**
 * Price sources and resolution for the cost panel.
 *
 * Prices are USD per million tokens. Two sources feed one table:
 *   1. auto — a machine-readable listing probed from a configured LLM route's
 *      endpoint (any OpenAI-compatible `/models` response carrying `pricing`
 *      fields, OpenRouter included); cached on disk with a TTL;
 *   2. user — the `cost-panel` settings section, which always wins over auto.
 * A model with no price in either source stays "unpriced": its tokens are
 * counted, its dollars are not.
 *
 * @module dsh-cost-panel/pricing
 */
/** One model's price card, USD per million tokens. */
export interface PriceEntry {
    /** Uncached input tokens. */
    input: number;
    /** Output tokens (including reasoning output, per the harness's disjoint accounting). */
    output: number;
    /** Cached-input read-back; falls back to {@link input} when absent. */
    cacheRead?: number;
    /** Cache-fill tokens; falls back to {@link input} when absent. */
    cacheWrite?: number;
}
/** One probed endpoint and what the probe answered. */
export interface AutoFetchResult {
    /** LLM route the probe addressed. */
    provider: string;
    /** Endpoint that was probed. */
    endpoint: string;
    /** Whether the probe answered with any prices. */
    ok: boolean;
    /** Models this probe priced. */
    models: number;
    /** Short, credential-free note for the diagnostics row. */
    note?: string;
    /** When the probe settled (epoch ms). */
    fetchedAt: number;
}
/** The durable auto-price cache. */
export interface AutoPriceStore {
    /** When the whole probe round settled (epoch ms). */
    fetchedAt: number | null;
    /** `provider/model` price cards answered by a probe. */
    prices: Record<string, PriceEntry>;
    /** The last probe round, one row per probed route. */
    results: AutoFetchResult[];
}
/** One LLM route the plugin may probe for a listing. */
export interface ProbeTarget {
    /** Route key the prices will be keyed under. */
    provider: string;
    /** Endpoint base; the probe appends `/models` (and `/v1/models` on a 404). */
    baseURL: string;
    /** Resolved credential for the Authorization header, or undefined when the route is unauthenticated. */
    apiKey?: string;
}
/**
 * Persist and reload the auto-price cache under one file.
 * A corrupt or missing file degrades to the empty store; the next round repopulates.
 */
export declare class AutoPriceCache {
    private readonly path;
    /** @param path - the JSON file the cache lives in. */
    constructor(path: string);
    /** @returns the stored store, or the empty store when absent or unreadable. */
    load(): AutoPriceStore;
    /**
     * Persist one store.
     * @param store - the store to write.
     */
    save(store: AutoPriceStore): void;
}
/**
 * The merged, resolvable price table over both sources.
 * User entries win per exact `provider/model` key, then per bare model id,
 * then the auto store answers, and a miss leaves the model unpriced.
 */
export declare class PriceTable {
    private readonly user;
    private readonly auto;
    /**
     * @param user - the user-layer price map (`provider/model` or bare model id keys).
     * @param auto - the auto-fetched store.
     */
    constructor(user: Record<string, PriceEntry>, auto: AutoPriceStore);
    /**
     * Resolve one model's price card and its winning source.
     * @param provider - the route that served the tokens.
     * @param model - the model id that served them.
     * @returns the card plus which source won, or undefined when unpriced.
     */
    resolve(provider: string, model: string): {
        price: PriceEntry;
        source: 'user' | 'auto';
    } | undefined;
    /**
     * Whether the auto store is fresh against the configured TTL.
     * @param ttlMs - the staleness bound.
     * @param now - the reference clock (epoch ms).
     * @returns true when a probe round settled within the bound.
     */
    autoFresh(ttlMs: number, now: number): boolean;
    /** @returns the auto store this table reads from. */
    get autoStore(): AutoPriceStore;
}
/**
 * Cost of one usage sample under one price card, in USD.
 * Cache fields bill at their own card prices when present, else at input.
 * @param usage - the disjoint token counts.
 * @param price - the card to bill against.
 * @returns the dollar total.
 */
export declare function priceUsage(usage: {
    input: number;
    output: number;
    cacheRead: number;
    cacheWrite: number;
}, price: PriceEntry): number;
/**
 * Read the `pricing` fields one `/models` listing entry may carry, in the
 * per-token dollars every probed endpoint family (OpenRouter included) spells
 * them, and rescale to per-million cards.
 * @param entry - one model entry from a listing response.
 * @returns the price card, or undefined when the entry carries no usable prices.
 */
export declare function pricingFromListingEntry(entry: Record<string, unknown>): PriceEntry | undefined;
/**
 * Extract `provider/model` price cards from one listing response body,
 * accepting the OpenAI `data` envelope and a bare `models` list.
 * @param body - the parsed JSON of a `/models` response.
 * @returns the cards the body carried.
 */
export declare function pricingFromListing(body: unknown): Record<string, PriceEntry>;
/**
 * Probe one configured route's listing endpoint for prices.
 * The credential rides the Authorization header only; it is never logged.
 *
 * @param target - the route to probe.
 * @param signal - cancellation for the request.
 * @param fetchImpl - injectable fetch for tests; defaults to globalThis.fetch.
 * @returns the probed cards keyed by model id, or undefined when the endpoint carried none.
 */
export declare function probeRoute(target: ProbeTarget, signal?: AbortSignal, fetchImpl?: typeof fetch): Promise<Record<string, PriceEntry> | undefined>;
