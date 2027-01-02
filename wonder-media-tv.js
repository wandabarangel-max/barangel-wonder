/* Wonder Media + TV: unified multi-source study media, playable channels and course agents. */
(function () {
  'use strict';
  const BW = window.BW;
  if (!BW || !BW.views) return;

  const SAVED_KEY = 'wonder_media_saved_v1';
  const EVENTS_KEY = 'wonder_learning_events_v1';
  const CATALOG = [
    {title:'MIT OpenCourseWare',kind:'University lectures',area:'Engineering & STEM',url:'https://ocw.mit.edu/',note:'Lecture videos, notes, assignments and exams.'},
    {title:'NPTEL / IIT Courses',kind:'Engineering courses',area:'Engineering',url:'https://nptel.ac.in/courses',note:'Structured university engineering courses and lecture series.'},
    {title:'OpenLearn',kind:'Open university',area:'STEM',url:'https://www.open.edu/openlearn/science-maths-technology',note:'Free courses from The Open University.'},
    {title:'OER Commons',kind:'Open educational resources',area:'All subjects',url:'https://www.oercommons.org/',note:'Discover openly licensed lessons, modules and media.'},
    {title:'MERLOT',kind:'Learning materials',area:'All subjects',url:'https://www.merlot.org/',note:'Peer-reviewed online learning materials.'},
    {title:'OASIS OER Metafinder',kind:'Federated OER search',area:'All subjects',url:'https://oasis.geneseo.edu/',note:'Search across multiple open course and textbook collections.'},
    {title:'SkillsCommons',kind:'Applied learning archive',area:'Engineering & trades',url:'https://www.skillscommons.org/',note:'Workforce education, technical courses and practical learning materials.'},
    {title:'African Virtual University OER',kind:'African open learning',area:'African innovation',url:'https://oer.avu.org/',note:'Open course materials and resources from African higher education.'},
    {title:'OpenStax',kind:'Open textbooks',area:'STEM',url:'https://openstax.org/subjects',note:'Free peer-reviewed foundational textbooks.'},
    {title:'Engineering LibreTexts',kind:'Engineering reference',area:'Engineering',url:'https://eng.libretexts.org/',note:'Open engineering textbooks and reference chapters.'},
    {title:'PhET Simulations',kind:'Interactive simulations',area:'STEM',url:'https://phet.colorado.edu/',note:'Interactive science and mathematics experiments.'},
    {title:'GeoGebra',kind:'Interactive mathematics',area:'STEM',url:'https://www.geogebra.org/',note:'Explore mathematics through dynamic visual tools.'},
    {title:'JupyterLite',kind:'Browser Python lab',area:'AI & computing',url:'https://jupyterlite.readthedocs.io/en/stable/',note:'Notebook environment that runs in a browser.'},
    {title:'Pyodide',kind:'Browser Python runtime',area:'AI & computing',url:'https://pyodide.org/en/stable/',note:'Python in the browser using WebAssembly.'},
    {title:'fast.ai',kind:'Practical AI course',area:'AI & computing',url:'https://course.fast.ai/',note:'Project-centred practical deep learning.'},
    {title:'Hugging Face Learn',kind:'AI courses and models',area:'AI & computing',url:'https://huggingface.co/learn',note:'Learn machine learning, transformers, datasets and model tooling.'},
    {title:'Kaggle Learn',kind:'Practical computing',area:'AI & computing',url:'https://www.kaggle.com/learn',note:'Short practical courses and notebooks.'},
    {title:'arXiv',kind:'Research archive',area:'Research',url:'https://arxiv.org/',note:'Physics, mathematics, computer science and engineering preprints.'},
    {title:'OpenAlex',kind:'Research index',area:'Research',url:'https://openalex.org/',note:'Discover scholarly works, authors and institutions.'},
    {title:'Crossref',kind:'Research metadata',area:'Research',url:'https://search.crossref.org/',note:'Find publications and DOI records.'},
    {title:'DOAJ',kind:'Open-access journals',area:'Research',url:'https://doaj.org/',note:'Directory of open-access journals.'},
    {title:'NASA Technical Reports Server',kind:'Technical archive',area:'Engineering & science',url:'https://ntrs.nasa.gov/',note:'Historical and contemporary technical reports.'},
    {title:'NASA Image & Video Library',kind:'Science media',area:'Documentaries',url:'https://images.nasa.gov/',note:'Search NASA audiovisual collections.'},
    {title:'African Digital Heritage',kind:'African knowledge archive',area:'African innovation',url:'https://africandigitalheritage.org/',note:'African heritage, archives and community knowledge work.'},
    {title:'Practical Action Knowledge Centre',kind:'Appropriate technology',area:'Engineering & craft',url:'https://practicalaction.org/knowledge-centre/',note:'Technology for energy, agriculture, water and livelihoods.'},
    {title:'Open Source Ecology',kind:'Open machine projects',area:'Engineering & craft',url:'https://www.opensourceecology.org/',note:'Open documentation for machines and productive infrastructure.'},
    {title:'Hackaday',kind:'Maker projects',area:'Engineering & craft',url:'https://hackaday.com/',note:'Independent engineering build logs and maker projects.'},
    {title:'Internet Archive Moving Images',kind:'Documentary archive',area:'Documentaries & history',url:'https://archive.org/details/movies',note:'Historical films, demonstrations and public video records; rights vary by item.'},
    {title:'PeerTube',kind:'Federated video network',area:'Independent video',url:'https://peertube.tv/',note:'Federated video hosting with independent creators.'},
    {title:'Vimeo',kind:'Video platform',area:'Video discovery',url:'https://vimeo.com/',note:'Independent films, demonstrations and educational videos.'},
    {title:'Dailymotion',kind:'Video platform',area:'Video discovery',url:'https://www.dailymotion.com/',note:'Public creator videos, news, documentaries and explainers.'},
    {title:'Rumble',kind:'Video platform',area:'Video discovery',url:'https://rumble.com/',note:'Independent publisher and creator videos; verify source and content quality.'},
    {title:'PeerTube',kind:'Federated video network',area:'Open video',url:'https://joinpeertube.org/instances',note:'Discover independent, community-run video servers and their public videos.'},
    {title:'Internet Archive TV News',kind:'Historical moving images',area:'Documentaries & history',url:'https://archive.org/details/tv',note:'Publicly accessible historical television collections; rights vary by item.'},
    {title:'NASA Image & Video Library',kind:'Science and mission films',area:'Documentaries & history',url:'https://images.nasa.gov/',note:'NASA science, spaceflight, engineering and mission video archives.'},
    {title:'Smithsonian Open Access',kind:'Museum and history media',area:'Documentaries & history',url:'https://www.si.edu/openaccess',note:'Open-access collections, images and research resources.'},
    {title:'National Film Board of Canada',kind:'Documentaries and animation',area:'Documentaries & history',url:'https://www.nfb.ca/',note:'Documentary films, animation and creative non-fiction; playback availability varies.'},
    {title:'British Pathé',kind:'Historical film archive',area:'Documentaries & history',url:'https://www.britishpathe.com/',note:'Historic newsreels and archival footage; reuse and playback terms vary.'},
    {title:'PBS NOVA',kind:'Science documentaries',area:'Documentaries & history',url:'https://www.pbs.org/wgbh/nova/',note:'Engineering, science, technology and exploration documentaries.'},
    {title:'AfriDocs Anytime',kind:'African documentary streaming',area:'African innovation',url:'https://afridocs.net/',note:'Free Africa-focused documentary streaming; catalogue is geo-blocked to Africa and availability varies by film.'},
    {title:'PBS Documentaries',kind:'Independent documentary channel',area:'Documentaries & history',url:'https://www.youtube.com/channel/UCq6OAftTQOuUBRdtUDq5SUA',note:'PBS/ITVS documentary channel with feature-length non-fiction films; publisher controls availability.'},
    {title:'VOA Africa Documentaries',kind:'African documentary channel',area:'African innovation',url:'https://www.voaafrica.com/documentaries',note:'Documentaries on African people, culture, history and current affairs.'},
    {title:'TV5MONDE+ Cinémathèque Afrique',kind:'African feature-film collection',area:'African cinema',url:'https://www.tv5mondeplus.com/',note:'African feature films, documentaries and animation; free availability and subtitles vary by title.'},
    {title:'DW Documentary',kind:'Long-form documentary',area:'Documentaries & history',url:'https://www.dw.com/en/documentaries/s-100824',note:'International documentaries on science, society, technology and history.'},
    {title:'Blender Open Movies',kind:'Open animated films',area:'Open cinema',url:'https://studio.blender.org/films/',note:'Open movie projects, production assets and behind-the-scenes learning.'},
    {title:'Open Culture Free Movies',kind:'Curated film directory',area:'Open cinema',url:'https://www.openculture.com/freemoviesonline',note:'Curated free-film destinations; check each title’s legal access and rights.'},
    {title:'TED-Ed',kind:'Educational animations',area:'STEM',url:'https://ed.ted.com/',note:'Short animated lessons across science, engineering, history and ideas.'},
    {title:'Instagram',kind:'Short-form media',area:'Social learning',url:'https://www.instagram.com/',note:'Public creator posts and reels; sign-in and embed availability vary.'},
    {title:'TikTok',kind:'Short-form media',area:'Social learning',url:'https://www.tiktok.com/',note:'Public short videos and creator learning content; sign-in and regional availability vary.'}
  ];

  const esc = value => String(value == null ? '' : value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const safe = value => { try { const u = new URL(String(value || '')); return u.protocol === 'https:' ? u.href : ''; } catch (_) { return ''; } };
  const read = key => { try { const value = JSON.parse(localStorage.getItem(key) || '[]'); return Array.isArray(value) ? value : []; } catch (_) { return []; } };
  const write = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch (_) { if (BW.toast) BW.toast('Local media storage is full.'); } };
  const events = () => read(EVENTS_KEY);
  function track(action, item) {
    const rows = events();
    rows.unshift({action, title:item.title || '', topic:item.topic || item.area || '', source:item.source || item.platform || '', at:Date.now()});
    write(EVENTS_KEY, rows.slice(0, 500));
  }
  function interestScore(item) {
    const history = events();
    const topic = String(item.topic || item.area || item.title || '').toLowerCase();
    let score = 0;
    history.slice(0, 160).forEach(event => {
      const prior = String(event.topic || '').toLowerCase();
      if (prior && (topic.includes(prior) || prior.includes(topic) || prior.split(/\W+/).some(w => w.length > 3 && topic.includes(w)))) {
        score += event.action === 'learned' ? 1 : event.action === 'saved' ? 2 : event.action === 'useful' ? 4 : 1;
      }
    });
    return score;
  }
  function relevance(item, query) {
    const words = String(query || '').toLowerCase().split(/[^a-z0-9]+/).filter(w => w.length > 2);
    const title = String(item.title || '').toLowerCase();
    const body = String(item.snippet || item.description || '').toLowerCase();
    return words.reduce((sum, word) => sum + (title.includes(word) ? 5 : body.includes(word) ? 2 : 0), 0)
      + interestScore(item) + (item.owner_approved ? 3 : 0) + (item.open_access ? 2 : 0)
      // Keep the discovery feed study-first: engineering and STEM resources receive a
      // modest relevance lift without excluding faith, craft, history or other subjects.
      + (/mechanical|automotive|engineering|fabrication|welding|thermodynamics|fluid mechanics|cad|robotics|electronics|physics|mathematics|stem|artificial intelligence|\bai\b|python|manufacturing/i.test([item.title,item.snippet,item.description,item.area,item.kind,(item.tags||[]).join(' ')].join(' ')) ? 4 : 0)
      + (/course|lecture|tutorial|hands-on|practical|workshop|demonstration|explainer|study|step-by-step|how it works/i.test([item.title,item.snippet,item.description,item.kind].join(' ')) ? 3 : 0)
      // BarAngel Vision: give additional relevance to African innovation, invention,
      // useful technology, energy, water and real-world making without excluding other topics.
      + (/african|africa|uganda|invention|prototype|appropriate technology|water technology|agricultur|energy storage|renewable energy|solar|battery|pump|power transmission|fabrication|machining/i.test([item.title,item.snippet,item.description,item.area,(item.tags||[]).join(' ')].join(' ')) ? 3 : 0)
      + (item.embed_url || item.embed ? 2 : 0);
  }
  function rank(items, query) {
    return items.slice().sort((a,b) => relevance(b,query) - relevance(a,query));
  }
  function save(item) {
    const url = safe(item.url);
    if (!url) return;
    const rows = read(SAVED_KEY);
    const key = item.id || url;
    const next = rows.filter(x => (x.id || x.url) !== key);
    next.unshift({...item,url,savedAt:Date.now()});
    write(SAVED_KEY,next.slice(0,300));
    if (BW.learning && typeof BW.learning.save === 'function') {
      try { BW.learning.save({...item,url}, item.topic || item.area || 'Wonder Media'); } catch (_) {}
    }
    track('saved',item);
    if (BW.toast) BW.toast('Saved to Wonder Media Library');
  }
  function openSource(url,title) {
    const target = safe(url);
    if (!target) return;
    if (BW.browser && typeof BW.browser.open === 'function') BW.browser.open(target,title || 'Learning resource');
    else window.open(target,'_blank','noopener,noreferrer');
  }
  function videoEmbed(item) {
    if (BW.universalPlayer && typeof BW.universalPlayer.embedFor === 'function') {
      const shared = BW.universalPlayer.embedFor(item);
      if (shared) return shared;
    }
    if (item.embed_url && safe(item.embed_url)) {
      const host = new URL(item.embed_url).hostname.toLowerCase();
      if (host === 'www.youtube-nocookie.com' || host === 'youtube-nocookie.com' ||
          host === 'archive.org' || host.endsWith('.peertube.tv') || host === 'peertube.tv' ||
          host === 'tube.tchncs.de' || host === 'diode.zone' ||
          host === 'www.dailymotion.com' || host === 'player.vimeo.com') return item.embed_url;
    }
    const id = item.id && /^[\w-]{11}$/.test(String(item.id)) && item.source === 'youtube' ? item.id : '';
    return id ? 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(id) : '';
  }
  function playerMarkup(item, backTab) {
    const embed = videoEmbed(item), direct = /\.(mp4|webm|ogg|m4v)(?:$|[?#])/i.test(embed);
    if (!embed) {
      return '<div class="wm-player-fallback"><b>This publisher does not provide an approved in-app player for this result.</b><p>Open the original source to watch it there. Some publishers require sign-in or block embedded playback.</p><button class="wm-btn wm-primary" data-wm-open="' + esc(item.url) + '" data-wm-title="' + esc(item.title) + '">Open original video</button></div>';
    }
    const player = direct
      ? '<video controls playsinline preload="metadata" src="' + esc(embed) + '" aria-label="' + esc(item.title || 'Study video') + '"></video>'
      : '<iframe src="' + esc(embed) + '" title="' + esc(item.title || 'Study video') + '" allow="autoplay; encrypted-media; picture-in-picture; fullscreen; web-share" allowfullscreen loading="eager" referrerpolicy="strict-origin-when-cross-origin"></iframe>';
    return '<div class="wm-player-top"><div><small>NOW PLAYING · WONDER STUDY TV</small><h3>' + esc(item.title || 'Study video') + '</h3><p>' + esc(item.source || item.platform || 'Video source') + (item.channel_name ? ' · ' + esc(item.channel_name) : '') + '</p></div><button class="wm-btn" data-wm-tab="' + esc(backTab || 'videos') + '">Back</button></div><div class="wm-player">' + player + '</div><div class="wm-player-actions"><button class="wm-btn" data-wm-useful="' + esc(item.url) + '">Useful</button><button class="wm-btn" data-wm-save="' + esc(item.url) + '">Save to library</button><button class="wm-btn" data-wm-open="' + esc(item.url) + '" data-wm-title="' + esc(item.title) + '">Original source ↗</button></div><p class="wm-playback-help">If the embedded player is blank or blocked, open the original publisher link above.</p>';
  }
  function card(item, index, query) {
    const video = item.kind === 'video' || ['youtube','peertube','archive_video','vimeo','dailymotion'].includes(item.source);
    const thumb = safe(item.thumb || item.thumbnail || item.thumbnail_url || item.image_url || (item.source === 'youtube' && item.id ? 'https://img.youtube.com/vi/' + item.id + '/hqdefault.jpg' : ''));
    const image = item.kind === 'image' && thumb;
    const canPlay = !!videoEmbed(item);
    const status = item.owner_approved ? 'barAngel approved source' : 'Independent source · check publisher';
    return '<article class="wm-card">' + (thumb ? '<img src="' + esc(thumb) + '" loading="lazy" alt="' + esc(item.title || 'Learning media') + '">' : '') +
      '<div class="wm-card-meta"><span>' + esc(item.source || item.kind || 'Resource') + '</span><span>' + (item.owner_approved ? 'APPROVED' : 'DISCOVERY') + '</span></div>' +
      '<h3>' + esc(item.title || 'Untitled resource') + '</h3><p>' + esc(item.snippet || item.description || status) + '</p>' +
      (item.license ? '<small>Licence: ' + esc(item.license) + ' · verify reuse terms at source.</small>' : '') +
      '<div class="wm-card-actions">' +
      (canPlay ? '<button class="wm-btn wm-primary" data-wm-play="' + index + '">Play</button>' :
        video ? '<button class="wm-btn wm-primary" data-wm-open="' + esc(item.url) + '" data-wm-title="' + esc(item.title) + '">Watch at source</button>' :
        '<button class="wm-btn wm-primary" data-wm-open="' + esc(item.url) + '" data-wm-title="' + esc(item.title) + '">Open resource</button>') +
      '<button class="wm-btn" data-wm-save="' + esc(item.url) + '">Save</button>' +
      '<button class="wm-btn" data-wm-learned="' + esc(item.url) + '">Mark learned</button></div></article>';
  }
  function flatten(data) {
    const rows = [
      ...Object.values(data && data.results || {}).flat(),
      ...(Array.isArray(data && data.ranked_results) ? data.ranked_results : [])
    ];
    const seen = new Set();
    return rows.filter(x => {
      const url = x && safe(x.url);
      if (!url || seen.has(url)) return false;
      seen.add(url);
      return true;
    });
  }
  async function search(query, target, source) {
    if (!query || !target) return;
    target.innerHTML = '<div class="wm-loading">Wonder Resource Engine is searching public web indexes, course libraries, research archives and video platforms…</div>';
    try {
      const data = await BW.api('/api/search?q=' + encodeURIComponent(query) + '&src=' + encodeURIComponent(source || 'all'), {timeout:90000});
      const rows = rank(flatten(data), query);
      target.innerHTML = rows.length ? '<div class="wm-results-head"><b>' + rows.length + ' resources found</b><span>' + (data.source_count || 'Multiple') + ' source connectors · original publisher links</span></div><div class="wm-grid">' + rows.slice(0,60).map((x,i)=>card(x,i,query)).join('') + '</div>' :
        '<div class="wm-empty">No matching resources returned this time. Try a broader topic or another source category.</div>';
      target._wmItems = rows;
      target._wmQuery = query;
    } catch (error) {
      target.innerHTML = '<div class="wm-empty">The online discovery service could not be reached. The curated course directory and saved library are still available. ' + esc(BW.explain ? BW.explain(error) : '') + '</div>';
    }
  }
  function getOwnerId() {
    const key = 'bw_learning_owner_v1';
    let id = localStorage.getItem(key);
    if (!id) {
      id = crypto.randomUUID ? crypto.randomUUID() : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, ch => {
        const r = Math.random() * 16 | 0;
        return (ch === 'x' ? r : (r & 3 | 8)).toString(16);
      });
      localStorage.setItem(key, id);
    }
    return id;
  }
  async function runAgent(bot, topic, box) {
    if (!topic || !box) return;
    box.innerHTML = '<div class="wm-loading">' + esc(bot) + ' is collecting study resources and preparing learning guidance…</div>';
    try {
      const data = await BW.api('/api/learning/bot', {method:'POST',body:{owner:getOwnerId(),bot,topic,channel:'Wonder Media & TV'},timeout:180000});
      const resources = Array.isArray(data.resources) ? data.resources : [];
      box._wmItems = resources;
      resources.forEach(item => save({...item,topic}));
      box.innerHTML = '<section class="wm-agent-result"><div class="wm-results-head"><b>' + esc(data.name || bot) + '</b><span>' + (data.evidence_count || resources.length) + ' source records</span></div><h3>' + esc(topic) + '</h3><div class="wm-agent-answer">' + esc(data.answer || 'The agent returned resource records without a written explanation.') + '</div><h4>Resources collected by this agent</h4>' +
        (resources.length ? '<div class="wm-grid">' + resources.map((x,i)=>card({...x,topic},i,topic)).join('') + '</div>' : '<div class="wm-empty">No individual resource records were returned. Use the multi-source search above to browse source results.</div>') + '</section>';
    } catch (error) {
      box.innerHTML = '<div class="wm-empty">Course agent could not complete the request: ' + esc(BW.explain ? BW.explain(error) : error.message) + '</div>';
    }
  }
  async function channels() {
    let rows = [];
    try { rows = await BW.data('barangel_channels',[]); } catch (_) { rows = []; }
    if (!Array.isArray(rows) || !rows.length) {
      try {
        const response = await fetch('data/barangel_channels.json?tv=' + Date.now(), {cache:'no-store'});
        if (response.ok) rows = await response.json();
      } catch (_) { rows = []; }
    }
    return (Array.isArray(rows) ? rows : []).filter(x => x && x.approved === true && safe(x.url));
  }
  function channelCard(item, index) {
    const embedded = item.embed_url && safe(item.embed_url);
    return '<article class="wm-card"><div class="wm-card-meta"><span>' + esc(item.category || item.platform || 'Channel') + '</span><span>' + esc(item.platform || 'TV') + '</span></div><h3>' + esc(item.title || item.name || 'Channel') + '</h3><p>' + esc(item.description || 'Official channel destination.') + '</p><div class="wm-card-actions">' +
      '<button class="wm-btn wm-primary" data-wm-channel-play="' + index + '">Play channel</button>' +
      '<button class="wm-btn" data-wm-open="' + esc(item.url) + '" data-wm-title="' + esc(item.title || item.name || 'Channel') + '">Channel page ↗</button>' +
      '<button class="wm-btn" data-wm-save="' + esc(item.url) + '">Save channel</button></div></article>';
  }
  /* ---------- Shorts: vertical, study-only, keeps searching as you scroll ---------- */
  const SHORT_TOPICS = ['mechanical engineering','welding and fabrication','machining','robotics','automotive power transmission','gears and mechanisms','hydraulics and pumps','electronics','manufacturing','thermodynamics','fluid mechanics','Python and AI','3D printing','energy storage','renewable energy','water technology','African engineering innovation','African inventions','agricultural machines','Christian education','Bible history'];
  const BLOCKED = /\b(adult|erotic|nud(e|ity)|porn\w*|sex\w*|gore|execution|massacre|shooting|suicide|beheading|weapon|firearm|gun|bomb|casino|betting|gambling)\b/i;
  let shortsStop = null;
  const studySafe = item => !BLOCKED.test(item.title + ' ' + item.about);
  const plain = value => String(value || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 180);
  const getJson = url => fetch(url, {referrerPolicy:'no-referrer', signal:AbortSignal.timeout(12000)}).then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); });
  async function commonsShorts(query, page) {
    const url = 'https://commons.wikimedia.org/w/api.php?action=query&format=json&origin=*&generator=search&gsrnamespace=6&gsrlimit=8&gsroffset=' + page * 8 +
      '&gsrsearch=' + encodeURIComponent('filetype:video ' + query) + '&prop=videoinfo&viprop=url|derivatives|extmetadata&viurlwidth=480';
    const data = await getJson(url);
    return Object.values((data.query && data.query.pages) || {}).map(p => {
      const v = (p.videoinfo || [])[0] || {};
      // Prefer a small transcode so phones on mobile data can play it.
      const small = (v.derivatives || []).filter(d => /webm|mp4/.test(d.type || '') && d.width && d.width <= 640).sort((a,b) => b.width - a.width)[0];
      const meta = v.extmetadata || {};
      return {id:'c' + p.pageid, title:String(p.title || '').replace(/^File:|\.[a-z0-9]+$/gi, ''), about:plain(meta.ImageDescription && meta.ImageDescription.value),
        src:safe((small && small.src) || v.url), poster:safe(v.thumburl), url:safe(v.descriptionurl), source:'Wikimedia Commons', licence:plain(meta.LicenseShortName && meta.LicenseShortName.value)};
    }).filter(x => x.src);
  }
  async function peertubeShorts(query, page) {
    // PeerTube categories 13 (Education) and 15 (Science & Technology) only.
    const url = 'https://sepiasearch.org/api/v1/search/videos?search=' + encodeURIComponent(query) + '&start=' + page * 6 + '&count=6&nsfw=false&categoryOneOf=13&categoryOneOf=15&durationMax=600';
    const data = await getJson(url);
    return (data.data || []).map(v => ({id:'p' + v.uuid, title:String(v.name || ''), about:plain(v.description), embed:safe(v.embedUrl), poster:safe(v.thumbnailUrl), url:safe(v.url), source:'PeerTube', licence:(v.licence && v.licence.label) || ''})).filter(x => x.embed);
  }
  function mountShorts(panel) {
    panel.innerHTML =
      '<div class="wm-vision-intro"><small>BARANGEL VISION · STUDY-FIRST SHORTS</small><h2>Learn something useful in every scroll.</h2><p>Engineering, invention, practical demonstrations, AI, African innovation and other knowledge topics. Recommendations adapt to what you search, save and mark useful.</p></div>' +
      '<div class="wm-social-shortcuts"><button type="button" data-short-social="tiktok">Search TikTok</button><button type="button" data-short-social="instagram">Search Instagram</button><button type="button" data-short-social="all">All public videos</button></div>' +
      '<section class="wm-barangel-social-profiles" aria-label="barAngel official social profiles"><div class="wm-loading">Loading barAngel creator profiles…</div></section>' +
      '<form class="wm-search wm-shorts-link"><input type="url" inputmode="url" placeholder="Paste a public TikTok video or Instagram Reel link to play it here"><button class="wm-btn">Add to feed</button></form>' +
      '<form class="wm-search wm-shorts-search"><input type="search" placeholder="Search study shorts: lathe, pumps, Python, African inventions…"><button class="wm-btn wm-primary">Search</button></form>' +
      '<div class="wm-short-filters"><button type="button" class="on" data-short-filter="all">All learning</button><button type="button" data-short-filter="engineering">Engineering</button><button type="button" data-short-filter="ai">AI & computing</button><button type="button" data-short-filter="africa">African innovation</button><button type="button" data-short-filter="tiktok">TikTok</button><button type="button" data-short-filter="instagram">Instagram</button></div>' +
      '<div class="wm-quick-topics">' + SHORT_TOPICS.map(t => '<button type="button" data-short="' + esc(t) + '">' + esc(t) + '</button>').join('') + '</div>' +
      '<div class="wm-shorts" tabindex="0" aria-label="BarAngel Vision vertical learning video feed"></div><p class="wm-shorts-note">Scroll vertically to move between videos. Supported public TikTok, Instagram, YouTube, Dailymotion, PeerTube and open-archive embeds play here; publisher restrictions remain respected.</p>';
    const feed = panel.querySelector('.wm-shorts'), seen = new Set();
    let query = '', page = 0, topic = 0, busy = false, run = 0, alive = true, filter = 'all';
    const status = document.createElement('div'); status.className = 'wm-short wm-short-status';
    function showProfiles(rows) {
      const box = panel.querySelector('.wm-barangel-social-profiles');
      if (!box) return;
      const profiles = (Array.isArray(rows) ? rows : []).filter(x => x && x.source_type === 'barAngel first-party' && ['tiktok','instagram'].includes(String(x.platform || '').toLowerCase()));
      const tiktok = profiles.find(x => String(x.platform).toLowerCase() === 'tiktok');
      const instagram = profiles.find(x => String(x.platform).toLowerCase() === 'instagram');
      box.innerHTML = '<div class="wm-social-profile-heading"><b>barAngel original channels</b><span>Creator-owned content</span></div><div class="wm-social-profile-grid"></div>';
      const grid = box.querySelector('.wm-social-profile-grid');
      if (tiktok && safe(tiktok.url)) {
        const handle = String(tiktok.handle || new URL(tiktok.url).pathname.replace(/^\/@/, '').replace(/\/$/, '')).replace(/^@/, '');
        const card = document.createElement('div'); card.className = 'wm-social-profile wm-tiktok-profile';
        const quote = document.createElement('blockquote');
        quote.className = 'tiktok-embed';
        quote.setAttribute('cite', safe(tiktok.url));
        quote.setAttribute('data-unique-id', handle);
        quote.setAttribute('data-embed-type', 'creator');
        quote.style.maxWidth = '720px'; quote.style.minWidth = '288px';
        const section = document.createElement('section');
        const link = document.createElement('a'); link.href = safe(tiktok.url); link.target = '_blank'; link.rel = 'noopener noreferrer'; link.textContent = '@' + handle;
        section.appendChild(link); quote.appendChild(section); card.appendChild(quote); grid.appendChild(card);
        if (!document.querySelector('script[src="https://www.tiktok.com/embed.js"]')) {
          const script = document.createElement('script'); script.async = true; script.src = 'https://www.tiktok.com/embed.js'; document.body.appendChild(script);
        }
      }
      if (instagram && safe(instagram.url)) {
        const card = document.createElement('div'); card.className = 'wm-social-profile wm-instagram-profile';
        const link = document.createElement('a'); link.href = safe(instagram.url); link.target = '_blank'; link.rel = 'noopener noreferrer';
        link.innerHTML = '<b>barAngel on Instagram</b><span>Open the official profile · public Reels can be embedded here when their post links are available.</span><strong>Open Instagram ↗</strong>';
        card.appendChild(link); grid.appendChild(card);
      }
      if (!profiles.length) box.textContent = 'barAngel social profiles are not available in the approved channel catalogue.';
    }
    channels().then(showProfiles).catch(() => showProfiles([]));

    const watcher = new IntersectionObserver(entries => entries.forEach(entry => {
      const el = entry.target, video = el.querySelector('video'), frame = el.querySelector('iframe');
      if (entry.isIntersecting && entry.intersectionRatio >= .6) {
        if (video) { if (!video.src) video.src = video.dataset.src; video.play().catch(() => {}); }
        if (el.nextElementSibling === status || (el.nextElementSibling && el.nextElementSibling.nextElementSibling === status)) more();
      } else {
        if (video) video.pause();
        if (frame) { const stage = frame.parentNode; stage.innerHTML = stage.dataset.idle; }
      }
    }), {root:feed, threshold:[0,.6]});

    function add(item) {
      const embed = item.embed || videoEmbed(item);
      const el = document.createElement('article'); el.className = 'wm-short';
      const still = item.poster ? '<img src="' + esc(item.poster) + '" alt="" loading="lazy">' : '';
      el.innerHTML = '<div class="wm-short-stage">' + (item.src ? '<video muted loop playsinline controls preload="none" data-src="' + esc(item.src) + '"' + (item.poster ? ' poster="' + esc(item.poster) + '"' : '') + '></video>' : still + '<button type="button" class="wm-short-play">▶ Play in Wonder</button>') + '</div>' +
        '<div class="wm-short-info"><b>' + esc(item.title) + '</b><p>' + esc(item.about) + '</p><small>' + esc(item.source + (item.licence ? ' · ' + item.licence : '')) + '</small>' +
        (item.url ? ' <a href="' + esc(item.url) + '" target="_blank" rel="noopener noreferrer">Original source ↗</a>' : '') + '</div>';
      const stage = el.querySelector('.wm-short-stage');
      if (embed && !item.src) {
        stage.dataset.idle = stage.innerHTML;
        stage.onclick = event => {
          if (!event.target.closest('.wm-short-play')) return;
          let playUrl = embed;
          try { const parsed = new URL(playUrl); if (!parsed.searchParams.has('autoplay')) parsed.searchParams.set('autoplay','1'); playUrl = parsed.href; } catch (_) {}
          stage.innerHTML = '<iframe src="' + esc(playUrl) + '" title="' + esc(item.title) + '" allow="autoplay; encrypted-media; picture-in-picture; fullscreen; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen loading="eager"></iframe>';
        };
      } else if (!embed && !item.src) {
        const button = stage.querySelector('.wm-short-play');
        if (button) { button.textContent = 'Open at source'; button.onclick = () => openSource(item.url, item.title); }
      }
      feed.insertBefore(el, status); watcher.observe(el);
    }

    async function wonderShorts(term) {
      const enriched = String(term || '') + ' educational tutorial practical demonstration how it works short video';
      const data = await BW.api('/api/search?q=' + encodeURIComponent(enriched) + '&src=all', {timeout:90000});
      const rows = rank(flatten(data), term).filter(item => {
        if (!item || (item.kind !== 'video' && !/tiktok|instagram/i.test(String(item.source || item.platform || '')))) return false;
        return !!videoEmbed(item) && studySafe({title:item.title || '', about:item.snippet || item.description || ''});
      });
      return rows.slice(0, 24).map(item => ({
        id:'wonder:' + (item.id || item.url), title:item.title || 'Learning short',
        about:plain(item.snippet || item.description || item.channel_name || ''),
        embed:videoEmbed(item), poster:safe(item.thumb || item.thumbnail || item.thumbnail_url || ''),
        url:safe(item.url), source:item.source || item.platform || 'Wonder video network',
        topic:term, owner_approved:!!item.owner_approved
      }));
    }

    async function more() {
      if (busy || !alive) return;
      busy = true; const mine = run;
      status.textContent = 'Finding more BarAngel Vision learning videos…';
      const term = query || SHORT_TOPICS[topic % SHORT_TOPICS.length];
      const found = await Promise.allSettled([commonsShorts(term, page), peertubeShorts(term, page), wonderShorts(term)]);
      if (mine !== run || !alive) return;
      const lists = found.map(x => x.status === 'fulfilled' ? x.value : []);
      let combined = lists.flat().filter(item => item && studySafe(item));
      if (filter !== 'all') combined = combined.filter(item => {
        const text = [item.title,item.about,item.topic,item.source].join(' ').toLowerCase();
        if (filter === 'tiktok' || filter === 'instagram') return String(item.source || '').toLowerCase().includes(filter);
        if (filter === 'engineering') return /engineering|mechanical|automotive|welding|machining|fluid|thermo|gear|engine|robot|manufactur|hydraulic|cad|fabricat/i.test(text);
        if (filter === 'ai') return /\bai\b|artificial intelligence|python|machine learning|robotics|computer|software/i.test(text);
        if (filter === 'africa') return /africa|african|uganda|kenya|ghana|nigeria|invention|indigenous|appropriate technology/i.test(text);
        return true;
      });
      combined = rank(combined, term);
      let added = 0;
      for (const item of combined) {
        const key = item.id || item.url;
        if (key && !seen.has(key)) { seen.add(key); add(item); added++; }
      }
      if (query) page++; else { topic++; if (topic % SHORT_TOPICS.length === 0) page++; }
      busy = false;
      const failed = found.every(x => x.status === 'rejected');
      status.innerHTML = (failed ? 'Could not reach the video libraries. Check your connection.' : added ? '' : 'No new playable videos for this search yet. Try another topic or add a public TikTok / Instagram post link.') + ' <button type="button" class="wm-btn">Load more</button>';
      status.querySelector('button').onclick = more;
    }

    function restart(value) {
      run++; busy = false; query = value; page = 0; topic = 0; seen.clear(); watcher.disconnect();
      feed.innerHTML = ''; feed.appendChild(status); more();
    }
    panel.querySelector('.wm-shorts-search').onsubmit = event => { event.preventDefault(); restart(event.target.querySelector('input').value.trim()); };
    panel.querySelectorAll('[data-short]').forEach(button => button.onclick = () => restart(button.dataset.short));
    panel.querySelectorAll('[data-short-filter]').forEach(button => button.onclick = () => {
      filter = button.dataset.shortFilter;
      panel.querySelectorAll('[data-short-filter]').forEach(x => x.classList.toggle('on', x === button));
      restart(query);
    });
    panel.querySelectorAll('[data-short-social]').forEach(button => button.onclick = () => {
      const platform = button.dataset.shortSocial;
      if (platform === 'all') { filter = 'all'; restart(query); return; }
      const term = query || SHORT_TOPICS[topic % SHORT_TOPICS.length];
      const url = platform === 'tiktok'
        ? 'https://www.tiktok.com/search?q=' + encodeURIComponent(term + ' educational engineering tutorial')
        : 'https://www.instagram.com/explore/search/keyword/?q=' + encodeURIComponent(term + ' educational engineering tutorial');
      openSource(url, platform === 'tiktok' ? 'TikTok study search' : 'Instagram study search');
    });
    panel.querySelector('.wm-shorts-link').onsubmit = event => {
      event.preventDefault();
      const input = event.target.querySelector('input'), url = safe(input.value.trim());
      if (!url) { if (BW.toast) BW.toast('Paste a valid public HTTPS video or Reel URL.'); return; }
      const host = new URL(url).hostname.toLowerCase();
      const source = host.includes('tiktok.com') ? 'tiktok' : host.includes('instagram.com') ? 'instagram' : 'shared video';
      const item = {id:'shared:' + url, title:'Shared ' + source + ' video', about:'Public post added to your BarAngel Vision feed.', url, source, kind:'video'};
      const embed = videoEmbed(item);
      if (!embed) { if (BW.toast) BW.toast('This URL is not a supported public video post. Open it at the publisher or paste an individual TikTok video / Instagram Reel URL.'); return; }
      add({...item,embed}); seen.add(item.id); input.value = '';
    };
    const leave = new MutationObserver(() => { if (feed.closest('.view.on')) return; feed.querySelectorAll('video').forEach(v => v.pause()); feed.querySelectorAll('iframe').forEach(f => { const stage = f.parentNode; stage.innerHTML = stage.dataset.idle; }); });
    const view = panel.closest('.view'); if (view) leave.observe(view, {attributes:true, attributeFilter:['class']});
    restart('');
    return () => { alive = false; watcher.disconnect(); leave.disconnect(); };
  }
  const AI_VIDEO_SITES = [
    {name:'Hugging Face Spaces',kind:'Open models & community demos',free:'Free shared queues; quota-limited',url:'https://huggingface.co/spaces?category=video-generation',note:'Discover public text-to-video and image-to-video Spaces. Availability and queue time vary.'},
    {name:'ModelScope AIGC',kind:'Hosted video and image studio',free:'Free daily credits may apply; limits vary',url:'https://modelscope.cn/aigc/home',note:'Explore Wan and other hosted models; check account credits before generation.'},
    {name:'Pollinations',kind:'Open creative API ecosystem',free:'Availability and fair-use limits vary',url:'https://pollinations.ai/',note:'Experimental image and video routes may change; Wonder uses only configured supported endpoints.'},
    {name:'ComfyUI',kind:'Open-source workflow engine',free:'Software is open; GPU hosting is not automatically free',url:'https://www.comfy.org/',note:'Connect a self-hosted or authorised cloud GPU workflow for repeatable generation.'},
    {name:'Wan Video',kind:'Open video model family',free:'Open weights; compute required',url:'https://github.com/Wan-Video/Wan2.2',note:'Research and self-host Wan workflows on compatible GPU hardware.'},
    {name:'LTX Video',kind:'Open video models and demos',free:'Public demos are quota-limited',url:'https://huggingface.co/spaces/Lightricks/ltx-video-distilled',note:'Short video experiments; shared ZeroGPU capacity is not unlimited.'},
    {name:'fal.ai',kind:'Hosted image and video APIs',free:'Credits or paid usage; check pricing',url:'https://fal.ai/models',note:'Optional provider; paid fallback is controlled by the backend owner.'},
    {name:'Higgsfield',kind:'Cinematic AI video studio',free:'Account plans and credits apply',url:'https://higgsfield.ai/',note:'Use its editing and generation workspace; check account usage before starting jobs.'},
    {name:'Runway',kind:'AI video creation',free:'Plan and credits apply',url:'https://runwayml.com/',note:'External creation destination; no unlimited free rendering claim.'},
    {name:'Kling AI',kind:'AI video generation',free:'Account credits and regional availability vary',url:'https://klingai.com/',note:'External generation destination; availability and usage terms vary.'}
  ];
  function mountAITV(panel){
    panel.innerHTML='<div class="wm-section-head"><div><small>AI REELS · VIDEO CREATION NETWORK</small><h2>AI TV & Reels Studio</h2><p>Discover AI video engines, generate clips through Wonder’s configured providers, improve prompts, and save or download completed results.</p></div><span class="wm-live">VIDEO FIRST</span></div><section class="wm-ai-generate"><label for="wm-ai-prompt">Describe your video</label><textarea id="wm-ai-prompt" rows="4" placeholder="A cinematic close-up of a precision gearbox being assembled in a modern African engineering workshop…"></textarea><div class="wm-ai-controls"><label>Duration <select id="wm-ai-duration"><option value="5">5 seconds</option><option value="10">10 seconds</option><option value="20">20 seconds</option><option value="30">30 seconds</option><option value="45">45 seconds · supported engines only</option></select></label><label>Aspect ratio <select id="wm-ai-aspect"><option value="16:9">16:9 landscape</option><option value="9:16">9:16 vertical reel</option><option value="1:1">1:1 square</option></select></label><label>Quality <select id="wm-ai-quality"><option value="draft">Draft · faster preview</option><option value="standard" selected>Standard · balanced</option><option value="high">High · more detail/compute</option></select></label></div><label class="wm-paid-option"><input type="checkbox" id="wm-ai-paid"> Allow paid engines for this job (may consume provider credits; unchecked means free/keyless routes only)</label><div class="wm-ai-actions"><button class="wm-btn" data-ai-improve>Improve prompt</button><button class="wm-btn wm-primary" data-ai-generate>Generate video</button><button class="wm-btn" data-ai-image>Generate image</button><button class="wm-btn" data-ai-clear>Clear</button></div><p class="wm-ai-note">Generation uses the providers actually configured on the Wonder backend. Free public demos have queues and quotas; open-source weights still require GPU compute. No service is labelled unlimited unless its provider contract confirms that.</p><div id="wm-ai-output" aria-live="polite"><div class="wm-empty">Your generated video will appear here.</div></div></section><div class="wm-section-head"><div><small>CONNECTED & DISCOVERABLE ENGINES</small><h2>AI video sites and engines</h2></div></div><div class="wm-grid">'+AI_VIDEO_SITES.map(x=>'<article class="wm-card"><div class="wm-card-meta"><span>AI VIDEO ENGINE</span><span>'+esc(x.free)+'</span></div><h3>'+esc(x.name)+'</h3><p>'+esc(x.note)+'</p><small>'+esc(x.kind)+'</small><div class="wm-card-actions"><a class="wm-btn wm-primary" href="'+esc(x.url)+'" target="_blank" rel="noopener noreferrer">Open engine ↗</a></div></article>').join('')+'</div><div id="wm-ai-provider-status" class="wm-ai-status">Checking configured Wonder video providers…</div><section class="wm-ai-reels"><div class="wm-section-head"><div><small>AI-GENERATED SHORT FILMS & CREATOR REELS</small><h2>Discover AI Reels</h2><p>Search public video sources for AI-generated short films, AI animation, cinematic experiments and model demonstrations. Supported public embeds play inside this scrolling feed.</p></div></div><form id="wm-ai-reels-form" class="wm-search"><input id="wm-ai-reels-query" type="search" value="AI generated short film cinematic animation" placeholder="Search AI reels and short films…"><button class="wm-btn wm-primary">Find AI Reels</button></form><div id="wm-ai-reels-results"></div></section>';
    BW.api('/api/status',{timeout:20000}).then(data=>{
      const rows=(data.providers&&data.providers.video)||[],ready=rows.filter(x=>x.enabled&&x.ready);
      const box=panel.querySelector('#wm-ai-provider-status');
      if(box)box.innerHTML='<b>'+ready.length+' / '+rows.length+' video providers configured and ready</b><p>'+esc(ready.map(x=>x.name+' ('+x.model+')').join(' · ')||'No ready provider. Configure credentials in Admin → API Manager.')+'</p>';
    }).catch(()=>{const box=panel.querySelector('#wm-ai-provider-status');if(box)box.textContent='Provider status could not be reached.';});
    panel.querySelector('[data-ai-clear]').onclick=()=>{panel.querySelector('#wm-ai-prompt').value='';panel.querySelector('#wm-ai-output').innerHTML='<div class="wm-empty">Your generated video will appear here.</div>';};
    panel.querySelector('#wm-ai-reels-form').onsubmit=event=>{event.preventDefault();searchAIReels(panel);};
    searchAIReels(panel);
  }
  async function searchAIReels(panel){
    const query=panel.querySelector('#wm-ai-reels-query')?.value.trim()||'AI generated short film';
    const target=panel.querySelector('#wm-ai-reels-results');
    target.innerHTML='<div class="wm-loading">Searching public AI video and creator sources…</div>';
    try{
      const data=await BW.api('/api/search?q='+encodeURIComponent(query)+'&src=videos',{timeout:90000});
      const rows=rank(flatten(data),query).filter(x=>x.kind==='video'||x.embed_url||/video|reel|short|film/i.test(String(x.url||''))).slice(0,36);
      const safeRows=rows.map(x=>({item:x,url:safe(x.url)})).filter(x=>x.url);
      target._wmItems=safeRows.map(x=>x.item);
      target.innerHTML=safeRows.length?'<div class="wm-results-head"><b>'+safeRows.length+' public AI-video results</b><span>Scroll to explore · open the publisher for downloads when permitted</span></div><div class="wm-social-feed">'+safeRows.map(({item:x,url},i)=>{
        const embed=videoEmbed(x),direct=/\.(mp4|webm|mov)(\?|$)/i.test(url);
        return '<article class="wm-card"><div class="wm-card-meta"><span>'+esc(x.source||x.platform||'Video source')+'</span><span>'+esc(x.channel_name||x.creator||'Public video')+'</span></div><h3>'+esc(x.title||'AI video')+'</h3><p>'+esc(x.snippet||x.description||'')+'</p><div class="wm-card-actions">'+(embed?'<button class="wm-btn wm-primary" data-wm-play="'+i+'">Play in Wonder</button>':'<a class="wm-btn wm-primary" href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">Open source ↗</a>')+(direct?'<a class="wm-btn" href="/api/media?url='+encodeURIComponent(url)+'" download>Download video</a>':'')+'<button class="wm-btn" data-wm-save="'+esc(url)+'">Save to My media</button></div></article>';
      }).join('')+'</div>':'<div class="wm-empty">No public AI reels were found for this query. Try another topic or a different source. Some platforms do not expose public search or in-site embeds.</div>';
    }catch(error){target.innerHTML='<div class="wm-empty">AI Reels discovery is unavailable: '+esc(BW.explain?BW.explain(error):error.message)+'</div>';}
  }

  async function runAITVGeneration(panel){
    const prompt=panel.querySelector('#wm-ai-prompt')?.value.trim(),output=panel.querySelector('#wm-ai-output');
    if(!prompt){if(BW.toast)BW.toast('Write a video prompt first.');return;}
    const duration=Number(panel.querySelector('#wm-ai-duration')?.value||5),aspect=panel.querySelector('#wm-ai-aspect')?.value||'16:9',quality=panel.querySelector('#wm-ai-quality')?.value||'standard',allowPaid=!!panel.querySelector('#wm-ai-paid')?.checked;
    output.innerHTML='<div class="wm-loading">Submitting your video to the configured generation engines…</div>';
    try{
      const started=await BW.api('/api/video',{method:'POST',body:{prompt,duration,aspect,quality,allow_paid:allowPaid},timeout:60000});
      const ticket=started.job;
      if(!ticket)throw new Error('The video service did not return a job ticket.');
      output.innerHTML='<div class="wm-loading">Video job accepted. Waiting for the provider to render…</div>';
      let final=null;
      for(let attempt=0;attempt<36;attempt++){
        await new Promise(resolve=>setTimeout(resolve,5000));
        const status=await BW.api('/api/job/'+encodeURIComponent(ticket),{timeout:25000});
        if(status.status==='done'&&status.url){final=status;break;}
        if(status.status==='failed')throw new Error(status.error||'The provider failed to complete this video.');
        output.innerHTML='<div class="wm-loading">Rendering video · '+Math.round((attempt+1)/36*100)+'% of the waiting window · '+esc(status.provider||'AI provider')+'</div>';
      }
      if(!final)throw new Error('The generation job is still running or the provider queue timed out. Check My media or retry later.');
      const videoUrl=safe(final.url);
      if(!videoUrl)throw new Error('The provider returned an invalid video URL.');
      const saved={id:'ai-'+Date.now(),title:prompt.slice(0,110),url:videoUrl,source:final.provider||'Wonder AI',kind:'video',topic:'AI generated video',savedAt:Date.now()};
      save(saved);
      output.innerHTML='<div class="wm-ai-result"><div class="wm-results-head"><b>Video generation completed</b><span>'+esc(final.provider||'Wonder AI')+'</span></div><video controls playsinline preload="metadata" src="'+esc(videoUrl)+'"></video><div class="wm-ai-actions"><a class="wm-btn wm-primary" href="'+esc(videoUrl)+'" download>Download video</a><button class="wm-btn" data-ai-save="'+esc(videoUrl)+'">Saved to My media</button><button class="wm-btn" data-ai-improve>Improve another prompt</button></div><p class="wm-ai-note">The video is saved in your local Wonder media shelf. Use Download to keep a copy on your device.</p></div>';
    }catch(error){output.innerHTML='<div class="wm-empty">Video generation did not complete: '+esc(BW.explain?BW.explain(error):error.message)+'. Check the configured provider and its quota, then retry with a shorter clip.</div>';}
  }

  async function runAITVImageGeneration(panel){
    const prompt=panel.querySelector('#wm-ai-prompt')?.value.trim(),output=panel.querySelector('#wm-ai-output');
    if(!prompt){if(BW.toast)BW.toast('Write an image prompt first.');return;}
    const aspect=panel.querySelector('#wm-ai-aspect')?.value||'16:9';
    output.innerHTML='<div class="wm-loading">Sending your image prompt to configured image engines…</div>';
    try{
      const result=await BW.api('/api/image',{method:'POST',body:{prompt,aspect},timeout:180000});
      if(!result.b64||!result.mime)throw new Error('The image service did not return a valid image.');
      const dataUrl='data:'+result.mime+';base64,'+result.b64;
      const filename='wonder-ai-image-'+Date.now()+'.'+(result.mime==='image/jpeg'?'jpg':result.mime==='image/webp'?'webp':'png');
      output.innerHTML='<div class="wm-ai-result"><div class="wm-results-head"><b>Image generation completed</b><span>'+esc(result.provider||'Wonder AI')+'</span></div><img class="wm-ai-image-result" src="'+dataUrl+'" alt="'+esc(prompt)+'"><div class="wm-ai-actions"><a class="wm-btn wm-primary" href="'+dataUrl+'" download="'+filename+'">Download image</a><button class="wm-btn" data-ai-improve>Improve prompt</button></div></div>';
    }catch(error){output.innerHTML='<div class="wm-empty">Image generation did not complete: '+esc(BW.explain?BW.explain(error):error.message)+'. Check your configured image provider and retry.</div>';}
  }

  function mount(root) {
    if (!root) return;
    root.innerHTML = '<header class="wm-hero"><div><small>BARANGEL · SHAMAYIM KNOWLEDGE NETWORK</small><h1>Wonder Media & TV</h1><p>One organised learning network for engineering, STEM, AI, craft, African innovation, documentaries, independent research and faith-based study.</p></div><div class="wm-hero-stat"><b>19+</b><span>discovery connectors</span></div></header>' +
      '<nav class="wm-tabs"><button class="on" data-wm-tab="tv">Wonder TV</button><button data-wm-tab="shorts">Shorts</button><button data-wm-tab="videos">Video library</button><button data-wm-tab="courses">Study servers</button><button data-wm-tab="telegram">Telegram</button><button data-wm-tab="social">Social study</button><button data-wm-tab="ai-tv">AI TV & Reels</button><button data-wm-tab="agents">Course agents</button><button data-wm-tab="saved">My media</button><button data-wm-tab="cinema">Cinema</button></nav><section id="wm-panel"></section>';
    const panel = root.querySelector('#wm-panel');
    const state = {tab:'tv',items:[],channels:[]};
    function tab(name) {
      state.tab = name;
      root.querySelectorAll('[data-wm-tab]').forEach(button => button.classList.toggle('on',button.dataset.wmTab === name));
      if (shortsStop) { shortsStop(); shortsStop = null; }
      if (name === 'shorts') {
        shortsStop = mountShorts(panel);
      } else if (name === 'tv') {
        panel.innerHTML = '<div class="wm-tv-layout"><div><div class="wm-section-head"><div><small>LIVE & ON-DEMAND</small><h2>Wonder TV</h2><p>Play available embedded channels here. When a broadcaster does not permit embedding, its official channel opens at the publisher.</p></div><span class="wm-live">CHANNEL PLAYER</span></div><div id="wm-tv-player" class="wm-tv-player"><div class="wm-tv-placeholder"><b>Select a channel to begin</b><p>Study playlists and public video streams appear here when their publishers allow playback.</p></div></div></div><aside class="wm-tv-list"><h3>Channels & networks</h3><div id="wm-tv-channels" class="wm-channel-list">Loading channels…</div></aside></div><h3 class="wm-subhead">Study-first video networks</h3><div class="wm-source-strip"><a href="https://ocw.mit.edu/" target="_blank" rel="noopener">MIT OCW</a><a href="https://nptel.ac.in/" target="_blank" rel="noopener">NPTEL</a><a href="https://peertube.tv/" target="_blank" rel="noopener">PeerTube</a><a href="https://archive.org/details/movies" target="_blank" rel="noopener">Internet Archive</a><a href="https://vimeo.com/" target="_blank" rel="noopener">Vimeo</a></div>';
        loadTV();
      } else if (name === 'videos') {
        panel.innerHTML = '<div class="wm-section-head"><div><small>MULTI-PLATFORM DISCOVERY</small><h2>Video library</h2><p>Search YouTube, PeerTube, Internet Archive, Vimeo, Dailymotion and public web indexes. Play supported videos here or open the original publisher.</p></div></div><form id="wm-search-form" class="wm-search"><input id="wm-query" type="search" placeholder="Search practical builds, engine systems, CAD, robotics, animations…" required><button class="wm-btn wm-primary">Search videos</button></form><div class="wm-quick-topics"><button data-wm-query="hands-on mechanical engineering projects">Hands-on builds</button><button data-wm-query="animated engineering explainers">Animated explainers</button><button data-wm-query="engineering and craft documentaries">Documentaries</button><button data-wm-query="African indigenous technology and craft history">African craft history</button><button data-wm-query="Python artificial intelligence practical projects">AI & Python</button><button data-wm-query="fluid mechanics practical demonstrations">Fluid mechanics</button></div><div id="wm-search-results"></div>';
        const form = panel.querySelector('#wm-search-form');
        form.onsubmit = event => {event.preventDefault();search(panel.querySelector('#wm-query').value.trim(),panel.querySelector('#wm-search-results'),'all');};
        panel.querySelectorAll('[data-wm-query]').forEach(button => button.onclick = () => {panel.querySelector('#wm-query').value = button.dataset.wmQuery;search(button.dataset.wmQuery,panel.querySelector('#wm-search-results'),'all');});
      } else if (name === 'courses') {
        panel.innerHTML = '<div class="wm-section-head"><div><small>OPEN & SPECIALIST LEARNING SERVERS</small><h2>Study servers</h2><p>Direct links to less-common open learning collections as well as major universities. These are resource destinations, not endorsements; inspect each publisher and item.</p></div></div><div class="wm-catalog-filters"><button class="on" data-wm-area="all">All</button><button data-wm-area="Engineering">Engineering</button><button data-wm-area="Engineering & craft">Craft & making</button><button data-wm-area="STEM">STEM</button><button data-wm-area="AI & computing">AI & computing</button><button data-wm-area="African innovation">African knowledge</button><button data-wm-area="Research">Research</button><button data-wm-area="Documentaries & history">Media archives</button></div><div id="wm-catalog" class="wm-grid"></div>';
        const render = area => {
          const rows = CATALOG.filter(x => area === 'all' || x.area.toLowerCase().includes(area.toLowerCase()));
          panel.querySelector('#wm-catalog').innerHTML = rows.map((x,i)=>'<article class="wm-card"><div class="wm-card-meta"><span>'+esc(x.area)+'</span><span>'+esc(x.kind)+'</span></div><h3>'+esc(x.title)+'</h3><p>'+esc(x.note)+'</p><div class="wm-card-actions"><button class="wm-btn wm-primary" data-wm-open="'+esc(x.url)+'" data-wm-title="'+esc(x.title)+'">Open study server</button></div></article>').join('');
        };
        render('all');
        panel.querySelectorAll('[data-wm-area]').forEach(button=>button.onclick=()=>{panel.querySelectorAll('[data-wm-area]').forEach(x=>x.classList.toggle('on',x===button));render(button.dataset.wmArea);});
      } else if (name === 'agents') {
        panel.innerHTML = '<div class="wm-section-head"><div><small>AI FACULTY & RESOURCE SCOUTS</small><h2>Course agents</h2><p>Agents collect source links and media records as well as producing learning guidance. They must state when a source is only metadata and has not been watched or read in full.</p></div></div><form id="wm-agent-form" class="wm-search"><input id="wm-agent-topic" type="search" placeholder="Enter a course or topic, e.g. automotive power transmission…" required><button class="wm-btn wm-primary">Find resources with agents</button></form><div class="wm-agent-buttons"><button data-wm-agent="resource-scout">Resource Scout</button><button data-wm-agent="engineer-tutor">Engineer Tutor</button><button data-wm-agent="technologist-tutor">Technologist Tutor</button><button data-wm-agent="technician-tutor">Technician Tutor</button><button data-wm-agent="source-analyst">Source Analyst</button><button data-wm-agent="innovation-scout">Innovation Scout</button></div><div id="wm-agent-output"></div>';
        let selected = 'resource-scout';
        panel.querySelectorAll('[data-wm-agent]').forEach(button=>button.onclick=()=>{selected=button.dataset.wmAgent;panel.querySelectorAll('[data-wm-agent]').forEach(x=>x.classList.toggle('on',x===button));});
        panel.querySelector('#wm-agent-form').onsubmit=event=>{event.preventDefault();runAgent(selected,panel.querySelector('#wm-agent-topic').value.trim(),panel.querySelector('#wm-agent-output'));};
      } else if (name === 'telegram') {
        panel.innerHTML = '<div class="wm-section-head"><div><small>CONNECTED TELEGRAM MEDIA ENGINE</small><h2>Telegram video library</h2><p>Search the public Telegram channels configured by the owner. Videos that are accessible and within the preview limit can play directly inside Wonder AI.</p></div><span id="wm-telegram-status" class="wm-live">CHECKING CONNECTION</span></div><form id="wm-telegram-form" class="wm-search"><input id="wm-telegram-query" type="search" placeholder="Search Telegram videos, tutorials, documentaries…" required><button class="wm-btn wm-primary">Search Telegram</button></form><div id="wm-telegram-results"></div>';
        const statusBox=panel.querySelector('#wm-telegram-status'), resultsBox=panel.querySelector('#wm-telegram-results');
        BW.api('/api/media/telegram/status',{timeout:12000}).then(data=>{
          if(!statusBox)return;
          statusBox.textContent=data.configured?'TELEGRAM CONNECTED':'TELEGRAM NEEDS SETUP';
          statusBox.title=data.note||'';
        }).catch(()=>{if(statusBox)statusBox.textContent='TELEGRAM OFFLINE';});
        panel.querySelector('#wm-telegram-form').onsubmit=async event=>{
          event.preventDefault();const query=panel.querySelector('#wm-telegram-query').value.trim();
          resultsBox.innerHTML='<div class="wm-loading">Searching configured Telegram public channels…</div>';
          try{
            const data=await BW.api('/api/media/telegram/search?q='+encodeURIComponent(query)+'&limit=18',{timeout:90000});
            const rows=data.results||[];
            resultsBox.innerHTML=rows.length?'<div class="wm-results-head"><b>'+rows.length+' Telegram videos</b><span>Configured public channels · permissioned access</span></div><div class="wm-grid">'+rows.map((x,i)=>'<article class="wm-card wm-telegram-card"><div class="wm-card-meta"><span>TELEGRAM</span><span>'+esc(x.channel_name||x.channel||'Public channel')+'</span></div><h3>'+esc(x.title||'Telegram video')+'</h3><p>'+esc(x.snippet||'Video shared by the channel.')+'</p><small>'+esc(x.size?Math.round(x.size/1048576)+' MB':'Video media')+' · '+esc(x.mime_type||'video')+'</small><div class="wm-card-actions">'+(x.stream_url?'<button class="wm-btn wm-primary" data-tg-play="'+i+'">Play here</button><a class="wm-btn" href="'+esc(x.stream_url)+'" download>Download</a>':'<button class="wm-btn" disabled>Open in Telegram</button>')+'<a class="wm-btn" href="'+esc(x.url)+'" target="_blank" rel="noopener noreferrer">Source ↗</a></div></article>').join('')+'</div>':'<div class="wm-empty">'+esc(data.note||'No matching video messages found in the configured Telegram channels.')+'</div>';
            resultsBox._tgItems=rows;
            if(data.errors&&data.errors.length)resultsBox.insertAdjacentHTML('beforeend','<p class="wm-empty">Some channels could not be searched: '+esc(data.errors.join(' · '))+'</p>');
          }catch(error){resultsBox.innerHTML='<div class="wm-empty">Telegram search is unavailable: '+esc(BW.explain?BW.explain(error):error.message)+'</div>';}
        };
      } else if (name === 'ai-tv') {
        mountAITV(panel);
      } else if (name === 'social') {
        panel.innerHTML = '<div class="wm-section-head"><div><small>PUBLIC CREATOR MEDIA · IN-SITE SCROLL FEED</small><h2>Social study discovery</h2><p>Search public TikTok, Instagram, Vimeo and other creator results. Supported posts play in the Wonder feed; posts that block embedding open at the publisher without bypassing sign-in or platform restrictions.</p></div></div><form id="wm-social-form" class="wm-search"><input id="wm-social-query" type="search" placeholder="Search educational creators, practical demos or short explainers…" required><button class="wm-btn wm-primary">Search public posts</button></form><div class="wm-social-shortcuts"><button data-wm-social="instagram">Instagram</button><button data-wm-social="tiktok">TikTok</button><button data-wm-social="vimeo">Vimeo</button><button data-wm-social="dailymotion">Dailymotion</button><button data-wm-social="web">All public web</button></div><div id="wm-social-results"></div>';
        let source = 'instagram';
        panel.querySelectorAll('[data-wm-social]').forEach(button=>button.onclick=()=>{source=button.dataset.wmSocial;panel.querySelectorAll('[data-wm-social]').forEach(x=>x.classList.toggle('on',x===button));});
        async function socialSearch(query){
          const target=panel.querySelector('#wm-social-results');
          target.innerHTML='<div class="wm-loading">Finding public creator videos…</div>';
          try{
            const data=await BW.api('/api/search?q='+encodeURIComponent(query)+'&src='+encodeURIComponent(source),{timeout:90000});
            const rows=rank(flatten(data),query).filter(x=>(x.kind==='video'||x.embed_url||/instagram|tiktok|vimeo|dailymotion/i.test(String(x.source||x.platform||'')))&&!!videoEmbed(x));
            target._wmItems=rows;
            target.innerHTML=rows.length?'<div class="wm-results-head"><b>'+rows.length+' playable creator results</b><span>Play supported public embeds inside Wonder</span></div><div class="wm-social-feed">'+rows.slice(0,36).map((x,i)=>{
              const embed=videoEmbed(x),thumb=safe(x.thumb||x.thumbnail||x.thumbnail_url||''),sourceUrl=safe(x.url);
              if(!sourceUrl)return '';
              return '<article class="wm-card"><div class="wm-card-meta"><span>'+esc(x.source||x.platform||'Creator media')+'</span><span>'+esc(x.channel_name||x.creator||'Public post')+'</span></div>'+(thumb?'<img src="'+esc(thumb)+'" loading="lazy" alt="'+esc(x.title||'Creator video')+'">':'')+'<h3>'+esc(x.title||'Public creator video')+'</h3><p>'+esc(x.snippet||x.description||'')+'</p><div class="wm-card-actions">'+(embed?'<button class="wm-btn wm-primary" data-wm-play="'+i+'">Play in Wonder</button>':'<a class="wm-btn wm-primary" href="'+esc(sourceUrl)+'" target="_blank" rel="noopener noreferrer">Open at source</a>')+'<button class="wm-btn" data-wm-save="'+esc(sourceUrl)+'">Save</button><button class="wm-btn" data-wm-useful="'+esc(sourceUrl)+'">Useful</button></div></article>';
            }).join('')+'</div>':'<div class="wm-empty">The public index did not return individual embeddable posts for this search. Platform search pages and sign-in restricted items are not treated as playable videos. Open BarAngel Vision Shorts to add a public TikTok video or Instagram Reel link.</div><button class="wm-btn wm-primary" data-wm-tab="shorts">Open BarAngel Vision Shorts</button>';
          }catch(error){target.innerHTML='<div class="wm-empty">Social search could not complete: '+esc(BW.explain?BW.explain(error):error.message)+'</div>';}
        }
        panel.querySelector('#wm-social-form').onsubmit=event=>{event.preventDefault();socialSearch(panel.querySelector('#wm-social-query').value.trim());};
      } else if (name === 'cinema') {
        panel.innerHTML = '<div class="wm-section-head"><div><small>WONDER CINEMA · DOCUMENTARY & EDUCATIONAL FILM</small><h2>Movies, documentaries & visual journeys</h2><p>Explore engineering, invention, nature, history, African civilizations, space, technology and thoughtful storytelling. Open each collection at its publisher; availability and reuse rights vary by title.</p></div></div><form id="wm-cinema-form" class="wm-search"><input id="wm-cinema-query" type="search" placeholder="Search documentaries, engineering films, African history, invention…" required><button class="wm-btn wm-primary">Find films</button></form><div class="wm-cinema-grid"><a class="wm-card" href="https://archive.org/details/movies" target="_blank" rel="noopener noreferrer"><h3>Internet Archive Cinema</h3><p>Historical films, public-domain collections and moving images. Check item-level rights.</p></a><a class="wm-card" href="https://www.loc.gov/film-and-videos/" target="_blank" rel="noopener noreferrer"><h3>Library of Congress Film & Video</h3><p>Historic films, cultural records and audiovisual collections.</p></a><a class="wm-card" href="https://www.nasa.gov/nasa-photos/" target="_blank" rel="noopener noreferrer"><h3>NASA Films & Space Stories</h3><p>Space exploration, science missions and technical visual history.</p></a><a class="wm-card" href="https://www.dw.com/en/documentaries/s-100824" target="_blank" rel="noopener noreferrer"><h3>DW Documentaries</h3><p>Documentary reporting on technology, people, history and the world.</p></a><a class="wm-card" href="https://www.pbs.org/show/" target="_blank" rel="noopener noreferrer"><h3>PBS Films & Series</h3><p>Science, history, culture and educational series.</p></a><a class="wm-card" href="https://www.openculture.com/freemoviesonline" target="_blank" rel="noopener noreferrer"><h3>Open Culture · Free Films</h3><p>Curated film links; check each film’s access and rights.</p></a><a class="wm-card" href="https://www.nfb.ca/" target="_blank" rel="noopener noreferrer"><h3>National Film Board of Canada</h3><p>Documentaries, animation and creative non-fiction.</p></a><a class="wm-card" href="https://afridocs.net/" target="_blank" rel="noopener noreferrer"><h3>AfriDocs Anytime</h3><p>Free African and international documentary streaming. Access is geo-blocked to Africa; check film availability.</p></a><a class="wm-card" href="https://www.youtube.com/channel/UCq6OAftTQOuUBRdtUDq5SUA" target="_blank" rel="noopener noreferrer"><h3>PBS Documentaries</h3><p>Feature-length independent documentaries from PBS and ITVS.</p></a><a class="wm-card" href="https://www.voaafrica.com/documentaries" target="_blank" rel="noopener noreferrer"><h3>VOA Africa Documentaries</h3><p>Stories from across Africa and the diaspora.</p></a><a class="wm-card" href="https://www.tv5mondeplus.com/" target="_blank" rel="noopener noreferrer"><h3>TV5MONDE+ African Cinema</h3><p>African feature films, animation and documentaries; availability varies by title.</p></a><a class="wm-card" href="https://www.youtube.com/@DWDocumentary" target="_blank" rel="noopener noreferrer"><h3>DW Documentary Channel</h3><p>Long-form documentaries and international stories.</p></a></div><div id="wm-cinema-results"></div>';
        panel.querySelector('#wm-cinema-form').onsubmit = event => {event.preventDefault();const q=panel.querySelector('#wm-cinema-query').value.trim()+' documentary full film';search(q,panel.querySelector('#wm-cinema-results'),'all');};
      } else if (name === 'saved') {
        const rows = read(SAVED_KEY);
        panel.innerHTML = '<div class="wm-section-head"><div><small>YOUR PERSONAL RESOURCE SHELF</small><h2>My media & learning history</h2><p>Saved resources and learning actions are stored locally and can also sync through the existing barAngel learning library when connected.</p></div></div>' +
          (rows.length ? '<div class="wm-grid">' + rows.map((x,i)=>'<article class="wm-card"><div class="wm-card-meta"><span>'+esc(x.source||x.kind||'Saved')+'</span><span>'+new Date(x.savedAt||Date.now()).toLocaleDateString()+'</span></div><h3>'+esc(x.title)+'</h3><p>'+esc(x.snippet||x.topic||'')+'</p><div class="wm-card-actions"><button class="wm-btn wm-primary" data-wm-open="'+esc(x.url)+'" data-wm-title="'+esc(x.title)+'">Open</button><button class="wm-btn" data-wm-remove-saved="'+i+'">Remove</button></div></article>').join('') + '</div>' : '<div class="wm-empty">No saved resources yet. Save a video or course resource to build your library.</div>');
      }
    }
    async function loadTV() {
      state.channels = await channels();
      const box = panel.querySelector('#wm-tv-channels');
      if (!box) return;
      const rows = state.channels.filter(x => ['tv','youtube','peertube'].includes(String(x.platform||'').toLowerCase()) || String(x.category||'').includes('TV') || String(x.category||'').includes('Engineering'));
      box.innerHTML = rows.length ? rows.map((x,i)=>'<button class="wm-channel-button" data-wm-tv-index="'+state.channels.indexOf(x)+'"><b>'+esc(x.title)+'</b><small>'+esc(x.category||x.platform||'Channel')+'</small></button>').join('') : '<div class="wm-empty">No approved channels are available in the local catalogue.</div>';
      const defaultIndex = state.channels.findIndex(x => x.embed_url && /youtube-nocookie\.com/.test(x.embed_url));
      if (defaultIndex >= 0) playChannel(defaultIndex, true);
    }
    async function playChannel(index, inPage) {
      const item = state.channels[index];
      const box = panel.querySelector('#wm-tv-player');
      if (!item || !box) return;
      const embed = item.embed_url && safe(item.embed_url);
      // The default channel loads inside the page; the full-screen player is only for taps.
      if (!inPage && BW.universalPlayer && typeof BW.universalPlayer.open === 'function' && BW.universalPlayer.embedFor(item)) {
        BW.universalPlayer.open({...item, topic:item.area || item.category || 'Live channel'});
        return;
      }
      if (embed && /youtube-nocookie\.com|archive\.org|peertube\.tv|tchncs\.de|diode\.zone/.test(new URL(embed).hostname)) {
        box.innerHTML = '<div class="wm-player-top"><div><small>NOW PLAYING · CHANNEL</small><h3>'+esc(item.title)+'</h3><p>'+esc(item.description||'')+'</p></div></div><div class="wm-player"><iframe src="'+esc(embed)+'" title="'+esc(item.title)+'" allow="autoplay; encrypted-media; picture-in-picture; fullscreen; web-share" allowfullscreen loading="eager"></iframe></div><div class="wm-player-actions"><button class="wm-btn" data-wm-open="'+esc(item.url)+'" data-wm-title="'+esc(item.title)+'">Official channel ↗</button></div>';
        return;
      }
      box.innerHTML = '<div class="wm-tv-placeholder"><b>Loading '+esc(item.title)+'</b><p>Finding a playable video from this channel…</p></div>';
      try {
        const data = await BW.api('/api/search?q=' + encodeURIComponent((item.title || item.name || 'educational channel') + ' latest videos') + '&src=video', {timeout:60000});
        const rows = rank(flatten(data), item.title || item.name || '');
        const playable = rows.find(row => !!videoEmbed(row));
        if (playable) {
          if (BW.universalPlayer && typeof BW.universalPlayer.open === 'function') {
            BW.universalPlayer.open({...playable, topic:item.area || item.category || 'Channel programme'});
          } else {
            box.innerHTML = playerMarkup(playable, 'tv');
          }
          return;
        }
        box.innerHTML = '<div class="wm-tv-placeholder"><b>'+esc(item.title || item.name || 'Channel')+'</b><p>No embeddable video was returned for this channel right now. The channel remains available through its official page; try the Video library search for a specific lesson.</p><button class="wm-btn" data-wm-open="'+esc(item.url)+'" data-wm-title="'+esc(item.title || item.name || 'Channel')+'">Official channel ↗</button></div>';
      } catch (error) {
        box.innerHTML = '<div class="wm-tv-placeholder"><b>'+esc(item.title || item.name || 'Channel')+'</b><p>Channel playback search is temporarily unavailable. Try again when connected.</p><button class="wm-btn" data-wm-open="'+esc(item.url)+'" data-wm-title="'+esc(item.title || item.name || 'Channel')+'">Official channel ↗</button></div>';
      }
    }
    panel.addEventListener('click',event=>{
      const button = event.target.closest('button');
      if (!button) return;
      if (button.dataset.wmTab) return tab(button.dataset.wmTab);
      if (button.dataset.wmTvIndex != null) return playChannel(Number(button.dataset.wmTvIndex));
      if(button.dataset.tgPlay!=null){
        const item=panel.querySelector('#wm-telegram-results')?._tgItems?.[Number(button.dataset.tgPlay)];
        const box=panel.querySelector('#wm-telegram-player');
        const target=panel.querySelector('#wm-telegram-results');
        if(item&&item.stream_url){
          const player='<section class="wm-telegram-player"><div class="wm-player-top"><div><small>NOW PLAYING · TELEGRAM</small><h3>'+esc(item.title)+'</h3><p>'+esc(item.channel_name||item.channel||'Telegram public channel')+'</p></div></div><video controls playsinline preload="metadata" src="'+esc(item.stream_url)+'"></video><div class="wm-player-actions"><a class="wm-btn wm-primary" href="'+esc(item.stream_url)+'" download>Download video</a><a class="wm-btn" href="'+esc(item.url)+'" target="_blank" rel="noopener noreferrer">Open Telegram source ↗</a></div></section>';
          if(target)target.insertAdjacentHTML('afterbegin',player);
        }
        return;
      }
      if(button.dataset.aiGenerate!=null)return runAITVGeneration(panel);
      if(button.dataset.aiImage!=null)return runAITVImageGeneration(panel);
      if(button.dataset.aiImprove!=null){
        const input=panel.querySelector('#wm-ai-prompt'),prompt=input&&input.value.trim();
        if(prompt&&BW.ask)BW.ask('Improve this video-generation prompt for a high-quality cinematic result. Preserve the intended subject. Return a production-ready prompt with subject, action, environment, camera movement, lighting, visual continuity and sound direction. Do not add unsupported claims.\n\n'+prompt,{mode:'creative'});
        return;
      }
      if (button.dataset.wmPlay != null) {
        const item = (button.closest('#wm-search-results') || button.closest('#wm-agent-output') || button.closest('#wm-social-results') || button.closest('#wm-ai-reels-results'))?._wmItems?.[Number(button.dataset.wmPlay)];
        if (item) {
          const embed = videoEmbed(item);
          if (/\.m3u8(?:$|[?#])/i.test(embed) && BW.universalPlayer && typeof BW.universalPlayer.open === 'function') {
            BW.universalPlayer.open({...item, topic:item.topic || 'Wonder Study TV'});
            return;
          }
          const target = button.closest('#wm-social-results') || button.closest('#wm-ai-reels-results') || panel.querySelector('#wm-search-results') || panel.querySelector('#wm-agent-output');
          if(target) target.innerHTML = playerMarkup(item,state.tab);
        }
        return;
      }
      if (button.dataset.wmOpen) return openSource(button.dataset.wmOpen,button.dataset.wmTitle);
      if (button.dataset.wmSave) {
        const item = {url:button.dataset.wmSave,title:button.closest('.wm-card')?.querySelector('h3')?.textContent || 'Saved resource',topic:state.tab};
        const target = panel.querySelector('#wm-search-results') || panel.querySelector('#wm-agent-output');
        const found = target?._wmItems?.find(x=>x.url===item.url);
        save(found || item); return;
      }
      if (button.dataset.wmUseful) { const item={url:button.dataset.wmUseful,title:button.closest('.wm-card')?.querySelector('h3')?.textContent||'',topic:state.tab};track('useful',item);if(BW.toast)BW.toast('Your learning preference was updated.');return; }
      if (button.dataset.wmLearned) { const item={url:button.dataset.wmLearned,title:button.closest('.wm-card')?.querySelector('h3')?.textContent||'',topic:state.tab};track('learned',item);if(BW.toast)BW.toast('Marked as learned. Recommendations will adapt.');return; }
      if (button.dataset.wmRemoveSaved != null) { const rows=read(SAVED_KEY);rows.splice(Number(button.dataset.wmRemoveSaved),1);write(SAVED_KEY,rows);tab('saved');return; }
    });
    panel.addEventListener('click',event=>{
      const button=event.target.closest('[data-wm-agent]');
      if(button){panel.querySelectorAll('[data-wm-agent]').forEach(x=>x.classList.toggle('on',x===button));}
    });
    root.querySelectorAll('[data-wm-tab]').forEach(button=>button.onclick=()=>tab(button.dataset.wmTab));
    tab('shorts');
  }

  // One Media Hub route owns both archives: the original barAngel Media Network
  // and the newer Wonder TV/search workspace. They are presented as two switchable
  // experiences instead of silently overwriting one another.
  const previous = BW.views.mediahub;
  function mediaRoot() { return BW.$ ? BW.$('#v-mediahub') : document.querySelector('#v-mediahub'); }
  function showArchive(sub) {
    const root = mediaRoot();
    if (!root || !previous || typeof previous.show !== 'function') return;
    previous.show(sub);
    const tabs = root.querySelector('.ba-media-tabs');
    if (tabs && !tabs.querySelector('[data-ba-open-wonder-tv]')) {
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.baOpenWonderTv = 'true';
      button.textContent = 'Wonder TV & Research';
      tabs.appendChild(button);
    }
  }
  function showWonderTV() {
    const root = mediaRoot();
    if (!root) return;
    mount(root);
    const tabs = root.querySelector('.wm-tabs');
    if (tabs && !tabs.querySelector('[data-ba-back-archive]')) {
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.baBackArchive = 'true';
      button.textContent = 'Media Archive';
      tabs.appendChild(button);
    }
  }
  BW.views.mediahub = {
    init() { if (previous && previous.init) previous.init(); },
    show(sub) {
      const root = mediaRoot();
      if (!root) return;
      showArchive(sub);
      if (!root.__baMediaSwitcherBound) {
        root.__baMediaSwitcherBound = true;
        root.addEventListener('click', event => {
          if (event.target.closest('[data-ba-open-wonder-tv]')) { event.preventDefault(); showWonderTV(); }
          if (event.target.closest('[data-ba-back-archive]')) { event.preventDefault(); showArchive(); }
        });
      }
    }
  };

  function decorateCourses() {
    document.querySelectorAll('#v-university .ba-lesson-card, #v-university .course-card, #v-workshops .ba-lesson-card').forEach(card => {
      if (card.querySelector('[data-wm-course-search]')) return;
      const title = card.querySelector('h3')?.textContent?.trim() || 'Engineering course';
      const existing = card.querySelector('[data-ba-video-search]');
      const button = existing || document.createElement('button');
      button.removeAttribute('data-ba-video-search');
      button.type = 'button';
      button.className = 'wm-course-search';
      button.dataset.wmCourseSearch = title;
      button.textContent = 'Find videos & study resources';
      if (!existing) card.appendChild(button);
    });
  }
  document.addEventListener('click',event=>{
    const button=event.target.closest('[data-wm-course-search]');
    if(!button)return;
    event.preventDefault();
    BW.go('mediahub');
    setTimeout(()=>{
      const root=document.querySelector('#v-mediahub');
      root?.querySelector('[data-ba-open-wonder-tv]')?.click();
      setTimeout(()=>{
        const nav=root?.querySelector('[data-wm-tab="videos"]');
        nav?.click();
        const input=root?.querySelector('#wm-query');
        if(input){input.value=button.dataset.wmCourseSearch;const form=root.querySelector('#wm-search-form');form?.requestSubmit();}
      },40);
    },50);
  },true);
  const university=document.querySelector('#v-university');
  if(university)new MutationObserver(decorateCourses).observe(university,{childList:true,subtree:true});
  const workshops=document.querySelector('#v-workshops');
  if(workshops)new MutationObserver(decorateCourses).observe(workshops,{childList:true,subtree:true});
  window.WONDER_MEDIA_TV = {catalog:CATALOG,search,runAgent,rank,track};
  // Dedicated first-class Tube route. It owns its own view instead of hiding TV behind Media Hub.
  BW.views.tube = {
    init() {},
    show() {
      const root = document.querySelector('#v-tube');
      if (!root) return;
      mount(root);
    }
  };

})();