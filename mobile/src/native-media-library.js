/* Android-only media gallery. Website assets are bundled read-only; personal media stays in app-private IndexedDB. */
export function installNativeMediaLibrary() {
  if (!window.BA_NATIVE?.isNative || window.__BA_MEDIA_INSTALLED__) return false;
  window.__BA_MEDIA_INSTALLED__ = true;
  const DB_NAME = 'WonderMediaVault', STORE = 'personal-media', MAX_FILE_BYTES = 100 * 1024 * 1024;
  let dbPromise, manifestPromise, activeTab = 'website', searchTerm = '';
  const objectUrls = new Set();
  const openDb = () => {
    if (dbPromise) return dbPromise;
    dbPromise = new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, 1);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE)) {
          const store = db.createObjectStore(STORE, { keyPath: 'id' });
          store.createIndex('createdAt', 'createdAt');
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error || new Error('Could not open your media vault.'));
    });
    return dbPromise;
  };
  const transaction = async (mode, action) => {
    const db = await openDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, mode), store = tx.objectStore(STORE);
      let request;
      try { request = action(store); } catch (error) { reject(error); return; }
      tx.oncomplete = () => resolve(request?.result);
      tx.onerror = () => reject(tx.error || new Error('Media vault operation failed.'));
      tx.onabort = () => reject(tx.error || new Error('Media vault operation was cancelled.'));
    });
  };
  const listPersonal = async () => {
    const db = await openDb();
    return new Promise((resolve, reject) => {
      const request = db.transaction(STORE, 'readonly').objectStore(STORE).getAll();
      request.onsuccess = () => resolve((request.result || []).sort((a,b) => b.createdAt - a.createdAt));
      request.onerror = () => reject(request.error);
    });
  };
  const loadManifest = () => {
    if (!manifestPromise) manifestPromise = fetch('native-media-manifest.json').then(r => r.ok ? r.json() : []).catch(() => []);
    return manifestPromise;
  };
  const formatSize = bytes => bytes < 1048576 ? Math.round(bytes / 1024) + ' KB' : (bytes / 1048576).toFixed(1) + ' MB';
  const root = document.createElement('section');
  root.id = 'ba-native-media';
  root.setAttribute('aria-label', 'Wonder AI media gallery');
  root.innerHTML = '<div class="ba-media-panel"><header><div><small>BARANGEL · WONDER AI</small><h2>Media & My Gallery</h2><p>Website visuals, learning media and your own images and videos.</p></div><button type="button" data-media-close aria-label="Close gallery">✕</button></header><div class="ba-media-tabs"><button data-media-tab="website" class="active">Website media</button><button data-media-tab="personal">My images & videos</button></div><div class="ba-media-tools"><input type="search" data-media-search placeholder="Search media..." aria-label="Search media"><label class="ba-media-add">＋ Add from phone<input type="file" data-media-files accept="image/*,video/*" multiple hidden></label></div><p class="ba-media-note" data-media-note>Website media included in this app build.</p><div class="ba-media-grid" data-media-grid></div><footer><button type="button" data-media-open-hub>Open Learning Media</button><span>Personal media is stored on this device in the app's private media vault.</span></footer></div>';
  const style = document.createElement('style');
  style.textContent = [
    '#ba-native-media{position:fixed;inset:0;z-index:2147483100;display:none;background:rgba(3,9,18,.88);backdrop-filter:blur(14px);padding:env(safe-area-inset-top) 10px env(safe-area-inset-bottom);overflow:auto}',
    '#ba-native-media.open{display:block}#ba-native-media .ba-media-panel{max-width:900px;min-height:100%;margin:0 auto;padding:14px 4px 24px;color:#f4f0e6;font-family:Manrope,system-ui,sans-serif}',
    '#ba-native-media header{display:flex;justify-content:space-between;gap:12px;align-items:flex-start;padding:10px 4px 15px}#ba-native-media header small{color:#e5c477;font-size:9px;letter-spacing:.17em;font-weight:800}',
    '#ba-native-media h2{font-size:23px;margin:5px 0;color:#f4d995}#ba-native-media header p,#ba-native-media .ba-media-note{font-size:11px;line-height:1.5;color:#aebed0;margin:4px 0}',
    '#ba-native-media button,#ba-native-media .ba-media-add{border:1px solid rgba(229,196,119,.35);border-radius:11px;padding:9px 11px;background:#132b43;color:#f3d995;font-weight:700;font-size:11px}',
    '#ba-native-media .ba-media-tabs{display:flex;gap:7px;margin:8px 0 12px}#ba-native-media .ba-media-tabs button.active{background:#e5c477;color:#102033}',
    '#ba-native-media .ba-media-tools{display:flex;gap:8px;align-items:center;margin-bottom:10px}#ba-native-media input[type=search]{min-width:0;flex:1;background:#0b1b2c;border:1px solid #29425a;border-radius:11px;padding:11px;color:#f4f0e6;font-size:12px}',
    '#ba-native-media .ba-media-add{display:inline-flex;align-items:center;white-space:nowrap;cursor:pointer}#ba-native-media .ba-media-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px;margin-top:12px}',
    '#ba-native-media .ba-media-item{min-width:0;overflow:hidden;border:1px solid #29425a;border-radius:14px;background:#10243a}#ba-native-media .ba-media-item img,#ba-native-media .ba-media-item video{width:100%;height:135px;object-fit:cover;display:block;background:#071322}',
    '#ba-native-media .ba-media-meta{padding:8px}#ba-native-media .ba-media-meta b{display:block;font-size:10px;overflow-wrap:anywhere;color:#f4f0e6}#ba-native-media .ba-media-meta small{display:block;font-size:9px;color:#aebed0;margin-top:4px}#ba-native-media .ba-media-meta button{margin-top:7px;padding:6px 8px;font-size:9px}',
    '#ba-native-media .ba-media-empty{grid-column:1/-1;text-align:center;border:1px dashed #456078;border-radius:14px;padding:24px 14px;color:#b8c6d5;font-size:12px;line-height:1.6}',
    '#ba-native-media footer{display:flex;gap:12px;align-items:center;justify-content:space-between;margin-top:16px}#ba-native-media footer span{font-size:9px;color:#8799ac;max-width:60%}',
    '@media(min-width:600px){#ba-native-media .ba-media-grid{grid-template-columns:repeat(4,minmax(0,1fr))}#ba-native-media .ba-media-item img,#ba-native-media .ba-media-item video{height:165px}}'
  ].join('');
  document.head.appendChild(style); document.body.appendChild(root);
  const grid = root.querySelector('[data-media-grid]'), note = root.querySelector('[data-media-note]'), search = root.querySelector('[data-media-search]');
  const revokeUrls = () => { objectUrls.forEach(url => URL.revokeObjectURL(url)); objectUrls.clear(); };
  const empty = message => { grid.innerHTML = ''; const box = document.createElement('div'); box.className = 'ba-media-empty'; box.textContent = message; grid.appendChild(box); };
  const makeCard = (src, title, subtitle, video, removeId) => {
    const card = document.createElement('article'); card.className = 'ba-media-item';
    const media = document.createElement(video ? 'video' : 'img'); media.src = src;
    if (video) { media.controls = true; media.preload = 'metadata'; } else { media.loading = 'lazy'; media.alt = title; }
    const meta = document.createElement('div'); meta.className = 'ba-media-meta';
    const b = document.createElement('b'); b.textContent = title;
    const small = document.createElement('small'); small.textContent = subtitle;
    meta.append(b, small);
    if (removeId) {
      const remove = document.createElement('button'); remove.type = 'button'; remove.textContent = 'Remove from my gallery';
      remove.addEventListener('click', async () => {
        if (!window.confirm('Remove this item from your Wonder AI gallery?')) return;
        await transaction('readwrite', store => store.delete(removeId)); await render();
      });
      meta.appendChild(remove);
    }
    card.append(media, meta); grid.appendChild(card);
  };
  const renderWebsite = async () => {
    revokeUrls();
    const items = await loadManifest(), filtered = items.filter(item => (item.name + ' ' + item.path).toLowerCase().includes(searchTerm));
    note.textContent = 'Bundled website images and video files. These are read-only copies in the Android app; the production website is not modified.';
    if (!filtered.length) { empty('No bundled media found. Open Learning Media for online demonstrations and channels.'); return; }
    grid.innerHTML = '';
    filtered.slice(0, 240).forEach(item => makeCard(item.path.split('/').map(encodeURIComponent).join('/'), item.name, formatSize(item.bytes), item.type === 'video', null));
  };
  const renderPersonal = async () => {
    revokeUrls();
    const items = await listPersonal(), filtered = items.filter(item => (item.name + ' ' + item.type).toLowerCase().includes(searchTerm));
    note.textContent = 'Your imported images and videos are stored locally in this app on this device. They are not uploaded to the website or shared automatically.';
    if (!filtered.length) { empty('Your gallery is ready. Choose “Add from phone” to import photos or videos from your device.'); return; }
    grid.innerHTML = '';
    filtered.forEach(item => { const url = URL.createObjectURL(item.blob); objectUrls.add(url); makeCard(url, item.name, formatSize(item.bytes) + ' · ' + new Date(item.createdAt).toLocaleDateString(), item.type.startsWith('video/'), item.id); });
  };
  const render = async () => { try { if (activeTab === 'website') await renderWebsite(); else await renderPersonal(); } catch (error) { empty(error.message || 'Could not load the media gallery.'); } };
  const open = () => { root.classList.add('open'); searchTerm = ''; search.value = ''; render(); };
  const close = () => { root.classList.remove('open'); revokeUrls(); };
  root.querySelector('[data-media-close]').addEventListener('click', close);
  root.querySelectorAll('[data-media-tab]').forEach(button => button.addEventListener('click', () => {
    activeTab = button.dataset.mediaTab;
    root.querySelectorAll('[data-media-tab]').forEach(tab => tab.classList.toggle('active', tab === button));
    render();
  }));
  search.addEventListener('input', () => { searchTerm = search.value.trim().toLowerCase(); render(); });
  root.querySelector('[data-media-files]').addEventListener('change', async event => {
    const files = Array.from(event.target.files || []); event.target.value = '';
    if (!files.length) return;
    activeTab = 'personal'; root.querySelectorAll('[data-media-tab]').forEach(tab => tab.classList.toggle('active', tab.dataset.mediaTab === activeTab));
    const storage = await navigator.storage?.estimate?.();
    let available = storage?.quota && storage?.usage != null ? storage.quota - storage.usage : Infinity, added = 0;
    for (const file of files) {
      if (!file.type.startsWith('image/') && !file.type.startsWith('video/')) continue;
      if (file.size > MAX_FILE_BYTES) { window.BW?.toast?.(file.name + ' is over the 100 MB per-file limit.'); continue; }
      if (file.size > available) { window.BW?.toast?.('Not enough app storage for ' + file.name + '.'); continue; }
      try {
        const id = crypto.randomUUID ? crypto.randomUUID() : Date.now() + '-' + Math.random().toString(16).slice(2);
        await transaction('readwrite', store => store.put({ id, name:file.name, type:file.type, bytes:file.size, createdAt:Date.now(), blob:file }));
        available -= file.size; added++;
      } catch (error) { window.BW?.toast?.('Could not add ' + file.name + ': ' + (error.message || 'storage error')); }
    }
    if (navigator.storage?.persist) await navigator.storage.persist().catch(() => false);
    window.BW?.toast?.(added ? added + ' media file(s) added to your gallery.' : 'No files were added.');
    await render();
  });
  root.querySelector('[data-media-open-hub]').addEventListener('click', () => { close(); if (document.getElementById('v-mediahub')) window.BW?.go?.('mediahub'); });
  document.addEventListener('keydown', event => { if (event.key === 'Escape' && root.classList.contains('open')) close(); });
  window.BA_MEDIA = { open, close, refresh: render };
  return true;
}
