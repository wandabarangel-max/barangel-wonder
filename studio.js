/* barAngel Wonder AI - Studio (image, video, image-to-image) and Movie Hub (script -> storyboard -> clips -> reel) */
(function () {
  const BW = window.BW, $ = BW.$, esc = BW.esc;
  const ASPECTS = ['1:1', '16:9', '9:16', '4:3'];
  const S = { tab: 'image', aspect: '1:1', ref: null, busy: false, plan: null, scenes: [] };

  function refBox(id) {
    return `<label class="f">Reference image (optional)</label>
      <label class="drop" id="${id}-drop">${S.ref ? `<img src="${S.ref.url}" alt="">` : '<span>Tap to add a photo for image-to-image or image-to-video</span>'}<input type="file" accept="image/*" hidden id="${id}-file"></label>
      ${S.ref ? `<div class="btns"><button class="btn sm" id="${id}-clear">Remove reference</button></div>` : ''}`;
  }
  async function setRef(file) {
    const b = await BW.shrink(file, 1024, .85), data = await BW.blobToDataURL(b);
    S.ref = { url: data, data };
  }
  function bindRef(root, id, rerender) {
    const f = $('#' + id + '-file', root); if (!f) return;
    f.addEventListener('change', async e => { if (e.target.files[0]) { await setRef(e.target.files[0]); rerender(); } });
    const c = $('#' + id + '-clear', root); if (c) c.onclick = () => { S.ref = null; rerender(); };
  }
  function ratio() { return `<div class="chipbar">${ASPECTS.map(a => `<button class="chip ${a === S.aspect ? 'on' : ''}" data-ar="${a}">${a}</button>`).join('')}</div>`; }

  function resultHTML(kind, mediaId, provider) {
    return `<div class="out" data-r="${kind}"><small class="mut">${esc(provider || '')}</small><div data-m></div>
      <div class="btns"><button class="btn sm" data-dl>Download</button><button class="btn sm" data-anim>Animate</button><button class="btn sm pur" data-ask>Ask Wonder</button></div></div>`;
  }
  async function showResult(box, blob, kind, prompt, provider) {
    const url = URL.createObjectURL(blob);
    const m = box.querySelector('[data-m]');
    m.innerHTML = kind === 'image' ? `<img src="${url}" alt="">` : `<video src="${url}" controls playsinline autoplay loop></video>`;
    box.querySelector('[data-dl]').onclick = () => BW.download(blob, 'barangel-' + Date.now() + '.' + BW.ext(blob));
    box.querySelector('[data-ask]').onclick = () => BW.ask(`Help me improve this ${kind} prompt and suggest a next step: ${prompt}`);
    const an = box.querySelector('[data-anim]');
    if (an) an.onclick = async () => { S.ref = { url, data: await BW.blobToDataURL(await BW.shrink(blob, 1024)) }; S.tab = 'video'; render(); };
    await BW.gen.saveGallery({ blob, kind, prompt, provider });
  }

  /* ---------- image ---------- */
  function imageTab(root) {
    root.innerHTML = `<label class="f">Describe the image</label><textarea id="s-p" rows="3" placeholder="A golden lion made of light over Mbale hills, cinematic">${esc(S.prompt || '')}</textarea>
      ${refBox('s-img')}<label class="f">Shape</label>${ratio()}
      <div class="btns"><button class="btn gold" id="s-go">${BW.icon('image', 18)} ${S.ref ? 'Image to image' : 'Text to image'}</button></div>
      <div id="s-out"></div>`;
  }
  async function imageGo(root) {
    const prompt = $('#s-p', root).value.trim(); if (!prompt) return BW.toast('Describe the image first');
    S.prompt = prompt; const out = $('#s-out', root);
    out.innerHTML = `<div class="card"><span class="spin"></span> Painting… (free engines can take up to a minute)</div>`;
    try {
      const r = await BW.gen.image({ prompt, aspect: S.aspect, image: S.ref ? S.ref.data : null });
      out.innerHTML = `<div class="card">${resultHTML('image', null, r.provider)}</div>`;
      await showResult(out.querySelector('.card'), r.blob, 'image', prompt, r.provider);
    } catch (e) { out.innerHTML = `<div class="banner bad">${esc(BW.explain(e))}</div>`; }
  }

  /* ---------- video ---------- */
  function videoTab(root) {
    root.innerHTML = `<label class="f">Describe the video</label><textarea id="s-p" rows="3" placeholder="A slow cinematic drone shot over a golden city at sunrise">${esc(S.prompt || '')}</textarea>
      ${refBox('s-vid')}<div class="btns"><button class="btn gold" id="s-go">${BW.icon('film', 18)} ${S.ref ? 'Image to video' : 'Text to video'}</button></div>
      <p class="mut" style="font-size:.8rem;margin-top:8px">Videos take 1-4 minutes. Keep the app open while it works.</p><div id="s-out"></div>`;
  }
  async function videoGo(root) {
    const prompt = $('#s-p', root).value.trim(); if (!prompt && !S.ref) return BW.toast('Describe the video or add an image');
    S.prompt = prompt; const out = $('#s-out', root);
    out.innerHTML = `<div class="card"><div class="prog"><i id="s-bar" style="width:8%"></i></div><p id="s-st" class="mut" style="margin-top:8px"><span class="spin"></span> Starting…</p></div>`;
    try {
      const r = await BW.gen.video({ prompt, image: S.ref ? S.ref.data : null, onProgress: j => { $('#s-st', out).innerHTML = `<span class="spin"></span> ${esc(j.status || 'working')}…`; $('#s-bar', out).style.width = '55%'; } });
      out.innerHTML = `<div class="card">${resultHTML('video', null, r.provider)}</div>`;
      await showResult(out.querySelector('.card'), r.blob, 'video', prompt, r.provider);
    } catch (e) { out.innerHTML = `<div class="banner bad">${esc(BW.explain(e))}</div>`; }
  }

  /* ---------- movie hub ---------- */
  function movieTab(root) {
    root.innerHTML = `<div class="banner">Write an idea. Wonder AI plans the film, draws a storyboard, then makes a short clip per scene. Free engines are limited, so start with 3 scenes.</div>
      <label class="f">Your story idea</label><textarea id="m-idea" rows="3" placeholder="In Mbale, a young engineer builds a robot that helps farmers">${esc(S.idea || '')}</textarea>
      <label class="f">Scenes</label><div class="chipbar">${[2, 3, 4].map(n => `<button class="chip ${n === (S.n || 3) ? 'on' : ''}" data-n="${n}">${n}</button>`).join('')}</div>
      <div class="btns"><button class="btn gold" id="m-plan">Plan the film</button></div><div id="m-out"></div>`;
  }
  async function moviePlan(root) {
    const idea = $('#m-idea', root).value.trim(); if (!idea) return BW.toast('Write your story idea');
    S.idea = idea; const out = $('#m-out', root), n = S.n || 3;
    out.innerHTML = `<div class="card"><span class="spin"></span> Writing the plan…</div>`;
    try {
      const txt = await BW.gen.text(`Idea: ${idea}\nReturn JSON exactly: {"title":"","logline":"","style":"","scenes":[{"title":"","narration":"","image_prompt":"","video_prompt":""}]} with ${n} scenes. Keep each character's look identical in every prompt. Each video_prompt describes about 10 seconds of motion.`, { mode: 'json', max: 1800 });
      const plan = BW.parseJSON(txt);
      S.plan = plan; S.scenes = plan.scenes.slice(0, n).map(s => ({ ...s, img: null, vid: null }));
      renderBoard(out);
    } catch (e) { out.innerHTML = `<div class="banner bad">${esc(BW.explain(e))}</div>`; }
  }
  function renderBoard(out) {
    out.innerHTML = `<div class="card"><h3 class="gold">${esc(S.plan.title || 'Untitled film')}</h3><p class="mut">${esc(S.plan.logline || '')}</p><small class="mut">${esc(S.plan.style || '')}</small></div>
      ${S.scenes.map((s, i) => `<div class="scene" data-s="${i}"><b>Scene ${i + 1}: ${esc(s.title || '')}</b><p class="mut" style="font-size:.85rem;margin:4px 0">${esc(s.narration || '')}</p>
        <div class="btns" style="margin-top:4px"><button class="btn sm" data-a="img">${s.img ? 'Redraw storyboard' : 'Draw storyboard'}</button><button class="btn sm" data-a="vid" ${s.img ? '' : 'disabled'}>${s.vid ? 'Remake clip' : 'Make clip'}</button></div>
        <div class="th">${s.img ? `<img src="${s.img}" alt="">` : ''}${s.vid ? `<video src="${s.vid}" controls playsinline></video>` : ''}</div></div>`).join('')}
      <div class="btns"><button class="btn gold" id="m-all">Draw all storyboards</button><button class="btn pur" id="m-reel" ${S.scenes.some(s => s.vid) ? '' : 'disabled'}>Play reel</button></div><div id="m-reelbox"></div>`;
    out.onclick = async e => {
      const b = e.target.closest('[data-a]'); const sc = e.target.closest('[data-s]');
      if (b && sc) { const i = +sc.dataset.s; if (b.dataset.a === 'img') await drawScene(i, out); else await clipScene(i, out); }
      if (e.target.id === 'm-all') { for (let i = 0; i < S.scenes.length; i++) await drawScene(i, out); }
      if (e.target.id === 'm-reel') playReel(out);
    };
  }
  async function drawScene(i, out) {
    const s = S.scenes[i]; BW.toast('Drawing scene ' + (i + 1) + '…');
    try { const r = await BW.gen.image({ prompt: `${S.plan.style || ''}. ${s.image_prompt}`, aspect: '16:9' }); s.img = await BW.blobToDataURL(r.blob); renderBoard(out); }
    catch (e) { BW.toast(BW.explain(e)); }
  }
  async function clipScene(i, out) {
    const s = S.scenes[i]; if (!s.img) return;
    BW.toast('Making clip ' + (i + 1) + ' - 1-4 minutes');
    try {
      const b = await (await fetch(s.img)).blob();
      const r = await BW.gen.video({ prompt: s.video_prompt, image: await BW.blobToDataURL(await BW.shrink(b, 1024)) });
      s.vid = URL.createObjectURL(r.blob); await BW.gen.saveGallery({ blob: r.blob, kind: 'video', prompt: s.video_prompt, provider: r.provider });
      renderBoard(out);
    } catch (e) { BW.toast(BW.explain(e)); }
  }
  function playReel(out) {
    const clips = S.scenes.filter(s => s.vid); if (!clips.length) return;
    const box = $('#m-reelbox', out); let k = 0;
    box.innerHTML = `<div class="card"><video id="reel" controls playsinline style="width:100%;border-radius:12px"></video><p class="mut" id="reel-t" style="margin-top:6px"></p></div>`;
    const v = $('#reel', box);
    const go = () => { v.src = clips[k].vid; $('#reel-t', box).textContent = `Scene ${S.scenes.indexOf(clips[k]) + 1} of ${S.scenes.length}`; v.play().catch(() => { }); };
    v.onended = () => { k++; if (k < clips.length) go(); else $('#reel-t', box).textContent = 'End of reel'; };
    go();
  }

  /* ---------- Studio view ---------- */
  function render() {
    const root = $('#v-studio');
    const tabs = [['image', 'Image'], ['video', 'Video'], ['movie', 'Movie Hub']];
    root.innerHTML = `<h2 class="gold" style="margin-top:0">Studio</h2><div class="tabs">${tabs.map(t => `<button data-t="${t[0]}" class="${S.tab === t[0] ? 'on' : ''}">${t[1]}</button>`).join('')}</div><div id="st-body"></div>`;
    const body = $('#st-body', root);
    if (S.tab === 'image') { imageTab(body); $('#s-go', body).onclick = () => imageGo(body); bindRef(body, 's-img', render); }
    if (S.tab === 'video') { videoTab(body); $('#s-go', body).onclick = () => videoGo(body); bindRef(body, 's-vid', render); }
    if (S.tab === 'movie') { movieTab(body); $('#m-plan', body).onclick = () => moviePlan(body); body.onclick = e => { const n = e.target.closest('[data-n]'); if (n) { S.n = +n.dataset.n; render(); } }; }
    $$t(root);
    if (S.tab !== 'movie') body.querySelectorAll('[data-ar]').forEach(b => b.onclick = () => { S.aspect = b.dataset.ar; render(); });
    BW.paintIcons(root);
  }
  function $$t(root) { root.querySelectorAll('.tabs [data-t]').forEach(b => b.onclick = () => { S.tab = b.dataset.t; render(); }); }

  BW.studio = {
    open(o = {}) {
      if (o.tab) S.tab = o.tab; if (o.prompt !== undefined) S.prompt = o.prompt;
      if (o.image) S.ref = { url: o.image, data: o.image };
      BW.go('studio');
    }
  };
  BW.views.studio = { show() { render(); } };
  BW.views.movie = { show() { S.tab = 'movie'; BW.go('studio'); } };
  // movie hub also reachable from More: route 'movie' -> studio tab
  const origRoute = BW.route;
  // the router shows #v-movie; redirect there to studio instead
  window.addEventListener('hashchange', () => { if (location.hash === '#movie') { S.tab = 'movie'; BW.go('studio'); } });
})();
