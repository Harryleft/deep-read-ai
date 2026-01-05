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
chrome.action.onClicked.addListener(async function(tab) {
  if (!tab.url) return;

  // 检查是否为支持的主机
  if (!isSupported(tab.url)) {
    return;
  }

  // 发送消息到content script
  try {
    await chrome.tabs.sendMessage(tab.id, { type: 'TOGGLE_SIDEBAR' });
  } catch (error) {
    // Content script可能未加载，尝试注入
    try {
      await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        files: ['content.js']
      });
    } catch (e) {
      // 忽略注入失败
    }
  }
});

// 监听存储变化（动态更新支持的主机列表）
chrome.storage.onChanged.addListener(function(changes, namespace) {
  if (namespace === 'local' && changes.supportedHosts) {
    SUPPORTED_HOSTS = changes.supportedHosts.newValue || DEFAULT_HOSTS;
  }
});

// 监听扩展安装/更新
chrome.runtime.onInstalled.addListener(async function() {
  // 初始化默认配置
  var data = await chrome.storage.local.get({
    supportedHosts: DEFAULT_HOSTS,
    debug: true
  });

  SUPPORTED_HOSTS = data.supportedHosts || DEFAULT_HOSTS;
});
