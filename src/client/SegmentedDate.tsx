/**
 * A compact segmented date input: three boxes (year, month, day) that accept
 * the 20260825-style running format. Typing the fourth year digit moves focus
 * to the month box, the second month digit moves it to the day box, and a
 * single-digit month zero-pads itself (8 → 08) the moment the user leaves it
 * for the day box. Only fully typed parts are valid — a half-finished date
 * resolves to no boundary, never to a guessed one.
 *
 * @module dsh-cost-panel/client/SegmentedDate
 */
import { useRef } from 'react'
import type { TFn } from './locales.ts'
import css from './cost.css'

/** One date as three digit strings, local calendar time. */
export interface DateSegs {
  y: string
  m: string
  d: string
}

/** The empty date: no boundary. */
export const EMPTY_SEGS: DateSegs = { y: '', m: '', d: '' }

/**
 * Render the three-segment date input.
 * @param props - the current segments and their setter.
 * @returns the year / month / day boxes.
 */
export function SegmentedDate({ value, onChange, t }: {
  value: DateSegs
  onChange: (next: DateSegs) => void
  t: TFn
}) {
  const yearRef = useRef<HTMLInputElement>(null)
  const monthRef = useRef<HTMLInputElement>(null)
  const dayRef = useRef<HTMLInputElement>(null)

  // A one-digit month zero-pads when the user leaves the month box for the
  // day box (by click or Tab): 8 → 08, per the 20260825 running format.
  const padMonthIfShort = (): void => {
    if (value.m.length === 1) onChange({ ...value, m: `0${value.m}` })
  }

  /**
   * Take one segment's keystrokes: keep digits only, truncate to the
   * segment's capacity, and advance focus when a segment fills.
   * @param seg - the segment written.
   * @param raw - the input's new value.
   */
  const commit = (seg: 'y' | 'm' | 'd', raw: string): void => {
    const digits = raw.replace(/\D/g, '').slice(0, seg === 'y' ? 4 : 2)
    onChange({ ...value, [seg]: digits })
    if (seg === 'y' && digits.length === 4) monthRef.current?.focus()
    else if (seg === 'm' && digits.length === 2) dayRef.current?.focus()
  }

  return (
    <div className={css.sideSegs}>
      <input
        ref={yearRef}
        className={`${css.sideSeg} ${css.sideSegYear}`}
        inputMode="numeric"
        autoComplete="off"
        aria-label={t('sideYear')}
        value={value.y}
        onChange={event => { commit('y', event.target.value) }}
      />
      <input
        ref={monthRef}
        className={`${css.sideSeg} ${css.sideSegMonth}`}
        inputMode="numeric"
        autoComplete="off"
        aria-label={t('sideMonth')}
        value={value.m}
        onChange={event => { commit('m', event.target.value) }}
        onBlur={padMonthIfShort}
        onKeyDown={event => {
          if (event.key === 'Enter' || event.key === 'Tab') {
            padMonthIfShort()
            if (event.key === 'Enter') {
              event.preventDefault()
              dayRef.current?.focus()
            }
          }
        }}
      />
      <input
        ref={dayRef}
        className={`${css.sideSeg} ${css.sideSegMonth}`}
        inputMode="numeric"
        autoComplete="off"
        aria-label={t('sideDay')}
        value={value.d}
        onFocus={padMonthIfShort}
        onChange={event => { commit('d', event.target.value) }}
      />
    </div>
  )
}
