/* barAngel Admin - owner-only: login, images, feed, pages (JSON), API Manager, settings */
(function () {
  const BW = window.BW, $ = BW.$, esc = BW.esc;
  const root = () => $('#a-root');
  const SLOTS = ['home-hero', 'hero-tech', 'barangel-lab', 'wonder-ai', 'tech-ai', 'tech-automotive', 'tech-mechanical', 'tech-energy', 'tech-robotics', 'tech-electrical', 'tech-agri', 'tech-water', 'tech-materials', 'tech-construction', 'tech-consumer', 'afro-supercar', 'afro-spaceship', 'golden-city', 'vertical-farm', 'energy-city', 'shamayim'];
  const PAGES = ['site', 'technology', 'universe', 'kingdom', 'university', 'images', 'barangel_knowledge', 'barangel_projects', 'barangel_channels', 'barangel_articles'];
  const ADAPTERS = { chat: ['openai_chat'], image: ['cf_image', 'modelscope_image', 'fal_image', 'replicate_image', 'openai_image', 'pollinations_image', 'zai_image'], video: ['modelscope_video', 'agnes_video', 'zai_video', 'fal_video', 'replicate_video', 'pollinations_video'], stt: ['groq_stt', 'cf_stt'] };
  let cur = null;

  const toast = m => BW.toast(m);
  const err = e => toast(BW.explain(e));

  /* ---------- login ---------- */
  function login(msg) {
    root().innerHTML = `<div class="card login"><div style="text-align:center;margin-bottom:12px"><span class="gold" style="font-family:Cinzel,serif;font-size:1.4rem">barAngel Admin</span></div>
      ${msg ? `<p class="bad" style="margin-bottom:8px">${esc(msg)}</p>` : ''}
      <label class="f">Username</label><input id="l-u" autocomplete="username" value="barAngel">
      <label class="f">Password</label><input id="l-p" type="password" autocomplete="current-password">
      <div class="btns"><button class="btn gold" id="l-go" style="width:100%">Log in</button></div></div>`;
    const go = async () => {
      const btn = $('#l-go'); btn.disabled = true;
      try {
        const j = await BW.api('/api/admin/login', { body: { username: $('#l-u').value, password: $('#l-p').value } });
        sessionStorage.setItem('bw_admin', j.token); cur = null; home();
      } catch (e) { btn.disabled = false; login(BW.explain(e)); }
    };
    $('#l-go').onclick = go;
    $('#l-p').addEventListener('keydown', e => { if (e.key === 'Enter') go(); });
    if (!BW.backend()) root().insertAdjacentHTML('afterbegin', `<div class="banner"><b>Backend not set.</b> Set your backend address in the main app under More → Connect first.</div>`);
  }

  async function home() {
    const r = root();
    $('#a-out').classList.remove('hide');
    try { await BW.api('/api/admin/me'); } catch (e) { sessionStorage.removeItem('bw_admin'); return login('Please log in again.'); }
    r.innerHTML = `<h2 class="gold" style="margin:8px 0">Admin</h2>
      <div class="tabs" id="a-tabs"><button data-t="images">Images</button><button data-t="feed">Feed</button><button data-t="content">Channels & Content</button><button data-t="pages">Pages</button><button data-t="techstudio">Technology Studio</button><button data-t="apis">API Manager</button><button data-t="settings">Settings</button></div><div id="a-body"></div>`;
    $('#a-tabs').onclick = e => { const b = e.target.closest('[data-t]'); if (b) tab(b.dataset.t); };
    tab(cur || 'images');
  }
  function tab(t) {
    cur = t;
    $$tabs(t);
    const body = $('#a-body');
    ({ images, feed, pages, content, techstudio: technologyStudio, apis, settings })[t](body);
  }
  function $$tabs(t) { BW.$$('#a-tabs [data-t]').forEach(b => b.classList.toggle('on', b.dataset.t === t)); }

  /* ---------- images ---------- */
  async function images(body) {
    const map = await BW.data('images', {}).catch(() => ({}));
    body.innerHTML = `<div class="banner">Upload one image to a named slot, or add a whole collection at once. Bulk uploads are compressed and sent one by one so progress and failures are visible. Uploaded images are saved to the app when the backend and repository publishing are configured.</div>
      <section class="card" style="margin:12px 0"><span class="badge">BULK IMAGE IMPORT</span><h3 class="gold">Add many images at once</h3>
        <p class="mut">Select multiple images, or select a folder of images. Each file receives a clean slot name based on its filename. You can later assign these slots to Technology, Universe, Kingdom, University and feed cards.</p>
        <label class="f">Choose image files</label><input type="file" id="ix-bulk-files" accept="image/*" multiple>
        <label class="f">Or choose an image folder (supported browsers)</label><input type="file" id="ix-bulk-folder" accept="image/*" multiple webkitdirectory directory>
        <label class="f">Slot prefix (optional)</label><input id="ix-bulk-prefix" placeholder="e.g. shamayim or technology">
        <div class="btns"><button class="btn gold" id="ix-bulk-go">Upload selected images</button></div>
        <div id="ix-bulk-progress" class="mut" aria-live="polite"></div><div id="ix-bulk-results"></div>
      </section>
      <h2>Image slots</h2>
      ${[...new Set([...SLOTS, ...Object.keys(map).filter(s => !SLOTS.includes(s))])].map(s => `<div class="slot"><img src="${esc(map[s] || 'images/' + s + '.jpg')}" alt="" onerror="this.src=BW.ph('${s}')"><div style="flex:1;min-width:0"><b>${s}</b><small class="mut" style="display:block;overflow:hidden;text-overflow:ellipsis">${esc(map[s] || 'images/' + s + '.jpg')}</small></div>
        <label class="btn sm">Upload<input type="file" accept="image/*" data-slot="${s}" hidden></label></div>`).join('')}
      <h2>Other image</h2><div class="card"><label class="f">Slot name (optional)</label><input id="ix-slot" placeholder="e.g. hero-tech"><label class="f">File</label><input type="file" id="ix-file" accept="image/*"><div class="btns"><button class="btn gold" id="ix-go">Upload</button></div></div>`;
    body.onchange = e => { const f = e.target.files && e.target.files[0], s = e.target.dataset.slot; if (f && s) upload(f, s); };
    $('#ix-go', body).onclick = () => { const f = $('#ix-file', body).files[0]; if (!f) return toast('Choose a file'); upload(f, $('#ix-slot', body).value.trim()); };
    $('#ix-bulk-go', body).onclick = () => bulkUpload(body);
  }
  function imageSlotName(file, prefix, index) {
    const base = String(file.name || 'image').replace(/\\.[^.]+$/, '').normalize('NFKD').replace(/[^a-zA-Z0-9]+/g, '-').replace(/^-+|-+$/g, '').toLowerCase().slice(0, 42) || 'image';
    const suffix = '-' + String(index + 1).padStart(2, '0');
    const stem = [prefix, base].filter(Boolean).join('-').slice(0, 40 - suffix.length);
    return stem + suffix;
  }
  async function bulkUpload(body) {
    const files = [...($('#ix-bulk-files', body).files || []), ...($('#ix-bulk-folder', body).files || [])].filter(f => f.type && f.type.startsWith('image/'));
    if (!files.length) return toast('Choose one or more image files first.');
    const go = $('#ix-bulk-go', body), progress = $('#ix-bulk-progress', body), results = $('#ix-bulk-results', body);
    go.disabled = true; results.innerHTML = ''; let done = 0, failed = 0;
    const prefix = $('#ix-bulk-prefix', body).value.trim().replace(/[^a-zA-Z0-9-]+/g, '-').toLowerCase();
    for (let i = 0; i < files.length; i++) {
      const file = files[i], slot = imageSlotName(file, prefix, i);
      progress.textContent = 'Uploading ' + (i + 1) + ' of ' + files.length + ': ' + file.name;
      try {
        const blob = await BW.shrink(file, 1600, .86);
        const fd = new FormData(); fd.append('file', blob, slot + '.jpg'); fd.append('slot', slot);
        const result = await BW.api('/api/admin/upload', { form: fd, timeout: 120000 });
        done++;
        results.insertAdjacentHTML('beforeend', '<p class="mut">✓ ' + esc(file.name) + ' → <b>' + esc(slot) + '</b></p>');
      } catch (e) {
        failed++;
        results.insertAdjacentHTML('beforeend', '<p class="bad">✕ ' + esc(file.name) + ': ' + esc(BW.explain(e)) + '</p>');
      }
    }
    progress.textContent = 'Finished: ' + done + ' uploaded, ' + failed + ' failed, ' + files.length + ' selected.';
    go.disabled = false; BW.cache = {};
    toast('Bulk image import finished: ' + done + ' uploaded, ' + failed + ' failed.');
    if (done) {
      const map = await BW.data('images', {}).catch(() => ({}));
      results.insertAdjacentHTML('beforeend', '<p class="good">Images are now available as named slots. Assign them to a page or card in the content editor.</p>');
    }
  }
  async function upload(file, slot) {
    toast('Uploading…');
    try {
      const b = await BW.shrink(file, 1600, .86);
      const fd = new FormData(); fd.append('file', b, (slot || 'upload') + '.jpg'); fd.append('slot', slot || '');
      const j = await BW.api('/api/admin/upload', { form: fd, timeout: 120000 });
      toast(j.note || 'Uploaded'); BW.cache = {}; images($('#a-body'));
    } catch (e) { err(e); }
  }

  /* ---------- feed ---------- */
  async function feed(body) {
    const list = await BW.data('feed', []);
    body.innerHTML = `<div class="btns" style="margin:0 0 10px"><button class="btn gold sm" id="f-add">+ New post</button><button class="btn sm" id="f-save">Save feed</button></div>
      <div id="f-list">${list.map((p, i) => `<div class="card" style="margin-bottom:8px"><span class="badge">${esc(p.type)}</span><b style="display:block">${esc(p.title)}</b><small class="mut">${esc((p.text || '').slice(0, 120))}</small><div class="btns"><button class="btn sm" data-e="${i}">Edit</button><button class="btn sm" data-up="${i}">↑</button><button class="btn sm" data-d="${i}">Delete</button></div></div>`).join('') || '<p class="mut">No posts yet.</p>'}</div><div id="f-form"></div>`;
    let items = list.slice();
    const draw = () => { body.querySelector('#f-list').innerHTML = items.map((p, i) => `<div class="card" style="margin-bottom:8px"><span class="badge">${esc(p.type)}</span><b style="display:block">${esc(p.title)}</b><small class="mut">${esc((p.text || '').slice(0, 120))}</small><div class="btns"><button class="btn sm" data-e="${i}">Edit</button><button class="btn sm" data-up="${i}">↑</button><button class="btn sm" data-d="${i}">Delete</button></div></div>`).join('') || '<p class="mut">No posts yet.</p>'; };
    const form = (p, i) => {
      const f = $('#f-form', body);
      f.innerHTML = `<div class="card"><h3 class="gold" style="font-size:1rem">${i === undefined ? 'New post' : 'Edit post'}</h3>
        <label class="f">Type</label><select id="fp-t"><option value="article">Article</option><option value="image">Image</option><option value="video">Video (YouTube)</option></select>
        <label class="f">Tag</label><input id="fp-g" value="${esc(p.tag || '')}">
        <label class="f">Title</label><input id="fp-n" value="${esc(p.title || '')}">
        <label class="f">Text</label><textarea id="fp-x" rows="3">${esc(p.text || '')}</textarea>
        <label class="f">Image slot or URL</label><input id="fp-s" value="${esc(p.slot || p.image || '')}">
        <label class="f">YouTube video ID (for videos)</label><input id="fp-y" value="${esc(p.yt || '')}" placeholder="11-character ID">
        <label class="f">Prompt for Generate Similar</label><input id="fp-p" value="${esc(p.prompt || '')}">
        <div class="btns"><button class="btn gold" id="fp-ok">${i === undefined ? 'Add post' : 'Update post'}</button><button class="btn" id="fp-c">Cancel</button></div></div>`;
      $('#fp-t', f).value = p.type || 'article';
      $('#fp-c', f).onclick = () => f.innerHTML = '';
      $('#fp-ok', f).onclick = () => {
        const n = $('#fp-n', f).value.trim(); if (!n) return toast('Title is needed');
        const o = { id: p.id || BW.uid(), type: $('#fp-t', f).value, tag: $('#fp-g', f).value.trim(), title: n, text: $('#fp-x', f).value.trim() };
        const s = $('#fp-s', f).value.trim(); if (/^https?:|^images\//.test(s)) o.image = s; else if (s) o.slot = s;
        const y = $('#fp-y', f).value.trim(); if (y) { o.yt = y; o.type = 'video'; }
        const pr = $('#fp-p', f).value.trim(); if (pr) o.prompt = pr;
        if (i === undefined) items.unshift(o); else items[i] = o;
        f.innerHTML = ''; draw(); toast('Added - press Save feed to publish');
      };
    };
    body.onclick = async e => {
      const t = e.target.closest('button'); if (!t) return;
      if (t.id === 'f-add') return form({}, undefined);
      if (t.id === 'f-save') {
        try { const j = await BW.api('/api/admin/data/feed', { method: 'PUT', body: items }); BW.cache.feed = items; toast(j.note || 'Saved'); } catch (e) { err(e); }
        return;
      }
      if (t.dataset.e !== undefined) return form(items[+t.dataset.e], +t.dataset.e);
      if (t.dataset.up !== undefined) { const i = +t.dataset.up; if (i > 0) [items[i - 1], items[i]] = [items[i], items[i - 1]]; draw(); }
      if (t.dataset.d !== undefined) { if (confirm('Delete this post?')) { items.splice(+t.dataset.d, 1); draw(); } }
    };
  }

  /* ---------- pages (JSON) ---------- */
  async function pages(body) {
    body.innerHTML = `<div class="banner">Edit site content as JSON. Save publishes it to the live site. Keep the same shape as the existing text.</div>
      <div class="chipbar">${PAGES.map(p => `<button class="chip" data-p="${p}">${p}</button>`).join('')}</div>
      <textarea id="pg-x" rows="18" style="font-family:monospace;font-size:.8rem"></textarea>
      <div class="btns"><button class="btn gold" id="pg-save">Save ${''}</button><button class="btn" id="pg-fmt">Check JSON</button></div>`;
    let name = 'site';
    const load = async n => {
      name = n; body.querySelectorAll('[data-p]').forEach(b => b.classList.toggle('on', b.dataset.p === n));
      const d = await BW.data(n, n === 'site' ? {} : []).catch(() => ({}));
      $('#pg-x', body).value = JSON.stringify(d, null, 2);
      $('#pg-save', body).textContent = 'Save ' + n;
    };
    body.onclick = e => { const c = e.target.closest('[data-p]'); if (c) load(c.dataset.p); };
    $('#pg-fmt', body).onclick = () => { try { JSON.parse($('#pg-x', body).value); toast('Valid JSON'); } catch (e) { toast('Not valid JSON: ' + e.message); } };
    $('#pg-save', body).onclick = async () => {
      let v; try { v = JSON.parse($('#pg-x', body).value); } catch (e) { return toast('Fix the JSON first'); }
      try { const j = await BW.api('/api/admin/data/' + name, { method: 'PUT', body: v }); BW.cache[name] = v; toast(j.note || 'Saved'); } catch (e) { err(e); }
    };
    load('site');
  }

  /* ---------- visual Technology content studio ---------- */
  async function technologyStudio(body) {
    let rows = await BW.data('technology', []).catch(() => []); rows = Array.isArray(rows) ? rows.slice() : [];
    const slots = await BW.data('images', {}).catch(() => ({}));
    body.innerHTML = '<div class="banner"><b>Technology Studio</b> — create a subject, add its explanation, choose an image slot and publish. Empty image slots stay hidden on the public site; unused uploads remain in Admin.</div><div class="row" style="justify-content:space-between"><h3 class="gold">Technology subjects</h3><button class="btn gold" id="ts-new">＋ New subject</button></div><div id="ts-list" class="grid"></div><div id="ts-editor"></div>';
    const list = $('#ts-list', body), editor = $('#ts-editor', body);
    const draw = () => { list.innerHTML = rows.map((r,i) => '<article class="card"><span class="badge">PUBLISHED SUBJECT</span>' + (r.slot && slots[r.slot] ? '<img src="'+esc(slots[r.slot])+'" alt="" style="width:100%;height:120px;object-fit:cover;border-radius:9px;margin:8px 0">' : '') + '<h3>'+esc(r.title||'Untitled')+'</h3><p class="mut">'+esc((r.text||'').slice(0,150))+'</p><div class="btns"><button class="btn sm" data-ts-edit="'+i+'">Edit</button><button class="btn sm" data-ts-up="'+i+'">↑</button><button class="btn sm" data-ts-down="'+i+'">↓</button><button class="btn sm" data-ts-del="'+i+'">Delete</button></div></article>').join('') || '<p class="mut">No published technology subjects yet. Add the first one.</p>'; };
    const form = (r, i) => { r = r || {}; i = i === undefined ? -1 : i;
      editor.innerHTML = '<section class="card"><h3 class="gold">' + (i < 0 ? 'Create technology subject' : 'Edit technology subject') + '</h3><label class="f">Subject title</label><input id="ts-title" maxlength="100" value="' + esc(r.title||'') + '" placeholder="e.g. Advanced Manufacturing"><label class="f">Short explanation</label><textarea id="ts-text" rows="4" maxlength="1800" placeholder="Explain what this technology is and why it matters…">' + esc(r.text||'') + '</textarea><label class="f">Detailed information</label><textarea id="ts-detail" rows="5" maxlength="5000" placeholder="Add the fuller explanation, principles, applications and learning path…">' + esc(r.detail||'') + '</textarea><label class="f">Key topics (comma separated)</label><input id="ts-points" value="' + esc((r.points||[]).join(', ')) + '" placeholder="principles, components, applications"><label class="f">Image slot (optional — assign an uploaded image later)</label><input id="ts-slot" list="ts-slots" value="' + esc(r.slot||'') + '" placeholder="e.g. tech-energy"><datalist id="ts-slots">' + [...new Set(Object.keys(slots).concat(rows.map(x=>x.slot).filter(Boolean)))].map(s=>'<option value="'+esc(s)+'">').join('') + '</datalist><label class="f">Specialist bot</label><select id="ts-bot"><option value="innovation-scout">barAngel Innovation Scout</option><option value="engineer-tutor">Engineer Study Tutor</option><option value="technologist-tutor">Technologist Study Tutor</option><option value="technician-tutor">Technician Study Tutor</option><option value="resource-scout">Resource Scout</option><option value="source-analyst">Source Analyst</option></select><div class="btns"><button class="btn gold" id="ts-publish">Publish now</button><button class="btn" id="ts-cancel">Cancel</button></div><p class="mut" id="ts-status" aria-live="polite"></p></section>';
      $('#ts-bot',editor).value = r.bot || 'innovation-scout'; $('#ts-cancel',editor).onclick = () => editor.replaceChildren();
      $('#ts-publish',editor).onclick = async () => { const title=$('#ts-title',editor).value.trim(), desc=$('#ts-text',editor).value.trim(); if(!title||!desc)return toast('Add a title and explanation before publishing.');
        const item={id:r.id||title.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,''),title:title,text:desc,detail:$('#ts-detail',editor).value.trim(),points:$('#ts-points',editor).value.split(',').map(x=>x.trim()).filter(Boolean),slot:$('#ts-slot',editor).value.trim(),bot:$('#ts-bot',editor).value};
        if(i<0)rows.push(item);else rows[i]=item; const btn=$('#ts-publish',editor);btn.disabled=true;$('#ts-status',editor).textContent='Publishing…';
        try { const j=await BW.api('/api/admin/data/technology',{method:'PUT',body:rows,timeout:60000}); BW.cache.technology=rows; editor.innerHTML='<div class="banner good">Published. '+esc(j.note||'Technology content saved.')+'</div>'; draw(); toast('Technology subject published'); }
        catch(e) { if(i<0)rows.pop();else rows[i]=r;btn.disabled=false;$('#ts-status',editor).textContent=BW.explain(e);toast('Publish failed — check backend connection and admin login.'); }
      };
    };
    body.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.id==='ts-new')return form({},-1);if(b.dataset.tsEdit!==undefined)return form(rows[+b.dataset.tsEdit],+b.dataset.tsEdit);if(b.dataset.tsDel!==undefined){const n=+b.dataset.tsDel;if(confirm('Delete this Technology subject from the public page?')){rows.splice(n,1);draw();editor.replaceChildren();}}if(b.dataset.tsUp!==undefined){const n=+b.dataset.tsUp;if(n>0)[rows[n-1],rows[n]]=[rows[n],rows[n-1]];draw();}if(b.dataset.tsDown!==undefined){const n=+b.dataset.tsDown;if(n<rows.length-1)[rows[n+1],rows[n]]=[rows[n],rows[n+1]];draw();}};
    draw();
  }

  /* ---------- owner-only channel and publication control ---------- */
  async function content(body) {
    let dataset = 'barangel_channels', channels = [], articles = [];
    body.innerHTML = '<div class="banner"><b>Owner-only content control.</b> Only a valid barAngel Admin session can publish changes. Public visitors can browse approved entries but cannot add, edit, reorder or remove the shared catalogue. External links are not automatically endorsed.</div><div class="tabs" id="bc-tabs"><button data-ds="barangel_channels">Channels & TV</button><button data-ds="barangel_articles">Articles & Publications</button></div><div class="row" style="justify-content:space-between"><h3 class="gold" id="bc-title">Approved channels</h3><button class="btn gold" id="bc-add">＋ Add item</button></div><div id="bc-list"></div><div id="bc-form"></div>';
    const load = async () => {
      channels = await BW.data('barangel_channels', []).catch(() => []);
      articles = await BW.data('barangel_articles', []).catch(() => []);
      channels = Array.isArray(channels) ? channels.slice() : [];
      articles = Array.isArray(articles) ? articles.slice() : [];
      draw();
    };
    const current = () => dataset === 'barangel_channels' ? channels : articles;
    const draw = () => {
      $('#bc-title', body).textContent = dataset === 'barangel_channels' ? 'Channels, TV and platforms' : 'Articles, books and publications';
      body.querySelectorAll('[data-ds]').forEach(b => b.classList.toggle('on', b.dataset.ds === dataset));
      const list = current();
      $('#bc-list', body).innerHTML = list.map((x,i) => '<article class="card" style="margin:8px 0"><div class="row" style="justify-content:space-between"><b>'+esc(x.title||'Untitled')+'</b><span class="badge">'+(x.approved===false?'Not approved':'Approved')+'</span></div><p class="mut">'+esc(x.category||x.platform||'')+' · '+esc(x.url||'')+'</p><div class="btns"><button class="btn sm" data-edit="'+i+'">Edit</button><button class="btn sm" data-up="'+i+'">↑</button><button class="btn sm" data-down="'+i+'">↓</button><button class="btn sm" data-toggle="'+i+'">'+(x.approved===false?'Approve':'Unapprove')+'</button><button class="btn sm" data-remove="'+i+'">Remove</button></div></article>').join('') || '<p class="mut">No items yet. Add the first approved source.</p>';
    };
    const edit = (item={}, index=-1) => {
      const isChannel = dataset === 'barangel_channels';
      const f = $('#bc-form', body);
      const fields = isChannel
        ? '<label class="f">Category</label><input id="bc-category" value="'+esc(item.category||'')+'" placeholder="LoveWorld TV / Study / Bible / barAngel"><label class="f">Platform</label><select id="bc-platform">'+['website','youtube','tv','publication','instagram','tiktok','radio','other'].map(v=>'<option '+(item.platform===v?'selected':'')+'>'+v+'</option>').join('')+'</select><label class="f">YouTube channel name (for approved video filtering)</label><input id="bc-channel-name" value="'+esc(item.channel_name||'')+'"><label class="f">Channel handle / ID</label><input id="bc-handle" value="'+esc(item.handle||'')+'"><label class="f">Embed URL (optional, e.g. YouTube playlist)</label><input id="bc-embed" value="'+esc(item.embed_url||'')+'">'
        : '<label class="f">Category</label><input id="bc-category" value="'+esc(item.category||'')+'" placeholder="barAngel Original / LoveWorld Article / Bible study"><label class="f">Source / author</label><input id="bc-source" value="'+esc(item.source||'')+'"><label class="f">Article body (original text only, do not paste copyrighted books or articles)</label><textarea id="bc-body" rows="6">'+esc(item.body||'')+'</textarea>';
      f.innerHTML = '<section class="card"><h3 class="gold">'+(index<0?'Add':'Edit')+' '+(isChannel?'channel / platform':'article / publication')+'</h3><label class="f">Title / name</label><input id="bc-name" maxlength="180" value="'+esc(item.title||'')+'"><label class="f">URL (HTTPS preferred)</label><input id="bc-url" type="url" value="'+esc(item.url||'')+'">'+fields+'<label class="f">Short description / summary</label><textarea id="bc-description" rows="3" maxlength="1800">'+esc(item.description||item.summary||'')+'</textarea><label class="f">Tags (comma separated)</label><input id="bc-tags" value="'+esc((item.tags||[]).join(', '))+'"><label class="f"><input type="checkbox" id="bc-approved" '+(item.approved===false?'':'checked')+'> Approved for the public barAngel feed</label><div class="btns"><button class="btn gold" id="bc-save">Save & publish</button><button class="btn" id="bc-cancel">Cancel</button></div><p class="mut" id="bc-status"></p></section>';
      $('#bc-cancel',f).onclick=()=>f.replaceChildren();
      $('#bc-save',f).onclick=async()=>{
        const title=$('#bc-name',f).value.trim(),url=$('#bc-url',f).value.trim();
        if(!title||!url||!/^https:\/\/[^ ]+/i.test(url))return toast('Enter a title and a valid HTTPS URL.');
        const row={...item,id:item.id||title.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,''),title,url,category:$('#bc-category',f).value.trim(),description:$('#bc-description',f).value.trim(),tags:$('#bc-tags',f).value.split(',').map(x=>x.trim()).filter(Boolean),approved:$('#bc-approved',f).checked};
        if(isChannel){row.platform=$('#bc-platform',f).value;row.channel_name=$('#bc-channel-name',f).value.trim();row.handle=$('#bc-handle',f).value.trim();row.embed_url=$('#bc-embed',f).value.trim();}
        else{row.source=$('#bc-source',f).value.trim();row.body=$('#bc-body',f).value.trim();row.summary=row.description;delete row.description;}
        const rows=current();if(index<0)rows.unshift(row);else rows[index]=row;
        const btn=$('#bc-save',f);btn.disabled=true;$('#bc-status',f).textContent='Publishing through the authenticated owner API…';
        try{const j=await BW.api('/api/admin/data/'+dataset,{method:'PUT',body:rows,timeout:60000});BW.cache[dataset]=rows;f.innerHTML='<div class="banner good">Saved. '+esc(j.note||'Published to the shared catalogue.')+'</div>';draw();toast('Owner content saved');}
        catch(e){if(index<0)rows.shift();else rows[index]=item;btn.disabled=false;$('#bc-status',f).textContent=BW.explain(e);toast('Save failed. The server did not confirm publication.');}
      };
    };
    $('#bc-tabs',body).onclick=e=>{const b=e.target.closest('[data-ds]');if(!b)return;dataset=b.dataset.ds;$('#bc-form',body).replaceChildren();draw();};
    $('#bc-add',body).onclick=()=>edit({},-1);
    $('#bc-list',body).onclick=async e=>{
      const b=e.target.closest('button');if(!b)return;const rows=current(),i=Number(b.dataset.edit??b.dataset.up??b.dataset.down??b.dataset.toggle??b.dataset.remove);if(!Number.isInteger(i)||!rows[i])return;
      if(b.dataset.edit!==undefined)return edit(rows[i],i);
      if(b.dataset.remove!==undefined){if(!confirm('Remove this shared item from the public catalogue?'))return;rows.splice(i,1);}
      else if(b.dataset.toggle!==undefined)rows[i].approved=rows[i].approved===false;
      else if(b.dataset.up!==undefined&&i>0)[rows[i-1],rows[i]]=[rows[i],rows[i-1]];
      else if(b.dataset.down!==undefined&&i<rows.length-1)[rows[i+1],rows[i]]=[rows[i],rows[i+1]];
      try{const j=await BW.api('/api/admin/data/'+dataset,{method:'PUT',body:rows,timeout:60000});BW.cache[dataset]=rows;draw();toast(j.note||'Shared content updated');}
      catch(err){await load();toast('Could not publish this change: '+BW.explain(err));}
    };
    await load();
  }

  /* ---------- API manager ---------- */
  async function apis(body) {
    let data;
    try { data = await BW.api('/api/admin/apis'); } catch (e) { body.innerHTML = `<p class="bad">${esc(BW.explain(e))}</p>`; return; }
    const list = data.apis || [];
    body.innerHTML = `<div class="banner"><b>API Control Centre · ${list.length} provider records.</b> All built-in chat, image, video and speech providers are listed below. Add, edit, enable, test and reorder them. Add an OpenAI-compatible provider or import up to 30 at once. Keys are sent to the authenticated backend and are never placed in public frontend code. Runtime keys need persistent storage or a private server-side environment backup.</div>
      <div class="btns" style="margin:0 0 10px"><button class="btn gold sm" id="ap-new">+ Add API</button><button class="btn sm" id="ap-bulk">Bulk import</button><button class="btn sm" id="ap-reset">Reset to defaults</button><button class="btn sm" id="ap-diagnostics">Check connections</button></div>
      <div id="ap-diagnostics-result" class="card mut" style="margin:0 0 12px">Connection check is read-only. It does not spend generation credits.</div>
      <div id="ap-list">${['chat', 'image', 'video', 'stt'].map(t => {
      const arr = list.filter(a => a.type === t);
      return `<h2>${t.toUpperCase()} <small class="mut">fallback order</small></h2>` + (arr.map((a, i) => `<div class="apirow">
          <div class="row" style="justify-content:space-between"><b>${esc(a.name)}</b><span class="${a.ready ? 'ok' : 'mut'}" style="font-size:.8rem">${a.ready ? 'ready' : esc(a.why_not || 'off')}</span></div>
          <small class="mut">${esc(a.model || '')} · ${esc(a.adapter)} · key ${a.has_key ? esc(a.key_hint || 'keyless') : 'missing'}</small>
          ${a.usage && a.usage.last_error ? `<small class="bad" style="display:block">Last error: ${esc(a.usage.last_error).slice(0, 140)}</small>` : ''}
          <small class="mut">ok ${a.usage ? a.usage.ok : 0} · failed ${a.usage ? a.usage.fail : 0}</small>
          <div class="btns"><button class="btn sm" data-test="${a.id}">Test</button><button class="btn sm" data-tog="${a.id}"><span class="sw ${a.enabled ? 'on' : ''}" style="display:inline-block;vertical-align:middle"></span> ${a.enabled ? 'On' : 'Off'}</button>
          <button class="btn sm" data-mv="${a.id}" data-dir="-1">↑</button><button class="btn sm" data-mv="${a.id}" data-dir="1">↓</button><button class="btn sm" data-edit="${a.id}">Edit</button><button class="btn sm" data-del="${a.id}">Delete</button></div>
          <div class="mut" data-res="${a.id}" style="font-size:.8rem;margin-top:4px"></div></div>`).join('') || '<p class="mut">None.</p>');
    }).join('')}</div><div id="ap-form"></div>`;

    const form = a => {
      const f = $('#ap-form', body); a = a || {};
      f.innerHTML = `<div class="card"><h3 class="gold" style="font-size:1rem">${a.id ? 'Edit ' + esc(a.name) : 'Add an API'}</h3>
        <label class="f">Name</label><input id="ax-n" value="${esc(a.name || '')}">
        <label class="f">Type</label><select id="ax-t"><option value="chat">chat</option><option value="image">image</option><option value="video">video</option><option value="stt">stt (speech to text)</option></select>
        <label class="f">Adapter</label><select id="ax-a"></select>
        <label class="f">Base URL (https)</label><input id="ax-b" value="${esc(a.base_url || '')}" placeholder="https://api.example.com/v1">
        <label class="f">Model</label><input id="ax-m" value="${esc(a.model || '')}">
        <label class="f">Vision model (chat, optional)</label><input id="ax-v" value="${esc(a.vision_model || '')}">
        <label class="f">Key environment name</label><input id="ax-k" value="${esc(a.key_env || '')}" placeholder="MY_PROVIDER_KEY">
        <label class="f">API key ${a.has_key ? '(leave blank to keep the saved key)' : ''}</label><input id="ax-key" type="password" autocomplete="off" placeholder="${a.has_key ? '••••' + esc(a.key_hint || '') : 'paste key'}">
        <label class="f">Note</label><input id="ax-no" value="${esc(a.note || '')}">
        <div class="btns"><button class="btn gold" id="ax-ok">Save API</button><button class="btn" id="ax-c">Cancel</button></div></div>`;
      const fillAdapters = t => { $('#ax-a', f).innerHTML = (ADAPTERS[t] || []).map(x => `<option ${x === a.adapter ? 'selected' : ''}>${x}</option>`).join(''); };
      $('#ax-t', f).value = a.type || 'chat'; fillAdapters($('#ax-t', f).value);
      $('#ax-t', f).onchange = e => fillAdapters(e.target.value);
      $('#ax-c', f).onclick = () => f.innerHTML = '';
      $('#ax-ok', f).onclick = async () => {
        const payload = { id: a.id, name: $('#ax-n', f).value.trim(), type: $('#ax-t', f).value, adapter: $('#ax-a', f).value, base_url: $('#ax-b', f).value.trim(), model: $('#ax-m', f).value.trim(), vision_model: $('#ax-v', f).value.trim(), key_env: $('#ax-k', f).value.trim(), note: $('#ax-no', f).value.trim(), enabled: a.enabled !== false, api_key: $('#ax-key', f).value.trim() };
        try { await BW.api('/api/admin/apis', { body: payload }); toast('Saved'); apis(body); } catch (e) { err(e); }
      };
    };
    $('#ap-bulk', body).onclick = () => {
      const f = $('#ap-form', body);
      f.innerHTML = `<div class="card"><h3 class="gold">Bulk provider import</h3>
        <p class="mut">Paste a JSON array of provider objects. You can import up to 30 OpenAI-compatible chat/image/video/speech endpoints. Keys are sent only to this authenticated backend; never paste keys into public GitHub files.</p>
        <textarea id="ap-bulk-json" rows="12" spellcheck="false" style="font-family:monospace;font-size:.8rem" placeholder='[{"id":"groq-chat","name":"Groq","type":"chat","adapter":"openai_chat","base_url":"https://api.groq.com/openai/v1","model":"openai/gpt-oss-120b","api_key":"PASTE_KEY_HERE"}]'></textarea>
        <div class="btns"><button class="btn gold" id="ap-bulk-save">Import providers</button><button class="btn" id="ap-bulk-cancel">Cancel</button></div>
        <small class="mut">For Groq, Gemini-compatible, OpenRouter and other providers, use each provider's own documented endpoint and model ID. Free access and quotas are controlled by each provider.</small></div>`;
      $('#ap-bulk-cancel', f).onclick = () => f.innerHTML = '';
      $('#ap-bulk-save', f).onclick = async () => {
        try {
          const providers = JSON.parse($('#ap-bulk-json', f).value);
          if (!Array.isArray(providers)) throw new Error('Paste a JSON array.');
          const result = await BW.api('/api/admin/apis/bulk', { body: { providers }, timeout: 60000 });
          toast('Imported ' + (result.saved || []).length + ' provider(s)');
          if (result.errors && result.errors.length) toast(result.errors.join(' '), 6000);
          apis(body);
        } catch (e) { toast('Import failed: ' + (e.message || e), 6000); }
      };
    };
    $('#ap-new', body).onclick = () => form({});
    $('#ap-reset', body).onclick = async () => { if (!confirm('Reset all APIs to the built-in defaults? Saved keys stay on the server.')) return; try { await BW.api('/api/admin/apis/reset', { method: 'POST' }); apis(body); } catch (e) { err(e); } };
    body.onclick = async e => {
      const t = e.target.closest('button'); if (!t) return;
      const id = t.dataset.test || t.dataset.tog || t.dataset.mv || t.dataset.del || t.dataset.edit;
      try {
        if (t.id === 'ap-diagnostics') {
          const panel = $('#ap-diagnostics-result', body);
          panel.textContent = 'Checking backend and configured providers…';
          const d = await BW.api('/api/diagnostics', { timeout: 15000 });
          const cloud = d.cloud_worker || {};
          const cloudLine = cloud.configured
            ? (cloud.reachable ? 'Worker reachable' : 'Worker not verified') +
              ' · LLM ' + (cloud.llm ? 'bound' : 'not bound') +
              ' · Supabase ' + (cloud.storage ? 'configured' : 'not configured') +
              ' · D1 ' + (cloud.metadata ? 'bound' : 'not bound')
            : 'Cloud Worker URL is not configured on the backend';
          const groups = Object.entries(d.providers || {}).map(([kind, rows]) =>
            '<p><b>' + esc(kind.toUpperCase()) + '</b> · ' +
            rows.filter(x => x.ready).length + '/' + rows.length +
            ' configured and enabled</p>').join('');
          panel.innerHTML = '<b>Connection diagnostics</b><p>' + esc(cloudLine) +
            '</p>' + groups + '<small class="mut">' +
            esc(d.policy || 'Readiness is configuration, not a generation test.') +
            '</small>';
        }
        else if (t.dataset.test) { const r = $(`[data-res="${id}"]`, body); r.textContent = 'Testing…'; const j = await BW.api(`/api/admin/apis/${id}/test`, { method: 'POST', timeout: 60000 }); r.innerHTML = j.ok ? `<span class="ok">Works</span> · ${esc(j.message || '')}${j.ms ? ' · ' + j.ms + ' ms' : ''}` : `<span class="bad">${esc(j.error || 'Failed')}</span>`; }
        else if (t.dataset.tog) { await BW.api(`/api/admin/apis/${id}/toggle`, { method: 'POST' }); apis(body); }
        else if (t.dataset.mv) { await BW.api(`/api/admin/apis/${id}/move`, { body: { dir: +t.dataset.dir } }); apis(body); }
        else if (t.dataset.del) { if (confirm('Delete this API?')) { await BW.api(`/api/admin/apis/${id}`, { method: 'DELETE' }); apis(body); } }
        else if (t.dataset.edit) form(list.find(x => x.id === id));
      } catch (er) { err(er); }
    };
  }

  /* ---------- settings ---------- */
  async function settings(body) {
    let st = {};
    try { st = await BW.api('/api/admin/status', { timeout: 60000 }); } catch (e) { /* show below */ }
    body.innerHTML = `<div class="card"><h3 class="gold" style="font-size:1rem">GitHub publishing</h3>
        <div class="kv"><span>Connected</span><b class="${st.github ? 'ok' : 'bad'}">${st.github ? 'yes' : 'no'}</b><span>YouTube key</span><b class="${st.youtube ? 'ok' : 'mut'}">${st.youtube ? 'set' : 'not set'}</b></div>
        <p class="mut" style="font-size:.82rem;margin-top:8px">${st.github ? '' : 'Set GITHUB_TOKEN and GITHUB_REPO on your host to publish admin changes to the live site.'}</p></div>
      <div class="card"><h3 class="gold" style="font-size:1rem">Change password</h3>
        <label class="f">Current password</label><input id="pw-o" type="password" autocomplete="current-password">
        <label class="f">New password (8+ characters)</label><input id="pw-n" type="password" autocomplete="new-password">
        <div class="btns"><button class="btn gold" id="pw-go">Change password</button></div>
        <p class="mut" style="font-size:.8rem;margin-top:8px">Changing it here takes effect now. To keep it after a server restart, also update ADMIN_PASSWORD_HASH in your host's environment settings.</p></div>
      <div class="btns"><button class="btn" id="a-out2">Log out</button></div>`;
    $('#pw-go', body).onclick = async () => {
      const o = $('#pw-o', body).value, n = $('#pw-n', body).value;
      try { const j = await BW.api('/api/admin/password', { body: { old: o, new: n } }); toast('Password changed'); if (j.hash) console.info('New ADMIN_PASSWORD_HASH:', j.hash); } catch (e) { err(e); }
    };
    $('#a-out2', body).onclick = logout;
  }

  function logout() { sessionStorage.removeItem('bw_admin'); cur = null; $('#a-out').classList.add('hide'); login('You are logged out.'); }

  BW.boot = function () { };
  document.addEventListener('DOMContentLoaded', () => {
    BW.paintIcons();
    $('#a-out').onclick = logout;
    if (BW.adminToken()) home(); else login();
  });
  if (document.readyState !== 'loading') { if (BW.adminToken()) home(); else login(); }
})();
