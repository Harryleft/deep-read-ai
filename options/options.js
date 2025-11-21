const optDebug = document.getElementById("opt-debug");
const promptTemplate = document.getElementById("prompt-template");
const btnSavePrompt = document.getElementById("btn-save-prompt");
const btnResetPrompt = document.getElementById("btn-reset-prompt");
const supportedHosts = document.getElementById("supported-hosts");
const btnSaveHosts = document.getElementById("btn-save-hosts");
const btnResetHosts = document.getElementById("btn-reset-hosts");

// 快捷提示词相关元素
const quickPromptsList = document.getElementById("quick-prompts-list");
const btnAddPrompt = document.getElementById("btn-add-prompt");

// 默认提示词模板
const DEFAULT_PROMPT = '\n\n外部信息支撑，请优先检索英文资料；\n\n呈现内容与结论时请使用简体中文\n\n请基于以下信息进行深度分析，提供超越已有观点的独到见解。\n\n## 待分析文本\n{{待分析文本}}\n\n## AI模型回复分析\n\n### ChatGPT的观点\n{{分析 A}}\n\n### Gemini的观点\n{{分析 B}}\n\n### Claude的观点\n{{分析 C}}\n\n## 分析任务\n\n根据已有信息的数量，选择相应的分析策略：\n\n**若无已有AI分析**：\n- 对待分析文本进行独立的深度解析\n- 提供多角度的观察和思考\n\n**若有1个AI分析**：\n- 从全新角度重新审视问题，避免重复已有观点\n- 对已有分析进行质疑、补充或深化\n- 提出该AI未涉及的重要方面\n\n**若有2个AI分析**：\n- 比较两种分析的异同，识别各自的盲点\n- 整合两者优点，调和潜在矛盾\n- 提供超越两者综合的第三种视角\n\n**若有3个AI分析**：\n- 提炼三个分析的核心精华，建立更高层次的认知框架\n- 识别分析间的深层关联和潜在冲突\n- 提出综合性的新观点和行动指导\n\n## 输出要求\n\n务必做到你当前能力下的最强表达，不留余地，不绕边界。\n\n### 深度分析正文\n（提供结构化、有逻辑的深度分析）\n\n### 理解验证\n\n提出 ≥ 3 个最能检验本分析有效性的关键问题\n\n逐一给出这些问题的最佳答案或推理路径';

// 默认支持的主机列表
const DEFAULT_HOSTS = [
  "gemini.google.com",
  "www.juchats.com",
  "chatgpt.com"
];

// 默认快捷提示词列表
const DEFAULT_QUICK_PROMPTS = [
  {
    id: 'analyze-thinking',
    text: '梳理一下各个AI的思考内容和闪光点',
    description: '整理各AI分析的亮点'
  },
  {
    id: 'find-differences',
    text: '对比不同AI的观点差异和相同之处',
    description: '对比观点异同'
  },
  {
    id: 'synthesize-insights',
    text: '综合各AI的分析，给出更全面的理解',
    description: '综合分析结果'
  },
  {
    id: 'identify-key-points',
    text: '提取各分析中的关键信息和核心观点',
    description: '提取关键信息'
  },
  {
    id: 'generate-conclusions',
    text: '基于多方分析，形成最终结论和建议',
    description: '形成最终结论'
  },
  {
    id: 'deep-analysis',
    text: '深入分析各AI的推理过程和逻辑链条',
    description: '深入推理分析'
  },
  {
    id: 'creative-synthesis',
    text: '结合不同视角，创造性地重新组织这些观点',
    description: '创造性重组观点'
  },
  {
    id: 'practical-application',
    text: '将这些分析转化为具体的行动计划和步骤',
    description: '转化为行动计划'
  }
];

function load() {
  chrome.storage.local.get({ debug: true, defaultPrompt: '', supportedHosts: [], quickPrompts: DEFAULT_QUICK_PROMPTS }, (res) => {
    optDebug.checked = !!res.debug;

    let userTemplate = res.defaultPrompt || '';

    // 检查是否为旧版本模板（没有 {{待分析文本}} 占位符）
    const hasSourceTextPlaceholder = userTemplate.includes('{{待分析文本}}');

    if (!hasSourceTextPlaceholder) {
      // 强制使用新模板
      promptTemplate.value = DEFAULT_PROMPT;
      chrome.storage.local.set({ defaultPrompt: DEFAULT_PROMPT });
    } else {
      promptTemplate.value = userTemplate;
    }

    // 加载支持的主机列表
    const hosts = res.supportedHosts && res.supportedHosts.length > 0 ? res.supportedHosts : DEFAULT_HOSTS;
    supportedHosts.value = hosts.join('\n');

    // 加载快捷提示词
    renderQuickPrompts(res.quickPrompts || DEFAULT_QUICK_PROMPTS);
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

// 快捷提示词功能
let currentQuickPrompts = [];
let editingPromptId = null;

// 渲染快捷提示词列表
function renderQuickPrompts(prompts) {
  currentQuickPrompts = [...prompts];

  if (prompts.length === 0) {
    quickPromptsList.innerHTML = `
      <div class="quick-prompts-empty">
        <div class="quick-prompts-empty-icon">📝</div>
        <div class="quick-prompts-empty-text">暂无快捷提示词</div>
        <div class="quick-prompts-empty-subtext">点击上方"添加快捷提示词"按钮开始创建</div>
      </div>
    `;
    return;
  }

  quickPromptsList.innerHTML = '';
  prompts.forEach((prompt, index) => {
    const promptItem = document.createElement('div');
    promptItem.className = 'quick-prompt-item';
    promptItem.draggable = true;
    promptItem.dataset.index = index;

    promptItem.innerHTML = `
      <div class="quick-prompt-content">
        <textarea class="quick-prompt-text" data-id="${prompt.id}" placeholder="输入提示词内容">${prompt.text}</textarea>
        <input type="text" class="quick-prompt-description" data-id="${prompt.id}" placeholder="用途说明（可选）" value="${prompt.description || ''}">
      </div>
      <div class="quick-prompt-actions">
        <button class="btn-delete" data-id="${prompt.id}">删除</button>
      </div>
    `;

    quickPromptsList.appendChild(promptItem);
  });

  // 绑定事件
  bindPromptEvents();
}

// 绑定提示词事件
function bindPromptEvents() {
  // 移除之前的事件监听器，防止重复绑定
  quickPromptsList.removeEventListener('input', handlePromptInput);
  quickPromptsList.removeEventListener('click', handlePromptClick);
  quickPromptsList.removeEventListener('dragstart', handleDragStart);
  quickPromptsList.removeEventListener('dragend', handleDragEnd);
  quickPromptsList.removeEventListener('dragover', handleDragOver);
  quickPromptsList.removeEventListener('drop', handleDrop);

  // 添加新的事件监听器
  quickPromptsList.addEventListener('input', handlePromptInput);
  quickPromptsList.addEventListener('click', handlePromptClick);
  quickPromptsList.addEventListener('dragstart', handleDragStart);
  quickPromptsList.addEventListener('dragend', handleDragEnd);
  quickPromptsList.addEventListener('dragover', handleDragOver);
  quickPromptsList.addEventListener('drop', handleDrop);
}

// 文本变化事件处理函数
function handlePromptInput(e) {
  if (e.target.classList.contains('quick-prompt-text') || e.target.classList.contains('quick-prompt-description')) {
    const id = e.target.dataset.id;
    const prompt = currentQuickPrompts.find(p => p.id === id);
    if (prompt) {
      if (e.target.classList.contains('quick-prompt-text')) {
        prompt.text = e.target.value;
      } else {
        prompt.description = e.target.value;
      }
      saveQuickPrompts();
    }
  }
}

// 点击事件处理函数
function handlePromptClick(e) {
  if (e.target.classList.contains('btn-delete')) {
    e.preventDefault();
    e.stopPropagation();
    const id = e.target.dataset.id;
    if (id) {
      deletePrompt(id);
    }
  }
}

// 拖拽开始事件处理函数
function handleDragStart(e) {
  if (e.target.classList.contains('quick-prompt-item')) {
    window.draggedIndex = parseInt(e.target.dataset.index);
    e.target.classList.add('dragging');
  }
}

// 拖拽结束事件处理函数
function handleDragEnd(e) {
  if (e.target.classList.contains('quick-prompt-item')) {
    e.target.classList.remove('dragging');
    window.draggedIndex = null;
  }
}

// 拖拽经过事件处理函数
function handleDragOver(e) {
  e.preventDefault();
  const draggingItem = quickPromptsList.querySelector('.dragging');
  const afterElement = getDragAfterElement(quickPromptsList, e.clientY);

  if (afterElement == null) {
    quickPromptsList.appendChild(draggingItem);
  } else {
    quickPromptsList.insertBefore(draggingItem, afterElement);
  }
}

// 拖拽放下事件处理函数
function handleDrop(e) {
  e.preventDefault();
  if (window.draggedIndex !== null) {
    const newOrder = Array.from(quickPromptsList.children).map(item =>
      currentQuickPrompts[parseInt(item.dataset.index)]
    );
    currentQuickPrompts = newOrder;
    saveQuickPrompts();
    renderQuickPrompts(currentQuickPrompts);
  }
}

// 获取拖拽后的位置
function getDragAfterElement(container, y) {
  const draggableElements = [...container.querySelectorAll('.quick-prompt-item:not(.dragging)')];

  return draggableElements.reduce((closest, child) => {
    const box = child.getBoundingClientRect();
    const offset = y - box.top - box.height / 2;

    if (offset < 0 && offset > closest.offset) {
      return { offset: offset, element: child };
    } else {
      return closest;
    }
  }, { offset: Number.NEGATIVE_INFINITY }).element;
}

// 保存快捷提示词
function saveQuickPrompts() {
  try {
    // 验证数据有效性
    if (!Array.isArray(currentQuickPrompts)) {
      throw new Error('快捷提示词数据格式错误');
    }

    // 验证每个提示词都有必需的字段
    for (const prompt of currentQuickPrompts) {
      if (!prompt.id || !prompt.text) {
        throw new Error('提示词缺少必需字段');
      }
    }

    chrome.storage.local.set({ quickPrompts: currentQuickPrompts });
  } catch (error) {
    // 静默处理错误
  }
}

// 添加快捷提示词
function showAddPromptForm() {
  const form = document.createElement('div');
  form.className = 'quick-prompt-add-form';

  const newId = 'prompt_' + Date.now();

  form.innerHTML = `
    <div class="form-group">
      <label for="new-prompt-text">提示词内容 *</label>
      <textarea id="new-prompt-text" placeholder="输入提示词内容" rows="3"></textarea>
    </div>
    <div class="form-group">
      <label for="new-prompt-description">用途说明</label>
      <input type="text" id="new-prompt-description" placeholder="简要说明这个提示词的用途">
    </div>
    <div class="form-actions">
      <button type="button" id="cancel-add-prompt" class="btn-secondary">取消</button>
      <button type="button" id="confirm-add-prompt" class="btn-add">添加</button>
    </div>
  `;

  quickPromptsList.insertBefore(form, quickPromptsList.firstChild);

  // 聚焦到文本框
  document.getElementById('new-prompt-text').focus();

  // 绑定事件
  document.getElementById('confirm-add-prompt').addEventListener('click', () => {
    const text = document.getElementById('new-prompt-text').value.trim();
    const description = document.getElementById('new-prompt-description').value.trim();

    if (!text) {
      alert('请输入提示词内容');
      return;
    }

    const newPrompt = {
      id: newId,
      text: text,
      description: description
    };

    currentQuickPrompts.push(newPrompt);
    saveQuickPrompts();
    renderQuickPrompts(currentQuickPrompts);
  });

  document.getElementById('cancel-add-prompt').addEventListener('click', () => {
    form.remove();
  });
}

// 删除快捷提示词
function deletePrompt(id) {
  // 验证 ID 是否存在
  if (!id) {
    return;
  }

  // 查找要删除的提示词
  const promptToDelete = currentQuickPrompts.find(p => p.id === id);
  if (!promptToDelete) {
    return;
  }

  // 确认删除
  if (confirm(`确定要删除快捷提示词"${promptToDelete.text}"吗？`)) {
    try {
      // 从数组中移除
      const originalLength = currentQuickPrompts.length;
      currentQuickPrompts = currentQuickPrompts.filter(p => p.id !== id);

      // 验证删除是否成功
      if (currentQuickPrompts.length === originalLength) {
        throw new Error('删除操作未生效');
      }

      // 保存到存储
      saveQuickPrompts();

      // 重新渲染
      renderQuickPrompts(currentQuickPrompts);
    } catch (error) {
      alert('删除失败，请重试');
    }
  }
}

// 绑定快捷提示词相关事件
btnAddPrompt.addEventListener('click', showAddPromptForm);

load();