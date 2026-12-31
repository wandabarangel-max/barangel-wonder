/* barAngel Wonder AI - WhatsApp-style chat: text, image, video, voice; Browse + Watch panes */
(function () {
  const BW = window.BW, $ = BW.$, esc = BW.esc;
  const MODES = {
    general: ['General', 'Anything - the best approach is chosen for you'],
    study: ['Study / Exam', 'Accepted syllabus knowledge, quizzes, one task at a time'],
    engineer: ['Engineer', 'Calculations with units, standards, safe testing'],
    research: ['Research / Frontier', 'Wide exploration, labelled [ESTABLISHED] / [FRONTIER], with tests'],
    faith: ['Faith / Bible', 'Bible-centred: scripture, Hebrew/Greek, Bible cosmology, codes'],
    creative: ['Creative / Film', 'Stories, scripts, shot lists, image and video prompts'],
    code: ['Code', 'Working code, websites, APIs, deployment'],
    money: ['Money (education)', 'Crypto, forex, stocks, online income - with risk'],
    write: ['Write', 'Long-form writing, speeches, reports'],
    site: ['Build Website', 'One complete HTML page you can preview and download'],
    draw: ['Draw (SVG)', 'Diagrams, logos and infographics as vector art']
  };
  const ACTIONS = [['image', 'image', 'Image'], ['video', 'film', 'Video'], ['draw', 'bolt', 'Draw'], ['site', 'globe', 'Site'], ['web', 'search', 'Web']];
  const SUGGEST = [
    ['Teach me thermodynamics step by step', 'study'], ['Design a small wind turbine with calculations', 'engineer'],
    ['Explain the Bible\'s picture of the heavens and how to test it', 'faith'], ['Write a one-page website for barAngel Technology', 'site']
  ];
  const S = { thread: null, threads: [], mode: 'general', agent: null, action: null, tray: [], busy: false, speak: false, display: localStorage.getItem('bw_chat_display') || 'standard', rec: null, els: {} };
  // Shared device profile used by the Learning Network and the Intelligence Core.
  function learningOwnerId() {
    const key = 'bw_learning_owner_v1';
    let id = localStorage.getItem(key);
    if (!id) {
      id = (window.crypto && crypto.randomUUID) ? crypto.randomUUID() :
        'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
          const r = Math.random() * 16 | 0;
          return (c === 'x' ? r : (r & 3 | 8)).toString(16);
        });
      localStorage.setItem(key, id);
    }
    return id;
  }


  /* ---------- threads ---------- */
  const loadThreads = () => { try { S.threads = JSON.parse(localStorage.getItem('bw_threads') || '[]'); } catch (e) { S.threads = []; } };
  const saveThreads = () => localStorage.setItem('bw_threads', JSON.stringify(S.threads.slice(0, 60)));
  function newThread(o = {}) {
    const t = { id: o.id || BW.uid(), name: o.name || 'New chat', mode: o.mode || 'general', agent: o.agent || null, web: false, ts: Date.now() };
    S.threads.unshift(t); saveThreads(); return t;
  }
  async function useThread(id) {
    let t = S.threads.find(x => x.id === id);
    if (!t) t = newThread({ id });
    S.thread = t; S.mode = t.mode || 'general'; S.agent = t.agent || null;
    S.action = t.web ? 'web' : null;
    localStorage.setItem('bw_thread', t.id);
    await renderAll();
  }
  const touch = (t, patch) => { Object.assign(t, patch, { ts: Date.now() }); S.threads = [t, ...S.threads.filter(x => x.id !== t.id)]; saveThreads(); };

  /* ---------- rendering ---------- */
  function header() {
    const t = S.thread || {};
    $('#ch-name').textContent = S.agent ? S.agent.name : 'Wonder AI';
    $('#ch-sub').textContent = S.busy ? 'working…' : (S.agent ? (S.agent.role || 'agent') : 'online');
    $('#ch-av').textContent = S.agent ? (S.agent.name || 'A')[0].toUpperCase() : '';
    if (!S.agent) { $('#ch-av').innerHTML = BW.icon('spark', 20); }
    $('#ch-mode').textContent = (MODES[S.mode] || MODES.general)[0] + ' ▾';
    $('#ch-speak').classList.toggle('on', S.speak);
    $('#ch-display').textContent = (S.display === 'scifi' ? 'Sci-Fi' : 'Standard') + ' ▾';
    document.body.classList.toggle('sci-fi-chat', S.display === 'scifi');
  }
  function chipsBar() {
    $('#chips').innerHTML = ACTIONS.map(a => `<button class="chip ${S.action === a[0] ? 'on' : ''}" data-act="${a[0]}">${BW.icon(a[1], 14)} ${a[2]}</button>`).join('');
  }
  function goIcon() {
    const has = $('#inp').value.trim() || S.tray.length;
    const b = $('#b-go'); b.innerHTML = BW.icon(has || S.rec ? 'send' : 'mic', 22); b.classList.toggle('rec', !!S.rec);
  }
  function trayRender() {
    $('#tray').innerHTML = S.tray.map((t, i) => `<div class="tr">${t.kind === 'image' ? `<img src="${t.url}" alt="">` : `<span>${esc(t.name)}</span>`}<button data-x="${i}" aria-label="Remove">×</button></div>`).join('');
    goIcon();
  }
  async function renderAll() {
    const box = $('#msgs'); box.innerHTML = '';
    const all = (await BW.db.all('messages')).filter(m => m.thread === S.thread.id).sort((a, b) => a.ts - b.ts);
    if (!all.length) welcome(); else for (const m of all) box.appendChild(await bubble(m));
    header(); chipsBar(); trayRender(); box.scrollTop = box.scrollHeight;
  }
  function welcome() {
    const box = $('#msgs');
    const hi = S.agent ? `Hello, I am ${S.agent.name}. ${S.agent.role || 'How can I help?'}` : 'Hello! I am Wonder AI, the intelligence of barAngel. I can chat, teach, research, write, draw, build websites, make images and videos, and listen to voice notes. What shall we explore?';
    const d = document.createElement('div'); d.className = 'msg ai';
    d.innerHTML = `<div class="md">${esc(hi)}</div>${S.agent ? '' : `<div class="sugs">${SUGGEST.map((s, i) => `<button data-sug="${i}">${esc(s[0])}</button>`).join('')}</div>`}`;
    box.appendChild(d);
  }
  const svgFrom = t => { const m = t.match(/```svg\s*([\s\S]*?)```/i) || t.match(/(<svg[\s\S]*?<\/svg>)/i); return m ? m[1].trim() : null; };
  const htmlFrom = t => { const m = t.match(/```html\s*([\s\S]*?)```/i); return m ? m[1].trim() : null; };

  // Repair UTF-8 text that was mistakenly decoded as Latin-1/Windows-1252 upstream.
  // Only run when multiple characteristic mojibake markers are present, to avoid
  // changing legitimate multilingual text. This also repairs messages saved earlier.
  function repairEncoding(value) {
    const source = String(value || '');
    const markers = (source.match(/(?:â[\u0080-\u00bf]|Ã[\u0080-\u00bf]|Â[\u0080-\u00bf])/g) || []).length;
    if (markers < 2) return source;
    const cp1252 = { '€':0x80, '‚':0x82, 'ƒ':0x83, '„':0x84, '…':0x85, '†':0x86, '‡':0x87, 'ˆ':0x88, '‰':0x89, 'Š':0x8a, '‹':0x8b, 'Œ':0x8c, 'Ž':0x8e, '‘':0x91, '’':0x92, '“':0x93, '”':0x94, '•':0x95, '–':0x96, '—':0x97, '™':0x99, 'š':0x9a, '›':0x9b, 'œ':0x9c, 'ž':0x9e, 'Ÿ':0x9f };
    try {
      const bytes = [];
      for (const ch of source) {
        const cp = ch.codePointAt(0);
        if (cp <= 0xff) bytes.push(cp);
        else if (Object.prototype.hasOwnProperty.call(cp1252, ch)) bytes.push(cp1252[ch]);
        else return source;
      }
      const repaired = new TextDecoder('utf-8', { fatal: false }).decode(new Uint8Array(bytes));
      const before = (source.match(/(?:â[\u0080-\u00bf]|Ã[\u0080-\u00bf]|Â[\u0080-\u00bf])/g) || []).length;
      const after = (repaired.match(/(?:â[\u0080-\u00bf]|Ã[\u0080-\u00bf]|Â[\u0080-\u00bf])/g) || []).length;
      return after < before ? repaired : source;
    } catch (_) { return source; }
  }

  async function bubble(m) {
    if (m && m.role === 'ai' && typeof m.text === 'string') m.text = repairEncoding(m.text);
    const d = document.createElement('div'); d.className = 'msg ' + (m.role === 'user' ? 'user' : 'ai'); d.dataset.id = m.id;
    let h = '';
    if (m.mediaId) {
      const u = await BW.mediaUrl(m.mediaId);
      if (m.kind === 'image') h += `<img class="m-img" src="${u}" alt="">`;
      else if (m.kind === 'video') h += `<video class="m-vid" src="${u}" controls playsinline></video>`;
      else if (m.kind === 'audio') h += `<audio class="m-aud" src="${u}" controls></audio>`;
    }
    if (m.text) {
      if (m.role === 'user') h += `<p>${esc(m.text).replace(/\n/g, '<br>')}</p>`;
      else {
        const svg = svgFrom(m.text);
        let body = m.text;
        if (svg && /<svg/i.test(svg)) {
          const clean = svg.replace(/<script[\s\S]*?<\/script>/gi, '').replace(/\son\w+="[^"]*"/gi, '');
          const url = URL.createObjectURL(new Blob([clean], { type: 'image/svg+xml' }));
          h += `<img class="m-svg" src="${url}" alt="drawing">`;
          body = body.replace(/```svg[\s\S]*?```/i, '');
        }
        h += `<div class="md">${BW.md(body)}</div>`;
      }
    }
    if (m.sources && m.sources.length) h += '<div class="source-list">' + m.sources.filter(s => s && /^https?:\/\//i.test(s.url || '')).slice(0, 8).map(s => '<a class="src source-card" target="_blank" rel="noopener" href="' + esc(s.url) + '">' + (s.thumb ? '<img class="src-thumb" loading="lazy" referrerpolicy="no-referrer" src="' + esc(s.thumb) + '" alt="" onerror="this.remove()">' : '') + '<span><b>' + esc((s.title || s.url || 'Source').slice(0, 100)) + '</b>' + (s.source ? '<small>' + esc(s.source) + '</small>' : '') + '</span></a>').join('') + '</div>';
    // actions
    const acts = [];
    if (m.role === 'ai') {
      if (m.text && !m.err) acts.push(['copy', 'Copy'], ['speak', 'Listen']);
      if (htmlFrom(m.text || '')) acts.push(['preview', 'Preview site'], ['dlhtml', 'Download .html']);
      if (svgFrom(m.text || '')) acts.push(['dlsvg', 'Download SVG']);
      if (m.kind === 'image') acts.push(['animate', 'Animate'], ['variation', 'Variation'], ['dl', 'Download']);
      if (m.kind === 'video') acts.push(['dl', 'Download']);
      if (m.err) acts.push(['retry', 'Retry']);
    }
    if (acts.length) h += `<div class="macts">${acts.map(a => `<button data-m="${a[0]}">${a[1]}</button>`).join('')}</div>`;
    h += `<div class="m-foot"><span>${BW.time(m.ts)}</span>${m.role === 'user' ? '<span class="tick">✓✓</span>' : ''}</div>`;
    d.innerHTML = h; d._m = m;
    return d;
  }
  async function add(m) {
    m.id = m.id || BW.uid(); m.thread = S.thread.id; m.ts = m.ts || Date.now();
    await BW.db.put('messages', m);
    const box = $('#msgs');
    if (box.querySelector('.sugs')) box.innerHTML = '';
    const el = await bubble(m); box.appendChild(el); box.scrollTop = box.scrollHeight;
    return el;
  }
  function typing(label) {
    const box = $('#msgs'), d = document.createElement('div');
    d.className = 'msg ai typing-message';
    const stages = label ? [label] : [
      'Wonder AI is preparing a response…',
      'Organising the explanation…',
      'Checking details and context…',
      'Writing the answer…'
    ];
    let stage = 0;
    d.setAttribute('role', 'status');
    d.setAttribute('aria-live', 'polite');
    d.innerHTML = `<div class="typing" aria-label="Wonder AI is responding"><span></span><span></span><span></span></div><div class="typing-meta"><small data-l>${esc(stages[0])}</small></div>`;
    const labelNode = d.querySelector('[data-l]');
    const timer = setInterval(() => {
      stage = (stage + 1) % stages.length;
      if (!label && labelNode) labelNode.textContent = stages[stage];
    }, 3500);
    const remove = d.remove.bind(d);
    d.remove = () => { clearInterval(timer); remove(); };
    box.appendChild(d); box.scrollTop = box.scrollHeight;
    return d;
  }
  const busy = b => { S.busy = b; header(); $('#b-go').disabled = false; };

  /* ---------- sending ---------- */
  function history() {
    return BW.$$('#msgs .msg').map(e => e._m).filter(m => m && m.text && !m.err && m.kind !== 'image' && m.kind !== 'video')
      .slice(-12).map(m => ({ role: m.role === 'user' ? 'user' : 'assistant', content: m.text.slice(0, 3500) }));
  }
  async function send(opt = {}) {
    if (S.busy) return;
    const inp = $('#inp');
    let text = (opt.text !== undefined ? opt.text : inp.value).trim();
    const tray = S.tray.slice();
    if (!text && !tray.length) return;
    let action = opt.action || S.action;
    const sl = text.match(/^\/(image|video|draw|site|web)\s+([\s\S]+)/i);
    if (sl) { action = sl[1].toLowerCase(); text = sl[2]; }
    inp.value = ''; inp.style.height = 'auto'; S.tray = []; trayRender();
    if (S.action && S.action !== 'web') { S.action = null; chipsBar(); }

    // attachments -> data uris
    const images = []; let docText = '';
    for (const t of tray) {
      if (t.kind === 'image') images.push(t.data);
      else if (t.kind === 'doc') docText += `\n\n[Attached file: ${t.name}]\n${t.text}`;
    }
    const first = tray.find(t => t.kind === 'image');
    const userMsg = { role: 'user', text: text || (images.length ? '' : ''), kind: first ? 'image' : 'text' };
    if (first) userMsg.mediaId = first.mediaId;
    if (docText) userMsg.text = (text ? text + '\n' : '') + '📎 ' + tray.filter(t => t.kind === 'doc').map(t => t.name).join(', ');
    await add(userMsg);
    if (S.thread.name === 'New chat') touch(S.thread, { name: (text || 'Image chat').slice(0, 32) }); else touch(S.thread, {});
    await runAction({ action, text, images, docText, retry: opt });
  }

  async function runAction({ action, text, images, docText }) {
    busy(true);
    const t = typing(action === 'image' ? 'Painting your image…' : action === 'video' ? 'Directing your video - this takes 1-4 minutes…' : '');
    try {
      if (action === 'image') {
        const r = await BW.gen.image({ prompt: text || 'A beautiful image', image: images[0] || null });
        const { mediaId } = await BW.gen.saveGallery({ blob: r.blob, kind: 'image', prompt: text, provider: r.provider });
        t.remove(); await add({ role: 'ai', kind: 'image', mediaId, text: `🎨 ${images[0] ? 'Image-to-image' : 'Text-to-image'} · ${r.provider || ''}`, prompt: text });
      } else if (action === 'video') {
        const r = await BW.gen.video({ prompt: text || 'Animate this image with natural cinematic motion', image: images[0] || null, onProgress: j => { const l = t.querySelector('[data-l]'); if (l) l.textContent = 'Video ' + (j.status || 'working') + '… (keep this tab open)'; } });
        const { mediaId } = await BW.gen.saveGallery({ blob: r.blob, kind: 'video', prompt: text, provider: r.provider });
        t.remove(); await add({ role: 'ai', kind: 'video', mediaId, text: `🎞 ${images[0] ? 'Image-to-video' : 'Text-to-video'} · ${r.provider || ''}`, prompt: text });
      } else {
        const mode = action === 'draw' ? 'draw' : action === 'site' ? 'site' : S.mode;
        const msgs = history();
        // the server needs the latest turn to be the user's; image-only turns have no text in history
        if (!msgs.length || msgs[msgs.length - 1].role !== 'user') msgs.push({ role: 'user', content: (text || 'Describe this image.') + docText.slice(0, 9000) });
        else if (docText) msgs[msgs.length - 1].content += docText.slice(0, 9000);
        const payload = { messages: msgs, mode, agent: S.agent, images,
          owner: learningOwnerId(),
          web: action === 'web' || S.thread.web,
          max_tokens: (mode === 'site' || mode === 'write' || mode === 'code') ? 2500 : 1500 };
        let j;
        if (BW.apiStream) {
          let streamed = '', provider = '', sources = [], streamError = '', memorySaved = false;
          let streamEl = null, mdEl = null, renderQueued = false;
          const temp = { id: BW.uid(), thread: S.thread.id, ts: Date.now(), role: 'ai', text: '' };
          await BW.apiStream('/api/chat/stream', { body: payload, timeout: 180000 }, event => {
            if (event.type === 'delta') {
              streamed += event.text || '';
              if (!streamEl) {
                t.remove();
                streamEl = document.createElement('div');
                streamEl.className = 'msg ai is-streaming';
                streamEl.dataset.id = temp.id;
                mdEl = document.createElement('div');
                mdEl.className = 'md';
                mdEl.setAttribute('aria-live', 'polite');
                streamEl.appendChild(mdEl);
                $('#msgs').appendChild(streamEl);
              }
              if (!renderQueued) {
                renderQueued = true;
                requestAnimationFrame(() => {
                  renderQueued = false;
                  const messageBox = $('#msgs');
                  const followOutput = messageBox.scrollHeight - messageBox.scrollTop - messageBox.clientHeight < 150;
                  if (mdEl) mdEl.innerHTML = BW.md(streamed);
                  if (followOutput) messageBox.scrollTop = messageBox.scrollHeight;
                });
              }
            } else if (event.type === 'done') {
              provider = event.provider || '';
              sources = event.sources || [];
              memorySaved = !!event.memory_saved;
            } else if (event.type === 'error') {
              streamError = event.error || 'The AI response stream failed.';
            }
          });
          const m = { ...temp, text: streamed, provider, sources };
          if (streamEl && streamed) {
            await BW.db.put('messages', m);
            const finalEl = await bubble(m);
            streamEl.replaceWith(finalEl);
          } else if (streamed) {
            await add(m);
          } else if (!streamError) {
            throw new Error('The AI provider returned an empty response.');
          }
          t.remove();
          if (streamError) throw new Error(streamError);
          j = { reply: streamed, provider, sources, memory_saved: memorySaved };
        } else {
          j = await BW.api('/api/chat', { body: payload, timeout: 120000 });
          t.remove();
          await add({ role: 'ai', text: j.reply, sources: j.sources || [], provider: j.provider });
        }
        if (j.memory_saved) BW.toast('Saved to your barAngel knowledge memory.');
        if (S.speak) speak(j.reply);
        if ((action === 'web' || S.thread.web) && BW.explore && text) BW.explore.quick(text);
      }
    } catch (e) {
      t.remove(); await add({ role: 'ai', text: '⚠️ ' + BW.explain(e), err: 1, retryOf: { action, text } });
    }
    busy(false);
  }

  /* ---------- voice ---------- */
  async function startRec() {
    if (!navigator.mediaDevices || !window.MediaRecorder) return BW.toast('Voice recording is not supported in this browser');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mime = MediaRecorder.isTypeSupported('audio/webm') ? 'audio/webm' : (MediaRecorder.isTypeSupported('audio/mp4') ? 'audio/mp4' : '');
      const rec = new MediaRecorder(stream, mime ? { mimeType: mime } : {}), chunks = [];
      rec.ondataavailable = e => e.data.size && chunks.push(e.data);
      const t0 = Date.now(), tm = setInterval(() => { const s = Math.floor((Date.now() - t0) / 1000); $('#rec-t').textContent = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); if (s >= 180) stopRec(true); }, 500);
      S.rec = { rec, stream, chunks, tm, cancel: false, mime: rec.mimeType || 'audio/webm' };
      rec.onstop = () => finishRec();
      rec.start(); $('#composer').classList.add('rec'); goIcon();
    } catch (e) { BW.toast('Microphone permission is needed for voice notes'); }
  }
  function stopRec(send) { if (!S.rec) return; S.rec.cancel = !send; try { S.rec.rec.stop(); } catch (e) { } }
  async function finishRec() {
    const r = S.rec; S.rec = null; clearInterval(r.tm); r.stream.getTracks().forEach(t => t.stop());
    $('#composer').classList.remove('rec'); $('#rec-t').textContent = '0:00'; goIcon();
    if (r.cancel || !r.chunks.length) return;
    const blob = new Blob(r.chunks, { type: r.mime });
    const mediaId = await BW.saveMedia(blob);
    const el = await add({ role: 'user', kind: 'audio', mediaId, text: '' });
    busy(true); const t = typing('Listening…');
    try {
      const fd = new FormData(); fd.append('audio', blob, 'voice.' + (r.mime.includes('mp4') ? 'm4a' : 'webm'));
      const j = await BW.api('/api/stt', { form: fd, timeout: 90000 });
      const said = (j.text || '').trim();
      t.remove();
      if (!said) { await add({ role: 'ai', text: '⚠️ I could not hear any words in that voice note.', err: 0 }); busy(false); return; }
      const m = el._m; m.text = '🎤 ' + said; await BW.db.put('messages', m);
      const nb = await bubble(m); el.replaceWith(nb);
      busy(false); await runAction({ action: S.action === 'web' ? 'web' : null, text: said, images: [], docText: '' });
    } catch (e) { t.remove(); await add({ role: 'ai', text: '⚠️ ' + BW.explain(e), err: 0 }); busy(false); }
  }

  /* ---------- speech ---------- */
  function speak(t) {
    if (!window.speechSynthesis) return BW.toast('Speech is not supported here');
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(String(t).replace(/```[\s\S]*?```/g, ' code block ').replace(/[#*_`>|]/g, '').slice(0, 1800));
    speechSynthesis.speak(u);
  }

  /* ---------- attachments ---------- */
  async function addFiles(files, kind) {
    for (const f of files) {
      try {
        if (kind === 'image' || f.type.startsWith('image/')) {
          const b = await BW.shrink(f, 1280, .85), mediaId = await BW.saveMedia(b);
          S.tray.push({ kind: 'image', url: await BW.mediaUrl(mediaId), data: await BW.blobToDataURL(b), mediaId });
        } else if (kind === 'video' || f.type.startsWith('video/')) {
          BW.toast('Reading a frame from your video…');
          const data = await BW.videoFrame(f), b = await (await fetch(data)).blob(), mediaId = await BW.saveMedia(b);
          S.tray.push({ kind: 'image', url: data, data, mediaId, name: f.name });
        } else {
          S.tray.push({ kind: 'doc', name: f.name, text: (await f.text()).slice(0, 12000) });
        }
      } catch (e) { BW.toast('Could not read ' + f.name); }
    }
    trayRender();
  }

  /* ---------- sheets ---------- */
  function modeSheet() {
    const o = BW.sheet(`<h3>Choose a mode</h3><div class="list">${Object.entries(MODES).map(([k, v]) => `<button class="item ${k === S.mode ? 'on' : ''}" data-k="${k}"><b>${v[0]}</b><small class="mut">${v[1]}</small></button>`).join('')}</div>`);
    o.onclick = e => { const b = e.target.closest('[data-k]'); if (!b) return; S.mode = b.dataset.k; touch(S.thread, { mode: S.mode }); header(); o.close(); };
  }
  function displaySheet() {
    const options = [['standard','Standard','Clean research workspace with restrained barAngel styling.'],['scifi','Sci-Fi HUD','Optional futuristic interface with subtle telemetry, grid lines and luminous accents.']];
    const o = BW.sheet(`<h3>Chat display</h3><p class="mut" style="margin-bottom:12px">Choose how Wonder AI looks. This changes presentation only; it does not change the AI model or its answers.</p><div class="list">${options.map(([k,n,d]) => `<button class="item ${S.display === k ? 'on' : ''}" data-display="${k}"><b>${n}</b><small class="mut">${d}</small></button>`).join('')}</div>`);
    o.onclick = e => { const b = e.target.closest('[data-display]'); if (!b) return; S.display = b.dataset.display; localStorage.setItem('bw_chat_display', S.display); header(); o.close(); BW.toast(S.display === 'scifi' ? 'Sci-Fi display enabled' : 'Standard display enabled'); };
  }
  function threadSheet() {
    const o = BW.sheet(`<div class="chat-history-head"><div><small>WONDER AI</small><h3>Chats</h3></div><button class="btn gold sm" id="t-new">+ New</button></div><input id="t-search" type="search" placeholder="Search conversations…" aria-label="Search conversations"><div class="list chat-history-list">${S.threads.map(t => `<button class="item ${t.id === S.thread.id ? 'on' : ''}" data-t="${esc(t.id)}" data-title="${esc((t.agent ? t.agent.name : t.name) + ' ' + ((MODES[t.mode] || MODES.general)[0]))}"><b>${esc(t.agent ? t.agent.name : t.name)}</b><small class="mut">${esc((MODES[t.mode] || MODES.general)[0])} · ${new Date(t.ts).toLocaleDateString()}</small></button>`).join('') || '<p class="mut chat-history-empty">Your conversations will appear here.</p>'}</div>
      <div class="chat-history-foot"><button class="btn sm" id="t-del">Delete current chat</button></div>`, { full: true });
    o.classList.add('chat-history-overlay');
    const search = $('#t-search', o);
    search.addEventListener('input', () => {
      const q = search.value.trim().toLowerCase();
      o.querySelectorAll('[data-t]').forEach(b => { b.hidden = !b.dataset.title.toLowerCase().includes(q); });
    });
    $('#t-new', o).onclick = async () => { await useThread(newThread().id); o.close(); $('#inp').focus(); };
    $('#t-del', o).onclick = async () => {
      if (!confirm('Delete this chat and its messages?')) return;
      const id = S.thread.id; (await BW.db.all('messages')).filter(m => m.thread === id).forEach(m => BW.db.del('messages', m.id));
      S.threads = S.threads.filter(t => t.id !== id); saveThreads();
      await useThread(S.threads[0] ? S.threads[0].id : newThread().id); o.close();
    };
    o.addEventListener('click', async e => { const b = e.target.closest('[data-t]'); if (b) { await useThread(b.dataset.t); o.close(); } });
    search.focus();
  }
  function attachSheet() {
    const o = BW.sheet(`<h3>Attach</h3><div class="tiles">
      <button class="tile" data-p="img">${BW.icon('image', 22)}<b>Photo</b><small class="mut">From gallery</small></button>
      <button class="tile" data-p="cam">${BW.icon('camera', 22)}<b>Camera</b><small class="mut">Take a picture</small></button>
      <button class="tile" data-p="vid">${BW.icon('film', 22)}<b>Video</b><small class="mut">Uses one frame</small></button>
      <button class="tile" data-p="doc">${BW.icon('book', 22)}<b>Text file</b><small class="mut">txt, csv, code…</small></button></div>
      <p class="mut" style="margin-top:10px;font-size:.82rem">Tip: attach a photo and tap <b>Image</b> for image-to-image, or <b>Video</b> for image-to-video. Or just ask a question about it.</p>`);
    o.onclick = e => { const b = e.target.closest('[data-p]'); if (!b) return; o.close(); $({ img: '#f-img', cam: '#f-cam', vid: '#f-vid', doc: '#f-doc' }[b.dataset.p]).click(); };
  }

  /* ---------- message actions ---------- */
  async function msgAction(btn) {
    const el = btn.closest('.msg'), m = el._m, a = btn.dataset.m;
    if (a === 'copy') { navigator.clipboard.writeText(m.text).then(() => BW.toast('Copied')); }
    else if (a === 'speak') speak(m.text);
    else if (a === 'preview') { const h = htmlFrom(m.text); const o = BW.sheet(`<h3>Preview</h3><iframe sandbox="allow-scripts allow-forms allow-modals" style="width:100%;height:68dvh;border:1px solid var(--line);border-radius:12px;background:#fff"></iframe>`, { full: true }); $('iframe', o).srcdoc = h; }
    else if (a === 'dlhtml') BW.download(new Blob([htmlFrom(m.text)], { type: 'text/html' }), 'barangel-site.html');
    else if (a === 'dlsvg') BW.download(new Blob([svgFrom(m.text)], { type: 'image/svg+xml' }), 'barangel-drawing.svg');
    else if (a === 'dl') { const b = await BW.mediaBlob(m.mediaId); BW.download(b, 'barangel-' + Date.now() + '.' + BW.ext(b)); }
    else if (a === 'animate' || a === 'variation') {
      const b = await BW.mediaBlob(m.mediaId); const data = await BW.blobToDataURL(await BW.shrink(b, 1024));
      S.tray = [{ kind: 'image', url: URL.createObjectURL(b), data, mediaId: m.mediaId }]; trayRender();
      S.action = a === 'animate' ? 'video' : 'image'; chipsBar();
      $('#inp').value = a === 'animate' ? 'Slow cinematic camera move, natural motion' : (m.prompt || 'A variation of this image'); goIcon(); $('#inp').focus();
    } else if (a === 'retry' && m.retryOf) {
      await BW.db.del('messages', m.id); el.remove();
      const prev = BW.$$('#msgs .msg.user').pop();
      busy(false); await runAction({ action: m.retryOf.action, text: m.retryOf.text || (prev && prev._m.text) || '', images: [], docText: '' });
    }
  }

  /* ---------- view ---------- */
  BW.wonderTab = n => {
    BW.$$('.wtabs button').forEach(b => b.classList.toggle('on', b.dataset.wt === n));
    BW.$$('.wpane').forEach(p => p.classList.toggle('on', p.dataset.wp === n));
  };
  BW.chat = {
    async open(o = {}) {
      if (BW.cur !== 'wonder') BW.go('wonder');
      await ready();
      if (o.thread) await useThread(o.thread);
      else if (o.agent) { await useThread('agent-' + o.agent.id); const t = S.thread; if (!t.agent || t.agent.id !== o.agent.id || t.name === 'New chat') touch(t, { agent: o.agent, name: o.agent.name, mode: o.mode || t.mode }); S.agent = o.agent; if (o.mode) S.mode = o.mode; header(); }
      else if (o.mode || o.name) {
        const cur = S.thread, empty = !(await BW.db.all('messages')).some(m => m.thread === cur.id);
        if (!empty) await useThread(newThread({ name: o.name, mode: o.mode }).id); else { S.mode = o.mode || S.mode; touch(cur, { mode: S.mode, agent: null }); S.agent = null; }
        header();
      }
      if (o.action) { S.action = o.action; chipsBar(); }
      if (o.prompt) { $('#inp').value = o.prompt; goIcon(); }
      BW.wonderTab('chat');
      if (o.send && o.prompt) send();
    }
  };
  let readyP;
  const ready = () => readyP || (readyP = (async () => { loadThreads(); await useThread(localStorage.getItem('bw_thread') && S.threads.find(t => t.id === localStorage.getItem('bw_thread')) ? localStorage.getItem('bw_thread') : (S.threads[0] ? S.threads[0].id : newThread().id)); })());

  BW.views.wonder = {
    init() {
      const inp = $('#inp');
      inp.addEventListener('input', () => { inp.style.height = 'auto'; inp.style.height = Math.min(130, inp.scrollHeight) + 'px'; goIcon(); });
      inp.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && !e.repeat && matchMedia('(pointer:fine)').matches) { e.preventDefault(); send(); } });
      $('#composer').addEventListener('submit', e => { e.preventDefault(); send(); });
      $('#b-go').addEventListener('click', () => { if (S.rec) return stopRec(true); if (inp.value.trim() || S.tray.length) send(); else startRec(); });
      $('#rec-x').addEventListener('click', () => stopRec(false));
      $('#b-attach').addEventListener('click', attachSheet);
      $('#ba-chat-close').addEventListener('click', () => BW.go('home'));
      $('#ch-mode').addEventListener('click', modeSheet);
      $('#ch-display').addEventListener('click', displaySheet);
      $('#ch-threads').addEventListener('click', threadSheet);
      $('#ch-speak').addEventListener('click', () => { S.speak = !S.speak; if (!S.speak && window.speechSynthesis) speechSynthesis.cancel(); header(); BW.toast(S.speak ? 'Replies will be read aloud' : 'Read-aloud off'); });
      $('#f-img').addEventListener('change', e => { addFiles([...e.target.files], 'image'); e.target.value = ''; });
      $('#f-cam').addEventListener('change', e => { addFiles([...e.target.files], 'image'); e.target.value = ''; });
      $('#f-vid').addEventListener('change', e => { addFiles([...e.target.files], 'video'); e.target.value = ''; });
      $('#f-doc').addEventListener('change', e => { addFiles([...e.target.files], 'doc'); e.target.value = ''; });
      $('#chips').addEventListener('click', e => {
        const c = e.target.closest('[data-act]'); if (!c) return; const a = c.dataset.act;
        if (a === 'web') { S.thread.web = !S.thread.web; S.action = S.thread.web ? 'web' : null; saveThreads(); BW.toast(S.thread.web ? 'Web search is ON for this chat' : 'Web search off'); }
        else S.action = S.action === a ? null : a;
        chipsBar();
      });
      $('#tray').addEventListener('click', e => { const x = e.target.closest('[data-x]'); if (x) { S.tray.splice(+x.dataset.x, 1); trayRender(); } });
      $('#msgs').addEventListener('click', e => {
        const b = e.target.closest('[data-m]'); if (b) return msgAction(b);
        const s = e.target.closest('[data-sug]'); if (s) { const x = SUGGEST[+s.dataset.sug]; S.mode = x[1]; touch(S.thread, { mode: x[1] }); header(); $('#inp').value = x[0]; send(); }
      });
      BW.$$('.wtabs button').forEach(b => b.addEventListener('click', () => BW.wonderTab(b.dataset.wt)));
      const wb = $('#watch-body'); wb.innerHTML = '<div class="card"><b class="gold">Player</b><p class="mut">Tap ▶ Watch on a YouTube result or link and it plays here while you keep chatting.</p></div>';
      document.body.classList.toggle('sci-fi-chat', S.display === 'scifi');
      ready().then(() => { header(); chipsBar(); goIcon(); });
    },
    show() {
      ready().then(() => { const b = $('#msgs'); b.scrollTop = b.scrollHeight; });
      if (BW.searchUI && !$('#browse-body')._ui) { $('#browse-body')._ui = 1; BW.searchUI($('#browse-body')); }
    }
  };
})();
