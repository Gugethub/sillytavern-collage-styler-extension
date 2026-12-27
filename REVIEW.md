# 整站美化工作台版本说明 · 0.4.0-local.22

## 结论

这一版完成三件事：**全站改名**、**三层预览与代码关系**、**独立的“插件”页签与插件工坊**。原来的许愿聊天入口统一改叫“**许愿台**”，原来的代码收藏面板统一改叫“**许愿收藏柜**”，页签、手机底部导航、弹窗、按钮、提示、教程、README / REVIEW 与测试断言一起改。预览拆成三层：**许愿台聊天 → 临时展示台预览 → 许愿收藏柜 → CSS 代码 → 真实预览**。“CSS 代码”对应中央的“真实预览”（完整酒馆整页，也就是展示台），改代码实时生效；新增的“**临时展示台**”只负责展示预览，用来先试许愿台给出的代码片段或参考类名描边，**不是聊天台**，不直接改真实预览、也不自动进收藏柜；临时展示台里觉得可以，点“放进许愿收藏柜”才进入收藏柜；收藏柜里点一项，把代码送进“CSS 代码”区并选中那段。右侧新增独立的“**插件**”页签（手机底部导航第 4 项），支持导入 `.js` / `.json` / `.css` 插件、启用停用、删除、查看编辑、按类型导出；插件只在工作台打开期间、只在预览 iframe 内临时生效，退出即清理，不写酒馆文件、不写 `#customCSS`。插件页里还有与许愿台分开保存聊天记录、但共享“共享记忆”的“**插件工坊**”，以及六篇带可复制示例、已在官方宿主实测的插件教程（移动按钮 / 塞进另一个容器 / 反色 / 调颜色 / 加悬浮提示 / 头像问题）。

隔离官方宿主回归 **511 项全部通过**（0 失败、0 页面报错），`node --test` **94 项全部通过**，CSS 工具测试 8 项全部通过，`node --check` 全部 15 个顶层 JS 文件通过；官方宿主共 **120 张截图**（local.22 新增 15 张，编号 90–104）。25 套模板与 6 种材质在本次官方宿主回归中继续逐套读取 computed style 确认生效。

改动前的完整备份保存在 `sillytavern-collage-styler-backups/pre-local22-20261228-0318.tar.gz`，SHA-256：`b14fbe216e1a5161a25d545590b99b61652131f91ad63a3eb3284543d3dc244e`；改动前远端提交为 `f76b1016812235128eecea134513df750b275092`。

## 本轮主要改动

1. **全站统一改名。** 原来的许愿聊天入口全部改成“许愿台”，原来的代码收藏面板全部改成“许愿收藏柜”：右侧页签、手机底部导航、许愿台聊天区、收藏柜弹窗与按钮、提示语、教程章节、AI 系统提示词、本地教学助手回复、README / REVIEW 与测试断言一起改。旧的 `.cue-ve-wishbox-*` 类名只作为内部样式名保留，界面文字不再出现旧名。
2. **三层预览与代码关系。** 中央预览区顶部新增“真实预览 / 临时展示台”切换（状态徽标同步显示当前层）。真实预览就是中央完整酒馆整页（展示台），与“CSS 代码”实时联动：改代码立即看到整页效果。临时展示台是独立样式层，有自己的 CSS 区（`[data-ve-temp-code]`）、标题、条数与摘要，用来先试许愿台给出的片段或参考类名描边；它不改“CSS 代码”区、不改真实预览、不自动进收藏柜。临时面板按钮为“放进许愿收藏柜”“刷新临时预览”“清空临时展示台”“收起面板”；点“清空”只清掉临时 CSS 并停留在临时展示台，要回真实预览点预览区顶部的“真实预览”。
3. **许愿台草稿先到临时展示台。** AI 给出的 CSS 草稿与参考类名不再直接写进 CSS 代码区或真实预览：草稿先显示在临时展示台，聊天里给“放进许愿收藏柜”“丢弃草稿”“看临时展示台”；参考类名旁的“发到临时展示台”会在临时展示台生成一段带橙色虚线描边的试写规则。放进收藏柜时自动起白话名字，仍停留在临时展示台看效果，不会改动“CSS 代码”区。
4. **许愿收藏柜与 CSS 代码保持原有流程。** 收藏柜里点一项，关闭面板、切到“CSS 代码”页，把代码区换成这项代码并自动聚焦、全选，显示“正在修改许愿项「…」”横幅；改完点“保存到许愿项”写回收藏柜，点“取消修改”恢复修改前的 CSS。长按改名 / 删除、垃圾桶恢复、存档、多次存档保留、导出 / 复制 / 作品包固定首行署名 `/* 该美化使用美化拼贴插件，插件作者：Gugethub/长夜何其多*/` 全部保留；导出作品包时还会带上许愿台与插件工坊的聊天记录，重新导入时一并恢复。
5. **新增独立“插件”页签。** 桌面右侧第 3 个页签，手机底部导航第 4 项（小字“导入 · 工坊 · 教程”）。包含：已装插件列表（名字、类型、说明、启用 / 停用开关、编辑、导出、删除、运行状态）、导入插件（`.js` / `.mjs` / `.json` / `.css`，按扩展名与内容识别类型）、新建插件（名字、类型、说明、代码、JSON 配置）、试运行、编辑器保存 / 取消、插件工坊与六篇教程。页面上写明“只运行你自己写或信任的插件”。
6. **插件运行时（`plugin-system.js`）。** 支持三种类型：**JS 插件**拿到受控 `api`（`plugin`、`config`、`$`、`$$`、`create`、`move`、`addStyle`、`setStyle`、`setText`、`setAttr`、`addClass`、`removeClass`、`tip`、`on`、`cleanup`、`log`）；**JSON 插件**是纯配置，由内置运行器执行 `style`、`move` / `insertinto` / `insert-into` / `nest`、`tip` / `tooltip`、`css` / `addstyle`、`class` / `classlist`、`attr` / `attribute`、`text`、`hide` / `show`、`wrap`，并可用 `{{accent}}` 这类占位符从 `config` 取值；**CSS 插件**只写 CSS，启用时注入、停用时撤销。运行时会记录自己改过的节点、样式、属性与事件，停用、删除或退出工作台统一回滚，运行失败也会回滚已改部分。插件只在预览 iframe 内执行（真实预览和临时展示台都生效），不写酒馆文件、不写 `#customCSS`。
7. **插件工坊与共享记忆。** 插件页里有独立的“插件工坊”对话，聊天记录存在 `pluginChat`，与许愿台的 `wishChat` 分开保存；两边共用“共享记忆”（在任意一边输入“记住：…”即可记下，另一边也能看到并带进 AI 上下文）。未配置 AI 时用内置插件教程回答并标明“未连接 AI”；工坊产出的插件先显示为草稿，可“试运行”“同意加入”“丢弃”，同意后加入插件列表并自动命名，之后可改名、删除。已配置 AI 时把共享记忆、当前插件列表和预览上下文发给同一个 AI 服务。
8. **六篇插件教程。** 插件页与教程第 11 章（共 12 章）提供：1）如何移动一个东西的跳转（`#options_button` 移到 `#rightSendForm`）；2）如何把原有东西的跳转塞进另一个东西里（新建 `#cue-my-quick-holder` 放进 `#rightSendForm`，再把 `#extensionsMenuButton` 移进去）；3）如何制作反色插件（`#chat, #send_form` 用 `filter: invert(1) hue-rotate(180deg)`，图片再反回）；4）如何调整插件颜色（JSON 插件用 `config.accent` 控制输入栏描边、阴影和按钮文字色）；5）如何给插件加提示词（给 `#options_button`、`#extensionsMenuButton`、`#send_form` 加悬浮提示）；6）如何解决头像问题（`.avatar` 用 `overflow: hidden` 和圆角，头像图片 `object-fit: cover`、`object-position: center top`）。每篇都有可复制的完整示例，可按“试运行”或“加入插件列表”，选择器均按酒馆 1.20.1 真实 DOM 编写。
9. **插件导出。** 按类型导出：JS 插件 `.js`、JSON 插件 `.json`、CSS 插件 `.css`，文件名用插件名（自动去掉不能当文件名的字符）；导出内容只包含该插件自己的代码或配置，不加打赏或付款提示；CSS 插件导出首行仍为固定署名。
10. **手机 390 布局与旧内容保留。** 手机底部导航为“选区域 / 真实预览 / 许愿台 / 插件”四项，许愿台输入框与“许愿收藏柜”“聊天”两个主按钮固定在底部；预览区顶部的舞台切换与临时面板在 390 宽度下可点、可收起，不遮挡预览整页、点选、高亮和底部条拖拽折叠。上一版的 10,463 项目录序号、147 张手写卡片、25 套抄作业模板、12 章教程、层级树、材质实测等全部保留；右侧“配方与属性”本轮没有改结构，问题清单仍列在下面。

## 官方 SillyTavern 1.20.1 实测

候选 `0.4.0-local.22` 已在隔离官方 SillyTavern `1.20.1 release / 591f1eb` 实际装载。回归脚本、JSON 报告与可重跑脚本在 `official-host-review-artifacts-0.4.0-local.22/` 下。

### 本轮重点（local.22）

- **改名与页签：** 右侧页签依次为“许愿台 / CSS 代码 / 插件 / 配方与属性 / 作品资料”，手机底部导航为“选区域 / 真实预览 / 许愿台 / 插件”；整个 local.22 流程中界面文字不再出现旧入口名和旧收藏面板名。截图 `90-local22-mobile-plugin-tab.png`、`91-local22-desktop-plugin-tab.png`。
- **临时展示台：** 点预览区顶部“临时展示台”，舞台切到临时层并展开临时面板（标题、条数、摘要、CSS 区）；手动写入蓝色 CSS 只改变预览里的临时层，`customCss` 仍为空；点“清空”只清掉临时 CSS 并停留在临时展示台；切回“真实预览”后恢复真实层样式。截图 `92-local22-temp-stage-manual-blue.png`、`93-local22-real-preview-restored-green.png`。
- **从临时展示台放进许愿收藏柜：** 临时展示台里的代码点“放进许愿收藏柜”后进入收藏柜并自动起名字，仍停留在临时展示台；收藏柜里有第二项时列表为 2 项。截图 `94-local22-wishbox-two-items.png`。
- **收藏柜点一项进 CSS 代码、改代码实时看真实预览：** 点收藏柜一项切到“CSS 代码”页并全选这段代码，真实预览显示该项颜色；把代码改成棕红色后真实预览实时变棕红。截图 `95-local22-wish-item-to-css-code-blue.png`、`96-local22-css-live-edit-brown.png`。
- **插件导入、启用、停用、删除、导出：** 导入 `.css` 反色插件后提示“已导入插件「plugin-invert」（CSS 插件）…”，插件卡片状态“运行中”，预览里 `[data-cue-plugin-style]` 生效；停用后状态变“已停用”、注入样式移除、预览恢复；重新启用后再次生效；导出按钮下载同名 `.css` 文件且首行为固定署名；删除后插件列表移除、注入样式为 0。截图 `97-local22-plugins-imported-running.png`、`98-local22-plugin-disabled-restored.png`。
- **插件工坊独立对话与共享记忆：** 许愿台里输入“记住：我喜欢蓝色”后，插件页的共享记忆区同步显示；插件工坊里问“怎么做一个反色插件”得到本地教程回复（标明未连接 AI）与草稿（含 `invert(1)` 与“聊天区反色模式”），此时插件列表仍为空；点“同意加入”后草稿进入插件列表并自动命名。许愿台对话与插件工坊对话分别保存在 `wishChat` 与 `pluginChat`，互不混入。截图 `99-local22-plugin-workshop-local-draft.png`、`100-local22-plugin-workshop-accepted.png`。
- **六篇插件教程实测：** 把“移动按钮”“悬浮提示”“头像修正”等教程示例试运行到预览里，读取真实 DOM：`#options_button` 被移到 `#rightSendForm`；`#extensionsMenuButton` 带 `data-cue-plugin-tip` 含“打开扩展菜单”；`#options_button` 的悬浮提示为“打开更多选项菜单”；头像图片 `object-position` 变为 `50% 0%`。截图 `101-local22-tutorial-move-button.png`、`102-local22-tutorial-plugin-tip.png`、`103-local22-tutorial-avatar-fix.png`。
- **退出清理与哨兵：** 退出工作台前记录插件注入的样式节点，退出后预览 iframe 与临时注入全部移除；整个 local.22 流程中官方 `#customCSS` 哨兵始终保持原文；浏览器 `pageerror` / console error 为 0。截图 `104-local22-exit-cleanup-before-close.png`。

### 关键截图

- [手机“插件”底部导航与插件页](../official-host-review-artifacts-0.4.0-local.22/screenshots/90-local22-mobile-plugin-tab.png)
- [桌面右侧“插件”页签](../official-host-review-artifacts-0.4.0-local.22/screenshots/91-local22-desktop-plugin-tab.png)
- [临时展示台手动试写蓝色 CSS](../official-host-review-artifacts-0.4.0-local.22/screenshots/92-local22-temp-stage-manual-blue.png)
- [切回真实预览恢复原样式](../official-host-review-artifacts-0.4.0-local.22/screenshots/93-local22-real-preview-restored-green.png)
- [收藏柜里的两项许愿](../official-host-review-artifacts-0.4.0-local.22/screenshots/94-local22-wishbox-two-items.png)
- [点收藏柜一项进入 CSS 代码并全选](../official-host-review-artifacts-0.4.0-local.22/screenshots/95-local22-wish-item-to-css-code-blue.png)
- [改 CSS 代码后真实预览实时变棕红](../official-host-review-artifacts-0.4.0-local.22/screenshots/96-local22-css-live-edit-brown.png)
- [导入反色插件并运行中](../official-host-review-artifacts-0.4.0-local.22/screenshots/97-local22-plugins-imported-running.png)
- [停用插件后预览恢复](../official-host-review-artifacts-0.4.0-local.22/screenshots/98-local22-plugin-disabled-restored.png)
- [插件工坊本地草稿](../official-host-review-artifacts-0.4.0-local.22/screenshots/99-local22-plugin-workshop-local-draft.png)
- [同意后加入插件列表](../official-host-review-artifacts-0.4.0-local.22/screenshots/100-local22-plugin-workshop-accepted.png)
- [教程：移动按钮的跳转](../official-host-review-artifacts-0.4.0-local.22/screenshots/101-local22-tutorial-move-button.png)
- [教程：给按钮加悬浮提示](../official-host-review-artifacts-0.4.0-local.22/screenshots/102-local22-tutorial-plugin-tip.png)
- [教程：头像问题修正](../official-host-review-artifacts-0.4.0-local.22/screenshots/103-local22-tutorial-avatar-fix.png)
- [退出前清理检查](../official-host-review-artifacts-0.4.0-local.22/screenshots/104-local22-exit-cleanup-before-close.png)
- [全部 local.22 截图目录](../official-host-review-artifacts-0.4.0-local.22/screenshots/)

### 25 套模板在官方 SillyTavern 1.20.1 真实预览里的 computed style 实测

每套模板都在隔离官方宿主中通过代码区填入完整模板 CSS，等待作品 `customCss` 与预览样式更新，再读取当前可见元素的 computed style，并逐张截图（`screenshots/60-template-*.png`）。完整断言记录在 `official-host-review-artifacts-0.4.0-local.22/official-host-regression.json`。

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

### 回归基线

默认“许愿台”入口、本地模拟 API 上下文与隐私、草稿临时展示台与放进收藏柜 / 丢弃 / 看临时展示台、真实预览原生抽屉 / 世界书 / 扩展页、跨源恢复与外链拦截、专注预览不重载、12 章教程、目录序号与中文搜英文、左栏标题与卡片、预览按序号搜索与高亮、25 套模板、平板与手机 390 布局、退出后预览节点清理干净；6 种材质在真实 `.mes_text` 上仍全部生效（`material-presets-verified.json`）。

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

## 改动文件（相对 local.21）

- `manifest.json`：版本升到 `0.4.0-local.22`，作者 `Gugethub`。
- `plugin-system.js`：新增。插件类型识别与校验、插件 / 共享记忆 / 聊天记录的归一化与上限、导出描述、预览内受控插件运行时（JS / JSON / CSS 三种类型，记录并回滚改动）、六篇插件教程与本地插件教学助手。
- `site-preview.js`：接入插件运行时，只在预览 iframe 内执行，提供启用 / 停用 / 同步 / 清理接口；临时展示台样式层与真实层分离。
- `visual-editor.js`：舞台切换（真实预览 / 临时展示台）、临时面板与临时 CSS、许愿台草稿先到临时展示台、放进收藏柜不改 CSS 代码区、新增“插件”页签与手机第 4 项导航、插件页 / 工坊 / 共享记忆 / 教程事件接线、全局改名；导入作品包时一并恢复许愿台与插件工坊聊天记录；关闭工作台丢弃在途请求时，会撤回还没等到回复的那条用户提问，重开后不会留下悬空的提问。
- `beauty-guide.js`：新增第 11 章 `plugins`（插件工坊与六篇插件教程），教程共 12 章。
- `style.css`：追加 local.22 样式（舞台切换、临时面板、插件页、插件卡片、工坊、共享记忆、教程折叠项、手机 390 适配）。
- `tools/local22-plugins-stage.test.mjs`：新增本轮 11 项测试。
- `tools/local19-polish.test.mjs` 等旧测试：版本号与旧入口文案断言适配 local.22。
- `README.md`、`REVIEW.md`：更新为 local.22 说明。

## 测试命令与结果

| 命令 | 结果 |
| --- | --- |
| `node --check`（全部 15 个顶层 JS 文件） | 通过 |
| `node --test tools/*.test.mjs` | **94 项通过**，0 失败 |
| `node tools/css-tools.test.mjs` | 8 项通过，0 失败 |
| `python3 run_official_host_review.py`（隔离官方 SillyTavern 1.20.1 / 591f1eb，127.0.0.1:8769） | **511 项通过**，0 失败，`pageerror` / console error 为 0，manifest 读回 `0.4.0-local.22`，120 张截图（local.22 新增 15 张，编号 90–104） |

## 实测范围与边界

截图和交互来自隔离官方 SillyTavern 1.20.1 宿主里的同源真实预览页面，不是自制聊天样例。本轮覆盖全站改名、三层预览切换、临时展示台手动试写与清空、放进许愿收藏柜、收藏柜点一项进 CSS 代码并全选、改 CSS 实时看真实预览、插件导入 / 启用 / 停用 / 删除 / 导出、插件工坊独立对话与共享记忆、草稿同意加入插件列表、六篇插件教程中的移动按钮 / 悬浮提示 / 头像修正实测、退出清理、手机 390 布局、`#customCSS` 哨兵、25 套模板与 6 种材质及原有回归基线；没有把酒馆全部面板逐页点遍，也不把 10,463 项目录当作已逐项实测。

- **插件运行范围：** 插件只在工作台打开期间、只在预览 iframe 内执行（真实预览与临时展示台都会生效）；启用、停用、删除或退出工作台会清理它改过的 DOM 与样式。插件代码在本机预览页面里执行，请只运行自己写或信任的插件；它不写酒馆文件，也不写 `#customCSS`。
- **插件上限：** 最多 20 个插件；JS / CSS 插件代码最多 60,000 字，JSON 插件配置最多 6,000 字；插件工坊对话最多保留 24 轮；共享记忆最多 20 条、每条最多 180 字。超过上限会截断或不保留，界面不会单独弹出“已超出上限”的提示。
- **临时展示台边界：** 临时展示台的样式只存在于当前工作台会话，切换舞台、退出工作台都会移除；点“清空”只清掉临时 CSS，不会自动切回真实预览，要回真实预览需点预览区顶部的“真实预览”。临时展示台不写入“CSS 代码”区，也不自动进入许愿收藏柜。
- **许愿收藏柜上限：** 许愿收藏柜条目最多 40 项、垃圾桶最多 40 项、存档最多 20 份、每份存档最多 40 项；单条代码最多 120,000 字，整套许愿最多 240,000 字。
- **预览实例边界：** 预览是同源独立实例，与主页面共享同一浏览器存储（账号、localStorage）；两边运行状态彼此独立，但在预览里做的原生操作（切换角色、发送消息等）会写入共享存储。
- **预览 CSS 边界：** 预览 CSS 只在工作台打开期间临时注入，退出工作台连同预览页面一起移除；不会写入酒馆 `#customCSS`。由配方 / 属性生成的规则排在作品手写 CSS 前，手写规则可以覆盖前面的生成结果。
- **AI 为本地模拟：** 官方宿主测试中的 AI 请求由 Playwright 拦截为本机模拟 Chat Completions 响应，测试密钥是本机假值，未调用外部模型，不能据此判断真实服务的连通性、输出质量或费用。
- **材质实测条件：** 6 材质是在默认深色官方主题的 `.mes_text` 上、临时清空手写 CSS 后测得；不同主题、扩展或用户自己的 `!important` 规则仍可能改变最终显示，需要以实际页面为准。
- **复制与权限：** 优先使用 `navigator.clipboard`，在无权限或非安全上下文下回退到 `execCommand('copy')`；官方宿主实测在授予剪贴板权限的本地 Chromium 中逐字比对通过，未在实体手机浏览器上逐一验证。
- **视口模拟：** 桌面 / 平板 / 手机均为隔离 Chromium 视口（手机为 390×844 + 触摸事件模拟），不是实体手机或第三方客户端实测。
- **目录与卡片范围：** 147 张手写卡片与 9,880 个官方候选未逐个在真实酒馆页面点开核对；官方候选翻译来自英文词根与来源路径的静态推测，没把握的已标“推测：…”，并附来源文件与页面位置。
- **模板与外部图源：** 25 套模板逐套在官方宿主预览验证了 computed style，但蝴蝶模板依赖公开图源 `https://pic1.imgdd.cc/i/034k370sI1139RSy7pLYma.png` 可访问；如果图源失效或换图，需要改模板注释里标出的那一行。九宫格模板使用内嵌 SVG 占位图，换图时需同步改 `border-image-slice`。

## 审阅包内容

审阅 ZIP 包含完整源文件（含本说明与 README）、静态与行为测试、官方宿主回归脚本与 JSON 报告、材质实测 JSON、真实页面截图、测试中导出的 CSS 文件、插件导出文件与带许愿收藏柜 / 存档 / 插件 / 聊天记录的作品包文件。原始材料在 `official-host-review-artifacts-0.4.0-local.22/`。
