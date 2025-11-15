# 根因分析
- 报错位置在 `loadDefaultPrompt` 的异步回调：页面路由切换或上下文被销毁时，回调仍尝试更新 UI（`updateFinalPrompt`），导致异常（典型为 Extension context invalidated 或空指针）。
- 另一个可能是 `finalBox` 等节点在销毁后变为 `null`，`updateFinalPrompt` 未做空值防护。

# 方案
1) 生命周期防护
- 在 `buildShadowSidebar` 内声明 `let alive = true`；在 `pagehide`、`visibilitychange(hidden)` 事件中置 `alive=false` 并清理定时器。
- 在 `safeGet` 的回调与所有异步回调入口先检查 `alive`，不再对已失效上下文执行更新。

2) 空指针防护
- 在 `updateFinalPrompt` 中对 `finalBox`、A/B/C 文本框做空值检查；节点不存在则直接返回。
- 用 `try/catch` 包裹一次性 UI 更新，异常时静默并记录 `dbg`。

3) 调用顺序与兜底
- `loadDefaultPrompt` 与 `loadCText` 后都只在 `alive` 为真时调用 `updateFinalPrompt`。
- `safeGet` 保持兜底默认值，不依赖 `chrome` 对象即可完成回退。

# 修改点
- `content/contentScript.js`
  - 增加 `alive` 标志与清理函数；在 `safeGet` 回调及 `loadDefaultPrompt/loadCText` 中检查 `alive`；
  - 加强 `updateFinalPrompt` 的空指针与异常防护。
- `sidebar/sidebar.js`
  - 同步上述防护（尽管默认走 Shadow，保持一致性）。

# 验收
- 在 chatgpt.com 的页面切换或刷新过程中不再触发 `loadDefaultPrompt` 的异常。
- 侧栏功能保持不变：A/B/C 输入、替换、复制、清除、设置打开、持久化均正常。

# 提交
- `fix: guard loadDefaultPrompt with lifecycle checks and null-safe updateFinalPrompt`

我将按以上步骤修改并分组提交，确保现有行为不变。