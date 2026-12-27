import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const root = new URL('../', import.meta.url);
const read = (path) => readFileSync(new URL(path, root), 'utf8');
const editor = read('visual-editor.js');
const preview = read('site-preview.js');
const styles = read('style.css');
const guide = await import('../beauty-guide.js');
const { TARGETS } = await import('../targets.js');

test('guide chapters cover the full beginner path with plain-language terms and copyable examples', () => {
  const ids = guide.GUIDE_CHAPTERS.map((chapter) => chapter.id);
  assert.deepEqual(ids, ['composition', 'selectors', 'root-vars', 'images', 'material', 'effects', 'layout', 'cascade', 'full-example', 'ai', 'plugins', 'glossary']);
  for (const chapter of guide.GUIDE_CHAPTERS) {
    assert.ok(chapter.title && chapter.title.length > 2, `chapter ${chapter.id} needs a title`);
    assert.ok(chapter.summary && chapter.summary.length > 10, `chapter ${chapter.id} needs a summary`);
    const hasBody = (chapter.steps?.length || 0) + (chapter.terms?.length || 0) + (chapter.examples?.length || 0) > 0;
    assert.ok(hasBody, `chapter ${chapter.id} needs steps, terms or examples`);
    for (const term of chapter.terms || []) {
      assert.ok(term.term && term.official && term.plain, `term in ${chapter.id} needs term/official/plain`);
    }
    for (const example of chapter.examples || []) {
      assert.ok(example.code && example.code.length > 5, `example in ${chapter.id} needs copyable content`);
      assert.ok(!example.code.includes('undefined'), `example in ${chapter.id} must not contain undefined`);
      if (chapter.id !== 'ai') assert.ok(example.code.includes('{'), `example in ${chapter.id} needs real CSS code`);
    }
  }
  const glossary = guide.guideChapter('glossary');
  assert.ok(glossary.terms.length >= 8, 'glossary should explain at least 8 terms');
  assert.equal(guide.guideChapter('does-not-exist').id, 'composition');
  const cheat = guide.guideCheatSheet();
  assert.ok(cheat.length > 200 && cheat.includes(':root') && cheat.includes('backdrop-filter'));
  assert.ok(!cheat.includes('undefined'));
});

test('describeTarget explains any real target in plain language with live match feedback', () => {
  const target = TARGETS.find((item) => item.selector === '#send_textarea') || TARGETS[0];
  const info = guide.describeTarget(target);
  for (const key of ['title', 'selector', 'group', 'source', 'official', 'what', 'example', 'liveNote', 'tip', 'tutorialId']) {
    assert.ok(info[key], `describeTarget missing ${key}`);
  }
  assert.equal(info.selector, target.selector);
  assert.ok(Array.isArray(info.how) && info.how.length >= 2);
  assert.ok(info.example.includes('{') && info.example.includes('}'));
  assert.ok(info.what.length >= 8 && info.what !== info.selector, 'plain explanation must not just repeat the selector');
  assert.ok(info.official.length > 8 && info.official !== info.what, 'official source note must explain where the selector comes from');
  assert.match(guide.describeTarget(target, { live: { total: 2, visible: 1 } }).liveNote, /匹配到 2 个元素/);
  assert.match(guide.describeTarget(target, { live: { total: 0, visible: 0 } }).liveNote, /没有匹配到/);
  assert.match(guide.describeTarget(target, { live: { error: true } }).liveNote, /无法直接查询/);
  assert.match(guide.describeTarget(target, { live: null }).liveNote, /还没加载完成/);
  for (const sample of [TARGETS[10], TARGETS[Math.floor(TARGETS.length / 2)], TARGETS[TARGETS.length - 1]]) {
    const described = guide.describeTarget(sample);
    assert.ok(described.what && described.what.length >= 6, `target ${sample.selector} needs a plain explanation`);
    assert.ok(!/undefined/.test(JSON.stringify(described)), `target ${sample.selector} produced undefined`);
  }
});

test('searchTargets and localTeachReply teach beginners with real reference selectors', () => {
  const hits = guide.searchTargets(TARGETS, '聊天气泡', 5);
  assert.ok(hits.length >= 1 && hits.length <= 5);
  assert.ok(hits.every((hit) => hit.selector && TARGETS.some((target) => target.selector === hit.selector)));
  const lesson = guide.localTeachReply('新手怎么美化聊天气泡', TARGETS, 4);
  assert.ok(lesson.reply.length > 30);
  assert.ok(Array.isArray(lesson.steps) && lesson.steps.length >= 3);
  assert.ok(Array.isArray(lesson.references) && lesson.references.length >= 1 && lesson.references.length <= 4);
  for (const ref of lesson.references) {
    assert.ok(ref.selector && ref.label && ref.why);
    assert.ok(TARGETS.some((target) => target.selector === ref.selector), `reference ${ref.selector} must exist in the real catalog`);
    assert.ok(ref.targetId && TARGETS.some((target) => target.id === ref.targetId));
  }
  const fallback = guide.localTeachReply('帮我随便弄一下', TARGETS, 3);
  assert.ok(fallback.reply.includes('真实预览'));
  assert.equal(fallback.references.length, 0);
  assert.ok(fallback.steps.length >= 3);
});

test('recipe declarations turn material, texture, crop, shadow, spacing and position into real CSS', () => {
  assert.deepEqual(guide.recipeDeclarations({}), [], 'an untouched recipe must not generate declarations');
  const glass = guide.recipeDeclarations({ material: 'glass', strength: 60, accent: '#e8c27a' });
  const glassMap = Object.fromEntries(glass.map((item) => [item.property, item.value]));
  assert.match(glassMap['background-color'], /^rgba\(/);
  assert.ok(glassMap['backdrop-filter'].includes('blur('));
  assert.ok(glassMap['border'] && glassMap['border'].includes('rgba('));
  for (const material of guide.MATERIAL_PRESETS.filter((item) => item.id !== 'none')) {
    const declarations = guide.recipeDeclarations({ material: material.id });
    assert.ok(declarations.length >= 2, `material ${material.id} should generate CSS`);
    assert.ok(declarations.every((item) => item.property && item.value && !/undefined|NaN/.test(`${item.property}:${item.value}`)));
  }
  for (const texture of guide.TEXTURE_PRESETS.filter((item) => item.id !== 'none')) {
    const declarations = guide.recipeDeclarations({ texture: texture.id, textureStrength: 40 });
    const props = declarations.map((item) => item.property);
    assert.ok(props.includes('background-image') && props.includes('background-size'), `texture ${texture.id} should add a texture layer`);
  }
  for (const crop of guide.CROP_PRESETS.filter((item) => item.id !== 'none')) {
    const props = guide.recipeDeclarations({ crop: crop.id }).map((item) => item.property);
    assert.ok(props.includes('border-radius') || props.includes('clip-path'), `crop ${crop.id} should shape the box`);
  }
  for (const shadow of ['soft', 'lift', 'inner', 'glow', 'ring']) {
    const map = Object.fromEntries(guide.recipeDeclarations({ shadow }).map((item) => [item.property, item.value]));
    assert.ok(map['box-shadow'] && map['box-shadow'] !== 'none', `shadow ${shadow} should generate box-shadow`);
  }
  const moved = Object.fromEntries(guide.recipeDeclarations({ marginTop: 8, marginLeft: -4, offsetX: 12, offsetY: -6, rotate: 3, scale: 110, zIndex: 30 }).map((item) => [item.property, item.value]));
  assert.equal(moved['margin-top'], '8px');
  assert.equal(moved['margin-left'], '-4px');
  assert.ok(moved['transform'].includes('translate(12px, -6px)'));
  assert.ok(moved['transform'].includes('rotate(3deg)'));
  assert.ok(moved['transform'].includes('scale(1.1)'));
  assert.equal(moved['z-index'], '30');
  assert.equal(Object.hasOwn(Object.fromEntries(guide.recipeDeclarations({ radius: 0, material: 'glass' }).map((item) => [item.property, item.value])), 'border-radius'), false);
  const rounded = Object.fromEntries(guide.recipeDeclarations({ radius: 14 }).map((item) => [item.property, item.value]));
  assert.equal(rounded['border-radius'], '14px');
  const css = guide.recipeCssText('.mes', { material: 'glass', radius: 14 });
  assert.ok(css.startsWith('.mes {\n') && css.endsWith('}') && css.includes('border-radius: 14px;'));
  assert.ok(!/undefined|NaN/.test(css));
});

test('normalizeRecipe clamps bad input back to safe defaults', () => {
  const recipe = guide.normalizeRecipe({ material: 'nope', accent: 'javascript:alert(1)', strength: 999, radius: -5, texture: 'x', crop: 'y', shadow: 'z', marginTop: 'abc', offsetX: 99999, rotate: 900, scale: 1, zIndex: '12.6' });
  assert.equal(recipe.material, 'none');
  assert.equal(recipe.accent, guide.DEFAULT_RECIPE.accent);
  assert.equal(recipe.strength, 100);
  assert.equal(recipe.radius, 0);
  assert.equal(recipe.texture, 'none');
  assert.equal(recipe.crop, 'none');
  assert.equal(recipe.shadow, 'auto');
  assert.equal(recipe.marginTop, 0);
  assert.equal(recipe.offsetX, 1000);
  assert.equal(recipe.rotate, 180);
  assert.equal(recipe.scale, 20);
  assert.equal(recipe.zIndex, '13');
  assert.equal(guide.normalizeRecipe({}).zIndex, '');
  assert.equal(guide.normalizeRecipe().radius, 0);
  assert.ok(guide.MATERIAL_PRESETS.every((item) => item.name && item.plain));
  assert.ok(guide.TEXTURE_PRESETS.every((item) => item.name && item.plain));
  assert.ok(guide.CROP_PRESETS.every((item) => item.name && item.plain));
  assert.ok(guide.SHADOW_PRESETS.every((item) => item.name && item.plain));
});

test('global :root variables generate valid CSS and reject unsafe values', () => {
  const font = guide.themeVarPreset('font');
  assert.equal(font.type, 'font');
  assert.match(font.name, /^--[a-z0-9-]+$/);
  for (const kind of ['font', 'accent', 'bg', 'image', 'host', 'radius']) {
    const preset = guide.themeVarPreset(kind);
    assert.ok(preset.id && preset.name.startsWith('--') && guide.THEME_VAR_TYPES.some((type) => type.id === preset.type), `preset ${kind} must be valid`);
    assert.ok(guide.themeVarsCss([preset]).includes(preset.name));
  }
  const css = guide.themeVarsCss([
    { id: 'f', name: '--my-font', type: 'font', value: '"Noto Serif SC", serif', note: '正文', apply: true },
    { id: 'i', name: '--bg-img', type: 'image', value: 'https://img.example.com/a.png', note: '', apply: false },
    { id: 'u', name: '--host', type: 'image', value: 'https://img.example.com/', note: '', apply: false },
    { id: 'c', name: '--accent', type: 'color', value: '#e8c27a', note: '', apply: false },
    { id: 'bad', name: '--bad', type: 'color', value: 'red; } body { display:none', note: '', apply: false },
    { id: 'bad2', name: '--bad2', type: 'image', value: 'javascript:alert(1)', note: '', apply: false },
  ]);
  assert.ok(css.startsWith('/* 全局变量 :root'));
  assert.ok(css.includes(':root {') && css.includes('--my-font: "Noto Serif SC", serif;'));
  assert.ok(css.includes('--bg-img: url("https://img.example.com/a.png");'));
  assert.ok(css.includes('--accent: #e8c27a;'));
  assert.ok(css.includes('font-family: var(--my-font);') && css.includes('body, #chat, .mes_text'));
  assert.ok(!css.includes('--bad:') && !css.includes('display:none') && !css.includes('javascript:'));
  const noApply = guide.themeVarsCss([{ id: 'f', name: '--my-font', type: 'font', value: 'serif', note: '', apply: false }]);
  assert.ok(noApply.includes('--my-font: serif;') && !noApply.includes('font-family'));
  assert.equal(guide.themeVarsCss([]), '');
  assert.equal(guide.themeVarsCss([{ id: 'x', name: '', type: 'color', value: '#fff', note: '', apply: false }]), '');
  assert.equal(guide.sanitizeVarName('主题 色!'), '');
  assert.equal(guide.sanitizeVarName('a b!c'), '--a-b-c');
  assert.equal(guide.sanitizeVarName('--Theme_Accent'), '--Theme_Accent');
  const normalized = guide.normalizeThemeVars([
    { id: 'a', name: '--dup', type: 'color', value: '#fff', note: '', apply: false },
    { id: 'b', name: '--dup', type: 'color', value: '#000', note: '', apply: false },
    { id: 'c', name: '--ok', type: 'weird', value: '#123456', note: 'x'.repeat(200), apply: true },
  ]);
  assert.equal(normalized.length, 2);
  assert.equal(normalized[1].type, 'text');
  assert.ok(normalized[1].note.length <= 80);
  const many = guide.normalizeThemeVars(Array.from({ length: 60 }, (_, index) => ({ id: `v${index}`, name: `--v${index}`, type: 'color', value: '#ffffff', note: '', apply: false })));
  assert.equal(many.length, 40);
});

test('copyTextToClipboard uses the clipboard API first and falls back to execCommand', async () => {
  let copied = '';
  assert.equal(await guide.copyTextToClipboard('body {}', { navigator: { clipboard: { writeText: async (text) => { copied = text; } } } }), true);
  assert.equal(copied, 'body {}');
  assert.equal(await guide.copyTextToClipboard('', { navigator: { clipboard: { writeText: async () => { throw new Error('should not run'); } } } }), false);
  let removed = false;
  const fakeArea = { value: '', style: {}, setAttribute() {}, select() {}, setSelectionRange() {}, remove() { removed = true; } };
  const fakeDoc = { body: { appendChild() {} }, createElement: () => fakeArea, execCommand: (command) => command === 'copy' };
  assert.equal(await guide.copyTextToClipboard('.mes {}', { navigator: { clipboard: { writeText: async () => { throw new Error('blocked'); } } }, document: fakeDoc }), true);
  assert.equal(fakeArea.value, '.mes {}');
  assert.equal(removed, true);
  assert.equal(await guide.copyTextToClipboard('.mes {}', { navigator: {}, document: { body: { appendChild() {} }, createElement: () => ({ style: {}, setAttribute() {}, select() {}, setSelectionRange() {}, remove() {} }), execCommand: () => false } }), false);
});

test('editor replaces the fake inline target popover with a real explanation modal and copy buttons', () => {
  assert.doesNotMatch(editor, /cue-ve-target-info"><summary/);
  assert.doesNotMatch(styles, /\.cue-ve-target-info \{/);
  assert.doesNotMatch(styles, /\.cue-ve-target-info > summary/);
  assert.match(editor, /class="cue-ve-target-info-button" data-ve-action="open-target-info"/);
  assert.match(editor, /function renderInfoModal\(targetId\)/);
  assert.match(editor, /function renderGuideModal\(chapterId\)/);
  assert.match(editor, /function renderModal\(\)/);
  assert.match(editor, /class="cue-ve-modal-layer" data-ve="modal"/);
  assert.match(editor, /data-ve-modal-backdrop/);
  assert.match(editor, /data-ve-action="close-modal"/);
  assert.match(editor, /data-ve-action="open-guide" data-ve-chapter="composition"/);
  assert.match(editor, /data-ve-copy="\$\{escapeHTML\(info\.selector\)\}"/);
  assert.match(editor, /data-ve-copy="\$\{escapeHTML\(info\.example\)\}"/);
  assert.match(editor, /function copyFromButton\(button\)/);
  assert.match(editor, /copyTextToClipboard\(text, \{ document, navigator: window\.navigator \}\)/);
  assert.match(editor, /button\.classList\.toggle\('is-copied', ok\)/);
  assert.match(editor, /data-ve-copy-target="#cue-ve-code-editor">复制当前 CSS 代码/);
  assert.match(editor, /data-ve-copy="\$\{escapeHTML\(css\)\}">复制 :root 代码/);
  assert.match(editor, /data-ve-copy="\$\{escapeHTML\(recipeCssText\(selector, recipe\)\)\}"/);
  assert.match(editor, /data-ve-action="import-css">从本地导入 CSS/);
  assert.doesNotMatch(editor, /data-ve-action="import-js"/);
  assert.doesNotMatch(editor, /从本地导入 JS/);
  assert.match(editor, /action === 'import-css'\) \{ root\.querySelector\('\[data-ve="import-css-file"\]'\)\.click\(\)/);
  for (const cls of ['.cue-ve-modal-layer {', '.cue-ve-modal {', '.cue-ve-modal-head {', '.cue-ve-modal-body {', '.cue-ve-code-block {', '.cue-ve-term {', '.cue-ve-guide-nav {', '.cue-ve-cheat-sheet {', '.cue-ve-info-plain {', '.cue-ve-target-info-button {', '.cue-ve-recipe-card {', '.cue-ve-theme-var-row {', '.cue-ve-recent-pick {', '.cue-ve-chip {', 'is-copied']) {
    assert.ok(styles.includes(cls), `style.css should define ${cls}`);
  }
  assert.match(styles, /@media \(max-width: 760px\) \{\n  \.cue-ve-modal-layer \{ padding: 0; \}/);
  assert.match(styles, /\.cue-ve-modal \{ width: 100vw; height: 100dvh; max-height: none; border: 0; border-radius: 0; \}/);
});

test('preview quick bar collapses, sends picked selectors to code and reports live match counts', () => {
  assert.match(preview, /class="cue-ve-live-quick-panel" data-live="quick-panel" hidden/);
  assert.match(preview, /class="cue-ve-live-quick-toggle" data-live-action="toggle-quick" aria-expanded="false"/);
  assert.match(preview, /data-live-action="reload">重新载入预览/);
  assert.match(preview, /data-live-send-code>类名发到代码区/);
  assert.match(preview, /data-live-copy-selector>复制选择器/);
  assert.match(preview, /let quickOpen = false;/);
  assert.match(preview, /function selectionPayload\(element\)/);
  assert.match(preview, /export function createSitePreview\(\{[^}]*onSendToCode/);
  assert.match(preview, /if \(typeof onSendToCode === 'function'\) onSendToCode\(selectionPayload\(pickedElement\)\);/);
  assert.match(preview, /function countMatches\(selector\)/);
  assert.match(preview, /countMatches,/);
  assert.match(editor, /onSendToCode: \(selection\) => sendSelectionToCode\(selection\)/);
  assert.match(editor, /function sendSelectionToCode\(selection\)/);
  assert.match(editor, /const block = `\/\* \$\{label\} \*\/\\n\$\{selector\} \{\\n  \\n\}\\n`;/);
  assert.match(editor, /data-ve-action="send-ref-to-temp" data-selector="\$\{escapeHTML\(ref\.selector\)\}" data-label="\$\{escapeHTML\(ref\.label \|\| ''\)\}"/);
  assert.match(editor, /data-ve-action="insert-recent-pick"/);
  assert.match(styles, /\.cue-ve-live-quick-panel \{ display: flex;/);
  assert.match(styles, /\.cue-ve-live-quick-panel\[hidden\] \{ display: none; \}/);
  assert.match(styles, /\.cue-ve-live-send \{ display: grid;/);
  assert.match(styles, /\.cue-ve-live-quick \.cue-ve-live-quick-toggle\[aria-expanded="true"\]/);
});

test('recipe card and :root variables are wired into project state, generated CSS and import/export', () => {
  assert.match(editor, /recipe: normalizeRecipe\(item\.recipe\)/);
  assert.match(editor, /project\.themeVars = normalizeThemeVars\(project\.themeVars\)/);
  assert.match(editor, /const recipeItems = recipeDeclarations\(component\.recipe\);/);
  assert.match(editor, /\.\.\.recipeItems\.map\(\(item\) => \(\{ property: item\.property, value: item\.value, important: hostProtected\.has\(item\.property\), source: 'recipe' \}\)\)/);
  assert.match(editor, /const hostProtected = new Set\(\['background-color', 'backdrop-filter', '-webkit-backdrop-filter', 'text-shadow', 'border', 'border-color'\]\);/);
  assert.match(editor, /const css = \[themeVarsCss\(current\.themeVars\), rules\.join\('\\n\\n'\)\]\.filter\(Boolean\)\.join\('\\n\\n'\);/);
  assert.match(editor, /function renderRecipeCard\(component\)/);
  assert.match(editor, /function renderThemeVarsCard\(\)/);
  assert.match(editor, /function renderRecipeCard\(component\)[\s\S]*?data-ve-action="set-recipe" data-key="\$\{key\}" data-value="\$\{preset\.id\}"/);
  assert.match(editor, /data-ve-recipe="\$\{key\}"/);
  assert.match(editor, /data-ve-action="add-theme-var" data-kind="font"/);
  assert.match(editor, /data-ve-theme-var="name"/);
  assert.match(editor, /data-ve-tab="properties">配方与属性<\/button>/);
  assert.match(editor, /themeVars: normalizeThemeVars\(current\.themeVars\)/);
  assert.match(editor, /current\.themeVars = normalizeThemeVars\(incoming\.themeVars\)/);
  assert.match(editor, /recipe: normalizeRecipe\(item\.recipe\)/);
  assert.match(editor, /function updateRecipeField/);
  assert.match(editor, /function updateThemeVar/);
  assert.match(editor, /sanitizeVarName/);
});

test('AI wish chat teaches beginners with steps and reference selectors, and answers locally without an API', () => {
  assert.match(editor, /references: searchTargets\(TARGETS, prompt, 16\)/);
  assert.match(editor, /cheatSheet: guideCheatSheet\(\)/);
  assert.match(editor, /references 最多 6 条/);
  assert.match(editor, /const local = localTeachReply\(prompt, TARGETS, 6, aiTargetContext\);/);
  assert.match(editor, /local: true/);
  assert.match(editor, /class="cue-ve-chat-steps"/);
  assert.match(editor, /class="cue-ve-chat-refs"/);
  assert.match(editor, /class="cue-ve-ref-info" data-ve-action="open-target-info"/);
  assert.match(editor, /class="cue-ve-local-teach-hint"/);
  assert.doesNotMatch(editor, /cue-ve-assistant-intro/);
  assert.doesNotMatch(editor, /不用 AI 也能看/);
  assert.match(editor, /data-ve-action="open-guide" data-ve-chapter="composition">新手教程<\/button>/);
  assert.match(editor, /const linkedReferences = \(draft\.references \|\| \[\]\)\.map\(\(ref\) => \{/);
  assert.match(editor, /const target = findTargetBySelectorOrLabel\(ref\.selector\);/);
  assert.match(editor, /chatTurns\.push\(\{ role: 'assistant', text: draft\.reply, steps: draft\.steps \|\| \[\], references: linkedReferences, template: draft\.template \|\| ''/);
  assert.match(editor, /chatTurns\.push\(\{ role: 'assistant', text: local\.reply, steps: local\.steps, references: local\.references, local: true, code: local\.code \|\| ''/);
  assert.match(editor, /WISH_EXAMPLES = \[/);
  assert.ok(!/Tavo/.test(editor) && !/Tavo/.test(preview) && !/Tavo/.test(styles));
});

test('validateCodeDraft and parseCodeDraft keep beginner steps and reference selectors', async () => {
  const { validateCodeDraft, parseCodeDraft } = await import('../visual-editor.js');
  const draft = validateCodeDraft({
    reply: '先看聊天气泡的类名，再改背景色。',
    css: '.mes_text { color: #f4e3b2; }',
    steps: ['点真实预览里的聊天气泡', '点“类名发到代码区”', '在花括号里写颜色', '看预览是否变化'],
    references: [{ label: '聊天气泡正文', selector: '.mes_text', why: '文字都在这里' }, { label: '', selector: '.bad' }, 'bad'],
  });
  assert.equal(draft.reply, '先看聊天气泡的类名，再改背景色。');
  assert.equal(draft.hasCss, true);
  assert.equal(draft.steps.length, 4);
  assert.deepEqual(draft.references, [{ label: '聊天气泡正文', selector: '.mes_text', why: '文字都在这里' }]);
  assert.equal(draft.summary, '先看聊天气泡的类名，再改背景色。');
  const capped = validateCodeDraft({ reply: 'r', steps: Array.from({ length: 20 }, (_, index) => `第 ${index} 步`), references: Array.from({ length: 20 }, (_, index) => ({ label: `区域 ${index}`, selector: `.x${index}`, why: 'w' })) });
  assert.equal(capped.steps.length, 8);
  assert.equal(capped.references.length, 12);
  assert.throws(() => validateCodeDraft({ reply: 'r', unknown: 1 }), /暂不支持的字段/);
  const parsed = parseCodeDraft('```json\n' + JSON.stringify({ reply: '教你怎么改', js: "api.setStyle('.mes', { opacity: '0.9' });", steps: ['一步'], references: [{ label: '消息', selector: '.mes', why: '整条消息' }] }) + '\n```');
  assert.equal('hasJs' in parsed, false);
  assert.equal('js' in parsed, false);
  assert.equal(parsed.steps[0], '一步');
  assert.equal(parsed.references[0].selector, '.mes');
  assert.throws(() => parseCodeDraft('随便说点什么没有 JSON'), /没有可解析的 JSON/);
  const teachOnly = validateCodeDraft({ reply: '怎么美化：先选区域再改材质', steps: ['找类名', '写规则'], references: [] });
  assert.equal(teachOnly.hasCss, false);
  assert.equal('hasJs' in teachOnly, false);
  assert.equal(teachOnly.steps.length, 2);
});
