import type { InjectFace, PropsLocale, PropsRuntime } from '@deepseek-ai/dsh-client-ui-slots';
import { type SettingsScope, type SnapshotStore } from '@deepseek-ai/dsh-client-runtime/client';
import { NS } from './locales.ts';
import { type PriceEntry } from './report.ts';
/** The `cost-panel` section as the card edits it. */
export interface CostSettings {
    /** Whether routes may be probed for a machine readable price listing. */
    autoFetch: boolean;
    /** How long a probed price listing stays fresh, in hours. */
    autoFetchTtlHours: number;
    /** User price cards, keyed `provider/model` or bare model id. */
    prices: Record<string, PriceEntry>;
}
/** One price-table row as the card edits it: every value as draft text. */
export interface CostPriceRow {
    /** A stable identity: rows keep it across edits, so a cell change never remounts a row. */
    id: number;
    /** The provider, or blank to match the model id on any provider. */
    provider: string;
    /** The model id. Blank drops the row on save. */
    model: string;
    /** Input price as draft text; required. */
    input: string;
    /** Output price as draft text; required. */
    output: string;
    /** Cache-read price as draft text; blank inherits the input price. */
    cacheRead: string;
    /** Cache-write price as draft text; blank inherits the input price. */
    cacheWrite: string;
}
/** The cells one row edit may address. */
export type PriceRowField = 'provider' | 'model' | 'input' | 'output' | 'cacheRead' | 'cacheWrite';
/** One model with usage but no price, as the report's list echoes it. */
export interface CostUnpricedModel {
    /** The provider the usage came from, or `unknown`. */
    provider: string;
    /** The model id the usage came from. */
    model: string;
    /** The tokens counted for it, all four buckets. */
    tokens: number;
}
/** What the card renders. */
export interface CostCardState {
    /** False until the namespace is served to this client. */
    available: boolean;
    /** Whether the Host document accepts writes. */
    writable: boolean;
    /** The staged auto-fetch switch, seeded from the section when unstaged. */
    autoFetch: boolean;
    /** The staged freshness in hours as draft text; blank reverts to the default. */
    ttl: string;
    /** The staged price rows. */
    rows: CostPriceRow[];
    /** Whether the form holds edits that a save would write. */
    dirty: boolean;
    /** Whether any staged draft is invalid, which blocks saving. */
    invalid: boolean;
    /** Whether a save is crossing the wire. */
    saving: boolean;
    /** Whether the last save did not land as staged; cleared by the next edit or save. */
    failed: boolean;
    /** Models with usage but no price, from the last report answer. */
    unpriced: CostUnpricedModel[];
    /** Whether the report has answered once; the hint list waits for it. */
    reportLoaded: boolean;
}
/** The registration-side face the card's slot entry injects. */
export interface CostCardFace {
    hooks: {
        /** Card snapshot bound by the renderer as `useCostCard`. */
        costCard: SnapshotStore<CostCardState>;
    };
    /** Stage the auto-fetch switch. */
    setAutoFetch: (value: boolean) => void;
    /** Stage the freshness draft. */
    editTtl: (text: string) => void;
    /** Stage a new empty row at the end of the table. */
    addRow: () => void;
    /** Stage the removal of one row. */
    removeRow: (index: number) => void;
    /** Stage one cell of one row. */
    editRow: (index: number, field: PriceRowField, text: string) => void;
    /** Write every staged edit, then re-seed from what the Host accepted. */
    save: () => void;
    /** Drop every staged edit. */
    discard: () => void;
}
/** Props the renderer binds for the cost card. */
export type CostCardProps = PropsRuntime<'settings.plugin.item'> & PropsLocale<typeof NS> & InjectFace<CostCardFace>;
/** Stages one card's edits over the `cost-panel` namespace and writes them on save. */
export declare class CostCardController {
    private readonly scope;
    private readonly store;
    private draftAutoFetch;
    private draftTtl;
    private draftRows;
    private saving;
    private failed;
    private unpriced;
    private reportLoaded;
    /**
     * @param scope - the bound settings scope for the `cost-panel` namespace.
     */
    constructor(scope: SettingsScope<CostSettings>);
    /**
     * Build the face the card's slot registration injects.
     * @returns the card's snapshot and its staging actions.
     */
    inject(): CostCardFace;
    /** Stage the auto-fetch switch. */
    setAutoFetch(value: boolean): void;
    /** Stage the freshness draft. */
    editTtl(text: string): void;
    /** Stage a new empty row at the end of the table. */
    addRow(): void;
    /** Stage the removal of one row. */
    removeRow(index: number): void;
    /** Stage one cell of one row. */
    editRow(index: number, field: PriceRowField, text: string): void;
    /** Replace the whole table draft and publish. */
    private stageRows;
    /** Drop every staged edit, or nothing when the form already settles. */
    discard(): void;
    /**
     * Write every staged edit, then re-seed from what the Host accepted.
     *
     * The Host is the only authority on whether a value was accepted — its
     * validators own the constraints the card only previews — so the outcome is
     * read back from the section rather than predicted here. A save that did not
     * land keeps its drafts, so the user can correct them instead of retyping.
     * @returns settlement after every write and the read-back.
     */
    save(): Promise<void>;
    /** Re-seed the unpriced-usage hint from the host report route. */
    private loadUnpriced;
    /** Publish a projection of the form, rebuilt from the scope and the drafts. */
    private publish;
    /** Build the card's state from the scope's current read and the staged drafts. */
    private project;
    /** The rows the row actions stage on top of: the draft, or the section's. */
    private currentRows;
}
/** Render the cost card. */
export declare function CostCard(props: CostCardProps): import("react").JSX.Element;
