// 面向零基础玩家的美化知识库：教程章节、术语、材质/纹理/裁剪/质感预设、区域说明与本地类名检索。
// 这里全部是纯数据和纯函数，不读写酒馆设置，也不执行任何外部代码。

const clampNumber = (value, min, max, fallback) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? Math.max(min, Math.min(max, parsed)) : fallback;
};

export function normalizeHex(value, fallback = '#7aa2d6') {
  const text = String(value || '').trim();
  if (/^#[0-9a-f]{3}$/i.test(text)) return `#${text.slice(1).split('').map((character) => character + character).join('')}`.toLowerCase();
  if (/^#[0-9a-f]{6}$/i.test(text)) return text.toLowerCase();
  return fallback;
}

export function hexToRgba(hex, alpha = 1) {
  const color = normalizeHex(hex);
  const red = Number.parseInt(color.slice(1, 3), 16);
  const green = Number.parseInt(color.slice(3, 5), 16);
  const blue = Number.parseInt(color.slice(5, 7), 16);
  const opacity = Math.round(clampNumber(alpha, 0, 1, 1) * 1000) / 1000;
  return `rgba(${red}, ${green}, ${blue}, ${opacity})`;
}

// 去掉会破坏 CSS 声明的字符，避免把教程/属性里的内容拼成额外的规则。
export function safeCssValue(value, maxLength = 400) {
  return String(value ?? '').replace(/[;{}<>\\\u0000-\u001f]/g, '').trim().slice(0, maxLength);
}

export function sanitizeVarName(value) {
  const raw = String(value || '').trim().replace(/^-+/, '');
  const cleaned = raw.replace(/[^A-Za-z0-9_-]/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '').slice(0, 48);
  return cleaned ? `--${cleaned}` : '';
}

// ---------- 材质面 ----------

function accentTools(accent) {
  const text = String(accent || '').trim();
  const isHex = /^#[0-9a-f]{3,6}$/i.test(text);
  const hex = normalizeHex(isHex ? text : '#7aa2d6');
  return {
    main: text && !/[;{}<>]/.test(text) ? text : hex,
    rgba: (alpha) => hexToRgba(hex, alpha),
  };
}

const NOISE_SVG = (opacity, frequency = 0.9) => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency="${frequency}" numOctaves="2" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter><rect width="100%" height="100%" filter="url(#n)" opacity="${opacity}"/></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
};

export const MATERIAL_PRESETS = [
  {
    id: 'none',
    name: '不用材质',
    plain: '只保留你自己设的颜色、边框和圆角。',
    accent: '#7aa2d6',
    build: null,
  },
  {
    id: 'glass',
    name: '毛玻璃',
    plain: '半透明底色 + 背景模糊 + 一条亮边，像磨砂玻璃压在页面内容上。',
    accent: '#8fb7e8',
    build({ accent, strength }) {
      const color = accentTools(accent);
      const level = clampNumber(strength, 0, 100, 55) / 100;
      const blur = Math.round(3 + level * 17);
      return {
        backgroundColor: color.rgba(0.08 + level * 0.14),
        layers: ['linear-gradient(135deg, rgba(255,255,255,.34), rgba(255,255,255,.05) 55%, rgba(255,255,255,.18))'],
        sizes: ['100% 100%'],
        declarations: [
          ['backdrop-filter', `blur(${blur}px) saturate(1.25)`],
          ['-webkit-backdrop-filter', `blur(${blur}px) saturate(1.25)`],
          ['border', `1px solid rgba(255,255,255,${Math.round((0.18 + level * 0.35) * 100) / 100})`],
          ['box-shadow', `0 8px 28px rgba(0,0,0,${Math.round((0.16 + level * 0.18) * 100) / 100}), inset 0 1px 0 rgba(255,255,255,.4)`],
        ],
      };
    },
  },
  {
    id: 'matte',
    name: '哑光磨砂',
    plain: '实色底 + 很轻的上下明暗变化，没有反光，适合长时间看。',
    accent: '#2c3442',
    build({ accent, strength }) {
      const color = accentTools(accent);
      const level = clampNumber(strength, 0, 100, 55) / 100;
      return {
        backgroundColor: color.main,
        layers: [`linear-gradient(180deg, rgba(255,255,255,${Math.round((0.04 + level * 0.1) * 100) / 100}), rgba(0,0,0,${Math.round((0.08 + level * 0.14) * 100) / 100}))`],
        sizes: ['100% 100%'],
        declarations: [
          ['border', '1px solid rgba(255,255,255,.08)'],
          ['box-shadow', `0 6px 18px rgba(0,0,0,${Math.round((0.12 + level * 0.16) * 100) / 100}), inset 0 1px 0 rgba(255,255,255,.12)`],
        ],
      };
    },
  },
  {
    id: 'metal',
    name: '拉丝金属',
    plain: '斜向的明暗高光带 + 硬边，像拉丝金属面板。',
    accent: '#8a93a0',
    build({ accent, strength }) {
      const color = accentTools(accent);
      const level = clampNumber(strength, 0, 100, 55) / 100;
      return {
        backgroundColor: color.main,
        layers: [
          `linear-gradient(115deg, rgba(255,255,255,${Math.round((0.3 + level * 0.35) * 100) / 100}) 0%, rgba(255,255,255,.05) 22%, rgba(0,0,0,${Math.round((0.12 + level * 0.18) * 100) / 100}) 46%, rgba(255,255,255,${Math.round((0.24 + level * 0.26) * 100) / 100}) 64%, rgba(255,255,255,.04) 100%)`,
          'linear-gradient(180deg, rgba(255,255,255,.16), rgba(0,0,0,.2))',
        ],
        sizes: ['100% 100%', '100% 100%'],
        declarations: [
          ['border', '1px solid rgba(255,255,255,.34)'],
          ['box-shadow', '0 10px 24px rgba(0,0,0,.32), inset 0 1px 0 rgba(255,255,255,.6), inset 0 -1px 0 rgba(0,0,0,.35)'],
        ],
      };
    },
  },
  {
    id: 'paper',
    name: '纸张',
    plain: '浅色纸底 + 细颗粒 + 轻微内阴影，像一张裁好的纸。',
    accent: '#f1e7d3',
    build({ accent, strength }) {
      const color = accentTools(accent);
      const level = clampNumber(strength, 0, 100, 55) / 100;
      return {
        backgroundColor: color.main,
        layers: [
          NOISE_SVG(Math.round((0.12 + level * 0.22) * 100) / 100, 0.85),
          'linear-gradient(180deg, rgba(255,255,255,.45), rgba(0,0,0,.05))',
        ],
        sizes: ['160px 160px', '100% 100%'],
        declarations: [
          ['border', '1px solid rgba(0,0,0,.14)'],
          ['box-shadow', `0 6px 16px rgba(0,0,0,${Math.round((0.1 + level * 0.14) * 100) / 100}), inset 0 0 40px rgba(0,0,0,.06)`],
        ],
      };
    },
  },
  {
    id: 'neon',
    name: '霓虹灯牌',
    plain: '深色底 + 彩色描边和发光，像夜里的霓虹招牌。',
    accent: '#5ee7ff',
    build({ accent, strength }) {
      const color = accentTools(accent);
      const level = clampNumber(strength, 0, 100, 55) / 100;
      return {
        backgroundColor: 'rgba(7, 11, 20, 0.92)',
        layers: [`radial-gradient(120% 140% at 50% 0%, ${color.rgba(0.2 + level * 0.18)}, transparent 62%)`],
        sizes: ['100% 100%'],
        declarations: [
          ['border', `1px solid ${color.main}`],
          ['box-shadow', `0 0 ${Math.round(8 + level * 22)}px ${color.rgba(0.45 + level * 0.2)}, inset 0 0 ${Math.round(10 + level * 24)}px ${color.rgba(0.18 + level * 0.12)}`],
        ],
      };
    },
  },
  {
    id: 'leather',
    name: '皮革',
    plain: '深色底 + 两团柔和暗角 + 细颗粒，像旧皮革封面。',
    accent: '#5b3a2a',
    build({ accent, strength }) {
      const color = accentTools(accent);
      const level = clampNumber(strength, 0, 100, 55) / 100;
      return {
        backgroundColor: color.main,
        layers: [
          NOISE_SVG(Math.round((0.1 + level * 0.16) * 100) / 100, 0.75),
          'radial-gradient(circle at 22% 25%, rgba(255,255,255,.14), transparent 46%)',
          'radial-gradient(circle at 80% 72%, rgba(0,0,0,.3), transparent 58%)',
        ],
        sizes: ['160px 160px', '100% 100%', '100% 100%'],
        declarations: [
          ['border', '1px solid rgba(0,0,0,.4)'],
          ['box-shadow', `0 8px 20px rgba(0,0,0,${Math.round((0.2 + level * 0.16) * 100) / 100}), inset 0 1px 0 rgba(255,255,255,.18), inset 0 -2px 6px rgba(0,0,0,.35)`],
        ],
      };
    },
  },
];

// ---------- 纹理 ----------

function svgUrl(inner, width = 32, height = 32) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">${inner}</svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

export const TEXTURE_PRESETS = [
  { id: 'none', name: '不加纹理', plain: '干净的背景，不加颗粒或线条。', build: null },
  {
    id: 'noise',
    name: '噪点颗粒',
    plain: '很细的颗粒，让纯色面不那么“塑料”。',
    build({ strength = 30 }) {
      const opacity = Math.round(clampNumber(strength, 0, 100, 30) / 100 * 60) / 100;
      return { layer: NOISE_SVG(Math.max(0.04, opacity), 0.9), size: '160px 160px', repeat: 'repeat' };
    },
  },
  {
    id: 'grid',
    name: '网格线',
    plain: '细方格纸一样的网格，适合面板和卡片。',
    build({ strength = 30, color = '#ffffff' }) {
      const opacity = Math.round(clampNumber(strength, 0, 100, 30) / 100 * 45) / 100;
      const stroke = encodeURIComponent(normalizeHex(color, '#ffffff'));
      return { layer: svgUrl(`<path d="M32 0H0V32" fill="none" stroke="${stroke}" stroke-opacity="${opacity}" stroke-width="1"/>`, 32, 32), size: '32px 32px', repeat: 'repeat' };
    },
  },
  {
    id: 'dots',
    name: '圆点',
    plain: '均匀的小圆点，像布纹或点阵纸。',
    build({ strength = 30, color = '#ffffff' }) {
      const opacity = Math.round(clampNumber(strength, 0, 100, 30) / 100 * 55) / 100;
      const fill = encodeURIComponent(normalizeHex(color, '#ffffff'));
      return { layer: svgUrl(`<circle cx="3" cy="3" r="1.4" fill="${fill}" fill-opacity="${opacity}"/>`, 16, 16), size: '16px 16px', repeat: 'repeat' };
    },
  },
  {
    id: 'scanlines',
    name: '扫描线',
    plain: '一行一行的细横线，像屏幕扫描或信纸。',
    build({ strength = 30, color = '#ffffff' }) {
      const opacity = Math.round(clampNumber(strength, 0, 100, 30) / 100 * 28) / 100;
      const fill = hexToRgba(color, opacity).replace(/^rgba/, 'rgba');
      return { layer: `repeating-linear-gradient(to bottom, ${fill} 0 1px, transparent 1px 5px)`, size: '100% 100%', repeat: 'repeat' };
    },
  },
  {
    id: 'stripes',
    name: '斜纹',
    plain: '45° 斜向条纹，像包装纸或警示条。',
    build({ strength = 30, color = '#ffffff' }) {
      const opacity = Math.round(clampNumber(strength, 0, 100, 30) / 100 * 22) / 100;
      const fill = hexToRgba(color, opacity);
      return { layer: `repeating-linear-gradient(135deg, ${fill} 0 6px, transparent 6px 16px)`, size: '100% 100%', repeat: 'repeat' };
    },
  },
];

// ---------- 裁剪形状 ----------

export const CROP_PRESETS = [
  { id: 'none', name: '不改形状', plain: '只按圆角设置走，不额外裁切。' },
  { id: 'rounded', name: '圆角卡片', plain: '四角统一圆角，最稳妥。' },
  { id: 'pill', name: '胶囊', plain: '左右两端完全圆起来，适合按钮、标签、短气泡。' },
  { id: 'circle', name: '圆形', plain: '裁成圆形，适合头像或图标。' },
  { id: 'arch', name: '拱门', plain: '上面两个角更圆，像窗拱或卡片封面。' },
  { id: 'chamfer', name: '斜切角', plain: '右上和左下切成斜角，有一点标签/卡片的感觉。' },
];

// ---------- 质感 / 质量 ----------

export const SHADOW_PRESETS = [
  { id: 'auto', name: '跟随材质', plain: '材质自带什么阴影就用什么，不额外覆盖。' },
  { id: 'none', name: '不要阴影', plain: '去掉材质或属性里的阴影，画面更平。' },
  { id: 'soft', name: '轻柔投影', plain: '很轻的一层投影，和页面融在一起。' },
  { id: 'lift', name: '悬浮投影', plain: '更远更深的投影，看起来浮在页面上。' },
  { id: 'inner', name: '内凹阴影', plain: '阴影压在内部，像凹槽或按钮。' },
  { id: 'glow', name: '彩色发光', plain: '用主色向外发光，适合霓虹、高亮。' },
  { id: 'ring', name: '描边光圈', plain: '紧贴边缘的一圈线，像被选中或聚焦。' },
];

export const DEFAULT_RECIPE = {
  material: 'none',
  accent: '#7aa2d6',
  strength: 55,
  radius: 0,
  texture: 'none',
  textureColor: '#ffffff',
  textureStrength: 30,
  crop: 'none',
  shadow: 'auto',
  marginTop: 0,
  marginRight: 0,
  marginBottom: 0,
  marginLeft: 0,
  offsetX: 0,
  offsetY: 0,
  rotate: 0,
  scale: 100,
  zIndex: '',
};

export function normalizeRecipe(value = {}) {
  const source = value && typeof value === 'object' && !Array.isArray(value) ? value : {};
  const material = MATERIAL_PRESETS.some((item) => item.id === source.material) ? source.material : 'none';
  const texture = TEXTURE_PRESETS.some((item) => item.id === source.texture) ? source.texture : 'none';
  const crop = CROP_PRESETS.some((item) => item.id === source.crop) ? source.crop : 'none';
  const shadow = SHADOW_PRESETS.some((item) => item.id === source.shadow) ? source.shadow : 'auto';
  const accent = String(source.accent || DEFAULT_RECIPE.accent).trim().slice(0, 80);
  return {
    material,
    accent: /^(#[0-9a-f]{3,6}|var\(--[A-Za-z0-9_-]+\))$/i.test(accent) ? accent : DEFAULT_RECIPE.accent,
    strength: clampNumber(source.strength, 0, 100, DEFAULT_RECIPE.strength),
    radius: clampNumber(source.radius, 0, 200, DEFAULT_RECIPE.radius),
    texture,
    textureColor: normalizeHex(source.textureColor, DEFAULT_RECIPE.textureColor),
    textureStrength: clampNumber(source.textureStrength, 0, 100, DEFAULT_RECIPE.textureStrength),
    crop,
    shadow,
    marginTop: clampNumber(source.marginTop, -200, 400, 0),
    marginRight: clampNumber(source.marginRight, -200, 400, 0),
    marginBottom: clampNumber(source.marginBottom, -200, 400, 0),
    marginLeft: clampNumber(source.marginLeft, -200, 400, 0),
    offsetX: clampNumber(source.offsetX, -1000, 1000, 0),
    offsetY: clampNumber(source.offsetY, -1000, 1000, 0),
    rotate: clampNumber(source.rotate, -180, 180, 0),
    scale: clampNumber(source.scale, 20, 300, 100),
    zIndex: source.zIndex === '' || source.zIndex === null || source.zIndex === undefined ? '' : String(Math.round(clampNumber(source.zIndex, -100, 10000, 0))),
  };
}

export function materialById(id) {
  return MATERIAL_PRESETS.find((item) => item.id === id) || MATERIAL_PRESETS[0];
}

export function textureById(id) {
  return TEXTURE_PRESETS.find((item) => item.id === id) || TEXTURE_PRESETS[0];
}

export function cropById(id) {
  return CROP_PRESETS.find((item) => item.id === id) || CROP_PRESETS[0];
}

export function shadowById(id) {
  return SHADOW_PRESETS.find((item) => item.id === id) || SHADOW_PRESETS[0];
}

function shadowDeclarations(id, accent) {
  const color = accentTools(accent);
  switch (id) {
    case 'none': return ['none'];
    case 'soft': return ['0 3px 10px rgba(0,0,0,.18)'];
    case 'lift': return ['0 14px 34px rgba(0,0,0,.3), 0 3px 8px rgba(0,0,0,.22)'];
    case 'inner': return ['inset 0 2px 7px rgba(0,0,0,.38), inset 0 -1px 0 rgba(255,255,255,.08)'];
    case 'glow': return [`0 0 18px ${color.rgba(0.55)}, 0 0 42px ${color.rgba(0.26)}`];
    case 'ring': return [`0 0 0 1px ${color.main}, 0 0 0 4px ${color.rgba(0.28)}`];
    default: return null;
  }
}

// 把“配方”变成真正的 CSS 声明；顺序：底色 → 图源/材质/纹理 → 边框与阴影 → 形状 → 边距 → 位移 → 层级。
export function recipeDeclarations(value = {}) {
  const recipe = normalizeRecipe(value);
  const output = [];
  const push = (property, valueText) => {
    if (valueText === undefined || valueText === null || valueText === '') return;
    output.push({ property, value: String(valueText) });
  };
  const material = materialById(recipe.material);
  const texture = textureById(recipe.texture);
  const built = material.build ? material.build({ accent: recipe.accent, strength: recipe.strength }) : null;
  const textureBuilt = texture.build ? texture.build({ strength: recipe.textureStrength, color: recipe.textureColor }) : null;

  if (built) {
    push('background-color', built.backgroundColor);
  }
  const layers = [];
  const sizes = [];
  if (textureBuilt) {
    layers.push(textureBuilt.layer);
    sizes.push(textureBuilt.size);
  }
  if (built?.layers?.length) {
    layers.push(...built.layers);
    sizes.push(...(built.sizes || layers.map(() => '100% 100%')));
  }
  if (layers.length) {
    push('background-image', layers.join(', '));
    push('background-size', sizes.join(', '));
    push('background-repeat', textureBuilt ? 'repeat' : 'no-repeat');
    if (built) push('background-position', 'center');
  }
  if (built?.declarations?.length) {
    for (const [property, valueText] of built.declarations) {
      if (property === 'box-shadow' && recipe.shadow !== 'auto') continue;
      push(property, valueText);
    }
  }
  if (recipe.shadow !== 'auto') {
    const shadow = shadowDeclarations(recipe.shadow, recipe.accent);
    if (shadow) push('box-shadow', shadow.join(', '));
  }
  if (recipe.crop === 'pill') push('border-radius', '999px');
  else if (recipe.crop === 'circle') push('border-radius', '50%');
  else if (recipe.crop === 'arch') push('border-radius', `${Math.round(recipe.radius * 2)}px ${Math.round(recipe.radius * 2)}px ${Math.round(recipe.radius)}px ${Math.round(recipe.radius)}px`);
  else if (recipe.crop === 'chamfer') {
    push('clip-path', 'polygon(14px 0, 100% 0, 100% calc(100% - 14px), calc(100% - 14px) 100%, 0 100%, 0 14px)');
    push('border-radius', '0');
  } else if (recipe.crop === 'rounded' || recipe.radius > 0) {
    push('border-radius', `${Math.round(recipe.radius)}px`);
  }
  if (recipe.marginTop) push('margin-top', `${Math.round(recipe.marginTop)}px`);
  if (recipe.marginRight) push('margin-right', `${Math.round(recipe.marginRight)}px`);
  if (recipe.marginBottom) push('margin-bottom', `${Math.round(recipe.marginBottom)}px`);
  if (recipe.marginLeft) push('margin-left', `${Math.round(recipe.marginLeft)}px`);
  const transforms = [];
  if (recipe.offsetX || recipe.offsetY) transforms.push(`translate(${Math.round(recipe.offsetX)}px, ${Math.round(recipe.offsetY)}px)`);
  if (recipe.rotate) transforms.push(`rotate(${recipe.rotate}deg)`);
  if (recipe.scale !== 100) transforms.push(`scale(${Math.round(recipe.scale) / 100})`);
  if (transforms.length) push('transform', transforms.join(' '));
  if (recipe.zIndex !== '') push('z-index', recipe.zIndex);

  const deduped = new Map();
  for (const item of output) deduped.set(item.property, item);
  return [...deduped.values()];
}

export function recipeCssText(selector, value = {}) {
  const clean = String(selector || '').trim() || '选择器';
  const declarations = recipeDeclarations(value);
  if (!declarations.length) return `${clean} {\n  /* 还没有启用材质、纹理或位置设置 */\n}`;
  return `${clean} {\n${declarations.map((item) => `  ${item.property}: ${item.value};`).join('\n')}\n}`;
}

// ---------- 全局变量 :root ----------

export const THEME_VAR_TYPES = [
  { id: 'color', name: '颜色', placeholder: '#e8c27a' },
  { id: 'font', name: '字体', placeholder: '"Noto Serif SC", "Songti SC", serif' },
  { id: 'image', name: '图片直链（图床）', placeholder: 'https://i.example.com/bg.webp' },
  { id: 'text', name: '文字 / 数值', placeholder: '16px 或 0 8px 24px' },
];

const VAR_PRESETS = {
  font: { name: '--theme-font', type: 'font', value: '"Noto Serif SC", "Songti SC", serif', note: '全站字体', apply: true },
  accent: { name: '--theme-accent', type: 'color', value: '#e8c27a', note: '主色（描边、发光、按钮）', apply: false },
  bg: { name: '--theme-bg', type: 'color', value: '#10141c', note: '页面底色', apply: false },
  image: { name: '--theme-img', type: 'image', value: 'https://', note: '背景图源（图床直链）', apply: false },
  radius: { name: '--theme-radius', type: 'text', value: '16px', note: '统一圆角', apply: false },
  host: { name: '--img-host', type: 'text', value: 'https://i.example.com/', note: '图床前缀，拼图片文件名用', apply: false },
};

export function themeVarPreset(kind) {
  const preset = VAR_PRESETS[kind];
  return preset ? { id: `var-${Math.random().toString(36).slice(2, 10)}`, ...preset } : null;
}

export function normalizeThemeVars(list) {
  if (!Array.isArray(list)) return [];
  const seen = new Set();
  const output = [];
  for (const item of list.slice(0, 40)) {
    if (!item || typeof item !== 'object') continue;
    const name = sanitizeVarName(item.name);
    if (!name || seen.has(name)) continue;
    seen.add(name);
    const type = THEME_VAR_TYPES.some((entry) => entry.id === item.type) ? item.type : 'text';
    output.push({
      id: String(item.id || `var-${output.length + 1}`).slice(0, 60),
      name,
      type,
      value: safeCssValue(item.value, 300),
      note: String(item.note || '').slice(0, 80),
      apply: item.apply === true,
    });
  }
  return output;
}

function variableCssValue(variable) {
  const value = safeCssValue(variable.value, 300);
  if (!value) return '';
  if (variable.type === 'image') {
    if (/^url\(/i.test(value)) return value;
    if (/^https:\/\//i.test(value)) return `url("${value.replace(/"/g, '%22')}")`;
    return '';
  }
  if (variable.type === 'color') return /^#[0-9a-f]{3,8}$/i.test(value) || /^(rgb|hsl)a?\(/i.test(value) || /^var\(--[A-Za-z0-9_-]+\)$/.test(value) ? value : '';
  return value;
}

export function themeVarsCss(list) {
  const variables = normalizeThemeVars(list);
  const rows = [];
  const fontRules = [];
  for (const variable of variables) {
    const value = variableCssValue(variable);
    if (!value) continue;
    rows.push(`  ${variable.name}: ${value};${variable.note ? ` /* ${variable.note.replace(/\*\//g, '')} */` : ''}`);
    if (variable.type === 'font' && variable.apply) fontRules.push(`body, #chat, .mes_text, textarea, input, select, button {\n  font-family: var(${variable.name});\n}`);
  }
  if (!rows.length) return '';
  return `/* 全局变量 :root：改这里，下面用到 var() 的地方一起变 */\n:root {\n${rows.join('\n')}\n}${fontRules.length ? `\n\n/* 把字体变量用到酒馆文字上 */\n${fontRules.join('\n\n')}` : ''}`;
}

// ---------- 教程章节 ----------

export const GUIDE_CHAPTERS = [
  {
    id: 'composition',
    title: '1 · 一套美化到底由哪些部分组成',
    summary: '别急着写代码：先认清一套美化通常由 9 个部分叠起来。想改哪一层，就在工作台对应的位置改。',
    steps: [
      '全局变量（:root）：先把字体、主色、背景图源存成 --名字，后面到处用 var(--名字)。在「配方与属性 → 全局变量」里填。',
      '图源与图床：决定用哪张图——本地上传，或粘贴图床的 HTTPS 直链。',
      '区域与类名：决定改哪里——在真实预览里点一下，或按白话名在目录里搜。',
      '裁剪：这个区域是圆角、圆形、胶囊还是斜切角；图片是铺满裁切还是完整显示。',
      '颜色：底色、文字色、边框色、透明度。',
      '材质面：毛玻璃、哑光、金属、纸张、霓虹、皮革——决定“摸起来像什么”。',
      '纹理与质量：噪点、网格、扫描线等纹理，加上阴影、发光、描边、滤镜等质感。',
      '边距与位置：元素之间留多少空、往哪挪、转多少度、放大缩小。',
      '层级：z-index，决定谁压在谁上面。',
    ],
    examples: [
      {
        title: '最小骨架：一个变量 + 一个区域',
        note: '先用 :root 存颜色，再在区域里用 var() 引用。以后改颜色只改第一处。',
        code: ':root {\n  --theme-accent: #e8c27a;\n  --theme-font: "Noto Serif SC", "Songti SC", serif;\n}\n\nbody {\n  font-family: var(--theme-font);\n}\n\n.mes_text {\n  color: #f2f2f2;\n  border: 1px solid var(--theme-accent);\n  border-radius: 14px;\n}',
      },
    ],
  },
  {
    id: 'selectors',
    title: '2 · 类名、编号和选择器：怎么找到要改的地方',
    summary: '类名（class）是酒馆给每个区域起的英文名字，前面带一个点，例如 .mes_text；编号（id）全页唯一，前面带井号，例如 #chat。选择器就是“要改哪个（些）元素”的写法。',
    terms: [
      { term: '类名', official: 'class', plain: '页面元素的“工种名”，很多元素可以共用。CSS 里写成 .mes_text，一个点开头。', code: '.mes_text' },
      { term: '编号', official: 'id', plain: '页面上唯一的名字。CSS 里写成 #chat，井号开头。', code: '#chat' },
      { term: '后代', official: '后代选择器（空格）', plain: '.mes 里的 .mes_text 写成 .mes .mes_text；只管里面，不管外面。', code: '.mes .mes_text' },
      { term: '直接子元素', official: '> 子选择器', plain: '只管紧挨着的下一层，用 > 连接。', code: '.mes > .mes_block' },
      { term: '状态', official: '伪类', plain: ':hover 是鼠标移上去，:focus 是输入框被选中，:first-child 是第一个。', code: '.mes:hover' },
      { term: '前置/后置装饰', official: '::before / ::after', plain: '不用改 HTML 就能给元素加一层装饰（图片、边框、光点），必须写 content。', code: '.mes_text::before' },
    ],
    steps: [
      '方法一（最准）：打开「真实预览」→「点选当前页面区域」→ 点你想改的东西；面板会显示它的类名。点「类名发到代码区」，选择器会直接写进 CSS 编辑框，光标停在花括号里。',
      '方法二（找白话名）：「选区域」页搜索“聊天气泡”“头像”“输入栏”等大白话，点右边的「说明」看它是什么、对应哪个类名、怎么用。',
      '方法三（找已有代码）：在「CSS / JS 代码」页用“查找”定位已有选择器，照着改。',
      '不确定时先只改一行 background 或 border，看预览有没有反应——有反应就找对了。',
    ],
    examples: [
      {
        title: '最常见的几个酒馆类名',
        note: '先认这几个，80% 的聊天区美化都从这里开始。',
        code: '#chat { /* 整块聊天记录容器 */ }\n#send_form { /* 底部输入栏 */ }\n#top-bar { /* 顶栏背景 */ }\n.mes { /* 一条消息（用户和角色都在内） */ }\n.mes_block { /* 一条消息的内容块 */ }\n.mes_text { /* 消息正文，改气泡主要改它 */ }\n.avatar { /* 头像容器 */ }\n.avatar img { /* 头像图片本身 */ }',
      },
    ],
    refs: ['#chat', '#send_form', '#top-bar', '.mes', '.mes_block', '.mes_text', '.avatar', '.avatar img'],
  },
  {
    id: 'root-vars',
    title: '3 · 全局变量 :root：一次改，全站跟着变',
    summary: ':root 代表整个网页最外层。在它里面用 --名字 定义变量，别处用 var(--名字) 取用。换主题时只改变量，不用满文件找颜色。',
    terms: [
      { term: '变量定义', official: 'CSS 自定义属性', plain: '在 :root 里写 --主色: #e8c27a;，名字必须以 -- 开头，区分大小写。', code: '--theme-accent: #e8c27a;' },
      { term: '变量使用', official: 'var() 函数', plain: '用 var(--theme-accent) 取变量；还可以写兜底值 var(--theme-accent, #e8c27a)。', code: 'color: var(--theme-accent, #e8c27a);' },
      { term: '字体变量', official: 'font-family 变量', plain: '把整套字体存进变量，body 用 var() 引用；字体需要设备已安装或网页已加载。', code: '--theme-font: "Noto Serif SC", serif;' },
      { term: '图床前缀变量', official: 'url() 变量', plain: '把图床域名存成 --img-host 方便记（例如 https://i.example.com/），但 CSS 不能把字符串直接拼进 url()；真正用图时，把完整图片地址存成 --theme-img: url("https://…")，或直接写 url("https://…")。', code: '--theme-img: url("https://i.example.com/bg.webp");' },
    ],
    steps: [
      '在「配方与属性 → 全局变量」点“字体变量 / 主色 / 背景图源 / 图床前缀”，会自动生成一条变量和对应的 :root 代码。',
      '想全站字体跟着变：勾选字体变量后面的“应用到全站文字”。',
      '在任意属性或自定义声明里写 var(--变量名) 引用它。',
      '点“复制 :root 代码”可以把整段变量带走。',
    ],
    examples: [
      {
        title: ':root 变量完整参考',
        note: '变量只是存东西，真正生效要有人在后面 var() 引用它。',
        code: ':root {\n  --theme-font: "Noto Serif SC", "Songti SC", serif;\n  --theme-accent: #e8c27a;\n  --theme-bg: #10141c;\n  --theme-img: url("https://i.example.com/bg.webp");\n  --theme-radius: 16px;\n}\n\nbody {\n  font-family: var(--theme-font);\n  background-image: var(--theme-img);\n  background-size: cover;\n  background-position: center;\n  background-attachment: fixed;\n}\n\n.mes_text {\n  border: 1px solid var(--theme-accent);\n  border-radius: var(--theme-radius);\n}',
      },
    ],
  },
  {
    id: 'images',
    title: '4 · 图源、图床与裁剪：图片从哪来、怎么摆',
    summary: '图源就是“用哪张图”。本地图片会上传进素材库；图床是专门存图片并给你一个 HTTPS 直链的网站，把直链贴进工作台就行。',
    terms: [
      { term: '图源', official: 'image source', plain: '一张图片：本地文件（PNG/WebP/JPG/GIF/AVIF）或一条 HTTPS 图片直链。', code: 'url("https://…/a.webp")' },
      { term: '图床', official: 'image hosting', plain: '把图片上传后得到一个“直接打开就是图片”的网址。必须是 https 开头，浏览器能跨域读取，否则酒馆里可能不显示。', code: 'https://i.example.com/bg.webp' },
      { term: '铺满裁切', official: 'background-size: cover', plain: '图按比例放大到盖满整个区域，多出来的边被裁掉。', code: 'background-size: cover;' },
      { term: '完整显示', official: 'background-size: contain', plain: '图完整放进区域，可能留空。', code: 'background-size: contain;' },
      { term: '焦点', official: 'background-position / object-position', plain: '被裁切时留下哪一部分。center 居中，top 靠上，也可以写 50% 20%。', code: 'background-position: center top;' },
      { term: '裁切形状', official: 'clip-path / border-radius', plain: '把矩形裁成圆角、圆形或斜切角；clip-path 可做多边形，border-radius 可做圆角/胶囊/圆形。', code: 'clip-path: polygon(14px 0, 100% 0, 100% calc(100% - 14px), calc(100% - 14px) 100%, 0 100%, 0 14px);' },
      { term: '图片填充', official: 'object-fit', plain: '当选择器本身是 <img> 图片时用它：cover 裁切铺满，contain 完整显示，fill 拉伸。', code: 'object-fit: cover; object-position: center;' },
    ],
    steps: [
      '在「配方与属性 → 图片图源」上传本地图，或粘贴 HTTPS 直链后点“添加直链并选用”。',
      '在「配方与属性 → 裁剪」里选形状（圆形、胶囊、斜切角等）；图片的铺满/完整显示在图片图源里选。',
      '整站背景图：选「主背景层」#bg1 或网页整体 body，再选背景图。',
      '导出 CSS 时，本地图片会自动转成可携带的数据地址；在线图床保持原链接。',
    ],
    examples: [
      {
        title: '背景图 + 头像裁圆',
        note: '背景用 background-*，<img> 图片用 object-fit / object-position。',
        code: '#bg1 {\n  background-image: url("https://i.example.com/bg.webp");\n  background-size: cover;\n  background-position: center;\n  background-repeat: no-repeat;\n}\n\n.avatar img {\n  object-fit: cover;\n  object-position: center top;\n  border-radius: 50%;\n  border: 2px solid var(--theme-accent, #e8c27a);\n}',
      },
    ],
    refs: ['#bg1', 'body', '.avatar img', '.avatar'],
  },
  {
    id: 'material',
    title: '5 · 颜色、材质面、纹理与质量',
    summary: '同一个区域，换一种材质面就像换了一种材料：玻璃会透、金属会反光、纸张有颗粒。工作台的「材质面」会一次生成底色、渐变、边框和阴影，你只需要挑一个再调颜色和强度。',
    terms: [
      { term: '颜色写法', official: 'hex / rgb / rgba / hsl', plain: '#e8c27a 是十六进制；rgba(232,194,122,.4) 最后一位是透明度，0 全透 1 不透。', code: 'rgba(232, 194, 122, 0.4)' },
      { term: '材质面', official: 'surface / material', plain: '底色 + 渐变高光 + 边框 + 阴影 + 模糊的组合，决定“摸起来像什么”。', code: 'background: linear-gradient(135deg, rgba(255,255,255,.34), rgba(255,255,255,.05));' },
      { term: '背景模糊', official: 'backdrop-filter', plain: '把元素背后的画面模糊掉，毛玻璃的关键。部分旧浏览器不支持。', code: 'backdrop-filter: blur(12px) saturate(1.25);' },
      { term: '纹理', official: 'texture / pattern', plain: '叠在底色上的小图案：噪点、网格、圆点、扫描线、斜纹。用 SVG data URI 或 repeating-linear-gradient 生成，不依赖外部图片。', code: 'background-image: url("data:image/svg+xml,…");' },
      { term: '质量 / 质感', official: 'shadow / border / filter', plain: '阴影分轻柔、悬浮、内凹、发光、描边光圈；滤镜可以调对比度和饱和度，让画面更“锐”或更柔和。', code: 'box-shadow: 0 14px 34px rgba(0,0,0,.3);' },
      { term: '滤镜', official: 'filter', plain: '对元素整体调色：brightness() 亮度、contrast() 对比度、saturate() 饱和度、blur() 模糊。', code: 'filter: brightness(1.05) saturate(0.9);' },
    ],
    steps: [
      '选中一个区域，到「配方与属性 → 当前区域的配方」。',
      '在材质面里点一个（毛玻璃 / 哑光磨砂 / 拉丝金属 / 纸张 / 霓虹灯牌 / 皮革），预览立刻变化。',
      '调主色、强度、圆角；再选纹理和纹理强度，让它有细节。',
      '质感选“跟随材质”或单独指定阴影；满意后点“复制配方 CSS”带走。',
    ],
    examples: [
      {
        title: '毛玻璃 + 噪点纹理 + 悬浮投影',
        note: '这是「材质面：毛玻璃 + 纹理：噪点 + 质感：悬浮投影」大致生成的写法。',
        code: '.mes_text {\n  background-color: rgba(143, 183, 232, 0.16);\n  background-image: url("data:image/svg+xml,%3Csvg … %3E"), linear-gradient(135deg, rgba(255,255,255,.34), rgba(255,255,255,.05) 55%, rgba(255,255,255,.18));\n  background-size: 160px 160px, 100% 100%;\n  background-repeat: repeat, no-repeat;\n  background-position: center;\n  backdrop-filter: blur(12px) saturate(1.25);\n  -webkit-backdrop-filter: blur(12px) saturate(1.25);\n  border: 1px solid rgba(255,255,255,.37);\n  box-shadow: 0 14px 34px rgba(0,0,0,.3), 0 3px 8px rgba(0,0,0,.22);\n  border-radius: 14px;\n}',
      },
      {
        title: '纯 CSS 纸张颗粒（不用图片）',
        note: '用 repeating-linear-gradient 也能做很轻的纸纹，兼容性最好。',
        code: '.mes_block {\n  background-color: #f1e7d3;\n  background-image: repeating-linear-gradient(0deg, rgba(0,0,0,.035) 0 1px, transparent 1px 4px);\n  border: 1px solid rgba(0,0,0,.14);\n  border-radius: 12px;\n  box-shadow: inset 0 0 40px rgba(0,0,0,.06);\n}',
      },
    ],
  },
  {
    id: 'layout',
    title: '6 · 边距、位置与层级：东西摆在哪',
    summary: '留白用 padding / margin，挪位置用 position / transform，叠放用 z-index。新手最容易在这里把酒馆原本的布局弄乱，所以先小数值试。',
    terms: [
      { term: '内边距', official: 'padding', plain: '边框往里、内容往外的那圈空白。气泡里文字离边框远一点，就加 padding。', code: 'padding: 12px 16px;' },
      { term: '外边距', official: 'margin', plain: '元素和邻居之间的空白。想让两条消息离远一点，加 margin-bottom。', code: 'margin: 0 0 10px;' },
      { term: '定位', official: 'position', plain: 'static 默认；relative 相对自己挪一点；absolute 相对最近的定位祖先；fixed 固定在屏幕；sticky 滚动到顶时粘住。', code: 'position: fixed; top: 12vh; left: 12vw;' },
      { term: '变换', official: 'transform', plain: 'translate 平移、rotate 旋转、scale 缩放，不影响其他元素排版。', code: 'transform: translate(0, -4px) rotate(-1deg) scale(1.02);' },
      { term: '层级', official: 'z-index', plain: '数字越大越靠上，只在定位元素或弹性子项上生效。', code: 'z-index: 20;' },
      { term: '自适应单位', official: 'vw / vh / % / clamp()', plain: 'vw 是屏幕宽度的 1%，vh 是高度 1%；clamp(最小, 理想, 最大) 可以让手机电脑都好看。', code: 'width: clamp(260px, 80vw, 720px);' },
    ],
    steps: [
      '「配方与属性 → 页面位置与重排」可以把整个区域固定到屏幕上；「配方 → 位移 / 旋转 / 缩放 / 层级」做小幅调整。',
      '先在电脑预览里调好，再切到“手机”预览检查一遍。',
      '如果挪完之后别的区域错位了，多半是 position 或 width 写得太硬，先恢复默认排版再试。',
    ],
    examples: [
      {
        title: '让气泡稍微浮起来、留一点间距',
        note: '只动自己的区域，不改酒馆原本的排列。',
        code: '.mes {\n  margin-bottom: 10px;\n}\n\n.mes_text {\n  padding: 12px 16px;\n  transform: translateY(-2px);\n  position: relative;\n  z-index: 1;\n}',
      },
    ],
  },
  {
    id: 'cascade',
    title: '7 · 为什么改了不生效：优先级与 !important',
    summary: '同一条规则被别的规则盖住，是新手最常遇到的坑。CSS 按“谁更具体、谁写得更晚、谁带 !important”决定赢家。',
    terms: [
      { term: '优先级', official: 'specificity', plain: '#id 比 .class 强，.class 比标签名（如 div）强；.mes .mes_text 比单独 .mes_text 强。', code: '.mes .mes_text  /* 比 .mes_text 更强 */' },
      { term: '先后顺序', official: '层叠顺序', plain: '一样具体时，写在后面的赢。工作台里“规则覆盖顺序”数字越大越靠后。', code: '/* 后写的覆盖先写的 */' },
      { term: '强制优先', official: '!important', plain: '让这一条盖过普通规则；能用更具体的选择器解决就别滥用，否则以后很难改。', code: 'color: #fff !important;' },
      { term: '作用范围', official: 'selector scope', plain: '“所有匹配位置”改全部同类；“仅刚才点选的这一处”只改一个元素；“同类消息”只改同一角色消息里的这一处。', code: '' },
      { term: '行内样式', official: 'inline style', plain: '写在 HTML 标签 style="" 里的样式优先级很高，通常需要 !important 或 JS 才能改。', code: '' },
    ],
    steps: [
      '先确认选择器真的命中：在真实预览里点一下那个元素，看面板显示的类名是否和你的选择器一致。',
      '再看是不是被更具体的选择器盖住：在「辅助工具 → 规则整合与潜在覆盖」里看提示。',
      '还不行再加“必要时强制优先”（!important），一次只加一条。',
      '浏览器开发者工具里能看某条样式被哪一行划掉，但工作台里点选 + 预览已经能解决大多数情况。',
    ],
    examples: [
      {
        title: '从弱到强的写法',
        note: '优先用更具体的选择器，不要一上来就 !important。',
        code: '.mes_text { color: #fff; }              /* 普通 */\n#chat .mes_text { color: #fff; }         /* 更具体 */\n#chat .mes_text { color: #fff !important; } /* 最后手段 */',
      },
    ],
  },
  {
    id: 'full-example',
    title: '8 · 一套完整参考：从 :root 到消息气泡',
    summary: '把前面几章拼起来：全局变量存字体和主色，背景用图床直链，气泡用毛玻璃材质，头像裁圆，输入栏加一点纹理。可以整段复制到「CSS / JS 代码」里再改。',
    steps: [
      '整段复制后先粘贴到「CSS / JS 代码」，预览会立刻显示。',
      '把 --theme-img 的地址换成你自己的图床直链，或者删掉背景那一段。',
      '逐段注释掉不想要的部分（在 CSS 里用 /* 和 */ 包起来），看预览变化。',
    ],
    examples: [
      {
        title: '完整参考 CSS（可直接复制）',
        note: '作者：Gugethub。仅作学习参考，请换成你自己的图源和配色。',
        code: '/* 作者：Gugethub */\n:root {\n  --theme-font: "Noto Serif SC", "Songti SC", serif;\n  --theme-accent: #e8c27a;\n  --theme-bg: #0e1219;\n  --theme-img: url("https://i.example.com/bg.webp");\n  --theme-radius: 16px;\n}\n\nbody {\n  font-family: var(--theme-font);\n  background-color: var(--theme-bg);\n  background-image: var(--theme-img);\n  background-size: cover;\n  background-position: center;\n  background-attachment: fixed;\n}\n\n#chat {\n  background: rgba(8, 12, 20, 0.45);\n  backdrop-filter: blur(6px);\n}\n\n.mes {\n  margin-bottom: 10px;\n}\n\n.mes_text {\n  background-color: rgba(143, 183, 232, 0.14);\n  background-image: linear-gradient(135deg, rgba(255,255,255,.32), rgba(255,255,255,.04) 55%, rgba(255,255,255,.16));\n  background-size: 100% 100%;\n  background-repeat: no-repeat;\n  backdrop-filter: blur(12px) saturate(1.25);\n  -webkit-backdrop-filter: blur(12px) saturate(1.25);\n  border: 1px solid rgba(255,255,255,.34);\n  border-radius: var(--theme-radius);\n  box-shadow: 0 8px 28px rgba(0,0,0,.26), inset 0 1px 0 rgba(255,255,255,.4);\n  padding: 12px 16px;\n  color: #f4f1ea;\n}\n\n.avatar img {\n  border-radius: 50%;\n  object-fit: cover;\n  border: 2px solid var(--theme-accent);\n  box-shadow: 0 0 12px rgba(232, 194, 122, 0.35);\n}\n\n#send_form {\n  background-color: rgba(14, 18, 25, 0.86);\n  background-image: repeating-linear-gradient(135deg, rgba(255,255,255,.035) 0 6px, transparent 6px 16px);\n  border-top: 1px solid var(--theme-accent);\n}',
      },
    ],
    refs: ['body', '#chat', '.mes', '.mes_text', '.avatar img', '#send_form'],
  },
  {
    id: 'ai',
    title: '9 · 怎么对 AI 许愿，它才会教你又改对',
    summary: '把想法说成“区域 + 材质 + 颜色 + 图源 + 不要动的地方”，AI 会先读当前代码和真实页面，再给草稿和参考。不会的地方直接问它“教我怎么美化…”。',
    steps: [
      '说清楚区域：用大白话或类名都行，例如“聊天气泡 .mes_text”。',
      '说清楚想要的样子：材质（毛玻璃/纸张/金属）、颜色、图源或图床直链、圆角、要不要发光。',
      '说清楚边界：“只改消息气泡，别动顶栏和输入框”。',
      '不会就问：“教我怎么美化头像，先告诉我类名和每一步”。AI 的回复会带“参考”类名，点一下可以复制，点「说明」看它是什么。',
      '草稿会先临时显示在真实酒馆页面，检查后点“接受并保存到作品”；不满意就丢弃。',
      '没有配置 AI 时，工作台也会用本地目录帮你找类名、给参考代码（在“AI 许愿”里直接输入想找的区域）。',
    ],
    examples: [
      {
        title: '一句好用的许愿模板',
        note: '直接改成你要的内容发出去。',
        code: '教我把聊天气泡（.mes_text）改成半透明毛玻璃，主色 #8fb7e8，圆角 16px，加一点噪点纹理；只改消息气泡，不要动顶栏、输入栏和字体。先告诉我用的是哪个类名，再给完整 CSS。',
      },
      {
        title: '新手提问模板',
        note: '问“怎么美化 X”时，AI 会先解释再给参考。',
        code: '我想美化角色头像，但不知道类名。请先告诉我对应的类名和它在页面里的位置，再一步步教我改圆角、描边和发光。',
      },
    ],
  },
  {
    id: 'glossary',
    title: '10 · 术语小词典（白话 ↔ 官方）',
    summary: '看到英文术语不用慌，点前面的词就能复制。',
    terms: [
      { term: '类名', official: 'class', plain: '页面元素的工种名，CSS 里写 .名字。' },
      { term: '编号', official: 'id', plain: '全页唯一的名字，CSS 里写 #名字。' },
      { term: '选择器', official: 'selector', plain: '告诉 CSS 要改哪些元素的那段文字，例如 .mes .mes_text。' },
      { term: '变量', official: 'CSS custom property / :root', plain: '存起来反复用的值，--名字 定义，var(--名字) 使用。' },
      { term: '图源', official: 'image source', plain: '一张图片：本地文件或 HTTPS 直链。' },
      { term: '图床', official: 'image hosting', plain: '把图片变成 HTTPS 直链的网站。' },
      { term: '材质面', official: 'surface / material', plain: '底色、渐变、边框、阴影、模糊的组合。' },
      { term: '纹理', official: 'texture / pattern', plain: '叠在底色上的颗粒、线条、圆点。' },
      { term: '裁剪', official: 'crop / clip-path / border-radius', plain: '把矩形裁成圆角、圆形、斜切角，或决定图片裁掉哪部分。' },
      { term: '质量 / 质感', official: 'shadow / border / filter', plain: '阴影、发光、描边、对比度、饱和度。' },
      { term: '边距', official: 'margin / padding', plain: '外面和别人之间的空（margin），里面离边框的空（padding）。' },
      { term: '位置', official: 'position / transform', plain: '放在哪、往哪挪、转多少度、放大缩小。' },
      { term: '层级', official: 'z-index', plain: '谁压在谁上面。' },
      { term: '优先级', official: 'specificity / !important', plain: '两条规则打架时谁赢。' },
      { term: '伪元素', official: '::before / ::after', plain: '给元素加一层不存在的装饰节点。' },
    ],
  },
];

export function guideChapter(id) {
  return GUIDE_CHAPTERS.find((chapter) => chapter.id === id) || GUIDE_CHAPTERS[0];
}

export function guideCheatSheet() {
  return [
    '美化组成：全局变量(:root 字体/主色/图源/图床前缀) → 区域与类名 → 图源与裁剪 → 颜色 → 材质面 → 纹理与质量 → 边距/位置/层级 → 预览检查。',
    '类名=class（.名字），编号=id（#名字）；后代用空格，直接子元素用 >，状态用 :hover/:focus，装饰层用 ::before/::after。',
    '材质面预设：毛玻璃(glass)、哑光磨砂(matte)、拉丝金属(metal)、纸张(paper)、霓虹灯牌(neon)、皮革(leather)。',
    '纹理预设：噪点(noise)、网格(grid)、圆点(dots)、扫描线(scanlines)、斜纹(stripes)。',
    '裁剪：圆角卡片/胶囊/圆形/拱门/斜切角；图片铺满裁切 background-size:cover 或 object-fit:cover。',
    '质感：阴影(soft/lift/inner/glow/ring)、滤镜(filter)、背景模糊(backdrop-filter)。',
    '新手找类名：在真实预览里点选元素 → 面板显示类名 → 可把类名直接发到代码区；或按白话名搜目录。',
  ].join('\n');
}

// ---------- 区域说明 ----------

export const GROUP_NOTES = {
  '01 整个页面与加载画面': { what: '整个网页的底色、默认字体，以及启动时的加载画面。', how: '想改全站字体、页面底色或背景图，从这里开始。' },
  '02 顶栏和抽屉开关': { what: '最上方那排功能图标，以及点开后从左右滑出的抽屉面板。', how: '顶栏背景用 #top-bar，图标和抽屉容器用 .drawer / .drawer-icon。' },
  '03 聊天消息的整体外观': { what: '一条条聊天消息的外框、气泡、头像和它们之间的排列。', how: '改气泡主要找 .mes_text，改整条消息间距找 .mes。' },
  '04 正文里的文字和排版': { what: '消息正文里的字体、字号、行距、引用、代码块和列表。', how: '改正文文字颜色和大小，选 .mes_text；改段落和强调用它的子元素。' },
  '05 消息头像和头像大图': { what: '消息旁的小头像，以及点开后的角色大图。', how: '头像容器 .avatar，图片本身 .avatar img；想裁圆或加框选图片本身。' },
  '06 消息操作和回复切换': { what: '每条消息下方或侧边的编辑、删除、重生成、切换回复等小按钮。', how: '只改按钮外观，不要隐藏它们，否则会点不到。' },
  '07 思考区域': { what: '角色思考过程/推理内容的折叠区域。', how: '想让它不那么显眼，可以调底色、字号和边框。' },
  '08 输入栏和底部菜单': { what: '页面最下方输入文字、发送消息和旁边菜单按钮的区域。', how: '输入栏容器 #send_form，输入框 #send_textarea。' },
  '09 消息附件和媒体': { what: '消息里的图片、音频、文件等附件。', how: '调圆角、最大宽度和边框，别把宽度写死。' },
  '10 角色管理入口和列表': { what: '顶栏打开的角色列表、角色卡片和搜索框。', how: '角色卡外框和头像可以分别调；注意区分列表头像和卡片页头像。' },
  '11 角色创建和编辑': { what: '新建/编辑角色时填名字、描述、头像的表单。', how: '多调输入框底色、边框和圆角，别动字段宽度太多。' },
  '12 用户人设列表': { what: '用户自己（你）的人设列表。', how: '和角色列表类似，但类名带 user。' },
  '13 用户人设编辑和关联': { what: '编辑用户人设、关联头像的表单。', how: '调表单和头像外框即可。' },
  '14 群聊设置和成员': { what: '群聊成员列表、启用开关和群聊设置。', how: '成员头像和开关状态都可以单独调。' },
  '15 标签和标签管理': { what: '角色/聊天标签的彩色小标签。', how: '标签圆角和底色最常改，文字颜色要保证看得清。' },
  '16 世界书面板和条目': { what: '世界书（World Info）面板和里面的条目卡片。', how: '条目底色、边框、关键字高亮都可以调。' },
  '17 AI 参数和预设': { what: '温度、最大回复长度等 AI 参数滑块和预设选择。', how: '调滑块和输入框外观，别把滑块弄到看不见。' },
  '18 提示词管理器': { what: '系统提示词、角色提示词的列表和编辑区。', how: '多调底色、边框、等宽字体。' },
  '19 API 连接和模型': { what: '连接 AI 服务的地址、密钥、模型选择区域。', how: '只调外观，不要用样式遮挡输入框。' },
  '20 高级格式和系统提示词': { what: '高级格式、系统提示词相关的设置项。', how: '调表单控件即可。' },
  '21 用户设置和主题管理': { what: '用户设置面板、主题选择、界面字号等。', how: '主题卡片和开关按钮最常改。' },
  '22 背景管理和文件夹': { what: '背景图库、背景文件夹和背景预览。', how: '背景缩略图的圆角和悬停效果很好调。' },
  '23 历史聊天和聊天文件': { what: '历史聊天记录列表和导入/导出聊天文件。', how: '聊天条目的底色、选中态、时间文字都可以调。' },
  '24 作者注释 CFG 和概率窗口': { what: '作者注释和 CFG 相关的滑块与开关。', how: '调控件外观，保留可见性。' },
  '25 欢迎页和账号页面': { what: '第一次打开酒馆时的欢迎页、登录与账号入口。', how: '欢迎页的大标题和按钮可以调，注意手机宽度。' },
  '26 所有面板通用控件': { what: '很多面板都会用到的输入框、按钮、下拉框、开关。', how: '改这里会影响一大片面板，建议先小范围试。' },
  '27 弹窗和旧版对话框': { what: '确认弹窗、输入对话框和旧版 popup。', how: '弹窗容器、标题、按钮都可以调。' },
  '28 分页 下拉菜单 提示和滚动条': { what: '分页按钮、下拉菜单、悬浮提示和滚动条。', how: '滚动条颜色和宽度很影响观感，建议细一点。' },
  '29 布局工具和状态名': { what: '布局工具条和状态文字。', how: '调状态文字颜色和工具条底色。' },
  '30 扩展面板和扩展管理': { what: '扩展设置面板和扩展管理列表。', how: '扩展卡片和开关可以调。' },
  '31 正则 快捷回复 翻译和记忆': { what: '正则、快捷回复、翻译、记忆等扩展的界面。', how: '按扩展分别调，注意不要盖住按钮。' },
  '32 表情 图库 生图 语音和资源': { what: '表情、图库、生图、语音和资源管理的界面。', how: '缩略图圆角和悬停效果最常改。' },
  '33 正则编辑器内部': { what: '正则编辑器里的输入框和脚本区域。', how: '调等宽字体和底色。' },
  '34 快捷回复内部': { what: '快捷回复的按钮和列表。', how: '按钮圆角、悬停底色好调。' },
  '35 数据库和文件管理内部': { what: '数据库、文件管理相关的列表和工具条。', how: '调列表和工具按钮。' },
  '36 连接配置内部': { what: 'API 连接配置的内部字段。', how: '调输入框外观。' },
  '37 摘要和向量设置内部': { what: '摘要与向量相关的设置项。', how: '调表单控件。' },
  '38 表情 图片描述和翻译内部': { what: '表情、图片描述、翻译相关的内部面板。', how: '调卡片和按钮。' },
  '39 语音设置内部': { what: '语音播放和语音设置界面。', how: '调播放按钮和滑块。' },
  '40 欢迎页最近聊天内部': { what: '欢迎页上的最近聊天列表。', how: '调条目底色和悬停。' },
  '41 登录与密码恢复': { what: '登录页和密码恢复表单。', how: '调输入框和按钮。' },
  '参考主题中实际用到的类名': { what: '参考主题 CSS 里真实出现过的酒馆类名。', how: '这些类名在主题里被用过，适合直接参考写法；仍建议在真实预览里确认。' },
  '本地扩展样式中引用的酒馆类名': { what: '本地扩展样式里引用到的酒馆类名。', how: '来自扩展样式，可能只在装了对应扩展时出现。' },
  '完整教程补充的头像相关类名': { what: '教程里补充的头像相关类名。', how: '头像容器和头像图片要分开调。' },
  '42 官方源码 class 名称索引': { what: '从固定版本酒馆官方源码里扫描出来的 class 类名清单。', how: '它们不一定在当前页面出现；先在真实预览里打开对应面板或点选确认，再加入项目。' },
  '43 官方源码 id 名称索引': { what: '从固定版本酒馆官方源码里扫描出来的 id 名称清单。', how: '先在真实预览里确认页面确实有这个编号，再加入项目。' },
  '44 官方内置依赖 class/id 索引': { what: '酒馆内置依赖（第三方库）里的类名和编号。', how: '多见于日期选择器、弹窗等组件，先在预览里确认。' },
  '44 官方源码复合 CSS 规则': { what: '官方源码样式表里出现过的完整选择器组合。', how: '适合参考选择器怎么写，但可能只针对某个状态或子元素。' },
  '45 官方内置依赖复合规则': { what: '内置依赖样式表里的完整选择器组合。', how: '适合参考，先在预览里确认命中。' },
};

export function groupNote(group) {
  return GROUP_NOTES[group] || {
    what: `「${group}」这一组页面区域。`,
    how: '先加入项目或到真实预览里点选它，再改颜色、材质、边距和位置；改完记得看预览。',
  };
}

export function exampleCss(target) {
  const selector = String(target?.selector || '').trim();
  if (!selector) return '';
  const label = String(target?.label || '').replace(/[\r\n*]/g, ' ').slice(0, 40);
  if (/avatar/i.test(selector)) {
    return `/* ${label} */\n${selector} {\n  object-fit: cover;\n  object-position: center;\n  border-radius: 50%;\n  border: 2px solid var(--theme-accent, #e8c27a);\n  box-shadow: 0 0 12px rgba(232, 194, 122, 0.35);\n}`;
  }
  if (/\.mes(?:[_-]|\b)/.test(selector) || selector === '.mes') {
    return `/* ${label} */\n${selector} {\n  background-color: rgba(143, 183, 232, 0.14);\n  background-image: linear-gradient(135deg, rgba(255,255,255,.32), rgba(255,255,255,.04));\n  backdrop-filter: blur(10px) saturate(1.2);\n  border: 1px solid rgba(255,255,255,.3);\n  border-radius: 14px;\n  padding: 10px 14px;\n  box-shadow: 0 6px 20px rgba(0,0,0,.22);\n}`;
  }
  if (/top-bar|drawer|send_form|bg1|body/.test(selector)) {
    return `/* ${label} */\n${selector} {\n  background-color: rgba(14, 18, 25, 0.86);\n  background-image: linear-gradient(180deg, rgba(255,255,255,.06), rgba(0,0,0,.12));\n  border: 1px solid rgba(255,255,255,.12);\n  box-shadow: 0 6px 18px rgba(0,0,0,.22);\n}`;
  }
  return `/* ${label} */\n${selector} {\n  background-color: rgba(143, 183, 232, 0.12);\n  border: 1px solid rgba(255,255,255,.22);\n  border-radius: 12px;\n  padding: 8px 12px;\n}`;
}

export function describeTarget(target, { live } = {}) {
  if (!target) return null;
  const group = String(target.group || '');
  const note = groupNote(group);
  const source = target.source === 'official-source' ? 'official-source'
    : /内置依赖/.test(group) ? 'dependency'
      : 'curated';
  const official = source === 'curated'
    ? '来自整理过的酒馆美化手册 / 主题资料；目录保留原始选择器。'
    : source === 'dependency'
      ? '来自官方内置依赖（第三方库）的静态索引，可能只在特定组件出现。'
      : `固定官方源码提交 ${target.sourceCommit || '未知'} · ${(target.sourceFiles || []).join(' · ') || '静态扫描候选'}${target.sourceFileCount ? `（${target.sourceFileCount} 个文件）` : ''}。这是静态候选，未在你的酒馆运行时逐项验证。`;
  let what;
  if (source === 'official-source') {
    const kindName = target.sourceKind === 'id' ? '页面编号（id）' : target.sourceKind === 'rule' ? '组合选择器' : '样式类名（class）';
    what = `这是酒馆官方源码里出现过的${kindName}：${target.selector}。它来自固定版本的源码静态索引，当前页面不一定用到了它，也不一定会显示。`;
  } else {
    what = `「${target.label}」指的是酒馆页面里的这个位置，对应的 CSS 选择器是 ${target.selector}。页面里所有匹配 ${target.selector} 的元素都会受它影响。${note.what}`;
  }
  const how = source === 'official-source' ? [
    '先在「真实预览」里打开对应面板，或用「点选当前页面区域」确认它真的存在。',
    `确认后点「加入项目」，再到「配方与属性」里调材质、颜色、边距和位置；也可以直接写 ${target.selector} { … }。`,
    '如果加入后预览没有任何变化，说明当前页面没用到这个类名；换一个目录里标着“当前页可见”的项，或直接在预览里点选。',
  ] : [
    `点「加入项目」，左侧会多出这个区域；到「配方与属性」里调颜色、材质、纹理、裁剪、边距和位置。`,
    '或者点「真实预览 → 点选当前页面区域」，在真实酒馆页面点一下它，再点「类名发到代码区」，选择器会直接写进 CSS 编辑框。',
    `也可以自己在「CSS / JS 代码」里写 ${target.selector} { … }；不知道写什么，先复制下面的参考代码，只改颜色试效果。`,
    `通用做法：${note.how}`,
  ];
  let liveNote = '预览还没加载完成，暂时不能统计当前页面命中数量。';
  if (live && typeof live === 'object') {
    if (live.error) liveNote = '这个选择器在当前浏览器里无法直接查询（可能是特殊写法）；可以在真实预览里用「点选当前页面区域」确认。';
    else if (live.total > 0) liveNote = `当前真实预览里匹配到 ${live.total} 个元素，其中 ${live.visible} 个在可见区域。`;
    else liveNote = '当前真实预览里没有匹配到这个选择器——可能这个面板还没打开，或当前酒馆版本没有这个区域。';
  }
  return {
    title: target.label,
    selector: target.selector,
    group,
    source,
    official,
    what,
    how,
    example: exampleCss(target),
    liveNote,
    tip: '预览只在工作台里临时显示，不会写入酒馆的 #customCSS；满意后把 CSS 导出到本地文件再自己使用。',
    tutorialId: source === 'official-source' ? 'selectors' : 'composition',
    canAdd: !!target.id,
    targetId: target.id || '',
  };
}

// ---------- 本地类名检索（教新手找类名用） ----------

const SEARCH_SYNONYMS = {
  '聊天气泡': ['mes_text', 'mes_block'],
  '气泡': ['mes_text', 'mes_block'],
  '消息': ['mes', 'mes_block', 'mes_text'],
  '头像': ['avatar'],
  '顶栏': ['top-bar', 'top-settings-holder'],
  '顶部栏': ['top-bar', 'top-settings-holder'],
  '输入框': ['send_form', 'send_textarea'],
  '输入栏': ['send_form', 'send_textarea'],
  '输入区': ['send_form', 'send_textarea'],
  '背景': ['bg1', 'body'],
  '字体': ['body', 'font'],
  '世界书': ['WorldInfo', 'world'],
  '角色卡': ['character'],
  '角色列表': ['rm_print', 'character'],
  '按钮': ['button'],
  '弹窗': ['popup', 'dialog'],
  '侧栏': ['drawer'],
  '抽屉': ['drawer'],
  '滚动条': ['scrollbar'],
  '预设': ['preset'],
  '提示词': ['prompt'],
  '表情': ['expression'],
  '标签': ['tag'],
  '图片': ['img'],
  '加载': ['preloader'],
  '加载画面': ['preloader'],
  '主题': ['theme'],
  '设置': ['settings'],
  '扩展': ['extensions'],
  '群聊': ['group'],
  '人设': ['persona'],
};

const STOP_WORDS = ['的', '类名', '选择器', '是什么', '什么', '怎么', '怎样', '如何', '美化', '请问', '一下', '我', '想', '要', '把', '改成', '换成', '帮我', '教', '吗', '呢', '？', '?', '。', '，', ',', '、'];

function queryTokens(query) {
  let text = String(query || '').toLowerCase();
  for (const word of STOP_WORDS) text = text.split(word).join(' ');
  const tokens = text.split(/[\s,，。；;、/|+]+/).map((item) => item.trim()).filter((item) => item.length >= 1);
  const expanded = [];
  for (const [key, list] of Object.entries(SEARCH_SYNONYMS)) {
    if (String(query || '').includes(key)) expanded.push(...list.map((item) => item.toLowerCase()));
  }
  return [...new Set([...tokens, ...expanded])].filter((item) => item.length >= 1).slice(0, 16);
}

export function searchTargets(targets, query, limit = 12) {
  const list = Array.isArray(targets) ? targets : [];
  const raw = String(query || '').trim().toLowerCase();
  if (!raw) return [];
  const tokens = queryTokens(raw);
  const scored = [];
  for (const target of list) {
    const label = String(target.label || '').toLowerCase();
    const group = String(target.group || '').toLowerCase();
    const selector = String(target.selector || '').toLowerCase();
    const haystack = `${label} ${group} ${selector}`;
    let score = 0;
    if (label === raw || selector === raw) score += 120;
    else if (label.includes(raw) || selector.includes(raw)) score += 60;
    for (const token of tokens) {
      if (token.length < 2 && !/^[.#]/.test(token)) continue;
      if (label.includes(token)) score += 22;
      if (selector.includes(token)) score += 16;
      if (group.includes(token)) score += 5;
    }
    if (!score) continue;
    if (target.source === 'official-source') score -= 8;
    if (/内置依赖/.test(group)) score -= 6;
    score += Math.min(6, String(target.label || '').length / 12);
    scored.push({ target, score });
  }
  scored.sort((left, right) => right.score - left.score || String(left.target.label).length - String(right.target.label).length);
  return scored.slice(0, limit).map((item) => item.target);
}

export function localTeachReply(prompt, targets, limit = 6) {
  const question = String(prompt || '').trim();
  const matches = searchTargets(targets, question, limit);
  if (!matches.length) {
    return {
      reply: `我在本地目录里没有找到和“${question}”直接对应的区域。可以换个更具体的词（例如“聊天气泡”“头像”“输入栏”“世界书”），或者打开「真实预览 → 点选当前页面区域」，直接在酒馆页面上点一下你想改的东西——点选后可以把类名直接发到代码区。`,
      steps: ['打开「真实预览」，点「点选当前页面区域」。', '点一下你想改的地方，面板会显示它的类名。', '点「类名发到代码区」，选择器会直接写进 CSS。'],
      references: [],
    };
  }
  const top = matches[0];
  const note = groupNote(top.group);
  return {
    reply: `我在本地目录里找到 ${matches.length} 个可能对应的位置，最接近的是「${top.label}」，类名是 ${top.selector}（${top.group}）。\n\n怎么确认：打开「真实预览」→「点选当前页面区域」→ 点一下你想改的地方；如果面板显示的类名和这里一致，就是它。\n\n${note.what} 确认后点参考里的「发到代码区」，会直接把选择器写进 CSS 编辑框。`,
    steps: ['先只改 background-color 或 border，看预览有没有反应。', '确认位置后，再到「配方与属性」里加材质面、纹理、裁剪和边距。', '只改你想改的地方，其它区域和 :root 变量不要动。'],
    references: matches.map((target) => ({ label: target.label, selector: target.selector, group: target.group, targetId: target.id, why: groupNote(target.group).how })),
  };
}

// ---------- 剪贴板 ----------

export async function copyTextToClipboard(text, { navigator: nav = globalThis.navigator, document: doc = globalThis.document } = {}) {
  const value = String(text ?? '');
  if (!value) return false;
  try {
    if (nav?.clipboard?.writeText) {
      await nav.clipboard.writeText(value);
      return true;
    }
  } catch { /* 某些内嵌浏览器或权限限制下会失败，继续尝试传统方式。 */ }
  try {
    if (!doc?.body) return false;
    const area = doc.createElement('textarea');
    area.value = value;
    area.setAttribute('readonly', '');
    area.style.cssText = 'position:fixed;top:-1000px;left:-1000px;opacity:0;';
    doc.body.appendChild(area);
    area.select();
    area.setSelectionRange(0, value.length);
    const copied = !!doc.execCommand?.('copy');
    area.remove();
    return copied;
  } catch {
    return false;
  }
}
