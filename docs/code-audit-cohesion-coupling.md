# 核心代码高内聚低耦合审查报告

## 目标与范围
- 目标：评估 `content/contentScript.js` 的内聚/耦合特征，识别改进点并给出优先建议。
- 范围：布局子系统（策略选择、容器检测、应用与 CSS 注入）、UI 与交互（渲染、事件绑定）、存储与持久化（读取、节流写入）、入口与消息（构建、切换、监听）。

## 一览结论
- 内聚性：布局子系统内聚度较高，UI 与交互聚合明确，存储工具函数清晰；整体结构合理，但函数分组与顺序可进一步优化以提升可读性。
- 耦合性：站点特定 CSS 与布局策略存在“策略-样式”的耦合，属必要耦合；UI 与存储耦合通过 `safeGet/safeSet` 辅助函数被良好隔离；容器识别与布局应用耦合适中。
- 风险点：启发式容器识别阈值与选择器脆弱性、`!important` 样式的未来站点更新风险、节流写入与事件绑定的一致性、错误反馈不足。

## 模块边界与数据流
- 常量与全局：`SIDEBAR_*` 常量、默认提示词与快速提示词置顶，作用域明确。
- 存储工具：`safeGet`/`safeSet` 提供最小接口，降低 UI/逻辑对 `chrome.storage` 的直接耦合。
- 布局子系统：
  - 策略选择：`getLayoutStrategy(hostname)` → `setRightSpace(enable)` （content/contentScript.js:32–41, 21–31）。
  - 应用与检测：`applyFlexLayout`/`applyMarginLayout`/`applyAdaptiveLayout`（content/contentScript.js:42–68, 120–158）。
  - 容器识别：`findBestContentContainer`/`isLikelyMainContent`/`smartDetectContentContainer`/`calculateContentScore`（content/contentScript.js:69–121）。
  - 样式注入：`injectSiteSpecificCSS`（content/contentScript.js:520–593）。
- UI 与交互：
  - 渲染：`renderSidebar`（content/contentScript.js:208–293）。
  - 选择器：`selectElements`（content/contentScript.js:306–321）。
  - 快捷提示词：`renderQuickPrompts` + 存储加载（content/contentScript.js:294–305, 370–383）。
  - 交互绑定：`bindPersistence`/`bindActions`（content/contentScript.js:400–421, 422–480）。
- 入口与消息：
  - 入口：`buildShadowSidebar`/`ensureSidebar`/`toggleSidebar`（content/contentScript.js:486–499, 500–519, 594–599）。
  - 监听：`chrome.runtime.onMessage`/`window.postMessage`（content/contentScript.js:600–613）。

## 高内聚评估（Cohesion）
- 布局相关函数形成自然分组：策略选择→检测→应用→注入，职责清晰；建议通过物理顺序进一步强化结构化阅读。
- UI 渲染与交互绑定集中，持久化节流同一入口处理，避免散落；`renderQuickPrompts` 与设置页共享快速提示词数据源，内聚良好。
- 存储工具函数保持最小接口，符合“只做一件事”的原则。

## 低耦合评估（Coupling）
- UI 与存储：通过 `safeGet/safeSet` 间接耦合，降低直接依赖；绑定持久化采用节流，避免与 UI 事件深耦合。
- 布局与 CSS：站点特定 CSS 注入与策略选择存在不可避免耦合（按域名分支）；注入前置 `ensureSidebar`，降低时序相关错误。
- 容器识别与布局应用：容器评分与布局应用耦合合理，但评分阈值与选择器可能随站点变化产生脆弱性，建议参数化降低硬编码耦合。

## 风险点与改进建议
- 选择器脆弱性：站点结构变更可能导致 `.conversation-container` 等失效；建议引入“唯一主滚动容器”检测作为更稳健回退。
- `!important` 使用：过多可能与站点未来更新冲突；建议尽量局部化注入范围，缩小选择器覆盖面，并优先使用特定容器 margin/padding 方案。
- 启发式评分阈值：`calculateContentScore` 的权重建议抽出为常量，便于站点差异化调整与 A/B 验证。
- 持久化节流一致性：确保所有写入路径（清除、复制反馈不涉及持久化）都遵循统一节流参数，避免不同入口写入不一致。
- 错误反馈：复制失败已有轻反馈；建议对存储写入失败在 `debug` 模式下记录日志，便于故障定位。
- 生命周期清理：`bindLifecycle` 已清理定时器；建议审视是否需要解绑事件监听，以应对侧边栏多次构建或热重载场景。

## 行动建议（优先级）
- 高：按“布局子系统→UI/交互→入口”重新排序函数，纯位置调整不改逻辑，提高可读性与扫描效率。
- 中：抽出 `calculateContentScore` 的权重与阈值为常量，提供每站点可覆盖参数。
- 中：压缩站点 CSS 注入的选择器范围，减少 `!important` 用法，确保移动端断点一致性。
- 低：在 `opt-debug` 模式下为存储写入失败与布局检测异常提供轻量日志。

## 关键问题（用于持续审查）
- 布局策略与 CSS 注入是否可以进一步“策略化配置”，以减少硬编码域名分支？
- 持久化与 UI 事件的耦合是否需要抽象为统一的“状态管理段”，使后续扩展（如 rounds）更顺畅？
- 容器识别失败时的回退路径是否足够鲁棒，是否需要引入更稳健的 DOM 信号（如主滚动容器或主输入区域邻近关系）？

## 代码引用（关键位置）
- 策略/入口：`setRightSpace` content/contentScript.js:21–31；`getLayoutStrategy` content/contentScript.js:32–41
- 布局应用：`applyFlexLayout` content/contentScript.js:42–68；`applyMarginLayout` content/contentScript.js:120–136；`applyAdaptiveLayout` content/contentScript.js:137–158
- 容器识别：`findBestContentContainer` content/contentScript.js:69–79；`isLikelyMainContent` content/contentScript.js:80–90；`smartDetectContentContainer` content/contentScript.js:91–103；`calculateContentScore` content/contentScript.js:104–119
- CSS 注入：`injectSiteSpecificCSS` content/contentScript.js:520–593
- UI 渲染：`renderSidebar` content/contentScript.js:208–293；`selectElements` content/contentScript.js:306–321
- 交互/存储：`bindPersistence` content/contentScript.js:400–421；`bindActions` content/contentScript.js:422–480；`loadQuickPrompts` content/contentScript.js:370–383；`loadAllTexts` content/contentScript.js:384–399
- 入口与消息：`buildShadowSidebar` content/contentScript.js:486–499；`ensureSidebar` content/contentScript.js:500–519；`toggleSidebar` content/contentScript.js:594–599；消息监听 content/contentScript.js:600–613