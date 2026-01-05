/**
 * Background Service Worker
 * 处理扩展图标点击、主机管理、消息传递
 */

// 默认支持的主机列表
var DEFAULT_HOSTS = [
  'gemini.google.com',
  'www.juchats.com',
  'chatgpt.com'
];

// 支持的主机列表（运行时可更新）
var SUPPORTED_HOSTS = [].concat(DEFAULT_HOSTS);

// 验证URL是否在支持的主机列表中
function isSupported(url) {
  if (!url) return false;
  try {
    var urlObj = new URL(url);
    var hostname = urlObj.hostname;
    return SUPPORTED_HOSTS.indexOf(hostname) !== -1;
  } catch (e) {
    return false;
  }
}

// 处理扩展图标点击
chrome.action.onClicked.addListener(function(tab) {
  console.log('Extension icon clicked! Tab URL:', tab.url);

  if (!tab.url) {
    console.log('No tab URL, ignoring');
    return;
  }

  // 检查是否为支持的主机
  if (!isSupported(tab.url)) {
    console.log('URL not supported:', tab.url);
    return;
  }

  console.log('URL supported, sending message to tab:', tab.id);

  // 发送消息到content script
  chrome.tabs.sendMessage(tab.id, { type: 'TOGGLE_SIDEBAR' }, function(response) {
    if (chrome.runtime.lastError) {
      console.log('Failed to send message, trying to inject content script:', chrome.runtime.lastError.message);
      // Content script可能未加载，尝试注入
      chrome.scripting.executeScript({
        target: { tabId: tab.id },
        files: ['content.js']
      }, function() {
        if (chrome.runtime.lastError) {
          console.log('Failed to inject content script:', chrome.runtime.lastError.message);
        } else {
          console.log('Content script injected successfully');
        }
      });
    } else {
      console.log('Message sent successfully');
    }
  });
});

// 监听存储变化（动态更新支持的主机列表）
chrome.storage.onChanged.addListener(function(changes, namespace) {
  if (namespace === 'local' && changes.supportedHosts) {
    SUPPORTED_HOSTS = changes.supportedHosts.newValue || DEFAULT_HOSTS;
  }
});

// 监听扩展安装/更新
chrome.runtime.onInstalled.addListener(function() {
  // 初始化默认配置
  chrome.storage.local.get({
    supportedHosts: DEFAULT_HOSTS,
    debug: true
  }, function(data) {
    SUPPORTED_HOSTS = data.supportedHosts || DEFAULT_HOSTS;
    console.log('Extension installed/updated, SUPPORTED_HOSTS:', SUPPORTED_HOSTS);
  });
});

// 添加调试：确认 Service Worker 已启动
console.log('Background Service Worker loaded, DEFAULT_HOSTS:', DEFAULT_HOSTS);

// 监听快捷键命令
chrome.commands.onCommand.addListener(function(command) {
  console.log('Command received:', command);

  if (command === 'toggle-sidebar') {
    // 获取当前活动标签页
    chrome.tabs.query({ active: true, currentWindow: true }, function(tabs) {
      if (tabs.length === 0) return;

      var tab = tabs[0];
      console.log('Toggle sidebar for tab:', tab.url);

      if (!tab.url) return;

      // 检查是否为支持的主机
      if (!isSupported(tab.url)) {
        console.log('URL not supported for shortcut');
        return;
      }

      // 发送消息切换侧边栏
      chrome.tabs.sendMessage(tab.id, { type: 'TOGGLE_SIDEBAR' }, function(response) {
        if (chrome.runtime.lastError) {
          console.log('Failed to send message, trying to inject:', chrome.runtime.lastError.message);
          // Content script可能未加载，尝试注入
          chrome.scripting.executeScript({
            target: { tabId: tab.id },
            files: ['content.js']
          }, function() {
            if (chrome.runtime.lastError) {
              console.log('Failed to inject:', chrome.runtime.lastError.message);
            } else {
              console.log('Content script injected, sending toggle message');
              // 注入后再次发送消息
              setTimeout(function() {
                chrome.tabs.sendMessage(tab.id, { type: 'TOGGLE_SIDEBAR' });
              }, 100);
            }
          });
        } else {
          console.log('Sidebar toggled via shortcut');
        }
      });
    });
  }
});
