/* barAngel Wonder AI - Explore: built-in search (Wikipedia, OpenAlex scholar, Internet Archive, DuckDuckGo, YouTube) + Scripture Lab */
(function () {
  const BW = window.BW, $ = BW.$, esc = BW.esc;
  const SRC = [['all', 'All'], ['web', 'Live Web'], ['wiki', 'Wikipedia'], ['papers', 'Scholar'], ['archive', 'Archive'], ['ddg', 'Web'], ['video', 'YouTube'], ['images', 'Images']];
  const ICON = { web: 'globe', wiki: 'book', papers: 'cap', archive: 'download', ddg: 'globe', video: 'play', images: 'image' };
  const LABEL = { brave: 'Live Web Search', wikipedia: 'Wikipedia', papers: 'Scholar', archive: 'Archive', duckduckgo: 'Web', youtube: 'YouTube', images: 'Wikimedia Commons' };
  const S = { src: 'all', q: '' };

  function resultCard(r, key) {
    const isVid = r.source === 'youtube' && r.id;
    const thumb = r.thumb || (isVid ? `https://img.youtube.com/vi/${r.id}/mqdefault.jpg` : '');
    return `<div class="res">${thumb ? `<img loading="lazy" src="${esc(thumb)}" alt="">` : `<span class="chip" style="height:fit-content">${BW.icon(ICON[key] || 'globe', 16)}</span>`}
      <div style="min-width:0;flex:1"><span class="src-b">${esc(LABEL[r.source] || r.source)}</span><h4>${esc(r.title || '')}</h4><p>${esc(r.snippet || '')}</p>
      <div class="btns" style="margin-top:6px">
        ${isVid ? `<button class="btn sm gold" data-play="${esc(r.id)}" data-t="${esc(r.title)}">▶ Watch</button>` : `<a class="btn sm" target="_blank" rel="noopener" href="${esc(r.url)}">Open</a>`}
        ${r.download ? `<a class="btn sm" target="_blank" rel="noopener" href="${esc(r.download)}">Download</a>` : ''}
        ${!isVid && r.url && r.source !== 'images' ? `<button class="btn sm" data-read="${esc(r.url)}">Read page</button>` : ''}
        <button class="btn sm" data-save-resource="${esc(encodeURIComponent(JSON.stringify(r)))}">＋ Save</button>
        <button class="btn sm pur" data-ask="${esc((r.title || '') + ' ' + (r.url || ''))}">Ask Wonder</button>
      </div></div></div>`;
  }

  function resultsHTML(data) {
    const res = data.results || {}, errs = data.errors || {};
    let h = '';
    for (const [k] of SRC.slice(1)) {
      if (!res[k]) continue;
      const items = res[k];
      h += `<h2 style="font-size:1rem">${esc(LABEL[(items[0] || {}).source] || k)} <small class="mut">${items.length}</small></h2>` +
        (items.length ? items.map(r => resultCard(r, k)).join('') : `<p class="mut">No results.</p>`);
    }
    const eKeys = Object.keys(errs);
    if (eKeys.length) h += `<p class="mut" style="font-size:.8rem;margin-top:10px">Some sources are slow or unavailable right now: ${eKeys.map(esc).join(', ')}.</p>`;
    if (!h) h = '<p class="mut">No results. Try another word.</p>';
    if (!data.youtube_key) h += `<p class="mut" style="font-size:.78rem;margin-top:8px">YouTube results use a public fallback until the owner adds YOUTUBE_KEY.</p>`;
    if (!data.brave_key) h += `<p class="mut" style="font-size:.78rem;margin-top:8px">Live Web Search needs the optional BRAVE_SEARCH_KEY. Wikipedia, Scholar, Archive and public Web sources remain available.</p>`;
    return h;
  }

  async function run(q, src, box) {
    S.q = q; S.src = src || 'all';
    box.innerHTML = `<div class="tabs">${SRC.map(s => `<button data-s="${s[0]}" class="${s[0] === S.src ? 'on' : ''}">${s[1]}</button>`).join('')}</div><div class="card" role="status" aria-live="polite" style="margin:0"><span class="spin"></span> Searching public libraries, research indexes, archives and video sources…</div>`;
    try {
      const d = await BW.api('/api/search?q=' + encodeURIComponent(q) + '&src=' + S.src, { timeout: 60000 });
      box.innerHTML = `<div class="tabs">${SRC.map(s => `<button data-s="${s[0]}" class="${s[0] === S.src ? 'on' : ''}">${s[1]}</button>`).join('')}</div>` + resultsHTML(d);
    } catch (e) { box.innerHTML = `<div class="banner bad">${esc(BW.explain(e))}</div>`; }
  }

  function wire(box) {
    box.onclick = e => {
      const s = e.target.closest('[data-s]'); if (s && S.q) return run(S.q, s.dataset.s, box);
      const p = e.target.closest('[data-play]'); if (p) return BW.player.play(p.dataset.play, p.dataset.t);
      const rd = e.target.closest('[data-read]'); if (rd) { readPage(rd.dataset.read); return; }
      const sv = e.target.closest('[data-save-resource]'); if (sv) { try { const item=JSON.parse(decodeURIComponent(sv.dataset.saveResource)); BW.learning?.save(item); BW.toast('Saved to your barAngel Library'); } catch (_) { BW.toast('Could not save this resource'); } return; }
      const a = e.target.closest('[data-ask]'); if (a) return BW.ask('Explain this and how it connects to what I am studying: ' + a.dataset.ask);
    };
  }

  async function readPage(url) {
    const target = String(url || '');
    if (!/^https?:\/\//i.test(target)) { BW.toast('This article address is not valid.'); return; }
    BW.go('wonder');
    setTimeout(async () => {
      BW.wonderTab && BW.wonderTab('browse');
      const box = $('#browse-body');
      if (!box) return;
      box.classList.add('wonder-article-open');
      box.innerHTML = '<section class="wonder-article-view"><header class="wonder-article-toolbar"><button type="button" class="btn sm" id="wonder-article-back">← Back to results</button><span>WONDER AI · READING SPACE</span><a class="btn sm" href="' + esc(target) + '" target="_blank" rel="noopener noreferrer">Original site ↗</a></header><iframe class="wonder-article-frame" src="' + esc(target) + '" title="Article reader" loading="eager" referrerpolicy="strict-origin-when-cross-origin"></iframe><div class="wonder-article-extract" id="wonder-article-extract">Preparing readable article text…</div></section>';
      $('#wonder-article-back', box).onclick = () => { box.classList.remove('wonder-article-open'); BW.searchUI(box); };
      try {
        const page = await BW.api('/api/browse', { method: 'POST', body: { url: target }, timeout: 30000 });
        const extract = $('#wonder-article-extract', box);
        if (extract) extract.innerHTML = '<details open><summary>Readable article text</summary><h2>' + esc(page.title || target) + '</h2>' + (page.description ? '<p>' + esc(page.description) + '</p>' : '') + '<article>' + esc(page.text || 'The publisher did not provide extractable text. Use the page above or original site link.') + '</article></details>';
      } catch (e) {
        const extract = $('#wonder-article-extract', box);
        if (extract) extract.innerHTML = '<p>The article page is shown above when the publisher permits in-app display. If it is blocked, use the Original site link.</p>';
      }
    }, 90);
  }

  // Shared article reader entry point for Explore, Channels & other Wonder surfaces.
  BW.openArticle = readPage;

  /* search panel usable in Explore view and the Browse pane of Wonder AI */
  BW.searchUI = box => {
    box.innerHTML = `<form id="sx-f" class="row" style="margin-bottom:10px"><input id="sx-q" type="search" placeholder="Search the world's knowledge…" value="${esc(S.q)}"><button class="btn gold sm" type="submit">Search</button></form><div id="sx-r"></div>`;
    const r = $('#sx-r', box);
    $('#sx-f', box).onsubmit = e => { e.preventDefault(); const q = $('#sx-q', box).value.trim(); if (q) run(q, S.src, r); };
    wire(r);
    if (S.q) run(S.q, S.src, r);
  };

  /* ---------- Scripture Lab: gematria, equidistant letter sequences (ELS), shuffled control ---------- */
  const HEB = { 'א': 1, 'ב': 2, 'ג': 3, 'ד': 4, 'ה': 5, 'ו': 6, 'ז': 7, 'ח': 8, 'ט': 9, 'י': 10, 'כ': 20, 'ל': 30, 'מ': 40, 'נ': 50, 'ס': 60, 'ע': 70, 'פ': 80, 'צ': 90, 'ק': 100, 'ר': 200, 'ש': 300, 'ת': 400, 'ך': 20, 'ם': 40, 'ן': 50, 'ף': 80, 'ץ': 90 };
  const GRK = { 'α': 1, 'β': 2, 'γ': 3, 'δ': 4, 'ε': 5, 'ζ': 7, 'η': 8, 'θ': 9, 'ι': 10, 'κ': 20, 'λ': 30, 'μ': 40, 'ν': 50, 'ξ': 60, 'ο': 70, 'π': 80, 'ρ': 100, 'σ': 200, 'ς': 200, 'τ': 300, 'υ': 400, 'φ': 500, 'χ': 600, 'ψ': 700, 'ω': 800 };
  const ENG = {}; 'abcdefghijklmnopqrstuvwxyz'.split('').forEach((c, i) => ENG[c] = i + 1); // simple English ordinal
  function gematria(s) {
    let total = 0, letters = 0; const low = s.toLowerCase();
    for (const ch of low) { const v = HEB[ch] ?? GRK[ch] ?? ENG[ch]; if (v) { total += v; letters++; } }
    return { total, letters };
  }
  function strip(t) { return t.replace(/[^\p{L}]/gu, '').toLowerCase(); }
  function els(text, word, maxStep) {
    const T = strip(text), W = strip(word), hits = [];
    if (W.length < 2) return hits;
    for (let step = 2; step <= maxStep; step++) {
      for (let i = 0; i < T.length; i++) {
        let ok = true;
        for (let k = 0; k < W.length; k++) { const p = i + k * step; if (p >= T.length || T[p] !== W[k]) { ok = false; break; } }
        if (ok) hits.push({ start: i, step });
      }
      if (hits.length > 500) break;
    }
    return hits;
  }
  function shuffle(t) { const a = strip(t).split(''); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a.join(''); }
  function scriptureLab(box) {
    box.innerHTML = `<div class="banner">A study of patterns, not proof. Short words appear by chance in long texts. Paste the text you own or have permission to use (for example, a public-domain passage).</div>
      <label class="f">Gematria (Hebrew, Greek or English letters)</label>
      <div class="row"><input id="gm" placeholder="e.g. אהבה or λόγος"><button class="btn sm" id="gm-go">Calculate</button></div><div id="gm-out" class="mut" style="margin:6px 0"></div>
      <label class="f">Text to scan (your passage)</label><textarea id="el-t" rows="5" placeholder="Paste a passage here"></textarea>
      <label class="f">Word to look for</label><div class="row"><input id="el-w" placeholder="a word of 3+ letters"><input id="el-m" type="number" value="200" min="2" max="2000" style="width:110px" title="Largest skip"></div>
      <div class="btns"><button class="btn gold" id="el-go">Find equal-skip sequences</button><button class="btn" id="el-ctl">Control: shuffled text</button></div><div id="el-out" style="margin-top:10px"></div>`;
    $('#gm-go', box).onclick = () => { const g = gematria($('#gm', box).value); $('#gm-out', box).innerHTML = g.letters ? `Total <b class="gold">${g.total}</b> over ${g.letters} letters` : 'No recognised letters.'; };
    const run = ctl => {
      const t = $('#el-t', box).value, w = $('#el-w', box).value, m = Math.min(2000, +$('#el-m', box).value || 200);
      if (strip(w).length < 2 || strip(t).length < 10) return BW.toast('Add a passage and a word of 2+ letters');
      const text = ctl ? shuffle(t) : t;
      const hits = els(text, w, Math.max(2, Math.floor(strip(t).length / Math.max(2, strip(w).length)))).slice(0, 200);
      const maxStep = Math.min(m, 9999);
      const shown = hits.filter(h => h.step <= maxStep);
      $('#el-out', box).innerHTML = `<div class="card" style="margin:0"><b class="${ctl ? '' : 'gold'}">${ctl ? 'CONTROL (shuffled)' : 'Passage'}:</b> ${shown.length} sequence(s) for "${esc(w)}" with skip up to ${maxStep}.
        ${shown.slice(0, 12).map(h => `<div class="mut" style="font-size:.82rem">start ${h.start}, skip ${h.step}</div>`).join('')}
        <p class="mut" style="font-size:.8rem;margin-top:8px">Compare with the control. If the shuffled text gives similar counts, the pattern is likely chance.</p></div>`;
      if (!ctl) run(true);
    };
    $('#el-go', box).onclick = () => run(false);
    $('#el-ctl', box).onclick = () => run(true);
  }

  /* ---------- Explore view ---------- */
  BW.explore = {
    search(q) { BW.go('explore'); const sb = $('#v-explore .xq'); if (sb) { sb.value = q; } run(q, S.src, $('#v-explore .xr')); },
    quick(q) { BW.wonderTab && BW.wonderTab('browse'); const b = $('#browse-body'); if (b) { S.q = q; run(q, 'all', b); } }
  };
  BW.views.explore = {
    init() {
      $('#v-explore').innerHTML = `<h2 class="gold" style="margin-top:0">Explore</h2>
        <div class="tabs" id="ex-tabs"><button data-x="search" class="on">Search</button><button data-x="lab">Scripture Lab</button></div><div id="ex-body"></div>`;
      $('#ex-tabs').onclick = e => { const b = e.target.closest('[data-x]'); if (b) tabs(b.dataset.x); };
    },
    show() { tabs('search'); }
  };
  function tabs(t) {
    const root = $('#v-explore');
    root.querySelectorAll('#ex-tabs [data-x]').forEach(b => b.classList.toggle('on', b.dataset.x === t));
    const body = $('#ex-body', root);
    if (t === 'search') {
      body.innerHTML = `<form class="row" id="ex-f" style="margin-bottom:10px"><input class="xq" type="search" placeholder="Wikipedia, papers, archives, YouTube…" value="${esc(S.q)}"><button class="btn gold sm">Search</button></form><div class="xr"></div>`;
      $('#ex-f', body).onsubmit = e => { e.preventDefault(); const q = $('.xq', body).value.trim(); if (q) run(q, S.src, $('.xr', body)); };
      const xr = $('.xr', body); wire(xr);
      if (S.q) run(S.q, S.src, xr);
    } else scriptureLab(body);
  }
})();
