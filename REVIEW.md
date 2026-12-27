# 整站美化工作台版本说明 · 0.4.0-local.16

## 结论

这一版回应了玩家本轮的四类反馈，并在隔离官方 SillyTavern 宿主上把回归扩到 **183 项全部通过**（0 失败、0 页面报错），截图 24 张：

1. 手机端“选区域”列表每行被截断、右侧“说明”弹出的小框像空白 → 列表行改为白话名 + 可换行的选择器代码，“说明”改为真正的详细弹窗（手机全屏）。
2. “说明”要细致、可复制，每个东西都有大白话或官方术语 → 新增统一说明弹窗：白话解释、官方/前端术语对照、怎么用、示例代码、来源与“当前预览是否命中”；每个可复制项点前面或点“复制”都能写入剪贴板并显示“已复制”。
3. 新手不知道类名，聊天要能教，最好写参考 → 新增 10 章新手教程（含术语小词典、完整参考示例）与“本地教学助手”：未配置 AI 时也能在许愿框提问，得到白话步骤和参考类名；接上 AI 后回复也会带步骤和参考类名，可点“说明”或“发到代码区”。
4. 预览“重新载入预览”固定悬浮挡画面；预览点选后类名应能直接发到代码区；美化的创作模型要看得懂（`:root` 变量、字体、图源/图床、材质面、纹理、裁剪、质感、边距、位置、层级） → “重新载入预览”收进默认折叠的“预览工具”开关；点选面板新增“类名发到代码区”（追加空规则、不覆盖原代码）；“配方与属性”新增配方卡（材质面 / 纹理 / 裁剪 / 质感 / 边距 / 位置 / 旋转 / 缩放 / 层级）和 `:root` 全局变量卡（颜色 / 字体 / 图片直链 / 文字数值）。

AI 许愿仍是默认主入口，同源真实整页预览、本地 CSS / JS 文件流程、手写代码、不写入或修改 `#customCSS` 等约束全部保留并继续通过回归。

改动前的完整备份保存在工作区同级的 `sillytavern-collage-styler-backups/pre-tutorial-recipe-20261227-1513.tar.gz`，SHA-256：`d1c188aa2a5ae821ce3843d0fd169cf4fc20ce75c288bd4861eb8a5d477c4d32`。

## 逐项实现

1. **手机列表截断与空白“说明”（已修）。** 旧版每行只把选择器挤在窄列里，且“说明”是行内 `<details>` 浮层，手机上一挤就只剩窄条、内容像空白。现在每个区域行显示白话名（允许换行）和 `<code>` 选择器（小字、可任意断行），右侧“说明”按钮独立成行、手机端高 ≥44px，点击打开统一弹窗；手机端弹窗全屏（`100vw × 100dvh`）、内容可滚动。
2. **“说明”弹窗（新增）。** 左侧目录的“说明”、点选面板的“说明”、聊天参考类名的“说明”都走 `renderInfoModal`：区域白话名与说明、酒馆位置/分组与选择器、官方术语对照、具体用法、参考代码块（点一下或点“复制”复制）、来源（整理目录 / 官方源码候选 / 点选）、以及“预览命中”状态——由 `describeTarget(target, { live })` 实时在预览 iframe 里 `querySelectorAll` 统计可见元素数量，读不到预览时如实说明。弹窗底部可直接“打开新手教程”跳到对应章节。
3. **复制是真功能（已核实）。** 统一走 `copyFromButton`：读取按钮上的 `data-ve-copy` 或 `data-ve-copy-target` 指向的代码框/文本；`copyTextToClipboard` 优先 `navigator.clipboard.writeText`，被内嵌浏览器或权限拒绝时回退到隐藏 `textarea + execCommand('copy')`；复制成功后按钮短暂显示“已复制”。官方宿主实测用真实剪贴板逐项比对：选择器、参考代码、教程示例代码、配方 CSS（含内嵌纹理 data URI）、`:root` 代码、当前编辑器 CSS 全部与预期一致。
4. **新手教程与术语（新增）。** `beauty-guide.js` 内置 10 章 `GUIDE_CHAPTERS`：一套美化的组成、类名/选择器、`:root` 全局变量、图源与图床、材质面/纹理/质量、边距/位置/层级、优先级与 `!important`、完整参考（`:root` → 消息气泡）、怎么对 AI 许愿、术语小词典（15 个白话 ↔ 官方词条）。教程弹窗左侧章节导航（手机横向滚动）、每章白话步骤、术语卡、可复制示例代码、相关区域链接；另有 488 字速查表与每类选项的白话说明。
5. **AI 许愿教新手（新增）。** 发给 AI 的上下文新增 `references`（最多 16 条目录参考类名）与 `cheatSheet`，系统提示要求教新手时给出“照着做”的步骤（最多 6 条参考）。`validateCodeDraft` 允许并校验 `steps`（≤8 条）和 `references`（≤12 条）；AI 回复里的参考类名会按选择器回连到目录 `targetId`，因此“说明”按钮和弹窗对 AI 给的类名同样可用。未配置 AI 时走 `localTeachReply`：按问题在教程与 10,455 项目录里检索，生成白话讲解、步骤和带“说明 / 发到代码区”的参考类名，并明确标注“本地教学助手（未连接 AI）”、不改代码。
6. **重新载入预览可收起（已改）。** 旧版左下角常驻一整条“重新载入预览”挡画面。现在只显示小巧的“预览工具”开关（`aria-expanded=false`，默认收起），点开才出现预览尺寸与“重新载入预览”；加载失败或预览跳到酒馆以外时自动展开提醒，点重载或打开/关闭工作台后自动收起。手机端开关与面板按钮高度 ≥40px。
7. **点选后类名直接发到代码区（新增）。** 点选面板新增“类名发到代码区”：把 `/* 白话名 */\n选择器 {\n  \n}\n` 追加到现有手写 CSS 末尾，切到“CSS / JS 代码”页并把该区域记入“最近点选的类名”（可再次插入或复制）；原代码一字不动。聊天里的参考类名也有“发到代码区”。
8. **配方与 `:root` 全局变量（新增创作模型）。** `beauty-guide.js` 提供 7 种材质面、5 种纹理、5 种裁剪、7 种质感与默认配方规范化；`recipeDeclarations()` 把配方翻成 `background-color / background-image / backdrop-filter / border / box-shadow / border-radius / margin / translate / rotate / scale / z-index` 等声明，`generateCss()` 中配方声明排在单项属性之后（因此点“毛玻璃”时玻璃底色、模糊和描边能压过默认属性），手写 CSS 仍排在最后。全局变量支持颜色、字体、图片直链、文字/数值四类，`sanitizeVarName()` 规范 `--变量名`，`themeVarsCss()` 生成 `:root` 与可选的“字体用到全站文字”规则，无效值不写入 CSS。配方与 `themeVars` 都写入作品包并可导出/导入恢复；“恢复默认配方”只重置当前区域配方。
9. **导入本地与复制（已核实非假功能）。** 官方宿主实测覆盖：清空作品后从本地 JSON 导入基线作品、导出 CSS / JS 下载文件、再导入、配方与变量写入后导出作品包含对应数据；剪贴板比对见第 3 条。

## 改动文件（相对 local.15）

- `beauty-guide.js`（新增）：材质 / 纹理 / 裁剪 / 质感预设与配方规范化、`recipeDeclarations` / `recipeCssText`、`:root` 变量规范化与 `themeVarsCss`、10 章教程与术语、`describeTarget`、`searchTargets` / `localTeachReply`、`copyTextToClipboard`。
- `site-preview.js`：quick 条改为默认折叠的“预览工具”开关 + 面板（`data-live="quick-panel"`），丢失/失败自动展开、重载后收起；点选面板新增“发到代码区”“复制选择器”，导出 `countMatches`、`onSendToCode`。
- `visual-editor.js`：说明弹窗、教程弹窗、通用弹窗与复制反馈；点选发代码与最近点选类名；配方卡、全局变量卡；生成 CSS 接入配方与 `:root`；AI 上下文 / 系统提示 / 草稿校验支持步骤与参考类名并回连目录；本地教学助手；作品导入导出包含 `recipe` / `themeVars`。
- `style.css`：删除旧行内说明浮层，新增弹窗、术语卡、教程导航、配方卡、全局变量、最近点选、复制反馈等样式，手机端弹窗全屏与 ≥40–44px 点击区。
- `tools/visual-editor-tutorial-recipe.test.mjs`（新增）：11 项测试，覆盖配方声明与 `:root` 生成、变量名净化、教程章节与术语、说明与命中描述、本地教学回复、AI 草稿校验、模板与样式静态断言。
- `tools/visual-editor-code-first.test.mjs`：版本断言改为 `.16`。
- `manifest.json`：版本升到 `0.4.0-local.16`。
- `README.md`、`REVIEW.md`：更新为 local.16 的说明、测试数字与边界。

## 测试命令与结果

| 命令 | 结果 |
| --- | --- |
| `node --check visual-editor.js`、`node --check beauty-guide.js`、`node --check site-preview.js` | 通过 |
| `node --test tools/*.test.mjs` | **44 项通过**，0 失败（原有 33 项 + 新增 11 项） |
| `node tools/css-tools.test.mjs` | 8 项通过，0 失败 |
| `python3 run_official_host_review.py`（隔离官方 SillyTavern 1.20.1 / 591f1eb，127.0.0.1:8769） | **183 项通过**，0 失败，`pageerror` / console error 为 0，模拟 AI 端点收到 2 次请求 |

## 官方 SillyTavern 宿主验证

候选 `0.4.0-local.16` 已在隔离官方 SillyTavern `1.20.1 release / 591f1eb` 实际装载。机器报告与可重跑脚本分别在 [official-host-regression.json](../official-host-review-artifacts-0.4.0-local.16/official-host-regression.json) 与 [run_official_host_review.py](../official-host-review-artifacts-0.4.0-local.16/run_official_host_review.py)。

本轮新增 / 更新的实测结果：

- **默认折叠的预览工具：** 进入工作台后 `[data-live="quick-panel"]` 与“重新载入预览”隐藏、开关 `aria-expanded=false`；点开可见预览尺寸和重载按钮；点重载后自动收起且仍是同源真实酒馆页面；手机 390×844 下开关高度 ≥40px。
- **本地教学助手：** 未配置 AI 时提问“新手怎么美化聊天气泡，我不知道类名”，回复标题含“本地教学助手（未连接 AI）”、有 ≥3 条步骤和参考类名；点参考类名的“说明”打开对应弹窗，点“发到代码区”切到代码页并追加空规则、记入最近点选。
- **AI 教学与参考类名：** 本地模拟 AI 回复带 3 条步骤和 `.mes_text` 参考类名，聊天里渲染成列表和可点击代码块；丢弃草稿后参考类名的“说明”打开详细弹窗，“发到代码区”在原代码后追加空规则不覆盖；再次许愿接受后写入作品。
- **说明弹窗与复制：** 目录行完整显示白话名与选择器、无截断；弹窗包含白话说明、选择器、术语、参考代码、来源与预览命中；复制选择器、复制参考代码、复制教程示例代码、复制配方 CSS、复制 `:root` 代码、复制当前编辑器代码全部与剪贴板逐字一致，按钮显示“已复制”。
- **教程弹窗：** 10 章导航、`root-vars` 章含 `:root` 示例、“下一章”可切换；手机上从许愿页“打开新手教程”进入即全屏（390×844）、可滚动。
- **配方与全局变量：** 点“毛玻璃”后预览注入的样式立刻含 `backdrop-filter: blur(12px)`、玻璃底色与描边；加噪点纹理、圆角卡片、悬浮投影后配方预览含 `backdrop-filter / box-shadow / border-radius`；上边距填 12 后预览 `margin-top` 计算值为 12px；加字体变量生成 `:root` 与 `font-family: var(--theme-font)`；恢复默认配方、删变量后回到原状。
- **手机布局：** 许愿页、教程弹窗、目录行、说明弹窗、配方卡与全局变量卡均无横向溢出；配方卡点“毛玻璃”、加字体变量、恢复默认在手机上同样生效。
- **回归基线：** 默认“AI 许愿”入口、本地模拟 API 上下文与隐私、草稿接受/丢弃/去代码页、原生抽屉/世界书/扩展页、跨源恢复与外链拦截、专注预览不重载、平板与手机布局、`#customCSS` 哨兵全程未变、退出后预览节点清理干净。

### 官方宿主截图

- [01 · 桌面默认进入“AI 许愿”聊天主入口（左下角只有折叠的“预览工具”开关）](../official-host-review-artifacts-0.4.0-local.16/screenshots/01-default-wish-chat-entry.png)
- [02 · 在预览里点原生顶栏图标打开角色管理抽屉](../official-host-review-artifacts-0.4.0-local.16/screenshots/02-preview-native-character-drawer.png)
- [03 · 切到代码页手写 CSS 后预览里刚打开的角色抽屉即时变色](../official-host-review-artifacts-0.4.0-local.16/screenshots/03-preview-css-applies-on-native-drawer.png)
- [04 · 在预览里打开原生世界书面板](../official-host-review-artifacts-0.4.0-local.16/screenshots/04-preview-native-world-info.png)
- [05 · 在预览里切到原生扩展设置页](../official-host-review-artifacts-0.4.0-local.16/screenshots/05-preview-native-extensions-page.png)
- [06 · 在预览里点选真实聊天消息](../official-host-review-artifacts-0.4.0-local.16/screenshots/06-preview-pick-real-element.png)
- [07 · 许愿后草稿卡片与聊天留在许愿页，CSS 草稿临时作用在预览页面](../official-host-review-artifacts-0.4.0-local.16/screenshots/07-preview-ai-wish-draft.png)
- [07b · 点“去代码页检查”后草稿就在可编辑代码区](../official-host-review-artifacts-0.4.0-local.16/screenshots/07b-code-page-ai-draft.png)
- [08 · 整页专注预览（同一份真实酒馆页面放大到全窗口）](../official-host-review-artifacts-0.4.0-local.16/screenshots/08-focus-preview-full-page.png)
- [09 · 平板布局：真实预览 + 右侧 AI 许愿抽屉](../official-host-review-artifacts-0.4.0-local.16/screenshots/09-tablet-wish-chat-live-preview.png)
- [10 · 手机全屏真实预览页（390×844 逻辑视口）](../official-host-review-artifacts-0.4.0-local.16/screenshots/10-mobile-real-tavern-preview.png)
- [11 · 手机进入工作台默认落在 AI 许愿聊天页](../official-host-review-artifacts-0.4.0-local.16/screenshots/11-mobile-wish-chat.png)
- [12 · 桌面窗口选“手机”预览设备：预览变 390 宽，工作台仍是桌面三栏](../official-host-review-artifacts-0.4.0-local.16/screenshots/12-desktop-mobile-device-preview.png)
- [13 · 预览被导航到跨域页面后的恢复提示与自动展开的重载面板](../official-host-review-artifacts-0.4.0-local.16/screenshots/13-preview-lost-recovery.png)
- [14 · 未配置 AI 时的本地教学助手回复（步骤 + 参考类名）](../official-host-review-artifacts-0.4.0-local.16/screenshots/14-local-teaching-reply.png)
- [15 · 预览点选后“类名发到代码区”：在现有 CSS 后追加空规则](../official-host-review-artifacts-0.4.0-local.16/screenshots/15-pick-sent-to-code.png)
- [16 · 区域“说明”详细弹窗（白话、术语、参考代码、来源与预览命中）](../official-host-review-artifacts-0.4.0-local.16/screenshots/16-target-info-modal.png)
- [17 · 10 章新手教程弹窗（章节导航、示例代码可复制）](../official-host-review-artifacts-0.4.0-local.16/screenshots/17-guide-modal.png)
- [18 · 配方卡（毛玻璃 / 噪点 / 圆角 / 悬浮投影 / 边距）与 `:root` 全局变量](../official-host-review-artifacts-0.4.0-local.16/screenshots/18-recipe-and-root-vars.png)
- [19 · 手机全屏新手教程弹窗](../official-host-review-artifacts-0.4.0-local.16/screenshots/19-mobile-guide-modal.png)
- [20 · 手机“选区域”列表：白话名 + 换行选择器，不再截断](../official-host-review-artifacts-0.4.0-local.16/screenshots/20-mobile-target-list.png)
- [21 · 手机全屏“说明”弹窗](../official-host-review-artifacts-0.4.0-local.16/screenshots/21-mobile-target-info-modal.png)
- [22 · 手机配方卡与全局变量卡](../official-host-review-artifacts-0.4.0-local.16/screenshots/22-mobile-recipe-and-vars.png)
- [23 · 手机展开“预览工具”面板后的尺寸与“重新载入预览”](../official-host-review-artifacts-0.4.0-local.16/screenshots/23-mobile-quick-expanded.png)

## 实测范围与边界

截图和交互来自隔离官方 SillyTavern 1.20.1 宿主里的同源真实预览页面，不是自制聊天样例。实测覆盖默认许愿入口、示例填入、本地教学、AI 步骤与参考类名、说明弹窗与复制、10 章教程、预览工具折叠与重载、点选发代码、配方与 `:root`、代码手写与本地导入导出、原生顶栏抽屉 / 世界书 / 扩展页、专注预览、设备切换、跨源离开与恢复、外链拦截、关闭在途请求、手机横滑与触摸排除；并未把酒馆全部面板逐页点遍，也不把 10,455 项目录当作已逐项实测。

- **预览实例边界：** 预览是同源独立实例，与主页面共享同一浏览器存储（账号、localStorage）；两边运行状态彼此独立，但在预览里做的原生操作（切换角色、发送消息等）会写入共享存储。
- **加载时间：** 预览是一份完整酒馆页面，首次加载约 3～6 秒；切换专注预览、切设备不重新加载。
- **AI 为本地模拟：** 请求由 Playwright 拦截为本机模拟 Chat Completions 响应，测试密钥是本机假值，未调用外部模型，不能据此判断真实服务的连通性、输出质量或费用。真实模型“带步骤 / 参考类名 / 夹带解释文字”的回复只用构造样本在单测和模拟端点里验证，没有用真实模型实测。
- **本地教学范围：** 未配置 AI 时的回答来自内置 10 章教程与 10,455 项目录的关键词检索，是固定白话讲解与参考类名，不会改代码，也不会像真实模型那样自由发挥；更细的问题仍建议配置 AI 或打开教程弹窗。
- **毛玻璃的验证方式：** 无头 Chromium 对 `backdrop-filter` 的计算值一律返回 `none`（连内联 `style.backdropFilter='blur(12px)'` 也一样），因此该项检查改为验证预览 iframe 里注入的规则文本包含 `backdrop-filter: blur(12px)`、玻璃底色和描边，并单独验证配方其他声明的计算值（如边距 12px）；不把无头浏览器的计算值当作真实渲染效果。
- **复制与权限：** 优先使用 `navigator.clipboard`，在无权限或非安全上下文下回退到 `execCommand('copy')`；官方宿主实测在授予剪贴板权限的本地 Chromium 中逐字比对通过，未在实体手机浏览器上逐一验证。
- **视口模拟：** 桌面 / 平板 / 手机均为隔离 Chromium 视口（手机为 390×844 + 触摸事件模拟），不是实体手机或第三方客户端实测。

## 审阅包内容

审阅 ZIP 包含完整源文件（含本说明与 README）、静态与行为测试、官方宿主回归脚本与 JSON 报告、二十四张真实页面截图，以及测试中导出的 CSS / JS 文件。可在 [official-host-review-artifacts-0.4.0-local.16](../official-host-review-artifacts-0.4.0-local.16/) 查看本地原始材料。
