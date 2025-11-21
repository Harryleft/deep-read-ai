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