function isSupported(url) {
  try {
    const u = new URL(url || "");
    return (
      u.hostname === "gemini.google.com" ||
      u.hostname === "www.juchats.com" ||
      u.hostname === "chatgpt.com"
    );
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