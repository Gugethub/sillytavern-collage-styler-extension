# 整站美化工作台版本说明 · 0.4.0-local.14

## 结论

这一版把 **“AI 许愿”聊天变成进入工作台后的默认主入口**：不用懂代码，进去就能说“我想把聊天气泡改成磨砂玻璃”，AI 读取当前 CSS / JS 和预览里的真实酒馆页面上下文，写好 CSS / JS 草稿，CSS 先临时显示在真实酒馆页面上，聊天页直接给出“接受并保存到作品 / 丢弃草稿 / 去代码页检查”。代码编辑器（“CSS / JS 代码”）仍然随时可手写、搜索、保存和导出，只是不再挡在门口。

上一版的同源真实酒馆整页预览、本地 CSS / JS 文件流程、手机全屏三页横滑、未改 `#customCSS` 等约束全部保留并继续通过回归。

改动前的完整备份为 `/workspace/sillytavern-collage-styler-backups/pre-wish-entry-20261226-2300.tar.gz`，SHA-256：`2c0bc6309da7cfadc2585cf333764c25b3b5338b2b0d1cf4f00b699b1335cf78`。

## 这一版改了什么

- `visual-editor.js`：默认页签改为 `assistant`（打开工作台时也强制回到许愿页）；右侧标签栏第一项改为“AI 许愿”（`CSS / JS 代码` 仍在第二位）；手机底部第三步改为“AI 许愿 / 说想法 · 代码可改”；左侧零基础引导文案改写为“有想法就许愿”。
- `renderAssistant()` 重写为许愿主入口：标题“对 AI 许愿 · 说出想法就能改”；AI 服务配置区未配置时自动展开（“第一次用：先填你的 AI 服务”），配置后自动收起（“AI 服务已配置（点这里可修改）”）；提供三句示例愿望，点一下即填入输入框；上下文改为可展开的“AI 能看到的真实上下文”；输入框固定为底部主按钮“许愿并生成代码”；中间内容独立滚动。
- AI 生成草稿后不再强制跳到代码页：留在许愿聊天页，草稿卡片新增“去代码页检查”按钮（`open-code-draft`），接受草稿后也留在许愿页继续对话。
- `style.css`：新增 `.cue-ve-tab-wish`、`.cue-ve-inspector.is-wish`（独立滚动区 + 固定输入框）、`.cue-ve-wish-scroll`、`.cue-ve-wish-empty`、`.cue-ve-wish-examples`、`.cue-ve-wish-form` 及手机适配（隐藏多余说明文字、底部安全区、16px 输入框防缩放、手机标签更紧凑、底部步骤小字对比度提高）。
- `manifest.json` 版本升到 `0.4.0-local.14`；`tools/visual-editor-code-first.test.mjs` 更新版本与手机默认页断言，并新增“许愿聊天是默认主入口”静态断言。

## 官方 SillyTavern 宿主验证

候选 `0.4.0-local.14` 已在隔离官方 SillyTavern `1.20.1 release / 591f1eb` 实际装载。完整回归脚本共 **89 项通过**，浏览器 `pageerror` 与 console error 均为 0。机器报告与可重跑脚本分别在 [official-host-regression.json](../official-host-review-artifacts-0.4.0-local.14/official-host-regression.json) 与 [run_official_host_review.py](../official-host-review-artifacts-0.4.0-local.14/run_official_host_review.py)。

关键实测结果：

- 打开工作台后右侧标签栏第一项是“AI 许愿”且默认选中；默认主入口直接可见 `#cue-ve-chat-input` 与“许愿并生成代码”按钮；此时代码编辑器不在页面上（不是默认入口）。未配置 AI 服务时配置区默认展开，并有三句示例愿望。
- 点示例愿望会填入输入框；从默认许愿页直接发送“把聊天消息换成紫色”，本地模拟 API 收到请求（含预览页面版本、逻辑视口 1365×900、可见区域、手写 CSS、点选选择器，不含聊天正文），CSS 草稿临时作用到预览里的真实 `#chat .mes_text`。
- 草稿出现后仍停在许愿聊天页，草稿卡片直接显示“接受并保存到作品 / 丢弃草稿 / 去代码页检查”；点“去代码页检查”才切到代码页并看到 `#cue-ve-code-editor` 里就是该 CSS 草稿；丢弃后恢复原样式；再次许愿并“接受并保存到作品”才写入本地作品，接受后仍留在许愿页。
- 切到“CSS / JS 代码”标签后代码编辑器仍可手写，抽屉 CSS 即时作用在预览里刚打开的原生角色管理抽屉上；导出的 `.css` 含作者注释，本地 `.css` / `.js` 导入进入作品并可预览；手动确认后运行的 JS 只作用于预览 iframe 里的 `#top-bar`，停止后恢复。
- 预览仍是同源真实酒馆页面（`src = http://127.0.0.1:8769/#cue-st-preview`，无 `srcdoc`、无 `sandbox`），在预览里点原生顶栏图标可打开角色管理、世界书、扩展设置页；在预览里点“进入工作台”不会嵌套打开第二个工作台。
- 整页专注预览把同一份预览放大到整个窗口，前后是同一个 iframe；返回工作台继续可用。
- 平板（1024×768）右侧编辑抽屉打开即是 AI 许愿聊天，仍可切到代码页；手机（390×844）进入工作台直接落在“AI 许愿”页（输入框与许愿按钮可见、底部第三步显示“AI 许愿”），可切到代码页手写；手机三页仍为 390 px 横滑页，在真实预览页面上单指左滑回到“AI 许愿”页。
- 测试用 `#customCSS` 哨兵字符串确认：编辑、AI 草稿、JS 预览、导入导出、专注预览、退出工作台前后 `#customCSS` 原文不变；退出后预览 iframe 与临时样式节点均已移除。

### 官方宿主截图

- [01 · 桌面默认进入“AI 许愿”聊天主入口（配置未填时自动展开）](../official-host-review-artifacts-0.4.0-local.14/screenshots/01-default-wish-chat-entry.png)
- [02 · 在预览里点原生顶栏图标打开角色管理抽屉](../official-host-review-artifacts-0.4.0-local.14/screenshots/02-preview-native-character-drawer.png)
- [03 · 切到代码页手写 CSS 后预览里刚打开的角色抽屉即时变色](../official-host-review-artifacts-0.4.0-local.14/screenshots/03-preview-css-applies-on-native-drawer.png)
- [04 · 在预览里打开原生世界书面板](../official-host-review-artifacts-0.4.0-local.14/screenshots/04-preview-native-world-info.png)
- [05 · 在预览里切到原生扩展设置页](../official-host-review-artifacts-0.4.0-local.14/screenshots/05-preview-native-extensions-page.png)
- [06 · 在预览里点选真实聊天消息](../official-host-review-artifacts-0.4.0-local.14/screenshots/06-preview-pick-real-element.png)
- [07 · 许愿后草稿卡片与聊天留在许愿页，CSS 草稿临时作用在预览页面](../official-host-review-artifacts-0.4.0-local.14/screenshots/07-preview-ai-wish-draft.png)
- [07b · 点“去代码页检查”后草稿就在可编辑代码区](../official-host-review-artifacts-0.4.0-local.14/screenshots/07b-code-page-ai-draft.png)
- [08 · 整页专注预览（同一份真实酒馆页面放大到全窗口）](../official-host-review-artifacts-0.4.0-local.14/screenshots/08-focus-preview-full-page.png)
- [09 · 平板布局：真实预览 + 右侧 AI 许愿抽屉](../official-host-review-artifacts-0.4.0-local.14/screenshots/09-tablet-wish-chat-live-preview.png)
- [10 · 手机全屏真实预览页（390×844 逻辑视口）](../official-host-review-artifacts-0.4.0-local.14/screenshots/10-mobile-real-tavern-preview.png)
- [11 · 手机进入工作台默认落在 AI 许愿聊天页](../official-host-review-artifacts-0.4.0-local.14/screenshots/11-mobile-wish-chat.png)

静态检查：`tools/visual-editor-code-first.test.mjs` 11 项通过（含许愿主入口断言），`tools/css-tools.test.mjs` 8 项通过，`node --check` 全部脚本通过。

## 实测范围与边界

截图和交互来自隔离官方 SillyTavern 1.20.1 宿主里的同源真实预览页面，不是自制聊天样例。实测覆盖默认许愿入口、示例填入、AI 草稿、去代码页检查、代码手写、原生顶栏抽屉/世界书/扩展页、专注预览、设备切换与手机横滑、关闭清理；并未把酒馆全部面板逐页点遍，也不把 10,455 项目录当作已逐项实测。

- **预览实例边界：** 预览是同源独立实例，与主页面共享同一浏览器存储（账号、localStorage）；两边运行状态彼此独立，但在预览里做的原生操作（切换角色、发送消息等）会写入共享存储。
- **加载时间：** 预览是一份完整酒馆页面，首次加载约 3～6 秒；切换专注预览、切设备不重新加载。
- **AI 为本地模拟：** 请求由 Playwright 拦截为本机模拟 Chat Completions 响应，测试密钥是本机假值，未调用外部模型，不能据此判断真实服务的连通性、输出质量或费用。
- **视口模拟：** 桌面/平板/手机均为隔离 Chromium 视口（手机为 390×844 + 触摸事件模拟），不是实体手机或第三方客户端实测。

## 审阅包内容

审阅 ZIP 包含完整源文件（含本说明与 README）、静态测试、官方宿主回归脚本与 JSON 报告、十二张真实页面截图，以及测试中导出的 CSS/JS 文件。可在 [official-host-review-artifacts-0.4.0-local.14](../official-host-review-artifacts-0.4.0-local.14/) 查看本地原始材料。
