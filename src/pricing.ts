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

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'

/** One model's price card, USD per million tokens. */
export interface PriceEntry {
  /** Uncached input tokens. */
  input: number
  /** Output tokens (including reasoning output, per the harness's disjoint accounting). */
  output: number
  /** Cached-input read-back; falls back to {@link input} when absent. */
  cacheRead?: number
  /** Cache-fill tokens; falls back to {@link input} when absent. */
  cacheWrite?: number
}

/** One probed endpoint and what the probe answered. */
export interface AutoFetchResult {
  /** LLM route the probe addressed. */
  provider: string
  /** Endpoint that was probed. */
  endpoint: string
  /** Whether the probe answered with any prices. */
  ok: boolean
  /** Models this probe priced. */
  models: number
  /** Short, credential-free note for the diagnostics row. */
  note?: string
  /** When the probe settled (epoch ms). */
  fetchedAt: number
}

/** The durable auto-price cache. */
export interface AutoPriceStore {
  /** When the whole probe round settled (epoch ms). */
  fetchedAt: number | null
  /** `provider/model` price cards answered by a probe. */
  prices: Record<string, PriceEntry>
  /** The last probe round, one row per probed route. */
  results: AutoFetchResult[]
}

const EMPTY_STORE: AutoPriceStore = { fetchedAt: null, prices: {}, results: [] }

/** One LLM route the plugin may probe for a listing. */
export interface ProbeTarget {
  /** Route key the prices will be keyed under. */
  provider: string
  /** Endpoint base; the probe appends `/models` (and `/v1/models` on a 404). */
  baseURL: string
  /** Resolved credential for the Authorization header, or undefined when the route is unauthenticated. */
  apiKey?: string
}

/**
 * Persist and reload the auto-price cache under one file.
 * A corrupt or missing file degrades to the empty store; the next round repopulates.
 */
export class AutoPriceCache {
  /** @param path - the JSON file the cache lives in. */
  constructor(private readonly path: string) {}

  /** @returns the stored store, or the empty store when absent or unreadable. */
  load(): AutoPriceStore {
    try {
      if (!existsSync(this.path)) return structuredClone(EMPTY_STORE)
      const raw = JSON.parse(readFileSync(this.path, 'utf8')) as Partial<AutoPriceStore>
      return {
        fetchedAt: typeof raw.fetchedAt === 'number' ? raw.fetchedAt : null,
        prices: raw.prices && typeof raw.prices === 'object' ? raw.prices : {},
        results: Array.isArray(raw.results) ? raw.results : [],
      }
    } catch {
      return structuredClone(EMPTY_STORE)
    }
  }

  /**
   * Persist one store.
   * @param store - the store to write.
   */
  save(store: AutoPriceStore): void {
    try {
      mkdirSync(dirname(this.path), { recursive: true })
      writeFileSync(this.path, JSON.stringify(store, undefined, 2))
    } catch {
      // A write failure only costs the cache; the round stays in memory.
    }
  }
}

/**
 * The merged, resolvable price table over both sources.
 * User entries win per exact `provider/model` key, then per bare model id,
 * then the auto store answers, and a miss leaves the model unpriced.
 */
export class PriceTable {
  /**
   * @param user - the user-layer price map (`provider/model` or bare model id keys).
   * @param auto - the auto-fetched store.
   */
  constructor(
    private readonly user: Record<string, PriceEntry>,
    private readonly auto: AutoPriceStore,
  ) {}

  /**
   * Resolve one model's price card and its winning source.
   * @param provider - the route that served the tokens.
   * @param model - the model id that served them.
   * @returns the card plus which source won, or undefined when unpriced.
   */
  resolve(provider: string, model: string): { price: PriceEntry, source: 'user' | 'auto' } | undefined {
    const exact = this.user[`${provider}/${model}`]
    if (exact !== undefined) return { price: exact, source: 'user' }
    if (model in this.user) return { price: this.user[model], source: 'user' }
    const autoPrice = this.auto.prices[`${provider}/${model}`]
    if (autoPrice !== undefined) return { price: autoPrice, source: 'auto' }
    return undefined
  }

  /**
   * Whether the auto store is fresh against the configured TTL.
   * @param ttlMs - the staleness bound.
   * @param now - the reference clock (epoch ms).
   * @returns true when a probe round settled within the bound.
   */
  autoFresh(ttlMs: number, now: number): boolean {
    return this.auto.fetchedAt !== null && now - this.auto.fetchedAt < ttlMs
  }

  /** @returns the auto store this table reads from. */
  get autoStore(): AutoPriceStore {
    return this.auto
  }
}

/**
 * Cost of one usage sample under one price card, in USD.
 * Cache fields bill at their own card prices when present, else at input.
 * @param usage - the disjoint token counts.
 * @param price - the card to bill against.
 * @returns the dollar total.
 */
export function priceUsage(usage: { input: number, output: number, cacheRead: number, cacheWrite: number }, price: PriceEntry): number {
  return (
    usage.input * price.input
    + usage.output * price.output
    + usage.cacheRead * (price.cacheRead ?? price.input)
    + usage.cacheWrite * (price.cacheWrite ?? price.input)) / 1_000_000
}

/**
 * Read the `pricing` fields one `/models` listing entry may carry, in the
 * per-token dollars every probed endpoint family (OpenRouter included) spells
 * them, and rescale to per-million cards.
 * @param entry - one model entry from a listing response.
 * @returns the price card, or undefined when the entry carries no usable prices.
 */
export function pricingFromListingEntry(entry: Record<string, unknown>): PriceEntry | undefined {
  const pricing = entry.pricing
  if (pricing === undefined || typeof pricing !== 'object' || pricing === null) return undefined
  const p = pricing as Record<string, unknown>
  const pick = (...keys: string[]): number | undefined => {
    for (const key of keys) {
      const value = p[key]
      const num = typeof value === 'string' ? Number(value) : typeof value === 'number' ? value : NaN
      if (Number.isFinite(num) && num >= 0) return num * 1_000_000
    }
    return undefined
  }
  const input = pick('prompt', 'input', 'input_token')
  const output = pick('completion', 'output', 'output_token')
  if (input === undefined || output === undefined) return undefined
  const card: PriceEntry = { input, output }
  const cacheRead = pick('cache_read', 'cacheRead', 'cached_prompt')
  if (cacheRead !== undefined) card.cacheRead = cacheRead
  const cacheWrite = pick('cache_write', 'cacheWrite', 'write_cache')
  if (cacheWrite !== undefined) card.cacheWrite = cacheWrite
  return card
}

/**
 * Extract `provider/model` price cards from one listing response body,
 * accepting the OpenAI `data` envelope and a bare `models` list.
 * @param body - the parsed JSON of a `/models` response.
 * @returns the cards the body carried.
 */
export function pricingFromListing(body: unknown): Record<string, PriceEntry> {
  const found: Record<string, PriceEntry> = {}
  const list = asListingArray(body)
  if (list === undefined) return found
  for (const item of list) {
    if (item === null || typeof item !== 'object') continue
    const entry = item as Record<string, unknown>
    const id = typeof entry.id === 'string' ? entry.id : undefined
    if (id === undefined) continue
    const card = pricingFromListingEntry(entry)
    if (card !== undefined) found[id] = card
  }
  return found
}

/**
 * The model list one listing body may hide under.
 * @param body - the parsed JSON of a `/models` response.
 * @returns the array of entries, or undefined when the body names no list.
 */
function asListingArray(body: unknown): unknown[] | undefined {
  if (Array.isArray(body)) return body
  if (body === null || typeof body !== 'object') return undefined
  const record = body as Record<string, unknown>
  for (const key of ['data', 'models']) {
    if (Array.isArray(record[key])) return record[key] as unknown[]
  }
  return undefined
}

/**
 * Probe one configured route's listing endpoint for prices.
 * The credential rides the Authorization header only; it is never logged.
 *
 * @param target - the route to probe.
 * @param signal - cancellation for the request.
 * @param fetchImpl - injectable fetch for tests; defaults to globalThis.fetch.
 * @returns the probed cards keyed by model id, or undefined when the endpoint carried none.
 */
export async function probeRoute(
  target: ProbeTarget,
  signal?: AbortSignal,
  fetchImpl: typeof fetch = fetch,
): Promise<Record<string, PriceEntry> | undefined> {
  const candidates = target.baseURL.replace(/\/+$/, '')
  const urls = [`${candidates}/models`]
  if (!candidates.endsWith('/v1')) urls.push(`${candidates}/v1/models`)
  let lastError: unknown
  for (const url of urls) {
    try {
      const response = await fetchImpl(url, {
        method: 'GET',
        headers: target.apiKey === undefined ? {} : { authorization: `Bearer ${target.apiKey}` },
        signal,
      })
      if (response.status === 404) { lastError = new Error(`HTTP 404 at ${url}`); continue }
      if (!response.ok) throw new Error(`HTTP ${response.status} at ${url}`)
      const body: unknown = await response.json()
      return pricingFromListing(body)
    } catch (error) {
      if (signal?.aborted !== undefined && signal.aborted) throw error
      lastError = error
    }
  }
  throw lastError instanceof Error ? lastError : new Error(`probe of ${target.baseURL} failed`)
}
