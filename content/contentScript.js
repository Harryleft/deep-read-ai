const SIDEBAR_ID = "ai-cross-sidebar";
const SIDEBAR_WIDTH = 360;
const Z_INDEX_MAX = 2147483647;
const PERSIST_DEBOUNCE_MS = 200;
const UI_FEEDBACK_MS_COPY = 1000;
let DEBUG = false;
function dbg() {
  if (!DEBUG) return;
  const args = Array.prototype.slice.call(arguments);
  try { console.log.apply(console, ["[AI Sidebar]"].concat(args)); } catch (_) {}
}
let DEFAULT_PROMPT_VAL = '';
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
function loadDebug() {
  try {
    chrome.storage && chrome.storage.local && chrome.storage.local.get({ debug: true }, (res) => {
      DEBUG = !!res.debug;
    });
  } catch (_) {}
}
function setRightSpace(enable) {
  const d = document.documentElement;
  const b = document.body;
  if (enable) {
    d.style.marginRight = SIDEBAR_WIDTH + "px";
    if (getComputedStyle(d).overflowY === "hidden") {
      b && (b.style.marginRight = SIDEBAR_WIDTH + "px");
    }
  } else {
    d.style.marginRight = "";
    b && (b.style.marginRight = "");
  }
  dbg("right-space", enable ? "on" : "off");
}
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
  .label { font-size: 13px; color: #4b5563; font-weight: 500; }
  textarea { width: 100%; min-height: 100px; resize: vertical; padding: 10px; border: 1px solid #e5e7eb; border-radius: 8px; background: #fafafa; color: #111827; font-size: 14px; transition: border-color .2s; }
  textarea:focus { border-color: #3b82f6; outline: none; }
    </style>
  <div class="wrap">
    <div class="scroll">
      <div class="field">
        <div class="label">待分析文本</div>
        <textarea id="box-source" placeholder="粘贴或输入待分析文本"></textarea>
      </div>
      <div class="field">
        <div class="label">Chat GPT 的回复</div>
        <textarea id="box-a" placeholder="粘贴 ChatGPT 的回复"></textarea>
      </div>
      <div class="field">
        <div class="label">Gemini 的回复</div>
        <textarea id="box-b" placeholder="粘贴 Gemini 的回复"></textarea>
      </div>
      <div class="field">
        <div class="label">Claude 的回复</div>
        <textarea id="box-c" placeholder="输入 Claude 的回复或指令"></textarea>
      </div>
    </div>
    <div class="toolbar">
      <button id="close-sidebar">关闭</button>
      <button id="btn-copy">复制</button>
      <button id="btn-clear">清除</button>
      <button id="btn-settings">设置</button>
    </div>
    </div>`;
}
function selectElements(root){
  return {
    a: root.querySelector("#box-a"),
    b: root.querySelector("#box-b"),
    c: root.querySelector("#box-c"),
    sourceText: root.querySelector("#box-source"),
    btnCopy: root.querySelector("#btn-copy"),
    btnClear: root.querySelector("#btn-clear"),
    btnClose: root.querySelector("#close-sidebar"),
    btnSettings: root.querySelector("#btn-settings"),
    debugStatus: root.querySelector("#debug-status")
  };
}
function composePrompt(aText, bText, cText, template, sourceText = '') {
  let tpl = template || DEFAULT_PROMPT_VAL || '';
  const hasPlaceholder = /\{\{\s*分析\s*A\s*\}\}|\{\{\s*分析\s*B\s*\}\}|\{\{\s*分析\s*C\s*\}\}|\{\{\s*待分析文本\s*\}\}/.test(tpl);
  if (hasPlaceholder) {
    tpl = tpl
      .replace(/\{\{\s*待分析文本\s*\}\}/g, sourceText || '')
      .replace(/\{\{\s*分析\s*A\s*\}\}/g, aText || '')
      .replace(/\{\{\s*分析\s*B\s*\}\}/g, bText || '')
      .replace(/\{\{\s*分析\s*C\s*\}\}/g, cText || '');
    return tpl;
  }
  const lines = [
    (sourceText || '').trim(),
    '',
    '--- 分析者 ChatGPT 的观点 ---', aText || '',
    '',
    '--- 分析者 Gemini 的观点 ---', bText || '',
    '',
    '--- 分析者 Claude 的观点 ---', cText || ''
  ];
  return lines.join('\n');
}
function loadDefaultPrompt(stateAlive){
  safeGet({ defaultPrompt: '' }, (res) => {
    if (!stateAlive) return;
    try {
      let userTemplate = (res && res.defaultPrompt) ? res.defaultPrompt : '';
      const hasSourceTextPlaceholder = userTemplate.includes('{{待分析文本}}');
      if (!hasSourceTextPlaceholder) {
        userTemplate = '';
      }
      if (userTemplate) {
        DEFAULT_PROMPT_VAL = userTemplate;
      } else {
        DEFAULT_PROMPT_VAL = '请在设置页面配置提示词模板';
      }
      updateFinalPrompt();
    } catch (_) {}
  });
}
function updateFinalPrompt(){}
function loadAllTexts(stateAlive, els){
  safeGet({ aText: '', bText: '', cText: '', sourceText: '' }, (res) => {
    if (!stateAlive) return;
    try {
      els.a.value = (res && res.aText) || '';
      els.b.value = (res && res.bText) || '';
      els.c.value = (res && res.cText) || '';
      els.sourceText.value = (res && res.sourceText) || '';
    } catch (_) {}
    updateFinalPrompt();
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
        sourceText: els.sourceText.value || ''
      });
    }, PERSIST_DEBOUNCE_MS);
  }
  els.sourceText.addEventListener('input', persist);
  els.a.addEventListener('input', persist);
  els.b.addEventListener('input', persist);
  els.c.addEventListener('input', persist);
}
function bindActions(el, els){
  els.btnCopy.addEventListener("click", async () => {
    try {
      const finalPrompt = composePrompt(els.a.value || '', els.b.value || '', els.c.value || '', DEFAULT_PROMPT_VAL, els.sourceText.value || '');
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
    updateFinalPrompt();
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
  loadDefaultPrompt(state.alive);
  loadAllTexts(state.alive, els);
  bindPersistence(els, state);
  bindActions(el, els);
  bindLifecycle(state);
  if (els.debugStatus) els.debugStatus.textContent = "模式: Shadow";
  dbg("mode", "shadow");
}
function ensureSidebar() {
  let el = document.getElementById(SIDEBAR_ID);
  if (el) return el;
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
function toggleSidebar() {
  const el = ensureSidebar();
  const show = el.style.display === "none";
  el.style.display = show ? "block" : "none";
  setRightSpace(show);
  dbg("toggle", show ? "show" : "hide");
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
document.addEventListener("securitypolicyviolation", (e) => {
  dbg("spv", {
    blockedURI: e.blockedURI,
    violatedDirective: e.violatedDirective,
    effectiveDirective: e.effectiveDirective,
    originalPolicy: e.originalPolicy
  });
});
loadDebug();