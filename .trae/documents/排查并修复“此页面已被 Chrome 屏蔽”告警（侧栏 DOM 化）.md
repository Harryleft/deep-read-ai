# 实施目标
- 彻底消除“此页面已被 Chrome 屏蔽”告警，统一采用 DOM（Shadow DOM）侧栏渲染，避免 `frame-src`/`frame-ancestors` 冲突。
- 保持 P0.0~P0.6 功能完整，保留页面右侧占位避免遮盖，并加入可控调试开关。

## 代码改动
- 内容脚本（`content/contentScript.js`）
  - 删除 `iframe` 分支与 1.5s 回退逻辑（当前在 `137`~`153` 行）。
  - 始终构建 Shadow DOM（复用 `buildShadowSidebar` 于 `23` 行）。
  - 保留右侧占位控制与显示/隐藏逻辑（`9`、`156` 行）。
  - 增加调试开关：启动时从 `chrome.storage.local.debug` 读取，控制 `dbg` 输出。
- 清单（`manifest.json`）
  - 移除 `web_accessible_resources`（仅 iframe 需要）；保留 `content_scripts` 与权限配置。
- 后台（`background/service_worker.js`）
  - 保留“发送失败时注入并重试”，不改动逻辑；可选增加最小日志以便故障诊断。

## 诊断与验证
- DevTools → Security：检查目标站点的 CSP（不再出现与 `frame-src` 相关的拒绝）。
- Console：确认无 `iframe-error` 与 `iframe-timeout`；Shadow 模式日志正常（`host/useShadow`, `toggle`, `right-space`）。
- 跨版本测试：Chrome Stable/Beta/Canary 在三站点分别验证。
- 功能回归：显示/隐藏、A/B 输入、模板持久化、组合、复制、清除、关闭均正常。

## 提交信息
- `fix: force shadow DOM sidebar; remove iframe path`
- `chore: manifest cleanup (remove web_accessible_resources)`
- `chore: debug toggle via chrome.storage.local`

## 关键问题（再次确认）
- 始终使用 Shadow DOM（不再保留 iframe）是否同意？
- 是否需要按域名分桶模板持久化（默认全局）？
- 是否需要侧栏宽度可配置（默认 360px）及调试开关默认开启/关闭？