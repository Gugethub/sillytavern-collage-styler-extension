from __future__ import annotations

import argparse
import json
import re
import uuid
from pathlib import Path

MAX_CODE_CHARS = 120_000


def read_code(path: Path | None, label: str) -> str:
    if path is None:
        return ""
    text = path.read_text(encoding="utf-8")
    if len(text) > MAX_CODE_CHARS:
        raise ValueError(f"{label} 超过编辑台 {MAX_CODE_CHARS} 字符的单项目上限。")
    return text


def safe_name(value: str) -> str:
    return value.strip()[:80] or "Agent 美化项目"


def main() -> int:
    parser = argparse.ArgumentParser(
        description="把 CSS（及用户明确要求的可选 JS）包装成拼贴美化编辑台可导入的 JSON 项目。"
    )
    parser.add_argument("--name", required=True, help="导入编辑台后显示的项目名称")
    parser.add_argument("--css", required=True, type=Path, help="最终 CSS 文件")
    parser.add_argument("--js", type=Path, help="可选 JS 文件；仅在用户明确要求时提供")
    parser.add_argument("--device", choices=("mobile", "tablet", "desktop"), default="mobile")
    parser.add_argument("--out", required=True, type=Path, help="输出项目 JSON 路径")
    args = parser.parse_args()

    css = read_code(args.css, "CSS")
    js = read_code(args.js, "JavaScript")
    project_id = "agent-" + uuid.uuid4().hex
    payload = {
        "format": "cue-visual-style-project",
        "version": 2,
        "project": {
            "id": project_id,
            "name": safe_name(args.name),
            "device": args.device,
            "components": [],
            "assets": [],
            "customCss": css,
            "customJs": js,
        },
    }
    args.out.parent.mkdir(parents=True, exist_ok=True)
    args.out.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"已生成可导入项目：{args.out}")
    print(f"名称：{payload['project']['name']}；CSS：{len(css)} 字符；JS：{len(js)} 字符")
    return 0


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except (OSError, UnicodeError, ValueError) as exc:
        raise SystemExit(f"错误：{exc}")
