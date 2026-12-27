# 整站美化工作台版本说明 · 0.4.0-local.19

## 结论

这一版集中处理左栏可用性与真实生效问题：清理工作台面向用户的 JavaScript 入口，只保留 CSS；所有展示类名 / 选择器的框改成白底深字、可换行、点一下复制、旁边可发到代码区；模板库首位新增“整套示例：墨金玻璃酒馆（整站）”；毛玻璃、哑光磨砂、拉丝金属、纸张、霓虹灯牌、皮革 6 种材质逐个在官方 SillyTavern 1.20.1 真实页面的 `.mes_text` 上验证生效；真实预览底部条可以拖动并吸附到屏幕左 / 右边缘折叠成小把手。隔离官方宿主回归 **307 项全部通过**（0 失败、0 页面报错），`node --test` **67 项全部通过**，CSS 工具测试 8 项全部通过。右侧“配方与属性”本轮没有调整结构，只修了生成 CSS 的生效问题；看到的问题列在下面。

改动前的完整备份保存在 `sillytavern-collage-styler-backups/pre-local19-20261227-2210.tar.gz`，SHA-256：`6ca93a8a7928e1ebfa65bf8995dbac3391f33b10b646972ff12ddfc52327491b`；改动前远端提交为 `3cf6f802a2f9e2f5fa76c84e8a444922e382c5a1`。

## 本轮主要改动

1. **工作台面向用户只保留 CSS。** 删除了代码页“JavaScript 交互”页签、运行 / 停止、导入 / 导出等用户侧入口，标签改名为“CSS 代码”，预览里已无入口的旧用户 JavaScript 执行引擎也一并移除；AI 许愿的系统提示词只输出 CSS，不再生成 JavaScript 草稿；本地教学助手、教程、模板、说明、README 和 Agent Skill 全部改为只交付 CSS；旧项目 / 旧作品包若带 `customJs`，导入时静默忽略，不报错也不执行。插件自身运行所需的内部脚本没有动。酒馆设置面板里的“高级内容：自定义侧栏脚本”是插件侧栏自身的另一个功能，本轮保留。
2. **导入落到工作台 CSS 代码区。** 代码页、模板库、设置面板的“从本地导入 CSS”统一读入当前作品的 `customCss`，立刻在真实预览里生效，能保存、能导出、能进作品包；不会自动写入或修改酒馆的 `#customCSS`。
3. **类名 / 选择器框白底深字、可点击复制。** 官方源码目录行、已整理目录行、“项目已添加内容”卡片、说明弹窗、点选面板里的选择器统一使用插件自己的高对比“类名”框：白底、深色等宽文字、完整换行，不再被酒馆深色主题的全局 `code` 样式染成黑底黑字。点一下复制选择器原文并显示“已复制”，旁边“发到代码区”在现有 CSS 末尾追加空规则，不覆盖已有代码。
4. **手机 390 卡片可读。** “项目已添加内容”卡片标题、在哪、状态和类名条完整显示，关键信息不截断；卡片副标题仍是人话“影响范围｜改的是｜优先级”。手机 390 宽度下官方宿主截图复核通过。
5. **整套示例。** 模板库首位新增“整套示例：墨金玻璃酒馆（整站）”，是一套完整可用的整站 CSS：`:root` 变量、`body` 背景、`#top-bar` 拉丝金属顶栏、`#chat` 皮革背景、`#chat .mes` 消息外壳、`#chat .mes_text` 毛玻璃角色气泡、用户纸张气泡、`.avatar img` 圆形金边头像、`#send_form` 哑光输入栏、`#send_textarea` 输入框、`#send_form #send_but` 霓虹发送按钮、滚动条和换图注释。每段有逐行白话注释和“换图改这一行”；“一键追加到代码区并预览”只接在现有 CSS 末尾，不覆盖已有代码，能复制、保存和导出。模板库共 15 套。
6. **6 种材质真实生效。** 修复了配方生成 CSS 的 `!important` 优先级与酒馆 `body.no-blur` 保护规则，并在真实 `.mes_text` 上逐个验证、截图，数值见下表。生成配方时对 `background-color`、`backdrop-filter`、`-webkit-backdrop-filter`、`text-shadow`、`border`、`border-color` 标记重要声明；当顶栏 / 输入栏底色或不带 `#` 的模糊属性可能被酒馆 `body.no-blur` 压掉时，自动追加 `body.no-blur … { … !important; }` 保护规则。教学和整套示例里的毛玻璃写法也统一补了 `!important` 与更明确的选择器。
7. **真实预览底部条可拖到边缘折叠。** `site-preview.js` 的底部条新增拖动手柄、`setPointerCapture` 跟手位移、松手吸附：横向拖动超过 64px 或靠近左 / 右边缘时折叠为贴边竖排“预览”把手，点把手重新展开；桌面和手机都能用。拖动只在条顶部，不与“点选页面区域”“重新载入预览”抢点击；整页专注预览默认展开并显示“返回工作台”，回到工作台内嵌预览默认紧凑；重新载入预览后自动收起并清除贴边位置。
8. **小抄与教程同步。** 教程的图源章、效果章、材质写法、模板库说明和 AI 教学提示词都改成纯 CSS，并补充完整可复制代码、逐行白话、换图位置与去哪里看效果；旧文案里代码页 / 脚本页签的旧称已清理。

## 6 种材质在官方 SillyTavern 1.20.1 真实 `.mes_text` 上的实测值

测试时临时清空手写 CSS（避免已有 `!important` 规则覆盖材质），逐个选中材质后读取 computed style，测完恢复原手写 CSS 与配方。完整数据在 `official-host-review-artifacts-0.4.0-local.19/material-presets-verified.json`。

| 材质 | background-color | backdrop-filter | 边框 / 阴影（摘要） | 截图 |
| --- | --- | --- | --- | --- |
| 毛玻璃 glass | `rgba(143, 183, 232, 0.157)` | `blur(12px) saturate(1.25)` | 边框 `rgba(255,255,255,0.37)`；外阴影 `0 8px 28px` + 内高光 | `41-material-glass.png` |
| 哑光磨砂 matte | `rgb(44, 52, 66)` | `none` | 边框 `rgba(255,255,255,0.08)`；外阴影 `0 6px 18px` + 内高光 | `41-material-matte.png` |
| 拉丝金属 metal | `rgb(138, 147, 160)` | `none` | 两层 `linear-gradient` 拉丝纹；边框 `rgba(255,255,255,0.34)`；多层内阴影 | `41-material-metal.png` |
| 纸张 paper | `rgb(241, 231, 211)` | `none` | `data:image/svg+xml` 纸纹 + 渐变；内阴影 | `41-material-paper.png` |
| 霓虹灯牌 neon | `rgba(7, 11, 20, 0.92)` | `none` | `radial-gradient` 底纹；青色边框 `rgb(94, 231, 255)`；外发光 `0 0 20px` + 内发光 | `41-material-neon.png` |
| 皮革 leather | `rgb(91, 58, 42)` | `none` | 两层 `radial-gradient` + SVG 皮纹；多层内阴影 | `41-material-leather.png` |

毛玻璃在酒馆默认 `body.no-blur` 下仍保留 `blur(12px)`；顶栏、输入栏的底色保护也由同一条 `html body.no-blur … !important` 规则压过酒馆默认底色。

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

## 改动文件（相对 local.18）

- `manifest.json`：版本升到 `0.4.0-local.19`。
- `visual-editor.js`：移除用户侧 JavaScript 页签、运行 / 停止、导入 / 导出与 AI JS 草稿；`validateCodeDraft` 只校验 CSS 并忽略旧 `js`；`ensureProject` / `importProject` 删除旧 `customJs`；`importCodeFile` 只把 CSS 落入 `customCss`；左栏 4 个入口（教程、模板库、整套示例、原 apply-template）；右栏标签“CSS 代码”；`generateCss` 配方重要声明与 `noBlurGuards`。
- `site-preview.js`：底部条拖动手柄、跟手位移、左右贴边折叠、把手展开、重载后收起；`open()` 内嵌默认紧凑、整页专注默认展开；旧 quick 块不再显示；移除已无入口的旧用户 JavaScript 执行引擎（`runScript` / `stopScriptPreview` / `scriptRuntime`）。
- `beauty-guide.js`：纯 CSS 文案；`recipeCssText` 追加 `html body.no-blur` 保护规则；教学示例毛玻璃改 `#chat .mes_text` + `!important`。
- `newbie-templates.js`：15 套模板，新增 `full-site-demo` 整套示例、`#top-bar` / `#send_form` 的 `no-blur` 底色保护、`#send_form #send_but` 发送按钮选择器、毛玻璃与设置面板模板补 `!important`。
- `style.css`：白底深字可换行选择器框、卡片换行、底部条拖拽 / 折叠 / 贴边把手 / 移动端样式。
- `index.js`、`wish-chat.js`、`newbie-cards.js`：同步纯 CSS 文案。
- `agent-skill/sillytavern-visual-styling/`：`SKILL.md`、`project-format.md`、`make_project.py` 改为只生成 CSS，移除 `--js` 与 `customJs`。
- `tools/local19-polish.test.mjs`：新增 7 项本轮测试。
- `tools/visual-editor-tutorial-recipe.test.mjs`：更新 `generateCss` 配方断言。
- `README.md`、`REVIEW.md`：更新为 local.19 说明。

## 测试命令与结果

| 命令 | 结果 |
| --- | --- |
| `node --check`（全部改动 JS 文件） | 通过 |
| `node --test tools/*.test.mjs` | **67 项通过**，0 失败 |
| `node tools/css-tools.test.mjs` | 8 项通过，0 失败 |
| `python3 run_official_host_review.py`（隔离官方 SillyTavern 1.20.1 / 591f1eb，127.0.0.1:8769） | **307 项通过**，0 失败，`pageerror` / console error 为 0，manifest 读回 `0.4.0-local.19` |

## 官方 SillyTavern 宿主验证

候选 `0.4.0-local.19` 已在隔离官方 SillyTavern `1.20.1 release / 591f1eb` 实际装载。机器报告、材质实测 JSON 与可重跑脚本在 `official-host-review-artifacts-0.4.0-local.19/` 下。

本轮重点实测：

- **整套示例：** 点“一键追加到代码区并预览”后，真实预览里金属顶栏、皮革聊天区、毛玻璃角色气泡、纸张用户气泡、哑光输入栏、霓虹发送按钮同时出现；原有 CSS 保留；示例卡与完整代码可在弹窗查看。截图为 `39-full-example-applied.png`、`40-full-example-modal.png`。
- **6 材质：** 逐个在真实 `.mes_text` 上读取 computed style，6 项均真实改变并截图（`41-material-*.png`），数值见上表。
- **选择器框：** 官方目录行与项目卡片的选择器条为白底深字、可换行；点击后剪贴板逐字等于选择器原文并显示“已复制”，截图 `33-selector-copied.png`；点“发到代码区”追加空规则且不覆盖原 CSS。
- **手机 390：** 项目卡片标题、位置、状态、类名条完整可读，截图 `42-mobile-project-card.png`；底部条紧凑 / 展开 / 左贴边 / 右贴边截图 `23-mobile-dock-compact.png`、`23-mobile-dock-expanded.png`、`43-mobile-dock-docked-left.png`、`44-mobile-dock-docked-right.png`；桌面贴边截图 `39-dock-docked-left.png`、`39b-dock-docked-right.png`。
- **纯 CSS 工作台：** 代码页无 JavaScript 页签与运行 / 停止 / 导入 / 导出按钮；AI 系统提示词只要求 CSS；导入本地 CSS 后落到工作台 CSS 代码区并即时预览，`#customCSS` 哨兵全程未变；旧 `customJs` 导入被静默忽略。
- **回归基线：** 默认“AI 许愿”入口、本地模拟 API 上下文与隐私、草稿接受 / 丢弃 / 去代码页、真实预览原生抽屉 / 世界书 / 扩展页、跨源恢复与外链拦截、专注预览不重载、11 章教程、目录筛选与中文搜英文、模板库、平板与手机布局、退出后预览节点清理干净。

### 关键截图

- [整套示例应用后的真实预览](../official-host-review-artifacts-0.4.0-local.19/screenshots/39-full-example-applied.png)
- [整套示例卡片与代码](../official-host-review-artifacts-0.4.0-local.19/screenshots/40-full-example-modal.png)
- [6 种材质截图目录](../official-host-review-artifacts-0.4.0-local.19/screenshots/)
- [手机 390 项目卡片](../official-host-review-artifacts-0.4.0-local.19/screenshots/42-mobile-project-card.png)
- [手机底部条紧凑](../official-host-review-artifacts-0.4.0-local.19/screenshots/23-mobile-dock-compact.png)
- [手机底部条展开](../official-host-review-artifacts-0.4.0-local.19/screenshots/23-mobile-dock-expanded.png)
- [手机底部条左贴边](../official-host-review-artifacts-0.4.0-local.19/screenshots/43-mobile-dock-docked-left.png)
- [手机底部条右贴边](../official-host-review-artifacts-0.4.0-local.19/screenshots/44-mobile-dock-docked-right.png)
- [白底选择器与“已复制”](../official-host-review-artifacts-0.4.0-local.19/screenshots/33-selector-copied.png)

完整截图见 `official-host-review-artifacts-0.4.0-local.19/screenshots/`。

## 实测范围与边界

截图和交互来自隔离官方 SillyTavern 1.20.1 宿主里的同源真实预览页面，不是自制聊天样例。本轮覆盖整套示例追加与生效、6 材质真实 computed style、选择器框复制与发到代码区、手机 390 卡片、底部条拖拽与左右贴边折叠、纯 CSS 工作台与导入落点；没有把酒馆全部面板逐页点遍，也不把 10,463 项目录当作已逐项实测。

- **预览实例边界：** 预览是同源独立实例，与主页面共享同一浏览器存储（账号、localStorage）；两边运行状态彼此独立，但在预览里做的原生操作（切换角色、发送消息等）会写入共享存储。
- **预览 CSS 边界：** 预览 CSS 只在工作台打开期间临时注入，退出工作台连同预览页面一起移除；不会写入酒馆 `#customCSS`。由配方 / 属性生成的规则排在作品手写 CSS 前，手写规则可以覆盖前面的生成结果。
- **AI 为本地模拟：** 官方宿主测试中的 AI 请求由 Playwright 拦截为本机模拟 Chat Completions 响应，测试密钥是本机假值，未调用外部模型，不能据此判断真实服务的连通性、输出质量或费用。
- **材质实测条件：** 6 材质是在默认深色官方主题的 `.mes_text` 上、临时清空手写 CSS 后测得；不同主题、扩展或用户自己的 `!important` 规则仍可能改变最终显示，需要以实际页面为准。
- **复制与权限：** 优先使用 `navigator.clipboard`，在无权限或非安全上下文下回退到 `execCommand('copy')`；官方宿主实测在授予剪贴板权限的本地 Chromium 中逐字比对通过，未在实体手机浏览器上逐一验证。
- **视口模拟：** 桌面 / 平板 / 手机均为隔离 Chromium 视口（手机为 390×844 + 触摸事件模拟），不是实体手机或第三方客户端实测。
- **目录与卡片范围：** 147 张手写卡片与 9,880 个官方候选未逐个在真实酒馆页面点开核对；官方候选翻译来自英文词根与来源路径的静态推测，没把握的已标“推测：…”，并附来源文件与页面位置。

## 审阅包内容

审阅 ZIP 包含完整源文件（含本说明与 README）、静态与行为测试、官方宿主回归脚本与 JSON 报告、6 材质实测 JSON、真实页面截图，以及测试中导出的 CSS 文件。原始材料在 `official-host-review-artifacts-0.4.0-local.19/`。
