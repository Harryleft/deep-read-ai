## 背景与现状
- 已将布局子系统简化为“统一 margin 策略”：打开时为 `html/body` 添加 `margin-right = SIDEBAR_WIDTH`，关闭时清空；移除了站点特异 CSS 与容器检测/自适应探测。
- 当前尚保留 `bootstrap.js` 中对旧函数 `injectSiteSpecificCSS()` 的调用，需替换为 `injectGlobalCSS()` 以与新方案一致。

## 收尾改动
- `content/bootstrap.js`：将 `ensureSidebar()` 内的 `injectSiteSpecificCSS()` 替换为 `injectGlobalCSS()`，确保仅注入极小的全局 CSS（`overflow-x: clip`）。
- 不改 UI、存储与清除/复制行为。

## 验证计划
- 站点：ChatGPT、Gemini、Claude、Juchats。
- 步骤：打开/关闭侧边栏，观察：
  - 页面稳定向左推移，无重叠；
  - 无水平滚动条，垂直滚动正常；
  - 复制/清除/设置交互正常；
  - 控制台无报错。

## 关键问题
- 是否同意用 `injectGlobalCSS()` 完全替代旧的 `injectSiteSpecificCSS()`？
- 若个别站点确实不响应 `margin-right`，是否允许后续增加一个“覆盖模式”开关作为最小回退？

## 提交与说明
- 单次提交，信息示例：`refactor(layout): 统一 margin 策略收尾，替换为 injectGlobalCSS`
- 不变更任何用户可见行为（除去之前的非稳定推左逻辑），仅提升稳定性与简洁性。