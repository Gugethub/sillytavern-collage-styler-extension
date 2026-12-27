import { TARGETS, TARGET_BY_ID } from './target-index.js';
import { createSitePreview, swipeGestureBlocked } from './site-preview.js';
import { PROPERTY_DEFINITIONS, PROPERTY_GROUPS, PROPERTY_COUNT, defaultPropertyState, normalizePropertyState, normalizeCustomProperties, propertyCssValue, collectDeclarations, findDeclarationConflicts } from './style-system.js';
import { findCssMatches, insertDeclaration } from './css-tools.js';
import {
  GUIDE_CHAPTERS, guideChapter, guideCheatSheet, MATERIAL_PRESETS, TEXTURE_PRESETS, CROP_PRESETS, SHADOW_PRESETS, THEME_VAR_TYPES,
  normalizeRecipe, recipeDeclarations, recipeCssText, materialById, textureById, cropById, shadowById,
  normalizeThemeVars, themeVarPreset, themeVarsCss, describeTarget, searchTargets, localTeachReply, copyTextToClipboard, sanitizeVarName,
} from './beauty-guide.js';
import { NEWBIE_TEMPLATES, NEWBIE_TEMPLATE_COUNT, templateById, appendTemplateToCss } from './newbie-templates.js';
import { PLUGIN_TUTORIALS, pluginTutorialById, pluginTypeLabel, detectPluginType, normalizePlugin, normalizePluginConfig, normalizePlugins, normalizeSharedMemory, normalizeChatTurns, validatePluginInput, pluginExportDescriptor, localPluginTeachReply, MAX_PLUGINS, MAX_PLUGIN_CODE, MAX_PLUGIN_CHAT_TURNS, MAX_SHARED_MEMORY, PLUGIN_TUTORIAL_CHAPTER_ID } from './plugin-system.js';

const PROJECT_VERSION = 6;
const MAX_COMPONENTS = TARGETS.length;
const MAX_DECORATIONS = 100;
const MAX_CUSTOM_CSS = 120000;
const MAX_CHAT_TURNS = 12;
const MAX_PROJECT_ASSET_BYTES = 40 * 1024 * 1024;
const AUTHOR_BANNER = '/* 该美化使用美化拼贴插件，插件作者：Gugethub/长夜何其多*/';
const MAX_WISH_ITEMS = 40;
const MAX_WISH_DELETED = 40;
const MAX_WISH_ARCHIVES = 20;
const MAX_WISH_ARCHIVE_ITEMS = 40;
const MAX_WISH_CODE = 120000;
const MAX_WISH_TOTAL = 240000;
const DEFAULT_WISH_CHAT_HEIGHT = 420;
const MIN_WISH_CHAT_HEIGHT = 180;
const MAX_WISH_CHAT_HEIGHT = 900;
const MAX_SHARED_MEMORY_ITEM = 180;
const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1', '[::1]']);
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
const AI_ALLOWED_PROPERTY_KEYS = new Set([
  'background-color', 'color', 'opacity', 'background-size', 'background-repeat', 'background-attachment',
  'font-family', 'font-size', 'font-weight', 'line-height', 'letter-spacing', 'text-align', 'text-decoration',
  'text-transform', 'white-space', 'word-break', 'width', 'height', 'min-width', 'max-width', 'min-height',
  'max-height', 'padding', 'margin', 'box-sizing', 'border-width', 'border-style', 'border-color', 'border-radius',
  'box-shadow', 'display', 'position', 'top', 'right', 'bottom', 'left', 'z-index', 'overflow', 'overflow-x',
  'overflow-y', 'flex-direction', 'flex-wrap', 'justify-content', 'align-items', 'gap', 'cursor', 'pointer-events',
  'object-fit',
]);
const AI_LENGTH_PROPERTIES = new Set(['width', 'height', 'min-width', 'max-width', 'min-height', 'max-height', 'padding', 'margin', 'top', 'right', 'bottom', 'left', 'gap']);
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

function positiveDimension(value, fallback) {
  const number = Number(value);
  return Number.isFinite(number) && number > 0 ? number : fallback;
}

export function svgImageDataUrl(source, opacity = 100, width = 1000, height = 1000) {
  // 旧图源可能没有记录宽高（0 或 undefined）；此时退回 1000×1000，不能把 0 夹成 1px。
  const imageWidth = clampNumber(positiveDimension(width, 1000), 1, 10000, 1000);
  const imageHeight = clampNumber(positiveDimension(height, 1000), 1, 10000, 1000);
  const safeSource = String(source || '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
  const alpha = clampNumber(opacity, 0, 100, 100) / 100;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${imageWidth}" height="${imageHeight}" viewBox="0 0 ${imageWidth} ${imageHeight}"><image href="${safeSource}" width="${imageWidth}" height="${imageHeight}" opacity="${alpha}" preserveAspectRatio="none"/></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export function readBlobAsDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('读取本地图源失败，无法导出项目。'));
    reader.readAsDataURL(blob);
  });
}

/**
 * 把一个图源记录转换成可分享作品 / 导出 CSS 用的便携形式。
 * 本地图源始终读原始 Blob 转成 data: 地址，绝不把会话期的 blob: 地址带进导出文件；
 * 只有明确记录了 HTTPS 在线地址的图源才以链接形式导出。
 */
export async function portableAssetRecord(asset, readBlob = readBlobAsDataUrl) {
  if (!asset) throw new Error('项目引用的图片在素材库中找不到；请先重新选择或导入图片。');
  if (asset.url) {
    let url;
    try { url = new URL(asset.url); } catch { throw new Error('项目中有无效的在线图片地址。'); }
    if (url.protocol !== 'https:') throw new Error('项目中的在线图片地址必须使用 HTTPS。');
    return { record: { id: asset.id, name: asset.name || '在线图片', url: url.href }, source: url.href, bytes: 0 };
  }
  if (!(asset.blob instanceof Blob)) throw new Error('无法读取项目中的本地图片，请重新导入。');
  const dataUrl = String(await readBlob(asset.blob) || '');
  if (!/^data:image\//i.test(dataUrl)) throw new Error('本地图片没有读取成可携带的图片数据，请重新导入后再导出。');
  return { record: { id: asset.id, name: asset.name || '本地图片', type: asset.type || asset.blob.type || 'image/png', dataUrl }, source: dataUrl, bytes: asset.blob.size };
}

function normalizeDecoration(value = {}, index = 0) {
  const source = value && typeof value === 'object' && !Array.isArray(value) ? value : {};
  return {
    id: String(source.id || makeId()).slice(0, 80),
    name: String(source.name || `自由贴图 ${index + 1}`).slice(0, 80),
    imageAssetId: String(source.imageAssetId || '').slice(0, 100),
    x: clampNumber(source.x, 0, 100, 8 + (index % 4) * 5),
    y: clampNumber(source.y, 0, 100, 12 + (index % 4) * 6),
    width: clampNumber(source.width, 5, 100, 32),
    opacity: clampNumber(source.opacity, 0, 100, 100),
  };
}

function normalizeCreator(value = {}) {
  const source = value && typeof value === 'object' && !Array.isArray(value) ? value : {};
  const rawTags = Array.isArray(source.tags) ? source.tags : String(source.tags || '').split(/[,，#\n]+/);
  return {
    author: String(source.author || '').slice(0, 80),
    description: String(source.description || '').slice(0, 800),
    tags: [...new Set(rawTags.map((tag) => String(tag || '').trim().replace(/^#/, '').slice(0, 24)).filter(Boolean))].slice(0, 12),
    shareNote: String(source.shareNote || '').slice(0, 500),
    coverAssetId: String(source.coverAssetId || '').slice(0, 100),
  };
}

function creatorForShare(value) {
  return { ...normalizeCreator(value), authorCredit: 'Gugethub' };
}

export function normalizeWishItem(value = {}, index = 0) {
  const source = value && typeof value === 'object' && !Array.isArray(value) ? value : {};
  const code = typeof source.code === 'string' ? source.code.slice(0, MAX_WISH_CODE) : '';
  const fallbackName = `许愿 ${index + 1}`;
  return {
    id: String(source.id || makeId()).replace(/[^\w-]/g, '').slice(0, 80) || makeId(),
    name: String(source.name || fallbackName).replace(/[\r\n]+/g, ' ').trim().slice(0, 40) || fallbackName,
    code,
    summary: String(source.summary || '').replace(/[\r\n]+/g, ' ').slice(0, 300),
    prompt: String(source.prompt || '').replace(/[\r\n]+/g, ' ').slice(0, 300),
    createdAt: Number.isFinite(Number(source.createdAt)) ? Number(source.createdAt) : Date.now(),
  };
}

export function normalizeWishBox(value = {}) {
  const source = value && typeof value === 'object' && !Array.isArray(value) ? value : {};
  const items = [];
  let itemTotal = 0;
  for (const raw of Array.isArray(source.items) ? source.items : []) {
    if (items.length >= MAX_WISH_ITEMS) break;
    const item = normalizeWishItem(raw, items.length);
    if (!item.code.trim()) continue;
    if (itemTotal + item.code.length > MAX_WISH_TOTAL) break;
    itemTotal += item.code.length;
    items.push(item);
  }
  const deleted = [];
  let deletedTotal = 0;
  for (const raw of Array.isArray(source.deleted) ? source.deleted : []) {
    if (deleted.length >= MAX_WISH_DELETED) break;
    const item = normalizeWishItem(raw, deleted.length);
    if (!item.code.trim()) continue;
    if (deletedTotal + item.code.length > MAX_WISH_TOTAL) break;
    deletedTotal += item.code.length;
    deleted.push({ ...item, deletedAt: Number.isFinite(Number(raw?.deletedAt)) ? Number(raw.deletedAt) : Date.now() });
  }
  const archives = [];
  for (const raw of Array.isArray(source.archives) ? source.archives : []) {
    if (archives.length >= MAX_WISH_ARCHIVES) break;
    const archiveSource = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
    const archiveItems = [];
    let archiveTotal = 0;
    for (const rawItem of Array.isArray(archiveSource.items) ? archiveSource.items : []) {
      if (archiveItems.length >= MAX_WISH_ARCHIVE_ITEMS) break;
      const item = normalizeWishItem(rawItem, archiveItems.length);
      if (!item.code.trim()) continue;
      if (archiveTotal + item.code.length > MAX_WISH_TOTAL) break;
      archiveTotal += item.code.length;
      archiveItems.push(item);
    }
    archives.push({
      id: String(archiveSource.id || makeId()).replace(/[^\w-]/g, '').slice(0, 80) || makeId(),
      name: String(archiveSource.name || `存档 ${archives.length + 1}`).replace(/[\r\n]+/g, ' ').trim().slice(0, 40) || `存档 ${archives.length + 1}`,
      createdAt: Number.isFinite(Number(archiveSource.createdAt)) ? Number(archiveSource.createdAt) : Date.now(),
      items: archiveItems,
    });
  }
  return {
    items,
    deleted,
    archives,
    chatHeight: clampNumber(source.chatHeight, MIN_WISH_CHAT_HEIGHT, MAX_WISH_CHAT_HEIGHT, DEFAULT_WISH_CHAT_HEIGHT),
  };
}

function makeId() {
  try { return crypto.randomUUID(); } catch { return `${Date.now()}-${Math.random().toString(36).slice(2)}`; }
}

function clampNumber(value, min, max, fallback) {
  const number = Number(value);
  return Number.isFinite(number) ? Math.round(Math.min(max, Math.max(min, number))) : fallback;
}

function normalizePriority(value, fallback = 0) {
  const number = Number(value);
  return Number.isFinite(number) ? Math.round(Math.min(100000, Math.max(-10000, number))) : fallback;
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

function cssPropertiesFromLegacyStyle(value = {}) {
  const style = normalizeStyle(value);
  const state = normalizePropertyState();
  const set = (key, propertyValue) => { state[key] = { value: propertyValue, enabled: true, important: false }; };
  set('background-color', style.backgroundColor);
  set('color', style.color);
  set('border-width', style.borderWidth);
  set('border-style', 'solid');
  set('border-color', style.borderColor);
  set('border-radius', style.borderRadius);
  set('font-size', style.fontSize);
  set('padding', `${style.padding}px`);
  set('opacity', style.opacity);
  set('box-shadow', SHADOWS[style.shadow]);
  set('font-family', FONT_FAMILIES[style.fontFamily]);
  return state;
}

function isSafeAiPropertyValue(key, value) {
  const definition = PROPERTY_DEFINITIONS[key];
  if (!definition || !AI_ALLOWED_PROPERTY_KEYS.has(key) || propertyCssValue(key, value) === null) return false;
  if (definition.type !== 'text') return true;
  if (!AI_LENGTH_PROPERTIES.has(key)) return false;
  const tokens = String(value).trim().split(/\s+/);
  const maxTokens = ['padding', 'margin'].includes(key) ? 4 : key === 'gap' ? 2 : 1;
  const safeToken = /^(?:0|auto|none|fit-content|max-content|min-content|-?(?:\d+(?:\.\d+)?|\.\d+)(?:px|rem|em|%|vh|vw|vmin|vmax|ch|ex)?)$/i;
  return tokens.length > 0 && tokens.length <= maxTokens && tokens.every((token) => safeToken.test(token));
}

function escapeHTML(value) {
  return String(value ?? '').replace(/[&<>"']/g, (character) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[character]);
}

function safeFilename(value) {
  return String(value || 'my-style-project').replace(/[\\/:*?"<>|\s]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'my-style-project';
}

function safeSelector(value) {
  const text = String(value ?? '').trim();
  if (!text || text.length > 1200 || /[\u0000-\u001f{};]/.test(text) || /\/\*|\*\/|expression\s*\(|javascript\s*:/i.test(text)) return '';
  let round = 0, square = 0, quote = '', escaped = false;
  for (const character of text) {
    if (escaped) { escaped = false; continue; }
    if (character === '\\') { escaped = true; continue; }
    if (quote) { if (character === quote) quote = ''; continue; }
    if (character === '"' || character === "'") { quote = character; continue; }
    if (character === '(') round += 1;
    else if (character === ')' && --round < 0) return '';
    else if (character === '[') square += 1;
    else if (character === ']' && --square < 0) return '';
  }
  return !quote && round === 0 && square === 0 ? text : '';
}

function componentBaseSelector(component) {
  return safeSelector(component?.selectorOverride) || safeSelector(TARGET_BY_ID.get(String(component?.targetId || ''))?.selector) || '';
}

function componentSelector(component) {
  const base = componentBaseSelector(component);
  const scoped = component?.scope === 'current'
    ? safeSelector(component.currentElementSelector) || base
    : component?.scope === 'same-message'
      ? safeSelector(component.sameRoleSelector) || base
      : base;
  if (!scoped) return '';
  const clean = component?.pseudoElement === 'before' || component?.pseudoElement === 'after'
    ? scoped.replace(/::(?:before|after)\s*$/i, '')
    : scoped;
  return component?.pseudoElement === 'before' || component?.pseudoElement === 'after'
    ? `${clean}::${component.pseudoElement}` : clean;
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

function viewportWidth() {
  return Number(globalThis.visualViewport?.width || globalThis.innerWidth || globalThis.document?.documentElement?.clientWidth || 1280);
}

function viewportHeight() {
  return Number(globalThis.visualViewport?.height || globalThis.innerHeight || globalThis.document?.documentElement?.clientHeight || 800);
}

function deviceForViewport() {
  const width = viewportWidth();
  const height = viewportHeight();
  if (width <= 760 || (width <= 1100 && height <= 520)) return 'mobile';
  return width <= 1100 ? 'tablet' : 'desktop';
}

function defaultComponents() {
  return [
    ['target-006', '顶部栏'],
    ['target-023', '聊天消息气泡'],
    ['target-047', '消息头像'],
    ['target-067', '输入区域'],
  ].map(([targetId, name], index) => {
    const style = targetDefaults(targetId);
    return { id: makeId(), targetId, name, priority: index * 10, style, cssProperties: cssPropertiesFromLegacyStyle(style), customProperties: [], recipe: normalizeRecipe() };
  });
}

function ensureProject(settings) {
  if (!settings.visualProject || typeof settings.visualProject !== 'object' || Array.isArray(settings.visualProject)) {
    settings.visualProject = {
      version: PROJECT_VERSION,
      name: '我的美化项目',
      device: deviceForViewport(),
      selectedId: '',
      components: defaultComponents(),
      decorations: [],
      selectedDecorationId: '',
      creator: normalizeCreator(),
      customCss: '',
      themeVars: [],
      wishBox: normalizeWishBox(),
      plugins: [],
      wishChat: [],
      pluginChat: [],
      sharedMemory: [],
    };
  }
  const project = settings.visualProject;
  project.id = String(project.id || makeId()).replace(/[^\w-]/g, '').slice(0, 80) || makeId();
  project.version = PROJECT_VERSION;
  project.name = String(project.name || '我的美化项目').slice(0, 80);
  project.device = ['mobile', 'tablet', 'desktop'].includes(project.device) ? project.device : 'mobile';
  delete project.liveEnabled;
  project.customCss = typeof project.customCss === 'string' ? project.customCss.slice(0, MAX_CUSTOM_CSS) : '';
  delete project.customJs;
  project.themeVars = normalizeThemeVars(project.themeVars);
  project.wishBox = normalizeWishBox(project.wishBox);
  project.plugins = normalizePlugins(project.plugins);
  project.wishChat = normalizeChatTurns(project.wishChat, MAX_CHAT_TURNS);
  project.pluginChat = normalizeChatTurns(project.pluginChat, MAX_PLUGIN_CHAT_TURNS);
  project.sharedMemory = normalizeSharedMemory(project.sharedMemory);
  if (!Array.isArray(project.components)) project.components = defaultComponents();
  project.components = project.components.slice(0, MAX_COMPONENTS).filter((item) => item && typeof item === 'object'
    && (TARGET_BY_ID.has(String(item.targetId || '')) || safeSelector(item.selectorOverride))).map((item, index) => {
    const targetId = String(item.targetId || '');
    const target = TARGET_BY_ID.get(targetId);
    const style = normalizeStyle(item.style);
    const cssProperties = item.cssProperties && typeof item.cssProperties === 'object' && !Array.isArray(item.cssProperties)
      ? normalizePropertyState(item.cssProperties)
      : cssPropertiesFromLegacyStyle(style);
    const selectorOverride = safeSelector(item.selectorOverride) || safeSelector(target?.selector);
    const currentElementSelector = safeSelector(item.currentElementSelector);
    const sameRoleSelector = safeSelector(item.sameRoleSelector);
    const requestedScope = ['all', 'same-message', 'current'].includes(item.scope) ? item.scope : 'all';
    const scope = requestedScope === 'same-message' && !sameRoleSelector || requestedScope === 'current' && !currentElementSelector ? 'all' : requestedScope;
    return {
    id: String(item.id || makeId()).slice(0, 80),
    targetId,
    name: String(item.name || target?.label || '选中的页面元素').slice(0, 80),
    nodeLabel: String(item.nodeLabel || '').slice(0, 100),
    priority: clampNumber(item.priority, -10000, 100000, index * 10),
    selectorOverride,
    currentElementSelector,
    sameRoleSelector,
    sameRoleLabel: ['同类用户消息', '同类角色消息'].includes(item.sameRoleLabel) ? item.sameRoleLabel : '',
    scope,
    pseudoElement: ['element', 'before', 'after'].includes(item.pseudoElement) ? item.pseudoElement : 'element',
    style,
    cssProperties,
    customProperties: normalizeCustomProperties(item.customProperties),
    recipe: normalizeRecipe(item.recipe),
    ...normalizeImageSettings(item, item.targetId),
  };
  });
  project.decorations = Array.isArray(project.decorations) ? project.decorations.slice(0, MAX_DECORATIONS).map(normalizeDecoration).filter((item) => item.imageAssetId) : [];
  project.creator = normalizeCreator(project.creator);
  if (!project.decorations.some((item) => item.id === project.selectedDecorationId)) project.selectedDecorationId = '';
  if (project.selectedDecorationId) project.selectedId = '';
  else if (!project.components.some((item) => item.id === project.selectedId)) project.selectedId = project.components[0]?.id || '';
  if (!settings.visualEditorApi || typeof settings.visualEditorApi !== 'object' || Array.isArray(settings.visualEditorApi)) {
    settings.visualEditorApi = { endpoint: '', model: '' };
  }
  settings.visualEditorApi.endpoint = String(settings.visualEditorApi.endpoint || '').slice(0, 1200);
  settings.visualEditorApi.model = String(settings.visualEditorApi.model || '').slice(0, 200);
  return project;
}

export function validateCodeDraft(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) throw new Error('AI 回复格式不符合要求；请再试一次。');
  if (Object.keys(data).some((key) => !['reply', 'summary', 'name', 'css', 'js', 'references', 'steps', 'template', 'imageLine', 'imageHint', 'previewWhere'].includes(key))) throw new Error('AI 回复包含暂不支持的字段，已忽略。');
  const reply = String(data.reply || data.summary || '').trim().slice(0, 1200);
  const hasCss = Object.hasOwn(data, 'css') && data.css !== null;
  // SillyTavern 的用户侧自定义只有 CSS；旧模型偶尔仍返回 js 字段，这里静默忽略，不保存也不报错。
  if (hasCss && typeof data.css !== 'string') throw new Error('AI 返回的 CSS 草稿必须是完整文字。');
  if (hasCss && data.css.length > MAX_CUSTOM_CSS) throw new Error('AI 草稿超过本地项目可保存的 CSS 长度。');
  if (!reply && !hasCss) throw new Error('AI 回复没有文字或 CSS 代码草稿。');
  const references = Array.isArray(data.references) ? data.references.slice(0, 12).map((item) => {
    if (!item || typeof item !== 'object' || Array.isArray(item)) return null;
    const label = String(item.label || '').trim().slice(0, 80);
    const selector = String(item.selector || '').trim().slice(0, 300);
    if (!label || !selector) return null;
    return { label, selector, why: String(item.why || '').trim().slice(0, 200) };
  }).filter(Boolean) : [];
  const steps = Array.isArray(data.steps) ? data.steps.map((item) => String(item || '').trim().slice(0, 240)).filter(Boolean).slice(0, 8) : [];
  const template = data.template === undefined || data.template === null ? '' : String(data.template).slice(0, 12000);
  const imageLine = data.imageLine === undefined || data.imageLine === null ? '' : String(data.imageLine).trim().slice(0, 300);
  const imageHint = data.imageHint === undefined || data.imageHint === null ? '' : String(data.imageHint).trim().slice(0, 300);
  const previewWhere = data.previewWhere === undefined || data.previewWhere === null ? '' : String(data.previewWhere).trim().slice(0, 200);
  const name = data.name === undefined || data.name === null ? '' : String(data.name).replace(/[\r\n]+/g, ' ').trim().slice(0, 40);
  return { reply: reply || '代码草稿已生成，请在编辑器检查。', summary: String(data.summary || reply || 'AI 生成了一份待检查的代码草稿。').slice(0, 500), name, hasCss, css: hasCss ? data.css : undefined, references, steps, template, imageLine, imageHint, previewWhere };
}

// 从说明文字里找出完整的 {...} / [...] 片段（尊重字符串与转义），只用于 JSON.parse 校验，不执行任何内容。
export function extractJsonCandidates(text) {
  const source = String(text || '');
  const results = [];
  for (let start = 0; start < source.length; start += 1) {
    const open = source[start];
    if (open !== '{' && open !== '[') continue;
    const close = open === '{' ? '}' : ']';
    let depth = 0;
    let inString = false;
    let escaped = false;
    for (let index = start; index < source.length; index += 1) {
      const character = source[index];
      if (inString) {
        if (escaped) escaped = false;
        else if (character === '\\') escaped = true;
        else if (character === '"') inString = false;
        continue;
      }
      if (character === '"') { inString = true; continue; }
      if (character === open) depth += 1;
      else if (character === close) {
        depth -= 1;
        if (depth === 0) {
          results.push(source.slice(start, index + 1));
          start = index;
          break;
        }
      }
    }
  }
  return results;
}

// 模型偶尔会带解释文字或 Markdown 围栏；先按整段、再按围栏、最后按片段提取，全部走 JSON.parse 与字段校验。
export function parseCodeDraft(text) {
  const raw = String(text || '').trim();
  if (!raw) throw new Error('AI 回复是空的；请再许愿一次。');
  const candidates = [];
  const fenced = raw.match(/^```[a-zA-Z0-9_-]*\s*([\s\S]*?)\s*```$/);
  if (fenced) candidates.push(fenced[1].trim());
  candidates.push(raw);
  candidates.push(...extractJsonCandidates(raw));
  let validationError = null;
  for (const candidate of candidates) {
    let data;
    try { data = JSON.parse(candidate); } catch { continue; }
    try { return validateCodeDraft(data); }
    catch (error) { validationError ||= error; }
  }
  if (validationError) throw validationError;
  throw new Error('AI 回复里没有可解析的 JSON 代码草稿（可能夹带了说明文字或格式损坏）；请重试一次，或到“CSS 代码”页手写。');
}


export function createVisualEditor({ getSettings, saveSettings, getImageAssets, addImageFromUrl, addImageFromFile } = {}) {
  let root = null;
  let activeTab = 'assistant';
  let codeSearchOffset = 0;
  let searchQuery = '';
  let componentQuery = '';
  let componentPage = 1;
  let catalogPage = 1;
  let catalogSource = 'all';
  let cssSearchQuery = '';
  let cssSearchIndex = 0;
  let cssInsertSelector = '';
  let cssInsertProperty = 'background-color';
  let cssInsertValue = '';
  let apiKey = '';
  let requestController = null;
  let requestSeq = 0;
  let isRequesting = false;
  let pendingSuggestion = null;
  let pendingCodeDraft = null;
  let stageMode = 'real';
  let tempStageCss = '';
  let tempStageMeta = { name: '', summary: '', prompt: '', source: '' };
  let tempStagePanelOpen = true;
  let chatTurns = [];
  let pluginChatTurns = [];
  let pluginStatuses = new Map();
  let pendingPluginDraft = null;
  let previewPlugin = null;
  let pluginEditing = null;
  let pluginPageNotice = '';
  let pluginTutorialOpen = '';
  let pluginRequestController = null;
  let isPluginRequesting = false;
  let aiTargetContext = null;
  let isDestroyed = false;
  let mobileView = 'canvas';
  let mobileSwipeStart = null;
  let tabletPanelOpen = false;
  let projectToolsOpen = false;
  let sitePreview = null;
  let siteCoverageMeasured = false;
  let modalState = null;
  let recentPicks = [];
  let wishEdit = null;
  let longPressTimer = null;
  let longPressStart = null;
  let longPressTarget = null;
  let suppressWishClickUntil = 0;
  let chatResizeDrag = null;

  function settings() {
    const value = getSettings?.();
    if (!value || typeof value !== 'object') throw new Error('扩展设置尚未加载。');
    return value;
  }

  function hostVersion() {
    const previewVersion = typeof sitePreview?.hostVersion === 'function' ? sitePreview.hostVersion() : '';
    const version = previewVersion || document.querySelector('#version_display, #version_display_welcome')?.textContent?.trim();
    return version || '当前页面没有显示可读取的酒馆版本';
  }

  function project() {
    return ensureProject(settings());
  }

  function normalizedCssChunk(text) {
    return String(text || '').replace(/\r\n/g, '\n').trim();
  }

  function wishBoxCss(current = project()) {
    const base = normalizedCssChunk(current.customCss);
    const seen = [];
    const parts = [];
    for (const item of current.wishBox?.items || []) {
      const code = normalizedCssChunk(item.code);
      if (!code) continue;
      if (base.includes(code)) continue;
      if (seen.some((previous) => previous.includes(code) || code.includes(previous))) continue;
      seen.push(code);
      parts.push(code);
    }
    return parts.join('\n\n');
  }

  function autoWishName(draft = {}, prompt = '') {
    const direct = String(draft.name || '').replace(/[\r\n]+/g, ' ').trim();
    if (direct) return direct.slice(0, 32);
    const summary = String(draft.summary || '').replace(/[\r\n]+/g, ' ').trim();
    const summaryLead = summary.split(/[。！？.!?；;]/)[0].replace(/^(?:好的|可以|已|我帮你|帮你|给你|这次|这套|这个)+/g, '').trim();
    if (summaryLead.length >= 2) return summaryLead.slice(0, 22);
    const promptLead = String(prompt || '').replace(/[\r\n]+/g, ' ').trim().replace(/^(?:请|帮我|把|将|我想|想要|希望|让|能不能)+/g, '').trim();
    if (promptLead.length >= 2) return promptLead.slice(0, 22);
    return `许愿 ${new Date().toLocaleString('zh-CN', { hour12: false })}`.slice(0, 32);
  }

  sitePreview = createSitePreview({
    getRoot: () => root,
    getTargets: () => TARGETS,
    getCss: () => previewCss(),
    getPlugins: () => getRuntimePlugins(),
    onPluginStatus: (status) => {
      if (!status?.id) return;
      pluginStatuses.set(status.id, status);
      updatePluginStatusUI();
    },
    getDevice: () => project().device,
    getLayout: () => workbenchMode(),
    onChooseTarget: (targetId, selection) => {
      addTarget(targetId, selection);
      sitePreview.endPicking();
      setStatus(`已选中真实酒馆元素：${selection?.nodeLabel || '页面位置'}；右侧可调属性，改动会在预览的真实酒馆页面里临时预览。`);
    },
    onSendToCode: (selection) => sendSelectionToCode(selection),
    onAskAi: (selection) => askAiAboutTarget({ targetId: selection?.targetId || '', selector: selection?.selector || '', label: selection?.targetLabel || selection?.nodeLabel || '', serialLabel: selection?.serialLabel || '' }),
    onCoverage: (result) => {
      siteCoverageMeasured = true;
      const label = root?.querySelector('[data-ve="site-coverage"]');
      if (label) label.textContent = `预览本页命中 ${result.matched}/${result.total} 项 · ${result.sourceIndexed} 个源码候选未实测`;
      renderTargetCatalog();
    },
    onStatus: (message) => setStatus(message),
    onHighlight: () => hideHighlightBar(),
    onReturn: () => { if (root && !isDestroyed) { sitePreview.open({ mode: 'inline' }); sitePreview.refreshLayout(); } },
    onFrameSwipe: (dx) => {
      if (!root || workbenchMode() !== 'mobile') return;
      const destination = mobileSwipeDestination(dx);
      if (destination) navigateMobileView(destination);
    },
  });

  function selectedComponent() {
    const current = project();
    if (current.selectedDecorationId) return null;
    return current.components.find((item) => item.id === current.selectedId) || null;
  }

  function selectedDecoration() {
    const current = project();
    return current.decorations.find((item) => item.id === current.selectedDecorationId) || null;
  }

  function selectedStyle(component = selectedComponent()) {
    if (!component) return null;
    return pendingSuggestion?.componentId === component.id ? pendingSuggestion.style : component.style;
  }

  function workbenchMode() {
    // 工作台排版只看当前窗口尺寸；project().device 只决定预览 iframe 的逻辑视口，
    // 这样在桌面端预览“手机”或打开曾保存为 mobile 的作品时，不会把桌面工作台切成手机三页布局。
    const width = viewportWidth();
    const height = viewportHeight();
    if (width <= 760 || (width <= 1100 && height <= 520)) return 'mobile';
    if (width <= 1100) return 'tablet';
    return 'desktop';
  }

  const MOBILE_VIEW_ORDER = ['components', 'canvas', 'edit'];
  function mobileNavKey() {
    return mobileView === 'edit' && activeTab === 'plugins' ? 'plugins' : mobileView;
  }
  function syncMobileNavigation() {
    const currentKey = mobileNavKey();
    root?.querySelectorAll('[data-ve-mobile-view]').forEach((button) => {
      const active = button.dataset.veMobileView === currentKey;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', String(active));
    });
  }

  function syncWorkspaceState() {
    if (!root) return;
    root.dataset.workbench = workbenchMode();
    root.dataset.mobileView = mobileView;
    root.dataset.tabletPanel = tabletPanelOpen ? 'open' : 'closed';
    root.dataset.projectTools = projectToolsOpen ? 'open' : 'closed';
    syncMobileNavigation();
    const toolsButton = root.querySelector('[data-ve-action="toggle-project-tools"]');
    toolsButton?.setAttribute('aria-expanded', String(projectToolsOpen));
  }

  function navigateMobileView(view, behavior = 'smooth') {
    if (view === 'plugins') {
      activeTab = 'plugins';
      mobileView = 'edit';
      if (workbenchMode() === 'tablet') tabletPanelOpen = true;
      renderAll();
      syncWorkspaceState();
      if (workbenchMode() !== 'mobile') return;
      const workspace = root?.querySelector('.cue-ve-workspace');
      const pageIndex = MOBILE_VIEW_ORDER.indexOf('edit');
      if (workspace) workspace.scrollTo({ left: pageIndex * workspace.clientWidth, behavior });
      return;
    }
    if (!MOBILE_VIEW_ORDER.includes(view)) return;
    if (view === 'edit' && activeTab === 'plugins') activeTab = 'assistant';
    mobileView = view;
    syncWorkspaceState();
    if (workbenchMode() !== 'mobile') return;
    const workspace = root?.querySelector('.cue-ve-workspace');
    const pageIndex = MOBILE_VIEW_ORDER.indexOf(view);
    if (workspace) workspace.scrollTo({ left: pageIndex * workspace.clientWidth, behavior });
  }

  function handleWorkspaceScroll() {
    if (!root || workbenchMode() !== 'mobile') return;
    const workspace = root.querySelector('.cue-ve-workspace');
    const width = workspace?.clientWidth || 0;
    if (!width) return;
    const pageIndex = Math.max(0, Math.min(MOBILE_VIEW_ORDER.length - 1, Math.round(workspace.scrollLeft / width)));
    const nextView = MOBILE_VIEW_ORDER[pageIndex];
    if (nextView !== mobileView) {
      mobileView = nextView;
      root.dataset.mobileView = mobileView;
      syncMobileNavigation();
    }
  }

  function touchPoint(event) {
    return event.touches?.length === 1 ? event.touches[0] : null;
  }

  function handleMobileTouchStart(event) {
    mobileSwipeStart = null;
    if (!root || workbenchMode() !== 'mobile') return;
    const touch = touchPoint(event);
    const target = event.target instanceof Element ? event.target : event.target?.parentElement;
    if (!touch || swipeGestureBlocked(target, root)) return;
    const inWorkbench = event.composedPath?.().includes(root);
    const area = root.querySelector(inWorkbench ? '.cue-ve-workspace' : '.cue-ve-canvas');
    if (!area) return;
    const rect = area.getBoundingClientRect();
    if (touch.clientX < rect.left || touch.clientX > rect.right || touch.clientY < rect.top || touch.clientY > rect.bottom) return;
    mobileSwipeStart = { x: touch.clientX, y: touch.clientY };
  }

  function mobileSwipeDestination(dx) {
    const index = MOBILE_VIEW_ORDER.indexOf(mobileView);
    const next = dx < 0 ? index + 1 : index - 1;
    return next >= 0 && next < MOBILE_VIEW_ORDER.length ? MOBILE_VIEW_ORDER[next] : '';
  }

  function handleMobileTouchMove(event) {
    if (!mobileSwipeStart || !root || workbenchMode() !== 'mobile') return;
    const touch = touchPoint(event);
    if (!touch) { mobileSwipeStart = null; return; }
    const dx = touch.clientX - mobileSwipeStart.x;
    const dy = touch.clientY - mobileSwipeStart.y;
    if (Math.abs(dx) >= 14 && Math.abs(dx) > Math.abs(dy) * 1.2 && mobileSwipeDestination(dx) && event.cancelable) event.preventDefault();
  }

  function handleMobileTouchEnd(event) {
    const start = mobileSwipeStart;
    mobileSwipeStart = null;
    const touch = event.changedTouches?.[0];
    if (!start || !touch || !root || workbenchMode() !== 'mobile') return;
    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    if (Math.abs(dx) < 56 || Math.abs(dx) <= Math.abs(dy) * 1.25) return;
    const destination = mobileSwipeDestination(dx);
    if (destination) navigateMobileView(destination);
  }

  function handleMobileTouchCancel() {
    mobileSwipeStart = null;
  }

  function focusEditorForSelection() {
    const mode = workbenchMode();
    if (mode === 'mobile') navigateMobileView('edit');
    if (mode === 'tablet') tabletPanelOpen = true;
  }
  // 点了区域/卡片后优先让用户看到真实预览：手机切到“预览”页，平板收起右侧面板。
  function focusPreviewForSelection() {
    const mode = workbenchMode();
    if (mode === 'mobile') navigateMobileView('canvas');
    if (mode === 'tablet') tabletPanelOpen = false;
    syncWorkspaceState();
  }
  function hideHighlightBar() {
    const bar = root?.querySelector('[data-ve="highlight-bar"]');
    if (!bar) return;
    bar.hidden = true;
    bar.dataset.state = '';
    const text = bar.querySelector('[data-ve="highlight-text"]');
    if (text) text.textContent = '';
  }
  function updateHighlightBar(result) {
    const bar = root?.querySelector('[data-ve="highlight-bar"]');
    if (!bar) return;
    if (!result || !result.message) { hideHighlightBar(); return; }
    bar.hidden = false;
    const active = !!result.active;
    bar.dataset.state = active ? 'active' : (result.ready === false ? 'loading' : 'missing');
    const text = bar.querySelector('[data-ve="highlight-text"]');
    if (text) text.textContent = String(result.message || '');
    const next = bar.querySelector('[data-ve-action="highlight-next"]');
    if (next) next.hidden = !active || Number(result.shown || 0) <= 1;
    const clear = bar.querySelector('[data-ve-action="clear-highlight"]');
    if (clear) clear.hidden = false;
  }
  function highlightInPreview(selector, { label = '', index = 0, quiet = false } = {}) {
    const raw = String(selector || '').trim();
    if (!raw) {
      const result = { active: false, total: 0, shown: 0, index: 0, selector: '', label, message: '没有可高亮的选择器。' };
      updateHighlightBar(result);
      if (!quiet) setStatus(result.message, true);
      return result;
    }
    const result = typeof sitePreview?.highlightSelector === 'function'
      ? sitePreview.highlightSelector(raw, { index, label })
      : { active: false, total: 0, shown: 0, index: 0, selector: raw, label, message: '真实预览还没有准备好；等页面显示出来后再点一次。' };
    updateHighlightBar(result);
    if (!quiet) setStatus(result.message || '高亮已完成。', !result.active);
    return result;
  }
  function highlightComponent(component) {
    if (!component) return null;
    const selector = componentSelector(component);
    if (!selector) return null;
    return highlightInPreview(selector, { label: component.name || component.nodeLabel || '' });
  }
  function highlightTarget(target) {
    if (!target) return null;
    return highlightInPreview(target.selector, { label: target.label || '' });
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
    try {
      const stored = settings().visualProject;
      if (stored && typeof stored === 'object' && root) {
        stored.wishChat = normalizeChatTurns(chatTurns, MAX_CHAT_TURNS);
        stored.pluginChat = normalizeChatTurns(pluginChatTurns, MAX_PLUGIN_CHAT_TURNS);
      }
      saveSettings?.();
    } catch (error) { setStatus(`保存失败：${error?.message || error}`, true); }
  }

  function setStatus(message, isError = false) {
    const node = root?.querySelector('[data-ve="status"]');
    if (!node) return;
    node.textContent = String(message || '');
    node.dataset.state = isError ? 'error' : 'normal';
  }

  function findTargetBySelectorOrLabel(ref) {
    const text = String(ref || '').trim();
    if (!text) return null;
    const curated = TARGETS.filter((target) => target.source !== 'official-source');
    return curated.find((target) => target.selector === text) || TARGETS.find((target) => target.selector === text) || null;
  }

  function recipePreviewText(selector, recipe) {
    const declarations = recipeDeclarations(recipe);
    if (!declarations.length) return '（配方还没设置：点上面的材质面、纹理或拖动边距，下面就会出现 CSS）';
    const lines = declarations.map((item) => `  ${item.property}: ${item.value.length > 130 ? `${item.value.slice(0, 130)}…（纹理图案内嵌在 CSS 里）` : item.value};`);
    return `${selector || '当前区域'} {\n${lines.join('\n')}\n}`;
  }

  async function copyFromButton(button) {
    const targetKey = button.dataset.veCopyTarget;
    let text = button.dataset.veCopy || '';
    if (targetKey) {
      const node = root?.querySelector(targetKey);
      text = node ? String(node.value ?? node.textContent ?? '') : '';
    }
    if (!text) { setStatus('没有可复制的内容。', true); return; }
    const ok = await copyTextToClipboard(text, { document, navigator: window.navigator });
    const original = button.dataset.veLabel || button.textContent;
    button.dataset.veLabel = original;
    button.textContent = ok ? '已复制' : '复制失败';
    button.classList.toggle('is-copied', ok);
    window.setTimeout(() => {
      if (!button.isConnected) return;
      button.textContent = button.dataset.veLabel || original;
      button.classList.remove('is-copied');
    }, 1600);
    setStatus(ok ? `已复制到剪贴板：${text.length > 50 ? `${text.slice(0, 50)}…` : text}` : '复制失败；请长按或手动选中文字复制。', !ok);
  }

  async function copySelectorFromButton(button) {
    const text = String(button?.dataset?.veSelector || '');
    if (!text) { setStatus('没有可复制的选择器。', true); return; }
    const ok = await copyTextToClipboard(text, { document, navigator: window.navigator });
    const flag = button.querySelector('.cue-ve-selector-copied');
    if (flag) flag.hidden = !ok;
    button.classList.toggle('is-copied', ok);
    window.setTimeout(() => {
      if (!button.isConnected) return;
      button.classList.remove('is-copied');
      if (flag) flag.hidden = true;
    }, 1600);
    setStatus(ok ? `已复制选择器原文：${text}` : '复制失败；请长按选择器手动复制。', !ok);
  }
  function sendSelectionToCode(selection) {
    const selector = safeSelector(selection?.selector);
    if (!selector) { setStatus('没有拿到可用的类名，请重新点选页面元素。', true); return; }
    const label = String(selection?.targetLabel || selection?.nodeLabel || '页面点选元素').replace(/[\r\n*]/g, ' ').slice(0, 60);
    const current = project();
    const block = `/* ${label} */\n${selector} {\n  \n}\n`;
    const existingLine = `${selector} {`;
    const existingAt = current.customCss.indexOf(existingLine);
    if (existingAt < 0) current.customCss = `${current.customCss}${current.customCss ? '\n\n' : ''}${block}`.slice(0, MAX_CUSTOM_CSS);
    activeTab = 'code';
    recentPicks = [{ selector, label, at: Date.now() }, ...recentPicks.filter((item) => item.selector !== selector)].slice(0, 6);
    save();
    focusEditorForSelection();
    if (workbenchMode() === 'tablet') tabletPanelOpen = true;
    renderAll();
    const editor = root?.querySelector('#cue-ve-code-editor');
    if (editor) {
      const braceAt = editor.value.indexOf(`${selector} {`);
      const inner = braceAt >= 0 ? braceAt + selector.length + 3 : editor.value.length;
      editor.focus();
      editor.setSelectionRange(inner, inner);
      if (typeof editor.scrollIntoView === 'function') editor.scrollIntoView({ block: 'center' });
    }
    setStatus(`已把类名 ${selector} 发到 CSS 代码区：光标已放进花括号里，直接写属性和值即可（例如 background-color: #243047;）；预览会即时生效。`);
  }

  function insertRecentPick(index) {
    const pick = recentPicks[index];
    if (!pick) return;
    sendSelectionToCode({ selector: pick.selector, targetLabel: pick.label });
  }
  function appendCssCode(code, label) {
    const text = String(code || '').trim();
    if (!text) { setStatus('没有可追加的 CSS 代码。', true); return false; }
    const current = project();
    const next = `${current.customCss || ''}${current.customCss ? '\n\n' : ''}${text}`;
    if (next.length > MAX_CUSTOM_CSS) { setStatus('追加后超出本地作品可保存的 CSS 长度，没有写入；请先导出备份或删掉旧代码。', true); return false; }
    current.customCss = next;
    save();
    activeTab = 'code';
    updatePreview();
    renderAll();
    setStatus(`已把${label || '这段 CSS'}追加到“自己补充的 CSS”末尾，原有代码保留；中央真实预览已即时更新。`);
    return true;
  }
  function applyTemplate(templateId) {
    let template;
    let result;
    try {
      template = templateById(templateId);
      result = appendTemplateToCss(project().customCss || '', templateId);
    } catch (error) { setStatus(error?.message || '没有找到这套模板。', true); return; }
    if (result.css.length > MAX_CUSTOM_CSS) { setStatus('追加这套模板后会超出本地作品可保存的 CSS 长度，没有写入；请先导出备份或删掉旧代码。', true); return; }
    project().customCss = result.css;
    save();
    activeTab = 'code';
    modalState = null;
    renderModal();
    updatePreview();
    renderAll();
    setStatus(`已把模板「${template.name}」追加到“自己补充的 CSS”末尾，原有代码没有覆盖；中央真实预览已即时更新，想换图就找注释里“换图改这一行”。`);
  }

  function askAiAboutTarget(payload = {}) {
    const target = payload.targetId ? TARGET_BY_ID.get(String(payload.targetId)) : findTargetBySelectorOrLabel(payload.selector);
    const selector = target?.selector || String(payload.selector || '').trim();
    if (!selector) { setStatus('没有拿到这个位置的类名，先在左栏目录或预览里点选它，再点“问 AI”。', true); return; }
    const serialLabel = target?.serialLabel || String(payload.serialLabel || '');
    const label = target?.label || String(payload.label || '页面位置');
    aiTargetContext = {
      targetId: target?.id || String(payload.targetId || ''),
      serial: target?.serial || 0,
      serialLabel,
      label,
      selector,
    };
    activeTab = 'assistant';
    modalState = null;
    if (workbenchMode() === 'mobile') mobileView = 'edit';
    if (workbenchMode() === 'tablet') tabletPanelOpen = true;
    renderAll();
    const input = root?.querySelector('#cue-ve-chat-input');
    if (input) {
      input.value = `请讲讲 ${serialLabel || '这个功能'}「${label}」（${selector}）是什么、写在哪一层、怎么美化？先给完整可复制 CSS 模板和步骤。`;
      input.focus();
      input.setSelectionRange(input.value.length, input.value.length);
    }
    setStatus(`已把 ${serialLabel || label}（${selector}）带进许愿台；序号只用来指路，不会写进 CSS。`);
  }

  function updateRecipePreview(component) {
    if (!component) return;
    const selector = componentSelector(component) || '当前区域';
    const recipe = normalizeRecipe(component.recipe);
    const preview = root?.querySelector('[data-ve="recipe-preview"]');
    if (preview) preview.textContent = recipePreviewText(selector, recipe);
    const copy = root?.querySelector('[data-ve="recipe-copy"]');
    if (copy) copy.dataset.veCopy = recipeCssText(selector, recipe);
    root?.querySelectorAll('[data-ve-recipe-output]').forEach((node) => {
      const key = node.dataset.veRecipeOutput;
      const value = recipe[key];
      node.textContent = key === 'strength' || key === 'textureStrength' || key === 'scale' ? `${value}%` : `${value}`;
    });
    root?.querySelectorAll('[data-ve-action="set-recipe"]').forEach((button) => {
      const active = String(recipe[button.dataset.key]) === button.dataset.value;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', String(active));
    });
    const radiusField = root?.querySelector('[data-ve-recipe="radius"]');
    if (radiusField) radiusField.value = String(recipe.radius);
  }

  function updateRecipeField(key, rawValue) {
    const component = selectedComponent();
    if (!component || !Object.hasOwn(normalizeRecipe(), key)) return;
    const base = normalizeRecipe(component.recipe);
    base[key] = rawValue;
    if (key === 'zIndex' && String(rawValue).trim() === '') base.zIndex = '';
    component.recipe = normalizeRecipe(base);
    pendingSuggestion = null;
    save();
    updateRecipePreview(component);
    updatePreview();
    if (activeTab === 'code') renderCode();
  }

  function setRecipePreset(key, value) {
    const component = selectedComponent();
    if (!component || !['material', 'texture', 'crop', 'shadow'].includes(key)) return;
    const base = normalizeRecipe(component.recipe);
    if (key === 'crop' && value === 'rounded' && base.radius <= 0) base.radius = 14;
    base[key] = value;
    component.recipe = normalizeRecipe(base);
    pendingSuggestion = null;
    save();
    renderInspector();
    updatePreview();
    if (activeTab === 'code') renderCode();
    const label = key === 'material' ? `材质面「${materialById(value).name}」` : key === 'texture' ? `纹理「${textureById(value).name}」` : key === 'crop' ? `裁剪「${cropById(value).name}」` : `质感「${shadowById(value).name}」`;
    setStatus(`配方已更新：${label}；预览和生成的 CSS 已同步。`);
  }

  function resetRecipe() {
    const component = selectedComponent();
    if (!component) return;
    component.recipe = normalizeRecipe();
    pendingSuggestion = null;
    save();
    renderInspector();
    updatePreview();
    if (activeTab === 'code') renderCode();
    setStatus('已把当前区域的配方恢复默认（不影响你单独开的属性、图片和自定义声明）。');
  }

  function addThemeVar(kind) {
    const current = project();
    const vars = normalizeThemeVars(current.themeVars);
    if (vars.length >= 40) { setStatus('全局变量最多 40 个。', true); return; }
    const preset = themeVarPreset(kind);
    if (!preset) return;
    let index = 1;
    let name = preset.name;
    while (vars.some((item) => item.name === name)) { index += 1; name = `${preset.name}-${index}`; }
    vars.push({ ...preset, name });
    current.themeVars = normalizeThemeVars(vars);
    save();
    renderInspector();
    updatePreview();
    setStatus(`已添加全局变量 ${name}；填好“值”后，下面任何区域都能用 var(${name}) 引用它。`);
  }

  function updateThemeVar(index, field, rawValue) {
    const current = project();
    const vars = normalizeThemeVars(current.themeVars);
    const variable = vars[index];
    if (!variable) return;
    if (field === 'apply') variable.apply = rawValue === true;
    else if (field === 'name') {
      const clean = sanitizeVarName(rawValue);
      if (!clean) { setStatus('变量名要以字母或数字开头，例如 --theme-accent。', true); return; }
      if (vars.some((item, itemIndex) => itemIndex !== index && item.name === clean)) { setStatus(`变量名 ${clean} 已经存在，换一个名字。`, true); return; }
      variable.name = clean;
    } else variable[field] = String(rawValue || '');
    current.themeVars = normalizeThemeVars(vars);
    save();
    const css = themeVarsCss(current.themeVars);
    const preview = root?.querySelector('[data-ve="theme-vars-preview"]');
    if (preview) preview.textContent = css || '（还没有能生成 CSS 的变量值：颜色要写 #e8c27a，图片要写 https:// 开头的直链）';
    const copy = root?.querySelector('[data-ve="theme-vars-copy"]');
    if (copy) copy.dataset.veCopy = css;
    updatePreview();
    if (field === 'type') renderInspector();
    if (activeTab === 'code') renderCode();
  }

  function removeThemeVar(index) {
    const current = project();
    const vars = normalizeThemeVars(current.themeVars);
    if (!vars[index]) return;
    const [removed] = vars.splice(index, 1);
    current.themeVars = vars;
    save();
    renderInspector();
    updatePreview();
    setStatus(`已删除全局变量 ${removed.name}；其它区域里引用 var(${removed.name}) 的声明会失效，记得一起改。`);
  }

  function renderThemeVarsCard() {
    const vars = normalizeThemeVars(project().themeVars);
    const css = themeVarsCss(vars);
    return `<details class="cue-ve-theme-vars" open>
      <summary>全局变量 :root（字体 / 主色 / 背景图源 / 图床前缀）<small>${vars.length} 个</small></summary>
      <p class="cue-ve-recipe-help">写在这里的变量会生成 <code>:root { --名字: 值; }</code>，下面任何区域都能用 <code>var(--名字)</code> 引用；改一个变量，全站用到它的地方一起变。新手建议先加“字体变量”和“主色变量”。</p>
      <div class="cue-ve-theme-var-list">${vars.map((variable, index) => `<div class="cue-ve-theme-var-row">
        <label>变量名<input type="text" maxlength="60" data-ve-theme-var="name" data-index="${index}" value="${escapeHTML(variable.name)}" placeholder="--theme-accent" autocomplete="off" spellcheck="false"></label>
        <label>类型<select data-ve-theme-var="type" data-index="${index}">${THEME_VAR_TYPES.map((type) => `<option value="${type.id}"${variable.type === type.id ? ' selected' : ''}>${escapeHTML(type.name)}</option>`).join('')}</select></label>
        <label>值<input type="text" maxlength="300" data-ve-theme-var="value" data-index="${index}" value="${escapeHTML(variable.value)}" placeholder="${escapeHTML(THEME_VAR_TYPES.find((type) => type.id === variable.type)?.placeholder || '')}" autocomplete="off" spellcheck="false"></label>
        <label>白话备注<input type="text" maxlength="80" data-ve-theme-var="note" data-index="${index}" value="${escapeHTML(variable.note)}" placeholder="给新手看的说明"></label>
        ${variable.type === 'font' ? `<label class="cue-ve-important"><input type="checkbox" data-ve-theme-var="apply" data-index="${index}"${variable.apply ? ' checked' : ''}>自动把字体用到全站文字</label>` : ''}
        <button type="button" data-ve-action="remove-theme-var" data-index="${index}" aria-label="删除变量 ${escapeHTML(variable.name)}">删除</button>
      </div>`).join('') || '<p class="cue-ve-empty">还没有全局变量。点下面任意一个按钮加一个，或直接打开新手教程第 3 章看示例。</p>'}</div>
      <div class="cue-ve-theme-var-presets" role="group" aria-label="添加全局变量">
        <button type="button" data-ve-action="add-theme-var" data-kind="font">+ 字体变量</button>
        <button type="button" data-ve-action="add-theme-var" data-kind="accent">+ 主色变量</button>
        <button type="button" data-ve-action="add-theme-var" data-kind="bg">+ 背景色变量</button>
        <button type="button" data-ve-action="add-theme-var" data-kind="image">+ 背景图源变量</button>
        <button type="button" data-ve-action="add-theme-var" data-kind="host">+ 图床前缀变量</button>
        <button type="button" data-ve-action="add-theme-var" data-kind="radius">+ 圆角变量</button>
      </div>
      <pre class="cue-ve-code-block cue-ve-theme-vars-preview"><code data-ve="theme-vars-preview">${escapeHTML(css || '（还没有能生成 CSS 的变量值：颜色要写 #e8c27a，图片要写 https:// 开头的直链）')}</code></pre>
      <div class="cue-ve-modal-actions"><button type="button" class="cue-ve-button cue-ve-button-secondary" data-ve="theme-vars-copy" data-ve-copy="${escapeHTML(css)}">复制 :root 代码</button><button type="button" class="cue-ve-button cue-ve-button-secondary" data-ve-action="open-guide" data-ve-chapter="root-vars">看第 3 章教程</button></div>
    </details>`;
  }

  function renderRecipeCard(component) {
    const recipe = normalizeRecipe(component.recipe);
    const selector = componentSelector(component) || '当前区域';
    const chips = (key, presets) => presets.map((preset) => `<button type="button" class="cue-ve-chip${String(recipe[key]) === preset.id ? ' is-active' : ''}" data-ve-action="set-recipe" data-key="${key}" data-value="${preset.id}" aria-pressed="${String(recipe[key]) === preset.id}" title="${escapeHTML(preset.plain || '')}">${escapeHTML(preset.name)}</button>`).join('');
    const activeMaterial = materialById(recipe.material);
    const activeTexture = textureById(recipe.texture);
    const activeCrop = cropById(recipe.crop);
    const activeShadow = shadowById(recipe.shadow);
    const numberField = (key, label, min, max, step = 1) => `<label class="cue-ve-field">${label}<input type="number" min="${min}" max="${max}" step="${step}" data-ve-recipe="${key}" value="${escapeHTML(recipe[key])}"></label>`;
    return `<section class="cue-ve-recipe-card">
      <h3>当前区域的配方 · 材质面 / 纹理 / 裁剪 / 质感 / 边距 / 位置</h3>
      <p class="cue-ve-recipe-help">不用写代码：点一下材质面、纹理、裁剪、质感，选颜色和数值，下面会实时变成 CSS，并在中央真实酒馆页面里预览。每行下方的小字是这个选项的白话解释。</p>
      <div class="cue-ve-recipe-row"><strong>材质面（仿特殊材质）</strong><div class="cue-ve-chips">${chips('material', MATERIAL_PRESETS)}</div><small>${escapeHTML(activeMaterial.plain || '')}</small></div>
      <div class="cue-ve-recipe-two">
        <label class="cue-ve-field">主色 / 强调色<input type="text" maxlength="80" data-ve-recipe="accent" value="${escapeHTML(recipe.accent)}" placeholder="#7aa2d6 或 var(--theme-accent)" autocomplete="off" spellcheck="false"></label>
        <label class="cue-ve-field cue-ve-range-field"><span>材质强度 <output data-ve-recipe-output="strength">${recipe.strength}%</output></span><input type="range" min="0" max="100" data-ve-recipe="strength" value="${recipe.strength}"></label>
      </div>
      <div class="cue-ve-recipe-row"><strong>纹理（叠在材质上的细纹）</strong><div class="cue-ve-chips">${chips('texture', TEXTURE_PRESETS)}</div><small>${escapeHTML(activeTexture.plain || '')}</small></div>
      <div class="cue-ve-recipe-two">
        <label class="cue-ve-field">纹理颜色<input type="color" data-ve-recipe="textureColor" value="${escapeHTML(recipe.textureColor)}"></label>
        <label class="cue-ve-field cue-ve-range-field"><span>纹理强度 <output data-ve-recipe-output="textureStrength">${recipe.textureStrength}%</output></span><input type="range" min="0" max="100" data-ve-recipe="textureStrength" value="${recipe.textureStrength}"></label>
      </div>
      <div class="cue-ve-recipe-row"><strong>裁剪（整体形状）</strong><div class="cue-ve-chips">${chips('crop', CROP_PRESETS)}</div><small>${escapeHTML(activeCrop.plain || '')}</small></div>
      <label class="cue-ve-field cue-ve-range-field"><span>圆角 <output data-ve-recipe-output="radius">${recipe.radius}</output> px</span><input type="range" min="0" max="80" data-ve-recipe="radius" value="${recipe.radius}"></label>
      <div class="cue-ve-recipe-row"><strong>质感 / 质量（阴影、发光、描边）</strong><div class="cue-ve-chips">${chips('shadow', SHADOW_PRESETS)}</div><small>${escapeHTML(activeShadow.plain || '')}</small></div>
      <details class="cue-ve-recipe-more"><summary>边距、位移、旋转、缩放与层级<small>把区域挪位置或压在上层</small></summary>
        <div class="cue-ve-recipe-grid">
          ${numberField('marginTop', '上边距 px', -200, 400)}
          ${numberField('marginRight', '右边距 px', -200, 400)}
          ${numberField('marginBottom', '下边距 px', -200, 400)}
          ${numberField('marginLeft', '左边距 px', -200, 400)}
          ${numberField('offsetX', '左右位移 px', -1000, 1000)}
          ${numberField('offsetY', '上下位移 px', -1000, 1000)}
          ${numberField('rotate', '旋转角度 °', -180, 180)}
          ${numberField('zIndex', '层级 z-index（越大越靠上）', -100, 10000)}
        </div>
        <label class="cue-ve-field cue-ve-range-field"><span>缩放 <output data-ve-recipe-output="scale">${recipe.scale}%</output></span><input type="range" min="20" max="300" data-ve-recipe="scale" value="${recipe.scale}"></label>
        <p class="cue-ve-recipe-help">边距是区域外面的留白（负数会往外拉）；位移是整体平移；层级用来压过其它区域。改完看预览，不合适就恢复默认。</p>
      </details>
      <pre class="cue-ve-code-block"><code data-ve="recipe-preview">${escapeHTML(recipePreviewText(selector, recipe))}</code></pre>
      <div class="cue-ve-modal-actions"><button type="button" class="cue-ve-button" data-ve="recipe-copy" data-ve-copy="${escapeHTML(recipeCssText(selector, recipe))}">复制这段 CSS</button><button type="button" class="cue-ve-button cue-ve-button-secondary" data-ve-action="reset-recipe">恢复默认配方</button><button type="button" class="cue-ve-button cue-ve-button-secondary" data-ve-action="open-guide" data-ve-chapter="material">看第 5 章教程</button></div>
    </section>`;
  }

  function renderInfoModal(targetId) {
    const target = TARGET_BY_ID.get(String(targetId || ''));
    if (!target) return '<div class="cue-ve-modal" role="dialog" aria-label="说明"><p>没有找到这个页面位置的说明。</p><button type="button" data-ve-action="close-modal">关闭</button></div>';
    const counts = typeof sitePreview?.countMatches === 'function' ? sitePreview.countMatches(target.selector) : null;
    const info = describeTarget(target, { live: counts });
    const inProject = project().components.some((component) => component.targetId === target.id);
    const chapter = guideChapter(info.tutorialId);
    const terms = chapter?.terms?.slice(0, 4) || [];
    const card = info.card || null;
    const effects = Array.isArray(info.effects) ? info.effects : [];
    const pitfalls = Array.isArray(info.pitfalls) ? info.pitfalls : [];
    const glossary = Array.isArray(info.glossary) ? info.glossary : [];
    const sourceFiles = Array.isArray(info.sourceFiles) ? info.sourceFiles : [];
    const sourceLine = sourceFiles.length ? sourceFiles.join('、') : '来源文件没有记录（可能是脚本动态拼出来的）';
    const breakdown = Array.isArray(info.wordBreakdown) ? info.wordBreakdown : [];
    const hierarchy = info.hierarchy || null;
    const writeWhere = Array.isArray(info.writeWhere) ? info.writeWhere : [];
    const bugFixes = Array.isArray(info.bugFixes) ? info.bugFixes : [];
    const breakdownCopy = breakdown.map((row) => `${row.word} = ${row.meaning}（${row.literal}${row.guessed ? '；这个词不确定' : ''}）`).join('\n');
    const hierarchyCopy = hierarchy ? `优先级约 ${hierarchy.specificity}：${hierarchy.text}\n${hierarchy.important}${Array.isArray(hierarchy.tree) && hierarchy.tree.length ? `\n\n层级树：\n${hierarchy.tree.join('\n')}` : ''}${hierarchy.nestingNote ? `\n\n写法提醒：${hierarchy.nestingNote}` : ''}` : '';
    return `<div class="cue-ve-modal cue-ve-info-modal" role="dialog" aria-modal="true" aria-label="${escapeHTML(info.title)} 的说明">
      <header class="cue-ve-modal-head">
        <div><span class="cue-ve-eyebrow">${escapeHTML(info.group)} · 页面位置说明</span><h2>${escapeHTML(info.title)}</h2></div>
        <button type="button" class="cue-ve-icon-button" data-ve-action="close-modal" aria-label="关闭说明">关闭</button>
      </header>
      <div class="cue-ve-modal-body">
        <section class="cue-ve-info-hero">
          ${info.guess ? '<p class="cue-ve-guess-line"><span class="cue-ve-guess-badge">推测</span> 这个名字是按类名英文单词自动翻译的，不一定完全准确；请在真实预览里点一下确认。</p>' : ''}
          <p class="cue-ve-info-plain">${escapeHTML(info.what)}</p>
          ${info.where ? `<p class="cue-ve-info-where"><strong>长在哪：</strong>${escapeHTML(info.where)}</p>` : ''}
          ${info.pageLocation ? `<p class="cue-ve-info-official"><strong>页面位置：</strong>${escapeHTML(info.pageLocation)}</p>` : ''}
          <p class="cue-ve-info-official"><strong>官方叫法：</strong>CSS 选择器（selector）</p>
          <div class="cue-ve-info-selector">${info.serialLabel ? `<span class="cue-ve-serial-badge" title="序号只用来找位置，不会写进 CSS">${escapeHTML(info.serialLabel)}</span>` : ''}<code>${escapeHTML(info.selector)}</code><button type="button" class="cue-ve-button cue-ve-button-secondary" data-ve-copy="${escapeHTML(info.selector)}">复制选择器</button><button type="button" class="cue-ve-button" data-ve-action="highlight-target" data-ve-target-id="${escapeHTML(target.id)}">在预览里高亮这块</button><button type="button" class="cue-ve-button cue-ve-button-secondary" data-ve-action="ask-ai-target" data-ve-target-id="${escapeHTML(target.id)}">问 AI 这个功能</button></div>
          <p class="cue-ve-info-live">${escapeHTML(info.liveNote)}</p>
        </section>
        <section><h3>来源 / 官方说明</h3><p>${escapeHTML(info.official)}</p>${target.source === 'official-source' ? `<p class="cue-ve-info-official"><strong>来源文件：</strong>${escapeHTML(sourceLine)}</p>` : ''}</section>
        <section><h3>怎么用（照着做）</h3><ol>${info.how.map((step) => `<li>${escapeHTML(step)}</li>`).join('')}</ol></section>
        ${breakdown.length ? `<section class="cue-ve-info-words"><h3>逐词拆开看（这个类名每个英文词是什么意思）</h3>${info.guessedUse ? `<p class="cue-ve-info-official"><strong>${escapeHTML(info.guessedUse)}</strong></p>` : ''}<div class="cue-ve-word-list">${breakdown.map((row) => `<div class="cue-ve-word-row${row.guessed ? ' is-guessed' : ''}"><code>${escapeHTML(row.word)}</code><strong>${escapeHTML(row.meaning)}</strong><small>${escapeHTML(row.literal)}${row.guessed ? ' · 词典里没把握，按原词保留' : ''}</small></div>`).join('')}</div><div class="cue-ve-modal-actions"><button type="button" class="cue-ve-button cue-ve-button-secondary" data-ve-copy="${escapeHTML(breakdownCopy)}">复制逐词解释</button></div></section>` : ''}
        ${hierarchy ? `<section class="cue-ve-info-hierarchy"><h3>层级与优先级（谁包着谁、会不会被别的样式盖住）</h3><p><strong>大概权重：</strong>${escapeHTML(String(hierarchy.specificity))}</p><p>${escapeHTML(hierarchy.text)}</p><p><strong>要不要 !important：</strong>${escapeHTML(hierarchy.important)}</p>${Array.isArray(hierarchy.tree) && hierarchy.tree.length ? `<h4>层级树（从最外层到当前规则）</h4><pre class="cue-ve-code-block cue-ve-hierarchy-tree"><code>${escapeHTML(hierarchy.tree.join('\n'))}</code></pre><p class="cue-ve-hierarchy-note">${escapeHTML(hierarchy.nestingNote || '')}</p>` : ''}<div class="cue-ve-modal-actions"><button type="button" class="cue-ve-button cue-ve-button-secondary" data-ve-copy="${escapeHTML(hierarchyCopy)}">复制这段层级说明</button></div></section>` : ''}
        ${writeWhere.length ? `<section class="cue-ve-info-where-to-write"><h3>写在哪里合适（写哪一层、怎么写）</h3><div class="cue-ve-effect-list">${writeWhere.map((item) => `<article class="cue-ve-effect-item"><h4>${escapeHTML(item.title || '写法')}</h4><p>${escapeHTML(item.text || '')}</p>${item.code ? `<pre class="cue-ve-code-block"><code>${escapeHTML(item.code)}</code></pre><div class="cue-ve-modal-actions"><button type="button" class="cue-ve-button cue-ve-button-secondary" data-ve-copy="${escapeHTML(item.code)}">复制这段代码</button></div>` : ''}</article>`).join('')}</div></section>` : ''}
        ${bugFixes.length ? `<section class="cue-ve-info-bugs"><h3>用了之后出 bug 怎么调</h3><div class="cue-ve-effect-list">${bugFixes.map((item) => `<article class="cue-ve-effect-item"><h4>${escapeHTML(item.title || '常见问题')}</h4><p><strong>现象：</strong>${escapeHTML(item.symptom || '')}</p><p><strong>怎么排查和改回来：</strong>${escapeHTML(item.fix || '')}</p>${item.code ? `<pre class="cue-ve-code-block"><code>${escapeHTML(item.code)}</code></pre><div class="cue-ve-modal-actions"><button type="button" class="cue-ve-button cue-ve-button-secondary" data-ve-copy="${escapeHTML(item.code)}">复制这段修复代码</button></div>` : ''}</article>`).join('')}</div></section>` : ''}
        ${effects.length ? `<section class="cue-ve-info-effects"><h3>能改成什么样（${effects.length} 个效果，代码可直接复制）</h3><div class="cue-ve-effect-list">${effects.map((effect, index) => `<article class="cue-ve-effect-item"><h4>${escapeHTML(effect.name || `效果 ${index + 1}`)}</h4>${effect.note ? `<p>${escapeHTML(effect.note)}</p>` : ''}<pre class="cue-ve-code-block"><code>${escapeHTML(effect.code || '')}</code></pre><div class="cue-ve-modal-actions"><button type="button" class="cue-ve-button" data-ve-copy="${escapeHTML(effect.code || '')}">复制这段代码</button><button type="button" class="cue-ve-button cue-ve-button-secondary" data-ve-action="append-effect-code" data-target-id="${escapeHTML(target.id)}" data-index="${index}">追加到代码区并预览</button></div></article>`).join('')}</div></section>` : ''}
        <section class="cue-ve-info-image"><h3>图怎么换</h3><p>${escapeHTML(info.imageHint || '这张卡片默认没有图片；在规则里加一行 background-image: url("https://你的图片直链"); 就能换图。')}</p>${card?.css ? `<p class="cue-ve-image-hint"><strong>换图改第 ${escapeHTML(String(info.imageLine || 1))} 行</strong>（下面带注释的完整 CSS 里找“换图改这一行”）。</p><pre class="cue-ve-code-block"><code>${escapeHTML(card.css)}</code></pre><div class="cue-ve-modal-actions"><button type="button" class="cue-ve-button cue-ve-button-secondary" data-ve-copy="${escapeHTML(card.css)}">复制带注释的完整 CSS</button></div>` : ''}</section>
        ${pitfalls.length ? `<section class="cue-ve-info-pitfalls"><h3>常见翻车（新手最容易踩的坑）</h3><ul class="cue-ve-pitfalls">${pitfalls.map((item) => `<li>${escapeHTML(item)}</li>`).join('')}</ul></section>` : ''}
        ${glossary.length ? `<section><h3>术语大白话（点一下整条复制）</h3><div class="cue-ve-term-list">${glossary.map((item) => `<button type="button" class="cue-ve-term" data-ve-copy="${escapeHTML(`${item.property}｜大白话：${item.plain}｜官方术语：CSS 属性 ${item.property}`)}"><strong>${escapeHTML(item.property)}</strong><span>${escapeHTML(item.plain)}</span></button>`).join('')}</div></section>` : ''}
        <section><h3>参考代码（可以整段复制，只改颜色试效果）</h3>
          <pre class="cue-ve-code-block"><code>${escapeHTML(info.example)}</code></pre>
          <div class="cue-ve-modal-actions"><button type="button" class="cue-ve-button" data-ve-copy="${escapeHTML(info.example)}">复制参考代码</button><button type="button" class="cue-ve-button cue-ve-button-secondary" data-ve-action="add-target" data-ve-target-id="${escapeHTML(target.id)}"${inProject ? ' disabled' : ''}>${inProject ? '已在项目中' : '加入项目'}</button></div>
        </section>
        ${terms.length ? `<section><h3>先认识这几个词（点一下整条复制）</h3><div class="cue-ve-term-list">${terms.map((term) => `<button type="button" class="cue-ve-term" data-ve-copy="${escapeHTML(`${term.term}｜大白话：${term.plain}｜官方：${term.official}${term.code ? `｜代码：${term.code}` : ''}`)}"><strong>${escapeHTML(term.term)}</strong><span>${escapeHTML(term.plain)}</span><small>官方：${escapeHTML(term.official)}${term.code ? ` · ${escapeHTML(term.code)}` : ''}</small></button>`).join('')}</div></section>` : ''}
        <p class="cue-ve-info-tip">${escapeHTML(info.tip)}</p>
        <div class="cue-ve-modal-actions"><button type="button" class="cue-ve-button cue-ve-button-secondary" data-ve-action="ask-ai-target" data-ve-target-id="${escapeHTML(target.id)}">带着 ${escapeHTML(info.serialLabel || '这个位置')} 问 AI</button><button type="button" class="cue-ve-button cue-ve-button-secondary" data-ve-action="open-guide" data-ve-chapter="${escapeHTML(info.tutorialId || 'composition')}">打开新手教程：${escapeHTML(chapter?.title || '美化入门')}</button><button type="button" class="cue-ve-button cue-ve-button-secondary" data-ve-action="open-templates">看抄作业模板库</button><button type="button" class="cue-ve-button cue-ve-button-secondary" data-ve-action="close-modal">关闭</button></div>
      </div>
    </div>`;
  }

  function renderGuideModal(chapterId) {
    const chapter = guideChapter(chapterId) || GUIDE_CHAPTERS[0];
    const index = GUIDE_CHAPTERS.findIndex((item) => item.id === chapter.id);
    const previous = GUIDE_CHAPTERS[index - 1];
    const next = GUIDE_CHAPTERS[index + 1];
    const cheatSheet = guideCheatSheet();
    const fullExample = templateById('full-site-demo');
    return `<div class="cue-ve-modal cue-ve-guide-modal" role="dialog" aria-modal="true" aria-label="新手美化教程">
      <header class="cue-ve-modal-head">
        <div><span class="cue-ve-eyebrow">新手美化教程 · 第 ${index + 1}/${GUIDE_CHAPTERS.length} 章</span><h2>${escapeHTML(chapter.title)}</h2></div>
        <button type="button" class="cue-ve-icon-button" data-ve-action="close-modal" aria-label="关闭教程">关闭</button>
      </header>
      <nav class="cue-ve-guide-nav" aria-label="教程章节">${GUIDE_CHAPTERS.map((item, itemIndex) => `<button type="button" data-ve-action="open-guide" data-ve-chapter="${escapeHTML(item.id)}" aria-pressed="${item.id === chapter.id}">${itemIndex + 1}. ${escapeHTML(item.title.replace(/^\d+\s*·\s*/, ''))}</button>`).join('')}</nav>
      <div class="cue-ve-modal-body">
        <p class="cue-ve-guide-summary">${escapeHTML(chapter.summary || '')}</p>
        ${chapter.steps?.length ? `<section><h3>照着做</h3><ol>${chapter.steps.map((step) => `<li>${escapeHTML(step)}</li>`).join('')}</ol></section>` : ''}
        ${chapter.terms?.length ? `<section><h3>名词解释（点一下复制：大白话 + 官方术语）</h3><div class="cue-ve-term-list">${chapter.terms.map((term) => `<button type="button" class="cue-ve-term" data-ve-copy="${escapeHTML(`${term.term}｜大白话：${term.plain}｜官方：${term.official}${term.code ? `｜代码：${term.code}` : ''}`)}"><strong>${escapeHTML(term.term)}</strong><span>${escapeHTML(term.plain)}</span><small>官方：${escapeHTML(term.official)}${term.code ? ` · ${escapeHTML(term.code)}` : ''}</small></button>`).join('')}</div></section>` : ''}
        ${chapter.examples?.length ? `<section><h3>示例代码（可复制）</h3>${chapter.examples.map((example) => `<article class="cue-ve-guide-example"><h4>${escapeHTML(example.title || '示例')}</h4>${example.note ? `<p>${escapeHTML(example.note)}</p>` : ''}<pre class="cue-ve-code-block"><code>${escapeHTML(example.code || '')}</code></pre><button type="button" class="cue-ve-button cue-ve-button-secondary" data-ve-copy="${escapeHTML(example.code || '')}">复制这段代码</button></article>`).join('')}</section>` : ''}
        ${chapter.refs?.length ? `<section><h3>可以改的类名（点类名复制；点“说明”看它是什么）</h3><div class="cue-ve-ref-list">${chapter.refs.map((ref) => {
          const target = findTargetBySelectorOrLabel(ref);
          return `<span class="cue-ve-ref"><button type="button" data-ve-copy="${escapeHTML(ref)}"><code>${escapeHTML(ref)}</code></button>${target ? `<button type="button" class="cue-ve-ref-info" data-ve-action="open-target-info" data-ve-target-id="${escapeHTML(target.id)}" aria-label="查看 ${escapeHTML(ref)} 的说明">说明</button>` : ''}</span>`;
        }).join('')}</div></section>` : ''}
        ${fullExample ? `<section class="cue-ve-guide-full-example"><h3>整套示例：墨金玻璃酒馆（整站，一键写进 CSS）</h3><p>小抄只是一句话，下面是完整的一整套：顶栏金属、聊天区皮革、气泡毛玻璃、用户消息纸张、输入栏哑光、发送按钮霓虹。每行都有白话注释，追加后不会覆盖你已有的 CSS，中央真实预览会立刻变化；想换图就找注释里“换图改这一行”。</p><details class="cue-ve-template-code"><summary>先展开看整套示例代码（${fullExample.code.split('\n').length} 行）</summary><pre class="cue-ve-code-block"><code>${escapeHTML(fullExample.code)}</code></pre><button type="button" class="cue-ve-button cue-ve-button-secondary" data-ve-copy="${escapeHTML(fullExample.code)}">复制整套示例代码</button></details><div class="cue-ve-modal-actions"><button type="button" class="cue-ve-button" data-ve-action="apply-template" data-template-id="full-site-demo">一键追加整套示例并预览</button><button type="button" class="cue-ve-button cue-ve-button-secondary" data-ve-action="open-templates">看全部 ${NEWBIE_TEMPLATE_COUNT} 套模板</button></div></section>` : ''}
        ${cheatSheet ? `<details class="cue-ve-cheat-sheet"><summary>常用写法小抄（点开复制）</summary><pre class="cue-ve-code-block"><code>${escapeHTML(cheatSheet)}</code></pre><button type="button" class="cue-ve-button cue-ve-button-secondary" data-ve-copy="${escapeHTML(cheatSheet)}">复制小抄</button></details>` : ''}
        <div class="cue-ve-modal-actions">
          ${previous ? `<button type="button" class="cue-ve-button cue-ve-button-secondary" data-ve-action="open-guide" data-ve-chapter="${escapeHTML(previous.id)}">上一章：${escapeHTML(previous.title.replace(/^\d+\s*·\s*/, ''))}</button>` : ''}
          ${next ? `<button type="button" class="cue-ve-button" data-ve-action="open-guide" data-ve-chapter="${escapeHTML(next.id)}">下一章：${escapeHTML(next.title.replace(/^\d+\s*·\s*/, ''))}</button>` : '<button type="button" class="cue-ve-button" data-ve-action="close-modal">看完了，回到工作台</button>'}
        </div>
      </div>
    </div>`;
  }

  function renderTemplatesModal() {
    const existing = pendingCodeDraft?.hasCss ? (pendingCodeDraft.customCss || '') : (project().customCss || '');
    return `<div class="cue-ve-modal cue-ve-templates-modal" role="dialog" aria-modal="true" aria-label="抄作业模板库">
      <header class="cue-ve-modal-head">
        <div><span class="cue-ve-eyebrow">抄作业模板库 · ${NEWBIE_TEMPLATE_COUNT} 套现成效果</span><h2>一键套用，不用自己创作</h2></div>
        <button type="button" class="cue-ve-icon-button" data-ve-action="close-modal" aria-label="关闭模板库">关闭</button>
      </header>
      <div class="cue-ve-modal-body">
        <p class="cue-ve-guide-summary">每套模板都写好完整 CSS、逐行白话注释、自己的特点和方案 A / 方案 B，套用前可以先展开看代码。抄作业前先自己在左栏搜索或用预览点选找类名，把选择器换成当前酒馆真实存在的类名；套用后没效果，多半是没绑定到真实类名或当前页面没有这个元素。点“一键追加到代码区”只会把模板接在现有 CSS 末尾（当前 ${existing.length.toLocaleString()} 字），不会覆盖你已经写的代码；追加后立刻在中央真实预览看到变化，想换图就找注释里“换图改这一行”。</p>
        <div class="cue-ve-template-grid">${NEWBIE_TEMPLATES.map((template) => `<article class="cue-ve-template-card${template.id === 'full-site-demo' ? ' is-full-example' : ''}" data-template-card="${escapeHTML(template.id)}">
          <header><h3>${escapeHTML(template.name)}</h3><span class="cue-ve-template-count">${template.code.split('\n').length} 行</span></header>
          ${template.feature ? `<p class="cue-ve-template-feature"><strong>这套的特点：</strong>${escapeHTML(template.feature)}</p>` : ''}
          <p class="cue-ve-template-suitable"><strong>适用区域：</strong>${escapeHTML(template.suitable || '')}</p>
          <p class="cue-ve-template-effect"><strong>预览效果：</strong>${escapeHTML(template.effect || '')}</p>
          ${template.tags?.length ? `<p class="cue-ve-template-tags">${template.tags.map((tag) => `<span>${escapeHTML(tag)}</span>`).join('')}</p>` : ''}
          <details class="cue-ve-template-code"><summary>套用前先看代码（会追加到 CSS 末尾）</summary><pre class="cue-ve-code-block"><code>${escapeHTML(template.code)}</code></pre><button type="button" class="cue-ve-button cue-ve-button-secondary" data-ve-copy="${escapeHTML(template.code)}">复制这套模板代码</button></details>
          <div class="cue-ve-modal-actions"><button type="button" class="cue-ve-button" data-ve-action="apply-template" data-template-id="${escapeHTML(template.id)}">一键追加到代码区并预览</button></div>
        </article>`).join('')}</div>
        <div class="cue-ve-modal-actions"><button type="button" class="cue-ve-button cue-ve-button-secondary" data-ve-action="open-guide" data-ve-chapter="images">不会换图？看第 4 章图源与引图</button><button type="button" class="cue-ve-button cue-ve-button-secondary" data-ve-action="close-modal">关闭</button></div>
      </div>
    </div>`;
  }

  function formatWishTime(value) {
    const date = new Date(Number(value) || Date.now());
    if (Number.isNaN(date.getTime())) return '';
    return date.toLocaleString('zh-CN', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false });
  }

  function wishCodePreview(code) {
    const firstLine = String(code || '').split('\n').map((line) => line.trim()).find(Boolean) || '';
    return firstLine.length > 72 ? `${firstLine.slice(0, 72)}…` : firstLine;
  }

  function findWishItem(itemId) {
    return project().wishBox.items.find((item) => item.id === String(itemId || '')) || null;
  }

  function findDeletedWish(itemId) {
    return project().wishBox.deleted.find((item) => item.id === String(itemId || '')) || null;
  }

  function findWishArchive(archiveId) {
    return project().wishBox.archives.find((archive) => archive.id === String(archiveId || '')) || null;
  }

  function renderWishBoxModal() {
    const box = project().wishBox;
    const items = box.items;
    const archives = box.archives;
    const itemRows = items.map((item) => `<button type="button" class="cue-ve-wish-item" data-ve-action="open-wish-item" data-id="${escapeHTML(item.id)}" data-ve-wish-item>
      <span class="cue-ve-wish-item-main"><strong>${escapeHTML(item.name)}</strong><small>${escapeHTML(item.summary || '点一下直接进入 CSS 代码区修改这段代码')}</small></span>
      <span class="cue-ve-wish-item-meta"><code>${escapeHTML(wishCodePreview(item.code))}</code><small>${escapeHTML(formatWishTime(item.createdAt))} · ${item.code.length.toLocaleString()} 字</small></span>
    </button>`).join('');
    const archiveRows = archives.map((archive) => `<button type="button" class="cue-ve-archive-item" data-ve-action="open-archive" data-id="${escapeHTML(archive.id)}" data-ve-archive-item>
      <span class="cue-ve-archive-main"><strong>${escapeHTML(archive.name)}</strong><small>${archive.items.length} 项 · ${escapeHTML(formatWishTime(archive.createdAt))}</small></span>
      <span class="cue-ve-archive-names">${escapeHTML(archive.items.map((item) => item.name).join('、') || '空存档')}</span>
    </button>`).join('');
    return `<div class="cue-ve-modal cue-ve-wishbox-modal" role="dialog" aria-modal="true" aria-label="许愿收藏柜">
      <header class="cue-ve-modal-head">
        <div><span class="cue-ve-eyebrow">许愿收藏柜 · ${items.length} 项</span><h2>每次许愿的代码都在这里</h2></div>
        <button type="button" class="cue-ve-icon-button" data-ve-action="close-modal" aria-label="关闭许愿收藏柜">关闭</button>
      </header>
      <div class="cue-ve-modal-body">
        <div class="cue-ve-wishbox-toolbar" role="group" aria-label="许愿收藏柜工具">
          <button type="button" class="cue-ve-button" data-ve-action="archive-wish-box"${items.length ? '' : ' disabled'}>存档（把整套存下来）</button>
          <button type="button" class="cue-ve-button cue-ve-button-secondary" data-ve-action="open-wish-trash"${box.deleted.length ? '' : ' disabled'}>垃圾桶（${box.deleted.length}）</button>
          <button type="button" class="cue-ve-button cue-ve-button-secondary" data-ve-action="restore-all-wishes"${box.deleted.length ? '' : ' disabled'}>恢复删除（${box.deleted.length}）</button>
        </div>
        <p class="cue-ve-wishbox-note">点一项直接进入「CSS 代码」并选中这段代码；<strong>长按一项</strong>会弹出铅笔改名和 ❌ 删除。垃圾桶左侧的「存档」会把当前整套许愿内容存成一份存档；每次存档都会保留，点存档可查看里面的代码，长按存档也能改名或删除。</p>
        ${items.length ? `<div class="cue-ve-wishbox-list">${itemRows}</div>` : '<p class="cue-ve-empty">许愿收藏柜还是空的。关掉这里，在聊天框里说出想法，点「聊天」生成代码；同意后会自动放进许愿收藏柜，并起一个白话名字。</p>'}
        <section class="cue-ve-wishbox-archives">
          <h3>存档（${archives.length} 份）</h3>
          <p>点存档可以查看曾经许愿过的代码；长按存档会出现铅笔改名和 ❌ 删除。</p>
          ${archiveRows ? `<div class="cue-ve-archive-list">${archiveRows}</div>` : '<p class="cue-ve-empty">还没有存档。许愿收藏柜里有内容时，点上面的「存档」把整套内容存下来。</p>'}
        </section>
        <div class="cue-ve-modal-actions"><button type="button" class="cue-ve-button cue-ve-button-secondary" data-ve-action="close-modal">关闭</button></div>
      </div>
    </div>`;
  }

  function renderWishActionsModal(itemId) {
    const item = findWishItem(itemId);
    if (!item) return '<div class="cue-ve-modal" role="dialog" aria-modal="true" aria-label="许愿项操作"><div class="cue-ve-modal-body"><p>这个许愿项已经不在许愿收藏柜里了。</p><div class="cue-ve-modal-actions"><button type="button" class="cue-ve-button" data-ve-action="close-modal">关闭</button></div></div></div>';
    return `<div class="cue-ve-modal cue-ve-wish-actions-modal" role="dialog" aria-modal="true" aria-label="许愿项操作">
      <header class="cue-ve-modal-head">
        <div><span class="cue-ve-eyebrow">长按许愿项</span><h2>${escapeHTML(item.name)}</h2></div>
        <button type="button" class="cue-ve-icon-button" data-ve-action="close-modal" aria-label="关闭许愿项操作">关闭</button>
      </header>
      <div class="cue-ve-modal-body">
        <p class="cue-ve-wishbox-note">长按许愿项会出现这个菜单；点铅笔改名字，点 ❌ 把它移到垃圾桶，之后还能在许愿收藏柜里恢复删除。</p>
        <details class="cue-ve-wish-item-code"><summary>先看看这项的代码（${item.code.length.toLocaleString()} 字）</summary><pre class="cue-ve-code-block"><code>${escapeHTML(item.code)}</code></pre></details>
        <div class="cue-ve-modal-actions">
          <button type="button" class="cue-ve-button" data-ve-action="wish-rename-open" data-id="${escapeHTML(item.id)}">✏️ 改名字</button>
          <button type="button" class="cue-ve-button cue-ve-button-secondary" data-ve-action="wish-delete" data-id="${escapeHTML(item.id)}">❌ 删除</button>
          <button type="button" class="cue-ve-button cue-ve-button-secondary" data-ve-action="close-modal">关闭</button>
        </div>
      </div>
    </div>`;
  }

  function renderWishRenameModal(itemId) {
    const item = findWishItem(itemId);
    if (!item) return renderWishActionsModal(itemId);
    return `<div class="cue-ve-modal cue-ve-wish-rename-modal" role="dialog" aria-modal="true" aria-label="修改许愿项名字">
      <header class="cue-ve-modal-head">
        <div><span class="cue-ve-eyebrow">修改许愿项名字</span><h2>${escapeHTML(item.name)}</h2></div>
        <button type="button" class="cue-ve-icon-button" data-ve-action="close-modal" aria-label="关闭改名">关闭</button>
      </header>
      <div class="cue-ve-modal-body">
        <label class="cue-ve-field">新名字（白话一点，方便以后在许愿收藏柜里找到）<input type="text" maxlength="40" data-ve-wish-rename-input value="${escapeHTML(item.name)}" placeholder="例如：磨砂玻璃聊天气泡"></label>
        <div class="cue-ve-modal-actions">
          <button type="button" class="cue-ve-button" data-ve-action="wish-rename-save" data-id="${escapeHTML(item.id)}">保存名字</button>
          <button type="button" class="cue-ve-button cue-ve-button-secondary" data-ve-action="wish-actions" data-id="${escapeHTML(item.id)}">返回</button>
        </div>
      </div>
    </div>`;
  }

  function renderWishTrashModal() {
    const deleted = project().wishBox.deleted;
    const rows = deleted.map((item) => `<article class="cue-ve-trash-item">
      <div><strong>${escapeHTML(item.name)}</strong><small>删除于 ${escapeHTML(formatWishTime(item.deletedAt))} · ${item.code.length.toLocaleString()} 字</small></div>
      <p>${escapeHTML(wishCodePreview(item.code))}</p>
      <div class="cue-ve-modal-actions"><button type="button" class="cue-ve-button" data-ve-action="restore-wish" data-id="${escapeHTML(item.id)}">恢复这一项</button><button type="button" class="cue-ve-button cue-ve-button-secondary" data-ve-copy="${escapeHTML(item.code)}">复制代码</button></div>
    </article>`).join('');
    return `<div class="cue-ve-modal cue-ve-wish-trash-modal" role="dialog" aria-modal="true" aria-label="许愿收藏柜垃圾桶">
      <header class="cue-ve-modal-head">
        <div><span class="cue-ve-eyebrow">垃圾桶 · ${deleted.length} 项</span><h2>删除的许愿项可以先在这里找回</h2></div>
        <button type="button" class="cue-ve-icon-button" data-ve-action="close-modal" aria-label="关闭垃圾桶">关闭</button>
      </header>
      <div class="cue-ve-modal-body">
        <p class="cue-ve-wishbox-note">点「恢复这一项」会把它放回许愿收藏柜；也可以点「恢复删除」一次恢复全部。</p>
        ${rows ? `<div class="cue-ve-trash-list">${rows}</div>` : '<p class="cue-ve-empty">垃圾桶是空的。</p>'}
        <div class="cue-ve-modal-actions">
          <button type="button" class="cue-ve-button" data-ve-action="restore-all-wishes"${deleted.length ? '' : ' disabled'}>恢复全部删除</button>
          <button type="button" class="cue-ve-button cue-ve-button-secondary" data-ve-action="open-wish-box">返回许愿收藏柜</button>
        </div>
      </div>
    </div>`;
  }

  function renderArchiveActionsModal(archiveId) {
    const archive = findWishArchive(archiveId);
    if (!archive) return '<div class="cue-ve-modal" role="dialog" aria-modal="true" aria-label="存档操作"><div class="cue-ve-modal-body"><p>这份存档已经不存在了。</p><div class="cue-ve-modal-actions"><button type="button" class="cue-ve-button" data-ve-action="open-wish-box">返回许愿收藏柜</button></div></div></div>';
    return `<div class="cue-ve-modal cue-ve-archive-actions-modal" role="dialog" aria-modal="true" aria-label="存档操作">
      <header class="cue-ve-modal-head">
        <div><span class="cue-ve-eyebrow">长按存档</span><h2>${escapeHTML(archive.name)}</h2></div>
        <button type="button" class="cue-ve-icon-button" data-ve-action="close-modal" aria-label="关闭存档操作">关闭</button>
      </header>
      <div class="cue-ve-modal-body">
        <p class="cue-ve-wishbox-note">这份存档创建于 ${escapeHTML(formatWishTime(archive.createdAt))}，里面有 ${archive.items.length} 项许愿代码。</p>
        <div class="cue-ve-modal-actions">
          <button type="button" class="cue-ve-button" data-ve-action="archive-rename-open" data-id="${escapeHTML(archive.id)}">✏️ 改名字</button>
          <button type="button" class="cue-ve-button cue-ve-button-secondary" data-ve-action="archive-delete" data-id="${escapeHTML(archive.id)}">❌ 删除存档</button>
          <button type="button" class="cue-ve-button cue-ve-button-secondary" data-ve-action="open-archive" data-id="${escapeHTML(archive.id)}">查看存档内容</button>
        </div>
      </div>
    </div>`;
  }

  function renderArchiveRenameModal(archiveId) {
    const archive = findWishArchive(archiveId);
    if (!archive) return renderArchiveActionsModal(archiveId);
    return `<div class="cue-ve-modal cue-ve-archive-rename-modal" role="dialog" aria-modal="true" aria-label="修改存档名字">
      <header class="cue-ve-modal-head">
        <div><span class="cue-ve-eyebrow">修改存档名字</span><h2>${escapeHTML(archive.name)}</h2></div>
        <button type="button" class="cue-ve-icon-button" data-ve-action="close-modal" aria-label="关闭存档改名">关闭</button>
      </header>
      <div class="cue-ve-modal-body">
        <label class="cue-ve-field">新存档名<input type="text" maxlength="40" data-ve-archive-rename-input value="${escapeHTML(archive.name)}" placeholder="例如：整套磨砂玻璃方案"></label>
        <div class="cue-ve-modal-actions">
          <button type="button" class="cue-ve-button" data-ve-action="archive-rename-save" data-id="${escapeHTML(archive.id)}">保存名字</button>
          <button type="button" class="cue-ve-button cue-ve-button-secondary" data-ve-action="archive-actions" data-id="${escapeHTML(archive.id)}">返回</button>
        </div>
      </div>
    </div>`;
  }

  function renderArchiveDetailModal(archiveId) {
    const archive = findWishArchive(archiveId);
    if (!archive) return renderArchiveActionsModal(archiveId);
    const allCode = archive.items.map((item) => `/* 许愿：${item.name} */\n${item.code}`).join('\n\n');
    const rows = archive.items.map((item) => `<article class="cue-ve-archive-detail-item">
      <header><h3>${escapeHTML(item.name)}</h3><small>${escapeHTML(formatWishTime(item.createdAt))} · ${item.code.length.toLocaleString()} 字</small></header>
      ${item.summary ? `<p>${escapeHTML(item.summary)}</p>` : ''}
      <pre class="cue-ve-code-block"><code>${escapeHTML(item.code)}</code></pre>
      <div class="cue-ve-modal-actions"><button type="button" class="cue-ve-button cue-ve-button-secondary" data-ve-copy="${escapeHTML(item.code)}">复制这一项的代码</button></div>
    </article>`).join('');
    return `<div class="cue-ve-modal cue-ve-archive-detail-modal" role="dialog" aria-modal="true" aria-label="存档内容">
      <header class="cue-ve-modal-head">
        <div><span class="cue-ve-eyebrow">存档 · ${archive.items.length} 项</span><h2>${escapeHTML(archive.name)}</h2></div>
        <button type="button" class="cue-ve-icon-button" data-ve-action="close-modal" aria-label="关闭存档内容">关闭</button>
      </header>
      <div class="cue-ve-modal-body">
        <p class="cue-ve-wishbox-note">这里保留着当时整套许愿收藏柜里的代码，可以逐项复制，也可以复制整套。</p>
        ${rows || '<p class="cue-ve-empty">这份存档里没有代码。</p>'}
        <textarea hidden readonly data-ve="archive-all-code">${escapeHTML(allCode)}</textarea>
        <div class="cue-ve-modal-actions">
          <button type="button" class="cue-ve-button" data-ve-copy-target="[data-ve='archive-all-code']"${allCode ? '' : ' disabled'}>复制整套存档代码</button>
          <button type="button" class="cue-ve-button cue-ve-button-secondary" data-ve-action="archive-actions" data-id="${escapeHTML(archive.id)}">存档操作</button>
          <button type="button" class="cue-ve-button cue-ve-button-secondary" data-ve-action="open-wish-box">返回许愿收藏柜</button>
        </div>
      </div>
    </div>`;
  }

  function renderModal() {
    const layer = root?.querySelector('[data-ve="modal"]');
    if (!layer) return;
    if (!modalState) { layer.hidden = true; layer.innerHTML = ''; return; }
    layer.hidden = false;
    let content = '';
    if (modalState.kind === 'guide') content = renderGuideModal(modalState.chapterId);
    else if (modalState.kind === 'templates') content = renderTemplatesModal();
    else if (modalState.kind === 'wishbox') content = renderWishBoxModal();
    else if (modalState.kind === 'wish-actions') content = renderWishActionsModal(modalState.id);
    else if (modalState.kind === 'wish-rename') content = renderWishRenameModal(modalState.id);
    else if (modalState.kind === 'wish-trash') content = renderWishTrashModal();
    else if (modalState.kind === 'archive-actions') content = renderArchiveActionsModal(modalState.id);
    else if (modalState.kind === 'archive-rename') content = renderArchiveRenameModal(modalState.id);
    else if (modalState.kind === 'archive-detail') content = renderArchiveDetailModal(modalState.id);
    else content = renderInfoModal(modalState.targetId);
    layer.innerHTML = `<div class="cue-ve-modal-backdrop" data-ve-modal-backdrop></div>${content}`;
    const modal = layer.querySelector('.cue-ve-modal');
    if (modal) modal.scrollTop = 0;
    const body = layer.querySelector('.cue-ve-modal-body');
    if (body) body.scrollTop = 0;
  }

  function openTargetInfo(targetId) {
    const target = TARGET_BY_ID.get(String(targetId || ''));
    if (!target) { setStatus('没有找到这个页面位置的说明。', true); return; }
    modalState = { kind: 'info', targetId: target.id };
    renderModal();
  }

  function openGuide(chapterId = '') {
    modalState = { kind: 'guide', chapterId: guideChapter(chapterId)?.id || GUIDE_CHAPTERS[0].id };
    renderModal();
  }

  function openTemplates() {
    modalState = { kind: 'templates' };
    renderModal();
  }

  function closeModal() {
    if (!modalState) return false;
    modalState = null;
    renderModal();
    return true;
  }

  function generateCss({ usePending = false, imageSources = null } = {}) {
    const current = project();
    const ordered = current.components.map((component, index) => ({ component, index }))
      .sort((left, right) => left.component.priority - right.component.priority || left.index - right.index);
    const merged = new Map();
    const pseudoRules = [];
    const noBlurGuards = new Map();
    const hostProtected = new Set(['background-color', 'backdrop-filter', '-webkit-backdrop-filter', 'text-shadow', 'border', 'border-color']);
    const propertyOrder = new Map(PROPERTY_GROUPS.flatMap((group) => group.properties.map((property, index) => [property.key, group.properties.length * PROPERTY_GROUPS.findIndex((item) => item.id === group.id) + index])));

    for (const { component, index } of ordered) {
      const target = TARGET_BY_ID.get(component.targetId);
      const baseSelector = componentBaseSelector(component);
      const selector = componentSelector(component);
      if (!selector) continue;
      const cssProperties = usePending && pendingSuggestion?.componentId === component.id ? pendingSuggestion.cssProperties : component.cssProperties;
      const recipeItems = recipeDeclarations(component.recipe);
      const declarations = [
        ...collectDeclarations({ ...component, cssProperties }),
        ...recipeItems.map((item) => ({ property: item.property, value: item.value, important: hostProtected.has(item.property), source: 'recipe' })),
      ];
      // 酒馆的“关闭模糊”开关会用 body.no-blur 规则强制取消模糊、改回顶栏/输入栏底色。
      // 这里记下需要补一条更高优先级保护规则的配方属性。
      for (const item of recipeItems) {
        if (item.property === 'background-color' && (selector === '#top-bar' || selector === '#send_form')) {
          if (!noBlurGuards.has(selector)) noBlurGuards.set(selector, new Map());
          noBlurGuards.get(selector).set(item.property, item.value);
        }
        if ((item.property === 'backdrop-filter' || item.property === '-webkit-backdrop-filter') && !selector.includes('#')) {
          if (!noBlurGuards.has(selector)) noBlurGuards.set(selector, new Map());
          noBlurGuards.get(selector).set(item.property, item.value);
        }
      }
      const image = normalizeImageSettings(component, component.targetId);
      const asset = imageAssetFor(image.imageAssetId);
      const imageUrl = imageSources?.get(image.imageAssetId) || asset?.src || '';
      const addImageDeclaration = (property, value) => declarations.push({ property, value, important: false, source: 'image' });
      if (imageUrl && image.imageTreatment === 'background') {
        const size = image.imageFit === 'fixed' ? `${image.imageWidth}px auto` : image.imageFit;
        addImageDeclaration('background-image', `url(${cssString(imageUrl)})`);
        addImageDeclaration('background-position', image.imagePosition);
        addImageDeclaration('background-size', size);
        addImageDeclaration('background-repeat', image.imageRepeat);
      } else if (imageUrl && image.imageTreatment === 'topDecoration') {
        addImageDeclaration('background-image', `url(${cssString(imageUrl)})`);
        addImageDeclaration('background-position', 'center top');
        addImageDeclaration('background-size', `${image.imageWidth}px auto`);
        addImageDeclaration('background-repeat', 'no-repeat');
        addImageDeclaration('padding-top', `${image.decorationPadding}px`);
      } else if (imageUrl && image.imageTreatment === 'avatarFrame') {
        addImageDeclaration('position', 'relative');
        addImageDeclaration('overflow', 'visible');
      }

      const explicitPseudo = component.pseudoElement === 'before' || component.pseudoElement === 'after';
      if (explicitPseudo && !(imageUrl && image.imageTreatment === 'avatarFrame')) {
        if (!declarations.some((item) => item.property === 'content')) declarations.push({ property: 'content', value: '""', important: false, source: 'pseudo-default' });
        if (!declarations.some((item) => item.property === 'display')) declarations.push({ property: 'display', value: 'block', important: false, source: 'pseudo-default' });
      }

      if (declarations.length) {
        if (!merged.has(selector)) merged.set(selector, { selector, target, properties: new Map(), comment: component.name, priority: component.priority, order: index });
        const rule = merged.get(selector);
        rule.priority = Math.max(rule.priority, component.priority);
        rule.order = Math.max(rule.order, index);
        for (const declaration of declarations) {
          const previous = rule.properties.get(declaration.property);
          const next = { ...declaration, priority: component.priority, order: index };
          if (!previous || (next.important && !previous.important)
            || (next.important === previous.important && (next.priority > previous.priority
              || (next.priority === previous.priority && next.order >= previous.order)))) {
            rule.properties.set(declaration.property, next);
          }
        }
      }
      if (imageUrl && image.imageTreatment === 'avatarFrame') {
        const overlaySelector = explicitPseudo ? selector : componentSelector({ ...component, pseudoElement: 'after' });
        pseudoRules.push({ selector: overlaySelector, priority: component.priority, index, name: component.name, declarations: [
          ['content', '""'], ['position', 'absolute'], ['inset', `-${image.frameInset}px`],
          ['background-image', `url(${cssString(imageUrl)})`], ['background-repeat', 'no-repeat'],
          ['background-position', 'center'], ['background-size', 'contain'], ['pointer-events', 'none'], ['z-index', '2'],
        ] });
      }
    }

    const rules = [...merged.values()].sort((left, right) => left.priority - right.priority || left.order - right.order).map((rule) => {
      const comment = String(rule.comment || '样式区域').replace(/[\r\n*]/g, ' ').slice(0, 70);
      const declarations = [...rule.properties.values()].sort((left, right) => {
        const leftOrder = propertyOrder.has(left.property) ? propertyOrder.get(left.property) : 100000;
        const rightOrder = propertyOrder.has(right.property) ? propertyOrder.get(right.property) : 100000;
        return leftOrder - rightOrder || left.property.localeCompare(right.property);
      }).map((item) => `  ${item.property}: ${item.value}${item.important ? ' !important' : ''};`);
      return `/* 顺序 ${rule.priority} · ${comment} */\n${rule.selector} {\n${declarations.join('\n')}\n}`;
    });
    pseudoRules.sort((left, right) => left.priority - right.priority || left.index - right.index).forEach((rule) => {
      const comment = String(rule.name || '头像装饰框').replace(/[\r\n*]/g, ' ').slice(0, 70);
      rules.push(`/* 顺序 ${rule.priority} · ${comment} */\n${rule.selector} {\n${rule.declarations.map(([property, value]) => `  ${property}: ${value};`).join('\n')}\n}`);
    });
    for (const [selector, properties] of noBlurGuards) {
      const declarations = [...properties.entries()].map(([property, value]) => `  ${property}: ${String(value).replace(/\s*!important\s*$/i, '')} !important;`).join('\n');
      rules.push(`/* 酒馆关闭模糊时也保留材质底色和毛玻璃 */\nbody.no-blur ${selector} {\n${declarations}\n}`);
    }
    const decorationLayers = current.decorations.map((decoration) => {
      const asset = imageAssetFor(decoration.imageAssetId);
      const source = imageSources?.get(decoration.imageAssetId) || asset?.src || '';
      if (!source) return null;
      return { decoration, asset, source: svgImageDataUrl(source, decoration.opacity, asset?.width, asset?.height) };
    }).filter(Boolean);
    if (decorationLayers.length) {
      const backgrounds = decorationLayers.map(({ source }) => `url(${cssString(source)})`);
      const positions = decorationLayers.map(({ decoration }) => `${decoration.x}vw ${decoration.y}vh`);
      const sizes = decorationLayers.map(({ decoration }) => `${decoration.width}vw auto`);
      rules.push(`/* 自由图源装饰：从上到下依次叠放；编辑台支持独立位置、宽度和透明度 */\nbody::after {\n  content: "";\n  position: fixed;\n  inset: 0;\n  z-index: 20;\n  pointer-events: none;\n  background-image: ${backgrounds.join(', ')};\n  background-position: ${positions.join(', ')};\n  background-size: ${sizes.join(', ')};\n  background-repeat: no-repeat;\n}`);
    }
    const css = [themeVarsCss(current.themeVars), rules.join('\n\n')].filter(Boolean).join('\n\n');
    return `${AUTHOR_BANNER}${css ? `\n${css}` : ''}`;
  }

  function fullCss({ usePending = false, imageSources = null, includeWishes = false } = {}) {
    const current = project();
    // 真实预览只对应 CSS 代码区：AI 草稿只属于临时展示台，绝不混进真实预览或完整导出。
    const parts = [generateCss({ usePending, imageSources }), current.customCss];
    if (includeWishes) parts.push(wishBoxCss(current));
    return parts.filter(Boolean).join('\n\n');
  }
  function tempPreviewCss() {
    // 临时展示台是独立样式层：只叠加这一段临时 CSS，不读取 CSS 代码区的 customCss。
    return [generateCss(), tempStageCss].filter(Boolean).join('\n\n');
  }
  function previewCss() {
    return stageMode === 'temp' ? tempPreviewCss() : fullCss({ usePending: false });
  }
  function getRuntimePlugins() {
    const list = normalizePlugins(project().plugins);
    if (previewPlugin) list.push(normalizePlugin({ ...previewPlugin, id: previewPlugin.id || 'plugin-preview', enabled: true }, list.length));
    return list;
  }

  function updatePreview() {
    const selected = selectedComponent();
    const previewLabel = root?.querySelector('[data-ve="preview-target-label"]');
    if (previewLabel) previewLabel.textContent = selected
      ? `当前 SillyTavern 页面 · 正在调整：${selected.name}`
      : '当前 SillyTavern 原生页面 · 点选页面内容即可开始编辑';
    sitePreview?.refreshStyles();
  }

  function makeRoot() {
    const element = document.createElement('section');
    element.className = 'cue-ve-app';
    element.setAttribute('role', 'dialog');
    element.setAttribute('aria-modal', 'false');
    element.setAttribute('aria-label', '可视化美化编辑台');
    element.innerHTML = `
      <header class="cue-ve-topbar">
        <div class="cue-ve-brand"><span class="cue-ve-brand-mark">✦</span><div><strong>美化编辑台</strong><small>看着画布改，不用先懂代码</small></div></div>
        <div class="cue-ve-header-tools">
          <label class="cue-ve-project-name">作品名称<input type="text" maxlength="80" data-ve-field="projectName" aria-label="作品名称"></label>
          <div class="cue-ve-top-actions">
            <button type="button" class="cue-ve-button" data-ve-action="save">保存作品</button>
            <button type="button" class="cue-ve-button cue-ve-button-secondary" data-ve-action="export-project">导出作品包</button>
          </div>
        </div>
        <button type="button" class="cue-ve-mobile-tools-toggle" data-ve-action="toggle-project-tools" aria-expanded="false">项目与保存</button>
        <button type="button" class="cue-ve-icon-button cue-ve-close-button" data-ve-action="close" aria-label="退出全屏美化工作台">退出</button>
      </header>
      <div class="cue-ve-workspace">
        <aside class="cue-ve-panel cue-ve-left">
          <div class="cue-ve-panel-heading"><div><h2>选择要美化的内容</h2><p>搜索酒馆页面位置，或先导入图源做装饰</p></div><span class="cue-ve-count" data-ve="component-count"></span></div>
          <section class="cue-ve-beginner-steps" aria-label="美化工作台快捷入口"><strong>不知道从哪开始？</strong><div class="cue-ve-beginner-actions"><button type="button" class="cue-ve-button cue-ve-guide-open" data-ve-action="open-guide" data-ve-chapter="composition">新手教程</button><button type="button" class="cue-ve-button cue-ve-button-secondary" data-ve-action="open-templates">模板库（${NEWBIE_TEMPLATE_COUNT} 套）</button><button type="button" class="cue-ve-button cue-ve-button-secondary" data-ve-action="apply-template" data-template-id="full-site-demo">整套示例（一键写入 CSS）</button></div></section>
          <div class="cue-ve-create-tools"><strong>图源 → 新装饰位置</strong><p>选一张图，工作台会自动生成可移动、可缩放、可调透明度的 CSS 图层。</p><button type="button" class="cue-ve-button" data-ve-action="choose-decoration-file">导入本地图片</button><label class="cue-ve-field">或粘贴 HTTPS 图片直链<input type="url" data-ve-field="decoration-url" placeholder="https://…" inputmode="url"></label><button type="button" class="cue-ve-button cue-ve-button-secondary" data-ve-action="add-remote-decoration">用直链新建装饰</button></div>
          <div class="cue-ve-decoration-list" data-ve="decoration-list"></div>
          <div class="cue-ve-user-components" data-ve="component-list"></div>
          <details class="cue-ve-catalog" open>
            <summary>酒馆页面位置（${TARGETS.length} 项 · 可按名称、类名或序号搜索）</summary>
            <p class="cue-ve-catalog-note">先用中文、类名或序号搜索想改的内容。每一项都有一个稳定序号（如 #123）。序号只用来找位置，不会出现在代码里，也不会写进 CSS 或导出文件。点每一行右边的“说明”看它是什么、写在哪一层、能改成什么样；点“问 AI”会把这一项的序号、名称和选择器带过去聊。官方源码候选没把握的名字会标“推测”。</p>
            <label class="cue-ve-search">搜索页面位置<input type="search" data-ve-field="search" placeholder="例如：聊天气泡、.mes_text、#123"></label>
            <div class="cue-ve-catalog-filters" role="group" aria-label="按页面位置来源筛选">
              <button type="button" data-ve-source="all" aria-pressed="true">全部</button>
              <button type="button" data-ve-source="visible" aria-pressed="false">当前页可见</button>
              <button type="button" data-ve-source="curated" aria-pressed="false">已整理</button>
              <button type="button" data-ve-source="official" aria-pressed="false">官方源码</button>
            </div>
            <div class="cue-ve-target-list" data-ve="target-list"></div>
          </details>
        </aside>
        <main class="cue-ve-center">
          <div class="cue-ve-canvas-toolbar">
            <div class="cue-ve-canvas-title"><strong>真实酒馆整页预览 · 可原生跳转</strong><span data-ve="preview-target-label">预览里就是酒馆本身：点顶栏图标打开角色、世界书、扩展等页面，样式即时生效</span></div>
            <div class="cue-ve-stage-switch" role="group" aria-label="预览模式">
              <button type="button" data-ve-stage="real" class="is-active" aria-pressed="true">真实预览</button>
              <button type="button" data-ve-stage="temp" aria-pressed="false">临时展示台</button>
            </div>
            <div class="cue-ve-device-switch" role="group" aria-label="编辑布局与预览设备">
              <button type="button" data-ve-device="desktop">桌面</button>
              <button type="button" data-ve-device="tablet">平板</button>
              <button type="button" data-ve-device="mobile">手机</button>
            </div>
            <div class="cue-ve-site-actions">
              <button type="button" class="cue-ve-button cue-ve-button-secondary" data-ve-action="site-preview">整页专注预览</button>
              <button type="button" class="cue-ve-button" data-ve-action="pick-live-target">点选当前页面区域</button>
              <button type="button" class="cue-ve-tablet-edit-button" data-ve-action="open-tablet-inspector">编辑选中内容</button>
            </div>
            <span class="cue-ve-site-coverage" data-ve="site-coverage">正在检测当前酒馆页面…</span>
          </div>
          <div class="cue-ve-highlight-bar" data-ve="highlight-bar" role="status" hidden>
            <span class="cue-ve-highlight-dot" aria-hidden="true"></span>
            <span class="cue-ve-highlight-text" data-ve="highlight-text"></span>
            <div class="cue-ve-highlight-actions">
              <button type="button" class="cue-ve-button cue-ve-button-secondary" data-ve-action="highlight-next">下一处</button>
              <button type="button" class="cue-ve-button cue-ve-button-secondary" data-ve-action="clear-highlight">取消高亮</button>
            </div>
          </div>
          <div class="cue-ve-canvas">
            <div class="cue-ve-live-stage" data-ve="live-stage">
              <div class="cue-ve-live-fallback">预览区正在准备同源真实酒馆页面…</div>
            </div>
            <div class="cue-ve-stage-badge" data-ve="stage-badge" hidden>临时展示台 · 只试这一段，不改真实预览</div>
            <div class="cue-ve-temp-panel" data-ve="temp-stage" hidden>
              <header class="cue-ve-temp-head"><div><strong>临时展示台</strong><small data-ve-temp-title>临时试写</small></div><span data-ve-temp-count>0 字</span><button type="button" class="cue-ve-mini-button" data-ve-action="toggle-temp-panel" aria-expanded="true">收起</button></header>
              <div data-ve-temp-panel-body>
                <p class="cue-ve-temp-summary" data-ve-temp-summary>只试这一段临时 CSS：不写进 CSS 代码区，也不改真实预览和许愿收藏柜。</p>
                <textarea data-ve-temp-code rows="7" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" placeholder="把想先试的 CSS 贴在这里，例如：\n#top-bar {\n  outline: 2px dashed #ffb347;\n}"></textarea>
                <div class="cue-ve-temp-actions"><button type="button" class="cue-ve-button" data-ve-action="accept-temp-stage">放进许愿收藏柜</button><button type="button" class="cue-ve-button cue-ve-button-secondary" data-ve-action="refresh-temp-preview">刷新临时预览</button><button type="button" class="cue-ve-button cue-ve-button-secondary" data-ve-action="clear-temp-stage">清空</button></div>
                <p class="cue-ve-temp-note">临时展示台不是聊天台；满意后点“放进许愿收藏柜”，再点收藏柜里那一项才会送进 CSS 代码区并切回真实预览。</p>
              </div>
            </div>
          </div>
          <div class="cue-ve-bottom-status" data-ve="status" role="status">当前修改保存在本地作品；CSS 只通过本地文件导入或导出，不会自动写入酒馆。</div>
        </main>
        <aside class="cue-ve-panel cue-ve-right">
          <nav class="cue-ve-tabs" role="tablist" aria-label="许愿台、CSS 代码、插件与辅助工具">
            <button type="button" role="tab" data-ve-tab="assistant" class="cue-ve-tab-wish">许愿台</button>
            <button type="button" role="tab" data-ve-tab="code">CSS 代码</button>
            <button type="button" role="tab" data-ve-tab="plugins">插件</button>
            <button type="button" role="tab" data-ve-tab="properties">配方与属性</button>
            <button type="button" role="tab" data-ve-tab="work">作品资料</button>
            <button type="button" class="cue-ve-tablet-panel-close" data-ve-action="close-tablet-inspector" aria-label="收起编辑面板">收起</button>
          </nav>
          <div class="cue-ve-inspector" data-ve="inspector"></div>
        </aside>
      </div>
      <nav class="cue-ve-mobile-nav" aria-label="全屏美化步骤">
        <button type="button" data-ve-mobile-view="components" aria-pressed="false"><span>选区域</span><small>真实页面位置</small></button>
        <button type="button" data-ve-mobile-view="canvas" aria-pressed="false"><span>真实预览</span><small>真实预览 / 临时展示台</small></button>
        <button type="button" data-ve-mobile-view="edit" aria-pressed="true"><span>许愿台</span><small>说想法 · 代码可改</small></button>
        <button type="button" data-ve-mobile-view="plugins" aria-pressed="false"><span>插件</span><small>导入 · 工坊 · 教程</small></button>
      </nav>
      <div class="cue-ve-modal-layer" data-ve="modal" hidden></div>
      <input type="file" accept="application/json,.json" data-ve="import-file" hidden>
      <input type="file" accept="image/png,image/webp,image/jpeg,image/gif,image/avif,.png,.webp,.jpg,.jpeg,.gif,.avif" data-ve="decoration-file" hidden>
      <input type="file" accept="text/css,.css" data-ve="import-css-file" hidden>
      <input type="file" accept=".js,.mjs,.json,.css,text/javascript,application/json,text/css" data-ve="plugin-file" hidden>
    `;
    return element;
  }

  function selectorLineHTML(selector, label = '') {
    const text = String(selector || '');
    return `<span class="cue-ve-selector-line"><button type="button" class="cue-ve-selector-chip" data-ve-action="copy-selector" data-ve-selector="${escapeHTML(text)}" title="点击复制选择器原文：${escapeHTML(text)}"><code>${escapeHTML(text)}</code><em class="cue-ve-selector-copied" hidden>已复制</em></button><button type="button" class="cue-ve-mini-button" data-ve-action="send-selector-to-code" data-ve-selector="${escapeHTML(text)}" data-ve-label="${escapeHTML(label || text)}">发到代码区</button></span>`;
  }
  function serialBadgeHTML(target) {
    const label = target?.serialLabel || (target?.serial ? `#${String(target.serial).padStart(3, '0')}` : '');
    return label
      ? `<span class="cue-ve-serial-badge" title="序号只用来找位置，不会写进 CSS">${escapeHTML(label)}</span>`
      : '<span class="cue-ve-serial-badge is-free" title="这是预览里自由点选的元素，目录里没有固定序号">自由点选</span>';
  }
  function renderComponentList() {
    const list = root?.querySelector('[data-ve="component-list"]');
    if (!list) return;
    const current = project();
    root.querySelector('[data-ve="component-count"]').textContent = `${current.components.length} 项`;
    if (!current.components.length) {
      list.innerHTML = '<p class="cue-ve-empty">还没有添加内容。到下面的整站目录选一个区域，就能直接调属性。</p>';
      return;
    }
    const query = componentQuery.trim().toLocaleLowerCase();
    const matching = current.components.filter((component) => {
      const target = TARGET_BY_ID.get(component.targetId);
      return !query || `${component.name} ${target?.label || ''} ${target?.serialLabel || ''} ${target?.serial || ''} ${componentBaseSelector(component)}`.toLocaleLowerCase().includes(query);
    });
    const pageSize = 20;
    const pageCount = Math.max(1, Math.ceil(matching.length / pageSize));
    componentPage = Math.min(componentPage, pageCount);
    const shown = matching.slice((componentPage - 1) * pageSize, componentPage * pageSize);
    list.innerHTML = `<label class="cue-ve-search cue-ve-component-search">项目已添加内容（${current.components.length} 项）<input type="search" data-ve-field="component-search" value="${escapeHTML(componentQuery)}" placeholder="按名称、选择器或序号查找，例如 #123"></label>
      <div class="cue-ve-component-items">${shown.map((component) => {
      const target = TARGET_BY_ID.get(component.targetId);
      const scopeText = component.scope === 'current' ? '只改刚才点选的那一处' : component.scope === 'same-message' ? `只改${component.sameRoleLabel || '同类消息'}` : '所有匹配到的位置';
      const objectText = component.pseudoElement === 'before' ? '在元素前面加装饰（::before）' : component.pseudoElement === 'after' ? '在元素后面加装饰（::after）' : '元素本身';
      const selector = componentSelector(component) || componentBaseSelector(component);
      return `<div class="cue-ve-component-row${component.id === current.selectedId ? ' is-selected' : ''}" data-ve-action="select-component" data-ve-id="${escapeHTML(component.id)}">
        <button type="button" class="cue-ve-component-select" data-ve-action="select-component" data-ve-id="${escapeHTML(component.id)}"><strong>${serialBadgeHTML(target)}${escapeHTML(component.name)}</strong><small>${escapeHTML(target?.label || '页面点选元素')}</small><small class="cue-ve-component-plain">影响范围：${escapeHTML(scopeText)}｜改的是：${escapeHTML(objectText)}｜优先级 ${escapeHTML(String(component.priority))}（数字越小越先写，越容易被后面的覆盖）</small></button>
        ${selector ? selectorLineHTML(selector, component.name) : ''}
        <button type="button" class="cue-ve-mini-button cue-ve-ask-ai-button" data-ve-action="ask-ai-target" data-ve-target-id="${escapeHTML(target?.id || '')}" data-ve-selector="${escapeHTML(selector || '')}" data-ve-label="${escapeHTML(component.name)}" data-ve-serial="${escapeHTML(target?.serialLabel || '')}" aria-label="问 AI：${escapeHTML(component.name)}">问 AI</button>
        <button type="button" class="cue-ve-remove" data-ve-action="remove-component" data-ve-id="${escapeHTML(component.id)}" aria-label="移除 ${escapeHTML(component.name)}">×</button>
      </div>`;
      }).join('') || '<p class="cue-ve-empty">项目里没有匹配内容。</p>'}</div>
      <div class="cue-ve-pagination"><button type="button" data-ve-action="component-page" data-page="${Math.max(1, componentPage - 1)}" ${componentPage <= 1 ? 'disabled' : ''}>上一页</button><span>${matching.length} 项 · ${componentPage}/${pageCount}</span><button type="button" data-ve-action="component-page" data-page="${Math.min(pageCount, componentPage + 1)}" ${componentPage >= pageCount ? 'disabled' : ''}>下一页</button></div>`;
  }

  function renderDecorationList() {
    const list = root?.querySelector('[data-ve="decoration-list"]');
    if (!list) return;
    const current = project();
    if (!current.decorations.length) {
      list.innerHTML = '<p class="cue-ve-empty">还没有独立图源装饰。导入一张 PNG / WebP / JPG / GIF / AVIF 就能开始。</p>';
      return;
    }
    list.innerHTML = `<div class="cue-ve-decoration-heading"><strong>自由图源装饰</strong><small>${current.decorations.length}/${MAX_DECORATIONS} 层</small></div>${current.decorations.map((item, index) => {
      const asset = imageAssetFor(item.imageAssetId);
      const active = current.selectedDecorationId === item.id;
      return `<article class="cue-ve-decoration-row${active ? ' is-selected' : ''}">
        <button type="button" class="cue-ve-decoration-select" data-ve-action="select-decoration" data-ve-id="${escapeHTML(item.id)}">${asset?.src ? `<img src="${escapeHTML(asset.src)}" alt="">` : '<span class="cue-ve-decoration-placeholder">图</span>'}<span><strong>${escapeHTML(item.name)}</strong><small>左 ${item.x}% · 上 ${item.y}% · 宽 ${item.width}%</small></span></button>
        <div class="cue-ve-decoration-order"><button type="button" data-ve-action="move-decoration" data-ve-id="${escapeHTML(item.id)}" data-direction="up" aria-label="${escapeHTML(item.name)}上移" ${index === 0 ? 'disabled' : ''}>↑</button><button type="button" data-ve-action="move-decoration" data-ve-id="${escapeHTML(item.id)}" data-direction="down" aria-label="${escapeHTML(item.name)}下移" ${index === current.decorations.length - 1 ? 'disabled' : ''}>↓</button><button type="button" data-ve-action="remove-decoration" data-ve-id="${escapeHTML(item.id)}" aria-label="删除${escapeHTML(item.name)}">×</button></div>
      </article>`;
    }).join('')}`;
  }

  function beginnerGuide(target) {
    const label = target?.label || '刚才点选的页面位置';
    const group = target?.group || '酒馆页面';
    const sourceNote = !target ? '这是从当前 SillyTavern 真实页面点选出的目标；选择器只用于生成作品 CSS，不会写进酒馆样式框。'
      : target.source === 'official-source' ? '这是固定版本的源码静态候选，当前酒馆页面没有逐项实测；可先用“在真实页面预览”确认命中。'
        : '这条白话位置来自整理过的酒馆美化手册/主题资料；可用真实页面预览检查当前客户端是否有该区域。';
    return `<section class="cue-ve-baby-guide"><strong>新手教程 · ${escapeHTML(label)}</strong><ol><li>想换风格：先在下面“当前区域的配方”点一个材质面（例如毛玻璃），再拖材质强度和圆角，预览会马上变化。</li><li>要加图片：点“上传图片到素材库”或粘贴图床 HTTPS 直链，再选择图片的显示方式。</li><li>要挪位置：在配方里展开“边距、位移、旋转、缩放与层级”；文字和颜色用下面的属性开关。</li><li>检查预览满意后点“保存作品”，或在“CSS 代码”页导出 CSS 文件到本地。</li></ol><p>所在位置：${escapeHTML(group)}。${escapeHTML(sourceNote)}</p><div class="cue-ve-baby-actions">${target ? `<button type="button" class="cue-ve-button cue-ve-button-secondary" data-ve-action="open-target-info" data-ve-target-id="${escapeHTML(target.id)}">看这个位置的详细说明</button>` : ''}<button type="button" class="cue-ve-button cue-ve-button-secondary" data-ve-action="open-guide" data-ve-chapter="composition">打开完整新手教程</button><button type="button" class="cue-ve-button cue-ve-button-secondary" data-ve-action="open-templates">抄作业模板库</button></div></section>`;
  }

  function renderQuickPlacement(component, state) {
    const position = state?.position;
    const mode = position?.enabled && ['relative', 'absolute', 'fixed', 'sticky'].includes(String(position.value)) ? String(position.value) : 'flow';
    const left = state?.left?.value ?? '12vw';
    const top = state?.top?.value ?? '12vh';
    const width = state?.width?.value ?? '40vw';
    const zIndex = state?.['z-index']?.value ?? 20;
    const scalar = (value, fallback) => { const parsed = Number.parseFloat(String(value)); return Number.isFinite(parsed) ? Math.max(0, Math.min(100, parsed)) : fallback; };
    return `<section class="cue-ve-placement-card"><h3>页面位置与重排</h3><p>默认保留酒馆原来的排版。选择“自由摆放”后，可把整个区域移到屏幕指定位置；生成 CSS 会跟着更新。</p><label class="cue-ve-field">摆放方式<select data-ve-placement-mode><option value="flow"${mode === 'flow' ? ' selected' : ''}>保留酒馆原排版</option><option value="fixed"${mode === 'fixed' ? ' selected' : ''}>自由摆到屏幕上（固定位置）</option></select></label>${mode === 'fixed' ? `<label class="cue-ve-field cue-ve-range-field"><span>距左边 <output data-ve-placement-output="left">${scalar(left, 12)}%</output></span><input type="range" min="0" max="100" step="1" data-ve-placement="left" value="${scalar(left, 12)}"></label><label class="cue-ve-field cue-ve-range-field"><span>距顶部 <output data-ve-placement-output="top">${scalar(top, 12)}%</output></span><input type="range" min="0" max="100" step="1" data-ve-placement="top" value="${scalar(top, 12)}"></label><label class="cue-ve-field cue-ve-range-field"><span>区域宽度 <output data-ve-placement-output="width">${scalar(width, 40)}%</output></span><input type="range" min="8" max="100" step="1" data-ve-placement="width" value="${scalar(width, 40)}"></label><label class="cue-ve-field cue-ve-range-field"><span>叠放层级 <output data-ve-placement-output="z-index">${clampNumber(zIndex, 0, 1000, 20)}</output></span><input type="range" min="0" max="1000" step="10" data-ve-placement="z-index" value="${clampNumber(zIndex, 0, 1000, 20)}"></label>` : ''}</section>`;
  }

  function renderTargetCatalog() {
    const container = root?.querySelector('[data-ve="target-list"]');
    if (!container) return;
    root.querySelectorAll('[data-ve-source]').forEach((button) => {
      button.setAttribute('aria-pressed', String(button.dataset.veSource === catalogSource));
    });
    const query = searchQuery.trim();
    const sourceMatches = (target) => {
      if (catalogSource === 'all') return true;
      if (catalogSource === 'visible') return siteCoverageMeasured && sitePreview.isTargetVisible(target.id) === true;
      if (catalogSource === 'curated') return target.source !== 'official-source';
      if (catalogSource === 'official') return target.source === 'official-source';
      if (catalogSource === 'dependency') return /内置依赖/.test(target.group);
      return target.source === 'official-source' && target.sourceKind === catalogSource;
    };
    const searched = query ? searchTargets(TARGETS, query, TARGETS.length) : TARGETS;
    const filtered = searched.filter(sourceMatches);
    const pageSize = 40;
    const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
    catalogPage = Math.min(catalogPage, pageCount);
    const pageTargets = filtered.slice((catalogPage - 1) * pageSize, catalogPage * pageSize);
    const groups = new Map();
    const currentIds = new Set(project().components.map((component) => component.targetId));
    for (const target of pageTargets) {
      if (!groups.has(target.group)) groups.set(target.group, []);
      groups.get(target.group).push(target);
    }
    if (!groups.size) {
      container.innerHTML = '<p class="cue-ve-empty">没有找到这个区域。换个词试试，例如“头像”“聊天”，或输入目录序号（如 123 或 #123）。</p>';
      return;
    }
    const sourceNote = (target) => {
      if (target.source !== 'official-source') return '';
      const files = (target.sourceFiles || []).join('、') || '来源文件没有记录';
      return `<small class="cue-ve-source-line">${target.guess ? '<span class="cue-ve-guess-badge">推测</span>' : ''}来源：${escapeHTML(files)}${target.pageLocation ? ` · ${escapeHTML(target.pageLocation)}` : ''}</small>`;
    };
    container.innerHTML = `<div class="cue-ve-catalog-result-count">显示 ${(catalogPage - 1) * pageSize + 1}–${Math.min(catalogPage * pageSize, filtered.length)} / ${filtered.length} 项</div>
      ${Array.from(groups, ([group, targets], index) => `<details class="cue-ve-target-group"${query || index === 0 ? ' open' : ''}>
      <summary>${escapeHTML(group)}<span>${targets.length}</span></summary>
      <div class="cue-ve-target-group-items">${targets.map((target) => {
        const added = currentIds.has(target.id);
        const status = added
          ? '已在项目中 · 点一下选中并高亮'
          : target.source === 'official-source'
            ? (target.guess ? '官方源码候选（推测）· 点此添加并高亮' : '官方源码候选 · 点此添加并高亮')
            : siteCoverageMeasured
              ? (sitePreview.isTargetVisible(target.id) ? '当前页可见 · 点此添加并高亮' : '当前页未见 · 仍可添加并高亮')
              : '点此添加并高亮';
        const where = target.pageLocation || target.group || '酒馆页面';
        return `<div class="cue-ve-target-row${added ? ' is-added' : ''}" data-ve-action="add-target" data-ve-target-id="${escapeHTML(target.id)}">
          <div class="cue-ve-target-main">
            <strong>${serialBadgeHTML(target)}${escapeHTML(target.label)}</strong>
            <small class="cue-ve-target-status">${escapeHTML(status)}</small>
            <small class="cue-ve-target-where">在哪：${escapeHTML(where)}</small>
          </div>
          <div class="cue-ve-target-actions">${selectorLineHTML(target.selector, target.label)}<button type="button" class="cue-ve-target-ask-button" data-ve-action="ask-ai-target" data-ve-target-id="${escapeHTML(target.id)}" aria-label="问 AI：${escapeHTML(target.label)}">问 AI</button><button type="button" class="cue-ve-target-info-button" data-ve-action="open-target-info" data-ve-target-id="${escapeHTML(target.id)}" aria-label="查看 ${escapeHTML(target.label)} 的详细说明">说明</button></div>
          ${sourceNote(target)}
        </div>`;
      }).join('')}</div>
    </details>`).join('')}
      <div class="cue-ve-pagination"><button type="button" data-ve-action="catalog-page" data-page="${Math.max(1, catalogPage - 1)}" ${catalogPage <= 1 ? 'disabled' : ''}>上一页</button><span>${catalogPage}/${pageCount}</span><button type="button" data-ve-action="catalog-page" data-page="${Math.min(pageCount, catalogPage + 1)}" ${catalogPage >= pageCount ? 'disabled' : ''}>下一页</button></div>`;
  }

  function renderDecorationInspector(decoration) {
    const inspector = root?.querySelector('[data-ve="inspector"]');
    if (!inspector) return;
    const assets = imageAssets();
    const options = assets.map((item) => `<option value="${escapeHTML(item.id)}"${item.id === decoration.imageAssetId ? ' selected' : ''}>${escapeHTML(item.name || '未命名图片')}</option>`).join('');
    const asset = imageAssetFor(decoration.imageAssetId);
    inspector.innerHTML = `<div class="cue-ve-inspector-heading"><span class="cue-ve-eyebrow">自由图源装饰 · 可独立于酒馆原布局</span><strong>${escapeHTML(decoration.name)}</strong></div><section class="cue-ve-property-group cue-ve-decoration-inspector"><p>这张图使用视口百分比定位：电脑、平板、手机会按屏幕自动适配。上下移按钮可调整与其他贴图的叠放顺序。</p><label class="cue-ve-field">装饰名称<input type="text" maxlength="80" data-ve-decoration="name" value="${escapeHTML(decoration.name)}"></label><label class="cue-ve-field">使用哪张图<select data-ve-decoration="imageAssetId">${options || '<option value="">先导入一张图源</option>'}</select></label>${asset?.src ? `<img class="cue-ve-decoration-preview" src="${escapeHTML(asset.src)}" alt="${escapeHTML(decoration.name)}">` : ''}<label class="cue-ve-field cue-ve-range-field"><span>距左边 <output data-ve-decoration-output="x">${decoration.x}%</output></span><input type="range" min="0" max="100" step="1" data-ve-decoration="x" value="${decoration.x}"></label><label class="cue-ve-field cue-ve-range-field"><span>距顶部 <output data-ve-decoration-output="y">${decoration.y}%</output></span><input type="range" min="0" max="100" step="1" data-ve-decoration="y" value="${decoration.y}"></label><label class="cue-ve-field cue-ve-range-field"><span>图片宽度 <output data-ve-decoration-output="width">${decoration.width}%</output></span><input type="range" min="5" max="100" step="1" data-ve-decoration="width" value="${decoration.width}"></label><label class="cue-ve-field cue-ve-range-field"><span>透明度 <output data-ve-decoration-output="opacity">${decoration.opacity}%</output></span><input type="range" min="0" max="100" step="1" data-ve-decoration="opacity" value="${decoration.opacity}"></label><p>透明度与位置都会写进生成的 SVG/CSS 图层；导出的作品包会带上这张本地图源。</p><button type="button" class="cue-ve-button cue-ve-button-secondary" data-ve-action="remove-decoration" data-ve-id="${escapeHTML(decoration.id)}">从作品移除这张贴图</button></section>`;
  }

  function renderCreatorInfo() {
    const inspector = root?.querySelector('[data-ve="inspector"]');
    if (!inspector) return;
    const current = project();
    const creator = normalizeCreator(current.creator);
    const assets = imageAssets();
    const options = assets.map((item) => `<option value="${escapeHTML(item.id)}"${item.id === creator.coverAssetId ? ' selected' : ''}>${escapeHTML(item.name || '未命名图片')}</option>`).join('');
    const cover = imageAssetFor(creator.coverAssetId);
    inspector.innerHTML = `<div class="cue-ve-work-card"><span class="cue-ve-eyebrow">可分享的作品资料</span><h2>${escapeHTML(current.name || '我的美化作品')}</h2><p>作品名称、介绍和封面由你决定；导出 CSS 和作品包里的 CSS 会保留作者署名，不会覆盖你填写的创作者署名。</p><div class="cue-ve-author-signature"><strong>导出文件第一行署名（逐字固定）</strong><code>${escapeHTML(AUTHOR_BANNER)}</code><button type="button" class="cue-ve-button cue-ve-button-secondary" data-ve-copy="${escapeHTML(AUTHOR_BANNER)}">复制这句署名</button></div><label class="cue-ve-field">作品作者署名<input type="text" maxlength="80" data-ve-work="author" value="${escapeHTML(creator.author)}" placeholder="填写这套作品的创作者名"></label><label class="cue-ve-field">作品介绍<textarea rows="4" maxlength="800" data-ve-work="description" placeholder="介绍这套美化的灵感、适用页面或使用方式">${escapeHTML(creator.description)}</textarea></label><label class="cue-ve-field">作品标签<input type="text" maxlength="300" data-ve-work="tags" value="${escapeHTML(creator.tags.join('，'))}" placeholder="例如：夜色，柔和，聊天"></label><label class="cue-ve-field">分享说明<textarea rows="3" maxlength="500" data-ve-work="shareNote" placeholder="可留空，也可写转载说明">${escapeHTML(creator.shareNote)}</textarea></label><label class="cue-ve-field">作品封面（从已导入图源选择）<select data-ve-work="coverAssetId"><option value="">暂不设置封面</option>${options}</select></label>${cover?.src ? `<img class="cue-ve-work-cover" src="${escapeHTML(cover.src)}" alt="作品封面预览">` : ''}<button type="button" class="cue-ve-button" data-ve-action="export-project">导出可分享作品包</button><p class="cue-ve-work-note">作品包包含项目设置、图源素材、生成所需的区域、许愿收藏柜和你的作品资料；不包含 API Key、AI 对话或酒馆私人数据。单独 CSS 通过本地文件导入或导出，插件不会直接写入酒馆。</p></div>`;
  }

  function renderPropertyInspector() {
    const inspector = root?.querySelector('[data-ve="inspector"]');
    if (!inspector) return;
    const decoration = selectedDecoration();
    if (decoration) { renderDecorationInspector(decoration); return; }
    const component = selectedComponent();
    if (!component) {
      inspector.innerHTML = '<div class="cue-ve-empty cue-ve-empty-large"><strong>先选一个内容</strong><p>从左侧加入页面区域，或导入图源新建自由贴图。</p></div>';
      return;
    }
    const target = TARGET_BY_ID.get(component.targetId);
    const pendingNote = pendingSuggestion?.componentId === component.id ? '<p class="cue-ve-pending-note">当前是未保存的 AI 建议预览；你在此处继续调整的属性也会保留为草稿，点击“接受并保存”后才写入项目。</p>' : '';
    const propertyState = pendingSuggestion?.componentId === component.id ? pendingSuggestion.cssProperties : component.cssProperties;
    const enabledCount = collectDeclarations({ ...component, cssProperties: propertyState }).length;
    const conflicts = findDeclarationConflicts(project().components, TARGET_BY_ID).slice(0, 5);
    const sourceInfo = target?.source === 'official-source'
      ? `<p class="cue-ve-source-note">官方固定版本静态索引候选 · ${escapeHTML(target.sourceCommit)}。来源路径：${escapeHTML((target.sourceFiles || []).join(' · ') || '未提取到直接来源路径')}。此项未在你的酒馆运行时逐项验证。</p>`
      : target ? '<p class="cue-ve-source-note">白话目标来自你提供的酒馆美化手册和主题资料；当前页面覆盖状态由整页预览实测。</p>'
        : '<p class="cue-ve-source-note">这是从当前 SillyTavern 真实页面点选出的元素；导出作品会保留选择器和作用范围。</p>';
    const liveDomInfo = safeSelector(component.currentElementSelector)
      ? `<section class="cue-ve-live-dom-info"><strong>刚才在预览里点中的真实酒馆页面元素</strong><code>${escapeHTML(component.nodeLabel || '页面元素')}</code><details open><summary>实际 DOM 选择器</summary><code>${escapeHTML(component.currentElementSelector)}</code></details><small>此选择器来自预览区里同源加载的真实 SillyTavern 页面，不是示例页面。</small></section>`
      : '';
    inspector.innerHTML = `${pendingNote}
      <div class="cue-ve-inspector-heading"><span class="cue-ve-eyebrow">正在编辑 · ${enabledCount}/${PROPERTY_COUNT} 项属性已启用</span><strong>${escapeHTML(target?.label || component.name || '区域')}</strong></div>
      ${sourceInfo}
      ${liveDomInfo}
      ${beginnerGuide(target)}
      ${renderRecipeCard(component)}
      ${renderThemeVarsCard()}
      ${renderScopeEditor(component)}
      ${renderQuickPlacement(component, propertyState)}
      <label class="cue-ve-field cue-ve-field-text">内容名称<input type="text" maxlength="80" data-ve-field="componentName" value="${escapeHTML(component.name)}"></label>
      <div class="cue-ve-rule-order"><label class="cue-ve-field">规则覆盖顺序<input type="number" min="-10000" max="100000" step="1" data-ve-rule-priority value="${component.priority}"></label><p>数值越大，规则越靠后；相同选择器会合并并按重要性、顺序和声明值处理。不同选择器的实际覆盖仍取决于它们是否匹配同一页面元素。</p></div>
      <div class="cue-ve-property-groups">${PROPERTY_GROUPS.map((group, groupIndex) => {
        const active = group.properties.filter((definition) => propertyState?.[definition.key]?.enabled).length;
        return `<details class="cue-ve-property-group"${groupIndex === 0 ? ' open' : ''}><summary><strong>${escapeHTML(group.label)}</strong><small>${active}/${group.properties.length} 已用</small></summary><div class="cue-ve-property-list">${group.properties.map((definition) => renderCssProperty(definition, propertyState?.[definition.key])).join('')}</div></details>`;
      }).join('')}</div>
      ${renderCustomPropertyEditor(component)}
      ${renderConflictNotice(conflicts)}
      ${renderImageInspector(component)}
      <div class="cue-ve-inspector-actions"><button type="button" class="cue-ve-button cue-ve-button-secondary" data-ve-action="reset-style">恢复这个区域的默认样式</button></div>
      ${pendingSuggestion?.componentId === component.id ? renderPendingSuggestion() : ''}`;
  }

  function renderCssProperty(definition, state = {}) {
    const enabled = state.enabled === true;
    const value = state.value ?? definition.value;
    const disabled = enabled ? '' : ' disabled';
    let control = '';
    if (definition.type === 'select') {
      control = `<select data-ve-property-value="${escapeHTML(definition.key)}"${disabled}>${definition.options.map((option) => `<option value="${escapeHTML(option.value)}"${String(value) === option.value ? ' selected' : ''}>${escapeHTML(option.label)}</option>`).join('')}</select>`;
    } else if (definition.type === 'color') {
      const safeValue = /^#[\da-f]{3,4}(?:[\da-f]{3,4})?$/i.test(String(value)) ? value : definition.value;
      control = `<input type="color" data-ve-property-value="${escapeHTML(definition.key)}" value="${escapeHTML(safeValue)}"${disabled}><output data-ve-property-output="${escapeHTML(definition.key)}">${escapeHTML(value)}</output>`;
    } else if (definition.type === 'number') {
      control = `<div class="cue-ve-number-control"><input type="number" data-ve-property-value="${escapeHTML(definition.key)}" min="${definition.min}" max="${definition.max}" step="${definition.step}" value="${escapeHTML(value)}"${disabled}>${definition.unit && definition.unit !== 'none' ? `<span>${escapeHTML(definition.unit)}</span>` : ''}</div>`;
    } else if (definition.type === 'range') {
      control = `<input type="range" data-ve-property-value="${escapeHTML(definition.key)}" min="${definition.min}" max="${definition.max}" step="${definition.step}" value="${escapeHTML(value)}"${disabled}><output data-ve-property-output="${escapeHTML(definition.key)}">${escapeHTML(value)}%</output>`;
    } else {
      control = `<input type="text" data-ve-property-value="${escapeHTML(definition.key)}" maxlength="1200" value="${escapeHTML(value)}" placeholder="${escapeHTML(definition.placeholder || '')}"${disabled}>`;
    }
    const valid = !enabled || collectDeclarations({ cssProperties: { [definition.key]: state }, customProperties: [] }).length > 0;
    return `<div class="cue-ve-property-row${enabled ? ' is-enabled' : ''}">
      <label class="cue-ve-property-switch"><input type="checkbox" data-ve-property-enabled="${escapeHTML(definition.key)}"${enabled ? ' checked' : ''}><span>${escapeHTML(definition.label)}</span></label>
      <div class="cue-ve-property-control">${control}</div>
      <label class="cue-ve-important"><input type="checkbox" data-ve-property-important="${escapeHTML(definition.key)}"${state.important ? ' checked' : ''}${enabled ? '' : ' disabled'}><span>必要时强制优先</span></label>
      <small class="cue-ve-property-help">${escapeHTML(definition.help || '')}</small>${!valid ? '<small class="cue-ve-property-invalid">当前值无法生成 CSS，请修改后再启用。</small>' : ''}
    </div>`;
  }

  function renderCustomPropertyEditor(component) {
    const properties = normalizeCustomProperties(component.customProperties);
    const rows = properties.map((item, index) => `<div class="cue-ve-custom-property-row">
      <label>CSS 属性名<input type="text" data-ve-custom-property="${index}" value="${escapeHTML(item.property)}" placeholder="例如：background-image"></label>
      <label>属性值<input type="text" data-ve-custom-value="${index}" value="${escapeHTML(item.value)}" placeholder="例如：url(&quot;https://…&quot;)"></label>
      <label class="cue-ve-important"><input type="checkbox" data-ve-custom-enabled="${index}"${item.enabled ? ' checked' : ''}>写入</label>
      <label class="cue-ve-important"><input type="checkbox" data-ve-custom-important="${index}"${item.important ? ' checked' : ''}>!important</label>
      <button type="button" data-ve-action="remove-custom-property" data-index="${index}" aria-label="移除自定义声明">移除</button>
    </div>`).join('');
    return `<details class="cue-ve-custom-property-panel"><summary>自定义 CSS 声明（可选）<small>${properties.length} 条</small></summary><p>这里仍按“属性名 + 属性值”填写，不需要写花括号；更完整的 CSS 代码可在高级工具里编辑。</p>${rows || '<p class="cue-ve-empty">还没有自定义声明。</p>'}<button type="button" class="cue-ve-button cue-ve-button-secondary" data-ve-action="add-custom-property">添加一条声明</button></details>`;
  }

  function renderConflictNotice(conflicts) {
    if (!project().components.length) return '';
    const summary = conflicts.length
      ? `<ul>${conflicts.slice(0, 4).map((conflict) => `<li><code>${escapeHTML(conflict.property)}</code>：${escapeHTML(conflict.left.selector)} 与 ${escapeHTML(conflict.right.selector)} 的值不同；当前估算优先为 ${escapeHTML(conflict.winner.selector)}（${conflict.reason === 'important' ? '!important' : conflict.reason === 'priority' ? '规则覆盖顺序' : conflict.reason === 'specificity' ? '选择器权重' : '后写规则'}）。</li>`).join('')}</ul>`
      : '<p>当前没有检测到已启用且值不同的声明组合。</p>';
    return `<details class="cue-ve-conflict-panel"><summary>规则整合与潜在覆盖 <small>${conflicts.length ? `检测到 ${conflicts.length} 项` : '暂无冲突'}</small></summary><p>此处是选择器层面的可能覆盖提醒，不代表它们一定命中同一个元素。已将同选择器规则合并；声明默认不加 !important。</p>${summary}</details>`;
  }

  function renderScopeEditor(component) {
    const hasSameRole = !!safeSelector(component.sameRoleSelector);
    const hasCurrent = !!safeSelector(component.currentElementSelector);
    const selector = componentSelector(component);
    return `<section class="cue-ve-scope-editor"><h3>要改哪些位置？</h3><p>从真实页面点选后，可只改这一处，或把相同位置应用到同类消息；从目录添加时则按这个选择器匹配的所有位置生效。</p><label class="cue-ve-field">作用范围<select data-ve-component-setting="scope"><option value="all"${component.scope === 'all' ? ' selected' : ''}>所有匹配此区域的位置</option><option value="same-message"${component.scope === 'same-message' ? ' selected' : ''}${hasSameRole ? '' : ' disabled'}>${escapeHTML(component.sameRoleLabel || '同类消息中的此位置')}${hasSameRole ? '' : '（在消息里点选后可用）'}</option><option value="current"${component.scope === 'current' ? ' selected' : ''}${hasCurrent ? '' : ' disabled'}>仅刚才点选的这一处${hasCurrent ? '' : '（需要先在真实页面点选）'}</option></select></label><label class="cue-ve-field">编辑对象<select data-ve-component-setting="pseudoElement"><option value="element"${component.pseudoElement === 'element' ? ' selected' : ''}>元素本体</option><option value="before"${component.pseudoElement === 'before' ? ' selected' : ''}>前置装饰 ::before</option><option value="after"${component.pseudoElement === 'after' ? ' selected' : ''}>后置装饰 ::after</option></select></label><details class="cue-ve-selector-detail"><summary>查看当前实际 CSS 选择器</summary><code>${escapeHTML(selector || '当前没有可用的选择器')}</code></details></section>`;
  }

  function renderImageInspector(component) {
    const image = normalizeImageSettings(component, component.targetId);
    const target = TARGET_BY_ID.get(component.targetId);
    const targetSelector = componentBaseSelector(component) || target?.selector || '';
    const assets = imageAssets();
    const asset = assets.find((item) => item.id === image.imageAssetId);
    const options = assets.map((item) => `<option value="${escapeHTML(item.id)}"${item.id === image.imageAssetId ? ' selected' : ''}>${escapeHTML(item.name || '未命名图片')}${item.url ? ' · HTTPS' : ''}</option>`).join('');
    const treatments = [['background', '铺在选中区域背景'], ['topDecoration', '消息顶部装饰'], ['avatarFrame', '头像透明装饰框']].filter(([value]) => {
      if (value === 'avatarFrame') return /\.avatar(?:\b|\s|$)/.test(targetSelector) && !/\.avatar\s+img\b/.test(targetSelector);
      if (value === 'topDecoration') return /\.mes_(?:block|text)\b/.test(targetSelector);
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
    const entries = pendingSuggestion.changedKeys.map((key) => {
      const definition = PROPERTY_DEFINITIONS[key];
      const before = pendingSuggestion.before[key];
      const after = pendingSuggestion.cssProperties[key];
      const oldValue = before?.enabled ? String(before.value) : '未启用';
      return `<li><span>${escapeHTML(definition?.label || key)}</span><code>${escapeHTML(oldValue)} → ${escapeHTML(String(after?.value ?? ''))}</code></li>`;
    }).join('');
    return `<section class="cue-ve-proposal"><h3>AI 建议预览</h3><p>${escapeHTML(pendingSuggestion.summary)}</p><ul>${entries}</ul><div><button type="button" class="cue-ve-button" data-ve-action="accept-suggestion">接受并保存</button><button type="button" class="cue-ve-button cue-ve-button-secondary" data-ve-action="discard-suggestion">撤销预览</button></div></section>`;
  }

  const WISH_EXAMPLES = [
    '把聊天气泡改成半透明磨砂玻璃',
    '顶部栏换成深蓝渐变，加一条细金边',
    '角色卡加圆角和悬停阴影',
    '我是新手，完全不懂类名，教我美化聊天气泡的第一步',
    '用 :root 变量做一个统一的金色主题，字体和背景图都用变量',
    '把顶部栏做成拉丝金属材质，再加一点纹理和边距',
  ];
  function setTempStageCss(code, meta = {}, { activate = true, keepDraft = false } = {}) {
    tempStageCss = String(code || '').slice(0, MAX_CUSTOM_CSS);
    tempStageMeta = {
      name: String(meta.name || '').replace(/[\r\n]+/g, ' ').trim().slice(0, 60),
      summary: String(meta.summary || '').replace(/[\r\n]+/g, ' ').trim().slice(0, 300),
      prompt: String(meta.prompt || '').slice(0, 3000),
      source: ['ai', 'ref', 'chat', 'manual', 'tutorial'].includes(meta.source) ? meta.source : 'manual',
    };
    if (!keepDraft && tempStageMeta.source !== 'ai') pendingCodeDraft = null;
    if (activate) stageMode = 'temp';
    tempStagePanelOpen = true;
  }
  function clearTempStage({ returnToReal = true, silent = false } = {}) {
    tempStageCss = '';
    tempStageMeta = { name: '', summary: '', prompt: '', source: '' };
    pendingCodeDraft = null;
    if (returnToReal) stageMode = 'real';
    if (!silent) setStatus('已清空临时展示台；CSS 代码区和真实预览保持原样。');
  }
  function syncStageUI() {
    if (!root) return;
    root.dataset.stage = stageMode;
    root.classList.toggle('is-temp-stage', stageMode === 'temp');
    root.querySelectorAll('[data-ve-stage]').forEach((button) => {
      const active = button.dataset.veStage === stageMode;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', String(active));
    });
    const panel = root.querySelector('[data-ve="temp-stage"]');
    if (panel) {
      panel.hidden = stageMode !== 'temp';
      const body = panel.querySelector('[data-ve-temp-panel-body]');
      if (body) body.hidden = !tempStagePanelOpen;
      const toggle = panel.querySelector('[data-ve-action="toggle-temp-panel"]');
      if (toggle) {
        toggle.textContent = tempStagePanelOpen ? '收起' : '展开';
        toggle.setAttribute('aria-expanded', String(tempStagePanelOpen));
      }
      const title = panel.querySelector('[data-ve-temp-title]');
      if (title) title.textContent = tempStageMeta.name || (pendingCodeDraft?.name || '临时展示台');
      const summary = panel.querySelector('[data-ve-temp-summary]');
      if (summary) summary.textContent = tempStageMeta.summary || (pendingCodeDraft?.summary || '只试这一段临时 CSS：不写进 CSS 代码区，也不改真实预览和许愿收藏柜。');
      const count = panel.querySelector('[data-ve-temp-count]');
      if (count) count.textContent = `${tempStageCss.length.toLocaleString()} 字`;
      const codeBox = panel.querySelector('[data-ve-temp-code]');
      if (codeBox && document.activeElement !== codeBox && codeBox.value !== tempStageCss) codeBox.value = tempStageCss;
    }
    const badge = root.querySelector('[data-ve="stage-badge"]');
    if (badge) badge.hidden = stageMode !== 'temp';
    const stageLabel = root.querySelector('[data-ve="preview-target-label"]');
    if (stageLabel) {
      if (stageMode === 'temp') stageLabel.textContent = '临时展示台：只显示这段临时 CSS，不读取 CSS 代码区的手写代码';
      else if (stageLabel.textContent.startsWith('临时展示台')) stageLabel.textContent = '真实预览：显示 CSS 代码区与配方生成的样式，改 CSS 实时生效。';
    }
  }
  function setStageMode(mode) {
    stageMode = mode === 'temp' ? 'temp' : 'real';
    if (stageMode === 'temp') tempStagePanelOpen = true;
    syncStageUI();
    updatePreview();
    if (stageMode === 'temp') setStatus('已切到临时展示台：这里只试临时 CSS，不会改真实预览和许愿收藏柜。');
    else setStatus('已切回真实预览：这里显示 CSS 代码区与配方生成的样式。');
  }
  function acceptTempStage() {
    const code = String(tempStageCss || pendingCodeDraft?.customCss || '').trim();
    if (!code) { setStatus('临时展示台里还没有可放进许愿收藏柜的 CSS。', true); return; }
    const current = project();
    const savedName = autoWishName({
      name: tempStageMeta.name || pendingCodeDraft?.name || '',
      summary: tempStageMeta.summary || pendingCodeDraft?.summary || '',
    }, tempStageMeta.prompt || pendingCodeDraft?.prompt || '');
    const item = normalizeWishItem({
      id: makeId(), name: savedName, code,
      summary: tempStageMeta.summary || pendingCodeDraft?.summary || '',
      prompt: tempStageMeta.prompt || pendingCodeDraft?.prompt || '',
      createdAt: Date.now(),
    }, 0);
    const existingIndex = current.wishBox.items.findIndex((wish) => normalizedCssChunk(wish.code) === normalizedCssChunk(code));
    if (existingIndex >= 0) {
      const existing = current.wishBox.items.splice(existingIndex, 1)[0];
      existing.name = item.name;
      existing.code = code;
      existing.summary = item.summary;
      existing.prompt = item.prompt;
      existing.createdAt = item.createdAt;
      current.wishBox.items.unshift(existing);
    } else {
      current.wishBox.items.unshift(item);
    }
    current.wishBox = normalizeWishBox(current.wishBox);
    pendingCodeDraft = null;
    wishEdit = null;
    chatTurns.push({ role: 'assistant', text: `已把临时展示台的样式放进许愿收藏柜「${savedName}」。点许愿收藏柜里这一项，会把这段代码送进 CSS 代码区并切回真实预览。`, notice: true });
    chatTurns = chatTurns.slice(-MAX_CHAT_TURNS);
    save();
    renderAll();
    setStatus(`已放进许愿收藏柜「${savedName}」；真实预览和 CSS 代码区还没有被改动。`);
  }
  function sendCodeToTemp(code, label = '', meta = {}) {
    const text = String(code || '').trim();
    if (!text) { setStatus('没有可送去临时展示台的 CSS。', true); return; }
    setTempStageCss(text, {
      name: meta.name || label || '临时试写',
      summary: meta.summary || '从许愿台送来的临时样式，满意后点“放进许愿收藏柜”。',
      prompt: meta.prompt || '',
      source: meta.source || 'chat',
    }, { activate: true, keepDraft: meta.source === 'ai' });
    renderAll();
    setStatus('已送去临时展示台；这里只临时预览，不会改 CSS 代码区和真实预览。');
  }
  function sendRefToTemp(selector, label = '') {
    const safe = safeSelector(selector);
    if (!safe) { setStatus('没有拿到可用的类名。', true); return; }
    const name = String(label || safe).replace(/[\r\n*]/g, ' ').slice(0, 50);
    const code = `/* 临时展示台 · ${name}（先看位置，再改属性） */\n${safe} {\n  outline: 2px dashed #ffb347 !important;\n  outline-offset: 2px;\n}`;
    setTempStageCss(code, { name, summary: `许愿台参考类名 ${safe} 的临时试写`, source: 'ref' }, { activate: true });
    renderAll();
    setStatus(`已把 ${safe} 的试写规则送到临时展示台；先看橙色描边的位置，再改花括号里的属性。`);
  }
  function addSharedMemory(text) {
    const clean = String(text || '').replace(/[\r\n]+/g, ' ').trim().slice(0, MAX_SHARED_MEMORY_ITEM);
    if (!clean) return false;
    const current = project();
    current.sharedMemory = normalizeSharedMemory([clean, ...(current.sharedMemory || [])]);
    save();
    return true;
  }
  function rememberFromPrompt(prompt) {
    const match = String(prompt || '').match(/(?:^|[\s，,。；;])(?:请)?记住[:：]?\s*(.+)$/s);
    if (!match) return '';
    const text = match[1].replace(/[\r\n]+/g, ' ').trim().slice(0, MAX_SHARED_MEMORY_ITEM);
    if (!text) return '';
    addSharedMemory(text);
    return text;
  }
  function sharedMemoryContext() {
    const current = project();
    const component = selectedComponent();
    const target = component ? TARGET_BY_ID.get(component.targetId) : null;
    return {
      sharedMemory: normalizeSharedMemory(current.sharedMemory),
      project: { name: current.name, device: current.device, plugins: normalizePlugins(current.plugins).map((item) => `${item.name}（${item.type}，${item.enabled ? '启用' : '停用'}）`) },
      selected: component ? { name: component.name, serialLabel: target?.serialLabel || '', selector: componentSelector(component) } : null,
      recentPicks: recentPicks.slice(0, 6).map((pick) => ({ label: pick.label, selector: pick.selector })),
    };
  }
  function updatePluginStatusUI() {
    if (!root) return;
    root.querySelectorAll('[data-plugin-status-id]').forEach((node) => {
      const status = pluginStatuses.get(node.dataset.pluginStatusId);
      if (!status) { node.textContent = '待运行'; node.dataset.state = 'idle'; return; }
      node.textContent = status.status === 'error' ? `出错：${status.error || '运行失败'}` : status.status === 'running' ? '运行中' : '已停用';
      node.dataset.state = status.status || 'idle';
    });
  }
  function normalizePluginDraft(draft) {
    if (!draft || typeof draft !== 'object') return null;
    const code = String(draft.code || '').slice(0, MAX_PLUGIN_CODE);
    if (!code.trim()) return null;
    const type = ['js', 'json', 'css'].includes(draft.type) ? draft.type : detectPluginType('', code);
    return normalizePlugin({
      id: 'plugin-preview', name: String(draft.name || '插件草稿').slice(0, 60), type, code,
      config: draft.config || {}, description: draft.description || draft.summary || '', enabled: true,
      createdAt: Date.now(),
    }, 0);
  }
  function tryPluginDraft(draft = pendingPluginDraft, message = '') {
    const normalized = normalizePluginDraft(draft);
    if (!normalized) { setStatus('这份插件草稿里没有可运行的代码。', true); return null; }
    previewPlugin = normalized;
    updatePreview();
    renderInspector();
    setStatus(message || `正在试运行「${normalized.name}」：只作用于预览，尚未加入插件列表。`);
    return normalized;
  }
  function acceptPluginDraft(draft = pendingPluginDraft) {
    const normalized = normalizePluginDraft(draft);
    if (!normalized) { setStatus('这份插件草稿里没有可保存的代码。', true); return; }
    const current = project();
    if (current.plugins.length >= MAX_PLUGINS) { setStatus(`一个作品最多保存 ${MAX_PLUGINS} 个插件；请先删除不用的插件。`, true); return; }
    const existing = current.plugins.find((item) => item.name === normalized.name);
    const saved = normalizePlugin({ ...normalized, id: existing?.id || makeId(), createdAt: Date.now() }, current.plugins.length);
    if (existing) Object.assign(existing, saved);
    else current.plugins.unshift(saved);
    current.plugins = normalizePlugins(current.plugins);
    pendingPluginDraft = null;
    previewPlugin = null;
    save();
    updatePreview();
    renderAll();
    setStatus(`插件「${saved.name}」已加入插件列表并保存到作品；它仍只在预览里临时生效。`);
  }
  function discardPluginDraft() {
    pendingPluginDraft = null;
    previewPlugin = null;
    updatePreview();
    renderAll();
    setStatus('已丢弃插件草稿；已保存的插件列表保持不变。');
  }
  function addPluginFromTutorial(tutorialId, { tryOnly = false } = {}) {
    const tutorial = pluginTutorialById(tutorialId);
    if (!tutorial) { setStatus('没有找到这篇插件教程。', true); return; }
    const draft = { name: tutorial.name, type: tutorial.type, code: tutorial.code, config: {}, description: tutorial.summary, summary: tutorial.summary };
    pendingPluginDraft = draft;
    if (tryOnly) {
      tryPluginDraft(draft, `正在试运行教程示例「${tutorial.name}」；满意后点“同意并加入插件列表”。`);
    } else {
      acceptPluginDraft(draft);
    }
  }
  function pluginChatLabel(turn) {
    if (turn.notice) return '工作台';
    if (turn.role === 'user') return '你的问题';
    return turn.local ? '插件工坊（未连接 AI）' : '插件工坊';
  }
  function renderPluginEditor() {
    const editor = pluginEditing;
    return `<section class="cue-ve-plugin-editor" data-ve="plugin-editor">
      <h3>${editor.id ? '编辑插件' : '新建插件'}</h3>
      <label class="cue-ve-field">插件名字<input type="text" maxlength="60" data-ve-plugin-editor="name" value="${escapeHTML(editor.name || '')}" placeholder="例如：菜单按钮挪到右侧"></label>
      <label class="cue-ve-field">插件类型<select data-ve-plugin-editor="type">${['js', 'json', 'css'].map((type) => `<option value="${type}"${editor.type === type ? ' selected' : ''}>${escapeHTML(pluginTypeLabel(type))}（.${type}）</option>`).join('')}</select></label>
      <label class="cue-ve-field">一句话说明<input type="text" maxlength="240" data-ve-plugin-editor="description" value="${escapeHTML(editor.description || '')}" placeholder="这个插件做什么"></label>
      <label class="cue-ve-field">插件代码<textarea rows="12" spellcheck="false" data-ve-plugin-editor="code" placeholder="JS 插件用 api.move / api.addStyle / api.tip；CSS 插件直接写选择器；JSON 插件写 actions。">${escapeHTML(editor.code || '')}</textarea></label>
      <label class="cue-ve-field">配置 JSON（可选）<textarea rows="3" spellcheck="false" data-ve-plugin-editor="config" placeholder='例如 {"accent":"#ffb347"}'>${escapeHTML(editor.config || '{}')}</textarea></label>
      <div class="cue-ve-plugin-editor-actions"><button type="button" class="cue-ve-button" data-ve-action="save-plugin-editor">保存插件</button><button type="button" class="cue-ve-button cue-ve-button-secondary" data-ve-action="try-plugin-editor">试运行</button><button type="button" class="cue-ve-button cue-ve-button-secondary" data-ve-action="cancel-plugin-editor">取消</button></div>
    </section>`;
  }
  function renderPluginDraftPanel() {
    if (!pendingPluginDraft) return '';
    const draft = pendingPluginDraft;
    return `<section class="cue-ve-plugin-draft" data-ve="plugin-draft">
      <h3>插件工坊草稿：${escapeHTML(draft.name || '未命名插件')} · 尚未加入插件列表</h3>
      <p>${escapeHTML(draft.summary || draft.description || '先试运行看看效果，满意后加入插件列表。')}</p>
      <pre class="cue-ve-code-block"><code>${escapeHTML(draft.code || '')}</code></pre>
      <div><button type="button" class="cue-ve-button" data-ve-action="try-plugin-draft">试运行这个插件</button><button type="button" class="cue-ve-button" data-ve-action="accept-plugin-draft">同意并加入插件列表</button><button type="button" class="cue-ve-button cue-ve-button-secondary" data-ve-action="discard-plugin-draft">丢弃</button></div>
    </section>`;
  }
  function renderPluginWorkshop() {
    const api = settings().visualEditorApi;
    const configured = !!(String(api.endpoint || '').trim() && String(api.model || '').trim());
    const memory = normalizeSharedMemory(project().sharedMemory);
    const turns = pluginChatTurns.length
      ? pluginChatTurns.map((turn) => {
        const code = turn.pluginDraft?.code || turn.code || '';
        return `<div class="cue-ve-chat-turn is-${turn.role}${turn.notice ? ' is-notice' : ''}"><b>${escapeHTML(pluginChatLabel(turn))}</b><p>${escapeHTML(turn.text)}</p>${turn.steps?.length ? `<ol class="cue-ve-chat-steps">${turn.steps.map((step) => `<li>${escapeHTML(step)}</li>`).join('')}</ol>` : ''}${code ? `<pre class="cue-ve-code-block"><code>${escapeHTML(code)}</code></pre><div class="cue-ve-chat-code-actions"><button type="button" class="cue-ve-button cue-ve-button-secondary" data-ve-copy="${escapeHTML(code)}">复制插件代码</button></div>` : ''}</div>`;
      }).join('')
      : '<div class="cue-ve-wish-empty"><strong>插件工坊：说说你想让页面怎么动</strong><p>例如“把菜单按钮挪到右边”“做个反色插件”“给按钮加悬浮提示”。插件工坊的聊天记录与许愿台分开保存，但两边共享下面的记忆。</p></div>';
    return `<section class="cue-ve-plugin-workshop" aria-label="插件工坊">
      <h3>插件工坊 <small>${configured ? '已连接 AI' : '未连接 AI，会用内置教程回答'}</small></h3>
      <p class="cue-ve-plugin-workshop-note">插件工坊只负责制作插件，和许愿台（写 CSS）的聊天记录分开保存；两边共享记忆、项目上下文和最近点选的类名。</p>
      <div class="cue-ve-shared-memory" data-ve="shared-memory"><strong>共享记忆（许愿台与插件工坊共用）</strong>${memory.length ? memory.map((item) => `<span class="cue-ve-memory-chip">${escapeHTML(item)}</span>`).join('') : '<small>还没有共享记忆。在任意一边输入“记住：我喜欢蓝色”就会记在这里。</small>'}</div>
      <div class="cue-ve-plugin-chat-log" data-ve="plugin-chat-log" aria-live="polite">${turns}</div>
      <form data-ve="plugin-form" class="cue-ve-chat-form">
        <label for="cue-ve-plugin-chat-input">想让插件做什么？</label>
        <textarea id="cue-ve-plugin-chat-input" rows="3" maxlength="3000" placeholder="例如：把菜单按钮挪到右侧，或者做一个反色插件…"></textarea>
        <div class="cue-ve-wish-actions"><button type="submit" class="cue-ve-button"${isPluginRequesting ? ' disabled' : ''}>${isPluginRequesting ? '正在生成…' : '发送给插件工坊'}</button><button type="button" class="cue-ve-button cue-ve-button-secondary" data-ve-action="open-guide" data-ve-chapter="plugins">看六篇插件教程</button></div>
      </form>
    </section>`;
  }
  function renderPluginTutorials() {
    const rows = PLUGIN_TUTORIALS.map((tutorial, index) => {
      const open = pluginTutorialOpen === tutorial.id || (!pluginTutorialOpen && index === 0);
      return `<details class="cue-ve-plugin-tutorial" data-plugin-tutorial="${escapeHTML(tutorial.id)}"${open ? ' open' : ''}>
        <summary><strong>${escapeHTML(tutorial.title)}</strong><small>${escapeHTML(pluginTypeLabel(tutorial.type))}</small></summary>
        <p>${escapeHTML(tutorial.summary)}</p>
        <ol>${tutorial.steps.map((step) => `<li>${escapeHTML(step)}</li>`).join('')}</ol>
        <pre class="cue-ve-code-block"><code>${escapeHTML(tutorial.code)}</code></pre>
        <div class="cue-ve-plugin-tutorial-actions"><button type="button" class="cue-ve-button cue-ve-button-secondary" data-ve-copy="${escapeHTML(tutorial.code)}">复制示例</button><button type="button" class="cue-ve-button" data-ve-action="try-plugin-tutorial" data-tutorial-id="${escapeHTML(tutorial.id)}">试运行示例</button><button type="button" class="cue-ve-button cue-ve-button-secondary" data-ve-action="add-plugin-tutorial" data-tutorial-id="${escapeHTML(tutorial.id)}">直接加入插件列表</button></div>
        <p class="cue-ve-plugin-tutorial-note">${escapeHTML(tutorial.note || '')}</p>
      </details>`;
    }).join('');
    return `<section class="cue-ve-plugin-tutorials" aria-label="插件教程"><h3>插件教程（${PLUGIN_TUTORIALS.length} 篇，示例可复制、可试运行）</h3>${rows}</section>`;
  }
  function renderPlugins() {
    const inspector = root?.querySelector('[data-ve="inspector"]');
    if (!inspector) return;
    const current = project();
    const list = normalizePlugins(current.plugins);
    const rows = list.map((plugin) => {
      const status = pluginStatuses.get(plugin.id);
      const statusText = status?.status === 'error' ? `出错：${status.error || '运行失败'}` : status?.status === 'running' ? '运行中' : plugin.enabled ? '待运行' : '已停用';
      return `<article class="cue-ve-plugin-card${plugin.enabled ? '' : ' is-disabled'}" data-plugin-id="${escapeHTML(plugin.id)}">
        <header><div><strong>${escapeHTML(plugin.name)}</strong><small>${escapeHTML(pluginTypeLabel(plugin.type))} · ${escapeHTML(plugin.description || '没有写说明')}</small></div><span class="cue-ve-plugin-status" data-plugin-status-id="${escapeHTML(plugin.id)}" data-state="${escapeHTML(status?.status || (plugin.enabled ? 'idle' : 'idle'))}">${escapeHTML(statusText)}</span></header>
        <div class="cue-ve-plugin-card-actions">
          <label class="cue-ve-plugin-toggle"><input type="checkbox" data-ve-plugin-toggle="${escapeHTML(plugin.id)}"${plugin.enabled ? ' checked' : ''}> 启用</label>
          <button type="button" class="cue-ve-mini-button" data-ve-action="edit-plugin" data-id="${escapeHTML(plugin.id)}">查看 / 编辑</button>
          <button type="button" class="cue-ve-mini-button" data-ve-action="export-plugin" data-id="${escapeHTML(plugin.id)}">导出 .${escapeHTML(plugin.type)}</button>
          <button type="button" class="cue-ve-mini-button cue-ve-remove" data-ve-action="delete-plugin" data-id="${escapeHTML(plugin.id)}" aria-label="删除插件 ${escapeHTML(plugin.name)}">×</button>
        </div>
        <details><summary>查看代码（${plugin.code.length.toLocaleString()} 字）</summary><pre class="cue-ve-code-block"><code>${escapeHTML(plugin.code)}</code></pre></details>
      </article>`;
    }).join('');
    inspector.innerHTML = `<div class="cue-ve-plugins">
      <header class="cue-ve-plugins-heading"><strong>插件</strong><span>${list.length}/${MAX_PLUGINS} 个</span></header>
      <p class="cue-ve-plugin-trust">只运行你自己写或信任的插件。插件只在当前工作台预览里临时生效（真实预览和临时展示台都会生效）；停用、删除或退出工作台会清理，不写酒馆文件，也不写酒馆 #customCSS。</p>
      ${pluginPageNotice ? `<p class="cue-ve-plugin-notice" data-ve="plugin-notice">${escapeHTML(pluginPageNotice)}</p>` : ''}
      <div class="cue-ve-plugin-toolbar"><button type="button" class="cue-ve-button" data-ve-action="new-plugin">新建插件</button><button type="button" class="cue-ve-button cue-ve-button-secondary" data-ve-action="import-plugin">导入插件（.js / .json / .css）</button><button type="button" class="cue-ve-button cue-ve-button-secondary" data-ve-action="open-guide" data-ve-chapter="plugins">插件教程</button></div>
      ${pluginEditing ? renderPluginEditor() : ''}
      ${list.length ? `<div class="cue-ve-plugin-list">${rows}</div>` : '<p class="cue-ve-empty">还没有插件。可以点“新建插件”、导入 .js / .json / .css，或从下面的教程示例开始试运行。</p>'}
      ${renderPluginDraftPanel()}
      ${renderPluginWorkshop()}
      ${renderPluginTutorials()}
    </div>`;
    updatePluginStatusUI();
    const log = inspector.querySelector('[data-ve="plugin-chat-log"]');
    if (log) log.scrollTop = log.scrollHeight;
  }
  function parsePluginWorkshopReply(text) {
    const raw = String(text || '').trim();
    const candidates = [];
    const fenced = raw.match(/^```[a-zA-Z0-9_-]*\s*([\s\S]*?)\s*```$/);
    if (fenced) candidates.push(fenced[1].trim());
    candidates.push(raw);
    candidates.push(...extractJsonCandidates(raw));
    for (const candidate of candidates) {
      let data;
      try { data = JSON.parse(candidate); } catch { continue; }
      if (!data || typeof data !== 'object' || Array.isArray(data)) continue;
      const reply = String(data.reply || data.summary || '').trim().slice(0, 2000);
      const code = String(data.code || '').slice(0, MAX_PLUGIN_CODE);
      if (!reply && !code) continue;
      const draft = code.trim() ? {
        name: String(data.name || '插件草稿').replace(/[\r\n]+/g, ' ').trim().slice(0, 60),
        type: ['js', 'json', 'css'].includes(data.type) ? data.type : undefined,
        code,
        config: data.config && typeof data.config === 'object' && !Array.isArray(data.config) ? data.config : {},
        description: String(data.description || data.summary || '').slice(0, 240),
        summary: String(data.summary || data.description || reply).slice(0, 500),
      } : null;
      if (draft && !draft.type) draft.type = undefined;
      return {
        reply: reply || '插件草稿已生成，请先试运行检查。',
        steps: Array.isArray(data.steps) ? data.steps.map((step) => String(step || '').slice(0, 240)).filter(Boolean).slice(0, 8) : [],
        draft,
      };
    }
    return { reply: raw || '插件工坊没有返回可读内容。', steps: [], draft: null };
  }
  function submitPluginWorkshop(event) {
    event.preventDefault();
    if (isPluginRequesting) return;
    const input = root?.querySelector('#cue-ve-plugin-chat-input');
    const prompt = String(input?.value || '').trim();
    if (!prompt) { setStatus('先写下想让插件做什么。', true); return; }
    input.value = '';
    const remembered = rememberFromPrompt(prompt);
    pluginChatTurns.push({ role: 'user', text: prompt });
    pluginChatTurns = pluginChatTurns.slice(-MAX_PLUGIN_CHAT_TURNS);
    save();
    const api = settings().visualEditorApi;
    const configured = !!(String(api.endpoint || '').trim() && String(api.model || '').trim());
    if (!configured) {
      const local = localPluginTeachReply(prompt);
      pluginChatTurns.push({ role: 'assistant', text: local.reply, steps: local.steps, local: true, pluginDraft: local.pluginDraft });
      pluginChatTurns = pluginChatTurns.slice(-MAX_PLUGIN_CHAT_TURNS);
      pendingPluginDraft = local.pluginDraft;
      previewPlugin = normalizePluginDraft(local.pluginDraft);
      save();
      updatePreview();
      renderInspector();
      setStatus(remembered ? `已记入共享记忆，并用内置插件教程回答：${local.pluginDraft.name}。` : `还没有配置 AI 服务：这次用内置插件教程回答，已把「${local.pluginDraft.name}」放进草稿，可先试运行。`);
      return;
    }
    void askPluginWorkshop(prompt);
  }
  async function askPluginWorkshop(prompt) {
    const api = settings().visualEditorApi;
    if (!String(api.endpoint || '').trim()) { setStatus('请先填写 Chat Completions API 地址。', true); return; }
    let endpoint;
    try { endpoint = safeEndpoint(api.endpoint); } catch (error) { setStatus(error.message, true); return; }
    if (!String(api.model || '').trim()) { setStatus('请先填写模型名称。', true); return; }
    isPluginRequesting = true;
    renderInspector();
    const context = {
      request: prompt,
      mode: 'plugin-workshop',
      sillyTavernVersion: hostVersion(),
      project: sharedMemoryContext().project,
      selected: sharedMemoryContext().selected,
      recentPicks: sharedMemoryContext().recentPicks,
      sharedMemory: normalizeSharedMemory(project().sharedMemory),
      plugins: normalizePlugins(project().plugins).map((item) => ({ name: item.name, type: item.type, enabled: item.enabled })),
      tutorials: PLUGIN_TUTORIALS.map((item) => ({ id: item.id, title: item.title, type: item.type, code: item.code })),
      privacy: 'Only workbench plugin context and DOM structure/selector context are provided; do not request or infer chat message text, character dialogue, account details, or unrelated page content.',
    };
    const systemPrompt = `你是 SillyTavern 美化拼贴插件的“插件工坊老师”，面向零基础新手，用简明中文回答。你只制作工作台插件，不写酒馆文件，不写 #customCSS，也不改主页面。插件只在工作台的同源预览 iframe 内运行，停用/删除/退出时会清理。
插件有三种类型：js（JavaScript，使用 api 对象）、json（纯配置动作）、css（直接写 CSS 选择器）。JS 可用 api：api.$ / api.$$ / api.create / api.move(目标, 容器, {position:'append'|'prepend'|'before'|'after'}) / api.addStyle(css) / api.setStyle(选择器, {属性:值}) / api.setText / api.setAttr / api.addClass / api.removeClass / api.tip(选择器, 文字) / api.on / api.cleanup(fn) / api.config / api.log。移动或改样式必须通过 api，清理会自动完成；不要写 document.querySelector 直接改主页面，不要写 fetch、localStorage、window.parent、top、location 跳转。
JSON 插件格式：{"name":"…","config":{"accent":"#ffb347"},"actions":[{"type":"style","selector":"#send_form","styles":{"border-color":"{{accent}}"}},{"type":"move","selector":"#options_button","into":"#rightSendForm","position":"append"},{"type":"tip","selector":"#extensionsMenuButton","text":"…"}]}。CSS 插件直接写选择器，停用即移除。
用户请求如果适合做成插件，请给出完整可运行代码；先说明改哪个真实元素（用酒馆 1.20.1 真实选择器，例如 #options_button、#extensionsMenuButton、#send_form、#rightSendForm、#top-settings-holder、#rightNavHolder、.avatar img），再给步骤，再给代码。插件工坊与许愿台的聊天记录分开，但共享 memory 里的用户偏好、项目上下文和最近点选类名。没有把握的选择器不要编造，教用户先在真实预览里点选确认。
只返回严格 JSON：{"reply":"中文答复","summary":"草稿说明","name":"6~18字白话插件名","type":"js|json|css","code":"完整插件代码","config":{},"description":"一句话说明","steps":["步骤"]}。如果只是答疑不需要插件代码，省略 code 或给空字符串。不要带 Markdown 围栏，只返回 JSON。`;
    const messages = [
      { role: 'system', content: systemPrompt },
      ...pluginChatTurns.slice(0, -1).slice(-MAX_PLUGIN_CHAT_TURNS).map((turn) => ({ role: turn.role, content: turn.text })),
      { role: 'user', content: JSON.stringify(context) },
    ];
    const controller = new AbortController();
    pluginRequestController = controller;
    const timeout = setTimeout(() => controller.abort(), 90000);
    const headers = { 'Content-Type': 'application/json' };
    if (apiKey) headers.Authorization = `Bearer ${apiKey}`;
    try {
      const response = await fetch(endpoint, { method: 'POST', headers, body: JSON.stringify({ model: String(api.model).trim(), messages, temperature: 0.2, max_tokens: 6000 }), signal: controller.signal, credentials: 'omit', referrerPolicy: 'no-referrer' });
      const bodyText = await response.text();
      if (!response.ok) throw new Error(bodyText.slice(0, 300) || `HTTP ${response.status}`);
      let payload;
      try { payload = JSON.parse(bodyText); } catch { throw new Error('API 返回的不是有效 JSON。'); }
      const content = payload?.choices?.[0]?.message?.content;
      if (typeof content !== 'string') throw new Error('API 回复中没有可读取的插件建议。');
      const parsed = parsePluginWorkshopReply(content);
      pluginChatTurns.push({ role: 'assistant', text: parsed.reply, steps: parsed.steps, pluginDraft: parsed.draft || undefined });
      pluginChatTurns = pluginChatTurns.slice(-MAX_PLUGIN_CHAT_TURNS);
      if (parsed.draft) {
        pendingPluginDraft = parsed.draft;
        previewPlugin = normalizePluginDraft(parsed.draft);
        setStatus('插件工坊已生成插件草稿：先试运行检查效果，同意后再加入插件列表。');
      } else {
        setStatus('插件工坊已回复；没有生成插件代码。');
      }
      save();
      updatePreview();
      if (activeTab === 'plugins') renderInspector();
    } catch (error) {
      const message = error?.name === 'AbortError' ? '请求超时或已取消。' : String(error?.message || error || '插件工坊请求失败。').slice(0, 400);
      pluginChatTurns.push({ role: 'assistant', text: `这次没能生成插件建议：${message}` });
      pluginChatTurns = pluginChatTurns.slice(-MAX_PLUGIN_CHAT_TURNS);
      save();
      if (activeTab === 'plugins') renderInspector();
      setStatus(message, true);
    } finally {
      clearTimeout(timeout);
      if (pluginRequestController === controller) pluginRequestController = null;
      isPluginRequesting = false;
      if (activeTab === 'plugins' && root) renderInspector();
    }
  }

  function renderAssistant() {
    const inspector = root?.querySelector('[data-ve="inspector"]');
    if (!inspector) return;
    const api = settings().visualEditorApi;
    const configured = !!(String(api.endpoint || '').trim() && String(api.model || '').trim());
    const component = selectedComponent();
    const selector = component ? componentSelector(component) : '';
    const box = project().wishBox;
    const renderTurn = (turn, turnIndex) => {
      const steps = Array.isArray(turn.steps) && turn.steps.length ? `<ol class="cue-ve-chat-steps">${turn.steps.map((step) => `<li>${escapeHTML(step)}</li>`).join('')}</ol>` : '';
      const refs = Array.isArray(turn.references) && turn.references.length ? `<div class="cue-ve-chat-refs" aria-label="参考类名">${turn.references.map((ref) => `<span class="cue-ve-chat-ref">${ref.serialLabel ? `<span class="cue-ve-serial-badge" title="序号只用来找位置，不会写进 CSS">${escapeHTML(ref.serialLabel)}</span>` : ''}<button type="button" data-ve-copy="${escapeHTML(ref.selector)}" title="点一下复制这个选择器"><code>${escapeHTML(ref.selector)}</code></button><small>${escapeHTML(ref.label || '')}${ref.why ? ` · ${escapeHTML(ref.why)}` : ''}</small>${ref.targetId && TARGET_BY_ID.has(ref.targetId) ? `<button type="button" class="cue-ve-ref-info" data-ve-action="open-target-info" data-ve-target-id="${escapeHTML(ref.targetId)}">说明</button>` : ''}<button type="button" class="cue-ve-ref-send" data-ve-action="send-ref-to-temp" data-selector="${escapeHTML(ref.selector)}" data-label="${escapeHTML(ref.label || '')}">发到临时展示台</button></span>`).join('')}</div>` : '';
      const codeText = String(turn.code || turn.template || '');
      const imageLine = turn.imageLine === undefined || turn.imageLine === null ? '' : String(turn.imageLine);
      const imageHint = String(turn.imageHint || '');
      const previewWhere = String(turn.previewWhere || '');
      const codeBlock = codeText ? `<div class="cue-ve-chat-code"><strong>${escapeHTML(turn.codeTitle || '完整 CSS 模板（可直接复制）')}</strong><pre class="cue-ve-code-block"><code>${escapeHTML(codeText)}</code></pre><div class="cue-ve-chat-code-actions"><button type="button" class="cue-ve-button" data-ve-copy="${escapeHTML(codeText)}">复制这段 CSS</button><button type="button" class="cue-ve-button cue-ve-button-secondary" data-ve-action="send-chat-code-temp" data-turn-index="${turnIndex}">送到临时展示台看看</button></div>${imageLine || imageHint ? `<p class="cue-ve-image-hint"><strong>换图改第 ${escapeHTML(imageLine || '1')} 行：</strong>${escapeHTML(imageHint || '把 url("...") 里的地址换成你的图片直链')}</p>` : ''}${previewWhere ? `<p class="cue-ve-preview-where"><strong>去哪看效果：</strong>${escapeHTML(previewWhere)}</p>` : ''}</div>` : '';
      const label = turn.notice ? '工作台' : turn.role === 'user' ? '你的许愿' : turn.local ? '本地教学助手（未连接 AI）' : 'AI 草稿';
      return `<div class="cue-ve-chat-turn is-${turn.role}${turn.notice ? ' is-notice' : ''}"><b>${label}</b><p>${escapeHTML(turn.text)}</p>${codeBlock}${steps}${refs}</div>`;
    };
    const log = chatTurns.length
      ? chatTurns.map((turn, turnIndex) => renderTurn(turn, turnIndex)).join('')
      : `<div class="cue-ve-wish-empty"><strong>说出想法就行，不用懂代码</strong><p>点一句示例，或者直接写下你想改成的样子。</p><div class="cue-ve-wish-examples" aria-label="许愿示例">${WISH_EXAMPLES.map((item) => `<button type="button" data-ve-wish="${escapeHTML(item)}">${escapeHTML(item)}</button>`).join('')}</div></div>`;
    inspector.innerHTML = `<div class="cue-ve-assistant cue-ve-code-assistant cue-ve-wish">
      <div class="cue-ve-wish-scroll">
        <details class="cue-ve-api-settings"${configured ? '' : ' open'}><summary>${configured ? 'AI 服务已配置（点这里可修改）' : '第一次用：先填你的 AI 服务'}</summary>
          <label class="cue-ve-field">Chat Completions API 地址<input type="url" data-ve-api="endpoint" value="${escapeHTML(api.endpoint)}" placeholder="https://服务地址/v1/chat/completions" autocomplete="url"></label>
          <label class="cue-ve-field">模型名称<input type="text" data-ve-api="model" value="${escapeHTML(api.model)}" placeholder="填写服务支持的模型名" autocomplete="off"></label>
          <label class="cue-ve-field">API Key（只在此工作台打开时保留）<input type="password" data-ve-api="key" value="${escapeHTML(apiKey)}" placeholder="可留空；不会保存或导出" autocomplete="off"></label>
          <p>会发送你的问题、当前 CSS、酒馆版本、视口和选区；不会读取或发送酒馆聊天消息正文。请求发往你填写的 API 服务。</p>
          ${configured ? '' : '<p class="cue-ve-local-teach-hint">还没填 AI 服务也可以直接提问：会用工作台内置的目录和教程回答（不会改代码）。</p>'}
        </details>
        <details class="cue-ve-ai-context" aria-label="即将提供给 AI 的工作台上下文"${aiTargetContext ? ' open' : ''}><summary>AI 能看到的真实上下文</summary><span>酒馆：${escapeHTML(hostVersion())}</span><span>设备布局：${escapeHTML(workbenchMode())} · ${Math.round(viewportWidth())}×${Math.round(viewportHeight())}</span><span>选中区域：${escapeHTML(component?.name || '尚未选中；可先到真实预览页点选')}</span>${selector ? `<code>${escapeHTML(selector)}</code>` : ''}${aiTargetContext ? `<span class="cue-ve-ai-context-target">本次问 AI 的目标：${escapeHTML(aiTargetContext.serialLabel || '自由点选')}「${escapeHTML(aiTargetContext.label)}」<code>${escapeHTML(aiTargetContext.selector)}</code><button type="button" class="cue-ve-mini-button" data-ve-action="clear-ai-context">不指定了</button></span>` : ''}</details>
        <div class="cue-ve-shared-memory" data-ve="shared-memory"><strong>共享记忆（许愿台与插件工坊共用）</strong>${normalizeSharedMemory(project().sharedMemory).length ? normalizeSharedMemory(project().sharedMemory).map((item) => `<span class="cue-ve-memory-chip">${escapeHTML(item)}</span>`).join('') : '<small>还没有共享记忆。输入“记住：我喜欢蓝色”就会记在这里，插件工坊也能看到。</small>'}</div>
        ${renderCodeDraftActions()}
        <div class="cue-ve-wish-window" data-ve-wish-window style="height:${box.chatHeight}px">
          <div class="cue-ve-chat-log" data-ve="chat-log" aria-live="polite">${log}</div>
          <button type="button" class="cue-ve-chat-resize" data-ve-chat-resize aria-label="上下拖动调整聊天窗口高度" title="按住上下拖动，放大或缩小聊天窗口"><span aria-hidden="true">↕</span><small>上下拖动</small></button>
        </div>
        <div class="cue-ve-chat-error" data-ve="assistant-status" role="status"></div>
        <p class="cue-ve-code-warning">AI 建议只是未保存草稿：会先送到「临时展示台」单独试看，不会改真实预览和 CSS 代码区；满意后点“放进许愿收藏柜”，或丢弃草稿继续聊。</p>
      </div>
      <form data-ve="assistant-form" class="cue-ve-chat-form cue-ve-wish-form">
        <label for="cue-ve-chat-input">你想把酒馆改成什么样？</label>
        <textarea id="cue-ve-chat-input" rows="3" maxlength="3000" placeholder="例如：聊天气泡改成半透明磨砂玻璃，字再亮一点…"></textarea>
        <div class="cue-ve-wish-actions">
          <button type="button" class="cue-ve-button cue-ve-button-secondary cue-ve-wish-box-button" data-ve-action="open-wish-box">许愿收藏柜 <span class="cue-ve-wish-count">${box.items.length}</span></button>
          <button type="submit" class="cue-ve-button cue-ve-wish-chat-button"${isRequesting ? ' disabled' : ''}>${isRequesting ? '正在生成…' : '聊天'}</button>
        </div>
        <small class="cue-ve-wish-form-hint">点「聊天」发送想法并生成代码；生成结果先送到「临时展示台」试看，满意后放进「许愿收藏柜」。点收藏柜里一项会把代码送进 CSS 代码区并切回真实预览，长按可改名或删除。</small>
      </form>
    </div>`;
    const node = inspector.querySelector('[data-ve="chat-log"]');
    if (node && chatTurns.length) node.scrollTop = node.scrollHeight;
    syncStageUI();
  }

  function cssSearchSource() {
    return [generateCss(), project().customCss].filter(Boolean).join('\n\n');
  }

  function refreshCssSearchSummary() {
    const output = root?.querySelector('[data-ve="css-search-result"]');
    if (!output) return;
    if (!cssSearchQuery.trim()) { output.textContent = '输入关键词后点“查找下一处”。'; return; }
    const matches = findCssMatches(cssSearchSource(), cssSearchQuery.trim());
    output.textContent = matches.length ? `共找到 ${matches.length} 处；点“查找下一处”可逐条查看。` : '没有找到匹配内容。';
  }

  function findNextCssMatch() {
    const query = cssSearchQuery.trim();
    if (!query) { setStatus('先输入要找的 CSS 属性、选择器或代码片段。', true); return; }
    const generated = generateCss();
    const source = [generated, project().customCss].filter(Boolean).join('\n\n');
    const matches = findCssMatches(source, query);
    if (!matches.length) { refreshCssSearchSummary(); setStatus('没有找到匹配的 CSS 代码。'); return; }
    const index = cssSearchIndex % matches.length;
    const match = matches[index];
    cssSearchIndex = index + 1;
    const selectorInput = root?.querySelector('[data-ve-css-selector]');
    if (selectorInput && match.selector) { cssInsertSelector = match.selector; selectorInput.value = cssInsertSelector; }
    const output = root?.querySelector('[data-ve="css-search-result"]');
    if (output) output.textContent = `第 ${index + 1}/${matches.length} 处 · 第 ${match.lineNumber} 行 · ${match.selector || '代码/注释'}\n${match.line.trim()}`;
    const generatedBox = root?.querySelector('[data-ve="generated-css"]');
    if (generatedBox && match.offset < generated.length) {
      generatedBox.focus();
      generatedBox.setSelectionRange(match.offset, match.offset + query.length);
    } else {
      const customBox = root?.querySelector('[data-ve-code="customCss"]');
      const offset = match.offset - generated.length - (generated ? 2 : 0);
      if (customBox && offset >= 0) { customBox.focus(); customBox.setSelectionRange(offset, offset + query.length); }
    }
  }

  function useSelectedSelectorForInsert() {
    const component = selectedComponent();
    if (!component) { setStatus('先选中一个页面区域，再使用它的 CSS 选择器。', true); return; }
    cssInsertSelector = componentSelector(component);
    const input = root?.querySelector('[data-ve-css-selector]');
    if (input) input.value = cssInsertSelector;
    setStatus('已填入当前选中区域的有效 CSS 选择器；插入后只保存到本地作品。');
  }

  function insertCssDeclarationFromTool() {
    const selectorInput = root?.querySelector('[data-ve-css-selector]');
    const propertyInput = root?.querySelector('[data-ve-css-property]');
    const valueInput = root?.querySelector('[data-ve-css-value]');
    const selector = safeSelector(selectorInput?.value || cssInsertSelector);
    const property = String(propertyInput?.value || '').trim();
    const value = String(valueInput?.value || '').trim();
    if (!selector) { setStatus('请填写有效的 CSS 选择器，或先从当前选中区域带入。', true); return; }
    try {
      const next = insertDeclaration(project().customCss, selector, property, value);
      if (next.length > MAX_CUSTOM_CSS) throw new Error('插入后的 CSS 超出本地作品保存上限。');
      cssInsertSelector = selector;
      cssInsertProperty = property;
      cssInsertValue = value;
      setCode('customCss', next);
      renderCode();
      setStatus(`已把 ${property} 插入“自己补充的 CSS”；可在当前页面临时预览，或导出本地文件。`);
    } catch (error) { setStatus(error?.message || '这条 CSS 声明无法插入。', true); }
  }

  function codeValue(key) {
    return key === 'customCss' ? project().customCss || '' : '';
  }
  function updateCodeValue(key, value) {
    if (key !== 'customCss') return;
    const textValue = String(value || '').slice(0, MAX_CUSTOM_CSS);
    setCode(key, textValue);
    const count = root?.querySelector('[data-ve="code-char-count"]');
    if (count) count.textContent = `${textValue.length.toLocaleString()} 字`;
  }
  function renderCodeDraftActions(showOpenCode = activeTab !== 'code') {
    if (!pendingCodeDraft?.hasCss) return '';
    const openTemp = '<button type="button" class="cue-ve-button cue-ve-button-secondary" data-ve-action="show-temp-stage">看临时展示台</button>';
    const draftName = String(pendingCodeDraft.name || tempStageMeta.name || '').trim();
    return `<section class="cue-ve-proposal cue-ve-code-draft"><h3>AI 代码草稿 · 在临时展示台试看${draftName ? ` · 将命名为「${escapeHTML(draftName)}」` : ''}</h3><p>${escapeHTML(pendingCodeDraft.summary || 'AI 已生成可检查的代码草稿。')}（CSS 草稿）</p><p>这份 CSS 只在「临时展示台」里单独试看，没有改真实预览、CSS 代码区或许愿收藏柜。满意后点“放进许愿收藏柜”；想改真实样式请先放进收藏柜，再从收藏柜点进 CSS 代码区。</p><details class="cue-ve-draft-code"><summary>查看这份临时 CSS 草稿（${String(pendingCodeDraft.customCss || '').length.toLocaleString()} 字）</summary><pre class="cue-ve-code-block"><code>${escapeHTML(pendingCodeDraft.customCss || '')}</code></pre></details><div><button type="button" class="cue-ve-button" data-ve-action="accept-code-draft">放进许愿收藏柜</button><button type="button" class="cue-ve-button cue-ve-button-secondary" data-ve-action="discard-code-draft">丢弃草稿</button>${openTemp}</div></section>`;
  }
  function findNextCodeMatch() {
    const query = String(cssSearchQuery || '').trim();
    const editor = root?.querySelector('#cue-ve-code-editor');
    if (!query || !editor) { setStatus('先在 CSS 代码里输入要查找的文字。', true); return; }
    const source = editor.value.toLocaleLowerCase();
    const from = Math.max(0, Math.min(codeSearchOffset, source.length));
    let offset = source.indexOf(query.toLocaleLowerCase(), from);
    if (offset < 0 && from > 0) offset = source.indexOf(query.toLocaleLowerCase(), 0);
    if (offset < 0) { setStatus(`当前 CSS 里没有找到“${query}”。`); return; }
    codeSearchOffset = offset + query.length;
    editor.focus();
    editor.setSelectionRange(offset, offset + query.length);
    setStatus(`已定位到当前代码第 ${source.slice(0, offset).split('\n').length} 行。`);
  }

  function acceptCodeDraft() {
    if (!pendingCodeDraft && !tempStageCss) return;
    if (!tempStageCss && pendingCodeDraft?.hasCss) {
      setTempStageCss(pendingCodeDraft.customCss || '', {
        name: pendingCodeDraft.name || '', summary: pendingCodeDraft.summary || '', prompt: pendingCodeDraft.prompt || '', source: 'ai',
      }, { activate: true, keepDraft: true });
    }
    acceptTempStage();
  }
  function discardCodeDraft() {
    if (!pendingCodeDraft && !tempStageCss) return;
    clearTempStage({ returnToReal: true, silent: true });
    save();
    renderAll();
    setStatus('已丢弃 AI 草稿并清空临时展示台；CSS 代码区、真实预览和作品设置保持不变。');
  }
  function commitWishEdit({ silent = false } = {}) {
    if (!wishEdit) return false;
    const current = project();
    const item = current.wishBox.items.find((wish) => wish.id === String(wishEdit.itemId || '')) || null;
    if (item) item.code = String(current.customCss || '').slice(0, MAX_WISH_CODE);
    const name = item?.name || wishEdit.name || '';
    wishEdit = null;
    save();
    if (!silent) setStatus(item ? `已把修改保存到许愿项「${name}」，当前 CSS 代码区也保持这份内容。` : '这个许愿项已经不在了，已退出修改。');
    return true;
  }

  function cancelWishEdit() {
    if (!wishEdit) { setStatus('现在没有正在修改的许愿项。'); return; }
    const current = project();
    const item = findWishItem(wishEdit.itemId);
    const name = item?.name || wishEdit.name || '';
    current.customCss = String(wishEdit.beforeCss || '').slice(0, MAX_CUSTOM_CSS);
    wishEdit = null;
    save();
    renderAll();
    setStatus(name ? `已取消修改许愿项「${name}」，CSS 恢复到修改前的内容。` : '已取消修改，CSS 恢复到修改前的内容。');
  }

  function focusWishEditor() {
    const box = root?.querySelector('#cue-ve-code-editor');
    if (!box) return;
    box.scrollIntoView({ block: 'center', inline: 'nearest' });
    box.focus({ preventScroll: true });
    try { box.setSelectionRange(0, box.value.length); } catch { /* 某些浏览器不支持全选时保持光标即可。 */ }
    box.scrollTop = 0;
  }

  async function copyFullCss() {
    try {
      const portable = await portableImageData();
      const css = fullCss({ imageSources: portable.sources, includeWishes: true });
      const ok = await copyTextToClipboard(css, { document, navigator: window.navigator });
      setStatus(ok ? `已复制完整 CSS（${css.length.toLocaleString()} 字，含许愿收藏柜与本地图源）；第一行是固定作者署名。` : '复制失败；请手动选中代码或使用“导出完整 CSS 到本地”。', !ok);
    } catch (error) {
      setStatus(error?.message || '完整 CSS 复制失败。', true);
    }
  }

  function renderCode() {
    const inspector = root?.querySelector('[data-ve="inspector"]');
    if (!inspector) return;
    const value = codeValue('customCss');
    if (wishEdit && !findWishItem(wishEdit.itemId)) wishEdit = null;
    const editingWish = wishEdit ? findWishItem(wishEdit.itemId) : null;
    const savedCss = generateCss();
    inspector.innerHTML = `<div class="cue-ve-code-panel cue-ve-code-workbench">
      <header class="cue-ve-code-heading"><strong>代码工作区</strong><span data-ve="code-char-count">${value.length.toLocaleString()} 字</span></header>
      <p class="cue-ve-code-intro">这里是真实预览对应的 CSS 代码区：修改后中央真实酒馆页面即时生效，自动生成的 CSS 可折叠查看。想先单独试许愿台给出的片段，请用顶部「临时展示台」切换；临时展示台里的试写不会改这里。保存与文件导入 / 导出都由你控制。</p>
      ${editingWish ? `<div class="cue-ve-wish-edit-banner" data-ve-wish-edit-banner><div><strong>正在修改许愿项「${escapeHTML(editingWish.name)}」</strong><p>下面代码区已经换成这项的代码并自动选中。改完点“保存到许愿项”；点“取消修改”会恢复修改前的 CSS。</p></div><div class="cue-ve-wish-edit-actions"><button type="button" class="cue-ve-button" data-ve-action="save-wish-edit">保存到许愿项</button><button type="button" class="cue-ve-button cue-ve-button-secondary" data-ve-action="cancel-wish-edit">取消修改</button></div></div>` : ''}
      ${recentPicks.length ? `<div class="cue-ve-recent-picks" aria-label="最近点选的类名"><strong>最近点选的类名（点一下再插入一个空规则）</strong>${recentPicks.map((pick, index) => `<span class="cue-ve-recent-pick"><button type="button" data-ve-action="insert-recent-pick" data-index="${index}"><strong>${escapeHTML(pick.label)}</strong><code>${escapeHTML(pick.selector)}</code></button><button type="button" data-ve-copy="${escapeHTML(pick.selector)}" aria-label="复制 ${escapeHTML(pick.selector)}">复制</button></span>`).join('')}</div>` : ''}
      <p class="cue-ve-code-tip">不知道写什么？<button type="button" class="cue-ve-link-button" data-ve-action="open-templates">打开抄作业模板库（一键追加，不覆盖已有代码）</button>，或<button type="button" class="cue-ve-link-button" data-ve-action="apply-template" data-template-id="full-site-demo">一键追加整套示例（整站）</button>、<button type="button" class="cue-ve-link-button" data-ve-action="open-guide" data-ve-chapter="images">第 4 章图源与引图</button>、<button type="button" class="cue-ve-link-button" data-ve-action="open-guide" data-ve-chapter="effects">第 6 章效果教程</button>，或在「真实预览」里点选页面元素后点「类名发到代码区」。</p>
      <div class="cue-ve-code-search"><label class="cue-ve-field">在当前 CSS 中查找<input type="search" data-ve-code-search value="${escapeHTML(cssSearchQuery)}" placeholder="输入要查找的代码或选择器"></label><button type="button" class="cue-ve-button cue-ve-button-secondary" data-ve-action="find-code-next">查找下一处</button></div>
      <label class="cue-ve-field cue-ve-code-editor-label">CSS 代码（${editingWish ? `正在修改许愿收藏柜里的「${escapeHTML(editingWish.name)}」` : '对应真实预览 · 输入会自动保存到本地作品'}）<textarea id="cue-ve-code-editor" rows="18" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" data-ve-code="customCss" placeholder="例如：\n#top-bar {\n  background: #243047;\n}\n\nCSS 会在当前酒馆页面即时临时预览。">${escapeHTML(value)}</textarea></label>
      <div class="cue-ve-code-actions">
        <button type="button" class="cue-ve-button" data-ve-action="save-code">保存代码</button>
        <button type="button" class="cue-ve-button cue-ve-button-secondary" data-ve-copy-target="#cue-ve-code-editor">复制当前 CSS 代码</button>
        <button type="button" class="cue-ve-button cue-ve-button-secondary" data-ve-action="copy-full-css">复制完整 CSS（含署名）</button>
        <button type="button" class="cue-ve-button cue-ve-button-secondary" data-ve-action="refresh-code-preview">更新真实预览</button>
        <button type="button" class="cue-ve-button cue-ve-button-secondary" data-ve-action="show-temp-stage">打开临时展示台</button>
        <button type="button" class="cue-ve-button" data-ve-action="download-css">导出完整 CSS 到本地</button>
        <button type="button" class="cue-ve-button cue-ve-button-secondary" data-ve-action="import-css">从本地导入 CSS</button>
      </div>
      <p class="cue-ve-code-warning">全局 CSS 仅能通过本地文件导入 / 导出；不会写入或修改酒馆的 #customCSS。退出工作台会清理 CSS 临时预览。</p>
      ${renderCodeDraftActions()}
      <details class="cue-ve-generated-code"><summary>查看由配方和属性生成的 CSS（${savedCss.length.toLocaleString()} 字）</summary><p>这部分由“配方与属性”里的全局变量、配方和属性设置生成；你的手写 CSS 会排在它后面，适合覆盖前面的默认规则。</p><textarea rows="9" readonly spellcheck="false" data-ve="generated-css">${escapeHTML(savedCss)}</textarea><button type="button" class="cue-ve-button cue-ve-button-secondary" data-ve-copy-target="[data-ve='generated-css']">复制生成的 CSS</button></details>
      <details class="cue-ve-css-tools"><summary>CSS 查找与声明插入（可选）</summary><p>在生成代码和手写 CSS 中查找选择器、属性或片段，再把一条声明插入到手写 CSS。</p><label class="cue-ve-field">查找 CSS<input type="search" data-ve-css-search value="${escapeHTML(cssSearchQuery)}" placeholder="例如：border-radius、#top-settings-holder"></label><button type="button" class="cue-ve-button cue-ve-button-secondary" data-ve-action="find-css-next">查找下一处</button><output data-ve="css-search-result" aria-live="polite">输入关键词后点“查找下一处”。</output><label class="cue-ve-field">要插入到哪个选择器<input type="text" data-ve-css-selector value="${escapeHTML(cssInsertSelector)}" placeholder="也可以使用当前点选区域"></label><button type="button" class="cue-ve-button cue-ve-button-secondary" data-ve-action="use-selected-selector">使用当前选中区域</button><div class="cue-ve-css-insert-fields"><label class="cue-ve-field">CSS 属性名<input type="text" data-ve-css-property value="${escapeHTML(cssInsertProperty)}" placeholder="例如：border-radius"></label><label class="cue-ve-field">属性值<input type="text" data-ve-css-value value="${escapeHTML(cssInsertValue)}" placeholder="例如：16px"></label></div><button type="button" class="cue-ve-button" data-ve-action="insert-css-declaration">插入到手写 CSS</button></details>
      <button type="button" class="cue-ve-button cue-ve-button-secondary" data-ve-action="import-project">导入可编辑作品包</button>
    </div>`;
    refreshCssSearchSummary();
  }

  function renderInspector() {
    root?.querySelector('[data-ve="inspector"]')?.classList.toggle('is-wish', activeTab === 'assistant');
    root?.querySelectorAll('[data-ve-tab]').forEach((button) => {
      const active = button.dataset.veTab === activeTab;
      button.setAttribute('aria-selected', String(active));
      button.classList.toggle('is-active', active);
    });
    if (activeTab === 'assistant') renderAssistant();
    else if (activeTab === 'code') renderCode();
    else if (activeTab === 'plugins') renderPlugins();
    else if (activeTab === 'work') renderCreatorInfo();
    else renderPropertyInspector();
    syncMobileNavigation();
    syncStageUI();
  }

  function renderAll() {
    if (!root) return;
    const current = project();
    syncWorkspaceState();
    root.querySelector('[data-ve-field="projectName"]').value = current.name;
    root.querySelectorAll('[data-ve-device]').forEach((button) => {
      button.classList.toggle('is-active', button.dataset.veDevice === current.device);
      button.setAttribute('aria-pressed', String(button.dataset.veDevice === current.device));
    });
    renderComponentList();
    renderDecorationList();
    renderTargetCatalog();
    root.querySelector('[data-ve="preview-target-label"]').textContent = selectedDecoration()?.name || selectedComponent()?.name || '点选画布里的内容开始编辑';
    renderInspector();
    syncStageUI();
    updatePreview();
  }

  function selectDecoration(decorationId) {
    const current = project();
    if (!current.decorations.some((item) => item.id === decorationId)) return;
    current.selectedDecorationId = decorationId;
    current.selectedId = '';
    pendingSuggestion = null;
    activeTab = 'properties';
    focusEditorForSelection();
    save();
    renderAll();
  }

  function createDecoration(asset, name = '') {
    if (!asset?.id) throw new Error('图源没有成功保存到素材库。');
    const current = project();
    if (current.decorations.length >= MAX_DECORATIONS) throw new Error(`一个作品最多添加 ${MAX_DECORATIONS} 张自由贴图。`);
    const decoration = normalizeDecoration({
      id: makeId(), name: name || asset.name || '新贴图', imageAssetId: asset.id,
      x: 8 + (current.decorations.length % 4) * 5, y: 12 + (current.decorations.length % 4) * 6, width: 32, opacity: 100,
    }, current.decorations.length);
    current.decorations.push(decoration);
    current.selectedId = '';
    current.selectedDecorationId = decoration.id;
    activeTab = 'properties';
    focusEditorForSelection();
    save();
    renderAll();
    setStatus(`“${decoration.name}”已放进画布；可继续调位置、大小、透明度，并导出为作品包。`);
  }

  async function addDecorationFromFile(file) {
    if (!file) return;
    if (typeof addImageFromFile !== 'function') { setStatus('本地素材库暂不可用；请先回到扩展设置导入图源。', true); return; }
    try {
      const asset = await addImageFromFile(file);
      createDecoration(asset, file.name || asset.name);
    } catch (error) { setStatus(error?.message || '图片导入失败。', true); }
  }

  async function addDecorationFromUrl() {
    const input = root?.querySelector('[data-ve-field="decoration-url"]');
    const url = String(input?.value || '').trim();
    if (!url) { setStatus('先粘贴可直接打开图片的 HTTPS 直链。', true); return; }
    if (typeof addImageFromUrl !== 'function') { setStatus('当前客户端的在线图源导入暂不可用。', true); return; }
    try {
      const asset = await addImageFromUrl(url, '在线自由贴图');
      if (input) input.value = '';
      createDecoration(asset, asset.name || '在线自由贴图');
    } catch (error) { setStatus(error?.message || '在线图源导入失败。', true); }
  }

  function removeDecoration(decorationId) {
    const current = project();
    const index = current.decorations.findIndex((item) => item.id === decorationId);
    if (index < 0) return;
    current.decorations.splice(index, 1);
    if (current.selectedDecorationId === decorationId) current.selectedDecorationId = '';
    save();
    renderAll();
    setStatus('这张贴图已从作品移除；素材库中的原图保留。');
  }

  function moveDecoration(decorationId, direction) {
    const current = project();
    const index = current.decorations.findIndex((item) => item.id === decorationId);
    const nextIndex = index + (direction === 'up' ? -1 : 1);
    if (index < 0 || nextIndex < 0 || nextIndex >= current.decorations.length) return;
    [current.decorations[index], current.decorations[nextIndex]] = [current.decorations[nextIndex], current.decorations[index]];
    save();
    renderAll();
    setStatus('图层叠放顺序已调整，并同步更新 CSS。');
  }

  function updateDecoration(key, rawValue) {
    const current = project();
    const decoration = current.decorations.find((item) => item.id === current.selectedDecorationId);
    if (!decoration || !['name', 'imageAssetId', 'x', 'y', 'width', 'opacity'].includes(key)) return;
    const next = normalizeDecoration({ ...decoration, [key]: rawValue }, current.decorations.indexOf(decoration));
    Object.assign(decoration, next);
    save();
    const output = root?.querySelector(`[data-ve-decoration-output="${key}"]`);
    if (output) output.textContent = `${decoration[key]}${['x', 'y', 'width', 'opacity'].includes(key) ? '%' : ''}`;
    if (key === 'imageAssetId') renderInspector();
    renderDecorationList();
    const label = root?.querySelector('[data-ve="preview-target-label"]');
    if (label) label.textContent = decoration.name;
    updatePreview();
    if (activeTab === 'code') renderCode();
  }

  function setPlacementMode(mode) {
    const component = selectedComponent();
    if (!component) return;
    const state = normalizePropertyState(component.cssProperties);
    const set = (key, value, enabled) => { state[key].value = value; state[key].enabled = enabled; };
    if (mode === 'fixed') {
      set('position', 'fixed', true); set('top', '12vh', true); set('left', '12vw', true);
      set('width', '40vw', true); set('z-index', 20, true);
      set('right', 'auto', false); set('bottom', 'auto', false);
    } else {
      for (const key of ['position', 'top', 'left', 'width', 'z-index', 'right', 'bottom']) set(key, key === 'position' ? 'static' : PROPERTY_DEFINITIONS[key]?.value ?? '', false);
    }
    component.cssProperties = state;
    pendingSuggestion = null;
    save(); renderAll();
    setStatus(mode === 'fixed' ? '已切换为自由定位；用下面的滑杆调整屏幕位置和区域宽度。' : '已恢复酒馆原排版；定位声明已从生成规则关闭。');
  }

  function updatePlacementRange(key, rawValue) {
    const units = { left: 'vw', top: 'vh', width: 'vw' };
    const value = Math.round(Number(rawValue));
    if (!Number.isFinite(value)) return;
    updateSelectedProperty(key, 'value', units[key] ? `${value}${units[key]}` : value);
    const output = root?.querySelector(`[data-ve-placement-output="${key}"]`);
    if (output) output.textContent = `${value}${units[key] ? '%' : ''}`;
  }

  function selectComponent(componentId) {
    const current = project();
    const component = current.components.find((item) => item.id === componentId);
    if (!component) return;
    if (pendingSuggestion?.componentId !== componentId) pendingSuggestion = null;
    current.selectedId = componentId;
    current.selectedDecorationId = '';
    save();
    renderAll();
    focusPreviewForSelection();
    highlightComponent(component);
  }

  function updateComponentSetting(key, value) {
    const component = selectedComponent();
    if (!component) return;
    if (key === 'scope') {
      if (!['all', 'same-message', 'current'].includes(value)) return;
      if (value === 'same-message' && !safeSelector(component.sameRoleSelector)) { setStatus('先在真实页面的消息区域点选，才能按同类消息应用。', true); return; }
      if (value === 'current' && !safeSelector(component.currentElementSelector)) { setStatus('先在真实页面点选一个具体元素，才能只改这一处。', true); return; }
      component.scope = value;
    } else if (key === 'pseudoElement') {
      if (!['element', 'before', 'after'].includes(value)) return;
      component.pseudoElement = value;
    } else return;
    pendingSuggestion = null;
    save();
    renderAll();
    setStatus(key === 'scope' ? '作用范围已更新，生成 CSS 与临时预览同步刷新。' : '编辑对象已更新，生成 CSS 与临时预览同步刷新。');
  }

  function addTarget(targetId, selection = null) {
    const requestedTargetId = String(targetId || '');
    const target = TARGET_BY_ID.get(requestedTargetId);
    const selectorOverride = safeSelector(selection?.selector) || safeSelector(target?.selector);
    if (!selectorOverride) return;
    const currentElementSelector = safeSelector(selection?.liveSelector);
    const sameRoleSelector = safeSelector(selection?.sameRoleSelector);
    const current = project();
    const existing = current.components.find((item) => (target ? item.targetId === target.id : !TARGET_BY_ID.has(String(item.targetId || '')))
      && componentBaseSelector(item) === selectorOverride
      && safeSelector(item.currentElementSelector) === currentElementSelector);
    if (existing) {
      selectComponent(existing.id);
      setStatus(`“${existing.name}”已经在项目中，已选中并在真实预览里高亮它。`);
      return;
    }
    if (current.components.length >= MAX_COMPONENTS) {
      setStatus(`一个项目最多添加 ${MAX_COMPONENTS} 项。`, true);
      return;
    }
    const lastPriority = current.components.reduce((highest, item) => Math.max(highest, Number(item.priority) || 0), -10);
    const safeTargetId = target?.id || `live-${makeId()}`;
    const componentName = String(target?.label || `页面点选元素 ${current.components.length + 1}`).split(/[，。；]/)[0].slice(0, 80);
    const component = {
      id: makeId(), targetId: safeTargetId, name: componentName,
      nodeLabel: String(selection?.nodeLabel || '').slice(0, 100),
      priority: lastPriority + 10, style: targetDefaults(safeTargetId),
      selectorOverride, currentElementSelector, sameRoleSelector,
      sameRoleLabel: ['同类用户消息', '同类角色消息'].includes(selection?.sameRoleLabel) ? selection.sameRoleLabel : '',
      scope: 'all', pseudoElement: 'element',
      cssProperties: defaultPropertyState(), customProperties: [], recipe: normalizeRecipe(), ...defaultImageSettings(safeTargetId),
    };
    current.components.push(component);
    current.selectedId = component.id;
    current.selectedDecorationId = '';
    save();
    renderAll();
    focusPreviewForSelection();
    const highlighted = highlightComponent(component);
    setStatus(`已添加“${component.name}”；${highlighted?.message || `右侧可编辑 ${PROPERTY_COUNT} 项属性，改动会实时生成 CSS。`}`);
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

  function updateCreatorField(key, rawValue) {
    const current = project();
    const creator = normalizeCreator(current.creator);
    if (!['author', 'description', 'tags', 'shareNote', 'coverAssetId'].includes(key)) return;
    if (key === 'tags') creator.tags = normalizeCreator({ tags: String(rawValue || '').split(/[,，#\n]+/) }).tags;
    else creator[key] = String(rawValue || '').slice(0, key === 'description' ? 800 : key === 'shareNote' ? 500 : key === 'coverAssetId' ? 100 : 80);
    current.creator = normalizeCreator(creator);
    save();
    if (key === 'coverAssetId') renderCreatorInfo();
    const heading = root?.querySelector('.cue-ve-work-card h2');
    if (heading) heading.textContent = current.name;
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

  function updateSelectedProperty(key, field, rawValue) {
    const component = selectedComponent();
    if (!component || !PROPERTY_DEFINITIONS[key]) return;
    const editingDraft = pendingSuggestion?.componentId === component.id;
    const nextProperties = normalizePropertyState(editingDraft ? pendingSuggestion.cssProperties : component.cssProperties);
    const state = nextProperties[key];
    if (field === 'value') state.value = rawValue;
    else if (field === 'enabled') state.enabled = rawValue === true;
    else if (field === 'important') state.important = rawValue === true;
    if (editingDraft) pendingSuggestion.cssProperties = nextProperties;
    else { component.cssProperties = nextProperties; save(); }
    if (field === 'value') {
      const output = root?.querySelector(`[data-ve-property-output="${key}"]`);
      if (output) output.textContent = `${rawValue}${PROPERTY_DEFINITIONS[key].type === 'range' ? '%' : ''}`;
    }
    if (field !== 'value') renderInspector();
    renderComponentList();
    updatePreview();
    if (activeTab === 'code') renderCode();
    if (editingDraft) setStatus('预览草稿已调整；点击“接受并保存”后才会写入项目。');
  }

  function updateCustomProperty(index, field, value) {
    const component = selectedComponent();
    if (!component) return;
    component.customProperties = normalizeCustomProperties(component.customProperties);
    if (!component.customProperties[index]) return;
    if (field === 'enabled' || field === 'important') component.customProperties[index][field] = value === true;
    else component.customProperties[index][field] = String(value || '').slice(0, field === 'property' ? 80 : 1200);
    save();
    updatePreview();
    if (activeTab === 'code') renderCode();
  }

  function updateSelectedPriority(rawValue) {
    const component = selectedComponent();
    if (!component) return;
    component.priority = normalizePriority(rawValue, component.priority);
    const input = root?.querySelector('[data-ve-rule-priority]');
    if (input) input.value = String(component.priority);
    save();
    renderComponentList();
    updatePreview();
    if (activeTab === 'code') renderCode();
  }

  function addCustomProperty() {
    const component = selectedComponent();
    if (!component) return;
    component.customProperties = normalizeCustomProperties(component.customProperties);
    if (component.customProperties.length >= 80) { setStatus('每个区域最多添加 80 条自定义声明。', true); return; }
    component.customProperties.push({ property: 'background-color', value: '#ffffff', enabled: false, important: false });
    save();
    renderInspector();
    setStatus('已添加一条自定义声明；填写属性名和值后再勾选“写入”。');
  }

  function removeCustomProperty(index) {
    const component = selectedComponent();
    if (!component) return;
    component.customProperties = normalizeCustomProperties(component.customProperties);
    if (!Number.isInteger(index) || index < 0 || index >= component.customProperties.length) return;
    component.customProperties.splice(index, 1);
    save();
    renderInspector();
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
    component.cssProperties = normalizePropertyState(pendingSuggestion.cssProperties);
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
    if (key !== 'customCss') return;
    const current = project();
    if (key === 'customCss') current.customCss = String(value || '').slice(0, MAX_CUSTOM_CSS);
    save();
    if (key === 'customCss') updatePreview();
    setStatus('CSS 已保存到本设备项目。');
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

  async function portableImageData() {
    const current = project();
    const usedIds = [...new Set([
      ...current.components.map((item) => item.imageAssetId),
      ...current.decorations.map((item) => item.imageAssetId),
      normalizeCreator(current.creator).coverAssetId,
    ].filter(Boolean))];
    const assets = [];
    const sources = new Map();
    let totalBytes = 0;
    for (const assetId of usedIds) {
      const asset = imageAssetFor(assetId);
      const portable = await portableAssetRecord(asset, readBlobAsDataUrl);
      totalBytes += portable.bytes;
      if (totalBytes > MAX_PROJECT_ASSET_BYTES) throw new Error('本地图片总大小超过 40 MB；请先压缩或减少本项目使用的图片，再导出。');
      assets.push(portable.record);
      sources.set(asset.id, portable.source);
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
        creator: creatorForShare(current.creator),
        components: current.components.map((component) => ({ ...component, style: normalizeStyle(component.style), recipe: normalizeRecipe(component.recipe), ...normalizeImageSettings(component, component.targetId) })),
        decorations: current.decorations.map(normalizeDecoration),
        assets: portable.assets,
        themeVars: normalizeThemeVars(current.themeVars),
        customCss: current.customCss,
        wishBox: normalizeWishBox(current.wishBox),
        plugins: normalizePlugins(current.plugins),
        sharedMemory: normalizeSharedMemory(current.sharedMemory),
        exportedCss: fullCss({ imageSources: portable.sources, includeWishes: true }),
      },
    };
    downloadFile(`${safeFilename(current.name)}.stwork.json`, JSON.stringify(data, null, 2), 'application/json;charset=utf-8');
    setStatus('可分享作品包已导出；图源、页面位置、许愿收藏柜、插件、共享记忆、创作者资料和项目设置已打包，不含 API Key、AI 对话或酒馆私人数据。');
  }

  async function exportCss() {
    try {
      const portable = await portableImageData();
      const css = fullCss({ imageSources: portable.sources, includeWishes: true });
      downloadFile(`${safeFilename(project().name)}.css`, css, 'text/css;charset=utf-8');
      setStatus(`CSS 已导出（${css.length.toLocaleString()} 字，含许愿收藏柜）；第一行是固定作者署名，本地图源已转换为可携带的数据地址。`);
    } catch (error) { setStatus(error?.message || 'CSS 导出失败。', true); }
  }

  function readPluginEditorValues() {
    const base = pluginEditing || { id: '', name: '', type: 'js', description: '', code: '', config: '{}' };
    const fields = {};
    root?.querySelectorAll('[data-ve-plugin-editor]').forEach((field) => {
      fields[field.dataset.vePluginEditor] = field.value;
    });
    const type = ['js', 'json', 'css'].includes(fields.type ?? base.type) ? (fields.type ?? base.type) : 'js';
    return {
      id: base.id || '',
      name: String(fields.name ?? base.name ?? '').trim().slice(0, 60),
      type,
      description: String(fields.description ?? base.description ?? '').trim().slice(0, 240),
      code: String(fields.code ?? base.code ?? ''),
      config: String(fields.config ?? base.config ?? '{}'),
    };
  }
  function validatePluginEditorDraft(values) {
    if (!values.name) return { ok: false, error: '请先给插件起一个名字。' };
    if (!values.code.trim()) return { ok: false, error: '插件代码不能为空。' };
    let config = {};
    const configText = String(values.config || '').trim();
    if (configText) {
      try {
        const parsed = JSON.parse(configText);
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return { ok: false, error: '配置 JSON 需要是一个对象，例如 {"accent":"#ffb347"}。' };
        config = parsed;
      } catch { return { ok: false, error: '配置 JSON 格式不对，请检查引号、逗号和括号。' }; }
    }
    const checked = validatePluginInput(`plugin.${values.type}`, values.code);
    if (!checked.ok) return checked;
    return {
      ok: true,
      name: values.name,
      type: checked.type,
      description: values.description,
      code: values.code.trim(),
      config: normalizePluginConfig({ ...checked.config, ...config }),
    };
  }
  function savePluginEditor() {
    const values = readPluginEditorValues();
    const checked = validatePluginEditorDraft(values);
    if (!checked.ok) {
      pluginEditing = { ...values };
      pluginPageNotice = checked.error;
      renderInspector();
      setStatus(checked.error, true);
      return;
    }
    const current = project();
    const existingIndex = values.id ? current.plugins.findIndex((item) => item.id === values.id) : -1;
    const existing = existingIndex >= 0 ? current.plugins[existingIndex] : null;
    if (!existing && current.plugins.length >= MAX_PLUGINS) {
      const message = `一个作品最多保存 ${MAX_PLUGINS} 个插件，请先删除不用的插件。`;
      pluginPageNotice = message;
      renderInspector();
      setStatus(message, true);
      return;
    }
    const saved = normalizePlugin({
      id: existing?.id || makeId(), name: checked.name, type: checked.type, description: checked.description,
      code: checked.code, config: checked.config, enabled: existing ? existing.enabled : true, createdAt: existing?.createdAt || Date.now(),
    }, existingIndex >= 0 ? existingIndex : 0);
    if (existingIndex >= 0) current.plugins[existingIndex] = saved;
    else current.plugins.unshift(saved);
    current.plugins = normalizePlugins(current.plugins);
    pluginEditing = null;
    pendingPluginDraft = null;
    previewPlugin = null;
    pluginPageNotice = `已保存插件「${saved.name}」（${pluginTypeLabel(saved.type)}）；它只在当前工作台预览里临时生效，退出后会清理。`;
    save();
    renderAll();
    updatePreview();
    setStatus(`插件「${saved.name}」已保存到作品；停用、删除或退出工作台会清理它的效果。`);
  }
  function tryPluginEditor() {
    const values = readPluginEditorValues();
    const checked = validatePluginEditorDraft(values);
    if (!checked.ok) {
      pluginEditing = { ...values };
      pluginPageNotice = checked.error;
      renderInspector();
      setStatus(checked.error, true);
      return;
    }
    pluginEditing = { ...values };
    pendingPluginDraft = null;
    previewPlugin = normalizePlugin({
      id: `preview-${values.id || 'new'}`, name: checked.name, type: checked.type, description: checked.description,
      code: checked.code, config: checked.config, enabled: true, createdAt: Date.now(),
    }, 0);
    pluginPageNotice = `正在试运行插件「${checked.name}」：只临时作用在预览里，还没有保存；满意后点“保存插件”。`;
    updatePreview();
    renderInspector();
    setStatus(`正在试运行插件「${checked.name}」；它还没有加入插件列表，停用或退出会清理。`);
  }
  async function importPluginFile(file) {
    if (!file) return;
    if (file.size > MAX_PLUGIN_CODE * 2 + 20000) {
      const message = '插件文件太大，无法作为插件导入。';
      pluginPageNotice = message;
      activeTab = 'plugins';
      renderAll();
      setStatus(message, true);
      return;
    }
    try {
      const text = await file.text();
      const checked = validatePluginInput(file.name || '', text);
      if (!checked.ok) {
        pluginPageNotice = checked.error;
        activeTab = 'plugins';
        if (workbenchMode() === 'mobile') mobileView = 'edit';
        renderAll();
        setStatus(checked.error, true);
        return;
      }
      const current = project();
      if (current.plugins.length >= MAX_PLUGINS) {
        const message = `一个作品最多保存 ${MAX_PLUGINS} 个插件，请先删除不用的插件。`;
        pluginPageNotice = message;
        renderAll();
        setStatus(message, true);
        return;
      }
      const plugin = normalizePlugin({
        name: checked.name, type: checked.type, code: checked.code, config: checked.config,
        description: '从本地文件导入', enabled: true,
      }, current.plugins.length);
      current.plugins.unshift(plugin);
      current.plugins = normalizePlugins(current.plugins);
      pluginPageNotice = `已导入插件「${plugin.name}」（${pluginTypeLabel(plugin.type)}）。它已启用，只在当前工作台预览里临时生效。`;
      activeTab = 'plugins';
      if (workbenchMode() === 'mobile') mobileView = 'edit';
      save();
      renderAll();
      updatePreview();
      setStatus(`已导入并启用插件「${plugin.name}」；它只在当前工作台预览里临时生效，不写酒馆文件。`);
    } catch (error) {
      const message = String(error?.message || '无法读取这个插件文件。').slice(0, 240);
      pluginPageNotice = message;
      activeTab = 'plugins';
      renderAll();
      setStatus(message, true);
    }
  }
  function exportPluginById(pluginId) {
    const plugin = normalizePlugins(project().plugins).find((item) => item.id === String(pluginId || ''));
    if (!plugin) { setStatus('这个插件已经不在插件列表里了。', true); return; }
    const descriptor = pluginExportDescriptor(plugin);
    downloadFile(descriptor.filename, descriptor.content, descriptor.mime);
    pluginPageNotice = `已导出插件「${plugin.name}」为 ${descriptor.filename}；导出内容不含酒馆私人数据。`;
    renderInspector();
    setStatus(`插件「${plugin.name}」已导出为 ${descriptor.filename}。`);
  }
  async function importCodeFile(file, key = 'customCss') {
    if (!file) return;
    if (key !== 'customCss') return;
    const expectedExtension = /\.css$/i;
    const expectedMime = /^(text\/css|application\/octet-stream)$/i;
    if (!expectedExtension.test(file.name || '') && !expectedMime.test(file.type || '')) {
      setStatus('请选择有效的 CSS 文件。', true);
      return;
    }
    if (file.size > MAX_CUSTOM_CSS) {
      setStatus('文件超过当前项目的 CSS 保存上限。', true);
      return;
    }
    try {
      const text = await file.text();
      pendingCodeDraft = null;
      setCode('customCss', text);
      activeTab = 'code';
      renderInspector();
      setStatus('CSS 文件已导入到工作台 CSS 代码区并保存到当前项目，中央真实预览已即时更新。');
    } catch (error) {
      setStatus(error?.message || '无法读取该代码文件。', true);
    }
  }

  async function importProject(file) {
    if (!file) return;
    if (file.size > 60_000_000) { setStatus('项目文件不能超过 60 MB。', true); return; }
    try {
      const parsed = JSON.parse(await file.text());
      if (parsed?.format !== 'cue-visual-style-project' || ![1, 2, 3, 4, 5, PROJECT_VERSION].includes(parsed?.version) || !parsed.project || typeof parsed.project !== 'object') {
        throw new Error('这不是支持的美化项目 JSON 文件。');
      }
      const incoming = parsed.project;
      const components = Array.isArray(incoming.components) ? incoming.components : [];
      const decorations = Array.isArray(incoming.decorations) ? incoming.decorations : [];
      if (components.length > MAX_COMPONENTS) throw new Error(`项目最多可包含 ${MAX_COMPONENTS} 项。`);
      if (decorations.length > MAX_DECORATIONS) throw new Error(`作品最多可包含 ${MAX_DECORATIONS} 张自由贴图。`);
      const importedAssetIds = new Map();
      const incomingAssets = Array.isArray(incoming.assets) ? incoming.assets : [];
      if (incomingAssets.length > MAX_COMPONENTS + MAX_DECORATIONS + 1) throw new Error('项目里的图源数量过多。');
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
      const checkedComponents = components.map((item, index) => {
        if (!item || typeof item !== 'object' || Array.isArray(item)) throw new Error('项目里包含无法识别的页面区域。');
        const catalogTarget = TARGET_BY_ID.get(String(item.targetId || ''));
        const selectorOverride = safeSelector(item.selectorOverride) || safeSelector(catalogTarget?.selector);
        if (!selectorOverride) throw new Error('项目里的自定义页面目标缺少安全有效的 CSS 选择器。');
        const targetId = catalogTarget?.id || `live-${makeId()}`;
        const currentElementSelector = safeSelector(item.currentElementSelector);
        const sameRoleSelector = safeSelector(item.sameRoleSelector);
        const requestedScope = ['all', 'same-message', 'current'].includes(item.scope) ? item.scope : 'all';
        const scope = requestedScope === 'same-message' && !sameRoleSelector || requestedScope === 'current' && !currentElementSelector ? 'all' : requestedScope;
        const oldAssetId = String(item.imageAssetId || '');
        const imageAssetId = importedAssetIds.get(oldAssetId) || (availableIds.has(oldAssetId) ? oldAssetId : '');
        const style = normalizeStyle(item.style);
        const cssProperties = item.cssProperties && typeof item.cssProperties === 'object' && !Array.isArray(item.cssProperties)
          ? normalizePropertyState(item.cssProperties)
          : cssPropertiesFromLegacyStyle(style);
        return {
          id: makeId(), targetId, name: String(item.name || catalogTarget?.label || '导入的页面元素').slice(0, 80),
          priority: normalizePriority(item.priority, index * 10), style, cssProperties,
          selectorOverride, currentElementSelector, sameRoleSelector,
          sameRoleLabel: ['同类用户消息', '同类角色消息'].includes(item.sameRoleLabel) ? item.sameRoleLabel : '',
          scope, pseudoElement: ['element', 'before', 'after'].includes(item.pseudoElement) ? item.pseudoElement : 'element',
          customProperties: normalizeCustomProperties(item.customProperties),
          recipe: normalizeRecipe(item.recipe),
          ...normalizeImageSettings({ ...item, imageAssetId }, targetId),
        };
      });
      const checkedDecorations = decorations.map((item, index) => {
        if (!item || typeof item !== 'object') throw new Error('项目里有无法识别的自由贴图。');
        const oldAssetId = String(item.imageAssetId || '');
        const imageAssetId = importedAssetIds.get(oldAssetId) || (availableIds.has(oldAssetId) ? oldAssetId : '');
        if (!imageAssetId) throw new Error('作品中的自由贴图缺少图源；请重新导入包含素材的作品包。');
        return normalizeDecoration({ ...item, imageAssetId }, index);
      });
      const current = project();
      current.id = String(incoming.id || current.id).replace(/[^\w-]/g, '').slice(0, 80) || current.id;
      current.name = String(incoming.name || '导入的美化项目').slice(0, 80);
      current.device = ['mobile', 'tablet', 'desktop'].includes(incoming.device) ? incoming.device : 'mobile';
      current.components = checkedComponents;
      current.decorations = checkedDecorations;
      const creator = normalizeCreator(incoming.creator);
      creator.coverAssetId = importedAssetIds.get(creator.coverAssetId) || (availableIds.has(creator.coverAssetId) ? creator.coverAssetId : '');
      current.creator = creator;
      current.selectedDecorationId = '';
      current.selectedId = checkedComponents[0]?.id || '';
      current.customCss = String(incoming.customCss || '').slice(0, MAX_CUSTOM_CSS);
      current.wishBox = normalizeWishBox(incoming.wishBox);
      current.plugins = normalizePlugins(incoming.plugins);
      current.sharedMemory = normalizeSharedMemory(incoming.sharedMemory);
      current.wishChat = normalizeChatTurns(incoming.wishChat, MAX_CHAT_TURNS);
      current.pluginChat = normalizeChatTurns(incoming.pluginChat, MAX_PLUGIN_CHAT_TURNS);
      chatTurns = current.wishChat.slice();
      pluginChatTurns = current.pluginChat.slice();
      // 旧作品包可能带有 customJs；酒馆用户侧只有 CSS，这里容错忽略，不保留也不报错。
      delete current.customJs;
      current.themeVars = normalizeThemeVars(incoming.themeVars);
      pendingSuggestion = null;
      pendingCodeDraft = null;
      pendingPluginDraft = null;
      previewPlugin = null;
      pluginEditing = null;
      tempStageCss = '';
      tempStageMeta = { name: '', summary: '', prompt: '', source: '' };
      stageMode = 'real';
      wishEdit = null;
      save();
      renderAll();
      setStatus(`作品已导入并保存：${checkedComponents.length} 个页面位置、${checkedDecorations.length} 张自由贴图、${current.wishBox.items.length} 项许愿收藏、${current.plugins.length} 个插件；不会自动修改酒馆样式。`);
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

  function staleRequestError() {
    const error = new Error('请求已取消。');
    error.name = 'AbortError';
    error.stale = true;
    return error;
  }

  async function askAssistant(prompt, isStale = () => false) {
    const api = settings().visualEditorApi;
    if (!String(api.endpoint || '').trim()) throw new Error('请先填写 Chat Completions API 地址。');
    const endpoint = safeEndpoint(api.endpoint);
    if (!String(api.model || '').trim()) throw new Error('请先填写模型名称。');
    const component = selectedComponent();
    const current = project();
    const componentTarget = component ? TARGET_BY_ID.get(component.targetId) : null;
    const focusedTarget = aiTargetContext
      ? (TARGET_BY_ID.get(String(aiTargetContext.targetId || '')) || aiTargetContext)
      : null;
    const selected = component ? {
      name: component.name,
      pageArea: componentTarget?.label || '当前页面点选区域',
      serial: componentTarget?.serial || 0,
      serialLabel: componentTarget?.serialLabel || '',
      nodeLabel: component.nodeLabel || '',
      selector: componentSelector(component),
      actualElementSelector: component.currentElementSelector || '',
      scope: component.scope,
      pseudoElement: component.pseudoElement,
    } : focusedTarget ? {
      name: focusedTarget.label || '页面位置',
      pageArea: focusedTarget.label || '页面位置',
      serial: focusedTarget.serial || 0,
      serialLabel: focusedTarget.serialLabel || '',
      selector: focusedTarget.selector || '',
      scope: 'all',
      pseudoElement: 'element',
    } : null;
    const previewDoc = typeof sitePreview?.getDocument === 'function' ? sitePreview.getDocument() : null;
    // 只读取真实预览文档；预览未就绪时明确返回空列表，绝不回退到主酒馆页面，避免上下文自相矛盾。
    const visibleAreas = previewDoc ? [
      ['聊天区域', '#chat'], ['角色列表', '#rm_print'], ['世界书面板', '#WorldInfo'],
      ['扩展设置', '#extensions_settings2'], ['设置面板', '#power_user_block'],
      ['输入区域', '#send_form'], ['顶部栏', '#top-bar'],
    ].filter(([, selector]) => {
      const element = previewDoc.querySelector(selector);
      return !!element && element.getClientRects().length > 0;
    }).map(([label]) => label) : [];
    const context = {
      request: prompt,
      workbench: {
        projectName: current.name,
        sillyTavernVersion: hostVersion(),
        deviceLayout: workbenchMode(),
        viewport: { width: Math.round(viewportWidth()), height: Math.round(viewportHeight()) },
        previewViewport: typeof sitePreview?.getViewport === 'function' ? sitePreview.getViewport() : null,
        previewReady: !!previewDoc,
        previewPage: previewDoc ? '工作台预览区里同源加载的真实 SillyTavern 页面' : '预览尚未加载完成（本次没有读取可见页面区域）',
        visiblePageAreas: visibleAreas,
        selected,
        focusedTarget: focusedTarget ? {
          serial: focusedTarget.serial || 0,
          serialLabel: focusedTarget.serialLabel || '',
          label: focusedTarget.label || '',
          selector: focusedTarget.selector || '',
        } : null,
      },
      code: { generatedCss: generateCss(), editableCss: codeValue('customCss') },
      references: searchTargets(TARGETS, prompt, 16).map((target) => ({
        label: target.label,
        serial: target.serial || 0,
        serialLabel: target.serialLabel || '',
        selector: target.selector,
        group: target.group,
        source: target.source === 'official-source' ? 'official-source' : 'curated',
        note: target.source === 'official-source' ? '官方源码静态候选，未在当前页面逐项实测' : '整理目录里的白话位置',
      })),
      cheatSheet: guideCheatSheet(),
      sharedMemory: sharedMemoryContext(),
      privacy: 'Only workbench code and DOM structure/selector context are provided; do not request or infer chat message text, character dialogue, account details, or unrelated page content.',
    };
    const systemPrompt = `你是 SillyTavern 整站美化的“老师 + 代码搭档”，面向零基础新手，用简明中文回答，并结合本次工作台操作上下文。SillyTavern 的用户侧自定义只有 CSS（#customCSS），没有原生的用户 JS 输入；所以你的所有代码都只能是 CSS，不要生成 JavaScript。你的任务有两种：用户想学、或不知道从哪下手时，必须“先给模板再教改”：先给一套完整可复制的 CSS 模板（每行后面用 /* 白话 */ 注释说明在干什么），再教用户改颜色、换图改第几行、去哪看效果；用户要直接改代码时，再给出完整 CSS 草稿。
user JSON 里会提供：当前手写 CSS、配方与属性生成的 CSS、SillyTavern 版本、真实 DOM 选择器、selected（当前选中区域，含 serial / serialLabel 序号）、focusedTarget（用户点“问 AI”带来的目标，含序号、名称、选择器），以及 references（从本地目录检索到的候选类名，每项含 label / serialLabel / selector / group / source / note）、cheatSheet（美化组成小抄）和 sharedMemory（许愿台与插件工坊共享的用户偏好、已确认类名与项目上下文）。
规则：
1. 只能引用 references、用户现有代码或 selected 里真实出现过的选择器；不确定的类名不要编造，改为教用户在真实预览里点“点选页面区域”，再点“类名发到代码区”。不要假设不存在的页面、角色，不要要求读取聊天正文。
2. 先给模板再教改：reply 先说明改哪里（白话名 + 官方术语 + 选择器），再给教学步骤 steps（2～6 条，每条一句）。教学模板写进 template 字段：完整、可直接贴进“CSS 代码”的 CSS，每行属性后带 /* 白话 */ 注释；imageLine 写“换图改第几行”（例如“3”或“第 3 行”），imageHint 写怎么换图（本地图片导入会内嵌 data:image；网络图用 https 直链，不要 blob: 或本地路径），previewWhere 写去哪看效果（例如“中央真实预览的聊天区域”）。用户说“我想把聊天背景换成一张图但不会”时，直接给背景图模板、换图步骤和预览位置。
3. 序号（serialLabel，如 #123）只用来在界面里找位置和指路，绝不能写进 CSS 选择器、CSS 注释、模板代码或导出文件；reply 里提到某个区域时先写序号再写白话名和选择器，例如“#123「聊天气泡」（.mes_text）”。如果 selected 或 focusedTarget 有 serialLabel，回答必须引用这个序号。references 最多 6 条，只放本次真正用到的参考类名，格式 [{"label":"聊天气泡","serialLabel":"#123","selector":".mes_text","why":"一句话为什么用它"}]；没有就给空数组。
4. css 是给 CSS 编辑器的完整替换版本，不是片段：保留用户没有要求修改的部分、保留 :root 变量定义和未提及的容器 / 选择器，不删除已有规则；CSS 不要输出注释；纯答疑不改代码时省略 css 或给 null。三层流程必须讲对：你的 css 会先送到「临时展示台」单独试看（不写真实预览、不写 CSS 代码区），用户满意后点“放进许愿收藏柜”，再从许愿收藏柜点这一项才会送进 CSS 代码区并切回真实预览；真实预览始终等于 CSS 代码区 + 配方样式。name 是用户同意后放进许愿收藏柜时显示的 6～18 字白话名字（例如“磨砂玻璃聊天气泡”“深蓝金边顶栏”），要说清效果，不要写类名或英文。template 是教学模板，带逐行白话注释，只用于展示和送去临时展示台。不要返回 js 字段。
5. 视觉必须原创：参考只用于确认类名、DOM 兼容写法和避免 bug，不得照搬任何模板的视觉设计，不复制他人代码或素材。
6. 如果新要求和用户现有规则疑似冲突（例如同一属性两处不同值），先在 reply 里问清楚再改，不要擅自覆盖。
7. 讲美化时要覆盖这些层次并说明各自效果：:root 全局变量（字体 / 主色 / 背景图源 / 图床前缀）、图源与裁剪（url()、background-size cover/contain/auto、background-position、background-repeat、多层背景、伪元素装饰图、蒙版压暗、opacity、mix-blend-mode）、颜色、材质面（毛玻璃 / 哑光 / 金属 / 纸张 / 霓虹 / 皮革）、纹理与质感、圆角 / 胶囊 / 圆形 / 发光描边 / 阴影层次、滚动条、隐藏元素、字体与 @font-face、边距与位移 / 旋转 / 缩放、z-index 层级。
8. 层级必须讲准确：:root 就是 <html>，是整个页面最外层，不是把所有规则塞进去的大括号。普通 CSS 的花括号里只能写“属性: 值;”，不能直接嵌套子选择器；父子/祖孙关系写进选择器：空格表示里面任意一层后代（.mes .mes_text），> 表示紧挨着的下一层（.mes > .mes_block）。要明确告诉新手 .a .b 不等于 .a { .b { … } }；要改父容器请另写一条父容器规则，不要“塞进父级括号”。
9. 抄作业模板库每套都有自己的特点（例如模糊度、翻转、高度、特殊值调色、层级盖住/被盖住、毛玻璃、透明、纸面、凸起、凹陷、磨砂、渐变、图片位置、多层背景叠放顺序、3D、环形星光、按钮迁移、隐形可点、常见 bug 修法），同一类问题至少给两种解法（方案 A / 方案 B）。要提醒用户：抄作业先自己用左栏搜索、序号或预览点选找到真实类名，把选择器换成自己的；套用后没效果通常是没有绑定到真实存在的类名，或当前页面没有这个元素。
只返回严格 JSON：{"reply":"中文答复（可含换行）","summary":"代码草稿说明","name":"6~18字白话名（例如：磨砂玻璃聊天气泡）","template":"教学用完整 CSS 模板，每行带白话注释","imageLine":"换图改第几行","imageHint":"换图说明","previewWhere":"去哪看效果","css":"完整替换到 CSS 编辑器的代码，若不改 CSS 则省略或 null","steps":["给新手的步骤"],"references":[{"label":"白话名","serialLabel":"#123","selector":"CSS 选择器","why":"为什么用它"}]}。不要带 Markdown 围栏，只返回 JSON。`;
    const messages = [
      { role: 'system', content: systemPrompt },
      ...chatTurns.slice(0, -1).slice(-MAX_CHAT_TURNS).map((turn) => ({ role: turn.role, content: turn.text })),
      { role: 'user', content: JSON.stringify(context) },
    ];
    const controller = new AbortController();
    requestController = controller;
    const timeout = setTimeout(() => controller.abort(), 90000);
    const headers = { 'Content-Type': 'application/json' };
    if (apiKey) headers.Authorization = `Bearer ${apiKey}`;
    try {
      const response = await fetch(endpoint, { method: 'POST', headers, body: JSON.stringify({ model: String(api.model).trim(), messages, temperature: 0.2, max_tokens: 6000 }), signal: controller.signal, credentials: 'omit', referrerPolicy: 'no-referrer' });
      const bodyText = await response.text();
      if (isStale()) throw staleRequestError();
      if (!response.ok) throw new Error(bodyText.slice(0, 300) || `HTTP ${response.status}`);
      let payload;
      try { payload = JSON.parse(bodyText); } catch { throw new Error('API 返回的不是有效 JSON。'); }
      const content = payload?.choices?.[0]?.message?.content;
      if (typeof content !== 'string') throw new Error('API 回复中没有可读取的建议。');
      const draft = parseCodeDraft(content);
      if (isStale()) throw staleRequestError();
      if (draft.hasCss) {
        const previous = pendingCodeDraft;
        pendingCodeDraft = {
          hasCss: true,
          customCss: draft.css,
          summary: draft.summary,
          name: autoWishName(draft, prompt),
          prompt,
        };
        setTempStageCss(draft.css, {
          name: pendingCodeDraft.name, summary: draft.summary, prompt, source: 'ai',
        }, { activate: true, keepDraft: true });
        setStatus('许愿台已写好 CSS 草稿：已送到临时展示台单独试看，不写真实预览和 CSS 代码区；满意后点“放进许愿收藏柜”或丢弃。');
      } else {
        setStatus('代码助手已回复；没有产生或保存代码改动。');
      }
      const linkedReferences = (draft.references || []).map((ref) => {
        const target = findTargetBySelectorOrLabel(ref.selector);
        return target ? { ...ref, targetId: target.id, serial: target.serial || 0, serialLabel: target.serialLabel || '' } : ref;
      });
      chatTurns.push({ role: 'assistant', text: draft.reply, steps: draft.steps || [], references: linkedReferences, template: draft.template || '', imageLine: draft.imageLine || '', imageHint: draft.imageHint || '', previewWhere: draft.previewWhere || '', codeTitle: draft.template ? '教学模板（先看再改，不会覆盖已有代码）' : '' });
      chatTurns = chatTurns.slice(-MAX_CHAT_TURNS);
      return draft;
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
    pendingSuggestion = null;
    rememberFromPrompt(prompt);
    chatTurns.push({ role: 'user', text: prompt });
    chatTurns = chatTurns.slice(-MAX_CHAT_TURNS);
    input.value = '';
    const api = settings().visualEditorApi;
    const configured = !!(String(api.endpoint || '').trim() && String(api.model || '').trim());
    if (!configured) {
      const local = localTeachReply(prompt, TARGETS, 6, aiTargetContext);
      chatTurns.push({ role: 'assistant', text: local.reply, steps: local.steps, references: local.references, local: true, code: local.code || '', codeTitle: local.codeTitle || '', imageLine: local.imageLine || '', imageHint: local.imageHint || '', previewWhere: local.previewWhere || '' });
      chatTurns = chatTurns.slice(-MAX_CHAT_TURNS);
      isRequesting = false;
      if (activeTab === 'assistant') renderAssistant();
      setAssistantStatus('还没有配置 AI 服务：这次由工作台内置的本地目录和教程回答，没有生成或修改代码。填好 API 地址和模型名后，AI 才能直接写 CSS 草稿。');
      setStatus('本地教学助手已回复：给出参考类名和步骤；未连接 AI，代码没有改动。');
      return;
    }
    isRequesting = true;
    const seq = ++requestSeq;
    const stale = () => seq !== requestSeq || !root || isDestroyed;
    renderAssistant();
    try {
      await askAssistant(prompt, stale);
    } catch (error) {
      // 工作台已关闭或已开始新请求：丢弃这次结果，不把“请求已取消”写进对话，下次打开不会看到残留错误。
      if (stale()) return;
      const message = error?.name === 'AbortError' ? '请求超时或已取消。' : String(error?.message || error || 'AI 请求失败。').slice(0, 400);
      chatTurns.push({ role: 'assistant', text: `这次没能生成可预览的建议：${message}` });
      chatTurns = chatTurns.slice(-MAX_CHAT_TURNS);
      setStatus(message, true);
    } finally {
      if (stale()) return;
      isRequesting = false;
      if (root) {
        if (activeTab === 'assistant') renderAssistant();
        else if (pendingCodeDraft) renderInspector();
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

  function openSitePreview(startPicking = false, mode = 'fullscreen') {
    if (!root || isDestroyed) return;
    sitePreview.open({ startPicking, mode });
    sitePreview.refreshLayout();
  }

  function clearLongPress() {
    if (longPressTimer) window.clearTimeout(longPressTimer);
    longPressTimer = null;
    longPressStart = null;
    longPressTarget = null;
  }

  function applyChatWindowHeight(height) {
    const next = clampNumber(height, MIN_WISH_CHAT_HEIGHT, MAX_WISH_CHAT_HEIGHT, DEFAULT_WISH_CHAT_HEIGHT);
    const win = root?.querySelector('[data-ve-wish-window]');
    if (win) win.style.height = `${next}px`;
    return next;
  }

  function handlePointerDown(event) {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    const resizeHandle = event.target.closest?.('[data-ve-chat-resize]');
    if (resizeHandle) {
      const win = root?.querySelector('[data-ve-wish-window]');
      if (!win) return;
      event.preventDefault();
      const startHeight = project().wishBox.chatHeight || DEFAULT_WISH_CHAT_HEIGHT;
      chatResizeDrag = { pointerId: event.pointerId, startY: event.clientY, startHeight, lastHeight: startHeight, handle: resizeHandle };
      resizeHandle.classList.add('is-dragging');
      win.classList.add('is-resizing');
      try { resizeHandle.setPointerCapture(event.pointerId); } catch { /* 不支持指针捕获时仍可在窗口内拖动。 */ }
      return;
    }
    const itemTarget = event.target.closest?.('[data-ve-wish-item], [data-ve-archive-item]');
    if (!itemTarget) return;
    const type = itemTarget.hasAttribute('data-ve-wish-item') ? 'wish' : 'archive';
    const id = itemTarget.dataset.id || '';
    if (!id) return;
    clearLongPress();
    longPressStart = { x: event.clientX, y: event.clientY, pointerId: event.pointerId };
    longPressTarget = { type, id };
    longPressTimer = window.setTimeout(() => {
      longPressTimer = null;
      if (!longPressTarget) return;
      const target = longPressTarget;
      longPressTarget = null;
      longPressStart = null;
      suppressWishClickUntil = Date.now() + 900;
      modalState = { kind: target.type === 'wish' ? 'wish-actions' : 'archive-actions', id: target.id };
      renderModal();
      setStatus(target.type === 'wish' ? '长按许愿项：可以改名字或删除。' : '长按存档：可以改名字或删除存档。');
    }, 550);
  }

  function handlePointerMove(event) {
    if (chatResizeDrag) {
      if (event.pointerId !== chatResizeDrag.pointerId) return;
      event.preventDefault();
      chatResizeDrag.lastHeight = applyChatWindowHeight(chatResizeDrag.startHeight + (event.clientY - chatResizeDrag.startY));
      return;
    }
    if (!longPressTimer || !longPressStart || event.pointerId !== longPressStart.pointerId) return;
    if (Math.hypot(event.clientX - longPressStart.x, event.clientY - longPressStart.y) > 12) clearLongPress();
  }

  function handlePointerUp(event) {
    if (chatResizeDrag) {
      if (event.pointerId !== chatResizeDrag.pointerId) return;
      const drag = chatResizeDrag;
      chatResizeDrag = null;
      drag.handle.classList.remove('is-dragging');
      root?.querySelector('[data-ve-wish-window]')?.classList.remove('is-resizing');
      const current = project();
      const height = applyChatWindowHeight(drag.lastHeight ?? current.wishBox.chatHeight);
      current.wishBox.chatHeight = height;
      save();
      setStatus(`聊天窗口高度已调整为 ${height}px，并记在这个作品里。`);
      return;
    }
    clearLongPress();
  }

  function handleContextMenu(event) {
    const target = event.target.closest?.('[data-ve-wish-item], [data-ve-archive-item]');
    if (!target) return;
    event.preventDefault();
    if (Date.now() < suppressWishClickUntil) return;
    const type = target.hasAttribute('data-ve-wish-item') ? 'wish' : 'archive';
    const id = target.dataset.id || '';
    if (!id) return;
    clearLongPress();
    suppressWishClickUntil = Date.now() + 700;
    modalState = { kind: type === 'wish' ? 'wish-actions' : 'archive-actions', id };
    renderModal();
    setStatus(type === 'wish' ? '可以改名字或删除这个许愿项。' : '可以改名字或删除这份存档。');
  }

  function handleResizeKey(event) {
    const handle = event.target.closest?.('[data-ve-chat-resize]');
    if (!handle || !['ArrowUp', 'ArrowDown'].includes(event.key)) return;
    event.preventDefault();
    const current = project();
    const delta = event.key === 'ArrowDown' ? 40 : -40;
    const height = applyChatWindowHeight((current.wishBox.chatHeight || DEFAULT_WISH_CHAT_HEIGHT) + delta);
    current.wishBox.chatHeight = height;
    save();
    setStatus(`聊天窗口高度已调整为 ${height}px，并记在这个作品里。`);
  }

  function handleClick(event) {
    if (Date.now() < suppressWishClickUntil && event.target.matches?.('[data-ve-modal-backdrop]')) return;
    const copyButton = event.target.closest?.('[data-ve-copy], [data-ve-copy-target]');
    if (copyButton) { void copyFromButton(copyButton); return; }
    if (event.target.matches?.('[data-ve-modal-backdrop]')) { closeModal(); return; }
    const wishChip = event.target.closest('[data-ve-wish]');
    if (wishChip) {
      const input = root?.querySelector('#cue-ve-chat-input');
      if (input) { input.value = wishChip.dataset.veWish || ''; input.focus(); }
      return;
    }
    const stageButton = event.target.closest('[data-ve-stage]');
    if (stageButton) { setStageMode(stageButton.dataset.veStage); return; }
    const tabButton = event.target.closest('[data-ve-tab]');
    if (tabButton) { activeTab = tabButton.dataset.veTab; renderInspector(); return; }
    const mobileViewButton = event.target.closest('[data-ve-mobile-view]');
    if (mobileViewButton) { navigateMobileView(mobileViewButton.dataset.veMobileView); return; }
    const deviceButton = event.target.closest('[data-ve-device]');
    if (deviceButton) {
      // 设备按钮只切换预览 iframe 的逻辑视口；当前窗口的工作台排版（桌面/平板/手机）保持不变。
      project().device = deviceButton.dataset.veDevice;
      tabletPanelOpen = false;
      save(); renderAll();
      sitePreview?.refreshLayout?.();
      return;
    }
    const sourceButton = event.target.closest('[data-ve-source]');
    if (sourceButton) {
      catalogSource = ['all', 'visible', 'curated', 'official', 'class', 'id', 'rule', 'dependency'].includes(sourceButton.dataset.veSource) ? sourceButton.dataset.veSource : 'all';
      catalogPage = 1;
      renderTargetCatalog();
      return;
    }
    const button = event.target.closest('[data-ve-action]');
    if (!button) return;
    const action = button.dataset.veAction;
    if ((action === 'open-wish-item' || action === 'open-archive') && Date.now() < suppressWishClickUntil) return;
    if (action === 'open-wish-box') { modalState = { kind: 'wishbox' }; renderModal(); return; }
    if (action === 'open-wish-item') {
      const item = findWishItem(button.dataset.id || '');
      if (!item) { setStatus('这个许愿项已经不在许愿收藏柜里了。', true); return; }
      const current = project();
      if (wishEdit && wishEdit.itemId !== item.id) commitWishEdit({ silent: true });
      closeModal();
      if (wishEdit?.itemId === item.id) {
        stageMode = 'real';
        activeTab = 'code';
        renderInspector();
        focusWishEditor();
        setStatus(`正在修改许愿项「${item.name}」：代码区已定位并选中这段代码。`);
        return;
      }
      wishEdit = { itemId: item.id, name: item.name, beforeCss: current.customCss, beforeItemCode: item.code };
      current.customCss = String(item.code || '').slice(0, MAX_CUSTOM_CSS);
      pendingCodeDraft = null;
      tempStageCss = '';
      tempStageMeta = { name: '', summary: '', prompt: '', source: '' };
      stageMode = 'real';
      save();
      activeTab = 'code';
      renderAll();
      focusWishEditor();
      setStatus(`正在修改许愿项「${item.name}」：代码区已定位并选中这段代码。改完点“保存到许愿项”，或点“取消修改”恢复。`);
      return;
    }
    if (action === 'save-wish-edit') { if (commitWishEdit()) renderAll(); return; }
    if (action === 'cancel-wish-edit') { cancelWishEdit(); return; }
    if (action === 'copy-full-css') { void copyFullCss(); return; }
    if (action === 'archive-wish-box') {
      const current = project();
      const box = current.wishBox;
      if (!box.items.length) { setStatus('许愿收藏柜还是空的；先同意一份 AI 草稿放进许愿收藏柜，再点“存档”。', true); return; }
      const archive = { id: makeId(), name: `存档 ${box.archives.length + 1}`, createdAt: Date.now(), items: box.items.map((item) => ({ ...item })) };
      box.archives.unshift(archive);
      current.wishBox = normalizeWishBox(box);
      save();
      modalState = { kind: 'wishbox' };
      renderModal();
      const saved = current.wishBox.archives[0];
      setStatus(`已把当前整套 ${saved?.items.length || 0} 项许愿存成「${saved?.name || archive.name}」；每次存档都会保留，点存档可查看里面的代码。`);
      return;
    }
    if (action === 'open-wish-trash') { modalState = { kind: 'wish-trash' }; renderModal(); return; }
    if (action === 'restore-wish') {
      const current = project();
      const deleted = current.wishBox.deleted;
      const index = deleted.findIndex((item) => item.id === String(button.dataset.id || ''));
      if (index < 0) { setStatus('垃圾桶里已经没有这一项了。', true); return; }
      const [item] = deleted.splice(index, 1);
      current.wishBox.items.unshift(item);
      current.wishBox = normalizeWishBox(current.wishBox);
      save();
      modalState = { kind: 'wish-trash' };
      renderModal();
      setStatus(`已把许愿项「${item.name}」恢复到许愿收藏柜。`);
      return;
    }
    if (action === 'restore-all-wishes') {
      const current = project();
      const deleted = current.wishBox.deleted;
      if (!deleted.length) { setStatus('垃圾桶里没有可恢复的许愿项。'); return; }
      const restored = deleted.slice().reverse();
      current.wishBox.items.unshift(...restored);
      current.wishBox.deleted = [];
      current.wishBox = normalizeWishBox(current.wishBox);
      save();
      modalState = { kind: 'wishbox' };
      renderModal();
      setStatus(`已恢复 ${restored.length} 项删除的许愿项到许愿收藏柜。`);
      return;
    }
    if (action === 'wish-actions') { modalState = { kind: 'wish-actions', id: button.dataset.id || '' }; renderModal(); return; }
    if (action === 'wish-rename-open') { modalState = { kind: 'wish-rename', id: button.dataset.id || '' }; renderModal(); return; }
    if (action === 'wish-rename-save') {
      const item = findWishItem(button.dataset.id || '');
      if (!item) { setStatus('这个许愿项已经不在许愿收藏柜里了。', true); return; }
      const input = root?.querySelector('[data-ve-wish-rename-input]');
      const name = String(input?.value || '').replace(/[\r\n]+/g, ' ').trim().slice(0, 40) || item.name;
      item.name = name;
      if (wishEdit?.itemId === item.id) wishEdit.name = name;
      save();
      modalState = { kind: 'wish-actions', id: item.id };
      renderModal();
      setStatus(`已把许愿项改名为「${name}」。`);
      return;
    }
    if (action === 'wish-delete') {
      const current = project();
      const index = current.wishBox.items.findIndex((item) => item.id === String(button.dataset.id || ''));
      if (index < 0) { setStatus('这个许愿项已经不在许愿收藏柜里了。', true); return; }
      const [item] = current.wishBox.items.splice(index, 1);
      current.wishBox.deleted.unshift({ ...item, deletedAt: Date.now() });
      current.wishBox = normalizeWishBox(current.wishBox);
      const wasEditing = wishEdit?.itemId === item.id;
      if (wasEditing) wishEdit = null;
      save();
      modalState = { kind: 'wishbox' };
      renderModal();
      if (wasEditing) renderAll();
      setStatus(`已把许愿项「${item.name}」移到垃圾桶；可在许愿收藏柜点“恢复删除”找回。`);
      return;
    }
    if (action === 'open-archive') { modalState = { kind: 'archive-detail', id: button.dataset.id || '' }; renderModal(); return; }
    if (action === 'archive-actions') { modalState = { kind: 'archive-actions', id: button.dataset.id || '' }; renderModal(); return; }
    if (action === 'archive-rename-open') { modalState = { kind: 'archive-rename', id: button.dataset.id || '' }; renderModal(); return; }
    if (action === 'archive-rename-save') {
      const archive = findWishArchive(button.dataset.id || '');
      if (!archive) { setStatus('这份存档已经不存在了。', true); return; }
      const input = root?.querySelector('[data-ve-archive-rename-input]');
      const name = String(input?.value || '').replace(/[\r\n]+/g, ' ').trim().slice(0, 40) || archive.name;
      archive.name = name;
      save();
      modalState = { kind: 'archive-actions', id: archive.id };
      renderModal();
      setStatus(`已把存档改名为「${name}」。`);
      return;
    }
    if (action === 'archive-delete') {
      const current = project();
      const index = current.wishBox.archives.findIndex((archive) => archive.id === String(button.dataset.id || ''));
      if (index < 0) { setStatus('这份存档已经不存在了。', true); return; }
      const [archive] = current.wishBox.archives.splice(index, 1);
      current.wishBox = normalizeWishBox(current.wishBox);
      save();
      modalState = { kind: 'wishbox' };
      renderModal();
      setStatus(`已删除存档「${archive.name}」。`);
      return;
    }
    if (action === 'toggle-project-tools') { projectToolsOpen = !projectToolsOpen; syncWorkspaceState(); return; }
    if (action === 'open-tablet-inspector') { tabletPanelOpen = true; syncWorkspaceState(); return; }
    if (action === 'close-tablet-inspector') { tabletPanelOpen = false; syncWorkspaceState(); return; }
    if (action === 'site-preview') return openSitePreview(false, 'fullscreen');
    if (action === 'pick-live-target') return openSitePreview(true, 'inline');
    if (action === 'close') return close();
    if (action === 'close-modal') return void closeModal();
    if (action === 'open-guide') return void openGuide(button.dataset.veChapter || '');
    if (action === 'ask-ai-target') return askAiAboutTarget({ targetId: button.dataset.veTargetId || '', selector: button.dataset.veSelector || '', label: button.dataset.veLabel || '', serialLabel: button.dataset.veSerial || '' });
    if (action === 'clear-ai-context') { aiTargetContext = null; renderAssistant(); setStatus('已取消指定目标，可以继续自由提问。'); return; }
    if (action === 'open-target-info') return void openTargetInfo(button.dataset.veTargetId);
    if (action === 'copy-selector') return void copySelectorFromButton(button);
    if (action === 'send-selector-to-code') return sendSelectionToCode({ selector: button.dataset.veSelector || '', targetLabel: button.dataset.veLabel || '' });
    if (action === 'highlight-target') {
      const target = TARGET_BY_ID.get(String(button.dataset.veTargetId || ''));
      closeModal();
      if (target) { focusPreviewForSelection(); highlightTarget(target); }
      return;
    }
    if (action === 'highlight-next') {
      const result = typeof sitePreview?.highlightNext === 'function' ? sitePreview.highlightNext() : { active: false, message: '真实预览还没有准备好。' };
      if (result.active) { updateHighlightBar(result); setStatus(result.message || '已切到下一处。'); }
      else { hideHighlightBar(); setStatus(result.message || '当前没有正在高亮的类名。'); }
      return;
    }
    if (action === 'clear-highlight') {
      if (typeof sitePreview?.clearHighlight === 'function') sitePreview.clearHighlight({ notify: true });
      hideHighlightBar();
      setStatus('已取消预览高亮。');
      return;
    }
    if (action === 'open-templates') return void openTemplates();
    if (action === 'apply-template') return void applyTemplate(button.dataset.templateId);
    if (action === 'append-effect-code') {
      const target = TARGET_BY_ID.get(String(button.dataset.targetId || ''));
      const index = Number.parseInt(button.dataset.index, 10);
      const effect = target ? describeTarget(target).effects?.[index] : null;
      if (!effect?.code) { setStatus('没有找到这段效果代码。', true); return; }
      appendCssCode(effect.code, `「${effect.name || '效果'}」代码`);
      return;
    }
    if (action === 'append-chat-code') {
      const index = Number.parseInt(button.dataset.turnIndex, 10);
      const turn = chatTurns[index];
      const code = turn ? (turn.code || turn.template || '') : '';
      if (!code) { setStatus('这条回复里没有可追加的 CSS 代码。', true); return; }
      appendCssCode(code, '教学模板');
      return;
    }
    if (action === 'set-recipe') return void setRecipePreset(button.dataset.key, button.dataset.value);
    if (action === 'reset-recipe') return void resetRecipe();
    if (action === 'add-theme-var') return void addThemeVar(button.dataset.kind);
    if (action === 'remove-theme-var') return void removeThemeVar(Number.parseInt(button.dataset.index, 10));
    if (action === 'insert-recent-pick') return void insertRecentPick(Number.parseInt(button.dataset.index, 10));
    if (action === 'send-ref-to-code') return void sendSelectionToCode({ selector: button.dataset.selector, targetLabel: button.dataset.label });
    if (action === 'save') { save(); setStatus('项目已保存到本设备的酒馆扩展设置。'); return; }
    if (action === 'export-project') return exportProject();
    if (action === 'choose-decoration-file') { root.querySelector('[data-ve="decoration-file"]').click(); return; }
    if (action === 'add-remote-decoration') return void addDecorationFromUrl();
    if (action === 'select-decoration') return selectDecoration(button.dataset.veId);
    if (action === 'remove-decoration') return removeDecoration(button.dataset.veId);
    if (action === 'move-decoration') return moveDecoration(button.dataset.veId, button.dataset.direction);
    if (action === 'save-code') { save(); setStatus('当前代码已保存到本设备的本地作品。'); return; }
    if (action === 'refresh-code-preview') { updatePreview(); setStatus('CSS 已重新应用到当前真实酒馆页面临时预览；退出后会清理。'); return; }
    if (action === 'find-code-next') return findNextCodeMatch();
    if (action === 'accept-code-draft') return acceptCodeDraft();
    if (action === 'discard-code-draft') return discardCodeDraft();
    if (action === 'open-code-draft') { activeTab = 'code'; renderInspector(); return; }
    if (action === 'show-temp-stage') { setStageMode('temp'); return; }
    if (action === 'toggle-temp-panel') { tempStagePanelOpen = !tempStagePanelOpen; syncStageUI(); return; }
    if (action === 'accept-temp-stage') return acceptTempStage();
    if (action === 'clear-temp-stage') { clearTempStage({ returnToReal: false, silent: true }); save(); renderAll(); setStatus('已清空临时展示台；可以继续粘贴新的 CSS 试写。'); return; }
    if (action === 'refresh-temp-preview') { updatePreview(); setStatus('已刷新临时展示台预览；真实预览和 CSS 代码区保持不变。'); return; }
    if (action === 'send-ref-to-temp') { sendRefToTemp(button.dataset.selector || '', button.dataset.label || ''); return; }
    if (action === 'send-chat-code-temp') {
      const index = Number.parseInt(button.dataset.turnIndex, 10);
      const turn = chatTurns[index];
      const code = turn ? (turn.code || turn.template || '') : '';
      if (!code) { setStatus('这条回复里没有可送到临时展示台的 CSS 代码。', true); return; }
      sendCodeToTemp(code, '', { name: autoWishName({ summary: turn.text || '' }, turn.text || ''), summary: turn.text ? `从许愿台送来的样式：${turn.text.slice(0, 120)}` : '从许愿台送来的样式，满意后点“放进许愿收藏柜”。', source: 'chat' });
      return;
    }
    if (action === 'new-plugin') { pluginEditing = { id: '', name: '', type: 'js', description: '', code: '', config: '{}' }; previewPlugin = null; pluginPageNotice = ''; renderInspector(); return; }
    if (action === 'import-plugin') { root.querySelector('[data-ve="plugin-file"]').click(); return; }
    if (action === 'edit-plugin') {
      const plugin = normalizePlugins(project().plugins).find((item) => item.id === String(button.dataset.id || ''));
      if (!plugin) { setStatus('这个插件已经不在插件列表里了。', true); return; }
      pluginEditing = { id: plugin.id, name: plugin.name, type: plugin.type, description: plugin.description, code: plugin.code, config: JSON.stringify(plugin.config || {}, null, 2) };
      previewPlugin = null;
      pluginPageNotice = '';
      renderInspector();
      return;
    }
    if (action === 'save-plugin-editor') return savePluginEditor();
    if (action === 'try-plugin-editor') return tryPluginEditor();
    if (action === 'cancel-plugin-editor') { pluginEditing = null; previewPlugin = null; pendingPluginDraft = null; pluginPageNotice = ''; updatePreview(); renderInspector(); setStatus('已取消编辑插件；已保存的插件列表不变。'); return; }
    if (action === 'try-plugin-draft') { if (pendingPluginDraft) tryPluginDraft(pendingPluginDraft); return; }
    if (action === 'accept-plugin-draft') { if (pendingPluginDraft) acceptPluginDraft(pendingPluginDraft); return; }
    if (action === 'discard-plugin-draft') return discardPluginDraft();
    if (action === 'try-plugin-tutorial') return addPluginFromTutorial(button.dataset.tutorialId || '', { tryOnly: true });
    if (action === 'add-plugin-tutorial') return addPluginFromTutorial(button.dataset.tutorialId || '', { tryOnly: false });
    if (action === 'export-plugin') return exportPluginById(button.dataset.id || '');
    if (action === 'delete-plugin') {
      const current = project();
      const index = current.plugins.findIndex((item) => item.id === String(button.dataset.id || ''));
      if (index < 0) { setStatus('这个插件已经不在插件列表里了。', true); return; }
      const [removed] = current.plugins.splice(index, 1);
      current.plugins = normalizePlugins(current.plugins);
      if (pluginEditing?.id === removed.id) pluginEditing = null;
      if (previewPlugin?.id === removed.id || previewPlugin?.id === `preview-${removed.id}`) previewPlugin = null;
      pluginPageNotice = `已删除插件「${removed.name}」；它的效果已从预览清理。`;
      save();
      renderAll();
      updatePreview();
      setStatus(`已删除插件「${removed.name}」，预览已恢复。`);
      return;
    }
    if (action === 'add-image-url') return void addRemoteImageFromEditor();
    if (action === 'select-component') return selectComponent(button.dataset.veId);
    if (action === 'add-target') return addTarget(button.dataset.veTargetId);
    if (action === 'remove-component') return removeComponent(button.dataset.veId);
    if (action === 'catalog-page') { catalogPage = Math.max(1, Number.parseInt(button.dataset.page, 10) || 1); renderTargetCatalog(); return; }
    if (action === 'component-page') { componentPage = Math.max(1, Number.parseInt(button.dataset.page, 10) || 1); renderComponentList(); return; }
    if (action === 'add-custom-property') return addCustomProperty();
    if (action === 'remove-custom-property') return removeCustomProperty(Number.parseInt(button.dataset.index, 10));
    if (action === 'reset-style') {
      const component = selectedComponent();
      if (!component) return;
      pendingSuggestion = null;
      component.style = targetDefaults(component.targetId);
      component.cssProperties = defaultPropertyState();
      component.customProperties = [];
      component.recipe = normalizeRecipe();
      save(); renderAll(); setStatus('已清空这个区域的属性、配方和自定义声明；图片设置保持不变。'); return;
    }
    if (action === 'accept-suggestion') return acceptSuggestion();
    if (action === 'discard-suggestion') return discardSuggestion();
    if (action === 'import-project') { root.querySelector('[data-ve="import-file"]').click(); return; }
    if (action === 'import-css') { root.querySelector('[data-ve="import-css-file"]').click(); return; }
    if (action === 'download-css') return void exportCss();
    if (action === 'find-css-next') return findNextCssMatch();
    if (action === 'use-selected-selector') return useSelectedSelectorForInsert();
    if (action === 'insert-css-declaration') return insertCssDeclarationFromTool();
  }

  function handleInput(event) {
    const target = event.target;
    if (target.matches('[data-ve-temp-code]')) {
      tempStageCss = String(target.value || '').slice(0, MAX_CUSTOM_CSS);
      if (pendingCodeDraft?.hasCss) pendingCodeDraft.customCss = tempStageCss;
      const count = root?.querySelector('[data-ve-temp-count]');
      if (count) count.textContent = `${tempStageCss.length.toLocaleString()} 字`;
      updatePreview();
      return;
    }
    if (target.matches('[data-ve-plugin-editor]')) {
      if (!pluginEditing) pluginEditing = { id: '', name: '', type: 'js', description: '', code: '', config: '{}' };
      pluginEditing[target.dataset.vePluginEditor] = String(target.value || '');
      return;
    }
    if (target.matches('[data-ve-code-search]')) { cssSearchQuery = target.value; codeSearchOffset = 0; return; }
    if (target.matches('[data-ve-css-search]')) { cssSearchQuery = target.value; cssSearchIndex = 0; refreshCssSearchSummary(); return; }
    if (target.matches('[data-ve-css-selector]')) { cssInsertSelector = target.value; return; }
    if (target.matches('[data-ve-css-property]')) { cssInsertProperty = target.value; return; }
    if (target.matches('[data-ve-css-value]')) { cssInsertValue = target.value; return; }
    if (target.matches('[data-ve-field="search"]')) { searchQuery = target.value; catalogPage = 1; renderTargetCatalog(); return; }
    if (target.matches('[data-ve-field="component-search"]')) { componentQuery = target.value; componentPage = 1; renderComponentList(); return; }
    if (target.matches('[data-ve-field="projectName"]')) { project().name = String(target.value || '').slice(0, 80); save(); return; }
    if (target.matches('[data-ve-work]')) { updateCreatorField(target.dataset.veWork, target.value); return; }
    if (target.matches('[data-ve-decoration]')) { updateDecoration(target.dataset.veDecoration, target.value); return; }
    if (target.matches('[data-ve-placement]')) { updatePlacementRange(target.dataset.vePlacement, target.value); return; }
    if (target.matches('[data-ve-style]')) { updateSelectedStyle(target.dataset.veStyle, target.value); return; }
    if (target.matches('[data-ve-property-value]')) { updateSelectedProperty(target.dataset.vePropertyValue, 'value', target.value); return; }
    if (target.matches('[data-ve-custom-property]')) { updateCustomProperty(Number.parseInt(target.dataset.veCustomProperty, 10), 'property', target.value); return; }
    if (target.matches('[data-ve-custom-value]')) { updateCustomProperty(Number.parseInt(target.dataset.veCustomValue, 10), 'value', target.value); return; }
    if (target.matches('[data-ve-image]')) { updateSelectedImage(target.dataset.veImage, target.value); return; }
    if (target.matches('[data-ve-code]')) { updateCodeValue(target.dataset.veCode, target.value); return; }
    if (target.matches('[data-ve-api="key"]')) { apiKey = String(target.value || ''); return; }
    if (target.matches('[data-ve-api="endpoint"]')) { settings().visualEditorApi.endpoint = String(target.value || '').slice(0, 1200); save(); return; }
    if (target.matches('[data-ve-api="model"]')) { settings().visualEditorApi.model = String(target.value || '').slice(0, 200); save(); return; }
    if (target.matches('[data-ve-recipe]')) { updateRecipeField(target.dataset.veRecipe, target.value); return; }
    if (target.matches('[data-ve-theme-var]')) {
      if (target.type === 'checkbox') return;
      updateThemeVar(Number.parseInt(target.dataset.index, 10), target.dataset.veThemeVar, target.value);
      return;
    }
    if (target.matches('[data-ve-field="componentName"]')) {
      const component = selectedComponent();
      if (component) { component.name = String(target.value || '').slice(0, 80); save(); renderComponentList(); root.querySelector('[data-ve="preview-target-label"]').textContent = component.name; }
    }
  }

  function handleChange(event) {
    const target = event.target;
    if (target.matches('[data-ve-plugin-toggle]')) {
      const current = project();
      const plugin = current.plugins.find((item) => item.id === String(target.dataset.vePluginToggle || ''));
      if (!plugin) return;
      plugin.enabled = !!target.checked;
      pluginPageNotice = plugin.enabled ? `已启用插件「${plugin.name}」；它只在当前工作台预览里临时生效。` : `已停用插件「${plugin.name}」；它的效果已从预览清理，代码仍然保留。`;
      save();
      renderAll();
      updatePreview();
      setStatus(pluginPageNotice);
      return;
    }
    if (target.matches('[data-ve-plugin-editor="type"]')) {
      if (!pluginEditing) pluginEditing = { id: '', name: '', type: 'js', description: '', code: '', config: '{}' };
      pluginEditing.type = ['js', 'json', 'css'].includes(target.value) ? target.value : 'js';
      return;
    }
    if (target.matches('[data-ve-component-setting]')) { updateComponentSetting(target.dataset.veComponentSetting, target.value); return; }
    if (target.matches('[data-ve-field="projectName"]')) { project().name = String(target.value || '').trim().slice(0, 80) || '我的美化项目'; save(); }
    if (target.matches('[data-ve-field="componentName"]')) { const component = selectedComponent(); if (component) { component.name = String(target.value || '').trim().slice(0, 80) || '未命名内容'; save(); renderAll(); } }
    if (target.matches('[data-ve-style]')) updateSelectedStyle(target.dataset.veStyle, target.value);
    if (target.matches('[data-ve-property-value]')) updateSelectedProperty(target.dataset.vePropertyValue, 'value', target.value);
    if (target.matches('[data-ve-placement-mode]')) setPlacementMode(target.value);
    if (target.matches('[data-ve-work]')) updateCreatorField(target.dataset.veWork, target.value);
    if (target.matches('[data-ve-decoration]')) updateDecoration(target.dataset.veDecoration, target.value);
    if (target.matches('[data-ve-placement]')) updatePlacementRange(target.dataset.vePlacement, target.value);
    if (target.matches('[data-ve-property-enabled]')) updateSelectedProperty(target.dataset.vePropertyEnabled, 'enabled', target.checked);
    if (target.matches('[data-ve-property-important]')) updateSelectedProperty(target.dataset.vePropertyImportant, 'important', target.checked);
    if (target.matches('[data-ve-custom-property]')) updateCustomProperty(Number.parseInt(target.dataset.veCustomProperty, 10), 'property', target.value);
    if (target.matches('[data-ve-custom-value]')) updateCustomProperty(Number.parseInt(target.dataset.veCustomValue, 10), 'value', target.value);
    if (target.matches('[data-ve-custom-enabled]')) updateCustomProperty(Number.parseInt(target.dataset.veCustomEnabled, 10), 'enabled', target.checked);
    if (target.matches('[data-ve-custom-important]')) updateCustomProperty(Number.parseInt(target.dataset.veCustomImportant, 10), 'important', target.checked);
    if (target.matches('[data-ve-rule-priority]')) updateSelectedPriority(target.value);
    if (target.matches('[data-ve-recipe]')) { updateRecipeField(target.dataset.veRecipe, target.value); return; }
    if (target.matches('[data-ve-theme-var]')) {
      const index = Number.parseInt(target.dataset.index, 10);
      const field = target.dataset.veThemeVar;
      if (field === 'apply') updateThemeVar(index, 'apply', target.checked);
      else if (field === 'type') updateThemeVar(index, 'type', target.value);
      else if (field === 'name') { updateThemeVar(index, 'name', target.value); target.value = sanitizeVarName(target.value) || target.value; }
      else updateThemeVar(index, field, target.value);
      return;
    }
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
    else if (event.target.matches('[data-ve="plugin-form"]')) void submitPluginWorkshop(event);
  }

  async function handleFileChange(event) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (event.target.matches('[data-ve="import-css-file"]')) { await importCodeFile(file, 'customCss'); return; }
    if (event.target.matches('[data-ve="plugin-file"]')) { await importPluginFile(file); return; }
    if (event.target.matches('[data-ve="decoration-file"]')) { await addDecorationFromFile(file); return; }
    await importProject(file);
  }

  function open() {
    if (isDestroyed || root) return;
    requestSeq += 1;
    const current = ensureProject(settings());
    chatTurns = normalizeChatTurns(current.wishChat, MAX_CHAT_TURNS);
    pluginChatTurns = normalizeChatTurns(current.pluginChat, MAX_PLUGIN_CHAT_TURNS);
    save();
    root = makeRoot();
    document.body.appendChild(root);
    root.addEventListener('click', handleClick);
    root.addEventListener('input', handleInput);
    root.addEventListener('change', handleChange);
    root.addEventListener('submit', handleSubmit);
    root.addEventListener('pointerdown', handlePointerDown);
    root.addEventListener('pointermove', handlePointerMove);
    root.addEventListener('pointerup', handlePointerUp);
    root.addEventListener('pointercancel', handlePointerUp);
    root.addEventListener('contextmenu', handleContextMenu);
    root.addEventListener('keydown', handleResizeKey);
    root.querySelector('[data-ve="import-file"]').addEventListener('change', handleFileChange);
    root.querySelector('[data-ve="decoration-file"]').addEventListener('change', handleFileChange);
    root.querySelector('[data-ve="import-css-file"]').addEventListener('change', handleFileChange);
    root.querySelector('[data-ve="plugin-file"]').addEventListener('change', handleFileChange);
    const workspace = root.querySelector('.cue-ve-workspace');
    root._veWorkspaceHandler = handleWorkspaceScroll;
    workspace.addEventListener('scroll', handleWorkspaceScroll, { passive: true });
    mobileView = 'edit';
    activeTab = 'assistant';
    tabletPanelOpen = false;
    projectToolsOpen = false;
    modalState = null;
    recentPicks = [];
    wishEdit = null;
    chatResizeDrag = null;
    suppressWishClickUntil = 0;
    stageMode = 'real';
    tempStageCss = '';
    tempStageMeta = { name: '', summary: '', prompt: '', source: '' };
    tempStagePanelOpen = true;
    pendingCodeDraft = null;
    pendingPluginDraft = null;
    previewPlugin = null;
    pluginEditing = null;
    pluginPageNotice = '';
    pluginTutorialOpen = '';
    pluginStatuses.clear();
    clearLongPress();
    const onResize = () => syncWorkspaceState();
    root._veResizeHandler = onResize;
    window.addEventListener('resize', onResize, { passive: true });
    window.visualViewport?.addEventListener('resize', onResize, { passive: true });
    renderAll();
    sitePreview.open({ mode: 'inline' });
    if (workbenchMode() === 'mobile') {
      const workspace = root.querySelector('.cue-ve-workspace');
      workspace.scrollLeft = workspace.clientWidth * MOBILE_VIEW_ORDER.indexOf(mobileView);
    }
    const onKey = (event) => {
      if (event.key !== 'Escape') return;
      if (closeModal()) return;
      if (!sitePreview.active) close();
    };
    root._veKeyHandler = onKey;
    document.addEventListener('keydown', onKey);
    document.addEventListener('touchstart', handleMobileTouchStart, true);
    document.addEventListener('touchmove', handleMobileTouchMove, { capture: true, passive: false });
    document.addEventListener('touchend', handleMobileTouchEnd, true);
    document.addEventListener('touchcancel', handleMobileTouchCancel, true);
  }

  function close() {
    requestSeq += 1;
    // 在途请求被关闭丢弃时，把还没等到回复的那条用户消息也撤回，避免重开后留下悬空的提问。
    if (isRequesting && chatTurns.length && chatTurns[chatTurns.length - 1].role === 'user') chatTurns = chatTurns.slice(0, -1);
    if (isPluginRequesting && pluginChatTurns.length && pluginChatTurns[pluginChatTurns.length - 1].role === 'user') pluginChatTurns = pluginChatTurns.slice(0, -1);
    if (root) save();
    sitePreview?.close();
    requestController?.abort();
    requestController = null;
    pluginRequestController?.abort();
    pluginRequestController = null;
    isRequesting = false;
    isPluginRequesting = false;
    if (!root) { apiKey = ''; pendingSuggestion = null; pendingCodeDraft = null; chatTurns = []; pluginChatTurns = []; return; }
    const onResize = root._veResizeHandler;
    if (onResize) {
      window.removeEventListener('resize', onResize);
      window.visualViewport?.removeEventListener('resize', onResize);
    }
    const onKey = root._veKeyHandler;
    if (onKey) document.removeEventListener('keydown', onKey);
    document.removeEventListener('touchstart', handleMobileTouchStart, true);
    document.removeEventListener('touchmove', handleMobileTouchMove, true);
    document.removeEventListener('touchend', handleMobileTouchEnd, true);
    document.removeEventListener('touchcancel', handleMobileTouchCancel, true);
    mobileSwipeStart = null;
    root.removeEventListener('click', handleClick);
    root.removeEventListener('input', handleInput);
    root.removeEventListener('change', handleChange);
    root.removeEventListener('submit', handleSubmit);
    root.removeEventListener('pointerdown', handlePointerDown);
    root.removeEventListener('pointermove', handlePointerMove);
    root.removeEventListener('pointerup', handlePointerUp);
    root.removeEventListener('pointercancel', handlePointerUp);
    root.removeEventListener('contextmenu', handleContextMenu);
    root.removeEventListener('keydown', handleResizeKey);
    const workspace = root.querySelector('.cue-ve-workspace');
    if (workspace && root._veWorkspaceHandler) workspace.removeEventListener('scroll', root._veWorkspaceHandler);
    root.remove();
    root = null;
    apiKey = '';
    pendingSuggestion = null;
    pendingCodeDraft = null;
    chatTurns = [];
    pluginChatTurns = [];
    modalState = null;
    recentPicks = [];
    wishEdit = null;
    chatResizeDrag = null;
    suppressWishClickUntil = 0;
    stageMode = 'real';
    tempStageCss = '';
    tempStageMeta = { name: '', summary: '', prompt: '', source: '' };
    pendingPluginDraft = null;
    previewPlugin = null;
    pluginEditing = null;
    pluginPageNotice = '';
    pluginStatuses.clear();
    clearLongPress();
  }

  function destroy() {
    if (isDestroyed) return;
    close();
    document.getElementById('cue-collage-visual-live-style')?.remove();
    isDestroyed = true;
  }

  // 清理由旧版本遗留的持续样式；新版不会创建或自动应用该样式块。
  try { document.getElementById('cue-collage-visual-live-style')?.remove(); } catch { /* Host document may not be ready yet. */ }

  function refreshAssets() {
    if (isDestroyed) return;
    if (root) renderAll();
  }

  return { open, close, destroy, refreshAssets };
}
