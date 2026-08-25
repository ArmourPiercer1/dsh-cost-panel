/**
 * The sidebar-foot spend widget: the whole deployment's API spend over a
 * chosen window. Collapsed by default, it is one line — cost, the window's
 * label, the amount. Expanded, it shows the window selector: presets that
 * roll from "now" (1 day, 7 days, 30 days, this month, all time) plus exact
 * start/end days via segmented date inputs, and the windowed totals —
 * dollars, requests, tokens, and the session count that overlaps the window.
 * The 56px rail collapses the widget to a single button that re-expands the
 * column.
 *
 * The chosen window (preset or exact days) is remembered in a module
 * variable across the column's fold remounts within the page session; the
 * expanded state is not — the panel always starts on its collapsed line.
 *
 * The data crosses the same same-origin report route as the header chip,
 * with the window in the query string; the widget holds no price or scan
 * state of its own.
 *
 * @module dsh-cost-panel/client/CostSidebar
 */
import { useCallback, useEffect, useState } from 'react'
import type { PropsLocale, PropsRuntime } from '@deepseek-ai/dsh-client-ui-slots'
import { IconChevronUpOutline14 } from '@deepseek-ai/dsh-client-ui-primitives'
// Type-only: pulls the sidebar's SlotMap merge (the 'sidebar.footer.action'
// entry) so PropsRuntime<'sidebar.footer.action'> resolves.
import type {} from '@deepseek-ai/dsh-client-ui-sidebar/client'
import { NS, type CostPanelKey, type TFn } from './locales.ts'
import { SegmentedDate, EMPTY_SEGS, type DateSegs } from './SegmentedDate.tsx'
import {
  fetchReport, formatTokens, formatUsd,
  type CostReport, type ReportWindow,
} from './report.ts'
import css from './cost.css'

/** The footer action's props: the shell's wide flag, the injected expand, locale. */
export type CostSidebarProps =
  PropsRuntime<'sidebar.footer.action'>
  & {
    /** Re-expand the column from the rail seat. */
    expandSidebar: () => void
  }
  & PropsLocale<typeof NS>

/** One of the preset windows, or `custom` for the exact day bounds. */
export type WindowPreset = '1d' | '7d' | '30d' | 'month' | 'all' | 'custom'

/** The presets the expanded widget offers, in display order. */
const PRESETS: ReadonlyArray<Exclude<WindowPreset, 'custom'>> =
  ['1d', '7d', '30d', 'month', 'all']

/** Each preset's label key. */
const PRESET_LABELS: Record<Exclude<WindowPreset, 'custom'>, CostPanelKey> = {
  '1d': 'sidePreset1d',
  '7d': 'sidePreset7d',
  '30d': 'sidePreset30d',
  month: 'sidePresetMonth',
  all: 'sidePresetAll',
}

/** Poll cadence: the window rarely changes and scans move on minute scales. */
const POLL_MS = 60_000

/** One day in milliseconds. */
const DAY_MS = 86_400_000

/**
 * The window choice remembered within the page session: it survives the
 * sidebar column's fold remount, while the expanded state never does.
 */
let remembered: { preset: WindowPreset, from: DateSegs, to: DateSegs } = {
  preset: 'all',
  from: { ...EMPTY_SEGS },
  to: { ...EMPTY_SEGS },
}

/** One calendar day, local time, as the three digit strings the inputs hold. */
function segsOf(stamp: number): DateSegs {
  const date = new Date(stamp)
  return {
    y: String(date.getFullYear()),
    m: String(date.getMonth() + 1).padStart(2, '0'),
    d: String(date.getDate()).padStart(2, '0'),
  }
}

/**
 * The day bounds a preset covers as of `now`: the rolling presets from N
 * days ago (or the month's first day) through today, all-time no bounds.
 * Shown in the date inputs so a preset reads as an editable range.
 * @param preset - the chosen preset, never `custom`.
 * @param now - the stamp the preset rolls from.
 * @returns the from/to day bounds the inputs display.
 */
function presetSe(preset: Exclude<WindowPreset, 'custom'>, now: number): { from: DateSegs, to: DateSegs } {
  const today = segsOf(now)
  switch (preset) {
    case 'all':
      return { from: { ...EMPTY_SEGS }, to: { ...EMPTY_SEGS } }
    case '1d':
    case '7d':
    case '30d': {
      const days = preset === '1d' ? 1 : preset === '7d' ? 7 : 30
      return { from: segsOf(now - days * DAY_MS), to: today }
    }
    case 'month': {
      const date = new Date(now)
      return { from: segsOf(new Date(date.getFullYear(), date.getMonth(), 1).getTime()), to: today }
    }
  }
}

/**
 * The report window a preset implies, rolled from `now` at fetch time: the
 * rolling presets bound the start only, all-time no bounds at all.
 * @param preset - the chosen preset, never `custom`.
 * @param now - the stamp the preset rolls from.
 * @returns the window for a report fetch, or undefined for the full range.
 */
function presetWindow(preset: Exclude<WindowPreset, 'custom'>, now: number): ReportWindow | undefined {
  switch (preset) {
    case 'all':
      return undefined
    case '1d':
    case '7d':
    case '30d': {
      const days = preset === '1d' ? 1 : preset === '7d' ? 7 : 30
      return { from: now - days * DAY_MS }
    }
    case 'month': {
      const date = new Date(now)
      return { from: new Date(date.getFullYear(), date.getMonth(), 1).getTime() }
    }
  }
}

/**
 * One fully-typed segment set as epoch ms: the day's first millisecond, or
 * its last when endOfDay. A half-typed date resolves to no bound — a window
 * is never guessed.
 * @param segs - the input's current segments.
 * @param endOfDay - when true, the day's last millisecond instead of its first.
 * @returns the stamp, or undefined while the date is incomplete or invalid.
 */
function segsToDate(segs: DateSegs, endOfDay: boolean): number | undefined {
  if (segs.y.length !== 4 || segs.m.length !== 2 || segs.d.length !== 2) return undefined
  const year = Number(segs.y)
  const month = Number(segs.m)
  const day = Number(segs.d)
  if (month < 1 || month > 12 || day < 1 || day > new Date(year, month, 0).getDate()) return undefined
  const stamp = new Date(year, month - 1, day).getTime()
  if (!Number.isFinite(stamp)) return undefined
  return endOfDay ? stamp + DAY_MS - 1 : stamp
}

/**
 * The report window the exact day bounds imply: an open bound where a side
 * is untyped, no window at all when neither side is.
 * @param fromSegs - the from input's segments.
 * @param toSegs - the to input's segments.
 * @returns the window for a report fetch, or undefined for the full range.
 */
function customWindow(fromSegs: DateSegs, toSegs: DateSegs): ReportWindow | undefined {
  const from = segsToDate(fromSegs, false)
  const to = segsToDate(toSegs, true)
  if (from === undefined && to === undefined) return undefined
  return {
    ...(from !== undefined ? { from } : {}),
    ...(to !== undefined ? { to } : {}),
  }
}

/**
 * The collapsed line's window label: the preset's name, or the custom range
 * as `MM-DD~MM-DD`, `≥MM-DD`, or `≤MM-DD`.
 * @param preset - the active window choice.
 * @param from - the from side's segments, meaningful for `custom`.
 * @param to - the to side's segments, meaningful for `custom`.
 * @param t - the namespace's translate function.
 * @returns the label text between the word "cost" and the amount.
 */
function windowLabel(preset: WindowPreset, from: DateSegs, to: DateSegs, t: TFn): string {
  if (preset === 'custom') {
    const fromFull = segsToDate(from, false) !== undefined
    const toFull = segsToDate(to, false) !== undefined
    if (fromFull && toFull) return `${from.m}-${from.d}~${to.m}-${to.d}`
    if (fromFull) return `≥${from.m}-${from.d}`
    if (toFull) return `≤${to.m}-${to.d}`
    return t('sidePresetAll')
  }
  return t(PRESET_LABELS[preset])
}

/**
 * Render the time-filtered spend widget at the sidebar's foot.
 * @param props - the slot's owner share, injected actions, and locale.
 * @returns the collapsed line or the expanded panel in the wide column, or
 * the rail's expand button.
 */
export function CostSidebar({ wide, expandSidebar, t }: CostSidebarProps) {
  const [preset, setPreset] = useState<WindowPreset>(() => remembered.preset)
  const [customFrom, setCustomFrom] = useState<DateSegs>(() => ({ ...remembered.from }))
  const [customTo, setCustomTo] = useState<DateSegs>(() => ({ ...remembered.to }))
  const [expanded, setExpanded] = useState(false)
  const [report, setReport] = useState<CostReport | null>(null)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async (signal?: AbortSignal): Promise<void> => {
    try {
      const range = preset === 'custom'
        ? customWindow(customFrom, customTo)
        : presetWindow(preset, Date.now())
      setReport(await fetchReport(signal, range))
      setError(null)
    } catch (err) {
      if (signal !== undefined && signal.aborted) return
      setError(err instanceof Error ? err.message : 'report unavailable')
    }
  }, [preset, customFrom, customTo])

  // One fetch per window change, plus a slow poll for the host's sweep.
  useEffect(() => {
    const controller = new AbortController()
    void load(controller.signal)
    const interval = setInterval(() => { void load() }, POLL_MS)
    return () => {
      controller.abort()
      clearInterval(interval)
    }
  }, [load])

  /** Pick a preset; it re-derives the day bounds the inputs will show. */
  const pickPreset = (next: Exclude<WindowPreset, 'custom'>): void => {
    const se = presetSe(next, Date.now())
    setCustomFrom(se.from)
    setCustomTo(se.to)
    setPreset(next)
    remembered = { preset: next, from: se.from, to: se.to }
  }

  /** Edit the from side's segments; the choice becomes `custom`. */
  const editFrom = (next: DateSegs): void => {
    setCustomFrom(next)
    if (preset !== 'custom') setPreset('custom')
    remembered = { preset: 'custom', from: next, to: customTo }
  }

  /** Edit the to side's segments; the choice becomes `custom`. */
  const editTo = (next: DateSegs): void => {
    setCustomTo(next)
    if (preset !== 'custom') setPreset('custom')
    remembered = { preset: 'custom', from: customFrom, to: next }
  }

  if (!wide) {
    return (
      <button
        type="button"
        className={css.sideRail}
        aria-label={t('sideTitle')}
        title={t('sideTitle')}
        onClick={expandSidebar}
      >
        $
      </button>
    )
  }

  const amount = report === null
    ? (error !== null ? t('chipUnknown') : '…')
    : formatUsd(report.totalUsd)

  if (!expanded) {
    return (
      <button
        type="button"
        className={css.sideCollapsed}
        title={t('sideTitle')}
        onClick={() => { setExpanded(true) }}
      >
        <span className={css.sideCost}>{t('sideCost')}</span>
        <span className={css.sideLabel}>{windowLabel(preset, customFrom, customTo, t)}</span>
        <span className={css.sideAmount}>{amount}</span>
      </button>
    )
  }

  // The inputs read the preset's own bounds until the user edits them.
  const se = preset === 'custom'
    ? { from: customFrom, to: customTo }
    : presetSe(preset, Date.now())
  const total = report?.total
  return (
    <div className={css.side}>
      <div className={css.sideHead}>
        <span className={css.sideTitle}>{t('sideTitle')}</span>
        <button
          type="button"
          className={css.sideCollapseBtn}
          aria-label={t('collapse')}
          title={t('collapse')}
          onClick={() => { setExpanded(false) }}
        >
          <IconChevronUpOutline14 />
        </button>
      </div>
      <div className={css.sidePresetRow}>
        <span className={css.sidePresetLabel}>{t('sideDuration')}</span>
        {PRESETS.map(name => (
          <button
            key={name}
            type="button"
            className={preset === name ? `${css.sidePreset} ${css.sidePresetActive}` : css.sidePreset}
            aria-pressed={preset === name}
            onClick={() => { pickPreset(name) }}
          >
            {t(PRESET_LABELS[name])}
          </button>
        ))}
      </div>
      <div className={css.sideRange}>
        <div className={css.sideDateRow}>
          <span className={css.sideDateLabel}>{t('sideFrom')}</span>
          <SegmentedDate value={se.from} onChange={editFrom} t={t} />
        </div>
        <div className={css.sideDateRow}>
          <span className={css.sideDateLabel}>{t('sideTo')}</span>
          <SegmentedDate value={se.to} onChange={editTo} t={t} />
        </div>
      </div>
      <div className={css.sideTotal}>{amount}</div>
      {report !== null && total !== undefined ? (
        <div className={css.sideMeta}>
          <span>{t('requests', { requests: total.requests })}</span>
          <span>{t('tokensIn', { tokens: formatTokens(total.input) })}</span>
          <span>{t('tokensOut', { tokens: formatTokens(total.output) })}</span>
          <span>{t('sideSessions', { count: report.scan.sessions })}</span>
        </div>
      ) : null}
    </div>
  )
}
