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