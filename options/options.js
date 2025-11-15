const cTextEl = document.getElementById("opt-c-text");
const btnSave = document.getElementById("btn-save");
const applyStd = document.getElementById("btn-apply-standard");
const applyJson = document.getElementById("btn-apply-json");
const applyReview = document.getElementById("btn-apply-review");
const optDebug = document.getElementById("opt-debug");
const btnExport = document.getElementById("btn-export");
const btnImport = document.getElementById("btn-import");
const fileImport = document.getElementById("file-import");
const exportOutput = document.getElementById("export-output");
function load() {
  chrome.storage.local.get({ cText: "", debug: true }, (res) => {
    cTextEl.value = res.cText || "";
    optDebug.checked = !!res.debug;
  });
}
function save() {
  chrome.storage.local.set({ cText: cTextEl.value || "", debug: !!optDebug.checked });
}
function stdTemplate() {
  return [
    "你是一名严谨的分析裁判，拒绝编造。",
    "任务：在不引入外部信息的前提下，基于原文与两位分析者的观点，给出清晰、可执行的综合裁决。",
    "输出：",
    "1) 结论摘要（<=120字）",
    "2) 证据对齐（标注来源：A/B/原文）",
    "3) 冲突与裁决（理由与取舍）",
    "4) 行动建议（3–5条）",
    "5) 风险与不确定性（需澄清点）",
    "规则：不编造；不引入外部事实；原文优先。"
  ].join("\n");
}
function jsonTemplate() {
  return [
    "输出 JSON：{summary, evidenceAlignment[], conflicts[], actions[], risks[], uncertainties[]}",
    "规则：每项标注来源（A/B/原文），不足则标注不确定。"
  ].join("\n");
}
function reviewTemplate() {
  return [
    "你是审稿人，目标是提升论证质量与可执行性。",
    "输出：结构问题、证据缺口、逻辑问题、语言与表述改进、优先级与收益。",
    "规则：每条给出来源（原文/A/B）与简短理由。"
  ].join("\n");
}
applyStd.addEventListener("click", () => { cTextEl.value = stdTemplate(); });
applyJson.addEventListener("click", () => { cTextEl.value = jsonTemplate(); });
applyReview.addEventListener("click", () => { cTextEl.value = reviewTemplate(); });
btnSave.addEventListener("click", save);
btnExport.addEventListener("click", async () => {
  chrome.storage.local.get(null, (res) => {
    exportOutput.textContent = JSON.stringify(res, null, 2);
  });
});
btnImport.addEventListener("click", async () => {
  const f = fileImport.files && fileImport.files[0];
  if (!f) return;
  const txt = await f.text();
  try {
    const data = JSON.parse(txt);
    await chrome.storage.local.set(data);
    load();
  } catch (_) {}
});
load();