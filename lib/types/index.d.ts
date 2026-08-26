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
import type { Context } from '@deepseek-ai/cordis';
import z from '@deepseek-ai/schemastery';
import { type PriceEntry } from './pricing.ts';
/** The plugin short name, matching the settings namespace and the UI copy. */
export declare const name = "cost-panel";
/** One model's price card: USD per million tokens, cache fields optional. */
export declare const PriceCard: z<PriceEntry>;
/** The `cost-panel` section as composed and as the user may override it. */
export interface Config {
    /** Whether routes may be probed for a machine readable price listing. */
    autoFetch: boolean;
    /** How long a probed price listing stays fresh, in hours. */
    autoFetchTtlHours: number;
    /**
     * User price cards, keyed `provider/model` (exact) or bare model id
     * (applies to every provider serving that model). Wins over auto prices.
     */
    prices: Record<string, PriceEntry>;
}
/** Schema for the section; doubles as the loader's config validation. */
export declare const ConfigSchema: z<Config>;
/**
 * The same schema under the name the cordis registry reads (`plugin.Config`).
 * Without it the row config bypasses validation and arrives at `apply` as
 * `undefined`, which a deferred seam can no longer cover.
 */
export declare const Config: z<Config>;
/** The settings namespace both halves join on. */
export declare const NS: import("@deepseek-ai/dsh-settings").SettingsNamespace;
/**
 * Plugin entry: wires the engine, the section, the probe loop, and the JSON
 * routes. Every capability is looked up first and, when its provider fiber
 * has not settled by apply time, consumed through a deferred `ctx.inject`
 * seam, so the same row mounts on a web deployment, a TUI, or a headless
 * profile without a loader change and independent of activation order.
 * @param ctx - the plugin context.
 * @param config - the validated composition entry (defaults applied).
 */
export declare function apply(ctx: Context, config: Config): void;
