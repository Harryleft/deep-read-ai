const optDebug = document.getElementById("opt-debug");
const promptTemplate = document.getElementById("prompt-template");
const btnSavePrompt = document.getElementById("btn-save-prompt");
const btnResetPrompt = document.getElementById("btn-reset-prompt");
const supportedHosts = document.getElementById("supported-hosts");
const btnSaveHosts = document.getElementById("btn-save-hosts");
const btnResetHosts = document.getElementById("btn-reset-hosts");

// 默认提示词模板
const DEFAULT_PROMPT = '\n\n外部信息支撑，请优先检索英文资料；\n\n呈现内容与结论时请使用简体中文\n\n请基于以下信息进行深度分析，提供超越已有观点的独到见解。\n\n## 待分析文本\n{{待分析文本}}\n\n## AI模型回复分析\n\n### ChatGPT的观点\n{{分析 A}}\n\n### Gemini的观点\n{{分析 B}}\n\n### Claude的观点\n{{分析 C}}\n\n## 分析任务\n\n根据已有信息的数量，选择相应的分析策略：\n\n**若无已有AI分析**：\n- 对待分析文本进行独立的深度解析\n- 提供多角度的观察和思考\n\n**若有1个AI分析**：\n- 从全新角度重新审视问题，避免重复已有观点\n- 对已有分析进行质疑、补充或深化\n- 提出该AI未涉及的重要方面\n\n**若有2个AI分析**：\n- 比较两种分析的异同，识别各自的盲点\n- 整合两者优点，调和潜在矛盾\n- 提供超越两者综合的第三种视角\n\n**若有3个AI分析**：\n- 提炼三个分析的核心精华，建立更高层次的认知框架\n- 识别分析间的深层关联和潜在冲突\n- 提出综合性的新观点和行动指导\n\n## 输出要求\n\n务必做到你当前能力下的最强表达，不留余地，不绕边界。\n\n### 深度分析正文\n（提供结构化、有逻辑的深度分析）\n\n### 理解验证\n\n提出 ≥ 3 个最能检验本分析有效性的关键问题\n\n逐一给出这些问题的最佳答案或推理路径';

// 默认支持的主机列表
const DEFAULT_HOSTS = [
  "gemini.google.com",
  "www.juchats.com", 
  "chatgpt.com"
];

function load() {
  chrome.storage.local.get({ debug: true, defaultPrompt: '', supportedHosts: [] }, (res) => {
    optDebug.checked = !!res.debug;

    let userTemplate = res.defaultPrompt || '';

    // 检查是否为旧版本模板（没有 {{待分析文本}} 占位符）
    const hasSourceTextPlaceholder = userTemplate.includes('{{待分析文本}}');

    if (!hasSourceTextPlaceholder) {
      // 强制使用新模板
      console.log('[AI Sidebar] 检测到旧版本模板，强制更新为支持待分析文本的新模板');
      promptTemplate.value = DEFAULT_PROMPT;
      chrome.storage.local.set({ defaultPrompt: DEFAULT_PROMPT });
    } else {
      promptTemplate.value = userTemplate;
    }

    // 加载支持的主机列表
    const hosts = res.supportedHosts && res.supportedHosts.length > 0 ? res.supportedHosts : DEFAULT_HOSTS;
    supportedHosts.value = hosts.join('\n');
  });
}

function saveDebug() {
  chrome.storage.local.set({ debug: !!optDebug.checked });
}

const AUTO_SAVE_DELAY_MS = 2000;
function savePrompt() {
  const template = promptTemplate.value.trim();
  if (template) {
    chrome.storage.local.set({ defaultPrompt: template });
    const originalText = btnSavePrompt.textContent;
    btnSavePrompt.textContent = "已保存";
    btnSavePrompt.disabled = true;
    setTimeout(() => {
      btnSavePrompt.textContent = originalText;
      btnSavePrompt.disabled = false;
    }, AUTO_SAVE_DELAY_MS);
  }
}

function resetPrompt() {
  promptTemplate.value = DEFAULT_PROMPT;
  chrome.storage.local.set({ defaultPrompt: DEFAULT_PROMPT });
  const originalText = btnResetPrompt.textContent;
  btnResetPrompt.textContent = "已重置";
  btnResetPrompt.disabled = true;
  setTimeout(() => {
    btnResetPrompt.textContent = originalText;
    btnResetPrompt.disabled = false;
  }, AUTO_SAVE_DELAY_MS);
}

function saveHosts() {
  const hostsText = supportedHosts.value.trim();
  const hosts = hostsText ? hostsText.split('\n').map(h => h.trim()).filter(h => h) : [];
  
  if (hosts.length === 0) {
    alert('请至少输入一个主机域名');
    return;
  }
  
  chrome.storage.local.set({ supportedHosts: hosts }, () => {
    const originalText = btnSaveHosts.textContent;
    btnSaveHosts.textContent = "已保存";
    btnSaveHosts.disabled = true;
    setTimeout(() => {
      btnSaveHosts.textContent = originalText;
      btnSaveHosts.disabled = false;
    }, AUTO_SAVE_DELAY_MS);
  });
}

function resetHosts() {
  supportedHosts.value = DEFAULT_HOSTS.join('\n');
  chrome.storage.local.set({ supportedHosts: DEFAULT_HOSTS });
  const originalText = btnResetHosts.textContent;
  btnResetHosts.textContent = "已重置";
  btnResetHosts.disabled = true;
  setTimeout(() => {
    btnResetHosts.textContent = originalText;
    btnResetHosts.disabled = false;
  }, AUTO_SAVE_DELAY_MS);
}
optDebug.addEventListener("change", saveDebug);
btnSavePrompt.addEventListener("click", savePrompt);
btnResetPrompt.addEventListener("click", resetPrompt);
btnSaveHosts.addEventListener("click", saveHosts);
btnResetHosts.addEventListener("click", resetHosts);

// 自动保存（延迟输入）
let saveTimer = null;
promptTemplate.addEventListener("input", () => {
  if (saveTimer) clearTimeout(saveTimer);
  saveTimer = setTimeout(savePrompt, AUTO_SAVE_DELAY_MS);
});

load();