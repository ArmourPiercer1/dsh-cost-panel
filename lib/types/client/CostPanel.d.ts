import type { PropsLocale, PropsRuntime } from '@deepseek-ai/dsh-client-ui-slots';
import { NS } from './locales.ts';
/** The header action's props: the session-kit standard share plus locale. */
export type CostPanelProps = PropsRuntime<'conversation.session.header.actions'> & PropsLocale<typeof NS>;
/**
 * Render the collapsed spend chip and its expanded breakdown.
 * @param props - the slot's standard share and the namespace translator.
 * @returns the chip, or nothing when no report is available at all.
 */
export declare function CostPanel({ t }: CostPanelProps): import("react").JSX.Element;
