const SIDEBAR_ID = "ai-cross-sidebar";
const SIDEBAR_WIDTH = 360;
const Z_INDEX_MAX = 2147483647;
const PERSIST_DEBOUNCE_MS = 200;
const UI_FEEDBACK_MS_COPY = 1000;
let DEFAULT_PROMPT_VAL = '';
let DEFAULT_DEEP_PROMPT_VAL = '';
let PRINCIPLES = { antiConsensus: false, stopAnalysis: false, keepSubject: false, findBlindSpot: false, forgeThinking: false, downToEarth: false, trainElasticity: false };
function safeGet(defaults, cb) {
  try {
    if (!chrome || !chrome.storage || !chrome.storage.local) { cb(defaults); return; }
    chrome.storage.local.get(defaults, (res) => { cb(res || defaults); });
  } catch (_) { cb(defaults); }
}
function safeSet(obj) {
  try {
    if (!chrome || !chrome.storage || !chrome.storage.local) return;
    chrome.storage.local.set(obj);
  } catch (_) {}
}
function setRightSpace(enable) {
  const hostname = window.location.hostname;
  const layoutStrategy = getLayoutStrategy(hostname);
  if (layoutStrategy === 'flex') {
    applyFlexLayout(enable);
  } else if (layoutStrategy === 'margin') {
    applyMarginLayout(enable);
  } else {
    applyAdaptiveLayout(enable);
  }
}
function getLayoutStrategy(hostname) {
  const strategies = {
    'chatgpt.com': 'flex',
    'chat.openai.com': 'flex',
    'gemini.google.com': 'margin',
    'www.juchats.com': 'margin',
    'claude.ai': 'margin'
  };
  return strategies[hostname] || 'adaptive';
}
function applyFlexLayout(enable) {
  const mainContainers = [
    'main',
    '[data-testid="conversation-turn-0"]',
    '.flex-1',
    '.flex-col',
    '[data-testid="conversation-container"]',
    '.main-content',
    '.content-wrapper',
    '.chat-container',
    '.conversation-container'
  ];
  let targetElement = findBestContentContainer(mainContainers);
  if (targetElement) {
    if (enable) {
      targetElement.style.transition = 'margin-right 0.3s ease';
      targetElement.style.marginRight = SIDEBAR_WIDTH + "px";
      targetElement.style.maxWidth = `calc(100% - ${SIDEBAR_WIDTH}px)`;
    } else {
      targetElement.style.marginRight = "";
      targetElement.style.maxWidth = "";
      targetElement.style.transition = "";
    }
  } else {
    applyMarginLayout(enable);
  }
}
function findBestContentContainer(selectors) {
  for (const selector of selectors) {
    const elements = document.querySelectorAll(selector);
    for (const element of elements) {
      if (isVisible(element) && isLikelyMainContent(element)) {
        return element;
      }
    }
  }
  return smartDetectContentContainer();
}
function isLikelyMainContent(element) {
  const rect = element.getBoundingClientRect();
  const style = getComputedStyle(element);
  if (rect.width < 300 || rect.height < 200) return false;
  const textContent = element.textContent.trim();
  if (textContent.length < 50) return false;
  if (style.position === 'fixed' || style.position === 'absolute') return false;
  const hasInteractiveElements = element.querySelector('input, textarea, button, [contenteditable]');
  if (!hasInteractiveElements) return false;
  return true;
}
function smartDetectContentContainer() {
  const candidates = [];
  document.querySelectorAll('div, main, section, article').forEach(element => {
    if (isVisible(element) && element.children.length > 2) {
      const score = calculateContentScore(element);
      if (score > 0.5) {
        candidates.push({ element, score });
      }
    }
  });
  candidates.sort((a, b) => b.score - a.score);
  return candidates.length > 0 ? candidates[0].element : null;
}
function calculateContentScore(element) {
  let score = 0;
  const rect = element.getBoundingClientRect();
  const style = getComputedStyle(element);
  if (rect.width > 400 && rect.height > 300) score += 0.3;
  const centerX = rect.left + rect.width / 2;
  const viewportCenterX = window.innerWidth / 2;
  if (Math.abs(centerX - viewportCenterX) < 100) score += 0.2;
  const textLength = element.textContent.trim().length;
  if (textLength > 100) score += 0.2;
  if (textLength > 500) score += 0.1;
  const interactiveElements = element.querySelectorAll('input, textarea, button, [contenteditable]');
  if (interactiveElements.length > 0) score += 0.2;
  if (style.display.includes('flex') || style.display.includes('grid')) score += 0.1;
  return Math.min(score, 1.0);
}
function applyMarginLayout(enable) {
  const d = document.documentElement;
  const b = document.body;
  if (enable) {
    d.style.transition = 'margin-right 0.3s ease';
    d.style.marginRight = SIDEBAR_WIDTH + "px";
    if (getComputedStyle(d).overflowY === "hidden" || getComputedStyle(b).position === 'relative') {
      b && (b.style.transition = 'margin-right 0.3s ease');
      b && (b.style.marginRight = SIDEBAR_WIDTH + "px");
    }
  } else {
    d.style.marginRight = "";
    d.style.transition = "";
    b && (b.style.marginRight = "");
    b && (b.style.transition = "");
  }
}
function applyAdaptiveLayout(enable) {
  const testElement = document.createElement('div');
  testElement.style.position = 'absolute';
  testElement.style.top = '-9999px';
  testElement.style.right = '0';
  testElement.style.width = '1px';
  testElement.style.height = '1px';
  document.body.appendChild(testElement);
  const initialRight = testElement.getBoundingClientRect().right;
  if (enable) {
    document.documentElement.style.marginRight = SIDEBAR_WIDTH + "px";
  } else {
    document.documentElement.style.marginRight = "";
  }
  const finalRight = testElement.getBoundingClientRect().right;
  document.body.removeChild(testElement);
  if (Math.abs(initialRight - finalRight) > 1) {
    applyMarginLayout(enable);
  } else {
    applyFlexLayout(enable);
  }
}
function isVisible(element) {
  return element && 
         element.offsetParent !== null && 
         getComputedStyle(element).display !== 'none' &&
         getComputedStyle(element).visibility !== 'hidden';
}
const DEFAULT_QUICK_PROMPTS = [
  {
    id: 'analyze-thinking',
    text: '梳理一下各个AI的思考内容和闪光点',
    description: '整理各AI分析的亮点'
  },
  {
    id: 'find-differences',
    text: '对比不同AI的观点差异和相同之处',
    description: '对比观点异同'
  },
  {
    id: 'synthesize-insights',
    text: '综合各AI的分析，给出更全面的理解',
    description: '综合分析结果'
  },
  {
    id: 'identify-key-points',
    text: '提取各分析中的关键信息和核心观点',
    description: '提取关键信息'
  },
  {
    id: 'generate-conclusions',
    text: '基于多方分析，形成最终结论和建议',
    description: '形成最终结论'
  },
  {
    id: 'deep-analysis',
    text: '深入分析各AI的推理过程和逻辑链条',
    description: '深入推理分析'
  },
  {
    id: 'creative-synthesis',
    text: '结合不同视角，创造性地重新组织这些观点',
    description: '创造性重组观点'
  },
  {
    id: 'practical-application',
    text: '将这些分析转化为具体的行动计划和步骤',
    description: '转化为行动计划'
  }
];
let QUICK_PROMPTS = [...DEFAULT_QUICK_PROMPTS];
function renderSidebar(root){
  root.innerHTML = `
  <style>
  :host { all: initial; }
  * { box-sizing: border-box; }
  .wrap { padding: 16px; display: flex; flex-direction: column; height: 100%; font-family: -apple-system, BlinkMacSystemFont, Segoe UI, Roboto, Helvetica, Arial, sans-serif; color: #111827; background: #ffffff; }
  .scroll { flex: 1 1 auto; overflow-y: auto; display: flex; flex-direction: column; gap: 12px; }
  .toolbar { flex: 0 0 auto; display: flex; align-items: center; gap: 8px; margin-top: auto; padding-top: 12px; border-top: 1px solid #e5e7eb; }
  .toolbar button { flex: 1; padding: 8px 12px; border: none; border-radius: 8px; background: #f3f4f6; color: #111827; cursor: pointer; font-size: 13px; transition: background .2s; }
  .toolbar button:hover { background: #e5e7eb; }
  .toolbar button:active { background: #d1d5db; }
  .field { display: flex; flex-direction: column; gap: 6px; }
  .label { font-size: 13px; color: #4b5563; font-weight: 500; display: flex; justify-content: space-between; align-items: center; }
  .checkbox-wrapper { display: flex; align-items: center; gap: 6px; padding: 2px 6px; border-radius: 4px; transition: background-color 0.2s; }
  .checkbox-wrapper:hover { background-color: #f3f4f6; }
  .checkbox-wrapper input[type="checkbox"] { width: 14px; height: 14px; accent-color: #3b82f6; cursor: pointer; margin: 0; }
  .checkbox-wrapper label { cursor: pointer; user-select: none; font-size: 11px; color: #6b7280; margin: 0; }
  textarea { width: 100%; min-height: 100px; resize: vertical; padding: 10px; border: 1px solid #e5e7eb; border-radius: 8px; background: #fafafa; color: #111827; font-size: 14px; transition: border-color .2s; }
  textarea:focus { border-color: #3b82f6; outline: none; }
  textarea:disabled { background: #f9fafb; color: #9ca3af; cursor: not-allowed; }
  .quick-prompts-section { background: #f8fafc; border-radius: 8px; padding: 12px; margin-bottom: 12px; border: 1px solid #e2e8f0; }
  .section-title { font-size: 12px; font-weight: 600; color: #475569; margin-bottom: 8px; text-transform: uppercase; letter-spacing: 0.5px; }
  .quick-prompts-list { display: flex; flex-direction: column; gap: 6px; }
  .quick-prompt-item { display: flex; align-items: center; justify-content: space-between; background: white; padding: 8px 10px; border-radius: 6px; border: 1px solid #e2e8f0; transition: all 0.2s; }
  .quick-prompt-item:hover { border-color: #3b82f6; box-shadow: 0 1px 3px rgba(59, 130, 246, 0.1); }
  .quick-prompt-text { flex: 1; font-size: 12px; color: #374151; line-height: 1.4; margin-right: 8px; word-break: break-word; }
  .quick-prompt-copy { background: #3b82f6; color: white; border: none; padding: 4px 8px; border-radius: 4px; font-size: 11px; cursor: pointer; transition: all 0.2s; white-space: nowrap; min-width: 50px; }
  .quick-prompt-copy:hover { background: #2563eb; transform: translateY(-1px); }
  .quick-prompt-copy.copied { background: #10b981; }
  .quick-prompt-copy:active { transform: translateY(0); }
      </style>
  <div class="wrap">
    <div class="scroll">
            <div class="quick-prompts-section">
        <div class="section-title">快捷提示词</div>
        <div class="quick-prompts-list" id="quick-prompts-list"></div>
      </div>
            <div class="field">
        <div class="label">
          待分析文本
          <div class="checkbox-wrapper">
            <input type="checkbox" id="checkbox-source" checked>
            <label for="checkbox-source">包含</label>
          </div>
        </div>
        <textarea id="box-source" placeholder="粘贴或输入待分析文本"></textarea>
      </div>
      <div class="field">
        <div class="label">
          ChatGPT 的回复
          <div class="checkbox-wrapper">
            <input type="checkbox" id="checkbox-a" checked>
            <label for="checkbox-a">包含</label>
          </div>
        </div>
        <textarea id="box-a" placeholder="粘贴 ChatGPT 的回复"></textarea>
      </div>
      <div class="field">
        <div class="label">
          Gemini 的回复
          <div class="checkbox-wrapper">
            <input type="checkbox" id="checkbox-b" checked>
            <label for="checkbox-b">包含</label>
          </div>
        </div>
        <textarea id="box-b" placeholder="粘贴 Gemini 的回复"></textarea>
      </div>
      <div class="field">
        <div class="label">
          Claude 的回复
          <div class="checkbox-wrapper">
            <input type="checkbox" id="checkbox-c" checked>
            <label for="checkbox-c">包含</label>
          </div>
        </div>
        <textarea id="box-c" placeholder="粘贴 Claude 的回复"></textarea>
      </div>
    </div>
    <div class="toolbar">
      <button id="close-sidebar">关闭</button>
      <button id="btn-copy">复制本轮提示词</button>
      <button id="btn-clear">清除</button>
      <button id="btn-settings">设置</button>
    </div>
    </div>`;
}
function renderQuickPrompts(container) {
  container.innerHTML = '';
  QUICK_PROMPTS.forEach(prompt => {
    const promptItem = document.createElement('div');
    promptItem.className = 'quick-prompt-item';
    promptItem.innerHTML = `
      <span class="quick-prompt-text" title="${prompt.description}">${prompt.text}</span>
      <button class="quick-prompt-copy" data-prompt-id="${prompt.id}" data-prompt-text="${prompt.text}">复制</button>
    `;
    container.appendChild(promptItem);
  });
}
function selectElements(root){
  return {
    a: root.querySelector("#box-a"),
    b: root.querySelector("#box-b"),
    c: root.querySelector("#box-c"),
    sourceText: root.querySelector("#box-source"),
        checkboxA: root.querySelector("#checkbox-a"),
    checkboxB: root.querySelector("#checkbox-b"),
    checkboxC: root.querySelector("#checkbox-c"),
    checkboxSource: root.querySelector("#checkbox-source"),
    quickPromptsList: root.querySelector("#quick-prompts-list"),
    btnCopy: root.querySelector("#btn-copy"),
    btnClear: root.querySelector("#btn-clear"),
    btnClose: root.querySelector("#close-sidebar"),
    btnSettings: root.querySelector("#btn-settings"),
      };
}
function composePrompt(aText, bText, cText, template, sourceText = '', checkboxStates = { a: true, b: true, c: true, source: true }) {
  let tpl = template || DEFAULT_PROMPT_VAL || '';
  const hasPlaceholder = /\{\{\s*分析\s*A\s*\}\}|\{\{\s*分析\s*B\s*\}\}|\{\{\s*分析\s*C\s*\}\}|\{\{\s*待分析文本\s*\}\}/.test(tpl);
  if (hasPlaceholder) {
    tpl = tpl
      .replace(/\{\{\s*待分析文本\s*\}\}/g, checkboxStates.source ? (sourceText || '') : '')
      .replace(/\{\{\s*分析\s*A\s*\}\}/g, checkboxStates.a ? (aText || '') : '')
      .replace(/\{\{\s*分析\s*B\s*\}\}/g, checkboxStates.b ? (bText || '') : '')
      .replace(/\{\{\s*分析\s*C\s*\}\}/g, checkboxStates.c ? (cText || '') : '');
    return tpl;
  }
  const lines = [];
  if (checkboxStates.source && sourceText) {
    lines.push(sourceText.trim());
    lines.push('');
  }
  if (checkboxStates.a && aText) {
    lines.push('--- 分析者 ChatGPT 的观点 ---', aText);
    lines.push('');
  }
  if (checkboxStates.b && bText) {
    lines.push('--- 分析者 Gemini 的观点 ---', bText);
    lines.push('');
  }
  if (checkboxStates.c && cText) {
    lines.push('--- 分析者 Claude 的观点 ---', cText);
  }
  return lines.join('\n').trim();
}
function loadRoundTemplates(stateAlive){
  safeGet({ roundTemplates: { initial: '', deep: '' }, defaultPrompt: '' }, (res) => {
    if (!stateAlive) return;
    try {
      const rt = res.roundTemplates || { initial: '', deep: '' };
      DEFAULT_PROMPT_VAL = rt.initial || res.defaultPrompt || DEFAULT_PROMPT_VAL || '';
      DEFAULT_DEEP_PROMPT_VAL = rt.deep || res.defaultPrompt || DEFAULT_DEEP_PROMPT_VAL || '';
    } catch (_) {}
  });
}
function loadPrinciples(stateAlive){
  safeGet({ principles: PRINCIPLES }, (res) => {
    if (!stateAlive) return;
    try {
      PRINCIPLES = res.principles || PRINCIPLES;
    } catch (_) {}
  });
}
function loadQuickPrompts(stateAlive, els) {
  safeGet({ quickPrompts: DEFAULT_QUICK_PROMPTS }, (res) => {
    if (!stateAlive) return;
    try {
      QUICK_PROMPTS = (res && res.quickPrompts && res.quickPrompts.length > 0)
        ? res.quickPrompts
        : DEFAULT_QUICK_PROMPTS;
      renderQuickPrompts(els.quickPromptsList);
    } catch (_) {
      QUICK_PROMPTS = [...DEFAULT_QUICK_PROMPTS];
      renderQuickPrompts(els.quickPromptsList);
    }
  });
}
function loadAllTexts(stateAlive, els){
  safeGet({ aText: '', bText: '', cText: '', sourceText: '', checkboxStates: { source: true, a: true, b: true, c: true } }, (res) => {
    if (!stateAlive) return;
    try {
      els.a.value = (res && res.aText) || '';
      els.b.value = (res && res.bText) || '';
      els.c.value = (res && res.cText) || '';
      els.sourceText.value = (res && res.sourceText) || '';
      const checkboxStates = (res && res.checkboxStates) || { source: true, a: true, b: true, c: true };
      els.checkboxSource.checked = checkboxStates.source !== false;
      els.checkboxA.checked = checkboxStates.a !== false;
      els.checkboxB.checked = checkboxStates.b !== false;
      els.checkboxC.checked = checkboxStates.c !== false;
    } catch (_) {}
  });
}
function bindPersistence(els, state){
  function persist(){
    if (state.saveTimer) clearTimeout(state.saveTimer);
    state.saveTimer = setTimeout(() => {
      safeSet({
        aText: els.a.value || '',
        bText: els.b.value || '',
        cText: els.c.value || '',
        sourceText: els.sourceText.value || '',
        checkboxStates: { source: els.checkboxSource.checked, a: els.checkboxA.checked, b: els.checkboxB.checked, c: els.checkboxC.checked }
      });
    }, PERSIST_DEBOUNCE_MS);
  }
  els.sourceText.addEventListener('input', persist);
  els.a.addEventListener('input', persist);
  els.b.addEventListener('input', persist);
  els.c.addEventListener('input', persist);
  els.checkboxSource.addEventListener('change', persist);
  els.checkboxA.addEventListener('change', persist);
  els.checkboxB.addEventListener('change', persist);
  els.checkboxC.addEventListener('change', persist);
}
function bindActions(el, els){
  els.btnCopy.addEventListener("click", async () => {
    try {
      const checkboxStates = {
        source: els.checkboxSource.checked,
        a: els.checkboxA.checked,
        b: els.checkboxB.checked,
        c: els.checkboxC.checked
      };
      const finalPrompt = composePrompt(els.a.value, els.b.value, els.c.value, DEFAULT_PROMPT_VAL, els.sourceText.value, checkboxStates);
      await navigator.clipboard.writeText(finalPrompt);
      const t = els.btnCopy.textContent;
      els.btnCopy.textContent = "已复制";
      els.btnCopy.style.background = "#10b981";
      setTimeout(() => {
        els.btnCopy.textContent = t;
        els.btnCopy.style.background = "";
      }, UI_FEEDBACK_MS_COPY);
    } catch (_) {}
  });
  els.btnClear.addEventListener("click", () => {
    els.a.value = "";
    els.b.value = "";
    els.sourceText.value = "";
    safeSet({
      aText: "",
      bText: "",
      sourceText: ""
    });
  });
  els.btnClose.addEventListener("click", () => {
    el.style.display = "none";
    setRightSpace(false);
  });
  function openOptions() {
    try { chrome.runtime.openOptionsPage(); }
    catch (_) { try { chrome.runtime.sendMessage({ type: 'OPEN_OPTIONS' }); } catch (_) {} }
  }
  els.btnSettings.addEventListener('click', openOptions);
  els.quickPromptsList.addEventListener('click', async (e) => {
    if (e.target.classList.contains('quick-prompt-copy')) {
      const promptText = e.target.dataset.promptText;
      const originalText = e.target.textContent;
      try {
        await navigator.clipboard.writeText(promptText);
        e.target.textContent = "已复制";
        e.target.classList.add('copied');
        setTimeout(() => {
          e.target.textContent = originalText;
          e.target.classList.remove('copied');
        }, UI_FEEDBACK_MS_COPY);
      } catch (_) {
        e.target.textContent = "复制失败";
        setTimeout(() => { e.target.textContent = originalText; }, UI_FEEDBACK_MS_COPY);
      }
    }
  });
  }
function bindLifecycle(state){
  const clearTimers = () => { if (state.saveTimer) { clearTimeout(state.saveTimer); state.saveTimer = null; } };
  window.addEventListener("pagehide", () => { state.alive = false; clearTimers(); });
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") { state.alive = false; clearTimers(); } });
}
function buildShadowSidebar(el) {
  el.innerHTML = "";
  const root = el.shadowRoot || el.attachShadow({ mode: "open" });
  renderSidebar(root);
  const els = selectElements(root);
  const state = { saveTimer: null, alive: true };
  loadRoundTemplates(state.alive);
  loadPrinciples(state.alive);
  loadQuickPrompts(state.alive, els);
  loadAllTexts(state.alive, els);
  bindPersistence(els, state);
  bindActions(el, els);
  bindLifecycle(state);
}
function ensureSidebar() {
  let el = document.getElementById(SIDEBAR_ID);
  if (el) return el;
  injectSiteSpecificCSS();
  el = document.createElement("div");
  el.id = SIDEBAR_ID;
  el.style.position = "fixed";
  el.style.top = "0";
  el.style.right = "0";
  el.style.height = "100%";
  el.style.width = SIDEBAR_WIDTH + "px";
  el.style.zIndex = String(Z_INDEX_MAX);
  el.style.background = "#fff";
  el.style.boxShadow = "0 0 0 1px rgba(0,0,0,0.08), -8px 0 24px rgba(0,0,0,0.12)";
  el.style.display = "none";
  el.style.borderLeft = "1px solid #e5e7eb";
  document.documentElement.appendChild(el);
  buildShadowSidebar(el);
  return el;
}
function injectSiteSpecificCSS() {
  const hostname = window.location.hostname;
  let css = '';
  const commonCSS = `
    body.ai-sidebar-open { overflow-x: hidden !important; }
    .ai-sidebar-content-shift { box-sizing: border-box !important; }
    .ai-sidebar-animate { transition: margin-right 0.3s cubic-bezier(0.4, 0, 0.2, 1) !important; }
  `;
  switch(hostname) {
    case 'gemini.google.com':
      css = `
        .main-content, 
        .content-wrapper,
        [data-testid="app-content"],
        .conversation-container { transition: margin-right 0.3s ease !important; }
        .main-content { max-width: calc(100% - ${SIDEBAR_WIDTH}px) !important; }
        .conversation-container { margin-right: ${SIDEBAR_WIDTH}px !important; }
        .input-area, .prompt-container { margin-right: ${SIDEBAR_WIDTH}px !important; }
      `;
      break;
    case 'claude.ai':
      css = `
        .claude-container,
        .main-container,
        .content-area,
        .chat-container { transition: padding-right 0.3s ease !important; }
        .claude-container { padding-right: ${SIDEBAR_WIDTH}px !important; }
        .chat-container { padding-right: ${SIDEBAR_WIDTH}px !important; }
        .message-list, .conversation-content { padding-right: ${SIDEBAR_WIDTH}px !important; }
      `;
      break;
    case 'www.juchats.com':
      css = `
        .chat-container,
        .main-panel,
        .content-wrapper,
        .conversation-area { transition: margin-right 0.3s ease !important; }
        .chat-container { margin-right: ${SIDEBAR_WIDTH}px !important; }
        .message-container, .chat-content { margin-right: ${SIDEBAR_WIDTH}px !important; }
        .input-container, .message-input-area { margin-right: ${SIDEBAR_WIDTH}px !important; }
      `;
      break;
    case 'chatgpt.com':
    case 'chat.openai.com':
      css = `
        main,
        .flex-1,
        [data-testid="conversation-container"],
        .conversation-content { transition: margin-right 0.3s cubic-bezier(0.4, 0, 0.2, 1) !important; }
        main > div:first-child { margin-right: ${SIDEBAR_WIDTH}px !important; }
        .conversation-content { margin-right: ${SIDEBAR_WIDTH}px !important; }
        .prompt-textarea, .input-container { margin-right: ${SIDEBAR_WIDTH}px !important; }
        @media (max-width: 768px) { main, .conversation-content { margin-right: 0 !important; } }
      `;
      break;
    default:
      css = `
        main > div:first-child,
        .main-content,
        .content-area,
        .chat-container,
        .conversation-container { transition: margin-right 0.3s ease !important; }
        [class*="chat"], [class*="conversation"], [class*="message"] { transition: margin-right 0.3s ease !important; }
        @media (max-width: 768px) { main > div:first-child, .main-content, .content-area { margin-right: 0 !important; } }
      `;
  }
  const fullCSS = commonCSS + css;
  if (fullCSS) {
    const style = document.createElement('style');
    style.id = 'ai-sidebar-site-css';
    style.textContent = fullCSS;
    document.head.appendChild(style);
  }
}
function toggleSidebar() {
  const el = ensureSidebar();
  const show = el.style.display === "none";
  el.style.display = show ? "block" : "none";
  setRightSpace(show);
}
chrome.runtime.onMessage.addListener((msg) => {
  if (!msg || msg.type !== "TOGGLE_SIDEBAR") return;
  toggleSidebar();
});
window.addEventListener("message", (e) => {
  const t = e && e.data && e.data.type;
  if (t === "CLOSE_SIDEBAR") {
    const el = document.getElementById(SIDEBAR_ID);
    if (el) {
      el.style.display = "none";
      setRightSpace(false);
    }
  }
});
document.addEventListener("securitypolicyviolation", (e) => {});