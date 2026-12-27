# 整站美化工作台版本说明 · 0.4.0-local.21

## 结论

这一版把“AI 许愿”页改成更直接的工作流：删掉顶部被圈出的介绍块和快捷按钮；聊天区变成很大的聊天窗口，右下角拖拽角可以用鼠标或手指上下拖动放大 / 缩小，松手记住高度且不遮挡输入框；底部改为“许愿箱”和“聊天”两个主按钮。许愿箱列出每次许愿的代码，点一项直接进入“CSS 代码”页并自动聚焦、全选这段代码，可以“保存到许愿项”或“取消修改”；长按许愿项可改名或删除，删除后进入垃圾桶并支持单项恢复和“恢复删除”；垃圾桶左侧“存档”把当前整套许愿内容存成一份存档，每次存档都会保留，长按可改名或删除，点存档可查看并复制当时许愿过的代码。聊天生成代码后先在临时草稿区和真实预览里预览，同意后自动起白话名字放进许愿箱并写入 CSS 代码区。导出完整 CSS、复制完整 CSS 和作品包内 CSS 的第一行逐字为 `/* 该美化使用美化拼贴插件，插件作者：Gugethub/长夜何其多*/`，作品资料页也显示这句，不添加打赏或付款提示。上一版的 10,463 项目录序号、25 套模板、层级说明等全部保留；右侧“配方与属性”本轮没有改结构，问题清单仍列在下面。

隔离官方宿主回归 **439 项全部通过**（0 失败、0 页面报错），`node --test` **83 项全部通过**，CSS 工具测试 8 项全部通过，`node --check` 全部 14 个顶层 JS 文件通过。25 套模板在本次官方宿主回归中继续逐套读取 computed style 确认生效。

改动前的完整备份保存在 `sillytavern-collage-styler-backups/pre-local21-20261228-0140.tar.gz`，SHA-256：`15573b92fa498690145b7a343923937f25fa379f5c3705cdc3df1e60bc722158`；改动前远端提交为 `59c18f1d1a9170c7e10e20d8bb587d022ce6182c`。

## 本轮主要改动

1. **删除 AI 许愿页顶部介绍块。** 去掉被圈出的介绍文字和“新手教程 / 模板库 / 整套示例”快捷按钮，`.cue-ve-assistant-intro` 与 `.cue-ve-assistant-links` 不再渲染；保留“第一次用：先填你的 AI 服务”和“AI 能看到的真实上下文”两个折叠项，教程、模板库入口仍在左栏“不知道从哪开始？”、代码页提示和说明弹窗里。
2. **大聊天窗口与右下角上下拖拽放大。** 聊天窗口默认 420px 高（最小 180px、最大 900px），窗口内部消息区占满；右下角有可见的 `↕` 拖拽角，按住上下拖动即可放大或缩小，桌面鼠标和手机单指触摸都能用，拖拽角也支持键盘聚焦后按 ↑ / ↓ 每次调整 40px。松手把高度写进项目 `wishBox.chatHeight`，下次打开保持；窗口变高会把下方输入框和按钮一起往下推，不遮挡输入框。
3. **底部“许愿箱”“聊天”双按钮。** 去掉旧的“许愿并生成代码”单按钮；输入框下方固定“许愿箱（数量）”和“聊天”两个主按钮，小字写明“点「聊天」发送想法并生成代码”，点“许愿箱”打开许愿箱面板。
4. **许愿箱条目。** 同意 AI 草稿时把代码和自动命名的白话名字放进许愿箱；相同代码再次同意会更新原条目并移到最前，不重复堆叠。面板列出每项的名字、摘要、代码开头、时间和字数，最多保留 40 项。**点一项**会关闭面板、切到“CSS 代码”页，把代码区换成这项的代码并自动聚焦、全选，同时显示“正在修改许愿项「…」”横幅：改完点“保存到许愿项”写回许愿箱，点“取消修改”恢复修改前的 CSS。**长按一项**（约 0.55 秒）弹出菜单，提供“✏️ 改名字”和“❌ 删除”，面板小字写明“点一项直接进入 CSS 代码并选中这段代码；长按一项会弹出铅笔改名和 ❌ 删除”。删除的条目进入垃圾桶（最多 40 项），点“垃圾桶”可“恢复这一项”，点“恢复删除”一次恢复全部。
5. **存档。** 垃圾桶左侧有“存档（把整套存下来）”按钮，把当前许愿箱整套内容复制成一份存档；每次存档都保留，最多 20 份、每份最多 40 项。点存档打开存档详情，可以看到并逐项复制、整套复制当时许愿过的代码；长按存档弹出菜单，提供“✏️ 改名字”“❌ 删除存档”和“查看存档内容”。
6. **聊天生成代码先临时预览。** AI 回复的代码先放在“AI 代码草稿 · 尚未保存”临时区域，并在真实预览里临时显示；标题会显示将自动标注的白话名字，可直接展开查看完整 CSS。点“同意并放进许愿箱”后自动命名、进入许愿箱并写入 CSS 代码区；点“丢弃草稿”保持原有 CSS 不变；也可以“去代码页检查”或继续聊。未配置 API 时本地教学助手仍可用。
7. **保存许愿项写回修复。** 进入许愿项编辑后，代码区改动先保存到项目 CSS；点“保存到许愿项”时从同一份归一化项目对象里找到对应条目再写回，避免重复归一化生成新对象导致写入落在旧对象上；保存后横幅消失、状态栏提示已保存，真实预览同步更新。
8. **导出、复制与署名。** 导出完整 CSS、复制完整 CSS、作品包内 `exportedCss` 和作品资料页都使用同一句固定署名，文件第一行逐字为 `/* 该美化使用美化拼贴插件，插件作者：Gugethub/长夜何其多*/`。导出完整 CSS 会把许愿箱里尚未包含在手写 CSS 中的条目按顺序拼进去并去重；不加打赏或付款提示。
9. **持久化与上限。** 许愿箱条目、删除项、存档和聊天窗口高度随项目 JSON 保存，导出作品包时带上，导入旧项目缺这些字段时容错为空；单条代码最多 120,000 字、整套许愿最多 240,000 字，条目 / 删除项 / 存档 / 存档内条目各有数量上限。
10. **右侧“配方与属性”本轮未改结构。** 只保留上一轮已修好的生成 CSS 生效逻辑；右侧问题清单见下文。

## 官方 SillyTavern 1.20.1 实测

候选 `0.4.0-local.21` 已在隔离官方 SillyTavern `1.20.1 release / 591f1eb` 实际装载。机器报告、材质实测 JSON 与可重跑脚本在 `official-host-review-artifacts-0.4.0-local.21/` 下。

### 本轮重点（local.21）

- **删除顶部介绍块：** `.cue-ve-assistant-intro`、`.cue-ve-assistant-links` 数量为 0；AI 服务配置和“AI 能看到的真实上下文”两个折叠项仍在；截图 `70-local21-wish-chat-large-window.png`。
- **大聊天窗口与拖拽角：** 默认窗口高度为 420px（实测与项目值误差不超过 3px）；右下角拖拽角可见且带 `aria-label="上下拖动调整聊天窗口高度"`；桌面鼠标向下拖拽从 420px 放大到 570px，向上拖拽从 570px 缩回 500px；放大后输入表单位于窗口下沿之后，不遮挡输入框；截图 `72-local21-chat-window-resized-desktop.png`。
- **底部双按钮与空许愿箱：** 底部恰好两个主按钮“许愿箱”“聊天”，小字说明各自作用；空许愿箱时“存档”和“垃圾桶”禁用，面板写明“许愿箱还是空的”“长按一项”“每次存档都会保留”；截图 `71-local21-wishbox-empty.png`。
- **草稿临时预览与自动命名：** 模拟 AI 返回紫色 `.mes_text` 代码后，临时草稿区标题为“AI 代码草稿 · 尚未保存 · 将命名为「…」”，可展开看到完整 CSS，按钮为“同意并放进许愿箱”“丢弃草稿”“去代码页检查”；未同意前作品 CSS 为空、许愿箱 0 项，真实预览临时显示紫色；同意后许愿箱出现 1 项、代码写入 CSS、按钮数量变 1，自动名字非空且不含空值占位；截图 `73-local21-chat-draft-temp-preview.png`、`74-local21-draft-accepted-wishbox.png`。
- **许愿箱条目与长按：** 条目显示自动命名的白话名字和“把聊天消息改成紫色”摘要；长按弹出“✏️ 改名字”“❌ 删除”；改名保存为“磨砂玻璃聊天气泡”；删除后许愿箱为空、垃圾桶和“恢复删除”可用；垃圾桶里点“恢复这一项”放回许愿箱，“恢复删除”一次恢复全部；截图 `78`–`81`。
- **存档：** 点“存档”后提示“已把当前整套 1 项许愿存成…”；再次存档变成 2 份且旧存档保留；长按存档弹出“✏️ 改名字”“❌ 删除存档”“查看存档内容”；改名“整套磨砂玻璃方案”成功；点存档进入详情，显示 1 项当时许愿代码，“复制这一项的代码”逐字写入剪贴板，整套复制可用；删除其中一份后另一份保留；截图 `75`–`77`。
- **点许愿项进入 CSS 代码区：** 点许愿项后关闭面板、切到“CSS 代码”页、显示“正在修改许愿项「磨砂玻璃聊天气泡」”横幅，代码区内容等于该项代码且自动聚焦并全选（`selectionStart = 0`、`selectionEnd = 长度`），真实预览立即显示该项的紫色；截图 `82-local21-wish-item-opens-css-code.png`。
- **保存与取消修改：** 把代码区改为绿色后点“保存到许愿项”，横幅消失、状态栏提示“已把修改保存到许愿项「磨砂玻璃聊天气泡」”，项目 CSS 和许愿项代码都为绿色，真实预览同步变绿；截图 `83-local21-wish-edit-saved.png`。再次进入修改后点“取消修改”，横幅消失、许愿项代码保持绿色、预览回到绿色。
- **导出、复制、作品包与重新导入：** 导出完整 CSS 第一行逐字为用户指定署名，包含许愿箱绿色代码且相同内容只出现一次，无打赏 / 付款提示；复制完整 CSS 与导出内容逐字相同、首行同为署名；导出的作品包 `version = 6`，`wishBox.items` 含改名后的条目与绿色代码，`wishBox.archives` 含“存档 1”及紫色代码，`exportedCss` 首行同为署名且绿色代码只出现一次；重新导入后条目、名字、存档恢复；截图 `84-local21-exported-and-imported-wishbox.png`。
- **手机 390×844：** 聊天窗口默认高度 500px、宽度约 368px，不超过 390；拖拽角在屏幕内且为 60×48px；单指触摸向上从 500px 缩到 440px、向下从 440px 放大到 550px，页面无横向溢出；许愿箱弹窗完整显示在 390 宽内，条目和剩余存档可见；触摸长按许愿项弹出铅笔改名和 ❌ 删除；截图 `85`–`89`。
- **界面卫生与哨兵：** local.21 整个工作台界面与作品包不出现空值占位或禁用词；全部许愿箱、存档、拖拽与导出流程期间，官方 `#customCSS` 哨兵始终保持原文；浏览器 `pageerror` / console error 为 0。

### 关键截图

- [大聊天窗口与底部双按钮](../official-host-review-artifacts-0.4.0-local.21/screenshots/70-local21-wish-chat-large-window.png)
- [空许愿箱与禁用按钮](../official-host-review-artifacts-0.4.0-local.21/screenshots/71-local21-wishbox-empty.png)
- [桌面鼠标拖拽放大聊天窗口](../official-host-review-artifacts-0.4.0-local.21/screenshots/72-local21-chat-window-resized-desktop.png)
- [聊天草稿临时预览](../official-host-review-artifacts-0.4.0-local.21/screenshots/73-local21-chat-draft-temp-preview.png)
- [同意后自动命名进许愿箱](../official-host-review-artifacts-0.4.0-local.21/screenshots/74-local21-draft-accepted-wishbox.png)
- [许愿项与多次存档](../official-host-review-artifacts-0.4.0-local.21/screenshots/75-local21-wishbox-item-and-archives.png)
- [存档详情与可复制代码](../official-host-review-artifacts-0.4.0-local.21/screenshots/77-local21-archive-detail.png)
- [长按许愿项改名删除](../official-host-review-artifacts-0.4.0-local.21/screenshots/78-local21-wish-item-longpress.png)
- [点许愿项进入 CSS 代码并全选](../official-host-review-artifacts-0.4.0-local.21/screenshots/82-local21-wish-item-opens-css-code.png)
- [保存修改回许愿项](../official-host-review-artifacts-0.4.0-local.21/screenshots/83-local21-wish-edit-saved.png)
- [导出与重新导入许愿箱](../official-host-review-artifacts-0.4.0-local.21/screenshots/84-local21-exported-and-imported-wishbox.png)
- [手机大聊天窗口](../official-host-review-artifacts-0.4.0-local.21/screenshots/85-local21-mobile-wish-chat-window.png)
- [手机触摸拖拽调整高度](../official-host-review-artifacts-0.4.0-local.21/screenshots/86-local21-mobile-chat-resized-by-touch.png)
- [手机许愿箱与长按菜单](../official-host-review-artifacts-0.4.0-local.21/screenshots/87-local21-mobile-wishbox.png)
- [全部 local.21 截图目录](../official-host-review-artifacts-0.4.0-local.21/screenshots/)

### 25 套模板在官方 SillyTavern 1.20.1 真实预览里的 computed style 实测

每套模板都在隔离官方宿主中通过代码区填入完整模板 CSS，等待作品 `customCss` 与预览样式更新，再读取当前可见元素的 computed style，并逐张截图（`screenshots/60-template-*.png`）。完整断言记录在 `official-host-review-artifacts-0.4.0-local.21/official-host-regression.json`。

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

默认“AI 许愿”入口、本地模拟 API 上下文与隐私、草稿接受 / 丢弃 / 去代码页、真实预览原生抽屉 / 世界书 / 扩展页、跨源恢复与外链拦截、专注预览不重载、11 章教程、目录序号与中文搜英文、左栏标题与卡片、预览按序号搜索与高亮、25 套模板、平板与手机 390 布局、退出后预览节点清理干净；6 种材质在真实 `.mes_text` 上仍全部生效（`material-presets-verified.json`）。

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

## 改动文件（相对 local.20）

- `manifest.json`：版本升到 `0.4.0-local.21`，作者 `Gugethub`。
- `visual-editor.js`：删除 AI 许愿页顶部介绍块与快捷按钮；大聊天窗口与右下角拖拽角（鼠标 / 触摸 / 键盘，高度写入项目）；底部“许愿箱”“聊天”双按钮；许愿箱面板、条目点击进入 CSS 代码并全选、保存 / 取消修改横幅；长按改名 / 删除；垃圾桶单项恢复与全部恢复；存档、存档详情与复制；聊天草稿自动命名进许愿箱；导出 / 复制 / 作品包首行固定署名与许愿箱代码去重拼接；保存许愿项写回修复。
- `style.css`：大聊天窗口、拖拽角、双按钮、许愿箱 / 存档 / 垃圾桶 / 长按菜单 / 修改横幅样式，以及手机 390 适配；删除旧介绍块样式。
- `tools/local21-wishbox-chat.test.mjs`：新增本轮 8 项测试。
- `tools/local19-polish.test.mjs`、`tools/local20-serial-hierarchy-templates.test.mjs`、`tools/visual-editor-code-first.test.mjs`、`tools/visual-editor-self-review.test.mjs`、`tools/visual-editor-tutorial-recipe.test.mjs`：旧版本号、旧入口文案与移动端入口断言适配 local.21。
- `README.md`、`REVIEW.md`：更新为 local.21 说明。

## 测试命令与结果

| 命令 | 结果 |
| --- | --- |
| `node --check`（全部 14 个顶层 JS 文件） | 通过 |
| `node --test tools/*.test.mjs` | **83 项通过**，0 失败 |
| `node tools/css-tools.test.mjs` | 8 项通过，0 失败 |
| `python3 run_official_host_review.py`（隔离官方 SillyTavern 1.20.1 / 591f1eb，127.0.0.1:8769） | **439 项通过**，0 失败，`pageerror` / console error 为 0，manifest 读回 `0.4.0-local.21`，105 张截图（local.21 新增 20 张，编号 70–89） |

## 实测范围与边界

截图和交互来自隔离官方 SillyTavern 1.20.1 宿主里的同源真实预览页面，不是自制聊天样例。本轮覆盖顶部介绍块删除、大聊天窗与鼠标 / 触摸拖拽、双按钮、草稿临时预览与自动命名、许愿箱条目点击进入 CSS 代码并全选、保存 / 取消修改、长按改名 / 删除、垃圾桶恢复、存档 / 改名 / 删除 / 详情复制、导出 / 复制 / 作品包署名与去重、重新导入、手机 390 布局、`#customCSS` 哨兵、25 套模板与 6 种材质及原有回归基线；没有把酒馆全部面板逐页点遍，也不把 10,463 项目录当作已逐项实测。

- **许愿箱上限：** 许愿箱条目最多 40 项、垃圾桶最多 40 项、存档最多 20 份、每份存档最多 40 项；单条代码最多 120,000 字，整套许愿最多 240,000 字。超过上限时多出的内容会被截断或不保留，界面不会单独弹出“已超出上限”的提示。
- **长按手势：** 长按判定约 0.55 秒，松手后 0.9 秒内会抑制一次点击以免误触；桌面上右键也会弹出同一菜单。手指移动超过 12px 会取消长按。
- **聊天窗口高度：** 默认 420px，范围 180–900px；高度随项目保存，但窗口很矮时仍会保留最少 180px，不会缩到看不见。
- **预览实例边界：** 预览是同源独立实例，与主页面共享同一浏览器存储（账号、localStorage）；两边运行状态彼此独立，但在预览里做的原生操作（切换角色、发送消息等）会写入共享存储。
- **预览 CSS 边界：** 预览 CSS 只在工作台打开期间临时注入，退出工作台连同预览页面一起移除；不会写入酒馆 `#customCSS`。由配方 / 属性生成的规则排在作品手写 CSS 前，手写规则可以覆盖前面的生成结果。
- **AI 为本地模拟：** 官方宿主测试中的 AI 请求由 Playwright 拦截为本机模拟 Chat Completions 响应，测试密钥是本机假值，未调用外部模型，不能据此判断真实服务的连通性、输出质量或费用。
- **材质实测条件：** 6 材质是在默认深色官方主题的 `.mes_text` 上、临时清空手写 CSS 后测得；不同主题、扩展或用户自己的 `!important` 规则仍可能改变最终显示，需要以实际页面为准。
- **复制与权限：** 优先使用 `navigator.clipboard`，在无权限或非安全上下文下回退到 `execCommand('copy')`；官方宿主实测在授予剪贴板权限的本地 Chromium 中逐字比对通过，未在实体手机浏览器上逐一验证。
- **视口模拟：** 桌面 / 平板 / 手机均为隔离 Chromium 视口（手机为 390×844 + 触摸事件模拟），不是实体手机或第三方客户端实测。
- **目录与卡片范围：** 147 张手写卡片与 9,880 个官方候选未逐个在真实酒馆页面点开核对；官方候选翻译来自英文词根与来源路径的静态推测，没把握的已标“推测：…”，并附来源文件与页面位置。
- **模板与外部图源：** 25 套模板逐套在官方宿主预览验证了 computed style，但蝴蝶模板依赖公开图源 `https://pic1.imgdd.cc/i/034k370sI1139RSy7pLYma.png` 可访问；如果图源失效或换图，需要改模板注释里标出的那一行。九宫格模板使用内嵌 SVG 占位图，换图时需同步改 `border-image-slice`。

## 审阅包内容

审阅 ZIP 包含完整源文件（含本说明与 README）、静态与行为测试、官方宿主回归脚本与 JSON 报告、材质实测 JSON、真实页面截图、测试中导出的 CSS 文件与带许愿箱 / 存档的作品包文件。原始材料在 `official-host-review-artifacts-0.4.0-local.21/`。
