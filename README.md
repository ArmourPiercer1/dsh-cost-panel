# dsh-cost-panel

[English](#english) · 中文

DSH 插件：统计你的会话历史 API 开支。会话头部显示一个费用 chip——折叠时只显示总开支，点击展开按供应商 / 模型分开的各项明细；左侧边栏底部提供按起止时间筛选的总开销统计；设置 → 插件下提供价格配置卡片（自动获取价格、缓存时长、手动价格表、未计价用量清单）。

## 安装

### 从 GitHub 安装

```sh
dsh plugin --profile web add git+https://github.com/ArmourPiercer1/dsh-cost-panel.git
# 在 deepseek-harness checkout 内等价于：
pnpm dsh plugin --profile web add git+https://github.com/ArmourPiercer1/dsh-cost-panel.git
```

pnpm（11.x）默认禁止 git 源包执行构建脚本。首次安装会报 `ERR_PNPM_GIT_DEP_PREPARE_NOT_ALLOWED`，并把精确的白名单 key 打印在报错里——把该 key 抄进 profile 的 `pnpm-workspace.yaml`（如 `~/.dsh/profiles/web/pnpm-workspace.yaml`）的 `allowBuilds` 段，然后重跑同一条命令即可：

```yaml
allowBuilds:
  dsh-cost-panel@https://codeload.github.com/ArmourPiercer1/dsh-cost-panel/tar.gz/<commit-sha>: true
```

该 key 绑定 commit 哈希（裸包名与通配符均不被接受）：仓库产生新提交后更新时，需再补 pnpm 新报错中的 key。放行后 `prepare` 脚本会在安装时自动构建 `lib/`，无需手动 build。

### 从本地源码目录安装（开发）

```sh
dsh plugin --profile web add /path/to/cost-panel
# 在 deepseek-harness checkout 内等价于：
pnpm dsh plugin --profile web add /path/to/cost-panel
```

插件集变更在 **重启 `dsh web` 后生效**（客户端模块扫描只在启动时与插件 fiber 事件时进行，包元数据缓存不过期）。

卸载：`dsh plugin --profile web remove dsh-cost-panel`。

## 价格语义

- 价格单位：**USD / 1M tokens**。字段：`input`、`output` 必填，`cacheRead`、`cacheWrite` 可选（缺省时按 `input` 单价计费）。
- 计价优先级：用户配置的精确 `provider/model` → 用户配置的裸模型名 → 自动获取的价格 → 未计价（token 照常计入，金额不计）。
- 自动获取：读取设置中已配置的 LLM 路由（`llm-pi-ai` 各 provider + `llm-deepseek`），向服务商请求价格列表。API key 仅出现在出站探测请求的 Authorization 头中，从不落盘、不回传、不记日志。探测结果缓存于 `$DSH_HOME/storages/cost-panel/auto-prices.json`，默认 24 小时有效（可在卡片中配置 1–720 小时），过期后由后台巡检（首次 5 秒，之后每 5 分钟）刷新。
- 计价范围：会话历史中带 usage 的 `assistant/message` 事件（按量付费 API 调用）。**v1 不含编码套餐 / 包月场景**；标题生成、压缩等不计入会话助手消息的 LLM 调用不计费。
- 货币固定为 USD。

## 存储文件

| 文件 | 内容 |
| --- | --- |
| `$DSH_HOME/storages/cost-panel/auto-prices.json` | 自动获取的价格及抓取时间 |
| `$DSH_HOME/storages/cost-panel/scan-cache.json` | 每会话 revision + 成本缓存 + 时间跨度（创建时刻 → 最新事件时刻，供侧边栏按时间筛选），使扫描增量化（冷扫描 ~8s / 337 会话，热扫描 ~300ms；旧缓存缺跨度时首次扫描自动补全） |

## GUI

- **头部 chip**：折叠显示总开支；点击弹出明细——总额、token 汇总、未计价用量警示、按供应商分组的模型行（token 数、价格来源 user/auto/missing、金额）、上次扫描时间与手动刷新按钮。
- **侧边栏底部（开销统计）**：默认折叠为一行「费用：时间 金额」，点击展开。展开后提供时长预设（1天 / 7天 / 30天 / 当月 / 全部；按量计费，从当前时刻向前滚动），以及起止两个分段日期输入（年/月/日三格，支持 20260825 式连续输入：第 4 位年份数字后自动跳到月份，1 位月份在切到日期时自动补零）——任一日期被编辑即转为自定义区间。日期按天计：起始日计到当天首毫秒，结束日计到当天末毫秒；会话跨度（创建时刻 → 最新事件时刻）与窗口重叠即计入。显示窗口内总额、请求数、输入 / 输出 token 与会话数；所选区间在页面会话内跨侧边栏折叠保持。折叠为窄栏时收起为一枚按钮，点击重新展开侧边栏。
- **设置 → 插件 → Cost panel**：自动获取开关、缓存时长（小时）、价格表（供应商 + 模型两列——供应商留空匹配任意供应商，加 4 个单价输入框，可增删行）、未计价用量清单；保存 / 丢弃为暂存式提交。

## 开发

```sh
npm install
npm run build       # lib/index.js（node 半）+ lib/client.js（浏览器 bundle）+ lib/types/**
npm run typecheck
```

注意：`tsconfig.json` 的 `paths` 将 `@deepseek-ai/dsh-client-*` 类型面指向本机 dsh checkout 的已构建 d.ts（这些客户端包无法从 npm 完整安装：`dsh-client-runtime` 依赖的 `dsh-compact` 等未在 npm 发布）。迁移机器后需更新这些绝对路径。

客户端 bundle 为 CJS，包装在 `window.__ModuleLoader__.load({ id: "dsh-cost-panel", factory: ... })` 中；bundle 内 `require` 仅命中基线模块（`react`、`react/jsx-runtime`、`@deepseek-ai/dsh-client-ui-primitives`、`@deepseek-ai/dsh-client-runtime/client`），CSS 以注入式 `<style data-plugin="dsh-cost-panel">` 内联。

---

## English

DSH plugin that tallies your API spend from session history. A chip in the conversation header shows the **total spend** when collapsed; clicking expands a per-provider / per-model breakdown. A **spend-by-time** panel at the sidebar foot (collapsed by default to one line — cost, window label, amount) filters all sessions by preset or exact date range. A card under **Settings → Plugins** configures pricing: auto-fetch from your configured providers, cache TTL, a manual price table, and a list of unpriced usage.

### Install

From GitHub:

```sh
dsh plugin --profile web add git+https://github.com/ArmourPiercer1/dsh-cost-panel.git
```

pnpm (11.x) blocks build scripts for git-hosted packages by default. The first install fails with `ERR_PNPM_GIT_DEP_PREPARE_NOT_ALLOWED` and prints the exact allowlist key — copy that key into `allowBuilds` in the profile's `pnpm-workspace.yaml` (e.g. `~/.dsh/profiles/web/pnpm-workspace.yaml`), then re-run the same command:

```yaml
allowBuilds:
  dsh-cost-panel@https://codeload.github.com/ArmourPiercer1/dsh-cost-panel/tar.gz/<commit-sha>: true
```

The key is pinned to the commit hash (bare names and wildcards are not accepted): after a new commit, add the key from pnpm's fresh error when updating. Once allowed, the `prepare` script builds `lib/` at install time — no manual build step.

From a local source checkout (development):

```sh
dsh plugin --profile web add /path/to/cost-panel
```

Plugin-set changes take effect on the **next `dsh web` restart**.

### Pricing

Prices are **USD per 1M tokens**: `input` and `output` are required; `cacheRead` / `cacheWrite` default to the `input` price when omitted. Precedence: user price for the exact `provider/model` → user price for the bare model name → auto-fetched price → unpriced (tokens still counted, no dollars).

Auto-fetch probes the LLM routes in your settings (`llm-pi-ai` providers + `llm-deepseek`). API keys ride only the outbound probe's `Authorization` header — never stored, returned, or logged. Results are cached in `$DSH_HOME/storages/cost-panel/auto-prices.json` with a configurable TTL (default 24 h, range 1–720); a background sweep (first at 5 s, then every 5 min) refreshes stale caches.

Counted: `assistant/message` events with usage in session history (pay-as-you-go API calls). **v1 excludes coding-plan / flat-rate scenarios**; LLM calls that do not appear as session assistant messages (e.g. title generation, compaction) are not billed. Currency is fixed to USD.

### Storage

- `$DSH_HOME/storages/cost-panel/auto-prices.json` — auto-fetched prices + fetch time
- `$DSH_HOME/storages/cost-panel/scan-cache.json` — per-session revision + cost cache + time span (creation stamp → newest event stamp, what the sidebar time filter reads); makes scans incremental (~8 s cold over 337 sessions, ~300 ms warm; a pre-upgrade cache without spans backfills on the first scan)

### GUI

- **Header chip**: collapsed total; click for the breakdown — total, token sums, unpriced-usage warning, per-provider model rows (tokens, price source `user`/`auto`/missing, amount), last-scan time and a manual refresh.
- **Sidebar foot (spend by time)**: collapsed by default to one line — `cost, window label, amount`; click to expand. Expanded, it offers duration presets (1 day / 7 days / 30 days / this month / all time, rolling back from now) plus two segmented date inputs (year / month / day boxes; running 20260825-style entry — the fourth year digit advances focus to the month, a one-digit month zero-pads when leaving for the day); editing any date switches the choice to a custom range. Days are day-granular — the from day counts from its first millisecond, the to day through its last — and a session counts when its span (creation stamp → newest event stamp) overlaps the window. Shows the windowed total, request count, input/output tokens, and the overlapping session count. The chosen window is remembered within the page session across sidebar folds. In the 56px rail the widget collapses to a single button that re-expands the column.
- **Settings → Plugins → Cost panel**: auto-fetch toggle, TTL (hours), editable price table (provider + model columns — a blank provider matches the model on any provider — plus four price cells, add/remove rows), unpriced-usage list; staged save/discard.

### Development

```sh
npm install
npm run build       # lib/index.js (node half) + lib/client.js (browser bundle) + lib/types/**
npm run typecheck
```

Note: `tsconfig.json` `paths` point the `@deepseek-ai/dsh-client-*` type faces at a local, built dsh checkout — those client packages are not fully installable from npm (`dsh-client-runtime` depends on unpublished packages such as `dsh-compact`). Update the absolute paths when moving machines.

The client bundle is CJS wrapped in `window.__ModuleLoader__.load({ id: "dsh-cost-panel", factory: ... })`; its `require` calls hit baseline modules only (`react`, `react/jsx-runtime`, `@deepseek-ai/dsh-client-ui-primitives`, `@deepseek-ai/dsh-client-runtime/client`), and CSS is inlined as an injected `<style data-plugin="dsh-cost-panel">`.
