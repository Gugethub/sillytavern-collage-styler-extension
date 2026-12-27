# Agent 生成的编辑台项目格式

`make_project.py` 输出与本地拼贴美化编辑台兼容的 v2 JSON：

```json
{
  "format": "cue-visual-style-project",
  "version": 2,
  "project": {
    "id": "agent-<随机十六进制标识>",
    "name": "命名后的项目",
    "device": "mobile",
    "components": [],
    "assets": [],
    "customCss": "/* Agent 生成的 CSS */"
  }
}
```

- 所有 CSS 放在 `project.customCss`；酒馆用户侧自定义只有 CSS，项目只生成 CSS，不生成或执行 JavaScript。由于 Agent CSS 可以引用实际仓库中确认的自定义 selector，项目组件列表默认留空，不伪造扩展目录中的 `targetId`。
- CSS 上限为 120,000 个字符；超过时脚本会报错，不会截断。
- 图源列表默认为空。若 CSS 需要图片背景，应引用用户提供的 HTTPS 图源，或把图片作为独立材料交付并在编辑台重新选择；不要生成指向本地临时文件的路径。
- `device` 可为 `mobile`、`tablet` 或 `desktop`。它决定导入项目初始预览尺寸，不代表其他尺寸已验证。

用法（路径含空格或中文时仍需给路径加引号）：

```bash
python3 "/path/to/sillytavern-visual-styling/scripts/make_project.py" \
  --name "夜雨主题" \
  --css "/path/to/output/夜雨主题.css" \
  --device mobile \
  --out "/path/to/output/夜雨主题.project.json"
```

在 SillyTavern 扩展面板打开可视化美化编辑台，选择“导入项目”，选取生成的 JSON。确认项目内容、在画布预览并微调后，再由用户决定是否写入酒馆自定义 CSS。
