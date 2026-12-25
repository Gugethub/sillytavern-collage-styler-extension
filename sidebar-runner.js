import { TARGETS } from './targets.js';

const SIDEBAR_ID = 'cue-collage-user-sidebar';
const TAB_ID = 'cue-collage-user-sidebar-tab';
const SAFETY_ID = 'cue-collage-safety-grip';
const MAX_COMPONENTS = 160;
const MAX_VISIBLE_MATCHES = 100;
const MAX_TEXT_LENGTH = 2000;
const STYLE_PROPERTY_MAP = {
  color: 'color',
  backgroundColor: 'background-color',
  borderColor: 'border-color',
  outlineColor: 'outline-color',
  borderRadius: 'border-radius',
  opacity: 'opacity',
  fontSize: 'font-size',
  fontWeight: 'font-weight',
};
const INTERNAL_SELECTOR = `#${SIDEBAR_ID}, #${TAB_ID}, #${SAFETY_ID}, #cue-collage-styler-settings, #cue-collage-styler-stage`;

function boundedNumber(value, min, max, fallback) {
  const number = Number(value);
  return Number.isFinite(number) ? Math.min(max, Math.max(min, number)) : fallback;
}

function safeText(value, limit = MAX_TEXT_LENGTH) {
  return String(value ?? '').slice(0, limit);
}

function safeColor(value) {
  const color = String(value || '').trim();
  if (/^#[\da-f]{3}(?:[\da-f]{3}|[\da-f]{5})?$/i.test(color)) return color;
  if (/^(?:transparent|white|black|silver|gray|grey|red|blue|green|orange|purple)$/i.test(color)) return color.toLowerCase();
  if (/^rgba?\(\s*[\d.]+\s*,\s*[\d.]+\s*,\s*[\d.]+(?:\s*,\s*(?:0|1|0?\.\d+))?\s*\)$/i.test(color)) return color;
  return null;
}

function normalizeStyle(style) {
  if (!style || typeof style !== 'object' || Array.isArray(style)) return {};
  const output = {};
  for (const [key, cssProperty] of Object.entries(STYLE_PROPERTY_MAP)) {
    if (style[key] === undefined || style[key] === null || style[key] === '') continue;
    if (['color', 'backgroundColor', 'borderColor', 'outlineColor'].includes(key)) {
      const color = safeColor(style[key]);
      if (color) output[cssProperty] = color;
    } else if (key === 'borderRadius') {
      output[cssProperty] = `${boundedNumber(style[key], 0, 64, 0)}px`;
    } else if (key === 'opacity') {
      output[cssProperty] = String(boundedNumber(style[key], 0, 1, 1));
    } else if (key === 'fontSize') {
      output[cssProperty] = `${boundedNumber(style[key], 8, 48, 14)}px`;
    } else if (key === 'fontWeight') {
      output[cssProperty] = String(Math.round(boundedNumber(style[key], 100, 900, 400) / 100) * 100);
    }
  }
  return output;
}

function createWorkerSource() {
  return `
    const nativePostMessage = self.postMessage.bind(self);
    const deny = (name) => () => { throw new Error(name + ' is unavailable in the script sandbox.'); };
    for (const name of ['fetch', 'XMLHttpRequest', 'WebSocket', 'EventSource', 'Worker', 'SharedWorker', 'WebTransport', 'BroadcastChannel', 'importScripts', 'setTimeout', 'setInterval', 'requestAnimationFrame']) {
      try { Object.defineProperty(self, name, { configurable: false, writable: false, value: deny(name) }); } catch { /* The host still exposes no DOM. */ }
    }
    try { Object.defineProperty(self, 'indexedDB', { configurable: false, get: deny('indexedDB') }); } catch { /* Optional defense in depth. */ }
    try { Object.defineProperty(self, 'caches', { configurable: false, get: deny('caches') }); } catch { /* Optional defense in depth. */ }
    let operationCount = 0;
    let componentCount = 0;
    const callbacks = new Map();
    const send = (type, data = {}) => {
      operationCount += 1;
      if (operationCount > 400) throw new Error('本次脚本输出过多，请减少一次性创建的组件。');
      nativePostMessage({ type, data });
    };
    const api = Object.freeze({
      setTitle: (text) => send('title', { text: String(text ?? '').slice(0, 80) }),
      setTheme: (theme) => send('theme', theme && typeof theme === 'object' ? theme : {}),
      clear: () => { componentCount = 0; send('clear'); },
      addText: (text, tone = 'normal') => { if (++componentCount > 160) throw new Error('侧栏组件最多 160 个。'); send('text', { text: String(text ?? '').slice(0, 2000), tone: ['heading','muted','accent','normal'].includes(tone) ? tone : 'normal' }); },
      addDivider: () => { if (++componentCount > 160) throw new Error('侧栏组件最多 160 个。'); send('divider'); },
      addButton: (id, label) => { if (++componentCount > 160) throw new Error('侧栏组件最多 160 个。'); send('button', { id: String(id ?? '').slice(0, 40), label: String(label ?? '').slice(0, 80) }); },
      addRange: (id, label, min, max, value, step = 1) => { if (++componentCount > 160) throw new Error('侧栏组件最多 160 个。'); send('range', { id: String(id ?? '').slice(0, 40), label: String(label ?? '').slice(0, 80), min, max, value, step }); },
      addSelect: (id, label, options, value) => { if (++componentCount > 160) throw new Error('侧栏组件最多 160 个。'); send('select', { id: String(id ?? '').slice(0, 40), label: String(label ?? '').slice(0, 80), options, value }); },
      on: (eventName, id, handler) => {
        if (!['click','change'].includes(eventName) || typeof handler !== 'function') return;
        operationCount += 1;
        if (operationCount > 400) throw new Error('本次脚本注册的操作过多。');
        callbacks.set(eventName + ':' + String(id ?? '').slice(0, 40), handler);
      },
      target: (selector) => { const found = targets.find((item) => item.selector === String(selector)); return found ? found.id : null; },
      styleTarget: (targetId, style) => send('styleTarget', { targetId: String(targetId ?? ''), style }),
      clearStyles: () => send('clearStyles'),
    });
    const targets = TARGETS;
    self.addEventListener('message', async (event) => {
      const message = event.data || {};
      if (message.kind === 'run') {
        operationCount = 0;
        componentCount = 0;
        callbacks.clear();
        try {
          const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor;
          await new AsyncFunction('ui', message.code)(api);
          nativePostMessage({ type: 'ready' });
        } catch (error) {
          nativePostMessage({ type: 'error', message: String(error?.message || error).slice(0, 500) });
        }
        return;
      }
      if (message.kind === 'ui-event') {
        operationCount = 0;
        try {
          const handler = callbacks.get(String(message.event) + ':' + String(message.id));
          if (handler) await handler(message.detail || {});
          nativePostMessage({ type: 'event-done', id: String(message.id || '') });
        } catch (error) {
          nativePostMessage({ type: 'error', message: String(error?.message || error).slice(0, 500) });
          nativePostMessage({ type: 'event-done', id: String(message.id || '') });
        }
      }
    });
  `;
}

export function createSidebarRunner({ onStatus = () => {}, onEmergencyStop = () => {} } = {}) {
  let worker = null;
  let workerUrl = '';
  let sidebar = null;
  let tab = null;
  let safetyGrip = null;
  let content = null;
  let titleNode = null;
  let running = false;
  let opened = false;
  let side = 'right';
  let width = 340;
  let componentCount = 0;
  let readyTimer = null;
  let eventTimer = null;
  let eventBusy = false;
  let eventQueue = [];
  let messageCount = 0;
  let messageWindowStart = 0;
  let swipeCount = 0;
  let firstSwipeAt = 0;
  let pointerStart = null;
  let emergencyInProgress = false;
  let theme = { background: '#151a20', surface: '#202833', text: '#e7edf4', accent: '#8ab4d8' };
  const styleRules = new Map();
  const originalStyles = new Map();

  function notify(message, isError = false) {
    onStatus(String(message || ''), !!isError);
  }

  function clearTimers() {
    if (readyTimer !== null) clearTimeout(readyTimer);
    if (eventTimer !== null) clearTimeout(eventTimer);
    readyTimer = null;
    eventTimer = null;
  }

  function updateTheme(nextTheme) {
    if (!nextTheme || typeof nextTheme !== 'object') return;
    const next = { ...theme };
    for (const key of ['background', 'surface', 'text', 'accent']) {
      const color = safeColor(nextTheme[key]);
      if (color) next[key] = color;
    }
    theme = next;
    for (const node of [sidebar, tab, safetyGrip]) {
      if (!node) continue;
      for (const [key, value] of Object.entries(theme)) node.style.setProperty(`--cue-custom-${key}`, value);
    }
  }

  function preserveOriginal(element, property) {
    if (!originalStyles.has(element)) originalStyles.set(element, new Map());
    const properties = originalStyles.get(element);
    if (!properties.has(property)) {
      properties.set(property, {
        value: element.style.getPropertyValue(property),
        priority: element.style.getPropertyPriority(property),
        appliedValue: null,
        appliedPriority: '',
      });
    }
  }

  function restoreStyles() {
    for (const [element, properties] of originalStyles) {
      for (const [property, original] of properties) {
        if (element.style.getPropertyValue(property) !== original.appliedValue || element.style.getPropertyPriority(property) !== original.appliedPriority) continue;
        if (original.value) element.style.setProperty(property, original.value, original.priority);
        else element.style.removeProperty(property);
      }
    }
    originalStyles.clear();
    styleRules.clear();
  }

  function applyStyleRule(targetId, rawStyle) {
    const target = TARGETS.find((item) => item.id === targetId);
    if (!target) return;
    const style = normalizeStyle(rawStyle);
    if (!Object.keys(style).length) return;
    const merged = { ...styleRules.get(targetId), ...style };
    styleRules.set(targetId, merged);
    applyStyleToTarget(target, merged);
  }

  function applyStyleToTarget(target, style) {
    let nodes;
    try {
      nodes = Array.from(document.querySelectorAll(target.selector)).slice(0, MAX_VISIBLE_MATCHES);
    } catch {
      return;
    }
    const probe = document.createElement('span').style;
    const normalizedValues = {};
    for (const [property, value] of Object.entries(style)) {
      probe.setProperty(property, value);
      normalizedValues[property] = probe.getPropertyValue(property);
    }
    for (const element of nodes) {
      if (!(element instanceof HTMLElement) || element.matches(INTERNAL_SELECTOR) || element.closest(INTERNAL_SELECTOR)) continue;
      for (const [property, value] of Object.entries(style)) {
        if (property === 'opacity' && safetyGrip && element.contains(safetyGrip)) continue;
        if (!normalizedValues[property] || element.style.getPropertyValue(property) === normalizedValues[property]) continue;
        preserveOriginal(element, property);
        element.style.setProperty(property, value);
        const original = originalStyles.get(element)?.get(property);
        if (original) {
          original.appliedValue = element.style.getPropertyValue(property);
          original.appliedPriority = element.style.getPropertyPriority(property);
        }
      }
    }
  }

  function refreshStyles() {
    for (const [targetId, style] of styleRules) {
      const target = TARGETS.find((item) => item.id === targetId);
      if (target) applyStyleToTarget(target, style);
    }
  }

  function setSide(newSide) {
    side = newSide === 'left' ? 'left' : 'right';
    if (sidebar) {
      sidebar.dataset.side = side;
      sidebar.style.width = `min(${width}px, 92vw)`;
    }
    if (tab) tab.dataset.side = side;
    if (safetyGrip) safetyGrip.dataset.side = side;
  }

  function setWidth(newWidth) {
    width = Math.round(boundedNumber(newWidth, 240, 560, 340));
    if (sidebar) sidebar.style.width = `min(${width}px, 92vw)`;
  }

  function openSidebar(value = true) {
    opened = !!value;
    if (sidebar) sidebar.classList.toggle('is-open', opened);
    if (tab) {
      tab.setAttribute('aria-expanded', String(opened));
      tab.textContent = opened ? '收起侧栏' : '打开侧栏';
    }
  }

  function createDom(config) {
    document.getElementById(SIDEBAR_ID)?.remove();
    document.getElementById(TAB_ID)?.remove();
    document.getElementById(SAFETY_ID)?.remove();
    side = config?.side === 'left' ? 'left' : 'right';
    width = Math.round(boundedNumber(config?.width, 240, 560, 340));
    opened = true;
    componentCount = 0;
    theme = { background: '#151a20', surface: '#202833', text: '#e7edf4', accent: '#8ab4d8' };

    sidebar = document.createElement('aside');
    sidebar.id = SIDEBAR_ID;
    sidebar.className = 'cue-collage-custom-sidebar is-open';
    sidebar.dataset.side = side;
    sidebar.setAttribute('aria-label', '自定义美化侧栏');
    sidebar.style.width = `min(${width}px, 92vw)`;
    const header = document.createElement('header');
    header.className = 'cue-custom-sidebar-header';
    titleNode = document.createElement('strong');
    titleNode.textContent = '自定义美化侧栏';
    const close = document.createElement('button');
    close.type = 'button';
    close.className = 'cue-custom-sidebar-close';
    close.setAttribute('aria-label', '收起侧栏');
    close.textContent = '收起';
    close.addEventListener('click', () => openSidebar(false));
    header.append(titleNode, close);
    content = document.createElement('div');
    content.className = 'cue-custom-sidebar-content';
    sidebar.append(header, content);
    document.body.appendChild(sidebar);

    tab = document.createElement('button');
    tab.id = TAB_ID;
    tab.type = 'button';
    tab.className = 'cue-custom-sidebar-tab';
    tab.dataset.side = side;
    tab.setAttribute('aria-label', '打开或收起自定义美化侧栏');
    tab.setAttribute('aria-expanded', 'true');
    tab.textContent = '收起侧栏';
    tab.addEventListener('click', () => openSidebar(!opened));
    document.body.appendChild(tab);

    safetyGrip = document.createElement('button');
    safetyGrip.id = SAFETY_ID;
    safetyGrip.type = 'button';
    safetyGrip.className = 'cue-custom-sidebar-safety-grip';
    safetyGrip.dataset.side = side;
    safetyGrip.setAttribute('aria-label', '安全退出把手：在这里连续横向滑动三次');
    safetyGrip.title = '安全退出：在这里连续横向滑动三次';
    safetyGrip.textContent = '↔';
    safetyGrip.addEventListener('pointerdown', beginSafetyGesture);
    safetyGrip.addEventListener('pointerup', finishSafetyGesture);
    safetyGrip.addEventListener('pointercancel', resetSafetyGesture);
    safetyGrip.addEventListener('click', (event) => event.preventDefault());
    document.body.appendChild(safetyGrip);
    setSide(side);
    setWidth(width);
    updateTheme(theme);
  }

  function beginSafetyGesture(event) {
    if (event.isPrimary === false) return;
    event.preventDefault();
    event.stopPropagation();
    pointerStart = { id: event.pointerId, x: event.clientX, y: event.clientY, time: Date.now() };
    try { safetyGrip?.setPointerCapture(event.pointerId); } catch { /* The pointer may be captured by the host. */ }
  }

  function finishSafetyGesture(event) {
    if (!pointerStart || event.pointerId !== pointerStart.id) return;
    const start = pointerStart;
    pointerStart = null;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    const horizontalFlick = Math.abs(dx) >= 42 && Math.abs(dx) > Math.abs(dy) * 1.4;
    if (!horizontalFlick) {
      resetSwipeSequence();
      return;
    }
    const now = Date.now();
    if (!swipeCount || now - firstSwipeAt > 2500) {
      firstSwipeAt = now;
      swipeCount = 1;
    } else {
      swipeCount += 1;
    }
    if (swipeCount >= 3) {
      emergencyInProgress = true;
      resetSwipeSequence();
      stop('已通过安全手势退出插件。');
      onEmergencyStop();
      return;
    }
    safetyGrip?.setAttribute('aria-label', `安全退出把手：已完成 ${swipeCount} 次横向滑动，再滑动 ${3 - swipeCount} 次退出`);
  }

  function resetSafetyGesture() {
    pointerStart = null;
  }

  function resetSwipeSequence() {
    swipeCount = 0;
    firstSwipeAt = 0;
    safetyGrip?.setAttribute('aria-label', '安全退出把手：在这里连续横向滑动三次');
  }

  function appendText(data) {
    const node = document.createElement('p');
    node.className = `cue-custom-sidebar-text tone-${['heading','muted','accent','normal'].includes(data.tone) ? data.tone : 'normal'}`;
    node.textContent = safeText(data.text);
    content?.appendChild(node);
  }

  function componentLimit() {
    if (componentCount >= MAX_COMPONENTS) {
      notify(`侧栏最多显示 ${MAX_COMPONENTS} 个组件。`, true);
      return false;
    }
    componentCount += 1;
    return true;
  }

  function safeComponentId(value) {
    const id = String(value || '');
    return /^[\w-]{1,40}$/.test(id) ? id : `item-${Math.random().toString(36).slice(2, 10)}`;
  }

  function sendNextWidgetEvent() {
    if (!worker || eventBusy || !eventQueue.length) return;
    const next = eventQueue.shift();
    eventBusy = true;
    eventTimer = setTimeout(() => {
      eventTimer = null;
      stop('侧栏事件超时。');
      notify('侧栏事件超过运行时限，已停止自定义脚本。', true);
    }, 1800);
    worker.postMessage({ kind: 'ui-event', ...next });
  }

  function handleWidgetEvent(eventName, id, detail = {}) {
    if (!worker) return;
    if (eventName === 'change') eventQueue = eventQueue.filter((item) => item.event !== eventName || item.id !== id);
    if (eventQueue.length >= 100) return;
    eventQueue.push({ event: eventName, id, detail });
    sendNextWidgetEvent();
  }

  function appendControl(data, type) {
    if (!componentLimit()) return;
    const wrapper = document.createElement('label');
    wrapper.className = 'cue-custom-sidebar-control';
    const caption = document.createElement('span');
    caption.textContent = safeText(data.label, 80);
    wrapper.appendChild(caption);
    const controlId = safeComponentId(data.id);
    if (type === 'button') {
      wrapper.classList.add('is-button-wrap');
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'cue-custom-sidebar-button';
      button.textContent = safeText(data.label, 80);
      button.addEventListener('click', () => handleWidgetEvent('click', controlId, {}));
      wrapper.replaceChildren(button);
    } else if (type === 'range') {
      const input = document.createElement('input');
      input.type = 'range';
      const min = boundedNumber(data.min, -100000, 100000, 0);
      const max = boundedNumber(data.max, min + 1, 100000, min + 100);
      input.min = String(min);
      input.max = String(max);
      input.step = String(boundedNumber(data.step, 0.01, 10000, 1));
      input.value = String(boundedNumber(data.value, min, max, min));
      input.addEventListener('input', () => handleWidgetEvent('change', controlId, { value: Number(input.value) }));
      wrapper.appendChild(input);
    } else if (type === 'select') {
      const select = document.createElement('select');
      select.className = 'cue-custom-sidebar-select';
      const options = Array.isArray(data.options) ? data.options.slice(0, 30) : [];
      for (const item of options) {
        const option = document.createElement('option');
        if (item && typeof item === 'object') {
          option.value = safeText(item.value, 80);
          option.textContent = safeText(item.label ?? item.value, 80);
        } else {
          option.value = safeText(item, 80);
          option.textContent = safeText(item, 80);
        }
        select.appendChild(option);
      }
      if (data.value !== undefined) select.value = safeText(data.value, 80);
      select.addEventListener('change', () => handleWidgetEvent('change', controlId, { value: select.value }));
      wrapper.appendChild(select);
    }
    content?.appendChild(wrapper);
  }

  function handleWorkerMessage(event) {
    const now = Date.now();
    if (now - messageWindowStart > 1000) {
      messageWindowStart = now;
      messageCount = 0;
    }
    if (++messageCount > 500) {
      stop('侧栏脚本输出过多，已停止。');
      notify('侧栏脚本输出过多，已停止。', true);
      return;
    }
    const message = event.data || {};
    if (message.type === 'ready') {
      clearTimeout(readyTimer);
      readyTimer = null;
      if (workerUrl) URL.revokeObjectURL(workerUrl);
      workerUrl = '';
      running = true;
      notify('自定义脚本已启动；侧栏脚本在隔离工作线程中运行。');
      return;
    }
    if (message.type === 'event-done') {
      if (!eventBusy) return;
      clearTimeout(eventTimer);
      eventTimer = null;
      eventBusy = false;
      sendNextWidgetEvent();
      return;
    }
    if (message.type === 'error') {
      const detail = safeText(message.message, 300);
      stop('自定义脚本因运行错误已停止。');
      notify(`自定义脚本错误：${detail}`, true);
      return;
    }
    if (message.type !== 'title' && message.type !== 'theme' && message.type !== 'clear' && message.type !== 'text' && message.type !== 'divider' && message.type !== 'button' && message.type !== 'range' && message.type !== 'select' && message.type !== 'styleTarget' && message.type !== 'clearStyles') return;
    const data = message.data || {};
    if (message.type === 'title') {
      if (titleNode) titleNode.textContent = safeText(data.text, 80) || '自定义美化侧栏';
    } else if (message.type === 'theme') {
      updateTheme(data);
    } else if (message.type === 'clear') {
      if (content) content.replaceChildren();
      componentCount = 0;
    } else if (message.type === 'text') {
      if (componentLimit()) appendText(data);
    } else if (message.type === 'divider') {
      if (componentLimit()) {
        const divider = document.createElement('hr');
        divider.className = 'cue-custom-sidebar-divider';
        content?.appendChild(divider);
      }
    } else if (message.type === 'button' || message.type === 'range' || message.type === 'select') {
      appendControl(data, message.type);
    } else if (message.type === 'styleTarget') {
      if (TARGETS.some((target) => target.id === data.targetId)) applyStyleRule(data.targetId, data.style);
    } else if (message.type === 'clearStyles') {
      restoreStyles();
    }
  }

  function stop(reason = '自定义侧栏已停止。') {
    clearTimers();
    eventBusy = false;
    eventQueue = [];
    messageCount = 0;
    messageWindowStart = 0;
    if (worker) {
      worker.onmessage = null;
      worker.onerror = null;
      worker.terminate();
      worker = null;
    }
    if (workerUrl) URL.revokeObjectURL(workerUrl);
    workerUrl = '';
    running = false;
    opened = false;
    componentCount = 0;
    restoreStyles();
    sidebar?.remove();
    tab?.remove();
    safetyGrip?.remove();
    sidebar = null;
    tab = null;
    safetyGrip = null;
    content = null;
    titleNode = null;
    pointerStart = null;
    resetSwipeSequence();
    if (reason) notify(reason);
  }

  function start(code, config = {}) {
    stop('正在启动自定义脚本…');
    emergencyInProgress = false;
    if (typeof Worker !== 'function' || typeof Blob !== 'function' || typeof URL.createObjectURL !== 'function') {
      notify('当前客户端不支持隔离工作线程，不能运行自定义脚本。', true);
      return false;
    }
    const script = String(code || '');
    if (!script.trim()) {
      notify('先在脚本编辑框中写入或载入一段 JavaScript。', true);
      return false;
    }
    if (script.length > 32000) {
      notify('脚本最多 32,000 个字符，请精简后再运行。', true);
      return false;
    }
    createDom(config);
    const source = `const TARGETS = ${JSON.stringify(TARGETS.map(({ id, selector, label, group }) => ({ id, selector, label, group })))};\n${createWorkerSource()}`;
    try {
      workerUrl = URL.createObjectURL(new Blob([source], { type: 'text/javascript' }));
      worker = new Worker(workerUrl);
      worker.onmessage = handleWorkerMessage;
      worker.onerror = (event) => {
        event.preventDefault?.();
        stop('隔离脚本运行错误，已清理侧栏。');
        notify('隔离脚本遇到运行错误，请检查语法后重试。', true);
      };
      readyTimer = setTimeout(() => {
        if (!running && worker) {
          stop('自定义脚本运行超时，已停止以保护页面。');
        }
      }, 1800);
      worker.postMessage({ kind: 'run', code: script });
      return true;
    } catch (error) {
      stop(`无法启动隔离脚本：${safeText(error?.message || error, 250)}`);
      return false;
    }
  }

  function refreshStylesForPageChange() {
    if (styleRules.size) refreshStyles();
  }

  function configure(config = {}) {
    if (config.side !== undefined) setSide(config.side);
    if (config.width !== undefined) setWidth(config.width);
  }

  return {
    start,
    stop,
    configure,
    refreshStyles: refreshStylesForPageChange,
    get running() { return running; },
    get emergencyInProgress() { return emergencyInProgress; },
  };
}
