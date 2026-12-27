import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const read = (path) => readFileSync(new URL(path, root), 'utf8');
const editor = read('visual-editor.js');
const preview = read('site-preview.js');
const styles = read('style.css');
const manifest = JSON.parse(read('manifest.json'));

test('version is 0.4.0-local.22', () => {
  assert.equal(manifest.version, '0.4.0-local.22');
});

test('main editor is code-first and contains no fabricated iframe preview flow', () => {
  assert.match(editor, /data-ve-tab="code">CSS 代码/);
  assert.match(editor, /id="cue-ve-code-editor"/);
  assert.doesNotMatch(editor, /samplePreviewDocument/);
  assert.doesNotMatch(editor, /data-ve="script-frame"/);
  assert.doesNotMatch(editor, /sandbox="allow-scripts"/);
});

test('preview loads the real same-origin SillyTavern page itself instead of a fabricated document', () => {
  assert.match(preview, /const PREVIEW_HASH = '#cue-st-preview'/);
  assert.match(preview, /function previewUrl\(\) \{\n  const base = `\$\{location\.origin\}\$\{location\.pathname\}\$\{location\.search\}`;\n  return `\$\{base\}\$\{PREVIEW_HASH\}`;/);
  assert.match(preview, /frame\.src = previewUrl\(\);/);
  assert.match(preview, /title="真实 SillyTavern 页面预览（可原生跳转）"/);
  assert.doesNotMatch(preview, /srcdoc/);
  assert.doesNotMatch(preview, /sandbox=/);
  assert.doesNotMatch(preview, /<iframe[^>]*src="(?!about:blank)/);
});

test('preview CSS, picking and coverage run inside the iframe document, and no user JS engine remains', () => {
  assert.match(preview, /previewStyle = doc\.getElementById\(PREVIEW_STYLE_ID\) \|\| doc\.createElement\('style'\);/);
  assert.match(preview, /previewStyle\.dataset\.owner = 'cue-collage-styler-preview';/);
  assert.match(preview, /doc\.head\.appendChild\(previewStyle\);/);
  assert.match(preview, /listenFrame\(doc, 'click', handleFramePickClick, true\)/);
  assert.match(preview, /visible = \[\.\.\.doc\.querySelectorAll\(target\.selector\)\]\.some\(\(element\) => isVisibleInViewport\(element, win\)\)/);
  assert.doesNotMatch(preview, /new win\.Function|runScript|stopScriptPreview/);
  assert.match(preview, /const result = \{ matched, total: verifiedTargets\.length, sourceIndexed: allTargets\.length - verifiedTargets\.length, coverage: new Map\(coverage\), ready \};/);
  assert.doesNotMatch(preview, /document\.head\?\.appendChild\(previewStyle\)/);
});

test('preview uses device logical viewports and keeps native focus mode without reparenting the iframe', () => {
  assert.match(preview, /desktop: \{ width: 1365, height: 900, label: '桌面 1365×900' \}/);
  assert.match(preview, /tablet: \{ width: 1024, height: 768, label: '平板 1024×768' \}/);
  assert.match(preview, /mobile: \{ width: 390, height: 844, label: '手机 390×844' \}/);
  assert.match(preview, /frame\.style\.transform = `scale\(\$\{scale\}\)`;/);
  assert.match(preview, /root\.dataset\.focusPreview = inlineMode \? 'false' : 'true';/);
  assert.match(styles, /\.cue-ve-app\[data-focus-preview="true"\] \.cue-ve-center \{ position: fixed !important; inset: 0 !important;/);
  assert.match(styles, /\.cue-ve-live-page iframe \{ position: absolute;[\s\S]*?transform-origin: 0 0/);
  assert.doesNotMatch(styles, /cue-ve-live-hint/);
  assert.doesNotMatch(editor, /cue-ve-live-hint/);
});

test('editor routes picking, device layout, AI context and version to the real preview iframe', () => {
  assert.match(editor, /getDevice: \(\) => project\(\)\.device/);
  assert.match(editor, /sitePreview\.endPicking\(\);/);
  assert.match(editor, /sitePreview\?\.refreshLayout\?\.\(\);/);
  assert.match(editor, /typeof sitePreview\?\.getDocument === 'function' \? sitePreview\.getDocument\(\) : null/);
  assert.match(editor, /const element = previewDoc\.querySelector\(selector\);/);
  assert.doesNotMatch(editor, /\(previewDoc \|\| document\)/);
  assert.match(editor, /typeof sitePreview\?\.hostVersion === 'function' \? sitePreview\.hostVersion\(\) : ''/);
  assert.match(editor, /previewViewport: typeof sitePreview\?\.getViewport === 'function' \? sitePreview\.getViewport\(\) : null/);
  assert.match(editor, /<strong>真实酒馆整页预览 · 可原生跳转<\/strong>/);
  assert.match(read('index.js'), /location\.hash === '#cue-st-preview'/);
});

test('CSS preview keeps AI drafts in the temporary stage and never commits them to the real preview', () => {
  assert.match(editor, /getCss: \(\) => previewCss\(\)/);
  assert.match(editor, /function tempPreviewCss\(\) \{[\s\S]*?return \[generateCss\(\), tempStageCss\]/);
  assert.match(editor, /function previewCss\(\) \{\n    return stageMode === 'temp' \? tempPreviewCss\(\) : fullCss\(\{ usePending: false \}\);/);
  assert.match(editor, /function fullCss\(\{ usePending = false, imageSources = null, includeWishes = false \} = \{\}\) \{[\s\S]*?const parts = \[generateCss\(\{ usePending, imageSources \}\), current\.customCss\];/);
  assert.match(editor, /pendingCodeDraft\.customCss/);
  assert.match(editor, /data-ve-action="accept-code-draft"/);
  assert.match(editor, /data-ve-action="discard-code-draft"/);
  assert.match(editor, /function acceptCodeDraft\(\) \{[\s\S]*?acceptTempStage\(\);/);
  assert.doesNotMatch(editor, /getCss: \(\) => fullCss\(\{ usePending: true \}\)/);
});

test('AI uses workbench CSS and live-host context, and only generates CSS', () => {
  assert.match(editor, /sillyTavernVersion: hostVersion\(\)/);
  assert.match(editor, /editableCss: codeValue\('customCss'\)/);
  assert.doesNotMatch(editor, /editableJs/);
  assert.match(editor, /selector: componentSelector\(component\)/);
  assert.match(editor, /不会读取或发送酒馆聊天消息正文/);
  assert.match(editor, /你的所有代码都只能是 CSS，不要生成 JavaScript/);
  assert.doesNotMatch(editor, /这段 JavaScript 将在预览区里那份真实 SillyTavern 页面中运行/);
});

test('global CSS remains a local-file flow and preview is cleaned up on close', () => {
  assert.match(editor, /data-ve-action="download-css"/);
  assert.match(editor, /data-ve-action="import-css"/);
  assert.doesNotMatch(editor, /document\.querySelector\(['"]#customCSS['"]\)/);
  assert.match(editor, /function close\(\)[\s\S]*?sitePreview\?\.close\(\)/);
  assert.match(preview, /function close\(\) \{[\s\S]*?teardownFrame\(\);[\s\S]*?root\.dataset\.focusPreview = 'false';/);
});

test('mobile opens on the wish chat page and keeps responsive editor layouts', () => {
  assert.match(editor, /mobileView = 'edit';\n    activeTab = 'assistant';\n    tabletPanelOpen = false/);
  assert.match(editor, /data-ve-mobile-view="edit" aria-pressed="true"><span>许愿台<\/span><small>说想法 · 代码可改<\/small>/);
  assert.match(editor, /function workbenchMode\(\) \{\n    \/\/ 工作台排版只看当前窗口尺寸/);
  assert.doesNotMatch(editor, /device === 'mobile'/);
  assert.doesNotMatch(editor, /if \(project\(\)\.device === 'mobile'\) mobileView = 'edit';/);
  assert.match(editor, /project\(\)\.device = deviceButton\.dataset\.veDevice;\n      tabletPanelOpen = false;\n      save\(\); renderAll\(\);/);
  assert.match(styles, /data-workbench="tablet"/);
  assert.match(styles, /data-workbench="mobile"[\s\S]*?cue-ve-code-workbench #cue-ve-code-editor/);
  assert.match(styles, /\.cue-ve-tabs \{ grid-template-columns: repeat\(4, minmax\(0, 1fr\)\)/);
});

test('wish chat is the default main entry while the code editor stays available', () => {
  assert.match(editor, /let activeTab = 'assistant';/);
  assert.match(editor, /data-ve-tab="assistant" class="cue-ve-tab-wish">许愿台<\/button>/);
  assert.match(editor, /data-ve-tab="plugins">插件<\/button>/);
  assert.match(editor, /<button type="button" role="tab" data-ve-tab="code">CSS 代码<\/button>/);
  assert.doesNotMatch(editor, /对 AI 许愿 · 说出想法就能改/);
  assert.doesNotMatch(editor, /cue-ve-assistant-intro/);
  assert.match(editor, /第一次用：先填你的 AI 服务/);
  assert.match(editor, /AI 服务已配置（点这里可修改）/);
  assert.match(editor, /const WISH_EXAMPLES = \[/);
  assert.match(editor, /data-ve-wish="\$\{escapeHTML\(item\)\}"/);
  assert.doesNotMatch(editor, /许愿并生成代码/);
  assert.match(editor, /data-ve-action="open-wish-box">许愿收藏柜/);
  assert.match(editor, /class="cue-ve-button cue-ve-wish-chat-button"/);
  assert.match(editor, /class="cue-ve-wish-window" data-ve-wish-window/);
  assert.match(editor, /data-ve-chat-resize/);
  assert.match(editor, /data-ve-action="show-temp-stage">看临时展示台<\/button>/);
  assert.match(editor, /if \(activeTab === 'assistant'\) renderAssistant\(\);/);
  assert.match(editor, /mobileView = 'edit';\n    activeTab = 'assistant';/);
  assert.match(styles, /\.cue-ve-inspector\.is-wish \{ display: flex; flex-direction: column; overflow: hidden; \}/);
  assert.match(styles, /\.cue-ve-wish-scroll \{[^}]*overflow: auto;/);
  assert.match(styles, /\.cue-ve-wish-form \{ flex: none;/);
  assert.match(styles, /\.cue-ve-wish-window \{ position: relative; display: flex;/);
  assert.match(styles, /\.cue-ve-chat-resize \{[^}]*touch-action: none;/);
  assert.match(styles, /\.cue-ve-wish-actions \{ display: grid; grid-template-columns: minmax\(0, 1fr\) minmax\(0, 1fr\);/);
  assert.match(editor, /classList\.toggle\('is-wish', activeTab === 'assistant'\)/);
  assert.match(editor, /class="cue-ve-wish-scroll"/);
  assert.match(styles, /\.cue-ve-tab-wish\.is-active/);
  assert.match(styles, /data-workbench="mobile"\] \.cue-ve-wish \.cue-ve-chat-log/);
});
