/**
 * The `costPanel` locale dictionaries: English and Chinese copy for the
 * header panel and the settings card.
 *
 * The key union is the namespace's dictionary identity — the framework
 * registers `Record<CostPanelKey, string>` bundles under it, and the
 * bound translate accepts exactly these keys.
 *
 * @module dsh-cost-panel/client/locales
 */
/** The locale namespace both surfaces register under. */
export declare const NS: "costPanel";
/**
 * One translate function over the namespace keys, shared by the components
 * and their non-component helpers.
 */
export type TFn = (key: CostPanelKey, params?: Record<string, unknown>) => string;
/** Every key the panel and card render. */
export type CostPanelKey = 'title' | 'chipUnknown' | 'chipEmpty' | 'total' | 'requests' | 'tokensIn' | 'tokensOut' | 'cache' | 'unpricedModels' | 'unpricedTokens' | 'noSpend' | 'scanning' | 'lastScan' | 'autoPricesFresh' | 'autoPricesStale' | 'autoPricesOff' | 'autoPricesNone' | 'probeFailed' | 'probeNoPricing' | 'refreshPrices' | 'priceSourceUser' | 'priceSourceAuto' | 'priceMissing' | 'cardTitle' | 'cardDescription' | 'autoFetchLabel' | 'autoFetchHint' | 'ttlLabel' | 'ttlHint' | 'pricesLabel' | 'pricesHint' | 'providerLabel' | 'providerPlaceholder' | 'modelLabel' | 'modelPlaceholder' | 'emptyTable' | 'inputLabel' | 'outputLabel' | 'cacheReadLabel' | 'cacheWriteLabel' | 'addRow' | 'removeRow' | 'save' | 'discard' | 'saving' | 'saved' | 'saveFailed' | 'unsaved' | 'expand' | 'collapse' | 'readOnly' | 'units' | 'unpricedUsageTitle' | 'unpricedUsageHint' | 'noUsageYet' | 'cardUnavailable' | 'saveInvalid' | 'sideTitle' | 'sideCost' | 'sideDuration' | 'sidePreset1d' | 'sidePreset7d' | 'sidePreset30d' | 'sidePresetMonth' | 'sidePresetAll' | 'sideFrom' | 'sideTo' | 'sideYear' | 'sideMonth' | 'sideDay' | 'sideSessions';
/** English copy. */
export declare const en: Record<CostPanelKey, string>;
/** Simplified Chinese copy. */
export declare const zh: Record<CostPanelKey, string>;
