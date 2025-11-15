# 原因分析
- 报错定位：`content/contentScript.js:111`，对应 `scheduleSaveTemplate` 的 `chrome.storage.local.set(...)` 异步回调触发时上下文已失效。
- 成因：在 ChatGPT 单页应用路由切换、页面卸载或扩展后台重载时，内容脚本上下文被销毁，延迟执行的 `setTimeout` 回调仍尝试访问 `chrome.*` 导致抛错。

# 修复方案
1) 安全访问 `chrome.*`
- 为所有 `chrome.storage.local.get/set` 与 `chrome.runtime.*` 调用加防护：
  - 存在性检查：`if (!chrome?.storage?.local) return;`
  - `try/catch` 包裹，异常时静默跳过或回退。

2) 取消异步回调
- 在 `pagehide` / `visibilitychange` / `beforeunload` 事件中清除保存定时器 `saveTimer`，避免无效上下文仍触发回调。

3) 加载与保存防护
- `loadTemplate` 与 `scheduleSaveTemplate` 增加防护检查，`get`/`set` 包裹 `try/catch`，并在 `chrome` 不可用时直接返回。

# 变更范围
- `content/contentScript.js`：`scheduleSaveTemplate`、`loadTemplate`、事件绑定新增防护与清理。
- `sidebar/sidebar.js`：同样改造 `scheduleSaveTemplate` 与 `loadTemplate` 防护，避免 iframe 页抛错。

# 提交
- `fix: guard chrome.storage calls, clear timers on pagehide to avoid invalidated context`

# 验收
- 在 chatgpt.com 路由切换或刷新时不再出现 “Extension context invalidated”。
- 侧栏功能保持：输入保存、组合、复制、清除、设置按钮均正常。