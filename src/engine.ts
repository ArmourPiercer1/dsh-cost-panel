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

import { PriceTable, priceUsage, type PriceEntry } from './pricing.ts'

/** Disjoint token counts aggregated for one `provider/model` pair. */
export interface UsageAgg {
  /** Uncached input tokens. */
  input: number
  /** Output tokens. */
  output: number
  /** Cache read-back tokens. */
  cacheRead: number
  /** Cache write tokens. */
  cacheWrite: number
  /** Model calls the counts cover. */
  requests: number
}

/** One aggregated `provider/model` pair, as the report serves it. */
export interface ModelCost {
  provider: string
  model: string
  usage: UsageAgg
  /** Dollars under the resolving card; null when unpriced. */
  usd: number | null
  /** Which source billed the pair, or absent when unpriced. */
  source?: 'user' | 'auto'
  /** The card that billed it, for display. */
  price?: PriceEntry
}

/** One provider's rollup. */
export interface ProviderCost {
  provider: string
  usage: UsageAgg
  usd: number
  unpricedUsdShare: boolean
  models: ModelCost[]
}

/** The whole report the HTTP face serves. */
export interface CostReport {
  currency: 'USD'
  generatedAt: number
  totalUsd: number
  total: UsageAgg
  providers: ProviderCost[]
  unpriced: ModelCost[]
  scan: {
    sessions: number
    scanning: boolean
    scanStartedAt: number | null
    lastScanFinishedAt: number | null
  }
}

/** Per-session cache row: the revision the aggregate was computed at, plus the
 *  session's time span (for the windowed report). */
export interface SessionCacheRow {
  revision: string
  /** The session's start (the header's creation stamp), epoch ms. */
  start?: number
  /** The session's end (its newest event stamp), epoch ms. */
  end?: number
  /** `provider/model` -> aggregate. */
  cost: Record<string, UsageAgg>
}

/**
 * A report's time window (epoch ms, inclusive on both ends). A session counts
 * when its span overlaps the window: `end >= from && start <= to`. A bound
 * left absent means that side of the window is open.
 */
export interface TimeWindow {
  from?: number
  to?: number
}

/** The durable scan cache on disk. */
export interface ScanCache {
  v: 1
  sessions: Record<string, SessionCacheRow>
}

/** The subset of the persistence seam the engine needs. */
export interface SessionLogReader {
  /** @returns the metadata and revision of every materialized session. */
  listSnapshots(signal?: AbortSignal): Promise<readonly { header: { id: string, seedLength?: number, createdAt: number }, revision: string }[]>
  /**
   * Inspect one stored log without publishing it.
   * @param id - the session id.
   * @returns the header and the event log.
   */
  inspect(id: string, signal?: AbortSignal): Promise<{ meta: { id: string, seedLength?: number }, events: readonly LogEvent[] }>
}

/** The event fields the engine reads; the durable SessionEvent is wider. */
export interface LogEvent {
  type: string
  /** The event's stamp (epoch ms), when the log carries one. */
  ts?: number
  data?: {
    usage?: { inputTokens: number, outputTokens: number, cacheReadTokens?: number, cacheWriteTokens?: number }
    message?: { source?: { kind?: string, provider?: string, model?: string } }
  }
}

const EMPTY_AGG: UsageAgg = { input: 0, output: 0, cacheRead: 0, cacheWrite: 0, requests: 0 }
const SCAN_CONCURRENCY = 4
const UNKNOWN = 'unknown'

/**
 * Aggregate one session log's assistant messages into `provider/model` usage.
 * The header's seed prefix (fork-inherited events the parent already billed)
 * is skipped.
 * @param events - the session's event log.
 * @param seedLength - leading events to skip, when the header names one.
 * @returns the per-`provider/model` aggregates.
 */
export function extractSessionCost(events: readonly LogEvent[], seedLength = 0): Record<string, UsageAgg> {
  const cost: Record<string, UsageAgg> = {}
  for (let i = seedLength; i < events.length; i += 1) {
    const event = events[i]
    if (event.type !== 'assistant/message') continue
    const usage = event.data?.usage
    if (usage === undefined) continue
    const source = event.data?.message?.source
    const provider = source?.kind === 'model' && source.provider !== undefined ? source.provider : UNKNOWN
    const model = source?.kind === 'model' && source.model !== undefined ? source.model : UNKNOWN
    const key = `${provider}/${model}`
    const agg = cost[key] ?? (cost[key] = { ...EMPTY_AGG })
    agg.input += usage.inputTokens ?? 0
    agg.output += usage.outputTokens ?? 0
    agg.cacheRead += usage.cacheReadTokens ?? 0
    agg.cacheWrite += usage.cacheWriteTokens ?? 0
    agg.requests += 1
  }
  return cost
}

/**
 * The incremental session-cost cache: one aggregate row per stored session,
 * keyed by snapshot revision, serialized to one JSON file.
 */
export class CostEngine {
  private readonly cache: Map<string, SessionCacheRow> = new Map()
  private scanning = false
  private scanChain: Promise<void> = Promise.resolve()
  private scanStartedAt: number | null = null
  private lastScanFinishedAt: number | null = null
  private readonly cachePath: string
  private readonly log: (message: string, error?: unknown) => void

  /**
   * @param persistence - the seam to scan through.
   * @param cachePath - where the durable aggregate cache lives.
   * @param log - warning sink for contained scan failures.
   * @param loadCache - durable cache loader (the file-backed one by default).
   * @param saveCache - durable cache saver.
   */
  constructor(
    private readonly persistence: SessionLogReader,
    cachePath: string,
    log: (message: string, error?: unknown) => void,
    loadCache?: (path: string) => ScanCache,
    saveCache?: (path: string, cache: ScanCache) => void,
  ) {
    this.cachePath = cachePath
    this.log = log
    if (loadCache !== undefined && saveCache !== undefined) {
      const file = loadCache(cachePath)
      for (const [id, row] of Object.entries(file.sessions ?? {})) this.cache.set(id, row)
      this.saveCache = saveCache
    }
  }

  private saveCache?: (path: string, cache: ScanCache) => void

  /**
   * Scan the sessions whose revision moved (or that appeared) since the last
   * scan. Reentrant calls queue behind the in-flight pass instead of racing.
   */
  refresh(): Promise<void> {
    const run = this.scanChain.then(
      () => this.scanOnce(),
      () => this.scanOnce(),
    )
    // The chain must not reject: one bad pass must not strand later refreshes.
    this.scanChain = run.catch(() => {})
    return run
  }

  /** Whether a scan pass is currently in flight. */
  get isScanning(): boolean {
    return this.scanning
  }

  /** @returns when the last finished pass settled (epoch ms), or null before the first. */
  get lastScanFinished(): number | null {
    return this.lastScanFinishedAt
  }

  /**
   * Fold the per-session aggregates into the report shape, billed through
   * the given price table.
   * @param prices - the table that bills priced pairs.
   * @param window - when set, only sessions whose span overlaps it count.
   * @returns the full report.
   */
  report(prices: PriceTable, window?: TimeWindow): CostReport {
    const byModel = new Map<string, { provider: string, model: string, usage: UsageAgg }>()
    let included = 0
    for (const row of this.cache.values()) {
      if (window !== undefined && !windowOverlaps(row, window)) continue
      included += 1
      for (const [key, agg] of Object.entries(row.cost)) {
        const slash = key.indexOf('/')
        const provider = sliceBefore(key, slash)
        const model = key.slice(slash + 1)
        const entry = byModel.get(key)
        if (entry === undefined) {
          byModel.set(key, { provider, model, usage: { input: agg.input, output: agg.output, cacheRead: agg.cacheRead, cacheWrite: agg.cacheWrite, requests: agg.requests } })
        } else {
          entry.usage.input += agg.input
          entry.usage.output += agg.output
          entry.usage.cacheRead += agg.cacheRead
          entry.usage.cacheWrite += agg.cacheWrite
          entry.usage.requests += agg.requests
        }
      }
    }

    const models: ModelCost[] = []
    const unpriced: ModelCost[] = []
    for (const { provider, model, usage } of byModel.values()) {
      const resolved = prices.resolve(provider, model)
      const modelCost: ModelCost = {
        provider,
        model,
        usage,
        usd: resolved === undefined ? null : priceUsage(usage, resolved.price),
        ...(resolved === undefined ? {} : { source: resolved.source, price: resolved.price }),
      }
      models.push(modelCost)
      if (resolved === undefined) unpriced.push(modelCost)
    }

    const byProvider = new Map<string, ProviderCost>()
    for (const modelCost of models) {
      const providerRow = byProvider.get(modelCost.provider) ?? (
        byProvider.set(modelCost.provider, {
          provider: modelCost.provider,
          usage: { ...EMPTY_AGG },
          usd: 0,
          unpricedUsdShare: false,
          models: [],
        }) && byProvider.get(modelCost.provider) as ProviderCost
      )
      const usage = providerRow.usage
      usage.input += modelCost.usage.input
      usage.output += modelCost.usage.output
      usage.cacheRead += modelCost.usage.cacheRead
      usage.cacheWrite += modelCost.usage.cacheWrite
      usage.requests += modelCost.usage.requests
      if (modelCost.usd !== null) providerRow.usd += modelCost.usd
      if (modelCost.usd === null) providerRow.unpricedUsdShare = true
      providerRow.models.push(modelCost)
    }

    const total: UsageAgg = { ...EMPTY_AGG }
    let totalUsd = 0
    const providers = [...byProvider.values()].map((row) => {
      row.models.sort((a, b) => (b.usd ?? 0) - (a.usd ?? 0) || a.model.localeCompare(b.model))
      return row
    })
    for (const row of providers) {
      total.input += row.usage.input
      total.output += row.usage.output
      total.cacheRead += row.usage.cacheRead
      total.cacheWrite += row.usage.cacheWrite
      total.requests += row.usage.requests
      totalUsd += row.usd
    }
    providers.sort((a, b) => b.usd - a.usd || a.provider.localeCompare(b.provider))
    unpriced.sort((a, b) => b.usage.input + b.usage.output - (a.usage.input + a.usage.output) || a.model.localeCompare(b.model))

    return {
      currency: 'USD',
      generatedAt: Date.now(),
      totalUsd,
      total,
      providers,
      unpriced,
      scan: {
        sessions: included,
        scanning: this.scanning,
        scanStartedAt: this.scanStartedAt,
        lastScanFinishedAt: this.lastScanFinishedAt,
      },
    }
  }

  /** One serial scan pass over the moved sessions. */
  private async scanOnce(): Promise<void> {
    if (this.scanning) return
    this.scanning = true
    this.scanStartedAt = Date.now()
    try {
      const snapshots = await this.persistence.listSnapshots()
      this.lastRevision = new Map(snapshots.map(snapshot => [snapshot.header.id, snapshot.revision]))
      const seen = new Set<string>()
      const due: { id: string, seedLength: number, createdAt?: number }[] = []
      for (const snapshot of snapshots) {
        seen.add(snapshot.header.id)
        const row = this.cache.get(snapshot.header.id)
        // A row without its time span is re-inspected once so the windowed
        // report can place the session; a moved revision always re-scans.
        const spanMissing = row !== undefined && (row.start === undefined || row.end === undefined)
        if (row === undefined || row.revision !== snapshot.revision || spanMissing) {
          due.push({ id: snapshot.header.id, seedLength: snapshot.header.seedLength ?? 0, createdAt: snapshot.header.createdAt })
        }
      }
      for (const id of [...this.cache.keys()]) {
        if (!seen.has(id)) this.cache.delete(id)
      }
      await runPool(due, SCAN_CONCURRENCY, (item) => this.scanSession(item))
      this.persist()
    } finally {
      this.scanning = false
      this.scanStartedAt = null
      this.lastScanFinishedAt = Date.now()
      this.lastRevision = null
    }
  }

  /**
   * Parse one session's log and replace its cache row at the pass's revision.
   * The row's time span (header creation stamp to newest event stamp) rides
   * along for the windowed report. A session that vanished between the
   * listing and the inspect drops out on the next pass instead of poisoning
   * the cache.
   * @param item - the session to (re)scan.
   */
  private async scanSession(item: { id: string, seedLength: number, createdAt?: number }): Promise<void> {
    try {
      const { meta, events } = await this.persistence.inspect(item.id)
      const revision = this.lastRevision?.get(item.id)
      if (revision === undefined) return
      const existing = this.cache.get(item.id)
      // A log with no stamped events still gets a span: its creation stamp
      // doubles as the end, so the span is present (and not due again).
      const start = item.createdAt ?? existing?.start
      const end = maxEventTs(events) ?? start ?? existing?.end
      this.cache.set(item.id, {
        revision,
        ...(start !== undefined ? { start } : {}),
        ...(end !== undefined ? { end } : {}),
        cost: extractSessionCost(events, meta.seedLength ?? item.seedLength),
      })
    } catch (error) {
      this.log(`cost-panel: failed to scan session ${item.id}`, error)
    }
  }

  /** Revisions from the current pass's snapshot listing; null between passes. */
  private lastRevision: Map<string, string> | null = null

  /** Write the durable cache; a failure only costs the next cold start. */
  private persist(): void {
    if (this.saveCache === undefined) return
    const sessions: Record<string, SessionCacheRow> = {}
    for (const [id, row] of this.cache) sessions[id] = row
    this.saveCache(this.cachePath, { v: 1, sessions })
  }
}

/**
 * Run `limit` workers over `items` with one task at a time per worker.
 * @param items - the work list.
 * @param limit - the worker count.
 * @param task - the per-item job.
 */
async function runPool<T>(items: T[], limit: number, task: (item: T) => Promise<void>): Promise<void> {
  let next = 0
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    for (;;) {
      const index = next
      next += 1
      if (index >= items.length) return
      await task(items[index])
    }
  })
  await Promise.all(workers)
}

/** @param key - the composite key. @param slash - the split point. @returns the left part. */
function sliceBefore(key: string, slash: number): string {
  return slash <= 0 ? key : key.slice(0, slash)
}

/**
 * Whether a cached session's span overlaps the window. A row without its span
 * cannot be placed, so a windowed report skips it until the span lands.
 * @param row - the cached session row.
 * @param window - the window to test.
 * @returns whether the session counts for the window.
 */
function windowOverlaps(row: SessionCacheRow, window: TimeWindow): boolean {
  const start = row.start
  const end = row.end
  if (start === undefined || end === undefined) return false
  if (window.from !== undefined && end < window.from) return false
  if (window.to !== undefined && start > window.to) return false
  return true
}

/**
 * The newest stamp a log's events carry.
 * @param events - the session's event log.
 * @returns the maximum event stamp, or undefined when none is stamped.
 */
function maxEventTs(events: readonly LogEvent[]): number | undefined {
  let max: number | undefined
  for (const event of events) {
    const ts = event.ts
    if (typeof ts === 'number' && (max === undefined || ts > max)) max = ts
  }
  return max
}
