# 整站美化工作台版本说明 · 0.4.0-local.17

## 结论

这一版回应了“纯新手只看插件就能知道「这个区域能改成什么样、图从哪来、怎么写出来」”的反馈，并在隔离官方 SillyTavern 宿主上把回归扩到 **228 项全部通过**（0 失败、0 页面报错、0 `undefined`），截图 31 张：

1. 新手类名不够细 → 为 147 个高频区域写了“新手卡片”：是什么、长在页面哪里、最常改的 3～5 个属性各会变成什么效果、带逐行注释的完整 CSS、“换成自己的图”改哪一行、常见翻车和术语大白话；没有手写卡片的官方候选自动套用通用卡片。
2. 官方源码候选只有“样式类：.xxx” → 用 1,138 个英文词根 + 短语覆盖把 9,880 个候选翻成中文白话；没把握的标“推测：…”，并附来源文件和页面位置。
3. 不会找图、不会做效果 → 教程扩到 11 章，新增“图源与引图”（11 个术语、4 步、10 段完整示例）和“效果教程”（14 个术语，逐项一句话原理 + 可复制代码 + 在哪试）。
4. 不会创作 → 新增 14 套抄作业模板，套用前可看代码/复制，一键追加到现有 CSS 末尾、不覆盖旧代码，并立刻在真实预览里生效。
5. 说明弹窗不够用 → 每个区域弹窗新增“能改成什么样”（3～5 个效果，各带可复制代码）、“图怎么换”（指出第几行）、“常见翻车”（至少 3 条）和“术语大白话”，全部可复制。
6. 聊天教学 → 本地教学助手和 AI 的系统提示都改为“先给模板再教改”：先给完整可复制 CSS，再逐行白话、换图改哪行、去哪看效果；AI 参考类名仍可点“说明”“发到代码区”。

AI 许愿仍是默认主入口，同源真实整页预览、本地 CSS / JS 文件流程、手写代码、不写入或修改 `#customCSS` 等约束全部保留并继续通过回归。

改动前的完整备份保存在 `sillytavern-collage-styler-backups/pre-newbie-guide-20261227-1638.tar.gz`，SHA-256：`cd14d8efee6f87ea2952c2e22e813d37bb07b703757a3183fdb288c59a303723`。

## 逐项实现

1. **新手卡片（新增）。** `newbie-cards.js` 手写 147 张卡片，覆盖顶栏、左右抽屉、每条消息、气泡正文、头像、输入栏、发送按钮、背景、弹窗、滚动条、世界书、角色卡、设置面板、正则、快捷回复、小手机相关等。每张卡包含 `what`（是什么）、`where`（长在哪）、`props`（3～5 个最常改属性及效果）、`css`（带逐行注释的完整 CSS）、`imageLine` / `imageHint`（换图改第几行、图从哪来）、`effects`（3～5 个可做效果）、`pitfalls`（至少 3 条常见翻车）、`glossary`（术语大白话）。另外为 `.mes`、`.avatar` 等常见写法加了别名匹配；正则、角色列表容器等也补了卡片。没有单独卡片的官方候选走 `genericCardForTarget`，照样生成完整代码、换图行和翻车提醒。
2. **官方源码类名白话翻译（新增）。** `target-translate.js` 内置 1,138 个英文词根（覆盖 mes / avatar / drawer / top-bar / send / textarea / button / input / select / panel / popup / character / world / tag / swipe / typing / token / scroll / theme / settings 等），再加短语覆盖、选择器覆盖和“来源文件 → 页面位置”映射。`target-index.js` 为 9,880 个官方候选补上 `label` / `plain` / `guess` / `pageLocation` / `sourceFiles` / `translatedWords` / `unknownWords`；没把握的 `label` 以“推测：”开头，弹窗和列表都显示来源文件与页面位置，不假装确定。整理目标从 575 项增到 583 项，总目录 10,463 项。
3. **目录筛选与中文搜英文（新增）。** 目录可按“全部 / 当前页可见 / 已整理 / 官方源码”筛选；“当前页可见”只列当前预览里真的查得到的元素。搜索会匹配中文白话名、英文选择器和翻译词根，例如搜“消息正文”能找到 `#chat .mes .mes_text`，搜“actionable”能看到官方候选及“推测：…”标签。
4. **图源与引图教程（新增第 4 章）。** 讲清本地图片导入作品（导出内嵌 `data:image`）、图床 / 图链 `https` 直链（怎么找、要公开、不要 `blob:` 或本地路径）、CSS 里 `url()` 的写法；再讲 `background-size`（cover / contain / auto / 固定宽度）、`background-position`、`background-repeat`、多层背景（渐变 + 图）、`::before` / `::after` 放装饰图、头像框 `border-image` 与叠加图、渐变蒙版压暗、透明度和混合模式。全章 11 个术语、4 步、10 段完整可复制 CSS，每段标出“换图改这一行”。
5. **效果教程（新增第 6 章）。** 用“一句话原理 + 可复制代码 + 在哪试”讲 14 种效果：圆角、胶囊、圆形头像、毛玻璃（`backdrop-filter` + 半透明底 + 细边框）、渐变文字、发光描边、阴影层次、纸质 / 金属 / 霓虹 / 玻璃材质、渐变 / 图片描边、纹理平铺、滚动条改细、隐藏元素、改字体（全局字体变量、`@font-face`、图源字体）、布局微调（边距、定位、层级）。教程共 11 章，手机全屏可滚动。
6. **抄作业模板库（新增 14 套）。** `newbie-templates.js` 提供毛玻璃气泡、黑金描边顶栏、暗夜霓虹、纸张手账、极简黑白、圆角胶囊输入栏、渐变文字标题、圆形发光头像、半透明侧边抽屉、细滚动条、图片背景压暗、图片装饰角、金色头像框、磨砂设置面板。每套写明适用区域、预览效果和会追加的代码；套用前可展开“先看代码”或复制；`appendTemplateToCss` 把模板接在现有 CSS 后面（`existing + 空行 + 模板`），不覆盖旧代码，随后立即写入作品并刷新真实预览。
7. **说明弹窗升级（已改）。** 统一弹窗新增：“长在哪”“页面位置”“来源文件”“推测”徽标；“能改成什么样”列 3～5 个效果，每个都带完整 CSS 和“复制这段代码”；“图怎么换”写明“换图改第 N 行”和图片来源，并给整张卡片的带注释 CSS；“常见翻车”列至少 3 条；“术语大白话”把白话和官方术语一起显示，点一下整条复制。每个复制按钮都走真实剪贴板并显示“已复制”。
8. **聊天教学改为“先给模板再教改”（已改）。** 本地教学助手 `localTeachReply` 对“我想把聊天背景换成一张图但不会”这类问题，直接返回 `#bg1` 的完整背景图 CSS、逐行白话、换图改第 3 行、去哪看效果和步骤；AI 的 `systemPrompt` 也要求先给完整模板再教改，并返回 `template` / `imageLine` / `imageHint` / `previewWhere` 字段。聊天里的模板支持“复制这段 CSS”“追加到代码区并预览”（不覆盖旧代码）、“换图改哪行”“去哪看效果”；参考类名仍可点“说明”“发到代码区”。
9. **复制与导入（已核实非假功能）。** 官方宿主实测逐字比对：说明弹窗效果代码、带注释完整 CSS、教程示例代码、图源章示例代码、模板代码、AI 模板、本地教学模板、目录筛选后的模板追加结果；模板一键追加后预览 `.mes_text` 的计算样式真的从透明变为 `rgba(24, 24, 32, 0.55)`、圆角 18px、出现投影，注入样式含 `backdrop-filter`。

## 改动文件（相对 local.16）

- `target-translate.js`（新增）：1,138 个英文词根、短语 / 选择器覆盖、`translateSelector`、`pageLocationForFiles`、`translateOfficialTarget`。
- `newbie-cards.js`（新增）：147 张新手卡片、通用兜底卡片、`PROPERTY_GLOSSARY`、`describe` 用的效果 / 换图 / 翻车 / 术语字段、`newbieCardForTarget`。
- `newbie-templates.js`（新增）：14 套模板、`templateById`、`appendTemplateToCss`。
- `target-index.js`：官方候选补白话翻译、来源文件、页面位置与推测标记；导出 `TARGETS` / `TARGET_COUNT` / `CURATED_TARGETS_LIST` / `OFFICIAL_TARGETS_LIST`。
- `targets.js`：整理目标增到 583 项；`#send_form` 标签改为“输入栏整条表单（输入框 + 左右按钮）”。
- `beauty-guide.js`：教程扩到 11 章（新增 `images`、`effects` 章），`describeTarget` 返回新手卡片字段，`searchTargets` 支持中文搜英文，`localTeachReply` 先给模板再教改。
- `visual-editor.js`：模板库弹窗、说明弹窗新板块、目录四档筛选、聊天模板代码块与“追加到代码区并预览”、AI 系统提示与草稿校验支持 `template` / `imageLine` / `imageHint` / `previewWhere`。
- `style.css`：模板库、新手卡片、效果列表、推测徽标、来源行、手机模板库全屏等样式。
- `tools/visual-editor-newbie-cards.test.mjs`（新增）：10 项测试，覆盖 100+ 卡片字段完整、词根覆盖、官方翻译推测标记与来源、中文搜英文、模板追加不覆盖、说明弹窗字段、AI 草稿校验与前端接线。
- `tools/visual-editor-code-first.test.mjs`：版本断言改为 `.17`。
- `manifest.json`：版本升到 `0.4.0-local.17`。
- `README.md`、`REVIEW.md`：更新为 local.17 的说明、数量与测试结果。

## 测试命令与结果

| 命令 | 结果 |
| --- | --- |
| `node --check`（全部改动 JS 文件） | 通过 |
| `node --test tools/*.test.mjs` | **54 项通过**，0 失败（原有 44 项 + 新增 10 项） |
| `node tools/css-tools.test.mjs` | 8 项通过，0 失败 |
| `python3 run_official_host_review.py`（隔离官方 SillyTavern 1.20.1 / 591f1eb，127.0.0.1:8769） | **228 项通过**，0 失败，`pageerror` / console error 为 0，模拟 AI 端点收到 2 次请求 |

## 官方 SillyTavern 宿主验证

候选 `0.4.0-local.17` 已在隔离官方 SillyTavern `1.20.1 release / 591f1eb` 实际装载。机器报告与可重跑脚本分别在 [official-host-regression.json](../official-host-review-artifacts-0.4.0-local.17/official-host-regression.json) 与 [run_official_host_review.py](../official-host-review-artifacts-0.4.0-local.17/run_official_host_review.py)。

本轮新增 / 更新的实测结果：

- **新手卡片与说明弹窗：** 官方推测候选 `.tag.actionable.clearAllFilters` 的说明弹窗明确标“推测”，给出“长在哪”、页面位置（标签样式）、来源文件（`css/tags.css` / `scripts/tags.js`）、5 个效果、换图第 3 行、4 条常见翻车、5 条术语大白话；效果代码与整张卡片 CSS 复制逐字一致，无 `undefined`。
- **目录筛选与搜索：** 搜“消息正文”命中 `#chat .mes .mes_text`；“官方源码”筛选只列源码候选并显示来源文件与页面位置；搜“actionable”出现“推测：…”行；筛选与搜索在桌面和手机均可用。
- **图源与效果教程：** 11 章导航；图源章含 `data:image`、`https://`、`url(`、`background-size`、`::before`、`mix-blend-mode`、`blob:`，至少 8 段可复制示例，首段复制逐字一致并含“换图改这一行”；效果章 14 个术语，含 `backdrop-filter`、`border-image`、`repeating-linear-gradient`、`@font-face`，有“原理”和“在哪试”。
- **模板库：** 至少 12 套（实际 14 套）；毛玻璃气泡卡写明适用区域与预览效果，“先看代码”默认折叠、展开可见完整 CSS、复制逐字一致；一键追加后编辑器内容以用户原代码开头并包含模板、已保存到作品；预览 `.mes_text` 背景从透明变为 `rgba(24, 24, 32, 0.55)`、圆角 18px、出现投影，注入样式含 `backdrop-filter`。
- **本地背景教学：** 清空 AI 配置后问“我想把聊天背景换成一张图但不会”，本地教学助手给出 `#bg1` 完整 CSS、逐行注释、换图改第 3 行、`https://` 提示、去哪看效果和 3 条步骤；“复制这段 CSS”逐字一致；“追加到代码区并预览”接在已有代码后不覆盖。
- **AI 教学模板：** 本地模拟 AI 返回带注释模板、`imageLine`、`imageHint`、`previewWhere`、3 条步骤和 `.mes_text` 参考类名；聊天里显示完整模板、换图第 3 行、去哪看效果，复制逐字一致；接受草稿前官方 `#customCSS` 哨兵未变。
- **手机布局：** 手机模板库全屏展开（390×844 视口内）、模板卡齐全、可纵向滚动无横向溢出；目录行、说明弹窗、教程弹窗继续无溢出。
- **回归基线：** 默认“AI 许愿”入口、本地模拟 API 上下文与隐私、草稿接受 / 丢弃 / 去代码页、原生抽屉 / 世界书 / 扩展页、跨源恢复与外链拦截、专注预览不重载、平板与手机布局、`#customCSS` 哨兵全程未变、退出后预览节点清理干净。

### 官方宿主截图

- [01 · 桌面默认进入“AI 许愿”聊天主入口（左下角只有折叠的“预览工具”开关）](../official-host-review-artifacts-0.4.0-local.17/screenshots/01-default-wish-chat-entry.png)
- [02 · 在预览里点原生顶栏图标打开角色管理抽屉](../official-host-review-artifacts-0.4.0-local.17/screenshots/02-preview-native-character-drawer.png)
- [03 · 切到代码页手写 CSS 后预览里刚打开的角色抽屉即时变色](../official-host-review-artifacts-0.4.0-local.17/screenshots/03-preview-css-applies-on-native-drawer.png)
- [04 · 在预览里打开原生世界书面板](../official-host-review-artifacts-0.4.0-local.17/screenshots/04-preview-native-world-info.png)
- [05 · 在预览里切到原生扩展设置页](../official-host-review-artifacts-0.4.0-local.17/screenshots/05-preview-native-extensions-page.png)
- [06 · 在预览里点选真实聊天消息](../official-host-review-artifacts-0.4.0-local.17/screenshots/06-preview-pick-real-element.png)
- [07 · 许愿后草稿卡片与聊天留在许愿页，CSS 草稿临时作用在预览页面](../official-host-review-artifacts-0.4.0-local.17/screenshots/07-preview-ai-wish-draft.png)
- [07b · 点“去代码页检查”后草稿就在可编辑代码区](../official-host-review-artifacts-0.4.0-local.17/screenshots/07b-code-page-ai-draft.png)
- [08 · 整页专注预览（同一份真实酒馆页面放大到全窗口）](../official-host-review-artifacts-0.4.0-local.17/screenshots/08-focus-preview-full-page.png)
- [09 · 平板布局：真实预览 + 右侧 AI 许愿抽屉](../official-host-review-artifacts-0.4.0-local.17/screenshots/09-tablet-wish-chat-live-preview.png)
- [10 · 手机全屏真实预览页（390×844 逻辑视口）](../official-host-review-artifacts-0.4.0-local.17/screenshots/10-mobile-real-tavern-preview.png)
- [11 · 手机进入工作台默认落在 AI 许愿聊天页](../official-host-review-artifacts-0.4.0-local.17/screenshots/11-mobile-wish-chat.png)
- [12 · 桌面窗口选“手机”预览设备：预览变 390 宽，工作台仍是桌面三栏](../official-host-review-artifacts-0.4.0-local.17/screenshots/12-desktop-mobile-device-preview.png)
- [13 · 预览被导航到跨域页面后的恢复提示与自动展开的重载面板](../official-host-review-artifacts-0.4.0-local.17/screenshots/13-preview-lost-recovery.png)
- [14 · 未配置 AI 时的本地教学助手回复（步骤 + 参考类名）](../official-host-review-artifacts-0.4.0-local.17/screenshots/14-local-teaching-reply.png)
- [15 · 预览点选后“类名发到代码区”：在现有 CSS 后追加空规则](../official-host-review-artifacts-0.4.0-local.17/screenshots/15-pick-sent-to-code.png)
- [16 · 区域“说明”详细弹窗（白话、术语、参考代码、来源与预览命中）](../official-host-review-artifacts-0.4.0-local.17/screenshots/16-target-info-modal.png)
- [17 · 11 章新手教程弹窗（章节导航、示例代码可复制）](../official-host-review-artifacts-0.4.0-local.17/screenshots/17-guide-modal.png)
- [17b · 第 6 章“效果教程”：14 种效果的一句话原理与可复制代码](../official-host-review-artifacts-0.4.0-local.17/screenshots/17b-guide-effects.png)
- [18 · 配方卡（毛玻璃 / 噪点 / 圆角 / 悬浮投影 / 边距）与 `:root` 全局变量](../official-host-review-artifacts-0.4.0-local.17/screenshots/18-recipe-and-root-vars.png)
- [19 · 手机全屏新手教程弹窗](../official-host-review-artifacts-0.4.0-local.17/screenshots/19-mobile-guide-modal.png)
- [20 · 手机“选区域”列表：白话名 + 换行选择器，不再截断](../official-host-review-artifacts-0.4.0-local.17/screenshots/20-mobile-target-list.png)
- [21 · 手机全屏“说明”弹窗](../official-host-review-artifacts-0.4.0-local.17/screenshots/21-mobile-target-info-modal.png)
- [22 · 手机配方卡与全局变量卡](../official-host-review-artifacts-0.4.0-local.17/screenshots/22-mobile-recipe-and-vars.png)
- [23 · 手机展开“预览工具”面板后的尺寸与“重新载入预览”](../official-host-review-artifacts-0.4.0-local.17/screenshots/23-mobile-quick-expanded.png)
- [24 · 官方源码推测类名的说明弹窗（推测标记、来源文件、页面位置、能改成什么样、图怎么换、常见翻车）](../official-host-review-artifacts-0.4.0-local.17/screenshots/24-official-guess-info-modal.png)
- [25 · 目录按“当前页可见”筛选 + 中文搜英文类名](../official-host-review-artifacts-0.4.0-local.17/screenshots/25-catalog-visible-filter.png)
- [26 · 抄作业模板库（14 套模板，套用前可展开看代码、复制）](../official-host-review-artifacts-0.4.0-local.17/screenshots/26-templates-modal.png)
- [27 · 模板“毛玻璃气泡”一键追加后真实预览里的聊天气泡变了样](../official-host-review-artifacts-0.4.0-local.17/screenshots/27-template-applied-preview.png)
- [28 · 本地教学助手回答“聊天背景换成一张图但不会”（完整模板 + 换图行 + 步骤）](../official-host-review-artifacts-0.4.0-local.17/screenshots/28-local-bg-teaching.png)
- [29 · 手机全屏抄作业模板库（可纵向滚动、无横向溢出）](../official-host-review-artifacts-0.4.0-local.17/screenshots/29-mobile-templates-modal.png)

## 实测范围与边界

截图和交互来自隔离官方 SillyTavern 1.20.1 宿主里的同源真实预览页面，不是自制聊天样例。实测覆盖默认许愿入口、示例填入、本地教学（含背景换图）、AI 模板回复与参考类名、说明弹窗新板块与复制、11 章教程（图源 / 效果）、目录四档筛选与中文搜英文、官方推测翻译、模板库查看代码 / 复制 / 一键追加与预览计算样式、代码手写与本地导入导出、原生顶栏抽屉 / 世界书 / 扩展页、专注预览、设备切换、跨源离开与恢复、外链拦截、关闭在途请求、手机横滑与触摸排除；并未把酒馆全部面板逐页点遍，也不把 10,463 项目录当作已逐项实测。

- **预览实例边界：** 预览是同源独立实例，与主页面共享同一浏览器存储（账号、localStorage）；两边运行状态彼此独立，但在预览里做的原生操作（切换角色、发送消息等）会写入共享存储。
- **加载时间：** 预览是一份完整酒馆页面，首次加载约 3～6 秒；切换专注预览、切设备不重新加载。
- **AI 为本地模拟：** 请求由 Playwright 拦截为本机模拟 Chat Completions 响应，测试密钥是本机假值，未调用外部模型，不能据此判断真实服务的连通性、输出质量或费用。真实模型“带模板 / 换图行 / 步骤 / 参考类名”的回复只用构造样本在单测和模拟端点里验证，没有用真实模型实测。
- **翻译与卡片范围：** 官方候选的中文白话来自英文词根与来源路径的静态翻译，没把握的已标“推测：…”，不等于运行行为验证；新手卡片是手写的 147 个高频区域，其余官方候选使用通用卡片模板，不保证每个候选都有专属说明。
- **毛玻璃的验证方式：** 无头 Chromium 对 `backdrop-filter` 的计算值一律返回 `none`（连内联 `style.backdropFilter='blur(12px)'` 也一样），因此该项检查验证预览 iframe 里注入的规则文本包含 `backdrop-filter: blur(...)`，并单独验证模板的背景色、圆角、投影等计算值；不把无头浏览器的计算值当作真实渲染效果。
- **复制与权限：** 优先使用 `navigator.clipboard`，在无权限或非安全上下文下回退到 `execCommand('copy')`；官方宿主实测在授予剪贴板权限的本地 Chromium 中逐字比对通过，未在实体手机浏览器上逐一验证。
- **视口模拟：** 桌面 / 平板 / 手机均为隔离 Chromium 视口（手机为 390×844 + 触摸事件模拟），不是实体手机或第三方客户端实测。

## 审阅包内容

审阅 ZIP 包含完整源文件（含本说明与 README）、静态与行为测试、官方宿主回归脚本与 JSON 报告、三十一张真实页面截图，以及测试中导出的 CSS / JS 文件。可在 [official-host-review-artifacts-0.4.0-local.17](../official-host-review-artifacts-0.4.0-local.17/) 查看本地原始材料。
