const options = (values) => values.map(([value, label = value]) => ({ value, label }));

export const PROPERTY_GROUPS = [
  {
    id: 'background', label: '颜色与背景',
    properties: [
      { key: 'background-color', label: '背景颜色', type: 'color', value: '#ffffff', help: '设置区域底色；图片背景请在“图片图源”或“自定义声明”里添加。' },
      { key: 'color', label: '文字颜色', type: 'color', value: '#202020', help: '此区域里的文字默认颜色。' },
      { key: 'opacity', label: '透明度', type: 'range', value: 100, min: 0, max: 100, step: 1, unit: 'ratio', help: '100% 不透明，0% 完全透明。' },
      { key: 'background-size', label: '背景尺寸', type: 'select', value: 'cover', options: options([['auto', '原始尺寸'], ['cover', '铺满区域'], ['contain', '完整显示'], ['100% 100%', '拉伸铺满']]), help: '控制背景图如何适配区域。' },
      { key: 'background-position', label: '背景位置', type: 'text', value: 'center center', placeholder: '例如：center center', help: '可输入 center、top left 或百分比位置。' },
      { key: 'background-repeat', label: '背景重复', type: 'select', value: 'no-repeat', options: options([['no-repeat', '不重复'], ['repeat', '水平和垂直重复'], ['repeat-x', '水平重复'], ['repeat-y', '垂直重复']]), help: '小图案平铺时可选择重复。' },
      { key: 'background-attachment', label: '背景跟随方式', type: 'select', value: 'scroll', options: options([['scroll', '随页面滚动'], ['fixed', '固定在视口'], ['local', '随区域滚动']]), help: '固定背景在部分手机浏览器上可能退化为滚动。' },
    ],
  },
  {
    id: 'text', label: '文字与字体',
    properties: [
      { key: 'font-family', label: '字体', type: 'select', value: 'inherit', options: options([['inherit', '跟随酒馆设置'], ['Georgia, "Noto Serif SC", serif', '衬线字体（中英混排）'], ['Arial, "Noto Sans SC", sans-serif', '无衬线字体（中英混排）'], ['system-ui, sans-serif', '设备默认字体'], ['monospace', '等宽字体']]), help: '字体需要设备已安装，或由酒馆主题提供。' },
      { key: 'font-size', label: '文字大小', type: 'number', value: 16, min: 8, max: 64, step: 1, unit: 'px', help: '以像素设置文字大小。' },
      { key: 'font-weight', label: '文字粗细', type: 'select', value: '400', options: options([['300', '偏细'], ['400', '正常'], ['500', '稍粗'], ['600', '半粗'], ['700', '粗体'], ['800', '更粗']]), help: '部分字体不提供所有粗细。' },
      { key: 'line-height', label: '行间距', type: 'number', value: 1.5, min: 0.8, max: 3, step: 0.1, unit: 'none', help: '1.5 表示行高为字体大小的 1.5 倍。' },
      { key: 'letter-spacing', label: '字间距', type: 'number', value: 0, min: -2, max: 20, step: 0.5, unit: 'px', help: '可用负值收紧字距。' },
      { key: 'text-align', label: '文字对齐', type: 'select', value: 'left', options: options([['left', '靠左'], ['center', '居中'], ['right', '靠右'], ['justify', '两端对齐'], ['start', '跟随书写方向']]), help: '适用于标题、说明文字和消息区域。' },
      { key: 'text-decoration', label: '文字装饰', type: 'select', value: 'none', options: options([['none', '无'], ['underline', '下划线'], ['line-through', '删除线'], ['overline', '上划线']]), help: '通常用于链接或提示文字。' },
      { key: 'text-transform', label: '英文大小写', type: 'select', value: 'none', options: options([['none', '保持原样'], ['uppercase', '全部大写'], ['lowercase', '全部小写'], ['capitalize', '每词首字母大写']]), help: '主要影响拉丁字母，不改变原文数据。' },
      { key: 'white-space', label: '空白与换行', type: 'select', value: 'normal', options: options([['normal', '自动换行'], ['pre-wrap', '保留换行并折行'], ['nowrap', '不换行'], ['pre-line', '保留换行']]), help: '谨慎使用“不换行”，手机上可能撑宽页面。' },
      { key: 'word-break', label: '长词换行', type: 'select', value: 'normal', options: options([['normal', '默认'], ['break-word', '长词可断开'], ['break-all', '任意位置断开'], ['keep-all', '尽量不拆开']]), help: '长文本可设置为“长词可断开”。' },
      { key: 'text-shadow', label: '文字阴影', type: 'text', value: '', placeholder: '例如：0 1px 3px #00000066', help: '格式示例：水平偏移 垂直偏移 模糊半径 颜色。' },
    ],
  },
  {
    id: 'size', label: '尺寸与留白',
    properties: [
      { key: 'width', label: '宽度', type: 'text', value: 'auto', placeholder: '例如：100% 或 320px', help: '可用 px、%、vw、auto、fit-content 等 CSS 单位。' },
      { key: 'height', label: '高度', type: 'text', value: 'auto', placeholder: '例如：auto 或 60vh', help: '手机布局建议优先使用 auto 或视口单位。' },
      { key: 'min-width', label: '最小宽度', type: 'text', value: '', placeholder: '例如：0 或 240px', help: '低于此值时元素不会继续缩小。' },
      { key: 'max-width', label: '最大宽度', type: 'text', value: '', placeholder: '例如：100% 或 960px', help: '可限制大屏上的内容宽度。' },
      { key: 'min-height', label: '最小高度', type: 'text', value: '', placeholder: '例如：80px 或 20vh', help: '内容不足时仍保持的高度。' },
      { key: 'max-height', label: '最大高度', type: 'text', value: '', placeholder: '例如：80vh', help: '超过后可配合溢出方式滚动。' },
      { key: 'padding', label: '内部留白', type: 'text', value: '8px', placeholder: '例如：8px 或 6px 12px', help: '顺序为上、右、下、左；只需输入 1–4 个数值。' },
      { key: 'margin', label: '外部间距', type: 'text', value: '0', placeholder: '例如：8px 0', help: '不改变容器自身的内部留白。' },
      { key: 'box-sizing', label: '尺寸计算', type: 'select', value: 'border-box', options: options([['border-box', '宽高包含边框与留白'], ['content-box', '宽高只计算内容']]), help: '通常保持“宽高包含边框与留白”更容易控制。' },
    ],
  },
  {
    id: 'border', label: '边框与阴影',
    properties: [
      { key: 'border-width', label: '边框粗细', type: 'number', value: 1, min: 0, max: 20, step: 1, unit: 'px', help: '设为 0 可隐藏边框线。' },
      { key: 'border-style', label: '边框样式', type: 'select', value: 'solid', options: options([['solid', '实线'], ['dashed', '虚线'], ['dotted', '点线'], ['double', '双线'], ['none', '无']]), help: '设为“无”时边框宽度与颜色不生效。' },
      { key: 'border-color', label: '边框颜色', type: 'color', value: '#808080', help: '边框显示受边框样式控制。' },
      { key: 'border-radius', label: '圆角大小', type: 'number', value: 8, min: 0, max: 120, step: 1, unit: 'px', help: '0 为直角；大值会形成胶囊或圆形。' },
      { key: 'box-shadow', label: '区域阴影', type: 'select', value: 'none', options: options([['none', '无阴影'], ['0 3px 12px rgba(0, 0, 0, 0.18)', '原项目轻柔阴影'], ['0 5px 20px rgba(0, 0, 0, 0.32)', '原项目明显阴影'], ['0 2px 8px #00000033', '柔和'], ['0 6px 18px #00000044', '明显'], ['0 0 12px #ffffff44', '外发光']]), help: '阴影在深色或浅色背景上的观感不同。' },
      { key: 'outline', label: '外轮廓', type: 'text', value: '', placeholder: '例如：1px solid #aaaaaa', help: '外轮廓不占用布局空间。' },
    ],
  },
  {
    id: 'layout', label: '位置与排列',
    properties: [
      { key: 'display', label: '显示方式', type: 'select', value: 'block', options: options([['block', '普通区域'], ['flex', '横向/纵向排列'], ['inline-flex', '行内排列'], ['grid', '网格排列'], ['inline-block', '行内块'], ['none', '隐藏区域']]), help: '隐藏区域会同时隐藏其内容。' },
      { key: 'position', label: '定位方式', type: 'select', value: 'static', options: options([['static', '跟随页面布局'], ['relative', '相对当前位置'], ['absolute', '相对定位容器'], ['fixed', '固定在屏幕上'], ['sticky', '滚动时吸附']]), help: '绝对/固定定位可能覆盖其它内容。' },
      { key: 'top', label: '上方位置', type: 'text', value: '', placeholder: '例如：0 或 12px', help: '仅在定位方式不是“跟随页面布局”时生效。' },
      { key: 'right', label: '右侧位置', type: 'text', value: '', placeholder: '例如：0 或 12px', help: '仅在定位方式不是“跟随页面布局”时生效。' },
      { key: 'bottom', label: '下方位置', type: 'text', value: '', placeholder: '例如：0 或 12px', help: '仅在定位方式不是“跟随页面布局”时生效。' },
      { key: 'left', label: '左侧位置', type: 'text', value: '', placeholder: '例如：0 或 12px', help: '仅在定位方式不是“跟随页面布局”时生效。' },
      { key: 'z-index', label: '前后层级', type: 'number', value: 1, min: -100, max: 100000, step: 1, unit: 'none', help: '数值越大通常越靠前；受父级层叠上下文影响。' },
      { key: 'overflow', label: '溢出内容', type: 'select', value: 'visible', options: options([['visible', '显示在区域外'], ['hidden', '超出部分隐藏'], ['auto', '需要时滚动'], ['scroll', '始终显示滚动']]), help: '可避免长内容撑开面板。' },
      { key: 'overflow-x', label: '横向溢出', type: 'select', value: 'visible', options: options([['visible', '显示'], ['hidden', '隐藏'], ['auto', '需要时滚动'], ['scroll', '始终滚动']]), help: '可单独控制横向内容。' },
      { key: 'overflow-y', label: '纵向溢出', type: 'select', value: 'visible', options: options([['visible', '显示'], ['hidden', '隐藏'], ['auto', '需要时滚动'], ['scroll', '始终滚动']]), help: '适合限制高度的长面板。' },
      { key: 'flex-direction', label: '排列方向', type: 'select', value: 'row', options: options([['row', '从左到右'], ['column', '从上到下'], ['row-reverse', '从右到左'], ['column-reverse', '从下到上']]), help: '仅在显示方式为 flex 时生效。' },
      { key: 'flex-wrap', label: '换行排列', type: 'select', value: 'nowrap', options: options([['nowrap', '不换行'], ['wrap', '空间不足时换行'], ['wrap-reverse', '反向换行']]), help: '仅在显示方式为 flex 时生效。' },
      { key: 'justify-content', label: '主轴对齐', type: 'select', value: 'flex-start', options: options([['flex-start', '靠起点'], ['center', '居中'], ['flex-end', '靠终点'], ['space-between', '两端分散'], ['space-around', '周围留空'], ['space-evenly', '平均留空']]), help: 'flex/grid 子元素在排列方向上的对齐方式。' },
      { key: 'align-items', label: '交叉轴对齐', type: 'select', value: 'stretch', options: options([['stretch', '拉伸填满'], ['flex-start', '靠起点'], ['center', '居中'], ['flex-end', '靠终点'], ['baseline', '按文字基线']]), help: 'flex/grid 子元素在垂直于排列方向上的对齐方式。' },
      { key: 'gap', label: '项目间距', type: 'text', value: '0', placeholder: '例如：8px', help: 'flex/grid 排列子项目之间的间距。' },
      { key: 'cursor', label: '鼠标指针', type: 'select', value: 'auto', options: options([['auto', '默认'], ['pointer', '手形/可点击'], ['text', '文字选择'], ['grab', '可拖动'], ['not-allowed', '禁止操作']]), help: '通常只对有交互的区域设置。' },
      { key: 'pointer-events', label: '点击穿透', type: 'select', value: 'auto', options: options([['auto', '正常接收点击'], ['none', '点击穿透本区域']]), help: '“点击穿透”也会让区域无法直接操作。' },
    ],
  },
  {
    id: 'effects', label: '图片与效果',
    properties: [
      { key: 'filter', label: '视觉滤镜', type: 'text', value: '', placeholder: '例如：brightness(1.05) saturate(0.9)', help: '可用 brightness()、contrast()、blur() 等滤镜函数。' },
      { key: 'backdrop-filter', label: '背景模糊', type: 'text', value: '', placeholder: '例如：blur(8px)', help: '模糊元素背后的画面；部分旧浏览器不支持。' },
      { key: 'transform', label: '旋转/缩放', type: 'text', value: '', placeholder: '例如：scale(1.02) 或 rotate(2deg)', help: '变换外观但不重新排列周围内容。' },
      { key: 'transition', label: '变化动画', type: 'text', value: '', placeholder: '例如：all 180ms ease', help: '只填写轻量的过渡，不建议对大型区域使用 all。' },
      { key: 'object-fit', label: '图片填充', type: 'select', value: 'cover', options: options([['cover', '裁切铺满'], ['contain', '完整显示'], ['fill', '拉伸填满'], ['none', '保持原始大小'], ['scale-down', '缩小但不放大']]), help: '用于目标选择器匹配到的图片元素。' },
      { key: 'object-position', label: '图片焦点', type: 'text', value: 'center center', placeholder: '例如：center top', help: '移动被裁切图片的可见焦点。' },
    ],
  },
];

export const PROPERTY_DEFINITIONS = Object.fromEntries(
  PROPERTY_GROUPS.flatMap(group => group.properties.map(definition => [definition.key, { ...definition, group: group.id }])),
);

export const PROPERTY_COUNT = Object.keys(PROPERTY_DEFINITIONS).length;

export function defaultPropertyState() {
  return Object.fromEntries(Object.entries(PROPERTY_DEFINITIONS).map(([key, definition]) => [key, {
    value: definition.value,
    enabled: false,
    important: false,
  }]));
}

export function normalizePropertyState(raw = {}) {
  const normalized = defaultPropertyState();
  for (const [key, definition] of Object.entries(PROPERTY_DEFINITIONS)) {
    const source = raw?.[key];
    if (source === undefined) continue;
    if (source && typeof source === 'object' && !Array.isArray(source)) {
      normalized[key] = {
        value: source.value ?? definition.value,
        enabled: source.enabled === true,
        important: source.important === true,
      };
    } else {
      normalized[key] = { value: source, enabled: true, important: false };
    }
  }
  return normalized;
}

export function propertyCssValue(key, value) {
  const definition = PROPERTY_DEFINITIONS[key];
  if (!definition || value === null || value === undefined) return null;
  const text = String(value).trim();
  if (!text) return null;
  if (definition.type === 'select') {
    if (!definition.options.some(option => option.value === text)) return null;
    return text;
  }
  if (definition.type === 'color') {
    return /^(?:#[\da-f]{3,4}|#[\da-f]{6}|#[\da-f]{8})$/i.test(text) ? text : null;
  }
  if (definition.type === 'number' || definition.type === 'range') {
    const number = Number(text);
    if (!Number.isFinite(number) || number < definition.min || number > definition.max) return null;
    if (definition.unit === 'ratio') return String(Number((number / 100).toFixed(3)));
    return `${number}${definition.unit && definition.unit !== 'none' ? definition.unit : ''}`;
  }
  if (!isSafeCssValue(text)) return null;
  return text;
}

export function isSafeCssValue(value) {
  if (typeof value !== 'string' || !value.trim() || value.length > 1200) return false;
  if (/[\u0000-\u0008\u000b\u000c\u000e-\u001f{}]/.test(value)) return false;
  if (/expression\s*\(|javascript\s*:/i.test(value)) return false;
  let depth = 0;
  let quote = '';
  let escaped = false;
  for (const char of value) {
    if (escaped) { escaped = false; continue; }
    if (char === '\\') { escaped = true; continue; }
    if (quote) { if (char === quote) quote = ''; continue; }
    if (char === '"' || char === "'") { quote = char; continue; }
    if (char === '(') depth += 1;
    if (char === ')') { depth -= 1; if (depth < 0) return false; }
    if (char === ';' && depth === 0) return false;
  }
  return !quote && depth === 0;
}

export function normalizeCustomProperties(raw) {
  if (!Array.isArray(raw)) return [];
  return raw.slice(0, 80).map(item => ({
    property: String(item?.property ?? '').slice(0, 80),
    value: String(item?.value ?? '').slice(0, 1200),
    enabled: item?.enabled !== false,
    important: item?.important === true,
  }));
}

export function collectDeclarations(component) {
  const declarations = new Map();
  const propertyState = normalizePropertyState(component?.cssProperties || {});
  for (const [key, state] of Object.entries(propertyState)) {
    if (!state.enabled) continue;
    const value = propertyCssValue(key, state.value);
    if (value === null) continue;
    declarations.set(key, { property: key, value, important: state.important === true, source: 'basic' });
  }
  for (const item of normalizeCustomProperties(component?.customProperties)) {
    if (!item.enabled) continue;
    const property = item.property.trim().toLowerCase();
    if (!/^(?:--[a-z_][\w-]*|[a-z][a-z0-9-]*)$/i.test(property) || !isSafeCssValue(item.value.trim())) continue;
    declarations.set(property, {
      property,
      value: item.value.trim(),
      important: item.important === true,
      source: 'custom',
    });
  }
  return [...declarations.values()];
}

export function estimateSpecificity(selector) {
  const clean = String(selector || '').replace(/:where\([^)]*\)/g, '');
  const ids = (clean.match(/#[\w-]+/g) || []).length;
  const classes = (clean.match(/\.[\w-]+|\[[^\]]+\]|:(?!:)[\w-]+(?:\([^)]*\))?/g) || []).filter(token => !/^:(?:is|where|not|has)(?:\(|$)/.test(token)).length;
  const withoutPseudo = clean.replace(/::[\w-]+/g, ' ').replace(/:[\w-]+(?:\([^)]*\))?/g, ' ').replace(/\[[^\]]+\]/g, ' ').replace(/#[\w-]+|\.[\w-]+/g, ' ');
  const tags = (withoutPseudo.match(/(?:^|[\s>+~,(])([a-zA-Z][\w-]*)/g) || []).length;
  return { ids, classes, tags, score: ids * 10000 + classes * 100 + tags };
}

export function findDeclarationConflicts(components, targetsById = new Map()) {
  const byProperty = new Map();
  const targetFor = component => targetsById.get(component.targetId) || {};
  const selectorFor = component => {
    const target = targetFor(component);
    let selector = component.scope === 'current' ? component.currentElementSelector
      : component.scope === 'same-message' ? component.sameRoleSelector : '';
    selector ||= component.selectorOverride || target.selector || component.selector || '';
    if (component.pseudoElement === 'before' || component.pseudoElement === 'after') {
      selector = String(selector).replace(/::(?:before|after)\s*$/i, '') + `::${component.pseudoElement}`;
    }
    return selector;
  };
  components.forEach((component, index) => {
    const target = targetFor(component);
    const selector = selectorFor(component);
    for (const declaration of collectDeclarations(component)) {
      const entry = {
        ...declaration,
        selector,
        label: target.label || component.name || target.selector || '样式目标',
        priority: Number(component.priority) || 0,
        order: index,
        specificity: estimateSpecificity(selector),
      };
      if (!byProperty.has(entry.property)) byProperty.set(entry.property, []);
      byProperty.get(entry.property).push(entry);
    }
  });

  const conflicts = [];
  for (const [property, entries] of byProperty) {
    // Resolve repeated components for the same selector first; then compare one
    // representative per distinct value instead of doing an unbounded O(n²) scan.
    const bySelector = new Map();
    for (const entry of entries) {
      const previous = bySelector.get(entry.selector);
      if (!previous || (entry.important && !previous.important)
        || (entry.important === previous.important && (entry.priority > previous.priority
          || (entry.priority === previous.priority && entry.order > previous.order)))) {
        bySelector.set(entry.selector, entry);
      }
    }
    const byValue = new Map();
    for (const entry of bySelector.values()) {
      if (!byValue.has(entry.value)) byValue.set(entry.value, entry);
    }
    const distinct = [...byValue.values()];
    if (distinct.length < 2) continue;
    const first = distinct[0];
    for (const other of distinct.slice(1)) {
      const winner = first.important !== other.important
        ? (first.important ? first : other)
        : first.specificity.score !== other.specificity.score
          ? (first.specificity.score > other.specificity.score ? first : other)
          : first.priority !== other.priority
            ? (first.priority > other.priority ? first : other)
            : (first.order > other.order ? first : other);
      const reason = first.important !== other.important ? 'important'
        : first.specificity.score !== other.specificity.score ? 'specificity'
          : first.priority !== other.priority ? 'priority' : 'later-rule';
      conflicts.push({ property, left: first, right: other, winner, reason });
      if (conflicts.length >= 500) return conflicts;
    }
  }
  return conflicts;
}

export function buildTargetIndex(targets) {
  const tokenBuckets = new Map();
  const alwaysTargets = [];
  for (const target of targets) {
    const selector = String(target.selector || '');
    const searchable = selector.replace(/:not\([^)]*\)/g, ' ');
    const tokens = new Set([
      ...[...searchable.matchAll(/\.(-?[_a-zA-Z][\w-]*)/g)].map(match => '.' + match[1]),
      ...[...searchable.matchAll(/#(-?[_a-zA-Z][\w-]*)/g)].map(match => '#' + match[1]),
    ]);
    if (!tokens.size) alwaysTargets.push(target);
    for (const token of tokens) {
      if (!tokenBuckets.has(token)) tokenBuckets.set(token, []);
      tokenBuckets.get(token).push(target);
    }
  }
  return { tokenBuckets, alwaysTargets };
}

export function candidateTargetsForPath(path, index) {
  const candidates = new Map();
  for (const target of index.alwaysTargets) candidates.set(target.id, target);
  for (const element of path) {
    if (!element || element.nodeType !== 1) continue;
    if (element.id) {
      for (const target of index.tokenBuckets.get('#' + element.id) || []) candidates.set(target.id, target);
    }
    for (const className of element.classList || []) {
      for (const target of index.tokenBuckets.get('.' + className) || []) candidates.set(target.id, target);
    }
  }
  return [...candidates.values()];
}
