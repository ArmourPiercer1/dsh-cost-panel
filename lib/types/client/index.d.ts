import type { ClientContext } from '@deepseek-ai/dsh-client-runtime/client';
import { type CostPanelKey } from './locales.ts';
import './cost.css';
/** Required services (cordis fiber inject). */
export declare const inject: string[];
/**
 * Mount the spend chip and the settings card.
 * @param ctx - the browser plugin context.
 */
export declare function apply(ctx: ClientContext): void;
declare module '@deepseek-ai/dsh-client-ui-slots' {
    interface LocaleNamespaceMap {
        /** The header chip's and the card's copy. */
        'costPanel': CostPanelKey;
    }
}
