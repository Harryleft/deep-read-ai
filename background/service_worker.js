const SUPPORTED_HOSTS = ["gemini.google.com", "www.juchats.com", "chatgpt.com"];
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
});
// 默认提示词现在由 options/options.js 管理
chrome.runtime.onInstalled.addListener(() => {
  try {
    // 确保必要的存储键存在，但不设置默认模板
    chrome.storage && chrome.storage.local && chrome.storage.local.get({
      defaultPrompt: '',
      debug: true,
      aText: '',
      bText: '',
      cText: '',
      sourceText: ''
    }, (res) => {
      if (!res || !res.defaultPrompt) {
        // 不在这里设置默认模板，让用户在设置页面配置
        console.log('[AI Sidebar] 扩展已安装，请在设置页面配置提示词模板');
      }
    });
  } catch (_) {}
});