/* Dedicated barAngel Research Workspace.
   Opens bot/channel/module results in a navigable full-screen in-app tab, never in Wonder AI chat. */
(function () {
  'use strict';
  const BW = window.BW;
  if (!BW || !BW.api) return;
  const $ = BW.$, esc = BW.esc;
  const CHANNELS = (BW.learning && BW.learning.channels) || [];
  const BOTS = (BW.learning && BW.learning.bots) || [];
  let active = { kind: 'channel', id: '', title: '', topic: '' };
  let root = null;

  function ensure() {
    if (root) return root;
    root = document.createElement('section');
    root.id = 'bw-research-workspace';
    root.className = 'bw-rw';
    root.setAttribute('aria-label', 'barAngel Research Workspace');
    root.innerHTML = '<header class="bw-rw-head"><div><span class="badge">BARANGEL KNOWLEDGE NETWORK</span><h2 id="bw-rw-title">Research Workspace</h2><p id="bw-rw-sub" class="mut">Connected research · University · Technology</p></div><div class="btns"><button class="btn sm" data-rw-home>Back to Explore</button><button class="btn sm gold" data-rw-close>Close workspace</button></div></header><nav class="bw-rw-nav" id="bw-rw-nav" aria-label="Research channels"></nav><div class="bw-rw-status" id="bw-rw-status" role="status" aria-live="polite"></div><div class="bw-rw-content" id="bw-rw-content"></div>';
    document.body.appendChild(root);
    root.addEventListener('click', onClick);
    return root;
  }
  function show(title, subtitle, kind, id, topic) {
    active = { kind, id, title, topic: topic || title };
    const el = ensure();
    el.classList.add('open');
    document.body.classList.add('bw-rw-open');
    $('#bw-rw-title', el).textContent = title;
    $('#bw-rw-sub', el).textContent = subtitle || 'barAngel research workspace';
    drawNav();
    status('Ready', 'good');
    $('#bw-rw-content', el).innerHTML = '<div class="card"><p class="mut">Preparing your research workspace…</p></div>';
    el.scrollTop = 0;
    return el;
  }
  function close() {
    if (root) root.classList.remove('open');
    document.body.classList.remove('bw-rw-open');
  }
  function status(message, state) {
    const s = $('#bw-rw-status', root); if (!s) return;
    s.className = 'bw-rw-status ' + (state || '');
    s.innerHTML = (state === 'loading' ? '<span class="spin"></span> ' : '') + esc(message);
  }
  function drawNav() {
    const nav = $('#bw-rw-nav', root);
    nav.innerHTML = '<button class="btn sm" data-rw-library>Saved Library</button>' +
      CHANNELS.map(c => '<button class="btn sm ' + (active.id === c.id ? 'gold' : '') + '" data-rw-channel="' + esc(c.id) + '">' + esc(c.name) + '</button>').join('') +
      '<button class="btn sm" data-rw-university>University</button><button class="btn sm" data-rw-technology>Technology</button>';
  }
  function saveRows(rows, channel) {
    if (!BW.learning || !BW.learning.save) return;
    rows.forEach(row => { if (row && row.url) BW.learning.save(Object.assign({}, row, { channel: channel || active.title } ), channel || active.title); });
  }
  function resourceCard(r, index) {
    const video = r.source === 'youtube' && r.id;
    const thumb = r.thumb || (video ? 'https://img.youtube.com/vi/' + encodeURIComponent(r.id) + '/mqdefault.jpg' : '');
    const label = ({youtube:'VIDEO LESSON',images:'REFERENCE IMAGE',papers:'RESEARCH PAPER',wikipedia:'KNOWLEDGE ARTICLE',archive:'DIGITAL LIBRARY',brave:'LIVE WEB',duckduckgo:'WEB RESOURCE'})[r.source] || String(r.source || 'RESOURCE').toUpperCase();
    return '<article class="card bw-rw-resource">' + (thumb ? '<img loading="lazy" src="' + esc(thumb) + '" alt="' + esc(r.title || 'Resource preview') + '">' : '') +
      '<span class="badge">' + esc(label) + '</span><h3>' + esc(r.title || 'Untitled resource') + '</h3><p class="mut">' + esc(r.snippet || '') + '</p>' +
      '<div class="btns">' + (video ? '<button class="btn sm gold" data-rw-play="' + esc(r.id) + '" data-rw-title="' + esc(r.title || 'Study video') + '">Watch</button>' : '<a class="btn sm" href="' + esc(r.url || '#') + '" target="_blank" rel="noopener">Open source</a>') +
      (r.download ? '<a class="btn sm" href="' + esc(r.download) + '" target="_blank" rel="noopener">Open image file</a>' : '') +
      '<button class="btn sm" data-rw-save="' + index + '">Save to Library</button><button class="btn sm pur" data-rw-explain="' + index + '">Explain with barAngel AI</button></div></article>';
  }
  let currentResources = [];
  function renderResources(data, channel) {
    const groups = data.results || {};
    currentResources = Object.values(groups).flat().filter(x => x && x.url).slice(0, 36);
    saveRows(currentResources, channel);
    const content = $('#bw-rw-content', root);
    const counts = Object.entries(groups).map(([k,v]) => (v || []).length ? (v.length + ' ' + k) : '').filter(Boolean).join(' · ');
    const intro = '<section class="card bw-rw-summary"><span class="badge">RESEARCH RESULTS</span><h3>' + esc(channel) + '</h3><p>' + esc(counts || 'No source records returned') + '</p><p class="mut">Links and previews are gathered from public search sources. Open original sources to verify details and reuse rights.</p></section>';
    const cards = currentResources.map(resourceCard).join('');
    content.innerHTML = intro + (cards ? '<div class="bw-rw-grid">' + cards + '</div>' : '<div class="card">No resources were returned. Try another channel or search topic.</div>');
    status(currentResources.length + ' resource records loaded · saved to your Library where valid', 'good');
  }
  async function pullChannel(channel) {
    if (!channel) return;
    show(channel.name, channel.track + ' · curated videos, images, papers and libraries', 'channel', channel.id, channel.query);
    status('Searching videos, reference images, papers and open knowledge sources…', 'loading');
    try {
      const data = await BW.api('/api/search?q=' + encodeURIComponent(channel.query) + '&src=all', { timeout: 90000 });
      renderResources(data, channel.name);
    } catch (e) {
      $('#bw-rw-content', root).innerHTML = '<div class="banner bad">' + esc(BW.explain(e)) + '</div>';
      status('Research search did not complete. Your existing Library is unchanged.', 'bad');
    }
  }
  async function runBot(botId, topic, channel) {
    const bot = BOTS.find(x => x.id === botId) || BOTS[0];
    topic = String(topic || '').trim() || 'Mechanical engineering and practical African innovation';
    show(bot.name, bot.desc + ' · controlled barAngel response · no chat navigation', 'bot', bot.id, topic);
    status(bot.name + ' is searching sources, recalling saved notes and preparing its report…', 'loading');
    $('#bw-rw-content', root).innerHTML = '<div class="card bw-rw-progress"><span class="spin"></span><h3>' + esc(bot.name) + ' is working</h3><p class="mut">Searching the knowledge network · checking saved learning · preparing a structured barAngel report.</p><div class="bw-rw-progress-track"><i></i></div></div>';
    try {
      const d = await BW.api('/api/learning/bot', { method: 'POST', body: { owner: localStorage.getItem('bw_learning_owner_v1'), bot: botId, topic, channel: channel || 'barAngel Research Workspace' }, timeout: 180000 });
      saveRows(d.resources || [], channel || bot.name);
      const report = '<article class="card bw-rw-report"><span class="badge">BARANGEL SPECIALIST REPORT · ' + esc(d.name || bot.name) + '</span><h2>' + esc(d.topic || topic) + '</h2><div class="bw-rw-meta">' + esc(String(d.evidence_count || 0)) + ' source records · ' + esc(d.provider || 'Configured AI provider') + (d.model ? ' · ' + esc(d.model) : '') + '</div><div class="bw-rw-answer">' + esc(d.answer || 'No report returned.') + '</div><h3>Saved bot memory</h3>' + ((d.memories || []).map(m => '<div class="bw-rw-memory"><b>' + esc(m.topic) + '</b><p>' + esc(m.note) + '</p></div>').join('') || '<p class="mut">No durable note was returned for this run.</p>') + '</article>';
      const refs = (d.resources || []).filter(x => x && x.url);
      currentResources = refs;
      $('#bw-rw-content', root).innerHTML = report + '<section class="bw-rw-sources"><h2 class="gold">Sources gathered and saved</h2><div class="bw-rw-grid">' + refs.map(resourceCard).join('') + '</div></section>';
      status('Report loaded · ' + refs.length + ' resources saved to Library and Feed', 'good');
      document.dispatchEvent(new CustomEvent('bw:learning-updated'));
      return Boolean(String(d.answer || '').trim() || refs.length);
    } catch (e) {
      $('#bw-rw-content', root).innerHTML = '<div class="banner bad">' + esc(BW.explain(e)) + '</div><p class="mut">The workspace remains open. You can retry or navigate to another research channel.</p>';
      status('The bot could not complete this run.', 'bad');
      return false;
    }
  }
  async function showLibrary() {
    show('My Learning Library', 'Saved research shared with your barAngel study network', 'library', 'library', 'saved resources');
    status('Loading saved research…', 'loading');
    try {
      const owner = localStorage.getItem('bw_learning_owner_v1') || '';
      const d = await BW.api('/api/learning/library?owner=' + encodeURIComponent(owner), { timeout: 30000 });
      const rows = d.items || [];
      currentResources = rows;
      $('#bw-rw-content', root).innerHTML = rows.length ? '<div class="bw-rw-grid">' + rows.map(resourceCard).join('') + '</div>' : '<div class="card">Your Library is empty. Open a channel or run a bot to gather learning resources.</div>';
      status(rows.length + ' saved resources available', 'good');
    } catch (e) { $('#bw-rw-content', root).innerHTML = '<div class="banner bad">' + esc(BW.explain(e)) + '</div>'; status('Library could not be loaded.', 'bad'); }
  }
  function showUniversity() {
    BW.go('university'); close();
    BW.toast('University opened — choose a module to research its lessons and resources.');
  }
  function showTechnology() {
    BW.go('technology'); close();
    BW.toast('Technology hub opened — its research channels are available in Explore.');
  }
  async function moduleResearch(index) {
    const uni = await BW.data('university', { modules: [] });
    const modules = Array.isArray(uni) ? uni : (uni.modules || []);
    const m = modules[Number(index)];
    if (!m) return;
    const channel = { id: 'module-' + index, name: m.title || 'University module', track: m.track || 'University', query: (m.title || '') + ' engineering lesson worked examples textbook lecture research', image: (m.title || '') + ' engineering diagram' };
    await pullChannel(channel);
  }
  function onClick(e) {
    const c = e.target.closest('[data-rw-channel]');
    if (c) { const item = CHANNELS.find(x => x.id === c.dataset.rwChannel); if (item) pullChannel(item); return; }
    if (e.target.closest('[data-rw-close]')) { close(); return; }
    if (e.target.closest('[data-rw-home]')) { close(); BW.go('explore'); return; }
    if (e.target.closest('[data-rw-library]')) { showLibrary(); return; }
    if (e.target.closest('[data-rw-university]')) { showUniversity(); return; }
    if (e.target.closest('[data-rw-technology]')) { showTechnology(); return; }
    const play = e.target.closest('[data-rw-play]'); if (play) { BW.player.play(play.dataset.rwPlay, play.dataset.rwTitle); return; }
    const save = e.target.closest('[data-rw-save]'); if (save) { const x=currentResources[Number(save.dataset.rwSave)]; if (x && BW.learning) { BW.learning.save(x, active.title); status('Saved: ' + (x.title || 'resource'), 'good'); } return; }
    const explain = e.target.closest('[data-rw-explain]'); if (explain) { const x=currentResources[Number(explain.dataset.rwExplain)]; if (x) runBot('study-tutor', 'Explain this resource from first principles: ' + x.title + ' | ' + (x.snippet || '') + ' | ' + x.url, active.title); return; }
  }
  // Capture clicks before the older inline output/chat handlers so every pull opens this workspace.
  document.addEventListener('click', function (e) {
    const uni = e.target.closest('[data-rw-uni]');
    if (uni) { e.preventDefault(); e.stopImmediatePropagation(); runBot('study-tutor', 'Teach and research the University module "' + uni.dataset.rwUni + '" from first principles. Include core concepts, worked examples, practical applications, reference images, video lessons, papers and open textbook/library links. Label established knowledge, uncertainty and frontier ideas.', 'barAngel Virtual University'); return; }
    const tech = e.target.closest('[data-rw-tech-topic]');
    if (tech) { e.preventDefault(); e.stopImmediatePropagation(); runBot('innovation-scout', 'Research the technology "' + tech.dataset.rwTechTopic + '". Explain its working principles, components, applications, current developments, engineering constraints and African/barAngel innovation opportunities. Include source-backed resources, images, videos and libraries. Clearly label established facts versus concepts.', 'barAngel Technology'); return; }
    if (e.target.closest('[data-rw-tech-all]')) { e.preventDefault(); e.stopImmediatePropagation(); runBot('resource-scout', 'Map the major barAngel technology fields: mechanical systems, automotive, manufacturing, AI, robotics, electronics, energy, batteries, agriculture and water technologies. Gather high-quality educational resources, images, videos, papers and open libraries, with clear topic labels.', 'barAngel Technology'); return; }
    if (e.target.closest('[data-rw-tech-library]')) { e.preventDefault(); e.stopImmediatePropagation(); showLibrary(); return; }
    const agent = e.target.closest('[data-agent]');
    if (agent) { e.preventDefault(); e.stopImmediatePropagation(); const map={'ba-research':'source-analyst','ba-engineer':'innovation-scout','ba-tutor':'study-tutor','ba-code':'study-tutor','ba-library':'resource-scout','ba-media':'resource-scout'}; runBot(map[agent.dataset.agent]||'study-tutor', 'Research and develop a structured barAngel report on ' + (agent.textContent.trim() || 'this subject') + '. Include evidence, limitations, practical next steps and learning resources.', 'barAngel Intelligence Workspace'); return; }
    const run = e.target.closest('[data-ln-run-bot]');
    if (run) { e.preventDefault(); e.stopImmediatePropagation(); const topic = $('#ln-bot-topic')?.value.trim() || 'Mechanical engineering and practical African innovation'; runBot(run.dataset.lnRunBot, topic, 'barAngel Study Channel'); return; }
    const pull = e.target.closest('[data-ln-pull]');
    if (pull) { e.preventDefault(); e.stopImmediatePropagation(); pullChannel(CHANNELS[Number(pull.dataset.lnPull)]); return; }
    const module = e.target.closest('[data-ln-module]');
    if (module) { e.preventDefault(); e.stopImmediatePropagation(); moduleResearch(module.dataset.lnModule); return; }
    if (e.target.closest('#ln-pull-all')) { e.preventDefault(); e.stopImmediatePropagation(); pullChannel(CHANNELS[0]); return; }
    if (e.target.closest('#ln-run-topic')) { e.preventDefault(); e.stopImmediatePropagation(); const topic=$('#ln-bot-topic')?.value.trim(); if(topic)runBot('resource-scout',topic,'Custom Research'); else BW.toast('Enter a research topic first.'); return; }
    const ask=e.target.closest('[data-ln-ask]'), analyse=e.target.closest('[data-ln-analyse]'), innovate=e.target.closest('[data-ln-innovate]');
    if (ask || analyse || innovate) {
      e.preventDefault(); e.stopImmediatePropagation();
      const index=Number((ask||analyse||innovate).dataset[(ask?'lnAsk':analyse?'lnAnalyse':'lnInnovate')]);
      const rows=BW.learning ? BW.learning.load() : []; const item=rows[index]; if(!item)return;
      runBot(ask?'study-tutor':analyse?'source-analyst':'innovation-scout',
        (ask?'Teach this resource from first principles: ':analyse?'Assess the credibility and limitations of this source: ':'Connect this resource to practical barAngel technology opportunities: ')+item.title+' | '+(item.snippet||'')+' | '+item.url,item.channel||'Saved research');
    }
  }, true);
  // Public entry point for University, Technology and other sections to open a topic directly.
  BW.researchWorkspace = {
    openTopic(topic, track) { const c={id:'topic-'+Date.now(),name:topic,track:track||'Technology',query:topic+' explained engineering lesson research video image paper',image:topic+' engineering diagram'}; return pullChannel(c); },
    runBot, openLibrary:showLibrary, close,
    openBot(topic, bot, track) { return runBot(bot || 'study-tutor', topic, track || 'barAngel Technology'); }
  };

  // Connect University modules and Technology pillars directly to the same research desk.
  function connectUniversity() {
    const view = BW.views && BW.views.university; if (!view || view._rwConnected) return;
    const original = view.show; if (typeof original !== 'function') return;
    view.show = async function() {
      await original.call(this);
      const list = $('#u-list'); if (!list) return;
      list.querySelectorAll('.mod').forEach(row => {
        if (row.querySelector('[data-rw-uni]')) return;
        const title = row.querySelector('.mi b')?.textContent?.replace(/^\\d+\\.\\s*/, '') || 'University module';
        const btn = document.createElement('button'); btn.className = 'btn sm pur'; btn.dataset.rwUni = title; btn.textContent = 'Research + resources';
        row.appendChild(btn);
      });
    };
    view._rwConnected = true;
  }
  function connectTechnology() {
    const view = BW.views && BW.views.technology; if (!view || view._rwConnected) return;
    const original = view.show; if (typeof original !== 'function') return;
    view.show = async function() {
      await original.call(this);
      const el = $('#v-technology'); if (!el) return;
      if (!el.querySelector('[data-rw-tech-hub]')) {
        const panel = document.createElement('section'); panel.className = 'card'; panel.dataset.rwTechHub = '1';
        panel.innerHTML = '<span class="badge">BARANGEL TECHNOLOGY RESEARCH</span><h3 class="gold">Explore each technology with connected intelligence</h3><p class="mut">Open a dedicated research workspace for source-backed AI explanations, reference images, videos, papers and open libraries — without opening Wonder AI chat.</p><div class="btns"><button class="btn gold" data-rw-tech-all>Open technology research</button><button class="btn" data-rw-tech-library>Open knowledge libraries</button></div>';
        el.insertBefore(panel, el.firstChild);
      }
      el.querySelectorAll('.chan').forEach(row => {
        if (row.querySelector('[data-rw-tech-topic]')) return;
        const title = row.querySelector('h3')?.textContent?.trim() || 'barAngel technology';
        const btn = document.createElement('button'); btn.className = 'btn sm pur'; btn.dataset.rwTechTopic = title; btn.textContent = 'Research this technology';
        const more = row.querySelector('.more .btns') || row.querySelector('.more');
        if (more) more.appendChild(btn);
      });
    };
    view._rwConnected = true;
  }
  connectUniversity(); connectTechnology();
})();
