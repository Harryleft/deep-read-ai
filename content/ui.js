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
      const checkboxStates = { source: els.checkboxSource.checked, a: els.checkboxA.checked, b: els.checkboxB.checked, c: els.checkboxC.checked };
      const finalPrompt = composePrompt(els.a.value, els.b.value, els.c.value, DEFAULT_PROMPT_VAL, els.sourceText.value, checkboxStates);
      await navigator.clipboard.writeText(finalPrompt);
      const t = els.btnCopy.textContent;
      els.btnCopy.textContent = "已复制";
      els.btnCopy.style.background = "#10b981";
      setTimeout(() => { els.btnCopy.textContent = t; els.btnCopy.style.background = ""; }, UI_FEEDBACK_MS_COPY);
    } catch (_) {}
  });
  els.btnClear.addEventListener("click", () => {
    els.a.value = "";
    els.b.value = "";
    els.c.value = "";
    els.sourceText.value = "";
    safeSet({ aText: "", bText: "", cText: "", sourceText: "" });
  });
  els.btnClose.addEventListener("click", () => { el.style.display = "none"; setRightSpace(false); });
  function openOptions() { try { chrome.runtime.openOptionsPage(); } catch (_) { try { chrome.runtime.sendMessage({ type: 'OPEN_OPTIONS' }); } catch (_) {} } }
  els.btnSettings.addEventListener('click', openOptions);
  els.quickPromptsList.addEventListener('click', async (e) => {
    if (e.target.classList.contains('quick-prompt-copy')) {
      const promptText = e.target.dataset.promptText;
      const originalText = e.target.textContent;
      try {
        await navigator.clipboard.writeText(promptText);
        e.target.textContent = "已复制";
        e.target.classList.add('copied');
        setTimeout(() => { e.target.textContent = originalText; e.target.classList.remove('copied'); }, UI_FEEDBACK_MS_COPY);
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