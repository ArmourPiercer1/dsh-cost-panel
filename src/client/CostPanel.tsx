/**
 * The session-header cost action: a collapsed chip showing the whole
 * deployment's API spend, expanding into a popover with the per-provider and
 * per-model breakdown. The data arrives from the host's report route; the
 * component holds no price or scan state of its own.
 *
 * @module dsh-cost-panel/client/CostPanel
 */
import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { createPortal } from 'react-dom'
import type { PropsLocale, PropsRuntime } from '@deepseek-ai/dsh-client-ui-slots'
import { IconChevronDownOutline14, IconRefreshOutline14 } from '@deepseek-ai/dsh-client-ui-primitives'
import type {} from '@deepseek-ai/dsh-client-ui-conversation/client'
import { NS, type TFn } from './locales.ts'
import {
  fetchReport, formatTokens, formatUsd, requestRefetch, timeAgo,
  type CostReport, type ModelCost,
} from './report.ts'
import css from './cost.css'

/** The header action's props: the session-kit standard share plus locale. */
export type CostPanelProps =
  PropsRuntime<'conversation.session.header.actions'>
  & PropsLocale<typeof NS>

/** Poll cadence while the popover is open. */
const OPEN_POLL_MS = 10_000
/** Poll cadence while collapsed, so the chip catches the first scan. */
const IDLE_POLL_MS = 30_000
/** The popover's CSS width (cost.css); the anchor math must match it. */
const POP_WIDTH_PX = 400
/** The margin a portaled sheet keeps from every viewport edge. */
const VIEWPORT_MARGIN_PX = 16
/** The gap between the chip's bottom edge and the sheet's top edge. */
const ANCHOR_GAP_PX = 6

/**
 * Render the collapsed spend chip and its expanded breakdown.
 * @param props - the slot's standard share and the namespace translator.
 * @returns the chip, or nothing when no report is available at all.
 */
export function CostPanel({ t }: CostPanelProps) {
  const [open, setOpen] = useState(false)
  // The portaled sheet's fixed position, computed from the chip's rect when
  // the popover opens: the header sits inside an overflow-clipping column,
  // so an in-flow dropdown cannot escape it (see cost.css .dsh-costp-pop).
  const [popPos, setPopPos] = useState<{ top: number, left: number, maxHeight: number } | null>(null)
  const [report, setReport] = useState<CostReport | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [refreshing, setRefreshing] = useState(false)
  const [now, setNow] = useState(() => Date.now())
  const rootRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const popRef = useRef<HTMLDivElement>(null)
  const openRef = useRef(open)
  openRef.current = open

  const load = useCallback(async (signal?: AbortSignal): Promise<void> => {
    try {
      setReport(await fetchReport(signal))
      setError(null)
    } catch (err) {
      if (signal?.aborted !== undefined && signal.aborted) return
      setError(err instanceof Error ? err.message : 'report unavailable')
    }
  }, [])

  // One fetch on mount for the chip, then a slow idle poll while collapsed.
  useEffect(() => {
    const controller = new AbortController()
    void load(controller.signal)
    const interval = setInterval(() => {
      if (!openRef.current) void load()
    }, IDLE_POLL_MS)
    return () => {
      controller.abort()
      clearInterval(interval)
    }
  }, [load])

  // A fast poll while the popover is open, plus the relative-time clock.
  useEffect(() => {
    if (!open) return
    const controller = new AbortController()
    void load(controller.signal)
    const interval = setInterval(() => {
      void load()
      setNow(Date.now())
    }, OPEN_POLL_MS)
    return () => {
      controller.abort()
      clearInterval(interval)
    }
  }, [open, load])

  // Outside-pointer dismissal covering BOTH the chip and the portaled sheet
  // (the sheet is not a DOM descendant of the root, so the shared primitive
  // cannot see it).
  useEffect(() => {
    if (!open) return
    const closeOutside = (event: PointerEvent): void => {
      const target = event.target
      if (!(target instanceof Node)) return
      if (rootRef.current?.contains(target) || popRef.current?.contains(target)) return
      setOpen(false)
    }
    document.addEventListener('pointerdown', closeOutside)
    return () => { document.removeEventListener('pointerdown', closeOutside) }
  }, [open])

  const openPopover = useCallback((): void => {
    const rect = triggerRef.current?.getBoundingClientRect()
    if (rect !== undefined) {
      // Right-aligned to the chip, clamped so the sheet keeps a margin from
      // every viewport edge; the height is capped by the space below the chip.
      const width = Math.min(POP_WIDTH_PX, window.innerWidth - VIEWPORT_MARGIN_PX * 2)
      const top = rect.bottom + ANCHOR_GAP_PX
      setPopPos({
        top,
        left: Math.min(Math.max(VIEWPORT_MARGIN_PX, rect.right - width), window.innerWidth - width - VIEWPORT_MARGIN_PX),
        maxHeight: Math.max(200, window.innerHeight - top - VIEWPORT_MARGIN_PX),
      })
    }
    setNow(Date.now())
    setOpen(true)
  }, [])

  const onRefresh = useCallback(async () => {
    setRefreshing(true)
    try {
      await requestRefetch()
      // The probes are network calls; give them a beat before re-reading.
      await new Promise(resolve => { setTimeout(resolve, 1500) })
      setNow(Date.now())
      await load()
    } catch {
      // The chip keeps the last good report; the footer line says the rest.
    } finally {
      setRefreshing(false)
    }
  }, [load])

  const onKeyDown = (event: KeyboardEvent<HTMLElement>): void => {
    if (event.key !== 'Escape' || !open) return
    event.preventDefault()
    setOpen(false)
    triggerRef.current?.focus()
  }

  const chipLabel = chipText(report, error, t)
  return (
    <>
      <div ref={rootRef} className={css.root} onKeyDown={onKeyDown}>
        <button
          ref={triggerRef}
          type="button"
          className={open ? `${css.trigger} ${css.triggerOpen}` : css.trigger}
          aria-expanded={open}
          aria-label={t('title')}
          title={t('title')}
          onClick={() => {
            if (open) setOpen(false)
            else openPopover()
          }}
        >
          <span className={css.amount}>{chipLabel}</span>
          <IconChevronDownOutline14 />
        </button>
      </div>
      {open && popPos !== null ? createPortal(
        <div
          ref={popRef}
          className={css.pop}
          style={{ top: popPos.top, left: popPos.left, maxHeight: popPos.maxHeight }}
          role="dialog"
          aria-label={t('title')}
          onKeyDown={onKeyDown}
        >
          <PanelBody
            report={report}
            error={error}
            now={now}
            refreshing={refreshing}
            t={t}
            onRefresh={() => { void onRefresh() }}
          />
        </div>,
        document.body,
      ) : null}
    </>
  )
}

/**
 * The collapsed chip's text: the total, or the scanning/empty states.
 * @param report - the last good report, when one arrived.
 * @param error - the last failure, when no report is in hand.
 * @param t - the namespace translator.
 * @returns the chip label.
 */
function chipText(report: CostReport | null, error: string | null, t: TFn): string {
  if (report === null) {
    if (error !== null) return t('chipUnknown')
    return '…'
  }
  if (report.scan.scanning && report.total.requests === 0) return '…'
  if (report.total.requests === 0) return t('chipEmpty')
  return formatUsd(report.totalUsd)
}

/** The popover body: total, breakdown, and the price/scan footer. */
function PanelBody(props: {
  report: CostReport | null
  error: string | null
  now: number
  refreshing: boolean
  t: TFn
  onRefresh: () => void
}) {
  const { report, error, now, refreshing, t, onRefresh } = props
  if (report === null) {
    return (
      <div className={css.warn}>
        {error ?? t('scanning')}
      </div>
    )
  }
  const { total, providers, unpriced, scan, autoFetch } = report
  const hasSpend = total.requests > 0
  return (
    <>
      <div className={css.totalRow}>
        <span className={css.totalUsd}>{formatUsd(report.totalUsd)}</span>
        <span className={css.totalSub}>
          {hasSpend
            ? t('requests', { requests: total.requests })
            : (scan.scanning ? t('scanning') : t('noSpend'))}
        </span>
      </div>
      {hasSpend ? (
        <div className={css.tokenRow}>
          <span>{t('tokensIn', { tokens: formatTokens(total.input) })}</span>
          <span>{t('tokensOut', { tokens: formatTokens(total.output) })}</span>
          {(total.cacheRead > 0 || total.cacheWrite > 0)
            ? <span>{t('cache', { tokens: formatTokens(total.cacheRead + total.cacheWrite) })}</span>
            : null}
        </div>
      ) : null}
      {unpriced.length > 0 ? (
        <div className={css.warn}>
          {t('unpricedModels', { count: unpriced.length })}
          {' · '}
          {t('unpricedTokens', { tokens: formatTokens(unpriced.reduce((sum, row) => sum + row.usage.input + row.usage.output, 0)) })}
        </div>
      ) : null}
      {hasSpend ? (
        <ul className={css.list}>
          {providers.map(provider => (
            <li key={provider.provider}>
              <div className={css.providerRow}>
                <span className={css.providerName} title={provider.provider}>{provider.provider}</span>
                {provider.unpricedUsdShare ? <span className={`${css.badge} ${css.badgeWarn}`}>{t('priceMissing')}</span> : null}
                <span className={css.usd}>{formatUsd(provider.usd)}</span>
              </div>
              {provider.models.map(model => <ModelRow key={model.model} model={model} t={t} />)}
            </li>
          ))}
        </ul>
      ) : null}
      <div className={css.footer}>
        <span>
          {scan.scanning
            ? t('scanning')
            : t('lastScan', { when: timeAgo(scan.lastScanFinishedAt, now) })}
        </span>
        <span>{autoLine(autoFetch.fresh, autoFetch.fetchedAt, autoFetch.enabled, now, t)}</span>
        {probeNotes(autoFetch.results, t)}
        <button
          type="button"
          className={css.refresh}
          disabled={!autoFetch.enabled || refreshing}
          onClick={onRefresh}
          title={t('refreshPrices')}
        >
          <IconRefreshOutline14 />
          {refreshing ? '…' : t('refreshPrices')}
        </button>
      </div>
    </>
  )
}

/** One model row under its provider. */
function ModelRow(props: { model: ModelCost, t: TFn }) {
  const { model, t } = props
  return (
    <div className={css.modelRow}>
      <span className={css.modelName} title={`${model.provider}/${model.model}`}>{model.model}</span>
      <span className={css.modelTokens}>{formatTokens(model.usage.input + model.usage.output)}</span>
      {model.source === 'user'
        ? <span className={css.badge}>{t('priceSourceUser')}</span>
        : model.source === 'auto'
          ? <span className={css.badge}>{t('priceSourceAuto')}</span>
          : <span className={`${css.badge} ${css.badgeWarn}`}>{t('priceMissing')}</span>}
      <span className={css.usd}>{model.usd === null ? '—' : formatUsd(model.usd)}</span>
    </div>
  )
}

/**
 * The footer's auto-fetch state line.
 * @param fresh - whether the listing is within its TTL.
 * @param fetchedAt - the last probe round's stamp.
 * @param enabled - whether auto-fetch is on.
 * @param now - the reference clock.
 * @param t - the namespace translator.
 * @returns the line's text.
 */
function autoLine(fresh: boolean, fetchedAt: number | null, enabled: boolean, now: number, t: TFn): string {
  if (!enabled) return t('autoPricesOff')
  if (fetchedAt === null) return t('autoPricesNone')
  return fresh
    ? t('autoPricesFresh', { when: timeAgo(fetchedAt, now) })
    : t('autoPricesStale', { when: timeAgo(fetchedAt, now) })
}

/** The footer's per-probe notes: failures and pricing-less listings only. */
function probeNotes(results: CostReport['autoFetch']['results'], t: TFn): (string | null)[] {
  return results
    .filter(result => !result.ok)
    .map(result => (result.note === 'listing carried no pricing fields'
      ? t('probeNoPricing', { provider: result.provider })
      : t('probeFailed', { provider: result.provider })))
}
