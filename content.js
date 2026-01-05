/**
 * Content Script - 侧边栏主逻辑
 * 使用传统 JavaScript（ES5），无模块依赖
 */

(function() {
  'use strict';

  // ==================== 常量定义 ====================

  var SIDEBAR_ID = 'ai-cross-sidebar';
  var SIDEBAR_WIDTH = 360;
  var Z_INDEX_MAX = 2147483647;

  // 默认快捷提示词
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

  // 默认提示词模板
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

  // ==================== AI 平台选择器 ====================

  var AI_PLATFORM_SELECTORS = {
    'chatgpt.com': [
      '[data-message-author-role="assistant"] .markdown',
      '.markdown.prose'
    ],
    'gemini.google.com': [
      '.model-response',
      '.whitespace-pre-wrap'
    ],
    'claude.ai': [
      '.font-claude-message',
      '.prose'
    ],
    'www.juchats.com': [
      '.message-content',
      '.ai-reply'
    ]
  };

  // ==================== 平台检测和提取 ====================

  function getCurrentHostname() {
    try {
      return window.location.hostname;
    } catch (e) {
      return '';
    }
  }

  function detectPlatform() {
    var hostname = getCurrentHostname();
    for (var platform in AI_PLATFORM_SELECTORS) {
      if (hostname === platform || hostname.endsWith('.' + platform)) {
        return platform;
      }
    }
    return null;
  }

  function extractContent() {
    var platform = detectPlatform();
    if (!platform) {
      console.log('Unsupported platform:', getCurrentHostname());
      return null;
    }

    console.log('Detected platform:', platform);

    var selectors = AI_PLATFORM_SELECTORS[platform];
    for (var i = 0; i < selectors.length; i++) {
      var elements = document.querySelectorAll(selectors[i]);
      if (elements.length > 0) {
        // 获取最后一个元素（最新的回复）
        var element = elements[elements.length - 1];
        var text = element.textContent.trim();
        if (text) {
          console.log('Extracted content from:', selectors[i], 'Length:', text.length);
          return {
            platform: platform,
            content: text,
            selector: selectors[i]
          };
        }
      }
    }

    console.log('No content found for platform:', platform);
    return null;
  }

  function getTargetFieldForPlatform(platform) {
    var mapping = {
      'chatgpt.com': 'a',      // ChatGPT → 分析 A
      'gemini.google.com': 'b', // Gemini → 分析 B
      'claude.ai': 'c',         // Claude → 分析 C
      'www.juchats.com': 'source' // Juchats → 待分析文本
    };
    return mapping[platform] || null;
  }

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

  // ==================== 剪贴板工具 ====================

  function copyToClipboard(text) {
    return navigator.clipboard.writeText(text).then(function() {
      return true;
    }).catch(function() {
      return false;
    });
  }

  // ==================== 防抖函数 ====================

  function debounce(fn, delay) {
    var timer = null;
    return function() {
      var args = arguments;
      var context = this;
      if (timer) clearTimeout(timer);
      timer = setTimeout(function() {
        fn.apply(context, args);
        timer = null;
      }, delay);
    };
  }

  // ==================== 提示词组合函数 ====================

  function composePrompt(aText, bText, cText, sourceText, template, checkboxStates) {
    var states = checkboxStates || { a: true, b: true, c: true, source: true };
    var tmpl = template || DEFAULT_TEMPLATE;

    // 检查是否使用占位符语法
    if (/{{\s*分析\s*[ABC]\s*}}|{{\s*待分析文本\s*}}/.test(tmpl)) {
      return tmpl
        .replace(/{{\s*待分析文本\s*}}/g, states.source && sourceText || '')
        .replace(/{{\s*分析\s*A\s*}}/g, states.a && aText || '')
        .replace(/{{\s*分析\s*B\s*}}/g, states.b && bText || '')
        .replace(/{{\s*分析\s*C\s*}}/g, states.c && cText || '');
    }

    // 使用简单拼接模式
    var parts = [];
    if (states.source && sourceText) {
      parts.push(sourceText.trim());
      parts.push('');
    }
    if (states.a && aText) {
      parts.push('--- 分析者 ChatGPT 的观点 ---');
      parts.push(aText);
      parts.push('');
    }
    if (states.b && bText) {
      parts.push('--- 分析者 Gemini 的观点 ---');
      parts.push(bText);
      parts.push('');
    }
    if (states.c && cText) {
      parts.push('--- 分析者 Claude 的观点 ---');
      parts.push(cText);
    }
    return parts.join('\n').trim();
  }

  // ==================== 布局调整 ====================

  function setRightSpace(enabled) {
    var docEl = document.documentElement;
    var body = document.body;

    if (enabled) {
      docEl.style.transition = 'margin-right 0.3s ease';
      docEl.style.marginRight = SIDEBAR_WIDTH + 'px';

      var overflow = getComputedStyle(body).overflow;
      if (overflow === 'auto' || overflow === 'scroll') {
        body.style.marginRight = SIDEBAR_WIDTH + 'px';
      }
    } else {
      docEl.style.marginRight = '';
      body.style.marginRight = '';
    }
  }

  function injectGlobalCSS() {
    if (document.getElementById('ai-sidebar-global-css')) return;

    var style = document.createElement('style');
    style.id = 'ai-sidebar-global-css';
    style.textContent = 'html, body { overflow-x: clip !important; }';
    document.head.appendChild(style);
  }

  // ==================== 文本字段组件 ====================

  function createTextField(fieldId, label) {
    var container = document.createElement('div');
    container.className = 'field';

    var state = {
      value: '',
      included: true
    };

    var save = debounce(function() {
      var key = fieldId === 'source' ? 'sourceText' : fieldId + 'Text';
      safeSet({});
      var data = {};
      data[key] = state.value;
      safeSet(data);
    }, 200);

    container.innerHTML = '\
      <style>\
        .field { display: flex; flex-direction: column; gap: 8px; }\
        .field-label { font-size: 13px; color: #4b5563; font-weight: 500; display: flex; justify-content: space-between; align-items: center; }\
        .checkbox-wrapper { display: flex; align-items: center; gap: 6px; padding: 2px 6px; border-radius: 4px; transition: background-color 0.2s ease; }\
        .checkbox-wrapper:hover { background-color: #f3f4f6; }\
        .checkbox-wrapper input[type=checkbox] { width: 14px; height: 14px; accent-color: #3b82f6; cursor: pointer; margin: 0; }\
        .checkbox-wrapper label { cursor: pointer; -webkit-user-select: none; user-select: none; font-size: 11px; color: #6b7280; margin: 0; }\
        textarea { width: 100%; min-height: 100px; resize: vertical; padding: 10px; border: 1px solid #e5e7eb; border-radius: 8px; background: #f9fafb; color: #111827; font-size: 14px; transition: border-color 0.2s ease; }\
        textarea:focus { border-color: #3b82f6; outline: none; }\
        textarea:disabled { background: #ffffff; color: #9ca3af; cursor: not-allowed; }\
      </style>\
      <div class="field-label">\
        <span class="label-text">' + label + '</span>\
        <div class="checkbox-wrapper">\
          <input type="checkbox" id="checkbox-' + fieldId + '" checked>\
          <label for="checkbox-' + fieldId + '">包含</label>\
        </div>\
      </div>\
      <textarea id="box-' + fieldId + '" placeholder="粘贴或输入' + label + '"></textarea>\
    ';

    var textarea = container.querySelector('#box-' + fieldId);
    var checkbox = container.querySelector('#checkbox-' + fieldId);

    textarea.value = state.value;
    checkbox.checked = state.included;

    textarea.addEventListener('input', function() {
      state.value = textarea.value;
      save();
    });

    checkbox.addEventListener('change', function() {
      state.included = checkbox.checked;
      save();
    });

    return {
      element: container,
      setValue: function(val) {
        state.value = val;
        if (textarea) textarea.value = val;
      },
      getValue: function() {
        return state.value;
      },
      isIncluded: function() {
        return state.included;
      }
    };
  }

  // ==================== 快捷提示词组件 ====================

  function createQuickPrompts() {
    var container = document.createElement('div');
    container.className = 'quick-prompts-section';

    var prompts = [].concat(DEFAULT_QUICK_PROMPTS);

    container.innerHTML = '\
      <style>\
        .quick-prompts-section { background: #f8fafc; border-radius: 8px; padding: 12px; border: 1px solid #e2e8f0; }\
        .section-title { font-size: 12px; font-weight: 600; color: #475569; margin-bottom: 8px; text-transform: uppercase; letter-spacing: 0.5px; }\
        .quick-prompts-list { display: flex; flex-direction: column; gap: 6px; }\
        .quick-prompt-item { display: flex; align-items: center; justify-content: space-between; background: #fff; padding: 8px 10px; border-radius: 6px; border: 1px solid #e2e8f0; transition: all 0.2s ease; }\
        .quick-prompt-item:hover { border-color: #3b82f6; box-shadow: 0 1px 3px rgba(59, 130, 246, 0.1); }\
        .quick-prompt-text { flex: 1; font-size: 12px; color: #374151; line-height: 1.4; margin-right: 8px; word-break: break-word; }\
        .quick-prompt-copy { background: #3b82f6; color: #fff; border: none; padding: 4px 8px; border-radius: 4px; font-size: 11px; cursor: pointer; transition: all 0.2s ease; white-space: nowrap; min-width: 50px; }\
        .quick-prompt-copy:hover { background: #2563eb; transform: translateY(-1px); }\
        .quick-prompt-copy.copied { background: #10b981; }\
        .quick-prompt-copy:active { transform: translateY(0); }\
      </style>\
      <div class="section-title">快捷提示词</div>\
      <div class="quick-prompts-list"></div>\
    ';

    var listContainer = container.querySelector('.quick-prompts-list');

    function render() {
      listContainer.innerHTML = '';
      prompts.forEach(function(prompt) {
        var item = document.createElement('div');
        item.className = 'quick-prompt-item';
        item.innerHTML = '\
          <span class="quick-prompt-text" title="' + (prompt.description || '') + '">' + prompt.text + '</span>\
          <button class="quick-prompt-copy" data-prompt-text="' + prompt.text + '">复制</button>\
        ';
        listContainer.appendChild(item);
      });
    }

    container.querySelector('.quick-prompts-list').addEventListener('click', async function(e) {
      if (e.target.classList.contains('quick-prompt-copy')) {
        var text = e.target.getAttribute('data-prompt-text');
        if (await copyToClipboard(text)) {
          var originalText = e.target.textContent;
          e.target.textContent = '已复制';
          e.target.classList.add('copied');
          setTimeout(function() {
            e.target.textContent = originalText;
            e.target.classList.remove('copied');
          }, 1000);
        }
      }
    });

    safeGet({ quickPrompts: DEFAULT_QUICK_PROMPTS }).then(function(data) {
      if (data.quickPrompts && data.quickPrompts.length > 0) {
        prompts = data.quickPrompts;
      }
      render();
    });

    return {
      element: container
    };
  }

  // ==================== 侧边栏主组件 ====================

  function createSidebar() {
    // 创建宿主元素
    var host = document.getElementById(SIDEBAR_ID);
    if (!host) {
      host = document.createElement('div');
      host.id = SIDEBAR_ID;
      host.style.position = 'fixed';
      host.style.top = '0';
      host.style.right = '0';
      host.style.height = '100%';
      host.style.width = SIDEBAR_WIDTH + 'px';
      host.style.zIndex = String(Z_INDEX_MAX);
      host.style.background = '#fff';
      host.style.boxShadow = '0 0 0 1px rgba(0,0,0,0.08), -8px 0 24px rgba(0,0,0,0.12)';
      host.style.display = 'none';
      host.style.borderLeft = '1px solid #e5e7eb';
      document.documentElement.appendChild(host);
    }

    // 创建 Shadow DOM
    var shadowRoot = host.attachShadow({ mode: 'open' });

    // 创建容器
    var container = document.createElement('div');
    container.className = 'sidebar-container';

    container.innerHTML = '\
      <style>\
        :host { all: initial; }\
        * { box-sizing: border-box; }\
        .sidebar-container { padding: 16px; display: flex; flex-direction: column; height: 100%; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; color: #111827; background: #ffffff; }\
        .sidebar-scroll { flex: 1 1 auto; overflow-y: auto; display: flex; flex-direction: column; gap: 12px; }\
        .sidebar-toolbar { flex: 0 0 auto; display: flex; align-items: center; gap: 8px; margin-top: auto; padding-top: 12px; border-top: 1px solid #e5e7eb; }\
        .sidebar-toolbar button { flex: 1; padding: 8px 16px; border: none; border-radius: 8px; background: #f3f4f6; color: #111827; cursor: pointer; font-size: 13px; transition: background 0.2s ease; }\
        .sidebar-toolbar button:hover { background: #e5e7eb; }\
        .sidebar-toolbar button:active { background: #d1d5db; }\
      </style>\
      <div class="sidebar-scroll">\
        <div id="quick-prompts-container"></div>\
        <div id="text-fields-container"></div>\
      </div>\
      <div id="toolbar-container"></div>\
    ';

    shadowRoot.appendChild(container);

    // 创建子组件
    var quickPrompts = createQuickPrompts();
    var sourceField = createTextField('source', '待分析文本');
    var aField = createTextField('a', 'ChatGPT 的回复');
    var bField = createTextField('b', 'Gemini 的回复');
    var cField = createTextField('c', 'Claude 的回复');
    var fields = { source: sourceField, a: aField, b: bField, c: cField };

    // 插入子组件
    container.querySelector('#quick-prompts-container').appendChild(quickPrompts.element);
    var fieldsContainer = container.querySelector('#text-fields-container');
    fieldsContainer.appendChild(sourceField.element);
    fieldsContainer.appendChild(aField.element);
    fieldsContainer.appendChild(bField.element);
    fieldsContainer.appendChild(cField.element);

    // 创建工具栏
    var toolbar = document.createElement('div');
    toolbar.className = 'sidebar-toolbar';
    toolbar.innerHTML = '\
      <button id="close-sidebar">关闭</button>\
      <button id="btn-extract">📋 提取</button>\
      <button id="btn-copy">复制</button>\
      <button id="btn-clear">清除</button>\
      <button id="btn-settings">设置</button>\
    ';
    container.querySelector('#toolbar-container').appendChild(toolbar);

    // 绑定工具栏事件
    toolbar.querySelector('#close-sidebar').addEventListener('click', function() {
      host.style.display = 'none';
      setRightSpace(false);
    });

    toolbar.querySelector('#btn-copy').addEventListener('click', async function() {
      var states = {
        source: fields.source.isIncluded(),
        a: fields.a.isIncluded(),
        b: fields.b.isIncluded(),
        c: fields.c.isIncluded()
      };
      var prompt = composePrompt(
        fields.a.getValue(),
        fields.b.getValue(),
        fields.c.getValue(),
        fields.source.getValue(),
        DEFAULT_TEMPLATE,
        states
      );
      if (await copyToClipboard(prompt)) {
        var originalText = toolbar.querySelector('#btn-copy').textContent;
        toolbar.querySelector('#btn-copy').textContent = '已复制';
        toolbar.querySelector('#btn-copy').style.background = '#10b981';
        toolbar.querySelector('#btn-copy').style.color = '#fff';
        setTimeout(function() {
          toolbar.querySelector('#btn-copy').textContent = originalText;
          toolbar.querySelector('#btn-copy').style.background = '';
          toolbar.querySelector('#btn-copy').style.color = '';
        }, 1000);
      }
    });

    toolbar.querySelector('#btn-clear').addEventListener('click', async function() {
      sourceField.setValue('');
      aField.setValue('');
      bField.setValue('');
      cField.setValue('');
      await safeSet({ sourceText: '', aText: '', bText: '', cText: '' });
    });

    // 提取按钮事件
    toolbar.querySelector('#btn-extract').addEventListener('click', function() {
      console.log('Extract button clicked');
      var extracted = extractContent();

      if (!extracted) {
        // 无法提取内容，显示提示
        var btn = toolbar.querySelector('#btn-extract');
        var originalText = btn.textContent;
        btn.textContent = '❌ 无法提取';
        btn.style.background = '#ef4444';
        setTimeout(function() {
          btn.textContent = originalText;
          btn.style.background = '';
        }, 2000);
        return;
      }

      // 确定目标字段
      var targetField = getTargetFieldForPlatform(extracted.platform);
      if (!targetField) {
        console.log('No target field for platform:', extracted.platform);
        return;
      }

      // 填充内容
      var fieldMap = {
        'source': sourceField,
        'a': aField,
        'b': bField,
        'c': cField
      };

      var targetFieldObj = fieldMap[targetField];
      if (targetFieldObj) {
        targetFieldObj.setValue(extracted.content);

        // 显示成功反馈
        var btn = toolbar.querySelector('#btn-extract');
        var originalText = btn.textContent;
        btn.textContent = '✓ 已提取';
        btn.style.background = '#10b981';
        btn.style.color = '#fff';

        // 保存到存储
        var storageKey = targetField === 'source' ? 'sourceText' : targetField + 'Text';
        var data = {};
        data[storageKey] = extracted.content;
        safeSet(data);

        setTimeout(function() {
          btn.textContent = originalText;
          btn.style.background = '';
          btn.style.color = '';
        }, 1500);

        console.log('Content extracted and saved to:', targetField);
      }
    });

    toolbar.querySelector('#btn-settings').addEventListener('click', function() {
      try {
        chrome.runtime.openOptionsPage();
      } catch (e) {
        try {
          chrome.runtime.sendMessage({ type: 'OPEN_OPTIONS' });
        } catch (e2) {}
      }
    });

    // 加载保存的数据
    safeGet({
      sourceText: '',
      aText: '',
      bText: '',
      cText: ''
    }).then(function(data) {
      sourceField.setValue(data.sourceText || '');
      aField.setValue(data.aText || '');
      bField.setValue(data.bText || '');
      cField.setValue(data.cText || '');
    });

    return {
      show: function() {
        host.style.display = 'block';
        setRightSpace(true);
      },
      hide: function() {
        host.style.display = 'none';
        setRightSpace(false);
      },
      toggle: function() {
        if (host.style.display === 'none') {
          this.show();
        } else {
          this.hide();
        }
      }
    };
  }

  // ==================== 初始化 ====================

  var sidebar = null;

  function initSidebar() {
    if (!sidebar) {
      injectGlobalCSS();
      sidebar = createSidebar();
    }
    return sidebar;
  }

  // 监听来自 background 的消息
  chrome.runtime.onMessage.addListener(function(msg) {
    console.log('Content script received message:', msg);
    if (!msg || msg.type !== 'TOGGLE_SIDEBAR') return;
    console.log('TOGGLE_SIDEBAR message received, initializing sidebar');
    var sb = initSidebar();
    sb.toggle();
  });

  // 监听来自 window 的消息（跨域通信）
  window.addEventListener('message', function(e) {
    if (e && e.data && e.data.type === 'CLOSE_SIDEBAR') {
      var el = document.getElementById(SIDEBAR_ID);
      if (el) {
        el.style.display = 'none';
        setRightSpace(false);
      }
    }
  });

  // CSP违规静默处理
  document.addEventListener('securitypolicyviolation', function() {});

  // 页面生命周期清理
  window.addEventListener('pagehide', function() {});
  document.addEventListener('visibilitychange', function() {});

})();
