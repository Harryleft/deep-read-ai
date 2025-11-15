# 错误分析
- 现象：报错指向 `content/contentScript.js:111 (匿名函数)`，对应 `loadDefaultPrompt` 的异步回调或其后调用的 `updateFinalPrompt`；你的提示片段显示 `composePrompt`，但该函数本身不调用 `chrome.*`。
- 典型成因：在 ChatGPT 等 SPA 路由切换/页面卸载/扩展后台重载时，内容脚本执行上下文失效（MV3 常见），延迟执行的回调仍尝试更新 UI 或访问存储，触发 “Extension context invalidated”。
- 具体可能路径：
  - `safeGet` 的回调在上下文失效后调用 `updateFinalPrompt` 写入 `finalBox`；或在 `DEFAULT_PROMPT_VAL` 还未安全更新时触发。
  - 事件监听（input/visibilitychange）在元素被销毁后仍执行，`finalBox/a/b/c` 为 `null`，`updateFinalPrompt` 访问引发异常。

# 修复方案（保持行为不变）
1. 生命周期防护（Shadow DOM & iframe）
- 在侧栏作用域引入 `alive` 标志；在 `pagehide` & `visibilitychange(hidden)` 时置 `alive=false`，清理定时器；所有异步回调/组合入口先检查 `alive`。
- 为 `updateFinalPrompt` 增加空指针与异常防护：节点不存在直接返回，整体 `try/catch` 兜底并日志。
2. 回调与监听防抖
- 对 `safeGet` 回调与 `input` 更新统一走 `updateFinalPrompt`（已实现），额外增加最小节流（如 50ms），减少上下文切换临界触发概率。
3. 后台初始化与读取
- 继续仅在 `onInstalled` 写入默认提示词，内容脚本读取时使用 `safeGet` 的默认值与 `alive` 检查，避免上下文不稳定期间访问。
4. 验证与日志
- 在 ChatGPT 页面快速切换对话与刷新，观察：
  - 不再有 “Extension context invalidated”；
  - 控制台出现 `[AI Sidebar] updateFinalPrompt-error` 时不影响页面（表示防护生效）。

# 拟改动点（代码层）
- `content/contentScript.js`
  - 在作用域内引入 `alive` 标志，更新 `pagehide/visibilitychange` 事件处理为：置 `alive=false` + 清理防抖定时器。
  - `loadDefaultPrompt` 与 `loadCText` 的 `safeGet` 回调首行检查 `alive`。
  - `updateFinalPrompt` 增加节点存在性检查与 `try/catch`。
- `sidebar/sidebar.js`
  - 同步上述防护（即使默认走 Shadow，保持一致性）。

# 验收标准
- 在 `https://chatgpt.com` 的阅读/对话切换场景下不再抛出该异常。
- 侧栏显示/隐藏、A/B/C 输入与占位符替换、复制、清除、设置打开、持久化均保持不变。

# 关键问题
- 是否需要在 `updateFinalPrompt` 额外加最小节流（例如 50ms）来降低极端情况下的触发频率？
- 是否接受在 SPA 场景下对 `visibilitychange=hidden` 时暂停一切 UI 更新（直到再次可见）？
- 是否需要在出现 `updateFinalPrompt-error` 时提示轻量 toast（默认仅日志）？

确认后我将按上述方案在 Shadow 与 iframe 两端补充 `alive` 检查与空指针防护，并分组提交。