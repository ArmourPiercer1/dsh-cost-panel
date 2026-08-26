// src/index.ts
import { existsSync as existsSync2, mkdirSync as mkdirSync2, readFileSync as readFileSync2, writeFileSync as writeFileSync2 } from "node:fs";
import { dirname as dirname2 } from "node:path";
import { installSettingsSection, settingsNamespace } from "@deepseek-ai/dsh-settings";
import { dshHomePath } from "@deepseek-ai/dsh-home-paths";
import z from "@deepseek-ai/schemastery";

// src/pricing.ts
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
var EMPTY_STORE = { fetchedAt: null, prices: {}, results: [] };
var AutoPriceCache = class {
  /** @param path - the JSON file the cache lives in. */
  constructor(path) {
    this.path = path;
  }
  /** @returns the stored store, or the empty store when absent or unreadable. */
  load() {
    try {
      if (!existsSync(this.path)) return structuredClone(EMPTY_STORE);
      const raw = JSON.parse(readFileSync(this.path, "utf8"));
      return {
        fetchedAt: typeof raw.fetchedAt === "number" ? raw.fetchedAt : null,
        prices: raw.prices && typeof raw.prices === "object" ? raw.prices : {},
        results: Array.isArray(raw.results) ? raw.results : []
      };
    } catch {
      return structuredClone(EMPTY_STORE);
    }
  }
  /**
   * Persist one store.
   * @param store - the store to write.
   */
  save(store) {
    try {
      mkdirSync(dirname(this.path), { recursive: true });
      writeFileSync(this.path, JSON.stringify(store, void 0, 2));
    } catch {
    }
  }
};
var PriceTable = class {
  /**
   * @param user - the user-layer price map (`provider/model` or bare model id keys).
   * @param auto - the auto-fetched store.
   */
  constructor(user, auto) {
    this.user = user;
    this.auto = auto;
  }
  /**
   * Resolve one model's price card and its winning source.
   * @param provider - the route that served the tokens.
   * @param model - the model id that served them.
   * @returns the card plus which source won, or undefined when unpriced.
   */
  resolve(provider, model) {
    const exact = this.user[`${provider}/${model}`];
    if (exact !== void 0) return { price: exact, source: "user" };
    if (model in this.user) return { price: this.user[model], source: "user" };
    const autoPrice = this.auto.prices[`${provider}/${model}`];
    if (autoPrice !== void 0) return { price: autoPrice, source: "auto" };
    return void 0;
  }
  /**
   * Whether the auto store is fresh against the configured TTL.
   * @param ttlMs - the staleness bound.
   * @param now - the reference clock (epoch ms).
   * @returns true when a probe round settled within the bound.
   */
  autoFresh(ttlMs, now) {
    return this.auto.fetchedAt !== null && now - this.auto.fetchedAt < ttlMs;
  }
  /** @returns the auto store this table reads from. */
  get autoStore() {
    return this.auto;
  }
};
function priceUsage(usage, price) {
  return (usage.input * price.input + usage.output * price.output + usage.cacheRead * (price.cacheRead ?? price.input) + usage.cacheWrite * (price.cacheWrite ?? price.input)) / 1e6;
}
function pricingFromListingEntry(entry) {
  const pricing = entry.pricing;
  if (pricing === void 0 || typeof pricing !== "object" || pricing === null) return void 0;
  const p = pricing;
  const pick = (...keys) => {
    for (const key of keys) {
      const value = p[key];
      const num = typeof value === "string" ? Number(value) : typeof value === "number" ? value : NaN;
      if (Number.isFinite(num) && num >= 0) return num * 1e6;
    }
    return void 0;
  };
  const input = pick("prompt", "input", "input_token");
  const output = pick("completion", "output", "output_token");
  if (input === void 0 || output === void 0) return void 0;
  const card = { input, output };
  const cacheRead = pick("cache_read", "cacheRead", "cached_prompt");
  if (cacheRead !== void 0) card.cacheRead = cacheRead;
  const cacheWrite = pick("cache_write", "cacheWrite", "write_cache");
  if (cacheWrite !== void 0) card.cacheWrite = cacheWrite;
  return card;
}
function pricingFromListing(body) {
  const found = {};
  const list = asListingArray(body);
  if (list === void 0) return found;
  for (const item of list) {
    if (item === null || typeof item !== "object") continue;
    const entry = item;
    const id = typeof entry.id === "string" ? entry.id : void 0;
    if (id === void 0) continue;
    const card = pricingFromListingEntry(entry);
    if (card !== void 0) found[id] = card;
  }
  return found;
}
function asListingArray(body) {
  if (Array.isArray(body)) return body;
  if (body === null || typeof body !== "object") return void 0;
  const record = body;
  for (const key of ["data", "models"]) {
    if (Array.isArray(record[key])) return record[key];
  }
  return void 0;
}
async function probeRoute(target, signal, fetchImpl = fetch) {
  const candidates = target.baseURL.replace(/\/+$/, "");
  const urls = [`${candidates}/models`];
  if (!candidates.endsWith("/v1")) urls.push(`${candidates}/v1/models`);
  let lastError;
  for (const url of urls) {
    try {
      const response = await fetchImpl(url, {
        method: "GET",
        headers: target.apiKey === void 0 ? {} : { authorization: `Bearer ${target.apiKey}` },
        signal
      });
      if (response.status === 404) {
        lastError = new Error(`HTTP 404 at ${url}`);
        continue;
      }
      if (!response.ok) throw new Error(`HTTP ${response.status} at ${url}`);
      const body = await response.json();
      return pricingFromListing(body);
    } catch (error) {
      if (signal?.aborted !== void 0 && signal.aborted) throw error;
      lastError = error;
    }
  }
  throw lastError instanceof Error ? lastError : new Error(`probe of ${target.baseURL} failed`);
}

// src/engine.ts
var EMPTY_AGG = { input: 0, output: 0, cacheRead: 0, cacheWrite: 0, requests: 0 };
var SCAN_CONCURRENCY = 4;
var UNKNOWN = "unknown";
function extractSessionCost(events, seedLength = 0) {
  const cost = {};
  for (let i = seedLength; i < events.length; i += 1) {
    const event = events[i];
    if (event.type !== "assistant/message") continue;
    const usage = event.data?.usage;
    if (usage === void 0) continue;
    const source = event.data?.message?.source;
    const provider = source?.kind === "model" && source.provider !== void 0 ? source.provider : UNKNOWN;
    const model = source?.kind === "model" && source.model !== void 0 ? source.model : UNKNOWN;
    const key = `${provider}/${model}`;
    const agg = cost[key] ?? (cost[key] = { ...EMPTY_AGG });
    agg.input += usage.inputTokens ?? 0;
    agg.output += usage.outputTokens ?? 0;
    agg.cacheRead += usage.cacheReadTokens ?? 0;
    agg.cacheWrite += usage.cacheWriteTokens ?? 0;
    agg.requests += 1;
  }
  return cost;
}
var CostEngine = class {
  /**
   * @param persistence - the seam to scan through.
   * @param cachePath - where the durable aggregate cache lives.
   * @param log - warning sink for contained scan failures.
   * @param loadCache - durable cache loader (the file-backed one by default).
   * @param saveCache - durable cache saver.
   */
  constructor(persistence, cachePath, log, loadCache, saveCache) {
    this.persistence = persistence;
    this.cachePath = cachePath;
    this.log = log;
    if (loadCache !== void 0 && saveCache !== void 0) {
      const file = loadCache(cachePath);
      for (const [id, row] of Object.entries(file.sessions ?? {})) this.cache.set(id, row);
      this.saveCache = saveCache;
    }
  }
  cache = /* @__PURE__ */ new Map();
  scanning = false;
  scanChain = Promise.resolve();
  scanStartedAt = null;
  lastScanFinishedAt = null;
  cachePath;
  log;
  saveCache;
  /**
   * Scan the sessions whose revision moved (or that appeared) since the last
   * scan. Reentrant calls queue behind the in-flight pass instead of racing.
   */
  refresh() {
    const run = this.scanChain.then(
      () => this.scanOnce(),
      () => this.scanOnce()
    );
    this.scanChain = run.catch(() => {
    });
    return run;
  }
  /** Whether a scan pass is currently in flight. */
  get isScanning() {
    return this.scanning;
  }
  /** @returns when the last finished pass settled (epoch ms), or null before the first. */
  get lastScanFinished() {
    return this.lastScanFinishedAt;
  }
  /**
   * Fold the per-session aggregates into the report shape, billed through
   * the given price table.
   * @param prices - the table that bills priced pairs.
   * @param window - when set, only sessions whose span overlaps it count.
   * @returns the full report.
   */
  report(prices, window) {
    const byModel = /* @__PURE__ */ new Map();
    let included = 0;
    for (const row of this.cache.values()) {
      if (window !== void 0 && !windowOverlaps(row, window)) continue;
      included += 1;
      for (const [key, agg] of Object.entries(row.cost)) {
        const slash = key.indexOf("/");
        const provider = sliceBefore(key, slash);
        const model = key.slice(slash + 1);
        const entry = byModel.get(key);
        if (entry === void 0) {
          byModel.set(key, { provider, model, usage: { input: agg.input, output: agg.output, cacheRead: agg.cacheRead, cacheWrite: agg.cacheWrite, requests: agg.requests } });
        } else {
          entry.usage.input += agg.input;
          entry.usage.output += agg.output;
          entry.usage.cacheRead += agg.cacheRead;
          entry.usage.cacheWrite += agg.cacheWrite;
          entry.usage.requests += agg.requests;
        }
      }
    }
    const models = [];
    const unpriced = [];
    for (const { provider, model, usage } of byModel.values()) {
      const resolved = prices.resolve(provider, model);
      const modelCost = {
        provider,
        model,
        usage,
        usd: resolved === void 0 ? null : priceUsage(usage, resolved.price),
        ...resolved === void 0 ? {} : { source: resolved.source, price: resolved.price }
      };
      models.push(modelCost);
      if (resolved === void 0) unpriced.push(modelCost);
    }
    const byProvider = /* @__PURE__ */ new Map();
    for (const modelCost of models) {
      const providerRow = byProvider.get(modelCost.provider) ?? (byProvider.set(modelCost.provider, {
        provider: modelCost.provider,
        usage: { ...EMPTY_AGG },
        usd: 0,
        unpricedUsdShare: false,
        models: []
      }) && byProvider.get(modelCost.provider));
      const usage = providerRow.usage;
      usage.input += modelCost.usage.input;
      usage.output += modelCost.usage.output;
      usage.cacheRead += modelCost.usage.cacheRead;
      usage.cacheWrite += modelCost.usage.cacheWrite;
      usage.requests += modelCost.usage.requests;
      if (modelCost.usd !== null) providerRow.usd += modelCost.usd;
      if (modelCost.usd === null) providerRow.unpricedUsdShare = true;
      providerRow.models.push(modelCost);
    }
    const total = { ...EMPTY_AGG };
    let totalUsd = 0;
    const providers = [...byProvider.values()].map((row) => {
      row.models.sort((a, b) => (b.usd ?? 0) - (a.usd ?? 0) || a.model.localeCompare(b.model));
      return row;
    });
    for (const row of providers) {
      total.input += row.usage.input;
      total.output += row.usage.output;
      total.cacheRead += row.usage.cacheRead;
      total.cacheWrite += row.usage.cacheWrite;
      total.requests += row.usage.requests;
      totalUsd += row.usd;
    }
    providers.sort((a, b) => b.usd - a.usd || a.provider.localeCompare(b.provider));
    unpriced.sort((a, b) => b.usage.input + b.usage.output - (a.usage.input + a.usage.output) || a.model.localeCompare(b.model));
    return {
      currency: "USD",
      generatedAt: Date.now(),
      totalUsd,
      total,
      providers,
      unpriced,
      scan: {
        sessions: included,
        scanning: this.scanning,
        scanStartedAt: this.scanStartedAt,
        lastScanFinishedAt: this.lastScanFinishedAt
      }
    };
  }
  /** One serial scan pass over the moved sessions. */
  async scanOnce() {
    if (this.scanning) return;
    this.scanning = true;
    this.scanStartedAt = Date.now();
    try {
      const snapshots = await this.persistence.listSnapshots();
      this.lastRevision = new Map(snapshots.map((snapshot) => [snapshot.header.id, snapshot.revision]));
      const seen = /* @__PURE__ */ new Set();
      const due = [];
      for (const snapshot of snapshots) {
        seen.add(snapshot.header.id);
        const row = this.cache.get(snapshot.header.id);
        const spanMissing = row !== void 0 && (row.start === void 0 || row.end === void 0);
        if (row === void 0 || row.revision !== snapshot.revision || spanMissing) {
          due.push({ id: snapshot.header.id, seedLength: snapshot.header.seedLength ?? 0, createdAt: snapshot.header.createdAt });
        }
      }
      for (const id of [...this.cache.keys()]) {
        if (!seen.has(id)) this.cache.delete(id);
      }
      await runPool(due, SCAN_CONCURRENCY, (item) => this.scanSession(item));
      this.persist();
    } finally {
      this.scanning = false;
      this.scanStartedAt = null;
      this.lastScanFinishedAt = Date.now();
      this.lastRevision = null;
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
  async scanSession(item) {
    try {
      const { meta, events } = await this.persistence.inspect(item.id);
      const revision = this.lastRevision?.get(item.id);
      if (revision === void 0) return;
      const existing = this.cache.get(item.id);
      const start = item.createdAt ?? existing?.start;
      const end = maxEventTs(events) ?? start ?? existing?.end;
      this.cache.set(item.id, {
        revision,
        ...start !== void 0 ? { start } : {},
        ...end !== void 0 ? { end } : {},
        cost: extractSessionCost(events, meta.seedLength ?? item.seedLength)
      });
    } catch (error) {
      this.log(`cost-panel: failed to scan session ${item.id}`, error);
    }
  }
  /** Revisions from the current pass's snapshot listing; null between passes. */
  lastRevision = null;
  /** Write the durable cache; a failure only costs the next cold start. */
  persist() {
    if (this.saveCache === void 0) return;
    const sessions = {};
    for (const [id, row] of this.cache) sessions[id] = row;
    this.saveCache(this.cachePath, { v: 1, sessions });
  }
};
async function runPool(items, limit, task) {
  let next = 0;
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    for (; ; ) {
      const index = next;
      next += 1;
      if (index >= items.length) return;
      await task(items[index]);
    }
  });
  await Promise.all(workers);
}
function sliceBefore(key, slash) {
  return slash <= 0 ? key : key.slice(0, slash);
}
function windowOverlaps(row, window) {
  const start = row.start;
  const end = row.end;
  if (start === void 0 || end === void 0) return false;
  if (window.from !== void 0 && end < window.from) return false;
  if (window.to !== void 0 && start > window.to) return false;
  return true;
}
function maxEventTs(events) {
  let max;
  for (const event of events) {
    const ts = event.ts;
    if (typeof ts === "number" && (max === void 0 || ts > max)) max = ts;
  }
  return max;
}

// src/index.ts
var name = "cost-panel";
var PriceCard = z.object({
  input: z.number().min(0).required(),
  output: z.number().min(0).required(),
  cacheRead: z.number().min(0),
  cacheWrite: z.number().min(0)
});
var ConfigSchema = z.object({
  autoFetch: z.boolean().default(true),
  autoFetchTtlHours: z.number().min(1).max(24 * 30).default(24),
  prices: z.dict(PriceCard).default({})
});
var Config = ConfigSchema;
var NS = settingsNamespace("cost-panel");
var SWEEP_INTERVAL_MS = 5 * 6e4;
var FIRST_SWEEP_MS = 5e3;
var PROBE_TIMEOUT_MS = 15e3;
var REPORT_PATH = "/cost-panel/report";
var REFETCH_PATH = "/cost-panel/refetch";
function apply(ctx, config) {
  let source = () => config;
  const store = new AutoPriceCache(dshHomePath("storages", "cost-panel", "auto-prices.json"));
  let autoStore = store.load();
  let probing = false;
  let engine = null;
  const ttlMs = () => source().autoFetchTtlHours * 36e5;
  const autoFresh = () => new PriceTable(source().prices, autoStore).autoFresh(ttlMs(), Date.now());
  const persistAutoStore = (next) => {
    autoStore = next;
    store.save(next);
  };
  async function probeRound() {
    if (probing || !source().autoFetch) return;
    probing = true;
    try {
      const targets = await discoverTargets(ctx);
      const knownRoutes = new Set(targets.map((target) => target.provider));
      const previous = { ...autoStore.prices };
      const results = [];
      for (const target of targets) {
        const result = {
          provider: target.provider,
          endpoint: `${target.baseURL.replace(/\/+$/, "")}/models`,
          ok: false,
          models: 0,
          fetchedAt: Date.now()
        };
        try {
          const cards = await withTimeout(probeRoute(target), PROBE_TIMEOUT_MS);
          if (cards !== void 0 && Object.keys(cards).length > 0) {
            for (const [model, card] of Object.entries(cards)) {
              previous[`${target.provider}/${model}`] = card;
            }
            result.ok = true;
            result.models = Object.keys(cards).length;
          } else {
            result.note = "listing carried no pricing fields";
          }
        } catch (error) {
          result.note = error instanceof Error ? error.message : "probe failed";
        }
        results.push(result);
      }
      for (const key of Object.keys(previous)) {
        const provider = key.slice(0, key.indexOf("/"));
        if (!knownRoutes.has(provider)) delete previous[key];
      }
      persistAutoStore({ fetchedAt: Date.now(), prices: previous, results });
    } catch (error) {
      ctx.logger.warn("cost-panel: probe round failed", error);
    } finally {
      probing = false;
    }
  }
  installSettingsSection(ctx, NS, ConfigSchema, config, {
    setSource: (current) => {
      source = current;
    },
    onChange: () => {
      if (source().autoFetch && !autoFresh()) void probeRound();
    }
  });
  const attachEngine = (persistence2) => {
    if (engine !== null) return;
    engine = new CostEngine(
      persistence2,
      dshHomePath("storages", "cost-panel", "scan-cache.json"),
      (message, error) => ctx.logger.warn(message, error),
      loadScanCache,
      saveScanCache
    );
  };
  const persistence = ctx.get("sessionPersistence");
  if (persistence !== void 0) {
    attachEngine(persistence);
  } else {
    ctx.inject(["sessionPersistence"], (sctx) => {
      attachEngine(sctx.sessionPersistence);
    });
  }
  const reportBody = (active, window) => ({
    ...active.report(new PriceTable(source().prices, autoStore), window),
    autoFetch: {
      enabled: source().autoFetch,
      fresh: autoFresh(),
      fetchedAt: autoStore.fetchedAt,
      results: autoStore.results
    }
  });
  ctx.effect(() => {
    let interval = null;
    const first = setTimeout(() => {
      const tick = () => {
        try {
          if (engine !== null && !engine.isScanning) void engine.refresh().catch((error) => {
            ctx.logger.warn("cost-panel: sweep scan failed", error);
          });
          if (source().autoFetch && !autoFresh()) void probeRound().catch((error) => {
            ctx.logger.warn("cost-panel: probe round failed", error);
          });
        } catch (error) {
          ctx.logger.warn("cost-panel: sweep tick failed", error);
        }
      };
      tick();
      interval = setInterval(tick, SWEEP_INTERVAL_MS);
      interval.unref?.();
    }, FIRST_SWEEP_MS);
    first.unref?.();
    return () => {
      clearTimeout(first);
      if (interval !== null) clearInterval(interval);
    };
  }, "cost-panel: sweep");
  const registerJsonRoutes = (scope, webServer2) => {
    scope.effect(() => {
      const report = webServer2.register({
        kind: "exact",
        path: REPORT_PATH,
        handler: async (req, res) => {
          try {
            if (engine === null) {
              sendJson(res, 503, { error: "session persistence is not composed" });
              return;
            }
            sendJson(res, 200, reportBody(engine, parseWindow(req.url)));
          } catch (error) {
            ctx.logger.warn("cost-panel: report failed", error);
            sendJson(res, 500, { error: "report failed" });
          }
        }
      });
      const refetch = webServer2.register({
        kind: "exact",
        path: REFETCH_PATH,
        handler: async (req, res) => {
          if (req.method !== "POST") {
            sendJson(res, 405, { error: "POST only" });
            return;
          }
          void probeRound();
          sendJson(res, 202, { accepted: true });
        }
      });
      return () => {
        report();
        refetch();
      };
    }, "cost-panel: json routes");
  };
  const webServer = ctx.get("webServer");
  if (webServer !== void 0) {
    registerJsonRoutes(ctx, webServer);
  } else {
    ctx.inject(["webServer"], (wctx) => {
      registerJsonRoutes(wctx, wctx.get("webServer"));
    });
  }
}
function sendJson(res, status, body) {
  res.writeHead(status, { "content-type": "application/json", "cache-control": "no-store" });
  res.end(JSON.stringify(body));
}
function parseWindow(url) {
  if (url === void 0) return void 0;
  const query = url.slice(url.indexOf("?") + 1);
  if (query === "") return void 0;
  const params = new URLSearchParams(query);
  const window = {};
  let any = false;
  const from = parseEpochMs(params.get("from"));
  if (from !== void 0) {
    window.from = from;
    any = true;
  }
  const to = parseEpochMs(params.get("to"));
  if (to !== void 0) {
    window.to = to;
    any = true;
  }
  return any ? window : void 0;
}
function parseEpochMs(text) {
  if (text === null || text === "") return void 0;
  const value = Number(text);
  return Number.isFinite(value) ? value : void 0;
}
function loadScanCache(path) {
  try {
    if (!existsSync2(path)) return { v: 1, sessions: {} };
    const parsed = JSON.parse(readFileSync2(path, "utf8"));
    return parsed !== null && typeof parsed === "object" && parsed.v === 1 ? parsed : { v: 1, sessions: {} };
  } catch {
    return { v: 1, sessions: {} };
  }
}
function saveScanCache(path, cache) {
  try {
    mkdirSync2(dirname2(path), { recursive: true });
    writeFileSync2(path, JSON.stringify(cache));
  } catch {
  }
}
async function discoverTargets(ctx) {
  const settings = ctx.get("settings");
  if (settings === void 0) return [];
  let descriptors;
  try {
    descriptors = settings.describe();
  } catch {
    return [];
  }
  const candidates = [];
  const seen = /* @__PURE__ */ new Set();
  const push = (provider, baseURL, apiKeyEnv) => {
    if (baseURL === void 0 || baseURL.length === 0) return;
    const key = `${provider}@${baseURL}`;
    if (seen.has(key)) return;
    seen.add(key);
    candidates.push({ provider, baseURL, ...apiKeyEnv === void 0 ? {} : { apiKeyEnv } });
  };
  const pi = descriptors.find((d) => d.ns === "llm-pi-ai")?.value;
  if (pi !== void 0 && pi.providers !== void 0) {
    for (const [route, profile] of Object.entries(pi.providers)) {
      push(route, profile?.baseURL, profile?.apiKeyEnv);
    }
  }
  const deepseek = descriptors.find((d) => d.ns === "llm-deepseek")?.value;
  if (deepseek !== void 0) push("deepseek", deepseek.baseURL, deepseek.apiKeyEnv);
  const credentials = ctx.get("credentials");
  const targets = [];
  for (const candidate of candidates) {
    let apiKey;
    if (candidate.apiKeyEnv !== void 0 && credentials !== void 0) {
      try {
        apiKey = (await credentials.resolve(candidate.apiKeyEnv))?.value;
      } catch {
        apiKey = void 0;
      }
    }
    targets.push({
      provider: candidate.provider,
      baseURL: candidate.baseURL,
      ...apiKey === void 0 ? {} : { apiKey }
    });
  }
  return targets;
}
function withTimeout(work, ms) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`timed out after ${ms}ms`)), ms);
    timer.unref?.();
    work.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (error) => {
        clearTimeout(timer);
        reject(error);
      }
    );
  });
}
export {
  Config,
  ConfigSchema,
  NS,
  PriceCard,
  apply,
  name
};
