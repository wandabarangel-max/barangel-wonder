/* barAngel Wonder AI - core helpers (shared by every page) */
(function () {
  const BW = (window.BW = window.BW || {});

  /* ---------- tiny helpers ---------- */
  BW.$ = (s, r = document) => r.querySelector(s);
  BW.$$ = (s, r = document) => [...r.querySelectorAll(s)];
  BW.uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  BW.esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  BW.time = ts => new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  BW.sleep = ms => new Promise(r => setTimeout(r, ms));
  BW.toast = (m, ms = 2600) => {
    let t = BW.$('#toast');
    if (!t) { t = document.createElement('div'); t.id = 'toast'; document.body.appendChild(t); }
    t.textContent = m; t.classList.add('on'); clearTimeout(t._t);
    t._t = setTimeout(() => t.classList.remove('on'), ms);
  };

  /* ---------- icons (24px stroke set) ---------- */
  const IC = {
    home: '<path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
    spark: '<path d="M12 2l2.4 7.6L22 12l-7.6 2.4L12 22l-2.4-7.6L2 12l7.6-2.4z"/>',
    image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 17l-5-5-9 8"/>',
    cap: '<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11.5V16c0 1.5 3 3 6 3s6-1.5 6-3v-4.5"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>',
    more: '<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>',
    send: '<path d="M22 2L11 13"/><path d="M22 2l-7 20-4-9-9-4z"/>',
    mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
    clip: '<path d="M21 11l-9 9a5 5 0 0 1-7-7l9-9a3.5 3.5 0 0 1 5 5l-9 9a2 2 0 0 1-3-3l8-8"/>',
    camera: '<path d="M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="14" r="3.5"/>',
    play: '<path d="M7 4l13 8-13 8z"/>',
    download: '<path d="M12 3v12M7 11l5 5 5-5M4 21h16"/>',
    x: '<path d="M5 5l14 14M19 5L5 19"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    film: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 4v16M17 4v16M3 9h4M3 15h4M17 9h4M17 15h4"/>',
    heart: '<path d="M12 21s-8-5.3-8-11a4.5 4.5 0 0 1 8-2.7A4.5 4.5 0 0 1 20 10c0 5.7-8 11-8 11z"/>',
    share: '<circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="M8.2 10.8l7.6-3.6M8.2 13.2l7.6 3.6"/>',
    book: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M8 7h7"/>',
    cross: '<path d="M12 3v18M6 9h12"/>',
    coin: '<circle cx="12" cy="12" r="9"/><path d="M12 7v10M9.5 9.5c0-1 1-1.5 2.5-1.5s2.5.7 2.5 1.8-1 1.5-2.5 1.7-2.5.8-2.5 1.8 1 1.7 2.5 1.7 2.5-.5 2.5-1.5"/>',
    bolt: '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2 20c0-3.5 3-6 7-6s7 2.5 7 6M17 5a3.5 3.5 0 0 1 0 7M22 20c0-2.6-1.6-4.5-4-5.4"/>',
    link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    speaker: '<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>',
    trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
    check: '<path d="M5 12l5 5 9-10"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>',
    robot: '<rect x="5" y="8" width="14" height="11" rx="3"/><path d="M12 4v4M9 13h.01M15 13h.01M3 13v2M21 13v2"/>',
    tower: '<path d="M4 21V9l8-6 8 6v12M9 21v-6h6v6"/>',
    leaf: '<path d="M5 19c0-9 5-14 15-14 0 10-5 15-14 15zM5 19l8-8"/>',
    settings: '<circle cx="12" cy="12" r="3.5"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>',
    wrench: '<path d="M14 6a4 4 0 0 0 5 5l-9 9-4-4 9-9z"/>',
    compass: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
  };
  BW.icon = (n, s = 22) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[n] || ''}</svg>`;
  BW.paintIcons = (root = document) => BW.$$('[data-i]', root).forEach(e => { e.innerHTML = BW.icon(e.dataset.i, +e.dataset.s || 22); });

  /* ---------- backend + api ---------- */
  // Multiple backend URLs provide host-level failover (e.g. Render + Ubuntu Docker).
  BW.backends = () => {
    const saved = localStorage.getItem('bw_backends') || localStorage.getItem('bw_backend') || '';
    const preferred = saved ? saved.split(String.fromCharCode(10)).flatMap(x => x.split(/[;,]+/)) : [];
    const defaults = window.BW_BACKENDS || [window.BW_BACKEND || ''];
    // Keep configured defaults first so Vercel remains primary on GitHub Pages
    // and the same-origin Vercel deployment; append user-saved hosts as fallbacks.
    return [...new Set([...defaults, ...preferred].map(x => {
      let value = String(x || '').trim();
      while (value.endsWith('/')) value = value.slice(0, -1);
      try { const u = new URL(value); return (u.protocol === 'https:' || u.protocol === 'http:') ? value : ''; }
      catch (_) { return ''; }
    }).filter(Boolean))];
  };
  BW.backend = () => BW.backends()[0] || '';
  BW.adminToken = () => sessionStorage.getItem('bw_admin') || '';
  BW.api = async (path, opt = {}) => {
    const directChat = /^\/api\/chat(?:\/stream)?$/.test(path);
    const bases = directChat && window.BW_CLOUD_API ? [...new Set([...BW.backends(), window.BW_CLOUD_API])] : BW.backends();
    if (!bases.length) throw new Error('NO_BACKEND');
    const tok = BW.adminToken();
    let body;
    if (opt.form) body = opt.form;
    else if (opt.body !== undefined) body = JSON.stringify(opt.body);
    let last;
    for (const base of bases) {
      const headers = {};
      if (tok) headers.Authorization = 'Bearer ' + tok;
      if (body && !opt.form) headers['Content-Type'] = 'application/json';
      const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), opt.timeout || 150000);
      try {
        const res = await fetch(base + path, { method: opt.method || (body ? 'POST' : 'GET'), headers, body, signal: ctl.signal });
        clearTimeout(timer);
        let j = null; try { j = await res.json(); } catch (_) {}
        if (!res.ok || (j && j.ok === false)) throw new Error((j && j.error) || 'Server error ' + res.status);
        return j;
      } catch (e) { clearTimeout(timer); last = e; }
    }
    if (last && last.name === 'AbortError') throw new Error('The backend timed out. A free host may be waking up; retry in 30–60 seconds. If this keeps happening, test the backend in More → Connect.');
    throw new Error('Backend request failed: ' + (last && last.message ? last.message : 'network or CORS error') + '. Open More → Connect → Test connection for details.');
  };

  // Consume server-sent chat events; try the next backend if connection fails before tokens arrive.
  BW.apiStream = async (path, opt = {}, onEvent = () => {}) => {
    const directChat = /^\/api\/chat(?:\/stream)?$/.test(path);
    const bases = directChat && window.BW_CLOUD_API ? [...new Set([...BW.backends(), window.BW_CLOUD_API])] : BW.backends();
    if (!bases.length) throw new Error('NO_BACKEND');
    const tok = BW.adminToken();
    let last;
    for (const base of bases) {
      const headers = { 'Content-Type': 'application/json' };
      if (tok) headers.Authorization = 'Bearer ' + tok;
      const ctl = new AbortController();
      const timer = setTimeout(() => ctl.abort(), opt.timeout || 180000);
      let received = false;
      try {
        const res = await fetch(base + path, {
          method: 'POST', headers, body: JSON.stringify(opt.body || {}), signal: ctl.signal
        });
        if (!res.ok) {
          let j = null; try { j = await res.json(); } catch (_) {}
          throw new Error((j && j.error) || 'Server error ' + res.status);
        }
        if (!res.body) throw new Error('This browser does not support streaming responses.');
        const reader = res.body.getReader(), decoder = new TextDecoder();
        let buffer = '';
        const dispatch = frame => {
          const data = frame.split('\n').filter(line => line.startsWith('data:'))
            .map(line => line.slice(5).trim()).join('\n');
          if (!data) return;
          try {
            const event = JSON.parse(data);
            if (event.type === 'error' && !received) throw new Error(event.error || 'Backend provider chain failed.');
            if (event.type === 'delta') received = true;
            onEvent(event);
          } catch (e) { if (!(e instanceof SyntaxError)) throw e; }
        };
        while (true) {
          const part = await reader.read();
          buffer += decoder.decode(part.value || new Uint8Array(), { stream: !part.done });
          buffer = buffer.replace(/\r\n/g, '\n');
          let cut;
          while ((cut = buffer.indexOf('\n\n')) !== -1) {
            dispatch(buffer.slice(0, cut)); buffer = buffer.slice(cut + 2);
          }
          if (part.done) break;
        }
        if (buffer.trim()) dispatch(buffer);
        clearTimeout(timer);
        return;
      } catch (e) {
        clearTimeout(timer);
        last = e;
        if (received) throw e; // Never replay a partially delivered answer on another backend.
      }
    }
    if (last && last.name === 'AbortError') throw new Error('The AI backend timed out before replying. A free host may be waking up; retry in 30–60 seconds.');
    throw new Error('AI backend failed before the first token: ' + (last && last.message ? last.message : 'network or CORS error') + '. Open More → Connect → Test AI.');
  };
  // Pin stateful workflows (video jobs) to the host that created them. In-memory
  // job IDs are not portable across independent backend deployments.
  BW.apiAt = async (base, path, opt = {}) => {
    if (!base) throw new Error('No backend selected for this operation.');
    const tok = BW.adminToken();
    const body = opt.form || (opt.body !== undefined ? JSON.stringify(opt.body) : undefined);
    const headers = {};
    if (tok) headers.Authorization = 'Bearer ' + tok;
    if (body && !opt.form) headers['Content-Type'] = 'application/json';
    const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), opt.timeout || 150000);
    try {
      const res = await fetch(base + path, { method: opt.method || (body ? 'POST' : 'GET'), headers, body, signal: ctl.signal });
      let data = null; try { data = await res.json(); } catch (_) {}
      if (!res.ok || (data && data.ok === false)) {
        const error = new Error((data && data.error) || 'The selected service could not complete the request.');
        error.status = res.status; throw error;
      }
      return data;
    } catch (e) {
      if (e.name === 'AbortError') throw new Error('The selected backend timed out. Its job may still be running; retry the status check shortly.');
      throw e;
    } finally { clearTimeout(timer); }
  };

  BW.apiBlob = async url => {
    let last;
    for (const base of BW.backends()) {
      try {
        const r = await fetch(base + '/api/media?url=' + encodeURIComponent(url), { headers: BW.adminToken() ? { Authorization: 'Bearer ' + BW.adminToken() } : {} });
        if (!r.ok) throw new Error('Could not download the generated file.');
        return await r.blob();
      } catch (e) { last = e; }
    }
    throw last || new Error('No backend is configured.');
  };
  BW.explain = e => e.message === 'NO_BACKEND'
    ? 'The AI engine is not connected yet. Open More > Connect and paste your backend address (see README step 3).'
    : e.message;

  /* ---------- data + images ---------- */
  BW.cache = {};
  // Website content is local-first and self-contained. No remote API or database
  // is consulted to display a page; remote services are reserved for explicit features.
  BW.cache = BW.cache || Object.create(null);
  BW.data = async (name, def) => {
    if (Object.prototype.hasOwnProperty.call(BW.cache, name)) return BW.cache[name];
    let value = def;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 2500);
    try {
      let response = await fetch(new URL('data/' + encodeURIComponent(name) + '.json', document.baseURI), {
        signal: controller.signal,
        cache: 'force-cache'
      });
      if (!response.ok) response = await fetch(new URL(encodeURIComponent(name) + '.json', document.baseURI), {
        signal: controller.signal,
        cache: 'force-cache'
      });
      if (response.ok) value = await response.json();
    } catch (_) {
      // A bundled default keeps the page usable offline or if a catalogue file is absent.
    } finally {
      clearTimeout(timeout);
    }
    BW.cache[name] = value;
    return value;
  };
  // Canonical image catalogue. Keep this synchronous because BW.img/BW.slot are
  // used while page templates are rendered; the catalogue is mirrored from data/images.json.
  // Every slot resolves to a known asset and BW.img supplies a visible fallback on load failure.
  BW.images = {
    'hero-tech': 'hero-tech.jpg',
    'home-hero': 'supercar-metropolis-39883511352cdb34.webp',
    'wonder-ai': 'wonder-ai.jpg',
    'barangel-lab': 'barangel-lab.jpg',
    'afro-supercar': 'afro-supercar.jpg',
    'tech-ai': 'tech-ai.jpg',
    'tech-automotive': 'afro-supercar.jpg',
    'tech-founder': 'hero-tech.jpg',
    'tech-agriculture': 'barangel-lab.jpg',
    'tech-workshop': 'barangel-lab.jpg',
    'tech-mechanical': 'tech-automotive.jpg',
    'tech-agri': 'barangel-lab.jpg',
    'tech-energy': 'barangel-lab.jpg',
    'tech-robotics': 'tech-ai.jpg',
    'tech-electrical': 'tech-ai.jpg',
    'tech-water': 'barangel-lab.jpg',
    'tech-materials': 'barangel-lab.jpg',
    'tech-construction': 'supercar-metropolis-39883511352cdb34.webp',
    'tech-consumer': 'tech-automotive.jpg',
    'afro-spaceship': 'hero-tech.jpg',
    'golden-city': 'supercar-metropolis-39883511352cdb34.webp',
    'energy-city': 'tech-ai.jpg',
    'shamayim': 'wonder-ai.jpg',
    'vertical-farm': 'barangel-lab.jpg'
  };
  BW.ph = (label = 'barAngel') => 'data:image/svg+xml;utf8,' + encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 450"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1c0530"/><stop offset="1" stop-color="#000"/></linearGradient></defs><rect width="800" height="450" fill="url(#g)"/><path d="M400 120l24 62 62 24-62 24-24 62-24-62-62-24 62-24z" fill="none" stroke="#FFD700" stroke-width="3" opacity=".7"/><text x="400" y="360" text-anchor="middle" font-family="Georgia,serif" font-size="30" fill="#FFD700" opacity=".85">${String(label).replace(/[<&>]/g, '')}</text></svg>`);
  BW.slot = s => { const key = String(s || '').trim(); return BW.images[key] || (key.includes('.') ? key : `${key}.jpg`); };
  // Keep image slots stable: a transient/missing asset must never collapse the hero or card layout.
  // The hero is eagerly loaded and receives a branded SVG fallback instead of being removed.
  BW.img = (slot, label, cls = '') => {
    const alt = BW.esc(label || slot);
    const fallback = BW.esc(BW.ph(label || slot));
    const isHero = String(cls).includes('hero-img');
    const loading = isHero ? 'eager' : 'lazy';
    const priority = isHero ? ' fetchpriority="high"' : '';
    return `<img class="${BW.esc(cls)}" loading="${loading}"${priority} decoding="async" alt="${alt}" src="${BW.esc(BW.slot(slot))}" onerror="if(!this.dataset.fallback){this.dataset.fallback='1';this.src='${fallback}';this.classList.add('image-fallback')}">`;
  };

  /* ---------- IndexedDB (chats, media, gallery, cards, agents ...) ---------- */
  const STORES = ['messages', 'media', 'gallery', 'flash', 'cards', 'agents', 'bots', 'projects'];
  let dbp;
  const open = () => dbp || (dbp = new Promise((res, rej) => {
    const r = indexedDB.open('barangel-wonder', 2);
    r.onupgradeneeded = () => { const d = r.result; STORES.forEach(s => { if (!d.objectStoreNames.contains(s)) d.createObjectStore(s, { keyPath: 'id' }); }); };
    r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
  }));
  const tx = async (s, mode, fn) => {
    const d = await open();
    return new Promise((res, rej) => {
      const t = d.transaction(s, mode), rq = fn(t.objectStore(s));
      t.oncomplete = () => res(rq && rq.result); t.onerror = () => rej(t.error); t.onabort = () => rej(t.error);
    });
  };
  BW.db = {
    put: (s, v) => tx(s, 'readwrite', st => st.put(v)),
    get: (s, k) => tx(s, 'readonly', st => st.get(k)),
    all: s => tx(s, 'readonly', st => st.getAll()),
    del: (s, k) => tx(s, 'readwrite', st => st.delete(k)),
  };

  /* ---------- media helpers ---------- */
  BW.saveMedia = async blob => { const id = BW.uid(); await BW.db.put('media', { id, blob, type: blob.type, ts: Date.now() }); return id; };
  const urls = {};
  BW.mediaUrl = async id => {
    if (urls[id]) return urls[id];
    const r = await BW.db.get('media', id).catch(() => null);
    return r ? (urls[id] = URL.createObjectURL(r.blob)) : BW.ph('missing');
  };
  BW.mediaBlob = async id => { const r = await BW.db.get('media', id); return r && r.blob; };
  BW.blobToDataURL = b => new Promise((res, rej) => { const f = new FileReader(); f.onload = () => res(f.result); f.onerror = rej; f.readAsDataURL(b); });
  BW.b64ToBlob = (b64, mime) => { const bin = atob(b64), a = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i); return new Blob([a], { type: mime || 'image/jpeg' }); };
  BW.shrink = async (blob, max = 1280, q = 0.85) => {
    try {
      const bm = await createImageBitmap(blob), s = Math.min(1, max / Math.max(bm.width, bm.height));
      const c = document.createElement('canvas'); c.width = Math.round(bm.width * s); c.height = Math.round(bm.height * s);
      c.getContext('2d').drawImage(bm, 0, 0, c.width, c.height);
      return await new Promise(r => c.toBlob(r, 'image/jpeg', q));
    } catch (e) { return blob; }
  };
  BW.videoFrame = file => new Promise((res, rej) => {
    const v = document.createElement('video'), u = URL.createObjectURL(file);
    v.muted = true; v.playsInline = true; v.preload = 'auto'; v.src = u;
    v.onloadeddata = () => { v.currentTime = Math.min(1, (v.duration || 2) / 2); };
    v.onseeked = () => {
      const c = document.createElement('canvas'), s = Math.min(1, 1024 / Math.max(v.videoWidth, v.videoHeight));
      c.width = v.videoWidth * s; c.height = v.videoHeight * s; c.getContext('2d').drawImage(v, 0, 0, c.width, c.height);
      URL.revokeObjectURL(u); res(c.toDataURL('image/jpeg', .85));
    };
    v.onerror = () => rej(new Error('video')); setTimeout(() => rej(new Error('timeout')), 9000);
  });
  BW.download = (blob, name) => { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 800); };
  BW.ext = b => ({ 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'video/mp4': 'mp4', 'video/webm': 'webm', 'audio/webm': 'webm', 'audio/mp4': 'm4a' }[b.type] || 'bin');
  BW.parseJSON = txt => {
    txt = String(txt).replace(/```json|```/g, '');
    const a = txt.search(/[\[{]/), b = Math.max(txt.lastIndexOf('}'), txt.lastIndexOf(']'));
    if (a < 0 || b < a) throw new Error('The AI did not return a usable list. Try again.');
    return JSON.parse(txt.slice(a, b + 1));
  };

  /* ---------- sheets (bottom modals) ---------- */
  BW.sheet = (html, opt = {}) => {
    BW.$$('.overlay').forEach(o => o.close && o.close());
    const o = document.createElement('div'); o.className = 'overlay';
    o.innerHTML = `<div class="sheet${opt.full ? ' full' : ''}"><button class="sx" aria-label="Close">${BW.icon('x')}</button>${html}</div>`;
    const close = () => { o.remove(); opt.onClose && opt.onClose(); };
    o.close = close;
    o.addEventListener('click', e => { if (e.target === o || e.target.closest('.sx')) close(); });
    document.body.appendChild(o); BW.paintIcons(o); return o;
  };

  /* ---------- markdown-lite (safe: everything is escaped first) ---------- */
  const codeBlock = ([l, c]) => `<div class="code"><div class="code-h"><span>${BW.esc(l || 'code')}</span><button data-copy>Copy</button></div><pre><code>${BW.esc(c)}</code></pre></div>`;
  BW.md = src => {
    const blocks = [], keep = [];
    let s = String(src || '').replace(/```([\w+-]*)\n?([\s\S]*?)```/g, (m, l, c) => { blocks.push([l, c.replace(/\n$/, '')]); return '\u0001' + (blocks.length - 1) + '\u0001'; });
    s = BW.esc(s);
    s = s.replace(/((?:^\|.*\|[ \t]*(?:\n|$))+)/gm, m => {
      const rows = m.trim().split('\n').map(r => r.trim().replace(/^\||\|$/g, '').split('|').map(c => c.trim()));
      if (rows.length < 2 || !/^[\s:|-]+$/.test(rows[1].join('|'))) return m;
      return '<div class="tbl"><table><thead><tr>' + rows[0].map(c => '<th>' + c + '</th>').join('') + '</tr></thead><tbody>' +
        rows.slice(2).map(r => '<tr>' + r.map(c => '<td>' + c + '</td>').join('') + '</tr>').join('') + '</tbody></table></div>\n';
    });
    const hold = h => { keep.push(h); return '\u0002' + (keep.length - 1) + '\u0002'; };
    const holdBlock = h => { keep.push(h); return '\u0003' + (keep.length - 1) + '\u0003'; };
    // Render only real HTTP(S) image references. Broken files remove their figure completely.
    s = s.replace(/!\[([^\]\n]*)\]\((https?:\/\/[^\s)]+)(?:\s+"([^"]*)")?\)/g, (m, alt, url, title) => {
      const safeUrl = BW.esc(url), caption = BW.esc(alt || title || '');
      return holdBlock('<figure class="md-image"><img loading="lazy" referrerpolicy="no-referrer" src="' + safeUrl + '" alt="' + caption + '" onerror="this.parentNode.remove()">' + (caption ? '<figcaption>' + caption + '</figcaption>' : '') + '</figure>');
    });
    s = s.replace(/\[([^\]\n]+)\]\((https?:\/\/[^\s)]+)\)/g, (m, t, u) => hold('<a href="' + BW.esc(u) + '" target="_blank" rel="noopener">' + t + '</a>'));
    s = s.replace(/(^|[\s(>])(https?:\/\/[^\s<)]+[^\s<).,;:!?])/g, (m, p, u) => {
      if (/\.(?:png|jpe?g|webp|gif)(?:[?#].*)?$/i.test(u)) {
        return p + hold('<figure class="md-image"><img loading="lazy" referrerpolicy="no-referrer" src="' + BW.esc(u) + '" alt="Reference image" onerror="this.parentNode.remove()"></figure>');
      }
      const y = u.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([\w-]{11})/);
      return p + hold('<a href="' + BW.esc(u) + '" target="_blank" rel="noopener">' + (u.length > 48 ? u.slice(0, 46) + '…' : u) + '</a>' + (y ? ' <button class="yt-play" data-yt="' + y[1] + '">▶ Watch</button>' : ''));
    });
    s = s.replace(/(?:^|\n)((?:&gt; ?.+(?:\n|$))+)/gm, (m, q) => '<blockquote>' + q.trim().split('\n').map(x => x.replace(/^&gt; ?/, '')).join('<br>') + '</blockquote>\n');
    s = s.replace(/^#{1,2} (.+)$/gm, '<h3>$1</h3>').replace(/^#{3,6} (.+)$/gm, '<h4>$1</h4>').replace(/^-{3,}$/gm, '<hr>');
    s = s.replace(/\*\*([^*\n]+)\*\*/g, '<b>$1</b>').replace(/(^|[^*\w])\*([^*\n]+)\*(?!\*)/g, '$1<i>$2</i>').replace(/`([^`\n]+)`/g, '<code>$1</code>');
    s = s.replace(/(?:^|\n)((?:[ \t]*[-*•] .+(?:\n|$))+)/g, (m, b) => '\n<ul>' + b.trim().split('\n').map(l => '<li>' + l.replace(/^[ \t]*[-*•] /, '') + '</li>').join('') + '</ul>\n');
    s = s.replace(/(?:^|\n)((?:[ \t]*\d+[.)] .+(?:\n|$))+)/g, (m, b) => '\n<ol>' + b.trim().split('\n').map(l => '<li>' + l.replace(/^[ \t]*\d+[.)] /, '') + '</li>').join('') + '</ol>\n');
    s = s.split(/\n{2,}/).map(p => { p = p.trim(); return !p ? '' : /^(<(h3|h4|ul|ol|div|hr|blockquote)|\u0001|\u0003)/.test(p) ? p : '<p>' + p.replace(/\n/g, '<br>') + '</p>'; }).join('');
    return s.replace(/\u0002(\d+)\u0002/g, (m, i) => keep[i]).replace(/\u0003(\d+)\u0003/g, (m, i) => keep[i]).replace(/\u0001(\d+)\u0001/g, (m, i) => codeBlock(blocks[i]));
  };

  /* ---------- router ---------- */
  BW.views = {};
  const MORE = ['workspace', 'movie', 'agents', 'universe', 'technology', 'kingdom', 'feed', 'money', 'connect', 'library', 'channels', 'mediahub', 'workshops'];
  function showRouteFallback(name, error) {
    const root = BW.$('#v-' + name);
    if (!root) return;
    const message = error && error.message ? error.message : 'This section could not be loaded.';
    root.innerHTML = '<section class="ba-route-error" role="alert"><span>BARANGEL · WONDER RECOVERY</span><h2>We are restoring this section</h2><p>' + BW.esc(message) + '</p><div class="btns"><button class="btn gold" type="button" data-route-retry="' + BW.esc(name) + '">Try again</button><button class="btn" type="button" data-route-home>Return home</button></div><small>Your other pages and saved learning data are not affected by this page error.</small></section>';
  }
  function route() {
    const h = location.hash.replace(/^#\/?/, '');
    let [name, sub] = h.split('/');
    name = name || 'home';
    if (name === 'admin') { location.replace('admin.html'); return; }
    if (!BW.$('#v-' + name)) name = 'home';
    document.body.classList.toggle('wonder-expanded', name === 'wonder');
    BW.$$('.view').forEach(v => v.classList.toggle('on', v.id === 'v-' + name));
    const v = BW.views[name];
    try {
      if (!v) throw new Error('This page has no registered content module yet.');
      if (!v._i) { if (v.init) v.init(); v._i = 1; }
      if (typeof v.show !== 'function') throw new Error('This page is missing its display handler.');
      const root = BW.$('#v-' + name);
      let finished = false;
      const contentWatchdog = setTimeout(() => {
        if (!finished && root && !root.innerHTML.trim()) {
          showRouteFallback(name, new Error('This section did not finish rendering. Your local content is still available; use Try again to reload the section.'));
        }
      }, 9000);
      const result = v.show(sub);
      if (result && typeof result.then === 'function') {
        result.then(() => {
          finished = true;
          clearTimeout(contentWatchdog);
          if (root && !root.innerHTML.trim()) {
            showRouteFallback(name, new Error('This section opened without producing its page content.'));
          }
        }).catch(error => {
          finished = true;
          clearTimeout(contentWatchdog);
          showRouteFallback(name, error);
        });
      }
    } catch (error) { showRouteFallback(name, error); }
    // Only the actual More control is active for the drawer itself. A destination
    // selected inside the drawer must not route/highlight as the More tab.
    BW.$$('#nav [data-v]').forEach(b => b.classList.toggle('on', b.dataset.v === name));
    BW.cur = name;
    if (name !== 'wonder') window.scrollTo(0, 0);
  }
  document.addEventListener('click', e => {
    const retry = e.target.closest('[data-route-retry]');
    if (retry) {
      const name = retry.dataset.routeRetry, page = BW.views[name], root = BW.$('#v-' + name);
      if (page) { page._i = 0; page._built = 0; }
      if (root) root.innerHTML = '';
      route();
    }
    const home = e.target.closest('[data-route-home]');
    if (home) BW.go('home');
  });
  BW.go = (name, sub) => {
    // Centralise navigation cleanup so every doorway (drawer, bottom bar,
    // cards and in-page links) leaves the same predictable page state.
    if (window.BA_NAV && typeof window.BA_NAV.close === 'function') window.BA_NAV.close();
    document.body.classList.remove('ba-nav-open');
    const drawer = document.getElementById('ba-nav-drawer');
    if (drawer) { drawer.classList.remove('open'); drawer.setAttribute('aria-hidden', 'true'); }
    const menu = document.getElementById('ba-menu-button');
    if (menu) menu.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('ba-topbar-hidden', 'ba-header-hidden');
    if (window.BA_TOPBAR && typeof window.BA_TOPBAR.reveal === 'function') window.BA_TOPBAR.reveal();
    const h = '#' + name + (sub ? '/' + sub : '');
    if (location.hash !== h) history.pushState(null, '', h);
    route();
  };
  BW.route = route;
  window.addEventListener('hashchange', route);

  /* ---------- global click helpers ---------- */
  document.addEventListener('click', e => {
    const c = e.target.closest('[data-copy]');
    if (c) {
      const code = c.closest('.code'); const t = code ? code.querySelector('pre').innerText : '';
      navigator.clipboard && navigator.clipboard.writeText(t).then(() => BW.toast('Copied'));
    }
    const y = e.target.closest('.yt-play');
    if (y && BW.player) BW.player.play(y.dataset.yt);
    const g = e.target.closest('[data-go]');
    if (g) { e.preventDefault(); const [n, s] = g.dataset.go.split('/'); BW.go(n, s); BW.$$('.overlay').forEach(o => o.close && o.close()); }
  });
})();
