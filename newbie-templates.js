// 抄作业模板库：每套模板都是可直接追加到“CSS 代码”的完整 CSS。
// 追加时不覆盖已有代码；模板默认带 Gugethub 作者注释，全部为原创写法。

export const NEWBIE_TEMPLATES = [
  {
    id: 'full-site-demo',
    name: '整套示例：墨金玻璃酒馆（整站）',
    suitable: '整站一起用：顶栏、聊天区、气泡正文、头像、输入栏、发送按钮（#top-bar、#chat、.mes_text、.avatar img、#send_form、#send_but）',
    effect: '一套能直接用的完整示例：拉丝金属顶栏 + 皮革聊天背景 + 毛玻璃气泡 + 纸张用户消息 + 哑光输入栏 + 金色霓虹发送按钮。全部是真实酒馆页面选择器，追加后立刻能在中央真实预览里看到整站变化。',
    tags: ['整套示例', '整站', '六种材质', '黑金'],
    code: `/* 整套示例：墨金玻璃酒馆 · 作者：Gugethub
   这是一整套可以直接用的整站美化，不是零散小抄。
   用法：先看中央真实预览；想换颜色就改下面 :root 里的三个变量，想换图就找写着“换图改这一行”的位置。
   适用：官方 SillyTavern 1.20.1 的真实页面（顶栏 #top-bar、聊天区 #chat、气泡 .mes_text、头像 .avatar img、输入栏 #send_form、发送按钮 #send_but）。 */

:root {
  --demo-gold: #e8c27a; /* 全站主色：金色，改这里就能一起换色 */
  --demo-ink: #0e1118; /* 全站深色底：黑蓝色 */
  --demo-paper: #f5ecd9; /* 纸张气泡的米色 */
}

body {
  background: radial-gradient(circle at 50% 0%, #1c2030 0%, #0b0d13 58%, #07080c 100%); /* 整站最底层背景：上方微亮、下方压暗 */
  color: #f4ead6; /* 全站默认文字颜色：暖白 */
}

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
  },
  {
    id: 'glass-bubble',
    name: '毛玻璃气泡',
    suitable: '聊天气泡正文（.mes_text）',
    effect: '半透明深色底 + 背景模糊 + 细白边，像磨砂玻璃，透出后面的聊天背景。',
    tags: ['气泡', '毛玻璃', '深色'],
    code: `/* 模板：毛玻璃气泡 · 适用：#chat .mes_text（作者：Gugethub） */
#chat .mes_text {
  background: rgba(24, 24, 32, 0.55); /* 半透明深色底：透出背景 */
  backdrop-filter: blur(10px) !important; /* 毛玻璃：把背后的内容模糊；!important 压过酒馆“关闭模糊”的默认规则 */
  -webkit-backdrop-filter: blur(10px) !important; /* 苹果/部分手机浏览器兼容 */
  border: 1px solid rgba(255, 255, 255, 0.18); /* 细白边，让边缘更清楚 */
  border-radius: 18px; /* 圆角 */
  box-shadow: 0 8px 22px rgba(0, 0, 0, 0.28); /* 柔和投影 */
  color: #f2eee6; /* 文字颜色 */
}`,
  },
  {
    id: 'black-gold-topbar',
    name: '黑金描边顶栏',
    suitable: '顶部栏（#top-bar）',
    effect: '深色渐变顶栏 + 金色下边线 + 柔光，低调但有质感。',
    tags: ['顶栏', '黑金', '描边'],
    code: `/* 模板：黑金描边顶栏 · 适用：#top-bar（作者：Gugethub） */
#top-bar {
  background: linear-gradient(180deg, #1b1b22, #101015); /* 深色渐变底 */
  border-bottom: 1px solid rgba(232, 194, 122, 0.65); /* 底部细金线 */
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.4); /* 向下投影 */
  color: #f4e3b2; /* 图标和文字变成浅金色 */
}
#top-bar .drawer-icon { /* 顶栏图标 */
  color: #f4e3b2; /* 图标颜色 */
  text-shadow: 0 0 10px rgba(232, 194, 122, 0.25); /* 图标柔光 */
}`,
  },
  {
    id: 'neon-night',
    name: '暗夜霓虹',
    suitable: '聊天气泡与输入栏（.mes_text、#send_form）',
    effect: '深色底 + 青紫霓虹描边和外发光，适合暗色主题。',
    tags: ['霓虹', '暗色', '发光'],
    code: `/* 模板：暗夜霓虹 · 适用：.mes_text、#send_form（作者：Gugethub） */
.mes_text {
  background: rgba(10, 10, 20, 0.82); /* 深色底 */
  border: 1px solid rgba(125, 249, 255, 0.55); /* 青色霓虹边 */
  border-radius: 14px; /* 圆角 */
  box-shadow: 0 0 16px rgba(125, 249, 255, 0.25), inset 0 0 14px rgba(168, 85, 247, 0.18); /* 外发光 + 内紫光 */
  color: #e6f7ff; /* 文字颜色 */
}
#send_form {
  background: rgba(12, 12, 24, 0.86); /* 输入栏深色底 */
  border: 1px solid rgba(168, 85, 247, 0.55); /* 紫色霓虹边 */
  border-radius: 16px; /* 圆角 */
  box-shadow: 0 0 18px rgba(168, 85, 247, 0.22); /* 紫色外发光 */
}`,
  },
  {
    id: 'paper-journal',
    name: '纸张手账',
    suitable: '聊天气泡与输入栏（.mes_text、#send_form）',
    effect: '米色纸张底 + 深棕文字 + 偏移硬阴影，像贴在手账本上。',
    tags: ['手账', '浅色', '纸张'],
    code: `/* 模板：纸张手账 · 适用：.mes_text、#send_form（作者：Gugethub） */
.mes_text {
  background: #f6efe0; /* 米色纸张底 */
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
  },
  {
    id: 'minimal-bw',
    name: '极简黑白',
    suitable: '顶栏、气泡、输入栏（#top-bar、.mes_text、#send_form）',
    effect: '去掉所有彩色，只留黑白灰和细线，干净利落。',
    tags: ['极简', '黑白', '高对比'],
    code: `/* 模板：极简黑白 · 适用：#top-bar、.mes_text、#send_form（作者：Gugethub） */
#top-bar {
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
}
#send_form {
  background: #111; /* 黑色输入栏 */
  color: #f5f5f5; /* 白色文字 */
  border: 1px solid #3a3a3a; /* 灰色细边 */
  border-radius: 8px; /* 小圆角 */
}`,
  },
  {
    id: 'pill-input',
    name: '圆角胶囊输入栏',
    suitable: '输入栏与输入框（#send_form、#send_textarea）',
    effect: '输入栏变成大圆角胶囊，带细边和柔和投影。',
    tags: ['输入栏', '胶囊', '圆角'],
    code: `/* 模板：圆角胶囊输入栏 · 适用：#send_form、#send_textarea（作者：Gugethub） */
#send_form {
  background: rgba(20, 20, 28, 0.82); /* 半透明深色底 */
  border: 1px solid rgba(255, 255, 255, 0.16); /* 细边框 */
  border-radius: 999px; /* 999px = 胶囊圆角 */
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.3); /* 投影 */
  padding: 6px 10px; /* 上下左右留一点空 */
}
#send_textarea {
  background: transparent; /* 输入框本身透明，露出外层的胶囊底 */
  border: none; /* 去掉自带边框 */
  color: #f2eee6; /* 输入文字颜色 */
  outline: none; /* 去掉默认蓝色外框 */
}`,
  },
  {
    id: 'gradient-title',
    name: '渐变文字标题',
    suitable: '消息名字与加粗标题（.ch_name、.mes_text strong）',
    effect: '文字本身变成金色渐变，像烫金标题。',
    tags: ['文字', '渐变', '标题'],
    code: `/* 模板：渐变文字标题 · 适用：.ch_name、.mes_text strong（作者：Gugethub） */
.ch_name,
.mes_text strong {
  background: linear-gradient(90deg, #f4e3b2, #c9a45c, #f4e3b2); /* 金色渐变 */
  -webkit-background-clip: text; /* 把渐变裁进文字里（Chrome/Edge/手机） */
  background-clip: text; /* 标准写法 */
  color: transparent; /* 文字本身透明，只露出渐变 */
  font-weight: 700; /* 加粗更显眼 */
}`,
  },
  {
    id: 'glow-avatar',
    name: '圆形发光头像',
    suitable: '消息头像图片（.avatar img）',
    effect: '头像裁成圆形，加金色描边和一圈柔和外发光。',
    tags: ['头像', '圆形', '发光'],
    code: `/* 模板：圆形发光头像 · 适用：.avatar img（作者：Gugethub） */
.avatar img {
  border-radius: 50%; /* 裁成圆形 */
  object-fit: cover; /* 图片铺满不变形 */
  border: 2px solid rgba(232, 194, 122, 0.85); /* 金色描边 */
  box-shadow: 0 0 16px rgba(232, 194, 122, 0.45); /* 外发光 */
}`,
  },
  {
    id: 'translucent-drawer',
    name: '半透明侧边抽屉',
    suitable: '抽屉与侧边面板（.drawer-content、#right-nav-panel、#user-settings-block）',
    effect: '抽屉变成半透明磨砂面板，后面的聊天背景若隐若现。',
    tags: ['抽屉', '毛玻璃', '面板'],
    code: `/* 模板：半透明侧边抽屉 · 适用：.drawer-content、#right-nav-panel、#user-settings-block（作者：Gugethub） */
.drawer-content,
#right-nav-panel,
#user-settings-block {
  background: rgba(18, 18, 28, 0.72); /* 半透明深色底 */
  backdrop-filter: blur(14px) !important; /* 毛玻璃；!important 压过酒馆“关闭模糊”的默认规则 */
  -webkit-backdrop-filter: blur(14px) !important; /* 兼容写法 */
  border: 1px solid rgba(255, 255, 255, 0.14); /* 细边框 */
  border-radius: 16px; /* 圆角 */
  box-shadow: 0 16px 40px rgba(0, 0, 0, 0.45); /* 投影 */
}`,
  },
  {
    id: 'thin-scrollbar',
    name: '细滚动条',
    suitable: '所有滚动区域（全局滚动条）',
    effect: '滚动条变细、变圆、变成半透明金色，不再抢眼。',
    tags: ['滚动条', '细节', '全局'],
    code: `/* 模板：细滚动条 · 适用：全局滚动条（作者：Gugethub） */
*::-webkit-scrollbar {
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
  },
  {
    id: 'bg-dark-image',
    name: '图片背景压暗',
    suitable: '聊天背景层（#bg1）',
    effect: '一张背景图 + 半透明黑色蒙版，图片有氛围但不影响看字。',
    tags: ['背景', '图片', '蒙版'],
    code: `/* 模板：图片背景压暗 · 适用：#bg1（作者：Gugethub） */
#bg1 {
  background-image: linear-gradient(rgba(0, 0, 0, 0.48), rgba(0, 0, 0, 0.48)), url("https://example.com/你的背景图.jpg"); /* 换图改这一行的 url，前面那层渐变就是压暗蒙版 */
  background-size: cover; /* 铺满窗口不变形 */
  background-position: center; /* 图片居中 */
  background-repeat: no-repeat; /* 只放一张，不平铺 */
}`,
  },
  {
    id: 'image-corner',
    name: '图片装饰角',
    suitable: '聊天气泡正文（.mes_text）',
    effect: '在气泡右下角贴一个金色小角花，用内嵌 SVG 当图片，不依赖外链。',
    tags: ['装饰图', '伪元素', '角落'],
    code: `/* 模板：图片装饰角 · 适用：.mes_text（作者：Gugethub） */
.mes_text {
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
  },
  {
    id: 'gold-avatar-frame',
    name: '金边渐变头像框',
    suitable: '消息头像容器与图片（.avatar、.avatar img）',
    effect: '头像外圈多一层金色渐变边框，像镶了金边。',
    tags: ['头像框', '渐变', '金边'],
    code: `/* 模板：金边渐变头像框 · 适用：.avatar、.avatar img（作者：Gugethub） */
.avatar {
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
  },
  {
    id: 'frosted-settings',
    name: '磨砂设置面板',
    suitable: '设置面板与扩展面板（#user-settings-block-content、#extensions_settings、#extensions_settings2）',
    effect: '设置面板变成半透明磨砂玻璃，按钮和输入框更统一。',
    tags: ['设置', '毛玻璃', '面板'],
    code: `/* 模板：磨砂设置面板 · 适用：#user-settings-block-content、#extensions_settings、#extensions_settings2（作者：Gugethub） */
#user-settings-block-content,
#extensions_settings,
#extensions_settings2 {
  background: rgba(20, 20, 30, 0.68); /* 半透明深色底 */
  backdrop-filter: blur(12px) !important; /* 毛玻璃；!important 压过酒馆“关闭模糊”的默认规则 */
  -webkit-backdrop-filter: blur(12px) !important; /* 兼容写法 */
  border: 1px solid rgba(255, 255, 255, 0.12); /* 细边框 */
  border-radius: 14px; /* 圆角 */
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.35); /* 投影 */
  padding: 10px; /* 内容离边远一点 */
}`,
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
