/**
 * dsh-cost-panel — browser half.
 *
 * Mounts the two faces: the session-header spend chip (collapsed total,
 * expandable per-provider/per-model breakdown) and the plugin's settings
 * card in the shared Plugins tab. All data crosses one same-origin JSON
 * route per face — the report for the chip, the settings scope for the
 * card — so neither holds scan or price state of its own.
 *
 * The bundle owns its own chrome and staging: a client package may not
 * value-import another client package (the purity gate), so the card's
 * disclosure, buttons, and table are this plugin's, styled by its own
 * sheet.
 *
 * @module dsh-cost-panel/client
 */
// Type-only: pulls the locale plugin's Context merge (ctx.locale).
import type {} from '@deepseek-ai/dsh-client-locale/client'
// Type-only: the settings shell's SlotMap merge (the 'settings.section' entry)
// and the ctx.settingsScope Context merge.
import type {} from '@deepseek-ai/dsh-client-ui-settings/client'
// Type-only: the session-kit's SlotMap merge (the header actions entry).
import type {} from '@deepseek-ai/dsh-client-ui-conversation/client'
// Type-only: the 'settings.plugin.item' slot declaration the card registers into.
import type {} from '@deepseek-ai/dsh-client-ui-settings-plugins/client'
// Type-only: the sidebar's SlotMap merge (the 'sidebar.footer.action' entry).
import type {} from '@deepseek-ai/dsh-client-ui-sidebar/client'
// Type-only: the layout service's Context merge (ctx.layout).
import type {} from '@deepseek-ai/dsh-client-ui-layout/client'
import type { ClientContext } from '@deepseek-ai/dsh-client-runtime/client'
import { CostCard, CostCardController } from './CostCard.tsx'
import { CostPanel } from './CostPanel.tsx'
import { CostSidebar } from './CostSidebar.tsx'
import { en, NS, zh, type CostPanelKey } from './locales.ts'
import './cost.css'

/**
 * The settings namespace the card binds. Spelled here rather than imported:
 * a client package must not depend on a Host package.
 */
const SETTINGS_NS = 'cost-panel'

/** Required services (cordis fiber inject). */
export const inject = ['slots', 'locale', 'settingsScope', 'layout']

/**
 * Mount the spend chip and the settings card.
 * @param ctx - the browser plugin context.
 */
export function apply(ctx: ClientContext): void {
  ctx.effect(() => ctx.locale.register(NS, { zh, en }), 'cost-panel: dictionaries')

  // The session-header spend chip: the collapsed total and its breakdown.
  ctx.slots.inject(
    'conversation.session.header.actions',
    () => ctx.slots.register({
      name: 'conversation.session.header.actions',
      id: 'cost-panel',
      // After the shipped header actions: spend reads before process work.
      order: 40,
      locale: NS,
    }, CostPanel),
  )

  // The sidebar-foot spend widget: the time-filtered total for all sessions.
  // The rail seat hands the widget the shell's own expand gesture, because the
  // widget's rail form is only a re-expand button.
  ctx.slots.inject(
    'sidebar.footer.action',
    () => ctx.slots.register({
      name: 'sidebar.footer.action',
      id: 'cost-panel',
      locale: NS,
      inject: () => ({
        expandSidebar: () => ctx.layout.toggleSidebar(),
      }),
    }, CostSidebar),
  )

  // The plugin settings card: auto-fetch, freshness, and the price table.
  const card = new CostCardController(ctx.settingsScope.bind({ namespace: SETTINGS_NS }))
  ctx.slots.inject('settings.plugin.item', () => ctx.slots.register({
    name: 'settings.plugin.item',
    key: SETTINGS_NS,
    locale: NS,
    inject: () => card.inject(),
  }, CostCard))
}

// The namespace's dictionary identity: the registered key union, so a missing
// or extra key at a typed registration site is a compile error.
declare module '@deepseek-ai/dsh-client-ui-slots' {
  interface LocaleNamespaceMap {
    /** The header chip's and the card's copy. */
    'costPanel': CostPanelKey
  }
}
