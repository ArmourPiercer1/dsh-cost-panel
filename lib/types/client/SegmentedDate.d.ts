import type { TFn } from './locales.ts';
/** One date as three digit strings, local calendar time. */
export interface DateSegs {
    y: string;
    m: string;
    d: string;
}
/** The empty date: no boundary. */
export declare const EMPTY_SEGS: DateSegs;
/**
 * Render the three-segment date input.
 * @param props - the current segments and their setter.
 * @returns the year / month / day boxes.
 */
export declare function SegmentedDate({ value, onChange, t }: {
    value: DateSegs;
    onChange: (next: DateSegs) => void;
    t: TFn;
}): import("react").JSX.Element;
