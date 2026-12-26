import { TARGETS } from './target-index.js';
import { createSidebarRunner } from './sidebar-runner.js';
import { createWishChat } from './wish-chat.js';
import { createVisualEditor } from './visual-editor.js';

(() => {
  'use strict';

  const EXTENSION_KEY = 'cue_collage_styler';
  const UI_ID = 'cue-collage-styler-settings';
  const STAGE_ID = 'cue-collage-styler-stage';
  const UPDATE_EXTENSION_NAME = '/sillytavern-collage-styler-extension';
  const DB_NAME = 'cue-sillytavern-collage-styler';
  const DB_STORE = 'image-sources';
  const DB_VERSION = 1;
  const MAX_FILE_BYTES = 20 * 1024 * 1024;
  const MAX_VISIBLE_TARGETS = 80;
  const MAX_USER_SCRIPT_LENGTH = 32000;
  const CLEANUP_KEY = '__cueCollageStylerCleanup';
  const RASTER_EXTENSIONS = new Set(['png', 'webp', 'jpg', 'jpeg', 'gif', 'avif']);
  const SCRIPT_EXAMPLE = `ui.setTitle('我的美化侧栏');
ui.setTheme({ background: '#151a20', surface: '#202833', text: '#e7edf4', accent: '#8ab4d8' });
ui.addText('欢迎使用自定义侧栏', 'heading');
ui.addDivider();
ui.addRange('size', '字号预览', 12, 28, 16, 1);
ui.on('change', 'size', ({ value }) => {
  ui.setTheme({ accent: value > 20 ? '#ffb86c' : '#8ab4d8' });
});
ui.addButton('reset', '重置侧栏内容');
ui.on('click', 'reset', () => {
  ui.clear();
  ui.addText('侧栏内容已重置', 'muted');
});

// 只可通过预设选择器 ID 修改有限样式属性
const composerId = ui.target('#send_form');
if (composerId) ui.styleTarget(composerId, { borderRadius: 12, backgroundColor: '#202833' });`;

  const objectUrls = new Map();
  const assets = new Map();
  const cleanupTasks = [];
  let dbPromise = null;
  let uiRoot = null;
  let overlayRoot = null;
  let mutationObserver = null;
  let bootstrapObserver = null;
  let bootstrapTimer = null;
  let renderTimer = null;
  let renderFrame = null;
  let targetInfoTimer = null;
  let sidebarRunner = null;
  let wishChatUI = null;
  let visualEditorUI = null;
  let activePlacementId = '';
  let moveMode = false;
  let dragState = null;
  let initialized = false;
  let disposed = false;

  function context() {
    try {
      return globalThis.SillyTavern?.getContext?.() || null;
    } catch (error) {
      console.warn('[酒馆美化拼贴插件] 无法读取 SillyTavern 上下文。', error);
      return null;
    }
  }

  function id() {
    try {
      return crypto.randomUUID();
    } catch {
      return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    }
  }

  function clamp(value, min, max, fallback) {
    const number = Number(value);
    return Number.isFinite(number) ? Math.min(max, Math.max(min, number)) : fallback;
  }

  function getSettings() {
    const current = context();
    if (!current?.extensionSettings) return { placements: [], userScript: '', sidebarSide: 'right', sidebarWidth: 340 };
    const stored = current.extensionSettings[EXTENSION_KEY] || {};
    if (!Array.isArray(stored.placements)) stored.placements = [];
    stored.userScript = typeof stored.userScript === 'string' ? stored.userScript.slice(0, MAX_USER_SCRIPT_LENGTH) : '';
    stored.sidebarSide = stored.sidebarSide === 'left' ? 'left' : 'right';
    stored.sidebarWidth = Math.round(clamp(stored.sidebarWidth, 240, 560, 340));
    if (!stored.wishChat || typeof stored.wishChat !== 'object' || Array.isArray(stored.wishChat)) {
      stored.wishChat = { endpoint: '', model: '', systemPrompt: '', history: [], wishes: [], completed: [] };
    }
    for (let index = stored.placements.length - 1; index >= 0; index--) {
      const item = stored.placements[index];
      if (!item || typeof item !== 'object' || !TARGETS.some((target) => target.id === item.targetId)) {
        stored.placements.splice(index, 1);
        continue;
      }
      Object.assign(item, {
        id: String(item.id || id()),
        targetId: String(item.targetId),
        assetId: String(item.assetId || ''),
        x: clamp(item.x, -50, 150, 50),
        y: clamp(item.y, -50, 150, 50),
        width: clamp(item.width, 5, 300, 45),
        opacity: clamp(item.opacity, 0, 100, 100),
        zIndex: clamp(item.zIndex, 1, 1000, 10),
        matchMode: item.matchMode === 'all' ? 'all' : 'first',
        enabled: item.enabled !== false,
      });
    }
    current.extensionSettings[EXTENSION_KEY] = stored;
    return stored;
  }

  function saveSettings() {
    try {
      context()?.saveSettingsDebounced?.();
    } catch (error) {
      console.warn('[酒馆美化拼贴插件] 设置保存失败。', error);
      setStatus('设置保存失败，请重新打开扩展面板检查。', true);
    }
  }

  function selectedPlacement() {
    return getSettings().placements.find((item) => item.id === activePlacementId) || null;
  }

  function targetFor(placement) {
    return TARGETS.find((target) => target.id === placement?.targetId) || null;
  }

  function getAssetSource(asset) {
    if (!asset) return '';
    if (asset.url) return asset.url;
    if (!objectUrls.has(asset.id) && asset.blob) {
      objectUrls.set(asset.id, URL.createObjectURL(asset.blob));
    }
    return objectUrls.get(asset.id) || '';
  }

  function openDatabase() {
    if (!globalThis.indexedDB) return Promise.reject(new Error('此客户端没有可用的本地素材存储。'));
    if (dbPromise) return dbPromise;
    dbPromise = new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = () => {
        const database = request.result;
        if (!database.objectStoreNames.contains(DB_STORE)) database.createObjectStore(DB_STORE, { keyPath: 'id' });
      };
      request.onsuccess = () => {
        const database = request.result;
        database.onversionchange = () => database.close();
        resolve(database);
      };
      request.onerror = () => {
        dbPromise = null;
        reject(request.error || new Error('无法打开本地素材存储。'));
      };
      request.onblocked = () => {
        dbPromise = null;
        reject(new Error('本地素材库正在被其他酒馆页面占用，请关闭重复页面后重试。'));
      };
    });
    return dbPromise;
  }

  function readAllAssets(database) {
    return new Promise((resolve, reject) => {
      const request = database.transaction(DB_STORE, 'readonly').objectStore(DB_STORE).getAll();
      request.onsuccess = () => resolve(Array.isArray(request.result) ? request.result : []);
      request.onerror = () => reject(request.error || new Error('读取图源失败。'));
    });
  }

  function writeAsset(record) {
    return openDatabase().then((database) => new Promise((resolve, reject) => {
      const transaction = database.transaction(DB_STORE, 'readwrite');
      transaction.objectStore(DB_STORE).put(record);
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error || new Error('保存图源失败。'));
      transaction.onabort = () => reject(transaction.error || new Error('保存图源失败。'));
    }));
  }

  function removeAssetFromDatabase(assetId) {
    return openDatabase().then((database) => new Promise((resolve, reject) => {
      const transaction = database.transaction(DB_STORE, 'readwrite');
      transaction.objectStore(DB_STORE).delete(assetId);
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error || new Error('删除图源失败。'));
      transaction.onabort = () => reject(transaction.error || new Error('删除图源失败。'));
    }));
  }

  async function loadAssets() {
    const database = await openDatabase();
    const records = await readAllAssets(database);
    assets.clear();
    for (const record of records) {
      if (!record || typeof record.id !== 'string') continue;
      assets.set(record.id, record);
    }
    renderAssets();
    renderPlacementList();
    syncEditor();
    refreshOverlays();
    visualEditorUI?.refreshAssets();
  }

  function imageCanLoad(source) {
    return new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve({ width: image.naturalWidth, height: image.naturalHeight });
      image.onerror = () => reject(new Error('这张图片无法读取；请检查文件格式或图源直链。'));
      image.src = source;
    });
  }

  function editorImageView(record) {
    if (!record) return null;
    return { id: record.id, name: record.name || '未命名图片', url: record.url || '', blob: record.blob || null, src: getAssetSource(record), width: Number(record.width) || 0, height: Number(record.height) || 0 };
  }

  function listEditorImages() {
    return Array.from(assets.values()).map(editorImageView).filter(Boolean);
  }

  async function addEditorLocalImage(file) {
    if (!file) throw new Error('没有选择图片文件。');
    const extension = String(file.name || '').split('.').pop().toLowerCase();
    if (!RASTER_EXTENSIONS.has(extension) || (file.type && !file.type.startsWith('image/'))) {
      throw new Error('只支持 PNG、WebP、JPG、GIF 和 AVIF 图片。');
    }
    if (!file.size || file.size > MAX_FILE_BYTES) throw new Error('单张图片必须大于 0 且不能超过 20 MB。');
    await openDatabase();
    const temporaryUrl = URL.createObjectURL(file);
    let dimensions;
    try { dimensions = await imageCanLoad(temporaryUrl); }
    finally { URL.revokeObjectURL(temporaryUrl); }
    const record = { id: id(), name: file.name || '导入图片', type: file.type || `image/${extension}`, blob: file, width: dimensions.width, height: dimensions.height, addedAt: Date.now() };
    await writeAsset(record);
    assets.set(record.id, record);
    objectUrls.set(record.id, URL.createObjectURL(file));
    renderAssets();
    refreshOverlays();
    return editorImageView(record);
  }

  async function addEditorRemoteImage(rawUrl, name = '') {
    let url;
    try { url = new URL(String(rawUrl || '').trim()); }
    catch { throw new Error('请输入完整、可直接打开图片的 HTTPS 直链。'); }
    if (url.protocol !== 'https:' || url.username || url.password) throw new Error('在线图源仅接受不含账号信息的 HTTPS 地址。');
    await openDatabase();
    const dimensions = await imageCanLoad(url.href);
    const record = {
      id: id(),
      name: String(name || '').trim() || decodeURIComponent(url.pathname.split('/').filter(Boolean).pop() || '在线图片').slice(0, 120),
      url: url.href,
      type: 'image/remote',
      width: dimensions.width,
      height: dimensions.height,
      addedAt: Date.now(),
    };
    await writeAsset(record);
    assets.set(record.id, record);
    renderAssets();
    refreshOverlays();
    return editorImageView(record);
  }

  function setStatus(message, isError = false) {
    const output = uiRoot?.querySelector('[data-collage="status"]');
    if (!output) return;
    output.textContent = message;
    output.dataset.state = isError ? 'error' : 'normal';
  }

  function setScriptStatus(message, isError = false) {
    const output = uiRoot?.querySelector('[data-collage="scriptStatus"]');
    if (!output) return;
    output.textContent = message;
    output.dataset.state = isError ? 'error' : 'normal';
  }

  async function updateInstalledExtension(button) {
    if (!button || button.disabled) return;
    button.disabled = true;
    button.textContent = '正在检查并更新…';
    setStatus('正在请求酒馆服务器更新此 Git 安装目录…');
    try {
      const headers = new Headers(typeof globalThis.getRequestHeaders === 'function' ? globalThis.getRequestHeaders() : {});
      if (!headers.has('Content-Type')) headers.set('Content-Type', 'application/json');
      if (!headers.has('X-CSRF-Token')) {
        try {
          const tokenResponse = await fetch('/csrf-token', { credentials: 'same-origin' });
          if (tokenResponse.ok) {
            const tokenPayload = await tokenResponse.json();
            if (tokenPayload?.token) headers.set('X-CSRF-Token', tokenPayload.token);
          }
        } catch { /* Older clients may not expose a separate CSRF endpoint. */ }
      }
      const response = await fetch('/api/extensions/update', {
        method: 'POST',
        headers,
        credentials: 'same-origin',
        body: JSON.stringify({ extensionName: UPDATE_EXTENSION_NAME, global: false }),
      });
      const responseText = await response.text();
      if (!response.ok) throw new Error(responseText.trim().slice(0, 400) || `HTTP ${response.status}`);
      let result;
      try { result = JSON.parse(responseText); }
      catch { throw new Error('酒馆服务器返回了无法识别的更新结果。'); }
      if (result.isUpToDate) {
        setStatus('此扩展已经是最新版本。');
      } else {
        const revision = result.shortCommitHash ? `（${result.shortCommitHash}）` : '';
        setStatus(`已在原安装目录更新${revision}；刷新酒馆页面后加载新版本。`);
      }
    } catch (error) {
      const detail = String(error?.message || error || '未知错误').slice(0, 300);
      const punctuation = /[。.!?]$/.test(detail) ? '' : '。';
      setStatus(`原位更新失败：${detail}${punctuation}也可到“扩展管理”中更新本插件。`, true);
    } finally {
      if (button.isConnected) {
        button.disabled = false;
        button.textContent = '检查并原位更新';
      }
    }
  }

  function displayTargetOptions(filter = '') {
    const select = uiRoot?.querySelector('[data-collage="target"]');
    if (!select) return;
    const selected = select.value;
    const query = String(filter || '').trim().toLocaleLowerCase();
    const groups = new Map();
    for (const target of TARGETS) {
      if (!groups.has(target.group)) {
        const group = document.createElement('optgroup');
        group.label = target.group;
        groups.set(target.group, group);
        select.appendChild(group);
      }
      const option = document.createElement('option');
      option.value = target.id;
      option.textContent = `${target.label} — ${target.selector}`;
      option.dataset.search = `${target.label} ${target.selector} ${target.group}`.toLocaleLowerCase();
      option.hidden = !!query && !option.dataset.search.includes(query);
      groups.get(target.group).appendChild(option);
    }
    for (const group of groups.values()) {
      group.hidden = !Array.from(group.children).some((option) => !option.hidden);
    }
    const visible = Array.from(select.options).filter((option) => !option.hidden);
    if (visible.some((option) => option.value === selected)) select.value = selected;
    else select.value = visible[0]?.value || '';
  }

  function targetMatchInfo(target) {
    if (!target) return { count: 0, visible: 0, error: false };
    try {
      const matches = Array.from(document.querySelectorAll(target.selector));
      return { count: matches.length, visible: matches.filter(isVisibleTarget).length, error: false };
    } catch {
      return { count: 0, visible: 0, error: true };
    }
  }

  function updateTargetInfo() {
    const targetSelect = uiRoot?.querySelector('[data-collage="target"]');
    const info = uiRoot?.querySelector('[data-collage="targetInfo"]');
    if (!targetSelect || !info) return;
    const target = TARGETS.find((item) => item.id === targetSelect.value);
    if (!target) {
      info.textContent = '请选择一个预设位置。';
      return;
    }
    const result = targetMatchInfo(target);
    info.textContent = result.error
      ? `选择器无法解析：${target.selector}`
      : result.count
        ? `当前页面匹配 ${result.count} 个元素；屏幕内可见 ${result.visible} 个。`
        : `当前页面暂时没有这个元素；选中后打开相应面板，拼贴会在元素出现时显示。`;
  }

  function renderAssets() {
    if (!uiRoot) return;
    const select = uiRoot.querySelector('[data-collage="asset"]');
    const shelf = uiRoot.querySelector('[data-collage="assetShelf"]');
    if (!select || !shelf) return;
    const previous = select.value;
    select.replaceChildren();
    const placeholder = document.createElement('option');
    placeholder.value = '';
    placeholder.textContent = assets.size ? '选择已导入的图源' : '先导入一张图片';
    select.appendChild(placeholder);
    for (const asset of assets.values()) {
      const option = document.createElement('option');
      option.value = asset.id;
      option.textContent = asset.name || '未命名图片';
      select.appendChild(option);
    }
    if (assets.has(previous)) select.value = previous;
    else if (assets.size) select.value = assets.keys().next().value;

    shelf.replaceChildren();
    if (!assets.size) {
      const empty = document.createElement('p');
      empty.className = 'cue-collage-empty';
      empty.textContent = '图源会保存在当前设备的浏览器本地存储中。';
      shelf.appendChild(empty);
      return;
    }
    for (const asset of assets.values()) {
      const card = document.createElement('div');
      card.className = 'cue-collage-asset';
      const preview = document.createElement('img');
      preview.alt = '';
      preview.loading = 'lazy';
      preview.src = getAssetSource(asset);
      const caption = document.createElement('span');
      caption.textContent = asset.name || '图片';
      caption.title = asset.name || '';
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'menu_button cue-collage-remove-asset';
      remove.dataset.removeAsset = asset.id;
      remove.textContent = '移除';
      const inUse = getSettings().placements.some((placement) => placement.assetId === asset.id);
      remove.disabled = inUse;
      remove.title = inUse ? '先删除使用这张图源的拼贴，再移除素材' : '从本设备素材库移除';
      card.append(preview, caption, remove);
      shelf.appendChild(card);
    }
  }

  function placementTitle(placement) {
    const target = targetFor(placement);
    const asset = assets.get(placement.assetId);
    return `${target?.label || '未知位置'} · ${asset?.name || '图源未找到'}`;
  }

  function renderPlacementList() {
    if (!uiRoot) return;
    const list = uiRoot.querySelector('[data-collage="placements"]');
    if (!list) return;
    list.replaceChildren();
    const placements = getSettings().placements;
    if (!placements.length) {
      const empty = document.createElement('p');
      empty.className = 'cue-collage-empty';
      empty.textContent = '还没有拼贴。先导入图源，选择目标位置，然后点“添加到页面”。';
      list.appendChild(empty);
      return;
    }
    for (const placement of placements) {
      const row = document.createElement('div');
      row.className = `cue-collage-placement${placement.id === activePlacementId ? ' is-active' : ''}`;
      const select = document.createElement('button');
      select.type = 'button';
      select.className = 'menu_button cue-collage-placement-select';
      select.dataset.selectPlacement = placement.id;
      select.textContent = placementTitle(placement);
      const toggle = document.createElement('button');
      toggle.type = 'button';
      toggle.className = 'menu_button cue-collage-toggle-placement';
      toggle.dataset.togglePlacement = placement.id;
      toggle.setAttribute('aria-pressed', String(placement.enabled));
      toggle.textContent = placement.enabled ? '显示' : '隐藏';
      row.append(select, toggle);
      list.appendChild(row);
    }
  }

  function syncEditor() {
    if (!uiRoot) return;
    const placement = selectedPlacement();
    const controls = uiRoot.querySelector('[data-collage="editor"]');
    const selector = uiRoot.querySelector('[data-collage="currentSelector"]');
    const currentSelect = uiRoot.querySelector('[data-collage="currentPlacement"]');
    if (!controls || !selector || !currentSelect) return;
    const placements = getSettings().placements;
    currentSelect.replaceChildren();
    const placeholder = document.createElement('option');
    placeholder.value = '';
    placeholder.textContent = placements.length ? '选择要调整的拼贴' : '还没有拼贴';
    currentSelect.appendChild(placeholder);
    for (const item of placements) {
      const option = document.createElement('option');
      option.value = item.id;
      option.textContent = placementTitle(item);
      currentSelect.appendChild(option);
    }
    currentSelect.value = placement ? placement.id : '';
    controls.hidden = !placement;
    if (!placement) {
      selector.textContent = '选择一个拼贴后显示其目标选择器。';
      return;
    }
    const target = targetFor(placement);
    selector.textContent = target?.selector || '目标选择器不存在';
    for (const [key, value] of Object.entries({
      x: placement.x,
      y: placement.y,
      width: placement.width,
      opacity: placement.opacity,
      zIndex: placement.zIndex,
    })) {
      const input = uiRoot.querySelector(`[data-collage-control="${key}"]`);
      const output = uiRoot.querySelector(`[data-collage-value="${key}"]`);
      if (input) input.value = String(value);
      if (output) output.textContent = key === 'opacity' ? `${value}%` : key === 'width' ? `${value}%` : String(value);
    }
    const mode = uiRoot.querySelector('[data-collage-control="matchMode"]');
    if (mode) mode.value = placement.matchMode;
    const enabled = uiRoot.querySelector('[data-collage-control="enabled"]');
    if (enabled) enabled.checked = placement.enabled;
    const remove = uiRoot.querySelector('[data-collage-action="removePlacement"]');
    if (remove) remove.disabled = !placement;
    const moveButton = uiRoot.querySelector('[data-collage-action="moveMode"]');
    if (moveButton) {
      moveButton.setAttribute('aria-pressed', String(moveMode));
      moveButton.textContent = moveMode ? '退出移动模式' : '进入移动模式';
    }
    renderPlacementList();
  }

  function findVisibleTargets(selector) {
    try {
      return Array.from(document.querySelectorAll(selector))
        .filter(isVisibleTarget)
        .slice(0, MAX_VISIBLE_TARGETS);
    } catch {
      return [];
    }
  }

  function isVisibleTarget(element) {
    if (!(element instanceof Element) || !element.isConnected) return false;
    const style = getComputedStyle(element);
    if (style.display === 'none' || style.visibility === 'hidden' || Number(style.opacity) === 0) return false;
    const rect = element.getBoundingClientRect();
    if (rect.width < 1 || rect.height < 1) return false;
    return rect.bottom > 0 && rect.right > 0 && rect.top < window.innerHeight && rect.left < window.innerWidth;
  }

  function placeLayer(layer, targetElement, placement) {
    const rect = targetElement.getBoundingClientRect();
    const width = Math.max(24, Math.min(2400, rect.width * placement.width / 100));
    layer.style.left = `${rect.left + rect.width * placement.x / 100}px`;
    layer.style.top = `${rect.top + rect.height * placement.y / 100}px`;
    layer.style.width = `${width}px`;
    layer.style.opacity = String(placement.opacity / 100);
    layer.style.zIndex = String(placement.zIndex);
  }

  function beginDrag(event, placement, targetElement, layer) {
    if (!moveMode || placement.id !== activePlacementId || event.isPrimary === false) return;
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    event.preventDefault();
    event.stopPropagation();
    dragState = { pointerId: event.pointerId, placement, targetElement, layer };
    layer.classList.add('is-dragging');
    const onMove = (moveEvent) => {
      if (!dragState || moveEvent.pointerId !== dragState.pointerId) return;
      const rect = dragState.targetElement.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      dragState.placement.x = clamp(((moveEvent.clientX - rect.left) / rect.width) * 100, -50, 150, 50);
      dragState.placement.y = clamp(((moveEvent.clientY - rect.top) / rect.height) * 100, -50, 150, 50);
      placeLayer(dragState.layer, dragState.targetElement, dragState.placement);
      const xInput = uiRoot?.querySelector('[data-collage-control="x"]');
      const yInput = uiRoot?.querySelector('[data-collage-control="y"]');
      if (xInput) xInput.value = String(Math.round(dragState.placement.x));
      if (yInput) yInput.value = String(Math.round(dragState.placement.y));
      const xOutput = uiRoot?.querySelector('[data-collage-value="x"]');
      const yOutput = uiRoot?.querySelector('[data-collage-value="y"]');
      if (xOutput) xOutput.textContent = String(Math.round(dragState.placement.x));
      if (yOutput) yOutput.textContent = String(Math.round(dragState.placement.y));
    };
    const onUp = (upEvent) => {
      if (!dragState || upEvent.pointerId !== dragState.pointerId) return;
      dragState.layer.classList.remove('is-dragging');
      dragState = null;
      removeDragListeners();
      saveSettings();
      refreshOverlays();
    };
    const removeDragListeners = () => {
      window.removeEventListener('pointermove', onMove, true);
      window.removeEventListener('pointerup', onUp, true);
      window.removeEventListener('pointercancel', onUp, true);
      const index = cleanupTasks.indexOf(removeDragListeners);
      if (index >= 0) cleanupTasks.splice(index, 1);
    };
    window.addEventListener('pointermove', onMove, true);
    window.addEventListener('pointerup', onUp, true);
    window.addEventListener('pointercancel', onUp, true);
    cleanupTasks.push(removeDragListeners);
  }

  function ensureOverlayRoot() {
    if (overlayRoot?.isConnected) return overlayRoot;
    overlayRoot = document.getElementById(STAGE_ID) || document.createElement('div');
    overlayRoot.id = STAGE_ID;
    if (!overlayRoot.isConnected) document.body?.appendChild(overlayRoot);
    return overlayRoot;
  }

  function refreshOverlays() {
    if (!document.body || disposed || dragState) return;
    const root = ensureOverlayRoot();
    root.replaceChildren();
    const placements = getSettings().placements.filter((placement) => placement.enabled);
    for (const placement of placements) {
      const target = targetFor(placement);
      const asset = assets.get(placement.assetId);
      const source = getAssetSource(asset);
      if (!target || !source) continue;
      const targets = findVisibleTargets(target.selector);
      const chosenTargets = placement.matchMode === 'all' ? targets : targets.slice(0, 1);
      chosenTargets.forEach((targetElement, index) => {
        const layer = document.createElement('div');
        layer.className = 'cue-collage-layer';
        layer.dataset.placementId = placement.id;
        layer.title = placementTitle(placement);
        const image = document.createElement('img');
        image.alt = '';
        image.draggable = false;
        image.src = source;
        image.addEventListener('error', () => {
          setStatus(`图源“${asset.name || '图片'}”加载失败；检查直链是否仍有效。`, true);
        }, { once: true });
        layer.appendChild(image);
        placeLayer(layer, targetElement, placement);
        if (moveMode && placement.id === activePlacementId && index === 0) {
          layer.classList.add('is-editable');
          layer.addEventListener('pointerdown', (event) => beginDrag(event, placement, targetElement, layer));
        }
        root.appendChild(layer);
      });
    }
    if (moveMode) {
      const done = document.createElement('button');
      done.type = 'button';
      done.className = 'cue-collage-finish-move';
      done.textContent = '完成移动';
      done.addEventListener('click', () => {
        moveMode = false;
        syncMoveButton();
        refreshOverlays();
        setStatus('移动模式已关闭。');
      });
      root.appendChild(done);
    }
    syncMoveButton();
  }

  function scheduleRender() {
    if (disposed || renderTimer !== null || renderFrame !== null) return;
    renderTimer = setTimeout(() => {
      renderTimer = null;
      renderFrame = requestAnimationFrame(() => {
        renderFrame = null;
        refreshOverlays();
      });
    }, 90);
  }

  function isInternalMutationNode(node) {
    if (!(node instanceof Element)) return false;
    const internal = `#${UI_ID}, #${STAGE_ID}, #cue-collage-user-sidebar, #cue-collage-user-sidebar-tab, #cue-collage-safety-grip, .cue-wish-chat-page`;
    return node.matches(internal) || !!node.closest(internal);
  }

  function relevantMutation(record) {
    const target = record.target instanceof Element ? record.target : record.target.parentElement;
    if (target && isInternalMutationNode(target)) return false;
    if (record.type === 'childList') {
      const nodes = [...record.addedNodes, ...record.removedNodes];
      if (nodes.length && nodes.every(isInternalMutationNode)) return false;
    }
    return true;
  }

  function scheduleTargetInfo() {
    if (targetInfoTimer !== null) return;
    targetInfoTimer = setTimeout(() => {
      targetInfoTimer = null;
      updateTargetInfo();
    }, 250);
  }

  function observePage() {
    if (!document.body || mutationObserver) return;
    mutationObserver = new MutationObserver((records) => {
      if (records.some(relevantMutation)) {
        sidebarRunner?.refreshStyles();
        scheduleTargetInfo();
        scheduleRender();
      }
    });
    mutationObserver.observe(document.body, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ['class', 'style', 'hidden'],
    });
    const onScroll = () => scheduleRender();
    const onResize = () => scheduleRender();
    window.addEventListener('scroll', onScroll, true);
    window.addEventListener('resize', onResize, { passive: true });
    cleanupTasks.push(() => window.removeEventListener('scroll', onScroll, true));
    cleanupTasks.push(() => window.removeEventListener('resize', onResize));
    if (window.visualViewport) {
      window.visualViewport.addEventListener('scroll', onResize, { passive: true });
      window.visualViewport.addEventListener('resize', onResize, { passive: true });
      cleanupTasks.push(() => window.visualViewport?.removeEventListener('scroll', onResize));
      cleanupTasks.push(() => window.visualViewport?.removeEventListener('resize', onResize));
    }
  }

  function syncMoveButton() {
    const button = uiRoot?.querySelector('[data-collage-action="moveMode"]');
    if (!button) return;
    button.setAttribute('aria-pressed', String(moveMode));
    button.textContent = moveMode ? '退出移动模式' : '进入移动模式';
    uiRoot.dataset.moveMode = String(moveMode);
  }

  function setActivePlacement(placementId) {
    activePlacementId = placementId;
    syncEditor();
    refreshOverlays();
  }

  function updatePlacement(patch, placementId = activePlacementId) {
    const placement = getSettings().placements.find((item) => item.id === placementId);
    if (!placement) return;
    Object.assign(placement, patch);
    saveSettings();
    syncEditor();
    refreshOverlays();
    renderAssets();
  }

  function newPlacement() {
    const targetId = uiRoot?.querySelector('[data-collage="target"]')?.value;
    const assetId = uiRoot?.querySelector('[data-collage="asset"]')?.value;
    if (!TARGETS.some((target) => target.id === targetId)) {
      setStatus('先选择一个美化位置。', true);
      return;
    }
    if (!assets.has(assetId)) {
      setStatus('先导入或选择一张图源。', true);
      return;
    }
    const placements = getSettings().placements;
    const target = TARGETS.find((item) => item.id === targetId);
    const isAvatar = /头像|avatar/i.test(`${target.label} ${target.selector}`);
    const placement = {
      id: id(),
      targetId,
      assetId,
      x: 50,
      y: 50,
      width: isAvatar ? 130 : 45,
      opacity: 100,
      zIndex: 10,
      matchMode: 'first',
      enabled: true,
    };
    placements.push(placement);
    activePlacementId = placement.id;
    saveSettings();
    renderAssets();
    renderPlacementList();
    syncEditor();
    refreshOverlays();
    const match = targetMatchInfo(target);
    setStatus(match.count
      ? `已添加“${target.label}”。进入移动模式后，可直接拖动屏幕上的贴图。`
      : `已添加“${target.label}”；打开对应面板或区域后，贴图会自动出现。`);
  }

  async function addLocalFiles(files) {
    if (!files.length) return;
    try {
      await openDatabase();
      for (const file of files) {
        const extension = String(file.name || '').split('.').pop().toLowerCase();
        if (!RASTER_EXTENSIONS.has(extension) || (file.type && !file.type.startsWith('image/'))) {
          setStatus(`跳过“${file.name}”：只支持 PNG、WebP、JPG、GIF 和 AVIF 图片。`, true);
          continue;
        }
        if (file.size > MAX_FILE_BYTES) {
          setStatus(`跳过“${file.name}”：单张图片不能超过 20 MB。`, true);
          continue;
        }
        const temporaryUrl = URL.createObjectURL(file);
        try {
          await imageCanLoad(temporaryUrl);
        } finally {
          URL.revokeObjectURL(temporaryUrl);
        }
        const record = {
          id: id(),
          name: file.name || '导入图片',
          type: file.type || `image/${extension}`,
          blob: file,
          addedAt: Date.now(),
        };
        await writeAsset(record);
        assets.set(record.id, record);
        objectUrls.set(record.id, URL.createObjectURL(file));
      }
      renderAssets();
      refreshOverlays();
      setStatus(`图源已保存到本设备；当前素材 ${assets.size} 张。`);
    } catch (error) {
      console.error('[酒馆美化拼贴插件] 图片导入失败。', error);
      setStatus(error.message || '图片导入失败，请重试。', true);
    } finally {
      const input = uiRoot?.querySelector('[data-collage="fileInput"]');
      if (input) input.value = '';
    }
  }

  async function addRemoteSource() {
    const input = uiRoot?.querySelector('[data-collage="remoteUrl"]');
    const nameInput = uiRoot?.querySelector('[data-collage="remoteName"]');
    const raw = String(input?.value || '').trim();
    if (!raw) {
      setStatus('粘贴可直接打开图片的 HTTPS 直链。', true);
      return;
    }
    let url;
    try {
      url = new URL(raw);
    } catch {
      setStatus('这个地址无法解析；请输入完整的 HTTPS 图片直链。', true);
      return;
    }
    if (url.protocol !== 'https:') {
      setStatus('在线图源只接受 HTTPS 地址。', true);
      return;
    }
    try {
      await openDatabase();
      await imageCanLoad(url.href);
      const record = {
        id: id(),
        name: String(nameInput?.value || '').trim() || url.pathname.split('/').filter(Boolean).pop() || '在线图片',
        url: url.href,
        type: 'image/remote',
        addedAt: Date.now(),
      };
      await writeAsset(record);
      assets.set(record.id, record);
      if (input) input.value = '';
      if (nameInput) nameInput.value = '';
      renderAssets();
      const assetSelect = uiRoot?.querySelector('[data-collage="asset"]');
      if (assetSelect) assetSelect.value = record.id;
      setStatus('HTTPS 图源已添加。页面会从该地址加载图片；本地上传则只保存在本设备。');
    } catch (error) {
      setStatus(error.message || '图源添加失败，请检查图片地址。', true);
    }
  }

  async function removeAsset(assetId) {
    const current = getSettings();
    const used = current.placements.some((placement) => placement.assetId === assetId)
      || (Array.isArray(current.visualProject?.components) && current.visualProject.components.some((component) => component.imageAssetId === assetId));
    if (used) {
      setStatus('这张素材仍被拼贴或美化项目使用；先解除关联，再移除图源。', true);
      return;
    }
    const asset = assets.get(assetId);
    if (!asset) return;
    if (!globalThis.confirm(`从本设备素材库移除“${asset.name}”？`)) return;
    try {
      await removeAssetFromDatabase(assetId);
      assets.delete(assetId);
      const url = objectUrls.get(assetId);
      if (url) URL.revokeObjectURL(url);
      objectUrls.delete(assetId);
      renderAssets();
      setStatus(`已移除图源“${asset.name}”。`);
    } catch (error) {
      setStatus(error.message || '移除图源失败。', true);
    }
  }

  function removePlacement() {
    const placement = selectedPlacement();
    if (!placement) return;
    const placements = getSettings().placements;
    const index = placements.findIndex((item) => item.id === placement.id);
    if (index >= 0) placements.splice(index, 1);
    activePlacementId = placements[Math.min(index, placements.length - 1)]?.id || '';
    saveSettings();
    renderAssets();
    renderPlacementList();
    syncEditor();
    refreshOverlays();
    setStatus('拼贴已从页面移除。');
  }

  function makePanel() {
    const panel = document.createElement('section');
    panel.id = UI_ID;
    panel.className = 'extension_block cue-collage-settings';
    panel.innerHTML = `
      <div class="inline-drawer">
        <div class="inline-drawer-toggle inline-drawer-header">
          <b>酒馆美化拼贴插件 · 图源与位置</b>
          <div class="inline-drawer-icon fa-solid fa-circle-chevron-down down"></div>
        </div>
        <div class="inline-drawer-content">
          <p class="cue-collage-intro">选择预设美化位置、导入图片，再把拼贴拖到想放的位置。位置名称和选择器依据区域指南；当前页面没有显示的区域，打开对应面板后会自动出现。</p>
          <button class="menu_button cue-collage-open-visual-editor" type="button" data-collage-action="openVisualEditor">进入全屏整站美化工作台</button>
          <p class="cue-collage-note">工作台会独立占满页面，可浏览酒馆各页面并临时预览；手机用“选内容／预览效果／调外观”三页左右滑动。全站 CSS 只从本地文件导入或导出，不会直接写进酒馆。</p>
          <button class="menu_button" type="button" data-collage-action="updateExtension">检查并原位更新</button>
          <p class="cue-collage-note">从 Git 仓库安装后，可在此更新同一个插件目录，不用卸载或重复安装；更新完成后刷新酒馆页面。</p>
          <div class="cue-collage-section">
            <h4>1 · 选择美化位置与图源</h4>
            <label class="cue-collage-label">搜索区域名称或选择器
              <input class="text_pole" type="search" data-collage="targetSearch" placeholder="例如：聊天头像、世界书、#send_form">
            </label>
            <label class="cue-collage-label">页面位置
              <select class="text_pole" data-collage="target"></select>
            </label>
            <p class="cue-collage-note" data-collage="targetInfo"></p>
            <div class="cue-collage-import-row">
              <label class="cue-collage-label cue-collage-file-label">从设备导入图片
                <input type="file" accept="image/png,image/webp,image/jpeg,image/gif,image/avif,.png,.webp,.jpg,.jpeg,.gif,.avif" multiple data-collage="fileInput">
              </label>
              <label class="cue-collage-label">已导入图源
                <select class="text_pole" data-collage="asset"></select>
              </label>
              <button class="menu_button" type="button" data-collage-action="addPlacement">添加到页面</button>
            </div>
            <details class="cue-collage-remote">
              <summary>也可以添加 HTTPS 图片直链</summary>
              <div class="cue-collage-remote-fields">
                <label class="cue-collage-label">图片直链
                  <input class="text_pole" type="url" inputmode="url" placeholder="https://…" data-collage="remoteUrl">
                </label>
                <label class="cue-collage-label">显示名称（可选）
                  <input class="text_pole" type="text" maxlength="80" data-collage="remoteName">
                </label>
                <button class="menu_button" type="button" data-collage-action="addRemote">验证并添加图源</button>
              </div>
            </details>
            <div class="cue-collage-shelf" data-collage="assetShelf"></div>
          </div>
          <div class="cue-collage-section">
            <h4>2 · 已放置的拼贴</h4>
            <div class="cue-collage-placement-list" data-collage="placements"></div>
          </div>
          <div class="cue-collage-section cue-collage-editor-section">
            <h4>3 · 调整位置</h4>
            <div class="cue-collage-edit-top">
              <label class="cue-collage-label">当前拼贴
                <select class="text_pole" data-collage="currentPlacement"></select>
              </label>
              <button class="menu_button cue-collage-move-button" type="button" data-collage-action="moveMode" aria-pressed="false">进入移动模式</button>
            </div>
            <div data-collage="editor" hidden>
              <p class="cue-collage-selector"><span>目标选择器</span><code data-collage="currentSelector"></code></p>
              <label class="cue-collage-check"><input type="checkbox" data-collage-control="enabled"><span>在页面显示这张拼贴</span></label>
              <label class="cue-collage-label">匹配方式
                <select class="text_pole" data-collage-control="matchMode">
                  <option value="first">第一个可见匹配元素</option>
                  <option value="all">所有屏幕内可见匹配元素</option>
                </select>
              </label>
              <div class="cue-collage-sliders">
                <label>横向位置 <output data-collage-value="x">50</output>
                  <input type="range" min="-50" max="150" step="1" data-collage-control="x">
                </label>
                <label>纵向位置 <output data-collage-value="y">50</output>
                  <input type="range" min="-50" max="150" step="1" data-collage-control="y">
                </label>
                <label>宽度（相对目标） <output data-collage-value="width">45%</output>
                  <input type="range" min="5" max="300" step="1" data-collage-control="width">
                </label>
                <label>透明度 <output data-collage-value="opacity">100%</output>
                  <input type="range" min="0" max="100" step="1" data-collage-control="opacity">
                </label>
                <label>显示层级 <output data-collage-value="zIndex">10</output>
                  <input type="range" min="1" max="1000" step="1" data-collage-control="zIndex">
                </label>
              </div>
              <p class="cue-collage-note">移动模式下，直接拖动页面上的当前拼贴；坐标按目标区域比例保存，手机和桌面缩放时会跟随目标。用带透明通道的 PNG/WebP 做头像框和花纹效果更自然。</p>
              <button class="menu_button cue-collage-danger" type="button" data-collage-action="removePlacement">删除这张拼贴</button>
            </div>
          </div>
          <details class="cue-collage-section cue-collage-script-section">
            <summary>高级内容：自定义侧栏脚本（适合熟悉代码的用户）</summary>
            <div class="cue-collage-script-section-content">
            <p class="cue-collage-note">脚本运行在独立工作线程中，没有酒馆页面 DOM；通过受限 API 创建侧栏组件，并为预设区域设置少量样式。只运行自己编写或信任的脚本。</p>
            <div class="cue-collage-script-options">
              <label class="cue-collage-label">侧栏位置
                <select class="text_pole" data-collage="sidebarSide">
                  <option value="right">右侧</option>
                  <option value="left">左侧</option>
                </select>
              </label>
              <label class="cue-collage-label">侧栏宽度 <output data-collage="sidebarWidthValue">340 px</output>
                <input type="range" min="240" max="560" step="10" data-collage="sidebarWidth">
              </label>
            </div>
            <label class="cue-collage-label" for="cue-collage-user-script">JavaScript 美化逻辑
              <textarea id="cue-collage-user-script" class="text_pole cue-collage-script-editor" rows="16" maxlength="32000" spellcheck="false" autocapitalize="off" autocomplete="off" data-collage="userScript" placeholder="在此编写 JavaScript 美化逻辑"></textarea>
            </label>
            <div class="cue-collage-script-actions">
              <button class="menu_button" type="button" data-collage-action="runScript">运行 / 重启脚本</button>
              <button class="menu_button" type="button" data-collage-action="stopScript">停止脚本</button>
              <button class="menu_button" type="button" data-collage-action="loadScriptExample">载入示例</button>
            </div>
            <p class="cue-collage-status" data-collage="scriptStatus" role="status">脚本尚未运行。侧栏边缘把手可在 2.5 秒内连续横向滑动三次，紧急退出当前页面的插件。刷新后插件恢复，脚本需手动运行。</p>
            <details class="cue-collage-script-api">
              <summary>脚本 API 与样式范围</summary>
              <p><code>ui.setTitle(text)</code>、<code>ui.setTheme({ background, surface, text, accent })</code>、<code>ui.addText(text, tone)</code>、<code>ui.addDivider()</code> 可构造侧栏内容。</p>
              <p><code>ui.addButton(id, label)</code>、<code>ui.addRange(id, label, min, max, value, step)</code>、<code>ui.addSelect(id, label, options, value)</code> 创建控件；用 <code>ui.on('click'|'change', id, handler)</code> 响应操作，事件参数包含控件值。</p>
              <p><code>ui.target(selector)</code> 查找预设区域 ID；<code>ui.styleTarget(id, style)</code> 只接受颜色、圆角、透明度、字号和字重；<code>ui.clearStyles()</code> 恢复插件改过的目标样式，<code>ui.clear()</code> 清空侧栏组件。</p>
              <pre class="cue-collage-script-example"></pre>
            </details>
            </div>
          </details>
          <div class="cue-collage-section cue-collage-wish-launch-section">
            <h4>5 · 许愿聊天与事项整理</h4>
            <p class="cue-collage-note">连接你配置的 Chat Completions API；逐句长按可复制、编辑、重说、多选，或提取为愿望 / 已完成事项。</p>
            <button class="menu_button" type="button" data-collage-action="openWishChat">打开许愿聊天页面</button>
          </div>
          <p class="cue-collage-status" data-collage="status" role="status">正在读取本设备的图源库…</p>
        </div>
      </div>`;
    return panel;
  }

  function bindPanel(panel) {
    displayTargetOptions();
    const settings = getSettings();
    const scriptInput = panel.querySelector('[data-collage="userScript"]');
    const sideSelect = panel.querySelector('[data-collage="sidebarSide"]');
    const widthInput = panel.querySelector('[data-collage="sidebarWidth"]');
    const widthOutput = panel.querySelector('[data-collage="sidebarWidthValue"]');
    const exampleNode = panel.querySelector('.cue-collage-script-example');
    if (scriptInput) scriptInput.value = settings.userScript;
    if (sideSelect) sideSelect.value = settings.sidebarSide;
    if (widthInput) widthInput.value = String(settings.sidebarWidth);
    if (widthOutput) widthOutput.textContent = `${settings.sidebarWidth} px`;
    if (exampleNode) exampleNode.textContent = SCRIPT_EXAMPLE;
    scriptInput?.addEventListener('input', (event) => {
      const stored = getSettings();
      stored.userScript = String(event.currentTarget.value).slice(0, MAX_USER_SCRIPT_LENGTH);
      saveSettings();
      setScriptStatus('脚本已保存；点击“运行 / 重启脚本”应用更改。');
    });
    sideSelect?.addEventListener('change', (event) => {
      const stored = getSettings();
      stored.sidebarSide = event.currentTarget.value === 'left' ? 'left' : 'right';
      saveSettings();
      sidebarRunner?.configure({ side: stored.sidebarSide, width: stored.sidebarWidth });
    });
    widthInput?.addEventListener('input', (event) => {
      const stored = getSettings();
      stored.sidebarWidth = Math.round(clamp(event.currentTarget.value, 240, 560, 340));
      if (widthOutput) widthOutput.textContent = `${stored.sidebarWidth} px`;
      sidebarRunner?.configure({ side: stored.sidebarSide, width: stored.sidebarWidth });
      saveSettings();
    });
    panel.querySelector('[data-collage-action="runScript"]').addEventListener('click', () => {
      const stored = getSettings();
      stored.userScript = String(scriptInput?.value || '').slice(0, MAX_USER_SCRIPT_LENGTH);
      saveSettings();
      if (!sidebarRunner) {
        setScriptStatus('脚本运行器尚未就绪，请重新打开插件面板。', true);
        return;
      }
      sidebarRunner.start(stored.userScript, { side: stored.sidebarSide, width: stored.sidebarWidth });
    });
    panel.querySelector('[data-collage-action="stopScript"]').addEventListener('click', () => {
      sidebarRunner?.stop('自定义侧栏与脚本已停止。');
    });
    panel.querySelector('[data-collage-action="loadScriptExample"]').addEventListener('click', () => {
      if (scriptInput) scriptInput.value = SCRIPT_EXAMPLE;
      const stored = getSettings();
      stored.userScript = SCRIPT_EXAMPLE;
      saveSettings();
      setScriptStatus('已载入示例脚本；运行前可按需修改。');
    });
    panel.querySelector('[data-collage-action="updateExtension"]').addEventListener('click', (event) => void updateInstalledExtension(event.currentTarget));
    panel.querySelector('[data-collage-action="openVisualEditor"]').addEventListener('click', () => {
      if (location.hash === '#cue-st-preview') {
        setScriptStatus('这里是工作台预览区里的酒馆页面，不再嵌套打开工作台；请回到主酒馆页面进入整站美化工作台。', true);
        return;
      }
      visualEditorUI?.open();
      panel.querySelector('.inline-drawer-toggle')?.click();
      const extensionsDrawer = document.querySelector('#extensions-settings-button');
      const extensionsContent = extensionsDrawer?.querySelector('.drawer-content');
      if (extensionsContent?.classList.contains('openDrawer')) {
        extensionsDrawer.querySelector('.drawer-toggle')?.click();
      }
    });
    panel.querySelector('[data-collage-action="openWishChat"]').addEventListener('click', () => wishChatUI?.open());
    panel.querySelector('[data-collage="targetSearch"]').addEventListener('input', (event) => {
      const selected = panel.querySelector('[data-collage="target"]').value;
      const search = event.currentTarget.value;
      const select = panel.querySelector('[data-collage="target"]');
      select.replaceChildren();
      displayTargetOptions(search);
      if (Array.from(select.options).some((option) => option.value === selected && !option.hidden)) select.value = selected;
      updateTargetInfo();
    });
    panel.querySelector('[data-collage="target"]').addEventListener('change', updateTargetInfo);
    panel.querySelector('[data-collage="fileInput"]').addEventListener('change', (event) => {
      void addLocalFiles(Array.from(event.currentTarget.files || []));
    });
    panel.querySelector('[data-collage-action="addPlacement"]').addEventListener('click', newPlacement);
    panel.querySelector('[data-collage-action="addRemote"]').addEventListener('click', () => void addRemoteSource());
    panel.querySelector('[data-collage="currentPlacement"]').addEventListener('change', (event) => setActivePlacement(event.currentTarget.value));
    panel.querySelector('[data-collage-action="moveMode"]').addEventListener('click', () => {
      if (!selectedPlacement()) {
        setStatus('先选择一张已放置的拼贴。', true);
        return;
      }
      moveMode = !moveMode;
      syncMoveButton();
      refreshOverlays();
      setStatus(moveMode ? '移动模式已开启：直接拖动当前拼贴；完成后再次点击即可退出。' : '移动模式已关闭。');
    });
    panel.querySelector('[data-collage-action="removePlacement"]').addEventListener('click', removePlacement);
    panel.querySelector('[data-collage-control="enabled"]').addEventListener('change', (event) => updatePlacement({ enabled: event.currentTarget.checked }));
    panel.querySelector('[data-collage-control="matchMode"]').addEventListener('change', (event) => updatePlacement({ matchMode: event.currentTarget.value === 'all' ? 'all' : 'first' }));
    for (const key of ['x', 'y', 'width', 'opacity', 'zIndex']) {
      const input = panel.querySelector(`[data-collage-control="${key}"]`);
      input.addEventListener('input', (event) => {
        const selected = selectedPlacement();
        if (!selected) return;
        const min = key === 'x' || key === 'y' ? -50 : key === 'width' ? 5 : key === 'zIndex' ? 1 : 0;
        const max = key === 'x' || key === 'y' ? 150 : key === 'width' ? 300 : key === 'zIndex' ? 1000 : 100;
        selected[key] = clamp(event.currentTarget.value, min, max, selected[key]);
        const output = panel.querySelector(`[data-collage-value="${key}"]`);
        if (output) output.textContent = key === 'opacity' || key === 'width' ? `${Math.round(selected[key])}%` : String(Math.round(selected[key]));
        scheduleRender();
      });
      input.addEventListener('change', saveSettings);
    }
    panel.addEventListener('click', (event) => {
      const selectButton = event.target.closest('[data-select-placement]');
      if (selectButton) {
        setActivePlacement(selectButton.dataset.selectPlacement);
        return;
      }
      const toggleButton = event.target.closest('[data-toggle-placement]');
      if (toggleButton) {
        const placement = getSettings().placements.find((item) => item.id === toggleButton.dataset.togglePlacement);
        if (placement) updatePlacement({ enabled: !placement.enabled }, placement.id);
        return;
      }
      const removeButton = event.target.closest('[data-remove-asset]');
      if (removeButton) void removeAsset(removeButton.dataset.removeAsset);
    });
    renderAssets();
    renderPlacementList();
    syncEditor();
    updateTargetInfo();
  }

  async function mountSettings() {
    const container = document.querySelector('#extensions_settings2') || document.querySelector('#extensions_settings');
    if (!container || document.getElementById(UI_ID)) return false;
    if (!context()) return false;
    uiRoot = makePanel();
    container.appendChild(uiRoot);
    sidebarRunner = createSidebarRunner({
      onStatus: (message, isError) => {
        setStatus(message, isError);
        setScriptStatus(message, isError);
      },
      onEmergencyStop: () => cleanup(),
    });
    wishChatUI = createWishChat({ getSettings, saveSettings });
    visualEditorUI = createVisualEditor({
      getSettings,
      saveSettings,
      getImageAssets: listEditorImages,
      addImageFromFile: addEditorLocalImage,
      addImageFromUrl: addEditorRemoteImage,
    });
    bindPanel(uiRoot);
    ensureOverlayRoot();
    observePage();
    getSettings();
    try {
      await loadAssets();
      setStatus(`本设备素材 ${assets.size} 张；预设位置 ${TARGETS.length} 个。`);
    } catch (error) {
      setStatus(error.message || '无法读取本地素材库。', true);
    }
    refreshOverlays();
    initialized = true;
    return true;
  }

  function tryMount() {
    if (disposed || initialized) return;
    if (document.body && (document.querySelector('#extensions_settings2') || document.querySelector('#extensions_settings')) && context()) {
      void mountSettings();
      if (bootstrapTimer !== null) {
        clearInterval(bootstrapTimer);
        bootstrapTimer = null;
      }
    }
  }

  function cleanup() {
    disposed = true;
    initialized = false;
    sidebarRunner?.stop('');
    sidebarRunner = null;
    wishChatUI?.destroy();
    wishChatUI = null;
    visualEditorUI?.destroy();
    visualEditorUI = null;
    if (bootstrapTimer !== null) clearInterval(bootstrapTimer);
    bootstrapTimer = null;
    if (renderTimer !== null) clearTimeout(renderTimer);
    renderTimer = null;
    if (targetInfoTimer !== null) clearTimeout(targetInfoTimer);
    targetInfoTimer = null;
    if (renderFrame !== null) cancelAnimationFrame(renderFrame);
    renderFrame = null;
    mutationObserver?.disconnect();
    mutationObserver = null;
    bootstrapObserver?.disconnect();
    bootstrapObserver = null;
    for (const remove of cleanupTasks.splice(0)) {
      try { remove(); } catch { /* Best-effort listener cleanup. */ }
    }
    if (dragState) dragState = null;
    overlayRoot?.remove();
    overlayRoot = null;
    uiRoot?.remove();
    uiRoot = null;
    for (const url of objectUrls.values()) URL.revokeObjectURL(url);
    objectUrls.clear();
    assets.clear();
    dbPromise = null;
  }

  try { globalThis[CLEANUP_KEY]?.(); } catch { /* Ignore stale extension instances. */ }
  globalThis[CLEANUP_KEY] = cleanup;

  if (document.documentElement) {
    bootstrapObserver = new MutationObserver(tryMount);
    bootstrapObserver.observe(document.documentElement, { childList: true, subtree: true });
  }
  bootstrapTimer = setInterval(tryMount, 600);
  tryMount();
})();
