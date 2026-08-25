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
export const NS = 'costPanel' as const

/**
 * One translate function over the namespace keys, shared by the components
 * and their non-component helpers.
 */
export type TFn = (key: CostPanelKey, params?: Record<string, unknown>) => string

/** Every key the panel and card render. */
export type CostPanelKey =
  | 'title'
  | 'chipUnknown'
  | 'chipEmpty'
  | 'total'
  | 'requests'
  | 'tokensIn'
  | 'tokensOut'
  | 'cache'
  | 'unpricedModels'
  | 'unpricedTokens'
  | 'noSpend'
  | 'scanning'
  | 'lastScan'
  | 'autoPricesFresh'
  | 'autoPricesStale'
  | 'autoPricesOff'
  | 'autoPricesNone'
  | 'probeFailed'
  | 'probeNoPricing'
  | 'refreshPrices'
  | 'priceSourceUser'
  | 'priceSourceAuto'
  | 'priceMissing'
  | 'cardTitle'
  | 'cardDescription'
  | 'autoFetchLabel'
  | 'autoFetchHint'
  | 'ttlLabel'
  | 'ttlHint'
  | 'pricesLabel'
  | 'pricesHint'
  | 'providerLabel'
  | 'providerPlaceholder'
  | 'modelLabel'
  | 'modelPlaceholder'
  | 'emptyTable'
  | 'inputLabel'
  | 'outputLabel'
  | 'cacheReadLabel'
  | 'cacheWriteLabel'
  | 'addRow'
  | 'removeRow'
  | 'save'
  | 'discard'
  | 'saving'
  | 'saved'
  | 'saveFailed'
  | 'unsaved'
  | 'expand'
  | 'collapse'
  | 'readOnly'
  | 'units'
  | 'unpricedUsageTitle'
  | 'unpricedUsageHint'
  | 'noUsageYet'
  | 'cardUnavailable'
  | 'saveInvalid'
  | 'sideTitle'
  | 'sideCost'
  | 'sideDuration'
  | 'sidePreset1d'
  | 'sidePreset7d'
  | 'sidePreset30d'
  | 'sidePresetMonth'
  | 'sidePresetAll'
  | 'sideFrom'
  | 'sideTo'
  | 'sideYear'
  | 'sideMonth'
  | 'sideDay'
  | 'sideSessions'

/** English copy. */
export const en: Record<CostPanelKey, string> = {
  title: 'API spend',
  chipUnknown: '?',
  chipEmpty: '$0',
  total: 'Total',
  requests: '{requests} requests',
  tokensIn: '{tokens} in',
  tokensOut: '{tokens} out',
  cache: '{tokens} cache',
  unpricedModels: '{count} model(s) without a price',
  unpricedTokens: '{tokens} unbilled tokens',
  noSpend: 'No spend recorded yet',
  scanning: 'Scanning session history…',
  lastScan: 'scanned {when} ago',
  autoPricesFresh: 'prices fetched {when} ago',
  autoPricesStale: 'prices fetched {when} ago (stale)',
  autoPricesOff: 'auto-fetch off',
  autoPricesNone: 'no prices fetched yet',
  probeFailed: '{provider}: probe failed',
  probeNoPricing: '{provider}: listing has no pricing',
  refreshPrices: 'Re-fetch prices',
  priceSourceUser: 'user',
  priceSourceAuto: 'auto',
  priceMissing: 'no price',
  cardTitle: 'Cost panel',
  cardDescription: 'How the plugin bills your session history, and which prices it uses.',
  autoFetchLabel: 'Fetch prices from providers',
  autoFetchHint: 'Probes each configured model endpoint’s /models listing and bills whatever pricing it carries (e.g. OpenRouter). Endpoints without pricing fall back to the table below.',
  ttlLabel: 'Price freshness (hours)',
  ttlHint: 'How long a fetched listing stays fresh before the next probe. Blank uses the default (24).',
  pricesLabel: 'Price table',
  pricesHint: 'USD per 1M tokens. A blank provider matches a bare model id on any provider; otherwise provider/model must match exactly. Entries here win over fetched prices.',
  providerLabel: 'Provider',
  providerPlaceholder: 'any',
  modelLabel: 'Model',
  modelPlaceholder: 'model id',
  emptyTable: 'No rows yet — add one to price a model by hand.',
  inputLabel: 'input',
  outputLabel: 'output',
  cacheReadLabel: 'cache read',
  cacheWriteLabel: 'cache write',
  addRow: 'Add row',
  removeRow: 'Remove',
  save: 'Save',
  discard: 'Discard',
  saving: 'Saving…',
  saved: 'Saved',
  saveFailed: 'Save refused — check the values',
  unsaved: 'unsaved changes',
  expand: 'Expand',
  collapse: 'Collapse',
  readOnly: 'This deployment stores settings read-only.',
  units: 'USD / 1M tokens',
  unpricedUsageTitle: 'Models with usage but no price',
  unpricedUsageHint: 'These rows are counted in tokens but not in dollars.',
  noUsageYet: 'No priced usage yet',
  cardUnavailable: 'The host does not serve the cost-panel section',
  saveInvalid: 'Fix the invalid price entries before saving',
  sideTitle: 'Spend by time',
  sideCost: 'Cost:',
  sideDuration: 'Collapsed shows',
  sidePreset1d: '1 day',
  sidePreset7d: '7 days',
  sidePreset30d: '30 days',
  sidePresetMonth: 'This month',
  sidePresetAll: 'All time',
  sideFrom: 'From',
  sideTo: 'To',
  sideYear: 'year',
  sideMonth: 'month',
  sideDay: 'day',
  sideSessions: '{count} sessions',
}

/** Simplified Chinese copy. */
export const zh: Record<CostPanelKey, string> = {
  title: 'API 支出',
  chipUnknown: '?',
  chipEmpty: '$0',
  total: '总计',
  requests: '{requests} 次请求',
  tokensIn: '输入 {tokens}',
  tokensOut: '输出 {tokens}',
  cache: '缓存 {tokens}',
  unpricedModels: '{count} 个模型未配置价格',
  unpricedTokens: '{tokens} 未计价 token',
  noSpend: '暂无支出记录',
  scanning: '正在扫描会话历史…',
  lastScan: '{when} 前完成扫描',
  autoPricesFresh: '价格获取于 {when} 前',
  autoPricesStale: '价格获取于 {when} 前（已过期）',
  autoPricesOff: '自动获取已关闭',
  autoPricesNone: '尚未获取到价格',
  probeFailed: '{provider}：探测失败',
  probeNoPricing: '{provider}：列表无价格信息',
  refreshPrices: '重新获取价格',
  priceSourceUser: '手动',
  priceSourceAuto: '自动',
  priceMissing: '无价格',
  cardTitle: '费用面板',
  cardDescription: '控制插件如何为会话历史计价，以及使用哪些价格。',
  autoFetchLabel: '向服务商自动获取价格',
  autoFetchHint: '探测每个已配置模型端点的 /models 列表，采用其中携带的价格信息（如 OpenRouter）。无价格的端点回退到下方手动价格表。',
  ttlLabel: '价格有效期（小时）',
  ttlHint: '获取到的价格列表保持有效多久，之后重新探测。留空使用默认值（24）。',
  pricesLabel: '价格表',
  pricesHint: '每百万 token 美元。供应商留空匹配任意供应商下的裸模型 id，否则按 provider/model 精确匹配。此处条目优先于自动获取的价格。',
  providerLabel: '供应商',
  providerPlaceholder: '任意',
  modelLabel: '模型',
  modelPlaceholder: '模型 id',
  emptyTable: '尚无条目——添加一行可手动为模型定价。',
  inputLabel: '输入',
  outputLabel: '输出',
  cacheReadLabel: '缓存读',
  cacheWriteLabel: '缓存写',
  addRow: '添加行',
  removeRow: '删除',
  save: '保存',
  discard: '放弃',
  saving: '保存中…',
  saved: '已保存',
  saveFailed: '保存被拒绝——请检查取值',
  unsaved: '有未保存的修改',
  expand: '展开',
  collapse: '收起',
  readOnly: '此部署的设置存储为只读。',
  units: 'USD / 百万 token',
  unpricedUsageTitle: '有用量但未配置价格的模型',
  unpricedUsageHint: '这些条目计入 token，不计入金额。',
  noUsageYet: '暂无已计价的用量',
  cardUnavailable: '宿主未提供 cost-panel 配置段',
  saveInvalid: '请修正无效的价格条目后再保存',
  sideTitle: '按时间统计开销',
  sideCost: '费用：',
  sideDuration: '折叠后显示时长',
  sidePreset1d: '1天',
  sidePreset7d: '7天',
  sidePreset30d: '30天',
  sidePresetMonth: '当月',
  sidePresetAll: '全部',
  sideFrom: '从',
  sideTo: '到',
  sideYear: '年',
  sideMonth: '月',
  sideDay: '日',
  sideSessions: '{count} 个会话',
}
