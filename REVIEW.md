# 整站美化工作台版本说明 · 0.4.0-local.18

## 结论

这一版只做两件事：**点选区域 / 项目卡片时在真实预览里明显高亮**，以及**把选择器变成可点击复制的浅色“类名”条，并让每个类名的说明只讲它自己**。在隔离官方 SillyTavern 1.20.1 宿主上回归 **257 项全部通过**（0 失败、0 页面报错、0 `undefined`），截图 40 张（新增 9 张）。提交前最终复核又修正了分类、范围说明、`:root`、`opacity` 与未登记前缀推测标记的若干错误，并补了 2 项回归测试（现共 60 项）；修正后重新跑了全部测试和同一套 257 项官方宿主回归。

1. 选区域列表整行、以及“项目已添加内容”卡片，现在点一下就会滚动到真实预览里的匹配元素，用橙色 4px 描边 + 半透明覆盖层框出当前项，其他匹配项用金色 2px 框出；当前项带 `1/2 · 名称` 编号标签，顶部状态条显示“共 2 处，已高亮全部（当前第 1 处）”，可点“下一处”循环，也可“取消高亮”。
2. 当前预览里没有匹配时不再毫无反应：状态条会显示“当前预览里没找到它，可能要先打开某个面板，或这个类名在当前酒馆版本里没有出现。”；匹配到了但都被隐藏时会说明“匹配到 N 处，但它们现在都被隐藏或还没显示；先打开对应面板再点一次。”
3. 选区域列表每行都能一眼对应“文字 ↔ 预览位置”：白话名、所在位置（“在哪：03 聊天消息的整体外观”）、状态、选择器类名条，点行即高亮；平板会自动收起编辑抽屉，手机自动切到预览页，让被框出来的区域直接露出来。
4. 选择器条改成插件自己的浅色高对比“类名”条：等宽、可换行、完整显示不截断；点一下复制选择器原文（如 `#chat .mes .mes_text`）并显示“已复制”，状态栏同步提示“已复制选择器原文”；旁边保留“发到代码区”追加空规则。目录行和“项目已添加内容”卡片都支持。
5. 每个类名的“说明”不再跳总说明，而是只讲它自己：它是什么、英文逐词白话、推测用途、3～5 个可复制美化效果、层级与优先级、建议写在哪一层、怎么用步骤、用了之后出 bug 怎么调（字看不清 / 被盖住 / 手机溢出 / 按钮点不到 / 影响别处 / 夜间日间失效 / 改了没反应 / 图片不显示），弹窗里还有“在预览里高亮这块”按钮。
6. 总说明里的错误已修正：`.mes_text` 的说明强调它主要影响正文文字，消息外层或内容区的底色可试父级 `.mes` 或 `.mes_block`，头像和按钮要分别检查 `.mesAvatarWrapper` / `.avatar` 与 `.mes_buttons`；没有手写卡片的类名也会按类别生成对应的效果与代码，不再所有类名共用一段模板话。最终复核把范围说明改得更谨慎：当选择器本身就是 `.mes` 或 `.mes_block` 时不再叫用户“写到父级”，文字盒的背景、圆角和投影也可能直接画在文字盒上。
7. 官方源码候选的白话翻译修正了前后缀和分词：`.no-blur` → “去掉模糊 / 不模糊（`no = 不加/没有，blur = 模糊`）”，并处理 `no- / un- / is- / has- / with- / without-`、连字符分词、驼峰分词；只有明确登记的 `PREFIX_COMBOS`（如 `.no-blur`、`.is-hidden`、`.without-icon`）算确定翻译，未登记但词根能猜出的自动拼接与含未知词的选择器都标“推测”，并附来源文件和页面位置，不再出现“不认识：no”这类残缺翻译。

AI 许愿仍是默认主入口，同源真实整页预览、本地 CSS / JS 文件流程、手写代码、不写入或修改 `#customCSS` 等约束全部保留并继续通过回归。

改动前的完整备份保存在 `sillytavern-collage-styler-backups/pre-preview-highlight-20261227-2018.tar.gz`，SHA-256：`884eb3103b60bad42e57eb76d8ca4659f281c6c8efc0e2609509d0344a562f26`。

## 逐项实现

1. **点卡片 → 真实预览明显高亮（新增）。** `site-preview.js` 新增高亮层 `#cue-ve-live-highlight-layer`：查询匹配元素时先清理伪元素、滚动条和动态伪类；有可见匹配时滚动到当前项、为每个可见匹配画固定定位的框，当前项橙色 `#ff7a00` 4px 边框 + `rgba(255,122,0,0.22)` 覆盖层 + 编号标签，其他项金色 `#ffc247` 2px 边框；窗口变化或滚动后自动重画。新增 `highlightSelector`、`highlightNext`、`clearHighlight`、`getHighlightState` 和 `onHighlight` 回调，返回 `{ active, total, shown, index, selector, usedSelector, label, message }`。预览未加载完、没有匹配、匹配全隐藏三种情况都有明确文案，不会假装成功。
2. **“文字 ↔ 预览位置”一眼对应（新增）。** 目录行改为整行可点（`data-ve-action="add-target"`），主区依次显示白话名、状态（如“已在项目中 · 点一下选中并高亮”）、所在位置（“在哪：…”）；右侧是浅色选择器类名条和“说明”按钮。点行后调用 `focusPreviewForSelection()`：桌面不动布局，平板自动收起编辑抽屉并同步 DOM，手机自动切到预览画布，再高亮匹配元素；顶部出现高亮状态条，包含当前文案、“下一处”（多处时才显示）和“取消高亮”。项目卡片同样整卡可点，点击后选中并高亮。
3. **选择器变成可点击复制的“类名”条（已改）。** 目录行和项目卡片都使用 `.cue-ve-selector-chip`：浅色背景、深色等宽文字、高对比边框，完整显示选择器原文不截断、可换行；整条按钮带 `data-ve-action="copy-selector"` 与 `data-ve-selector`，点一下把选择器原文写入剪贴板（不带注释），按钮内显示“已复制”并在约 1.6 秒后恢复，状态栏提示“已复制选择器原文：…”。旁边保留“发到代码区”，在现有 CSS 后追加空规则。说明弹窗里的“复制选择器”按钮也继续逐字复制。
4. **每个类名的说明只讲它自己（已改）。** `beauty-guide.js` 新增 `selectorHierarchy`、`selectorWriteWhere`（4 项：代码区、配方、自定义 CSS、临时预览）、`selectorBugFixes`（8 项：字看不清、被别的层盖住、手机溢出、按钮点不到、影响别处、夜间 / 日间失效、改了没反应、图片不显示），`describeTarget` 返回 `wordBreakdown` / `guessedUse` / `hierarchy` / `writeWhere` / `bugFixes`。弹窗新增“逐词拆开看”“层级与优先级”“写在哪里合适”“用了之后出 bug 怎么调”“在预览里高亮这块”；原有的“能改成什么样”“图怎么换”“常见翻车”“术语大白话”和所有复制按钮保留。弹窗内容按选择器类别生成，不再千篇一律。
5. **总说明与范围说明修正（已改）。** `newbie-cards.js` 新增 `SCOPE_NOTES` 与 `categoryForSelector`，`buildCard` 返回 `scopeNote`；`.mes_text` 卡片明确只改正文文字，整条气泡底色 / 圆角 / 投影写父级 `.mes` 或 `.mes_block`，头像写 `.mesAvatarWrapper` / `.avatar`，按钮写 `.mes_buttons`。`genericCardForTarget` 按选择器类别（气泡、头像、按钮、输入、面板、滚动条等）生成不同的效果与声明，避免所有类名共用同一段话。
6. **官方候选逐词白话与“推测”标记（已改）。** `target-translate.js` 增加前缀 / 词根组合与 `wordBreakdown`：`.no-blur` 翻成“去掉模糊”，逐词写清 `no = 不加/没有，blur = 模糊`；处理 `no- / un- / is- / has- / with- / without-` 前后缀、连字符分词和驼峰分词。`translateOfficialTarget` 返回 `wordBreakdown`、`guessedUse`（“推测用途：…”）和 `guess`；`target-index.js` 保留这些字段。没把握的仍标“推测”，并给来源文件与页面位置；实测 `.no-blur` 说明里没有 `undefined`、没有“不认识：no”。
7. **移动端与平板（已改）。** 手机点区域行后自动切到真实预览并显示高亮状态条，说明弹窗仍是全屏可滚动；平板点行后自动关闭编辑抽屉露出预览；桌面保持三栏。
8. **版本与文档（已改）。** `manifest.json` 升到 `0.4.0-local.18`；`README.md` 更新本版两条主要变化；本文件更新为 local.18。新增 / 更新的测试在 `tools/visual-editor-newbie-cards.test.mjs`（新增 4 项，共 14 项）与 `tools/visual-editor-code-first.test.mjs`（版本断言 `.18`）。
9. **提交前最终复核修正（已改并补测试）。**
   - `newbie-cards.js`：`categoryForSelector` 改为按组合选择器最后被选中的元素分类，不再把祖先 `#chat` 当背景；`#chat .mes_text` 归为正文气泡，`#Backgrounds`、`#chat` 归为面板，`#bg1` 仍为背景；大小写匹配分支改为真正能命中的小写写法。`SCOPE_NOTES` 不再一概要求写到父级，并说明文字属性可能被后代覆盖、背景圆角投影只画在匹配元素盒子上。
   - `beauty-guide.js`：`:root` 文案改为“常用来定义变量，但不只允许变量；`color` 可能被后代继承，`background` 也可能影响根画布；权重只是估算”；`opacity: 0.65` 改为“整个元素及其子内容一起变淡，不只背景图”；排错里的“影响别处”示例只对单一 class 给父级占位模板，带 `#编号`、全局层或多段的选择器不再机械套 `#chat`；“改了没反应”先检查属性、状态和适用性，再判断是否被覆盖；优先级总述补充来源与 `!important`。
   - `target-translate.js`：前缀拼接只有命中 `PREFIX_COMBOS` 才标确定，自动推导的组合在逐词解释和整体翻译里都标推测；`.no-blur`、`.is-hidden`、`.without-icon` 的确定翻译测试保持通过。

## 改动文件（相对 local.17）

- `site-preview.js`：高亮层、`highlightSelector` / `highlightNext` / `clearHighlight` / `getHighlightState` / `onHighlight`、无匹配与全隐藏提示。
- `target-translate.js`：前缀 / 词根组合、`PREFIX_LITERAL`、`wordBreakdown`、`guessedUse`。
- `target-index.js`：官方候选保留 `wordBreakdown` / `guessedUse`。
- `newbie-cards.js`：`SCOPE_NOTES`、`categoryForSelector`、`.mes_text` 范围说明、按类别生成通用卡片。
- `beauty-guide.js`：`selectorHierarchy`、`selectorWriteWhere`、`selectorBugFixes`、`describeTarget` 新字段。
- `visual-editor.js`：高亮状态条、`highlightInPreview` / `highlightComponent` / `highlightTarget`、`copySelectorFromButton`、`selectorLineHTML`、整行 / 整卡点击、说明弹窗新板块、“在预览里高亮这块”、平板 / 手机自动露出预览。
- `style.css`：浅色选择器类名条、已复制状态、高亮状态条、逐词列表、层级 / 写在哪 / 调 bug 板块、移动端样式。
- `tools/visual-editor-newbie-cards.test.mjs`：新增 4 项（高亮 API、前缀逐词翻译、范围说明、说明新字段）。
- `tools/visual-editor-code-first.test.mjs`：版本断言改为 `.18`。
- `manifest.json`：版本升到 `0.4.0-local.18`。
- `README.md`、`REVIEW.md`：更新为 local.18 的说明、测试结果与截图。

## 测试命令与结果

| 命令 | 结果 |
| --- | --- |
| `node --check`（全部 JS 文件） | 通过 |
| `node --test tools/*.test.mjs` | **60 项通过**，0 失败（local.17 为 54 项，本轮新增 4 项，最终复核再新增 2 项；`visual-editor-newbie-cards.test.mjs` 共 16 项） |
| `node tools/css-tools.test.mjs` | 8 项通过，0 失败 |
| `python3 run_official_host_review.py`（隔离官方 SillyTavern 1.20.1 / 591f1eb，127.0.0.1:8769） | **257 项通过**，0 失败，`pageerror` / console error 为 0，模拟 AI 端点收到 2 次请求 |

## 官方 SillyTavern 宿主验证

候选 `0.4.0-local.18` 已在隔离官方 SillyTavern `1.20.1 release / 591f1eb` 实际装载。机器报告与可重跑脚本分别在 [official-host-regression.json](../official-host-review-artifacts-0.4.0-local.18/official-host-regression.json) 与 [run_official_host_review.py](../official-host-review-artifacts-0.4.0-local.18/run_official_host_review.py)。

本轮新增 / 更新的实测结果：

- **点区域行高亮：** 搜“消息正文”点整行后，高亮状态条为 `active`，文案含“共 2 处”“当前第 1 处”；预览 iframe 内高亮层至少 2 个框，当前项边框为 `rgb(255, 122, 0)`，编号标签为 `1/2`。
- **下一处循环：** 点“下一处”后状态条变成“当前第 2 处”，当前项标签变为 `2/2`；点“取消高亮”后高亮层被清理。
- **未找到提示：** 搜 `accountsDisabledHint` 点行后状态条为 `missing`，文案含“当前预览里没找到它”“可能要先打开某个面板”，预览里没有残留高亮框。
- **选择器类名条复制：** 目录行的类名条文本与 `data-ve-selector` 逐字等于 `#chat .mes .mes_text`；点击后剪贴板逐字等于选择器原文，类名条显示“已复制”，状态栏提示“已复制选择器原文”。
- **项目卡片：** 卡片副标题为“影响范围：…｜改的是：…｜优先级 N（数字越小越先写，越容易被后面的覆盖）”；卡片内带选择器类名条；点卡片后真实预览高亮。
- **`.mes_text` 范围说明：** 说明内容含“只负责正文”，并说明父级 `.mes` / `.mes_block`、头像和按钮分别写到哪；项目卡片搜索行有“在哪：”位置提示。
- **`.no-blur` 说明：** 标题“去掉模糊”；弹窗有“逐词拆开看 / 层级与优先级 / 写在哪里合适 / 用了之后出 bug 怎么调”板块；无 `undefined`、无“不认识：no”；有“推测用途”；逐词行含 `no-blur`、`去掉模糊`、`no = 不加/没有`、`blur = 模糊`；写在哪 ≥3 项、调 bug ≥5 项；复制逐词解释含 `no-blur = 去掉模糊`；点“在预览里高亮这块”会关闭弹窗并框出 `.no-blur`。
- **平板：** 点区域行后 `data-tablet-panel` 自动变成 `closed`，真实预览露出并出现高亮框和 `active` 状态条。
- **手机：** 点区域行后自动切到 `data-mobile-view="canvas"`，出现高亮框，状态条含“共 2 处”。
- **回归基线：** 默认“AI 许愿”入口、本地模拟 API 上下文与隐私、草稿接受 / 丢弃 / 去代码页、原生抽屉 / 世界书 / 扩展页、跨源恢复与外链拦截、专注预览不重载、模板库、11 章教程、平板与手机布局、`#customCSS` 哨兵全程未变、退出后预览节点清理干净。

### 官方宿主截图（本轮新增 9 张）

- [30 · 点选区域列表整行后，真实预览里橙色高亮当前项并标 `1/2`](../official-host-review-artifacts-0.4.0-local.18/screenshots/30-click-row-highlight.png)
- [31 · 点“下一处”切到第 2 处（标签 `2/2`）](../official-host-review-artifacts-0.4.0-local.18/screenshots/31-highlight-next.png)
- [32 · 当前预览没找到类名时的明确提示](../official-host-review-artifacts-0.4.0-local.18/screenshots/32-highlight-missing.png)
- [33 · 点浅色“类名”条后复制选择器原文并显示“已复制”](../official-host-review-artifacts-0.4.0-local.18/screenshots/33-selector-copied.png)
- [34 · `.no-blur` 说明弹窗：去掉模糊、逐词拆开看、层级 / 写在哪 / 怎么调 bug](../official-host-review-artifacts-0.4.0-local.18/screenshots/34-no-blur-info-modal.png)
- [35 · `.mes_text` 说明只讲正文文字，并指出父级 / 头像 / 按钮该写哪](../official-host-review-artifacts-0.4.0-local.18/screenshots/35-mes-text-scope-note.png)
- [36 · 手机点区域行后自动切到预览页并高亮](../official-host-review-artifacts-0.4.0-local.18/screenshots/36-mobile-highlight.png)
- [37 · 点“项目已添加内容”卡片后真实预览高亮](../official-host-review-artifacts-0.4.0-local.18/screenshots/37-project-card-highlight.png)
- [38 · 平板点区域行后自动收起编辑抽屉并露出预览高亮](../official-host-review-artifacts-0.4.0-local.18/screenshots/38-tablet-highlight.png)

完整 40 张截图（含 local.17 保留的 31 张基线）见 [official-host-review-artifacts-0.4.0-local.18/screenshots](../official-host-review-artifacts-0.4.0-local.18/screenshots/)。

## 实测范围与边界

截图和交互来自隔离官方 SillyTavern 1.20.1 宿主里的同源真实预览页面，不是自制聊天样例。实测覆盖默认许愿入口、示例填入、本地教学、AI 模板回复与参考类名、说明弹窗新板块与复制、11 章教程（图源 / 效果）、目录四档筛选与中文搜英文、官方推测翻译、模板库、代码手写与本地导入导出、原生顶栏抽屉 / 世界书 / 扩展页、专注预览、设备切换、跨源离开与恢复、外链拦截、关闭在途请求、手机横滑与触摸排除；本轮新增覆盖桌面 / 平板 / 手机三端的点行高亮、下一处循环、未找到提示、类名复制、项目卡片高亮和 `.no-blur` / `.mes_text` 说明；并未把酒馆全部面板逐页点遍，也不把 10,463 项目录当作已逐项实测。

- **高亮层范围：** 高亮框只画在预览 iframe 的临时层里，不写进作品 CSS、不写进酒馆 `#customCSS`；点击“取消高亮”、关闭工作台或重新载入预览都会清理。
- **预览实例边界：** 预览是同源独立实例，与主页面共享同一浏览器存储（账号、localStorage）；两边运行状态彼此独立，但在预览里做的原生操作（切换角色、发送消息等）会写入共享存储。
- **加载时间：** 预览是一份完整酒馆页面，首次加载约 3～6 秒；切换专注预览、切设备不重新加载。
- **AI 为本地模拟：** 请求由 Playwright 拦截为本机模拟 Chat Completions 响应，测试密钥是本机假值，未调用外部模型，不能据此判断真实服务的连通性、输出质量或费用。
- **翻译与卡片范围：** 官方候选的中文白话来自英文词根与来源路径的静态翻译，没把握的已标“推测：…”，不等于运行行为验证；新手卡片是手写的 147 个高频区域，自动测试检查每张字段齐全、代码可复制并包含本轮发现的分类与范围回归断言，但没有把 147 张逐张放进真实酒馆页面点开核实，其余官方候选使用按类别生成的通用卡片，不保证每个候选都有专属说明。
- **复制与权限：** 优先使用 `navigator.clipboard`，在无权限或非安全上下文下回退到 `execCommand('copy')`；官方宿主实测在授予剪贴板权限的本地 Chromium 中逐字比对通过，未在实体手机浏览器上逐一验证。
- **视口模拟：** 桌面 / 平板 / 手机均为隔离 Chromium 视口（手机为 390×844 + 触摸事件模拟），不是实体手机或第三方客户端实测。

## 审阅包内容

审阅 ZIP 包含完整源文件（含本说明与 README）、静态与行为测试、官方宿主回归脚本与 JSON 报告、四十张真实页面截图，以及测试中导出的 CSS / JS 文件。可在 [official-host-review-artifacts-0.4.0-local.18](../official-host-review-artifacts-0.4.0-local.18/) 查看本地原始材料。
