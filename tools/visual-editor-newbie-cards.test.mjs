import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { WORD_ROOTS, translateSelector, translateOfficialTarget, pageLocationForFiles, wordBreakdown } from '../target-translate.js';
import { NEWBIE_CARDS, NEWBIE_CARD_COUNT, NEWBIE_CARD_BY_SELECTOR, PROPERTY_GLOSSARY, newbieCardForTarget, newbieCardForSelector, genericCardForTarget } from '../newbie-cards.js';
import { NEWBIE_TEMPLATES, NEWBIE_TEMPLATE_COUNT, templateById, appendTemplateToCss } from '../newbie-templates.js';
import { TARGETS, TARGET_BY_ID, CURATED_TARGET_COUNT, OFFICIAL_SOURCE_TARGET_COUNT } from '../target-index.js';
import * as guide from '../beauty-guide.js';
import { validateCodeDraft } from '../visual-editor.js';

const root = new URL('../', import.meta.url);
const read = (path) => readFileSync(new URL(path, root), 'utf8');
const editor = read('visual-editor.js');
const styles = read('style.css');

test('English word-root dictionary covers 150+ roots and translates official selectors into plain Chinese', () => {
  const roots = Object.keys(WORD_ROOTS);
  assert.ok(roots.length >= 150, `expected at least 150 word roots, got ${roots.length}`);
  for (const key of ['mes', 'avatar', 'drawer', 'top', 'bar', 'send', 'textarea', 'button', 'input', 'select', 'panel', 'popup', 'character', 'world', 'tag', 'swipe', 'typing', 'token', 'scroll', 'theme', 'settings']) {
    assert.ok(roots.includes(key), `WORD_ROOTS should include ${key}`);
  }
  assert.equal(translateSelector('.mes_text').text, '消息正文文字');
  assert.equal(translateSelector('.mes_text').guess, false);
  assert.equal(translateSelector('.avatar').text, '头像容器');
  assert.equal(translateSelector('.avatar img').text, '头像图片');
  assert.equal(translateSelector('#top-bar').text, '顶部栏');
  assert.equal(translateSelector('#bg1').text, '聊天背景图层');
  assert.equal(translateSelector('.qr--button').text, '快捷回复按钮');
  assert.equal(translateSelector('.accountsDisabledHint').text, '账号禁用提示');
  const complex = translateSelector('#chat .mes .mes_text');
  assert.equal(complex.guess, true, 'complex selectors must be marked as a guess');
  assert.ok(complex.text.includes('消息正文文字') && complex.text.includes('限定在'));
  const unknown = translateSelector('.totallyUnknownWidget');
  assert.equal(unknown.guess, true);
  const unknownOfficial = translateOfficialTarget({ selector: '.totallyUnknownWidget', sourceFiles: [] });
  assert.equal(unknownOfficial.guess, true);
  assert.ok(unknownOfficial.label.startsWith('推测：'));
  assert.ok(pageLocationForFiles([]).includes('来源文件没有记录'));
  assert.ok(pageLocationForFiles(['public/index.html']).length > 3);
});

test('official source candidates carry translated label, guess marker, source files and page location', () => {
  assert.ok(TARGETS.length >= 10000);
  assert.ok(CURATED_TARGET_COUNT >= 580, `curated targets should be at least 580, got ${CURATED_TARGET_COUNT}`);
  assert.ok(OFFICIAL_SOURCE_TARGET_COUNT >= 9000);
  const official = TARGETS.find((target) => target.source === 'official-source' && target.guess && target.selector.includes('.mes_text'));
  assert.ok(official, 'official source should include a guessed mes_text selector');
  assert.ok(official.label.startsWith('推测：'));
  assert.ok(official.plain && official.plain.length > 3);
  assert.ok(official.pageLocation && official.pageLocation.length > 3);
  assert.ok(Array.isArray(official.sourceFiles) && official.sourceFiles.length >= 1);
  assert.ok(official.rawLabel && official.rawLabel.includes('.mes_text') === false || official.rawLabel.length > 0);
  const exact = TARGETS.find((target) => target.source === 'official-source' && target.selector === '.accountsDisabledHint');
  assert.ok(exact && exact.label === '账号禁用提示' && exact.guess === false);
  const translated = translateOfficialTarget({ selector: '.mes_text', sourceFiles: ['public/scripts/foo.js'] });
  assert.ok(translated.label && translated.pageLocation && Array.isArray(translated.sourceFiles));
  const noSource = translateOfficialTarget({ selector: '.mes_text', sourceFiles: [] });
  assert.ok(noSource.pageLocation.includes('来源文件没有记录'));
  for (const sample of [TARGETS[0], TARGETS[Math.floor(TARGETS.length / 2)], TARGETS[TARGETS.length - 1]]) {
    assert.ok(!/undefined/.test(JSON.stringify(sample)), `target ${sample.selector} produced undefined`);
  }
});

test('at least 100 hand-written newbie cards explain what/where/properties/full CSS/image line/effects/pitfalls', () => {
  assert.ok(NEWBIE_CARD_COUNT >= 100, `expected at least 100 newbie cards, got ${NEWBIE_CARD_COUNT}`);
  assert.ok(NEWBIE_CARDS.length === NEWBIE_CARD_COUNT);
  for (const card of NEWBIE_CARDS) {
    assert.ok(card.key && card.name && card.what && card.where, `card ${card.key} needs name/what/where`);
    assert.ok(card.what.length >= 10, `card ${card.key} what is too short`);
    assert.ok(card.where.length >= 6, `card ${card.key} where is too short`);
    assert.ok(Array.isArray(card.selectors) && card.selectors.length >= 1);
    assert.ok(Array.isArray(card.props) && card.props.length >= 3 && card.props.length <= 5, `card ${card.key} needs 3-5 props`);
    for (const prop of card.props) assert.ok(prop.property && prop.value && prop.effect, `card ${card.key} prop needs property/value/effect`);
    assert.ok(Array.isArray(card.effects) && card.effects.length >= 3 && card.effects.length <= 5, `card ${card.key} needs 3-5 effects`);
    for (const effect of card.effects) assert.ok(effect.name && effect.note && effect.code && effect.code.includes('{'), `card ${card.key} effect needs copyable CSS`);
    assert.ok(card.css && card.css.includes('{') && card.css.includes('}'), `card ${card.key} needs full CSS`);
    assert.ok(/\/\*/.test(card.css) && /换图改这一行|改这一行|换色|Gugethub/.test(card.css), `card ${card.key} CSS should contain line comments`);
    assert.ok(Number.isInteger(card.imageLine) && card.imageLine >= 1, `card ${card.key} needs imageLine`);
    assert.ok(card.imageHint && card.imageHint.includes(`第 ${card.imageLine} 行`), `card ${card.key} imageHint should mention line ${card.imageLine}`);
    assert.ok(Array.isArray(card.pitfalls) && card.pitfalls.length >= 3, `card ${card.key} needs pitfalls`);
    assert.ok(Array.isArray(card.glossary) && card.glossary.length >= 2, `card ${card.key} needs glossary`);
    assert.ok(!/undefined/.test(JSON.stringify(card)), `card ${card.key} produced undefined`);
  }
  for (const selector of ['#top-bar', '.drawer', '.mes', '.mes_text', '.avatar', '#send_form', '#send_but', '#bg1', '.popup', '*::-webkit-scrollbar', '#WorldInfo', '#rm_print_characters_block', '#regex_container', '.qr--button', '.mobile']) {
    assert.ok(newbieCardForSelector(selector), `newbie card should exist for ${selector}`);
  }
  const card = newbieCardForSelector('.mes_text');
  assert.ok(card && card.css.includes('background') && card.effects.length >= 3 && card.pitfalls.length >= 3);
  const fallback = newbieCardForSelector('.never-a-real-selector-xyz');
  assert.equal(fallback, null);
  const official = TARGETS.find((target) => target.source === 'official-source');
  const generic = genericCardForTarget(official);
  assert.ok(generic && generic.props.length >= 3 && generic.effects.length >= 3 && generic.what.includes('官方源码'));
  assert.ok(newbieCardForTarget(official) && newbieCardForTarget(official).css.includes('{'));
  assert.ok(Object.keys(PROPERTY_GLOSSARY).length >= 20);
  assert.ok(PROPERTY_GLOSSARY['background'] && PROPERTY_GLOSSARY['border-radius'] && PROPERTY_GLOSSARY['box-shadow'] && PROPERTY_GLOSSARY['backdrop-filter']);
});

test('image-source tutorial chapter covers data:image, https, url(), background properties, layers, pseudo elements and masks', () => {
  const chapter = guide.guideChapter('images');
  assert.equal(chapter.id, 'images');
  assert.ok(chapter.terms.length >= 10);
  assert.ok(chapter.examples.length >= 8);
  const text = JSON.stringify(chapter);
  for (const keyword of ['data:image', 'https://', 'url(', 'background-size', 'cover', 'contain', 'auto', 'background-position', 'background-repeat', '多层', '::before', '::after', 'border-image', 'linear-gradient', 'opacity', 'mix-blend-mode', 'blob:']) {
    assert.ok(text.includes(keyword), `images chapter should mention ${keyword}`);
  }
  for (const example of chapter.examples) {
    assert.ok(example.code && example.code.includes('{') && example.code.includes('}'), `image example ${example.title} needs full CSS`);
    assert.ok(!example.code.includes('undefined'));
    assert.match(example.code, /换图改这一行|换图改第|改这一行/);
    assert.match(example.note || '', /第\s*\d+\s*行/);
  }
});

test('effects tutorial chapter explains 14 common effects with plain principle, code and where to try', () => {
  const chapter = guide.guideChapter('effects');
  assert.equal(chapter.id, 'effects');
  assert.ok(chapter.terms.length >= 14);
  const names = chapter.terms.map((term) => term.term).join(' ');
  for (const keyword of ['圆角', '胶囊', '圆形头像', '毛玻璃', '渐变文字', '发光描边', '阴影层次', '材质', '渐变描边', '纹理', '滚动条', '隐藏', '字体', '布局']) {
    assert.ok(names.includes(keyword), `effects chapter should include ${keyword}`);
  }
  for (const term of chapter.terms) {
    assert.ok(term.plain.includes('原理') && term.plain.includes('在哪试'), `term ${term.term} should say principle and where to try`);
    assert.ok(term.code && term.code.includes('{') && term.code.includes('}'), `term ${term.term} needs copyable CSS`);
    assert.ok(!term.code.includes('undefined'));
  }
  const text = JSON.stringify(chapter);
  for (const keyword of ['@font-face', 'border-radius: 999px', 'border-radius: 50%', 'backdrop-filter', 'background-clip: text', 'box-shadow', 'border-image', 'repeating-linear-gradient', 'scrollbar', 'display: none', 'z-index']) {
    assert.ok(text.includes(keyword), `effects chapter code should include ${keyword}`);
  }
  assert.ok(chapter.examples.length >= 1 && chapter.examples[0].code.includes('{'));
});

test('at least 12 one-click templates append without overwriting existing CSS and include copyable complete code', () => {
  assert.ok(NEWBIE_TEMPLATE_COUNT >= 12, `expected at least 12 templates, got ${NEWBIE_TEMPLATE_COUNT}`);
  for (const template of NEWBIE_TEMPLATES) {
    assert.ok(template.id && template.name && template.suitable && template.effect, `template ${template.id} needs name/suitable/effect`);
    assert.ok(template.code.includes('{') && template.code.includes('}') && template.code.includes('/*'), `template ${template.id} needs full commented CSS`);
    assert.ok(!/undefined/.test(JSON.stringify(template)), `template ${template.id} produced undefined`);
    assert.ok(templateById(template.id) === template);
  }
  const existing = '.my-own { color: red; }';
  const appended = appendTemplateToCss(existing, NEWBIE_TEMPLATES[0].id);
  assert.ok(appended.css.startsWith(existing), 'existing CSS must be kept at the beginning');
  assert.ok(appended.css.includes(NEWBIE_TEMPLATES[0].code), 'template code must be appended');
  assert.ok(appended.css.length > existing.length);
  assert.equal(appendTemplateToCss('', NEWBIE_TEMPLATES[0].id).css, NEWBIE_TEMPLATES[0].code);
  assert.throws(() => appendTemplateToCss('', 'no-such-template'), /没有找到/);
  for (const id of ['glass-bubble', 'black-gold-topbar', 'neon-night', 'paper-journal', 'minimal-bw', 'pill-input', 'gradient-title', 'glow-avatar', 'translucent-drawer', 'thin-scrollbar', 'bg-dark-image', 'image-corner']) {
    assert.ok(templateById(id), `expected template ${id}`);
  }
});

test('describeTarget returns the newbie card, effects, image hint, pitfalls and glossary without undefined', () => {
  for (const selector of ['#bg1', '.mes_text', '.avatar', '#send_form', '.qr--button', '*::-webkit-scrollbar']) {
    const target = TARGETS.find((item) => item.selector === selector && item.source !== 'official-source') || TARGETS.find((item) => item.selector === selector);
    assert.ok(target, `missing target ${selector}`);
    const info = guide.describeTarget(target);
    assert.ok(info.card && info.card.name && info.card.css);
    assert.ok(Array.isArray(info.effects) && info.effects.length >= 3 && info.effects.length <= 5);
    assert.ok(Array.isArray(info.pitfalls) && info.pitfalls.length >= 3);
    assert.ok(Array.isArray(info.glossary) && info.glossary.length >= 2);
    assert.ok(info.imageHint.includes(`第 ${info.imageLine} 行`));
    assert.ok(info.where && info.where.length >= 6);
    assert.ok(!/undefined/.test(JSON.stringify(info)));
  }
  const official = TARGETS.find((item) => item.source === 'official-source' && item.guess);
  const info = guide.describeTarget(official);
  assert.ok(info.guess === true && info.pageLocation && Array.isArray(info.sourceFiles));
  assert.ok(info.card && info.card.what.includes('官方源码'));
  assert.ok(!/undefined/.test(JSON.stringify(info)));
});

test('Chinese search finds official English selectors and local teaching gives a template first', () => {
  const officialHits = guide.searchTargets(TARGETS, '账号禁用提示', 5);
  assert.ok(officialHits.some((hit) => hit.selector === '.accountsDisabledHint'), 'Chinese meaning should find the official English class');
  const mesHits = guide.searchTargets(TARGETS, '消息正文', 5);
  assert.ok(mesHits.some((hit) => hit.selector === '.mes_text' || hit.selector.includes('.mes_text')));
  const avatarHits = guide.searchTargets(TARGETS, '头像', 5);
  assert.ok(avatarHits.some((hit) => hit.selector === '.avatar' || hit.selector.includes('.avatar')));
  const bgLesson = guide.localTeachReply('我想把聊天背景换成一张图但不会', TARGETS, 4);
  assert.ok(bgLesson.reply.length > 30 && bgLesson.reply.includes('第'));
  assert.ok(bgLesson.code && bgLesson.code.includes('{') && bgLesson.code.includes('url('));
  assert.ok(Number.isInteger(bgLesson.imageLine) && bgLesson.imageLine >= 1);
  assert.ok(bgLesson.imageHint.includes(`第 ${bgLesson.imageLine} 行`));
  assert.ok(bgLesson.previewWhere && bgLesson.previewWhere.length > 4);
  assert.ok(bgLesson.steps.length >= 3);
  assert.ok(bgLesson.references.length >= 1 && bgLesson.references.every((ref) => TARGET_BY_ID.has(ref.targetId)));
  assert.ok(bgLesson.references.some((ref) => ref.selector === '#bg1'));
  const lesson = guide.localTeachReply('新手怎么美化聊天气泡', TARGETS, 4);
  assert.ok(lesson.code && lesson.code.includes('{') && lesson.code.includes('/*'));
  assert.ok(lesson.previewWhere && lesson.imageLine >= 1);
  assert.ok(lesson.references.length >= 1 && lesson.references.length <= 4);
  const fallback = guide.localTeachReply('帮我随便弄一下', TARGETS, 3);
  assert.equal(fallback.references.length, 0);
  assert.ok(fallback.steps.length >= 3);
});

test('visual editor wires templates, upgraded info modal, catalog filters, chat template rendering and AI teaching prompt', () => {
  for (const snippet of [
    /data-ve-action="open-templates"/,
    /data-ve-action="apply-template" data-template-id="\$\{escapeHTML\(template\.id\)\}"/,
    /function renderTemplatesModal\(\)/,
    /function applyTemplate\(templateId\)/,
    /appendTemplateToCss\(project\(\)\.customCss \|\| \x27\x27, templateId\)/,
    /data-ve-source="visible"/,
    /data-ve-source="curated"/,
    /data-ve-source="official"/,
    /catalogSource === 'visible'/,
    /siteCoverageMeasured && sitePreview\.isTargetVisible\(target\.id\) === true/,
    /cue-ve-guess-badge/,
    /cue-ve-source-line/,
    /能改成什么样/,
    /图怎么换/,
    /常见翻车/,
    /术语大白话/,
    /data-ve-action="append-effect-code"/,
    /data-ve-action="send-chat-code-temp"/,
    /cue-ve-chat-code/,
    /cue-ve-image-hint/,
    /cue-ve-preview-where/,
    /function appendCssCode\(code, label\)/,
    /先给模板再教改/,
    /"template":"教学用完整 CSS 模板，每行带白话注释"/,
    /"imageLine":"换图改第几行"/,
    /"previewWhere":"去哪看效果"/,
    /imageLine: draft\.imageLine \|\| ''/,
    /previewWhere: draft\.previewWhere \|\| ''/,
  ]) {
    assert.match(editor, snippet, `visual-editor.js should match ${snippet}`);
  }
  for (const cls of ['.cue-ve-template-grid {', '.cue-ve-template-card {', '.cue-ve-effect-list {', '.cue-ve-effect-item {', '.cue-ve-pitfalls {', '.cue-ve-guess-badge {', '.cue-ve-source-line {', '.cue-ve-chat-code {', '.cue-ve-chat-code-actions {', '.cue-ve-image-hint {']) {
    assert.ok(styles.includes(cls), `style.css should define ${cls}`);
  }
  assert.match(styles, /@media \(max-width: 760px\) \{\n  \.cue-ve-template-grid \{ grid-template-columns: minmax\(0, 1fr\); \}/);
});

test('validateCodeDraft accepts template/imageLine/imageHint/previewWhere and caps their length', () => {
  const draft = validateCodeDraft({
    reply: '先给模板再教改',
    template: '#bg1 { background-image: url("https://example.com/a.jpg"); /* 换图改这一行 */ }',
    imageLine: '3',
    imageHint: '把第 3 行 url 换成你的图片直链',
    previewWhere: '中央真实预览的聊天背景',
    steps: ['复制模板', '换图改第 3 行', '看中央预览'],
    references: [{ label: '主背景层', selector: '#bg1', why: '换聊天背景改这里' }],
  });
  assert.ok(draft.template.includes('换图改这一行'));
  assert.equal(draft.imageLine, '3');
  assert.equal(draft.imageHint, '把第 3 行 url 换成你的图片直链');
  assert.equal(draft.previewWhere, '中央真实预览的聊天背景');
  const capped = validateCodeDraft({ reply: 'r', template: 'a'.repeat(20000), imageLine: 'b'.repeat(400), imageHint: 'c'.repeat(400), previewWhere: 'd'.repeat(300) });
  assert.equal(capped.template.length, 12000);
  assert.equal(capped.imageLine.length, 300);
  assert.equal(capped.imageHint.length, 300);
  assert.equal(capped.previewWhere.length, 200);
  assert.throws(() => validateCodeDraft({ reply: 'r', unknown: 1 }), /暂不支持的字段/);
  const empty = validateCodeDraft({ reply: '只答疑' });
  assert.equal(empty.template, '');
  assert.equal(empty.imageLine, '');
  assert.equal(empty.previewWhere, '');
});


test('local.18 prefix words translate correctly and wordBreakdown explains each part', () => {
  assert.equal(translateSelector('.no-blur').text, '去掉模糊');
  assert.equal(translateSelector('.no-blur-text').text, '去掉模糊文字');
  assert.equal(translateSelector('.is-hidden').text, '处于隐藏状态');
  assert.equal(translateSelector('.without-icon').text, '没有图标');
  assert.equal(translateSelector('.noBlur').text, '去掉模糊');
  assert.equal(wordBreakdown('.without-avatar')[0].guessed, true, 'an unlisted generated prefix combination is only a guess');
  assert.equal(translateSelector('.without-avatar').guess, true, 'generated prefix translations must be marked as guesses');
  const rows = wordBreakdown('.no-blur');
  assert.equal(rows[0].word, 'no-blur');
  assert.equal(rows[0].meaning, '去掉模糊');
  assert.ok(rows[0].literal.includes('no = 不加/没有') && rows[0].literal.includes('blur = 模糊'));
  assert.equal(rows[0].guessed, false);
  const official = translateOfficialTarget({ selector: '.no-blur', sourceFiles: ['public/scripts/foo.js'] });
  assert.equal(official.label, '去掉模糊');
  assert.ok(official.guessedUse.startsWith('推测用途：'));
  assert.ok(Array.isArray(official.wordBreakdown) && official.wordBreakdown.length === 1);
});

test('generic newbie cards are built per selector and include plain scope notes', () => {
  const noBlur = TARGETS.find((target) => target.selector === '.no-blur');
  assert.ok(noBlur, 'official source should include .no-blur');
  const noBlurCard = genericCardForTarget(noBlur);
  assert.ok(noBlurCard.what.includes('去掉模糊'));
  assert.ok(noBlurCard.what.includes('生效范围：'));
  assert.ok(noBlurCard.wordBreakdown && noBlurCard.wordBreakdown.length >= 1);
  assert.ok(noBlurCard.guessedUse.includes('推测用途'));
  const avatar = TARGETS.find((target) => target.selector.includes('avatar') && target.source === 'official-source');
  assert.ok(avatar);
  const avatarCard = genericCardForTarget(avatar);
  assert.notEqual(avatarCard.what, noBlurCard.what, 'two different selectors must not get the same template sentence');
  assert.notEqual(avatarCard.effects[0].name, noBlurCard.effects[0].name, 'effects should depend on selector structure');
  const mesText = newbieCardForSelector('.mes_text');
  assert.ok(mesText.what.includes('文字本身'));
  assert.ok(mesText.what.includes('.mes'));
  assert.ok(mesText.what.includes('生效范围：'));
  assert.ok(mesText.scopeNote && mesText.scopeNote.includes('外层') && mesText.scopeNote.includes('括号'));
});

test('generic cards classify the selected element rather than its chat ancestor', () => {
  const generic = (selector) => genericCardForTarget({ selector, label: selector, source: 'official-source', sourceFiles: ['public/index.html'] });
  assert.equal(generic('#chat .mes_text').category, 'bubble');
  assert.equal(generic('#Backgrounds').category, 'panel');
  assert.equal(generic('#chat').category, 'panel');
  assert.equal(generic('#bg1').category, 'background');
  assert.match(newbieCardForSelector('.mes').scopeNote, /匹配的这一层/);
  assert.doesNotMatch(newbieCardForSelector('#preloader').scopeNote, /写在这里的是页面默认值/);
});

test('root and opacity guidance explains inheritance and whole-element opacity', () => {
  const rootInfo = guide.describeTarget({ selector: ':root', label: '根元素', group: '页面', source: 'curated' });
  assert.match(rootInfo.hierarchy.text, /继承/);
  assert.match(rootInfo.hierarchy.text, /不只允许变量/);
  const imageExample = guide.guideChapter('images').examples.find((item) => item.title.includes('透明度与混合模式'));
  assert.match(imageExample.note, /整个元素及其子内容/);
  assert.match(imageExample.code, /子元素一起变淡/);
  const simpleFix = guide.describeTarget({ selector: '.mes_text', label: '消息正文', source: 'curated' }).bugFixes.find((item) => item.title === '影响到了别的区域');
  assert.match(simpleFix.code, /\.你的外层容器 \.mes_text/);
  assert.doesNotMatch(simpleFix.code, /#chat \.mes_text/);
  const complexFix = guide.describeTarget({ selector: '#chat .mes_text', label: '聊天正文', source: 'curated' }).bugFixes.find((item) => item.title === '影响到了别的区域');
  assert.doesNotMatch(complexFix.code, /#chat #chat/);
  assert.match(complexFix.fix, /不要机械地再套一层外层容器/);
});

test('describeTarget returns per-selector word breakdown, hierarchy, where to write and bug fixes', () => {
  const target = TARGETS.find((item) => item.selector === '.no-blur');
  assert.ok(target);
  const info = guide.describeTarget(target);
  assert.ok(info.what.includes('去掉模糊'));
  assert.ok(info.wordBreakdown && info.wordBreakdown.length >= 1);
  assert.ok(info.guessedUse.includes('推测用途'));
  assert.ok(info.hierarchy && typeof info.hierarchy.specificity === 'number' && info.hierarchy.text.length > 10 && info.hierarchy.important.length > 10);
  assert.ok(Array.isArray(info.writeWhere) && info.writeWhere.length >= 3);
  assert.ok(info.writeWhere.every((item) => item.title && item.text));
  assert.ok(Array.isArray(info.bugFixes) && info.bugFixes.length >= 6);
  const titles = info.bugFixes.map((item) => item.title).join(' ');
  for (const keyword of ['字看不清', '盖住', '溢出', '点不到', '影响', '夜间', '没反应', '图片']) {
    assert.ok(titles.includes(keyword), `bug fixes should cover ${keyword}`);
  }
  assert.ok(info.bugFixes.every((item) => item.symptom && item.fix && item.code && item.code.includes('{')));
  for (const sample of [target, TARGETS.find((item) => item.selector === '.mes_text'), TARGETS.find((item) => item.selector === '#bg1')]) {
    const described = guide.describeTarget(sample);
    assert.ok(!/undefined/.test(JSON.stringify(described)), `describeTarget produced undefined for ${sample.selector}`);
  }
});

test('local.18 editor wires real preview highlight, selector chips, and detailed info modal sections', () => {
  for (const snippet of [
    /function highlightInPreview\(selector/,
    /sitePreview\.highlightSelector\(raw/,
    /sitePreview\.highlightNext\(\)/,
    /sitePreview\.clearHighlight\(\{ notify: true \}\)/,
    /function focusPreviewForSelection\(\)/,
    /function copySelectorFromButton\(button\)/,
    /data-ve="highlight-bar"/,
    /data-ve-action="highlight-next"/,
    /data-ve-action="clear-highlight"/,
    /data-ve-action="copy-selector"/,
    /data-ve-action="send-selector-to-code"/,
    /data-ve-action="highlight-target"/,
    /cue-ve-selector-chip/,
    /cue-ve-selector-copied/,
    /影响范围：/,
    /数字越小越先写/,
    /在预览里高亮这块/,
    /逐词拆开看/,
    /层级与优先级/,
    /写在哪里合适/,
    /用了之后出 bug 怎么调/,
  ]) {
    assert.match(editor, snippet, `visual-editor.js should match ${snippet}`);
  }
  assert.match(read('site-preview.js'), /HIGHLIGHT_ID/);
  assert.match(read('site-preview.js'), /function highlightSelector\(selector/);
  assert.match(read('site-preview.js'), /function highlightNext\(\)/);
  assert.match(read('site-preview.js'), /function clearHighlight/);
  assert.match(read('site-preview.js'), /当前预览里没找到它/);
  assert.match(styles, /\.cue-ve-selector-chip code/);
  assert.match(styles, /background: #ffffff !important/);
  assert.match(styles, /\.cue-ve-highlight-bar/);
  assert.match(styles, /\.cue-ve-word-row/);
});
