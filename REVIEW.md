# 整站美化工作台版本说明 · 0.4.0-local.20

## 结论

这一版把“不知道这是什么、不知道怎么写”的新手路径补齐：全目录 10,463 项都有稳定可见的序号（`#001`–`#10463`），可按 `123`、`#123` 或 `序号123` 搜索，序号只用来找位置、不会写进 CSS；纠正了层级 / 父子容器的说明，明确 `:root` 就是 `<html>` 最外层、普通 CSS 花括号里只能写“属性: 值”、父子关系写在选择器里；真实预览工具条可按名称 / 类名 / 序号搜索并选中，点选面板显示序号 + 白话名 + 选择器，左栏卡片与预览面板都能把“当前这个目标”带给 AI 许愿；抄作业模板库重写为 25 套，每套有各自不同的“这套的特点”、方案 A / B 和“抄作业先自己找类名”的提示；左栏合并了重复标题。右侧“配方与属性”本轮没有调整结构，看到的问题仍列在下面。

隔离官方宿主回归 **374 项全部通过**（0 失败、0 页面报错），`node --test` **75 项全部通过**，CSS 工具测试 8 项全部通过，25 套模板逐套在官方 SillyTavern 1.20.1 真实页面读取 computed style 确认生效。

改动前的完整备份保存在 `sillytavern-collage-styler-backups/pre-local20-20261227-2330.tar.gz`，SHA-256：`60bf5abe3900d77c9b939a0c6ae2823c3e614bec73c484847f9c2aad03322470`；改动前远端提交为 `1abfc671a174bab4bc25898613ac595d47f6319a`。

## 本轮主要改动

1. **全目录稳定序号。** `target-index.js` 按现有目录顺序给 583 项整理目标和 9,880 项官方源码候选统一编号 1–10,463，显示为 `#001`–`#10463`（例如 `#123` 是 `#favorite_button` 收藏角色按钮，`#024` 是 `#chat .mes .mes_text` 消息正文）。序号出现在左栏目录行、项目已添加卡片、预览点选面板、说明弹窗和聊天参考类名上；`parseTargetSerial` 支持 `123`、`#123`、`序号123`。序号只用于界面标注、目录查找和 AI 指路，不写进生成的 CSS、复制的选择器、导出代码或模板，界面写明“序号只用来找位置，不会出现在代码里”。
2. **层级 / 父子容器说明纠错。** 修正了旧说明里容易误解的说法：`:root` 就是 `<html>`，是页面最外层；“父容器 / 子容器”说的是页面元素谁包着谁，不是 CSS 花括号能不能套。普通 CSS 规则的花括号 `{ }` 里只能写“属性: 值”，不能直接嵌套子选择器；父子 / 祖孙关系要写在选择器里（空格表示后代，`>` 表示直接子元素），`.a .b` 不等于 `.a { .b }`（后者是 Sass / Less 的嵌套写法，直接贴进酒馆 CSS 不生效）。说明弹窗“层级与优先级”会画从 `:root（就是 <html>，页面最外层）` 到 `#chat`、`.mes`、`.mes_text` 的缩进树并标出“← 当前规则改这里”，同时讲清权重、谁覆盖谁、`!important` 和建议写在哪一层；教程、小抄、模板注释、AI 提示词和 README 已同步。
3. **预览点选显示序号、预览搜索与“问 AI”。** 真实预览工具条新增“在预览里找位置：名称、类名或序号”搜索（例如输入 `#024` 找到“消息正文”），点结果就在预览里选中并高亮。点选面板和预览高亮框标签都带序号徽标 + 白话名 + 选择器，并说明“序号只用来找位置，不会写进 CSS”。左栏目录行、项目卡片、说明弹窗和点选面板都有“问 AI”入口：点击后切到 AI 许愿，把该目标的序号、白话名和选择器填进输入框 / 上下文；本地教学助手会优先回答指定序号或选择器对应的目标，并在参考类名前显示序号徽标，生成的 CSS 里不含序号。
4. **抄作业模板库重写为 25 套。** 每套卡片显著显示各自不同的“这套的特点”，代码注释写明“抄作业先自己找类名”、同一类问题至少两种解法（方案 A / 方案 B）、“没效果通常是没有绑定到真实存在的类名 / 当前页面没有这个元素，用序号或预览点选确认”，并带 `作者：Gugethub` 注释。25 套覆盖：整站示例、毛玻璃气泡、黑金描边顶栏、暗夜霓虹、纸张手账、极简黑白、圆角胶囊输入栏、渐变文字标题、圆形发光头像、半透明侧边抽屉、细滚动条、图片背景压暗、图片装饰角、金边渐变头像框、磨砂设置面板、蝴蝶盖住顶栏图标（层级在上）、蝴蝶被顶栏图标压住（层级在下）、蝴蝶发送按钮角标（翻转）、蝴蝶背景叠层（多层背景顺序）、九宫格边框气泡（`border-image`）、3D 立体卡片（凸起与凹陷）、环形星光头像框（动画）、隐形但可点的发送按钮、把发送按钮移到输入栏右侧、常见 bug 修法：手机文字溢出与看不清。四套蝴蝶模板直接使用用户提供的公开素材图源 `https://pic1.imgdd.cc/i/034k370sI1139RSy7pLYma.png`；九宫格气泡用内嵌 SVG 占位图并讲清 `border-image-slice` / `fill` / `width` / `repeat` 和替换方法。
5. **模板在官方宿主的真实生效修复。** 逐套实测时发现并修了 4 个真问题：`bg-dark-image` 与 `butterfly-backdrop` 的 `#bg1` 背景被酒馆内联样式覆盖，改为 `background-image / background-size / background-position / background-repeat !important`；`translucent-drawer` 被 `body.no-blur * { backdrop-filter: unset !important; }` 压掉，改用 `html body .drawer-content, html body #right-nav-panel, html body #user-settings-block` 提高优先级；`hidden-clickable-send` 被 `#rightSendForm>div:not(.mes_stop)` 默认 `opacity: 0.7` 压过，改用 `#send_form #send_but`；`glow-avatar` 的检测从 `borderRadius`（宿主默认已是 50%）改为 `boxShadow`。
6. **左栏标题清理。** 合并“已添加的酒馆页面位置”和“项目已添加内容”重复标题，只保留“项目已添加内容（N 项）”；目录标题改为“酒馆页面位置（10463 项 · 可按名称、类名或序号搜索）”，搜索框占位改为“例如：聊天气泡、.mes_text、#123”。
7. **本轮未改右侧“配方与属性”结构。** 只保留上一轮已修好的生成 CSS 生效逻辑；右侧问题清单见下文。

## 25 套模板在官方 SillyTavern 1.20.1 真实预览里的 computed style 实测

每套模板都在隔离官方宿主中通过代码区填入完整模板 CSS，等待作品 `customCss` 与预览样式更新，再读取当前可见元素的 computed style，并逐张截图（`screenshots/60-template-*.png`）。完整断言记录在 `official-host-review-artifacts-0.4.0-local.20/official-host-regression.json`。

| 模板 | 测到的真实变化（computed style 摘要） |
| --- | --- |
| 整套示例：墨金玻璃酒馆（整站） | `#chat .mes_text` `backdropFilter = blur(12px) saturate(1.25)` |
| 毛玻璃气泡 | `#chat .mes_text` `backdropFilter = blur(10px)` |
| 黑金描边顶栏 | `#top-bar` `borderBottomColor = rgba(232, 194, 122, 0.65)` |
| 暗夜霓虹 | `.mes_text` `boxShadow` 含 `125, 249, 255` 外发光与 `inset` 内发光 |
| 纸张手账 | `.mes_text` `boxShadow = rgba(90, 70, 45, 0.18) 4px 4px 0px 0px` |
| 极简黑白 | `.mes_text` `backgroundColor = rgb(22, 22, 22)` |
| 圆角胶囊输入栏 | `#send_form` `borderRadius = 999px` |
| 渐变文字标题 | `.ch_name` `backgroundClip = text` |
| 圆形发光头像 | `.avatar img` `boxShadow = rgba(232, 194, 122, 0.45) 0px 0px 16px 0px` |
| 半透明侧边抽屉 | 打开右侧抽屉后 `.drawer-content` `backdropFilter = blur(14px)` |
| 细滚动条 | `#chat::-webkit-scrollbar` `width = 6px` |
| 图片背景压暗 | `#bg1` `backgroundImage` 为渐变 + `pic1.imgdd.cc` 蝴蝶图 |
| 图片装饰角 | `.mes_text::after` `backgroundImage = url("data:image/svg+xml,…")` |
| 金边渐变头像框 | `.avatar` `backgroundImage = linear-gradient(135deg, …)` |
| 磨砂设置面板 | 打开扩展抽屉后 `#extensions_settings` `backdropFilter = blur(12px)` |
| 蝴蝶盖住顶栏图标（层级在上） | `#top-bar::after` 图源为蝴蝶，`z-index = 5` |
| 蝴蝶被顶栏图标压住（层级在下） | `#top-bar::before` `zIndex = 0`，图源仍为蝴蝶 |
| 蝴蝶发送按钮角标（翻转） | `#send_but::after` `transform = matrix(-1, 0, 0, 1, 0, 0)` |
| 蝴蝶背景叠层（多层背景顺序） | `#bg1` `backgroundImage` 为渐变 + 蝴蝶图 |
| 九宫格边框气泡（`border-image`） | `#chat .mes_text` `borderImageSlice = 30 fill` |
| 3D 立体卡片（凸起与凹陷） | `#chat .mes_text` `transform = matrix3d(…)` |
| 环形星光头像框（动画） | `.avatar::after` `animationName = cue-star-breathe` |
| 隐形但可点的发送按钮 | `#send_but` `opacity = 0.28`、`pointerEvents = auto`、仍可见 |
| 把发送按钮移到输入栏右侧 | `#send_but` `position = absolute`，按钮中心 `elementFromPoint` 仍命中自己 |
| 常见 bug 修法：手机文字溢出与看不清 | `#chat .mes_text` `overflowWrap = anywhere` |

## 官方 SillyTavern 宿主验证

候选 `0.4.0-local.20` 已在隔离官方 SillyTavern `1.20.1 release / 591f1eb` 实际装载。机器报告、材质实测 JSON 与可重跑脚本在 `official-host-review-artifacts-0.4.0-local.20/` 下。

本轮重点实测：

- **序号与目录：** 左栏目录标题为“酒馆页面位置（10463 项 · 可按名称、类名或序号搜索）”，无重复的“已添加的酒馆页面位置”标题；搜索 `123`、`#123`、`序号123` 都定位到 `#123 收藏角色按钮`，搜索 `#10463` 命中第 10,463 项；添加 `#024` 后卡片标题为“项目已添加内容（1 项）”，卡片带序号徽标；截图 `50-serial-catalog-and-card.png`。
- **层级说明弹窗：** 打开 `#024` 说明，标题带 `#024`，选择器代码块只显示 `#chat .mes .mes_text`（不含序号）；层级树包含 `:root（就是 <html>，页面最外层）`、`#chat`、`.mes`、`.mes_text` 与“← 当前规则改这里”；嵌套提醒包含“不能把子选择器直接放进父规则里”“`.a .b` 正确”“`.a { .b { … } }`”“括号套括号”，不再出现“写到父级”；截图 `51-hierarchy-tree-modal.png`。
- **问 AI：** 在目录行点“问 AI”后，许愿输入框预填 `#123` 与 `#favorite_button`，上下文卡片显示“本次问 AI 的目标：#123 收藏角色按钮”；本地教学助手优先回答 `#123`，参考类名带 `#123` 徽标且选择器为 `#favorite_button`，回复里的模板 CSS 不含 `#123`；截图 `52-ask-ai-serial-context.png`。
- **模板库：** 弹窗内 25 张卡片、25 条互不相同的“这套的特点”、25 段代码都含“抄作业先自己找类名”“方案 A：”“方案 B：”“没效果”“作者：Gugethub”“特点：”“适用：”，且没有禁用词或 undefined 占位；截图 `53-template-library-25.png`。
- **预览搜索与点选：** 预览工具条输入 `#99999` 显示“没有找到”；输入 `#024` 找到 `#024 消息正文` 与 `#chat .mes .mes_text`；点结果后点选面板显示 `#024` 与“序号只用来找位置，不会写进 CSS”，预览高亮框标签带 `#024` 与“消息正文”；点“问 AI 这个位置”会把 `#024` 与 `#chat .mes .mes_text` 带进 AI 许愿输入框；截图 `54-preview-search-serial.png`。
- **25 套模板逐套生效：** 上表 25 项全部真实改变并截图 `60-template-*.png`；`translucent-drawer` 与 `frosted-settings` 在截图中实际打开了对应抽屉 / 面板。全部模板验证后清空代码，`55-local20-templates-restored.png` 记录恢复后的预览。
- **`#customCSS` 哨兵：** local.20 全段交互与 25 套模板验证期间，官方 `#customCSS` 哨兵保持原文；官方 Extensions 抽屉重新渲染时会用酒馆设置值刷新该输入框（酒馆自身行为，不是插件写入），回归在重新布置哨兵后继续验证。
- **回归基线：** 默认“AI 许愿”入口、本地模拟 API 上下文与隐私、草稿接受 / 丢弃 / 去代码页、真实预览原生抽屉 / 世界书 / 扩展页、跨源恢复与外链拦截、专注预览不重载、11 章教程、目录筛选与中文搜英文、平板与手机 390 布局、退出后预览节点清理干净；6 种材质在真实 `.mes_text` 上仍全部生效（`material-presets-verified.json`）。

### 关键截图

- [目录序号、卡片与左栏标题](../official-host-review-artifacts-0.4.0-local.20/screenshots/50-serial-catalog-and-card.png)
- [层级树与嵌套纠错说明弹窗](../official-host-review-artifacts-0.4.0-local.20/screenshots/51-hierarchy-tree-modal.png)
- [左栏问 AI 与 #123 上下文](../official-host-review-artifacts-0.4.0-local.20/screenshots/52-ask-ai-serial-context.png)
- [25 套模板库弹窗](../official-host-review-artifacts-0.4.0-local.20/screenshots/53-template-library-25.png)
- [预览按序号搜索与点选面板](../official-host-review-artifacts-0.4.0-local.20/screenshots/54-preview-search-serial.png)
- [整套示例模板真实预览](../official-host-review-artifacts-0.4.0-local.20/screenshots/60-template-full-site-demo.png)
- [蝴蝶盖住顶栏图标模板](../official-host-review-artifacts-0.4.0-local.20/screenshots/60-template-butterfly-over-topbar.png)
- [九宫格边框气泡模板](../official-host-review-artifacts-0.4.0-local.20/screenshots/60-template-nine-slice-bubble.png)
- [手机 390 项目卡片与左栏](../official-host-review-artifacts-0.4.0-local.20/screenshots/42-mobile-project-card.png)
- [全部 25 套模板截图目录](../official-host-review-artifacts-0.4.0-local.20/screenshots/)

## 右侧“配方与属性”本轮发现的问题（未改结构，供下一轮）

- 材质、纹理、裁剪、质感、边距、位置堆在一张很长的卡片里，新手不容易看出当前哪几项已生效。
- 材质没有独立的小预览或示例图，只能选中后在预览里看。
- “主色 / 强调色”只接受 hex 或 `var(...)`，其他写法会回退到默认色，界面没有明确提示。
- 材质生成的 `background-image` 可能与已有 `background` 简写冲突。
- 有纹理时 `background-repeat: repeat` 会作用到所有背景层（包括材质渐变），可能让渐变也平铺。
- `background-size` 多层拼接可能错位。
- `recipeDeclarations` 用 Map 去重会覆盖同名属性（如 `border`、`border-radius`、`box-shadow`），后写的一项可能吃掉前一项。
- 旋转、缩放、位移可能把元素推出屏幕，没有边界提示。
- 没有单个材质的“重置 / 撤销”，只能整体恢复默认配方。
- 配方页和代码页的“生成的 CSS”内容重复，且对新手偏技术。
- `recipeCssText` 为空时仍会输出一段注释，容易让人以为生成了东西。
- 配方里的阴影与材质自带的 `box-shadow` 冲突时，材质阴影会被跳过，界面没有说明。

## 改动文件（相对 local.19）

- `manifest.json`：版本升到 `0.4.0-local.20`。
- `target-index.js`：按目录顺序生成稳定序号 `#001`–`#10463`，新增 `TARGET_BY_SERIAL`、`parseTargetSerial`、`targetBySerial`、`targetSerialLabel`。
- `beauty-guide.js`：层级树 `hierarchyTree` / `selectorHierarchy` 与嵌套纠错、按序号搜索、`localTeachReply` 优先回答 prompt 中指定的序号 / 选择器 / 名称，回复参考类名带序号徽标且代码不含序号。
- `newbie-cards.js`：同步“序号只用来找位置”“层级关系写在选择器里”等措辞。
- `newbie-templates.js`：重写 25 套模板（特点、方案 A / B、自找类名提示、蝴蝶公开图源、九宫格 `border-image`、3D、环形星光、按钮迁移、隐形可点、bug 修法），并修正 `!important` / 优先级问题。
- `visual-editor.js`：左栏重复标题清理、目录标题与搜索占位、目录行 / 卡片序号徽标与“问 AI”按钮（独立 `cue-ve-target-ask-button` 类名）、说明弹窗层级树、模板卡片特点显示。
- `site-preview.js`：预览按名称 / 类名 / 序号搜索、结果列表与点选、高亮标签带序号与名称、点选面板序号徽标与“问 AI 这个位置”上下文、说明“序号只用来找位置，不会写进 CSS”。
- `style.css`：序号徽标、层级树、预览搜索、模板特点、问 AI 按钮样式与手机适配。
- `tools/local20-serial-hierarchy-templates.test.mjs`：新增本轮 8 项测试（含 `bySerialPrompt` 场景）。
- `tools/local19-polish.test.mjs`、`tools/visual-editor-code-first.test.mjs`、`tools/visual-editor-newbie-cards.test.mjs`、`tools/visual-editor-tutorial-recipe.test.mjs`：旧断言适配序号前缀、标题与模板文案。
- `README.md`、`REVIEW.md`：更新为 local.20 说明。

## 测试命令与结果

| 命令 | 结果 |
| --- | --- |
| `node --check`（全部改动 JS 文件） | 通过 |
| `node --test tools/*.test.mjs` | **75 项通过**，0 失败 |
| `node tools/css-tools.test.mjs` | 8 项通过，0 失败 |
| `python3 run_official_host_review.py`（隔离官方 SillyTavern 1.20.1 / 591f1eb，127.0.0.1:8769） | **374 项通过**，0 失败，`pageerror` / console error 为 0，manifest 读回 `0.4.0-local.20`，86 张截图 |

## 实测范围与边界

截图和交互来自隔离官方 SillyTavern 1.20.1 宿主里的同源真实预览页面，不是自制聊天样例。本轮覆盖全目录序号与搜索、层级说明弹窗、左栏 / 预览“问 AI”上下文、25 套模板逐套 computed style 与截图、左栏标题清理、`#customCSS` 哨兵、6 种材质和原有回归基线；没有把酒馆全部面板逐页点遍，也不把 10,463 项目录当作已逐项实测。

- **序号稳定性：** 序号按当前目录顺序固定分配（整理项目在前、官方源码候选在后）。本版本内 `#123`、`#024` 等映射稳定；如果以后增删目录项，后续序号可能顺移，需要以插件当时显示的序号为准。
- **预览实例边界：** 预览是同源独立实例，与主页面共享同一浏览器存储（账号、localStorage）；两边运行状态彼此独立，但在预览里做的原生操作（切换角色、发送消息等）会写入共享存储。
- **预览 CSS 边界：** 预览 CSS 只在工作台打开期间临时注入，退出工作台连同预览页面一起移除；不会写入酒馆 `#customCSS`。由配方 / 属性生成的规则排在作品手写 CSS 前，手写规则可以覆盖前面的生成结果。
- **AI 为本地模拟：** 官方宿主测试中的 AI 请求由 Playwright 拦截为本机模拟 Chat Completions 响应，测试密钥是本机假值，未调用外部模型，不能据此判断真实服务的连通性、输出质量或费用。
- **材质实测条件：** 6 材质是在默认深色官方主题的 `.mes_text` 上、临时清空手写 CSS 后测得；不同主题、扩展或用户自己的 `!important` 规则仍可能改变最终显示，需要以实际页面为准。
- **复制与权限：** 优先使用 `navigator.clipboard`，在无权限或非安全上下文下回退到 `execCommand('copy')`；官方宿主实测在授予剪贴板权限的本地 Chromium 中逐字比对通过，未在实体手机浏览器上逐一验证。
- **视口模拟：** 桌面 / 平板 / 手机均为隔离 Chromium 视口（手机为 390×844 + 触摸事件模拟），不是实体手机或第三方客户端实测。
- **目录与卡片范围：** 147 张手写卡片与 9,880 个官方候选未逐个在真实酒馆页面点开核对；官方候选翻译来自英文词根与来源路径的静态推测，没把握的已标“推测：…”，并附来源文件与页面位置。
- **模板与外部图源：** 25 套模板逐套在官方宿主预览验证了 computed style，但蝴蝶模板依赖公开图源 `https://pic1.imgdd.cc/i/034k370sI1139RSy7pLYma.png` 可访问；如果图源失效或换图，需要改模板注释里标出的那一行。九宫格模板使用内嵌 SVG 占位图，换图时需同步改 `border-image-slice`。

## 审阅包内容

审阅 ZIP 包含完整源文件（含本说明与 README）、静态与行为测试、官方宿主回归脚本与 JSON 报告、材质实测 JSON、真实页面截图与测试中导出的 CSS 文件。原始材料在 `official-host-review-artifacts-0.4.0-local.20/`。
