# 整站美化工作台版本说明 · 0.4.0-local.15

## 结论

这一版是对 `0.4.0-local.14` 的“吹毛求疵”自审修复：逐项核实了 8 个可疑点，8 个都确认为真实缺陷并已修复，其中第 8 项拆成“旧图源缺尺寸被压成 1px”和“`blob:` 图源导出后不可移植”两个独立问题分别处理。修复后补了 13 项行为/静态自审测试，并在隔离官方 SillyTavern 宿主上把回归从 89 项扩到 **103 项全部通过**。AI 许愿主入口、同源真实整页预览、本地 CSS / JS 文件流程、手机全屏三页横滑、不写入或修改 `#customCSS` 等约束全部保留并继续通过回归。

改动前的完整备份为 `/workspace/sillytavern-collage-styler-backups/pre-self-review-20261227-0116.tar.gz`，SHA-256：`5419f7bd6e0764af0a39278f41fb8bc8b96f58b816a34a754a1e97d216a47bc5`。

## 逐项核实与修复

1. **预览重载死路（确认，已修）。** 旧版 `syncDockVisibility()` 在 inline 模式且未点选元素时隐藏整个 dock，而超时提示却让用户点 dock 里的“重新载入预览”。现在 `site-preview.js` 新增独立于 dock 的 `.cue-ve-live-quick[data-live="quick"]`，常驻预览左下角（手机端保留按钮、隐藏尺寸小字）；dock 显示时它自动隐藏，空闲、加载失败、跨域离开时始终可见。超时提示同步改为“可以点预览角落的‘重新载入预览’再试一次”。
2. **跨域跳转静默失效（确认，已修）。** 旧版 `handleFrameLoad()` 读到空 `contentDocument` 或非同源地址时直接 `return`。现在新增 `sameOriginUrl()` 与 `markPreviewLost()`：预览离开同源地址时进入 `.is-lost` 状态，显示“预览跳转到了酒馆以外的页面，美化预览已暂停。点‘重新载入预览’回到真实 SillyTavern 页面。”，清理帧内监听但保留 quick 重载入口；`reloadFrame()` 只在可读且同源时 `location.reload()`，否则重设 `iframe.src`；同源恢复后自动移除 `.is-lost`。同时在预览文档捕获阶段拦截跨源的 `a[href]` 点击（`target` 非空且非 `_self`、`#` 锚点、同源链接放行），状态栏提示“外部链接不会在当前预览里打开”。
3. **AI 请求竞态（确认，已修）。** 旧版关闭工作台会清空 `chatTurns` 并 abort 请求，但被 abort 的 Promise 的 catch 仍会向 `chatTurns` 回写错误，下次打开能看到残留错误。现在 `visual-editor.js` 新增 `requestSeq` 代次与 `stale()` 闭包：`submitAssistant()` 在 catch 与 finally 开头先判断 `stale()` 直接返回；`askAssistant()` 在 fetch 之后、草稿解析之后再各检查一次；`open()` 与 `close()` 都递增 `requestSeq`。迟到的成功响应同样不会生成草稿或写状态栏。
4. **AI 上下文回退主文档（确认，已修）。** 旧版 `visibleAreas` 用 `(previewDoc || document)`，预览未就绪时会读主酒馆页面。现在只读 `previewDoc.querySelector(...)`；未就绪时 `visiblePageAreas` 为空数组，并在上下文里标记 `previewReady: false`，`previewPage` 文案改为“预览尚未加载完成（本次没有读取可见页面区域）”。
5. **iframe 触摸手势抢占（确认，已修）。** 旧版预览内任意单指横滑都可能触发工作台手机三页切换。现在 `site-preview.js` 新增并导出 `swipeGestureBlocked(target, stopAt)`：排除 `input/textarea/select/button/a/summary`、`contenteditable`、`role=slider|scrollbar|tab|tablist|checkbox|switch|radio|combobox|option|spinbutton|menuitem`；祖先 `touch-action` 含 `pan-x/pan-left/pan-right/none` 时阻止；祖先 `overflow-x` 为 `auto|scroll` 且实际可横向滚动（`scrollWidth > clientWidth + 2`）时阻止。`handleFrameTouchStart` 多指直接返回、命中上述条件返回；父文档 `handleMobileTouchStart` 复用同一个函数（并限制在 `root` 边界内）。手机预览里普通区域单指左滑换页仍照常工作。
6. **workbenchMode 与预览设备耦合（确认，已修）。** 旧版 `workbenchMode()` 读取 `project().device`，且设备按钮在选“手机”时会设置 `mobileView = 'edit'` 并调用 `navigateMobileView('edit', 'auto')`，导致桌面窗口选“手机”预览设备时整个桌面工作台被切成手机三页布局。现在 `workbenchMode()` 只看当前窗口宽高（宽 ≤ 760，或宽 ≤ 1100 且高 ≤ 520 为手机；宽 ≤ 1100 为平板；其余为桌面）；“桌面 / 平板 / 手机”设备按钮只改 `project().device` 以驱动预览 iframe 的逻辑视口，不再移动工作台页面。
7. **parseCodeDraft 只接受严格 JSON（确认，已修）。** 现在把 `validateCodeDraft`、`extractJsonCandidates`、`parseCodeDraft` 提到模块顶层并导出。解析顺序：整段代码围栏内文本 → 整段原文 → 扫描平衡的 `{...}` / `[...]` 片段（尊重字符串与转义）。每个候选都走 `JSON.parse` 加原有的字段、类型、长度校验；如果某个片段能解析成 JSON 但校验不通过，就抛出首个校验错误，不放宽安全边界；全部失败时给出可操作错误（“AI 回复里没有可解析的 JSON 代码草稿……请重试一次，或到‘CSS / JS 代码’页手写。”）；空回复单独提示。
8. **svg 尺寸与 blob 导出（确认，已修，并写明边界）。**
   - `svgImageDataUrl()` 旧实现对缺 `width` / `height` 的旧图源用 `clampNumber(0, …)` 得到 1px 的小图，属真实缺陷。现在新增 `positiveDimension()`，缺失或非正数回退 1000，再按原逻辑缩放。
   - `blob:` 地址只在当前页面会话内有效，导出成作品包后换设备或刷新会失效，属真实可移植性问题。现在新增顶层 `readBlobAsDataUrl()` 与 `portableAssetRecord()`：导出作品时，本地图源一律读取原始 `Blob` 并转成 `data:image/…` 内嵌进作品（即使当前显示的是会话期的 `blob:` 地址）；明确记录为 `https:` 的在线图片保留直链；在线地址不是 HTTPS、地址无效、本地图源缺少可读的 `Blob`、或读出的不是 `data:image/…` 时直接报错并停止导出，不会把不可移植的地址悄悄写进导出。原 `portableImageData()` 改为调用它。
   - **边界：** 玩家在自己手写的 CSS 里直接写 `url(blob:…)` 时，那是玩家代码，工作台不会改写，原样保存与导出；换设备或关闭页面后该地址会失效。需要可分享时请用本地图片导入或 HTTPS 直链。

## 改动文件（相对 local.14）

- `visual-editor.js`：新增导出 `positiveDimension`、`svgImageDataUrl`、`readBlobAsDataUrl`、`portableAssetRecord`、`validateCodeDraft`、`extractJsonCandidates`、`parseCodeDraft`；`requestSeq` / `stale()` 竞态防护；`workbenchMode()` 与预览设备解耦；`askAssistant()` 只读预览文档；手机触摸排除复用 `swipeGestureBlocked`。
- `site-preview.js`：新增 `SWIPE_BLOCK_SELECTOR`、导出 `swipeGestureBlocked`、`sameOriginUrl`；新增 quick 重载条、`lostPreview` 状态、`markPreviewLost()`、跨源外链点击拦截、`reloadFrame()` 同源判断、触摸排除。
- `style.css`：新增 `.cue-ve-live-quick` 常驻重载条、`.cue-ve-live-page.is-lost` 橙色恢复态及手机端适配。
- `tools/visual-editor-code-first.test.mjs`：版本断言改为 `.15`；AI 上下文断言改为只读 `previewDoc.querySelector`；手机测试改为断言工作台模式与预览设备解耦。
- `tools/visual-editor-self-review.test.mjs`（新增）：13 项测试，覆盖第 1～8 项的解析容错、SVG 尺寸回退、`portableAssetRecord` 各种地址边界、`swipeGestureBlocked` 选择器与可横滚面板、quick 重载与跨域恢复静态断言、请求代次、预览上下文、工作台模式解耦。
- `manifest.json`：版本升到 `0.4.0-local.15`。
- `README.md`、`REVIEW.md`：更新为 local.15 的说明、测试数字与边界。

## 测试命令与结果

| 命令 | 结果 |
| --- | --- |
| `node --check visual-editor.js`、`node --check site-preview.js`（及同轮改动涉及的模块） | 通过 |
| `node --test tools/visual-editor-code-first.test.mjs` | 11 项通过，0 失败 |
| `node --test tools/visual-editor-self-review.test.mjs` | 13 项通过，0 失败 |
| `node tools/css-tools.test.mjs` | 8 项通过，0 失败 |
| `python3 run_official_host_review.py`（隔离官方 SillyTavern 1.20.1 / 591f1eb，127.0.0.1:8769） | **103 项通过**，0 失败，`pageerror` / console error 为 0，模拟 AI 端点收到 2 次请求（另有 1 次被故意挂起用于关闭竞态测试） |

## 官方 SillyTavern 宿主验证

候选 `0.4.0-local.15` 已在隔离官方 SillyTavern `1.20.1 release / 591f1eb` 实际装载。原 local.14 的 89 项检查全部保留并通过，新增 14 项针对本轮修复的真实交互检查。机器报告与可重跑脚本分别在 [official-host-regression.json](../official-host-review-artifacts-0.4.0-local.15/official-host-regression.json) 与 [run_official_host_review.py](../official-host-review-artifacts-0.4.0-local.15/run_official_host_review.py)。

本轮新增检查的实测结果：

- **重载入口（第 1 项）：** 默认内联状态下 `[data-live="dock"]` 隐藏，但 `[data-live="quick"]` 及其“重新载入预览”按钮可见。
- **跨域恢复（第 2 项）：** 把预览 iframe 的 `src` 指到另一端口上的临时本地页面后，预览进入 `.is-lost` 状态并显示“跳转到了酒馆以外页面”的提示，quick 重载按钮仍可见；点它后一键回到同源真实酒馆页面（原生顶栏与聊天容器齐全）。在预览里注入并点击指向该外部页面的 `<a>` 时，预览没有离开真实酒馆页面，状态栏提示“外部链接不会在当前预览里打开”。
- **关闭竞态（第 3 项）：** 用故意挂起的本地模拟端点接住一条许愿请求，在请求在途时点“退出”；随后放行该响应并重新打开工作台，对话记录为空、没有“请求已取消 / 这次没能生成”残留错误，也没有生成草稿或状态栏文案。
- **触摸排除（第 5 项）：** 手机 390×844 视口下，在预览里横向拖动一个可横向滚动的面板、以及拖动一个 `role=slider` 的滑块，工作台都停留在预览页不换页；随后在普通区域单指左滑仍按原测试换到“AI 许愿”页。
- **设备解耦（第 6 项）：** 桌面窗口点“手机”预览设备后，预览 iframe 宽度为 390px，工作台仍是 `data-workbench="desktop"` 三栏布局，工作区没有出现手机端横滑滚动；切回桌面后保持三栏。

其余基线检查仍全部通过：默认“AI 许愿”主入口与示例填入、本地模拟 API 请求携带真实预览上下文且不含聊天正文、草稿临时预览 / 去代码页检查 / 丢弃 / 接受保存、手写 CSS 即时作用在预览里的原生角色抽屉、本地 CSS / JS 文件导入导出、确认后 JS 仅在预览 iframe 运行并可停止、预览内原生角色抽屉 / 世界书 / 扩展设置页与不嵌套打开工作台、整页专注预览不重载、平板与手机布局、`#customCSS` 哨兵全程未变、退出后预览节点清理干净。

### 官方宿主截图

- [01 · 桌面默认进入“AI 许愿”聊天主入口（左下角可见常驻“重新载入预览”）](../official-host-review-artifacts-0.4.0-local.15/screenshots/01-default-wish-chat-entry.png)
- [02 · 在预览里点原生顶栏图标打开角色管理抽屉](../official-host-review-artifacts-0.4.0-local.15/screenshots/02-preview-native-character-drawer.png)
- [03 · 切到代码页手写 CSS 后预览里刚打开的角色抽屉即时变色](../official-host-review-artifacts-0.4.0-local.15/screenshots/03-preview-css-applies-on-native-drawer.png)
- [04 · 在预览里打开原生世界书面板](../official-host-review-artifacts-0.4.0-local.15/screenshots/04-preview-native-world-info.png)
- [05 · 在预览里切到原生扩展设置页](../official-host-review-artifacts-0.4.0-local.15/screenshots/05-preview-native-extensions-page.png)
- [06 · 在预览里点选真实聊天消息](../official-host-review-artifacts-0.4.0-local.15/screenshots/06-preview-pick-real-element.png)
- [07 · 许愿后草稿卡片与聊天留在许愿页，CSS 草稿临时作用在预览页面](../official-host-review-artifacts-0.4.0-local.15/screenshots/07-preview-ai-wish-draft.png)
- [07b · 点“去代码页检查”后草稿就在可编辑代码区](../official-host-review-artifacts-0.4.0-local.15/screenshots/07b-code-page-ai-draft.png)
- [08 · 整页专注预览（同一份真实酒馆页面放大到全窗口）](../official-host-review-artifacts-0.4.0-local.15/screenshots/08-focus-preview-full-page.png)
- [09 · 平板布局：真实预览 + 右侧 AI 许愿抽屉](../official-host-review-artifacts-0.4.0-local.15/screenshots/09-tablet-wish-chat-live-preview.png)
- [10 · 手机全屏真实预览页（390×844 逻辑视口）](../official-host-review-artifacts-0.4.0-local.15/screenshots/10-mobile-real-tavern-preview.png)
- [11 · 手机进入工作台默认落在 AI 许愿聊天页](../official-host-review-artifacts-0.4.0-local.15/screenshots/11-mobile-wish-chat.png)
- [12 · 桌面窗口选“手机”预览设备：预览变 390 宽，工作台仍是桌面三栏](../official-host-review-artifacts-0.4.0-local.15/screenshots/12-desktop-mobile-device-preview.png)
- [13 · 预览被导航到跨域页面后的恢复提示与橙色“重新载入预览”](../official-host-review-artifacts-0.4.0-local.15/screenshots/13-preview-lost-recovery.png)

## 实测范围与边界

截图和交互来自隔离官方 SillyTavern 1.20.1 宿主里的同源真实预览页面，不是自制聊天样例。实测覆盖默认许愿入口、示例填入、AI 草稿、去代码页检查、代码手写、原生顶栏抽屉 / 世界书 / 扩展页、专注预览、设备切换、桌面选手机预览设备、跨域离开与一键恢复、外链拦截、关闭在途请求、手机横滑与触摸排除；并未把酒馆全部面板逐页点遍，也不把 10,455 项目录当作已逐项实测。

- **预览实例边界：** 预览是同源独立实例，与主页面共享同一浏览器存储（账号、localStorage）；两边运行状态彼此独立，但在预览里做的原生操作（切换角色、发送消息等）会写入共享存储。
- **加载时间：** 预览是一份完整酒馆页面，首次加载约 3～6 秒；切换专注预览、切设备不重新加载。
- **AI 为本地模拟：** 请求由 Playwright 拦截为本机模拟 Chat Completions 响应，测试密钥是本机假值，未调用外部模型，不能据此判断真实服务的连通性、输出质量或费用。真实模型“夹带解释文字 / 围栏 / 格式损坏”的回复只在单元测试里用构造样本验证，没有用真实模型实测。
- **跨域恢复的触发方式：** 由测试直接把 iframe 指到另一端口上的临时本地页触发；酒馆扩展页里是否存在会主动跳去外站的链接取决于你安装的扩展，未逐个扩展验证。
- **视口模拟：** 桌面 / 平板 / 手机均为隔离 Chromium 视口（手机为 390×844 + 触摸事件模拟），不是实体手机或第三方客户端实测。
- **导出边界：** 作品导出会把 `blob:` 图源内嵌为 data URL；玩家手写 CSS 里直接写的 `blob:` 地址原样保留、不可跨设备移植。

## 审阅包内容

审阅 ZIP 包含完整源文件（含本说明与 README）、静态与行为测试、官方宿主回归脚本与 JSON 报告、十四张真实页面截图，以及测试中导出的 CSS / JS 文件。可在 [official-host-review-artifacts-0.4.0-local.15](../official-host-review-artifacts-0.4.0-local.15/) 查看本地原始材料。
