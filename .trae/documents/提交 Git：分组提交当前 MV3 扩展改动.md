# 提交策略
- 目标：按逻辑分组提交，信息简明；避免交叉修改混入，满足“每次修改后提交”。
- 分三次提交：
  1) MVP 脚手架与 DOM 侧栏统一实现
  2) 图标资产与 manifest 引用
  3) 清单清理（移除 web_accessible_resources）

## Commit 1: MVP 扩展与 DOM 侧栏
- 变更范围：`manifest.json`、`background/service_worker.js`、`content/contentScript.js`、`sidebar/sidebar.html`、`sidebar/sidebar.css`、`sidebar/sidebar.js`
- 提交信息：`feat: MVP MV3 extension with Shadow DOM sidebar, prompt composer, copy/clear/close, and right-side reserve`

## Commit 2: 图标资产
- 变更范围：`assets/icons/icon-16.svg`、`assets/icons/icon-32.svg`、`assets/icons/icon-48.svg`、`assets/icons/icon-128.svg`
- 提交信息：`chore: add SVG icons and reference in manifest`

## Commit 3: 清单清理
- 变更范围：`manifest.json`（移除 `web_accessible_resources` 并统一 Shadow 模式）
- 提交信息：`chore: cleanup manifest (remove web_accessible_resources)`

## 执行步骤
1. 检查是否为 git 仓库；否则初始化。
2. 依次执行上述分组的 `git add` 与 `git commit`，每步阻塞直至完成。
3. 返回提交结果与 `git log -n 3 --oneline` 验证。