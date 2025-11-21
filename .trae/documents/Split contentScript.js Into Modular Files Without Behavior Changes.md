## Objectives
- Split `s:\pluginDev\ai-conservation-shift\content\contentScript.js` into smaller files.
- Preserve all current behavior and public surface (no logic changes).
- Keep mobile adaptations out of scope, per instruction.

## Proposed File Structure
- `content/constants.js`
- `content/storage.js`
- `content/layout.js`
- `content/ui.js`
- `content/bootstrap.js`

## Function Allocation
- `constants.js`
  - `SIDEBAR_ID`, `SIDEBAR_WIDTH`, `Z_INDEX_MAX`, `PERSIST_DEBOUNCE_MS`, `UI_FEEDBACK_MS_COPY`
  - `DEFAULT_PROMPT_VAL`, `DEFAULT_DEEP_PROMPT_VAL`, `PRINCIPLES`
  - `DEFAULT_QUICK_PROMPTS`, `QUICK_PROMPTS`
- `storage.js`
  - `safeGet(defaults, cb)`, `safeSet(obj)`
  - `loadRoundTemplates(stateAlive)`, `loadPrinciples(stateAlive)`
  - `loadQuickPrompts(stateAlive, els)`, `loadAllTexts(stateAlive, els)`
- `layout.js`
  - `getLayoutStrategy(hostname)`, `setRightSpace(enable)`
  - `applyFlexLayout(enable)`, `applyMarginLayout(enable)`, `applyAdaptiveLayout(enable)`
  - `findBestContentContainer(selectors)`, `isLikelyMainContent(element)`, `smartDetectContentContainer()`, `calculateContentScore(element)`, `isVisible(element)`
  - `injectSiteSpecificCSS()`
- `ui.js`
  - `renderSidebar(root)`, `renderQuickPrompts(container)`
  - `selectElements(root)`
  - `bindPersistence(els, state)` (debounced `safeSet`)
  - `bindActions(el, els)` (`btn-copy`, `btn-clear`, `btn-settings`, `btn-close`, quick prompts copy feedback)
  - `bindLifecycle(state)`
- `bootstrap.js`
  - `buildShadowSidebar(el)` (calls loaders, binders)
  - `ensureSidebar()` (calls `injectSiteSpecificCSS()` before creating)
  - `toggleSidebar()`
  - `chrome.runtime.onMessage` listener for `TOGGLE_SIDEBAR`
  - `window.addEventListener('message', ...)` for `CLOSE_SIDEBAR`
  - `document.addEventListener('securitypolicyviolation', ...)`

## Manifest Changes
- Update `manifest.json` → `content_scripts[0].js` from `content/contentScript.js` to ordered list:
  - `content/constants.js`
  - `content/storage.js`
  - `content/layout.js`
  - `content/ui.js`
  - `content/bootstrap.js`
- Maintain existing `matches` and `run_at`. No other changes.
- Rationale: Chrome loads content script `js` array in order into the same isolated world, preserving shared scope without ES module imports.

## Ordering & Dependencies
- Load order guarantees functions/vars are defined before use.
- No exports/imports used; shared global scope mirrors current architecture.
- Ensure `injectSiteSpecificCSS()` remains invoked before `ensureSidebar()` creates the element.

## Verification Plan
- Manual test on: `chat.openai.com`, `chatgpt.com`, `gemini.google.com`, `claude.ai`, `www.juchats.com`.
- Steps per site:
  - Trigger sidebar show/hide; confirm right shift and animation.
  - Paste texts; copy prompt; clear fields; settings page opens.
  - Quick prompts copy feedback.
- Confirm no console errors; confirm storage persistence across reloads.

## Git Commits
- Commit 1: add new files with code moved (no logic changes).
- Commit 2: update `manifest.json` content scripts order.
- Commit 3: run verification tweaks if ordering needs adjustment (still no logic change).
- Use concise messages per change.

## Risks & Mitigations
- Risk: Function reference break due to ordering. Mitigation: strict ordering and pre-run sanity check.
- Risk: Missed function during move. Mitigation: line-by-line move checklist.
- Risk: Manifest not reloaded. Mitigation: reload extension and test.

## Key Questions
- 是否接受基于“共享全局作用域”的拆分（Chrome 按 `js` 数组顺序加载）而非 ES 模块导入？
- 是否需要把启发式评分参数抽出为常量文件（不改逻辑，仅挪位置）以便未来站点微调？
- 是否需要在拆分后补充最小级别的 `debug` 日志（开关受设置页 `opt-debug` 控制），用于验证加载顺序与站点注入？