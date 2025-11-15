const SIDEBAR_ID = "ai-cross-sidebar";
const SIDEBAR_WIDTH = 360;
let DEBUG = true;
function dbg() {
  if (!DEBUG) return;
  const args = Array.prototype.slice.call(arguments);
  try { console.log.apply(console, ["[AI Sidebar]"].concat(args)); } catch (_) {}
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
  #final-prompt { min-height: 160px; }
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
      <div class="label">分析 A</div>
      <textarea id="box-a" placeholder="粘贴 ChatGPT 的回复"></textarea>
    </div>
    <div class="field">
      <div class="label">分析 B</div>
      <textarea id="box-b" placeholder="粘贴 Gemini 的回复"></textarea>
    </div>
    <div class="field">
      <div class="label">分析 C</div>
      <textarea id="box-c" placeholder="输入分析 C 文本或指令"></textarea>
    </div>
    <div class="field">
      <div class="label">最终提示词</div>
      <textarea id="final-prompt" readonly></textarea>
    </div>
  </div>`;
  const a = root.querySelector("#box-a");
  const b = root.querySelector("#box-b");
  const c = root.querySelector("#box-c");
  const finalBox = root.querySelector("#final-prompt");
  const btnCopy = root.querySelector("#btn-copy");
  const btnClear = root.querySelector("#btn-clear");
  const btnClose = root.querySelector("#close-sidebar");
  const btnSettings = root.querySelector("#btn-settings");
  const debugStatus = root.querySelector("#debug-status");
  let saveTimer = null;
  function compose() {
    const cText = (c.value || "").trim();
    const aText = a.value || "";
    const bText = b.value || "";
    const lines = [cText, "", "--- 分析者 ChatGPT 的观点 ---", aText, "", "--- 分析者 Gemini 的观点 ---", bText];
    finalBox.value = lines.join("\n");
  }
  function loadTemplate() {
    chrome.storage.local.get({ cText: "", cTemplate: "" }, (res) => {
      c.value = (res.cText || res.cTemplate || "");
      compose();
    });
  }
  function scheduleSaveTemplate() {
    if (saveTimer) clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
    chrome.storage.local.set({ cText: c.value || "" });
    }, 200);
  }
  a.addEventListener("input", compose);
  b.addEventListener("input", compose);
  c.addEventListener("input", () => { compose(); scheduleSaveTemplate(); });
  btnCopy.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(finalBox.value || "");
      const t = btnCopy.textContent;
      btnCopy.textContent = "已复制";
      setTimeout(() => { btnCopy.textContent = t; }, 1000);
    } catch (_) {}
  });
  btnClear.addEventListener("click", () => {
    a.value = "";
    b.value = "";
    compose();
  });
  btnClose.addEventListener("click", () => {
    el.style.display = "none";
    setRightSpace(false);
  });
  btnSettings.addEventListener("click", () => {
    try { chrome.runtime.sendMessage({ type: "OPEN_OPTIONS" }); } catch (_) {}
  });
  loadTemplate();
  compose();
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