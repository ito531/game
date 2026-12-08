(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const screens = ['title', 'settings', 'game'];
  const story = [
    '人が降ってきた。',
    '踊り場で倒れる彼女の頭からは鮮血が流れ、ゆっくりと赤が広がっていく。',
    '彼女の口元と指先が僅かに動いていて、まだ息があることが確認できた。'
  ];
  const initial = { dialogueVisible: true, characterName: '', message: story[0], visibleCharacters: 0, storyIndex: 0 };
  let state = { ...initial }, delay = 35, timer, previewTimer;
  const storageKey = 'novel-game-save-v1';
  function showScreen(id) { screens.forEach(name => { $(name).hidden = name !== id; }); }
  function render() { $('dialogue').hidden = !state.dialogueVisible; $('show-dialogue').hidden = state.dialogueVisible; $('character').textContent = state.characterName; $('character').hidden = !state.characterName; $('message').textContent = state.message.slice(0, state.visibleCharacters); $('message').style.fontSize = `${$('font-size').value}px`; }
  function animate() { clearInterval(timer); render(); if (delay === 10) { finish(); return; } if (state.visibleCharacters < state.message.length) timer = setInterval(() => { state.visibleCharacters = Math.min(state.visibleCharacters + 1, state.message.length); render(); if (state.visibleCharacters >= state.message.length) clearInterval(timer); }, delay); }
  function finish() { clearInterval(timer); state.visibleCharacters = state.message.length; render(); }
  function modal(title, content, confirmAction) { $('modal-title').textContent = title; $('modal-body').textContent = content; $('modal-cancel').hidden = !confirmAction; $('modal-close').textContent = confirmAction ? 'はい' : '閉じる'; $('modal-close').onclick = () => { $('modal').close(); if (confirmAction) confirmAction(); }; if (!$('modal').open) $('modal').showModal(); }
  $('modal-cancel').onclick = () => $('modal').close();
  $('modal').addEventListener('click', e => { if (e.target === $('modal')) $('modal').close(); });
  function save() { try { localStorage.setItem(storageKey, JSON.stringify(state)); modal('セーブ', 'セーブしました。'); } catch { modal('セーブ', 'セーブに失敗しました。ブラウザの保存設定を確認してください。'); } }
  function load() { try { const raw = localStorage.getItem(storageKey); if (!raw) { modal('ロード', 'セーブデータがありません。'); return false; } const data = JSON.parse(raw); if (typeof data.dialogueVisible !== 'boolean' || typeof data.characterName !== 'string' || typeof data.message !== 'string' || !Number.isInteger(data.visibleCharacters) || data.visibleCharacters < 0 || data.visibleCharacters > data.message.length || (data.storyIndex !== undefined && (!Number.isInteger(data.storyIndex) || data.storyIndex < 0 || data.storyIndex >= story.length || data.message !== story[data.storyIndex]))) throw new Error('invalid save'); state = data; showScreen('game'); animate(); modal('ロード', 'ロードしました。'); return true; } catch { modal('ロード', 'ロードに失敗しました。セーブデータを確認してください。'); return false; } }
  function preview() { clearInterval(previewTimer); const text = 'この文章で文字サイズと文字送り速度を確認できます。'; let count = 0; $('preview').style.fontSize = `${$('font-size').value}px`; $('preview').textContent = ''; if (delay === 10) { $('preview').textContent = text; return; } previewTimer = setInterval(() => { $('preview').textContent = text.slice(0, ++count); if (count >= text.length) clearInterval(previewTimer); }, delay); }
  function settingsChanged() { delay = 160 - Number($('speed').value); $('font-value').textContent = `${$('font-size').value} px`; $('speed-value').textContent = delay === 10 ? '即時' : `${delay} ms/文字`; $('volume-value').textContent = `${$('volume').value}%`; render(); preview(); }
  ['font-size', 'speed', 'volume'].forEach(id => $(id).addEventListener('input', settingsChanged));
  document.querySelectorAll('[data-adjust]').forEach(button => button.addEventListener('click', () => { const input = $(button.dataset.adjust); input.value = Math.max(Number(input.min), Math.min(Number(input.max), Number(input.value) + Number(button.dataset.step))); settingsChanged(); }));
  $('start').onclick = () => { state = { ...initial }; showScreen('game'); animate(); };
  $('title-load').onclick = load; $('load').onclick = load; $('save').onclick = save;
  $('open-settings').onclick = () => { showScreen('settings'); settingsChanged(); };
  $('close-game').onclick = () => { window.close(); modal('閉じる', 'ブラウザのタブを閉じて終了してください。'); };
  $('settings-back').onclick = () => { clearInterval(previewTimer); showScreen('title'); };
  $('items').onclick = () => modal('ITEMS', 'アイテムはありません。');
  $('backlog').onclick = () => modal('バックログ', state.storyIndex === undefined ? `${state.characterName}　${state.message}` : story.slice(0, state.storyIndex + 1).join('\n\n'));
  $('return-title').onclick = () => modal('タイトルへ戻る', 'タイトルに戻りますか？', () => { clearInterval(timer); showScreen('title'); });
  $('show-dialogue').onclick = () => { state.dialogueVisible = true; render(); };
  $('game').addEventListener('click', e => { if (e.target.closest('button') || !state.dialogueVisible) return; if (state.visibleCharacters < state.message.length) { finish(); return; } if (state.storyIndex !== undefined && state.storyIndex < story.length - 1) { state.storyIndex++; state.message = story[state.storyIndex]; state.visibleCharacters = 0; animate(); } });
  document.addEventListener('keydown', e => { if ($('game').hidden || e.ctrlKey || e.altKey || e.metaKey) return; if ($('modal').open) { if (e.key.toLowerCase() === 'i' && $('modal-title').textContent === 'ITEMS') $('modal').close(); return; } if (e.key.toLowerCase() === 'h') { state.dialogueVisible = !state.dialogueVisible; render(); } else if (e.key.toLowerCase() === 'i') $('items').click(); else if (e.key === 'F5') { e.preventDefault(); save(); } else if (e.key === 'F9') { e.preventDefault(); load(); } });
  settingsChanged();
})();
