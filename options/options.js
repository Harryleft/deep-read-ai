/**
 * Options Page - 设置页面
 * 使用传统 JavaScript（ES5），无模块依赖
 */

(function() {
  'use strict';

  // ==================== 常量定义 ====================

  var DEFAULT_HOSTS = [
    'gemini.google.com',
    'www.juchats.com',
    'chatgpt.com'
  ];

  var DEFAULT_TEMPLATE = '\
外部信息支撑，请优先检索英文资料；\n\
\n\
呈现内容与结论时请使用简体中文\n\
\n\
请基于以下信息进行深度分析，提供超越已有观点的独到见解。\n\
\n\
## 待分析文本\n\
{{待分析文本}}\n\
\n\
## AI模型回复分析\n\
\n\
### ChatGPT的观点\n\
{{分析 A}}\n\
\n\
### Gemini的观点\n\
{{分析 B}}\n\
\n\
### Claude的观点\n\
{{分析 C}}\n\
\n\
## 分析任务\n\
\n\
根据已有信息的数量，选择相应的分析策略：\n\
\n\
**若无已有AI分析**：\n\
- 对待分析文本进行独立的深度解析\n\
- 提供多角度的观察和思考\n\
\n\
**若有1个AI分析**：\n\
- 从全新角度重新审视问题，避免重复已有观点\n\
- 对已有分析进行质疑、补充或深化\n\
- 提出该AI未涉及的重要方面\n\
\n\
**若有2个AI分析**：\n\
- 比较两种分析的异同，识别各自的盲点\n\
- 整合两者优点，调和潜在矛盾\n\
- 提供超越两者综合的第三种视角\n\
\n\
**若有3个AI分析**：\n\
- 提炼三个分析的核心精华，建立更高层次的认知框架\n\
- 识别分析间的深层关联和潜在冲突\n\
- 提出综合性的新观点和行动指导\n\
\n\
## 输出要求\n\
\n\
务必做到你当前能力下的最强表达，不留余地，不绕边界。\n\
\n\
### 深度分析正文\n\
（提供结构化、有逻辑的深度分析）\n\
\n\
### 理解验证\n\
\n\
提出 ≥ 3 个最能检验本分析有效性的关键问题\n\
\n\
逐一给出这些问题的最佳答案或推理路径';

  var DEFAULT_QUICK_PROMPTS = [
    { id: 'analyze-thinking', text: '梳理一下各个AI的思考内容和闪光点', description: '整理各AI分析的亮点' },
    { id: 'find-differences', text: '对比不同AI的观点差异和相同之处', description: '对比观点异同' },
    { id: 'synthesize-insights', text: '综合各AI的分析，给出更全面的理解', description: '综合分析结果' },
    { id: 'identify-key-points', text: '提取各分析中的关键信息和核心观点', description: '提取关键信息' },
    { id: 'generate-conclusions', text: '基于多方分析，形成最终结论和建议', description: '形成最终结论' },
    { id: 'deep-analysis', text: '深入分析各AI的推理过程和逻辑链条', description: '深入推理分析' },
    { id: 'creative-synthesis', text: '结合不同视角，创造性地重新组织这些观点', description: '创造性重组观点' },
    { id: 'practical-application', text: '将这些分析转化为具体的行动计划和步骤', description: '转化为行动计划' }
  ];

  // ==================== 存储工具函数 ====================

  function safeGet(defaults) {
    return new Promise(function(resolve) {
      try {
        if (chrome && chrome.storage && chrome.storage.local) {
          chrome.storage.local.get(defaults, function(data) {
            resolve(data || defaults);
          });
        } else {
          resolve(defaults);
        }
      } catch (e) {
        resolve(defaults);
      }
    });
  }

  function safeSet(data) {
    return new Promise(function(resolve) {
      try {
        if (chrome && chrome.storage && chrome.storage.local) {
          chrome.storage.local.set(data, function() {
            resolve();
          });
        } else {
          resolve();
        }
      } catch (e) {
        resolve();
      }
    });
  }

  // ==================== 显示状态消息 ====================

  function showStatus(message, isError) {
    var statusEl = document.getElementById('status');
    if (!statusEl) {
      // 创建状态元素
      statusEl = document.createElement('div');
      statusEl.id = 'status';
      statusEl.className = 'status';
      var templateSection = document.querySelector('section:nth-of-type(3) .actions');
      if (templateSection) {
        templateSection.parentNode.insertBefore(statusEl, templateSection.nextSibling);
      }
    }
    statusEl.textContent = message;
    statusEl.className = isError ? 'status error' : 'status success';
    statusEl.style.display = 'block';

    setTimeout(function() {
      statusEl.style.display = 'none';
    }, 3000);
  }

  // ==================== 加载配置 ====================

  function loadConfig() {
    // 加载主机列表
    safeGet({ supportedHosts: DEFAULT_HOSTS }).then(function(data) {
      var hosts = data.supportedHosts || DEFAULT_HOSTS;
      var hostsEl = document.getElementById('supported-hosts');
      if (hostsEl) {
        hostsEl.value = hosts.join('\n');
      }
    });

    // 加载模板
    safeGet({ defaultPrompt: DEFAULT_TEMPLATE }).then(function(data) {
      var template = data.defaultPrompt || DEFAULT_TEMPLATE;
      var templateEl = document.getElementById('prompt-template');
      if (templateEl) {
        templateEl.value = template;
      }
    });

    // 加载快捷提示词
    safeGet({ quickPrompts: DEFAULT_QUICK_PROMPTS }).then(function(data) {
      var prompts = data.quickPrompts || DEFAULT_QUICK_PROMPTS;
      renderQuickPrompts(prompts);
    });

    // 加载调试选项
    safeGet({ debug: false }).then(function(data) {
      var debugEl = document.getElementById('opt-debug');
      if (debugEl) {
        debugEl.checked = !!data.debug;
      }
    });
  }

  // ==================== 保存配置 ====================

  function saveHosts() {
    var hostsEl = document.getElementById('supported-hosts');
    if (!hostsEl) return;

    var text = hostsEl.value;
    var hosts = text.split('\n')
      .map(function(h) { return h.trim(); })
      .filter(function(h) { return h.length > 0; });

    if (hosts.length === 0) {
      showStatus('请至少输入一个主机域名', true);
      return;
    }

    safeSet({ supportedHosts: hosts }).then(function() {
      showStatus('主机列表已保存');
    });
  }

  function saveTemplate() {
    var templateEl = document.getElementById('prompt-template');
    if (!templateEl) return;

    var template = templateEl.value;

    if (!template.trim()) {
      showStatus('模板不能为空', true);
      return;
    }

    safeSet({ defaultPrompt: template }).then(function() {
      showStatus('模板已保存');
    });
  }

  function resetHosts() {
    if (!confirm('确定要恢复默认主机列表吗？')) return;

    var hostsEl = document.getElementById('supported-hosts');
    if (hostsEl) {
      hostsEl.value = DEFAULT_HOSTS.join('\n');
    }

    safeSet({ supportedHosts: DEFAULT_HOSTS }).then(function() {
      showStatus('主机列表已恢复默认');
    });
  }

  function resetTemplate() {
    if (!confirm('确定要恢复默认模板吗？')) return;

    var templateEl = document.getElementById('prompt-template');
    if (templateEl) {
      templateEl.value = DEFAULT_TEMPLATE;
    }

    safeSet({ defaultPrompt: DEFAULT_TEMPLATE }).then(function() {
      showStatus('模板已恢复默认');
    });
  }

  function toggleDebug() {
    var debugEl = document.getElementById('opt-debug');
    if (!debugEl) return;

    safeSet({ debug: debugEl.checked });
  }

  // ==================== 快捷提示词管理 ====================

  function renderQuickPrompts(prompts) {
    var listEl = document.getElementById('quick-prompts-list');
    if (!listEl) return;

    listEl.innerHTML = '';

    prompts.forEach(function(prompt, index) {
      var item = document.createElement('div');
      item.className = 'quick-prompt-item';
      item.innerHTML = '\
        <div class="quick-prompt-content">\
          <input type="text" class="prompt-text" value="' + escapeHtml(prompt.text) + '" placeholder="提示词文本">\
          <input type="text" class="prompt-desc" value="' + escapeHtml(prompt.description || '') + '" placeholder="描述（可选）">\
        </div>\
        <div class="quick-prompt-actions">\
          <button class="btn-delete" data-index="' + index + '">删除</button>\
        </div>';
      listEl.appendChild(item);
    });

    // 绑定删除按钮
    var deleteButtons = listEl.querySelectorAll('.btn-delete');
    deleteButtons.forEach(function(btn) {
      btn.addEventListener('click', function() {
        var index = parseInt(btn.getAttribute('data-index'), 10);
        deletePrompt(index);
      });
    });
  }

  function escapeHtml(text) {
    var div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  function addPrompt() {
    safeGet({ quickPrompts: DEFAULT_QUICK_PROMPTS }).then(function(data) {
      var prompts = data.quickPrompts || DEFAULT_QUICK_PROMPTS;
      prompts.push({
        id: 'custom-' + Date.now(),
        text: '',
        description: ''
      });
      renderQuickPrompts(prompts);
    });
  }

  function deletePrompt(index) {
    safeGet({ quickPrompts: DEFAULT_QUICK_PROMPTS }).then(function(data) {
      var prompts = data.quickPrompts || DEFAULT_QUICK_PROMPTS;
      prompts.splice(index, 1);
      safeSet({ quickPrompts: prompts }).then(function() {
        renderQuickPrompts(prompts);
      });
    });
  }

  function savePrompts() {
    var listEl = document.getElementById('quick-prompts-list');
    if (!listEl) return;

    var items = listEl.querySelectorAll('.quick-prompt-item');
    var prompts = [];

    items.forEach(function(item) {
      var text = item.querySelector('.prompt-text').value.trim();
      var description = item.querySelector('.prompt-desc').value.trim();
      if (text) {
        prompts.push({
          id: 'custom-' + Date.now() + '-' + Math.random(),
          text: text,
          description: description
        });
      }
    });

    safeSet({ quickPrompts: prompts }).then(function() {
      showStatus('快捷提示词已保存');
    });
  }

  // ==================== 初始化 ====================

  document.addEventListener('DOMContentLoaded', function() {
    loadConfig();

    // 绑定事件
    var btnSaveHosts = document.getElementById('btn-save-hosts');
    if (btnSaveHosts) btnSaveHosts.addEventListener('click', saveHosts);

    var btnResetHosts = document.getElementById('btn-reset-hosts');
    if (btnResetHosts) btnResetHosts.addEventListener('click', resetHosts);

    var btnSavePrompt = document.getElementById('btn-save-prompt');
    if (btnSavePrompt) btnSavePrompt.addEventListener('click', saveTemplate);

    var btnResetPrompt = document.getElementById('btn-reset-prompt');
    if (btnResetPrompt) btnResetPrompt.addEventListener('click', resetTemplate);

    var optDebug = document.getElementById('opt-debug');
    if (optDebug) optDebug.addEventListener('change', toggleDebug);

    var btnAddPrompt = document.getElementById('btn-add-prompt');
    if (btnAddPrompt) btnAddPrompt.addEventListener('click', addPrompt);
  });

})();
