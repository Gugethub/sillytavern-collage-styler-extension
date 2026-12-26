#!/usr/bin/env python3
"""Build the bundled SillyTavern selector index from a pinned public source tree.

Usage:
  python3 tools/build_official_target_index.py /path/to/SillyTavern

Requires tinycss2. Only public UI CSS/HTML/JS is scanned. Dynamic runtime-generated
selectors that are not present as literals are deliberately not guessed.
"""
from __future__ import annotations

import hashlib
import json
import re
import sys
from collections import defaultdict
from pathlib import Path

import tinycss2

SOURCE_COMMIT = "06bde939fb1e9c4c8d8641d810f0a916b5bce127"
VENDOR_STYLES = {
    "brands.min.css", "bright.min.css", "cropper.min.css", "fontawesome.min.css",
    "jquery-ui.min.css", "select2.min.css", "toastr.min.css",
}
CLASS_RE = re.compile(r"(?<![\w-])\.(-?[_a-zA-Z][\w-]*)")
ID_RE = re.compile(r"#(-?[_a-zA-Z][\w-]*)")
CLASS_ATTR_RE = re.compile(r"\bclass\s*=\s*([\"'`])([^\"'`<>]*)\1")
ID_ATTR_RE = re.compile(r"\bid\s*=\s*([\"'`])([^\"'`<>]*)\1")


def split_selector_tokens(tokens: list[object]) -> list[str]:
    parts: list[list[object]] = [[]]
    for token in tokens:
        if getattr(token, "type", None) == "literal" and token.value == ",":
            parts.append([])
        else:
            parts[-1].append(token)
    return [tinycss2.serialize(part).strip() for part in parts if tinycss2.serialize(part).strip()]


def split_selector_text(selector: str) -> list[str]:
    tokens = tinycss2.parse_component_value_list(selector)
    return split_selector_tokens(tokens)


def main(source_root: Path) -> None:
    public = source_root / "public"
    if not public.is_dir():
        raise SystemExit(f"Not a SillyTavern source tree: {public} is missing")

    selectors: set[str] = set()
    classes: set[str] = set()
    ids: set[str] = set()
    origins: dict[str, set[str]] = defaultdict(set)
    scanned = {"css": 0, "html": 0, "js": 0}

    def add_selector(selector: str, rel: str) -> None:
        selector = selector.strip()
        if not selector or "${" in selector or not (CLASS_RE.search(selector) or ID_RE.search(selector)):
            return
        selectors.add(selector)
        origins[selector].add(rel)
        classes.update(CLASS_RE.findall(selector))
        ids.update(ID_RE.findall(selector))

    def read_text(path: Path) -> str:
        try:
            return path.read_text(encoding="utf-8", errors="ignore")
        except OSError:
            return ""

    def scan_rules(nodes: list[object], rel: str) -> None:
        for node in nodes:
            if getattr(node, "type", None) == "qualified-rule":
                for selector in split_selector_tokens(node.prelude):
                    add_selector(selector, rel)
            elif getattr(node, "type", None) == "at-rule" and node.content:
                try:
                    nested = tinycss2.parse_rule_list(node.content, skip_comments=True, skip_whitespace=True)
                    scan_rules(nested, rel)
                except Exception:
                    continue

    css_files = sorted((public / "css").rglob("*.css"))
    for path in css_files:
        rel = path.relative_to(public).as_posix()
        scanned["css"] += 1
        try:
            nodes = tinycss2.parse_stylesheet(read_text(path), skip_comments=True, skip_whitespace=True)
            scan_rules(nodes, rel)
        except Exception:
            continue

    html_files = sorted(public.rglob("*.html"))
    js_files = sorted((public / "scripts").rglob("*.js"))
    for path in html_files + js_files:
        rel = path.relative_to(public).as_posix()
        is_js = path.suffix.lower() == ".js"
        scanned["js" if is_js else "html"] += 1
        text = read_text(path)
        for match in CLASS_ATTR_RE.finditer(text):
            for token in match.group(2).split():
                if re.fullmatch(r"-?[_a-zA-Z][\w-]*", token):
                    classes.add(token)
                    origins["." + token].add(rel)
        for match in ID_ATTR_RE.finditer(text):
            token = match.group(2).strip()
            if re.fullmatch(r"-?[_a-zA-Z][\w-]*", token):
                ids.add(token)
                origins["#" + token].add(rel)
        if not is_js:
            continue

        for match in re.finditer(
            r"(?:classList\.(?:add|remove|toggle|contains)|\.(?:addClass|removeClass|toggleClass|hasClass))\s*\(([^)]{0,800})\)",
            text,
        ):
            for literal in re.findall(r"[\"'`]([^\"'`]{1,240})[\"'`]", match.group(1)):
                for token in literal.split():
                    if re.fullmatch(r"-?[_a-zA-Z][\w-]*", token):
                        classes.add(token)
                        origins["." + token].add(rel)
        for match in re.finditer(r"\bclassName\s*(?:=|:)\s*[\"'`]([^\"'`]{1,400})[\"'`]", text):
            for token in match.group(1).split():
                if re.fullmatch(r"-?[_a-zA-Z][\w-]*", token):
                    classes.add(token)
                    origins["." + token].add(rel)
        for match in re.finditer(
            r"\.(?:querySelector|querySelectorAll|matches|closest)\s*\(\s*[\"'`]([^\"'`]{1,600})[\"'`]",
            text,
        ):
            for selector in split_selector_text(match.group(1)):
                add_selector(selector, rel)

    # Existing hand-curated entries remain primary and keep their Chinese labels.
    target_file = Path(__file__).resolve().parents[1] / "targets.js"
    target_text = target_file.read_text(encoding="utf-8")
    start = target_text.index("[")
    end = target_text.rfind("]") + 1
    curated = json.loads(target_text[start:end])
    known = {entry["selector"] for entry in curated}

    simple_selectors = {"." + token for token in classes} | {"#" + token for token in ids}
    candidate_selectors = simple_selectors | selectors
    candidates = candidate_selectors - known

    def kind_for(selector: str) -> str:
        if re.fullmatch(r"\.[-A-Za-z_][\w-]*", selector):
            return "class"
        if re.fullmatch(r"#[-A-Za-z_][\w-]*", selector):
            return "id"
        return "rule"

    def vendor_only(selector: str) -> bool:
        files = origins.get(selector, set())
        return bool(files) and all(Path(path).name in VENDOR_STYLES for path in files)

    def group_for(selector: str, kind: str) -> str:
        vendor = vendor_only(selector)
        if vendor and kind in {"class", "id"}:
            return "44 官方内置依赖 class/id 索引"
        if vendor and kind == "rule":
            return "45 官方内置依赖复合规则"
        return {
            "class": "42 官方源码 class 名称索引",
            "id": "43 官方源码 id 名称索引",
            "rule": "44 官方源码复合 CSS 规则",
        }[kind]

    generated = []
    for selector in sorted(candidates, key=lambda value: (group_for(value, kind_for(value)), value.casefold(), value)):
        kind = kind_for(selector)
        category = "样式类" if kind == "class" else "页面区域" if kind == "id" else "组合样式规则"
        label = f"{category}：{selector}"
        files = sorted(origins.get(selector, set()))
        digest = hashlib.sha1(selector.encode("utf-8")).hexdigest()[:14]
        generated.append({
            "group": group_for(selector, kind),
            "selector": selector,
            "label": label[:180],
            "id": f"source-{digest}",
            "source": "official-source",
            "sourceCommit": SOURCE_COMMIT,
            "sourceKind": kind,
            "sourceFiles": files[:6],
            "sourceFileCount": len(files),
            "coverage": False,
        })

    # Stable IDs can collide only if SHA-1's short prefix collides; fail closed.
    ids_seen: set[str] = set()
    for entry in generated:
        if entry["id"] in ids_seen:
            raise SystemExit(f"Generated target ID collision: {entry['id']}")
        ids_seen.add(entry["id"])

    output = Path(__file__).resolve().parents[1] / "targets-official.js"
    payload = json.dumps(generated, ensure_ascii=False, indent=2)
    output.write_text(
        "// Generated from SillyTavern public UI source at pinned commit " + SOURCE_COMMIT + ".\n"
        "// See tools/build_official_target_index.py and REVIEW.md for scope and limits.\n"
        "export const OFFICIAL_SOURCE_TARGETS = " + payload + ";\n",
        encoding="utf-8",
    )
    print(json.dumps({
        "commit": SOURCE_COMMIT,
        "scanned": scanned,
        "classes": len(classes),
        "ids": len(ids),
        "sourceSelectorCount": len(selectors),
        "curatedCount": len(curated),
        "generatedTargetCount": len(generated),
        "mergedTargetCount": len(curated) + len(generated),
        "output": str(output),
        "bytes": output.stat().st_size,
        "groups": {group: sum(1 for entry in generated if entry["group"] == group) for group in sorted({entry["group"] for entry in generated})},
    }, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    if len(sys.argv) != 2:
        raise SystemExit("Usage: build_official_target_index.py /path/to/SillyTavern")
    main(Path(sys.argv[1]).resolve())
