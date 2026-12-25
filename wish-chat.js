const DEFAULT_SYSTEM_PROMPT = '你是一个温和、务实的愿望整理伙伴。帮助用户把愿望说清楚，并在用户需要时提供可执行的小步骤。不要擅自推断愿望已经完成，也不要替用户作决定。';
const MAX_CHAT_MESSAGES = 500;
const MAX_MESSAGE_LENGTH = 30000;
const MAX_EXTRACTED_ITEMS = 1000;
const LONG_PRESS_MS = 520;
const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1', '[::1]']);

function makeId() {
  try { return crypto.randomUUID(); } catch { return `${Date.now()}-${Math.random().toString(36).slice(2)}`; }
}

function textValue(value, limit = MAX_MESSAGE_LENGTH) {
  return String(value ?? '').slice(0, limit);
}

function getSentences(text) {
  const value = String(text || '');
  const pieces = value.match(/(?:[^。！？.!?\n]*[。！？.!?]+|[^。！？.!?\n]+|\n+)/gu) || [];
  return pieces.length ? pieces : [value];
}

function safeEndpoint(value) {
  const parsed = new URL(String(value || '').trim());
  const localHttp = parsed.protocol === 'http:' && LOCAL_HOSTS.has(parsed.hostname);
  if (parsed.protocol !== 'https:' && !localHttp) throw new Error('API 地址必须使用 HTTPS；只有 localhost 可使用 HTTP。');
  if (parsed.username || parsed.password) throw new Error('请勿把账号密码写进 API 地址。');
  if ([...parsed.searchParams.keys()].some((name) => /(?:api[-_]?key|access[-_]?token|token|secret|password|authorization|(?:^|[-_])key(?:$|[-_]))/i.test(name))) {
    throw new Error('API 地址不能包含密钥类查询参数；请把密钥填入 API Key 栏。');
  }
  return parsed.href;
}

export function createWishChat({ getSettings, saveSettings } = {}) {
  let root = null;
  let editor = null;
  let messageList = null;
  let statusNode = null;
  let menu = null;
  let menuTarget = null;
  let requestController = null;
  let isSending = false;
  let apiKey = '';
  let editTarget = null;
  let pressTimer = null;
  let pressedPointer = null;
  let isOpen = false;
  let isDestroyed = false;
  let selectionMode = false;
  const selected = new Set();

  function data() {
    const settings = getSettings?.();
    if (!settings || typeof settings !== 'object') throw new Error('扩展设置尚未加载。');
    if (!settings.wishChat || typeof settings.wishChat !== 'object' || Array.isArray(settings.wishChat)) {
      settings.wishChat = { endpoint: '', model: '', systemPrompt: DEFAULT_SYSTEM_PROMPT, history: [], wishes: [], completed: [] };
    }
    const state = settings.wishChat;
    state.endpoint = textValue(state.endpoint, 1200);
    state.model = textValue(state.model, 200);
    state.systemPrompt = textValue(state.systemPrompt || DEFAULT_SYSTEM_PROMPT, 5000);
    state.history = Array.isArray(state.history) ? state.history.slice(-MAX_CHAT_MESSAGES).filter((item) => item && (item.role === 'user' || item.role === 'assistant') && typeof item.content === 'string').map((item) => ({ id: textValue(item.id || makeId(), 80), role: item.role, content: textValue(item.content), createdAt: Number(item.createdAt) || Date.now() })) : [];
    state.wishes = normalizeItems(state.wishes);
    state.completed = normalizeItems(state.completed);
    return state;
  }

  function normalizeItems(items) {
    if (!Array.isArray(items)) return [];
    return items.slice(-MAX_EXTRACTED_ITEMS).filter((item) => item && typeof item.text === 'string').map((item) => ({
      id: textValue(item.id || makeId(), 80),
      sourceId: textValue(item.sourceId || '', 80),
      segmentIndex: Math.max(0, Number(item.segmentIndex) || 0),
      text: textValue(item.text),
      createdAt: Number(item.createdAt) || Date.now(),
    }));
  }

  function persist() {
    try { saveSettings?.(); } catch { setStatus('保存失败；请检查酒馆扩展设置。', true); }
  }

  function setStatus(message, isError = false) {
    if (!statusNode) return;
    statusNode.textContent = String(message || '');
    statusNode.dataset.state = isError ? 'error' : 'normal';
  }

  function createRoot() {
    root = document.createElement('div');
    root.className = 'cue-wish-chat-page';
    root.setAttribute('role', 'dialog');
    root.setAttribute('aria-modal', 'true');
    root.setAttribute('aria-label', '许愿聊天');
    root.innerHTML = `
      <main class="cue-wish-chat-shell">
        <header class="cue-wish-chat-header">
          <div><h2>许愿聊天</h2><p>把想做的事说出来，再由你决定哪些要记录。</p></div>
          <button class="cue-wish-button is-secondary" type="button" data-wish-action="close" aria-label="关闭许愿聊天">关闭</button>
        </header>
        <details class="cue-wish-api-settings">
          <summary>API 连接设置</summary>
          <div class="cue-wish-api-grid">
            <label>Chat Completions API 地址
              <input type="url" data-wish-field="endpoint" placeholder="https://你的服务/v1/chat/completions" autocomplete="url">
            </label>
            <label>模型名称
              <input type="text" data-wish-field="model" placeholder="填写服务支持的模型名" autocomplete="off">
            </label>
            <label>API Key（仅在本次打开期间保留）
              <input type="password" data-wish-field="apiKey" placeholder="可选；不会保存进扩展设置" autocomplete="off">
            </label>
            <label class="cue-wish-prompt-field">系统提示词
              <textarea rows="3" data-wish-field="systemPrompt"></textarea>
            </label>
          </div>
        <p class="cue-wish-privacy-note">聊天记录、愿望和已完成事项保存在本设备的酒馆扩展设置中。点击发送或重说后，聊天内容会提交给上方填写的 API 地址；API Key 只留在当前页面内存中，关闭聊天页时清除。</p>
        </details>
        <nav class="cue-wish-toolbar" aria-label="聊天工具">
          <button class="cue-wish-button is-secondary" type="button" data-wish-action="toggle-select" aria-pressed="false">多选模式</button>
          <button class="cue-wish-button is-secondary" type="button" data-wish-action="copy-chat">复制聊天</button>
          <button class="cue-wish-button is-secondary" type="button" data-wish-action="export-chat">导出聊天</button>
          <button class="cue-wish-button is-secondary" type="button" data-wish-action="clear-chat">清空聊天</button>
        </nav>
        <div class="cue-wish-selection-toolbar" data-wish="selectionToolbar" hidden>
          <span data-wish="selectionCount">已选 0 句</span>
          <button class="cue-wish-button" type="button" data-wish-action="copy-selected">复制所选</button>
          <button class="cue-wish-button" type="button" data-wish-action="export-selected">导出所选</button>
          <button class="cue-wish-button" type="button" data-wish-action="extract-selected-wishes">提取为愿望</button>
          <button class="cue-wish-button" type="button" data-wish-action="extract-selected-completed">提取为已完成</button>
          <button class="cue-wish-button is-secondary" type="button" data-wish-action="clear-selection">取消选择</button>
        </div>
        <section class="cue-wish-chat-log" data-wish="messages" aria-live="polite" aria-label="聊天记录"></section>
        <div class="cue-wish-chat-status" data-wish="status" role="status">请先填写 API 地址与模型名称。</div>
        <form class="cue-wish-composer" data-wish="composer">
          <label for="cue-wish-input">写下愿望或想整理的事情</label>
          <textarea id="cue-wish-input" rows="3" data-wish="input" placeholder="输入后点击发送；Ctrl / ⌘ + Enter 也可发送"></textarea>
          <div class="cue-wish-composer-actions">
            <span data-wish="editHint" hidden>正在编辑本地聊天内容；保存编辑不会请求 API。</span>
            <button class="cue-wish-button" type="submit" data-wish="sendButton">发送</button>
          </div>
        </form>
        <section class="cue-wish-extractions" aria-label="提取的愿望与已完成事项">
          <article class="cue-wish-extraction-card">
            <header><h3>愿望</h3><div><button class="cue-wish-button is-secondary" type="button" data-wish-action="copy-wishes">复制</button><button class="cue-wish-button is-secondary" type="button" data-wish-action="export-wishes">导出文件</button></div></header>
            <div class="cue-wish-extraction-list" data-wish="wishes"></div>
          </article>
          <article class="cue-wish-extraction-card">
            <header><h3>已完成</h3><div><button class="cue-wish-button is-secondary" type="button" data-wish-action="copy-completed">复制</button><button class="cue-wish-button is-secondary" type="button" data-wish-action="export-completed">导出文件</button></div></header>
            <div class="cue-wish-extraction-list" data-wish="completed"></div>
          </article>
        </section>
      </main>`;
    document.body.appendChild(root);
    editor = root.querySelector('[data-wish="input"]');
    messageList = root.querySelector('[data-wish="messages"]');
    statusNode = root.querySelector('[data-wish="status"]');
    bindRootEvents();
    bindGlobalDismissal();
    hydrateFields();
    renderAll();
  }

  function hydrateFields() {
    const state = data();
    root.querySelector('[data-wish-field="endpoint"]').value = state.endpoint;
    root.querySelector('[data-wish-field="model"]').value = state.model;
    root.querySelector('[data-wish-field="systemPrompt"]').value = state.systemPrompt;
    root.querySelector('[data-wish-field="apiKey"]').value = apiKey;
  }

  function bindGlobalDismissal() {
    document.addEventListener('pointerdown', onOutsidePointer, true);
    document.addEventListener('keydown', onEscape);
  }

  function unbindGlobalDismissal() {
    document.removeEventListener('pointerdown', onOutsidePointer, true);
    document.removeEventListener('keydown', onEscape);
  }

  function onOutsidePointer(event) {
    if (!menu) return;
    if (event.target instanceof Element && event.target.closest('.cue-wish-context-menu')) return;
    hideMenu();
  }

  function onEscape(event) {
    if (event.key === 'Escape') {
      if (menu) hideMenu();
      else close();
    }
  }

  function bindRootEvents() {
    root.querySelector('[data-wish-action="close"]').addEventListener('click', close);
    root.querySelector('[data-wish="composer"]').addEventListener('submit', (event) => {
      event.preventDefault();
      void submitComposer();
    });
    editor.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
        event.preventDefault();
        void submitComposer();
      }
    });
    root.addEventListener('click', handleActionClick);
    for (const field of ['endpoint', 'model', 'systemPrompt']) {
      root.querySelector(`[data-wish-field="${field}"]`).addEventListener('change', () => {
        const state = data();
        state[field] = textValue(root.querySelector(`[data-wish-field="${field}"]`).value, field === 'systemPrompt' ? 5000 : field === 'endpoint' ? 1200 : 200);
        persist();
      });
    }
    root.querySelector('[data-wish-field="apiKey"]').addEventListener('input', (event) => { apiKey = String(event.currentTarget.value || ''); });
  }

  function handleActionClick(event) {
    const button = event.target.closest('[data-wish-action]');
    if (!button) return;
    event.preventDefault();
    event.stopPropagation();
    const action = button.dataset.wishAction;
    const target = menuTarget;
    if (action === 'close') return close();
    if (action === 'toggle-select') return toggleSelectionMode();
    if (action === 'copy-chat') return void copyText(chatTranscript());
    if (action === 'export-chat') return exportFile('许愿聊天', chatTranscript(), 'txt');
    if (action === 'clear-chat') return clearChat();
    if (action === 'copy-selected') return void copySelected();
    if (action === 'export-selected') return exportSelected();
    if (action === 'extract-selected-wishes') return extractSelected('wishes');
    if (action === 'extract-selected-completed') return extractSelected('completed');
    if (action === 'clear-selection') return clearSelection();
    if (action === 'copy-wishes') return void copyExtracted('wishes');
    if (action === 'export-wishes') return exportExtracted('wishes');
    if (action === 'copy-completed') return void copyExtracted('completed');
    if (action === 'export-completed') return exportExtracted('completed');
    if (action === 'remove-extracted') return removeExtracted(button.dataset.kind, button.dataset.itemId);
    if (action === 'copy-one-extracted') return void copyOneExtracted(button.dataset.kind, button.dataset.itemId);
    if (!target) return;
    if (action === 'copy-sentence') { hideMenu(); return void copyText(target.text); }
    if (action === 'edit-sentence') return editSentence(target);
    if (action === 'retry-message') return void retryFrom(target);
    if (action === 'toggle-sentence-selection') { hideMenu(); return toggleSentence(target); }
    if (action === 'extract-sentence-wish') return extractSentence(target, 'wishes');
    if (action === 'extract-sentence-completed') return extractSentence(target, 'completed');
  }

  function renderAll() {
    if (!root) return;
    renderMessages();
    renderExtractions('wishes');
    renderExtractions('completed');
    renderSelectionToolbar();
  }

  function renderMessages() {
    if (!messageList) return;
    const state = data();
    const wasNearEnd = messageList.scrollHeight - messageList.scrollTop - messageList.clientHeight < 100;
    messageList.replaceChildren();
    if (!state.history.length) {
      const empty = document.createElement('p');
      empty.className = 'cue-wish-empty';
      empty.textContent = '聊天记录会保存在本设备的酒馆扩展设置中。长按每句话可复制、编辑、重说、多选或提取。';
      messageList.appendChild(empty);
      return;
    }
    for (const message of state.history) {
      const article = document.createElement('article');
      article.className = `cue-wish-message is-${message.role}`;
      article.dataset.messageId = message.id;
      const heading = document.createElement('div');
      heading.className = 'cue-wish-message-role';
      heading.textContent = message.role === 'user' ? '我' : '助手';
      article.appendChild(heading);
      const segments = getSentences(message.content);
      segments.forEach((text, index) => {
        if (!text.trim()) return;
        const line = document.createElement('div');
        line.className = 'cue-wish-sentence';
        line.dataset.messageId = message.id;
        line.dataset.segmentIndex = String(index);
        line.setAttribute('tabindex', '0');
        line.setAttribute('aria-label', `${message.role === 'user' ? '我的' : '助手的'}句子；长按打开操作`);
        line.textContent = text;
        if (selected.has(selectionKey(message.id, index))) line.classList.add('is-selected');
        line.addEventListener('pointerdown', (pointerEvent) => beginLongPress(pointerEvent, message, index, text));
        line.addEventListener('pointerup', clearLongPress);
        line.addEventListener('pointercancel', clearLongPress);
        line.addEventListener('pointerleave', clearLongPress);
        line.addEventListener('pointermove', moveLongPress);
        line.addEventListener('contextmenu', (contextEvent) => {
          contextEvent.preventDefault();
          showMenu(message, index, text, line);
        });
        line.addEventListener('click', (clickEvent) => {
          if (line.dataset.longPressed === 'true') {
            clickEvent.preventDefault();
            line.dataset.longPressed = 'false';
            return;
          }
          if (selectionMode) toggleSentence({ message, index, text });
        });
        article.appendChild(line);
      });
      messageList.appendChild(article);
    }
    if (wasNearEnd) messageList.scrollTop = messageList.scrollHeight;
  }

  function renderExtractions(kind) {
    const list = root?.querySelector(`[data-wish="${kind}"]`);
    if (!list) return;
    const items = data()[kind];
    list.replaceChildren();
    if (!items.length) {
      const empty = document.createElement('p');
      empty.className = 'cue-wish-empty';
      empty.textContent = kind === 'wishes' ? '长按聊天句子，选择“提取为愿望”。' : '长按聊天句子，选择“提取为已完成”。';
      list.appendChild(empty);
      return;
    }
    for (const item of items) {
      const row = document.createElement('div');
      row.className = 'cue-wish-extracted-item';
      const text = document.createElement('p');
      text.textContent = item.text;
      const actions = document.createElement('div');
      actions.className = 'cue-wish-extracted-actions';
      const copy = document.createElement('button');
      copy.type = 'button';
      copy.className = 'cue-wish-button is-secondary';
      copy.dataset.wishAction = 'copy-one-extracted';
      copy.dataset.kind = kind;
      copy.dataset.itemId = item.id;
      copy.textContent = '复制';
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'cue-wish-button is-secondary';
      remove.dataset.wishAction = 'remove-extracted';
      remove.dataset.kind = kind;
      remove.dataset.itemId = item.id;
      remove.textContent = '移除';
      actions.append(copy, remove);
      row.append(text, actions);
      list.appendChild(row);
    }
  }

  function renderSelectionToolbar() {
    if (!root) return;
    const toolbar = root.querySelector('[data-wish="selectionToolbar"]');
    const count = root.querySelector('[data-wish="selectionCount"]');
    toolbar.hidden = selected.size === 0;
    count.textContent = `已选 ${selected.size} 句`;
    const toggle = root.querySelector('[data-wish-action="toggle-select"]');
    toggle.setAttribute('aria-pressed', String(selectionMode));
    toggle.textContent = selectionMode ? '退出多选模式' : '多选模式';
  }

  function messageFor(id) {
    return data().history.find((item) => item.id === id) || null;
  }

  function selectionKey(messageId, segmentIndex) {
    return `${messageId}::${segmentIndex}`;
  }

  function getSelectedSegments() {
    const output = [];
    for (const key of selected) {
      const separator = key.lastIndexOf('::');
      const messageId = key.slice(0, separator);
      const index = Number(key.slice(separator + 2));
      const message = messageFor(messageId);
      if (!message) continue;
      const text = getSentences(message.content)[index];
      if (text !== undefined) output.push({ message, index, text });
    }
    return output;
  }

  function toggleSelectionMode() {
    selectionMode = !selectionMode;
    if (!selectionMode && selected.size === 0) setStatus('多选模式已关闭。');
    renderAll();
  }

  function toggleSentence(target) {
    hideMenu();
    const key = selectionKey(target.message.id, target.index);
    if (selected.has(key)) selected.delete(key); else selected.add(key);
    renderMessages();
    renderSelectionToolbar();
  }

  function clearSelection() {
    selected.clear();
    selectionMode = false;
    renderAll();
  }

  function beginLongPress(event, message, index, text) {
    if (event.button !== undefined && event.button !== 0) return;
    clearLongPress();
    pressedPointer = { id: event.pointerId, x: event.clientX, y: event.clientY, element: event.currentTarget };
    pressTimer = setTimeout(() => {
      pressTimer = null;
      const line = pressedPointer?.element;
      if (line) line.dataset.longPressed = 'true';
      showMenu(message, index, text, line);
    }, LONG_PRESS_MS);
  }

  function moveLongPress(event) {
    if (!pressedPointer || event.pointerId !== pressedPointer.id) return;
    if (Math.abs(event.clientX - pressedPointer.x) > 12 || Math.abs(event.clientY - pressedPointer.y) > 16) clearLongPress();
  }

  function clearLongPress() {
    if (pressTimer !== null) clearTimeout(pressTimer);
    pressTimer = null;
    pressedPointer = null;
  }

  function showMenu(message, index, text, line) {
    hideMenu();
    if (!root || !line) return;
    menuTarget = { message, index, text };
    menu = document.createElement('div');
    menu.className = 'cue-wish-context-menu';
    menu.setAttribute('role', 'toolbar');
    menu.setAttribute('aria-label', '句子操作');
    const actions = [
      ['copy-sentence', '复制'],
      ['edit-sentence', '编辑'],
      ['retry-message', '重说'],
      ['toggle-sentence-selection', selected.has(selectionKey(message.id, index)) ? '取消多选' : '多选'],
      ['extract-sentence-wish', '提取为愿望'],
      ['extract-sentence-completed', '提取为已完成'],
    ];
    for (const [action, label] of actions) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'cue-wish-button';
      button.dataset.wishAction = action;
      button.textContent = label;
      menu.appendChild(button);
    }
    root.appendChild(menu);
    const rect = line.getBoundingClientRect();
    const menuRect = menu.getBoundingClientRect();
    const left = Math.max(8, Math.min(window.innerWidth - menuRect.width - 8, rect.left));
    const top = Math.max(8, Math.min(window.innerHeight - menuRect.height - 8, rect.bottom + 6));
    menu.style.left = `${left}px`;
    menu.style.top = `${top}px`;
  }

  function hideMenu() {
    menu?.remove();
    menu = null;
    menuTarget = null;
  }

  async function copyText(text) {
    const value = String(text || '');
    try {
      if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(value);
      else throw new Error('clipboard unavailable');
      setStatus('已复制到剪贴板。');
    } catch {
      const temporary = document.createElement('textarea');
      temporary.value = value;
      temporary.setAttribute('readonly', '');
      temporary.style.position = 'fixed';
      temporary.style.opacity = '0';
      document.body.appendChild(temporary);
      temporary.select();
      let copied = false;
      try { copied = !!document.execCommand?.('copy'); } catch { copied = false; }
      temporary.remove();
      setStatus(copied ? '已复制到剪贴板。' : '复制失败；请检查浏览器剪贴板权限。', !copied);
    }
  }

  function editSentence(target) {
    hideMenu();
    editTarget = { messageId: target.message.id, index: target.index };
    editor.value = target.text.trim();
    root.querySelector('[data-wish="editHint"]').hidden = false;
    root.querySelector('[data-wish="sendButton"]').textContent = '保存编辑';
    editor.focus();
    setStatus('编辑只修改本地聊天记录；点“保存编辑”后不会请求 API。');
  }

  async function retryFrom(target) {
    hideMenu();
    if (isSending) return;
    const state = data();
    try { safeEndpoint(state.endpoint); }
    catch (error) { setStatus(error.message || 'API 地址无效。', true); return; }
    if (!state.model.trim()) { setStatus('先填写模型名称，再重说。', true); return; }
    const index = state.history.findIndex((message) => message.id === target.message.id);
    if (index < 0) return;
    const keepThrough = target.message.role === 'user' ? index + 1 : index;
    state.history.splice(keepThrough);
    selected.clear();
    renderAll();
    await requestAssistant();
  }

  function upsertExtracted(kind, message, index, text) {
    const state = data();
    const existing = state[kind].find((item) => item.sourceId === message.id && item.segmentIndex === index);
    if (existing) existing.text = text.trim();
    else state[kind].push({ id: makeId(), sourceId: message.id, segmentIndex: index, text: text.trim(), createdAt: Date.now() });
    if (state[kind].length > MAX_EXTRACTED_ITEMS) state[kind].splice(0, state[kind].length - MAX_EXTRACTED_ITEMS);
    persist();
    renderExtractions(kind);
  }

  function extractSentence(target, kind) {
    upsertExtracted(kind, target.message, target.index, target.text);
    hideMenu();
    setStatus(kind === 'wishes' ? '已提取到愿望清单。' : '已提取到已完成清单。');
  }

  function extractSelected(kind) {
    const items = getSelectedSegments();
    if (!items.length) return;
    for (const item of items) upsertExtracted(kind, item.message, item.index, item.text);
    setStatus(kind === 'wishes' ? `已提取 ${items.length} 句为愿望。` : `已提取 ${items.length} 句为已完成事项。`);
  }

  async function copySelected() {
    await copyText(getSelectedSegments().map((item) => item.text.trim()).join('\n'));
  }

  function exportSelected() {
    const lines = getSelectedSegments().map((item) => `${item.message.role === 'user' ? '我' : '助手'}：${item.text.trim()}`);
    exportFile('许愿聊天-所选句子', lines.join('\n'), 'txt');
  }

  function removeExtracted(kind, itemId) {
    const state = data();
    if (!['wishes', 'completed'].includes(kind)) return;
    state[kind] = state[kind].filter((item) => item.id !== itemId);
    persist();
    renderExtractions(kind);
  }

  async function copyOneExtracted(kind, itemId) {
    const item = data()[kind]?.find((entry) => entry.id === itemId);
    if (item) await copyText(item.text);
  }

  async function copyExtracted(kind) {
    const items = data()[kind];
    await copyText(items.map((item) => item.text).join('\n'));
  }

  function exportExtracted(kind) {
    const items = data()[kind];
    const title = kind === 'wishes' ? '愿望' : '已完成事项';
    const lines = items.map((item, index) => `${index + 1}. ${item.text}`);
    exportFile(title, lines.length ? `${title}\n\n${lines.join('\n')}` : `${title}\n\n（暂无记录）`, 'txt');
  }

  function chatTranscript() {
    return data().history.map((message) => `${message.role === 'user' ? '我' : '助手'}：\n${message.content}`).join('\n\n');
  }

  function exportFile(name, content, extension) {
    const blob = new Blob([content], { type: extension === 'json' ? 'application/json;charset=utf-8' : 'text/plain;charset=utf-8' });
    const href = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = href;
    link.download = `${name}-${new Date().toISOString().slice(0, 10)}.${extension}`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(href), 1000);
    setStatus('已生成并下载导出文件。');
  }

  function clearChat() {
    if (!globalThis.confirm?.('清空本地聊天记录？愿望和已完成清单不会被清除。')) return;
    data().history = [];
    selected.clear();
    selectionMode = false;
    editTarget = null;
    persist();
    renderAll();
    setStatus('聊天记录已清空；愿望和已完成清单仍保留。');
  }

  async function submitComposer() {
    if (isSending || !editor) return;
    const content = textValue(editor.value).trim();
    if (editTarget) {
      const state = data();
      const message = messageFor(editTarget.messageId);
      if (!message) {
        editTarget = null;
        editor.value = '';
        return;
      }
      const segments = getSentences(message.content);
      segments[editTarget.index] = content;
      message.content = segments.join('');
      editTarget = null;
      editor.value = '';
      root.querySelector('[data-wish="editHint"]').hidden = true;
      root.querySelector('[data-wish="sendButton"]').textContent = '发送';
      persist();
      renderAll();
      setStatus('编辑已保存到本地聊天记录。');
      return;
    }
    if (!content) return;
    const state = data();
    if (!state.endpoint || !state.model) {
      setStatus('先填写 API 地址和模型名称，再发送。', true);
      root.querySelector('[data-wish-field="endpoint"]').focus();
      return;
    }
    try { safeEndpoint(state.endpoint); }
    catch (error) { setStatus(error.message || 'API 地址无效。', true); return; }
    state.history.push({ id: makeId(), role: 'user', content, createdAt: Date.now() });
    if (state.history.length > MAX_CHAT_MESSAGES) state.history.splice(0, state.history.length - MAX_CHAT_MESSAGES);
    editor.value = '';
    persist();
    renderMessages();
    await requestAssistant();
  }

  async function requestAssistant() {
    if (isSending) return;
    const state = data();
    let endpoint;
    try { endpoint = safeEndpoint(state.endpoint); }
    catch (error) { setStatus(error.message || 'API 地址无效。', true); return; }
    if (!state.model.trim()) {
      setStatus('先填写模型名称。', true);
      return;
    }
    isSending = true;
    const sendButton = root.querySelector('[data-wish="sendButton"]');
    sendButton.disabled = true;
    sendButton.textContent = '请求中…';
    setStatus('正在向你配置的 API 发送聊天内容…');
    const controller = new AbortController();
    const requestRoot = root;
    requestController = controller;
    const timeout = setTimeout(() => controller.abort(), 90000);
    try {
      const headers = { 'Content-Type': 'application/json' };
      if (apiKey.trim()) headers.Authorization = `Bearer ${apiKey.trim()}`;
      const messages = [];
      if (state.systemPrompt.trim()) messages.push({ role: 'system', content: state.systemPrompt.trim() });
      messages.push(...state.history.slice(-40).map(({ role, content }) => ({ role, content })));
      const response = await fetch(endpoint, {
        method: 'POST',
        headers,
        body: JSON.stringify({ model: state.model.trim(), messages, stream: false }),
        signal: controller.signal,
        referrerPolicy: 'no-referrer',
      });
      if (root !== requestRoot) return;
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const payload = await response.json();
      const raw = payload?.choices?.[0]?.message?.content;
      const answer = typeof raw === 'string' ? raw : Array.isArray(raw) ? raw.map((part) => typeof part?.text === 'string' ? part.text : '').join('') : '';
      if (!answer.trim()) throw new Error('empty response');
      state.history.push({ id: makeId(), role: 'assistant', content: textValue(answer), createdAt: Date.now() });
      if (state.history.length > MAX_CHAT_MESSAGES) state.history.splice(0, state.history.length - MAX_CHAT_MESSAGES);
      persist();
      renderAll();
      setStatus('已收到回复。长按任一句子可复制、编辑、重说、多选或提取。');
    } catch (error) {
      if (root === requestRoot) {
        if (error?.name === 'AbortError') setStatus('请求超过 90 秒，已停止。', true);
        else if (String(error?.message || '').startsWith('HTTP ')) setStatus(`API 返回错误（${error.message}）。请检查地址、模型、Key 和服务端跨域设置。`, true);
        else setStatus('连接 API 失败；请检查 HTTPS 地址、网络及服务端跨域设置。', true);
      }
    } finally {
      clearTimeout(timeout);
      if (requestController === controller) {
        requestController = null;
        isSending = false;
        if (sendButton?.isConnected) {
          sendButton.disabled = false;
          sendButton.textContent = editTarget ? '保存编辑' : '发送';
        }
      }
    }
  }

  function open() {
    if (isDestroyed) return;
    if (!root) createRoot();
    isOpen = true;
    root.hidden = false;
    document.body.classList.add('cue-wish-chat-open');
    hydrateFields();
    renderAll();
    setTimeout(() => editor?.focus(), 30);
  }

  function close() {
    if (!root) return;
    isOpen = false;
    hideMenu();
    clearLongPress();
    unbindGlobalDismissal();
    document.body.classList.remove('cue-wish-chat-open');
    root.remove();
    root = null;
    editor = null;
    messageList = null;
    statusNode = null;
    apiKey = '';
    requestController?.abort();
    requestController = null;
    isSending = false;
    selected.clear();
    selectionMode = false;
    editTarget = null;
  }

  function destroy() {
    isDestroyed = true;
    close();
  }

  return { open, close, destroy, get isOpen() { return isOpen; } };
}
