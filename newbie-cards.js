// 新手卡片：每个常用区域“是什么 / 长在哪 / 常改属性会怎样 / 完整 CSS / 换图改哪行 / 常见翻车”。
// 所有示例 CSS 都是原创模板，默认带 Gugethub 作者注释，可直接复制到“CSS 代码”页。
import { wordBreakdown } from './target-translate.js';

export const PROPERTY_GLOSSARY = {
  background: '背景：可以填纯色、渐变，或者 url("图片地址") 换背景图。',
  'background-color': '背景颜色：只改底色，不会影响背景图。',
  'background-image': '背景图片：url("图片地址") 或 linear-gradient(...) 渐变。',
  'background-size': '背景图尺寸：cover 铺满不变形（可能裁边），contain 完整显示（可能留空）。',
  'background-position': '背景图位置：center 居中，top 顶部，left bottom 左下。',
  'background-repeat': '背景图平铺：no-repeat 只放一张，repeat 铺满。',
  'background-attachment': '背景图是否跟随滚动：fixed 固定，scroll 跟随。',
  'background-blend-mode': '背景图和底色/渐变怎么混合：multiply 压暗，screen 提亮。',
  'border': '边框：粗细 + 样式 + 颜色，例如 1px solid #e8c27a。',
  'border-radius': '圆角：数字越大越圆，50% 会变圆形（对正方形）。',
  'border-image': '用图片当边框：按九宫格把一张图切成边框，适合头像框。',
  'box-shadow': '投影：向外投影、内阴影或发光，可以叠多层。',
  'text-shadow': '文字阴影/发光：只作用在字上。',
  'backdrop-filter': '背景毛玻璃：把元素后面的内容模糊（blur）或调色。',
  'filter': '滤镜：给元素自己加模糊、亮度、灰度、饱和度。',
  'mix-blend-mode': '混合模式：让元素和下面的背景怎么叠色。',
  color: '文字颜色：改字、图标或边框文字的颜色。',
  opacity: '透明度：0 完全透明，1 完全不透明。',
  'font-family': '字体：写字体名，例如 "Noto Serif SC", serif。',
  'font-size': '字号：文字大小，常用 14px~20px。',
  'font-weight': '字重：400 正常，700 加粗。',
  'line-height': '行高：每行文字的高度，1.6 读起来比较舒服。',
  'letter-spacing': '字间距：每个字之间的距离。',
  'object-fit': '图片填充方式：cover 铺满裁切，contain 完整显示。',
  'max-width': '最大宽度：防止元素在手机上撑出屏幕。',
  'z-index': '层级：数字越大越靠上，用来控制谁盖住谁。',
  position: '定位：relative 相对定位，absolute 绝对定位，fixed 固定在屏幕。',
  transform: '变换：旋转、缩放、平移，例如 scale(1.05) 放大 5%。',
  transition: '过渡：属性变化时平滑动画，例如 all 0.2s ease。',
  padding: '内边距：内容到边框的距离。',
  margin: '外边距：元素和其他元素之间的距离。',
  'overflow': '溢出处理：hidden 裁掉超出部分，auto 出现滚动条。',
  '::-webkit-scrollbar': '浏览器滚动条轨道（Chrome / Edge / 手机 WebView 生效）。',
  '::-webkit-scrollbar-thumb': '浏览器滚动条的滑块（能拖动的那一段）。',
  'backdrop-filter: blur()': '把元素背后的画面模糊，用来做毛玻璃。',
  'url()': 'CSS 里引用图片的写法：url("https://...") 或 url("data:image/...")。',
  'data:image': '把图片直接编码进 CSS 的数据地址，导出后换设备也能显示。',
  'linear-gradient()': '线性渐变：linear-gradient(方向, 颜色1, 颜色2)。',
  '@font-face': '在 CSS 里声明自己的字体文件，再用 font-family 使用。',
};

const DEFAULT_DECLS = {
  page: [
    ['background', '#14141b', '整个页面的底色；也可以换成图片或渐变'],
    ['color', '#f2eee6', '页面默认文字颜色'],
    ['font-family', '"Noto Sans SC", "Microsoft YaHei", sans-serif', '页面默认字体'],
    ['background-size', 'cover', '如果背景换成图，让图铺满屏幕'],
    ['background-attachment', 'fixed', '滚动时背景固定不动'],
  ],
  background: [
    ['background-image', 'url("https://example.com/你的背景图.jpg")', '换图改这一行：把引号里的地址换成你的图片直链'],
    ['background-size', 'cover', '铺满整个背景层，不变形'],
    ['background-position', 'center', '图片居中显示'],
    ['background-repeat', 'no-repeat', '只放一张，不平铺'],
    ['filter', 'brightness(0.78)', '压暗一点，保证文字看得清'],
  ],
  popup: [
    ['background', 'rgba(24, 24, 32, 0.92)', '弹窗底色；想毛玻璃就改成半透明'],
    ['border', '1px solid rgba(232, 194, 122, 0.35)', '一圈细金边'],
    ['border-radius', '16px', '圆角大小'],
    ['box-shadow', '0 18px 48px rgba(0, 0, 0, 0.45)', '弹窗浮起来的投影'],
    ['color', '#f2eee6', '弹窗里的文字颜色'],
  ],
  topbar: [
    ['background', 'linear-gradient(180deg, #1b1b22, #101015)', '顶栏底色或渐变'],
    ['border-bottom', '1px solid rgba(232, 194, 122, 0.5)', '底部一条细金边'],
    ['backdrop-filter', 'blur(10px)', '背后的内容模糊，像磨砂玻璃'],
    ['box-shadow', '0 6px 18px rgba(0, 0, 0, 0.35)', '向下投影'],
    ['color', '#f4e3b2', '图标和文字颜色'],
  ],
  bubble: [
    ['background', 'rgba(255, 255, 255, 0.06)', '气泡底色；换成图或渐变就改这一行'],
    ['border-radius', '18px', '气泡圆角'],
    ['border', '1px solid rgba(255, 255, 255, 0.12)', '气泡细边框'],
    ['box-shadow', '0 8px 22px rgba(0, 0, 0, 0.28)', '气泡投影'],
    ['color', '#f2eee6', '气泡里的文字颜色'],
  ],
  text: [
    ['color', '#f2eee6', '文字颜色'],
    ['font-family', '"Noto Serif SC", serif', '换成衬线字体更有书卷气'],
    ['font-size', '16px', '字号'],
    ['line-height', '1.7', '行高，越大越松散'],
    ['text-shadow', '0 1px 2px rgba(0, 0, 0, 0.35)', '文字阴影，深色背景上更清楚'],
  ],
  avatar: [
    ['border-radius', '50%', '裁成圆形'],
    ['border', '2px solid rgba(232, 194, 122, 0.75)', '头像描边'],
    ['box-shadow', '0 0 14px rgba(232, 194, 122, 0.35)', '头像外发光'],
    ['object-fit', 'cover', '图片铺满不变形'],
    ['filter', 'saturate(1.05)', '稍微提高饱和度'],
  ],
  input: [
    ['background', 'rgba(20, 20, 28, 0.82)', '输入栏底色'],
    ['border', '1px solid rgba(255, 255, 255, 0.16)', '细边框'],
    ['border-radius', '22px', '圆角，22px 左右接近胶囊'],
    ['color', '#f2eee6', '输入文字颜色'],
    ['box-shadow', 'inset 0 1px 3px rgba(0, 0, 0, 0.35)', '内阴影，看起来凹进去'],
  ],
  button: [
    ['background', 'linear-gradient(135deg, #c9a45c, #8a6a2f)', '按钮底色'],
    ['border', '1px solid rgba(255, 255, 255, 0.18)', '按钮细边框'],
    ['border-radius', '999px', '999px 就是胶囊圆角'],
    ['color', '#17130b', '按钮文字/图标颜色'],
    ['box-shadow', '0 4px 12px rgba(0, 0, 0, 0.3)', '按钮投影'],
  ],
  media: [
    ['border-radius', '12px', '图片/附件圆角'],
    ['border', '1px solid rgba(255, 255, 255, 0.16)', '细边框'],
    ['box-shadow', '0 8px 20px rgba(0, 0, 0, 0.3)', '投影'],
    ['max-width', '100%', '手机上不超过屏幕宽度'],
    ['object-fit', 'cover', '图片铺满不变形'],
  ],
  panel: [
    ['background', 'rgba(22, 22, 30, 0.94)', '面板底色'],
    ['border', '1px solid rgba(255, 255, 255, 0.12)', '面板细边框'],
    ['border-radius', '16px', '圆角'],
    ['box-shadow', '0 16px 40px rgba(0, 0, 0, 0.4)', '面板投影'],
    ['color', '#f2eee6', '面板文字颜色'],
  ],
  control: [
    ['background', 'rgba(255, 255, 255, 0.06)', '控件底色'],
    ['border', '1px solid rgba(255, 255, 255, 0.16)', '控件边框'],
    ['border-radius', '10px', '圆角'],
    ['color', '#f2eee6', '控件文字颜色'],
    ['box-shadow', '0 2px 8px rgba(0, 0, 0, 0.2)', '轻微投影'],
  ],
  qr: [
    ['background', 'rgba(30, 30, 42, 0.9)', '快捷回复按钮底色'],
    ['border', '1px solid rgba(232, 194, 122, 0.4)', '金色细边框'],
    ['border-radius', '999px', '胶囊圆角'],
    ['color', '#f4e3b2', '按钮文字颜色'],
    ['box-shadow', '0 3px 10px rgba(0, 0, 0, 0.3)', '按钮投影'],
  ],
  mobile: [
    ['background', 'rgba(18, 18, 26, 0.96)', '手机小屏下的底色'],
    ['border', '1px solid rgba(255, 255, 255, 0.14)', '细边框'],
    ['border-radius', '14px', '圆角'],
    ['box-shadow', '0 10px 26px rgba(0, 0, 0, 0.35)', '投影'],
    ['color', '#f2eee6', '文字颜色'],
  ],
  scrollbar: [
    ['width', '8px', '滚动条宽度，越小越细'],
    ['height', '8px', '横向滚动条高度'],
    ['background', 'rgba(255, 255, 255, 0.06)', '滚动条轨道底色'],
    ['border-radius', '999px', '轨道两端圆角'],
    ['border', 'none', '去掉默认边框'],
  ],
};

const CATEGORY_EFFECTS = {
  page: (s) => [
    { name: '换背景图并压暗', note: '用 linear-gradient 盖在图片上，文字更清楚。', code: `${s} {\n  background-image: linear-gradient(rgba(0, 0, 0, 0.5), rgba(0, 0, 0, 0.5)), url("https://example.com/你的背景图.jpg"); /* 换图改这一行的 url */\n  background-size: cover; /* 铺满屏幕 */\n  background-position: center; /* 居中 */\n  background-attachment: fixed; /* 滚动时背景不动 */\n}` },
    { name: '深色渐变底', note: '不用图片，两层颜色过渡就能有氛围。', code: `${s} {\n  background: linear-gradient(160deg, #14141b 0%, #23202b 55%, #121018 100%); /* 换两个色号就能换风格 */\n  color: #f2eee6;\n}` },
    { name: '柔和暗角', note: '用径向渐变把四周压暗，中间更聚焦。', code: `${s} {\n  background: radial-gradient(circle at center, transparent 45%, rgba(0, 0, 0, 0.55) 100%);\n}` },
    { name: '统一字体', note: '改页面默认字体，所有没单独设字体的文字都会跟着变。', code: `${s} {\n  font-family: "Noto Serif SC", "Songti SC", serif;\n  letter-spacing: 0.02em;\n}` },
    { name: '背景模糊', note: '把背景层模糊一点，前面的聊天内容更突出。', code: `${s} {\n  filter: blur(6px) brightness(0.8);\n  transform: scale(1.04); /* 放大一点，遮住模糊后的白边 */\n}` },
  ],
  background: (s) => [
    { name: '图片背景 + 压暗蒙版', note: '渐变和图片叠成多层背景，第一层是蒙版。', code: `${s} {\n  background-image: linear-gradient(rgba(0, 0, 0, 0.48), rgba(0, 0, 0, 0.48)), url("https://example.com/你的背景图.jpg"); /* 换图只改 url 里的地址 */\n  background-size: cover;\n  background-position: center;\n  background-repeat: no-repeat;\n}` },
    { name: '只换渐变背景', note: '不依赖图片，换成渐变更轻。', code: `${s} {\n  background-image: linear-gradient(135deg, #1c1b29 0%, #3a2a3f 50%, #16141c 100%);\n  background-size: cover;\n}` },
    { name: '背景模糊', note: '模糊背景层，前景更清晰。', code: `${s} {\n  filter: blur(8px) brightness(0.75);\n  transform: scale(1.06);\n}` },
    { name: '背景固定不滚动', note: '聊天滚动时背景保持不动。', code: `${s} {\n  background-attachment: fixed;\n  background-position: center top;\n}` },
    { name: '图片和底色叠色', note: '用混合模式让图片带上主题色。', code: `${s} {\n  background-color: #2a2238;\n  background-blend-mode: multiply;\n  background-size: cover;\n}` },
  ],
  popup: (s) => [
    { name: '毛玻璃弹窗', note: '半透明底 + 背景模糊 + 细边框。', code: `${s} {\n  background: rgba(24, 24, 32, 0.72); /* 半透明底 */\n  backdrop-filter: blur(14px); /* 毛玻璃 */\n  border: 1px solid rgba(255, 255, 255, 0.18);\n  border-radius: 18px;\n}` },
    { name: '黑金描边弹窗', note: '深色底加一圈金色细边。', code: `${s} {\n  background: #15151c;\n  border: 1px solid rgba(232, 194, 122, 0.7);\n  box-shadow: 0 0 0 1px rgba(232, 194, 122, 0.15), 0 18px 48px rgba(0, 0, 0, 0.5);\n  border-radius: 16px;\n}` },
    { name: '大圆角悬浮', note: '大圆角和重投影让弹窗更轻。', code: `${s} {\n  border-radius: 24px;\n  box-shadow: 0 24px 60px rgba(0, 0, 0, 0.55);\n}` },
    { name: '纸张手账感', note: '米色底配深棕文字。', code: `${s} {\n  background: #f6efe0;\n  color: #3b2f24;\n  border: 1px solid #d9c7a7;\n  border-radius: 6px;\n  box-shadow: 4px 4px 0 rgba(90, 70, 45, 0.18);\n}` },
    { name: '暗夜霓虹边', note: '青紫色发光边，适合深色主题。', code: `${s} {\n  background: rgba(12, 12, 20, 0.92);\n  border: 1px solid #7df9ff;\n  box-shadow: 0 0 18px rgba(125, 249, 255, 0.35), inset 0 0 18px rgba(168, 85, 247, 0.2);\n}` },
  ],
  topbar: (s) => [
    { name: '黑金描边顶栏', note: '深色渐变 + 金色下边 + 柔光。', code: `${s} {\n  background: linear-gradient(180deg, #1b1b22, #101015);\n  border-bottom: 1px solid rgba(232, 194, 122, 0.65);\n  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.4);\n  color: #f4e3b2;\n}` },
    { name: '毛玻璃顶栏', note: '半透明底 + 背景模糊，滚动时内容透出来。', code: `${s} {\n  background: rgba(18, 18, 26, 0.55);\n  backdrop-filter: blur(12px);\n  border-bottom: 1px solid rgba(255, 255, 255, 0.12);\n}` },
    { name: '悬浮胶囊顶栏', note: '离开屏幕边缘，变成圆角条。', code: `${s} {\n  background: rgba(24, 24, 34, 0.9);\n  border: 1px solid rgba(255, 255, 255, 0.14);\n  border-radius: 999px;\n  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.35);\n}` },
    { name: '顶部细金线', note: '只在顶上加一条亮线，低调但有质感。', code: `${s} {\n  background: #14141b;\n  border-top: 2px solid #e8c27a;\n  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.06);\n}` },
    { name: '深蓝渐变顶栏', note: '冷色渐变适合科技风。', code: `${s} {\n  background: linear-gradient(90deg, #0f1b33, #1e3a5f, #0f1b33);\n  color: #dbeafe;\n  border-bottom: 1px solid rgba(125, 211, 252, 0.35);\n}` },
  ],
  bubble: (s) => [
    { name: '毛玻璃气泡', note: '半透明底 + 背景模糊 + 细白边。', code: `${s} {\n  background: rgba(24, 24, 32, 0.55); /* 半透明底 */\n  backdrop-filter: blur(10px); /* 毛玻璃 */\n  border: 1px solid rgba(255, 255, 255, 0.18);\n  border-radius: 18px;\n  box-shadow: 0 8px 22px rgba(0, 0, 0, 0.28);\n}` },
    { name: '渐变气泡底', note: '不用图片，用渐变就能有层次。', code: `${s} {\n  background: linear-gradient(135deg, rgba(201, 164, 92, 0.22), rgba(60, 40, 80, 0.28));\n  border: 1px solid rgba(232, 194, 122, 0.25);\n  border-radius: 16px;\n}` },
    { name: '大圆角 + 柔和投影', note: '圆角变大、投影变软，整体更轻。', code: `${s} {\n  border-radius: 22px;\n  box-shadow: 0 10px 28px rgba(0, 0, 0, 0.3);\n}` },
    { name: '发光描边', note: '细边加一圈外发光，暗色背景里很显眼。', code: `${s} {\n  border: 1px solid rgba(232, 194, 122, 0.65);\n  box-shadow: 0 0 14px rgba(232, 194, 122, 0.28), inset 0 0 12px rgba(232, 194, 122, 0.08);\n}` },
    { name: '纸张手账气泡', note: '米色纸张底 + 深色字，像贴在本子上。', code: `${s} {\n  background: #f6efe0;\n  color: #3b2f24;\n  border: 1px solid #d9c7a7;\n  border-radius: 6px;\n  box-shadow: 4px 4px 0 rgba(90, 70, 45, 0.18);\n}` },
  ],
  text: (s) => [
    { name: '换字色和字体', note: '只改文字，不动布局。', code: `${s} {\n  color: #f4e3b2;\n  font-family: "Noto Serif SC", serif;\n  line-height: 1.75;\n}` },
    { name: '文字柔光', note: '深色背景上加一点同色光晕。', code: `${s} {\n  text-shadow: 0 0 10px rgba(244, 227, 178, 0.35);\n}` },
    { name: '渐变文字', note: '把渐变裁进字里，文字本身变透明。', code: `${s} {\n  background: linear-gradient(90deg, #f4e3b2, #c9a45c, #f4e3b2);\n  -webkit-background-clip: text;\n  background-clip: text;\n  color: transparent;\n}` },
    { name: '字间距放松', note: '字与字拉开一点，更透气。', code: `${s} {\n  letter-spacing: 0.04em;\n  word-spacing: 0.08em;\n}` },
    { name: '高亮下划线', note: '用背景渐变做半条下划线。', code: `${s} {\n  background-image: linear-gradient(transparent 70%, rgba(232, 194, 122, 0.45) 70%);\n  background-repeat: no-repeat;\n  background-size: 100% 100%;\n}` },
  ],
  avatar: (s) => [
    { name: '圆形头像', note: '正方形图片裁成圆。', code: `${s} {\n  border-radius: 50%;\n  object-fit: cover;\n}` },
    { name: '圆形发光头像', note: '圆形 + 金边 + 外发光。', code: `${s} {\n  border-radius: 50%;\n  border: 2px solid rgba(232, 194, 122, 0.85);\n  box-shadow: 0 0 16px rgba(232, 194, 122, 0.45);\n  object-fit: cover;\n}` },
    { name: '复古去色', note: '降低饱和度，像老照片。', code: `${s} {\n  filter: grayscale(0.65) sepia(0.25) contrast(1.05);\n}` },
    { name: '圆角方形头像', note: '不裁圆，留一点圆角。', code: `${s} {\n  border-radius: 14px;\n  border: 1px solid rgba(255, 255, 255, 0.2);\n  object-fit: cover;\n}` },
    { name: '悬停放大', note: '鼠标移上去轻微放大，需要放在可悬停的头像上。', code: `${s} {\n  transition: transform 0.25s ease, box-shadow 0.25s ease;\n}\n\n${s}:hover {\n  transform: scale(1.06);\n  box-shadow: 0 0 18px rgba(232, 194, 122, 0.45);\n}` },
  ],
  input: (s) => [
    { name: '圆角胶囊输入栏', note: '大圆角 + 细边，像聊天软件的输入条。', code: `${s} {\n  background: rgba(20, 20, 28, 0.82);\n  border: 1px solid rgba(255, 255, 255, 0.16);\n  border-radius: 999px;\n  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.3);\n}` },
    { name: '毛玻璃输入栏', note: '半透明底 + 背景模糊。', code: `${s} {\n  background: rgba(18, 18, 26, 0.55);\n  backdrop-filter: blur(12px);\n  border: 1px solid rgba(255, 255, 255, 0.14);\n}` },
    { name: '聚焦金色光圈', note: '点进输入框时亮起来。', code: `${s} {\n  border: 1px solid rgba(232, 194, 122, 0.6);\n  box-shadow: 0 0 0 3px rgba(232, 194, 122, 0.16);\n}` },
    { name: '深色内凹输入框', note: '内阴影让输入框看起来凹进去。', code: `${s} {\n  background: #101018;\n  color: #f2eee6;\n  border: 1px solid rgba(255, 255, 255, 0.1);\n  box-shadow: inset 0 2px 6px rgba(0, 0, 0, 0.45);\n}` },
    { name: '浅色纸张输入栏', note: '米色底配深棕字，适合手账主题。', code: `${s} {\n  background: #f6efe0;\n  color: #3b2f24;\n  border: 1px solid #d9c7a7;\n  border-radius: 12px;\n}` },
  ],
  button: (s) => [
    { name: '胶囊按钮', note: '999px 圆角 + 渐变底。', code: `${s} {\n  background: linear-gradient(135deg, #c9a45c, #8a6a2f);\n  color: #17130b;\n  border: none;\n  border-radius: 999px;\n  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);\n}` },
    { name: '毛玻璃按钮', note: '半透明底，放在任何背景上都不突兀。', code: `${s} {\n  background: rgba(255, 255, 255, 0.08);\n  backdrop-filter: blur(8px);\n  border: 1px solid rgba(255, 255, 255, 0.18);\n  border-radius: 12px;\n  color: #f2eee6;\n}` },
    { name: '发光描边按钮', note: '金边加外发光，适合重点按钮。', code: `${s} {\n  background: transparent;\n  color: #f4e3b2;\n  border: 1px solid rgba(232, 194, 122, 0.7);\n  box-shadow: 0 0 14px rgba(232, 194, 122, 0.25);\n}` },
    { name: '悬停变亮', note: '鼠标移上去底色变亮。', code: `${s} {\n  transition: background 0.2s ease, box-shadow 0.2s ease;\n}\n\n${s}:hover {\n  background: rgba(232, 194, 122, 0.22);\n  box-shadow: 0 0 16px rgba(232, 194, 122, 0.3);\n}` },
    { name: '图标颜色', note: '只改图标/文字颜色，保留原按钮形状。', code: `${s} {\n  color: #f4e3b2;\n  opacity: 0.95;\n}` },
  ],
  media: (s) => [
    { name: '圆角图片', note: '只改圆角，不改变尺寸。', code: `${s} {\n  border-radius: 12px;\n  max-width: 100%;\n}` },
    { name: '相框效果', note: '白边 + 投影，像拍立得。', code: `${s} {\n  background: #f6efe0;\n  padding: 6px;\n  border-radius: 4px;\n  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.35);\n}` },
    { name: '柔和阴影', note: '让图片浮在页面上。', code: `${s} {\n  box-shadow: 0 12px 30px rgba(0, 0, 0, 0.4);\n  border-radius: 14px;\n}` },
    { name: '悬停放大', note: '鼠标移上去图片放大一点。', code: `${s} {\n  transition: transform 0.25s ease;\n}\n\n${s}:hover {\n  transform: scale(1.03);\n}` },
    { name: '暗色细边', note: '深色主题里给图片一圈细边。', code: `${s} {\n  border: 1px solid rgba(255, 255, 255, 0.16);\n  border-radius: 10px;\n}` },
  ],
  panel: (s) => [
    { name: '毛玻璃面板', note: '半透明底 + 背景模糊。', code: `${s} {\n  background: rgba(22, 22, 30, 0.72);\n  backdrop-filter: blur(12px);\n  border: 1px solid rgba(255, 255, 255, 0.14);\n  border-radius: 16px;\n}` },
    { name: '黑金面板', note: '深色底 + 金色细边。', code: `${s} {\n  background: #15151c;\n  border: 1px solid rgba(232, 194, 122, 0.45);\n  border-radius: 14px;\n  box-shadow: 0 14px 36px rgba(0, 0, 0, 0.4);\n}` },
    { name: '浅色纸张面板', note: '米色底，适合手账主题。', code: `${s} {\n  background: #f6efe0;\n  color: #3b2f24;\n  border: 1px solid #d9c7a7;\n  border-radius: 8px;\n}` },
    { name: '大圆角卡片', note: '大圆角和柔和投影。', code: `${s} {\n  border-radius: 22px;\n  box-shadow: 0 16px 40px rgba(0, 0, 0, 0.35);\n}` },
    { name: '暗夜霓虹边', note: '青色发光边，适合暗色主题。', code: `${s} {\n  background: rgba(12, 12, 20, 0.92);\n  border: 1px solid rgba(125, 249, 255, 0.55);\n  box-shadow: 0 0 18px rgba(125, 249, 255, 0.25);\n}` },
  ],
  control: (s) => [
    { name: '圆角输入框', note: '统一圆角和底色。', code: `${s} {\n  background: rgba(255, 255, 255, 0.06);\n  border: 1px solid rgba(255, 255, 255, 0.16);\n  border-radius: 10px;\n  color: #f2eee6;\n}` },
    { name: '聚焦高亮', note: '点进去时边框亮起来。', code: `${s} {\n  transition: border-color 0.2s ease, box-shadow 0.2s ease;\n}\n\n${s}:focus {\n  border-color: rgba(232, 194, 122, 0.75);\n  box-shadow: 0 0 0 3px rgba(232, 194, 122, 0.16);\n}` },
    { name: '浅色纸张控件', note: '米色底深棕字。', code: `${s} {\n  background: #f6efe0;\n  color: #3b2f24;\n  border: 1px solid #d9c7a7;\n  border-radius: 8px;\n}` },
    { name: '胶囊按钮', note: '圆角改成胶囊。', code: `${s} {\n  background: rgba(232, 194, 122, 0.18);\n  color: #f4e3b2;\n  border: 1px solid rgba(232, 194, 122, 0.5);\n  border-radius: 999px;\n}` },
    { name: '禁用态变淡', note: '禁用时降低透明度，仍然看得见。', code: `${s}:disabled {\n  opacity: 0.45;\n  cursor: not-allowed;\n}` },
  ],
  qr: (s) => [
    { name: '胶囊快捷按钮', note: '圆角 + 金边，像一排小标签。', code: `${s} {\n  background: rgba(30, 30, 42, 0.9);\n  color: #f4e3b2;\n  border: 1px solid rgba(232, 194, 122, 0.4);\n  border-radius: 999px;\n  box-shadow: 0 3px 10px rgba(0, 0, 0, 0.3);\n}` },
    { name: '毛玻璃按钮', note: '半透明底 + 背景模糊。', code: `${s} {\n  background: rgba(255, 255, 255, 0.08);\n  backdrop-filter: blur(8px);\n  border: 1px solid rgba(255, 255, 255, 0.16);\n  border-radius: 10px;\n  color: #f2eee6;\n}` },
    { name: '悬停变亮', note: '鼠标移上去变亮。', code: `${s} {\n  transition: background 0.2s ease, color 0.2s ease;\n}\n\n${s}:hover {\n  background: rgba(232, 194, 122, 0.22);\n  color: #fff3cf;\n}` },
    { name: '纸张手账按钮', note: '米色底深棕字。', code: `${s} {\n  background: #f6efe0;\n  color: #3b2f24;\n  border: 1px solid #d9c7a7;\n  border-radius: 6px;\n}` },
    { name: '极简黑白', note: '黑底白字，去掉彩色。', code: `${s} {\n  background: #111;\n  color: #f5f5f5;\n  border: 1px solid #444;\n  border-radius: 4px;\n}` },
  ],
  mobile: (s) => [
    { name: '手机深色面板', note: '手机小屏下的深色底。', code: `${s} {\n  background: rgba(18, 18, 26, 0.96);\n  color: #f2eee6;\n  border: 1px solid rgba(255, 255, 255, 0.12);\n  border-radius: 14px;\n}` },
    { name: '手机毛玻璃菜单', note: '展开的菜单用半透明底。', code: `${s} {\n  background: rgba(20, 20, 30, 0.78);\n  backdrop-filter: blur(14px);\n  border-bottom: 1px solid rgba(255, 255, 255, 0.14);\n}` },
    { name: '手机金色边', note: '顶边加一条细金线。', code: `${s} {\n  border-top: 1px solid rgba(232, 194, 122, 0.55);\n  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.35);\n}` },
    { name: '手机大圆角', note: '圆角大一点，更接近手机 App。', code: `${s} {\n  border-radius: 20px;\n  box-shadow: 0 10px 26px rgba(0, 0, 0, 0.35);\n}` },
    { name: '手机纸张风', note: '米色底，适合手账主题。', code: `${s} {\n  background: #f6efe0;\n  color: #3b2f24;\n  border: 1px solid #d9c7a7;\n}` },
  ],
};

const SCROLLBAR_EFFECTS = [
  { name: '细滚动条', note: '把滚动条压窄，桌面和手机浏览器都生效（Chrome / Edge / WebView）。', code: '*::-webkit-scrollbar {\n  width: 6px; /* 竖向滚动条宽度 */\n  height: 6px; /* 横向滚动条高度 */\n}\n\n*::-webkit-scrollbar-thumb {\n  background: rgba(232, 194, 122, 0.55); /* 滑块颜色 */\n  border-radius: 999px; /* 滑块圆角 */\n}' },
  { name: '透明轨道 + 金色滑块', note: '轨道完全透明，只留滑块。', code: '*::-webkit-scrollbar {\n  width: 8px;\n  background: transparent;\n}\n\n*::-webkit-scrollbar-thumb {\n  background: linear-gradient(180deg, #e8c27a, #8a6a2f);\n  border-radius: 999px;\n}' },
  { name: '深色轨道', note: '暗色主题里让轨道更融进去。', code: '*::-webkit-scrollbar {\n  width: 8px;\n  background: rgba(255, 255, 255, 0.04);\n}\n\n*::-webkit-scrollbar-thumb {\n  background: rgba(255, 255, 255, 0.22);\n  border-radius: 4px;\n}' },
  { name: '悬停变亮', note: '鼠标移到滑块上时更亮。', code: '*::-webkit-scrollbar-thumb:hover {\n  background: rgba(232, 194, 122, 0.85);\n}' },
  { name: '极细滚动条', note: '宽度 4px，几乎隐形。', code: '*::-webkit-scrollbar {\n  width: 4px;\n  height: 4px;\n}\n\n*::-webkit-scrollbar-thumb {\n  background: rgba(255, 255, 255, 0.28);\n  border-radius: 999px;\n}' },
];

const CATEGORY_PITFALLS = {
  page: ['背景图地址写成电脑本地路径（C:\\...）或 blob: 链接，换设备就失效；要用 https 直链或先导入本地图源。', '背景图太亮会看不清字；叠一层半透明黑色渐变压暗。', '手机宽度溢出：给固定宽度的元素加 max-width: 100%。', '改了 body 的字体或颜色会影响所有面板，先小范围试再推广。'],
  background: ['用了 blob: 或本地路径，刷新/换设备就没了；本地图先导入作品，导出时会内嵌 data:image。', '只写 background-image 不写 background-size，图片会按原尺寸显示或平铺。', '蒙版太黑会把图片盖死；0.35~0.55 之间比较稳。', '手机竖屏和电脑横屏裁切不同，重要内容放在画面中间。'],
  popup: ['半透明底配浅色文字，遇到浅色背景会看不清；加一层深色底或细边。', '圆角过大加上 overflow 隐藏，会把关闭按钮裁掉一半。', '弹窗在手机上宽度溢出；加 max-width: calc(100vw - 24px)。', '改 z-index 抢过酒馆自己的弹窗层，可能点不到按钮。'],
  topbar: ['顶栏高度被 padding/margin 撑大，手机上加号按钮被挤出屏幕。', '只改背景不改图标颜色，深色底配深色图标会看不清。', 'backdrop-filter 在很老的浏览器不生效，准备一个纯色底兜底。', '顶栏定位改成 fixed 后可能盖住第一条消息，记得留出顶部间距。'],
  bubble: ['改了浅色字配浅色底，文字看不清；深底配浅字最稳。', '圆角太大又没加内边距，文字贴着边。', '给气泡写死 width 会在手机上溢出；用 max-width: 100%。', '把 .mes 整条消息隐藏会把头像、按钮一起藏没，要藏只藏内容。'],
  text: ['字号写太大导致手机横向滚动。', '渐变文字必须带 -webkit-background-clip: text 和 color: transparent，少一个就会变成整块色条。', '给所有文字加粗体会让长文很累；只给标题或名字用。', '字体名写错会回退到默认字体，看起来像没生效。'],
  avatar: ['只改 .avatar 容器没改 img，图片本身还是方的；要圆头像选 .avatar img。', '头像框用固定宽高但图片比例不对会拉伸；加 object-fit: cover。', '发光阴影太强会糊住旁边的名字。', '把头像 display: none 会把点开大图入口也藏掉。'],
  input: ['输入栏高度写死，手机键盘弹出时会被遮住或挤变形。', '给输入栏加 overflow: hidden 会把发送按钮裁掉。', '文字颜色和底色太接近，输入的字看不见。', '圆角 999px 在高度很小时正常，高度变大后变成椭圆；用 22px~28px 更稳。'],
  button: ['把按钮背景改成透明但没改颜色，按钮像消失；一定要同时设 color 或 border。', '按钮尺寸改太大在手机上挤掉输入框。', '用 display: none 隐藏按钮会真的点不到；只想低调就降透明度或改颜色。', 'hover 效果在手机上不会触发，关键提示不要只靠 hover。'],
  media: ['图片写死宽高会变形；用 max-width: 100% 加 height: auto。', '相框 padding 太大在手机上占满屏幕。', '附件容器圆角过大把播放按钮裁掉。', '背景图/装饰图用了外链失效时留空白；加一个底色兜底。'],
  panel: ['半透明面板放在复杂背景上看不清字，需要加深底色或加模糊。', '面板圆角加 overflow: hidden 可能把下拉菜单裁掉。', '给面板写死宽度在手机上溢出。', '改 .drawer 这种外层会影响所有面板，想改单个面板用 #right-nav-panel 这类具体编号。'],
  control: ['通用类 .text_pole / .menu_button 会命中一大片控件，改之前想清楚影响范围。', '输入框只改边框不调 focus 状态，点进去没反馈。', '禁用态用 display: none 会改变布局，用 opacity 更稳。', '颜色对比度太低，深色主题里看不清按钮文字。'],
  qr: ['快捷回复按钮太多时挤成两行，给容器加 flex-wrap: wrap。', '只改按钮不改按钮文字类，文字颜色可能不跟随。', '把按钮高度写死会让长文字被裁掉。', '按钮圆角太大加 overflow 隐藏会裁掉图标。'],
  mobile: ['只在桌面预览看不到效果；把预览切到“手机”尺寸再改。', '手机菜单写死宽度超过屏幕会横向滚动；用 max-width: 100vw。', '把 .mobile-only-menu-toggle 隐藏会让手机没法开菜单。', '手机端字体别小于 12px，否则看不清。'],
  scrollbar: ['::-webkit-scrollbar 只在 Chrome / Edge / 手机 WebView 生效，Firefox 需要 scrollbar-width/scrollbar-color。', '轨道背景不透明会破坏毛玻璃效果；用 transparent 或很低透明度。', '滑块颜色和轨道太接近，看不出能拖。', '宽度设成 0 会完全看不到滚动条，不是隐藏而是没了。'],
};

const DEFAULT_PITFALLS = ['颜色对比度太低会看不清字。', '写死宽度会在手机上溢出，尽量用 max-width: 100%。', '用 display: none 隐藏按钮会导致点不到，先考虑改颜色或透明度。', '图片地址用 blob: 或本地路径，换设备会失效。'];
// 每个类别补一句“哪些属性能写在这里、哪些要另写一条外层规则”，避免新手把整条消息的气泡写到正文文字上。
const SCOPE_NOTES = {
  page: '先确认当前选中的是页面还是独立的全屏层；它们可以分别设置底色和文字，聊天背景图通常在 #bg1。',
  background: '这里通常是底图或背景层；要改聊天容器的半透明底，可另看 #sheld 或 #chat，具体效果先在预览确认。',
  bubble: '规则作用在匹配的这一层：.mes 是消息外层，.mes_block 是内容区，.mes_text 是正文。要改消息外层或内容区底色，请另写一条 .mes 或 .mes_block 规则，不要塞进 .mes_text 的括号里；父子关系写在选择器里（例如 .mes .mes_text）。头像和按钮要分别检查对应子元素。',
  text: '字号、颜色和行高用于文字，部分属性可能被子元素自己的规则覆盖；背景、圆角和投影会画在匹配元素的盒子上，不会自动变成整条消息的外框。',
  avatar: '圆头像、描边、发光、object-fit 要写到 .avatar img；头像外框的位置、大小、外框底色写到 .avatar 容器。',
  topbar: '顶栏背景和高度写到 #top-bar；单个图标的颜色写到 .drawer-icon 或对应图标，抽屉面板内容写到 .drawer-content。',
  panel: '面板底色、边框、圆角写在这里；面板里面的卡片、按钮、输入框要分别写到子元素。',
  popup: '弹窗最外层底色/圆角/投影写在这里；标题栏、内容区、确认取消按钮要写到 .popup-header、.popup-content、.popup-button-ok 等子元素。',
  input: '输入框本体写在这里；整条输入栏的外框、左右按钮区要写到 #send_form、#leftSendForm、#rightSendForm。',
  button: '按钮本体的底色/圆角/文字颜色写在这里；整排按钮的位置和间距要另写一条外层规则（例如 .mes_buttons、.qr--buttons），父子关系用选择器表达，不是把子规则放进父规则括号。',
  qr: '快捷回复按钮本体写在这里；整排排列、换行和间距要写到 .qr--buttons。',
  media: '图片/附件的圆角、边框、投影写在这里；外框留白和位置要另写一条外层规则到 .mes_img_container、.mes_file_container 等容器。',
  scrollbar: '只对 Chrome / Edge / 手机 WebView 的 ::-webkit-scrollbar 生效；Firefox 要另写 scrollbar-width 和 scrollbar-color。',
  mobile: '只在手机宽度下出现；桌面预览看不到变化，要把预览切到“手机”再改。',
  control: '通用控件类会一次命中很多输入框/按钮；先确认影响范围，再改颜色和圆角。',
};
function categoryForSelector(selector) {
  // 组合选择器里优先按最后被选中的元素分类，不能把祖先 #chat 当成背景。
  const full = String(selector || '').toLowerCase().trim();
  const text = full.split(/\s+|[>+~,]/).filter(Boolean).pop() || full;
  if (/scrollbar/.test(text)) return 'scrollbar';
  if (/avatar|zoomed_avatar|character_select/.test(text)) return 'avatar';
  if (/^#(?:backgrounds|sheld|chat)(?:$|[.:[#])/.test(text)) return 'panel';
  if (/mes_text|message|\.mes\b|swipe|typing/.test(text)) return 'bubble';
  if (/bg1|background|bg_example/.test(text)) return 'background';
  if (/top-bar|top-settings|topbar|drawer|toolbar|#options|select_chat/.test(text)) return 'topbar';
  if (/send|textarea|input|text_pole|select2|checkbox|neo-range|slider/.test(text)) return 'input';
  if (/popup|modal|dialog|#worldinfo|world_popup|#extensions_settings|#user-settings|#right-nav-panel|#left-nav-panel/.test(text)) return 'popup';
  if (/qr--/.test(text)) return 'qr';
  if (/mobile/.test(text)) return 'mobile';
  if (/img|image|photo|thumbnail|gallery|media|video|audio|file/.test(text)) return 'media';
  if (/button|btn|menu_button|action|icon|tag|badge|chip|checkbox_label/.test(text)) return 'button';
  if (/panel|card|container|block|header|content|list|entry/.test(text)) return 'panel';
  return 'control';
}

function buildCss(selectors, name, decls) {
  const selectorText = Array.isArray(selectors) ? selectors[0] : selectors;
  const lines = [`/* ${name}（作者：Gugethub） */`, `${selectorText} {`];
  for (const [prop, value, comment] of decls) {
    lines.push(`  ${prop}: ${value};${comment ? ` /* ${comment} */` : ''}`);
  }
  lines.push('}');
  return lines.join('\n');
}

function buildImageHint(css, name) {
  const lines = css.split('\n');
  let index = lines.findIndex((line) => /url\(/.test(line));
  if (index < 0) index = lines.findIndex((line) => /^\s*(background|background-color|background-image)\s*:/.test(line));
  if (index < 0) index = 2;
  const lineNo = Math.min(index + 1, lines.length);
  const line = lines[index] || '';
  if (/url\(/.test(line)) {
    return `换图改第 ${lineNo} 行：把 url("...") 引号里的地址换成你自己的图片直链（https:// 开头；本地图请先在扩展里导入图源）。`;
  }
  if (/^\s*(background|background-color|background-image)\s*:/.test(line)) {
    return `这张默认是纯色/渐变底：把第 ${lineNo} 行整行换成 background: url("https://你的图片直链") center / cover no-repeat; 就变成图片底（其余行不用动）。`;
  }
  return `这张默认没放图片：想加图，就在第 ${lineNo} 行后面另起一行写 background-image: url("https://你的图片直链");（参考教程“图源与引图”）。`;
}

function buildCard(selectors, name, what, where, category, decls, pitfalls) {
  const list = Array.isArray(selectors) ? selectors : [selectors];
  const declarations = decls || DEFAULT_DECLS[category] || DEFAULT_DECLS.control;
  const css = buildCss(list, name, declarations);
  const lines = css.split('\n');
  let imageLine = lines.findIndex((line) => /url\(/.test(line));
  if (imageLine < 0) imageLine = lines.findIndex((line) => /^\s*(background|background-color|background-image)\s*:/.test(line));
  if (imageLine < 0) imageLine = 2;
  const effects = category === 'scrollbar' ? SCROLLBAR_EFFECTS : (CATEGORY_EFFECTS[category] || CATEGORY_EFFECTS.control)(list[0]);
  const glossary = declarations.map(([prop]) => ({ property: prop, plain: PROPERTY_GLOSSARY[prop] || '这个属性能改变外观，具体看数值。' }));
  const scopeNote = SCOPE_NOTES[category] || '';
  return {
    key: list[0],
    selectors: list,
    name,
    what: scopeNote ? `${what}（生效范围：${scopeNote}）` : what,
    scopeNote,
    where,
    category,
    props: declarations.slice(0, 5).map(([property, value, comment]) => ({ property, value, effect: comment || PROPERTY_GLOSSARY[property] || '改变外观' })),
    css,
    imageLine: imageLine + 1,
    imageHint: buildImageHint(css, name),
    effects,
    pitfalls: pitfalls || CATEGORY_PITFALLS[category] || DEFAULT_PITFALLS,
    glossary,
  };
}

// 手写新手卡片：覆盖顶栏、抽屉、消息、气泡、头像、输入栏、发送按钮、背景、弹窗、滚动条、世界书、角色卡、设置、正则、快捷回复、手机适配等高频区域。
const CARD_DEFS = [
  // 页面、背景与弹窗
  [['body'], '整个页面', '整个酒馆网页的最外层，页面底色、默认字体和全局文字颜色都从这里开始。', '整个页面；在真实预览里点空白处最容易命中 body。', 'page', [
    ['background', '#14141b', '页面底色；换成图/渐变就改这一行'],
    ['color', '#f2eee6', '页面默认文字颜色'],
    ['font-family', '"Noto Sans SC", "Microsoft YaHei", sans-serif', '全站默认字体'],
    ['background-size', 'cover', '背景图铺满屏幕'],
    ['background-attachment', 'fixed', '滚动时背景固定不动'],
  ]],
  [['#preloader'], '启动加载层', '打开酒馆时先出现的加载画面，加载完成后会消失。', '刚刷新页面时全屏出现几秒。', 'page', [
    ['background', '#14141b', '加载层底色'],
    ['color', '#e8c27a', '加载文字/图标颜色'],
    ['opacity', '0.98', '稍微透明一点'],
    ['z-index', '9999', '保证盖在最上面'],
  ]],
  [['#bg1'], '主背景层', '聊天区后面那张背景图/背景色，换聊天背景主要改它。', '聊天消息和输入栏的后面，铺满整个窗口。', 'background', [
    ['background-image', 'url("https://example.com/你的背景图.jpg")', '换图改这一行：把地址换成你的图片直链'],
    ['background-size', 'cover', '铺满窗口不变形'],
    ['background-position', 'center', '图片居中'],
    ['background-repeat', 'no-repeat', '不平铺'],
    ['filter', 'brightness(0.78)', '压暗一点，文字更清楚'],
  ]],
  [['#sheld'], '聊天主容器', '包着聊天记录和输入区的整个聊天框。', '页面中间的大区域，从顶栏下面一直到输入栏。', 'panel', [
    ['background', 'rgba(16, 16, 24, 0.55)', '半透明底，透出背景图'],
    ['border', '1px solid rgba(255, 255, 255, 0.08)', '很淡的边框'],
    ['border-radius', '18px', '主容器圆角'],
    ['box-shadow', '0 16px 48px rgba(0, 0, 0, 0.4)', '让聊天区浮起来'],
    ['backdrop-filter', 'blur(4px)', '轻微毛玻璃'],
  ]],
  [['#chat'], '聊天记录区域', '所有消息排在一起的那块滚动区域。', '聊天主容器里，输入栏上面。', 'panel', [
    ['background', 'transparent', '默认透明，透出主背景'],
    ['padding', '12px 14px', '消息离边缘的距离'],
    ['border-radius', '14px', '区域圆角'],
    ['box-shadow', 'none', '不需要投影'],
    ['color', '#f2eee6', '默认文字颜色'],
  ]],
  [['.welcomePanel'], '欢迎页面板', '第一次打开酒馆或没开聊天时看到的面板。', '主页面中央，顶栏下面。', 'panel', [
    ['background', 'rgba(20, 20, 30, 0.9)', '欢迎页底色'],
    ['border', '1px solid rgba(232, 194, 122, 0.35)', '金色细边'],
    ['border-radius', '18px', '圆角'],
    ['box-shadow', '0 18px 48px rgba(0, 0, 0, 0.45)', '投影'],
    ['color', '#f2eee6', '文字颜色'],
  ]],
  [['.popup', '#shadow_popup'], '新版弹窗外层', '设置、确认、输入等弹窗的最外层容器。', '页面中央浮出来的窗口；点顶栏设置或删除消息时出现。', 'popup'],
  [['.popup-body'], '弹窗主体', '弹窗里面真正装标题、内容和按钮的那块区域。', '弹窗的外框里面。', 'popup'],
  [['.popup-header'], '弹窗标题栏', '弹窗最上面写标题的那一行。', '弹窗最上面写标题的那一行，通常在弹窗顶部居中。', 'popup', [
    ['background', 'rgba(232, 194, 122, 0.08)', '标题栏淡金底'],
    ['border-bottom', '1px solid rgba(232, 194, 122, 0.25)', '标题栏下方细线'],
    ['border-radius', '14px 14px 0 0', '只圆上面两个角'],
    ['color', '#f4e3b2', '标题文字颜色'],
    ['padding', '12px 16px', '标题栏内边距'],
  ]],
  [['.popup-content'], '弹窗内容区', '弹窗里正文、表单和说明所在的区域。', '弹窗标题下面、按钮上面。', 'popup'],
  [['.popup-button-ok'], '弹窗确认按钮', '弹窗里“确定 / 保存”的按钮。', '弹窗右下角或按钮区右边。', 'button'],
  [['.popup-button-cancel'], '弹窗取消按钮', '弹窗里“取消 / 关闭”的按钮。', '弹窗按钮区左侧。', 'button'],
  [['#dialogue_popup'], '旧式对话框', '酒馆旧版弹窗窗口，一些确认和输入框还在用。', '页面中央弹出的旧式窗口。', 'popup'],
  [['#toast-container'], '轻提示容器', '右上角短暂冒出来的提示条容器。', '屏幕右上角；保存设置或出错时出现。', 'popup', [
    ['background', 'transparent', '容器本身透明'],
    ['border-radius', '12px', '圆角'],
    ['box-shadow', 'none', '投影交给每条提示'],
    ['padding', '4px', '和屏幕边缘留一点距离'],
  ]],
  [['.toast-success'], '成功提示', '操作成功时右上角冒出的绿色提示条。', '屏幕右上角。', 'popup', [
    ['background', 'rgba(22, 52, 38, 0.95)', '深绿底'],
    ['border', '1px solid rgba(110, 231, 183, 0.45)', '浅绿细边'],
    ['border-radius', '10px', '圆角'],
    ['color', '#d1fae5', '文字颜色'],
    ['box-shadow', '0 8px 22px rgba(0, 0, 0, 0.3)', '投影'],
  ]],
  [['.toast-error'], '错误提示', '出错时右上角冒出的红色提示条。', '屏幕右上角。', 'popup', [
    ['background', 'rgba(60, 22, 28, 0.95)', '深红底'],
    ['border', '1px solid rgba(248, 113, 113, 0.5)', '浅红细边'],
    ['border-radius', '10px', '圆角'],
    ['color', '#fee2e2', '文字颜色'],
    ['box-shadow', '0 8px 22px rgba(0, 0, 0, 0.3)', '投影'],
  ]],

  // 顶栏与抽屉
  [['#top-bar'], '顶部栏', '最上方那排功能图标所在的横条，包含角色、世界书、设置等入口。', '页面最顶部，横跨整个屏幕。', 'topbar'],
  [['#top-settings-holder'], '顶栏功能容器', '包着所有顶栏功能模块的容器。', '顶栏里面，图标那一排。', 'topbar', [
    ['background', 'transparent', '容器默认透明'],
    ['padding', '4px 8px', '图标和边缘的距离'],
    ['gap', '6px', '图标之间的间距'],
    ['border-radius', '12px', '圆角'],
    ['color', '#f4e3b2', '图标颜色'],
  ]],
  [['.drawer'], '顶栏功能模块', '一个顶栏图标加上它对应的抽屉面板，整体算一个模块。', '顶栏上的每个图标都是一个模块。', 'topbar', [
    ['background', 'transparent', '模块外层通常透明'],
    ['border', 'none', '不需要边框'],
    ['border-radius', '12px', '圆角'],
    ['color', '#f4e3b2', '图标颜色'],
    ['box-shadow', 'none', '投影放到图标或面板上'],
  ]],
  [['.drawer-toggle'], '抽屉展开开关', '顶栏图标上负责展开/收起面板的那块点击区域。', '顶栏图标上。', 'topbar', [
    ['background', 'rgba(255, 255, 255, 0.04)', '淡淡底色'],
    ['border', '1px solid transparent', '默认无边框'],
    ['border-radius', '12px', '圆角'],
    ['color', '#f4e3b2', '图标颜色'],
    ['box-shadow', 'none', '默认无投影'],
  ]],
  [['.drawer-icon'], '抽屉入口图标', '顶栏上每个功能的图标（角色、世界书、设置等）。', '顶栏图标那一排。', 'topbar', [
    ['background', 'transparent', '图标底色'],
    ['border', '1px solid transparent', '边框'],
    ['border-radius', '12px', '图标悬停底圆角'],
    ['color', '#f4e3b2', '图标颜色'],
    ['box-shadow', 'none', '投影'],
  ]],
  [['.drawer-content'], '抽屉内容面板', '点开顶栏图标后滑出来的那块面板。', '从屏幕左侧或右侧滑出，盖在聊天区上面。', 'panel', [
    ['background', 'rgba(20, 20, 28, 0.94)', '面板底色'],
    ['border', '1px solid rgba(255, 255, 255, 0.12)', '细边框'],
    ['border-radius', '16px', '圆角'],
    ['box-shadow', '0 16px 40px rgba(0, 0, 0, 0.45)', '投影'],
    ['backdrop-filter', 'blur(12px)', '毛玻璃'],
  ]],
  [['.openDrawer'], '面板已打开状态', '抽屉打开时加在模块上的状态类，可以只给打开状态换底色。', '点开某个顶栏面板时。', 'topbar', [
    ['background', 'rgba(232, 194, 122, 0.12)', '打开时淡金底'],
    ['border', '1px solid rgba(232, 194, 122, 0.35)', '打开时金边'],
    ['border-radius', '12px', '圆角'],
    ['color', '#fff3cf', '图标变亮'],
    ['box-shadow', '0 0 14px rgba(232, 194, 122, 0.22)', '外发光'],
  ]],
  [['.closedDrawer'], '面板已收起状态', '抽屉收起时模块的状态类。', '顶栏面板没打开时。', 'topbar', [
    ['background', 'transparent', '收起时透明'],
    ['border', '1px solid transparent', '无边框'],
    ['border-radius', '12px', '圆角'],
    ['color', '#c9c2b6', '图标稍微变暗'],
    ['opacity', '0.9', '轻微透明'],
  ]],
  [['#rightNavHolder'], '角色管理入口', '顶栏上打开角色列表的那个模块。', '顶栏右侧，角色管理入口所在的区域。', 'topbar', [
    ['background', 'transparent', '入口底色'],
    ['border', '1px solid transparent', '边框'],
    ['border-radius', '12px', '圆角'],
    ['color', '#f4e3b2', '图标颜色'],
    ['box-shadow', 'none', '投影'],
  ]],
  [['#rightNavDrawerIcon'], '角色管理图标', '角色列表入口的图标本身。', '顶栏右侧，打开角色列表的那个图标。', 'topbar', [
    ['color', '#f4e3b2', '图标颜色'],
    ['opacity', '1', '透明度'],
    ['text-shadow', '0 0 10px rgba(232, 194, 122, 0.3)', '图标柔光'],
    ['transition', 'transform 0.2s ease', '悬停缩放过渡'],
  ]],
  [['#right-nav-panel'], '角色管理面板', '点顶栏角色图标后打开的角色列表/搜索/新建面板。', '从右侧滑出的抽屉面板。', 'panel'],
  [['#left-nav-panel'], 'AI 参数面板', '点顶栏 AI 参数图标后打开的 API、模型、预设面板。', '从左侧滑出的抽屉面板。', 'panel'],
  [['#leftNavDrawerIcon'], 'AI 参数入口图标', '顶栏上打开 AI 参数面板的图标。', '顶栏左侧，打开 AI 参数面板的那个图标。', 'topbar', [
    ['color', '#f4e3b2', '图标颜色'],
    ['opacity', '1', '透明度'],
    ['text-shadow', '0 0 10px rgba(232, 194, 122, 0.3)', '图标柔光'],
    ['transition', 'transform 0.2s ease', '悬停缩放过渡'],
  ]],

  // 聊天消息
  [['#chat .mes', '.mes'], '单条消息外框', '一条聊天消息的整体外层，包含头像、名字、正文和操作按钮。', '聊天区里每一条消息都是一块。', 'bubble', [
    ['background', 'transparent', '整条消息默认透明'],
    ['border-radius', '18px', '整条消息圆角'],
    ['border', '1px solid transparent', '默认无边框'],
    ['box-shadow', 'none', '默认无投影'],
    ['margin-bottom', '10px', '两条消息之间的距离'],
  ]],
  [['#chat .mes[is_user="true"]'], '用户发出的消息', '你自己发的消息（标记 is_user="true"）。', '聊天区里靠右或带你自己头像的那几条。', 'bubble'],
  [['#chat .mes[is_user="false"]'], '角色发出的消息', '角色/系统发出的消息（标记 is_user="false"）。', '聊天区里带角色头像的那几条。', 'bubble'],
  [['#chat .mes .mes_block'], '消息内容区块', '一条消息里除了头像之外的内容区，做气泡背景用它更干净。', '每条消息头像旁边的那块内容。', 'bubble'],
  [['.mes_text', '#chat .mes .mes_text'], '消息正文文字', '每条消息里“文字本身”这一层（角色说的话、旁白都在这里）。它只负责正文的字：字色、字号、行高、字体、文字阴影写在这里；整条消息的底色、圆角、外投影要另写一条外层规则到 .mes 或 .mes_block，头像要另写到 .mesAvatarWrapper / .avatar，按钮要另写到 .mes_buttons。', '聊天区每条消息的文字正文区域（不是整条气泡）。', 'bubble'],
  [['#chat .mes .ch_name'], '消息发送者名字', '每条消息上方的角色名或你的名字。', '消息正文上方、头像旁边。', 'text', [
    ['color', '#f4e3b2', '名字颜色'],
    ['font-family', '"Noto Serif SC", serif', '名字字体'],
    ['font-size', '15px', '名字字号'],
    ['font-weight', '700', '名字加粗'],
    ['text-shadow', '0 0 8px rgba(232, 194, 122, 0.25)', '名字柔光'],
  ]],
  [['#chat .mes .timestamp'], '消息时间戳', '每条消息旁边很小的时间文字。', '消息名字附近或消息底部。', 'text', [
    ['color', 'rgba(242, 238, 230, 0.55)', '时间文字颜色，淡一点'],
    ['font-size', '11px', '字号小一点'],
    ['font-family', 'inherit', '跟随页面字体'],
    ['letter-spacing', '0.02em', '字间距'],
    ['text-shadow', 'none', '不要文字阴影'],
  ]],
  [['#chat .mes .mesIDDisplay'], '消息楼层编号', '消息旁边的第几条编号。', '消息边缘的小编号。', 'text', [
    ['color', 'rgba(232, 194, 122, 0.6)', '编号颜色'],
    ['font-size', '11px', '字号'],
    ['font-family', 'monospace', '等宽数字'],
    ['letter-spacing', '0.04em', '字间距'],
    ['text-shadow', 'none', '不要阴影'],
  ]],
  [['#chat .mes.smallSysMes'], '小型系统消息', '聊天里很短的灰色系统提示（比如“已保存”）。', '聊天记录中间，通常字比较小。', 'bubble', [
    ['background', 'rgba(255, 255, 255, 0.04)', '淡底'],
    ['border-radius', '10px', '圆角'],
    ['border', '1px solid rgba(255, 255, 255, 0.08)', '很淡的边'],
    ['box-shadow', 'none', '不要投影'],
    ['color', 'rgba(242, 238, 230, 0.65)', '文字颜色淡一点'],
  ]],
  [['#chat .mes .mes_buttons'], '消息操作按钮组', '每条消息下方的编辑、删除、切换回复等小按钮。', '消息底部或侧边。', 'button', [
    ['background', 'transparent', '按钮组底色'],
    ['border', 'none', '不要边框'],
    ['border-radius', '10px', '圆角'],
    ['color', 'rgba(242, 238, 230, 0.65)', '图标颜色'],
    ['box-shadow', 'none', '不要投影'],
  ]],
  [['#chat .mes .mes_edit'], '编辑消息按钮', '每条消息上进入编辑模式的铅笔按钮。', '消息操作按钮组里。', 'button', [
    ['background', 'transparent', '按钮底色'],
    ['border', '1px solid transparent', '默认无边框'],
    ['border-radius', '8px', '圆角'],
    ['color', 'rgba(232, 194, 122, 0.85)', '铅笔图标颜色'],
    ['box-shadow', 'none', '不要投影'],
  ]],
  [['#chat .mes .edit_textarea'], '消息编辑输入框', '点编辑消息后出现的多行输入框。', '原本消息正文的位置。', 'input'],
  [['#chat .mes .swipe_left'], '上一条候选回复按钮', '消息回复有多条候选时，切到上一条的小箭头。', '每条消息旁边（默认在消息底部或右侧）的切换箭头。', 'button', [
    ['background', 'transparent', '按钮底色'],
    ['border', 'none', '无边框'],
    ['border-radius', '50%', '圆形点击区'],
    ['color', 'rgba(232, 194, 122, 0.8)', '箭头颜色'],
    ['box-shadow', 'none', '无投影'],
  ]],
  [['#chat .mes .swipe_right'], '下一条候选回复按钮', '消息回复有多条候选时，切到下一条的小箭头。', '每条消息旁边（默认在消息底部或右侧）的切换箭头。', 'button', [
    ['background', 'transparent', '按钮底色'],
    ['border', 'none', '无边框'],
    ['border-radius', '50%', '圆形点击区'],
    ['color', 'rgba(232, 194, 122, 0.8)', '箭头颜色'],
    ['box-shadow', 'none', '无投影'],
  ]],
  [['#chat .mes .swipes-counter'], '候选回复计数', '显示当前是第几条候选回复，比如 1/3。', '切换箭头旁边。', 'text', [
    ['color', 'rgba(242, 238, 230, 0.6)', '计数文字颜色'],
    ['font-size', '11px', '字号'],
    ['font-family', 'monospace', '等宽数字'],
    ['letter-spacing', '0.04em', '字间距'],
    ['text-shadow', 'none', '不要阴影'],
  ]],
  [['.mes_reasoning_details'], '思考区域整块', '角色的思考/推理内容折叠块。', '角色回复上方或下方，通常默认折叠。', 'bubble', [
    ['background', 'rgba(255, 255, 255, 0.04)', '思考块底色'],
    ['border-radius', '12px', '圆角'],
    ['border', '1px solid rgba(255, 255, 255, 0.08)', '细边'],
    ['box-shadow', 'none', '不要投影'],
    ['color', 'rgba(242, 238, 230, 0.75)', '文字颜色'],
  ]],
  [['.mes_reasoning_header'], '思考标题栏', '思考区域上方写着“思考”的那一行。', '思考块顶部。', 'text', [
    ['color', 'rgba(232, 194, 122, 0.8)', '标题颜色'],
    ['font-family', 'inherit', '字体跟随页面'],
    ['font-size', '13px', '字号'],
    ['font-weight', '600', '稍微加粗'],
    ['text-shadow', 'none', '不要阴影'],
  ]],
  [['.mes_reasoning'], '思考正文', '折叠块里的推理正文。', '思考标题下面。', 'text', [
    ['color', 'rgba(242, 238, 230, 0.7)', '正文颜色淡一点'],
    ['font-family', 'inherit', '字体跟随页面'],
    ['font-size', '13px', '字号'],
    ['line-height', '1.6', '行高'],
    ['text-shadow', 'none', '不要阴影'],
  ]],
  [['#chat .mes_text p'], '正文段落', '消息正文里的每一个自然段。', '消息文字里面。', 'text', [
    ['color', '#f2eee6', '段落文字颜色'],
    ['font-family', 'inherit', '字体跟随页面'],
    ['font-size', '16px', '字号'],
    ['line-height', '1.75', '行高'],
    ['text-shadow', 'none', '不要阴影'],
  ]],
  [['#chat .mes_text blockquote'], '正文引用块', 'Markdown 里用 > 写出来的引用段落。', '消息正文里带左边竖线的那段。', 'text', [
    ['color', 'rgba(242, 238, 230, 0.85)', '引用文字颜色'],
    ['font-family', 'inherit', '字体跟随页面'],
    ['font-size', '15px', '字号'],
    ['line-height', '1.7', '行高'],
    ['text-shadow', 'none', '不要阴影'],
  ]],
  [['#chat .mes_text code'], '正文行内代码', '消息正文里用反引号包起来的小段代码。', '消息文字中间。', 'text', [
    ['color', '#f4e3b2', '代码文字颜色'],
    ['font-family', 'ui-monospace, Consolas, monospace', '等宽字体'],
    ['font-size', '14px', '字号'],
    ['letter-spacing', '0', '等宽字不要拉开'],
    ['text-shadow', 'none', '不要阴影'],
  ]],
  [['#chat .mes_text pre'], '正文代码块', '消息里一整块多行代码的外框。', '消息正文中单独成块的代码。', 'media', [
    ['background', 'rgba(10, 10, 16, 0.8)', '代码块底色'],
    ['border', '1px solid rgba(255, 255, 255, 0.12)', '细边'],
    ['border-radius', '12px', '圆角'],
    ['box-shadow', '0 6px 18px rgba(0, 0, 0, 0.3)', '投影'],
    ['max-width', '100%', '手机上不超过屏幕'],
  ]],
  [['#chat .mes_text a'], '正文超链接', '消息正文里被识别成网址、点开能跳转的链接文字。', '消息文字中带下划线的部分。', 'text', [
    ['color', '#7dd3fc', '链接颜色'],
    ['font-family', 'inherit', '字体跟随页面'],
    ['font-size', 'inherit', '字号跟随正文'],
    ['text-shadow', 'none', '不要阴影'],
    ['letter-spacing', 'inherit', '字间距跟随正文'],
  ]],
  [['#chat .mes_text img'], '正文里的图片', '角色或你在消息里插入的图片。', '消息正文里面。', 'media'],
  [['#chat .mes_text table'], '正文表格', '消息里用 Markdown 写的表格。', '消息正文里面。', 'media', [
    ['background', 'rgba(255, 255, 255, 0.03)', '表格底色'],
    ['border', '1px solid rgba(255, 255, 255, 0.14)', '表格细边'],
    ['border-radius', '10px', '圆角'],
    ['box-shadow', 'none', '不要投影'],
    ['max-width', '100%', '手机上不超过屏幕'],
  ]],

  // 头像
  [['#chat .mes .avatar', '.avatar'], '消息头像容器', '每条消息旁边包着头像图片的小方块。', '每条消息左侧或右侧。', 'avatar', [
    ['border-radius', '50%', '容器裁成圆形'],
    ['border', '1px solid rgba(232, 194, 122, 0.45)', '头像外框'],
    ['box-shadow', '0 4px 12px rgba(0, 0, 0, 0.3)', '头像投影'],
    ['object-fit', 'cover', '内部图片铺满'],
    ['filter', 'saturate(1.05)', '稍微提高饱和度'],
  ]],
  [['#chat .mes .avatar img', '.avatar img'], '消息头像图片', '头像容器里那张真正的图片，裁圆、描边、发光都改它。', '每条消息头像容器里面。', 'avatar'],
  [['#chat .mes[is_user="true"] .avatar img'], '用户消息头像图片', '只改你自己消息旁边的头像。', '你发出的消息旁边。', 'avatar'],
  [['#chat .mes[is_user="false"] .avatar img'], '角色消息头像图片', '只改角色消息旁边的头像。', '角色发出的消息旁边。', 'avatar'],
  [['.zoomed_avatar'], '头像放大容器', '点头像后放大显示的大图窗口。', '页面中央弹出的头像大图。', 'avatar', [
    ['border-radius', '50%', '大图裁成圆形'],
    ['border', '2px solid rgba(232, 194, 122, 0.75)', '大图描边'],
    ['box-shadow', '0 0 30px rgba(232, 194, 122, 0.35)', '外发光'],
    ['object-fit', 'cover', '图片铺满'],
    ['filter', 'saturate(1.05)', '饱和度'],
  ]],
  [['#user_avatar_block .avatar'], '用户人设头像容器', '用户人设列表里你自己头像的外框。', '顶栏用户设置 → 用户人设列表。', 'avatar'],
  [['#rm_print_characters_block .character_select .avatar img'], '角色卡头像图片', '角色列表里每张角色卡的头像图片。', '角色管理面板的角色卡片上。', 'avatar'],
  [['.avatar-container .selected', '.avatar-container.selected'], '选中态头像容器', '被选中的头像外面那层高亮框。', '角色列表、人设列表里当前选中的头像。', 'avatar', [
    ['border-radius', '50%', '选中框裁圆'],
    ['border', '2px solid rgba(232, 194, 122, 0.85)', '选中金边'],
    ['box-shadow', '0 0 14px rgba(232, 194, 122, 0.4)', '选中发光'],
    ['object-fit', 'cover', '图片铺满'],
    ['filter', 'brightness(1.05)', '稍微提亮'],
  ]],

  // 输入栏与按钮
  [['#form_sheld'], '输入区外层', '包着整个输入栏、按钮和附件条的底部区域。', '页面最下方。', 'input', [
    ['background', 'rgba(16, 16, 24, 0.72)', '底部整条底色'],
    ['border', '1px solid rgba(255, 255, 255, 0.1)', '顶部/四周细边'],
    ['border-radius', '18px', '外层圆角'],
    ['color', '#f2eee6', '文字颜色'],
    ['box-shadow', '0 -6px 24px rgba(0, 0, 0, 0.3)', '向上投影'],
  ]],
  [['#send_form'], '发送表单', '输入栏的主体，包着输入框和左右按钮。', '页面最底部，输入文字的那条。', 'input'],
  [['#nonQRFormItems'], '输入栏普通控件区', '输入栏里除快捷回复之外的输入框和按钮容器。', '输入栏中间。', 'input', [
    ['background', 'transparent', '容器透明'],
    ['border', 'none', '无边框'],
    ['border-radius', '16px', '圆角'],
    ['color', '#f2eee6', '文字颜色'],
    ['box-shadow', 'none', '无投影'],
  ]],
  [['#send_textarea'], '聊天输入框', '输入栏里你打字、发消息的那个多行输入框。', '输入栏中间最大的输入区域。', 'input'],
  [['#leftSendForm'], '输入栏左侧按钮区', '输入栏左边的一排按钮（附件、菜单等）。', '输入栏左端。', 'input', [
    ['background', 'transparent', '区域透明'],
    ['border', 'none', '无边框'],
    ['border-radius', '12px', '圆角'],
    ['color', '#f4e3b2', '按钮图标颜色'],
    ['box-shadow', 'none', '无投影'],
  ]],
  [['#rightSendForm'], '输入栏右侧按钮区', '输入栏右边发送、停止等按钮所在的区域。', '输入栏右端。', 'input', [
    ['background', 'transparent', '区域透明'],
    ['border', 'none', '无边框'],
    ['border-radius', '12px', '圆角'],
    ['color', '#f4e3b2', '按钮图标颜色'],
    ['box-shadow', 'none', '无投影'],
  ]],
  [['#send_but'], '发送按钮', '输入框右边把消息发出去的按钮。', '输入栏右端。', 'button'],
  [['#mes_stop'], '停止生成按钮', 'AI 正在回复时用来停止的按钮。', '发送按钮附近。', 'button'],
  [['#mes_continue'], '继续生成按钮', '让 AI 接着上一条继续写的按钮。', '输入栏右侧或消息操作区。', 'button'],
  [['#options_button'], '输入栏菜单按钮', '输入栏旁边打开更多菜单的按钮。', '输入栏左侧。', 'button', [
    ['background', 'transparent', '按钮底色'],
    ['border', '1px solid transparent', '默认无边框'],
    ['border-radius', '12px', '圆角'],
    ['color', '#f4e3b2', '图标颜色'],
    ['box-shadow', 'none', '无投影'],
  ]],
  [['#options'], '输入栏菜单', '点菜单按钮后展开的菜单面板。', '输入栏上方或下方弹出的菜单。', 'panel'],
  [['.options-content'], '菜单内容容器', '菜单里装各个选项的那块区域。', '菜单面板里面。', 'panel'],
  [['#file_form'], '待发送附件表单', '消息发送前显示已选附件的那一条。', '输入栏上方。', 'panel'],
  [['.file_attached'], '待发送附件条', '每个待发送附件的名字和移除按钮那一行。', '输入栏上方的附件列表。', 'control'],
  [['#file_form_reset'], '移除附件按钮', '清空待发送附件的小按钮。', '附件条右侧。', 'button'],
  [['.mes_file_container'], '消息文件附件容器', '消息里显示文件名和下载链接的框。', '消息正文下方或旁边。', 'media'],
  [['.mes_img_container'], '消息图片容器', '消息里包着图片的框。', '消息正文里。', 'media'],
  [['.mes_video_container'], '消息视频容器', '消息里包着视频播放器的框。', '消息正文里。', 'media'],
  [['.mes_audio_container'], '消息音频容器', '消息里包着音频播放器的框。', '消息正文里。', 'media'],
  [['.file_name'], '附件文件名', '附件条上显示的文件名字。', '附件条左侧。', 'text', [
    ['color', '#f2eee6', '文件名颜色'],
    ['font-family', 'inherit', '字体跟随页面'],
    ['font-size', '13px', '字号'],
    ['letter-spacing', '0', '不要拉开'],
    ['text-shadow', 'none', '不要阴影'],
  ]],

  // 角色、标签、世界书、设置、正则、快捷回复、背景管理
  [['#rm_characters_block'], '角色列表页面', '角色管理面板里的角色/群聊列表主体。', '点顶栏角色图标后，右侧抽屉里。', 'panel'],
  [['#rm_print_characters_block'], '角色与群聊列表容器', '角色管理面板里所有角色卡和群聊排在一起的那块列表区域。', '点顶栏角色图标后，右侧抽屉中间。', 'panel', [
    ['background', 'rgba(16, 16, 24, 0.55)', '列表区域底色'],
    ['border', '1px solid rgba(255, 255, 255, 0.1)', '列表细边框'],
    ['border-radius', '14px', '列表圆角'],
    ['padding', '10px', '列表内边距'],
    ['box-shadow', '0 10px 30px rgba(0, 0, 0, 0.3)', '列表投影'],
  ]],
  [['#rm_print_characters_block .character_select'], '单张角色卡', '角色列表里每一张角色卡片。', '角色管理面板的角色列表里。', 'panel', [
    ['background', 'rgba(255, 255, 255, 0.04)', '卡片底色'],
    ['border', '1px solid rgba(255, 255, 255, 0.12)', '卡片细边'],
    ['border-radius', '14px', '圆角'],
    ['box-shadow', '0 6px 18px rgba(0, 0, 0, 0.25)', '投影'],
    ['color', '#f2eee6', '卡片文字颜色'],
  ]],
  [['#form_character_search_form'], '角色搜索表单', '角色列表顶部的搜索框。', '角色管理面板顶部。', 'input'],
  [['.tags'], '标签列表容器', '一排标签外面的容器。', '角色卡、角色详情或聊天里。', 'control', [
    ['background', 'transparent', '容器透明'],
    ['border', 'none', '无边框'],
    ['border-radius', '10px', '圆角'],
    ['color', '#f2eee6', '文字颜色'],
    ['box-shadow', 'none', '无投影'],
  ]],
  [['.tag'], '单个标签', '角色/聊天上彩色的小标签。', '角色卡或角色详情里。', 'control', [
    ['background', 'rgba(232, 194, 122, 0.18)', '标签底色'],
    ['border', '1px solid rgba(232, 194, 122, 0.4)', '标签细边'],
    ['border-radius', '999px', '胶囊圆角'],
    ['color', '#f4e3b2', '标签文字颜色'],
    ['box-shadow', 'none', '不要投影'],
  ]],
  [['.tag_name'], '标签名字', '标签小卡片里显示名字的那段文字。', '标签卡片或角色卡里，显示标签文字的位置。', 'text', [
    ['color', '#f4e3b2', '标签文字颜色'],
    ['font-family', 'inherit', '字体跟随页面'],
    ['font-size', '12px', '字号'],
    ['letter-spacing', '0.02em', '字间距'],
    ['text-shadow', 'none', '不要阴影'],
  ]],
  [['#tagList'], '当前角色标签列表', '当前角色详情里显示的标签集合。', '角色详情页。', 'control'],
  [['#WorldInfo'], '世界书面板', '世界书（World Info）整个管理面板。', '点顶栏世界书图标后滑出的面板。', 'panel'],
  [['#wiTopBlock'], '世界书顶部区域', '世界书面板最上面的标题、选择和搜索区域。', '世界书面板顶部。', 'panel'],
  [['#world_popup'], '世界书编辑区域', '世界书条目列表和编辑区主体。', '世界书面板中间。', 'panel'],
  [['#world_popup_entries_list'], '世界书条目列表', '所有世界书条目排在一起的列表。', '世界书编辑区域里面。', 'panel'],
  [['.world_entry'], '单条世界书条目', '一条世界书条目（关键字 + 内容）的外框。', '世界书条目列表里。', 'panel', [
    ['background', 'rgba(255, 255, 255, 0.04)', '条目底色'],
    ['border', '1px solid rgba(255, 255, 255, 0.12)', '条目细边'],
    ['border-radius', '12px', '圆角'],
    ['box-shadow', '0 4px 14px rgba(0, 0, 0, 0.22)', '投影'],
    ['color', '#f2eee6', '条目文字颜色'],
  ]],
  [['.world_entry .inline-drawer-header'], '世界书条目标题栏', '一条世界书条目折叠时的标题行。', '每条世界书条目顶部。', 'panel', [
    ['background', 'rgba(232, 194, 122, 0.06)', '标题栏淡金底'],
    ['border', '1px solid rgba(232, 194, 122, 0.2)', '细边'],
    ['border-radius', '10px', '圆角'],
    ['color', '#f4e3b2', '标题文字颜色'],
    ['box-shadow', 'none', '无投影'],
  ]],
  [['.world_entry .inline-drawer-content'], '世界书条目展开内容', '世界书条目展开后显示的正文和设置。', '条目标题栏下面。', 'panel', [
    ['background', 'rgba(10, 10, 16, 0.35)', '展开内容底色'],
    ['border', '1px solid rgba(255, 255, 255, 0.08)', '细边'],
    ['border-radius', '10px', '圆角'],
    ['box-shadow', 'none', '无投影'],
    ['color', '#f2eee6', '文字颜色'],
  ]],
  [['#world_info_search', '#world_info_search_input'], '世界书搜索框', '世界书面板里搜索条目的输入框。', '世界书面板顶部。', 'input'],
  [['.world_entry .text_pole'], '世界书条目输入框', '世界书条目里的关键字、内容等输入框。', '展开的世界书条目里面。', 'input'],
  [['#user-settings-block'], '用户设置面板', '点顶栏用户设置后打开的整个设置抽屉。', '从顶栏设置图标滑出的面板。', 'panel'],
  [['#user-settings-block-content'], '用户设置内容区', '用户设置面板里各项设置的内容区域。', '用户设置面板里面。', 'panel'],
  [['#UI-Theme-Block'], '主题设置区域', '设置面板里选择主题、颜色的区域。', '用户设置面板中上部。', 'panel'],
  [['#themes'], '主题选择下拉框', '设置面板里选择 UI 主题的下拉框。', '主题设置区域。', 'input'],
  [['#CustomCSS-block'], '自定义 CSS 区域', '酒馆自带的“自定义 CSS”设置区域。', '用户设置面板里。', 'panel'],
  [['#customCSS'], '酒馆自定义 CSS 编辑框', '酒馆原生设置里的自定义 CSS 文本框（本插件预览不会改它）。', '用户设置 → 自定义 CSS 区域。', 'input'],
  [['#extensions_settings'], '扩展设置面板', '扩展设置所在的面板。', '用户设置面板里的扩展区域。', 'panel'],
  [['#extensions_settings2'], '扩展设置面板 2', '部分扩展设置所在的第二块区域。', '扩展设置面板下面。', 'panel'],
  [['#backgrounds-button'], '背景管理入口', '顶栏上打开背景图库的按钮。', '顶栏上打开背景图库的按钮，通常在顶栏右侧。', 'topbar'],
  [['#Backgrounds'], '背景管理面板', '背景图库、全局背景和聊天背景的管理面板。', '点顶栏背景图标后滑出的面板。', 'panel'],
  [['.bg_example'], '单张背景缩略图', '背景图库里每一张背景的小卡片。', '背景管理面板的列表里。', 'media', [
    ['border-radius', '12px', '缩略图圆角'],
    ['border', '1px solid rgba(255, 255, 255, 0.14)', '细边'],
    ['box-shadow', '0 6px 16px rgba(0, 0, 0, 0.3)', '投影'],
    ['max-width', '100%', '不超过容器宽度'],
    ['object-fit', 'cover', '铺满不变形'],
  ]],
  [['.bg_example_img'], '背景缩略图图片', '背景图库缩略图里的图片本身。', '背景卡片里面。', 'media'],
  [['#select_chat_popup'], '聊天文件管理窗口', '管理历史聊天、导入导出聊天的弹窗。', '点菜单里的“管理聊天文件”后出现。', 'popup'],
  [['.select_chat_block'], '历史聊天条目', '聊天文件管理列表里的每一条聊天。', '聊天文件管理窗口列表。', 'panel', [
    ['background', 'rgba(255, 255, 255, 0.04)', '条目底色'],
    ['border', '1px solid rgba(255, 255, 255, 0.1)', '细边'],
    ['border-radius', '10px', '圆角'],
    ['box-shadow', 'none', '无投影'],
    ['color', '#f2eee6', '文字颜色'],
  ]],
  [['#qr--settings'], '快捷回复设置面板', '快捷回复扩展的设置面板。', '扩展设置里的快捷回复区域。', 'panel'],
  [['#qr--modalEditor'], '快捷回复编辑弹窗', '编辑单条快捷回复的弹窗。', '快捷回复设置里点编辑后弹出。', 'popup'],
  [['.qr--button'], '快捷回复按钮', '聊天输入栏上方那排一键发送的快捷按钮。', '聊天输入栏上方或聊天区底部。', 'qr'],
  [['.qr--buttons'], '快捷回复按钮组', '包着一排快捷回复按钮的容器。', '输入栏上方。', 'qr', [
    ['background', 'transparent', '容器透明'],
    ['border', 'none', '无边框'],
    ['border-radius', '12px', '圆角'],
    ['color', '#f4e3b2', '默认文字颜色'],
    ['box-shadow', 'none', '无投影'],
  ]],
  [['.qr--button-label'], '快捷回复按钮文字', '快捷回复按钮上显示的文字。', '每个快捷回复按钮里面。', 'qr', [
    ['color', '#f4e3b2', '按钮文字颜色'],
    ['font-family', 'inherit', '字体跟随页面'],
    ['font-size', '13px', '字号'],
    ['letter-spacing', '0.01em', '字间距'],
    ['text-shadow', 'none', '不要阴影'],
  ]],
  [['#floatingPrompt'], '作者注释浮动窗口', '作者注释（Author Note）浮动小窗。', '聊天区角落，可拖动。', 'popup'],
  [['#extension_floating_prompt'], '当前聊天作者注释输入框', '作者注释浮动窗里的正文输入框。', '作者注释浮动窗里面。', 'input'],

  // 通用控件
  [['.text_pole'], '通用文本输入框', '酒馆里大量设置项共用的输入框样式。', '几乎每个设置面板里都有。', 'control'],
  [['.textarea_compact'], '紧凑多行输入框', '高度较小、用于简短内容的多行输入框。', '设置面板或扩展设置里。', 'control', [
    ['background', 'rgba(255, 255, 255, 0.06)', '输入框底色'],
    ['border', '1px solid rgba(255, 255, 255, 0.16)', '细边框'],
    ['border-radius', '10px', '圆角'],
    ['color', '#f2eee6', '文字颜色'],
    ['box-shadow', 'inset 0 1px 3px rgba(0, 0, 0, 0.25)', '内阴影'],
  ]],
  [['.menu_button'], '通用菜单按钮', '面板里最常见的方形/圆角按钮。', '设置面板、弹窗、扩展设置里。', 'button'],
  [['.menu_button_icon'], '带图标按钮', '左边带小图标的通用按钮。', '设置面板、工具条里。', 'button', [
    ['background', 'rgba(255, 255, 255, 0.06)', '按钮底色'],
    ['border', '1px solid rgba(255, 255, 255, 0.14)', '细边'],
    ['border-radius', '10px', '圆角'],
    ['color', '#f2eee6', '图标和文字颜色'],
    ['box-shadow', '0 2px 8px rgba(0, 0, 0, 0.2)', '轻微投影'],
  ]],
  [['.checkbox_label'], '复选框外层标签', '复选框和它右边说明文字组成的一行。', '设置面板里的勾选项。', 'control', [
    ['background', 'rgba(255, 255, 255, 0.03)', '整行淡底'],
    ['border', '1px solid rgba(255, 255, 255, 0.08)', '细边'],
    ['border-radius', '8px', '圆角'],
    ['color', '#f2eee6', '文字颜色'],
    ['box-shadow', 'none', '无投影'],
  ]],
  [['.inline-drawer-header'], '内部折叠标题栏', '设置面板里可折叠小节的标题行。', '世界书、设置面板里的折叠区顶部。', 'panel', [
    ['background', 'rgba(255, 255, 255, 0.04)', '标题栏底色'],
    ['border', '1px solid rgba(255, 255, 255, 0.1)', '细边'],
    ['border-radius', '10px', '圆角'],
    ['color', '#f4e3b2', '标题文字颜色'],
    ['box-shadow', 'none', '无投影'],
  ]],
  [['.inline-drawer-content'], '内部折叠展开内容', '折叠区展开后里面的内容区域。', '折叠标题栏下面。', 'panel', [
    ['background', 'rgba(0, 0, 0, 0.18)', '展开区底色'],
    ['border', '1px solid rgba(255, 255, 255, 0.08)', '细边'],
    ['border-radius', '10px', '圆角'],
    ['box-shadow', 'none', '无投影'],
    ['color', '#f2eee6', '文字颜色'],
  ]],
  [['.standoutHeader'], '强调标题', '设置面板里比较醒目的分组标题。', '设置面板各分组顶部。', 'text', [
    ['color', '#f4e3b2', '标题颜色'],
    ['font-family', 'inherit', '字体跟随页面'],
    ['font-size', '15px', '字号'],
    ['font-weight', '700', '加粗'],
    ['text-shadow', 'none', '不要阴影'],
  ]],
  [['.toggle-description'], '设置说明小字', '开关或设置项下面的小号说明文字。', '设置项下面。', 'text', [
    ['color', 'rgba(242, 238, 230, 0.6)', '说明文字颜色淡一点'],
    ['font-family', 'inherit', '字体跟随页面'],
    ['font-size', '12px', '字号'],
    ['letter-spacing', '0', '不拉开'],
    ['text-shadow', 'none', '不要阴影'],
  ]],
  [['.text_muted'], '弱化文字', '用来表示次要信息的小字。', '设置项说明、时间等地方。', 'text', [
    ['color', 'rgba(242, 238, 230, 0.55)', '弱化文字颜色'],
    ['font-family', 'inherit', '字体跟随页面'],
    ['font-size', '12px', '字号'],
    ['letter-spacing', '0', '不拉开'],
    ['text-shadow', 'none', '不要阴影'],
  ]],
  [['.red_button'], '危险操作红色按钮', '删除、清空这类危险操作的按钮。', '设置面板、弹窗里。', 'button', [
    ['background', 'rgba(127, 29, 29, 0.9)', '深红底'],
    ['border', '1px solid rgba(248, 113, 113, 0.55)', '浅红边'],
    ['border-radius', '10px', '圆角'],
    ['color', '#fee2e2', '文字颜色'],
    ['box-shadow', '0 4px 12px rgba(0, 0, 0, 0.3)', '投影'],
  ]],
  [['.popup-input'], '弹窗输入框', '弹窗里用来输入文字的小输入框。', '弹窗内容区里。', 'input'],
  [['.select2-container'], '增强选择器外层', '带搜索的下拉选择框外层。', '设置面板里的下拉选择项。', 'control'],
  [['.select2-dropdown'], '增强选择器展开列表', '下拉选择框点开后弹出的选项面板。', '下拉框下方。', 'popup', [
    ['background', '#181822', '下拉面板底色'],
    ['border', '1px solid rgba(255, 255, 255, 0.16)', '细边'],
    ['border-radius', '10px', '圆角'],
    ['box-shadow', '0 14px 32px rgba(0, 0, 0, 0.45)', '投影'],
    ['color', '#f2eee6', '文字颜色'],
  ]],
  [['.select2-results__option'], '下拉选项', '下拉列表里的每一个选项。', '展开的下拉列表里。', 'control', [
    ['background', 'transparent', '选项默认透明'],
    ['border', '1px solid transparent', '默认无边框'],
    ['border-radius', '8px', '圆角'],
    ['color', '#f2eee6', '文字颜色'],
    ['box-shadow', 'none', '无投影'],
  ]],
  [['.neo-range-slider'], '参数滑动条', '温度、长度等参数用的滑动条。', 'AI 参数面板里。', 'control', [
    ['background', 'rgba(255, 255, 255, 0.12)', '滑轨底色'],
    ['border', 'none', '无边框'],
    ['border-radius', '999px', '滑轨圆角'],
    ['color', '#e8c27a', '滑块主色'],
    ['box-shadow', 'none', '无投影'],
  ]],
  [['.neo-range-input'], '参数数字输入框', '滑动条旁边的数字框。', 'AI 参数面板的滑动条旁边。', 'input'],
  [['#settingsSearch'], '设置搜索框', '用户设置面板顶部搜索设置的输入框。', '设置面板顶部。', 'input'],
  [['.flex-container'], '弹性布局容器', '很多面板里用来横排/竖排控件的通用容器。', '设置面板、扩展设置里。', 'control', [
    ['background', 'transparent', '容器透明'],
    ['border', 'none', '无边框'],
    ['border-radius', '10px', '圆角'],
    ['color', '#f2eee6', '文字颜色'],
    ['box-shadow', 'none', '无投影'],
  ]],

  // 正则扩展
  [['#regex_container'], '正则扩展设置面板', '正则（Regex）扩展在扩展设置里的整个管理面板。', '顶栏扩展图标 → 扩展设置 → 正则（Regex）。', 'panel', [
    ['background', 'rgba(20, 20, 30, 0.9)', '面板底色'],
    ['border', '1px solid rgba(232, 194, 122, 0.3)', '金色细边'],
    ['border-radius', '14px', '面板圆角'],
    ['color', '#f2eee6', '面板文字颜色'],
    ['padding', '12px', '面板内边距'],
  ]],
  [['.regex_editor'], '正则编辑区', '新建或编辑一条正则时，填查找和替换内容的那块区域。', '正则面板里点新建或编辑后出现。', 'panel', [
    ['background', 'rgba(255, 255, 255, 0.04)', '编辑区底色'],
    ['border', '1px solid rgba(255, 255, 255, 0.14)', '细边框'],
    ['border-radius', '12px', '圆角'],
    ['color', '#f2eee6', '文字颜色'],
    ['padding', '10px', '内边距'],
  ]],
  [['.regex-script-label'], '正则列表的一行', '正则面板里每一条已保存正则的整行外框。', '正则面板的正则列表里。', 'panel', [
    ['background', 'rgba(255, 255, 255, 0.05)', '每行底色'],
    ['border', '1px solid rgba(255, 255, 255, 0.1)', '行边框'],
    ['border-radius', '10px', '行圆角'],
    ['color', '#f2eee6', '文字颜色'],
    ['padding', '8px 10px', '行内边距'],
  ]],
  // 滚动条与手机适配
  [['*::-webkit-scrollbar'], '所有滚动条轨道', '整个酒馆里所有滚动条的轨道（底槽）。', '聊天区、抽屉、世界书列表等能滚动的地方。', 'scrollbar'],
  [['*::-webkit-scrollbar-thumb'], '所有滚动条滑块', '滚动条上能拖动的那一段。', '所有能滚动区域的右侧或底部。', 'scrollbar', [
    ['background', 'rgba(232, 194, 122, 0.55)', '滑块颜色'],
    ['border', '2px solid transparent', '给滑块留一点边'],
    ['border-radius', '999px', '滑块圆角'],
    ['background-clip', 'content-box', '让边框透明不占颜色'],
    ['min-height', '36px', '滑块最短长度'],
  ]],
  [['.mobile'], '手机小屏布局容器', '手机宽度下酒馆使用的布局容器。', '把预览切到“手机”尺寸后出现。', 'mobile'],
  [['.mobile-only-menu-toggle'], '手机专用菜单开关', '只在手机上出现的菜单开关按钮。', '手机预览的顶栏/边缘。', 'mobile', [
    ['background', 'rgba(20, 20, 28, 0.9)', '开关底色'],
    ['border', '1px solid rgba(232, 194, 122, 0.4)', '金色细边'],
    ['border-radius', '12px', '圆角'],
    ['color', '#f4e3b2', '图标颜色'],
    ['box-shadow', '0 4px 12px rgba(0, 0, 0, 0.3)', '投影'],
  ]],
  [['.mobile-menu-open'], '手机菜单展开状态', '手机菜单打开时加在页面上的状态类。', '手机预览里点开菜单时。', 'mobile'],
];

export const NEWBIE_CARDS = CARD_DEFS.map(([selectors, name, what, where, category, decls, pitfalls]) => buildCard(selectors, name, what, where, category, decls, pitfalls));

export const NEWBIE_CARD_COUNT = NEWBIE_CARDS.length;

export const NEWBIE_CARD_BY_KEY = new Map(NEWBIE_CARDS.map((card) => [card.key, card]));

export const NEWBIE_CARD_BY_SELECTOR = new Map();
for (const card of NEWBIE_CARDS) {
  for (const selector of card.selectors) NEWBIE_CARD_BY_SELECTOR.set(selector, card);
}

export function glossaryForProperty(property) {
  const key = String(property || '').trim();
  return PROPERTY_GLOSSARY[key] || '';
}

export function newbieCardForSelector(selector) {
  const raw = String(selector || '').trim();
  if (!raw) return null;
  if (NEWBIE_CARD_BY_SELECTOR.has(raw)) return NEWBIE_CARD_BY_SELECTOR.get(raw);
  // 去掉祖先组合再试一次：例如 #chat .mes .mes_text 也能命中 .mes_text
  const parts = raw.split(/\s+/).filter(Boolean);
  for (let index = 1; index < parts.length; index += 1) {
    const tail = parts.slice(index).join(' ');
    if (NEWBIE_CARD_BY_SELECTOR.has(tail)) return NEWBIE_CARD_BY_SELECTOR.get(tail);
  }
  return null;
}

export function newbieCardByKey(key) {
  return NEWBIE_CARD_BY_KEY.get(String(key || '').trim()) || null;
}

// 对没有手写卡片的整理类名或官方源码候选，生成一张“通用卡片”，仍给出 3~5 个属性、完整 CSS 与效果。
export function genericCardForTarget(target) {
  if (!target || !target.selector) return null;
  const isOfficial = target.source === 'official-source';
  const selector = target.selector;
  const plain = target.plain || target.label || selector;
  const name = plain.replace(/^推测：/, '');
  const category = categoryForSelector(selector);
  const decls = DEFAULT_DECLS[category] || DEFAULT_DECLS.control;
  const effects = CATEGORY_EFFECTS[category] ? CATEGORY_EFFECTS[category](selector) : CATEGORY_EFFECTS.control(selector);
  const breakdown = Array.isArray(target.wordBreakdown) && target.wordBreakdown.length ? target.wordBreakdown : wordBreakdown(selector);
  const wordText = breakdown.map((row) => `${row.word} = ${row.meaning}`).join('，');
  const pageLocation = target.pageLocation || '来源文件没有记录';
  const scopeNote = SCOPE_NOTES[category] || SCOPE_NOTES.control;
  const what = isOfficial
    ? `官方源码里扫到的区域：${name}${target.guess ? '（推测，不一定准）' : ''}。逐词拆开看：${wordText || '没有可拆的英文词'}。${target.guessedUse || `推测用途：这是官方源码静态扫描里的候选，大概和“${name}”有关。`} 它大概长在：${pageLocation}。想确认实际位置，点“在预览里高亮”看被框出来的那块。生效范围：${scopeNote}`
    : `整理列表里的区域：${name}。逐词拆开看：${wordText || '没有可拆的英文词'}；按分组“${target.group || '未分组'}”可以找到同类区域。生效范围：${scopeNote}`;
  const where = isOfficial
    ? `${pageLocation}。先在真实预览里打开对应面板或点选确认，再加入项目。`
    : `真实预览里对应的位置；分组：${target.group || '未分组'}。`;
  const css = buildCss([selector], name, decls);
  const lines = css.split('\n');
  let imageLine = lines.findIndex((line) => /^\s*(background|background-color|background-image)\s*:/.test(line));
  if (imageLine < 0) imageLine = 2;
  return {
    key: selector,
    selectors: [selector],
    name,
    what,
    scopeNote,
    where,
    category,
    props: decls.map(([property, value, comment]) => ({ property, value, effect: comment })),
    css,
    imageLine: imageLine + 1,
    imageHint: buildImageHint(css, name),
    effects,
    pitfalls: isOfficial
      ? ['官方源码里有这个类名，不代表当前页面真的用到了；先在真实预览里点一下确认。', ...DEFAULT_PITFALLS.slice(0, 3)]
      : DEFAULT_PITFALLS,
    glossary: decls.map(([prop]) => ({ property: prop, plain: PROPERTY_GLOSSARY[prop] || '改变外观的属性。' })),
    guess: Boolean(target.guess),
    sourceFiles: target.sourceFiles || [],
    pageLocation: target.pageLocation || '',
    wordBreakdown: breakdown,
    guessedUse: target.guessedUse || '',
  };
}

export function newbieCardForTarget(target) {
  if (!target || !target.selector) return null;
  const hand = newbieCardForSelector(target.selector);
  if (hand) return { ...hand, guess: false, sourceFiles: target.sourceFiles || [], pageLocation: target.pageLocation || '' };
  return genericCardForTarget(target);
}

export { buildCss };
