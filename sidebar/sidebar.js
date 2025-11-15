const a = document.getElementById("box-a");
const b = document.getElementById("box-b");
const c = document.getElementById("box-c");
const finalBox = document.getElementById("final-prompt");
const btnCopy = document.getElementById("btn-copy");
const btnClear = document.getElementById("btn-clear");
const btnClose = document.getElementById("close-sidebar");
const btnSettings = document.getElementById("btn-settings");
const debugStatus = document.getElementById("debug-status");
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
function bind() {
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
    window.parent.postMessage({ type: "CLOSE_SIDEBAR" }, "*");
  });
  btnSettings.addEventListener("click", () => {
    try { chrome.runtime.openOptionsPage(); } catch (_) {}
  });
}
loadTemplate();
bind();
compose();
if (debugStatus) {
  debugStatus.textContent = "模式: Iframe";
}