/**
 * dsh-cost-panel — API spend over the whole session history.
 *
 * Host half of the dual-face plugin. It scans every stored session log for
 * the token counts each assistant message logged (the disjoint
 * input/output/cacheRead/cacheWrite accounting), aggregates them per
 * provider and model, and bills the aggregates through a price table that
 * merges two sources: the user's `cost-panel` settings section (always
 * winning) and an automatic probe of the configured LLM routes' machine
 * readable `/models` listings (OpenRouter and any OpenAI-compatible gateway
 * that carries `pricing` fields). The Web face reaches the result through a
 * same-origin JSON route; deployments without a web server keep the engine
 * alive but serve nothing.
 *
 * @module dsh-cost-panel
 */

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'
import type { Context } from '@deepseek-ai/cordis'
import { installSettingsSection, settingsNamespace } from '@deepseek-ai/dsh-settings'
import { dshHomePath } from '@deepseek-ai/dsh-home-paths'
import z from '@deepseek-ai/schemastery'
import { CostEngine, type CostReport, type LogEvent, type ScanCache, type TimeWindow } from './engine.ts'
import {
  AutoPriceCache, PriceTable, probeRoute,
  type AutoFetchResult, type AutoPriceStore, type PriceEntry, type ProbeTarget,
} from './pricing.ts'

/** The plugin short name, matching the settings namespace and the UI copy. */
export const name = 'cost-panel'

/** One model's price card: USD per million tokens, cache fields optional. */
export const PriceCard: z<PriceEntry> = z.object({
  input: z.number().min(0).required(),
  output: z.number().min(0).required(),
  cacheRead: z.number().min(0),
  cacheWrite: z.number().min(0),
})

/** The `cost-panel` section as composed and as the user may override it. */
export interface Config {
  /** Whether routes may be probed for a machine readable price listing. */
  autoFetch: boolean
  /** How long a probed price listing stays fresh, in hours. */
  autoFetchTtlHours: number
  /**
   * User price cards, keyed `provider/model` (exact) or bare model id
   * (applies to every provider serving that model). Wins over auto prices.
   */
  prices: Record<string, PriceEntry>
}

/** Schema for the section; doubles as the loader's config validation. */
export const ConfigSchema: z<Config> = z.object({
  autoFetch: z.boolean().default(true),
  autoFetchTtlHours: z.number().min(1).max(24 * 30).default(24),
  prices: z.dict(PriceCard).default({}),
})
/**
 * The same schema under the name the cordis registry reads (`plugin.Config`).
 * Without it the row config bypasses validation and arrives at `apply` as
 * `undefined`, which a deferred seam can no longer cover.
 */
export const Config: z<Config> = ConfigSchema

/** The settings namespace both halves join on. */
export const NS = settingsNamespace('cost-panel')

/** The scan housekeeping interval: how often the engine looks for moved logs. */
const SWEEP_INTERVAL_MS = 5 * 60_000
/** The first sweep, giving the composing surface a head start. */
const FIRST_SWEEP_MS = 5_000
/** One probe request's deadline. */
const PROBE_TIMEOUT_MS = 15_000
/** The JSON routes the web face serves. */
const REPORT_PATH = '/cost-panel/report'
const REFETCH_PATH = '/cost-panel/refetch'

/** A JSON-able HTTP response, narrowed to what the routes write. */
interface ResponseLike {
  writeHead(status: number, headers?: Record<string, string>): void
  end(body: string): void
}

/** An incoming request, narrowed to what the routes read. */
interface RequestLike {
  method?: string
  url?: string
}

/** The credentials seam's resolution of one reference, when the seam exists. */
interface CredentialSeam {
  resolve(ref: string): Promise<{ value: string } | undefined>
}

/** The settings seam's descriptor face, narrowed to what the plugin reads. */
interface SettingsSeam {
  describe(): readonly { ns: string, value: unknown }[]
}

/** The persistence seam surface the engine consumes. */
interface SessionPersistenceLike {
  listSnapshots(signal?: AbortSignal): Promise<readonly { header: { id: string, seedLength?: number, createdAt: number }, revision: string }[]>
  inspect(id: string, signal?: AbortSignal): Promise<{ meta: { id: string, seedLength?: number }, events: readonly LogEvent[] }>
}

/** The web server seam surface the routes register against. */
interface WebServerLike {
  register(route: { kind: 'exact' | 'prefix', path: string, handler: (req: RequestLike, res: ResponseLike) => void | Promise<void> }): () => void
}

/**
 * Plugin entry: wires the engine, the section, the probe loop, and the JSON
 * routes. Every capability is looked up first and, when its provider fiber
 * has not settled by apply time, consumed through a deferred `ctx.inject`
 * seam, so the same row mounts on a web deployment, a TUI, or a headless
 * profile without a loader change and independent of activation order.
 * @param ctx - the plugin context.
 * @param config - the validated composition entry (defaults applied).
 */
export function apply(ctx: Context, config: Config): void {
  let source = () => config
  const store = new AutoPriceCache(dshHomePath('storages', 'cost-panel', 'auto-prices.json'))
  let autoStore: AutoPriceStore = store.load()
  let probing = false
  let engine: CostEngine | null = null

  const ttlMs = (): number => source().autoFetchTtlHours * 3_600_000
  const autoFresh = (): boolean => new PriceTable(source().prices, autoStore).autoFresh(ttlMs(), Date.now())

  const persistAutoStore = (next: AutoPriceStore): void => {
    autoStore = next
    store.save(next)
  }

  // ── the probe round: every configured route's listing, in one pass ─────────
  async function probeRound(): Promise<void> {
    if (probing || !source().autoFetch) return
    probing = true
    try {
      const targets = await discoverTargets(ctx)
      const knownRoutes = new Set(targets.map(target => target.provider))
      const previous = { ...autoStore.prices }
      const results: AutoFetchResult[] = []
      for (const target of targets) {
        const result: AutoFetchResult = {
          provider: target.provider,
          endpoint: `${target.baseURL.replace(/\/+$/, '')}/models`,
          ok: false,
          models: 0,
          fetchedAt: Date.now(),
        }
        try {
          const cards = await withTimeout(probeRoute(target), PROBE_TIMEOUT_MS)
          if (cards !== undefined && Object.keys(cards).length > 0) {
            for (const [model, card] of Object.entries(cards)) {
              previous[`${target.provider}/${model}`] = card
            }
            result.ok = true
            result.models = Object.keys(cards).length
          } else {
            result.note = 'listing carried no pricing fields'
          }
        } catch (error) {
          result.note = error instanceof Error ? error.message : 'probe failed'
        }
        results.push(result)
      }
      // Cards for routes the deployment no longer configures stop pricing.
      for (const key of Object.keys(previous)) {
        const provider = key.slice(0, key.indexOf('/'))
        if (!knownRoutes.has(provider)) delete previous[key]
      }
      persistAutoStore({ fetchedAt: Date.now(), prices: previous, results })
    } catch (error) {
      // A whole-round failure costs the round, not the host: every caller
      // fires-and-forgets this, so a rejection here would be unhandled.
      ctx.logger.warn('cost-panel: probe round failed', error)
    } finally {
      probing = false
    }
  }

  // ── the section: the user's prices and the auto-fetch switches ─────────────
  installSettingsSection(ctx, NS, ConfigSchema, config, {
    setSource: (current) => { source = current },
    onChange: () => {
      // A switch to auto with a stale listing is the one change that should
      // act before the next sweep.
      if (source().autoFetch && !autoFresh()) void probeRound()
    },
  })

  // ── the engine: scan once the persistence seam answers ─────────────────────
  const attachEngine = (persistence: SessionPersistenceLike): void => {
    if (engine !== null) return
    engine = new CostEngine(
      persistence,
      dshHomePath('storages', 'cost-panel', 'scan-cache.json'),
      (message, error) => ctx.logger.warn(message, error),
      loadScanCache,
      saveScanCache,
    )
  }
  const persistence = ctx.get('sessionPersistence') as SessionPersistenceLike | undefined
  if (persistence !== undefined) {
    attachEngine(persistence)
  } else {
    ctx.inject(['sessionPersistence'], (sctx) => {
      attachEngine((sctx as unknown as { sessionPersistence: SessionPersistenceLike }).sessionPersistence)
    })
  }

  // ── the report body the JSON face serves ───────────────────────────────────
  const reportBody = (active: CostEngine, window?: TimeWindow): CostReport & { autoFetch: { enabled: boolean, fresh: boolean, fetchedAt: number | null, results: AutoFetchResult[] } } => ({
    ...active.report(new PriceTable(source().prices, autoStore), window),
    autoFetch: {
      enabled: source().autoFetch,
      fresh: autoFresh(),
      fetchedAt: autoStore.fetchedAt,
      results: autoStore.results,
    },
  })

  // ── the housekeeping sweep: moved logs get rescanned, listings re-probed ───
  ctx.effect(() => {
    let interval: ReturnType<typeof setInterval> | null = null
    const first = setTimeout(() => {
      // A bad pass must not take the host process down: an uncaught throw in
      // a timer callback or an unhandled rejection both kill `dsh web`, so
      // every failure path here logs and the sweep goes on.
      const tick = (): void => {
        try {
          if (engine !== null && !engine.isScanning) void engine.refresh().catch((error) => {
            ctx.logger.warn('cost-panel: sweep scan failed', error)
          })
          if (source().autoFetch && !autoFresh()) void probeRound().catch((error) => {
            ctx.logger.warn('cost-panel: probe round failed', error)
          })
        } catch (error) {
          ctx.logger.warn('cost-panel: sweep tick failed', error)
        }
      }
      tick()
      interval = setInterval(tick, SWEEP_INTERVAL_MS)
      interval.unref?.()
    }, FIRST_SWEEP_MS)
    first.unref?.()
    return () => {
      clearTimeout(first)
      if (interval !== null) clearInterval(interval)
    }
  }, 'cost-panel: sweep')

  // ── the JSON face, while a web server answers ──────────────────────────────
  // `webServer` is provided by a sibling fiber that starts in parallel with
  // ours (the web-app bundle's webserver row, itself waiting on webStartup),
  // so a one-shot read can legitimately miss it: whichever entry's import
  // settles first wins the race, and that order is filesystem-timing
  // dependent (a Windows profile-local install settles before the host
  // bundle's chain; the same plugin wins it the other way on WSL). The
  // deferred seam waits for the service regardless of activation order, and
  // the route disposer is collected on whichever fiber registered the
  // routes, so an unload removes them either way.
  const registerJsonRoutes = (scope: Context, webServer: WebServerLike): void => {
    scope.effect(() => {
      const report = webServer.register({
        kind: 'exact',
        path: REPORT_PATH,
        handler: async (req, res) => {
          try {
            if (engine === null) {
              sendJson(res, 503, { error: 'session persistence is not composed' })
              return
            }
            sendJson(res, 200, reportBody(engine, parseWindow(req.url)))
          } catch (error) {
            ctx.logger.warn('cost-panel: report failed', error)
            sendJson(res, 500, { error: 'report failed' })
          }
        },
      })
      const refetch = webServer.register({
        kind: 'exact',
        path: REFETCH_PATH,
        handler: async (req, res) => {
          if (req.method !== 'POST') {
            sendJson(res, 405, { error: 'POST only' })
            return
          }
          void probeRound()
          sendJson(res, 202, { accepted: true })
        },
      })
      return () => {
        report()
        refetch()
      }
    }, 'cost-panel: json routes')
  }
  const webServer = ctx.get('webServer') as WebServerLike | undefined
  if (webServer !== undefined) {
    registerJsonRoutes(ctx, webServer)
  } else {
    ctx.inject(['webServer'], (wctx) => {
      registerJsonRoutes(wctx, wctx.get('webServer') as WebServerLike)
    })
  }
}

/**
 * Send one JSON body.
 * @param res - the response to write.
 * @param status - the status line.
 * @param body - the JSON-serializable payload.
 */
function sendJson(res: ResponseLike, status: number, body: unknown): void {
  res.writeHead(status, { 'content-type': 'application/json', 'cache-control': 'no-store' })
  res.end(JSON.stringify(body))
}

/**
 * Read the optional `from`/`to` window (epoch ms) from a report request's
 * query string. Either bound may be absent for an open-ended window; a missing
 * or unparseable value degrades to an open bound rather than an error, so the
 * chip and the windowed sidebar share one forgiving face.
 * @param url - the request target, path plus query (or undefined).
 * @returns the window, or undefined when neither bound was given.
 */
function parseWindow(url: string | undefined): TimeWindow | undefined {
  if (url === undefined) return undefined
  const query = url.slice(url.indexOf('?') + 1)
  if (query === '') return undefined
  const params = new URLSearchParams(query)
  const window: TimeWindow = {}
  let any = false
  const from = parseEpochMs(params.get('from'))
  if (from !== undefined) { window.from = from; any = true }
  const to = parseEpochMs(params.get('to'))
  if (to !== undefined) { window.to = to; any = true }
  return any ? window : undefined
}

/**
 * Parse one epoch-ms query value.
 * @param text - the raw value, or undefined.
 * @returns the number, or undefined when absent or not a finite number.
 */
function parseEpochMs(text: string | null): number | undefined {
  if (text === null || text === '') return undefined
  const value = Number(text)
  return Number.isFinite(value) ? value : undefined
}

/**
 * Load the durable scan cache; a corrupt or missing file degrades to empty.
 * @param path - the file to read.
 * @returns the parsed cache.
 */
function loadScanCache(path: string): ScanCache {
  try {
    if (!existsSync(path)) return { v: 1, sessions: {} }
    const parsed = JSON.parse(readFileSync(path, 'utf8')) as ScanCache
    return parsed !== null && typeof parsed === 'object' && parsed.v === 1 ? parsed : { v: 1, sessions: {} }
  } catch {
    return { v: 1, sessions: {} }
  }
}

/**
 * Persist the scan cache.
 * @param path - the file to write.
 * @param cache - the cache to store.
 */
function saveScanCache(path: string, cache: ScanCache): void {
  try {
    mkdirSync(dirname(path), { recursive: true })
    writeFileSync(path, JSON.stringify(cache))
  } catch {
    // A write failure costs the next cold start, nothing more.
  }
}

/**
 * Resolve the probe targets from the LLM adapters' settings sections.
 * The pi-ai adapter keys profiles by route under `providers`; the direct
 * DeepSeek adapter carries its own endpoint at the section root.
 * @param ctx - the plugin context, for the seams.
 * @returns the routes worth probing, credentials resolved.
 */
async function discoverTargets(ctx: Context): Promise<ProbeTarget[]> {
  const settings = ctx.get('settings') as SettingsSeam | undefined
  if (settings === undefined) return []
  let descriptors: readonly { ns: string, value: unknown }[]
  try {
    descriptors = settings.describe()
  } catch {
    return []
  }

  interface Candidate { provider: string, baseURL: string, apiKeyEnv?: string }
  const candidates: Candidate[] = []
  const seen = new Set<string>()
  const push = (provider: string, baseURL: string | undefined, apiKeyEnv: string | undefined): void => {
    if (baseURL === undefined || baseURL.length === 0) return
    const key = `${provider}@${baseURL}`
    if (seen.has(key)) return
    seen.add(key)
    candidates.push({ provider, baseURL, ...(apiKeyEnv === undefined ? {} : { apiKeyEnv }) })
  }
  const pi = descriptors.find(d => d.ns === 'llm-pi-ai')?.value as { providers?: Record<string, { baseURL?: string, apiKeyEnv?: string }> } | undefined
  if (pi !== undefined && pi.providers !== undefined) {
    for (const [route, profile] of Object.entries(pi.providers)) {
      push(route, profile?.baseURL, profile?.apiKeyEnv)
    }
  }
  const deepseek = descriptors.find(d => d.ns === 'llm-deepseek')?.value as { baseURL?: string, apiKeyEnv?: string } | undefined
  if (deepseek !== undefined) push('deepseek', deepseek.baseURL, deepseek.apiKeyEnv)

  const credentials = ctx.get('credentials') as CredentialSeam | undefined
  const targets: ProbeTarget[] = []
  for (const candidate of candidates) {
    let apiKey: string | undefined
    if (candidate.apiKeyEnv !== undefined && credentials !== undefined) {
      try {
        apiKey = (await credentials.resolve(candidate.apiKeyEnv))?.value
      } catch {
        apiKey = undefined
      }
    }
    targets.push({
      provider: candidate.provider,
      baseURL: candidate.baseURL,
      ...(apiKey === undefined ? {} : { apiKey }),
    })
  }
  return targets
}

/**
 * Reject when `work` outlives `ms`.
 * @param work - the operation to bound.
 * @param ms - the deadline in milliseconds.
 * @returns the bounded promise.
 */
function withTimeout<T>(work: Promise<T>, ms: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`timed out after ${ms}ms`)), ms)
    timer.unref?.()
    work.then(
      (value) => { clearTimeout(timer); resolve(value) },
      (error) => { clearTimeout(timer); reject(error) },
    )
  })
}
