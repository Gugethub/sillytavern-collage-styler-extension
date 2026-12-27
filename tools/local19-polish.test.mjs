import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { NEWBIE_TEMPLATES, NEWBIE_TEMPLATE_COUNT, templateById, appendTemplateToCss } from '../newbie-templates.js';
import { MATERIAL_PRESETS, recipeDeclarations, recipeCssText } from '../beauty-guide.js';

const root = new URL('../', import.meta.url);
const read = (path) => readFileSync(new URL(path, root), 'utf8');
const editor = read('visual-editor.js');
const preview = read('site-preview.js');
const styles = read('style.css');
const guide = read('beauty-guide.js');
const readme = read('README.md');
const review = read('REVIEW.md');
const manifest = JSON.parse(read('manifest.json'));
const skill = read('agent-skill/sillytavern-visual-styling/SKILL.md');
const projectFormat = read('agent-skill/sillytavern-visual-styling/references/project-format.md');
const makeProject = read('agent-skill/sillytavern-visual-styling/scripts/make_project.py');

test('local.19 整套示例放在模板库第一位，并包含真实酒馆整站选择器', () => {
  assert.equal(manifest.version, '0.4.0-local.22');
  assert.equal(NEWBIE_TEMPLATES[0].id, 'full-site-demo');
  assert.equal(NEWBIE_TEMPLATE_COUNT, NEWBIE_TEMPLATES.length);
  assert.ok(NEWBIE_TEMPLATE_COUNT >= 15, `模板数应至少 15，实际 ${NEWBIE_TEMPLATE_COUNT}`);
  const demo = templateById('full-site-demo');
  assert.ok(demo, '应能按 id 找到整套示例');
  for (const selector of [':root', 'body', '#top-bar', '#chat', '#chat .mes', '#chat .mes_text', '#chat .mes[is_user="true"] .mes_text', '.avatar img', '#send_form', '#send_textarea', '#send_but', '::-webkit-scrollbar']) {
    assert.ok(demo.code.includes(selector), `整套示例应包含 ${selector}`);
  }
  assert.match(demo.code, /作者：Gugethub/);
  assert.doesNotMatch(demo.code, /undefined/);
  assert.match(demo.code, /换图改这一行|把下面这一行取消注释/);
  assert.match(demo.code, /background-size: cover/);
});

test('一键追加整套示例不会覆盖已有 CSS，且示例里有逐行白话注释', () => {
  const existing = '/* 我的旧代码 */\n.my-own { color: red; }';
  const appended = appendTemplateToCss(existing, 'full-site-demo');
  assert.ok(appended.css.startsWith(existing), '已有代码必须原样保留在前面');
  assert.ok(appended.css.length > existing.length + 1000, '整套示例应追加完整一大段 CSS');
  assert.match(appended.css, /整套示例：墨金玻璃酒馆/);
  assert.match(appended.css, /backdrop-filter: blur\(12px\)/);
  assert.match(appended.css, /background-color: #1d202b/);
  assert.ok((appended.css.match(/\/\*/g) || []).length >= 25, '整套示例应带足量逐行白话注释');
  assert.equal(appendTemplateToCss(existing, 'full-site-demo').css, appended.css, '同一模板重复计算结果应稳定');
});

test('六种材质面都会生成真实 CSS 声明，不是只有按钮和文字', () => {
  const expected = {
    glass: { must: ['background-color', 'background-image', 'backdrop-filter', 'border', 'box-shadow'] },
    matte: { must: ['background-color', 'background-image', 'border', 'box-shadow'] },
    metal: { must: ['background-color', 'background-image', 'border', 'box-shadow'] },
    paper: { must: ['background-color', 'background-image', 'border', 'box-shadow'] },
    neon: { must: ['background-color', 'background-image', 'border', 'box-shadow'] },
    leather: { must: ['background-color', 'background-image', 'border', 'box-shadow'] },
  };
  for (const [id, spec] of Object.entries(expected)) {
    assert.ok(MATERIAL_PRESETS.some((item) => item.id === id), `应有材质 ${id}`);
    const declarations = recipeDeclarations({ material: id, shadow: 'auto', crop: 'none', radius: 0 });
    const map = new Map(declarations.map((item) => [item.property, item.value]));
    for (const property of spec.must) {
      assert.ok(map.has(property) && map.get(property).trim(), `${id} 应生成 ${property}`);
    }
    const css = recipeCssText('#chat .mes_text', { material: id, shadow: 'auto', crop: 'none', radius: 0 });
    assert.match(css, /^#chat \.mes_text \{/);
    assert.ok(css.includes('background-image:'), `${id} 的 CSS 应包含 background-image`);
    assert.doesNotMatch(css, /undefined/);
  }
  const glass = new Map(recipeDeclarations({ material: 'glass', shadow: 'auto', crop: 'none', radius: 0 }).map((item) => [item.property, item.value]));
  assert.match(glass.get('backdrop-filter'), /blur\(\d+px\)/);
  const neon = new Map(recipeDeclarations({ material: 'neon', shadow: 'auto', crop: 'none', radius: 0 }).map((item) => [item.property, item.value]));
  assert.match(neon.get('box-shadow'), /0 0 \d+px/);
  const paper = new Map(recipeDeclarations({ material: 'paper', shadow: 'auto', crop: 'none', radius: 0 }).map((item) => [item.property, item.value]));
  assert.match(paper.get('background-image'), /data:image\/svg\+xml/);
  const leather = new Map(recipeDeclarations({ material: 'leather', shadow: 'auto', crop: 'none', radius: 0 }).map((item) => [item.property, item.value]));
  assert.match(leather.get('background-image'), /radial-gradient/);
});

test('工作台用户侧不再有 JS 页签、运行/停止 JS、导入/导出 JS 或 AI JS 草稿', () => {
  for (const forbidden of ['data-ve-code-tab="js"', 'data-ve-action="preview-js"', 'data-ve-action="stop-preview-js"', 'data-ve-action="import-js"', 'data-ve-action="download-js"', 'data-ve="import-js-file"', '运行 JS 到真实页面', 'CSS / JS 代码', 'CSS / JS']) {
    assert.ok(!editor.includes(forbidden), `visual-editor.js 不应再出现 ${forbidden}`);
  }
  assert.ok(!editor.includes('MAX_CUSTOM_JS'));
  assert.ok(!editor.includes('editableJs'));
  assert.match(editor, /data-ve-tab="code">CSS 代码/);
  assert.match(editor, /用户侧自定义只有 CSS/);
  assert.match(editor, /静默忽略/);
  assert.match(editor, /delete project\.customJs/);
  assert.match(editor, /delete current\.customJs/);
  assert.match(editor, /不要生成 JavaScript/);
  assert.match(editor, /data-ve-action="import-css">从本地导入 CSS/);
  assert.match(editor, /importCodeFile\(file, key = 'customCss'\)/);
  assert.match(editor, /current\.customCss = /);
  assert.ok(!preview.includes('runScript'));
  assert.ok(!preview.includes('scriptRuntime'));
  assert.ok(!preview.includes('stopScriptPreview'));
});

test('教程、模板、说明与 README/REVIEW 同步为纯 CSS，并写清整套示例和材质实测', () => {
  assert.doesNotMatch(guide, /CSS \/ JS|JavaScript 交互|运行 JS|导入 JS/);
  assert.match(guide, /整套示例/);
  assert.match(guide, /材质/);
  assert.match(readme, /0\.4\.0-local\.22/);
  assert.match(readme, /整套示例/);
  assert.match(readme, /6 种材质|六种材质|6 个材质/);
  assert.match(readme, /CSS 代码/);
  assert.doesNotMatch(readme, /CSS \/ JS|JavaScript 预览|运行 JS|导入 JS/);
  assert.doesNotMatch(readme, /\/workspace/);
  assert.doesNotMatch(readme, /Tavo/);
  assert.match(review, /0\.4\.0-local\.22/);
  assert.doesNotMatch(review, /\/workspace/);
  assert.doesNotMatch(review, /Tavo/);
  assert.match(editor, /整套示例：墨金玻璃酒馆/);
  assert.match(editor, /data-ve-action="apply-template" data-template-id="full-site-demo"/);
  assert.match(skill, /只生成 CSS/);
  assert.doesNotMatch(skill, /--js|customJs/);
  assert.match(projectFormat, /只生成 CSS/);
  assert.doesNotMatch(projectFormat, /--js|customJs/);
  assert.doesNotMatch(makeProject, /--js|customJs|JavaScript/);
});

test('所有展示类名/选择器的框都使用白底深字高对比样式', () => {
  const selectors = ['.cue-ve-target-add code', '.cue-ve-info-selector code', '.cue-ve-ref > button:first-child code', '.cue-ve-recent-pick > button:first-child code', '.cue-ve-chat-ref > button:first-child code', '.cue-ve-word-row code', '.cue-ve-live-selection code'];
  for (const selector of selectors) {
    const index = styles.indexOf(selector);
    assert.ok(index >= 0, `style.css 应定义 ${selector}`);
    const block = styles.slice(index, styles.indexOf('}', index));
    assert.match(block, /background:\s*#fff(?:fff)?\s*!important/i, `${selector} 应为白底`);
    assert.match(block, /color:\s*#0f2c4a\s*!important/i, `${selector} 应为深色字`);
    assert.match(block, /overflow-wrap:\s*anywhere|white-space:\s*normal/, `${selector} 应允许完整换行`);
  }
  assert.match(styles, /\.cue-ve-component-select strong[\s\S]*?white-space: normal/);
  assert.match(styles, /\.cue-ve-component-select small[\s\S]*?white-space: normal/);
});

test('真实预览底部条支持跟手拖动、左右边缘吸附折叠和点把手展开', () => {
  assert.match(preview, /let collapsed = true;\n  let dockedSide = '';/);
  assert.match(preview, /data-live="dock-handle"/);
  assert.match(preview, /data-live-action="expand-dock"/);
  assert.match(preview, /function handleDockPointerDown\(event\)/);
  assert.match(preview, /setPointerCapture\(event\.pointerId\)/);
  assert.match(preview, /dock\.style\.transform = `translate\(\$\{Math\.round\(clampedX\)\}px, \$\{Math\.round\(clampedY\)\}px\)`/);
  assert.match(preview, /const side = finalCenter < stageCenter \? 'left' : 'right';/);
  assert.match(preview, /if \(Math\.abs\(dx\) > 64 \|\| nearEdge\) \{/);
  assert.match(preview, /collapsed = true;\n          dockedSide = side;/);
  assert.match(preview, /action === 'expand-dock'/);
  assert.match(preview, /dock\.classList\.toggle\('is-collapsed', collapsed\)/);
  assert.match(preview, /dock\.classList\.toggle\('is-docked-left', dockedSide === 'left'\)/);
  assert.match(preview, /dock\.classList\.toggle\('is-docked-right', dockedSide === 'right'\)/);
  assert.match(styles, /\.cue-ve-live-dock\.is-dragging \{ transition: none;/);
  assert.match(styles, /\.cue-ve-live-dock\.is-docked-left \{ left: 0\.4rem; right: auto; \}/);
  assert.match(styles, /\.cue-ve-live-dock\.is-docked-right \{ right: 0\.4rem; left: auto; \}/);
  assert.match(styles, /\.cue-ve-live-edge-handle \{ display: none !important;/);
  assert.match(styles, /writing-mode: vertical-rl/);
  assert.match(styles, /\.cue-ve-live-dock\.is-collapsed\.is-docked-left \.cue-ve-live-edge-handle/);
  assert.match(styles, /\.cue-ve-live-dock-top \{ display: flex;[\s\S]*?touch-action: none;[\s\S]*?cursor: grab;/);
});
