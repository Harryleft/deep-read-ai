# 目标

* 使“分析 C”文本区域完全独立，不再显示或承载默认提示词；

* 组合逻辑默认仅使用“默认提示词（内部）+ A + B +C”。

## 改动点

* Shadow DOM 侧栏（`content/contentScript.js`）

  * 移除在 `loadTemplate()` 中将默认提示词写入 C 文本框的行为（C 默认空或读取用户实际输入）。

  * 引入内部常量 `DEFAULT_PROMPT`，仅用于组合，不在 UI 显示。

  * 更新 `compose()`：

    * 模板来源优先使用 `DEFAULT_PROMPT`（内部）

    * 替换 `{{分析 A}}/{{分析 B}}/{{分析 C}}`

* iframe 页面（`sidebar/sidebar.js`）

  * 同步上述逻辑：不将默认提示词写入 C 文本框；组合使用内部 `DEFAULT_PROMPT`；

  <br />

## 提交信息

* `fix: decouple Analysis C from template display and default composition`

* （可选）`feat: add include-C toggle in toolbar`（若你需要）

如确认，我将按上述步骤更新两端逻辑并完成验证。
