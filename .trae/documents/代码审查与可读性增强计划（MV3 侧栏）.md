## 现状概览
- Shadow DOM 侧栏核心逻辑集中在 `content/contentScript.js:30-145`，包含渲染、事件绑定、组合与持久化；iframe 页在 `sidebar/*` 中存在同构逻辑。
- 组合逻辑与占位符替换在两端各自实现，存在重复；调试开关与存储访问散落在多处。

## 可读性问题
- 命名不够语义化：如 `compose`、`loadTemplate`、`scheduleSaveTemplate` 难以直观表达职责。
- 常量分散与重复：默认提示词在两端以长字符串内联，维护成本高。
- 重复逻辑：A/B/C 占位符替换、剪贴板提示、存储读写两端各自实现。
- 事件与资源管理分散：定时器清理、设置页打开回退等逻辑交叉在 UI 绑定中。
- 结构未分层：渲染、状态、业务组合、存储访问混在一个函数域内。

## 改进建议
- 语义化命名与分层
  - 函数重命名：`renderSidebar`（渲染）、`updateFinalPrompt`（组合）、`loadCText`（读取）、`persistCTextDebounced`（保存）。
  - 模块分层：渲染（DOM/template）/ 业务（prompt 组合）/ 存储（safeChromeStorage）/ 交互（buttons）。
- 常量集中与重复消除
  - 将默认提示词定义为常量 `DEFAULT_PROMPT`，两端引用同名常量；或在安装时由 `service_worker` 写入存储默认值。
- 工具函数抽取
  - `composePrompt(a,b,c,template)`：集中占位符替换与回退拼接逻辑。
  - `safeGet(keys, defaults)`、`safeSet(obj)`：统一进行 `chrome.storage` 访问与异常兜底。
  - `clearDebounce(timerRef)`：统一清理防抖定时器。
- 事件绑定与清理
  - 将所有 `addEventListener` 与清理分组，便于阅读与维护；把设置页打开逻辑封装为 `openOptions()`。
- 样式与模板
  - Shadow DOM 模板的样式与结构适度分段，减少超长内联字符串的视觉负担（按块拼接或使用轻量模板函数）。

## 重构计划（不改变功能）
1) 抽取占位替换与组合
- 新增工具函数：`composePrompt(a,b,c,DEFAULT_PROMPT)`；两端 `compose` 改为调用该函数。
- 提交：`refactor: extract composePrompt to improve readability`
2) 存储访问封装
- 新增 `safeChromeStorage`（`get`/`set`），替换散落的 `chrome.storage.local.get/set`，保留异常兜底。
- 提交：`refactor: wrap storage access with safeChromeStorage`
3) 命名与结构优化
- 函数重命名与分组：渲染、交互、业务、存储；将按钮绑定相关代码集中。
- 提交：`chore: rename functions and group handlers for clarity`
4) 常量与默认值统一
- 统一 `DEFAULT_PROMPT` 为单常量；可选在 `service_worker` 的 `onInstalled` 写入存储默认值一次。
- 提交：`chore: unify DEFAULT_PROMPT constant and optional onInstalled default`

## 验收
- 侧栏在三站点功能完全不变；占位符替换、复制、清除、设置打开、持久化与定时器清理行为一致。
- 代码结构更清晰：职责分明、重复减少、常量集中；阅读成本降低。

## 关键问题
- 是否接受在 `service_worker` 的 `chrome.runtime.onInstalled` 中设置 `cText` 的默认值（避免两端常量重复）？
- 是否希望把“打开设置”始终走直接调用（当前已直接调用，保留回退）？
- 是否需要将“组合逻辑”与“UI 渲染”拆为两个文件（如 `utils/prompt.js` 与 `contentScript.js`）以进一步降低耦合？

如确认，我将按以上步骤重构并逐次提交，保持现有行为稳定。