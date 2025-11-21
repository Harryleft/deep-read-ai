function getLayoutStrategy(hostname) {
  const strategies = {
    'chatgpt.com': 'flex',
    'chat.openai.com': 'flex',
    'gemini.google.com': 'margin',
    'www.juchats.com': 'margin',
    'claude.ai': 'margin'
  };
  return strategies[hostname] || 'adaptive';
}
function setRightSpace(enable) {
  const hostname = window.location.hostname;
  const layoutStrategy = getLayoutStrategy(hostname);
  if (layoutStrategy === 'flex') {
    applyFlexLayout(enable);
  } else if (layoutStrategy === 'margin') {
    applyMarginLayout(enable);
  } else {
    applyAdaptiveLayout(enable);
  }
}
function applyFlexLayout(enable) {
  const mainContainers = [
    'main',
    '[data-testid="conversation-turn-0"]',
    '.flex-1',
    '.flex-col',
    '[data-testid="conversation-container"]',
    '.main-content',
    '.content-wrapper',
    '.chat-container',
    '.conversation-container'
  ];
  let targetElement = findBestContentContainer(mainContainers);
  if (targetElement) {
    if (enable) {
      targetElement.style.transition = 'margin-right 0.3s ease';
      targetElement.style.marginRight = SIDEBAR_WIDTH + "px";
      targetElement.style.maxWidth = `calc(100% - ${SIDEBAR_WIDTH}px)`;
    } else {
      targetElement.style.marginRight = "";
      targetElement.style.maxWidth = "";
      targetElement.style.transition = "";
    }
  } else {
    applyMarginLayout(enable);
  }
}
function isVisible(element) {
  return element && 
         element.offsetParent !== null && 
         getComputedStyle(element).display !== 'none' &&
         getComputedStyle(element).visibility !== 'hidden';
}
function findBestContentContainer(selectors) {
  for (const selector of selectors) {
    const elements = document.querySelectorAll(selector);
    for (const element of elements) {
      if (isVisible(element) && isLikelyMainContent(element)) {
        return element;
      }
    }
  }
  return smartDetectContentContainer();
}
function isLikelyMainContent(element) {
  const rect = element.getBoundingClientRect();
  const style = getComputedStyle(element);
  if (rect.width < 300 || rect.height < 200) return false;
  const textContent = element.textContent.trim();
  if (textContent.length < 50) return false;
  if (style.position === 'fixed' || style.position === 'absolute') return false;
  const hasInteractiveElements = element.querySelector('input, textarea, button, [contenteditable]');
  if (!hasInteractiveElements) return false;
  return true;
}
function smartDetectContentContainer() {
  const candidates = [];
  document.querySelectorAll('div, main, section, article').forEach(element => {
    if (isVisible(element) && element.children.length > 2) {
      const score = calculateContentScore(element);
      if (score > 0.5) {
        candidates.push({ element, score });
      }
    }
  });
  candidates.sort((a, b) => b.score - a.score);
  return candidates.length > 0 ? candidates[0].element : null;
}
function calculateContentScore(element) {
  let score = 0;
  const rect = element.getBoundingClientRect();
  const style = getComputedStyle(element);
  if (rect.width > 400 && rect.height > 300) score += 0.3;
  const centerX = rect.left + rect.width / 2;
  const viewportCenterX = window.innerWidth / 2;
  if (Math.abs(centerX - viewportCenterX) < 100) score += 0.2;
  const textLength = element.textContent.trim().length;
  if (textLength > 100) score += 0.2;
  if (textLength > 500) score += 0.1;
  const interactiveElements = element.querySelectorAll('input, textarea, button, [contenteditable]');
  if (interactiveElements.length > 0) score += 0.2;
  if (style.display.includes('flex') || style.display.includes('grid')) score += 0.1;
  return Math.min(score, 1.0);
}
function applyMarginLayout(enable) {
  const d = document.documentElement;
  const b = document.body;
  if (enable) {
    d.style.transition = 'margin-right 0.3s ease';
    d.style.marginRight = SIDEBAR_WIDTH + "px";
    if (getComputedStyle(d).overflowY === "hidden" || getComputedStyle(b).position === 'relative') {
      b && (b.style.transition = 'margin-right 0.3s ease');
      b && (b.style.marginRight = SIDEBAR_WIDTH + "px");
    }
  } else {
    d.style.marginRight = "";
    d.style.transition = "";
    b && (b.style.marginRight = "");
    b && (b.style.transition = "");
  }
}
function applyAdaptiveLayout(enable) {
  const testElement = document.createElement('div');
  testElement.style.position = 'absolute';
  testElement.style.top = '-9999px';
  testElement.style.right = '0';
  testElement.style.width = '1px';
  testElement.style.height = '1px';
  document.body.appendChild(testElement);
  const initialRight = testElement.getBoundingClientRect().right;
  if (enable) {
    document.documentElement.style.marginRight = SIDEBAR_WIDTH + "px";
  } else {
    document.documentElement.style.marginRight = "";
  }
  const finalRight = testElement.getBoundingClientRect().right;
  document.body.removeChild(testElement);
  if (Math.abs(initialRight - finalRight) > 1) {
    applyMarginLayout(enable);
  } else {
    applyFlexLayout(enable);
  }
}
function injectSiteSpecificCSS() {
  const hostname = window.location.hostname;
  let css = '';
  const commonCSS = `
    body.ai-sidebar-open { overflow-x: hidden !important; }
    .ai-sidebar-content-shift { box-sizing: border-box !important; }
    .ai-sidebar-animate { transition: margin-right 0.3s cubic-bezier(0.4, 0, 0.2, 1) !important; }
  `;
  switch(hostname) {
    case 'gemini.google.com':
      css = `
        .main-content, 
        .content-wrapper,
        [data-testid="app-content"],
        .conversation-container { transition: margin-right 0.3s ease !important; }
        .main-content { max-width: calc(100% - ${SIDEBAR_WIDTH}px) !important; }
        .conversation-container { margin-right: ${SIDEBAR_WIDTH}px !important; }
        .input-area, .prompt-container { margin-right: ${SIDEBAR_WIDTH}px !important; }
      `;
      break;
    case 'claude.ai':
      css = `
        .claude-container,
        .main-container,
        .content-area,
        .chat-container { transition: padding-right 0.3s ease !important; }
        .claude-container { padding-right: ${SIDEBAR_WIDTH}px !important; }
        .chat-container { padding-right: ${SIDEBAR_WIDTH}px !important; }
        .message-list, .conversation-content { padding-right: ${SIDEBAR_WIDTH}px !important; }
      `;
      break;
    case 'www.juchats.com':
      css = `
        .chat-container,
        .main-panel,
        .content-wrapper,
        .conversation-area { transition: margin-right 0.3s ease !important; }
        .chat-container { margin-right: ${SIDEBAR_WIDTH}px !important; }
        .message-container, .chat-content { margin-right: ${SIDEBAR_WIDTH}px !important; }
        .input-container, .message-input-area { margin-right: ${SIDEBAR_WIDTH}px !important; }
      `;
      break;
    case 'chatgpt.com':
    case 'chat.openai.com':
      css = `
        main,
        .flex-1,
        [data-testid="conversation-container"],
        .conversation-content { transition: margin-right 0.3s cubic-bezier(0.4, 0, 0.2, 1) !important; }
        main > div:first-child { margin-right: ${SIDEBAR_WIDTH}px !important; }
        .conversation-content { margin-right: ${SIDEBAR_WIDTH}px !important; }
        .prompt-textarea, .input-container { margin-right: ${SIDEBAR_WIDTH}px !important; }
      `;
      break;
    default:
      css = `
        main > div:first-child,
        .main-content,
        .content-area,
        .chat-container,
        .conversation-container { transition: margin-right 0.3s ease !important; }
        [class*="chat"], [class*="conversation"], [class*="message"] { transition: margin-right 0.3s ease !important; }
      `;
  }
  const fullCSS = commonCSS + css;
  if (fullCSS) {
    const style = document.createElement('style');
    style.id = 'ai-sidebar-site-css';
    style.textContent = fullCSS;
    document.head.appendChild(style);
  }
}
