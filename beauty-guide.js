// 面向零基础玩家的美化知识库：教程章节、术语、材质/纹理/裁剪/质感预设、区域说明与本地类名检索。
// 这里全部是纯数据和纯函数，不读写酒馆设置，也不执行任何外部代码。

import { newbieCardForTarget, newbieCardForSelector, PROPERTY_GLOSSARY } from './newbie-cards.js';
import { wordBreakdown } from './target-translate.js';
import { PLUGIN_TUTORIALS } from './plugin-system.js';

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
  const rule = `${clean} {\n${declarations.map((item) => `  ${item.property}: ${item.value};`).join('\n')}\n}`;
  // 酒馆的“关闭模糊”开关会给 body.no-blur * 加 !important 取消 backdrop-filter，
  // 还会用 body.no-blur #top-bar / #send_form 强制改回底色。
  // 材质要真的生效，必须再给一条优先级更高的规则，否则预览里看不到模糊或底色。
  const backdrop = declarations.find((item) => item.property === 'backdrop-filter');
  const background = declarations.find((item) => item.property === 'background-color');
  if (!backdrop && !background) return rule;
  const guard = [];
  if (background) guard.push(`  background-color: ${background.value.replace(/\s*!important\s*$/i, '')} !important;`);
  if (backdrop) {
    const blur = backdrop.value.replace(/\s*!important\s*$/i, '');
    guard.push(`  backdrop-filter: ${blur} !important;`, `  -webkit-backdrop-filter: ${blur} !important;`);
  }
  return `${rule}\n\n/* 酒馆关闭模糊（body.no-blur）时也保留材质底色和毛玻璃 */\nhtml body.no-blur ${clean} {\n${guard.join('\n')}\n}`;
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

const PLUGIN_CHAPTER_EXAMPLES = PLUGIN_TUTORIALS.map((tutorial) => ({
  title: `插件示例 · ${tutorial.title}`,
  note: `${tutorial.summary}（${tutorial.type.toUpperCase()} 插件；复制到「插件」页的新建插件或直接导入，先试运行再决定是否加入列表。示例作者：Gugethub）`,
  code: tutorial.code,
}));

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
    summary: '类名（class）是酒馆给每个区域起的英文名字，前面带一个点，例如 .mes_text；编号（id）全页唯一，前面带井号，例如 #chat。选择器就是“要改哪个（些）元素”的写法。写之前先弄清谁包着谁：:root 就是 <html>，页面最外层；父子关系写进选择器，不是把子规则塞进父规则的括号里。',
    terms: [
      { term: '类名', official: 'class', plain: '页面元素的“工种名”，很多元素可以共用。CSS 里写成 .mes_text，一个点开头。', code: '.mes_text' },
      { term: '编号', official: 'id', plain: '页面上唯一的名字。CSS 里写成 #chat，井号开头。', code: '#chat' },
      { term: '后代', official: '后代选择器（空格）', plain: '.mes 里的 .mes_text 写成 .mes .mes_text；只管里面，不管外面。', code: '.mes .mes_text' },
      { term: '直接子元素', official: '> 子选择器', plain: '只管紧挨着的下一层，用 > 连接。', code: '.mes > .mes_block' },
      { term: '状态', official: '伪类', plain: ':hover 是鼠标移上去，:focus 是输入框被选中，:first-child 是第一个。', code: '.mes:hover' },
      { term: '前置/后置装饰', official: '::before / ::after', plain: '不用改 HTML 就能给元素加一层装饰（图片、边框、光点），必须写 content。', code: '.mes_text::before' },
      { term: '最外层', official: ':root / <html>', plain: ':root 就是 <html> 这一层，整个页面最外面；变量通常写在这里。它不是“把子规则都塞进去的大括号”。', code: ':root { --theme-gold: #e8c27a; }' },
      { term: '层级树（谁包着谁）', official: 'DOM 树', plain: '页面像文件夹：<html> 里有 <body>，里面再有顶栏、聊天区、消息、正文。CSS 用选择器从外往里找，不靠括号套括号。', code: 'html → body → #chat → .mes → .mes_text' },
      { term: '正确的嵌套写法', official: '后代选择器 / 子选择器', plain: '父子/祖孙关系写在选择器里：空格是里面任意一层后代，> 是紧挨着的下一层。', code: '.mes .mes_text { color: #fff; }\n.mes > .mes_block { padding: 8px; }' },
      { term: '错误写法', official: '普通 CSS 不能括号套括号', plain: '普通 CSS 的 { } 里只能写“属性: 值;”。.a { .b { … } } 这种写法在酒馆自定义 CSS 里不要用；应写成 .a .b { … }。', code: '/* 正确 */\n.mes .mes_text { color: #fff; }\n/* 不要这样写 */\n.mes { .mes_text { color: #fff; } }' },
    ],
    steps: [
      '方法一（最准）：打开「真实预览」→「点选当前页面区域」→ 点你想改的东西；面板会显示它的类名。点「类名发到代码区」，选择器会直接写进 CSS 编辑框，光标停在花括号里。',
      '方法二（找白话名）：「选区域」页搜索“聊天气泡”“头像”“输入栏”等大白话，点右边的「说明」看它是什么、对应哪个类名、怎么用。',
      '方法三（找已有代码）：在「CSS 代码」页用“查找”定位已有选择器，照着改。',
      '方法四（找序号）：「酒馆页面位置」每一项都有稳定序号（如 #001、#123）。在搜索框输入 123 或 #123 就能定位；序号只用来找位置和问 AI，不会写进 CSS。',
      '不确定时先只改一行 background 或 border，看预览有没有反应——有反应就找对了。',
    ],
    examples: [
      {
        title: '最常见的几个酒馆类名',
        note: '先认这几个，80% 的聊天区美化都从这里开始。',
        code: '#chat { /* 整块聊天记录容器 */ }\n#send_form { /* 底部输入栏 */ }\n#top-bar { /* 顶栏背景 */ }\n.mes { /* 一条消息（用户和角色都在内） */ }\n.mes_block { /* 一条消息的内容块 */ }\n.mes_text { /* 消息正文，改气泡主要改它 */ }\n.avatar { /* 头像容器 */ }\n.avatar img { /* 头像图片本身 */ }',
      },
      {
        title: '层级树：从最外层找到消息正文',
        note: '这是按选择器推导的简化层级（不是酒馆完整 DOM）。缩进越深越在里层；写 CSS 时只把路径写进选择器，括号里只放属性。',
        code: ':root（就是 <html>，最外层）\n└─ body\n   └─ #chat（整块聊天记录容器）\n      └─ .mes（一条消息）\n         └─ .mes_block（消息内容区）\n            └─ .mes_text（消息正文，← 这条规则改这里）\n\n/* 正确：路径写在选择器里，括号里只写属性 */\n#chat .mes .mes_text {\n  color: #f4f1ea; /* 正文颜色 */\n  background-color: rgba(24, 24, 32, 0.55); /* 气泡底色 */\n}\n\n/* 错误：不要把子选择器塞进父规则括号里 */\n#chat .mes {\n  .mes_text { color: #f4f1ea; }\n}',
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
    title: '4 · 图源与引图：图片从哪来、怎么放进 CSS',
    summary: '零基础也能换图：先选图源（本地导入或 HTTPS 直链），再决定它铺满、居中还是平铺。下面每种写法都是完整 CSS，直接贴进「CSS 代码」即可，换图只改注释里标着“换图”的那一行。',
    terms: [
      { term: '本地图片导入', official: 'data:image 数据地址', plain: '在扩展里导入本地图片后，导出 CSS 时会自动把图片内嵌成 data:image/... 开头的长地址，换设备也能显示；不要手写电脑本地路径。', code: 'background-image: url("data:image/png;base64,...");' },
      { term: '图床直链', official: 'https:// 图片直链', plain: '把图片传到能公开访问的图床，拿到“直接打开就是图片”的 https 地址；不要用 blob:、file:// 或电脑路径（C:\\...），换设备或刷新就失效。', code: 'background-image: url("https://i.example.com/bg.webp");' },
      { term: 'CSS 引图写法', official: 'url()', plain: '地址放在 url("...") 的引号里；地址里有空格或括号时一定要加引号。', code: 'background-image: url("https://i.example.com/bg.webp");' },
      { term: '铺满或完整显示', official: 'background-size: cover / contain / auto / 固定宽度', plain: 'cover 铺满不变形（可能裁边）；contain 完整显示（可能留空）；auto 按图片原尺寸；也可以写 320px auto 固定宽度。', code: 'background-size: cover;' },
      { term: '图片位置', official: 'background-position', plain: 'center 居中，top 靠上，left bottom 左下，也可以写 50% 20% 或 12px 8px。', code: 'background-position: center;' },
      { term: '平铺方式', official: 'background-repeat', plain: 'no-repeat 只放一张；repeat 铺满；repeat-x 只横向铺；repeat-y 只纵向铺。', code: 'background-repeat: no-repeat;' },
      { term: '多层背景', official: '多层 background-image', plain: '用逗号把多层叠起来，写在最前面的在最上面。常用来“渐变蒙版 + 图片”或“纹理 + 图片”。', code: 'background-image: linear-gradient(rgba(0,0,0,.5), rgba(0,0,0,.5)), url("https://i.example.com/bg.webp");' },
      { term: '伪元素装饰图', official: '::before / ::after', plain: '不用改 HTML 就能加一张装饰图；必须写 content: ""，再用 position:absolute 摆到角落，pointer-events:none 不挡点击。', code: '.mes_text::after { content: ""; background: url("https://i.example.com/corner.png") center/contain no-repeat; }' },
      { term: '头像框', official: 'border-image / 叠加图片', plain: '用 border-image 把一张九宫格边框图当边框，或者在头像外层叠一张装饰图。', code: 'border-image: url("https://i.example.com/frame.png") 30 round;' },
      { term: '压暗蒙版', official: 'linear-gradient 叠在图片上', plain: '在图片地址前面加一层半透明黑色渐变，字就不会被亮背景吃掉；0.3~0.55 最常用。', code: 'background-image: linear-gradient(rgba(0,0,0,.45), rgba(0,0,0,.45)), url("https://i.example.com/bg.webp");' },
      { term: '透明度和混合', official: 'opacity / mix-blend-mode', plain: 'opacity 让整张图变透明；mix-blend-mode 让图片和底色叠色（multiply 压暗、screen 提亮、overlay 增强对比）。', code: 'opacity: 0.65; mix-blend-mode: multiply;' },
    ],
    steps: [
      '本地图：在扩展面板导入本地图片，导出 CSS 时自动内嵌成 data:image，换设备也能用。',
      '网络图：找一个能公开访问的 https 图片直链（直接打开就是图片），不要用 blob: 或本地路径。',
      '把下面任意一段完整代码复制到「CSS 代码」；换图时只改注释里写着“换图”的那一行 url("...")。',
      '改完看中央真实预览；背景类改 #bg1，气泡类改 .mes_text，头像类改 .avatar img。',
    ],
    examples: [
      {
        title: '背景图铺满并压暗（最常用）',
        note: '换图改第 3 行：把 url("...") 引号里的地址换成你的图片直链；第 3 行前面的 linear-gradient 是压暗蒙版。',
        code: '/* 作者：Gugethub */\n#bg1 {\n  background-image: linear-gradient(rgba(0, 0, 0, 0.45), rgba(0, 0, 0, 0.45)), url("https://i.example.com/bg.webp"); /* 换图改这一行的 url */\n  background-size: cover; /* 铺满整个背景层，不变形，多出的边会裁掉 */\n  background-position: center; /* 图片居中显示 */\n  background-repeat: no-repeat; /* 只放一张，不平铺 */\n}',
      },
      {
        title: '背景图完整显示（contain）',
        note: '换图改第 3 行 url；contain 会完整显示整张图，空出来的地方露出底色。',
        code: '/* 作者：Gugethub */\n#bg1 {\n  background-image: url("https://i.example.com/bg.webp"); /* 换图改这一行的 url */\n  background-size: contain; /* 完整显示整张图 */\n  background-position: center; /* 居中 */\n  background-repeat: no-repeat; /* 只放一张 */\n  background-color: #101018; /* 图没铺满时露出的底色 */\n}',
      },
      {
        title: '固定宽度 + 平铺',
        note: '换图改第 3 行 url；第 4 行 320px auto 是“宽 320px、高度按比例”，适合小图或纹理图。',
        code: '/* 作者：Gugethub */\n#bg1 {\n  background-image: url("https://i.example.com/pattern.png"); /* 换图改这一行的 url */\n  background-size: 320px auto; /* 固定宽度 320px，高度自动按比例 */\n  background-position: center top; /* 从上方居中开始铺 */\n  background-repeat: repeat; /* 横向纵向都平铺 */\n}',
      },
      {
        title: '只调背景位置',
        note: '换图改第 3 行 url；改第 4 行 background-position 可以决定画面留下哪一部分。',
        code: '/* 作者：Gugethub */\n#bg1 {\n  background-image: url("https://i.example.com/bg.webp"); /* 换图改这一行的 url */\n  background-position: center 20%; /* 上下位置：20% 更靠上，50% 居中 */\n  background-size: cover; /* 铺满 */\n  background-repeat: no-repeat; /* 只放一张 */\n}',
      },
      {
        title: '多层背景：纹理 + 渐变 + 图片',
        note: '换图改第 3 行的 url；用逗号分层，越靠前越在上面。',
        code: '/* 作者：Gugethub */\n#bg1 {\n  background-image: repeating-linear-gradient(135deg, rgba(255, 255, 255, 0.03) 0 2px, transparent 2px 10px), linear-gradient(rgba(8, 8, 16, 0.45), rgba(8, 8, 16, 0.45)), url("https://i.example.com/bg.webp"); /* 换图改这一行的 url */\n  background-size: auto, cover, cover; /* 每一层各自的尺寸 */\n  background-position: center, center, center; /* 每一层各自的位置 */\n  background-repeat: repeat, no-repeat, no-repeat; /* 每一层各自的平铺方式 */\n}',
      },
      {
        title: '伪元素放装饰图（气泡右下角）',
        note: '换图改第 10 行 url；装饰图建议用透明底 PNG/WebP，pointer-events:none 不会挡点击。',
        code: '/* 作者：Gugethub */\n.mes_text {\n  position: relative; /* 给装饰图当定位参照 */\n  padding-right: 36px; /* 右边留空，别让装饰压住字 */\n}\n.mes_text::after {\n  content: ""; /* 伪元素必须写 content 才会显示 */\n  position: absolute; /* 相对气泡定位 */\n  right: 8px; /* 离右边 8px */\n  bottom: 8px; /* 离底部 8px */\n  width: 24px; /* 装饰图宽度 */\n  height: 24px; /* 装饰图高度 */\n  background: url("https://i.example.com/corner.png") center / contain no-repeat; /* 换图改这一行的 url */\n  pointer-events: none; /* 不挡点击 */\n}',
      },
      {
        title: '头像框：border-image 九宫格边框',
        note: '换图改第 4 行 border-image 的 url；边框图四周要留出可拉伸的边，30 是切边宽度，round 表示自动平铺。',
        code: '/* 作者：Gugethub */\n.avatar img {\n  border: 6px solid transparent; /* 先留出边框厚度 */\n  border-image: url("https://i.example.com/frame.png") 30 round; /* 换图改这一行的 url */\n  border-radius: 50%; /* 想要圆头像再加这一行；九宫格边框本身是方形 */\n  object-fit: cover; /* 图片铺满不变形 */\n}',
      },
      {
        title: '头像框：外层叠加装饰图',
        note: '换图改第 9 行 url；外层用伪元素叠一张透明 PNG 头像框，不会挡住点头像。',
        code: '/* 作者：Gugethub */\n.avatar {\n  position: relative; /* 给叠加头像框当定位参照 */\n}\n.avatar img {\n  border-radius: 50%; /* 头像裁圆 */\n  object-fit: cover; /* 铺满不变形 */\n}\n.avatar::after {\n  content: ""; /* 必须写 content */\n  position: absolute; /* 叠在头像上面 */\n  inset: -4px; /* 四周比头像大 4px */\n  background: url("https://i.example.com/avatar-frame.png") center / contain no-repeat; /* 换图改这一行的 url */\n  pointer-events: none; /* 不挡点击 */\n}',
      },
      {
        title: '图片变暗：渐变蒙版叠在图上',
        note: '换图改第 3 行 url；改第 3 行 rgba 的最后一个数字（0.45）就能调压暗程度。',
        code: '/* 作者：Gugethub */\n.mes_text {\n  background-image: linear-gradient(rgba(0, 0, 0, 0.45), rgba(0, 0, 0, 0.45)), url("https://i.example.com/texture.webp"); /* 换图改这一行的 url；0.45 是压暗程度 */\n  background-size: cover; /* 铺满气泡 */\n  background-position: center; /* 居中 */\n  color: #ffffff; /* 压暗后用白字更清楚 */\n}',
      },
      {
        title: '图片透明度与混合模式',
        note: '换图改第 3 行 url；opacity 会让整个元素及其子内容一起变淡，不只影响背景图。要单独调图，请使用不含文字和按钮的独立背景层。mix-blend-mode 与背后的内容混合（multiply 压暗、screen 提亮）。',
        code: '/* 作者：Gugethub */\n#bg1 {\n  background-image: url("https://i.example.com/bg.webp"); /* 换图改这一行的 url */\n  background-size: cover; /* 铺满 */\n  background-position: center; /* 居中 */\n  opacity: 0.65; /* 整个背景层及其子元素一起变淡 */\n  mix-blend-mode: screen; /* 和背后的内容混合：screen 提亮，multiply 压暗 */\n}',
      },
    ],
    refs: ['#bg1', 'body', '.mes_text', '.avatar img', '.avatar'],
  },
  {
    id: 'material',
    title: '5 · 颜色、材质面、纹理与质量',
    summary: '同一个区域，换一种材质面就像换了一种材料：玻璃会透、金属会反光、纸张有颗粒。工作台的「材质面」会一次生成底色、渐变、边框和阴影，你只需要挑一个再调颜色和强度。',
    terms: [
      { term: '颜色写法', official: 'hex / rgb / rgba / hsl', plain: '#e8c27a 是十六进制；rgba(232,194,122,.4) 最后一位是透明度，0 全透 1 不透。', code: 'rgba(232, 194, 122, 0.4)' },
      { term: '材质面', official: 'surface / material', plain: '底色 + 渐变高光 + 边框 + 阴影 + 模糊的组合，决定“摸起来像什么”。', code: 'background: linear-gradient(135deg, rgba(255,255,255,.34), rgba(255,255,255,.05));' },
      { term: '背景模糊', official: 'backdrop-filter', plain: '把元素背后的画面模糊掉，毛玻璃的关键。部分旧浏览器不支持。', code: 'backdrop-filter: blur(12px) saturate(1.25) !important;' },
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
        code: '#chat .mes_text {\n  background-color: rgba(143, 183, 232, 0.16);\n  background-image: url("data:image/svg+xml,%3Csvg … %3E"), linear-gradient(135deg, rgba(255,255,255,.34), rgba(255,255,255,.05) 55%, rgba(255,255,255,.18));\n  background-size: 160px 160px, 100% 100%;\n  background-repeat: repeat, no-repeat;\n  background-position: center;\n  backdrop-filter: blur(12px) saturate(1.25) !important;\n  -webkit-backdrop-filter: blur(12px) saturate(1.25) !important;\n  border: 1px solid rgba(255,255,255,.37);\n  box-shadow: 0 14px 34px rgba(0,0,0,.3), 0 3px 8px rgba(0,0,0,.22);\n  border-radius: 14px;\n}',
      },
      {
        title: '纯 CSS 纸张颗粒（不用图片）',
        note: '用 repeating-linear-gradient 也能做很轻的纸纹，兼容性最好。',
        code: '.mes_block {\n  background-color: #f1e7d3;\n  background-image: repeating-linear-gradient(0deg, rgba(0,0,0,.035) 0 1px, transparent 1px 4px);\n  border: 1px solid rgba(0,0,0,.14);\n  border-radius: 12px;\n  box-shadow: inset 0 0 40px rgba(0,0,0,.06);\n}',
      },
    ],
  },
  {
    id: 'effects',
    title: '6 · 效果教程：常见美化效果怎么算出来',
    summary: '不用会创作：每种常见效果其实就几条属性。先看一句话原理，再把完整代码贴到「CSS 代码」，按“在哪试”的区域看效果；每段都能单独用。',
    terms: [
      { term: '圆角', official: 'border-radius', plain: '原理：把矩形的四个角切成圆弧，数值越大越圆。在哪试：聊天气泡 .mes_text、输入栏 #send_form。', code: '.mes_text {\n  border-radius: 16px; /* 圆角 16px，越大越圆 */\n}' },
      { term: '胶囊', official: 'border-radius: 999px', plain: '原理：把圆角设得比元素高度还大，两端就变成半圆。在哪试：输入栏 #send_form、快捷回复按钮 .qr--button。', code: '#send_form {\n  border-radius: 999px; /* 999px 就是胶囊圆角 */\n  padding: 6px 12px; /* 上下左右留一点空，胶囊才好看 */\n}' },
      { term: '圆形头像', official: 'border-radius: 50% + object-fit', plain: '原理：把正方形头像的圆角设成 50% 变圆，再用 object-fit: cover 让图片铺满不变形。在哪试：消息头像 .avatar img。', code: '.avatar img {\n  border-radius: 50%; /* 裁成圆形 */\n  object-fit: cover; /* 铺满，不变形 */\n  border: 2px solid #e8c27a; /* 可选：金色描边 */\n}' },
      { term: '毛玻璃', official: 'backdrop-filter + 半透明底 + 细边框', plain: '原理：半透明底色让背景透出来，backdrop-filter: blur() 把背后的画面模糊，再加一条细边框提亮边缘。在哪试：聊天气泡 .mes_text、抽屉 .drawer-content。', code: '#chat .mes_text {\n  background: rgba(24, 24, 32, 0.55); /* 半透明底 */\n  backdrop-filter: blur(10px) !important; /* 背后的内容模糊 */\n  -webkit-backdrop-filter: blur(10px) !important; /* 兼容写法 */\n  border: 1px solid rgba(255, 255, 255, 0.18); /* 细边框 */\n}' },
      { term: '渐变文字', official: 'background-clip: text', plain: '原理：先铺一层渐变背景，再把背景裁剪成文字的形状，文字本身设透明，就只剩渐变字。在哪试：消息名字 .ch_name、加粗字 .mes_text strong。', code: '.ch_name {\n  background: linear-gradient(90deg, #f4e3b2, #c9a45c); /* 金色渐变 */\n  -webkit-background-clip: text; /* 把渐变裁进文字里 */\n  background-clip: text; /* 标准写法 */\n  color: transparent; /* 文字本身透明 */\n}' },
      { term: '发光描边', official: 'border + box-shadow', plain: '原理：一条细边框负责“描边”，再用 box-shadow 的外发光负责“亮起来”，两者颜色一致最自然。在哪试：聊天气泡 .mes_text、按钮 #send_but。', code: '.mes_text {\n  border: 1px solid rgba(232, 194, 122, 0.7); /* 描边 */\n  box-shadow: 0 0 14px rgba(232, 194, 122, 0.35); /* 外发光 */\n}' },
      { term: '阴影层次', official: '多层 box-shadow', plain: '原理：用逗号叠两层阴影，近处小而深、远处大而淡，看起来就立体。在哪试：聊天气泡 .mes_text、弹窗 .popup。', code: '.mes_text {\n  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.25), 0 12px 30px rgba(0, 0, 0, 0.3); /* 近处小阴影 + 远处大阴影 */\n}' },
      { term: '材质：纸 / 金属 / 霓虹 / 玻璃', official: '渐变 + 纹理 + 边框 + 阴影', plain: '原理：材质不是一张图，而是底色、渐变高光、纹理、边框、阴影的组合；也可以在「配方与属性 → 材质面」直接选预设再调。在哪试：聊天气泡 .mes_text。', code: '.mes_text {\n  background-color: #f1e7d3; /* 纸张底色 */\n  background-image: repeating-linear-gradient(0deg, rgba(0, 0, 0, 0.035) 0 1px, transparent 1px 4px); /* 纸张纹理 */\n  border: 1px solid rgba(90, 70, 45, 0.25); /* 纸张边缘 */\n  border-radius: 8px; /* 小圆角 */\n  box-shadow: inset 0 0 30px rgba(90, 70, 45, 0.08); /* 内侧压暗，像旧纸 */\n}' },
      { term: '渐变描边', official: 'background-clip: padding-box / border-box', plain: '原理：两层背景，一层给内容区、一层给边框区；外层是渐变，内层是底色，中间留出边框宽度。也能用 border-image 把一张九宫格边框图贴成描边。在哪试：聊天气泡 .mes_text、按钮 .qr--button。', code: '.mes_text {\n  border: 2px solid transparent; /* 先留出 2px 边框位置 */\n  background: linear-gradient(#181822, #181822) padding-box, linear-gradient(135deg, #f4e3b2, #8a6a2f) border-box; /* 内层底色 + 外层渐变边框 */\n  border-radius: 16px; /* 圆角 */\n}\n\n/* 另一种：用图片当描边（border-image） */\n.mes_text {\n  border: 10px solid transparent;\n  border-image: url("https://i.example.com/frame.png") 30 round; /* 换图改这一行：换成你的边框图直链 */\n}' },
      { term: '纹理平铺', official: 'repeating-linear-gradient / data:image SVG', plain: '原理：用重复渐变或一小张 SVG 纹理图铺满背景，再用 background-size 控制纹理大小。在哪试：聊天气泡 .mes_text、顶栏 #top-bar。', code: '.mes_text {\n  background-color: #1a1a24; /* 底色 */\n  background-image: repeating-linear-gradient(135deg, rgba(255, 255, 255, 0.05) 0 2px, transparent 2px 10px); /* 斜纹纹理 */\n  background-size: 100% 100%; /* 纹理铺满 */\n}' },
      { term: '滚动条改细', official: '::-webkit-scrollbar', plain: '原理：浏览器允许单独给滚动条轨道和滑块上色、改宽度；Chrome / Edge / 手机 WebView 生效。在哪试：全局滚动条（聊天区、抽屉、世界书列表都能看到）。', code: '*::-webkit-scrollbar {\n  width: 6px; /* 滚动条宽度，越小越细 */\n  height: 6px; /* 横向滚动条高度 */\n}\n*::-webkit-scrollbar-thumb {\n  background: rgba(232, 194, 122, 0.55); /* 滑块颜色 */\n  border-radius: 999px; /* 滑块圆角 */\n}' },
      { term: '隐藏某元素', official: 'display: none / visibility / opacity', plain: '原理：display:none 直接不占位置；visibility:hidden 占位置但看不见；opacity:0 透明但还能点。注意：别把发送、删除、关闭按钮藏没了。在哪试：时间戳 .timestamp、楼层编号 .mesIDDisplay。', code: '.timestamp {\n  display: none; /* 直接隐藏时间戳，不占位置 */\n}\n/* 想保留位置但看不见，用下面这行代替： */\n/* .timestamp { visibility: hidden; } */' },
      { term: '改字体', official: 'font-family / @font-face', plain: '原理：font-family 选字体；@font-face 用 https 地址引入字体文件，再在 font-family 里使用。在哪试：整个页面 body 或聊天气泡 .mes_text。', code: '/* 方式一：直接换系统字体 */\nbody {\n  font-family: "Noto Serif SC", "Songti SC", serif; /* 换字体改这一行 */\n}\n\n/* 方式二：用图源/字体直链（字体文件要允许跨域访问） */\n@font-face {\n  font-family: "MyThemeFont"; /* 自己起的名字 */\n  src: url("https://i.example.com/font.woff2") format("woff2"); /* 换字体文件改这一行 */\n  font-display: swap; /* 字体没加载完先用系统字体 */\n}\n.mes_text {\n  font-family: "MyThemeFont", serif; /* 使用刚声明的字体 */\n}' },
      { term: '布局微调', official: 'padding / margin / position / z-index', plain: '原理：padding 改内部留白，margin 改外面间距，position + transform 挪位置，z-index 决定谁在上面。在哪试：消息 .mes（间距）、气泡 .mes_text（内边距/层级）。', code: '.mes {\n  margin-bottom: 10px; /* 两条消息之间的距离 */\n}\n.mes_text {\n  padding: 12px 16px; /* 气泡内部留白：上下 12px，左右 16px */\n  position: relative; /* 配合 top/left 微调位置 */\n  top: -2px; /* 往上挪 2px */\n  z-index: 1; /* 层级，数字越大越靠上 */\n}' },
    ],
    examples: [
      {
        title: '不想自己调？直接用抄作业模板库',
        note: '工作台里的「抄作业模板库」有 14 套现成效果（毛玻璃气泡、黑金顶栏、纸张手账、渐变文字、圆形发光头像等），套用前能看代码，一键追加不覆盖已有代码，改完立刻看预览。',
        code: '/* 模板示例：毛玻璃气泡（作者：Gugethub） */\n#chat .mes_text {\n  background: rgba(24, 24, 32, 0.55); /* 半透明深色底 */\n  backdrop-filter: blur(10px) !important; /* 毛玻璃 */\n  border: 1px solid rgba(255, 255, 255, 0.18); /* 细白边 */\n  border-radius: 18px; /* 圆角 */\n  color: #f2eee6; /* 文字颜色 */\n}',
      },
    ],
  },
  {
    id: 'layout',
    title: '7 · 边距、位置与层级：东西摆在哪',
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
    title: '8 · 为什么改了不生效：优先级与 !important',
    summary: '同一条规则被别的规则盖住，是新手最常遇到的坑。CSS 先看来源和 !important，再比较选择器权重、继承和书写顺序；页面里没有匹配到元素或属性值不适用时，优先级再高也没用。',
    terms: [
      { term: '优先级', official: 'specificity', plain: '#id 比 .class 强，.class 比标签名（如 div）强；.mes .mes_text 比单独 .mes_text 强。', code: '.mes .mes_text  /* 比 .mes_text 更强 */' },
      { term: '先后顺序', official: '层叠顺序', plain: '一样具体时，写在后面的赢。工作台里“规则覆盖顺序”数字越大越靠后。', code: '/* 后写的覆盖先写的 */' },
      { term: '强制优先', official: '!important', plain: '让这一条盖过普通规则；能用更具体的选择器解决就别滥用，否则以后很难改。', code: 'color: #fff !important;' },
      { term: '作用范围', official: 'selector scope', plain: '“所有匹配位置”改全部同类；“仅刚才点选的这一处”只改一个元素；“同类消息”只改同一角色消息里的这一处。', code: '' },
      { term: '行内样式', official: 'inline style', plain: '写在 HTML 标签 style="" 里的样式优先级很高，通常要写 !important 才能覆盖。', code: '' },
    ],
    steps: [
      '先确认选择器真的命中：在真实预览里点一下那个元素，看面板显示的类名是否和你的选择器一致。',
      '再确认元素处于对应状态，属性名和值没有写错；如果都正确，检查是否被更具体的选择器、宿主默认样式、内联样式或主题规则盖住，可在「辅助工具 → 规则整合与潜在覆盖」里看提示。',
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
    title: '9 · 一套完整参考：从 :root 到消息气泡',
    summary: '把前面几章拼起来：全局变量存字体和主色，背景用图床直链，气泡用毛玻璃材质，头像裁圆，输入栏加一点纹理。可以整段复制到「CSS 代码」里再改。',
    steps: [
      '整段复制后先粘贴到「CSS 代码」，预览会立刻显示。',
      '把 --theme-img 的地址换成你自己的图床直链，或者删掉背景那一段。',
      '逐段注释掉不想要的部分（在 CSS 里用 /* 和 */ 包起来），看预览变化。',
    ],
    examples: [
      {
        title: '完整参考 CSS（可直接复制）',
        note: '作者：Gugethub。仅作学习参考，请换成你自己的图源和配色。',
        code: '/* 作者：Gugethub */\n:root {\n  --theme-font: "Noto Serif SC", "Songti SC", serif;\n  --theme-accent: #e8c27a;\n  --theme-bg: #0e1219;\n  --theme-img: url("https://i.example.com/bg.webp");\n  --theme-radius: 16px;\n}\n\nbody {\n  font-family: var(--theme-font);\n  background-color: var(--theme-bg);\n  background-image: var(--theme-img);\n  background-size: cover;\n  background-position: center;\n  background-attachment: fixed;\n}\n\n#chat {\n  background: rgba(8, 12, 20, 0.45);\n  backdrop-filter: blur(6px) !important;\n}\n\n.mes {\n  margin-bottom: 10px;\n}\n\n#chat .mes_text {\n  background-color: rgba(143, 183, 232, 0.14);\n  background-image: linear-gradient(135deg, rgba(255,255,255,.32), rgba(255,255,255,.04) 55%, rgba(255,255,255,.16));\n  background-size: 100% 100%;\n  background-repeat: no-repeat;\n  backdrop-filter: blur(12px) saturate(1.25) !important;\n  -webkit-backdrop-filter: blur(12px) saturate(1.25) !important;\n  border: 1px solid rgba(255,255,255,.34);\n  border-radius: var(--theme-radius);\n  box-shadow: 0 8px 28px rgba(0,0,0,.26), inset 0 1px 0 rgba(255,255,255,.4);\n  padding: 12px 16px;\n  color: #f4f1ea;\n}\n\n.avatar img {\n  border-radius: 50%;\n  object-fit: cover;\n  border: 2px solid var(--theme-accent);\n  box-shadow: 0 0 12px rgba(232, 194, 122, 0.35);\n}\n\n#send_form {\n  background-color: rgba(14, 18, 25, 0.86);\n  background-image: repeating-linear-gradient(135deg, rgba(255,255,255,.035) 0 6px, transparent 6px 16px);\n  border-top: 1px solid var(--theme-accent);\n}',
      },
    ],
    refs: ['body', '#chat', '.mes', '.mes_text', '.avatar img', '#send_form'],
  },
  {
    id: 'ai',
    title: '10 · 怎么用许愿台，它才会教你又改对',
    summary: '把想法说成“区域 + 材质 + 颜色 + 图源 + 不要动的地方”，AI 会先读当前代码和真实页面，再给草稿和参考。不会的地方直接问它“教我怎么美化…”。',
    steps: [
      '说清楚区域：用大白话或类名都行，例如“聊天气泡 .mes_text”。',
      '说清楚想要的样子：材质（毛玻璃/纸张/金属）、颜色、图源或图床直链、圆角、要不要发光。',
      '说清楚边界：“只改消息气泡，别动顶栏和输入框”。',
      '不会就问：“教我怎么美化头像，先告诉我类名和每一步”。AI 的回复会带“参考”类名，点一下可以复制，点「说明」看它是什么。',
      'AI 写好的 CSS 草稿会先送到「临时展示台」单独试看，不写真实预览和 CSS 代码区；满意后点“放进许愿收藏柜”，再从许愿收藏柜点这一项才会送进 CSS 代码区并切回真实预览。',
      '没有配置 AI 时，工作台也会用本地目录帮你找类名、给参考代码（在“许愿台”里直接输入想找的区域）。',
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
    id: 'plugins',
    title: '11 · 插件工坊：CSS 做不到的移动、塞入和反色',
    summary: '有些事 CSS 很难做到：把按钮挪到别的位置、把原有跳转按钮塞进另一个容器、做反色模式、给按钮加悬浮提示、修头像变形。这些交给「插件」页。插件只在工作台打开时临时作用于预览（真实预览和临时展示台都会生效），停用、删除或退出工作台就清理，不写酒馆文件，也不写酒馆 #customCSS。插件工坊的聊天记录和许愿台分开保存，但两边共享记忆（偏好、已确认的类名、项目上下文）。',
    terms: [
      { term: '插件', official: 'plugin', plain: '一小段在工作台预览里额外运行的东西：可以移动真实按钮、改样式、加提示。', code: 'api.move("#options_button", "#rightSendForm", { position: "append" });' },
      { term: 'JS 插件', official: '.js', plain: '用 api 操作真实页面元素：移动、加样式、加提示、监听事件；停用时自动还原。', code: 'api.addStyle("#send_form { border-color: #ffb347; }");' },
      { term: 'JSON 配置插件', official: '.json', plain: '不写代码，只写动作清单和配置；运行时读取 config 里的颜色、文字等。', code: '{"name":"输入栏主题色","config":{"accent":"#ffb347"},"actions":[{"type":"style","selector":"#send_form","styles":{"border-color":"{{accent}}"}}]}' },
      { term: 'CSS 插件', official: '.css', plain: '直接写选择器和样式，跟 CSS 代码区类似，但可以单独启用、停用、删除和导出。', code: '#send_form { border: 1px solid #ffb347; }' },
      { term: '临时作用', official: 'preview-only', plain: '插件只在当前工作台预览里生效；退出工作台会清理，酒馆自己的设置和 #customCSS 不会被改动。', code: '停用插件 → 按钮回到原位、样式移除' },
      { term: '插件工坊', official: 'plugin workshop', plain: '插件页里的独立聊天：跟它说想移动什么、做什么颜色或提示，它先给插件草稿，你试运行满意后再加入插件列表。', code: '“把菜单按钮挪到右边，再加个悬浮提示”' },
      { term: '共享记忆', official: 'shared memory', plain: '许愿台和插件工坊共用的一份小记事：你写“记住：我喜欢深蓝色”，两边都会记住。', code: '记住：主色用 #8fb7e8' },
      { term: '导出插件', official: 'export', plain: '按类型导出：JS 存成 .js，JSON 存成格式化 .json，CSS 存成 .css；只导出当前插件自己的代码。', code: '导出 .js / .json / .css' },
    ],
    steps: [
      '打开右栏「插件」页签（手机在底部导航点「插件」）。先看“只运行你自己写或信任的插件”的说明。',
      '想直接抄作业：展开下面任意一篇插件教程，点“试运行示例”先看效果；满意再点“直接加入插件列表”。',
      '想自己做：点“新建插件”写 JS / JSON / CSS，或点“导入插件”选 .js / .json / .css 文件。',
      '想移动按钮、塞进容器、做反色、调颜色、加悬浮提示、修头像：在「插件工坊」里说清楚要移动什么、放到哪里、什么颜色。',
      '插件列表里可以启用/停用、查看/编辑、导出、删除。停用或删除会立刻清理它对预览的改动；退出工作台也会清理。',
      '插件工坊和许愿台聊天分开保存，但共享记忆：在许愿台或插件工坊里说“记住：……”，两边都能看到。',
    ],
    examples: PLUGIN_CHAPTER_EXAMPLES,
    refs: ['#options_button', '#rightSendForm', '#extensionsMenuButton', '#send_form', '#chat', '.avatar img'],
  },
  {
    id: 'glossary',
    title: '12 · 术语小词典（白话 ↔ 官方）',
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
    '层级别写错：:root 就是 <html>，页面最外层；普通 CSS 的 { } 里只能写“属性: 值;”，不能把子选择器塞进父规则括号。父子/祖孙关系写进选择器：.mes .mes_text（里面任意一层后代）或 .mes > .mes_block（紧挨着的下一层）。.a .b 不等于 .a { .b { … } }。',
    '序号怎么用：每个目录项都有稳定序号（如 #001、#123），只用来在左栏搜索、预览点选和问 AI 时指路；序号不会写进 CSS、选择器、模板或导出文件。',
    '材质面预设：毛玻璃(glass)、哑光磨砂(matte)、拉丝金属(metal)、纸张(paper)、霓虹灯牌(neon)、皮革(leather)。',
    '纹理预设：噪点(noise)、网格(grid)、圆点(dots)、扫描线(scanlines)、斜纹(stripes)。',
    '裁剪：圆角卡片/胶囊/圆形/拱门/斜切角；图片铺满裁切 background-size:cover 或 object-fit:cover。',
    '质感：阴影(soft/lift/inner/glow/ring)、滤镜(filter)、背景模糊(backdrop-filter)。',
    '新手找类名：在真实预览里点选元素 → 面板显示类名 → 可把类名直接发到代码区；或按白话名搜目录。',
    '引图三种来源：本地图片导入（导出内嵌 data:image）、图床 https 直链（公开可访问，不要 blob:/本地路径）、CSS 里 url("https://...")；换图只改那一行 url。',
    '背景图四件套：background-image（图）、background-size（cover 铺满 / contain 完整 / 320px auto 固定宽）、background-position（center 居中）、background-repeat（no-repeat 一张）。',
    '压暗蒙版：background-image: linear-gradient(rgba(0,0,0,.45), rgba(0,0,0,.45)), url("图片"); 渐变写前面当蒙版。',
    '抄作业模板库：25 套现成效果（含 1 套整站「墨金玻璃酒馆」整套示例，以及蝴蝶图源、九宫格 border-image、层级盖住/被盖住、3D、环形星光、按钮迁移、隐形可点、常见 bug 修法等），每套写明自己的特点、方案 A/方案 B 和“抄作业先自己找类名”；套用前能看代码，一键追加不覆盖已有代码，改完立刻看预览。',
    '抄作业为什么没效果：多半是选择器里的类名不是当前酒馆/当前面板真实存在的类名。先在左栏按序号或白话名搜索，或用“预览点选”确认；点“问 AI”也可以把当前选中的序号、名称和选择器带过去问。',
    '整套示例怎么用：模板库第一张「整套示例：墨金玻璃酒馆（整站）」→ 展开看代码 → 一键追加到 CSS 代码区；想换颜色改 :root 里的 --demo-gold / --demo-ink / --demo-paper，想换图找注释里“换图改这一行”。',
    '一套完整 CSS 长什么样：:root 变量 → body 全站底色 → #top-bar 顶栏 → #chat 聊天区 → #chat .mes 消息壳 → #chat .mes_text 正文气泡 → .avatar img 头像 → #send_form / #send_textarea 输入栏 → #send_but 发送按钮 → 滚动条。',
    '常用小整段（可直接贴）：毛玻璃气泡 = background: rgba(255,255,255,.07); backdrop-filter: blur(12px); border: 1px solid rgba(255,255,255,.24); border-radius: 14px;',
    '常用小整段（可直接贴）：圆形金边头像 = .avatar img { border-radius: 50%; border: 2px solid #e8c27a; box-shadow: 0 0 16px rgba(232,194,122,.34); object-fit: cover; }',
    '教学回答格式：先给完整可复制 CSS 模板（每行白话注释）→ 告诉换图改第几行 → 告诉去哪看效果；再看“效果教程”和“图源与引图”章。',
    '三层预览关系：许愿台聊天/许愿收藏柜 → 临时展示台（只试这一段临时 CSS，不是聊天台，不改真实预览和 CSS 代码区）→ 满意后“放进许愿收藏柜” → 点收藏柜里那一项送进 CSS 代码区并切回真实预览；改 CSS 代码实时作用真实预览。',
    '插件：右栏「插件」页（手机底部导航第 4 项）导入 .js / .json / .css，或新建插件；插件只在工作台预览里临时生效，停用/删除/退出会清理，不写酒馆 #customCSS。只运行你自己写或信任的插件。',
    '插件教程 6 篇：移动按钮、把跳转按钮塞进另一个容器、反色插件、调整插件颜色、加悬浮提示、修头像变形；每篇都有可复制、可试运行的示例。',
    '插件工坊聊天与许愿台聊天分开保存，但共享记忆：说“记住：……”两边都会记住；插件草稿先试运行，满意后加入插件列表。',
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
  '46 手机与小屏适配': { what: '手机上才会出现的布局容器、菜单开关和展开状态。', how: '把预览切到“手机”尺寸再看效果；桌面端改这里通常看不到变化。' },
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

// 把选择器拆成“从外到内”的层级链，用树状图讲清谁包着谁。
// 注意：这是按选择器推导的层级示意，不是酒馆完整 DOM；空格表示中间可以隔着别的层，> 才表示紧挨着的下一层。
function selectorChain(selector) {
  const first = String(selector || '').split(',')[0].trim()
    .replace(/::[A-Za-z-]+(?:\([^)]*\))?/g, '')
    .replace(/:(?!:)(?!root\b)[A-Za-z-]+(?:\([^)]*\))?/g, '');
  const parts = [];
  let current = '';
  let bracketDepth = 0;
  let parenDepth = 0;
  let pendingCombinator = '';
  const push = (combinator) => {
    const token = current.trim();
    if (token) parts.push({ token, combinator: combinator || ' ' });
    current = '';
  };
  for (let index = 0; index < first.length; index += 1) {
    const char = first[index];
    if (char === '[') bracketDepth += 1;
    if (char === ']') bracketDepth = Math.max(0, bracketDepth - 1);
    if (char === '(') parenDepth += 1;
    if (char === ')') parenDepth = Math.max(0, parenDepth - 1);
    if (!bracketDepth && !parenDepth && /[>+~]/.test(char)) {
      push(pendingCombinator);
      pendingCombinator = char;
      continue;
    }
    if (!bracketDepth && !parenDepth && /\s/.test(char)) {
      if (current.trim()) {
        push(pendingCombinator);
        pendingCombinator = ' ';
      }
      continue;
    }
    current += char;
  }
  push(pendingCombinator);
  return parts;
}

function hierarchyTree(selector) {
  const parts = selectorChain(selector);
  if (!parts.length) return [];
  const lines = [':root（就是 <html>，页面最外层）'];
  let depth = 0;
  let previousCombinator = ' ';
  parts.forEach((part, index) => {
    const isTarget = index === parts.length - 1;
    const direct = index > 0 && part.combinator === '>';
    const sibling = index > 0 && (part.combinator === '+' || part.combinator === '~');
    if (index > 0 && sibling) {
      lines.push(`${'  '.repeat(Math.max(0, depth - 1))}├─（${part.combinator === '+' ? '紧挨着的下一个兄弟' : '后面的某个兄弟'}）`);
      depth = Math.max(1, depth);
    } else if (index > 0) {
      if (direct) depth += 1;
      else if (previousCombinator === ' ') {
        lines.push(`${'  '.repeat(depth)}│  （中间可以隔着别的层，不一定紧挨着）`);
        depth += 1;
      }
    }
    const prefix = depth === 0 ? '' : `${'  '.repeat(Math.max(0, depth - 1))}└─ `;
    const suffix = isTarget ? '  ← 当前规则改这里' : '';
    const relation = index === 0 ? '' : direct ? '（紧挨着的直接子元素）' : sibling ? '' : '（后代，里面任意一层）';
    lines.push(`${prefix}${part.token}${relation}${suffix}`);
    previousCombinator = part.combinator;
  });
  return lines;
}

// 给单个类名的“说明”弹窗用：层级与优先级、建议写在哪、出 bug 怎么调。
function selectorHierarchy(selector, source) {
  const text = String(selector || '');
  const first = text.split(',')[0].trim();
  const hasRoot = /(^|[\s>+~])(:root|html)\b/.test(first);
  const ids = (first.match(/#[A-Za-z_][\w-]*/g) || []).length;
  const classes = (first.match(/\.[A-Za-z_][\w-]*|\[[^\]]+\]|:(?!:)[A-Za-z-]+/g) || []).length;
  const pseudo = (first.match(/::[A-Za-z-]+/g) || [])[0] || '';
  const bareElements = (first.replace(/#[A-Za-z_][\w-]*|\.[A-Za-z_][\w-]*|\[[^\]]+\]|::?[A-Za-z-]+(\([^)]*\))?/g, ' ').match(/\b[a-z][a-z0-9-]*\b/gi) || []).length;
  const specificity = Math.min(999, ids * 100 + classes * 10 + bareElements + (pseudo ? 1 : 0));
  let textOut;
  if (hasRoot) {
    textOut = `:root 就是 <html>，整个页面最外层。常在这里定义 --变量，别处用 var() 取用；它不只允许变量。直接写 color 时，未另设颜色的后代可能继承；background 也可影响根画布。当前选择器估算权重约 ${specificity}，实际还要比较来源、!important、层叠顺序和其他规则。`;
  } else if (pseudo) {
    textOut = `带伪元素 ${pseudo}，优先级按前面的主体再加一层伪元素（约 ${specificity}）。伪元素是“画在元素里面的装饰层”，改它的颜色/图片只影响装饰本身，改元素本身的大小和位置要写回主体。`;
  } else if (ids) {
    textOut = `含 #编号，优先级偏高（约 ${specificity}），通常能压过只用 class 的规则。想覆盖它，可以把选择器写得更具体，例如在前面加上它外面那一层的真实 #id（写成“#外层 .里面的元素”），或临时加 !important。`;
  } else if (classes) {
    textOut = `只用 class / 伪类，优先级中等（约 ${specificity}）。会被更具体的选择器（例如 #chat .mes .mes_text）或后写的同权重规则覆盖。`;
  } else {
    textOut = `元素选择器，优先级最低（约 ${specificity}）。很容易被 class / #id 规则盖过，只建议在 body / html 这种全局层用。`;
  }
  let important = '一般不需要 !important；只有你的规则被更具体的选择器或宿主内联样式压住时，才临时加。';
  if (hasRoot) important = ':root 里的声明也参与层叠，通常先检查选择器、继承和规则顺序，确有覆盖冲突时再考虑 !important。';
  else if (source === 'official-source') important = '官方候选可能被宿主默认样式或主题覆盖：先在预览里试，不生效再写得更具体或加 !important。';
  const tree = hierarchyTree(first);
  const nestingNote = hasRoot
    ? ':root 是最外层，不是“把所有规则都塞进 :root 的花括号”。:root { } 里只放属性和变量；具体元素另写一条规则，例如 .mes_text { color: #fff; }。'
    : '普通 CSS 的花括号里只能写“属性: 值;”，不能把子选择器直接放进父规则里。父容器和子容器的关系要写进选择器：空格表示里面任意一层后代（.mes .mes_text），> 表示紧挨着的下一层（.mes > .mes_block）。所以 .a .b 正确，.a { .b { … } } 这种“括号套括号”在普通 CSS 里不成立（除非项目明确启用了 CSS 原生嵌套，酒馆自定义 CSS 不要这样写）。';
  return { specificity, text: textOut, important, pseudoElement: pseudo, hasRoot, hasId: ids > 0, tree, nestingNote };
}
function selectorWriteWhere(target, card, hierarchy) {
  const selector = target.selector;
  const example = exampleCss(target);
  const items = [
    { title: '工作台 → CSS 代码（最常用）', text: `把 ${selector} { … } 写进代码区，预览会立刻变化。下面这段可以直接复制，改颜色就能用。`, code: example },
    { title: '工作台 → 配方与属性（不想手写时）', text: `先点“加入项目”，再到右侧“配方与属性”调颜色、材质、圆角、边距；工作台会自动生成 CSS，不用自己拼选择器。` },
  ];
  if (hierarchy.hasRoot) {
    items.push({ title: ':root 变量的正确写法', text: '变量写在代码区最上面，具体元素再用 var() 引用；这样以后换字体/换主色只改一处。', code: `/* 全站变量（作者：Gugethub） */\n:root {\n  --cue-font: "Noto Serif SC", serif; /* 全站字体 */\n  --cue-gold: #e8c27a; /* 主题金色 */\n}\n\nbody {\n  font-family: var(--cue-font);\n  color: var(--cue-gold);\n}` });
  }
  items.push({ title: '酒馆 → 用户设置 → 自定义 CSS（最终使用）', text: '在工作台确认满意后，把导出的 CSS 自己粘贴到酒馆的“自定义 CSS”里。插件只把预览临时注入工作台，不会改你的酒馆设置。' });
  if (target.source === 'official-source') {
    items.push({ title: '官方源码候选：先确认再用', text: '这是从官方源码静态扫出来的候选，当前页面不一定用到了它。先点“在预览里高亮”，预览里真的框出来、或者先在真实预览里打开对应面板，再加入项目。' });
  }
  return items;
}
function selectorBugFixes(target) {
  const s = target.selector;
  const single = !s.includes(',') && !/(^|[\s>+~])(:root|html|body)\b/.test(s) && !s.trim().startsWith('#');
  const narrowed = single ? `.你的外层容器 ${s}` : s;
  return [
    { title: '字看不清 / 对比度太低', symptom: '背景变亮或变透明后，文字糊在背景里。', fix: '给文字一个明确的颜色，必要时加一点文字阴影；不要只调背景。', code: `${s} {\n  color: #ffffff; /* 深底用浅字；浅底改成 #222222 */\n  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.45); /* 让字从背景里跳出来 */\n}` },
    { title: '被别的东西盖住 / 盖住了按钮', symptom: '改了 z-index 或加了背景层后，按钮点不到、内容看不见。', fix: '先确认是不是自己把层级写太高；装饰层不要抢点击，用 pointer-events: none；内容层才用 z-index。', code: `/* 装饰层：只负责好看，不挡点击 */\n${s}::before {\n  pointer-events: none; /* 鼠标/手指能点穿到下面 */\n  z-index: 0;\n}\n\n/* 内容层：放在装饰层上面 */\n${s} {\n  position: relative;\n  z-index: 1;\n}` },
    { title: '手机上溢出 / 横向滚动', symptom: '桌面看着正常，手机右边多出一条横向滚动条。', fix: '不要写死 width；改成 max-width: 100% + box-sizing: border-box，长文字允许换行。', code: `@media (max-width: 768px) {\n  ${s} {\n    max-width: 100%; /* 不超过屏幕 */\n    box-sizing: border-box; /* 内边距算进宽度里 */\n    overflow-wrap: anywhere; /* 长链接/长单词也换行 */\n  }\n}` },
    { title: '按钮点不到 / 点不动', symptom: '按钮还在，但手指或鼠标点下去没反应。', fix: '检查是不是写了 pointer-events: none、opacity: 0 或 display: none；隐藏按钮前先想清楚还要不要点。', code: `${s} {\n  pointer-events: auto; /* 恢复可点击 */\n  opacity: 1; /* 不要透明到看不见 */\n  visibility: visible;\n}` },
    { title: '影响到了别的区域', symptom: '只想改这一个地方，结果别的按钮/面板也一起变了。', fix: single ? '把选择器写具体：在它前面加上外面那一层的 id 或 class，写成“外层 里面这一层”，缩小范围；这不是把规则塞进外层括号。改之前先点“在预览里高亮”看看一共命中几处。' : '这个选择器已经带 #编号、全局层或有多个部分，不要机械地再套一层外层容器；先看预览高亮命中了哪些位置，再针对具体那一处写选择器。', code: single ? `/* 范围可能太宽：${s} 会命中所有同名元素 */\n/* 把 .你的外层容器 换成它外面那一层的真实 class 或 #id，并写成“外层 里面这一层” */\n${narrowed} {\n  /* 只改这个面板里的那一份 */\n}` : `/* 先确认哪些命中位置要改，再只保留对应的那一部分 */\n${s} {\n  /* 原来的规则 */\n}` },
    { title: '夜间 / 日间某一模式失效', symptom: '一个主题好看，切到另一个主题后文字看不见或底色没变。', fix: '不要依赖主题自带的变量去猜颜色；给你改的区域写明确的 color 和 background，并在预览里分别切换主题检查。', code: `${s} {\n  background: #15151c !important; /* 明确底色，不跟主题变量跑 */\n  color: #f2eee6 !important; /* 明确字色 */\n}` },
    { title: '改了没反应', symptom: '代码写进去了，预览一点变化都没有。', fix: '先点“在预览里高亮”：没找到说明当前页面没有这个元素（可能需要先打开某个面板）。找到了但没变化，先检查属性名和值、元素是否处于对应状态，以及属性是否适用于这个元素；确认是被更具体的选择器、内联样式或主题规则覆盖后，再写具体一点或加 !important。', code: `/* 确认属性适用、元素已匹配后，再试更高优先级 */\n${s} {\n  background-color: #15151c !important;\n}` },
    { title: '图片不显示 / 换设备失效', symptom: '预览里图出来了，发给别人或换手机就没了。', fix: '不要用 blob: 或电脑本地路径；用能公开访问的 https 直链，或在扩展里导入本地图源（导出时会内嵌成 data:image）。', code: `${s} {\n  background-image: url("https://你的图床直链.jpg"); /* 必须是 https 直链 */\n  background-size: cover;\n  background-position: center;\n}` },
  ];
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
    `也可以自己在「CSS 代码」里写 ${target.selector} { … }；不知道写什么，先复制下面的参考代码，只改颜色试效果。`,
    `通用做法：${note.how}`,
  ];
  let liveNote = '预览还没加载完成，暂时不能统计当前页面命中数量。';
  if (live && typeof live === 'object') {
    if (live.error) liveNote = '这个选择器在当前浏览器里无法直接查询（可能是特殊写法）；可以在真实预览里用「点选当前页面区域」确认。';
    else if (live.total > 0) liveNote = `当前真实预览里匹配到 ${live.total} 个元素，其中 ${live.visible} 个在可见区域。`;
    else liveNote = '当前真实预览里没有匹配到这个选择器——可能这个面板还没打开，或当前酒馆版本没有这个区域。';
  }
  const card = newbieCardForTarget(target);
  const plainWhat = card?.what || what;
  const breakdown = Array.isArray(target.wordBreakdown) && target.wordBreakdown.length ? target.wordBreakdown : wordBreakdown(target.selector);
  const guessedUse = target.guessedUse || (source === 'official-source'
    ? `推测用途：这是官方源码静态扫描里的候选，从英文词根看大概和“${target.plain || target.label || target.selector}”有关，实际是否显示要看你当前打开的面板。`
    : '');
  const hierarchy = selectorHierarchy(target.selector, source);
  const serialLabel = target.serialLabel || (target.serial ? `#${String(target.serial).padStart(3, '0')}` : '');
  return {
    title: serialLabel ? `${serialLabel} · ${target.label}` : target.label,
    serial: target.serial || 0,
    serialLabel,
    selector: target.selector,
    group,
    source,
    official,
    what: source === 'curated' && card ? `${plainWhat}（${note.what}）` : plainWhat,
    plainWhat,
    wordBreakdown: breakdown,
    guessedUse,
    hierarchy,
    writeWhere: selectorWriteWhere(target, card, hierarchy),
    bugFixes: selectorBugFixes(target),
    where: card?.where || '',
    how,
    example: exampleCss(target),
    liveNote,
    tip: '预览只在工作台里临时显示，不会写入酒馆的 #customCSS；满意后把 CSS 导出到本地文件再自己使用。',
    tutorialId: source === 'official-source' ? 'selectors' : 'composition',
    canAdd: !!target.id,
    targetId: target.id || '',
    guess: !!target.guess,
    pageLocation: target.pageLocation || '',
    sourceFiles: target.sourceFiles || [],
    card,
    effects: card?.effects || [],
    pitfalls: card?.pitfalls || [],
    imageLine: card?.imageLine || 0,
    imageHint: card?.imageHint || '',
    glossary: card?.glossary || [],
  };
}

// ---------- 本地类名检索（教新手找类名用） ----------

const SEARCH_SYNONYMS = {
  '聊天气泡': ['mes_text', 'mes_block'],
  '气泡': ['mes_text', 'mes_block'],
  '消息正文': ['mes_text'],
  '气泡正文': ['mes_text'],
  '消息': ['mes', 'mes_block', 'mes_text'],
  '头像': ['avatar'],
  '头像图片': ['avatar img'],
  '顶栏': ['top-bar', 'top-settings-holder'],
  '顶部栏': ['top-bar', 'top-settings-holder'],
  '输入框': ['send_form', 'send_textarea'],
  '输入栏': ['send_form', 'send_textarea'],
  '输入区': ['send_form', 'send_textarea'],
  '发送': ['send', 'send_but', 'send_form'],
  '发送按钮': ['send_but'],
  '背景': ['bg1', 'body', 'background'],
  '背景图': ['bg1', 'background'],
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
  '表情': ['expression', 'emoji'],
  '标签': ['tag'],
  '图片': ['img', 'image'],
  '图': ['img', 'image', 'bg'],
  '加载': ['preloader'],
  '加载画面': ['preloader'],
  '主题': ['theme'],
  '设置': ['settings'],
  '扩展': ['extensions'],
  '群聊': ['group'],
  '人设': ['persona'],
  '快捷回复': ['qr', 'quick-reply', 'quick reply'],
  '小手机': ['mobile', 'phone'],
  '手机': ['mobile', 'phone'],
  '正则': ['regex'],
  '记忆': ['memory'],
  '向量': ['vector'],
  '语音': ['tts', 'voice', 'audio'],
  '生图': ['stable-diffusion', 'diffusion', 'sd'],
  '思考': ['reasoning', 'think'],
  '切换': ['swipe'],
  '附件': ['attachment', 'file'],
  '图标': ['icon'],
  '面板': ['panel'],
  '列表': ['list'],
  '选择': ['select'],
  '毛玻璃': ['backdrop-filter', 'glass'],
  '阴影': ['shadow'],
  '圆角': ['radius', 'rounded'],
  '历史': ['history', 'chat'],
  '欢迎': ['welcome'],
  '登录': ['login'],
  '输入': ['textarea', 'input'],
};

const STOP_WORDS = ['的', '类名', '选择器', '是什么', '什么', '怎么', '怎样', '如何', '美化', '请问', '一下', '我', '想', '要', '把', '改成', '换成', '帮我', '教', '吗', '呢', '新手', '教程', '第一步', '不会', '完全不懂', '想学', '能不能', '可以', '这个', '那个', '？', '?', '。', '，', ',', '、'];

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

const PRIMARY_SELECTORS = new Set([
  '#chat .mes .mes_text', '.mes_text', '#chat .mes .mes_block', '.mes_block',
  '.avatar', '#send_form', '#send_textarea', '#send_but', '#top-bar', '#bg1',
  '.drawer', '.qr--button', '*::-webkit-scrollbar', '*::-webkit-scrollbar-thumb', '.mobile',
]);

export function searchTargets(targets, query, limit = 12) {
  const list = Array.isArray(targets) ? targets : [];
  const raw = String(query || '').trim().toLowerCase();
  if (!raw) return [];
  const serialMatch = raw.match(/^(?:序号\s*)?#?\s*(\d{1,5})$/);
  const serialQuery = serialMatch ? Number.parseInt(serialMatch[1], 10) : 0;
  const tokens = queryTokens(raw);
  const scored = [];
  for (const target of list) {
    const label = String(target.label || '').toLowerCase();
    const plain = String(target.plain || '').toLowerCase();
    const group = String(target.group || '').toLowerCase();
    const selector = String(target.selector || '').toLowerCase();
    const pageLocation = String(target.pageLocation || '').toLowerCase();
    const sourceFiles = (target.sourceFiles || []).join(' ').toLowerCase();
    let score = 0;
    if (serialQuery && Number(target.serial) === serialQuery) score += 500;
    if (label === raw || selector === raw) score += 120;
    else if (label.includes(raw) || selector.includes(raw) || plain.includes(raw)) score += 60;
    for (const token of tokens) {
      if (token.length < 2 && !/^[.#]/.test(token)) continue;
      let tokenScore = 0;
      if (label.includes(token)) tokenScore = Math.max(tokenScore, 22);
      if (plain.includes(token)) tokenScore = Math.max(tokenScore, 18);
      if (selector.includes(token)) tokenScore = Math.max(tokenScore, 16);
      if (group.includes(token)) tokenScore = Math.max(tokenScore, 5);
      if (sourceFiles.includes(token)) tokenScore = Math.max(tokenScore, 6);
      if (pageLocation.includes(token)) tokenScore = Math.max(tokenScore, 4);
      score += tokenScore;
    }
    if (!score) continue;
    if (label.startsWith(raw) || selector.startsWith(raw)) score += 8;
    if (PRIMARY_SELECTORS.has(target.selector)) score += 20;
    if (target.source === 'official-source') score -= 18;
    else score += 10;
    if (/内置依赖/.test(group)) score -= 6;
    score -= Math.min(12, Math.max(0, selector.length - 36) / 12);
    score += Math.min(6, String(target.label || '').length / 12);
    scored.push({ target, score });
  }
  scored.sort((left, right) => right.score - left.score || String(left.target.label).length - String(right.target.label).length);
  const seen = new Set();
  const picked = [];
  for (const item of scored) {
    const key = item.target.selector;
    if (seen.has(key)) continue;
    seen.add(key);
    picked.push(item.target);
    if (picked.length >= limit) break;
  }
  return picked;
}

function buildReference(target, why) {
  return {
    label: target.label,
    serial: target.serial || 0,
    serialLabel: target.serialLabel || (target.serial ? `#${String(target.serial).padStart(3, '0')}` : ''),
    selector: target.selector,
    group: target.group,
    targetId: target.id,
    why: why || groupNote(target.group).how,
  };
}

export function localTeachReply(prompt, targets, limit = 6, context = null) {
  const question = String(prompt || '').trim();
  const list = Array.isArray(targets) ? targets : [];
  const maxRefs = Math.max(1, Math.min(Number(limit) || 6, 12));
  const selected = context
    ? list.find((target) => (context.targetId && target.id === context.targetId) || (context.selector && target.selector === context.selector)) || context
    : null;
  const wantsBackground = /背景/.test(question) && /(图|图片|换|改|一张)/.test(question);
  let matches = searchTargets(list, question, maxRefs);
  if (selected) {
    const mentionsSelected = Boolean(
      (selected.serialLabel && question.includes(selected.serialLabel))
      || (selected.selector && question.includes(selected.selector))
      || (selected.label && question.includes(selected.label)),
    );
    const refersSelected = mentionsSelected || /这个|它|选中|当前|这里|这块|该功能|这一项/.test(question) || question.length <= 18;
    if (refersSelected) matches = [selected, ...matches.filter((target) => target.selector !== selected.selector)];
    else if (!matches.length) matches = [selected];
  }

  if (wantsBackground) {
    const bgTarget = list.find((target) => target.selector === '#bg1')
      || list.find((target) => target.selector === 'body')
      || matches[0];
    if (bgTarget) {
      const card = newbieCardForSelector('#bg1') || newbieCardForTarget(bgTarget);
      const references = [buildReference(bgTarget, '聊天背景层：换聊天背景图改这里')];
      return {
        reply: `先给你一套能直接用的模板（完整 CSS 在下面，每行都有白话注释），再一步步教你改：\n\n${bgTarget.serialLabel ? `${bgTarget.serialLabel} ` : ''}「${card.name}」${card.what}\n\n它在页面哪里：${card.where}\n\n换图：${card.imageHint}\n\n改完去哪看：中央真实预览会立刻变；聊天背景在消息和输入栏后面，也可以把预览切到“手机”尺寸看竖屏裁切。`,
        steps: [
          '先选图：本地图片在扩展面板导入图源（导出时会内嵌 data:image，换设备也能用）；网络图要 https 直链，直接打开就是图片，不要用 blob: 或本地路径。',
          '把下面完整 CSS 复制到「CSS 代码」页，或直接点“追加到代码区”；原有代码不会被覆盖。',
          `换图改第 ${card.imageLine} 行：${card.imageHint}`,
          '想调暗一点：改第 3 行 linear-gradient 里 rgba(0, 0, 0, 0.45) 的最后一个数字（0.3~0.55 比较稳）。',
          '看中央真实预览确认效果；满意后保留，不满意就删掉这段规则。',
        ],
        references,
        code: card.css,
        codeTitle: `「${card.name}」完整 CSS 模板（可直接复制，作者：Gugethub）`,
        imageLine: card.imageLine,
        imageHint: card.imageHint,
        previewWhere: '中央真实预览（聊天消息和输入栏后面）；手机裁切可切到“手机”尺寸查看。',
        template: card.css,
        local: true,
      };
    }
  }

  if (!matches.length) {
    return {
      reply: `我在本地目录里没有找到和“${question}”直接对应的区域。可以换个更具体的词（例如“聊天气泡”“头像”“输入栏”“世界书”“聊天背景图”），或者打开「真实预览 → 点选当前页面区域」，直接在酒馆页面上点一下你想改的东西——点选后可以把类名直接发到代码区。如果想让按钮换位置、把跳转按钮塞进别的容器、做反色或悬浮提示，这些 CSS 很难做到，请到「插件」页看 6 篇插件教程，或在插件工坊里说明。`,
      steps: ['打开「真实预览」，点「点选当前页面区域」。', '点一下你想改的地方，面板会显示它的类名。', '点「类名发到代码区」，选择器会直接写进 CSS。'],
      references: [],
    };
  }

  const top = matches[0];
  const note = groupNote(top.group);
  const card = newbieCardForTarget(top);
  const previewWhere = '中央真实预览（改完立刻变）；面板类区域先在预览里打开对应面板，也可以切到“手机”尺寸检查有没有溢出。';
  const references = matches.slice(0, maxRefs).map((target) => buildReference(target, target.selector === top.selector ? `最接近你想改的区域：${card?.what || note.what}` : undefined));
  const topSerial = top.serialLabel || (top.serial ? `#${String(top.serial).padStart(3, '0')}` : '');
  return {
    reply: `先给你一套能直接用的模板（完整 CSS 在下面，每行都有白话注释），再告诉你怎么改：\n\n最接近的是 ${topSerial ? `${topSerial} ` : ''}「${top.label}」，类名 ${top.selector}（${top.group}）。${card?.what || note.what}\n\n它在页面哪里：${card?.where || note.how}\n\n换图：${card?.imageHint || '这张卡片默认没有图片，想加图就在规则里加一行 background-image: url("https://你的图片直链");'} \n\n改完去哪看：${previewWhere}\n\n如果还想让按钮换位置、把跳转按钮塞进另一个容器、做反色或悬浮提示，CSS 很难做到，请到「插件」页看 6 篇插件教程或用插件工坊。`,
    steps: [
      '把下面完整 CSS 复制到「CSS 代码」页，或直接点“追加到代码区”；原有代码不会被覆盖。',
      `换图改第 ${card?.imageLine || 3} 行：${card?.imageHint || '把 url("...") 里的地址换成你的图片直链'}。`,
      '先改一个值（颜色、圆角、透明度）看一次预览，确认找对了位置再继续。',
      '确认后可以到「配方与属性」继续加材质面、纹理、裁剪和边距；其他区域和 :root 变量不要动。',
      note.how,
    ],
    references,
    code: card?.css || exampleCss(top),
    codeTitle: `${topSerial ? `${topSerial} ` : ''}「${top.label}」完整 CSS 模板（可直接复制，作者：Gugethub）`,
    imageLine: card?.imageLine || 0,
    imageHint: card?.imageHint || '',
    previewWhere,
    template: card?.css || exampleCss(top),
    local: true,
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
