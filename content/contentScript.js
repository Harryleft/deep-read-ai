const SIDEBAR_ID = "ai-cross-sidebar";
const SIDEBAR_WIDTH = 360;
let DEBUG = true;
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
function buildShadowSidebar(el) {
  el.innerHTML = "";
  const root = el.shadowRoot || el.attachShadow({ mode: "open" });
  root.innerHTML = `
  <style>
  * { box-sizing: border-box; }
  :host { all: initial; }
  .wrap { padding: 12px; display: flex; flex-direction: column; gap: 12px; height: 100%; font-family: -apple-system, BlinkMacSystemFont, Segoe UI, Roboto, Helvetica, Arial, sans-serif; color: #111827; background: #ffffff; }
  .toolbar { display: flex; gap: 8px; }
  .toolbar button { padding: 6px 10px; border: 1px solid #e5e7eb; background: #f9fafb; border-radius: 6px; cursor: pointer; }
  .toolbar button:hover { background: #f3f4f6; }
  .field { display: flex; flex-direction: column; gap: 6px; }
  .label { font-size: 12px; color: #6b7280; }
  textarea { width: 100%; min-height: 100px; resize: vertical; padding: 8px; border: 1px solid #e5e7eb; border-radius: 6px; background: #ffffff; }
    </style>
  <div class="wrap">
    <div class="toolbar">
      <button id="close-sidebar">关闭</button>
      <button id="btn-copy">复制</button>
        <button id="btn-clear">清除</button>
      <button id="btn-settings">设置</button>
    </div>
    <div class="field">
      <div class="label">待分析文本</div>
      <textarea id="box-source" placeholder="粘贴或输入待分析文本"></textarea>
    </div>
    <div class="field">
      <div class="label">Chat GPT的回复</div>
      <textarea id="box-a" placeholder="粘贴 ChatGPT 的回复"></textarea>
    </div>
    <div class="field">
      <div class="label">Gemini的回复</div>
      <textarea id="box-b" placeholder="粘贴 Gemini 的回复"></textarea>
    </div>
    <div class="field">
      <div class="label">Claude的回复</div>
      <textarea id="box-c" placeholder="输入Claude的回复或指令"></textarea>
    </div>
    </div>`;
  const a = root.querySelector("#box-a");
  const b = root.querySelector("#box-b");
  const c = root.querySelector("#box-c");
  const sourceText = root.querySelector("#box-source");
  const btnCopy = root.querySelector("#btn-copy");
  const btnClear = root.querySelector("#btn-clear");
  const btnClose = root.querySelector("#close-sidebar");
  const btnSettings = root.querySelector("#btn-settings");
  const debugStatus = root.querySelector("#debug-status");
  let saveTimer = null;
  let alive = true;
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
  function loadDefaultPrompt() {
    safeGet({ defaultPrompt: '' }, (res) => {
      if (!alive) return;
      try {
        let userTemplate = (res && res.defaultPrompt) ? res.defaultPrompt : '';

        // 检查是否为旧版本模板（没有 {{待分析文本}} 占位符）
        const hasSourceTextPlaceholder = userTemplate.includes('{{待分析文本}}');

        if (!hasSourceTextPlaceholder) {
          // 使用内置的新模板
          console.log('[AI Sidebar] contentScript检测到旧版本模板，使用内置新模板');
          userTemplate = '外部信息支撑，请优先检索英文资料；\n\n呈现内容与结论时请使用简体中文\n\n请基于以下信息进行深度分析，提供超越已有观点的独到见解。\n\n## 待分析文本\n{{待分析文本}}\n\n## AI模型回复分析\n\n### ChatGPT的观点\n{{分析 A}}\n\n### Gemini的观点\n{{分析 B}}\n\n### Claude的观点\n{{分析 C}}\n\n## 分析任务\n\n根据已有信息的数量，选择相应的分析策略：\n\n**若无已有AI分析**：\n- 对待分析文本进行独立的深度解析\n- 提供多角度的观察和思考\n\n**若有1个AI分析**：\n- 从全新角度重新审视问题，避免重复已有观点\n- 对已有分析进行质疑、补充或深化\n- 提出该AI未涉及的重要方面\n\n**若有2个AI分析**：\n- 比较两种分析的异同，识别各自的盲点\n- 整合两者优点，调和潜在矛盾\n- 提供超越两者综合的第三种视角\n\n**若有3个AI分析**：\n- 提炼三个分析的核心精华，建立更高层次的认知框架\n- 识别分析间的深层关联和潜在冲突\n- 提出综合性的新观点和行动指导\n\n## 输出要求\n\n务必做到你当前能力下的最强表达，不留余地，不绕边界。\n\n### 深度分析正文\n（提供结构化、有逻辑的深度分析）\n\n### 理解验证\n\n提出 ≥ 3 个最能检验本分析有效性的关键问题\n\n逐一给出这些问题的最佳答案或推理路径';
        }

        if (userTemplate) {
          DEFAULT_PROMPT_VAL = userTemplate;
          console.log('[AI Sidebar] contentScript模板加载成功，包含待分析文本占位符:', userTemplate.includes('{{待分析文本}}'));
        } else {
          DEFAULT_PROMPT_VAL = '请在设置页面配置提示词模板';
        }

        updateFinalPrompt();
      } catch (_) {}
    });
  }
  function updateFinalPrompt() {
    // Function removed - no final prompt display needed
  }
  function loadAllTexts() {
    safeGet({ aText: '', bText: '', cText: '', sourceText: '' }, (res) => {
      if (!alive) return;
      try {
        a.value = (res && res.aText) || '';
        b.value = (res && res.bText) || '';
        c.value = (res && res.cText) || '';
        sourceText.value = (res && res.sourceText) || '';
      } catch (_) {}
      updateFinalPrompt();
    });
  }
  function persistAllTextsDebounced() {
    if (saveTimer) clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      safeSet({
        aText: a.value || '',
        bText: b.value || '',
        cText: c.value || '',
        sourceText: sourceText.value || ''
      });
    }, 200);
  }
  sourceText.addEventListener('input', persistAllTextsDebounced);
  a.addEventListener('input', persistAllTextsDebounced);
  b.addEventListener('input', persistAllTextsDebounced);
  c.addEventListener('input', persistAllTextsDebounced);
  btnCopy.addEventListener("click", async () => {
    try {
      const sourceTextValue = sourceText.value || '';
      const aText = a.value || '';
      const bText = b.value || '';
      const cText = c.value || '';
      const finalPrompt = composePrompt(aText, bText, cText, DEFAULT_PROMPT_VAL, sourceTextValue);
      await navigator.clipboard.writeText(finalPrompt);
      const t = btnCopy.textContent;
      btnCopy.textContent = "已复制";
      setTimeout(() => { btnCopy.textContent = t; }, 1000);
    } catch (_) {}
  });
  btnClear.addEventListener("click", () => {
    a.value = "";
    b.value = "";
    updateFinalPrompt();
  });
  btnClose.addEventListener("click", () => {
    el.style.display = "none";
    setRightSpace(false);
  });
  function openOptions() {
    try { chrome.runtime.openOptionsPage(); }
    catch (_) { try { chrome.runtime.sendMessage({ type: 'OPEN_OPTIONS' }); } catch (_) {} }
  }
  btnSettings.addEventListener('click', openOptions);
  const clearTimers = () => { if (saveTimer) { clearTimeout(saveTimer); saveTimer = null; } };
  window.addEventListener("pagehide", () => { alive = false; clearTimers(); });
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") { alive = false; clearTimers(); } });
  loadDefaultPrompt();
  loadAllTexts();
  updateFinalPrompt();
  if (debugStatus) debugStatus.textContent = "模式: Shadow";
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
  el.style.zIndex = "2147483647";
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