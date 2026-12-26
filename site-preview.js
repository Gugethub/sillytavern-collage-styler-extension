import { buildTargetIndex, candidateTargetsForPath, estimateSpecificity } from './style-system.js';

const PREVIEW_STYLE_ID = 'cue-collage-visual-live-preview-style';
const OUTLINE_ID = 'cue-ve-live-pick-outline';
const PREVIEW_HASH = '#cue-st-preview';
const READY_TIMEOUT = 45000;
const LOGICAL_VIEWPORTS = {
  desktop: { width: 1365, height: 900, label: '桌面 1365×900' },
  tablet: { width: 1024, height: 768, label: '平板 1024×768' },
  mobile: { width: 390, height: 844, label: '手机 390×844' },
};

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
 * 点选、覆盖测量与 JavaScript 预览也都在 iframe 里进行，不修改主页面和它的 #customCSS。
 */
export function createSitePreview({ getRoot, getTargets, getCss, getDevice, getLayout, onChooseTarget, onCoverage, onStatus, onReturn, onFrameSwipe } = {}) {
  let container = null;
  let frame = null;
  let active = false;
  let picking = false;
  let inlineMode = true;
  let ready = false;
  let collapsed = false;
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
  let scriptRuntime = null;
  const frameListeners = [];
  const mainListeners = [];
  const coverage = new Map();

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
      <div class="cue-ve-live-dock" data-live="dock" role="region" aria-label="真实酒馆预览控件" hidden>
        <div class="cue-ve-live-dock-top">
          <strong>真实酒馆预览 · 可原生跳转</strong>
          <span data-live="viewport">桌面 1365×900</span>
          <button type="button" data-live-action="collapse" hidden>收起</button>
        </div>
        <div class="cue-ve-live-dock-body">
          <p class="cue-ve-live-dock-note" data-live="note">预览里可以像平常一样切换酒馆页面。点“点选页面区域”后，再点预览里要编辑的真实元素。</p>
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
            <div class="cue-ve-live-choices" data-live="choices" aria-label="这个位置对应的整理区域"></div>
          </section>
          <small class="cue-ve-live-count" data-live="count">页面加载中…</small>
        </div>
      </div>`;
    stage.appendChild(container);
    frame = container.querySelector('iframe');
    frame.addEventListener('load', handleFrameLoad);
    container.addEventListener('click', handleDockClick);
    if (typeof ResizeObserver === 'function') {
      stageObserver?.disconnect();
      stageObserver = new ResizeObserver(() => layout());
      stageObserver.observe(stage);
    }
    loadToken += 1;
    ready = false;
    frame.src = previewUrl();
    syncDockVisibility();
    layout();
    return true;
  }

  function teardownFrame() {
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
    hovered = null;
    pickedElement = null;
    currentCandidates = [];
  }

  function handleFrameLoad() {
    if (!active || !frame) return;
    const win = previewWindow();
    const doc = previewDocument();
    if (!win || !doc) return;
    let href = '';
    try { href = String(doc.location?.href || ''); } catch { return; }
    if (!href || href === 'about:blank') return;
    bindFrameDocument(win, doc);
    watchFrameReady(win, doc);
  }

  function handleFrameTouchStart(event) {
    const touch = event.touches && event.touches[0];
    frameTouchStart = touch ? { x: touch.clientX, y: touch.clientY } : null;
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
          showLoading(true, '预览页面加载时间较长，可以点右下角“重新载入预览”再试一次。');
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
    const show = !inlineMode || picking || !!pickedElement;
    dock.hidden = !show;
    dock.classList.toggle('is-collapsed', collapsed && !picking && !pickedElement);
    const returnButton = dock.querySelector('[data-live-action="return"]');
    if (returnButton) returnButton.hidden = inlineMode;
    const collapseButton = dock.querySelector('[data-live-action="collapse"]');
    if (collapseButton) {
      collapseButton.hidden = inlineMode;
      collapseButton.textContent = collapsed ? '展开' : '收起';
    }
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
  }

  function renderSelection(element) {
    pickedElement = element;
    const win = element.ownerDocument.defaultView;
    currentCandidates = candidatesFor(element).slice(0, 12);
    showOutline(element);
    const panel = dockPart('selection');
    if (!panel) return;
    panel.hidden = false;
    const label = dockPart('selected-label');
    const path = dockPart('selected-path');
    if (label) label.textContent = `已选：${elementLabel(element)}`;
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
        name.textContent = candidate.target.label;
        const selector = document.createElement('small');
        selector.textContent = candidate.target.selector;
        selector.title = candidate.target.selector;
        button.append(name, selector);
        list.append(button);
      });
    }
    const note = dockPart('note');
    if (note) note.textContent = '可选“就选此处”直接美化当前节点，或选择目录项；也能切到父级、前后同层，找到真正要改的那一层。';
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

  function setPicking(value, { preserveSelection = false } = {}) {
    picking = !!value;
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
    ready = false;
    showLoading(true, '正在重新载入真实 SillyTavern 页面…');
    try {
      const win = previewWindow();
      if (win?.location && win.location.href !== 'about:blank') win.location.reload();
      else frame.src = previewUrl();
    } catch {
      frame.src = previewUrl();
    }
  }

  function returnToWorkbench() {
    if (typeof onReturn === 'function') { onReturn(); return; }
    open({ mode: 'inline' });
  }

  function handleDockClick(event) {
    const candidate = event.target.closest('[data-candidate-index]');
    if (candidate) { chooseCandidate(Number(candidate.dataset.candidateIndex)); return; }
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
    else if (action === 'reload') reloadFrame();
    else if (action === 'collapse') { collapsed = !collapsed; syncDockVisibility(); }
  }

  function open({ startPicking = false, mode = 'fullscreen' } = {}) {
    const root = rootElement();
    if (!root) return;
    inlineMode = mode !== 'fullscreen';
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
    stopScriptPreview();
    active = false;
    picking = false;
    inlineMode = true;
    collapsed = false;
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

  function endPicking() {
    setPicking(false);
  }

  async function runScript(code) {
    if (!active) open({ mode: 'inline' });
    if (!ready) throw new Error('真实酒馆预览页面还在加载，等页面显示出来再运行 JavaScript。');
    stopScriptPreview();
    const source = String(code || '').trim();
    if (!source) throw new Error('JavaScript 代码为空。');
    const doc = previewDocument();
    const win = previewWindow();
    if (!doc || !win) throw new Error('真实酒馆预览页面不可用，请点“重新载入预览”。');
    const runtime = {
      win,
      abort: new AbortController(),
      cleanup: null,
      styles: new Set(),
      undo: [],
      timers: new Set(),
      intervals: new Set(),
    };
    const query = (selector) => {
      try { return [...doc.querySelectorAll(String(selector || ''))]; }
      catch (error) { throw new Error(`选择器无效：${error?.message || error}`); }
    };
    const api = {
      addStyle(cssText) {
        const style = doc.createElement('style');
        style.dataset.owner = 'cue-collage-styler-js-preview';
        style.textContent = String(cssText || '');
        doc.head?.appendChild(style);
        runtime.styles.add(style);
        return style;
      },
      setStyle(selector, property, value) {
        for (const element of query(selector)) {
          const key = String(property || '').trim();
          if (!key) continue;
          const oldValue = element.style.getPropertyValue(key);
          const oldPriority = element.style.getPropertyPriority(key);
          runtime.undo.push(() => oldValue ? element.style.setProperty(key, oldValue, oldPriority) : element.style.removeProperty(key));
          element.style.setProperty(key, String(value ?? ''));
        }
      },
      setAttribute(selector, name, value) {
        const key = String(name || '').trim();
        if (!key) return;
        for (const element of query(selector)) {
          const hadAttribute = element.hasAttribute(key);
          const oldValue = element.getAttribute(key);
          runtime.undo.push(() => hadAttribute ? element.setAttribute(key, oldValue) : element.removeAttribute(key));
          element.setAttribute(key, String(value ?? ''));
        }
      },
      setText(selector, value) {
        for (const element of query(selector)) {
          const oldText = element.textContent;
          runtime.undo.push(() => { element.textContent = oldText; });
          element.textContent = String(value ?? '');
        }
      },
      toggleClass(selector, className, force) {
        const token = String(className || '').trim();
        if (!token || /\s/.test(token)) throw new Error('类名请填写单个 CSS class。');
        for (const element of query(selector)) {
          const hadClass = element.classList.contains(token);
          runtime.undo.push(() => element.classList.toggle(token, hadClass));
          element.classList.toggle(token, typeof force === 'boolean' ? force : !hadClass);
        }
      },
      on(selector, eventName, handler, options = {}) {
        if (typeof handler !== 'function') throw new Error('事件回调必须是函数。');
        const type = String(eventName || '').trim();
        if (!type) throw new Error('事件名称不能为空。');
        for (const element of query(selector)) {
          element.addEventListener(type, handler, { ...options, signal: runtime.abort.signal });
        }
      },
      setTimeout(callback, delay = 0) {
        const id = win.setTimeout(() => { runtime.timers.delete(id); callback(api); }, Math.max(0, Number(delay) || 0));
        runtime.timers.add(id);
        return id;
      },
      setInterval(callback, delay = 1000) {
        const id = win.setInterval(() => callback(api), Math.max(16, Number(delay) || 1000));
        runtime.intervals.add(id);
        return id;
      },
      matches(selector) { return query(selector).length; },
    };
    scriptRuntime = runtime;
    try {
      const execute = new win.Function('api', `"use strict"; return (async () => {\n${source}\n})();`);
      const cleanup = await execute(api);
      if (typeof cleanup === 'function') runtime.cleanup = cleanup;
      return { matches: api.matches, cleanupRegistered: !!runtime.cleanup };
    } catch (error) {
      stopScriptPreview();
      throw error;
    }
  }

  function stopScriptPreview() {
    const runtime = scriptRuntime;
    if (!runtime) return;
    scriptRuntime = null;
    runtime.abort.abort();
    for (const id of runtime.timers) runtime.win.clearTimeout(id);
    for (const id of runtime.intervals) runtime.win.clearInterval(id);
    try { runtime.cleanup?.(); } catch { /* 忽略用户清理回调错误，继续恢复工作台登记过的变化。 */ }
    for (const undo of runtime.undo.reverse()) {
      try { undo(); } catch { /* 页面节点可能已经被酒馆重新渲染。 */ }
    }
    for (const style of runtime.styles) style.remove();
  }

  function hostVersion() {
    const read = (doc) => doc?.querySelector('#version_display, #version_display_welcome')?.textContent?.trim() || '';
    return read(previewDocument()) || read(document);
  }

  return {
    open,
    close,
    refreshStyles,
    refreshCoverage,
    refreshLayout,
    measureCoverage,
    isTargetVisible,
    runScript,
    stopScriptPreview,
    endPicking,
    reload: reloadFrame,
    hostVersion,
    getDocument: () => (ready ? previewDocument() : null),
    getWindow: () => (ready ? previewWindow() : null),
    getViewport: logicalViewport,
    get ready() { return ready; },
    get scriptActive() { return !!scriptRuntime; },
    get active() { return active; },
    get mode() { return inlineMode ? 'inline' : 'fullscreen'; },
  };
}
