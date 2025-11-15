# 目标
- 增加扩展设置界面，允许自定义“分析 C”提示词，并内置可选模板；支持保存到持久化存储并在侧栏自动使用。

## 架构与文件
- Manifest：新增 `options_ui`，打开设置页。
- 后台：监听消息 `OPEN_OPTIONS`，调用 `chrome.runtime.openOptionsPage()`。
- 内容脚本：在侧栏工具栏新增“设置”按钮，点击发送 `OPEN_OPTIONS`。
- 设置页：`options/options.html`、`options/options.css`、`options/options.js`。

## 设置页功能
- 文本编辑：
  - 输入并保存“分析 C”默认文本（存储键：`cText`）。
  - 预置三类模板：标准版、JSON 输出版、严格评审版；一键应用到编辑区。
- 调试开关：
  - 勾选 `debug` 开关（存储键：`debug`），控制日志输出。
- 导入/导出：
  - 导出当前配置为 JSON；导入 JSON 覆盖当前配置。

## 侧栏改动
- 工具栏增加“设置”按钮：
  - Shadow DOM：在 `buildShadowSidebar` 模板中加入按钮 `#btn-settings` 并绑定点击事件发送 `OPEN_OPTIONS` 给后台。
  - iframe 页面：按钮直接调用 `chrome.runtime.openOptionsPage()`。
- 现有逻辑无变更；侧栏仍从 `cText` 读取并组合。

## 存储与兼容
- 读取时优先 `cText`，回退 `cTemplate`（兼容旧数据）。

## 验收
- 从侧栏点击“设置”打开设置页。
- 在设置页保存后，返回站点刷新侧栏，`分析 C`文本更新。
- 预置模板可一键应用。
- 导入/导出 JSON 工作正常。

## 提交
- `feat: add options UI for custom Analysis C prompt with presets and debug toggle`
