# 方案更新（基于你的偏好）
- MV3 已确认；增加持久化（`chrome.storage.local`）。
- 站点范围最小化：仅注入到 `https://gemini.google.com/*`、`https://www.juchats.com/*`、`https://chatgpt.com/*`。
- 默认尺寸即可（建议宽度约 `360px`，高度自适应视口），不限制输入长度。

## 架构与权限
- **Manifest (MV3)**：`action` 图标、`background.service_worker`、`content_scripts`。
- **Permissions**：`["scripting", "activeTab", "storage"]`；`host_permissions` 精确到三域。
- **Service Worker**：监听 `chrome.action.onClicked`，向活动标签发送 `TOGGLE_SIDEBAR`。
- **Content Script**：注入/切换右侧固定容器，嵌入 `iframe`（`sidebar.html`）。接收 `iframe` 关闭指令。
- **Sidebar Page**：纯前端页面，负责输入、组合、复制、清除；读取/写入持久化模板。
- **持久化策略**：
  - 仅持久化 `#box-c-template`（全局共享或按域名隔离，可选）。
  - A/B 默认不持久化（避免误粘贴残留与隐私风险，保持 MVP 简洁）。

## 文件结构
- `manifest.json`
- `background/service_worker.js`
- `content/contentScript.js`
- `sidebar/sidebar.html`
- `sidebar/sidebar.css`
- `sidebar/sidebar.js`
- `assets/icons/*`

## 站点匹配
- `content_scripts.matches`: 
  - `https://gemini.google.com/*`
  - `https://www.juchats.com/*`
  - `https://chatgpt.com/*`

## UI/功能映射（P0.0~P0.6）
- P0.0 图标切换：点击图标显示/隐藏侧栏；状态不跨页持久化（MVP 简化）。
- P0.1 输入框：`#box-a`、`#box-b` 正常输入。
- P0.2 模板：`#box-c-template` 可编辑，启动时从存储读取，变更后自动保存。
- P0.3 自动组合：`#final-prompt` 只读，实时按模板+A+B 组合。
- P0.4 一键复制：`navigator.clipboard.writeText(#final-prompt.value)`。
- P0.5 清除：`#btn-clear` 清空 A/B，模板保留。
- P0.6 关闭：`#close-sidebar` 触发隐藏；与图标操作一致。

## 交互与存储
- 启动：图标点击 → 注入或切换容器；`iframe` 加载 `sidebar.html`。
- 模板持久化：
  - 读取：`chrome.storage.local.get({ cTemplate: defaultValue })`
  - 写入：`chrome.storage.local.set({ cTemplate })`（在 `input` 防抖后执行）
- 组合逻辑：监听 A/B/C 的 `input` 事件，更新只读框。

## CSP 风险与降级
- 某些站点可能禁止 `frame-src` 为 `chrome-extension://`，导致 `iframe` 加载失败（如 Google 系站）。
- MVP 处理：检测 `iframe` `load/error`；如失败，在容器中提示“该站点禁止嵌入扩展页面，工作台不可用”。
- 若你允许降级为非 `iframe` 的纯 DOM 侧栏（`Shadow DOM` 隔离），可在失败时自动切换为 DOM 版以保证功能（需你确认）。

## 提交与验证
1. 初始化 MV3 清单与目录（提交：`chore: init mv3 manifest & scaffold`）
2. 图标点击消息流（提交：`feat: toggle sidebar via action click`）
3. 仅在三域注入容器与 `iframe`（提交：`feat: inject sidebar iframe on target sites`）
4. Sidebar 页面与组合逻辑（提交：`feat: MVP UI & prompt composer`）
5. 复制/清除/内部关闭（提交：`feat: copy/clear & internal close`）
6. 模板持久化（提交：`feat: persist c-template via storage`）
7. CSP 降级提示（提交：`fix: csp iframe load failure notice`）
8. 本地加载未打包扩展，验证 P0 用例（提交：`test: validate MVP on 3 sites`）

## 待确认的关键问题
- `#box-c-template` 的持久化范围：全局统一还是按域名分别保存？
- 若站点禁止 `iframe`，是否接受自动切换为 Shadow DOM 的非 `iframe` 侧栏以保证可用性？
- 侧栏是否需要在匹配站点“默认隐藏”，仅图标点击显示（当前方案如此），还是希望在这些站点自动显示一次并记住本页状态？

确认后我将按以上步骤落地实现并逐次提交。