import { TARGETS } from './targets.js';

const PROJECT_VERSION = 2;
const MAX_COMPONENTS = 80;
const MAX_CUSTOM_CSS = 120000;
const MAX_CUSTOM_JS = 120000;
const MAX_CHAT_TURNS = 12;
const MAX_PROJECT_ASSET_BYTES = 40 * 1024 * 1024;
const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1', '[::1]']);
const TARGET_BY_ID = new Map(TARGETS.map((target) => [target.id, target]));
const SHADOWS = {
  none: 'none',
  soft: '0 3px 12px rgba(0, 0, 0, 0.18)',
  bold: '0 5px 20px rgba(0, 0, 0, 0.32)',
};
const FONT_FAMILIES = {
  system: 'inherit',
  serif: 'Georgia, "Noto Serif SC", serif',
  sans: 'Arial, "Noto Sans SC", sans-serif',
};
const STYLE_LABELS = {
  backgroundColor: '背景色',
  color: '文字颜色',
  borderColor: '边框颜色',
  borderWidth: '边框粗细',
  borderRadius: '圆角',
  fontSize: '文字大小',
  padding: '内部留白',
  opacity: '透明度',
  shadow: '阴影',
  fontFamily: '字体',
};
const ALLOWED_STYLE_KEYS = new Set(Object.keys(STYLE_LABELS));
const DEFAULT_STYLE = {
  backgroundColor: '#2c3442',
  color: '#edf1f7',
  borderColor: '#59677d',
  borderWidth: 1,
  borderRadius: 12,
  fontSize: 14,
  padding: 10,
  opacity: 100,
  shadow: 'soft',
  fontFamily: 'system',
};

function defaultImageSettings(targetId) {
  const target = TARGET_BY_ID.get(String(targetId));
  const avatar = target?.selector.endsWith('.avatar') && !target.selector.endsWith('.avatar img');
  const message = /\.mes_(?:block|text)$/.test(target?.selector || '');
  return {
    imageAssetId: '',
    imageTreatment: avatar ? 'avatarFrame' : message ? 'topDecoration' : 'background',
    imageFit: 'cover',
    imagePosition: 'center',
    imageRepeat: 'no-repeat',
    imageWidth: 240,
    decorationPadding: 90,
    frameInset: 8,
  };
}

function normalizeImageSettings(value = {}, targetId) {
  const source = value && typeof value === 'object' && !Array.isArray(value) ? value : {};
  const defaults = defaultImageSettings(targetId);
  return {
    imageAssetId: String(source.imageAssetId || '').slice(0, 100),
    imageTreatment: ['background', 'topDecoration', 'avatarFrame'].includes(source.imageTreatment) ? source.imageTreatment : defaults.imageTreatment,
    imageFit: ['cover', 'contain', 'fixed'].includes(source.imageFit) ? source.imageFit : defaults.imageFit,
    imagePosition: ['center', 'center top', 'left top', 'right top'].includes(source.imagePosition) ? source.imagePosition : defaults.imagePosition,
    imageRepeat: ['no-repeat', 'repeat'].includes(source.imageRepeat) ? source.imageRepeat : defaults.imageRepeat,
    imageWidth: clampNumber(source.imageWidth, 40, 640, defaults.imageWidth),
    decorationPadding: clampNumber(source.decorationPadding, 20, 220, defaults.decorationPadding),
    frameInset: clampNumber(source.frameInset, 0, 40, defaults.frameInset),
  };
}

function cssString(value) {
  return `"${String(value || '').replace(/[\\"\n\r\f]/g, (character) => ({ '\\': '\\\\', '"': '\\"', '\n': ' ', '\r': ' ', '\f': ' ' })[character])}"`;
}

function makeId() {
  try { return crypto.randomUUID(); } catch { return `${Date.now()}-${Math.random().toString(36).slice(2)}`; }
}

function clampNumber(value, min, max, fallback) {
  const number = Number(value);
  return Number.isFinite(number) ? Math.round(Math.min(max, Math.max(min, number))) : fallback;
}

function safeColor(value, fallback) {
  const text = String(value || '').trim();
  if (/^#[\da-f]{3}(?:[\da-f]{3})?$/i.test(text)) return text;
  return fallback;
}

function normalizeStyle(value = {}) {
  const source = value && typeof value === 'object' && !Array.isArray(value) ? value : {};
  return {
    backgroundColor: safeColor(source.backgroundColor, DEFAULT_STYLE.backgroundColor),
    color: safeColor(source.color, DEFAULT_STYLE.color),
    borderColor: safeColor(source.borderColor, DEFAULT_STYLE.borderColor),
    borderWidth: clampNumber(source.borderWidth, 0, 8, DEFAULT_STYLE.borderWidth),
    borderRadius: clampNumber(source.borderRadius, 0, 64, DEFAULT_STYLE.borderRadius),
    fontSize: clampNumber(source.fontSize, 10, 40, DEFAULT_STYLE.fontSize),
    padding: clampNumber(source.padding, 0, 40, DEFAULT_STYLE.padding),
    opacity: clampNumber(source.opacity, 10, 100, DEFAULT_STYLE.opacity),
    shadow: Object.hasOwn(SHADOWS, source.shadow) ? source.shadow : DEFAULT_STYLE.shadow,
    fontFamily: Object.hasOwn(FONT_FAMILIES, source.fontFamily) ? source.fontFamily : DEFAULT_STYLE.fontFamily,
  };
}

function escapeHTML(value) {
  return String(value ?? '').replace(/[&<>"']/g, (character) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[character]);
}

function safeFilename(value) {
  return String(value || 'my-style-project').replace(/[\\/:*?"<>|\s]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'my-style-project';
}

function targetDefaults(targetId) {
  const style = { ...DEFAULT_STYLE };
  if (targetId === 'target-006') Object.assign(style, { backgroundColor: '#273143', borderColor: '#43526a', borderWidth: 0, borderRadius: 0, padding: 8, shadow: 'none' });
  if (targetId === 'target-023') Object.assign(style, { backgroundColor: '#303948', borderColor: '#4b5870', borderRadius: 14, padding: 12 });
  if (targetId === 'target-047' || targetId === 'target-048') Object.assign(style, { backgroundColor: '#596b85', borderColor: '#c9d9ee', borderWidth: 2, borderRadius: 50, padding: 2, shadow: 'soft' });
  if (targetId === 'target-066' || targetId === 'target-067') Object.assign(style, { backgroundColor: '#222a37', borderColor: '#49566d', borderRadius: 14, padding: 8, shadow: 'soft' });
  if (targetId === 'target-069') Object.assign(style, { backgroundColor: '#171d27', borderColor: '#526078', borderRadius: 10, padding: 9, shadow: 'none' });
  return style;
}

function defaultComponents() {
  return [
    ['target-006', '顶部栏'],
    ['target-023', '聊天消息气泡'],
    ['target-047', '消息头像'],
    ['target-067', '输入区域'],
  ].map(([targetId, name]) => ({ id: makeId(), targetId, name, style: targetDefaults(targetId) }));
}

function ensureProject(settings) {
  if (!settings.visualProject || typeof settings.visualProject !== 'object' || Array.isArray(settings.visualProject)) {
    settings.visualProject = {
      version: PROJECT_VERSION,
      name: '我的美化项目',
      device: 'mobile',
      liveEnabled: false,
      selectedId: '',
      components: defaultComponents(),
      customCss: '',
      customJs: '',
    };
  }
  const project = settings.visualProject;
  project.id = String(project.id || makeId()).replace(/[^\w-]/g, '').slice(0, 80) || makeId();
  project.version = PROJECT_VERSION;
  project.name = String(project.name || '我的美化项目').slice(0, 80);
  project.device = ['mobile', 'tablet', 'desktop'].includes(project.device) ? project.device : 'mobile';
  project.liveEnabled = project.liveEnabled === true;
  project.customCss = typeof project.customCss === 'string' ? project.customCss.slice(0, MAX_CUSTOM_CSS) : '';
  project.customJs = typeof project.customJs === 'string' ? project.customJs.slice(0, MAX_CUSTOM_JS) : '';
  if (!Array.isArray(project.components)) project.components = defaultComponents();
  project.components = project.components.slice(0, MAX_COMPONENTS).filter((item) => item && typeof item === 'object' && TARGET_BY_ID.has(String(item.targetId))).map((item) => ({
    id: String(item.id || makeId()).slice(0, 80),
    targetId: String(item.targetId),
    name: String(item.name || TARGET_BY_ID.get(String(item.targetId)).label).slice(0, 80),
    style: normalizeStyle(item.style),
    ...normalizeImageSettings(item, item.targetId),
  }));
  if (!project.components.some((item) => item.id === project.selectedId)) project.selectedId = project.components[0]?.id || '';
  if (!settings.visualEditorApi || typeof settings.visualEditorApi !== 'object' || Array.isArray(settings.visualEditorApi)) {
    settings.visualEditorApi = { endpoint: '', model: '' };
  }
  settings.visualEditorApi.endpoint = String(settings.visualEditorApi.endpoint || '').slice(0, 1200);
  settings.visualEditorApi.model = String(settings.visualEditorApi.model || '').slice(0, 200);
  return project;
}

function samplePreviewDocument() {
  return `<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1"><style>
*{box-sizing:border-box}html,body{min-height:100%;margin:0}body{background:#151922;color:#e8edf5;font:14px/1.45 system-ui,-apple-system,"Noto Sans SC",sans-serif}#bg1{min-height:100vh;background:linear-gradient(155deg,#20283a 0%,#131720 65%);padding-bottom:12px}#top-bar{height:54px;display:flex;align-items:center;justify-content:space-between;padding:0 14px;background:#252c39;border-bottom:1px solid #394252;font-weight:700}#sheld{min-height:calc(100vh - 110px);display:flex;flex-direction:column}#chat{display:flex;flex-direction:column;gap:16px;padding:16px 12px;flex:1}.mes{display:flex;align-items:flex-start;gap:9px;max-width:95%}.mes[is_user="true"]{align-self:flex-end;flex-direction:row-reverse}.avatar{width:34px;height:34px;flex:none;display:grid;place-items:center;border-radius:50%;background:#71809b;color:#fff;font-weight:800}.mes_block{min-width:0;padding:10px 12px;border-radius:13px;background:#2b3240;border:1px solid #3b4658}.ch_name{font-size:12px;font-weight:800;color:#c6d6f0;margin-bottom:5px}.mes_text{line-height:1.6;overflow-wrap:anywhere}.mes_text p{margin:0}.mes[is_user="true"] .mes_block{background:#344052}.timestamp{margin-top:5px;font-size:10px;opacity:.62}.preview-caption{padding:7px 12px;color:#9eacc1;font-size:11px;text-align:center}#form_sheld{padding:8px 10px 12px;background:#171c25;border-top:1px solid #30394a}#send_form{display:flex;gap:8px;align-items:flex-end;padding:7px;border-radius:13px;background:#242c3a;border:1px solid #435069}#send_textarea{width:100%;min-height:38px;max-height:90px;resize:none;padding:8px 10px;border-radius:9px;border:1px solid #47546a;background:#171c25;color:#f2f4f8;font:inherit}#send_form button{min-width:54px;min-height:38px;padding:5px 8px;border:0;border-radius:9px;background:#7d94b6;color:#10141c;font:inherit;font-weight:800}
</style></head><body><div id="bg1" data-ve-target="target-003"><header id="top-bar" data-ve-target="target-006"><span>☾　故事会话</span><span>···</span></header><div id="sheld" data-ve-target="target-004"><div class="preview-caption">画布示例 · 点击内容可选中左侧已添加的部件</div><div id="chat" data-ve-target="target-019"><div class="mes" is_user="false" data-ve-target="target-022"><div class="avatar" data-ve-target="target-047">星</div><div class="mes_block" data-ve-target="target-023"><div class="ch_name">星野　<small class="timestamp">刚刚</small></div><div class="mes_text"><p>窗外的雨声渐渐停了。你想先从哪里开始调整这套页面？</p></div></div></div><div class="mes" is_user="true" data-ve-target="target-021"><div class="avatar" data-ve-target="target-049">我</div><div class="mes_block"><div class="ch_name">我</div><div class="mes_text"><p>我想让消息区更柔和一点。</p></div></div></div><div class="mes" is_user="false" data-ve-target="target-022"><div class="avatar" data-ve-target="target-047">星</div><div class="mes_block" data-ve-target="target-023"><div class="ch_name">星野</div><div class="mes_text"><p>可以调整背景色、边框和圆角；这些改动会先显示在预览画布中。</p></div></div></div></div><div id="form_sheld" data-ve-target="target-066"><form id="send_form" data-ve-target="target-067"><textarea id="send_textarea" data-ve-target="target-069" placeholder="写一条消息…"></textarea><button type="button">发送</button></form></div></div></div></body></html>`;
}

export function createVisualEditor({ getSettings, saveSettings, getImageAssets, addImageFromUrl, addImageFromFile } = {}) {
  let root = null;
  let frame = null;
  let activeTab = 'properties';
  let searchQuery = '';
  let apiKey = '';
  let requestController = null;
  let isRequesting = false;
  let pendingSuggestion = null;
  let chatTurns = [];
  let isDestroyed = false;

  function settings() {
    const value = getSettings?.();
    if (!value || typeof value !== 'object') throw new Error('扩展设置尚未加载。');
    return value;
  }

  function project() {
    return ensureProject(settings());
  }

  function selectedComponent() {
    const current = project();
    return current.components.find((item) => item.id === current.selectedId) || null;
  }

  function selectedStyle(component = selectedComponent()) {
    if (!component) return null;
    return pendingSuggestion?.componentId === component.id ? pendingSuggestion.style : component.style;
  }

  function imageAssets() {
    try {
      const items = getImageAssets?.();
      return Array.isArray(items) ? items.filter((item) => item && typeof item.id === 'string') : [];
    } catch { return []; }
  }

  function imageAssetFor(assetId) {
    return imageAssets().find((item) => item.id === assetId) || null;
  }

  function save() {
    try { saveSettings?.(); } catch (error) { setStatus(`保存失败：${error?.message || error}`, true); }
  }

  function setStatus(message, isError = false) {
    const node = root?.querySelector('[data-ve="status"]');
    if (!node) return;
    node.textContent = String(message || '');
    node.dataset.state = isError ? 'error' : 'normal';
  }

  function generateCss({ usePending = false, imageSources = null } = {}) {
    const current = project();
    const rules = [];
    for (const component of current.components) {
      const target = TARGET_BY_ID.get(component.targetId);
      if (!target) continue;
      const style = usePending && pendingSuggestion?.componentId === component.id ? pendingSuggestion.style : component.style;
      const image = normalizeImageSettings(component, component.targetId);
      const asset = imageAssetFor(image.imageAssetId);
      const imageUrl = imageSources?.get(image.imageAssetId) || asset?.src || '';
      const declarations = [
        `background-color: ${style.backgroundColor}`,
        `color: ${style.color}`,
        `border: ${style.borderWidth}px solid ${style.borderColor}`,
        `border-radius: ${style.borderRadius}px`,
        `font-size: ${style.fontSize}px`,
        `padding: ${style.padding}px`,
        `opacity: ${style.opacity / 100}`,
        `box-shadow: ${SHADOWS[style.shadow]}`,
        `font-family: ${FONT_FAMILIES[style.fontFamily]}`,
      ];
      if (imageUrl && image.imageTreatment === 'background') {
        const size = image.imageFit === 'fixed' ? `${image.imageWidth}px auto` : image.imageFit;
        declarations.push(`background-image: url(${cssString(imageUrl)})`, `background-position: ${image.imagePosition}`, `background-size: ${size}`, `background-repeat: ${image.imageRepeat}`);
      } else if (imageUrl && image.imageTreatment === 'topDecoration') {
        declarations.push(`background-image: url(${cssString(imageUrl)})`, 'background-position: center top', `background-size: ${image.imageWidth}px auto`, 'background-repeat: no-repeat', `padding-top: ${image.decorationPadding}px`);
      } else if (imageUrl && image.imageTreatment === 'avatarFrame') {
        declarations.push('position: relative', 'overflow: visible');
      }
      const comment = component.name.replace(/[\r\n*]/g, ' ').slice(0, 70);
      rules.push(`/* ${comment} */\n${target.selector} {\n  ${declarations.join(';\n  ')};\n}`);
      if (imageUrl && image.imageTreatment === 'avatarFrame') {
        rules.push(`${target.selector}::after {\n  content: "";\n  position: absolute;\n  inset: -${image.frameInset}px;\n  background-image: url(${cssString(imageUrl)});\n  background-repeat: no-repeat;\n  background-position: center;\n  background-size: contain;\n  pointer-events: none;\n  z-index: 2;\n}`);
      }
    }
    return rules.join('\n\n');
  }

  function fullCss({ usePending = false, imageSources = null } = {}) {
    const current = project();
    return [generateCss({ usePending, imageSources }), current.customCss].filter(Boolean).join('\n\n');
  }

  function applyLiveStyles() {
    const current = project();
    let style = document.getElementById('cue-collage-visual-live-style');
    if (!current.liveEnabled) {
      style?.remove();
      return;
    }
    if (!style) {
      style = document.createElement('style');
      style.id = 'cue-collage-visual-live-style';
      style.dataset.owner = 'cue-collage-styler';
      document.head?.appendChild(style);
    }
    style.textContent = fullCss();
  }

  function updatePreview() {
    if (!frame) return;
    const doc = frame.contentDocument;
    if (!doc?.head || !doc.body) return;
    let style = doc.getElementById('cue-ve-user-styles');
    if (!style) {
      style = doc.createElement('style');
      style.id = 'cue-ve-user-styles';
      doc.head.appendChild(style);
    }
    style.textContent = `${fullCss({ usePending: true })}\n\n[data-ve-selected="true"]{outline:2px solid #77b8ff!important;outline-offset:2px;}`;
    const selected = selectedComponent();
    const selectedTargetId = selected?.targetId || '';
    doc.querySelectorAll('[data-ve-target]').forEach((node) => {
      node.dataset.veSelected = String(!!selectedTargetId && node.dataset.veTarget === selectedTargetId);
    });
    let inSample = false;
    const selectedTarget = TARGET_BY_ID.get(selectedTargetId);
    try { inSample = !!selectedTarget?.selector && !!doc.querySelector(selectedTarget.selector); } catch { /* 不支持的状态或伪元素不计入示例区域。 */ }
    const previewLabel = root?.querySelector('[data-ve="preview-target-label"]');
    if (previewLabel && selected) previewLabel.textContent = inSample ? selected.name : `${selected.name} · 示例画布暂无此区域`;
    const device = project().device;
    frame.dataset.device = device;
    if (frame.parentElement) frame.parentElement.dataset.device = device;
    if (project().liveEnabled) applyLiveStyles();
  }

  function makeRoot() {
    const element = document.createElement('section');
    element.className = 'cue-ve-app';
    element.setAttribute('role', 'dialog');
    element.setAttribute('aria-modal', 'true');
    element.setAttribute('aria-label', '可视化美化编辑台');
    element.innerHTML = `
      <header class="cue-ve-topbar">
        <div class="cue-ve-brand"><span class="cue-ve-brand-mark">✦</span><div><strong>美化编辑台</strong><small>看着画布改，不用先懂代码</small></div></div>
        <label class="cue-ve-project-name">项目名称<input type="text" maxlength="80" data-ve-field="projectName" aria-label="项目名称"></label>
        <div class="cue-ve-top-actions">
          <label class="cue-ve-live"><input type="checkbox" data-ve-field="liveEnabled"><span>在酒馆页面试用</span></label>
          <button type="button" class="cue-ve-button" data-ve-action="save">保存</button>
          <button type="button" class="cue-ve-button cue-ve-button-secondary" data-ve-action="export-project">导出项目</button>
          <button type="button" class="cue-ve-icon-button" data-ve-action="close" aria-label="关闭编辑台">关闭</button>
        </div>
      </header>
      <div class="cue-ve-workspace">
        <aside class="cue-ve-panel cue-ve-left">
          <div class="cue-ve-panel-heading"><div><h2>组件库</h2><p>先挑一个想调整的酒馆区域</p></div><span class="cue-ve-count" data-ve="component-count"></span></div>
          <div class="cue-ve-user-components" data-ve="component-list"></div>
          <details class="cue-ve-catalog" open>
            <summary>添加预设区域（共 ${TARGETS.length} 项）</summary>
            <label class="cue-ve-search">搜索名称<input type="search" data-ve-field="search" placeholder="例如：头像、聊天、输入框"></label>
            <div class="cue-ve-target-list" data-ve="target-list"></div>
          </details>
          <p class="cue-ve-help">区域名称用白话显示；展开后可以查看对应的页面位置说明。</p>
        </aside>
        <main class="cue-ve-center">
          <div class="cue-ve-canvas-toolbar">
            <div><strong>实时预览</strong><span data-ve="preview-target-label">点选画布里的内容开始编辑</span></div>
            <div class="cue-ve-device-switch" role="group" aria-label="预览设备">
              <button type="button" data-ve-device="desktop">桌面</button>
              <button type="button" data-ve-device="tablet">平板</button>
              <button type="button" data-ve-device="mobile">手机</button>
            </div>
          </div>
          <div class="cue-ve-canvas">
            <div class="cue-ve-device-frame" data-device="mobile"><iframe title="SillyTavern 页面示例预览" sandbox="allow-same-origin" data-ve="frame"></iframe><iframe title="隔离 JavaScript 示例预览" sandbox="allow-scripts" data-ve="script-frame" hidden></iframe></div>
          </div>
          <div class="cue-ve-bottom-status" data-ve="status" role="status">改动会自动保存到本设备；真实页面试用默认关闭。</div>
        </main>
        <aside class="cue-ve-panel cue-ve-right">
          <nav class="cue-ve-tabs" role="tablist" aria-label="属性、助手与代码">
            <button type="button" role="tab" data-ve-tab="properties">属性</button>
            <button type="button" role="tab" data-ve-tab="assistant">聊天助手</button>
            <button type="button" role="tab" data-ve-tab="code">代码与导出</button>
          </nav>
          <div class="cue-ve-inspector" data-ve="inspector"></div>
        </aside>
      </div>
      <input type="file" accept="application/json,.json" data-ve="import-file" hidden>
      <input type="file" accept="text/css,.css" data-ve="import-css-file" hidden>
      <input type="file" accept="text/javascript,application/javascript,.js" data-ve="import-js-file" hidden>
    `;
    return element;
  }

  function renderComponentList() {
    const list = root?.querySelector('[data-ve="component-list"]');
    if (!list) return;
    const current = project();
    root.querySelector('[data-ve="component-count"]').textContent = `${current.components.length} 项`;
    if (!current.components.length) {
      list.innerHTML = '<p class="cue-ve-empty">还没有添加内容。到下面的“添加预设区域”挑一个，画布里就能预览它。</p>';
      return;
    }
    list.innerHTML = current.components.map((component) => {
      const target = TARGET_BY_ID.get(component.targetId);
      return `<div class="cue-ve-component-row${component.id === current.selectedId ? ' is-selected' : ''}">
        <button type="button" class="cue-ve-component-select" data-ve-action="select-component" data-ve-id="${escapeHTML(component.id)}"><strong>${escapeHTML(component.name)}</strong><small>${escapeHTML(target?.label || '区域')}</small></button>
        <button type="button" class="cue-ve-remove" data-ve-action="remove-component" data-ve-id="${escapeHTML(component.id)}" aria-label="移除 ${escapeHTML(component.name)}">×</button>
      </div>`;
    }).join('');
  }

  function renderTargetCatalog() {
    const container = root?.querySelector('[data-ve="target-list"]');
    if (!container) return;
    const query = searchQuery.trim().toLocaleLowerCase();
    const groups = new Map();
    const currentIds = new Set(project().components.map((component) => component.targetId));
    for (const target of TARGETS) {
      const haystack = `${target.label} ${target.selector} ${target.group}`.toLocaleLowerCase();
      if (query && !haystack.includes(query)) continue;
      if (!groups.has(target.group)) groups.set(target.group, []);
      groups.get(target.group).push(target);
    }
    if (!groups.size) {
      container.innerHTML = '<p class="cue-ve-empty">没有找到这个区域。换个词试试，例如“头像”或“聊天”。</p>';
      return;
    }
    container.innerHTML = Array.from(groups, ([group, targets], index) => `<details class="cue-ve-target-group"${query || index === 0 ? ' open' : ''}>
      <summary>${escapeHTML(group)}<span>${targets.length}</span></summary>
      <div class="cue-ve-target-group-items">${targets.map((target) => `<div class="cue-ve-target-row">
        <button type="button" class="cue-ve-target-add" data-ve-action="add-target" data-ve-target-id="${escapeHTML(target.id)}" ${currentIds.has(target.id) ? 'disabled' : ''}>
          <strong>${escapeHTML(target.label)}</strong><small>${currentIds.has(target.id) ? '已在项目中' : '点此添加'}</small>
        </button>
        <details class="cue-ve-target-info"><summary aria-label="查看页面位置说明">说明</summary><code>${escapeHTML(target.selector)}</code></details>
      </div>`).join('')}</div>
    </details>`).join('');
  }

  function renderPropertyInspector() {
    const inspector = root?.querySelector('[data-ve="inspector"]');
    if (!inspector) return;
    const component = selectedComponent();
    if (!component) {
      inspector.innerHTML = '<div class="cue-ve-empty cue-ve-empty-large"><strong>先选一个内容</strong><p>从左侧加入区域，或直接点中间预览画布里的示例。</p></div>';
      return;
    }
    const target = TARGET_BY_ID.get(component.targetId);
    const style = selectedStyle(component);
    const pendingNote = pendingSuggestion?.componentId === component.id ? '<p class="cue-ve-pending-note">当前显示的是 AI 建议预览；点击“接受并保存”前，不会覆盖已保存设置。</p>' : '';
    inspector.innerHTML = `${pendingNote}
      <div class="cue-ve-inspector-heading"><span class="cue-ve-eyebrow">正在编辑</span><strong>${escapeHTML(target?.label || '区域')}</strong><details><summary>查看页面位置</summary><code>${escapeHTML(target?.selector || '')}</code></details></div>
      <label class="cue-ve-field cue-ve-field-text">内容名称<input type="text" maxlength="80" data-ve-field="componentName" value="${escapeHTML(component.name)}"></label>
      <section class="cue-ve-property-group"><h3>外观</h3>
        ${colorField('backgroundColor', style.backgroundColor)}
        ${colorField('color', style.color)}
        ${colorField('borderColor', style.borderColor)}
        ${rangeField('borderWidth', style.borderWidth, 0, 8, 'px')}
        ${rangeField('borderRadius', style.borderRadius, 0, 64, 'px')}
        ${rangeField('fontSize', style.fontSize, 10, 40, 'px')}
        ${rangeField('padding', style.padding, 0, 40, 'px')}
        ${rangeField('opacity', style.opacity, 10, 100, '%')}
        <label class="cue-ve-field">阴影<select data-ve-style="shadow">${Object.entries({ none: '无', soft: '柔和', bold: '明显' }).map(([value, label]) => `<option value="${value}"${style.shadow === value ? ' selected' : ''}>${label}</option>`).join('')}</select></label>
        <label class="cue-ve-field">字体<select data-ve-style="fontFamily">${Object.entries({ system: '跟随酒馆', serif: '衬线体', sans: '无衬线体' }).map(([value, label]) => `<option value="${value}"${style.fontFamily === value ? ' selected' : ''}>${label}</option>`).join('')}</select></label>
      </section>
      ${renderImageInspector(component)}
      <div class="cue-ve-inspector-actions"><button type="button" class="cue-ve-button cue-ve-button-secondary" data-ve-action="reset-style">恢复这个内容的初始样式</button></div>
      ${pendingSuggestion?.componentId === component.id ? renderPendingSuggestion() : ''}`;
  }

  function renderImageInspector(component) {
    const image = normalizeImageSettings(component, component.targetId);
    const target = TARGET_BY_ID.get(component.targetId);
    const assets = imageAssets();
    const asset = assets.find((item) => item.id === image.imageAssetId);
    const options = assets.map((item) => `<option value="${escapeHTML(item.id)}"${item.id === image.imageAssetId ? ' selected' : ''}>${escapeHTML(item.name || '未命名图片')}${item.url ? ' · HTTPS' : ''}</option>`).join('');
    const treatments = [['background', '铺在选中区域背景'], ['topDecoration', '消息顶部装饰'], ['avatarFrame', '头像透明装饰框']].filter(([value]) => {
      if (value === 'avatarFrame') return target?.selector.endsWith('.avatar') && !target.selector.endsWith('.avatar img');
      if (value === 'topDecoration') return /\.mes_(?:block|text)$/.test(target?.selector || '');
      return true;
    });
    return `<section class="cue-ve-property-group cue-ve-image-group"><h3>图片图源</h3>
      <p class="cue-ve-image-help">选一张图片并选显示方式，编辑台会为当前区域生成规范 CSS；画布会立即预览。</p>
      <label class="cue-ve-field">从本地素材库选择<select data-ve-image="imageAssetId"><option value="">不使用图片</option>${options}</select></label>
      ${asset?.src ? `<img class="cue-ve-image-preview" src="${escapeHTML(asset.src)}" alt="${escapeHTML(asset.name || '当前图源预览')}">` : ''}
      <label class="cue-ve-field">上传图片到素材库<input type="file" accept="image/png,image/webp,image/jpeg,image/gif,image/avif,.png,.webp,.jpg,.jpeg,.gif,.avif" data-ve-image-file></label>
      <label class="cue-ve-field">或者粘贴 HTTPS 图片直链<input type="url" data-ve-image-url placeholder="https://…" inputmode="url"></label>
      <button type="button" class="cue-ve-button cue-ve-button-secondary cue-ve-add-image-url" data-ve-action="add-image-url">添加直链并选用</button>
      <label class="cue-ve-field">图片怎么显示<select data-ve-image="imageTreatment">${treatments.map(([value, label]) => `<option value="${value}"${image.imageTreatment === value ? ' selected' : ''}>${label}</option>`).join('')}</select></label>
      ${image.imageTreatment === 'avatarFrame' ? `<label class="cue-ve-field">装饰框向头像外扩<output data-ve-image-output="frameInset">${image.frameInset}px</output><input type="range" min="0" max="40" data-ve-image="frameInset" value="${image.frameInset}"></label>` : ''}
      ${image.imageTreatment === 'topDecoration' ? `<label class="cue-ve-field">给装饰留出顶部空间<output data-ve-image-output="decorationPadding">${image.decorationPadding}px</output><input type="range" min="20" max="220" data-ve-image="decorationPadding" value="${image.decorationPadding}"></label>` : ''}
      ${image.imageTreatment !== 'avatarFrame' ? `<label class="cue-ve-field">图片尺寸<select data-ve-image="imageFit"><option value="cover"${image.imageFit === 'cover' ? ' selected' : ''}>铺满区域（可能裁切）</option><option value="contain"${image.imageFit === 'contain' ? ' selected' : ''}>完整显示（可能留空）</option><option value="fixed"${image.imageFit === 'fixed' ? ' selected' : ''}>固定宽度</option></select></label>` : ''}
      ${image.imageFit === 'fixed' || image.imageTreatment === 'topDecoration' ? `<label class="cue-ve-field">图片宽度<output data-ve-image-output="imageWidth">${image.imageWidth}px</output><input type="range" min="40" max="640" step="10" data-ve-image="imageWidth" value="${image.imageWidth}"></label>` : ''}
      ${image.imageTreatment === 'background' ? `<label class="cue-ve-field">图片位置<select data-ve-image="imagePosition">${[['center', '居中'], ['center top', '居中靠上'], ['left top', '左上'], ['right top', '右上']].map(([value, label]) => `<option value="${value}"${image.imagePosition === value ? ' selected' : ''}>${label}</option>`).join('')}</select></label>
      <label class="cue-ve-field">小图是否重复<select data-ve-image="imageRepeat"><option value="no-repeat"${image.imageRepeat === 'no-repeat' ? ' selected' : ''}>不重复</option><option value="repeat"${image.imageRepeat === 'repeat' ? ' selected' : ''}>重复铺满</option></select></label>` : ''}
      ${!asset && image.imageAssetId ? '<p class="cue-ve-image-help">项目里引用的本地图源当前未找到；重新上传图片或重新导入带素材的项目。</p>' : ''}
    </section>`;
  }

  function colorField(key, value) {
    return `<label class="cue-ve-field cue-ve-color-field"><span>${STYLE_LABELS[key]}</span><span class="cue-ve-color-control"><input type="color" data-ve-style="${key}" value="${escapeHTML(value)}"><output>${escapeHTML(value)}</output></span></label>`;
  }

  function rangeField(key, value, min, max, suffix) {
    return `<label class="cue-ve-field cue-ve-range-field"><span>${STYLE_LABELS[key]}<output data-ve-output="${key}">${value}${suffix}</output></span><input type="range" min="${min}" max="${max}" step="1" data-ve-style="${key}" value="${value}"></label>`;
  }

  function renderPendingSuggestion() {
    if (!pendingSuggestion) return '';
    const entries = pendingSuggestion.changedKeys.map((key) => `<li><span>${STYLE_LABELS[key]}</span><code>${escapeHTML(String(pendingSuggestion.before[key]))} → ${escapeHTML(String(pendingSuggestion.style[key]))}</code></li>`).join('');
    return `<section class="cue-ve-proposal"><h3>AI 建议预览</h3><p>${escapeHTML(pendingSuggestion.summary)}</p><ul>${entries}</ul><div><button type="button" class="cue-ve-button" data-ve-action="accept-suggestion">接受并保存</button><button type="button" class="cue-ve-button cue-ve-button-secondary" data-ve-action="discard-suggestion">撤销预览</button></div></section>`;
  }

  function renderAssistant() {
    const inspector = root?.querySelector('[data-ve="inspector"]');
    if (!inspector) return;
    const component = selectedComponent();
    const api = settings().visualEditorApi;
    inspector.innerHTML = `<div class="cue-ve-assistant">
      <div class="cue-ve-assistant-intro"><strong>用聊天说你想怎么改</strong><p>助手只会建议颜色、圆角、间距等属性；画布先预览，你点“接受并保存”后才写入项目。不会执行 AI 生成的代码。</p></div>
      <details class="cue-ve-api-settings"><summary>连接 AI 服务</summary>
        <label class="cue-ve-field">Chat Completions API 地址<input type="url" data-ve-api="endpoint" value="${escapeHTML(api.endpoint)}" placeholder="https://服务地址/v1/chat/completions" autocomplete="url"></label>
        <label class="cue-ve-field">模型名称<input type="text" data-ve-api="model" value="${escapeHTML(api.model)}" placeholder="填写服务支持的模型名" autocomplete="off"></label>
        <label class="cue-ve-field">API Key（只在此编辑台打开时保留）<input type="password" data-ve-api="key" value="${escapeHTML(apiKey)}" placeholder="可留空；不会保存或导出" autocomplete="off"></label>
        <p>问题、最近几轮视觉编辑对话、选中区域和属性值会发给你配置的 API。Key 只留在当前页面内存中，关闭编辑台即清除。</p>
      </details>
      <div class="cue-ve-chat-log" data-ve="chat-log" aria-live="polite">${chatTurns.length ? chatTurns.map((turn) => `<div class="cue-ve-chat-turn is-${turn.role}"><b>${turn.role === 'user' ? '你' : '编辑助手'}</b><p>${escapeHTML(turn.text)}</p></div>`).join('') : '<p class="cue-ve-empty">例如：“把选中的消息气泡改成淡蓝色，圆角再大一些。”</p>'}</div>
      <div class="cue-ve-chat-error" data-ve="assistant-status" role="status"></div>
      ${pendingSuggestion ? renderPendingSuggestion() : ''}
      <form data-ve="assistant-form" class="cue-ve-chat-form"><label for="cue-ve-chat-input">调整想法</label><textarea id="cue-ve-chat-input" rows="3" maxlength="1200" placeholder="告诉助手你想怎么调整…"${component ? '' : ' disabled'}></textarea><button type="submit" class="cue-ve-button"${!component || isRequesting ? ' disabled' : ''}>${isRequesting ? '正在想…' : '询问并预览'}</button></form>
    </div>`;
    const log = inspector.querySelector('[data-ve="chat-log"]');
    if (log) log.scrollTop = log.scrollHeight;
  }

  function renderCode() {
    const inspector = root?.querySelector('[data-ve="inspector"]');
    if (!inspector) return;
    const current = project();
    inspector.innerHTML = `<div class="cue-ve-code-panel">
      <p>日常调整请在“属性”里点选控件；这里可以直接编辑、保存并导出 CSS / JS 文本。</p>
      <label class="cue-ve-field">由属性生成的 CSS（自动更新）<textarea rows="10" readonly data-ve="generated-css">${escapeHTML(generateCss())}</textarea></label>
      <label class="cue-ve-field">自定义 CSS（保存后用于预览和可选的真实页面试用）<textarea rows="8" spellcheck="false" data-ve-code="customCss" placeholder="/* 可以在这里补充自己的 CSS */">${escapeHTML(current.customCss)}</textarea></label>
      <label class="cue-ve-field">自定义 JavaScript（保存与导出；手动在隔离画布预览）<textarea rows="8" spellcheck="false" data-ve-code="customJs" placeholder="// 把自己的脚本内容保存在项目里">${escapeHTML(current.customJs)}</textarea></label>
      <div class="cue-ve-code-actions">
        <button type="button" class="cue-ve-button cue-ve-button-secondary" data-ve-action="preview-js">在隔离画布预览 JS</button>
        <button type="button" class="cue-ve-button cue-ve-button-secondary" data-ve-action="stop-preview-js">结束 JS 预览</button>
        <button type="button" class="cue-ve-button" data-ve-action="apply-tavern-css">写入酒馆自定义 CSS</button>
        <button type="button" class="cue-ve-button cue-ve-button-secondary" data-ve-action="copy-css">复制 CSS</button>
        <button type="button" class="cue-ve-button cue-ve-button-secondary" data-ve-action="download-css">下载 CSS</button>
        <button type="button" class="cue-ve-button cue-ve-button-secondary" data-ve-action="import-css">导入 CSS 文件</button>
        <button type="button" class="cue-ve-button cue-ve-button-secondary" data-ve-action="download-js">下载 JS</button>
        <button type="button" class="cue-ve-button cue-ve-button-secondary" data-ve-action="import-js">导入 JS 文件</button>
        <button type="button" class="cue-ve-button cue-ve-button-secondary" data-ve-action="import-project">导入项目</button>
      </div>
      <p class="cue-ve-code-warning">导入 CSS/JS 会替换当前对应代码框并保存到项目。JS 只有点击“在隔离画布预览 JS”后才运行在隔离示例页，不能访问酒馆真实页面；再次点击会刷新预览。写入酒馆时只更新本项目 CSS 标记块，其余自定义 CSS 会保留。</p>
      <p class="cue-ve-code-warning">真实页面试用会把生成的 CSS 和自定义 CSS 注入当前酒馆页面；自定义代码只应使用你信任的内容。AI 只能提议已限制的属性，不会生成或运行代码。</p>
    </div>`;
  }

  function renderInspector() {
    root?.querySelectorAll('[data-ve-tab]').forEach((button) => {
      const active = button.dataset.veTab === activeTab;
      button.setAttribute('aria-selected', String(active));
      button.classList.toggle('is-active', active);
    });
    if (activeTab === 'assistant') renderAssistant();
    else if (activeTab === 'code') renderCode();
    else renderPropertyInspector();
  }

  function renderAll() {
    if (!root) return;
    const current = project();
    root.querySelector('[data-ve-field="projectName"]').value = current.name;
    root.querySelector('[data-ve-field="liveEnabled"]').checked = current.liveEnabled;
    root.querySelectorAll('[data-ve-device]').forEach((button) => {
      button.classList.toggle('is-active', button.dataset.veDevice === current.device);
      button.setAttribute('aria-pressed', String(button.dataset.veDevice === current.device));
    });
    renderComponentList();
    renderTargetCatalog();
    root.querySelector('[data-ve="preview-target-label"]').textContent = selectedComponent()?.name || '点选画布里的内容开始编辑';
    renderInspector();
    updatePreview();
  }

  function selectComponent(componentId) {
    const current = project();
    if (!current.components.some((item) => item.id === componentId)) return;
    if (pendingSuggestion?.componentId !== componentId) pendingSuggestion = null;
    current.selectedId = componentId;
    save();
    renderAll();
  }

  function addTarget(targetId) {
    const target = TARGET_BY_ID.get(targetId);
    if (!target) return;
    const current = project();
    const existing = current.components.find((item) => item.targetId === targetId);
    if (existing) {
      selectComponent(existing.id);
      setStatus(`“${existing.name}”已经在项目中，已选中它。`);
      return;
    }
    if (current.components.length >= MAX_COMPONENTS) {
      setStatus(`一个项目最多添加 ${MAX_COMPONENTS} 项。`, true);
      return;
    }
    const component = { id: makeId(), targetId, name: target.label.split(/[，。；]/)[0].slice(0, 80), style: targetDefaults(targetId), ...defaultImageSettings(targetId) };
    current.components.push(component);
    current.selectedId = component.id;
    save();
    renderAll();
    setStatus(`已添加“${component.name}”；右侧可以编辑它的颜色、圆角和间距。`);
  }

  function removeComponent(componentId) {
    const current = project();
    const index = current.components.findIndex((item) => item.id === componentId);
    if (index < 0) return;
    current.components.splice(index, 1);
    if (pendingSuggestion?.componentId === componentId) pendingSuggestion = null;
    current.selectedId = current.components[Math.min(index, current.components.length - 1)]?.id || '';
    save();
    renderAll();
    setStatus('已从这个项目移除该内容；不会删除酒馆页面或素材。');
  }

  function updateSelectedStyle(key, rawValue) {
    const component = selectedComponent();
    if (!component || !ALLOWED_STYLE_KEYS.has(key)) return;
    pendingSuggestion = null;
    const next = { ...component.style, [key]: rawValue };
    component.style = normalizeStyle(next);
    save();
    const output = root?.querySelector(`[data-ve-output="${key}"]`);
    if (output) output.textContent = `${component.style[key]}${key === 'opacity' ? '%' : 'px'}`;
    if (key === 'backgroundColor' || key === 'color' || key === 'borderColor') {
      const field = root?.querySelector(`[data-ve-style="${key}"]`);
      const out = field?.parentElement?.querySelector('output');
      if (out) out.textContent = component.style[key];
    }
    renderComponentList();
    updatePreview();
    if (activeTab === 'code') renderCode();
  }

  function updateSelectedImage(key, rawValue) {
    const component = selectedComponent();
    if (!component || !['imageAssetId', 'imageTreatment', 'imageFit', 'imagePosition', 'imageRepeat', 'imageWidth', 'decorationPadding', 'frameInset'].includes(key)) return;
    const next = normalizeImageSettings({ ...component, [key]: rawValue }, component.targetId);
    Object.assign(component, next);
    save();
    const output = root?.querySelector(`[data-ve-image-output="${key}"]`);
    if (output) output.textContent = `${component[key]}px`;
    if (['imageAssetId', 'imageTreatment', 'imageFit', 'imagePosition', 'imageRepeat'].includes(key)) renderInspector();
    updatePreview();
  }

  async function addRemoteImageFromEditor() {
    const input = root?.querySelector('[data-ve-image-url]');
    const component = selectedComponent();
    const url = String(input?.value || '').trim();
    if (!component) { setStatus('先从左侧选择一个页面区域。', true); return; }
    if (!url) { setStatus('粘贴可直接打开图片的 HTTPS 直链。', true); return; }
    if (typeof addImageFromUrl !== 'function') { setStatus('图片素材库暂不可用；请回到扩展面板导入图源。', true); return; }
    try {
      const asset = await addImageFromUrl(url, '');
      if (!asset?.id) throw new Error('图源添加失败，请检查图片地址。');
      component.imageAssetId = asset.id;
      Object.assign(component, normalizeImageSettings(component, component.targetId));
      save();
      renderAll();
      setStatus(`已添加并选用图源“${asset.name || '在线图片'}”；CSS 与画布预览已更新。`);
    } catch (error) { setStatus(error?.message || '图源添加失败。', true); }
  }

  async function addLocalImageFromEditor(file) {
    const component = selectedComponent();
    if (!file || !component) return;
    if (typeof addImageFromFile !== 'function') { setStatus('本地素材库暂不可用；请回到扩展面板导入图源。', true); return; }
    try {
      const asset = await addImageFromFile(file);
      if (!asset?.id) throw new Error('本地图片未能保存到素材库。');
      component.imageAssetId = asset.id;
      Object.assign(component, normalizeImageSettings(component, component.targetId));
      save();
      renderAll();
      setStatus(`已导入并选用“${asset.name || file.name || '图片'}”；CSS 与画布预览已更新。`);
    } catch (error) { setStatus(error?.message || '图片导入失败。', true); }
  }

  function acceptSuggestion() {
    if (!pendingSuggestion) return;
    const component = project().components.find((item) => item.id === pendingSuggestion.componentId);
    if (!component) { pendingSuggestion = null; renderAll(); return; }
    component.style = normalizeStyle(pendingSuggestion.style);
    const summary = pendingSuggestion.summary;
    pendingSuggestion = null;
    activeTab = 'properties';
    save();
    renderAll();
    setStatus(`已接受建议并保存：${summary}`);
  }

  function discardSuggestion() {
    if (!pendingSuggestion) return;
    pendingSuggestion = null;
    renderAll();
    setStatus('已撤销 AI 建议预览；原项目样式未改变。');
  }

  function setCode(key, value) {
    const current = project();
    if (key === 'customCss') current.customCss = String(value || '').slice(0, MAX_CUSTOM_CSS);
    if (key === 'customJs') current.customJs = String(value || '').slice(0, MAX_CUSTOM_JS);
    save();
    if (key === 'customCss') {
      updatePreview();
      if (current.liveEnabled) applyLiveStyles();
    }
    setStatus(`${key === 'customCss' ? 'CSS' : 'JavaScript'} 已保存到本设备项目。`);
  }

  function downloadFile(filename, content, type) {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = filename;
    anchor.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function startScriptPreview() {
    const scriptFrame = root?.querySelector('[data-ve="script-frame"]');
    if (!scriptFrame || !frame) return;
    const current = project();
    if (!current.customJs.trim()) { setStatus('先在代码框写入或导入 JavaScript。', true); return; }
    const scriptLiteral = (value) => JSON.stringify(value).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
    const css = scriptLiteral(fullCss());
    const js = scriptLiteral(current.customJs);
    const setup = `<script>try { const style = document.createElement('style'); style.textContent = ${css}; document.head.appendChild(style); (new Function(${js}))(); } catch (error) { const notice = document.createElement('pre'); notice.textContent = 'JS 预览出错：' + String(error && error.message || error); notice.style.cssText = 'position:fixed;bottom:0;left:0;right:0;z-index:99999;margin:0;padding:8px;white-space:pre-wrap;background:#742b2b;color:white'; document.body.appendChild(notice); }<\/script>`;
    const csp = `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src https: data: blob:; style-src 'unsafe-inline'; script-src 'unsafe-inline' 'unsafe-eval'; connect-src 'none'; form-action 'none'">`;
    scriptFrame.srcdoc = samplePreviewDocument().replace('<head>', `<head>${csp}`).replace('</body>', `${setup}</body>`);
    frame.hidden = true;
    scriptFrame.hidden = false;
    setStatus('JS 正在隔离示例画布中预览；它不能访问或修改酒馆真实页面。');
  }

  function stopScriptPreview() {
    const scriptFrame = root?.querySelector('[data-ve="script-frame"]');
    if (!scriptFrame || !frame) return;
    scriptFrame.hidden = true;
    scriptFrame.srcdoc = '';
    frame.hidden = false;
    updatePreview();
    setStatus('已结束隔离 JS 预览，返回普通样式画布。');
  }

  function readBlobAsDataUrl(blob) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(new Error('读取本地图源失败，无法导出项目。'));
      reader.readAsDataURL(blob);
    });
  }

  async function portableImageData() {
    const current = project();
    const usedIds = [...new Set(current.components.map((item) => item.imageAssetId).filter(Boolean))];
    const assets = [];
    const sources = new Map();
    let totalBytes = 0;
    for (const assetId of usedIds) {
      const asset = imageAssetFor(assetId);
      if (!asset) throw new Error('项目引用的图片在素材库中找不到；请先重新选择或导入图片。');
      if (asset.url) {
        let url;
        try { url = new URL(asset.url); } catch { throw new Error('项目中有无效的在线图片地址。'); }
        if (url.protocol !== 'https:') throw new Error('项目中的在线图片地址必须使用 HTTPS。');
        assets.push({ id: asset.id, name: asset.name || '在线图片', url: url.href });
        sources.set(asset.id, url.href);
        continue;
      }
      if (!(asset.blob instanceof Blob)) throw new Error('无法读取项目中的本地图片，请重新导入。');
      totalBytes += asset.blob.size;
      if (totalBytes > MAX_PROJECT_ASSET_BYTES) throw new Error('本地图片总大小超过 40 MB；请先压缩或减少本项目使用的图片，再导出。');
      const dataUrl = await readBlobAsDataUrl(asset.blob);
      assets.push({ id: asset.id, name: asset.name || '本地图片', type: asset.type || asset.blob.type || 'image/png', dataUrl });
      sources.set(asset.id, dataUrl);
    }
    return { assets, sources };
  }

  async function exportProject() {
    const current = project();
    let portable;
    try { portable = await portableImageData(); }
    catch (error) { setStatus(error?.message || '项目导出失败。', true); return; }
    const data = {
      format: 'cue-visual-style-project',
      version: PROJECT_VERSION,
      project: {
        id: current.id,
        name: current.name,
        device: current.device,
        components: current.components.map((component) => ({ ...component, style: normalizeStyle(component.style), ...normalizeImageSettings(component, component.targetId) })),
        assets: portable.assets,
        customCss: current.customCss,
        customJs: current.customJs,
      },
    };
    downloadFile(`${safeFilename(current.name)}.json`, JSON.stringify(data, null, 2), 'application/json;charset=utf-8');
    setStatus('项目 JSON 已导出；已使用的本地图源随项目打包，API Key 和聊天内容不在导出文件中。');
  }

  async function exportCss() {
    try {
      const portable = await portableImageData();
      downloadFile(`${safeFilename(project().name)}.css`, fullCss({ imageSources: portable.sources }), 'text/css;charset=utf-8');
      setStatus('CSS 已导出；本地图源已转换为可携带的数据地址。');
    } catch (error) { setStatus(error?.message || 'CSS 导出失败。', true); }
  }

  function projectCssMarkers() {
    const id = String(project().id || '').replace(/[^\w-]/g, '').slice(0, 80);
    return { start: `/* cue-collage-project:${id}:begin */`, end: `/* cue-collage-project:${id}:end */` };
  }

  async function copyCss() {
    try {
      const portable = await portableImageData();
      await navigator.clipboard.writeText(fullCss({ imageSources: portable.sources }));
      setStatus('CSS 已复制；本地图源已转换为可携带的数据地址。');
    } catch (error) {
      setStatus(error?.message || '无法复制 CSS；请检查浏览器剪贴板权限。', true);
    }
  }

  async function applyCssToTavern() {
    const field = document.querySelector('#customCSS');
    if (!field || !('value' in field)) {
      setStatus('当前页面没有找到酒馆自定义 CSS 编辑框（#customCSS）。请打开酒馆“扩展/主题自定义 CSS”编辑区后再试。', true);
      return;
    }
    try {
      const portable = await portableImageData();
      const css = fullCss({ imageSources: portable.sources }).trim();
      if (!css) { setStatus('当前项目没有可写入的 CSS。', true); return; }
      const currentText = String(field.value || '');
      const { start, end } = projectCssMarkers();
      const startAt = currentText.indexOf(start);
      const safeName = String(project().name || '未命名项目').replace(/[\r\n*/]/g, ' ').slice(0, 80);
      const block = `${start}\n/* 项目：${safeName} */\n${css}\n${end}`;
      if (startAt >= 0) {
        const endAt = currentText.indexOf(end, startAt + start.length);
        if (endAt < 0) {
          setStatus('自定义 CSS 里发现本项目未闭合的标记块；为避免覆盖内容，请先检查该标记。', true);
          return;
        }
        field.value = currentText.slice(0, startAt) + block + currentText.slice(endAt + end.length);
      } else {
        field.value = `${currentText}${currentText ? '\n\n' : ''}${block}\n`;
      }
      field.dispatchEvent(new Event('input', { bubbles: true }));
      field.dispatchEvent(new Event('change', { bubbles: true }));
      setStatus('项目 CSS 已写入酒馆 #customCSS 标记块；其余 CSS 保留。请按酒馆界面提示保存自定义 CSS。');
    } catch (error) {
      setStatus(error?.message || '写入酒馆自定义 CSS 失败。', true);
    }
  }

  async function importCodeFile(file, key) {
    if (!file) return;
    const isCss = key === 'customCss';
    const expectedExtension = isCss ? /\.css$/i : /\.js$/i;
    const expectedMime = isCss ? /^(text\/css|application\/octet-stream)$/i : /^(text\/javascript|application\/javascript|application\/x-javascript|application\/octet-stream)$/i;
    const limit = isCss ? MAX_CUSTOM_CSS : MAX_CUSTOM_JS;
    if (!expectedExtension.test(file.name || '') && !expectedMime.test(file.type || '')) {
      setStatus(`请选择有效的 ${isCss ? 'CSS' : 'JavaScript'} 文件。`, true);
      return;
    }
    if (file.size > limit) {
      setStatus(`文件超过当前项目的 ${isCss ? 'CSS' : 'JavaScript'} 保存上限。`, true);
      return;
    }
    try {
      const text = await file.text();
      setCode(key, text);
      activeTab = 'code';
      renderInspector();
      setStatus(`${isCss ? 'CSS' : 'JavaScript'} 文件已导入并保存到当前项目。`);
    } catch (error) {
      setStatus(error?.message || '无法读取该代码文件。', true);
    }
  }

  async function importProject(file) {
    if (!file) return;
    if (file.size > 60_000_000) { setStatus('项目文件不能超过 60 MB。', true); return; }
    try {
      const parsed = JSON.parse(await file.text());
      if (parsed?.format !== 'cue-visual-style-project' || ![1, PROJECT_VERSION].includes(parsed?.version) || !parsed.project || typeof parsed.project !== 'object') {
        throw new Error('这不是支持的美化项目 JSON 文件。');
      }
      const incoming = parsed.project;
      const components = Array.isArray(incoming.components) ? incoming.components : [];
      if (components.length > MAX_COMPONENTS) throw new Error(`项目最多可包含 ${MAX_COMPONENTS} 项。`);
      const importedAssetIds = new Map();
      const incomingAssets = Array.isArray(incoming.assets) ? incoming.assets : [];
      if (incomingAssets.length > MAX_COMPONENTS) throw new Error('项目里的图源数量过多。');
      let assetBytes = 0;
      for (const item of incomingAssets) {
        if (!item || typeof item !== 'object' || typeof item.id !== 'string') throw new Error('项目里有无法识别的图源。');
        let asset;
        if (typeof item.dataUrl === 'string') {
          if (!/^data:image\/(?:png|webp|jpeg|gif|avif);base64,/i.test(item.dataUrl)) throw new Error('项目图源不是支持的图片数据。');
          const response = await fetch(item.dataUrl);
          const blob = await response.blob();
          assetBytes += blob.size;
          if (blob.size > 20 * 1024 * 1024 || assetBytes > MAX_PROJECT_ASSET_BYTES) throw new Error('项目里的图片总大小超过 40 MB 或单张超过 20 MB。');
          if (typeof addImageFromFile !== 'function') throw new Error('本地素材库暂不可用，不能导入随项目打包的图片。');
          const safeName = String(item.name || '导入图源.png').replace(/[\\/:*?"<>|]/g, '-').slice(0, 80);
          const fileObject = new File([blob], safeName || '导入图源.png', { type: blob.type || item.type || 'image/png' });
          asset = await addImageFromFile(fileObject);
        } else if (typeof item.url === 'string') {
          if (new URL(item.url).protocol !== 'https:') throw new Error('项目里的在线图源只接受 HTTPS 地址。');
          if (typeof addImageFromUrl !== 'function') throw new Error('本地素材库暂不可用，不能导入在线图源。');
          asset = await addImageFromUrl(item.url, item.name || '在线图片');
        }
        if (asset?.id) importedAssetIds.set(item.id, asset.id);
      }
      const availableIds = new Set(imageAssets().map((asset) => asset.id));
      const checkedComponents = components.map((item) => {
        if (!item || typeof item !== 'object' || !TARGET_BY_ID.has(String(item.targetId))) throw new Error('项目里包含无法识别的页面区域。');
        const targetId = String(item.targetId);
        const oldAssetId = String(item.imageAssetId || '');
        const imageAssetId = importedAssetIds.get(oldAssetId) || (availableIds.has(oldAssetId) ? oldAssetId : '');
        return { id: makeId(), targetId, name: String(item.name || TARGET_BY_ID.get(targetId).label).slice(0, 80), style: normalizeStyle(item.style), ...normalizeImageSettings({ ...item, imageAssetId }, targetId) };
      });
      const current = project();
      current.id = String(incoming.id || current.id).replace(/[^\w-]/g, '').slice(0, 80) || current.id;
      current.name = String(incoming.name || '导入的美化项目').slice(0, 80);
      current.device = ['mobile', 'tablet', 'desktop'].includes(incoming.device) ? incoming.device : 'mobile';
      current.components = checkedComponents;
      current.selectedId = checkedComponents[0]?.id || '';
      current.customCss = String(incoming.customCss || '').slice(0, MAX_CUSTOM_CSS);
      current.customJs = String(incoming.customJs || '').slice(0, MAX_CUSTOM_JS);
      current.liveEnabled = false;
      pendingSuggestion = null;
      save();
      renderAll();
      setStatus('项目已导入并保存；真实页面试用保持关闭。');
    } catch (error) {
      setStatus(error?.message || '无法导入这个项目。', true);
    }
  }

  function safeEndpoint(raw) {
    const url = new URL(String(raw || '').trim());
    const localHttp = url.protocol === 'http:' && LOCAL_HOSTS.has(url.hostname);
    if (url.protocol !== 'https:' && !localHttp) throw new Error('API 地址需要 HTTPS；只有本机 localhost 可用 HTTP。');
    if (url.username || url.password) throw new Error('请勿把账号密码放进 API 地址。');
    if ([...url.searchParams.keys()].some((name) => /api[-_]?key|access[-_]?token|token|secret|password|authorization|(?:^|[-_])key(?:$|[-_])/i.test(name))) {
      throw new Error('API 地址不能带密钥类查询参数；请使用 API Key 栏。');
    }
    return url.href;
  }

  function parseSuggestion(text, component) {
    const cleaned = String(text || '').trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '');
    const data = JSON.parse(cleaned);
    if (!data || typeof data !== 'object' || Array.isArray(data) || (data.changes !== undefined && (!Array.isArray(data.changes) || data.changes.length > 1))) {
      throw new Error('AI 回复格式不符合要求；请再试一次。');
    }
    if (Object.keys(data).some((key) => !['reply', 'summary', 'changes'].includes(key))) throw new Error('AI 回复包含暂不支持的字段，已忽略。');
    const reply = String(data.reply || data.summary || '').trim().slice(0, 800);
    const changes = data.changes || [];
    if (!changes.length) {
      if (!reply) throw new Error('AI 回复没有可显示的文字。');
      return { style: { ...component.style }, changedKeys: [], summary: reply, reply };
    }
    const change = changes[0];
    if (change.targetId !== component.targetId || !change.set || typeof change.set !== 'object' || Array.isArray(change.set)) {
      throw new Error('AI 建议没有对应当前选中内容，已忽略。');
    }
    if (Object.keys(change).some((key) => !['targetId', 'set', 'reason'].includes(key))) throw new Error('AI 建议包含暂不支持的字段，已忽略。');
    const keys = Object.keys(change.set);
    if (!keys.length || keys.some((key) => !ALLOWED_STYLE_KEYS.has(key))) throw new Error('AI 建议包含暂不支持的属性，已忽略。');
    const candidate = { ...component.style, ...change.set };
    const normalized = normalizeStyle(candidate);
    for (const key of keys) {
      if (key === 'backgroundColor' || key === 'color' || key === 'borderColor') {
        if (safeColor(change.set[key], '') !== change.set[key]) throw new Error(`AI 建议的${STYLE_LABELS[key]}无效，未应用。`);
      } else if (key === 'shadow') {
        if (!Object.hasOwn(SHADOWS, change.set[key])) throw new Error('AI 建议的阴影选项无效，未应用。');
      } else if (key === 'fontFamily') {
        if (!Object.hasOwn(FONT_FAMILIES, change.set[key])) throw new Error('AI 建议的字体选项无效，未应用。');
      } else {
        const value = Number(change.set[key]);
        if (!Number.isFinite(value)) throw new Error(`AI 建议的${STYLE_LABELS[key]}不是有效数字。`);
        const limits = { borderWidth: [0, 8], borderRadius: [0, 64], fontSize: [10, 40], padding: [0, 40], opacity: [10, 100] }[key];
        if (!limits || value < limits[0] || value > limits[1]) throw new Error(`AI 建议的${STYLE_LABELS[key]}超出可调范围。`);
      }
    }
    const summary = String(data.summary || change.reason || '按你的描述调整了所选内容。').slice(0, 240);
    return { style: normalized, changedKeys: keys, summary, reply: reply || summary };
  }

  async function askAssistant(prompt) {
    const component = selectedComponent();
    if (!component) throw new Error('先选一个要调整的内容。');
    const api = settings().visualEditorApi;
    if (!String(api.endpoint || '').trim()) throw new Error('请先填写 HTTPS API 地址。');
    const endpoint = safeEndpoint(api.endpoint);
    if (!String(api.model || '').trim()) throw new Error('请先填写模型名称。');
    const currentTarget = TARGET_BY_ID.get(component.targetId);
    const systemPrompt = `你是面向零基础用户的酒馆视觉编辑助手。可用简明中文直接回答用户如何调整当前选中内容；若提出实际样式修改，只能针对当前区域建议以下属性之一：backgroundColor、color、borderColor（仅 3/6 位十六进制颜色）；borderWidth 0-8 的整数；borderRadius 0-64；fontSize 10-40；padding 0-40；opacity 10-100；shadow 为 none/soft/bold；fontFamily 为 system/serif/sans。严禁输出 CSS、JavaScript、HTML、选择器或其他属性。只返回严格 JSON：{"reply":"给用户的简短答复","summary":"本次样式建议说明","changes":[{"targetId":"当前给定ID","set":{"borderRadius":18},"reason":"原因"}]}。纯答疑时省略 changes 或返回空数组。不得更换 targetId；如无法确定合适的建议，只答疑不要修改。`;
    const contextText = JSON.stringify({ request: prompt, selected: { targetId: component.targetId, name: component.name, pageArea: currentTarget?.label || '', currentStyle: component.style } });
    const messages = [
      { role: 'system', content: systemPrompt },
      ...chatTurns.slice(0, -1).slice(-MAX_CHAT_TURNS).map((turn) => ({ role: turn.role, content: turn.text })),
      { role: 'user', content: contextText },
    ];
    const controller = new AbortController();
    requestController = controller;
    const timeout = setTimeout(() => controller.abort(), 90000);
    const headers = { 'Content-Type': 'application/json' };
    if (apiKey) headers.Authorization = `Bearer ${apiKey}`;
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers,
        body: JSON.stringify({ model: String(api.model).trim(), messages, temperature: 0.2, max_tokens: 500 }),
        signal: controller.signal,
        credentials: 'omit',
        referrerPolicy: 'no-referrer',
      });
      const bodyText = await response.text();
      if (!response.ok) throw new Error(bodyText.slice(0, 300) || `HTTP ${response.status}`);
      let payload;
      try { payload = JSON.parse(bodyText); } catch { throw new Error('API 返回的不是有效 JSON。'); }
      const content = payload?.choices?.[0]?.message?.content;
      if (typeof content !== 'string') throw new Error('API 回复中没有可读取的建议。');
      const suggestion = parseSuggestion(content, component);
      if (suggestion.changedKeys.length) {
        pendingSuggestion = { componentId: component.id, targetId: component.targetId, before: { ...component.style }, style: suggestion.style, changedKeys: suggestion.changedKeys, summary: suggestion.summary };
        setStatus('AI 建议已暂时放到画布上；检查效果后再决定是否保存。');
      } else {
        pendingSuggestion = null;
        setStatus('编辑助手已回复；没有修改或保存项目样式。');
      }
      chatTurns.push({ role: 'assistant', text: suggestion.reply });
      chatTurns = chatTurns.slice(-MAX_CHAT_TURNS);
    } finally {
      clearTimeout(timeout);
      if (requestController === controller) requestController = null;
    }
  }

  async function submitAssistant(event) {
    event.preventDefault();
    if (isRequesting) return;
    const input = root?.querySelector('#cue-ve-chat-input');
    const prompt = String(input?.value || '').trim();
    if (!prompt) { setAssistantStatus('先写下想怎么调整。', true); return; }
    if (!selectedComponent()) { setAssistantStatus('先从左侧选一个内容。', true); return; }
    pendingSuggestion = null;
    chatTurns.push({ role: 'user', text: prompt });
    chatTurns = chatTurns.slice(-MAX_CHAT_TURNS);
    input.value = '';
    isRequesting = true;
    renderAssistant();
    try {
      await askAssistant(prompt);
    } catch (error) {
      const message = error?.name === 'AbortError' ? '请求超时或已取消。' : String(error?.message || error || 'AI 请求失败。').slice(0, 400);
      chatTurns.push({ role: 'assistant', text: `这次没能生成可预览的建议：${message}` });
      chatTurns = chatTurns.slice(-MAX_CHAT_TURNS);
      setStatus(message, true);
    } finally {
      isRequesting = false;
      if (root) {
        renderAssistant();
        updatePreview();
      }
    }
  }

  function setAssistantStatus(message, isError = false) {
    const node = root?.querySelector('[data-ve="assistant-status"]');
    if (!node) return;
    node.textContent = String(message || '');
    node.dataset.state = isError ? 'error' : 'normal';
  }

  function handleClick(event) {
    const tabButton = event.target.closest('[data-ve-tab]');
    if (tabButton) { activeTab = tabButton.dataset.veTab; renderInspector(); return; }
    const deviceButton = event.target.closest('[data-ve-device]');
    if (deviceButton) { project().device = deviceButton.dataset.veDevice; save(); updatePreview(); root.querySelectorAll('[data-ve-device]').forEach((button) => { const active = button === deviceButton; button.classList.toggle('is-active', active); button.setAttribute('aria-pressed', String(active)); }); return; }
    const button = event.target.closest('[data-ve-action]');
    if (!button) return;
    const action = button.dataset.veAction;
    if (action === 'close') return close();
    if (action === 'save') { save(); setStatus('项目已保存到本设备的酒馆扩展设置。'); return; }
    if (action === 'export-project') return exportProject();
    if (action === 'preview-js') return startScriptPreview();
    if (action === 'stop-preview-js') return stopScriptPreview();
    if (action === 'apply-tavern-css') return void applyCssToTavern();
    if (action === 'copy-css') return void copyCss();
    if (action === 'add-image-url') return void addRemoteImageFromEditor();
    if (action === 'select-component') return selectComponent(button.dataset.veId);
    if (action === 'add-target') return addTarget(button.dataset.veTargetId);
    if (action === 'remove-component') return removeComponent(button.dataset.veId);
    if (action === 'reset-style') {
      const component = selectedComponent();
      if (!component) return;
      pendingSuggestion = null;
      component.style = targetDefaults(component.targetId);
      save(); renderAll(); setStatus('已恢复这个内容的初始样式。'); return;
    }
    if (action === 'accept-suggestion') return acceptSuggestion();
    if (action === 'discard-suggestion') return discardSuggestion();
    if (action === 'import-project') { root.querySelector('[data-ve="import-file"]').click(); return; }
    if (action === 'import-css') { root.querySelector('[data-ve="import-css-file"]').click(); return; }
    if (action === 'import-js') { root.querySelector('[data-ve="import-js-file"]').click(); return; }
    if (action === 'download-css') return void exportCss();
    if (action === 'download-js') { downloadFile(`${safeFilename(project().name)}.js`, project().customJs, 'text/javascript;charset=utf-8'); setStatus('JavaScript 文件已导出。'); return; }
  }

  function handleInput(event) {
    const target = event.target;
    if (target.matches('[data-ve-field="search"]')) { searchQuery = target.value; renderTargetCatalog(); return; }
    if (target.matches('[data-ve-field="projectName"]')) { project().name = String(target.value || '').slice(0, 80); save(); return; }
    if (target.matches('[data-ve-field="liveEnabled"]')) {
      project().liveEnabled = target.checked;
      save(); applyLiveStyles();
      setStatus(target.checked ? '已把当前已保存样式应用到酒馆真实页面；再次关闭开关可撤销。' : '已移除真实页面试用样式。');
      return;
    }
    if (target.matches('[data-ve-style]')) { updateSelectedStyle(target.dataset.veStyle, target.value); return; }
    if (target.matches('[data-ve-image]')) { updateSelectedImage(target.dataset.veImage, target.value); return; }
    if (target.matches('[data-ve-code]')) { setCode(target.dataset.veCode, target.value); return; }
    if (target.matches('[data-ve-api="key"]')) { apiKey = String(target.value || ''); return; }
    if (target.matches('[data-ve-api="endpoint"]')) { settings().visualEditorApi.endpoint = String(target.value || '').slice(0, 1200); save(); return; }
    if (target.matches('[data-ve-api="model"]')) { settings().visualEditorApi.model = String(target.value || '').slice(0, 200); save(); return; }
    if (target.matches('[data-ve-field="componentName"]')) {
      const component = selectedComponent();
      if (component) { component.name = String(target.value || '').slice(0, 80); save(); renderComponentList(); root.querySelector('[data-ve="preview-target-label"]').textContent = component.name; }
    }
  }

  function handleChange(event) {
    const target = event.target;
    if (target.matches('[data-ve-field="projectName"]')) { project().name = String(target.value || '').trim().slice(0, 80) || '我的美化项目'; save(); }
    if (target.matches('[data-ve-field="componentName"]')) { const component = selectedComponent(); if (component) { component.name = String(target.value || '').trim().slice(0, 80) || '未命名内容'; save(); renderAll(); } }
    if (target.matches('[data-ve-style]')) updateSelectedStyle(target.dataset.veStyle, target.value);
    if (target.matches('[data-ve-image]')) updateSelectedImage(target.dataset.veImage, target.value);
    if (target.matches('[data-ve-image-file]')) {
      const file = target.files?.[0];
      target.value = '';
      void addLocalImageFromEditor(file);
    }
    if (target.matches('[data-ve-api="endpoint"]')) {
      try { target.value = target.value.trim() ? safeEndpoint(target.value) : ''; settings().visualEditorApi.endpoint = target.value; save(); }
      catch (error) { setAssistantStatus(error.message, true); }
    }
    if (target.matches('[data-ve-api="model"]')) { settings().visualEditorApi.model = String(target.value || '').trim().slice(0, 200); save(); }
  }

  function handleSubmit(event) {
    if (event.target.matches('[data-ve="assistant-form"]')) void submitAssistant(event);
  }

  async function handleFileChange(event) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (event.target.matches('[data-ve="import-css-file"]')) { await importCodeFile(file, 'customCss'); return; }
    if (event.target.matches('[data-ve="import-js-file"]')) { await importCodeFile(file, 'customJs'); return; }
    await importProject(file);
  }

  function attachPreviewEvents() {
    frame = root?.querySelector('[data-ve="frame"]');
    if (!frame) return;
    frame.addEventListener('load', () => {
      const doc = frame.contentDocument;
      if (!doc) return;
      doc.addEventListener('click', (event) => {
        const node = event.target instanceof Element ? event.target.closest('[data-ve-target]') : null;
        const targetId = node?.dataset.veTarget;
        if (!targetId) return;
        const component = project().components.find((item) => item.targetId === targetId);
        if (component) selectComponent(component.id);
        else setStatus('这个内容还没有加入项目；到左侧组件库中添加它即可编辑。');
      });
      updatePreview();
    }, { once: true });
    frame.srcdoc = samplePreviewDocument();
  }

  function open() {
    if (isDestroyed || root) return;
    ensureProject(settings());
    save();
    root = makeRoot();
    document.body.appendChild(root);
    root.addEventListener('click', handleClick);
    root.addEventListener('input', handleInput);
    root.addEventListener('change', handleChange);
    root.addEventListener('submit', handleSubmit);
    root.querySelector('[data-ve="import-file"]').addEventListener('change', handleFileChange);
    root.querySelector('[data-ve="import-css-file"]').addEventListener('change', handleFileChange);
    root.querySelector('[data-ve="import-js-file"]').addEventListener('change', handleFileChange);
    attachPreviewEvents();
    renderAll();
    const onKey = (event) => { if (event.key === 'Escape') close(); };
    root._veKeyHandler = onKey;
    document.addEventListener('keydown', onKey);
  }

  function close() {
    if (!root) { apiKey = ''; pendingSuggestion = null; chatTurns = []; return; }
    requestController?.abort();
    requestController = null;
    isRequesting = false;
    const onKey = root._veKeyHandler;
    if (onKey) document.removeEventListener('keydown', onKey);
    root.removeEventListener('click', handleClick);
    root.removeEventListener('input', handleInput);
    root.removeEventListener('change', handleChange);
    root.removeEventListener('submit', handleSubmit);
    root.remove();
    root = null;
    frame = null;
    apiKey = '';
    pendingSuggestion = null;
    chatTurns = [];
  }

  function destroy() {
    if (isDestroyed) return;
    close();
    document.getElementById('cue-collage-visual-live-style')?.remove();
    isDestroyed = true;
  }

  function applySavedStylesOnLoad() {
    const current = project();
    if (current.liveEnabled) applyLiveStyles();
  }
  try { applySavedStylesOnLoad(); } catch { /* Settings may not be ready before the first extension mount. */ }

  function refreshAssets() {
    if (isDestroyed) return;
    if (project().liveEnabled) applyLiveStyles();
    if (root) renderAll();
  }

  return { open, close, destroy, refreshAssets };
}
