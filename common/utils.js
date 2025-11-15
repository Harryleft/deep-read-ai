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
function composePrompt(aText, bText, cText, template) {
  let tpl = template || '';
  const hasPlaceholder = /\{\{\s*分析\s*A\s*\}\}|\{\{\s*分析\s*B\s*\}\}|\{\{\s*分析\s*C\s*\}\}/.test(tpl);
  if (hasPlaceholder) {
    tpl = tpl
      .replace(/\{\{\s*分析\s*A\s*\}\}/g, aText || '')
      .replace(/\{\{\s*分析\s*B\s*\}\}/g, bText || '')
      .replace(/\{\{\s*分析\s*C\s*\}\}/g, cText || '');
    return tpl;
  }
  const lines = [(cText || '').trim(), '', '--- 分析者 ChatGPT 的观点 ---', aText || '', '', '--- 分析者 Gemini 的观点 ---', bText || ''];
  return lines.join('\n');
}