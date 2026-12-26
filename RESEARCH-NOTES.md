# Selector 与覆盖规则研究笔记

依据：用户提供的《酒馆全区域美化宝宝教程》本地文件。

- 第 5 行说明手册覆盖官方酒馆主要界面、常用控件和内置扩展设置入口，并与一份数千项源码索引配套；同一行明确不承诺第三方插件或 TT 自行改造界面。
- 第 20 行指出自定义 CSS 编辑框 ID 为 `customCSS`；第 22 行要求在保留原内容的前提下于末尾追加样式。
- 第 990–994 行指出 `background` 简写会重置背景相关属性；后写规则不一定战胜先前规则，仍受层叠优先级条件影响；`!important` 只应在确认存在覆盖冲突时使用，而不是每条都加。
- 第 948 行说明独立登录页不会自动继承主界面的自定义 CSS。
- 第 1286–1292 行引用的官方源码基线为 SillyTavern 固定提交 `06bde939fb1e9c4c8d8641d810f0a916b5bce127`。

当前工作区已找到的用户上传资料包括该手册、主题 JSON、两份粘贴 CSS/脚本文本以及用户现有扩展；暂未找到单独的数千项源码索引文件。因此当前 575 项目录不能被描述为 SillyTavern 官方源码中全部 class/id 的绝对全集。后续应把可确认的官方静态来源与用户资料目标分开标注，并继续验证选择器；运行时、版本差异及第三方扩展仍需单独说明。

当前 `targets.js` 盘点：575 条，303 个以 ID 开头的选择器、124 个独立 class selector、147 个组合/其他 selector，无完全相同 selector。其分组目录是可编辑入口，不代表运行时 DOM 全覆盖。


## 官方固定源码快照核对

- 公开固定源码树 API：<https://api.github.com/repos/SillyTavern/SillyTavern/git/trees/06bde939fb1e9c4c8d8641d810f0a916b5bce127?recursive=1>
- 固定提交源码归档：<https://codeload.github.com/SillyTavern/SillyTavern/tar.gz/06bde939fb1e9c4c8d8641d810f0a916b5bce127>
- 可重跑生成器 `tools/build_official_target_index.py` 在该归档内按 `public/css/**/*.css`、`public/scripts/**/*.js`、`public/**/*.html` 扫描到 35 个 CSS、203 个 JS、106 个 HTML 文件；按去重后的 class token、id token 与 CSS/JS 源码 selector 计数为 4,530 个 class token、2,235 个 id token、4,493 个含 class/id 的源码 selector。与原 575 项人工目录去重后新增 9,880 个目标，合并目录共 10,455 项；生成的 `targets-official.js` 为约 4.13 MB。新统计以生成器实际产物为准。
- 旧笔记中的 4,534/2,236/约 10,315 是先前临时索引的粗略计数；其 token/selector 提取与去重口径不同，不能与可重跑生成器的结果混用。当前生成器将 CSS 规则拆成 selector 分支，读取 HTML/template 的静态 class/id 属性、JS 中字面量 class/id 操作以及 `querySelector` 类调用；同一 selector 只保留一项并记录最多 6 条来源路径，索引按普通源码 class、id、组合规则和内置依赖分组。
- 这些仍是固定提交的静态候选索引，不代表所有选择器运行时命中，也不包括无法从静态字面量还原的动态拼接 selector；每个官方源码索引项在 UI 标为“未逐项验证”。对用户实际安装的其它酒馆版本、移动端客户端与第三方改造，仍需实际 DOM 验证。


## 公开美化工坊功能差距参照

用户指定的公开参考页：[丘丘美化工坊](https://qianqianqiu.date/studio/workshop/)。页面标注基于 SillyTavern 1.19.0，提供“常用 68 项／可搜索 1,888 个官方选择器”、页面点选与层级检查、作用范围（同类 user/char／所有同类／仅当前一处）、元素本体与 `::before` / `::after` 装饰层、查找相关代码／插入规则、CSS 搜索/复制/下载、JSON/CSS 导入、工程草稿与备份、390×844 视口预览及聊天状态切换。页面也明确声明预览无模型连接；TauriTavern 的原生 WebView、系统键盘和插件业务需在真实设备确认，且页面内包含的是预览素材。

当前本地工作台的相近能力是：10,455 项分层目录（575 项整理目标 + 9,880 项固定源码静态候选）、56 项中文 CSS 属性表、当前页面 DOM 的点选/临时样式预览、本地 CSS 文件导入/导出、桌面/平板/手机布局和项目包保存。与参考页相比，尚缺节点层级树与同类范围批量编辑、独立伪元素装饰层检查器、从选择器反查源码片段/插入位置等专门流程；当前点选结果只按匹配选择器添加项目项。目录静态源码基线为 `06bde939fb1e9c4c8d8641d810f0a916b5bce127`，并非这次官方宿主运行的 release commit `591f1eb`，9,880 个候选仍未逐项实测。以上是功能流程对照，不复制参考页源码、图片或文案。

本次官方宿主验证针对 SillyTavern release `1.20.1` / `591f1eb`：桌面 Chromium 中确认扩展可加载、能进入全屏工作台，并在隔离测试数据上验证当前页面临时预览与退出清理。平板/手机只覆盖浏览器视口布局；没有在 TauriTavern、Android WebView、系统软键盘或其他第三方客户端上实测，也没有连接聊天模型。独立的 49 项回归仍是本地模拟 DOM，不替代官方宿主覆盖。


## 新增公开对照核验（2026-12-26）

- [SillyTavern 官方 UI 定制文档](https://docs.sillytavern.app/usage/core-concepts/uicustomization/)说明内置 UI Theme 支持导入/导出、保存与另存；Custom CSS 是另一个独立编辑区域，切换 theme 会替换该 theme 的 CSS；文档还指出 CSS Snippets 扩展可用于整理多段自定义 CSS。此处参考的是原生主题与 CSS 的职责分离、保存/导入导出预期，不把工作台的本地代码文件流程说成官方内置功能。
- [Character Style Customizer](https://github.com/Sovex666/SillyTavern-CharacterStyleCustomizer) 的 README 公开说明其提供结构化颜色字段、无需写 selector 的消息 CSS 属性编辑、全局/角色/Persona 作用范围和 JSON 导入导出；这是按对象与作用域配置样式的可用性参照，不是全站 DOM 点选编辑器。该项目 README 标注 AGPLv3；不复用其代码、文案或素材。
- [SillyTavern-seeker](https://github.com/seeker24601/SillyTavern-seeker) 的公开项目简介将其描述为 UI 改造并要求编辑 CSS 后重载；可作为 CSS 主题项目而非可视化 DOM 编辑流程的对照。
- 丘丘美化工坊页面 [NOTICE](https://qianqianqiu.date/studio/workshop/NOTICE.html)说明其衍生代码采用 AGPL-3.0-or-later。本项目仅借鉴公开可见的交互概念与功能目标，独立实现；不复制其代码、图片、文本、布局资产或实现细节。若后续需要比较其具体功能，仍以已打开的工坊主页面与 NOTICE 为证据。
- 设计结论：保留“页面点选 → 父级/同层导航 → 选取范围和伪元素 → 中文属性编辑 → 查找生成代码并插入样式 → 本地预览/导出”的小白流程；以当前官方宿主的 DOM 为编辑现场，同时明确静态候选索引不等于每项都在运行时命中。角色级局部 CSS、原生主题、第三方全站 CSS、工作台本地工程分层展示，避免把不同作用域混在一起。
- 本地 `0.4.0-local.9` 使用独立编写的选择器路径生成、父级/同层导航、同类消息作用范围和伪元素 CSS 输出；CSS 查找/插入只改作品自己的 `customCss`。导入器继续接受 `.8`（作品包格式版本 4）及更早格式，并对新自定义选择器做语法边界检查。实现不拷贝上述公开项目的代码、界面文案或素材。
