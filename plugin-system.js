// 美化拼贴插件 · 插件页与预览内受控插件运行时
// 插件只作用于工作台的同源预览 iframe；不写入酒馆文件，也不写入酒馆 #customCSS。

export const PLUGIN_TYPES = ['js', 'json', 'css'];
export const MAX_PLUGINS = 20;
export const MAX_PLUGIN_CODE = 60000;
export const MAX_PLUGIN_CONFIG = 6000;
export const MAX_PLUGIN_CHAT_TURNS = 24;
export const MAX_SHARED_MEMORY = 20;
export const MAX_SHARED_MEMORY_ITEM = 180;
export const PLUGIN_TUTORIAL_CHAPTER_ID = 'plugins';

const PLUGIN_TYPE_LABELS = { js: 'JavaScript 插件', json: 'JSON 配置插件', css: 'CSS 插件' };
export function pluginTypeLabel(type) {
  return PLUGIN_TYPE_LABELS[type] || '插件';
}

function safeText(value, limit = 200) {
  return String(value ?? '').replace(/[\r\n]+/g, ' ').trim().slice(0, limit);
}

function makePluginId() {
  return `plugin-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export function normalizePluginConfig(value) {
  let source = value;
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (!trimmed) return {};
    try { source = JSON.parse(trimmed); } catch { return {}; }
  }
  if (!source || typeof source !== 'object' || Array.isArray(source)) return {};
  let json = '';
  try { json = JSON.stringify(source); } catch { return {}; }
  if (json.length > MAX_PLUGIN_CONFIG) return {};
  const result = {};
  for (const [key, item] of Object.entries(source)) {
    const safeKey = String(key || '').slice(0, 60);
    if (!safeKey) continue;
    if (typeof item === 'string') result[safeKey] = item.slice(0, 600);
    else if (typeof item === 'number' || typeof item === 'boolean' || item === null) result[safeKey] = item;
    else if (Array.isArray(item)) result[safeKey] = item.slice(0, 30).map((entry) => typeof entry === 'string' ? entry.slice(0, 200) : typeof entry === 'number' || typeof entry === 'boolean' ? entry : '');
    else if (item && typeof item === 'object') {
      const nested = {};
      for (const [nestedKey, nestedValue] of Object.entries(item).slice(0, 30)) {
        if (typeof nestedValue === 'string') nested[nestedKey] = nestedValue.slice(0, 200);
        else if (typeof nestedValue === 'number' || typeof nestedValue === 'boolean') nested[nestedKey] = nestedValue;
      }
      result[safeKey] = nested;
    }
  }
  return result;
}

export function detectPluginType(filename = '', content = '') {
  const name = String(filename || '').toLowerCase();
  const text = String(content || '').trim();
  if (name.endsWith('.json')) return 'json';
  if (name.endsWith('.css')) return 'css';
  if (name.endsWith('.js') || name.endsWith('.mjs')) return 'js';
  if (text.startsWith('{') || text.startsWith('[')) {
    try { JSON.parse(text); return 'json'; } catch { /* 继续按内容判断 */ }
  }
  if (/^\s*(?:@[\w-]+|:root|#[\w-]+|\.[\w-]+|[a-zA-Z][\w-]*)[^{}]*\{[\s\S]*:[^{}]*\}/.test(text) && !/\bapi\s*\.|\bfunction\b|=>/.test(text)) return 'css';
  return 'js';
}

export function validatePluginInput(filename = '', content = '') {
  const text = String(content || '').trim();
  if (!text) return { ok: false, error: '插件内容为空，请选择文件或粘贴代码。' };
  if (/\u0000/.test(text)) return { ok: false, error: '这个文件像是图片或压缩包，不是可读的 JS / JSON / CSS 插件。请选择 .js、.json 或 .css 文件。' };
  const lowerName = String(filename || '').toLowerCase();
  const knownExt = /\.(?:js|mjs|json|css)$/.test(lowerName);
  if (lowerName && !knownExt && !/[{};=()]|^\s*(?:\/\/|\/\*|@)/m.test(text)) return { ok: false, error: '无法从内容识别插件类型；请使用 .js、.json 或 .css 文件。' };
  if (text.length > MAX_PLUGIN_CODE) return { ok: false, error: `插件内容超过 ${MAX_PLUGIN_CODE.toLocaleString()} 字上限。` };
  const type = detectPluginType(filename, text);
  if (!PLUGIN_TYPES.includes(type)) return { ok: false, error: '只支持 .js、.json、.css 三种插件文件。' };
  let config = {};
  let name = safeText(String(filename || '').replace(/\.(?:js|mjs|json|css)$/i, ''), 60);
  if (type === 'json') {
    let parsed;
    try { parsed = JSON.parse(text); } catch { return { ok: false, error: '这个 .json 插件不是有效 JSON，请检查引号、逗号和括号。' }; }
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return { ok: false, error: 'JSON 插件的最外层需要是一个对象，例如 {"name":"…","actions":[…]}。' };
    config = normalizePluginConfig(parsed.config);
    if (parsed.name) name = safeText(parsed.name, 60);
    const actions = Array.isArray(parsed.actions) ? parsed.actions : [];
    if (!actions.length && !parsed.css && !parsed.styles) return { ok: false, error: 'JSON 插件里没有 actions、css 或 styles，无法运行。请至少写一条动作。' };
  }
  return { ok: true, type, code: text, config, name: name || `新插件 ${type.toUpperCase()}` };
}

export function normalizePlugin(value, index = 0) {
  const source = value && typeof value === 'object' && !Array.isArray(value) ? value : {};
  const rawCode = typeof source.code === 'string' ? source.code : '';
  const requestedType = PLUGIN_TYPES.includes(source.type) ? source.type : detectPluginType(source.filename || '', rawCode);
  const type = PLUGIN_TYPES.includes(requestedType) ? requestedType : 'js';
  let config = normalizePluginConfig(source.config);
  if (type === 'json' && rawCode.trim()) {
    try {
      const parsed = JSON.parse(rawCode);
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) config = { ...normalizePluginConfig(parsed.config), ...config };
    } catch { /* 运行时会把错误显示在插件状态里 */ }
  }
  return {
    id: String(source.id || makePluginId()).replace(/[^\w-]/g, '').slice(0, 80) || makePluginId(),
    name: safeText(source.name, 60) || `插件 ${index + 1}`,
    type,
    code: rawCode.slice(0, MAX_PLUGIN_CODE),
    config,
    enabled: source.enabled !== false,
    description: safeText(source.description, 240),
    createdAt: Number(source.createdAt) > 0 ? Number(source.createdAt) : Date.now(),
  };
}

export function normalizePlugins(value) {
  if (!Array.isArray(value)) return [];
  const seen = new Set();
  const list = [];
  value.slice(0, MAX_PLUGINS).forEach((item, index) => {
    if (!item || typeof item !== 'object' || Array.isArray(item)) return;
    const plugin = normalizePlugin(item, index);
    if (seen.has(plugin.id)) plugin.id = makePluginId();
    seen.add(plugin.id);
    list.push(plugin);
  });
  return list;
}

export function normalizeSharedMemory(value) {
  if (!Array.isArray(value)) return [];
  const seen = new Set();
  const list = [];
  for (const item of value) {
    const text = safeText(item, MAX_SHARED_MEMORY_ITEM);
    if (!text || seen.has(text)) continue;
    seen.add(text);
    list.push(text);
    if (list.length >= MAX_SHARED_MEMORY) break;
  }
  return list;
}

export function normalizeChatTurns(value, max = MAX_PLUGIN_CHAT_TURNS) {
  if (!Array.isArray(value)) return [];
  return value.slice(-max).map((turn) => {
    const source = turn && typeof turn === 'object' && !Array.isArray(turn) ? turn : {};
    const role = source.role === 'user' ? 'user' : 'assistant';
    const result = {
      role,
      text: String(source.text || '').slice(0, 3000),
      local: !!source.local,
      notice: !!source.notice,
    };
    if (source.code) result.code = String(source.code).slice(0, 30000);
    if (source.codeTitle) result.codeTitle = safeText(source.codeTitle, 120);
    if (source.summary) result.summary = String(source.summary).slice(0, 500);
    if (source.name) result.name = safeText(source.name, 60);
    if (Array.isArray(source.steps)) result.steps = source.steps.slice(0, 8).map((step) => String(step || '').slice(0, 240)).filter(Boolean);
    if (Array.isArray(source.references)) result.references = source.references.slice(0, 12).map((ref) => ref && typeof ref === 'object' ? {
      label: safeText(ref.label, 80), selector: String(ref.selector || '').slice(0, 300), why: safeText(ref.why, 200),
      targetId: safeText(ref.targetId, 80), serial: Number(ref.serial) || 0, serialLabel: safeText(ref.serialLabel, 12),
    } : null).filter(Boolean);
    if (source.imageLine !== undefined) result.imageLine = safeText(source.imageLine, 40);
    if (source.imageHint) result.imageHint = safeText(source.imageHint, 300);
    if (source.previewWhere) result.previewWhere = safeText(source.previewWhere, 200);
    if (source.pluginDraft && typeof source.pluginDraft === 'object') {
      const draft = source.pluginDraft;
      result.pluginDraft = {
        name: safeText(draft.name, 60), type: PLUGIN_TYPES.includes(draft.type) ? draft.type : 'js',
        code: String(draft.code || '').slice(0, MAX_PLUGIN_CODE), config: normalizePluginConfig(draft.config),
        description: safeText(draft.description, 240), summary: String(draft.summary || '').slice(0, 500),
      };
    }
    return result;
  }).filter((turn) => turn.text || turn.code || turn.pluginDraft);
}

export function pluginExportDescriptor(plugin) {
  const normalized = normalizePlugin(plugin);
  const safeName = (normalized.name || 'cue-plugin').replace(/[\\/:*?"<>|\s]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 50) || 'cue-plugin';
  if (normalized.type === 'json') {
    let content = normalized.code;
    try { content = JSON.stringify(JSON.parse(normalized.code), null, 2); } catch { /* 保留原内容 */ }
    return { filename: `${safeName}.json`, mime: 'application/json;charset=utf-8', content };
  }
  if (normalized.type === 'css') {
    return { filename: `${safeName}.css`, mime: 'text/css;charset=utf-8', content: normalized.code };
  }
  return { filename: `${safeName}.js`, mime: 'text/javascript;charset=utf-8', content: normalized.code };
}

export function resolvePluginTemplate(value, config = {}) {
  if (typeof value !== 'string') return value;
  return value.replace(/\{\{\s*([\w.-]+)\s*\}\}/g, (match, key) => {
    const parts = String(key).split('.');
    let current = config;
    for (const part of parts) {
      if (current && typeof current === 'object' && Object.hasOwn(current, part)) current = current[part];
      else return '';
    }
    return current === undefined || current === null ? '' : String(current);
  });
}

function resolveDeep(value, config) {
  if (typeof value === 'string') return resolvePluginTemplate(value, config);
  if (Array.isArray(value)) return value.map((item) => resolveDeep(item, config));
  if (value && typeof value === 'object') {
    const out = {};
    for (const [key, item] of Object.entries(value)) out[key] = resolveDeep(item, config);
    return out;
  }
  return value;
}

// 只读预览 iframe 内的 DOM；所有改动都记录清理函数，停用/删除/退出时还原。
export function createPreviewPluginRuntime(win, doc, { onStatus } = {}) {
  const cleanups = new Map();
  const signatures = new Map();
  let disposed = false;

  function notify(plugin, status, error = '') {
    try { onStatus?.({ id: plugin.id, name: plugin.name, type: plugin.type, status, error }); } catch { /* 状态回调不能影响预览 */ }
  }

  function makeApi(plugin, config) {
    const localCleanups = [];
    const styleBackups = new Map();
    const addCleanup = (fn) => { if (typeof fn === 'function') localCleanups.push(fn); };
    const resolveTarget = (target) => {
      if (target && typeof target === 'object' && target.nodeType === 1) return target;
      const selector = String(target || '').trim();
      if (!selector) throw new Error('没有填写要操作的元素选择器。');
      const element = doc.querySelector(selector);
      if (!element) throw new Error(`当前预览页找不到元素：${selector}`);
      return element;
    };
    const resolveTargets = (target) => {
      if (target && typeof target === 'object' && target.nodeType === 1) return [target];
      const selector = String(target || '').trim();
      if (!selector) throw new Error('没有填写要操作的元素选择器。');
      return Array.from(doc.querySelectorAll(selector));
    };
    const backupStyle = (element) => {
      if (!styleBackups.has(element)) styleBackups.set(element, element.getAttribute('style'));
    };
    const applyStyle = (element, styles) => {
      if (!element) return;
      backupStyle(element);
      if (typeof styles === 'string') { element.style.cssText = styles; return; }
      if (!styles || typeof styles !== 'object') return;
      for (const [key, value] of Object.entries(styles)) {
        if (value === undefined || value === null) continue;
        const text = String(value);
        if (key.includes('-')) element.style.setProperty(key, text);
        else element.style[key] = text;
      }
    };
    const api = {
      plugin: { id: plugin.id, name: plugin.name, type: plugin.type },
      config,
      $: (selector, root = doc) => root.querySelector(selector),
      $$: (selector, root = doc) => Array.from(root.querySelectorAll(selector)),
      create(tag = 'div', attrs = {}) {
        const element = doc.createElement(String(tag || 'div'));
        if (attrs && typeof attrs === 'object') {
          for (const [key, value] of Object.entries(attrs)) {
            if (value === undefined || value === null) continue;
            if (key === 'text') element.textContent = String(value);
            else if (key === 'style' && typeof value === 'object') applyStyle(element, value);
            else if (key === 'style') element.style.cssText = String(value);
            else if (key === 'class' || key === 'className') element.className = String(value);
            else element.setAttribute(key, String(value));
          }
        }
        addCleanup(() => { try { element.remove(); } catch { /* 忽略 */ } });
        return element;
      },
      move(target, container, options = {}) {
        const element = resolveTarget(target);
        const parent = resolveTarget(container);
        if (element === parent || element.contains(parent)) throw new Error('不能把元素移动到它自己里面。');
        const originalParent = element.parentNode;
        const originalNext = element.nextSibling;
        const position = ['append', 'prepend', 'before', 'after'].includes(options.position) ? options.position : 'append';
        if (position === 'prepend') parent.insertBefore(element, parent.firstChild);
        else if (position === 'before') parent.insertBefore(element, parent);
        else if (position === 'after') parent.insertBefore(element, parent.nextSibling);
        else parent.appendChild(element);
        addCleanup(() => {
          if (!element.isConnected) return;
          if (originalParent && originalParent.isConnected) originalParent.insertBefore(element, originalNext && originalNext.parentNode === originalParent ? originalNext : null);
        });
        return element;
      },
      addStyle(css) {
        const style = doc.createElement('style');
        style.setAttribute('data-cue-plugin-style', plugin.id);
        style.textContent = String(css || '');
        (doc.head || doc.documentElement).appendChild(style);
        addCleanup(() => style.remove());
        return style;
      },
      setStyle(target, styles) {
        const elements = resolveTargets(target);
        if (!elements.length) throw new Error(`当前预览页找不到元素：${String(target)}`);
        elements.forEach((element) => applyStyle(element, styles));
        return elements;
      },
      setText(target, text) {
        const elements = resolveTargets(target);
        if (!elements.length) throw new Error(`当前预览页找不到元素：${String(target)}`);
        elements.forEach((element) => {
          if (!styleBackups.has(element)) styleBackups.set(element, element.getAttribute('style'));
          element.textContent = String(text ?? '');
        });
        return elements;
      },
      setAttr(target, name, value) {
        const elements = resolveTargets(target);
        if (!elements.length) throw new Error(`当前预览页找不到元素：${String(target)}`);
        const attr = String(name);
        elements.forEach((element) => {
          const previous = element.getAttribute(attr);
          element.setAttribute(attr, String(value ?? ''));
          addCleanup(() => {
            if (!element.isConnected) return;
            if (previous === null) element.removeAttribute(attr);
            else element.setAttribute(attr, previous);
          });
        });
        return elements;
      },
      addClass(target, className) {
        const elements = resolveTargets(target);
        const names = String(className || '').split(/\s+/).filter(Boolean);
        elements.forEach((element) => {
          const added = names.filter((name) => !element.classList.contains(name));
          element.classList.add(...names);
          if (added.length) addCleanup(() => { if (element.isConnected) element.classList.remove(...added); });
        });
        return elements;
      },
      removeClass(target, className) {
        const elements = resolveTargets(target);
        const names = String(className || '').split(/\s+/).filter(Boolean);
        elements.forEach((element) => {
          const removed = names.filter((name) => element.classList.contains(name));
          element.classList.remove(...names);
          if (removed.length) addCleanup(() => { if (element.isConnected) element.classList.add(...removed); });
        });
        return elements;
      },
      tip(target, text, options = {}) {
        const elements = resolveTargets(target);
        if (!elements.length) throw new Error(`当前预览页找不到元素：${String(target)}`);
        const bubble = doc.createElement('div');
        bubble.className = 'cue-plugin-tip-bubble';
        bubble.textContent = String(text ?? '');
        bubble.style.cssText = 'position:fixed;z-index:2147483647;pointer-events:none;padding:7px 10px;border-radius:8px;background:rgba(20,22,28,.94);color:#fff;font:13px/1.4 system-ui,sans-serif;box-shadow:0 4px 16px rgba(0,0,0,.35);max-width:260px;display:none;';
        (doc.body || doc.documentElement).appendChild(bubble);
        addCleanup(() => bubble.remove());
        elements.forEach((element) => {
          const previousTitle = element.getAttribute('title');
          if (previousTitle === null && options.keepTitle !== false) element.setAttribute('title', String(text ?? ''));
          element.setAttribute('data-cue-plugin-tip', String(text ?? ''));
          const show = () => {
            bubble.textContent = String(text ?? '');
            bubble.style.display = 'block';
            const rect = element.getBoundingClientRect();
            const left = Math.max(8, Math.min((win.innerWidth || 800) - 220, rect.left));
            const top = Math.min((win.innerHeight || 600) - 50, rect.bottom + 8);
            bubble.style.left = `${left}px`;
            bubble.style.top = `${Math.max(8, top)}px`;
          };
          const hide = () => { bubble.style.display = 'none'; };
          element.addEventListener('mouseenter', show);
          element.addEventListener('mouseleave', hide);
          element.addEventListener('focusin', show);
          element.addEventListener('focusout', hide);
          addCleanup(() => {
            element.removeEventListener('mouseenter', show);
            element.removeEventListener('mouseleave', hide);
            element.removeEventListener('focusin', show);
            element.removeEventListener('focusout', hide);
            if (previousTitle === null) element.removeAttribute('title');
            else element.setAttribute('title', previousTitle);
            element.removeAttribute('data-cue-plugin-tip');
          });
        });
        return elements;
      },
      on(target, eventName, handler, options) {
        const elements = resolveTargets(target);
        elements.forEach((element) => {
          element.addEventListener(String(eventName), handler, options);
          addCleanup(() => element.removeEventListener(String(eventName), handler, options));
        });
        return elements;
      },
      cleanup(fn) { addCleanup(fn); },
      log(...args) { try { win.console.log(`[美化拼贴插件:${plugin.name}]`, ...args); } catch { /* 忽略日志失败 */ } },
      _runCleanups() {
        while (localCleanups.length) {
          const fn = localCleanups.pop();
          try { fn(); } catch { /* 清理失败不能阻断其它清理 */ }
        }
        for (const [element, previous] of styleBackups) {
          if (!element?.isConnected) continue;
          try {
            if (previous === null) element.removeAttribute('style');
            else element.setAttribute('style', previous);
          } catch { /* 忽略 */ }
        }
      },
    };
    return api;
  }

  function runJsonPlugin(api, source) {
    const actions = Array.isArray(source.actions) ? source.actions : [];
    if (source.css) api.addStyle(source.css);
    if (source.styles && typeof source.styles === 'object') {
      for (const [selector, styles] of Object.entries(source.styles)) api.setStyle(selector, styles);
    }
    for (const raw of actions) {
      if (!raw || typeof raw !== 'object') continue;
      const action = resolveDeep(raw, api.config);
      const type = String(action.type || action.action || '').toLowerCase();
      if (type === 'style') {
        const selector = action.selector || action.target;
        if (!selector) throw new Error('style 动作缺少 selector。');
        api.setStyle(selector, action.styles || action.style || {});
      } else if (type === 'move' || type === 'insertinto' || type === 'insert-into' || type === 'nest') {
        const selector = action.selector || action.source || action.target;
        const container = action.into || action.container || action.parent || action.to;
        if (!selector || !container) throw new Error(`${type} 动作缺少 selector 或 into。`);
        api.move(selector, container, { position: action.position || 'append' });
      } else if (type === 'tip' || type === 'tooltip') {
        api.tip(action.selector || action.target, action.text || action.content || '', action.options || {});
      } else if (type === 'css' || type === 'addstyle') {
        api.addStyle(action.css || action.code || '');
      } else if (type === 'class' || type === 'classlist') {
        if (action.add) api.addClass(action.selector || action.target, action.add);
        if (action.remove) api.removeClass(action.selector || action.target, action.remove);
      } else if (type === 'attr' || type === 'attribute') {
        const attrs = action.attrs || action.attributes || {};
        for (const [name, value] of Object.entries(attrs)) api.setAttr(action.selector || action.target, name, value);
      } else if (type === 'text') {
        api.setText(action.selector || action.target, action.text || action.content || '');
      } else if (type === 'hide') {
        api.setStyle(action.selector || action.target, { display: 'none' });
      } else if (type === 'show') {
        api.setStyle(action.selector || action.target, { display: action.display || 'block' });
      } else if (type === 'wrap') {
        const selector = action.selector || action.target;
        const element = api.$(selector);
        if (!element) throw new Error(`当前预览页找不到元素：${selector}`);
        const wrapper = api.create(action.tag || 'div', { class: action.className || '', style: action.styles || {} });
        if (!element.parentNode) throw new Error('要包裹的元素没有父节点。');
        element.parentNode.insertBefore(wrapper, element);
        wrapper.appendChild(element);
        api.cleanup(() => { if (wrapper.isConnected && element.parentNode === wrapper) wrapper.parentNode.insertBefore(element, wrapper); wrapper.remove(); });
      } else if (type) {
        throw new Error(`不认识的 JSON 动作：${type}`);
      }
    }
  }

  function cleanupPlugin(id) {
    const cleanup = cleanups.get(id);
    cleanups.delete(id);
    signatures.delete(id);
    if (cleanup) {
      try { cleanup(); } catch { /* 清理失败不影响后续 */ }
    }
  }

  function applyPlugin(plugin) {
    const api = makeApi(plugin, plugin.config || {});
    let resultCleanup = null;
    try {
      if (plugin.type === 'css') {
        api.addStyle(plugin.code);
      } else if (plugin.type === 'json') {
        let parsed;
        try { parsed = JSON.parse(plugin.code); } catch { throw new Error('JSON 插件内容不是有效 JSON。'); }
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('JSON 插件最外层需要是对象。');
        const config = { ...normalizePluginConfig(parsed.config), ...(plugin.config || {}) };
        api.config = config;
        runJsonPlugin(api, parsed);
      } else if (plugin.type === 'js') {
        const fn = new win.Function('api', '"use strict";\n' + plugin.code);
        const returned = fn(api);
        if (typeof returned === 'function') api.cleanup(returned);
      } else {
        throw new Error('不支持的插件类型。');
      }
      cleanups.set(plugin.id, () => api._runCleanups());
      signatures.set(plugin.id, JSON.stringify({ type: plugin.type, code: plugin.code, config: plugin.config, enabled: true }));
      notify(plugin, 'running');
    } catch (error) {
      // 失败时也要把已经改过的 DOM 恢复，避免半成品插件留在预览里。
      try { api._runCleanups(); } catch { /* 忽略 */ }
      cleanups.delete(plugin.id);
      signatures.delete(plugin.id);
      notify(plugin, 'error', String(error?.message || error || '插件运行失败').slice(0, 300));
    }
  }

  function sync(plugins = []) {
    if (disposed) return;
    const list = normalizePlugins(plugins);
    const enabled = list.filter((plugin) => plugin.enabled);
    const nextSignatures = new Map(enabled.map((plugin) => [plugin.id, JSON.stringify({ type: plugin.type, code: plugin.code, config: plugin.config, enabled: true })]));
    let changed = nextSignatures.size !== signatures.size;
    if (!changed) {
      for (const [id, signature] of nextSignatures) if (signatures.get(id) !== signature) { changed = true; break; }
    }
    if (!changed) return;
    // 全量重放：先把旧插件按相反顺序清理，再按列表顺序应用，移动/层级才可预测。
    for (const id of Array.from(cleanups.keys()).reverse()) cleanupPlugin(id);
    for (const plugin of list) {
      if (!plugin.enabled) notify(plugin, 'idle');
    }
    for (const plugin of enabled) {
      applyPlugin(plugin);
    }
  }

  function dispose() {
    disposed = true;
    for (const id of Array.from(cleanups.keys()).reverse()) cleanupPlugin(id);
    cleanups.clear();
    signatures.clear();
  }

  return { sync, dispose };
}

export const PLUGIN_TUTORIALS = [
  {
    id: 'move-button',
    title: '怎么把一个按钮挪到别处',
    type: 'js',
    name: '菜单按钮挪到右侧',
    summary: '用 api.move 把输入栏左边的菜单按钮挪到右侧发送区；点击功能仍然保留，停用插件会自动放回原位。',
    steps: ['先找到要移动的按钮选择器，例如 #options_button。', '再找它要去的新容器，例如 #rightSendForm。', '在插件里调用 api.move，位置可选 append、prepend、before、after。', '停用或删除插件，按钮会自动回到原来的位置。'],
    code: `// 把输入栏左边的菜单按钮挪到右侧发送区
api.move('#options_button', '#rightSendForm', { position: 'append' });

// 顺手给它一点高亮，方便看清挪到哪里了
api.addStyle(\`
  #rightSendForm #options_button {
    color: #ffd479;
    background: rgba(255, 212, 121, .14);
    border-radius: 10px;
  }
\`);`,
    note: '移动的是真实 DOM 节点，不是复制一个假按钮；原来的点击事件会跟着节点一起走。',
  },
  {
    id: 'nest-button',
    title: '把原有跳转按钮塞进另一个容器',
    type: 'js',
    name: '扩展按钮塞进自建小盒',
    summary: '先创建一个自己的小容器，再把原来的扩展按钮塞进去；这样能重排位置，又不会丢掉原来的跳转功能。',
    steps: ['用 api.create 建一个自己的小容器。', '把容器放到你想让它出现的地方，例如 #rightSendForm 最前面。', '用 api.move 把原有的 #extensionsMenuButton 塞进这个容器。', '用 api.addStyle 给容器加样式；停用插件会恢复原位置。'],
    code: `// 1. 做一个自己的小盒子
const holder = api.create('div', { id: 'cue-my-quick-holder' });

// 2. 把小盒子放到右侧发送区最前面
api.$('#rightSendForm').prepend(holder);

// 3. 把原有的“扩展菜单”按钮塞进小盒子
api.move('#extensionsMenuButton', holder, { position: 'append' });

// 4. 给小盒子一点样式
api.addStyle(\`
  #cue-my-quick-holder {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 3px;
    border-radius: 12px;
    background: rgba(255, 255, 255, .08);
  }
\`);`,
    note: '容器可以是新建的，也可以是页面上已有的容器；只要把目标换成已有选择器即可。',
  },
  {
    id: 'invert-mode',
    title: '怎么做一个反色插件',
    type: 'css',
    name: '聊天区反色模式',
    summary: '给聊天区和输入栏加 invert 与 hue-rotate，再把图片反回来，避免头像和表情包变成怪颜色。',
    steps: ['在插件页选择 CSS 插件，粘贴下面代码。', '启用后看中央真实预览，聊天区会变成反色。', '如果只想反色某一块，把 #chat 换成对应区域选择器。', '图片记得再反一次，否则头像会变成负片。'],
    code: `/* 反色模式：只给聊天区和输入栏反色，图片再反回来 */
#chat,
#send_form {
  filter: invert(1) hue-rotate(180deg);
}

#chat img,
#chat .avatar img,
#send_form img {
  filter: invert(1) hue-rotate(180deg);
}`,
    note: 'invert(1) 会把黑变白；hue-rotate(180deg) 把色相转回来，看起来不会偏紫。',
  },
  {
    id: 'plugin-color',
    title: '怎么调整插件颜色',
    type: 'json',
    name: '输入栏主题色',
    summary: 'JSON 插件把颜色放进 config，动作里用 {{accent}} 占位；改一个颜色值，整组样式一起变。',
    steps: ['导入或新建一个 JSON 插件。', '在 config 里改 accent 的颜色值。', '在 actions 的 styles 里用 {{accent}} 引用。', '启用后输入栏边框、按钮和提示文字会一起换色。'],
    code: `{
  "name": "输入栏主题色",
  "description": "改 config.accent 就能整组换色",
  "config": {
    "accent": "#ffb347",
    "tipText": "打开扩展菜单"
  },
  "actions": [
    {
      "type": "style",
      "selector": "#send_form",
      "styles": {
        "border-color": "{{accent}}",
        "box-shadow": "0 0 0 2px {{accent}} inset"
      }
    },
    {
      "type": "style",
      "selector": "#options_button",
      "styles": {
        "color": "{{accent}}"
      }
    },
    {
      "type": "tip",
      "selector": "#extensionsMenuButton",
      "text": "{{tipText}}"
    }
  ]
}`,
    note: 'JSON 插件不用写 JavaScript；内置运行器会按 actions 逐条执行，并在停用时自动还原。',
  },
  {
    id: 'plugin-tip',
    title: '怎么给页面加提示词 / 悬浮提示',
    type: 'js',
    name: '按钮悬浮提示',
    summary: '用 api.tip 给按钮加鼠标悬浮提示，鼠标移上去会出现一个小气泡；手机点按聚焦也能看到。',
    steps: ['选择 JS 插件。', '用 api.tip(选择器, 提示文字) 给一个或多个按钮加提示。', '提示文字用白话写清楚这个按钮做什么。', '停用插件后提示和气泡都会清理掉。'],
    code: `// 给顶栏和输入栏的按钮加悬浮提示
api.tip('#options_button', '打开更多选项菜单');
api.tip('#extensionsMenuButton', '打开扩展菜单：角色、世界书等');
api.tip('#send_form', '在这里输入消息，回车发送');

// 让提示气泡在深色背景上也看得清
api.addStyle(\`
  .cue-plugin-tip-bubble {
    border: 1px solid rgba(255, 255, 255, .2);
    letter-spacing: .2px;
  }
\`);`,
    note: '提示只在你自己的预览里显示，不会写进酒馆设置，也不会改按钮文字。',
  },
  {
    id: 'avatar-fix',
    title: '怎么解决头像变形 / 被裁切的问题',
    type: 'css',
    name: '头像不变形修正',
    summary: '头像被拉长、压扁或只露出一半时，用 object-fit: cover 加 overflow: hidden 和圆角把头像裁整齐。',
    steps: ['先确认头像容器的选择器，常见是 .avatar img 和 .mes .avatar img。', '给图片加 object-fit: cover 和 object-position: center top。', '给容器加 overflow: hidden 和 border-radius，让头像变圆也不溢出。', '如果头像被别处的 width/height 拉变形，用 !important 覆盖。'],
    code: `/* 头像修正：不变形、不溢出、裁成圆形 */
.avatar,
.mes .avatar {
  overflow: hidden !important;
  border-radius: 50% !important;
}

.avatar img,
.mes .avatar img,
#avatar_div_div img {
  width: 100% !important;
  height: 100% !important;
  object-fit: cover !important;
  object-position: center top !important;
  border-radius: 50% !important;
  display: block !important;
}`,
    note: 'object-fit: cover 会保留比例并裁掉多余部分；如果头像还是被拉长，检查有没有别的规则把 height 写死。',
  },
];

export function pluginTutorialById(id) {
  return PLUGIN_TUTORIALS.find((item) => item.id === id) || null;
}

export function pluginTutorialsText() {
  return PLUGIN_TUTORIALS.map((item) => `${item.title}\n${item.summary}\n${item.code}`).join('\n\n');
}


// 未连接 AI 时，插件工坊用六篇教程兜底：给完整可复制示例，并说明没有连接 AI。
export function localPluginTeachReply(prompt = '') {
  const text = String(prompt || '').toLowerCase();
  let tutorial = PLUGIN_TUTORIALS[0];
  if (/反色|负片|invert/.test(text)) tutorial = PLUGIN_TUTORIALS.find((item) => item.id === 'invert-mode');
  else if (/颜色|配色|换色|accent|color/.test(text)) tutorial = PLUGIN_TUTORIALS.find((item) => item.id === 'plugin-color');
  else if (/提示|悬浮|tooltip|tip|气泡提示/.test(text)) tutorial = PLUGIN_TUTORIALS.find((item) => item.id === 'plugin-tip');
  else if (/头像|avatar|变形|裁切/.test(text)) tutorial = PLUGIN_TUTORIALS.find((item) => item.id === 'avatar-fix');
  else if (/塞进|容器|嵌套|包起来|里面/.test(text)) tutorial = PLUGIN_TUTORIALS.find((item) => item.id === 'nest-button');
  else if (/移动|挪|跳转|按钮.*别处|位置/.test(text)) tutorial = PLUGIN_TUTORIALS.find((item) => item.id === 'move-button');
  else if (/教程|怎么|如何|新手|入门|插件/.test(text)) tutorial = PLUGIN_TUTORIALS[0];
  if (!tutorial) tutorial = PLUGIN_TUTORIALS[0];
  return {
    reply: `还没有连接 AI 服务，这次用工作台内置的插件教程回答：${tutorial.title}。\n${tutorial.summary}\n先看下面的完整示例；点「试运行这个插件」会在预览里临时生效，点「同意并加入插件列表」才会保存到作品。`,
    steps: tutorial.steps,
    local: true,
    pluginDraft: {
      name: tutorial.name,
      type: tutorial.type,
      code: tutorial.code,
      config: {},
      description: tutorial.summary,
      summary: tutorial.summary,
    },
  };
}
