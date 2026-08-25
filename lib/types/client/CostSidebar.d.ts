import type { PropsLocale, PropsRuntime } from '@deepseek-ai/dsh-client-ui-slots';
import { NS } from './locales.ts';
/** The footer action's props: the shell's wide flag, the injected expand, locale. */
export type CostSidebarProps = PropsRuntime<'sidebar.footer.action'> & {
    /** Re-expand the column from the rail seat. */
    expandSidebar: () => void;
} & PropsLocale<typeof NS>;
/** One of the preset windows, or `custom` for the exact day bounds. */
export type WindowPreset = '1d' | '7d' | '30d' | 'month' | 'all' | 'custom';
/**
 * Render the time-filtered spend widget at the sidebar's foot.
 * @param props - the slot's owner share, injected actions, and locale.
 * @returns the collapsed line or the expanded panel in the wide column, or
 * the rail's expand button.
 */
export declare function CostSidebar({ wide, expandSidebar, t }: CostSidebarProps): import("react").JSX.Element;
