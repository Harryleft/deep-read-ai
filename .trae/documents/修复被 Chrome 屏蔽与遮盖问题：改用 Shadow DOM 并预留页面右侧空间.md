# 问题分析（第一性原理）
- 屏蔽原因：页面的 CSP 禁止 `frame-src` 指向 `chrome-extension://...`，`iframe` 加载被拦截，出现“此页面已被 Chrome 屏蔽”。
- 遮盖原因：当前侧栏为 `position: fixed` 叠加在右侧，没有为页面内容预留宽度，导致覆盖右侧内容。
- 最小改动原则：保留现有结构与逻辑，只替换受限策略（iframe）并修复布局占位。

# 解决方案
1. 预留页面右侧空间（避免遮盖）
- 显示侧栏时，对 `html` 或 `body` 设置右侧占位（如 `margin-right: 360px` 或 `padding-right: 360px`），隐藏时移除。
- 内容脚本在 `toggleSidebar()` 中注入/清理占位，保证不覆盖页面内容。

2. Shadow DOM 降级替代 iframe（绕过 CSP）
- 当 `iframe` 加载失败或超时，自动切换为 Shadow DOM 渲染：在容器上 `attachShadow({mode: 'open'})`，在 Shadow Root 中渲染同样的 UI（A/B/C 三个输入与最终提示词）和逻辑。
- 样式以内联 `<style>` 注入 Shadow Root，避免与页面样式冲突；逻辑由内容脚本直接绑定事件，以复用现有组合/复制/清除/关闭功能。
- 内部关闭按钮直接隐藏容器并移除右侧占位。

3. 站点策略（提高稳定性）
- 对三站点（`gemini.google.com`、`www.juchats.com`、`chatgpt.com`）默认启用 Shadow DOM 模式，减少 `iframe` 不确定性；保留 `iframe` 作为回退（可配置）。

4. 可配置宽度与兼容
- 默认宽度 `360px`；占位逻辑封装为函数，根据站点布局选择 `html` 优先、失败则回落到 `body`。
- 保留现有 `z-index`，但不再遮盖内容区域。

# 实施步骤与提交
1) 为 `toggleSidebar()` 增加页面占位逻辑（显示时设置右侧占位，隐藏时清理）。
- 提交信息：`fix: reserve right space to avoid page overlay`
2) 添加 Shadow DOM 构建函数并在 `iframe` 失败时调用；复制现有 UI/逻辑到 Shadow Root。
- 提交信息：`feat: shadow DOM fallback for sites blocking iframe`
3) 站点默认模式切换：对三域默认使用 Shadow DOM；保留可切换为 `iframe` 的开关。
- 提交信息：`chore: default shadow mode for target sites`
4) 验证与清理：确保关闭时移除占位；刷新后模板持久化仍生效；三站点逐一测试 P0 用例。
- 提交信息：`test: validate MVP on target sites with shadow mode`

# 验收标准
- 不再出现“此页面已被 Chrome 屏蔽”提示（在三站点使用 Shadow DOM）。
- 侧栏显示时页面内容不被遮盖；隐藏时页面恢复原样。
- P0.0~P0.6 全部在 Shadow DOM 模式下正常工作。

# 关键问题（请确认）
- 是否在三站点统一强制使用 Shadow DOM（减少 `iframe` 的不确定性）？
- 页面占位选择：优先设置 `html` 的 `margin-right`，如遇站点样式冲突是否接受回退为 `body` 的 `padding-right`？
- 模板持久化是否需要按域名分桶（当前为全局），以便不同站点使用不同的模板？
- 侧栏宽度是否固定为 `360px`，是否需要快速调整开关以适配不同站点的右栏宽度？