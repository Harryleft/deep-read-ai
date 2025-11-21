let SUPPORTED_HOSTS = ["gemini.google.com", "www.juchats.com", "chatgpt.com"];

// 从存储加载支持的主机列表
function loadSupportedHosts() {
  chrome.storage.local.get({ supportedHosts: [] }, (res) => {
    if (res.supportedHosts && res.supportedHosts.length > 0) {
      SUPPORTED_HOSTS = res.supportedHosts;
    }
  });
}

function isSupported(url) {
  try {
    const u = new URL(url || "");
    return SUPPORTED_HOSTS.includes(u.hostname);
  } catch (_) { return false; }
}
chrome.action.onClicked.addListener(async (tab) => {
  if (!tab || !tab.id || !isSupported(tab.url)) return;
  try {
    await chrome.tabs.sendMessage(tab.id, { type: "TOGGLE_SIDEBAR" });
  } catch (_) {
    try {
      await chrome.scripting.executeScript({ target: { tabId: tab.id }, files: ["content/contentScript.js"] });
      await chrome.tabs.sendMessage(tab.id, { type: "TOGGLE_SIDEBAR" });
    } catch (_) {}
  }
});
chrome.runtime.onMessage.addListener((msg, sender) => {
  if (!msg) return;
  if (msg.type === "OPEN_OPTIONS") {
    chrome.runtime.openOptionsPage();
  }

  // 处理侧边栏内容更新消息
  if (msg.type === "SIDEBAR_CONTENT_UPDATE") {
    // 广播给所有支持的标签页（除了发送者）
    broadcastSidebarUpdate(msg.data, sender.tab?.id);
  }
});

// 广播侧边栏更新给所有支持的标签页
async function broadcastSidebarUpdate(data, excludeTabId) {
  try {
    // 获取所有标签页
    const tabs = await chrome.tabs.query({});

    // 向支持的标签页发送消息
    for (const tab of tabs) {
      // 跳过发送者标签页和不支持的标签页
      if (tab.id === excludeTabId || !isSupported(tab.url)) {
        continue;
      }

      try {
        await chrome.tabs.sendMessage(tab.id, {
          type: "SIDEBAR_SYNC_UPDATE",
          data: data
        });
      } catch (error) {
        // 静默处理发送失败（可能content script未加载）
        console.debug(`向标签页 ${tab.id} 发送同步消息失败:`, error);
      }
    }
  } catch (error) {
    console.debug('广播侧边栏更新失败:', error);
  }
}

// 监听存储变化，更新支持的主机列表
chrome.storage.onChanged.addListener((changes, namespace) => {
  if (namespace === 'local' && changes.supportedHosts) {
    const newHosts = changes.supportedHosts.newValue;
    if (newHosts && newHosts.length > 0) {
      SUPPORTED_HOSTS = newHosts;
    }
  }
});

// 扩展启动时加载支持的主机列表
loadSupportedHosts();
// 默认提示词现在由 options/options.js 管理
chrome.runtime.onInstalled.addListener(() => {
  try {
    // 确保必要的存储键存在，但不设置默认模板
    chrome.storage && chrome.storage.local && chrome.storage.local.get({
      defaultPrompt: '',
      debug: true,
      supportedHosts: [],
      aText: '',
      bText: '',
      cText: '',
      sourceText: ''
    }, (res) => {
      // 如果没有支持的主机列表，设置默认值
      if (!res.supportedHosts || res.supportedHosts.length === 0) {
        chrome.storage.local.set({ supportedHosts: ["gemini.google.com", "www.juchats.com", "chatgpt.com"] });
      }
    });
  } catch (_) {}
});