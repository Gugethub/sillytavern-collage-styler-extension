import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const root = new URL('../', import.meta.url);
const read = (path) => readFileSync(new URL(path, root), 'utf8');
const manifest = JSON.parse(read('manifest.json'));
const editor = read('visual-editor.js');
const preview = read('site-preview.js');
const styles = read('style.css');
const guideSource = read('beauty-guide.js');
const cardsSource = read('newbie-cards.js');
const guide = await import('../beauty-guide.js');
const { TARGETS, TARGET_COUNT, parseTargetSerial, targetBySerial, TARGET_BY_SERIAL } = await import('../target-index.js');
const { NEWBIE_TEMPLATES, NEWBIE_TEMPLATE_COUNT, PUBLIC_BUTTERFLY_URL } = await import('../newbie-templates.js');

test('local.20 version and stable serials cover the whole 10463-item catalog', () => {
  assert.equal(manifest.version, '0.4.0-local.20');
  assert.equal(TARGET_COUNT, 10463);
  assert.equal(TARGETS.length, 10463);
  assert.equal(TARGET_BY_SERIAL.size, 10463);
  let previous = 0;
  for (const target of TARGETS) {
    assert.ok(target.serial > previous, `serial must increase: ${target.serial}`);
    previous = target.serial;
    assert.equal(target.serialLabel, `#${String(target.serial).padStart(3, '0')}`);
    assert.ok(target.selector && target.label);
  }
  assert.equal(TARGETS[0].serial, 1);
  assert.equal(TARGETS[0].serialLabel, '#001');
  assert.equal(TARGETS[TARGETS.length - 1].serial, 10463);
  assert.equal(TARGETS[TARGETS.length - 1].serialLabel, '#10463');
  assert.equal(parseTargetSerial('123'), 123);
  assert.equal(parseTargetSerial('#123'), 123);
  assert.equal(parseTargetSerial('序号123'), 123);
  assert.equal(parseTargetSerial('0'), 0);
  assert.equal(parseTargetSerial('999999'), 0);
  assert.equal(targetBySerial('#123'), TARGETS[122]);
  assert.equal(targetBySerial(123), TARGETS[122]);
});

test('searching by serial works with plain digits, hash and Chinese prefix', () => {
  const expected = TARGETS[122];
  for (const query of ['123', '#123', '序号123']) {
    const hits = guide.searchTargets(TARGETS, query, 6);
    assert.ok(hits.length >= 1, `query ${query} should find the serial`);
    assert.equal(hits[0].serial, 123, `query ${query} should rank serial #123 first`);
    assert.equal(hits[0].selector, expected.selector);
  }
  const byName = guide.searchTargets(TARGETS, '.mes_text', 5);
  assert.ok(byName.some((target) => target.selector === '.mes_text'));
});

test('serial labels stay out of generated CSS while UI and local teaching cite them', () => {
  const selected = TARGETS[122];
  const info = guide.describeTarget(selected);
  assert.equal(info.serialLabel, selected.serialLabel);
  assert.ok(info.title.includes(selected.serialLabel));
  assert.ok(!info.example.includes(selected.serialLabel), 'serial must not be written into CSS');
  const lesson = guide.localTeachReply('请讲讲这个功能，写在哪一层、怎么美化？', TARGETS, 6, {
    targetId: selected.id,
    selector: selected.selector,
    label: selected.label,
    serial: selected.serial,
    serialLabel: selected.serialLabel,
  });
  assert.ok(lesson.reply.includes(selected.serialLabel));
  assert.equal(lesson.references[0].selector, selected.selector);
  assert.equal(lesson.references[0].serialLabel, selected.serialLabel);
  assert.ok(lesson.codeTitle.includes(selected.serialLabel));
  assert.ok(!lesson.code.includes(selected.serialLabel), 'serial must not be written into template CSS');
  const bySerialPrompt = guide.localTeachReply(`请讲讲 ${selected.serialLabel}「${selected.label}」（${selected.selector}）是什么、写在哪一层、怎么美化？`, TARGETS, 6, {
    targetId: selected.id,
    selector: selected.selector,
    label: selected.label,
    serial: selected.serial,
    serialLabel: selected.serialLabel,
  });
  assert.ok(bySerialPrompt.reply.includes(selected.serialLabel) && bySerialPrompt.reply.includes(selected.selector));
  assert.equal(bySerialPrompt.references[0].selector, selected.selector);
  for (const template of NEWBIE_TEMPLATES) {
    assert.ok(!template.code.includes('#001'), `template ${template.id} must not contain serial-like labels`);
    assert.ok(!template.code.includes('#123'), `template ${template.id} must not contain serial-like labels`);
  }
});

test('hierarchy guidance corrects nested-brace misunderstanding and explains :root and selectors', () => {
  const rootInfo = guide.describeTarget({ selector: ':root', label: '根元素', group: '页面', source: 'curated' });
  assert.match(rootInfo.hierarchy.text, /<html>/);
  assert.match(rootInfo.hierarchy.text, /最外层/);
  assert.ok(Array.isArray(rootInfo.hierarchy.tree) && rootInfo.hierarchy.tree.length >= 2);
  assert.match(rootInfo.hierarchy.nestingNote, /最外层/);
  assert.match(rootInfo.hierarchy.nestingNote, /只放属性和变量/);
  const bubble = guide.describeTarget(TARGETS.find((target) => target.selector === '.mes_text'));
  assert.ok(Array.isArray(bubble.hierarchy.tree));
  assert.ok(bubble.hierarchy.tree.some((line) => line.includes('.mes_text')));
  assert.match(bubble.hierarchy.nestingNote, /\.a \.b/);
  assert.match(bubble.hierarchy.nestingNote, /\.a \{ \.b/);
  assert.match(bubble.hierarchy.nestingNote, /不能把子选择器直接放进父规则/);
  assert.match(bubble.hierarchy.nestingNote, /> 表示紧挨着的下一层/);
  const cheat = guide.guideCheatSheet();
  assert.match(cheat, /:root 就是 <html>/);
  assert.match(cheat, /只能写“属性: 值/);
  assert.doesNotMatch(guideSource, /写到父级的括号里|塞进父级的括号/);
  assert.doesNotMatch(cardsSource, /塞进父级|写到父级/);
});

test('template library has 25 distinct templates with features, two solutions and copy-homework notes', () => {
  assert.equal(NEWBIE_TEMPLATE_COUNT, 25);
  assert.equal(NEWBIE_TEMPLATES.length, 25);
  const ids = new Set();
  const features = new Set();
  for (const template of NEWBIE_TEMPLATES) {
    assert.ok(!ids.has(template.id), `duplicate template id ${template.id}`);
    ids.add(template.id);
    assert.ok(template.name && template.feature && template.effect && template.suitable);
    assert.ok(!features.has(template.feature), `feature should be distinctive: ${template.id}`);
    features.add(template.feature);
    assert.ok(template.probe?.selector && template.probe?.property, `template ${template.id} needs a probe`);
    assert.ok(template.code.includes('作者：Gugethub'));
    assert.ok(template.code.includes('特点：'));
    assert.ok(template.code.includes('方案 A：'));
    assert.ok(template.code.includes('方案 B：'));
    assert.ok(template.code.includes('抄作业先自己找类名'));
    assert.ok(template.code.includes('套用后没效果？通常是没有绑定到真实存在的类名'));
    assert.ok(template.code.includes('{') && template.code.includes('}'));
    assert.ok(!/undefined/.test(template.code), `template ${template.id} contains undefined`);
    assert.ok(!/tavo/i.test(template.code), `template ${template.id} must not mention the forbidden word`);
    assert.ok(!template.code.includes('#001') && !template.code.includes('#123'));
  }
});

test('butterfly public image and nine-slice border-image templates are real CSS', () => {
  const butterfly = NEWBIE_TEMPLATES.filter((template) => template.code.includes(PUBLIC_BUTTERFLY_URL));
  assert.ok(butterfly.length >= 4, `expected at least 4 butterfly templates, got ${butterfly.length}`);
  const butterflyIds = butterfly.map((template) => template.id);
  for (const id of ['butterfly-over-topbar', 'butterfly-under-topbar', 'butterfly-send-badge', 'butterfly-backdrop']) {
    assert.ok(butterflyIds.includes(id), `missing butterfly template ${id}`);
  }
  for (const template of butterfly) {
    assert.ok(template.code.includes(`url("${PUBLIC_BUTTERFLY_URL}")`), `${template.id} should reference the public butterfly URL`);
    assert.ok(template.code.includes('图源'));
  }
  const nine = NEWBIE_TEMPLATES.find((template) => template.id === 'nine-slice-bubble');
  assert.ok(nine);
  assert.match(nine.code, /border-image-source:\s*url\(/);
  assert.match(nine.code, /border-image-slice:\s*\d+/);
  assert.match(nine.code, /border-image-width:\s*\d+/);
  assert.match(nine.code, /border-image-repeat:\s*(?:stretch|round)/);
  assert.match(nine.code, /fill/);
  assert.match(nine.code, /九宫格|slice/);
});

test('left column removes duplicate heading and exposes serial, search and ask-AI controls', () => {
  assert.doesNotMatch(editor, /<h3>已添加的酒馆页面位置<\/h3>/);
  assert.doesNotMatch(editor, /酒馆页面位置（\$\{TARGETS\.length\} 项）/);
  assert.match(editor, /酒馆页面位置（\$\{TARGETS\.length\} 项 · 可按名称、类名或序号搜索）/);
  assert.match(editor, /项目已添加内容（/);
  assert.match(editor, /placeholder="例如：聊天气泡、\.mes_text、#123/);
  assert.match(editor, /序号只用来找位置，不会出现在代码里/);
  assert.match(editor, /data-ve-action="ask-ai-target"/);
  assert.match(editor, /function askAiAboutTarget\(/);
  assert.match(editor, /aiTargetContext/);
  assert.match(editor, /data-ve-action="clear-ai-context"/);
  assert.match(editor, /data-ve-action="ask-ai-target" data-ve-target-id="\$\{escapeHTML\(target\.id\)\}"[^>]*>问 AI 这个功能/);
  assert.match(editor, /cue-ve-serial-badge/);
  assert.match(editor, /cue-ve-hierarchy-tree/);
  assert.match(editor, /cue-ve-template-feature/);
  assert.match(styles, /\.cue-ve-serial-badge\s*\{/);
  assert.match(styles, /\.cue-ve-hierarchy-tree/);
  assert.match(styles, /\.cue-ve-ask-ai-button/);
});

test('site preview shows serials, supports search by serial/name and asks AI about the picked node', () => {
  assert.match(preview, /import \{ copyTextToClipboard, searchTargets \} from '\.\/beauty-guide\.js'/);
  assert.match(preview, /data-live="preview-search"/);
  assert.match(preview, /在预览里找位置：名称、类名或序号/);
  assert.match(preview, /searchTargets\(targets\(\), query, 8\)/);
  assert.match(preview, /data-live-ask-ai/);
  assert.match(preview, /问 AI 这个位置/);
  assert.match(preview, /directTarget\.serialLabel/);
  assert.match(preview, /serialLabel: direct\?\.target\.serialLabel/);
  assert.match(preview, /onAskAi/);
  assert.match(editor, /onAskAi: \(selection\) => askAiAboutTarget\(/);
  assert.match(styles, /\.cue-ve-live-search/);
});
