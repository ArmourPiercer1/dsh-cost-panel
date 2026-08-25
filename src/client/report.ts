/**
 * The report wire contract and fetch helpers, shared by the header panel and
 * the settings card. The types mirror the host's CostReport plus the
 * auto-fetch diagnostics the JSON face appends.
 *
 * @module dsh-cost-panel/client/report
 */

/** Disjoint token counts aggregated for one provider/model pair. */
export interface UsageAgg {
  input: number
  output: number
  cacheRead: number
  cacheWrite: number
  requests: number
}

/** One price card as the report echoes it back. */
export interface PriceEntry {
  input: number
  output: number
  cacheRead?: number
  cacheWrite?: number
}

/** One aggregated provider/model pair. */
export interface ModelCost {
  provider: string
  model: string
  usage: UsageAgg
  /** Null while unpriced. */
  usd: number | null
  source?: 'user' | 'auto'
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

/** The report body the /cost-panel/report route serves. */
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
  autoFetch: {
    enabled: boolean
    fresh: boolean
    fetchedAt: number | null
    results: {
      provider: string
      endpoint: string
      ok: boolean
      models: number
      note?: string
      fetchedAt: number
    }[]
  }
}

const REPORT_PATH = '/cost-panel/report'
const REFETCH_PATH = '/cost-panel/refetch'

/** The optional time window a report fetch can request (epoch ms, inclusive). */
export interface ReportWindow {
  from?: number
  to?: number
}

/**
 * Fetch the current report.
 * @param signal - cancellation.
 * @param window - when set, only sessions overlapping the window are billed.
 * @returns the report body.
 */
export async function fetchReport(signal?: AbortSignal, window?: ReportWindow): Promise<CostReport> {
  let path = REPORT_PATH
  const params = new URLSearchParams()
  if (window?.from !== undefined) params.set('from', String(window.from))
  if (window?.to !== undefined) params.set('to', String(window.to))
  const query = params.toString()
  if (query !== '') path += `?${query}`
  const response = await fetch(path, { signal, headers: { accept: 'application/json' } })
  if (!response.ok) throw new Error(`report fetch failed: HTTP ${response.status}`)
  return (await response.json()) as CostReport
}

/**
 * Ask the host to re-probe the configured routes for prices.
 * @param signal - cancellation.
 * @returns the host's acknowledgment.
 */
export async function requestRefetch(signal?: AbortSignal): Promise<{ accepted: boolean }> {
  const response = await fetch(REFETCH_PATH, {
    method: 'POST',
    signal,
    headers: { 'content-type': 'application/json' },
    body: '{}',
  })
  if (!response.ok) throw new Error(`refetch failed: HTTP ${response.status}`)
  return (await response.json()) as { accepted: boolean }
}

/**
 * Format one dollar amount for display.
 * @param usd - the amount in USD.
 * @returns a compact human string.
 */
export function formatUsd(usd: number): string {
  if (!Number.isFinite(usd)) return '$0'
  if (usd === 0) return '$0'
  if (usd >= 1000) return `$${(usd / 1000).toFixed(2)}k`
  if (usd >= 1) return `$${usd.toFixed(2)}`
  return `$${usd.toFixed(4)}`
}

/**
 * Format one token count compactly.
 * @param tokens - the count.
 * @returns a compact human string.
 */
export function formatTokens(tokens: number): string {
  if (tokens >= 1_000_000) return `${(tokens / 1_000_000).toFixed(1)}M`
  if (tokens >= 1_000) return `${(tokens / 1_000).toFixed(1)}k`
  return String(tokens)
}

/**
 * Format an epoch-ms stamp as a relative "how long ago" label.
 * @param at - the stamp.
 * @param now - the reference clock.
 * @returns a short relative label, or an empty string for null.
 */
export function timeAgo(at: number | null, now: number): string {
  if (at === null) return ''
  const seconds = Math.max(0, Math.floor((now - at) / 1000))
  if (seconds < 60) return `${seconds}s`
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes}m`
  const hours = Math.floor(minutes / 60)
  if (hours < 48) return `${hours}h`
  return `${Math.floor(hours / 24)}d`
}
