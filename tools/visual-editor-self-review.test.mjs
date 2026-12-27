import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parseCodeDraft, extractJsonCandidates, validateCodeDraft, svgImageDataUrl, portableAssetRecord } from '../visual-editor.js';
import { swipeGestureBlocked } from '../site-preview.js';

const root = new URL('../', import.meta.url);
const read = (path) => readFileSync(new URL(path, root), 'utf8');
const editor = read('visual-editor.js');
const preview = read('site-preview.js');
const styles = read('style.css');

// ---------- 第 7 项：parseCodeDraft 容错但仍有校验 ----------

test('parseCodeDraft accepts strict JSON and fenced JSON', () => {
  const strict = JSON.stringify({ reply: '改成紫色', summary: '聊天文字变紫', css: '#chat .mes_text { color: #a78bfa; }' });
  const parsed = parseCodeDraft(strict);
  assert.equal(parsed.hasCss, true);
  assert.equal('hasJs' in parsed, false);
  assert.equal('js' in parsed, false);
  assert.equal(parsed.css, '#chat .mes_text { color: #a78bfa; }');
  assert.equal(parseCodeDraft(`\`\`\`json\n${strict}\n\`\`\``).css, '#chat .mes_text { color: #a78bfa; }');
  assert.equal(parseCodeDraft(`\`\`\`\n${strict}\n\`\`\``).reply, '改成紫色');
});

test('parseCodeDraft extracts a JSON object from explanatory prose without executing anything', () => {
  const payload = { reply: '好的', summary: '给顶部栏加边框', css: '#top-bar { border-bottom: 2px solid gold; }' };
  const prose = `我先看了一下你的预览页面（注意 {这不是JSON} 只是说明）。\n下面是草稿：\n${JSON.stringify(payload)}\n希望你喜欢！`;
  const parsed = parseCodeDraft(prose);
  assert.equal(parsed.css, payload.css);
  assert.equal(parsed.summary, '给顶部栏加边框');
});

test('parseCodeDraft keeps braces, quotes and newlines inside CSS strings intact', () => {
  const css = '#chat .mes_text::before {\n  content: "a } b { c";\n  background: rgba(0, 0, 0, .4);\n}';
  const parsed = parseCodeDraft(`说明文字 {x}\n${JSON.stringify({ reply: '带引号的草稿', css })}`);
  assert.equal(parsed.css, css);
});

test('parseCodeDraft still rejects unknown fields, wrong types, arrays, oversize drafts and plain prose', () => {
  assert.throws(() => parseCodeDraft(JSON.stringify({ reply: 'x', css: '#a{}', script: 'alert(1)' })), /暂不支持的字段/);
  assert.throws(() => parseCodeDraft(JSON.stringify({ reply: 'x', css: { bad: true } })), /必须是完整文字/);
  assert.throws(() => parseCodeDraft(JSON.stringify([{ reply: 'x' }])), /格式不符合要求/);
  assert.throws(() => parseCodeDraft(JSON.stringify({ reply: 'x', css: 'a'.repeat(120001) })), /超过本地项目可保存的 CSS 长度/);
  assert.throws(() => parseCodeDraft('我觉得可以把背景改成紫色，你试试看。'), /没有可解析的 JSON 代码草稿/);
  assert.throws(() => parseCodeDraft('   '), /AI 回复是空的/);
});

test('extractJsonCandidates finds balanced fragments only and validateCodeDraft is the single validator', () => {
  assert.deepEqual(extractJsonCandidates('a {"reply":"x"} b [1,2] c {"reply":"y"}'), ['{"reply":"x"}', '[1,2]', '{"reply":"y"}']);
  assert.equal(extractJsonCandidates('no braces here').length, 0);
  const teach = validateCodeDraft({ summary: '只答疑' });
  assert.equal(teach.hasCss, false);
  assert.equal('hasJs' in teach, false);
  assert.doesNotMatch(editor, /eval\(/);
  assert.match(editor, /try \{ data = JSON\.parse\(candidate\); \} catch \{ continue; \}/);
});

// ---------- 第 8 项：旧图源缺宽高与 blob: 导出边界 ----------

test('svgImageDataUrl falls back to 1000x1000 when an old asset has no width/height', () => {
  const fallbackZero = decodeURIComponent(svgImageDataUrl('data:image/png;base64,AAAA', 100, 0, 0));
  assert.match(fallbackZero, /width="1000" height="1000" viewBox="0 0 1000 1000"/);
  assert.doesNotMatch(fallbackZero, /width="1" height="1"/);
  const fallbackMissing = decodeURIComponent(svgImageDataUrl('data:image/png;base64,AAAA', 100, undefined, undefined));
  assert.match(fallbackMissing, /width="1000" height="1000"/);
  const real = decodeURIComponent(svgImageDataUrl('data:image/png;base64,AAAA', 50, 320, 180));
  assert.match(real, /width="320" height="180" viewBox="0 0 320 180"/);
  assert.match(real, /opacity="0.5"/);
  assert.match(decodeURIComponent(svgImageDataUrl('x', 500, 10, 10)), /opacity="1"/);
});

test('portableAssetRecord converts local blobs to data URLs and never leaks blob: sources', async () => {
  const blob = new Blob([new Uint8Array([137, 80, 78, 71])], { type: 'image/png' });
  const asset = { id: 'a1', name: '本地.png', type: 'image/png', blob, src: 'blob:http://127.0.0.1:8769/leak-me' };
  const portable = await portableAssetRecord(asset, async () => 'data:image/png;base64,iVBORw0KGgo=');
  assert.equal(portable.source, 'data:image/png;base64,iVBORw0KGgo=');
  assert.equal(portable.record.dataUrl, 'data:image/png;base64,iVBORw0KGgo=');
  assert.doesNotMatch(JSON.stringify(portable), /blob:/);
  assert.equal(portable.bytes, blob.size);
});

test('portableAssetRecord keeps HTTPS remote sources, rejects http, blob-only and missing assets', async () => {
  const remote = await portableAssetRecord({ id: 'r1', name: '在线图', url: 'https://example.com/a.png', src: 'https://example.com/a.png' });
  assert.equal(remote.source, 'https://example.com/a.png');
  await assert.rejects(() => portableAssetRecord({ id: 'r2', url: 'http://example.com/a.png' }), /必须使用 HTTPS/);
  await assert.rejects(() => portableAssetRecord({ id: 'r3', src: 'blob:http://127.0.0.1:8769/only-blob-url', blob: null }), /无法读取项目中的本地图片/);
  await assert.rejects(() => portableAssetRecord(null), /找不到/);
  await assert.rejects(() => portableAssetRecord({ id: 'r4', blob: new Blob(['x']) }, async () => 'not-a-data-url'), /没有读取成可携带的图片数据/);
  assert.match(editor, /portable = await portableAssetRecord\(asset, readBlobAsDataUrl\)/);
  assert.match(editor, /fullCss\(\{ imageSources: portable\.sources, includeWishes: true \}\)/);
});

// ---------- 第 5 项：滑动手势排除 ----------

function fakeChain(specs) {
  const doc = { body: { nodeType: 1 }, documentElement: { nodeType: 1 }, defaultView: null };
  doc.defaultView = { getComputedStyle: (node) => node._style };
  let child = null;
  for (const spec of [...specs].reverse()) {
    child = {
      nodeType: 1,
      _style: { overflowX: 'visible', touchAction: 'auto', ...(spec.style || {}) },
      scrollWidth: spec.scrollWidth ?? 100,
      clientWidth: spec.clientWidth ?? 100,
      parentElement: child,
      ownerDocument: doc,
      closest: spec.closest || (() => null),
    };
  }
  return child;
}

test('swipeGestureBlocked yields to form controls, sliders and horizontally scrollable panels', () => {
  const interactive = fakeChain([{ closest: (selector) => (selector.includes('role="slider"') ? {} : null) }]);
  assert.equal(swipeGestureBlocked(interactive), true);
  const horizontal = fakeChain([{ style: { overflowX: 'hidden' } }, { style: { overflowX: 'auto' }, scrollWidth: 320, clientWidth: 100 }]);
  assert.equal(swipeGestureBlocked(horizontal), true);
  const panX = fakeChain([{ style: { touchAction: 'pan-x' } }]);
  assert.equal(swipeGestureBlocked(panX), true);
  const normal = fakeChain([{ style: { overflowX: 'hidden' } }, { style: { overflowX: 'hidden', touchAction: 'manipulation' } }]);
  assert.equal(swipeGestureBlocked(normal), false);
  assert.match(preview, /const SWIPE_BLOCK_SELECTOR = 'input, textarea, select, button, a, summary, [^']*\[role="slider"\][^']*\[role="option"\][^']*'/);
  assert.match(preview, /if \(swipeGestureBlocked\(event\.target\)\) return;/);
  assert.match(editor, /if \(!touch \|\| swipeGestureBlocked\(target, root\)\) return;/);
});

// ---------- 第 1、2 项：预览重载入口与跨域恢复 ----------

test('inline preview keeps a visible reload entry and recovers from lost or cross-origin pages', () => {
  assert.match(preview, /<div class="cue-ve-live-quick" data-live="quick" role="group" aria-label="预览快捷操作">[\s\S]*?<button type="button" data-live-action="reload">重新载入预览<\/button>/);
  assert.match(preview, /const quick = dockPart\('quick'\);\n    if \(quick\) quick\.hidden = true;/);
  assert.match(preview, /dock\.hidden = false;/);
  assert.match(preview, /function markPreviewLost\(message\) \{[\s\S]*?lostPreview = true;[\s\S]*?container\?\.classList\.add\('is-lost'\);[\s\S]*?syncDockVisibility\(\);/);
  assert.match(preview, /if \(!win \|\| !doc\) \{\n      if \(!lostPreview\) markPreviewLost\(/);
  assert.match(preview, /if \(!sameOriginUrl\(href\)\) \{\n      if \(!lostPreview\) markPreviewLost\(/);
  assert.match(preview, /function handleFrameExternalLinkClick\(event\) \{[\s\S]*?if \(url\.origin === location\.origin\) return;[\s\S]*?event\.preventDefault\(\);/);
  assert.match(preview, /listenFrame\(doc, 'click', handleFrameExternalLinkClick, true\);/);
  assert.match(preview, /if \(href && href !== 'about:blank' && sameOriginUrl\(href\)\) \{\n        win\.location\.reload\(\);\n        reloaded = true;\n      \}\n    \} catch \{ reloaded = false; \}\n    if \(!reloaded\) frame\.src = previewUrl\(\);/);
  assert.match(styles, /\.cue-ve-live-quick \{ position: absolute;[\s\S]*?\.cue-ve-live-quick\[hidden\] \{ display: none; \}/);
  assert.match(styles, /\.cue-ve-live-page\.is-lost \.cue-ve-live-quick/);
});

// ---------- 第 3、4、6 项：请求竞态、AI 上下文、工作台模式 ----------

test('stale AI responses are dropped after close and never written back into chatTurns', () => {
  assert.match(editor, /let requestSeq = 0;/);
  assert.match(editor, /async function askAssistant\(prompt, isStale = \(\) => false\)/);
  assert.match(editor, /const seq = \+\+requestSeq;\n    const stale = \(\) => seq !== requestSeq \|\| !root \|\| isDestroyed;/);
  assert.match(editor, /await askAssistant\(prompt, stale\);/);
  assert.match(editor, /if \(stale\(\)\) return;\n      const message = error\?\.name === 'AbortError'/);
  assert.match(editor, /if \(stale\(\)\) return;\n      isRequesting = false;/);
  assert.match(editor, /function close\(\) \{\n    requestSeq \+= 1;\n[\s\S]*?if \(root\) save\(\);\n    sitePreview\?\.close\(\);\n    requestController\?\.abort\(\);/);
  assert.match(editor, /if \(isRequesting && chatTurns\.length && chatTurns\[chatTurns\.length - 1\]\.role === 'user'\) chatTurns = chatTurns\.slice\(0, -1\);/);
  assert.match(editor, /function open\(\) \{\n    if \(isDestroyed \|\| root\) return;\n    requestSeq \+= 1;/);
  assert.match(editor, /const bodyText = await response\.text\(\);\n      if \(isStale\(\)\) throw staleRequestError\(\);/);
  assert.match(editor, /const draft = parseCodeDraft\(content\);\n      if \(isStale\(\)\) throw staleRequestError\(\);/);
});

test('AI context reads only the real preview document and reports not-ready instead of host fallback', () => {
  assert.match(editor, /const visibleAreas = previewDoc \? \[/);
  assert.match(editor, /const element = previewDoc\.querySelector\(selector\);/);
  assert.doesNotMatch(editor, /\(previewDoc \|\| document\)/);
  assert.match(editor, /previewReady: !!previewDoc,/);
  assert.match(editor, /预览尚未加载完成（本次没有读取可见页面区域）/);
  assert.match(editor, /\.map\(\(\[label\]\) => label\) : \[\];/);
});

test('workbench layout is decoupled from the preview device choice', () => {
  assert.match(editor, /function workbenchMode\(\) \{\n    \/\/ 工作台排版只看当前窗口尺寸/);
  assert.match(editor, /if \(width <= 760 \|\| \(width <= 1100 && height <= 520\)\) return 'mobile';\n    if \(width <= 1100\) return 'tablet';\n    return 'desktop';/);
  assert.doesNotMatch(editor, /const device = project\(\)\.device;\n    if \(width <= 760 \|\| device === 'mobile'/);
  assert.doesNotMatch(editor, /if \(project\(\)\.device === 'mobile'\) mobileView = 'edit';/);
  assert.doesNotMatch(editor, /if \(project\(\)\.device === 'mobile'\) navigateMobileView/);
  assert.match(editor, /getDevice: \(\) => project\(\)\.device/);
  assert.match(editor, /getLayout: \(\) => workbenchMode\(\)/);
});
