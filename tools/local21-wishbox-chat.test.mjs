import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { normalizeWishBox, normalizeWishItem } from '../visual-editor.js';

const root = new URL('../', import.meta.url);
const read = (path) => readFileSync(new URL(path, root), 'utf8');
const editor = read('visual-editor.js');
const styles = read('style.css');
const manifest = JSON.parse(read('manifest.json'));
const AUTHOR_BANNER = '/* 该美化使用美化拼贴插件，插件作者：Gugethub/长夜何其多*/';

test('local.21 清单版本、作者与固定署名逐字正确', () => {
  assert.equal(manifest.version, '0.4.0-local.22');
  assert.equal(manifest.author, 'Gugethub');
  assert.ok(editor.includes(`const AUTHOR_BANNER = '${AUTHOR_BANNER}';`), '固定署名必须逐字一致');
  assert.match(editor, /return `\$\{AUTHOR_BANNER\}\$\{css \? `\\n\$\{css\}` : ''\}`;/);
});

test('许愿台页删除旧介绍块，改为大聊天窗口、右下角拖拽角和许愿收藏柜/聊天双按钮', () => {
  assert.doesNotMatch(editor, /cue-ve-assistant-intro/);
  assert.doesNotMatch(editor, /cue-ve-assistant-links/);
  assert.doesNotMatch(styles, /cue-ve-assistant-intro/);
  assert.doesNotMatch(styles, /cue-ve-assistant-links/);
  assert.doesNotMatch(editor, /对 AI 许愿 · 说出想法就能改/);
  assert.doesNotMatch(editor, /许愿并生成代码/);
  assert.match(editor, /第一次用：先填你的 AI 服务/);
  assert.match(editor, /AI 能看到的真实上下文/);
  assert.match(editor, /class="cue-ve-wish-window" data-ve-wish-window style="height:\$\{box\.chatHeight\}px"/);
  assert.match(editor, /class="cue-ve-chat-resize" data-ve-chat-resize aria-label="上下拖动调整聊天窗口高度"/);
  assert.match(editor, /data-ve-action="open-wish-box">许愿收藏柜 <span class="cue-ve-wish-count">\$\{box\.items\.length\}<\/span><\/button>/);
  assert.match(editor, /type="submit" class="cue-ve-button cue-ve-wish-chat-button"/);
  assert.match(styles, /\.cue-ve-wish-window \{ position: relative; display: flex; flex: 0 0 auto; flex-direction: column;/);
  assert.match(styles, /\.cue-ve-wish-window \.cue-ve-chat-log \{[^}]*max-height: none;/);
  assert.match(styles, /\.cue-ve-chat-resize \{[^}]*position: absolute;[^}]*right: 6px;[^}]*bottom: 6px;[^}]*touch-action: none;/);
  assert.match(styles, /\.cue-ve-wish-actions \{ display: grid; grid-template-columns: minmax\(0, 1fr\) minmax\(0, 1fr\);/);
});

test('聊天窗口上下拖拽会限制高度并写入项目，松手后记住高度', () => {
  assert.match(editor, /let chatResizeDrag = null;/);
  assert.match(editor, /function handlePointerDown\(event\) \{[\s\S]*?data-ve-chat-resize/);
  assert.match(editor, /chatResizeDrag = \{ pointerId: event\.pointerId, startY: event\.clientY, startHeight, lastHeight: startHeight, handle: resizeHandle \};/);
  assert.match(editor, /chatResizeDrag\.lastHeight = applyChatWindowHeight\(chatResizeDrag\.startHeight \+ \(event\.clientY - chatResizeDrag\.startY\)\);/);
  assert.match(editor, /current\.wishBox\.chatHeight = height;\n      save\(\);/);
  assert.match(editor, /clampNumber\(height, MIN_WISH_CHAT_HEIGHT, MAX_WISH_CHAT_HEIGHT, DEFAULT_WISH_CHAT_HEIGHT\)/);
  assert.match(editor, /const DEFAULT_WISH_CHAT_HEIGHT = 420;/);
  assert.match(editor, /const MIN_WISH_CHAT_HEIGHT = 180;/);
  assert.match(editor, /const MAX_WISH_CHAT_HEIGHT = 900;/);
  assert.match(editor, /root\.addEventListener\('pointerdown', handlePointerDown\);/);
  assert.match(editor, /root\.addEventListener\('pointermove', handlePointerMove\);/);
  assert.match(editor, /root\.addEventListener\('pointerup', handlePointerUp\);/);
  assert.match(editor, /root\.removeEventListener\('pointerdown', handlePointerDown\);/);
});

test('许愿箱数据结构容错旧项目、限制数量与大小、处理长名字和聊天高度', () => {
  const empty = normalizeWishBox(undefined);
  assert.deepEqual(empty.items, []);
  assert.deepEqual(empty.deleted, []);
  assert.deepEqual(empty.archives, []);
  assert.equal(empty.chatHeight, 420);

  const item = normalizeWishItem({ id: 'a b', name: '  磨砂\n玻璃聊天气泡  ', code: '.x{color:red}', createdAt: '123' }, 0);
  assert.equal(item.id, 'ab');
  assert.equal(item.name, '磨砂 玻璃聊天气泡');
  assert.equal(item.code, '.x{color:red}');
  assert.equal(item.createdAt, 123);

  const tooLongName = normalizeWishItem({ name: '名'.repeat(80), code: 'x' }, 0);
  assert.equal(tooLongName.name.length, 40);

  const box = normalizeWishBox({
    items: [
      { name: '空代码应忽略', code: '   ' },
      { name: '正常项', code: '.mes_text { color: #fff; }' },
    ],
    deleted: [{ name: '删掉的项', code: '.gone{}', deletedAt: 55 }],
    archives: [{ name: '整套存档', createdAt: 66, items: [{ name: '旧项', code: '.old{}' }] }],
    chatHeight: 99999,
  });
  assert.equal(box.items.length, 1);
  assert.equal(box.items[0].name, '正常项');
  assert.equal(box.deleted.length, 1);
  assert.equal(box.deleted[0].deletedAt, 55);
  assert.equal(box.archives.length, 1);
  assert.equal(box.archives[0].items[0].code, '.old{}');
  assert.equal(box.chatHeight, 900);

  const manyItems = normalizeWishBox({ items: Array.from({ length: 60 }, (_, i) => ({ name: `项${i}`, code: `.a${i}{}` })) });
  assert.equal(manyItems.items.length, 40);
  const manyDeleted = normalizeWishBox({ deleted: Array.from({ length: 60 }, (_, i) => ({ name: `删${i}`, code: `.d${i}{}` })) });
  assert.equal(manyDeleted.deleted.length, 40);
  const manyArchives = normalizeWishBox({ archives: Array.from({ length: 30 }, (_, i) => ({ name: `档${i}`, items: [{ name: 'x', code: '.x{}' }] })) });
  assert.equal(manyArchives.archives.length, 20);
  const bigArchive = normalizeWishBox({ archives: [{ name: '大档', items: Array.from({ length: 60 }, (_, i) => ({ name: `x${i}`, code: `.x${i}{}` })) }] });
  assert.equal(bigArchive.archives[0].items.length, 40);
  const totalCap = normalizeWishBox({ items: [
    { name: 'a', code: 'a'.repeat(100000) },
    { name: 'b', code: 'b'.repeat(100000) },
    { name: 'c', code: 'c'.repeat(100000) },
  ] });
  assert.equal(totalCap.items.length, 2);
});

test('同意 AI 草稿后自动命名放进许愿收藏柜，不直接改真实预览和 CSS 代码区', () => {
  assert.match(editor, /"name":"6~18字白话名（例如：磨砂玻璃聊天气泡）"/);
  assert.match(editor, /name: autoWishName\(draft, prompt\),\n          prompt,/);
  assert.match(editor, /function acceptCodeDraft\(\) \{[\s\S]*?setTempStageCss\(pendingCodeDraft\.customCss[\s\S]*?acceptTempStage\(\);/);
  assert.match(editor, /function acceptTempStage\(\) \{[\s\S]*?savedName = autoWishName\([\s\S]*?current\.wishBox\.items\.unshift\(item\);[\s\S]*?current\.wishBox = normalizeWishBox\(current\.wishBox\);/);
  assert.match(editor, /existing\.name = item\.name;[\s\S]*?existing\.code = code;/);
  assert.match(editor, /已把临时展示台的样式放进许愿收藏柜「\$\{savedName\}」/);
  assert.match(editor, /已放进许愿收藏柜「\$\{savedName\}」；真实预览和 CSS 代码区还没有被改动。/);
  assert.match(editor, /查看这份临时 CSS 草稿/);
});

test('许愿箱点击条目直接进入 CSS 代码区定位选中，长按改名删除，支持存档和恢复删除', () => {
  for (const action of [
    'open-wish-box', 'open-wish-item', 'save-wish-edit', 'cancel-wish-edit', 'copy-full-css',
    'archive-wish-box', 'open-wish-trash', 'restore-wish', 'restore-all-wishes',
    'wish-actions', 'wish-rename-open', 'wish-rename-save', 'wish-delete',
    'open-archive', 'archive-actions', 'archive-rename-open', 'archive-rename-save', 'archive-delete',
  ]) {
    assert.ok(editor.includes(`action === '${action}'`), `应处理动作 ${action}`);
  }
  assert.match(editor, /wishEdit = \{ itemId: item\.id, name: item\.name, beforeCss: current\.customCss, beforeItemCode: item\.code \};/);
  assert.match(editor, /current\.customCss = String\(item\.code \|\| ''\)\.slice\(0, MAX_CUSTOM_CSS\);/);
  assert.match(editor, /activeTab = 'code';\n      renderAll\(\);\n      focusWishEditor\(\);/);
  assert.match(editor, /box\.focus\(\{ preventScroll: true \}\);/);
  assert.match(editor, /box\.setSelectionRange\(0, box\.value\.length\);/);
  assert.match(editor, /function commitWishEdit\(\{ silent = false \} = \{\}\) \{/);
  assert.match(editor, /function cancelWishEdit\(\) \{[\s\S]*?current\.customCss = String\(wishEdit\.beforeCss \|\| ''\)\.slice\(0, MAX_CUSTOM_CSS\);/);
  assert.match(editor, /current\.wishBox\.deleted\.unshift\(\{ \.\.\.item, deletedAt: Date\.now\(\) \}\);/);
  assert.match(editor, /box\.archives\.unshift\(archive\);/);
  assert.match(editor, /data-ve-action="save-wish-edit"/);
  assert.match(editor, /data-ve-action="cancel-wish-edit"/);
  assert.match(editor, /data-ve-action="archive-wish-box"/);
  assert.match(editor, /data-ve-action="open-wish-trash"/);
  assert.match(editor, /data-ve-action="restore-all-wishes"/);
  assert.match(editor, /长按一项<\/strong>会弹出铅笔改名和 ❌ 删除/);
  assert.match(editor, /data-ve-wish-rename-input/);
  assert.match(editor, /data-ve-archive-rename-input/);
  assert.match(styles, /\.cue-ve-wish-item \{[^}]*touch-action: manipulation;[^}]*user-select: none;/);
  assert.match(styles, /\.cue-ve-archive-item \{[^}]*touch-action: manipulation;[^}]*user-select: none;/);
  assert.match(styles, /\.cue-ve-wishbox-toolbar \{ display: grid; grid-template-columns: repeat\(3, minmax\(0, 1fr\)\);/);
});

test('长按手势在 550ms 后弹出菜单，移动会取消，并抑制松手后的点击', () => {
  assert.match(editor, /longPressTimer = window\.setTimeout\(\(\) => \{[\s\S]*?modalState = \{ kind: target\.type === 'wish' \? 'wish-actions' : 'archive-actions', id: target\.id \};[\s\S]*?\}, 550\);/);
  assert.match(editor, /suppressWishClickUntil = Date\.now\(\) \+ 900;/);
  assert.match(editor, /if \(Math\.hypot\(event\.clientX - longPressStart\.x, event\.clientY - longPressStart\.y\) > 12\) clearLongPress\(\);/);
  assert.match(editor, /root\.addEventListener\('contextmenu', handleContextMenu\);/);
  assert.match(editor, /action === 'open-wish-item' \|\| action === 'open-archive'\) && Date\.now\(\) < suppressWishClickUntil/);
  assert.match(editor, /function clearLongPress\(\) \{/);
});

test('导出完整 CSS 与作品包包含许愿箱，首行固定署名，旧作品包可容错导入', () => {
  assert.match(editor, /function fullCss\(\{ usePending = false, imageSources = null, includeWishes = false \} = \{\}\) \{/);
  assert.match(editor, /if \(includeWishes\) parts\.push\(wishBoxCss\(current\)\);/);
  assert.match(editor, /downloadFile\(`\$\{safeFilename\(project\(\)\.name\)\}\.css`, css, 'text\/css;charset=utf-8'\);/);
  assert.match(editor, /const css = fullCss\(\{ imageSources: portable\.sources, includeWishes: true \}\);/);
  assert.match(editor, /wishBox: normalizeWishBox\(current\.wishBox\),[\s\S]*?exportedCss: fullCss\(\{ imageSources: portable\.sources, includeWishes: true \}\),/);
  assert.match(editor, /\[1, 2, 3, 4, 5, PROJECT_VERSION\]\.includes\(parsed\?\.version\)/);
  assert.match(editor, /current\.wishBox = normalizeWishBox\(incoming\.wishBox\);/);
  assert.match(editor, /data-ve-action="copy-full-css">复制完整 CSS（含署名）<\/button>/);
  assert.match(editor, /function copyFullCss\(\) \{[\s\S]*?fullCss\(\{ imageSources: portable\.sources, includeWishes: true \}\)/);
  assert.match(editor, /const AUTHOR_BANNER = '\/\* 该美化使用美化拼贴插件，插件作者：Gugethub\/长夜何其多\*\/';/);
  assert.match(editor, /class="cue-ve-author-signature"><strong>导出文件第一行署名（逐字固定）<\/strong><code>\$\{escapeHTML\(AUTHOR_BANNER\)\}<\/code>/);
});
