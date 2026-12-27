import { buildTargetIndex, candidateTargetsForPath, estimateSpecificity } from './style-system.js';
import { copyTextToClipboard, searchTargets } from './beauty-guide.js';
import { createPreviewPluginRuntime } from './plugin-system.js';

const PREVIEW_STYLE_ID = 'cue-collage-visual-live-preview-style';
const OUTLINE_ID = 'cue-ve-live-pick-outline';
const HIGHLIGHT_ID = 'cue-ve-live-highlight-layer';
const PREVIEW_HASH = '#cue-st-preview';
const READY_TIMEOUT = 45000;
const SWIPE_BLOCK_SELECTOR = 'input, textarea, select, button, a, summary, [contenteditable=""], [contenteditable="true"], [role="slider"], [role="scrollbar"], [role="tab"], [role="tablist"], [role="checkbox"], [role="switch"], [role="radio"], [role="combobox"], [role="option"], [role="spinbutton"], [role="menuitem"]';
const LOGICAL_VIEWPORTS = {
  desktop: { width: 1365, height: 900, label: '桌面 1365×900' },
  tablet: { width: 1024, height: 768, label: '平板 1024×768' },
  mobile: { width: 390, height: 844, label: '手机 390×844' },
};

/**
 * 判断一次触摸是否应该交还给页面自己处理（表单控件、按钮、链接、滑块、可横向滚动面板），
 * 避免工作台的三页横滑手势抢走酒馆原生滑块或横向滚动区域的手势。
 */
export function swipeGestureBlocked(target, stopAt = null) {
  const element = target?.nodeType === 1 ? target : target?.parentElement;
  if (!element || typeof element.closest !== 'function') return false;
  if (element.closest(SWIPE_BLOCK_SELECTOR)) return true;
  const doc = element.ownerDocument;
  const win = doc?.defaultView;
  for (let node = element; node && node.nodeType === 1 && node !== doc?.body && node !== doc?.documentElement && node !== stopAt; node = node.parentElement) {
    const style = win?.getComputedStyle?.(node);
    if (!style) continue;
    if (/(?:^|\s)(?:pan-x|pan-left|pan-right|none)(?:\s|$)/.test(String(style.touchAction || ''))) return true;
    if ((style.overflowX === 'auto' || style.overflowX === 'scroll') && node.scrollWidth > node.clientWidth + 2) return true;
  }
  return false;
}

function sameOriginUrl(href) {
  try { return new URL(href, location.href).origin === location.origin; } catch { return false; }
}

function cssEscape(value, win) {
  const css = win?.CSS || globalThis.CSS;
  if (css?.escape) return css.escape(String(value));
  return String(value).replace(/[^a-zA-Z0-9_-]/g, (character) => `\\${character}`);
}

function selectorSegment(element, includeId, win) {
  if (includeId && element.id) return `#${cssEscape(element.id, win)}`;
  const tag = element.tagName.toLowerCase();
  const classes = [...(element.classList || [])].slice(0, 2).map((name) => `.${cssEscape(name, win)}`).join('');
  const sameTag = [...(element.parentElement?.children || [])].filter((sibling) => sibling.tagName === element.tagName);
  const position = sameTag.length > 1 ? `:nth-of-type(${sameTag.indexOf(element) + 1})` : '';
  return `${tag}${classes}${position}`;
}

function selectorPath(element, stopAt, includeIds, win) {
  const doc = element.ownerDocument;
  const segments = [];
  for (let node = element; node && node.nodeType === 1 && node !== stopAt; node = node.parentElement) {
    segments.unshift(selectorSegment(node, includeIds, win));
    if (node.id && includeIds) break;
    if (node === doc.body) break;
  }
  return segments.join(' > ');
}

function uniqueSelector(element, win) {
  return selectorPath(element, null, true, win);
}

function elementLabel(element) {
  const tag = element?.tagName?.toLowerCase() || '页面元素';
  const primary = element?.id ? `#${element.id}` : [...(element?.classList || [])].slice(0, 2).map((name) => `.${name}`).join('');
  return `${tag}${primary}`.slice(0, 100);
}

function messageScopeFor(element, win) {
  const message = element?.closest?.('.mes[is_user="true"], .mes[is_user="false"]');
  if (!message) return { selector: '', label: '' };
  const isUser = message.getAttribute('is_user') === 'true';
  const roleSelector = `.mes[is_user="${isUser ? 'true' : 'false'}"]`;
  const relative = selectorPath(element, message, false, win);
  return {
    selector: relative ? `${roleSelector} > ${relative}` : roleSelector,
    label: isUser ? '同类用户消息' : '同类角色消息',
  };
}

function isVisibleInViewport(element, win) {
  if (!element || element.nodeType !== 1 || !(element instanceof win.Element) || element.closest('[hidden]')) return false;
  const style = win.getComputedStyle(element);
  if (style.display === 'none' || style.visibility === 'hidden') return false;
  const rect = element.getBoundingClientRect();
  return rect.width > 0 && rect.height > 0
    && rect.right > 0 && rect.bottom > 0
    && rect.left < win.innerWidth && rect.top < win.innerHeight;
}

function elementFromNode(node) {
  if (!node) return null;
  if (node.nodeType === 1) return node;
  return node.parentElement || null;
}

function previewUrl() {
  const base = `${location.origin}${location.pathname}${location.search}`;
  return `${base}${PREVIEW_HASH}`;
}

/**
 * 真实酒馆整页预览：在工作台预览区里放一个同源 iframe，直接加载当前正在使用的 SillyTavern 页面本身。
 * iframe 里的顶栏、侧栏、抽屉、弹窗、页面切换都是酒馆原生行为；工作台的 CSS 只注入 iframe 内，
 * 点选、覆盖测量与 CSS 预览也都在 iframe 里进行，不修改主页面和它的 #customCSS。
 */
export function createSitePreview({ getRoot, getTargets, getCss, getPlugins, getDevice, getLayout, onChooseTarget, onSendToCode, onAskAi, onCoverage, onStatus, onReturn, onFrameSwipe, onHighlight, onPluginStatus } = {}) {
  let container = null;
  let frame = null;
  let active = false;
  let picking = false;
  let inlineMode = true;
  let ready = false;
  let lostPreview = false;
  let collapsed = true;
  let dockedSide = '';
  let quickOpen = false;
  let frameTouchStart = null;
  let loadToken = 0;
  let readyTimer = 0;
  let hovered = null;
  let pickedElement = null;
  let currentCandidates = [];
  let previewStyle = null;
  let refreshTimer = 0;
  let pointerFrame = 0;
  let pendingPointerElement = null;
  let cachedTargets = null;
  let cachedTargetIndex = null;
  let stageObserver = null;
  let highlightState = null;
  let currentSearchResults = [];
  const frameListeners = [];
  const mainListeners = [];
  const coverage = new Map();
  let pluginRuntime = null;
  let pluginRuntimeDoc = null;
  let pluginRuntimeWin = null;

  function rootElement() {
    return typeof getRoot === 'function' ? getRoot() : null;
  }

  function stageElement() {
    return rootElement()?.querySelector('[data-ve="live-stage"]') || null;
  }

  function previewWindow() {
    try { return frame?.contentWindow || null; } catch { return null; }
  }

  function previewDocument() {
    try { return frame?.contentDocument || null; } catch { return null; }
  }

  function deviceKey() {
    const device = String(typeof getDevice === 'function' ? getDevice() : 'desktop');
    const key = LOGICAL_VIEWPORTS[device] ? device : 'desktop';
    // 手机上打开工作台时默认按手机尺寸渲染真实酒馆页面，否则桌面页面会被缩到看不清。
    if (key === 'desktop' && typeof getLayout === 'function' && getLayout() === 'mobile') return 'mobile';
    return key;
  }

  function logicalViewport() {
    return { ...LOGICAL_VIEWPORTS[deviceKey()] };
  }

  function targets() {
    const current = typeof getTargets === 'function' ? getTargets() : [];
    if (current !== cachedTargets) {
      cachedTargets = current;
      cachedTargetIndex = buildTargetIndex(current);
    }
    return cachedTargets || [];
  }

  function listenMain(target, type, handler, options) {
    if (!target) return;
    target.addEventListener(type, handler, options);
    mainListeners.push(() => target.removeEventListener(type, handler, options));
  }

  function listenFrame(target, type, handler, options) {
    if (!target) return;
    target.addEventListener(type, handler, options);
    frameListeners.push({ target, type, handler, options });
  }

  function dockPart(name) {
    return container?.querySelector(`[data-live="${name}"]`) || null;
  }

  function showLoading(visible, message = '') {
    const loading = dockPart('loading');
    if (!loading) return;
    loading.hidden = !visible;
    if (message) {
      const title = loading.querySelector('[data-live="loading-title"]');
      if (title) title.textContent = message;
    }
  }

  function layout() {
    if (!container || !frame || !container.parentElement) return;
    const rect = container.parentElement.getBoundingClientRect();
    const stageWidth = Math.max(160, Math.round(rect.width));
    const stageHeight = Math.max(160, Math.round(rect.height));
    const logical = logicalViewport();
    const scale = Math.min(stageWidth / logical.width, stageHeight / logical.height);
    const scaledWidth = Math.round(logical.width * scale);
    const scaledHeight = Math.round(logical.height * scale);
    frame.style.width = `${logical.width}px`;
    frame.style.height = `${logical.height}px`;
    frame.style.left = `${Math.max(0, Math.round((stageWidth - scaledWidth) / 2))}px`;
    frame.style.top = `${Math.max(0, Math.round((stageHeight - scaledHeight) / 2))}px`;
    frame.style.transform = `scale(${scale})`;
    container.dataset.device = deviceKey();
    container.dataset.scale = scale.toFixed(3);
    const viewport = dockPart('viewport');
    if (viewport) viewport.textContent = `${logical.label} · 缩放 ${Math.round(scale * 100)}%`;
    const quickViewport = dockPart('quick-viewport');
    if (quickViewport) quickViewport.textContent = `${logical.label} · ${Math.round(scale * 100)}%`;
  }

  function refreshLayout() {
    layout();
  }

  function ensureFrame() {
    const stage = stageElement();
    if (!stage) return false;
    if (container && container.isConnected && container.parentElement === stage && frame) return true;
    teardownFrame();
    container = document.createElement('div');
    container.className = 'cue-ve-live-page';
    container.dataset.ve = 'live-page';
    container.innerHTML = `
      <iframe id="cue-ve-live-frame" class="cue-ve-live-frame" title="真实 SillyTavern 页面预览（可原生跳转）" src="about:blank" allow="clipboard-read; clipboard-write; fullscreen"></iframe>
      <div class="cue-ve-live-loading" data-live="loading" role="status" aria-live="polite">
        <strong data-live="loading-title">正在加载真实 SillyTavern 页面…</strong>
        <small>预览区加载的就是你正在使用的酒馆本身，通常需要 3～6 秒。加载好后可以像平常一样点顶栏图标打开角色、世界书、扩展、设置等页面，美化样式会直接在这些真实页面上预览。</small>
      </div>
      <div class="cue-ve-live-quick" data-live="quick" role="group" aria-label="预览快捷操作">
        <div class="cue-ve-live-quick-panel" data-live="quick-panel" hidden>
          <span data-live="quick-viewport">桌面 1365×900</span>
          <button type="button" data-live-action="reload">重新载入预览</button>
        </div>
        <button type="button" class="cue-ve-live-quick-toggle" data-live-action="toggle-quick" aria-expanded="false" aria-label="展开预览工具（重新载入预览）">预览工具</button>
      </div>
      <div class="cue-ve-live-dock" data-live="dock" role="region" aria-label="真实酒馆预览控件" hidden>
        <button type="button" class="cue-ve-live-edge-handle" data-live-action="expand-dock" hidden aria-label="展开真实酒馆预览控件">预览</button>
        <div class="cue-ve-live-dock-top">
          <span class="cue-ve-live-dock-grip" data-live="dock-handle" aria-hidden="true" title="按住拖动到屏幕左/右边缘，松手折叠成贴边小把手">⋮⋮</span>
          <strong>真实酒馆预览 · 可原生跳转</strong>
          <span data-live="viewport">桌面 1365×900</span>
          <button type="button" data-live-action="collapse">展开</button>
        </div>
        <div class="cue-ve-live-dock-body">
          <p class="cue-ve-live-dock-note" data-live="note">预览里可以像平常一样切换酒馆页面。点“点选页面区域”后，再点预览里要编辑的真实元素。</p>
          <div class="cue-ve-live-search" role="search">
            <label for="cue-ve-live-search-input">在预览里找位置：名称、类名或序号</label>
            <div class="cue-ve-live-search-row">
              <input id="cue-ve-live-search-input" type="search" data-live="preview-search" placeholder="例如：聊天气泡、.mes_text、#123" autocomplete="off">
              <button type="button" data-live-action="preview-search">查找</button>
            </div>
            <div class="cue-ve-live-search-results" data-live="preview-search-results" aria-live="polite"></div>
          </div>
          <div class="cue-ve-live-dock-actions">
            <button type="button" class="cue-ve-live-primary" data-live-action="return" hidden>返回工作台</button>
            <button type="button" data-live-action="pick" aria-pressed="false">点选页面区域</button>
            <button type="button" data-live-action="refresh">刷新本页命中</button>
            <button type="button" data-live-action="reload">重新载入预览</button>
          </div>
          <section class="cue-ve-live-selection" data-live="selection" hidden aria-label="已选页面节点">
            <div class="cue-ve-live-selection-title"><span data-live="selected-label">已选页面元素</span><small>可继续换层级</small></div>
            <code data-live="selected-path"></code>
            <div class="cue-ve-live-nav" aria-label="切换到页面层级">
              <button type="button" data-live-navigate="parent">上一级</button>
              <button type="button" data-live-navigate="previous">前一个同层</button>
              <button type="button" data-live-navigate="next">后一个同层</button>
              <button type="button" class="cue-ve-live-primary" data-live-use-current>就选此处</button>
            </div>
            <div class="cue-ve-live-send" aria-label="把选中的类名送到代码区">
              <button type="button" class="cue-ve-live-primary" data-live-send-code>类名发到代码区</button>
              <button type="button" data-live-copy-selector>复制选择器</button>
              <button type="button" data-live-ask-ai>问 AI 这个位置</button>
            </div>
            <div class="cue-ve-live-choices" data-live="choices" aria-label="这个位置对应的整理区域"></div>
          </section>
          <small class="cue-ve-live-count" data-live="count">页面加载中…</small>
        </div>
      </div>`;
    stage.appendChild(container);
    frame = container.querySelector('iframe');
    frame.addEventListener('load', handleFrameLoad);
    container.addEventListener('click', handleDockClick);
    container.addEventListener('keydown', handleDockKeydown);
    container.addEventListener('pointerdown', handleDockPointerDown);
    if (typeof ResizeObserver === 'function') {
      stageObserver?.disconnect();
      stageObserver = new ResizeObserver(() => layout());
      stageObserver.observe(stage);
    }
    loadToken += 1;
    ready = false;
    lostPreview = false;
    frame.src = previewUrl();
    syncDockVisibility();
    layout();
    return true;
  }

  function teardownFrame() {
    highlightState = null;
    if (typeof onHighlight === 'function') onHighlight(null);
    try { pluginRuntime?.dispose(); } catch { /* 预览 iframe 已经销毁时忽略清理失败 */ }
    pluginRuntime = null;
    pluginRuntimeDoc = null;
    pluginRuntimeWin = null;
    for (const entry of frameListeners.splice(0)) {
      try { entry.target.removeEventListener(entry.type, entry.handler, entry.options); } catch { /* iframe 可能已被移除。 */ }
    }
    window.clearInterval(readyTimer);
    readyTimer = 0;
    frame?.removeEventListener('load', handleFrameLoad);
    container?.remove();
    container = null;
    frame = null;
    previewStyle = null;
    ready = false;
    lostPreview = false;
    hovered = null;
    pickedElement = null;
    currentCandidates = [];
  }

  function handleFrameLoad() {
    if (!active || !frame) return;
    highlightState = null;
    if (typeof onHighlight === 'function') onHighlight(null);
    let win = null;
    let doc = null;
    let href = '';
    try {
      win = frame.contentWindow;
      doc = frame.contentDocument;
      href = doc ? String(doc.location?.href || '') : '';
    } catch { win = null; doc = null; }
    if (!win || !doc) {
      if (!lostPreview) markPreviewLost('预览跳转到了酒馆以外的页面，美化预览已暂停。点“重新载入预览”回到真实 SillyTavern 页面。');
      return;
    }
    if (!href || href === 'about:blank') return;
    if (!sameOriginUrl(href)) {
      if (!lostPreview) markPreviewLost('预览跳转到了酒馆以外的页面，美化预览已暂停。点“重新载入预览”回到真实 SillyTavern 页面。');
      return;
    }
    if (lostPreview) {
      lostPreview = false;
      container?.classList.remove('is-lost');
    }
    bindFrameDocument(win, doc);
    watchFrameReady(win, doc);
  }

  function markPreviewLost(message) {
    ready = false;
    lostPreview = true;
    collapsed = false;
    quickOpen = true;
    frameTouchStart = null;
    window.clearInterval(readyTimer);
    readyTimer = 0;
    loadToken += 1;
    for (const entry of frameListeners.splice(0)) {
      try { entry.target.removeEventListener(entry.type, entry.handler, entry.options); } catch { /* 外部页面无法再监听。 */ }
    }
    showLoading(true, message);
    const count = dockPart('count');
    if (count) count.textContent = '预览已离开真实酒馆页面';
    container?.classList.add('is-lost');
    syncDockVisibility();
    if (typeof onStatus === 'function') onStatus('预览跳转到了酒馆以外的页面，已暂停美化预览；点预览上的“重新载入预览”即可回到真实 SillyTavern 页面。');
  }

  function handleFrameTouchStart(event) {
    frameTouchStart = null;
    if (event.touches?.length !== 1) return;
    if (swipeGestureBlocked(event.target)) return;
    const touch = event.touches[0];
    frameTouchStart = { x: touch.clientX, y: touch.clientY };
  }
  function handleFrameTouchMove(event) {
    if (!frameTouchStart) return;
    const touch = event.touches && event.touches[0];
    if (!touch) { frameTouchStart = null; return; }
    const dx = touch.clientX - frameTouchStart.x;
    const dy = touch.clientY - frameTouchStart.y;
    if (Math.abs(dx) >= 14 && Math.abs(dx) > Math.abs(dy) * 1.2 && event.cancelable) event.preventDefault();
  }
  function handleFrameTouchEnd(event) {
    const start = frameTouchStart;
    frameTouchStart = null;
    const touch = event.changedTouches && event.changedTouches[0];
    if (!start || !touch || typeof onFrameSwipe !== 'function') return;
    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    if (Math.abs(dx) < 56 || Math.abs(dx) <= Math.abs(dy) * 1.25) return;
    onFrameSwipe(dx);
  }
  function bindFrameDocument(win, doc) {
    frameTouchStart = null;
    for (const entry of frameListeners.splice(0)) {
      try { entry.target.removeEventListener(entry.type, entry.handler, entry.options); } catch { /* 旧文档已失效。 */ }
    }
    listenFrame(doc, 'pointermove', handleFramePointerMove, true);
    listenFrame(doc, 'click', handleFramePickClick, true);
    listenFrame(doc, 'click', handleFrameExternalLinkClick, true);
    listenFrame(doc, 'keydown', handleFrameKeydown, true);
    listenFrame(doc, 'click', handleFramePageClick, false);
    listenFrame(doc, 'touchstart', handleFrameTouchStart, { passive: true, capture: true });
    listenFrame(doc, 'touchmove', handleFrameTouchMove, { passive: false, capture: true });
    listenFrame(doc, 'touchend', handleFrameTouchEnd, { passive: true, capture: true });
    listenFrame(doc, 'touchcancel', () => { frameTouchStart = null; }, { passive: true, capture: true });
    listenFrame(win, 'scroll', handleFrameScroll, { passive: true });
  }

  function watchFrameReady(win, doc) {
    loadToken += 1;
    const token = loadToken;
    window.clearInterval(readyTimer);
    ready = false;
    showLoading(true, '正在加载真实 SillyTavern 页面…');
    const startedAt = Date.now();
    const check = () => {
      if (!active || token !== loadToken || !frame) { window.clearInterval(readyTimer); return; }
      let isReady = false;
      try {
        isReady = doc.readyState === 'complete'
          && !doc.getElementById('preloader')
          && !!doc.querySelector('#top-settings-holder')
          && !!doc.querySelector('#chat');
      } catch { isReady = false; }
      if (!isReady) {
        if (Date.now() - startedAt > READY_TIMEOUT) {
          window.clearInterval(readyTimer);
          showLoading(true, '预览页面加载时间较长，可以点预览角落的“重新载入预览”再试一次。');
          syncDockVisibility();
        }
        return;
      }
      window.clearInterval(readyTimer);
      window.setTimeout(() => {
        if (!active || token !== loadToken || !frame) return;
        markFrameReady(win, doc);
      }, 600);
    };
    readyTimer = window.setInterval(check, 250);
    check();
  }

  function markFrameReady(win, doc) {
    ready = true;
    showLoading(false);
    updateStyle();
    measureCoverage();
    if (typeof onStatus === 'function') {
      onStatus(inlineMode
        ? '预览区已加载真实酒馆页面：可以像平常一样点预览里的顶栏图标打开角色、世界书、扩展等页面，CSS 改动会在这些真实页面即时预览。'
        : '整页专注预览已开启：预览区是真实酒馆页面，可原生跳转；点右下角“返回工作台”回到编辑。');
    }
    syncDockVisibility();
  }

  function updateStyle() {
    if (!active) return;
    const doc = previewDocument();
    if (!doc?.head) return;
    if (!previewStyle || previewStyle.ownerDocument !== doc || !previewStyle.isConnected) {
      previewStyle = doc.getElementById(PREVIEW_STYLE_ID) || doc.createElement('style');
      previewStyle.id = PREVIEW_STYLE_ID;
      previewStyle.dataset.owner = 'cue-collage-styler-preview';
      doc.head.appendChild(previewStyle);
    }
    previewStyle.textContent = typeof getCss === 'function' ? getCss() : '';
    syncPlugins(doc);
  }
  function syncPlugins(doc) {
    const win = doc?.defaultView;
    if (!doc || !win) return;
    if (!pluginRuntime || pluginRuntimeDoc !== doc || pluginRuntimeWin !== win) {
      try { pluginRuntime?.dispose(); } catch { /* 旧文档已不可访问时忽略 */ }
      pluginRuntime = createPreviewPluginRuntime(win, doc, { onStatus: (status) => { if (typeof onPluginStatus === 'function') onPluginStatus(status); } });
      pluginRuntimeDoc = doc;
      pluginRuntimeWin = win;
    }
    pluginRuntime.sync(typeof getPlugins === 'function' ? getPlugins() : []);
  }
  function refreshPlugins() {
    if (!active) return;
    const doc = previewDocument();
    if (doc) syncPlugins(doc);
  }

  function showOutline(element) {
    hovered = element || null;
    const doc = previewDocument();
    const win = previewWindow();
    if (!doc || !win) return;
    let outline = doc.getElementById(OUTLINE_ID);
    if (!outline) {
      outline = doc.createElement('div');
      outline.id = OUTLINE_ID;
      outline.setAttribute('aria-hidden', 'true');
      outline.style.cssText = 'position:fixed;display:none;z-index:2147483647;box-sizing:border-box;pointer-events:none;border:2px solid #3fb6ff;border-radius:4px;background:rgba(63,182,255,.1);box-shadow:0 0 0 99999px rgba(0,0,0,.035);';
      (doc.documentElement || doc.body)?.appendChild(outline);
    }
    if (!hovered || !hovered.isConnected) { outline.style.display = 'none'; return; }
    const rect = hovered.getBoundingClientRect();
    if (!rect.width || !rect.height) { outline.style.display = 'none'; return; }
    const left = Math.max(0, rect.left);
    const top = Math.max(0, rect.top);
    Object.assign(outline.style, {
      display: 'block',
      left: `${left}px`,
      top: `${top}px`,
      width: `${Math.max(0, Math.min(win.innerWidth - left, rect.width))}px`,
      height: `${Math.max(0, Math.min(win.innerHeight - top, rect.height))}px`,
    });
  }

  function hasLayoutBox(element, win) {
    if (!element || element.nodeType !== 1 || !(element instanceof win.Element) || element.closest('[hidden]')) return false;
    const style = win.getComputedStyle(element);
    if (style.display === 'none' || style.visibility === 'hidden' || style.visibility === 'collapse') return false;
    const rect = element.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0;
  }
  // 伪元素、滚动条和悬停态不能直接 querySelectorAll；高亮时退回宿主元素，避免直接报错。
  function highlightQuerySelector(selector) {
    return String(selector || '')
      .replace(/::?(?:before|after|first-line|first-letter|selection|placeholder|marker)\b/gi, '')
      .replace(/::-webkit-[a-z-]+(?:\([^)]*\))?/gi, '')
      .replace(/:(?:hover|focus|focus-visible|focus-within|active|visited|link|target)\b/gi, '')
      .replace(/\s+/g, ' ')
      .trim();
  }
  function highlightMatches(doc, win, selector) {
    const raw = String(selector || '').trim();
    if (!raw) return { elements: [], selector: '', error: false };
    const candidates = [raw, highlightQuerySelector(raw)].filter((value, index, list) => value && list.indexOf(value) === index);
    let firstError = false;
    for (const candidate of candidates) {
      try {
        const elements = [...doc.querySelectorAll(candidate)];
        if (elements.length || candidate === raw) return { elements, selector: candidate, error: false };
      } catch { firstError = true; }
    }
    return { elements: [], selector: raw, error: firstError };
  }
  function highlightLayer(doc, create = true) {
    if (!doc) return null;
    let layer = doc.getElementById(HIGHLIGHT_ID);
    if (layer || !create) return layer;
    layer = doc.createElement('div');
    layer.id = HIGHLIGHT_ID;
    layer.setAttribute('aria-hidden', 'true');
    layer.dataset.owner = 'cue-collage-styler-preview';
    layer.style.cssText = 'position:fixed;inset:0;z-index:2147483646;pointer-events:none;overflow:hidden;';
    (doc.documentElement || doc.body)?.appendChild(layer);
    return layer;
  }
  function clearHighlight({ notify = false } = {}) {
    const had = !!highlightState;
    highlightState = null;
    if (had && typeof onHighlight === 'function') onHighlight(null);
    const doc = previewDocument();
    doc?.getElementById(HIGHLIGHT_ID)?.remove();
    if (notify && had && typeof onStatus === 'function') onStatus('已取消预览高亮。');
    return { active: false, total: 0, shown: 0, index: 0, selector: '', label: '', message: '已取消高亮。' };
  }
  function updateHighlightOverlay() {
    const state = highlightState;
    if (!state) return;
    const doc = previewDocument();
    const win = previewWindow();
    if (!doc || !win || !ready) return;
    if (!state.elements.some((element) => element.isConnected)) {
      clearHighlight();
      return;
    }
    const layer = highlightLayer(doc, true);
    if (!layer) return;
    layer.replaceChildren();
    const visibleElements = state.elements.filter((element) => hasLayoutBox(element, win));
    state.shown = visibleElements.length;
    const activeElement = visibleElements[state.index] || visibleElements[0] || null;
    state.elements.forEach((element) => {
      if (!hasLayoutBox(element, win)) return;
      const rect = element.getBoundingClientRect();
      if (rect.right < -2 || rect.bottom < -2 || rect.left > win.innerWidth + 2 || rect.top > win.innerHeight + 2) return;
      const active = element === activeElement;
      const box = doc.createElement('div');
      box.dataset.cueHighlightBox = 'true';
      box.style.cssText = [
        'position:fixed',
        'box-sizing:border-box',
        'pointer-events:none',
        'border-radius:5px',
        `left:${Math.round(rect.left)}px`,
        `top:${Math.round(rect.top)}px`,
        `width:${Math.max(0, Math.round(rect.width))}px`,
        `height:${Math.max(0, Math.round(rect.height))}px`,
        `border:${active ? 4 : 2}px solid ${active ? '#ff7a00' : '#ffc247'}`,
        `background:${active ? 'rgba(255, 122, 0, 0.22)' : 'rgba(255, 194, 71, 0.12)'}`,
        `box-shadow:0 0 0 1px rgba(0, 0, 0, 0.45), ${active ? '0 0 0 9999px rgba(0, 0, 0, 0.03)' : 'none'}`,
        'z-index:1',
      ].join(';');
      if (active) {
        const badge = doc.createElement('span');
        const number = visibleElements.indexOf(element) + 1;
        badge.textContent = `${number}/${visibleElements.length}${state.label ? ` · ${state.label}` : ''}`.slice(0, 70);
        badge.style.cssText = [
          'position:absolute',
          'left:-2px',
          'top:-2px',
          'transform:translateY(-100%)',
          'max-width:min(320px, 80vw)',
          'overflow:hidden',
          'text-overflow:ellipsis',
          'white-space:nowrap',
          'padding:2px 7px',
          'border-radius:6px 6px 6px 0',
          'background:#ff7a00',
          'color:#1d1204',
          'font:700 12px/1.5 system-ui, sans-serif',
          'box-shadow:0 2px 8px rgba(0,0,0,.35)',
        ].join(';');
        box.appendChild(badge);
      }
      layer.appendChild(box);
    });
  }
  function highlightSelector(selector, { index = 0, label = '' } = {}) {
    const raw = String(selector || '').trim();
    if (!raw) return { active: false, total: 0, shown: 0, index: 0, selector: '', label, message: '没有可高亮的选择器。' };
    if (!active || !ready) {
      return { active: false, total: 0, shown: 0, index: 0, selector: raw, label, ready: false, message: '真实预览还在加载；等页面显示出来后再点一次。' };
    }
    const doc = previewDocument();
    const win = previewWindow();
    if (!doc || !win) return { active: false, total: 0, shown: 0, index: 0, selector: raw, label, message: '真实预览不可用；点“重新载入预览”后再试。' };
    const result = highlightMatches(doc, win, raw);
    if (!result.elements.length) {
      clearHighlight();
      return {
        active: false,
        total: 0,
        shown: 0,
        index: 0,
        selector: raw,
        usedSelector: result.selector,
        label,
        error: result.error,
        message: result.error
          ? '这个选择器的写法在当前浏览器里无法直接查询（可能是特殊伪元素）；可以打开对应面板后用“点选当前页面区域”确认。'
          : '当前预览里没找到它，可能要先打开某个面板，或这个类名在当前酒馆版本里没有出现。',
      };
    }
    const visible = result.elements.filter((element) => hasLayoutBox(element, win));
    if (!visible.length) {
      clearHighlight();
      return {
        active: false,
        total: result.elements.length,
        shown: 0,
        index: 0,
        selector: raw,
        usedSelector: result.selector,
        label,
        message: `匹配到 ${result.elements.length} 处，但它们现在都被隐藏或还没显示；先打开对应面板再点一次。`,
      };
    }
    const start = ((Number(index) || 0) % visible.length + visible.length) % visible.length;
    highlightState = { selector: raw, usedSelector: result.selector, label, elements: result.elements, index: start };
    const activeElement = visible[start];
    try { activeElement.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'smooth' }); } catch { /* 旧浏览器可能不支持 smooth。 */ }
    updateHighlightOverlay();
    const state = highlightState;
    window.setTimeout(() => { if (highlightState === state) updateHighlightOverlay(); }, 360);
    const total = result.elements.length;
    return {
      active: true,
      total,
      shown: visible.length,
      index: start,
      selector: raw,
      usedSelector: result.selector,
      label,
      message: total > 1
        ? `共 ${total} 处，已高亮全部（当前第 ${start + 1} 处${visible.length < total ? `，其中 ${visible.length} 处当前显示` : ''}）。`
        : `已高亮 1 处${visible.length < total ? `（另有 ${total - visible.length} 处当前隐藏）` : ''}。`,
    };
  }
  function highlightNext() {
    if (!highlightState) return { active: false, total: 0, shown: 0, index: 0, selector: '', label: '', message: '当前没有正在高亮的类名。' };
    const doc = previewDocument();
    const win = previewWindow();
    if (!doc || !win || !ready) return { active: false, total: 0, shown: 0, index: 0, selector: highlightState.selector, label: highlightState.label, message: '真实预览还在加载。' };
    const visible = highlightState.elements.filter((element) => hasLayoutBox(element, win));
    if (!visible.length) return highlightSelector(highlightState.selector, { index: 0, label: highlightState.label });
    const next = (highlightState.index + 1) % visible.length;
    highlightState.index = next;
    try { visible[next].scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'smooth' }); } catch { /* 忽略旧浏览器。 */ }
    updateHighlightOverlay();
    const state = highlightState;
    window.setTimeout(() => { if (highlightState === state) updateHighlightOverlay(); }, 360);
    const total = state.elements.length;
    return {
      active: true,
      total,
      shown: visible.length,
      index: next,
      selector: state.selector,
      usedSelector: state.usedSelector,
      label: state.label,
      message: `共 ${total} 处，已高亮全部（当前第 ${next + 1} 处${visible.length < total ? `，其中 ${visible.length} 处当前显示` : ''}）。`,
    };
  }
  function getHighlightState() {
    if (!highlightState) return null;
    return { selector: highlightState.selector, label: highlightState.label, index: highlightState.index, total: highlightState.elements.length, shown: highlightState.shown || 0 };
  }
  function candidatesFor(element) {
    const doc = element.ownerDocument;
    const win = doc.defaultView;
    const path = [];
    for (let node = element; node && node.nodeType === 1; node = node.parentElement) {
      path.push(node);
      if (node === doc.documentElement) break;
    }
    const found = new Map();
    const possibleTargets = candidateTargetsForPath(path, cachedTargetIndex || buildTargetIndex(targets()));
    for (let depth = 0; depth < path.length; depth += 1) {
      const node = path[depth];
      for (const target of possibleTargets) {
        if (found.has(target.id)) continue;
        try {
          if (node.matches(target.selector)) found.set(target.id, { target, element: node, depth });
        } catch { /* 非标准或伪元素选择器不能作为直接点选项。 */ }
      }
    }
    return [...found.values()].sort((a, b) => a.depth - b.depth
      || estimateSpecificity(b.target.selector).score - estimateSpecificity(a.target.selector).score
      || b.target.selector.length - a.target.selector.length);
  }

  function syncDockVisibility() {
    const dock = dockPart('dock');
    if (!dock) return;
    // 真实预览底部条始终以紧凑条或展开条显示；拖到左/右边缘后折叠成贴边小把手，点一下再展开。
    dock.hidden = false;
    dock.classList.toggle('is-collapsed', collapsed);
    dock.classList.toggle('is-docked-left', dockedSide === 'left');
    dock.classList.toggle('is-docked-right', dockedSide === 'right');
    const quick = dockPart('quick');
    if (quick) quick.hidden = true;
    const quickPanel = dockPart('quick-panel');
    if (quickPanel) quickPanel.hidden = !quickOpen;
    const quickToggle = container?.querySelector('[data-live-action="toggle-quick"]');
    if (quickToggle) {
      quickToggle.setAttribute('aria-expanded', String(quickOpen));
      quickToggle.textContent = quickOpen ? '收起预览工具' : '预览工具';
    }
    const returnButton = dock.querySelector('[data-live-action="return"]');
    if (returnButton) returnButton.hidden = inlineMode;
    const collapseButton = dock.querySelector('[data-live-action="collapse"]');
    if (collapseButton) {
      collapseButton.hidden = false;
      collapseButton.textContent = collapsed ? '展开' : '收起';
    }
    const edgeHandle = dock.querySelector('[data-live-action="expand-dock"]');
    if (edgeHandle) edgeHandle.hidden = !collapsed || !dockedSide;
  }

  function handleDockPointerDown(event) {
    const dock = dockPart('dock');
    if (!dock || dock.hidden || event.button !== 0) return;
    if (event.target.closest('button, a, input, select, textarea')) return;
    if (!event.target.closest('.cue-ve-live-dock-top')) return;
    const stage = container?.parentElement;
    if (!stage) return;
    const stageRect = stage.getBoundingClientRect();
    const dockRect = dock.getBoundingClientRect();
    const start = { x: event.clientX, y: event.clientY };
    let dx = 0;
    let dy = 0;
    let moved = false;
    try { dock.setPointerCapture(event.pointerId); } catch { /* 某些浏览器不支持指针捕获。 */ }
    dock.classList.add('is-dragging');
    event.preventDefault();
    const move = (moveEvent) => {
      if (moveEvent.pointerId !== event.pointerId) return;
      dx = moveEvent.clientX - start.x;
      dy = moveEvent.clientY - start.y;
      if (Math.abs(dx) > 4 || Math.abs(dy) > 4) moved = true;
      const minDx = stageRect.left + 4 - dockRect.left;
      const maxDx = stageRect.right - 4 - dockRect.right;
      const minDy = stageRect.top + 4 - dockRect.top;
      const maxDy = stageRect.bottom - 4 - dockRect.bottom;
      const clampedX = Math.max(minDx, Math.min(maxDx, dx));
      const clampedY = Math.max(minDy, Math.min(maxDy, dy));
      dock.style.transform = `translate(${Math.round(clampedX)}px, ${Math.round(clampedY)}px)`;
    };
    const finish = (upEvent) => {
      if (upEvent.pointerId !== event.pointerId) return;
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', finish);
      window.removeEventListener('pointercancel', finish);
      const finalRect = dock.getBoundingClientRect();
      dock.classList.remove('is-dragging');
      dock.style.transform = '';
      if (moved) {
        const stageCenter = stageRect.left + stageRect.width / 2;
        const finalCenter = finalRect.left + finalRect.width / 2;
        const side = finalCenter < stageCenter ? 'left' : 'right';
        const nearEdge = side === 'left'
          ? finalRect.left - stageRect.left < 72
          : stageRect.right - finalRect.right < 72;
        if (Math.abs(dx) > 64 || nearEdge) {
          collapsed = true;
          dockedSide = side;
        }
      }
      syncDockVisibility();
    };
    window.addEventListener('pointermove', move, { passive: false });
    window.addEventListener('pointerup', finish);
    window.addEventListener('pointercancel', finish);
  }

  function handleFramePointerMove(event) {
    if (!active || !picking) return;
    pendingPointerElement = elementFromNode(event.target);
    if (pointerFrame) return;
    pointerFrame = window.requestAnimationFrame(() => {
      pointerFrame = 0;
      if (!active || !picking) return;
      const element = pendingPointerElement;
      pendingPointerElement = null;
      showOutline(element);
    });
  }

  function handleFramePickClick(event) {
    if (!active || !picking) return;
    const element = elementFromNode(event.target);
    if (!element) return;
    event.preventDefault();
    event.stopPropagation();
    event.stopImmediatePropagation();
    setPicking(false, { preserveSelection: true });
    renderSelection(element);
  }

  function handleFrameExternalLinkClick(event) {
    if (!active || picking) return;
    const link = elementFromNode(event.target)?.closest?.('a[href]');
    if (!link) return;
    const target = String(link.getAttribute('target') || '').trim().toLowerCase();
    if (target && target !== '_self') return;
    const raw = String(link.getAttribute('href') || '').trim();
    if (!raw || raw.startsWith('#')) return;
    let url = null;
    try { url = new URL(raw, link.ownerDocument?.location?.href || location.href); } catch { return; }
    if (url.origin === location.origin) return;
    event.preventDefault();
    event.stopPropagation();
    event.stopImmediatePropagation();
    if (typeof onStatus === 'function') onStatus('预览里的外部链接不会在当前预览里打开，避免预览离开真实酒馆页面；需要时点“重新载入预览”即可重置。');
  }

  function handleFrameKeydown(event) {
    if (!active || event.key !== 'Escape') return;
    if (picking) {
      event.preventDefault();
      event.stopImmediatePropagation();
      setPicking(false);
      return;
    }
    if (!inlineMode) {
      event.preventDefault();
      event.stopImmediatePropagation();
      returnToWorkbench();
    }
  }

  function handleFramePageClick() {
    if (!active || picking) return;
    window.clearTimeout(refreshTimer);
    refreshTimer = window.setTimeout(() => {
      if (!active) return;
      updateStyle();
      measureCoverage();
    }, 700);
  }

  function handleFrameScroll() {
    if (picking && hovered) showOutline(hovered);
    if (highlightState) updateHighlightOverlay();
  }

  function renderSelection(element) {
    pickedElement = element;
    collapsed = false;
    dockedSide = '';
    const win = element.ownerDocument.defaultView;
    currentCandidates = candidatesFor(element).slice(0, 12);
    const directTarget = currentCandidates.find((candidate) => candidate.element === element)?.target || null;
    showOutline(element);
    const panel = dockPart('selection');
    if (!panel) return;
    panel.hidden = false;
    const label = dockPart('selected-label');
    const path = dockPart('selected-path');
    if (label) label.textContent = `已选：${directTarget ? `${directTarget.serialLabel || ''} ${directTarget.label}`.trim() : `未收录 · ${elementLabel(element)}`}`;
    if (path) path.textContent = uniqueSelector(element, win);
    const doc = element.ownerDocument;
    const parentButton = container.querySelector('[data-live-navigate="parent"]');
    const previousButton = container.querySelector('[data-live-navigate="previous"]');
    const nextButton = container.querySelector('[data-live-navigate="next"]');
    if (parentButton) parentButton.disabled = !element.parentElement || element.parentElement === doc.documentElement;
    if (previousButton) previousButton.disabled = !element.previousElementSibling;
    if (nextButton) nextButton.disabled = !element.nextElementSibling;
    const list = dockPart('choices');
    list?.replaceChildren();
    if (list && !currentCandidates.length) {
      const empty = document.createElement('p');
      empty.className = 'cue-ve-live-dock-note';
      empty.textContent = '没有对应的整理目录项；“就选此处”仍可为这个页面元素单独建立样式。';
      list.append(empty);
    } else if (list) {
      currentCandidates.forEach((candidate, index) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'cue-ve-live-choice';
        button.dataset.candidateIndex = String(index);
        const name = document.createElement('span');
        const serial = candidate.target.serialLabel || '';
        name.textContent = `${serial} ${candidate.target.label}`.trim();
        const selector = document.createElement('small');
        selector.textContent = candidate.target.selector;
        selector.title = candidate.target.selector;
        button.append(name, selector);
        list.append(button);
      });
    }
    const note = dockPart('note');
    if (note) note.textContent = '已选位置带有序号；可选“就选此处”，或点下面的目录项、切到父级/前后同层。序号只用来找位置，不会写进 CSS。';
    syncDockVisibility();
  }

  function navigatePickedElement(direction) {
    if (!pickedElement) return;
    const doc = pickedElement.ownerDocument;
    const next = direction === 'parent' ? pickedElement.parentElement
      : direction === 'previous' ? pickedElement.previousElementSibling
        : direction === 'next' ? pickedElement.nextElementSibling : null;
    if (next && next.nodeType === 1 && next !== doc.documentElement) renderSelection(next);
  }

  function chooseCandidate(index) {
    const candidate = currentCandidates[index];
    if (!candidate) return;
    const win = candidate.element.ownerDocument.defaultView;
    const scope = messageScopeFor(candidate.element, win);
    if (typeof onChooseTarget === 'function') onChooseTarget(candidate.target.id, {
      selector: candidate.target.selector,
      liveSelector: uniqueSelector(candidate.element, win),
      sameRoleSelector: scope.selector,
      sameRoleLabel: scope.label,
      nodeLabel: elementLabel(candidate.element),
    });
  }

  function chooseCurrentElement() {
    if (!pickedElement) return;
    const win = pickedElement.ownerDocument.defaultView;
    const direct = currentCandidates.find((candidate) => candidate.element === pickedElement);
    const scope = messageScopeFor(pickedElement, win);
    const selector = direct?.target.selector || uniqueSelector(pickedElement, win);
    if (typeof onChooseTarget === 'function') onChooseTarget(direct?.target.id || '', {
      selector,
      liveSelector: uniqueSelector(pickedElement, win),
      sameRoleSelector: scope.selector,
      sameRoleLabel: scope.label,
      nodeLabel: elementLabel(pickedElement),
    });
  }

  function selectionPayload(element) {
    const win = element.ownerDocument.defaultView;
    const direct = currentCandidates.find((candidate) => candidate.element === element);
    const scope = messageScopeFor(element, win);
    return {
      selector: direct?.target.selector || uniqueSelector(element, win),
      liveSelector: uniqueSelector(element, win),
      targetId: direct?.target.id || '',
      targetLabel: direct?.target.label || '',
      serial: direct?.target.serial || 0,
      serialLabel: direct?.target.serialLabel || '',
      nodeLabel: elementLabel(element),
      classes: [...(element.classList || [])].slice(0, 16),
      elementId: element.id || '',
      tag: String(element.tagName || '').toLowerCase(),
      sameRoleSelector: scope.selector,
      sameRoleLabel: scope.label,
    };
  }

  function previewSearchRun() {
    const input = dockPart('preview-search');
    const results = dockPart('preview-search-results');
    if (!input || !results) return;
    const query = String(input.value || '').trim();
    results.replaceChildren();
    currentSearchResults = [];
    if (!query) {
      const hint = document.createElement('p');
      hint.className = 'cue-ve-live-search-hint';
      hint.textContent = '输入白话名称、类名或序号（例如：聊天气泡、.mes_text、#123）。';
      results.append(hint);
      return;
    }
    const found = searchTargets(targets(), query, 8);
    currentSearchResults = found;
    if (!found.length) {
      const empty = document.createElement('p');
      empty.className = 'cue-ve-live-search-hint';
      empty.textContent = `没有找到「${query}」。可以换个白话词、直接填类名，或填目录里的序号（如 123 或 #123）。`;
      results.append(empty);
      return;
    }
    found.forEach((target, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'cue-ve-live-search-result';
      button.dataset.searchIndex = String(index);
      const name = document.createElement('span');
      name.textContent = `${target.serialLabel || ''} ${target.label}`.trim();
      const selector = document.createElement('small');
      selector.textContent = target.selector;
      button.append(name, selector);
      results.append(button);
    });
  }

  function locateSearchResult(index) {
    const target = currentSearchResults[index];
    if (!target) return;
    const doc = previewDocument();
    const win = previewWindow();
    const serial = target.serialLabel || '';
    if (!doc || !win || !ready) {
      if (typeof onStatus === 'function') onStatus('真实预览还在加载；等页面显示出来后再点一次搜索结果。');
      return;
    }
    let element = null;
    try { element = [...doc.querySelectorAll(target.selector)].find((node) => hasLayoutBox(node, win)) || null; } catch { element = null; }
    if (!element) {
      if (typeof onStatus === 'function') onStatus(`当前预览里没找到 ${serial}「${target.label}」（${target.selector}），可能要先打开某个面板，或这个类名在当前酒馆版本里没有出现。`);
      return;
    }
    renderSelection(element);
    const result = highlightSelector(target.selector, { label: `${serial} ${target.label}`.trim() });
    if (typeof onStatus === 'function') onStatus(`${serial}「${target.label}」：${result.message}`);
  }

  function setPicking(value, { preserveSelection = false } = {}) {
    picking = !!value;
    if (picking) clearHighlight();
    if (!preserveSelection) {
      currentCandidates = [];
      pickedElement = null;
      const panel = dockPart('selection');
      if (panel) panel.hidden = true;
      dockPart('choices')?.replaceChildren();
      if (!picking) showOutline(null);
    }
    if (picking) collapsed = false;
    const button = container?.querySelector('[data-live-action="pick"]');
    button?.setAttribute('aria-pressed', String(picking));
    if (button) button.textContent = picking ? '取消选取' : '点选页面区域';
    const note = dockPart('note');
    if (note) note.textContent = picking
      ? '选取模式已开启。点预览页面里要调整的内容；按 Esc 或点“取消选取”退出。为避免误操作，这次点选会拦截预览内的该次点击。'
      : '预览里可以像平常一样切换酒馆页面。点“点选页面区域”后，再点预览里要编辑的真实元素。';
    if (container) container.dataset.picking = picking ? 'true' : 'false';
    syncDockVisibility();
  }

  function measureCoverage() {
    coverage.clear();
    const allTargets = targets();
    const verifiedTargets = allTargets.filter((target) => target.coverage !== false && target.source !== 'official-source');
    const doc = previewDocument();
    const win = previewWindow();
    if (doc && win && ready) {
      for (const target of verifiedTargets) {
        let visible = false;
        try {
          visible = [...doc.querySelectorAll(target.selector)].some((element) => isVisibleInViewport(element, win));
        } catch { /* 无效选择器记录为当前未命中。 */ }
        coverage.set(target.id, visible);
      }
    }
    const matched = [...coverage.values()].filter(Boolean).length;
    const result = { matched, total: verifiedTargets.length, sourceIndexed: allTargets.length - verifiedTargets.length, coverage: new Map(coverage), ready };
    if (typeof onCoverage === 'function') onCoverage(result);
    const count = dockPart('count');
    if (count) count.textContent = ready ? `本页命中 ${matched}/${verifiedTargets.length} 项 · 源码索引 ${allTargets.length} 项` : '真实酒馆页面加载中…';
    return result;
  }

  function refreshCoverage() {
    if (!active) return measureCoverage();
    updateStyle();
    return measureCoverage();
  }

  function isTargetVisible(targetId) {
    return coverage.get(targetId);
  }

  function reloadFrame() {
    if (!frame) return;
    clearHighlight();
    ready = false;
    lostPreview = false;
    quickOpen = false;
    collapsed = true;
    dockedSide = '';
    container?.classList.remove('is-lost');
    showLoading(true, '正在重新载入真实 SillyTavern 页面…');
    let reloaded = false;
    try {
      const win = previewWindow();
      const href = String(win?.location?.href || '');
      if (href && href !== 'about:blank' && sameOriginUrl(href)) {
        win.location.reload();
        reloaded = true;
      }
    } catch { reloaded = false; }
    if (!reloaded) frame.src = previewUrl();
  }

  function returnToWorkbench() {
    if (typeof onReturn === 'function') { onReturn(); return; }
    open({ mode: 'inline' });
  }

  function handleDockClick(event) {
    const searchResult = event.target.closest('[data-search-index]');
    if (searchResult) { locateSearchResult(Number(searchResult.dataset.searchIndex)); return; }
    const candidate = event.target.closest('[data-candidate-index]');
    if (candidate) { chooseCandidate(Number(candidate.dataset.candidateIndex)); return; }
    const askButton = event.target.closest('[data-live-ask-ai]');
    if (askButton) {
      if (!pickedElement) return;
      const payload = selectionPayload(pickedElement);
      if (typeof onAskAi === 'function') onAskAi(payload);
      return;
    }
    const sendButton = event.target.closest('[data-live-send-code]');
    if (sendButton) {
      if (!pickedElement) return;
      if (typeof onSendToCode === 'function') onSendToCode(selectionPayload(pickedElement));
      return;
    }
    const copySelectorButton = event.target.closest('[data-live-copy-selector]');
    if (copySelectorButton) {
      if (!pickedElement) return;
      const payload = selectionPayload(pickedElement);
      void copyTextToClipboard(payload.selector).then((copied) => {
        copySelectorButton.textContent = copied ? '已复制' : '复制失败';
        window.setTimeout(() => { copySelectorButton.textContent = '复制选择器'; }, 1500);
        if (typeof onStatus === 'function') onStatus(copied ? `已复制选择器：${payload.selector}` : '复制失败；请长按面板里的选择器手动复制。');
      });
      return;
    }
    const navButton = event.target.closest('[data-live-navigate], [data-live-use-current]');
    if (navButton) {
      if (navButton.hasAttribute('data-live-use-current')) chooseCurrentElement();
      else navigatePickedElement(navButton.dataset.liveNavigate);
      return;
    }
    const actionButton = event.target.closest('[data-live-action]');
    if (!actionButton) return;
    const action = actionButton.dataset.liveAction;
    if (action === 'return') returnToWorkbench();
    else if (action === 'pick') setPicking(!picking);
    else if (action === 'refresh') refreshCoverage();
    else if (action === 'preview-search') previewSearchRun();
    else if (action === 'reload') { reloadFrame(); syncDockVisibility(); }
    else if (action === 'toggle-quick') { quickOpen = !quickOpen; syncDockVisibility(); }
    else if (action === 'collapse') {
      collapsed = !collapsed;
      if (!collapsed) dockedSide = '';
      syncDockVisibility();
    } else if (action === 'expand-dock') {
      collapsed = false;
      dockedSide = '';
      syncDockVisibility();
    }
  }

  function handleDockKeydown(event) {
    if (event.key !== 'Enter') return;
    if (!event.target.matches?.('[data-live="preview-search"]')) return;
    event.preventDefault();
    previewSearchRun();
  }

  function open({ startPicking = false, mode = 'fullscreen' } = {}) {
    const root = rootElement();
    if (!root) return;
    inlineMode = mode !== 'fullscreen';
    quickOpen = false;
    // 工作台内嵌预览默认收成紧凑条，避免挡页面；整页专注预览默认展开，保证“返回工作台”可见。
    collapsed = inlineMode;
    dockedSide = '';
    root.dataset.focusPreview = inlineMode ? 'false' : 'true';
    const firstOpen = !active;
    if (firstOpen) {
      active = true;
      targets();
      const onResize = () => layout();
      listenMain(window, 'resize', onResize, { passive: true });
      listenMain(window.visualViewport, 'resize', onResize, { passive: true });
    }
    ensureFrame();
    layout();
    syncDockVisibility();
    if (startPicking) setPicking(true);
    if (ready) updateStyle();
    if (firstOpen && typeof onStatus === 'function') {
      onStatus(inlineMode
        ? '预览区正在加载你正在使用的真实酒馆页面；加载好后可以像平常一样点顶栏图标打开角色、世界书、扩展等页面，样式会即时预览。'
        : '整页专注预览已开启：预览区是真实酒馆页面，可原生跳转；点右下角“返回工作台”回到编辑。');
    }
  }

  function close() {
    if (!active && !container) return;
    clearHighlight();
    active = false;
    picking = false;
    inlineMode = true;
    collapsed = false;
    dockedSide = '';
    quickOpen = false;
    hovered = null;
    pickedElement = null;
    currentCandidates = [];
    loadToken += 1;
    window.clearTimeout(refreshTimer);
    if (pointerFrame) window.cancelAnimationFrame(pointerFrame);
    pointerFrame = 0;
    pendingPointerElement = null;
    for (const remove of mainListeners.splice(0)) remove();
    stageObserver?.disconnect();
    stageObserver = null;
    teardownFrame();
    const root = rootElement();
    if (root) root.dataset.focusPreview = 'false';
    if (typeof onStatus === 'function') onStatus('已返回美化工作台；预览里的临时样式已清理，真实酒馆页面没有被修改。');
  }

  function refreshStyles() {
    updateStyle();
  }
  function refreshPluginsOnly() {
    refreshPlugins();
  }

  function endPicking() {
    setPicking(false);
  }

  // 预览只负责注入工作台 CSS 与受控插件；插件在预览 iframe 内运行，退出工作台即清理。
  function hostVersion() {
    const read = (doc) => doc?.querySelector('#version_display, #version_display_welcome')?.textContent?.trim() || '';
    return read(previewDocument()) || read(document);
  }

  function countMatches(selector) {
    const doc = previewDocument();
    const win = previewWindow();
    if (!doc || !win || !ready) return null;
    try {
      const elements = [...doc.querySelectorAll(String(selector || ''))];
      return { total: elements.length, visible: elements.filter((element) => isVisibleInViewport(element, win)).length };
    } catch {
      return { total: 0, visible: 0, error: true };
    }
  }

  return {
    open,
    close,
    refreshStyles,
    refreshPlugins: refreshPluginsOnly,
    refreshCoverage,
    refreshLayout,
    measureCoverage,
    isTargetVisible,
    endPicking,
    reload: reloadFrame,
    hostVersion,
    countMatches,
    highlightSelector,
    highlightNext,
    clearHighlight,
    getHighlightState,
    getDocument: () => (ready ? previewDocument() : null),
    getWindow: () => (ready ? previewWindow() : null),
    getViewport: logicalViewport,
    get ready() { return ready; },
    get active() { return active; },
    get mode() { return inlineMode ? 'inline' : 'fullscreen'; },
  };
}
