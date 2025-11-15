const a = document.getElementById('box-a');
const b = document.getElementById('box-b');
const c = document.getElementById('box-c');
const sourceText = document.getElementById('box-source');
const btnCopy = document.getElementById('btn-copy');
const btnClear = document.getElementById('btn-clear');
const btnClose = document.getElementById('close-sidebar');
const btnSettings = document.getElementById('btn-settings');
const debugStatus = document.getElementById('debug-status');
let saveTimer = null;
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
    let userTemplate = (res && res.defaultPrompt) ? res.defaultPrompt : '';

    // 检查是否为旧版本模板（没有 {{待分析文本}} 占位符）
    const hasSourceTextPlaceholder = userTemplate.includes('{{待分析文本}}');

    if (!hasSourceTextPlaceholder) {
      // 从 options.js 导入默认模板
      console.log('[AI Sidebar] 侧栏检测到旧版本模板，使用内置新模板');
      // 使用内置的新模板
      userTemplate = '外部信息支撑，请优先检索英文资料；\n\n呈现内容与结论时请使用简体中文\n\n请基于以下信息进行深度分析，提供超越已有观点的独到见解。\n\n## 待分析文本\n{{待分析文本}}\n\n## AI模型回复分析\n\n### ChatGPT的观点\n{{分析 A}}\n\n### Gemini的观点\n{{分析 B}}\n\n### Claude的观点\n{{分析 C}}\n\n## 分析任务\n\n根据已有信息的数量，选择相应的分析策略：\n\n**若无已有AI分析**：\n- 对待分析文本进行独立的深度解析\n- 提供多角度的观察和思考\n\n**若有1个AI分析**：\n- 从全新角度重新审视问题，避免重复已有观点\n- 对已有分析进行质疑、补充或深化\n- 提出该AI未涉及的重要方面\n\n**若有2个AI分析**：\n- 比较两种分析的异同，识别各自的盲点\n- 整合两者优点，调和潜在矛盾\n- 提供超越两者综合的第三种视角\n\n**若有3个AI分析**：\n- 提炼三个分析的核心精华，建立更高层次的认知框架\n- 识别分析间的深层关联和潜在冲突\n- 提出综合性的新观点和行动指导\n\n## 输出要求\n\n务必做到你当前能力下的最强表达，不留余地，不绕边界。\n\n### 深度分析正文\n（提供结构化、有逻辑的深度分析）\n\n### 理解验证\n\n提出 ≥ 3 个最能检验本分析有效性的关键问题\n\n逐一给出这些问题的最佳答案或推理路径';
    }

    if (userTemplate) {
      DEFAULT_PROMPT_VAL = userTemplate;
      console.log('[AI Sidebar] 侧栏模板加载成功，包含待分析文本占位符:', userTemplate.includes('{{待分析文本}}'));
    } else {
      DEFAULT_PROMPT_VAL = '请在设置页面配置提示词模板';
    }

    updateFinalPrompt();
  });
}
function updateFinalPrompt() {
  // Function removed - no final prompt display needed
}
function loadAllTexts() {
  safeGet({ aText: '', bText: '', cText: '', sourceText: '' }, (res) => {
    a.value = (res && res.aText) || '';
    b.value = (res && res.bText) || '';
    c.value = (res && res.cText) || '';
    sourceText.value = (res && res.sourceText) || '';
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
function bind() {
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

      // 调试信息
      console.log('[AI Sidebar] 输入数据:', {
        sourceText: sourceTextValue ? '有内容' : '空',
        aText: aText ? '有内容' : '空',
        bText: bText ? '有内容' : '空',
        cText: cText ? '有内容' : '空'
      });

      // 调试模板内容
      console.log('[AI Sidebar] 当前使用的模板内容:', DEFAULT_PROMPT_VAL.substring(0, 200) + '...');
      console.log('[AI Sidebar] 模板是否包含 {{待分析文本}} 占位符:', DEFAULT_PROMPT_VAL.includes('{{待分析文本}}'));

      const finalPrompt = composePrompt(aText, bText, cText, DEFAULT_PROMPT_VAL, sourceTextValue);

      // 调试生成的提示词长度
      console.log('[AI Sidebar] 生成提示词长度:', finalPrompt.length);
      console.log('[AI Sidebar] 是否包含待分析文本:', finalPrompt.includes(sourceTextValue));

      // 调试完整的生成结果
      console.log('[AI Sidebar] 生成的提示词片段:', finalPrompt.substring(0, 500) + '...');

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
    window.parent.postMessage({ type: "CLOSE_SIDEBAR" }, "*");
  });
function openOptions() {
  try { chrome.runtime.openOptionsPage(); } catch (_) {}
}
btnSettings.addEventListener('click', openOptions);
}
loadDefaultPrompt();
loadAllTexts();
bind();
updateFinalPrompt();
if (debugStatus) {
  debugStatus.textContent = "模式: Iframe";
}
let DEFAULT_PROMPT_VAL = '';