import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  PLUGIN_TYPES, MAX_PLUGINS, MAX_PLUGIN_CODE, MAX_SHARED_MEMORY, PLUGIN_TUTORIAL_CHAPTER_ID,
  pluginTypeLabel, normalizePluginConfig, detectPluginType, validatePluginInput,
  normalizePlugin, normalizePlugins, normalizeSharedMemory, normalizeChatTurns,
  pluginExportDescriptor, resolvePluginTemplate, createPreviewPluginRuntime,
  PLUGIN_TUTORIALS, pluginTutorialById, pluginTutorialsText, localPluginTeachReply,
} from '../plugin-system.js';
import { GUIDE_CHAPTERS, guideChapter } from '../beauty-guide.js';

const root = new URL('../', import.meta.url);
const read = (path) => readFileSync(new URL(path, root), 'utf8');
const editor = read('visual-editor.js');
const preview = read('site-preview.js');
const styles = read('style.css');
const manifest = JSON.parse(read('manifest.json'));
const guide = read('beauty-guide.js');

test('local.22 版本、作者与固定署名', () => {
  assert.equal(manifest.version, '0.4.0-local.22');
  assert.equal(manifest.author, 'Gugethub');
  assert.ok(editor.includes("const AUTHOR_BANNER = '/* 该美化使用美化拼贴插件，插件作者：Gugethub/长夜何其多*/';"));
});

test('全站改名：许愿台 / 许愿收藏柜，旧文案不再出现', () => {
  for (const file of ['visual-editor.js', 'beauty-guide.js', 'style.css', 'plugin-system.js']) {
    const text = read(file);
    assert.doesNotMatch(text, /AI\s*许愿/, `${file} 不应再出现 AI 许愿`);
    assert.doesNotMatch(text, /许愿箱/, `${file} 不应再出现 许愿箱`);
  }
  assert.match(editor, /data-ve-tab="assistant" class="cue-ve-tab-wish">许愿台<\/button>/);
  assert.match(editor, /data-ve-action="open-wish-box">许愿收藏柜/);
  assert.match(editor, /data-ve-mobile-view="edit" aria-pressed="true"><span>许愿台<\/span>/);
  assert.match(editor, /<span class="cue-ve-eyebrow">许愿收藏柜 · /);
});

test('三层预览隔离：真实预览只读 CSS 代码区，临时展示台独立，放进收藏柜不写 customCss', () => {
  assert.match(editor, /function tempPreviewCss\(\) \{\n    \/\/ 临时展示台是独立样式层：只叠加这一段临时 CSS，不读取 CSS 代码区的 customCss。\n    return \[generateCss\(\), tempStageCss\]\.filter\(Boolean\)\.join\('\\n\\n'\);/);
  assert.match(editor, /function previewCss\(\) \{\n    return stageMode === 'temp' \? tempPreviewCss\(\) : fullCss\(\{ usePending: false \}\);/);
  assert.match(editor, /function fullCss\(\{ usePending = false, imageSources = null, includeWishes = false \} = \{\}\) \{\n    const current = project\(\);\n    \/\/ 真实预览只对应 CSS 代码区：AI 草稿只属于临时展示台，绝不混进真实预览或完整导出。/);
  assert.match(editor, /function setTempStageCss\(/);
  assert.match(editor, /function clearTempStage\(/);
  assert.match(editor, /function acceptTempStage\(\) \{[\s\S]*?current\.wishBox\.items\.unshift\(item\)/);
  assert.match(editor, /已放进许愿收藏柜「\$\{savedName\}」；真实预览和 CSS 代码区还没有被改动。/);
  assert.match(editor, /data-ve-action="accept-temp-stage">放进许愿收藏柜<\/button>/);
  assert.match(editor, /data-ve-action="show-temp-stage">看临时展示台<\/button>/);
  assert.match(editor, /data-ve="stage-badge"/);
  assert.match(editor, /临时展示台不是聊天台/);
  assert.match(editor, /<button type="button" data-ve-stage="temp" aria-pressed="false">临时展示台<\/button>/);
  assert.match(editor, /event\.target\.closest\('\[data-ve-stage\]'\)/);
});

test('插件页签、手机入口与导入控件齐全', () => {
  assert.match(editor, /data-ve-tab="plugins">插件<\/button>/);
  assert.match(editor, /data-ve-mobile-view="plugins" aria-pressed="false"><span>插件<\/span><small>导入 · 工坊 · 教程<\/small>/);
  for (const action of [
    'new-plugin', 'import-plugin', 'edit-plugin', 'export-plugin', 'delete-plugin',
    'save-plugin-editor', 'try-plugin-editor', 'cancel-plugin-editor',
    'try-plugin-draft', 'accept-plugin-draft', 'discard-plugin-draft',
    'try-plugin-tutorial', 'add-plugin-tutorial',
  ]) {
    assert.ok(editor.includes(`'${action}'`), `应处理插件动作 ${action}`);
  }
  assert.match(editor, /data-ve-plugin-toggle="\$\{escapeHTML\(plugin\.id\)\}"/);
  assert.match(editor, /if \(target\.matches\('\[data-ve-plugin-toggle\]'\)\)/);
  assert.match(editor, /data-ve="plugin-file"/);
  assert.match(editor, /accept="\.js,\.mjs,\.json,\.css,text\/javascript,application\/json,text\/css"/);
  assert.match(editor, /只运行你自己写或信任的插件/);
  assert.match(editor, /normalizePlugin, normalizePluginConfig, normalizePlugins/);
  assert.match(styles, /\.cue-ve-plugin-card/);
  assert.match(styles, /\.cue-ve-plugin-tutorial/);
});

test('插件页只临时作用于预览，退出与停用都会清理', () => {
  assert.match(preview, /getPlugins/);
  assert.match(preview, /onPluginStatus/);
  assert.match(preview, /refreshPlugins/);
  assert.match(preview, /syncPlugins/);
  assert.match(preview, /teardown/);
  assert.match(preview, /createPreviewPluginRuntime/);
  assert.doesNotMatch(preview, /document\.querySelector\(['"]#customCSS['"]\)/);
  assert.doesNotMatch(preview, /customCss\s*=/);
  assert.match(editor, /插件只在当前工作台预览里临时生效/);
});

test('插件类型识别、校验与归一化', () => {
  assert.deepEqual(PLUGIN_TYPES, ['js', 'json', 'css']);
  assert.equal(pluginTypeLabel('js'), 'JavaScript 插件');
  assert.equal(pluginTypeLabel('json'), 'JSON 配置插件');
  assert.equal(pluginTypeLabel('css'), 'CSS 插件');
  assert.equal(pluginTypeLabel('unknown'), '插件');
  assert.equal(detectPluginType('move.js', 'api.move("#a","#b")'), 'js');
  assert.equal(detectPluginType('theme.css', '#chat { color: red; }'), 'css');
  assert.equal(detectPluginType('', '{"name":"颜色","actions":[]}'), 'json');
  assert.equal(detectPluginType('', '#chat { color: red; }'), 'css');

  const css = validatePluginInput('invert.css', '#chat { filter: invert(1); }');
  assert.equal(css.ok, true);
  assert.equal(css.type, 'css');
  assert.equal(css.name, 'invert');

  const json = validatePluginInput('color.json', JSON.stringify({ name: '输入栏主题色', config: { accent: '#ff8a00' }, actions: [{ selector: '#send_form', styles: { borderColor: '{{accent}}' } }] }));
  assert.equal(json.ok, true);
  assert.equal(json.type, 'json');
  assert.equal(json.name, '输入栏主题色');
  assert.deepEqual(json.config, { accent: '#ff8a00' });

  assert.equal(validatePluginInput('empty.js', '   ').ok, false);
  assert.equal(validatePluginInput('bad.json', '{bad').ok, false);
  assert.equal(validatePluginInput('noactions.json', '{"name":"空壳"}').ok, false);
  assert.equal(validatePluginInput('image.png', '\u0000\u0001binary').ok, false);

  const normalized = normalizePlugin({ name: '  测试\n插件 ', type: 'css', code: '#chat{}', enabled: false, config: { accent: '#fff' } }, 0);
  assert.equal(normalized.name, '测试 插件');
  assert.equal(normalized.enabled, false);
  assert.equal(normalized.type, 'css');
  assert.equal(normalized.config.accent, '#fff');

  const many = normalizePlugins(Array.from({ length: 30 }, (_, i) => ({ name: `插件${i}`, type: 'css', code: '.a{}' })));
  assert.equal(many.length, MAX_PLUGINS);
  const huge = normalizePlugin({ type: 'css', code: 'x'.repeat(MAX_PLUGIN_CODE + 100) });
  assert.equal(huge.code.length, MAX_PLUGIN_CODE);
});

test('插件导出按类型给合适文件，JSON 美化格式且不出现 Tavo', () => {
  const js = pluginExportDescriptor({ name: '移动 按钮', type: 'js', code: 'api.move("#a","#b")' });
  assert.equal(js.filename, '移动-按钮.js');
  assert.match(js.mime, /javascript/);
  const css = pluginExportDescriptor({ name: '反色', type: 'css', code: '#chat{filter:invert(1)}' });
  assert.equal(css.filename, '反色.css');
  const json = pluginExportDescriptor({ name: '颜色', type: 'json', code: '{"name":"颜色","actions":[]}' });
  assert.equal(json.filename, '颜色.json');
  assert.match(json.content, /\n  "name": "颜色"/);
  for (const item of [js, css, json]) assert.doesNotMatch(JSON.stringify(item), /tavo/i);
});

test('插件模板占位符与共享记忆、独立聊天记录', () => {
  assert.equal(resolvePluginTemplate('1px solid {{accent}}', { accent: '#f80' }), '1px solid #f80');
  assert.equal(resolvePluginTemplate('{{a.b}}', { a: { b: 'x' } }), 'x');
  assert.equal(resolvePluginTemplate('{{missing}}', {}), '');

  const memory = normalizeSharedMemory([' 喜欢蓝色 ', '喜欢蓝色', '', '记住：头像要圆形', ...Array.from({ length: 30 }, (_, i) => `记忆${i}`)]);
  assert.equal(memory.length, MAX_SHARED_MEMORY);
  assert.equal(memory[0], '喜欢蓝色');

  const turns = normalizeChatTurns(Array.from({ length: 40 }, (_, i) => ({ role: i % 2 ? 'assistant' : 'user', text: `第${i}句` })));
  assert.equal(turns.length, 24);
  assert.equal(turns[0].text, '第16句');
  const draftTurn = normalizeChatTurns([{ role: 'assistant', text: '建议', pluginDraft: { name: '反色', type: 'css', code: '#chat{}' } }]);
  assert.equal(draftTurn[0].pluginDraft.type, 'css');

  assert.match(editor, /let pluginChatTurns = \[\];/);
  assert.match(editor, /pluginChat = normalizeChatTurns\(pluginChatTurns, MAX_PLUGIN_CHAT_TURNS\)/);
  assert.match(editor, /async function askPluginWorkshop\(prompt\)/);
  assert.match(editor, /sharedMemory: normalizeSharedMemory\(project\(\)\.sharedMemory\)/);
  assert.match(editor, /共享记忆（许愿台与插件工坊共用）/);
  assert.match(editor, /current\.sharedMemory = normalizeSharedMemory/);
  assert.doesNotMatch(editor, /sharedMemory\.push\(/);
});

test('插件运行时提供受控 API、记录清理并能执行 JSON 动作与 JS', () => {
  assert.equal(typeof createPreviewPluginRuntime, 'function');
  const source = read('plugin-system.js');
  for (const snippet of [
    'export function createPreviewPluginRuntime(win, doc, { onStatus } = {}) {',
    'const cleanups = new Map();',
    'function makeApi(plugin, config) {',
    'const addCleanup = (fn) =>',
    'const backupStyle = (element) =>',
    'win.Function(\'api\',',
    'api.move(',
    "'move' || type === 'insertinto'",
    'api.addStyle(',
    'api.setStyle(',
    'api.tip(',
    'on(target, eventName, handler, options) {',
    'function sync(plugins = []) {',
    'function dispose() {',
    'function runJsonPlugin(api, source) {',
  ]) {
    assert.ok(source.includes(snippet), `plugin-system.js 应包含 ${snippet}`);
  }
  assert.doesNotMatch(source, /eval\(/);
});

test('六篇插件教程齐全、示例可校验且使用酒馆 1.20.1 真实选择器', () => {
  assert.equal(PLUGIN_TUTORIALS.length, 6);
  assert.deepEqual(PLUGIN_TUTORIALS.map((item) => item.id), ['move-button', 'nest-button', 'invert-mode', 'plugin-color', 'plugin-tip', 'avatar-fix']);
  const allCode = PLUGIN_TUTORIALS.map((item) => item.code).join('\n');
  for (const selector of ['#options_button', '#rightSendForm', '#extensionsMenuButton', '#send_form', '#chat', '.avatar img']) {
    assert.ok(allCode.includes(selector), `六篇教程示例应覆盖真实选择器 ${selector}`);
  }
  for (const tutorial of PLUGIN_TUTORIALS) {
    assert.ok(tutorial.title && tutorial.summary && tutorial.note, `${tutorial.id} 应有标题、说明和注意`);
    assert.ok(Array.isArray(tutorial.steps) && tutorial.steps.length >= 3, `${tutorial.id} 应有步骤`);
    assert.equal(pluginTutorialById(tutorial.id).id, tutorial.id);
    const checked = validatePluginInput(`example.${tutorial.type}`, tutorial.code);
    assert.equal(checked.ok, true, `${tutorial.id} 示例应通过校验：${checked.error || ''}`);
    assert.equal(checked.type, tutorial.type, `${tutorial.id} 示例类型应为 ${tutorial.type}`);
    assert.doesNotMatch(tutorial.code, /tavo/i);
    assert.doesNotMatch(tutorial.code, /undefined/);
  }
  assert.ok(pluginTutorialsText().includes('怎么把一个按钮挪到别处'));
  assert.match(localPluginTeachReply('怎么移动一个按钮').pluginDraft.code, /api\.move/);
  assert.match(localPluginTeachReply('怎么做反色插件').pluginDraft.code, /invert\(1\)/);
  assert.match(localPluginTeachReply('怎么调颜色').pluginDraft.code, /\{\{accent\}\}/);
  assert.match(localPluginTeachReply('怎么给插件加提示词').pluginDraft.code, /tip\(/);
  assert.match(localPluginTeachReply('头像怎么修复').pluginDraft.code, /object-fit/);
  assert.match(localPluginTeachReply('完全不懂的东西').reply, /教程|示例|插件/);
});

test('教程章节与工作台都指向插件教程，不出现 undefined 与 Tavo', () => {
  assert.equal(GUIDE_CHAPTERS.length, 12);
  const plugins = guideChapter(PLUGIN_TUTORIAL_CHAPTER_ID);
  assert.ok(plugins, '应有插件章节');
  assert.equal(plugins.id, 'plugins');
  assert.ok(plugins.examples.length >= 6);
  assert.match(guide, /PLUGIN_TUTORIALS/);
  assert.match(editor, /data-ve-chapter="plugins"/);
  assert.match(editor, /看六篇插件教程/);
  assert.match(editor, /PLUGIN_TUTORIALS/);
  assert.doesNotMatch(editor, /tavo/i);
  assert.doesNotMatch(guide, /tavo/i);
  assert.doesNotMatch(styles, /tavo/i);
});
