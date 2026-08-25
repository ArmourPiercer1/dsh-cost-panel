/**
 * The cost panel's settings card: the auto-fetch switch, the price freshness
 * TTL, the user price table, and the models that have usage but no price.
 *
 * The card stages what the user edits and writes only on save — each settings
 * write is a durable, revision-fenced document mutation, so a control that
 * committed as it settled would have turned one edit into a write the user
 * never asked for. The slot component reads through the bound snapshot
 * selector, so the controller publishes through a snapshot store, rebuilt
 * from the scope snapshot and the staged drafts together.
 *
 * The chrome is owned here, not borrowed: a client package may not value
 * import another client package, so the disclosure header, the buttons, and
 * the table are this bundle's own, styled by the plugin's own sheet.
 *
 * @module dsh-cost-panel/client/CostCard
 */
import { useState } from 'react'
import {
  IconChevronDownOutline14, IconPlusOutline16, IconTrashOutline16, IconWarningOutline16,
} from '@deepseek-ai/dsh-client-ui-primitives'
import type { InjectFace, PropsLocale, PropsRuntime } from '@deepseek-ai/dsh-client-ui-slots'
import {
  createSnapshotStore,
  type SettingsScope, type SettingsScopeSnapshot, type SnapshotStore,
} from '@deepseek-ai/dsh-client-runtime/client'
import { NS } from './locales.ts'
import { fetchReport, formatTokens, type PriceEntry } from './report.ts'
import css from './cost.css'

/** The `cost-panel` section as the card edits it. */
export interface CostSettings {
  /** Whether routes may be probed for a machine readable price listing. */
  autoFetch: boolean
  /** How long a probed price listing stays fresh, in hours. */
  autoFetchTtlHours: number
  /** User price cards, keyed `provider/model` or bare model id. */
  prices: Record<string, PriceEntry>
}

/** One price-table row as the card edits it: every value as draft text. */
export interface CostPriceRow {
  /** A stable identity: rows keep it across edits, so a cell change never remounts a row. */
  id: number
  /** The provider, or blank to match the model id on any provider. */
  provider: string
  /** The model id. Blank drops the row on save. */
  model: string
  /** Input price as draft text; required. */
  input: string
  /** Output price as draft text; required. */
  output: string
  /** Cache-read price as draft text; blank inherits the input price. */
  cacheRead: string
  /** Cache-write price as draft text; blank inherits the input price. */
  cacheWrite: string
}

/** The cells one row edit may address. */
export type PriceRowField =
  'provider' | 'model' | 'input' | 'output' | 'cacheRead' | 'cacheWrite'

/** The next row identity, handed out once per page session. */
let nextRowId = 1

/** One model with usage but no price, as the report's list echoes it. */
export interface CostUnpricedModel {
  /** The provider the usage came from, or `unknown`. */
  provider: string
  /** The model id the usage came from. */
  model: string
  /** The tokens counted for it, all four buckets. */
  tokens: number
}

/** What the card renders. */
export interface CostCardState {
  /** False until the namespace is served to this client. */
  available: boolean
  /** Whether the Host document accepts writes. */
  writable: boolean
  /** The staged auto-fetch switch, seeded from the section when unstaged. */
  autoFetch: boolean
  /** The staged freshness in hours as draft text; blank reverts to the default. */
  ttl: string
  /** The staged price rows. */
  rows: CostPriceRow[]
  /** Whether the form holds edits that a save would write. */
  dirty: boolean
  /** Whether any staged draft is invalid, which blocks saving. */
  invalid: boolean
  /** Whether a save is crossing the wire. */
  saving: boolean
  /** Whether the last save did not land as staged; cleared by the next edit or save. */
  failed: boolean
  /** Models with usage but no price, from the last report answer. */
  unpriced: CostUnpricedModel[]
  /** Whether the report has answered once; the hint list waits for it. */
  reportLoaded: boolean
}

/** The registration-side face the card's slot entry injects. */
export interface CostCardFace {
  hooks: {
    /** Card snapshot bound by the renderer as `useCostCard`. */
    costCard: SnapshotStore<CostCardState>
  }
  /** Stage the auto-fetch switch. */
  setAutoFetch: (value: boolean) => void
  /** Stage the freshness draft. */
  editTtl: (text: string) => void
  /** Stage a new empty row at the end of the table. */
  addRow: () => void
  /** Stage the removal of one row. */
  removeRow: (index: number) => void
  /** Stage one cell of one row. */
  editRow: (index: number, field: PriceRowField, text: string) => void
  /** Write every staged edit, then re-seed from what the Host accepted. */
  save: () => void
  /** Drop every staged edit. */
  discard: () => void
}

/** Props the renderer binds for the cost card. */
export type CostCardProps =
  PropsRuntime<'settings.plugin.item'>
  & PropsLocale<typeof NS>
  & InjectFace<CostCardFace>

/** The TTL bounds the Host schema enforces; the card previews them client-side. */
const TTL_MIN = 1
const TTL_MAX = 24 * 30

/** The cadence of the card's unpriced-usage read, from the host report route. */
const UNPRICED_POLL_MS = 60_000

/** Stages one card's edits over the `cost-panel` namespace and writes them on save. */
export class CostCardController {
  private readonly store: SnapshotStore<CostCardState>
  private draftAutoFetch: boolean | null = null
  private draftTtl: string | null = null
  private draftRows: CostPriceRow[] | null = null
  private saving = false
  private failed = false
  private unpriced: CostUnpricedModel[] = []
  private reportLoaded = false

  /**
   * @param scope - the bound settings scope for the `cost-panel` namespace.
   */
  constructor(private readonly scope: SettingsScope<CostSettings>) {
    this.store = createSnapshotStore<CostCardState>(this.project())
    scope.subscribe(() => { this.publish() })
    void this.loadUnpriced()
    setInterval(() => { void this.loadUnpriced() }, UNPRICED_POLL_MS)
  }

  /**
   * Build the face the card's slot registration injects.
   * @returns the card's snapshot and its staging actions.
   */
  inject(): CostCardFace {
    return {
      hooks: { costCard: this.store },
      setAutoFetch: (value) => { this.setAutoFetch(value) },
      editTtl: (text) => { this.editTtl(text) },
      addRow: () => { this.addRow() },
      removeRow: (index) => { this.removeRow(index) },
      editRow: (index, field, text) => { this.editRow(index, field, text) },
      save: () => { void this.save() },
      discard: () => { this.discard() },
    }
  }

  /** Stage the auto-fetch switch. */
  setAutoFetch(value: boolean): void {
    this.draftAutoFetch = value
    this.failed = false
    this.publish()
  }

  /** Stage the freshness draft. */
  editTtl(text: string): void {
    this.draftTtl = text
    this.failed = false
    this.publish()
  }

  /** Stage a new empty row at the end of the table. */
  addRow(): void {
    this.stageRows(this.currentRows().concat({
      id: nextRowId++, provider: '', model: '', input: '', output: '', cacheRead: '', cacheWrite: '',
    }))
  }

  /** Stage the removal of one row. */
  removeRow(index: number): void {
    this.stageRows(this.currentRows().filter((_row, i) => i !== index))
  }

  /** Stage one cell of one row. */
  editRow(index: number, field: PriceRowField, text: string): void {
    this.stageRows(this.currentRows().map((row, i) => (i === index ? { ...row, [field]: text } : row)))
  }

  /** Replace the whole table draft and publish. */
  private stageRows(rows: CostPriceRow[]): void {
    this.draftRows = rows
    this.failed = false
    this.publish()
  }

  /** Drop every staged edit, or nothing when the form already settles. */
  discard(): void {
    if (this.draftAutoFetch === null && this.draftTtl === null && this.draftRows === null && !this.failed) return
    this.draftAutoFetch = null
    this.draftTtl = null
    this.draftRows = null
    this.failed = false
    this.publish()
  }

  /**
   * Write every staged edit, then re-seed from what the Host accepted.
   *
   * The Host is the only authority on whether a value was accepted — its
   * validators own the constraints the card only previews — so the outcome is
   * read back from the section rather than predicted here. A save that did not
   * land keeps its drafts, so the user can correct them instead of retyping.
   * @returns settlement after every write and the read-back.
   */
  async save(): Promise<void> {
    if (this.saving) return
    const snapshot = this.scope.getSnapshot()
    if (snapshot.status !== 'ready' || snapshot.value === undefined) return
    const value = snapshot.value
    const ttl = this.draftTtl ?? String(value.autoFetchTtlHours)
    const rows = this.draftRows ?? rowsFromPrices(value.prices)
    if (ttlInvalid(ttl) || rowsInvalid(rows)) return

    const map = rowsToMap(rows)
    const nextAutoFetch = this.draftAutoFetch ?? value.autoFetch
    const nextTtl = ttl.trim() === '' ? null : Number(ttl.trim())
    const writes: (() => Promise<boolean>)[] = []
    if (nextAutoFetch !== value.autoFetch) {
      writes.push(async () => {
        await this.scope.set('autoFetch', nextAutoFetch)
        return this.scope.getSnapshot().value?.autoFetch === nextAutoFetch
      })
    }
    if (nextTtl === null) {
      if (userLayerHas(snapshot, 'autoFetchTtlHours')) {
        writes.push(async () => {
          await this.scope.unset('autoFetchTtlHours')
          return !userLayerHas(this.scope.getSnapshot(), 'autoFetchTtlHours')
        })
      }
    } else if (nextTtl !== value.autoFetchTtlHours) {
      writes.push(async () => {
        await this.scope.set('autoFetchTtlHours', nextTtl)
        return this.scope.getSnapshot().value?.autoFetchTtlHours === nextTtl
      })
    }
    if (!sameJson(map, value.prices)) {
      writes.push(async () => {
        await this.scope.set('prices', map)
        return sameJson(this.scope.getSnapshot().value?.prices ?? {}, map)
      })
    }

    if (writes.length === 0) {
      // Nothing a save would write: the drafts were display-only.
      this.discard()
      return
    }
    this.saving = true
    this.failed = false
    this.publish()
    let landed = true
    for (const write of writes) {
      let accepted = false
      try {
        accepted = await write()
      } catch {
        // The scope absorbs write failures into its recovery read; a thrown
        // settlement just means the read-back below will not match.
      }
      landed = landed && accepted
    }
    if (landed) {
      this.draftAutoFetch = null
      this.draftTtl = null
      this.draftRows = null
    }
    this.saving = false
    this.failed = !landed
    this.publish()
  }

  /** Re-seed the unpriced-usage hint from the host report route. */
  private async loadUnpriced(): Promise<void> {
    try {
      const report = await fetchReport()
      const next = report.unpriced.map(row => ({
        provider: row.provider,
        model: row.model,
        tokens: row.usage.input + row.usage.output + row.usage.cacheRead + row.usage.cacheWrite,
      }))
      if (this.reportLoaded && sameJson(next, this.unpriced)) return
      this.unpriced = next
      this.reportLoaded = true
    } catch {
      // The card stays usable without the hint list; the chip shows the same data.
      return
    }
    this.publish()
  }

  /** Publish a projection of the form, rebuilt from the scope and the drafts. */
  private publish(): void {
    this.store.set(this.project())
  }

  /** Build the card's state from the scope's current read and the staged drafts. */
  private project(): CostCardState {
    const snapshot = this.scope.getSnapshot()
    const value = snapshot.value
    const ttl = this.draftTtl ?? (value !== undefined ? String(value.autoFetchTtlHours) : '')
    const rows = this.draftRows ?? (value !== undefined ? rowsFromPrices(value.prices) : [])
    return {
      available: snapshot.status === 'ready',
      writable: snapshot.writable,
      autoFetch: this.draftAutoFetch ?? value?.autoFetch ?? true,
      ttl,
      rows,
      dirty: this.draftAutoFetch !== null || this.draftTtl !== null || this.draftRows !== null,
      invalid: ttlInvalid(ttl) || rowsInvalid(rows),
      saving: this.saving,
      failed: this.failed,
      unpriced: this.unpriced,
      reportLoaded: this.reportLoaded,
    }
  }

  /** The rows the row actions stage on top of: the draft, or the section's. */
  private currentRows(): CostPriceRow[] {
    return this.draftRows ?? rowsFromPrices(this.scope.getSnapshot().value?.prices ?? {})
  }
}

/** Render the cost card. */
export function CostCard(props: CostCardProps) {
  const { t } = props
  const state = props.useCostCard(snapshot => snapshot)
  const [open, setOpen] = useState(true)
  if (!state.available) {
    return (
      <li className={css.card}>
        <p className={css.cardUnavailable} role="status">{t('cardUnavailable')}</p>
      </li>
    )
  }
  const disabled = !state.writable
  const saveBlocked = !state.dirty || state.invalid || state.saving
  return (
    <li className={open ? `${css.card} ${css.cardOpen}` : css.card}>
      <button
        type="button"
        className={css.cardHeader}
        aria-expanded={open}
        aria-label={`${t(open ? 'collapse' : 'expand')}: ${t('cardTitle')}`}
        onClick={() => { setOpen(current => !current) }}
      >
        <span className={css.cardHeadText}>
          <span className={css.cardTitle}>{t('cardTitle')}</span>
          <span className={css.cardDesc}>{t('cardDescription')}</span>
        </span>
        {state.dirty ? <span className={css.dirty}>{t('unsaved')}</span> : null}
        <IconChevronDownOutline14 className={open ? `${css.chevron} ${css.chevronOpen}` : css.chevron} />
      </button>
      {open ? (
        <div className={css.cardBody}>
          {!state.writable ? <p className={css.error} role="status">{t('readOnly')}</p> : null}
          <label className={css.check}>
            <input
              type="checkbox"
              checked={state.autoFetch}
              disabled={disabled}
              onChange={event => { props.setAutoFetch(event.target.checked) }}
            />
            <span className={css.checkText}>
              <span className={css.fieldLabel}>{t('autoFetchLabel')}</span>
              <span className={css.fieldHint}>{t('autoFetchHint')}</span>
            </span>
          </label>
          <div className={css.field}>
            <label className={css.fieldLabel} htmlFor="dsh-costp-ttl">{t('ttlLabel')}</label>
            <input
              id="dsh-costp-ttl"
              className={`${css.input} ${css.inputNarrow}`}
              inputMode="decimal"
              value={state.ttl}
              disabled={disabled}
              onChange={event => { props.editTtl(event.target.value) }}
            />
            <span className={css.fieldHint}>{t('ttlHint')}</span>
          </div>
          <div className={css.field}>
            <span className={css.fieldLabel}>{t('pricesLabel')}</span>
            <span className={css.fieldHint}>{t('pricesHint')} {t('units')}</span>
            <div className={css.table}>
              <div className={css.tableHead}>
                <span>{t('providerLabel')}</span>
                <span>{t('modelLabel')}</span>
                <span>{t('inputLabel')}</span>
                <span>{t('outputLabel')}</span>
                <span>{t('cacheReadLabel')}</span>
                <span>{t('cacheWriteLabel')}</span>
                <span />
              </div>
              {state.rows.map((row, index) => (
                <div className={css.tableRow} key={row.id}>
                  <input
                    className={css.input}
                    placeholder={t('providerPlaceholder')}
                    value={row.provider}
                    disabled={disabled}
                    aria-label={t('providerLabel')}
                    onChange={event => { props.editRow(index, 'provider', event.target.value) }}
                  />
                  <input
                    className={css.input}
                    placeholder={t('modelPlaceholder')}
                    value={row.model}
                    disabled={disabled}
                    aria-label={t('modelLabel')}
                    onChange={event => { props.editRow(index, 'model', event.target.value) }}
                  />
                  <input
                    className={css.input}
                    inputMode="decimal"
                    value={row.input}
                    disabled={disabled}
                    aria-label={t('inputLabel')}
                    onChange={event => { props.editRow(index, 'input', event.target.value) }}
                  />
                  <input
                    className={css.input}
                    inputMode="decimal"
                    value={row.output}
                    disabled={disabled}
                    aria-label={t('outputLabel')}
                    onChange={event => { props.editRow(index, 'output', event.target.value) }}
                  />
                  <input
                    className={css.input}
                    inputMode="decimal"
                    value={row.cacheRead}
                    disabled={disabled}
                    aria-label={t('cacheReadLabel')}
                    onChange={event => { props.editRow(index, 'cacheRead', event.target.value) }}
                  />
                  <input
                    className={css.input}
                    inputMode="decimal"
                    value={row.cacheWrite}
                    disabled={disabled}
                    aria-label={t('cacheWriteLabel')}
                    onChange={event => { props.editRow(index, 'cacheWrite', event.target.value) }}
                  />
                  <button
                    type="button"
                    className={css.remove}
                    disabled={disabled}
                    aria-label={t('removeRow')}
                    title={t('removeRow')}
                    onClick={() => { props.removeRow(index) }}
                  >
                    <IconTrashOutline16 />
                  </button>
                </div>
              ))}
              {state.rows.length === 0 ? <p className={css.fieldHint}>{t('emptyTable')}</p> : null}
              <button
                type="button"
                className={css.addRowBtn}
                disabled={disabled}
                onClick={() => { props.addRow() }}
              >
                <IconPlusOutline16 />
                {t('addRow')}
              </button>
            </div>
          </div>
          {state.reportLoaded && state.unpriced.length > 0 ? (
            <div className={css.unpriced}>
              <span className={css.unpricedTitle}>
                <IconWarningOutline16 />
                {t('unpricedUsageTitle')}
              </span>
              <span className={css.fieldHint}>{t('unpricedUsageHint')}</span>
              <ul className={css.unpricedList}>
                {state.unpriced.map(row => (
                  <li key={`${row.provider}/${row.model}`} className={css.unpricedRow}>
                    <code title={`${row.provider}/${row.model}`}>{row.provider}</code>
                    <code title={`${row.provider}/${row.model}`}>{row.model}</code>
                    <span className={css.unpricedTokens}>{formatTokens(row.tokens)}</span>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          <div className={css.cardActions}>
            {state.invalid ? <p className={css.error} role="status">{t('saveInvalid')}</p> : null}
            {state.failed ? <p className={css.error} role="status">{t('saveFailed')}</p> : null}
            <button
              type="button"
              className={css.btn}
              disabled={!state.dirty || state.saving}
              onClick={() => { props.discard() }}
            >
              {t('discard')}
            </button>
            <button
              type="button"
              className={`${css.btn} ${css.btnPrimary}`}
              disabled={saveBlocked}
              onClick={() => { props.save() }}
            >
              {state.saving ? t('saving') : t('save')}
            </button>
          </div>
        </div>
      ) : null}
    </li>
  )
}

/** The price rows one section table renders, in stored key order. */
function rowsFromPrices(prices: Record<string, PriceEntry>): CostPriceRow[] {
  return Object.entries(prices).map(([key, card]) => {
    const split = key.indexOf('/')
    return {
      id: nextRowId++,
      provider: split === -1 ? '' : key.slice(0, split),
      model: split === -1 ? key : key.slice(split + 1),
      input: cellText(card.input),
      output: cellText(card.output),
      cacheRead: cellText(card.cacheRead),
      cacheWrite: cellText(card.cacheWrite),
    }
  })
}

/** One stored number as its cell's draft text; absent fields read blank. */
function cellText(value: number | undefined): string {
  return value === undefined ? '' : String(value)
}

/** The TTL bounds a draft must respect; blank always does. */
function ttlInvalid(text: string): boolean {
  const trimmed = text.trim()
  if (trimmed === '') return false
  const parsed = Number(trimmed)
  return !Number.isFinite(parsed) || parsed < TTL_MIN || parsed > TTL_MAX
}

/** One price cell: blank is absent, anything else must be a non-negative number. */
function cellInvalid(text: string): boolean {
  const trimmed = text.trim()
  if (trimmed === '') return false
  const parsed = Number(trimmed)
  return !Number.isFinite(parsed) || parsed < 0
}

/**
 * The table's validity: the required cells of every live row are filled and
 * parse, the optional ones parse when present, and no two rows claim one key.
 * A fully blank row (staged by add-row, never written) is inert: a save
 * drops it, so it cannot block one.
 */
function rowsInvalid(rows: CostPriceRow[]): boolean {
  const seen = new Set<string>()
  for (const row of rows) {
    const provider = row.provider.trim()
    const model = row.model.trim()
    const composite = rowComposite(provider, model)
    if (provider === '' && model === '' && row.input.trim() === '' && row.output.trim() === ''
      && row.cacheRead.trim() === '' && row.cacheWrite.trim() === '') continue
    if (composite !== '') {
      if (seen.has(composite)) return true
      seen.add(composite)
    }
    if (model === '' || row.input.trim() === '' || row.output.trim() === '') return true
    if (cellInvalid(row.input) || cellInvalid(row.output)
      || cellInvalid(row.cacheRead) || cellInvalid(row.cacheWrite)) return true
  }
  return false
}

/** The price table one save writes: rows without a model drop, blank cells omit. */
function rowsToMap(rows: CostPriceRow[]): Record<string, PriceEntry> {
  const map: Record<string, PriceEntry> = {}
  for (const row of rows) {
    const composite = rowComposite(row.provider.trim(), row.model.trim())
    if (composite === '') continue
    const card: PriceEntry = { input: requiredCell(row.input), output: requiredCell(row.output) }
    const cacheRead = cellValue(row.cacheRead)
    const cacheWrite = cellValue(row.cacheWrite)
    if (cacheRead !== undefined) card.cacheRead = cacheRead
    if (cacheWrite !== undefined) card.cacheWrite = cacheWrite
    map[composite] = card
  }
  return map
}

/** A row's stored key: a bare model id when the provider is blank. */
function rowComposite(provider: string, model: string): string {
  const trimmedModel = model.trim()
  if (trimmedModel === '') return ''
  const trimmedProvider = provider.trim()
  return trimmedProvider === '' ? trimmedModel : `${trimmedProvider}/${trimmedModel}`
}

/**
 * A required cell as its value. `rowsToMap` runs only on a table
 * `rowsInvalid` accepted, so a parse failure here is a broken invariant, not
 * user input.
 */
function requiredCell(text: string): number {
  const parsed = Number(text.trim())
  if (!Number.isFinite(parsed) || parsed < 0) throw new Error(`cost card: unparseable price ${text}`)
  return parsed
}

/** One cell's draft text as its value; blank and unparseable both read absent. */
function cellValue(text: string): number | undefined {
  const trimmed = text.trim()
  if (trimmed === '') return undefined
  const parsed = Number(trimmed)
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : undefined
}

/** Whether the user layer carries an override for the field. */
function userLayerHas(snapshot: SettingsScopeSnapshot<CostSettings>, field: string): boolean {
  const user = snapshot.user as Record<string, unknown> | undefined
  return user !== undefined && Object.hasOwn(user, field)
}

/** Structural equality over JSON-shaped data — the save's change test. */
function sameJson(a: unknown, b: unknown): boolean {
  if (a === b) return true
  if (typeof a !== 'object' || typeof b !== 'object' || a === null || b === null) return false
  if (Array.isArray(a) !== Array.isArray(b)) return false
  const left = a as Record<string, unknown>
  const right = b as Record<string, unknown>
  const leftKeys = Object.keys(left)
  const rightKeys = Object.keys(right)
  if (leftKeys.length !== rightKeys.length) return false
  for (const key of leftKeys) {
    if (!Object.hasOwn(right, key)) return false
    if (!sameJson(left[key], right[key])) return false
  }
  return true
}
