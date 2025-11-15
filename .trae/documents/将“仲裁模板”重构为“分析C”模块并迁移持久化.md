# 目标
- 将侧栏中的“仲裁模板”重命名并重构为“分析C”模块。
- 保持现有组合逻辑（C 放在顶部，A/B 分析跟随），并迁移持久化键值以兼容旧数据。

## 修改点
- Shadow DOM 侧栏（内容脚本）
  - 模板中的标签改为“分析 C”，`<textarea id="box-c">`。
  - 选择器从 `#box-c-template` 改为 `#box-c`。
  - 持久化读取 `chrome.storage.local.get({ cText: "", cTemplate: "" })`，赋值优先用 `cText`，回退 `cTemplate`。
  - 保存写入 `chrome.storage.local.set({ cText })`，保留防抖。
- iframe 页面（保持一致性）
  - `sidebar.html` 中同样替换标签与 ID。
  - `sidebar.js` 中选择器与持久化逻辑一致迁移。

## 组合格式
- 最终提示词仍为：
  - `[分析C文本]`（位于顶部）
  - `--- 分析者 ChatGPT 的观点 ---` + A
  - `--- 分析者 Gemini 的观点 ---` + B

## 兼容性与风险
- 旧键 `cTemplate` 自动回退读取，不丢失用户内容。
- 其余 P0 功能与布局不变。

## 验收
- 侧栏显示“分析 C”模块；输入后顶部内容实时进入最终提示词。
- 刷新后“分析 C”内容仍可通过新键 `cText` 读取；旧数据自动迁移读取。

## 提交信息
- `feat: refactor arbitration template into analysis C module with storage migration`