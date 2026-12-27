// 抄作业模板库：每套模板都是可直接追加到“CSS 代码”的完整 CSS。
// 追加时不覆盖已有代码；模板默认带 Gugethub 作者注释，全部为原创写法。
// 每套都写明自己的特点、方案 A / 方案 B，以及“抄作业先自己找类名、没效果多半是没绑定真实类名”。

// 用户提供的公开蝴蝶素材，可直接当图源使用；换图时只改对应 url 那一行。
export const PUBLIC_BUTTERFLY_URL = 'https://pic1.imgdd.cc/i/034k370sI1139RSy7pLYma.png';

function templateCode({ title, suitable, feature, a, b, body }) {
  return `/* 模板：${title}
   适用：${suitable}
   特点：${feature}
   抄作业先自己找类名：先在左栏搜索或用“预览点选”找到当前酒馆真实存在的类名，把下面的选择器换成你自己的；不要不看页面就照抄类名。
   方案 A：${a}
   方案 B：${b}
   套用后没效果？通常是没有绑定到真实存在的类名，或当前页面没有这个元素；用左栏序号搜索、点“问 AI”，或在预览里点选确认后再改。
   作者：Gugethub */
${body}`;
}

export const NEWBIE_TEMPLATES = [
  {
    id: 'full-site-demo',
    name: '整套示例：墨金玻璃酒馆（整站）',
    suitable: '整站一起用：顶栏、聊天区、气泡正文、头像、输入栏、发送按钮（#top-bar、#chat、.mes_text、.avatar img、#send_form、#send_but）',
    effect: '一套能直接用的完整示例：拉丝金属顶栏 + 皮革聊天背景 + 毛玻璃气泡 + 纸张用户消息 + 哑光输入栏 + 金色霓虹发送按钮。全部是真实酒馆页面选择器，追加后立刻能在中央真实预览里看到整站变化。',
    feature: '整站六种材质一起换；用 :root 变量统一换色，带“关闭模糊”保护。',
    tags: ['整套示例', '整站', '六种材质', '黑金'],
    probe: { selector: '#chat .mes_text', property: 'backdropFilter' },
    code: templateCode({
      title: '整套示例：墨金玻璃酒馆',
      suitable: '整站（#top-bar、#chat、.mes_text、.avatar img、#send_form、#send_but）',
      feature: '拉丝金属顶栏 + 皮革聊天背景 + 毛玻璃气泡 + 纸张用户消息 + 哑光输入栏 + 霓虹发送按钮，六种材质一套配齐。',
      a: '先整段追加，再改 :root 里的 --demo-gold / --demo-ink / --demo-paper 三个变量统一换色。',
      b: '只想要其中一种材质：复制对应那一段（例如 ④ 毛玻璃气泡）到 CSS 代码区，其他段不抄。',
      body: `:root {
  --demo-gold: #e8c27a; /* 全站主色：金色，改这里就能一起换色 */
  --demo-ink: #0e1118; /* 全站深色底：黑蓝色 */
  --demo-paper: #f5ecd9; /* 纸张气泡的米色 */
}

body {
  background: radial-gradient(circle at 50% 0%, #1c2030 0%, #0b0d13 58%, #07080c 100%); /* 整站最底层背景：上方微亮、下方压暗 */
  color: #f4ead6; /* 全站默认文字颜色：暖白 */
}
/* 换图改这一行：想给整站换背景图，把下面这行换成你的图片直链；前面那层 linear-gradient 是压暗蒙版，保证文字看得清 */
/* background: linear-gradient(rgba(0, 0, 0, 0.52), rgba(0, 0, 0, 0.52)), url("https://你的图片直链"); */

/* ① 顶栏：拉丝金属材质 */
#top-bar {
  background-color: #161a22; /* 金属底色 */
  background-image: linear-gradient(105deg, rgba(255,255,255,0.16) 0%, rgba(255,255,255,0) 28%, rgba(255,255,255,0.10) 52%, rgba(255,255,255,0) 74%), linear-gradient(180deg, #252a35, #10131a); /* 两层高光带：像拉丝金属反光 */
  border-bottom: 1px solid rgba(232, 194, 122, 0.55); /* 底部金色细线 */
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.42), inset 0 1px 0 rgba(255, 255, 255, 0.12); /* 外投影 + 顶部内高光 */
  color: #f4e3b2; /* 顶栏图标和文字：浅金色 */
}

#top-bar .drawer-icon,
#top-bar .drawer-icon.openIcon {
  color: #f4e3b2; /* 顶栏图标颜色 */
  text-shadow: 0 0 10px rgba(232, 194, 122, 0.35); /* 图标周围一点柔光 */
}

/* ② 聊天区背景：皮革材质 */
#chat {
  background-color: #17110e; /* 深棕皮革底色 */
  background-image: radial-gradient(circle at 50% 45%, rgba(90, 58, 38, 0.32) 0%, rgba(0, 0, 0, 0.62) 78%), linear-gradient(180deg, rgba(255,255,255,0.05), rgba(0,0,0,0.18)); /* 中间微亮、四周暗角，像皮革压纹 */
  background-size: 100% 100%, 100% 100%; /* 两层背景都铺满 */
  border: 1px solid rgba(232, 194, 122, 0.18); /* 聊天区细金边 */
  border-radius: 18px; /* 聊天区圆角 */
  box-shadow: inset 0 0 60px rgba(0, 0, 0, 0.45), 0 14px 36px rgba(0, 0, 0, 0.35); /* 内阴影做皮革厚度 + 外投影 */
}

/* ③ 每条消息外壳：半透明深色卡片 */
#chat .mes {
  background: rgba(20, 23, 32, 0.72); /* 消息外壳半透明深色底 */
  border: 1px solid rgba(232, 194, 122, 0.22); /* 金色细边 */
  border-radius: 16px; /* 消息卡片圆角 */
  box-shadow: 0 8px 22px rgba(0, 0, 0, 0.26); /* 消息卡片投影 */
}

/* ④ 角色消息正文：毛玻璃材质 */
#chat .mes_text {
  background-color: rgba(255, 255, 255, 0.07); /* 很淡的白色半透明底，透出皮革背景 */
  background-image: linear-gradient(135deg, rgba(255,255,255,0.14), rgba(255,255,255,0.02)); /* 斜向柔光，像玻璃反光 */
  backdrop-filter: blur(12px) saturate(1.25) !important; /* 毛玻璃：把背后内容模糊并稍微提亮颜色；!important 用来压过酒馆“关闭模糊”的默认规则 */
  -webkit-backdrop-filter: blur(12px) saturate(1.25) !important; /* 苹果/部分手机浏览器兼容写法 */
  border: 1px solid rgba(255, 255, 255, 0.24); /* 玻璃细白边 */
  border-radius: 14px; /* 气泡圆角 */
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.26), inset 0 1px 0 rgba(255, 255, 255, 0.16); /* 外投影 + 顶部内高光 */
  color: #f7f2e8; /* 正文文字：暖白 */
  line-height: 1.78; /* 行距放松，长文更好读 */
  padding: 14px 16px; /* 正文四周留白 */
}

/* ⑤ 用户消息正文：纸张材质（和角色气泡形成对比） */
#chat .mes[is_user="true"] .mes_text {
  background-color: var(--demo-paper); /* 米色纸张底 */
  background-image: repeating-linear-gradient(0deg, rgba(120, 92, 55, 0.05) 0px, rgba(120, 92, 55, 0.05) 1px, transparent 1px, transparent 26px), linear-gradient(180deg, #fffaf0, #efe2ca); /* 横向纸纹 + 从上到下的纸张明暗 */
  backdrop-filter: none !important; /* 纸张不需要毛玻璃 */
  -webkit-backdrop-filter: none !important; /* 同上，兼容写法 */
  border: 1px solid rgba(120, 92, 55, 0.32); /* 纸张边线 */
  border-radius: 6px; /* 小圆角更像纸 */
  box-shadow: 4px 4px 0 rgba(90, 70, 45, 0.22); /* 偏移硬阴影，像纸叠起来 */
  color: #3b2f24; /* 深棕文字，保证在纸上看得清 */
}

/* ⑥ 头像：圆形 + 金色描边 */
.avatar img {
  border-radius: 50%; /* 头像裁成圆形 */
  border: 2px solid var(--demo-gold); /* 金色头像边 */
  box-shadow: 0 0 16px rgba(232, 194, 122, 0.34); /* 头像外发光 */
  object-fit: cover; /* 图片铺满不变形 */
}

/* ⑦ 输入栏：哑光磨砂材质 */
#send_form {
  background-color: #1d202b; /* 哑光深色底 */
  background-image: linear-gradient(180deg, rgba(255,255,255,0.08), rgba(255,255,255,0)); /* 顶部一层很淡的柔光，避免死黑 */
  border: 1px solid rgba(255, 255, 255, 0.14); /* 细边 */
  border-radius: 16px; /* 输入栏圆角 */
  box-shadow: 0 10px 26px rgba(0, 0, 0, 0.34), inset 0 1px 0 rgba(255, 255, 255, 0.08); /* 外投影 + 顶部内高光 */
  color: #f4f0e8; /* 输入栏文字颜色 */
}

#send_textarea {
  background: #12151e; /* 输入框比外框更深一点 */
  color: #f4f0e8; /* 输入框文字：暖白 */
  border: 1px solid rgba(255, 255, 255, 0.12); /* 输入框细边 */
  border-radius: 10px; /* 输入框圆角 */
  caret-color: var(--demo-gold); /* 输入光标用金色，方便看见 */
}

#send_textarea::placeholder {
  color: #b9ad95; /* 提示文字用浅米色，不要用纯灰导致看不清 */
}

/* ⑧ 发送按钮：霓虹灯牌材质（用 #send_form #send_but 提高优先级，压过酒馆自带的 border: none） */
#send_form #send_but {
  background: #0b0d14; /* 灯牌深色底 */
  color: #ffe3a3; /* 灯牌文字：亮金色 */
  border: 1px solid var(--demo-gold); /* 灯管一样的金色边框 */
  border-radius: 10px; /* 灯牌圆角 */
  box-shadow: 0 0 14px rgba(232, 194, 122, 0.55), inset 0 0 10px rgba(232, 194, 122, 0.18); /* 外发光 + 内发光 */
  text-shadow: 0 0 8px rgba(232, 194, 122, 0.55); /* 文字也带一点灯管光 */
}

/* ⑨ 酒馆“关闭模糊”开关的保护：默认主题会把顶栏和输入栏的底色强制改回灰色，
   下面两条优先级更高，保证金属顶栏和哑光输入栏的底色不被盖掉。 */
html body.no-blur #top-bar {
  background-color: #161a22 !important; /* 和上面顶栏的金属底色保持一致 */
}
html body.no-blur #send_form {
  background-color: #1d202b !important; /* 和上面输入栏的哑光底色保持一致 */
}

/* ⑩ 滚动条：改细，不抢画面 */
#chat::-webkit-scrollbar,
body::-webkit-scrollbar {
  width: 8px; /* 竖向滚动条宽度 */
  height: 8px; /* 横向滚动条高度 */
}

#chat::-webkit-scrollbar-thumb,
body::-webkit-scrollbar-thumb {
  background: rgba(232, 194, 122, 0.45); /* 滑块：半透明金色 */
  border-radius: 99px; /* 滑块两头变圆 */
}

#chat::-webkit-scrollbar-track,
body::-webkit-scrollbar-track {
  background: rgba(0, 0, 0, 0.18); /* 滚动条轨道：很淡的深色 */
}

/* 想换成自己的图片背景？把下面这一行取消注释，并把 https://你的图片直链 换成图床 https 直链；本地图片请先在“图源”里导入再复制它的地址。
#chat { background-image: linear-gradient(rgba(7,8,12,0.72), rgba(7,8,12,0.82)), url("https://你的图片直链"); background-size: cover; background-position: center; }
*/`,
    }),
  },
  {
    id: 'glass-bubble',
    name: '毛玻璃气泡',
    suitable: '聊天气泡正文（.mes_text）',
    effect: '半透明深色底 + 背景模糊 + 细白边，像磨砂玻璃，透出后面的聊天背景。',
    feature: '模糊度调整：改 blur(10px) 里的数字，越大越像磨砂玻璃。',
    tags: ['气泡', '毛玻璃', '深色'],
    probe: { selector: '#chat .mes_text', property: 'backdropFilter' },
    code: templateCode({
      title: '毛玻璃气泡',
      suitable: '#chat .mes_text',
      feature: '模糊度调整：blur(10px) 的数字越大越雾，越小越通透；半透明底决定透出多少背景。',
      a: '用 backdrop-filter: blur(10px) 直接模糊元素背后的画面。',
      b: '不想用 backdrop-filter：用 rgba 半透明底 + 细白边 + 顶部高光渐变模拟玻璃，兼容性更好。',
      body: `#chat .mes_text {
  background: rgba(24, 24, 32, 0.55); /* 半透明深色底：透出背景 */
  backdrop-filter: blur(10px) !important; /* 毛玻璃：把背后的内容模糊；改 10px 可调模糊度 */
  -webkit-backdrop-filter: blur(10px) !important; /* 苹果/部分手机浏览器兼容 */
  border: 1px solid rgba(255, 255, 255, 0.18); /* 细白边，让边缘更清楚 */
  border-radius: 18px; /* 圆角 */
  box-shadow: 0 8px 22px rgba(0, 0, 0, 0.28); /* 柔和投影 */
  color: #f2eee6; /* 文字颜色 */
}`,
    }),
  },
  {
    id: 'black-gold-topbar',
    name: '黑金描边顶栏',
    suitable: '顶部栏（#top-bar）',
    effect: '深色渐变顶栏 + 金色下边线 + 柔光，低调但有质感。',
    feature: '高度与描边：padding/height 改顶栏高度，border-bottom 改金色描边粗细。',
    tags: ['顶栏', '黑金', '描边'],
    probe: { selector: '#top-bar', property: 'borderBottomColor' },
    code: templateCode({
      title: '黑金描边顶栏',
      suitable: '#top-bar',
      feature: '高度与描边：改 padding 或 height 调顶栏高度，改 border-bottom 调金线粗细。',
      a: '用 border-bottom + box-shadow 做金线与投影。',
      b: '用 background-image 的 linear-gradient 在底边画一条金色渐变线，适合想要中间亮两边暗的效果。',
      body: `#top-bar {
  background: linear-gradient(180deg, #1b1b22, #101015); /* 深色渐变底 */
  border-bottom: 1px solid rgba(232, 194, 122, 0.65); /* 底部细金线：改 1px 可调粗细 */
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.4); /* 向下投影 */
  color: #f4e3b2; /* 图标和文字变成浅金色 */
  padding-top: 2px; /* 改这里可微调顶栏高度 */
  padding-bottom: 2px;
}
#top-bar .drawer-icon { /* 顶栏图标 */
  color: #f4e3b2; /* 图标颜色 */
  text-shadow: 0 0 10px rgba(232, 194, 122, 0.25); /* 图标柔光 */
}`,
    }),
  },
  {
    id: 'neon-night',
    name: '暗夜霓虹',
    suitable: '聊天气泡与输入栏（.mes_text、#send_form）',
    effect: '深色底 + 青紫霓虹描边和外发光，适合暗色主题。',
    feature: '特殊值调色：顶部定义 --neon 变量，一处改色，描边和发光一起变。',
    tags: ['霓虹', '暗色', '发光'],
    probe: { selector: '.mes_text', property: 'boxShadow' },
    code: templateCode({
      title: '暗夜霓虹',
      suitable: '.mes_text、#send_form',
      feature: '特殊值调色：用 :root 里的 --neon 和 --neon-2 两个变量统一控制描边与发光，改一处全变。',
      a: '用 box-shadow 的外发光 + inset 内发光做灯牌。',
      b: '用 text-shadow 给文字加光晕，再配一条细边框，灯牌感更明显但更省性能。',
      body: `:root {
  --neon: 125, 249, 255; /* 主霓虹色（RGB 三个数字）：改成 255, 90, 200 就是粉紫霓虹 */
  --neon-2: 168, 85, 247; /* 辅助霓虹色 */
}
.mes_text {
  background: rgba(10, 10, 20, 0.82); /* 深色底 */
  border: 1px solid rgba(var(--neon), 0.55); /* 青色霓虹边 */
  border-radius: 14px; /* 圆角 */
  box-shadow: 0 0 16px rgba(var(--neon), 0.25), inset 0 0 14px rgba(var(--neon-2), 0.18); /* 外发光 + 内紫光 */
  color: #e6f7ff; /* 文字颜色 */
}
#send_form {
  background: rgba(12, 12, 24, 0.86); /* 输入栏深色底 */
  border: 1px solid rgba(var(--neon-2), 0.55); /* 紫色霓虹边 */
  border-radius: 16px; /* 圆角 */
  box-shadow: 0 0 18px rgba(var(--neon-2), 0.22); /* 紫色外发光 */
}`,
    }),
  },
  {
    id: 'paper-journal',
    name: '纸张手账',
    suitable: '聊天气泡与输入栏（.mes_text、#send_form）',
    effect: '米色纸张底 + 深棕文字 + 偏移硬阴影，像贴在手账本上。',
    feature: '纸面纹理：用 repeating-linear-gradient 画横线，不用图片也有纸感。',
    tags: ['手账', '浅色', '纸张'],
    probe: { selector: '.mes_text', property: 'boxShadow' },
    code: templateCode({
      title: '纸张手账',
      suitable: '.mes_text、#send_form',
      feature: '纸面纹理：repeating-linear-gradient 横线 + 米色底 + 硬阴影，不用图片也能有纸感。',
      a: '用 repeating-linear-gradient 画横线（纯 CSS，最省事）。',
      b: '用一张纸张纹理图叠在米色底上：background-image: url("纸张图"); background-size: 320px auto; 换图只改 url。',
      body: `.mes_text {
  background-color: #f6efe0; /* 米色纸张底 */
  background-image: repeating-linear-gradient(0deg, rgba(120, 92, 55, 0.06) 0px, rgba(120, 92, 55, 0.06) 1px, transparent 1px, transparent 26px); /* 横向纸纹 */
  color: #3b2f24; /* 深棕文字 */
  border: 1px solid #d9c7a7; /* 纸张边线 */
  border-radius: 6px; /* 小圆角更像纸 */
  box-shadow: 4px 4px 0 rgba(90, 70, 45, 0.18); /* 偏移硬阴影，像纸叠起来 */
  line-height: 1.8; /* 行距放松，方便读 */
}
#send_form {
  background: #f6efe0; /* 输入栏同款纸张底 */
  color: #3b2f24; /* 输入文字颜色 */
  border: 1px solid #d9c7a7; /* 纸张边线 */
  border-radius: 10px; /* 圆角 */
  box-shadow: 3px 3px 0 rgba(90, 70, 45, 0.16); /* 硬阴影 */
}`,
    }),
  },
  {
    id: 'minimal-bw',
    name: '极简黑白',
    suitable: '顶栏、气泡、输入栏（#top-bar、.mes_text、#send_form）',
    effect: '去掉所有彩色，只留黑白灰和细线，干净利落。',
    feature: '高对比去色：用 filter: grayscale(1) 把整块区域的彩色一次抽掉。',
    tags: ['极简', '黑白', '高对比'],
    probe: { selector: '.mes_text', property: 'backgroundColor' },
    code: templateCode({
      title: '极简黑白',
      suitable: '#top-bar、.mes_text、#send_form',
      feature: '高对比去色：用 filter: grayscale(1) 一次抽掉彩色，再配纯黑白灰。',
      a: '逐个改背景、文字、边框为黑灰白色值（可控、稳定）。',
      b: '保留原图/原背景，只加 filter: grayscale(1) contrast(1.05) 去色，适合不想重写所有颜色时。',
      body: `#top-bar {
  background: #111; /* 纯黑顶栏 */
  border-bottom: 1px solid #444; /* 灰色细线 */
  color: #f5f5f5; /* 白色图标 */
  box-shadow: none; /* 去掉花哨投影 */
}
.mes_text {
  background: #161616; /* 深灰气泡底 */
  color: #f5f5f5; /* 白色文字 */
  border: 1px solid #3a3a3a; /* 灰色细边 */
  border-radius: 6px; /* 小圆角 */
  box-shadow: none; /* 不要投影 */
  filter: grayscale(1); /* 抽掉这一块里残留的彩色 */
}
#send_form {
  background: #111; /* 黑色输入栏 */
  color: #f5f5f5; /* 白色文字 */
  border: 1px solid #3a3a3a; /* 灰色细边 */
  border-radius: 8px; /* 小圆角 */
}`,
    }),
  },
  {
    id: 'pill-input',
    name: '圆角胶囊输入栏',
    suitable: '输入栏与输入框（#send_form、#send_textarea）',
    effect: '输入栏变成大圆角胶囊，带细边和柔和投影。',
    feature: '高度与胶囊圆角：height/min-height 改高度，999px 让两端变半圆。',
    tags: ['输入栏', '胶囊', '圆角'],
    probe: { selector: '#send_form', property: 'borderRadius' },
    code: templateCode({
      title: '圆角胶囊输入栏',
      suitable: '#send_form、#send_textarea',
      feature: '高度与胶囊圆角：改 min-height 调输入栏高度，border-radius: 999px 让两端变半圆。',
      a: '给外层 #send_form 设 999px 圆角，内层 textarea 透明去掉边框。',
      b: '只给 #send_textarea 设 999px 圆角并加边框，外层 #send_form 保持透明，适合不想动整条栏。',
      body: `#send_form {
  background: rgba(20, 20, 28, 0.82); /* 半透明深色底 */
  border: 1px solid rgba(255, 255, 255, 0.16); /* 细边框 */
  border-radius: 999px; /* 999px = 胶囊圆角 */
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.3); /* 投影 */
  padding: 6px 10px; /* 上下左右留一点空 */
  min-height: 56px; /* 改这里可调输入栏高度 */
}
#send_textarea {
  background: transparent; /* 输入框本身透明，露出外层的胶囊底 */
  border: none; /* 去掉自带边框 */
  color: #f2eee6; /* 输入文字颜色 */
  outline: none; /* 去掉默认蓝色外框 */
}`,
    }),
  },
  {
    id: 'gradient-title',
    name: '渐变文字标题',
    suitable: '消息名字与加粗标题（.ch_name、.mes_text strong）',
    effect: '文字本身变成金色渐变，像烫金标题。',
    feature: '渐变文字：background-clip: text + color: transparent，只保留字里的渐变。',
    tags: ['文字', '渐变', '标题'],
    probe: { selector: '.ch_name', property: 'backgroundClip' },
    code: templateCode({
      title: '渐变文字标题',
      suitable: '.ch_name、.mes_text strong',
      feature: '渐变文字：用 background-clip: text 把渐变裁进文字，color: transparent 让字本身透明。',
      a: 'background: linear-gradient(...) + background-clip: text（Chrome/Edge/手机 WebView 都支持）。',
      b: '不支持 background-clip 时退回纯金色文字 + text-shadow，至少保证可读。',
      body: `.ch_name,
.mes_text strong {
  background: linear-gradient(90deg, #f4e3b2, #c9a45c, #f4e3b2); /* 金色渐变 */
  -webkit-background-clip: text; /* 把渐变裁进文字里（Chrome/Edge/手机） */
  background-clip: text; /* 标准写法 */
  color: transparent; /* 文字本身透明，只露出渐变 */
  font-weight: 700; /* 加粗更显眼 */
}`,
    }),
  },
  {
    id: 'glow-avatar',
    name: '圆形发光头像',
    suitable: '消息头像图片（.avatar img）',
    effect: '头像裁成圆形，加金色描边和一圈柔和外发光。',
    feature: '圆形与发光：border-radius: 50% 裁圆，box-shadow 加外发光。',
    tags: ['头像', '圆形', '发光'],
    probe: { selector: '.avatar img', property: 'boxShadow' },
    code: templateCode({
      title: '圆形发光头像',
      suitable: '.avatar img',
      feature: '圆形与发光：border-radius: 50% 裁圆，box-shadow 做一圈金色外发光。',
      a: '直接给图片加圆角、边框和 box-shadow。',
      b: '给外层 .avatar 加 padding + 渐变背景，图片只负责裁圆，能做出更厚的渐变边框。',
      body: `.avatar img {
  border-radius: 50%; /* 裁成圆形 */
  object-fit: cover; /* 图片铺满不变形 */
  border: 2px solid rgba(232, 194, 122, 0.85); /* 金色描边 */
  box-shadow: 0 0 16px rgba(232, 194, 122, 0.45); /* 外发光 */
}`,
    }),
  },
  {
    id: 'translucent-drawer',
    name: '半透明侧边抽屉',
    suitable: '抽屉与侧边面板（.drawer-content、#right-nav-panel、#user-settings-block）',
    effect: '抽屉变成半透明磨砂面板，后面的聊天背景若隐若现。',
    feature: '透明与毛玻璃：rgba 半透明底 + backdrop-filter 模糊 + 细边。',
    tags: ['抽屉', '毛玻璃', '面板'],
    probe: { selector: '.drawer-content', property: 'backdropFilter' },
    code: templateCode({
      title: '半透明侧边抽屉',
      suitable: '.drawer-content、#right-nav-panel、#user-settings-block',
      feature: '透明与毛玻璃：rgba 半透明底决定透多少，backdrop-filter 决定雾多少。',
      a: '半透明底 + backdrop-filter 模糊，像磨砂玻璃。',
      b: '只用半透明底 + 1px 亮边，不加模糊，省性能且旧设备也稳。',
      body: `html body .drawer-content,
html body #right-nav-panel,
html body #user-settings-block {
  background: rgba(18, 18, 28, 0.72); /* 半透明深色底 */
  backdrop-filter: blur(14px) !important; /* 毛玻璃；改 14px 可调模糊度；前面加 html body 是为了压过酒馆“关闭模糊”时 body.no-blur * 的强制取消 */
  -webkit-backdrop-filter: blur(14px) !important; /* 兼容写法 */
  border: 1px solid rgba(255, 255, 255, 0.14); /* 细边框 */
  border-radius: 16px; /* 圆角 */
  box-shadow: 0 16px 40px rgba(0, 0, 0, 0.45); /* 投影 */
}`,
    }),
  },
  {
    id: 'thin-scrollbar',
    name: '细滚动条',
    suitable: '所有滚动区域（全局滚动条）',
    effect: '滚动条变细、变圆、变成半透明金色，不再抢眼。',
    feature: '滚动条改细：width/height 从默认十几像素改成 6px。',
    tags: ['滚动条', '细节', '全局'],
    probe: { selector: '#chat', pseudo: '::-webkit-scrollbar', property: 'width' },
    code: templateCode({
      title: '细滚动条',
      suitable: '全局滚动条',
      feature: '滚动条改细：width/height 改成 6px，滑块用半透明金色。',
      a: '用 ::-webkit-scrollbar 改 Chrome/Edge/手机 WebView（酒馆桌面和手机主要用这些）。',
      b: 'Firefox 用 scrollbar-width: thin; scrollbar-color: rgba(...) transparent; 写在滚动容器上。',
      body: `*::-webkit-scrollbar {
  width: 6px; /* 竖向滚动条宽度 */
  height: 6px; /* 横向滚动条高度 */
  background: transparent; /* 轨道透明 */
}
*::-webkit-scrollbar-thumb {
  background: rgba(232, 194, 122, 0.55); /* 滑块颜色 */
  border-radius: 999px; /* 滑块圆角 */
}
*::-webkit-scrollbar-thumb:hover {
  background: rgba(232, 194, 122, 0.85); /* 鼠标移上去更亮 */
}`,
    }),
  },
  {
    id: 'bg-dark-image',
    name: '图片背景压暗',
    suitable: '聊天背景层（#bg1）',
    effect: '一张背景图 + 半透明黑色蒙版，图片有氛围但不影响看字。',
    feature: '图片位置与蒙版：background-position 决定留下画面哪一块，渐变叠前面压暗。',
    tags: ['背景', '图片', '蒙版'],
    probe: { selector: '#bg1', property: 'backgroundImage' },
    code: templateCode({
      title: '图片背景压暗',
      suitable: '#bg1',
      feature: '图片位置与蒙版：background-position 决定留下哪块画面；linear-gradient 写在 url 前面当压暗蒙版。',
      a: '一张图 + 渐变蒙版，最常用；改蒙版最后一个数字调压暗程度。',
      b: '想保留图片原色，用伪元素盖一层 rgba 黑色：background-position 调位置，::after 调压暗。',
      body: `#bg1 {
  background-image: linear-gradient(rgba(0, 0, 0, 0.48), rgba(0, 0, 0, 0.48)), url("https://pic1.imgdd.cc/i/034k370sI1139RSy7pLYma.png") !important; /* 换图改这一行的 url；示例图源：用户提供的公开蝴蝶素材，前面那层渐变就是压暗蒙版；酒馆会用内联样式设背景，所以加 !important 才盖得住 */
  background-size: cover !important; /* 铺满窗口不变形 */
  background-position: center 30%; /* 图片位置：30% 更靠上，50% 居中 */
  background-repeat: no-repeat; /* 只放一张，不平铺 */
}`,
    }),
  },
  {
    id: 'image-corner',
    name: '图片装饰角',
    suitable: '聊天气泡正文（.mes_text）',
    effect: '在气泡右下角贴一个金色小角花，用内嵌 SVG 当图片，不依赖外链。',
    feature: '装饰图定位：伪元素 absolute 定位到角落，pointer-events: none 不挡点击。',
    tags: ['装饰图', '伪元素', '角落'],
    probe: { selector: '.mes_text', pseudo: '::after', property: 'backgroundImage' },
    code: templateCode({
      title: '图片装饰角',
      suitable: '.mes_text',
      feature: '装饰图定位：::after 用 absolute 摆到右下角，pointer-events: none 不挡点击。',
      a: '用内嵌 SVG data URI 当角花，不依赖外链，导出也不会丢图。',
      b: '用公开图片直链：把 background 的 url 换成自己的 https 图源（例如蝴蝶素材），改 background-size 调大小。',
      body: `.mes_text {
  position: relative; /* 给伪元素当定位参照 */
  padding-right: 34px; /* 右边留一点空，别让装饰角压住字 */
}
.mes_text::after {
  content: ""; /* 伪元素必须有 content 才显示 */
  position: absolute; /* 相对气泡定位 */
  right: 8px; /* 离右边 8px */
  bottom: 8px; /* 离底部 8px */
  width: 22px; /* 装饰图宽度 */
  height: 22px; /* 装饰图高度 */
  background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M4 20V10M4 20h10M9 15l6-6' fill='none' stroke='%23e8c27a' stroke-width='2' stroke-linecap='round'/%3E%3C/svg%3E") center / contain no-repeat; /* 换图改这一行的 url：本地图请先导入图源 */
  opacity: 0.75; /* 透明度 */
  pointer-events: none; /* 不挡点击 */
}`,
    }),
  },
  {
    id: 'gold-avatar-frame',
    name: '金边渐变头像框',
    suitable: '消息头像容器与图片（.avatar、.avatar img）',
    effect: '头像外圈多一层金色渐变边框，像镶了金边。',
    feature: '渐变外框：外层 padding 露出背景渐变，图片裁圆压在上面。',
    tags: ['头像框', '渐变', '金边'],
    probe: { selector: '.avatar', property: 'backgroundImage' },
    code: templateCode({
      title: '金边渐变头像框',
      suitable: '.avatar、.avatar img',
      feature: '渐变外框：给外层 .avatar 加 padding + 渐变背景，图片裁圆压上去，padding 就是露出的边框宽度。',
      a: '外层 padding + 渐变背景（最稳，兼容性好）。',
      b: '用 border-image 九宫格边框图套在头像上（见“九宫格边框气泡”模板，换图片即可）。',
      body: `.avatar {
  padding: 3px; /* 这 3px 就是露出来的边框宽度 */
  background: linear-gradient(135deg, #f4e3b2, #c9a45c, #8a6a2f); /* 金色渐变边框 */
  border-radius: 50%; /* 外框裁圆 */
  box-shadow: 0 0 14px rgba(232, 194, 122, 0.35); /* 外发光 */
}
.avatar img {
  border-radius: 50%; /* 图片也裁圆 */
  display: block; /* 去掉图片底部缝隙 */
  object-fit: cover; /* 铺满不变形 */
}`,
    }),
  },
  {
    id: 'frosted-settings',
    name: '磨砂设置面板',
    suitable: '设置面板与扩展面板（#user-settings-block-content、#extensions_settings、#extensions_settings2）',
    effect: '设置面板变成半透明磨砂玻璃，按钮和输入框更统一。',
    feature: '磨砂面板：大面板用低透明度 + 中等模糊，文字仍要清晰。',
    tags: ['设置', '毛玻璃', '面板'],
    probe: { selector: '#extensions_settings', property: 'backdropFilter' },
    code: templateCode({
      title: '磨砂设置面板',
      suitable: '#user-settings-block-content、#extensions_settings、#extensions_settings2',
      feature: '磨砂面板：大面板透明度别太低（0.68 左右），否则里面的设置文字会糊。',
      a: 'backdrop-filter: blur(12px) + 半透明底。',
      b: '不要模糊时，用纯色深底 + 细边 + 内阴影，设置页更稳更清晰。',
      body: `#user-settings-block-content,
#extensions_settings,
#extensions_settings2 {
  background: rgba(20, 20, 30, 0.68); /* 半透明深色底 */
  backdrop-filter: blur(12px) !important; /* 毛玻璃；改 12px 可调模糊度 */
  -webkit-backdrop-filter: blur(12px) !important; /* 兼容写法 */
  border: 1px solid rgba(255, 255, 255, 0.12); /* 细边框 */
  border-radius: 14px; /* 圆角 */
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.35); /* 投影 */
  padding: 10px; /* 内容离边远一点 */
}`,
    }),
  },
  {
    id: 'butterfly-over-topbar',
    name: '蝴蝶盖住顶栏图标（层级在上）',
    suitable: '顶部栏（#top-bar 的 ::after 装饰层）',
    effect: '把公开蝴蝶素材叠在顶栏图标上面：给顶栏加相对定位，蝴蝶伪元素用更高的 z-index 盖住图标。',
    feature: '层级盖住：::after 设 position: absolute + z-index: 5，图标设 z-index: 1，蝴蝶就在图标上面。',
    tags: ['蝴蝶', '层级', '盖住', '顶栏'],
    probe: { selector: '#top-bar', pseudo: '::after', property: 'backgroundImage' },
    code: templateCode({
      title: '蝴蝶盖住顶栏图标（层级在上）',
      suitable: '#top-bar',
      feature: '层级盖住：蝴蝶伪元素 z-index 比图标高，所以盖在图标上面；改 right/top 可挪位置。',
      a: '用 #top-bar::after 放蝴蝶，z-index: 5；图标 z-index: 1（子元素层级低于蝴蝶）。',
      b: '直接给图标本身设 ::after 背景图，只盖住某一个图标，不影响整条顶栏。',
      body: `#top-bar {
  position: relative; /* 给蝴蝶伪元素当定位参照 */
  overflow: visible; /* 允许蝴蝶稍微超出顶栏边缘 */
}
#top-bar .drawer-icon {
  position: relative; /* 图标也要定位，z-index 才生效 */
  z-index: 1; /* 图标在下面 */
}
#top-bar::after {
  content: ""; /* 伪元素必须写 content */
  position: absolute; /* 相对顶栏定位 */
  left: 18px; /* 蝴蝶中心位置：想盖别的图标就改这里 */
  top: -6px; /* 往上露出一点，像停在栏上 */
  width: 54px; /* 蝴蝶宽度：改大小就改这里 */
  height: 54px; /* 蝴蝶高度：保持和宽度一样 */
  background: url("https://pic1.imgdd.cc/i/034k370sI1139RSy7pLYma.png") center / contain no-repeat; /* 图源：用户提供的公开蝴蝶素材；换图改这一行 url */
  z-index: 5; /* 比图标高，所以盖住图标 */
  pointer-events: none; /* 装饰不挡点击 */
}`,
    }),
  },
  {
    id: 'butterfly-under-topbar',
    name: '蝴蝶被顶栏图标压住（层级在下）',
    suitable: '顶部栏（#top-bar 的 ::before 装饰层）',
    effect: '同一只蝴蝶放在顶栏底层：z-index 比图标低，图标压住蝴蝶，像蝴蝶停在栏背后。',
    feature: '被盖住：蝴蝶 z-index: 0，图标 z-index: 2；同样是绝对定位，只是层级反过来。',
    tags: ['蝴蝶', '层级', '被盖住', '顶栏'],
    probe: { selector: '#top-bar', pseudo: '::before', property: 'zIndex' },
    code: templateCode({
      title: '蝴蝶被顶栏图标压住（层级在下）',
      suitable: '#top-bar',
      feature: '被盖住：蝴蝶 z-index: 0 在下面，图标 z-index: 2 在上面，图标会压住蝴蝶。',
      a: '用 #top-bar::before 放蝴蝶，z-index: 0；图标 z-index: 2。',
      b: '把蝴蝶放到 #top-bar 的 background-image 里（不是伪元素），它天然在内容下面，再调 background-position 定位。',
      body: `#top-bar {
  position: relative; /* 给蝴蝶伪元素当定位参照 */
  overflow: visible;
}
#top-bar .drawer-icon {
  position: relative;
  z-index: 2; /* 图标在上面，压住蝴蝶 */
}
#top-bar::before {
  content: ""; /* 伪元素必须写 content */
  position: absolute;
  left: 18px; /* 蝴蝶位置：和“盖住”模板对比着改 */
  top: -6px;
  width: 54px;
  height: 54px;
  background: url("https://pic1.imgdd.cc/i/034k370sI1139RSy7pLYma.png") center / contain no-repeat; /* 图源：用户提供的公开蝴蝶素材；换图改这一行 url */
  z-index: 0; /* 比图标低，所以被图标压住 */
  pointer-events: none; /* 装饰不挡点击 */
}`,
    }),
  },
  {
    id: 'butterfly-send-badge',
    name: '蝴蝶发送按钮角标（翻转）',
    suitable: '发送按钮（#send_but 的 ::after 装饰层）',
    effect: '蝴蝶用 scaleX(-1) 左右翻转，贴在发送按钮右上角当角标，不挡点击。',
    feature: '翻转 + 角标：transform: scaleX(-1) 水平翻转；position: absolute 贴到按钮右上角。',
    tags: ['蝴蝶', '翻转', '角标', '发送按钮'],
    probe: { selector: '#send_but', pseudo: '::after', property: 'transform' },
    code: templateCode({
      title: '蝴蝶发送按钮角标（翻转）',
      suitable: '#send_but',
      feature: '翻转 + 角标：transform: scaleX(-1) 让蝴蝶朝左飞；absolute 定位到按钮右上角，pointer-events: none 不挡点击。',
      a: '给 #send_but 加 ::after 放蝴蝶，transform: scaleX(-1) 翻转。',
      b: '不改伪元素，给按钮直接加 background-image 并在右上角 background-position 放蝴蝶（不翻转也行）。',
      body: `#send_but {
  position: relative; /* 给角标当定位参照 */
  overflow: visible; /* 允许角标超出按钮 */
}
#send_but::after {
  content: ""; /* 伪元素必须写 content */
  position: absolute;
  right: -10px; /* 往右伸出一点 */
  top: -12px; /* 往上伸出一点 */
  width: 26px; /* 角标宽度：改大小就改这里 */
  height: 26px; /* 角标高度 */
  background: url("https://pic1.imgdd.cc/i/034k370sI1139RSy7pLYma.png") center / contain no-repeat; /* 图源：用户提供的公开蝴蝶素材；换图改这一行 url */
  transform: scaleX(-1); /* 左右翻转：改成 scaleX(1) 就不翻转 */
  pointer-events: none; /* 不挡发送按钮的点击 */
  z-index: 3; /* 在按钮内容上面 */
}`,
    }),
  },
  {
    id: 'butterfly-backdrop',
    name: '蝴蝶背景叠层（多层背景顺序）',
    suitable: '聊天背景层（#bg1）',
    effect: '把渐变蒙版和蝴蝶图叠在同一层背景里：写在最前面的渐变在上，蝴蝶在下，用逗号分隔各自的 size/position。',
    feature: '多层背景叠放顺序：background-image 越靠前越在上面；size/position/repeat 也要按同样顺序用逗号写。',
    tags: ['蝴蝶', '背景', '多层背景', '叠放顺序'],
    probe: { selector: '#bg1', property: 'backgroundImage' },
    code: templateCode({
      title: '蝴蝶背景叠层（多层背景顺序）',
      suitable: '#bg1',
      feature: '多层背景叠放顺序：第一层渐变在上当蒙版，第二层蝴蝶在下；每层的 size/position/repeat 按逗号一一对应。',
      a: '全部写在 #bg1 的 background-image 里（渐变, 蝴蝶），顺序清楚、性能好。',
      b: '用 #bg1::after 单独放蝴蝶，背景只留渐变；想翻转就加 transform: scaleX(-1)。',
      body: `#bg1 {
  background-image: linear-gradient(rgba(6, 7, 12, 0.42), rgba(6, 7, 12, 0.62)), url("https://pic1.imgdd.cc/i/034k370sI1139RSy7pLYma.png") !important; /* 第一层渐变在上，第二层蝴蝶在下；图源：用户提供的公开蝴蝶素材，换图改第二个 url；酒馆会用内联样式设背景，所以加 !important 才盖得住 */
  background-size: cover, 180px auto !important; /* 渐变铺满；蝴蝶宽 180px、高度自动 */
  background-position: center, right 28px bottom 24px !important; /* 渐变居中；蝴蝶靠右下 */
  background-repeat: no-repeat, no-repeat !important; /* 两层都不平铺 */
  background-color: #080a10; /* 图没盖住时的底色 */
}`,
    }),
  },
  {
    id: 'nine-slice-bubble',
    name: '九宫格边框气泡（border-image）',
    suitable: '聊天气泡正文（#chat .mes_text）',
    effect: '用 border-image 把一张边框图切成九宫格：四个角保持原样，四条边拉伸/平铺，中间留空，气泡怎么变长边框都不变形。',
    feature: '九宫格 border-image：slice 切图、fill 填中间、width 控制边框厚度、repeat 控制拉伸/平铺。',
    tags: ['九宫格', 'border-image', '气泡', '边框'],
    probe: { selector: '#chat .mes_text', property: 'borderImageSlice' },
    code: templateCode({
      title: '九宫格边框气泡（border-image）',
      suitable: '#chat .mes_text',
      feature: '九宫格 border-image：slice 决定从四边切多少像素，fill 决定中间是否填图，width 是显示出来的边框厚度，repeat 决定边怎么铺。',
      a: '用内嵌 SVG 画一个透明中心的装饰框当占位图，复制即用；换图只改 border-image 的 url。',
      b: '用公开蝴蝶素材或自己的边框图：把 url 换成图源，按图片实际像素调 slice（例如 30 fill）和 width（例如 18px），先小后大试。',
      body: `#chat .mes_text {
  border: 18px solid transparent; /* 先留出边框厚度：18px 要和下面 border-image-width 一致 */
  border-image-source: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120' viewBox='0 0 120 120'%3E%3Crect x='6' y='6' width='108' height='108' rx='18' fill='none' stroke='%23e8c27a' stroke-width='8'/%3E%3Ccircle cx='18' cy='18' r='5' fill='%23fff2cc'/%3E%3Ccircle cx='102' cy='18' r='5' fill='%23fff2cc'/%3E%3Ccircle cx='18' cy='102' r='5' fill='%23fff2cc'/%3E%3Ccircle cx='102' cy='102' r='5' fill='%23fff2cc'/%3E%3C/svg%3E"); /* 换图改这一行 url：可用公开蝴蝶图或自己的九宫格边框图 */
  border-image-slice: 30 fill; /* 四边各切 30 像素；fill 表示中间区域也画（透明图不会盖住字） */
  border-image-width: 18px; /* 显示出来的边框厚度 */
  border-image-repeat: round; /* 边按比例平铺；想直接拉伸改成 stretch */
  background-color: rgba(18, 18, 28, 0.62); /* 气泡底色，九宫格中间透明时能看到它 */
  color: #f4ead6; /* 正文文字颜色 */
  line-height: 1.75; /* 行距放松，长文好读 */
}`,
    }),
  },
  {
    id: 'emboss-3d-card',
    name: '3D 立体卡片（凸起与凹陷）',
    suitable: '聊天气泡（#chat .mes_text）与用户消息',
    effect: '用透视 transform + 内外阴影做凸起卡片；用户消息反过来用内阴影做凹陷。',
    feature: '3D 立体：perspective + rotateX 让卡片有俯仰角，内高光/内暗影做凸起，反向阴影做凹陷。',
    tags: ['3D', '立体', '凸起', '凹陷'],
    probe: { selector: '#chat .mes_text', property: 'transform' },
    code: templateCode({
      title: '3D 立体卡片（凸起与凹陷）',
      suitable: '#chat .mes_text、#chat .mes[is_user="true"] .mes_text',
      feature: '3D 立体：transform: perspective(700px) rotateX(1.5deg) 做出俯仰角；亮内边 + 暗外影是凸起，反过来是凹陷。',
      a: '用 transform 做角度 + box-shadow 做凸起（角色消息）。',
      b: '不用 3D 角度，只用 inset 内阴影做凹陷（用户消息），手机上也稳。',
      body: `#chat .mes_text {
  transform: perspective(700px) rotateX(1.5deg); /* 3D 俯仰角：数字越大越明显，0deg 就变回平面 */
  background: linear-gradient(180deg, #2a2d3a, #1b1d26); /* 上亮下暗，像凸起的表面 */
  border: 1px solid rgba(255, 255, 255, 0.16); /* 上边亮线 */
  border-bottom-color: rgba(0, 0, 0, 0.55); /* 下边暗线，像厚度 */
  border-radius: 14px; /* 圆角 */
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.28), inset 0 -3px 6px rgba(0, 0, 0, 0.35), 0 14px 26px rgba(0, 0, 0, 0.35); /* 内高光 + 内暗影 + 外投影 = 凸起 */
  color: #f4ead6; /* 文字颜色 */
  padding: 14px 16px; /* 四周留白 */
}
#chat .mes[is_user="true"] .mes_text {
  transform: none; /* 用户消息不做角度，靠阴影做凹陷 */
  background: #171922; /* 更深的底色 */
  border: 1px solid rgba(0, 0, 0, 0.5); /* 暗边 */
  box-shadow: inset 0 4px 10px rgba(0, 0, 0, 0.55), inset 0 -1px 0 rgba(255, 255, 255, 0.1); /* 内阴影 = 凹进去 */
}`,
    }),
  },
  {
    id: 'starlight-ring',
    name: '环形星光头像框（动画）',
    suitable: '消息头像容器（.avatar）',
    effect: '头像外圈加一圈金色光环，用 @keyframes 让光晕明暗呼吸，像星光闪烁。',
    feature: '环形 + 星光闪烁：::after 画圆环，@keyframes 改 opacity/box-shadow 做呼吸光。',
    tags: ['环形', '星光', '动画', '头像'],
    probe: { selector: '.avatar', pseudo: '::after', property: 'animationName' },
    code: templateCode({
      title: '环形星光头像框（动画）',
      suitable: '.avatar',
      feature: '环形 + 星光闪烁：::after 用 inset 扩出一圈圆环，@keyframes 让透明度与外发光在 0.45 和 1 之间来回变。',
      a: '用 ::after 画环形 + @keyframes 改 opacity 和 box-shadow（推荐，结构简单）。',
      b: '用 conic-gradient 做旋转光环：给 ::before 加 background: conic-gradient(...) 和 animation: spin 4s linear infinite。',
      body: `.avatar {
  position: relative; /* 给光环当定位参照 */
  border-radius: 50%; /* 容器也裁圆 */
}
.avatar img {
  border-radius: 50%; /* 头像裁圆 */
  object-fit: cover; /* 铺满不变形 */
  border: 2px solid rgba(232, 194, 122, 0.75); /* 内圈金边 */
}
.avatar::after {
  content: ""; /* 伪元素必须写 content */
  position: absolute;
  inset: -5px; /* 四周比头像大 5px，形成外环 */
  border-radius: 50%; /* 圆环 */
  border: 2px solid rgba(255, 232, 170, 0.85); /* 光环颜色 */
  box-shadow: 0 0 8px rgba(255, 232, 170, 0.55); /* 初始光晕 */
  pointer-events: none; /* 不挡点击 */
  animation: cue-star-breathe 2.8s ease-in-out infinite; /* 星光呼吸动画 */
}
@keyframes cue-star-breathe {
  0%, 100% { /* 动画开始和结束 */
    opacity: 0.45; /* 暗一点 */
    box-shadow: 0 0 4px rgba(255, 232, 170, 0.35); /* 光晕小一点 */
  }
  50% { /* 动画中间 */
    opacity: 1; /* 最亮 */
    box-shadow: 0 0 18px rgba(255, 232, 170, 0.9); /* 光晕大一点 */
  }
}`,
    }),
  },
  {
    id: 'hidden-clickable-send',
    name: '隐形但可点的发送按钮',
    suitable: '发送按钮（#send_but）',
    effect: '发送按钮平时几乎透明，不抢画面；鼠标移上去或手指按住时变清晰，点击功能完全不受影响。',
    feature: '隐形但可点：用 opacity 降到 0.28 而不是 display:none；hover/focus 恢复 1，保留点击。',
    tags: ['隐形', '可点', '发送按钮'],
    probe: { selector: '#send_but', property: 'opacity' },
    code: templateCode({
      title: '隐形但可点的发送按钮',
      suitable: '#send_but',
      feature: '隐形但可点：opacity: 0.28 让它很淡但不消失；hover/focus 回到 1。不要用 display: none，否则点不到。',
      a: '用 opacity 调淡 + transition 过渡，鼠标移上去变清楚。',
      b: '只把背景和边框调成透明，保留文字/图标颜色；或加 :focus-visible 让键盘也能看见。',
      body: `#send_form #send_but {
  opacity: 0.28; /* 平时很淡，但仍可点击；用 #send_form #send_but 压过酒馆给 #rightSendForm>div 的默认 0.7 */
  transition: opacity 0.2s ease; /* 变清楚时平滑过渡 */
  pointer-events: auto; /* 确保可以点击 */
  visibility: visible; /* 不要用 hidden */
}
#send_form #send_but:hover,
#send_form #send_but:focus-visible {
  opacity: 1; /* 鼠标移上去或键盘选中时变清楚 */
}
@media (hover: none) {
  #send_form #send_but {
    opacity: 0.55; /* 手机没有 hover，别淡到看不见 */
  }
}`,
    }),
  },
  {
    id: 'move-send-button',
    name: '把发送按钮移到输入栏右侧',
    suitable: '输入栏与发送按钮（#send_form、#send_but）',
    effect: '不改 HTML，用定位把发送按钮搬到输入栏右侧悬浮；按钮还是原来那个，点击发送功能照常可用。',
    feature: '按钮功能迁移：position: absolute + right/top 把它脱离原位，z-index 和 pointer-events 保证还能点。',
    tags: ['按钮迁移', '定位', '输入栏', '功能正常'],
    probe: { selector: '#send_but', property: 'position' },
    code: templateCode({
      title: '把发送按钮移到输入栏右侧',
      suitable: '#send_form、#send_but',
      feature: '按钮功能迁移：只改 CSS 定位把 #send_but 脱离原位；不复制按钮、不改 HTML，所以发送功能不变。',
      a: '给 #send_form 相对定位并留出右侧空位，把 #send_but 绝对定位到右侧中间。',
      b: '用 flex 顺序：给 #send_form 设 display: flex，再给 #send_but 设 order: -1 和 margin-left: auto，让它换到另一侧。',
      body: `#send_form {
  position: relative; /* 给发送按钮当定位参照 */
  padding-right: 72px; /* 右侧留出按钮的位置，避免盖住输入文字 */
}
#send_but {
  position: absolute; /* 脱离原来的排列位置 */
  right: 10px; /* 离输入栏右边 10px */
  top: 50%; /* 垂直居中 */
  transform: translateY(-50%); /* 修正自身高度的一半，真正居中 */
  z-index: 3; /* 确保浮在上面能点到 */
  pointer-events: auto; /* 保持可点击 */
}`,
    }),
  },
  {
    id: 'bugfix-mobile-text',
    name: '常见 bug 修法：手机文字溢出与看不清',
    suitable: '聊天气泡正文（#chat .mes_text）',
    effect: '修掉手机上长链接/长单词撑破气泡、宽度超出屏幕、浅色底上看不清字这三类常见问题。',
    feature: '基础 bug 修法：max-width: 100% + box-sizing + overflow-wrap: anywhere + 明确文字颜色。',
    tags: ['bug 修复', '手机', '溢出', '对比度'],
    probe: { selector: '#chat .mes_text', property: 'overflowWrap' },
    code: templateCode({
      title: '常见 bug 修法：手机文字溢出与看不清',
      suitable: '#chat .mes_text',
      feature: '基础 bug 修法：max-width: 100% 不超过屏幕，box-sizing 把 padding 算进宽度，overflow-wrap: anywhere 让长链接换行，color 保证对比度。',
      a: '在 .mes_text 上直接加 max-width、box-sizing、overflow-wrap 和明确字色。',
      b: '用 @media (max-width: 768px) 只在手机宽度下加这些规则，桌面保持原样。',
      body: `#chat .mes_text {
  max-width: 100%; /* 不超过父容器宽度 */
  box-sizing: border-box; /* 内边距算进宽度里，不会撑破 */
  overflow-wrap: anywhere; /* 长链接、长英文单词也能换行 */
  word-break: break-word; /* 老浏览器兜底 */
  color: #f4ead6; /* 明确浅色字，深底看得清 */
  background-color: rgba(18, 18, 28, 0.72); /* 明确深底，浅色字有对比 */
  line-height: 1.7; /* 行距别太挤 */
}
@media (max-width: 768px) {
  #chat .mes_text {
    padding: 10px 12px; /* 手机上少留一点边，给文字更多空间 */
    font-size: 15px; /* 手机字号别太小 */
  }
}`,
    }),
  },
];

export const NEWBIE_TEMPLATE_COUNT = NEWBIE_TEMPLATES.length;

export const NEWBIE_TEMPLATE_BY_ID = new Map(NEWBIE_TEMPLATES.map((template) => [template.id, template]));

export function templateById(id) {
  return NEWBIE_TEMPLATE_BY_ID.get(String(id || '').trim()) || null;
}

export function appendTemplateToCss(existingCss, templateId) {
  const template = templateById(templateId);
  if (!template) throw new Error('没有找到这套模板。');
  const existing = String(existingCss || '');
  const separator = existing.trim() ? '\n\n' : '';
  return { template, css: `${existing}${separator}${template.code}` };
}
