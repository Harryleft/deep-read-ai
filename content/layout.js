function setRightSpace(enable) {
  applySimpleShift(enable);
}
function applySimpleShift(enable) {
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
function injectGlobalCSS() {
  const style = document.createElement('style');
  style.id = 'ai-sidebar-global-css';
  style.textContent = 'html, body { overflow-x: clip !important; }';
  document.head.appendChild(style);
}