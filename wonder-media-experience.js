/* Wonder Media Experience v1: unified in-app browser/player, rich posters and course labels. */
(function () {
  'use strict';
  var BW = window.BW = window.BW || {};
  var doc = document;
  var overlay = null;
  var browserState = { history: [], index: -1, title: 'Wonder Browser' };
  var imagePromises = Object.create(null);
  var imageCacheKey = 'barangel_visual_image_cache_v1';
  function imageCache() { try { return JSON.parse(localStorage.getItem(imageCacheKey) || '{}'); } catch (_) { return {}; } }
  function onlineImage(query) {
    query = String(query || '').trim().slice(0, 110);
    if (!query) return Promise.resolve(null);
    var key = query.toLowerCase(), cached = imageCache();
    if (cached[key] && cached[key].url) return Promise.resolve(cached[key]);
    if (imagePromises[key]) return imagePromises[key];
    function remember(result) {
      if (!result || !result.url) return null;
      cached[key] = result;
      try { localStorage.setItem(imageCacheKey, JSON.stringify(cached)); } catch (_) {}
      return result;
    }
    function commonsFallback() {
      return fetch('https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch=' + encodeURIComponent(query) + '&gsrnamespace=6&gsrlimit=8&prop=imageinfo&iiprop=url|extmetadata&iiurlwidth=960&format=json&origin=*', { headers: { Accept: 'application/json' } })
        .then(function (r) { if (!r.ok) throw new Error('image search unavailable'); return r.json(); })
        .then(function (data) {
          var page = Object.values(data.query && data.query.pages || {}).find(function (p) { return p.imageinfo && p.imageinfo[0] && p.imageinfo[0].thumburl; });
          if (!page) return null;
          var info = page.imageinfo[0], meta = info.extmetadata || {};
          return remember({ url: safe(info.thumburl), source: safe(info.descriptionurl || info.url), title: page.title || query,
            license: String(meta.LicenseShortName && meta.LicenseShortName.value || meta.UsageTerms && meta.UsageTerms.value || 'Check source licence').replace(/<[^>]*>/g, '').slice(0, 100),
            provider: 'Wikimedia Commons' });
        }).catch(function () { return null; });
    }
    var online = BW.api ? BW.api('/api/content/search?q=' + encodeURIComponent(query) + '&src=images', { timeout: 25000 })
      .then(function (data) {
        var rows = Object.values(data.results || {}).flat();
        var item = rows.find(function (x) { return x && (x.thumb || x.thumbnail || x.image_url); });
        if (!item) return null;
        return remember({ url: safe(item.thumb || item.thumbnail || item.image_url), source: safe(item.url || item.source_url),
          title: item.title || query, license: item.license || item.license_version || 'Check source licence',
          attribution: item.attribution || item.creator || '', provider: item.provider || item.source || 'Openverse / public image index' });
      }).catch(function () { return null; }) : Promise.resolve(null);
    imagePromises[key] = online.then(function (result) { return result || commonsFallback(); })
      .finally(function () { delete imagePromises[key]; });
    return imagePromises[key];
  }
  function imageQueryFor(title) {
    var t = String(title || '').toLowerCase();
    if (/weld|fabricat|forge|metalwork/.test(t)) return 'welding metal fabrication workshop welder';
    if (/engine|automotive|gearbox|transmission|vehicle/.test(t)) return 'automotive engine mechanical workshop';
    if (/fluid|pump|hydraulic|turbine/.test(t)) return 'hydraulic pump fluid machinery engineering';
    if (/solar|battery|energy|generator|electrical/.test(t)) return 'solar energy electrical engineering installation';
    if (/artificial intelligence|machine learning|python|computer|robot/.test(t)) return 'robotics computer engineering artificial intelligence laboratory';
    if (/agri|farm|tractor|irrigation/.test(t)) return 'agricultural machinery irrigation engineering';
    if (/wood|carpentry|joinery/.test(t)) return 'woodworking carpentry workshop craft';
    if (/civil|construction|masonry|architecture/.test(t)) return 'civil engineering construction site architecture';
    if (/ceramic|foundry|casting/.test(t)) return 'metal casting foundry ceramics workshop';
    return String(title || 'engineering technology') + ' practical workshop';
  }
  var esc = BW.esc || function (s) { return String(s || '').replace(/[&<>"']/g, function (c) { return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]); }); };
  function safe(value) {
    try { var u = new URL(String(value || ''), location.href); return /^https?:$/.test(u.protocol) ? u.href : ''; }
    catch (_) { return ''; }
  }
  function ytId(value) {
    var u = safe(value); if (!u) return '';
    try {
      var p = new URL(u), h = p.hostname.toLowerCase();
      if (h === 'youtu.be') { var shortId = p.pathname.split('/').filter(Boolean)[0] || ''; return /^[\w-]{11}$/.test(shortId) ? shortId : ''; }
      if (h.indexOf('youtube.com') >= 0 || h.indexOf('youtube-nocookie.com') >= 0) {
        var queryId = p.searchParams.get('v');
        if (queryId && /^[\w-]{11}$/.test(queryId)) return queryId;
        var m = p.pathname.match(/\/(?:embed|shorts|live)\/([^/?]+)/); return m && /^[\w-]{11}$/.test(m[1]) ? m[1] : '';
      }
    } catch (_) {}
    return '';
  }
  function sourceEmbed(item) {
    var url = safe(item && (item.url || item.link)), embed = safe(item && (item.embed_url || item.embed));
    var source = String(item && (item.source || item.platform) || '').toLowerCase();
    var target = embed || url;
    if (!target) return '';
    try {
      var u = new URL(target), h = u.hostname.toLowerCase(), m;
      var youtubeHost = h === 'youtu.be' || h === 'youtube.com' || h.endsWith('.youtube.com') ||
        h === 'youtube-nocookie.com' || h.endsWith('.youtube-nocookie.com');
      if (youtubeHost) {
        var id = ytId(url) || ytId(embed) || (/youtube|youtu\.be/.test(source) && /^[\w-]{11}$/.test(String(item && item.id || '')) ? String(item.id) : '');
        if (id) return 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(id) + '?rel=0&playsinline=1';
        var list = u.searchParams.get('list');
        if (list) return 'https://www.youtube-nocookie.com/embed/videoseries?list=' + encodeURIComponent(list) + '&playsinline=1';
        if (/\/embed\//.test(u.pathname)) return target;
      }
      if (h === 'vimeo.com' || h.endsWith('.vimeo.com')) {
        if (h === 'player.vimeo.com' && /\/video\//.test(u.pathname)) return target;
        m = u.pathname.match(/\/(\d+)(?:$|\/)/);
        if (m) return 'https://player.vimeo.com/video/' + m[1];
      }
      if (h === 'dailymotion.com' || h.endsWith('.dailymotion.com')) {
        if (h === 'geo.dailymotion.com' || /\/embed\//.test(u.pathname)) return target;
        m = u.pathname.match(/\/(?:video|embed\/video)\/([A-Za-z0-9]+)/);
        if (m) return 'https://www.dailymotion.com/embed/video/' + m[1];
      }
      if (h === 'tiktok.com' || h.endsWith('.tiktok.com')) {
        if (/\/embed\//.test(u.pathname)) return target;
        m = u.pathname.match(/\/video\/(\d+)/);
        if (m) return 'https://www.tiktok.com/embed/v2/' + m[1];
      }
      if (h === 'instagram.com' || h.endsWith('.instagram.com')) {
        if (/\/embed\/$/.test(u.pathname)) return target;
        m = u.pathname.match(/\/(p|reel|tv)\/([A-Za-z0-9_-]+)/);
        if (m) return 'https://www.instagram.com/' + m[1] + '/' + m[2] + '/embed/';
      }
      if (h === 'facebook.com' || h.endsWith('.facebook.com') || h === 'fb.watch') {
        if (h === 'facebook.com' && /plugins\/video\.php/.test(u.pathname)) return target;
        return 'https://www.facebook.com/plugins/video.php?href=' + encodeURIComponent(url || target) + '&show_text=0';
      }
      if (h === 'rumble.com' || h.endsWith('.rumble.com')) {
        m = u.pathname.match(/\/embed\/([A-Za-z0-9]+)/);
        if (m) return 'https://rumble.com/embed/' + m[1] + '/';
        m = u.pathname.match(/\/v([A-Za-z0-9]+)(?:-|\.)/i);
        if (m) return 'https://rumble.com/embed/' + m[1] + '/';
      }
      // PeerTube is federated: instances use arbitrary hostnames.
      if (/\/videos\/embed\//.test(u.pathname)) return target;
      m = u.pathname.match(/\/videos\/watch\/([A-Za-z0-9-]+)/);
      if (m) return u.origin + '/videos/embed/' + m[1];
      m = u.pathname.match(/\/w\/([A-Za-z0-9-]+)/);
      if (m && (item && (item.platform === 'peertube' || item.source === 'peertube') || /peertube/i.test(h))) {
        return u.origin + '/videos/embed/' + m[1];
      }
      if (h === 'archive.org' || h === 'www.archive.org') {
        m = u.pathname.match(/\/details\/([^/?]+)/);
        if (m) return 'https://archive.org/embed/' + encodeURIComponent(m[1]);
        if (/\/embed\//.test(u.pathname)) return target;
      }
      if (/\.(mp4|webm|ogg|m4v)(?:$|[?#])/i.test(u.href)) return target;
      if (/\.m3u8(?:$|[?#])/i.test(u.href)) return target;
      if (embed) return embed;
    } catch (_) {}
    return '';
  }
  function poster(title, category) {
    var t = String(title || 'Wonder Learning').slice(0, 76), c = String(category || 'BARANGEL MEDIA').toUpperCase().slice(0, 28);
    var lower = (t + ' ' + c).toLowerCase(), glyph = '◈', scene = '';
    if (/engine|automotive|gearbox|transmission|piston|vehicle|brake/.test(lower)) {
      glyph='⚙'; scene='<g transform="translate(410 175)" stroke="#e8c56e" stroke-width="5" fill="none"><rect x="-80" y="-62" width="150" height="124" rx="15" fill="#263b50"/><path d="M-45 -62v-32h72v32M-45 62v25h72V62M-80 -28h-25v56h25M70 -28h25v56H70" /><circle r="42" fill="#17283b"/><circle r="15" fill="#e8c56e"/><path d="M0 -42v-18M0 42v18M-42 0h-18M42 0h18" /><path d="M-128 105h240M-95 120h174" stroke="#6ba6bd" stroke-width="3"/></g>';
    } else if (/weld|fabricat|forge|metal|foundry|machining|machine shop|lathe|milling/.test(lower)) {
      glyph='⚒'; scene='<g transform="translate(420 175)" fill="none" stroke-linecap="round"><path d="M-112 72L-20 -25 10 -8 -82 90Z" fill="#496276" stroke="#e8c56e" stroke-width="5"/><path d="M-5 -18L64 -92 92 -66 24 8Z" fill="#263b50" stroke="#e8c56e" stroke-width="5"/><path d="M-20 8L-5 40 25 24 10 -8" fill="#e8c56e"/><path d="M25 28l-4 24m24-28l14 20m-44 0l-20 19m68-63l24-12" stroke="#ffb45f" stroke-width="6"/><path d="M-130 100h250" stroke="#6ba6bd" stroke-width="5"/></g>';
    } else if (/solar|energy|battery|generator|electrical|motor|circuit/.test(lower)) {
      glyph='ϟ'; scene='<g transform="translate(420 170)" stroke="#e8c56e" stroke-width="4"><rect x="-110" y="-62" width="100" height="130" rx="12" fill="#263b50"/><rect x="-78" y="-78" width="36" height="16" rx="4" fill="#e8c56e"/><path d="M-60 -28l-24 42h23l-10 34 42-53h-24l13-23Z" fill="#e8c56e" stroke="none"/><path d="M20 -55h120v100H20z" fill="#19354a"/><path d="M20 -20h120M20 12h120M60 -55v100M100 -55v100" fill="none"/><path d="M-5 0h25m120 0h25" fill="none" stroke="#78c6d4" stroke-width="6"/></g>';
    } else if (/fluid|pump|hydraulic|turbine|pipe|pneumatic/.test(lower)) {
      glyph='◉'; scene='<g transform="translate(420 170)" stroke="#e8c56e" stroke-width="5" fill="none"><circle r="66" fill="#20384e"/><circle r="23" fill="#e8c56e"/><path d="M0 -23C-8 -78 55 -65 40 -25 30 -5 12 -3 0 0M23 0C78 -8 65 55 25 40 5 30 3 12 0 0M0 23C8 78 -55 65 -40 25 -30 5 -12 3 0 0M-23 0C-78 8 -65 -55 -25 -40 -5 -30 -3 -12 0 0"/><path d="M-130 -72h55v45h-55zM66 45h68v42H66zM-120 100h240" stroke="#78c6d4" stroke-width="4"/></g>';
    } else if (/robot|artificial intelligence|machine learning|python|computer|software|electronics/.test(lower)) {
      glyph='⌘'; scene='<g transform="translate(420 170)" stroke="#e8c56e" stroke-width="5" fill="none"><rect x="-92" y="-76" width="184" height="145" rx="18" fill="#20384e"/><rect x="-65" y="-50" width="130" height="88" rx="10" fill="#101e31"/><path d="M-38 -5l25 22 50-52" stroke="#78d1d0" stroke-width="8"/><path d="M-45 70v25m90-25v25M-70 96h140" /><circle cx="-118" cy="-72" r="10" fill="#e8c56e"/><circle cx="118" cy="72" r="10" fill="#e8c56e"/></g>';
    } else if (/agri|farm|tractor|irrigation|harvest/.test(lower)) {
      glyph='✥'; scene='<g transform="translate(420 175)" stroke="#e8c56e" stroke-width="5" fill="none"><path d="M-120 50h240M-100 50l18-58h70l32 58" fill="#294b45"/><circle cx="-58" cy="57" r="30" fill="#17283b"/><circle cx="65" cy="57" r="42" fill="#17283b"/><circle cx="-58" cy="57" r="12"/><circle cx="65" cy="57" r="16"/><path d="M-30 -8v-55h62l25 55M-18 -63h38" /><path d="M-130 -82q30 -28 60 0t60 0 60 0 60 0" stroke="#78c6d4" stroke-width="4"/></g>';
    } else if (/wood|carpentry|joinery|furniture/.test(lower)) {
      glyph='⌁'; scene='<g transform="translate(420 175)" stroke="#e8c56e" stroke-width="5" fill="none"><path d="M-110 -55h210v42h-210zM-90 -13v110m170-110v110M-90 35h170" fill="#4b3a2b"/><path d="M-65 -35l45 0m-45 12h85M-45 50h90" stroke="#d8a45f"/><path d="M-135 105h270" stroke="#78c6d4"/></g>';
    } else {
      scene='<g transform="translate(420 175)" fill="none" stroke="#e8c56e" stroke-width="4"><circle r="78"/><circle r="52" stroke-dasharray="6 9"/><path d="M-115 0h230M0 -110v220M-80 -80L80 80M80 -80L-80 80"/><path d="M-32 18l22-42 22 42z" fill="#263b50"/><circle cy="-24" r="8" fill="#78c6d4"/></g>';
    }
    var svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360"><defs><linearGradient id="g" x2="1" y2="1"><stop stop-color="#091525"/><stop offset=".55" stop-color="#172c42"/><stop offset="1" stop-color="#39244f"/></linearGradient><radialGradient id="r"><stop stop-color="#d6ae55" stop-opacity=".42"/><stop offset="1" stop-color="#d6ae55" stop-opacity="0"/></radialGradient><pattern id="grid" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" fill="none" stroke="#6a8aa0" stroke-opacity=".18" stroke-width="1"/></pattern></defs><rect width="640" height="360" fill="url(#g)"/><rect width="640" height="360" fill="url(#grid)"/><circle cx="420" cy="170" r="185" fill="url(#r)"/>'+scene+'<path d="M25 70H615" stroke="#d8b45f" stroke-opacity=".45"/><text x="28" y="42" fill="#e6c46e" font-size="15" font-weight="700" letter-spacing="3">BARANGEL • '+esc(c)+'</text><foreignObject x="28" y="92" width="315" height="172"><div xmlns="http://www.w3.org/1999/xhtml" style="font:800 27px Arial,sans-serif;color:#fff4d8;line-height:1.14;text-shadow:0 2px 8px #000">'+esc(t)+'</div></foreignObject><text x="28" y="322" fill="#d9c99f" font-size="12" font-weight="700" letter-spacing="2">PRACTICAL • ENGINEERING • CREATE</text><path d="M28 284H325" stroke="#e8c56e" stroke-width="3"/></svg>';
    return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg);
  }
  function ensureOverlay() {
    if (overlay) return overlay;
    overlay = doc.createElement('section');
    overlay.id = 'wonder-media-experience';
    overlay.className = 'wme-overlay';
    overlay.innerHTML = '<div class="wme-shell"><header class="wme-head"><div class="wme-brand"><b>WONDER</b><span id="wme-mode">MEDIA PLAYER</span></div><button type="button" class="wme-close" data-wme-close aria-label="Close">×</button></header><div class="wme-title" id="wme-title">Now playing</div><div class="wme-player-layout"><div class="wme-stage" id="wme-stage"></div><aside class="wme-info" id="wme-info"><div class="wme-info-art">◈</div><small>BARANGEL STUDY GUIDE</small><h3>Explore this topic</h3><p>Topic notes and source information will appear here.</p></aside></div><div class="wme-actions" id="wme-actions"></div><p class="wme-note" id="wme-note">Playback is provided by the original publisher. Availability and regional restrictions may apply.</p></div>';
    doc.body.appendChild(overlay);
    overlay.addEventListener('click', function (e) {
      if (e.target.closest('[data-wme-close]')) close();
      if (e.target.closest('[data-wme-fullscreen]')) {
        var media = overlay && overlay.querySelector('#wme-stage iframe, #wme-stage video');
        var target = media || (overlay && overlay.querySelector('#wme-stage'));
        try {
          if (target && target.requestFullscreen) { var request = target.requestFullscreen(); if (request && request.catch) request.catch(function () {}); }
          else if (target && target.webkitRequestFullscreen) target.webkitRequestFullscreen();
        } catch (_) {}
      }
      if (e.target.closest('[data-wme-external]')) { var u = e.target.closest('[data-wme-external]').dataset.wmeExternal; if (u) window.open(u, '_blank', 'noopener,noreferrer'); }
      if (e.target.closest('[data-wme-browser]')) BW.browser.open(e.target.closest('[data-wme-browser]').dataset.wmeBrowser, 'Wonder Browser');
    });
    return overlay;
  }
  function close() {
    if (!overlay) return;
    var stage = overlay.querySelector('#wme-stage'); if (activeHls) { try { activeHls.destroy(); } catch (_) {} activeHls = null; } if (stage) stage.innerHTML = '';
    overlay.classList.remove('on'); doc.body.classList.remove('wme-locked');
  }
  var hlsLoader = null, activeHls = null;
  function streamFallback(stage, url, title, reason) {
    if (!stage || !url) return;
    stage.innerHTML = '<div class="wme-unavailable"><b>Playback could not start inside Wonder</b><p>' + esc(reason || 'The stream may require a different player or publisher permission.') + '</p><div class="wme-actions"><button type="button" data-wme-browser="' + esc(url) + '">Open in Wonder Browser</button><button type="button" data-wme-external="' + esc(url) + '">Open publisher externally</button></div></div>';
  }
  function loadHlsLibrary() {
    if (window.Hls) return Promise.resolve(window.Hls);
    if (hlsLoader) return hlsLoader;
    hlsLoader = new Promise(function (resolve, reject) {
      var script = doc.createElement('script');
      script.src = 'https://cdn.jsdelivr.net/npm/hls.js@1.5.17/dist/hls.min.js';
      script.async = true;
      script.onload = function () { window.Hls ? resolve(window.Hls) : reject(new Error('HLS player did not initialise')); };
      script.onerror = function () { reject(new Error('HLS playback library could not load')); };
      doc.head.appendChild(script);
    });
    return hlsLoader;
  }
  function mountDirectVideo(stage, url, title) {
    if (activeHls) { try { activeHls.destroy(); } catch (_) {} activeHls = null; }
    stage.innerHTML = '<video controls playsinline preload="metadata" aria-label="' + esc(title) + '"></video><p class="wme-note-inline">Tap play to start. If this publisher stream is blocked, use one of the source options below.</p>';
    var video = stage.querySelector('video');
    var hls = /\.m3u8(?:$|[?#])/i.test(url);
    video.addEventListener('error', function () {
      if (stage.querySelector('video') === video) streamFallback(stage, url, title, 'The browser could not decode this media file or the publisher rejected the stream.');
    });
    if (!hls) { video.src = url; return; }
    if (video.canPlayType('application/vnd.apple.mpegurl')) { video.src = url; return; }
    loadHlsLibrary().then(function (Hls) {
      if (stage.querySelector('video') !== video) return;
      if (!Hls.isSupported()) throw new Error('This browser does not support HLS playback.');
      activeHls = new Hls({ enableWorker: true, lowLatencyMode: false });
      activeHls.loadSource(url);
      activeHls.attachMedia(video);
      activeHls.on(Hls.Events.ERROR, function (_, data) {
        if (data && data.fatal && stage.querySelector('video') === video) {
          try { activeHls.destroy(); } catch (_) {} activeHls = null;
          streamFallback(stage, url, title, 'The HLS stream returned a fatal playback error.');
        }
      });
    }).catch(function (err) {
      if (stage.querySelector('video') === video) streamFallback(stage, url, title, err.message);
    });
  }
  function showPlayer(item) {
    item = item || {};
    var url = safe(item.url || item.link), embed = sourceEmbed(item), title = item.title || 'Learning video';
    var root = ensureOverlay(), stage = root.querySelector('#wme-stage');
    root.querySelector('#wme-mode').textContent = 'MEDIA PLAYER';
    root.querySelector('#wme-title').textContent = title;
    root.querySelector('#wme-note').textContent = 'Wonder uses the publisher’s official embed or direct media stream. Some publishers restrict embedding, sign-in, regional access or playback in webviews.';
    if (embed && /\.(mp4|webm|ogg|m4v|m3u8)(?:$|[?#])/i.test(embed)) {
      mountDirectVideo(stage, embed, title);
    } else if (embed) {
      stage.innerHTML = '<iframe src="' + esc(embed) + '" title="' + esc(title) + '" loading="eager" allow="autoplay; encrypted-media; picture-in-picture; fullscreen; web-share" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe><p class="wme-note-inline">If the publisher blocks embedding, use Wonder Browser or the publisher link below.</p>';
    } else {
      stage.innerHTML = '<div class="wme-unavailable"><b>This source has no recognised embed player</b><p>Wonder will try the original page in its in-app browser. Some publishers block embedded browsing.</p>' + (url ? '<button type="button" data-wme-browser="' + esc(url) + '">Open in Wonder Browser</button>' : '') + '</div>';
    }
    var description = item.snippet || item.description || item.summary || 'Watch the demonstration, then connect the practical process with its engineering principles.';
    var topic = item.topic || item.category || item.subject || 'Practical learning';
    var thumb = safe(item.thumb || item.thumbnail || item.image_url || item.poster);
    var info = root.querySelector('#wme-info');
    info.innerHTML = (thumb ? '<img class="wme-info-art" src="' + esc(thumb) + '" alt="' + esc(title) + '">' : '<div class="wme-info-art">◈</div>') +
      '<small>BARANGEL STUDY GUIDE</small><h3>' + esc(title) + '</h3><span class="wme-topic-chip">' + esc(topic) + '</span><p>' + esc(description) + '</p>' +
      '<div class="wme-info-meta"><span>Source</span><b>' + esc(item.source || item.platform || item.channel_name || 'Independent publisher') + '</b></div>' +
      (item.license ? '<div class="wme-info-meta"><span>Media rights</span><b>' + esc(item.license) + '</b></div>' : '') +
      '<p class="wme-info-hint">Study tip: identify the tools, materials, sequence, safety controls and engineering principle shown. Compare the demonstration with other sources.</p>';
    root.querySelector('#wme-actions').innerHTML = '<button type="button" data-wme-fullscreen>⛶ Full screen</button>' + (url ? '<button type="button" data-wme-browser="' + esc(url) + '">Open in Wonder Browser</button><button type="button" data-wme-external="' + esc(url) + '">Publisher website ↗</button>' : '') + '<button type="button" data-wme-close>Close player</button>';
    if (!thumb) onlineImage(imageQueryFor(title)).then(function (image) {
      if (!image || !root.classList.contains('on') || root.querySelector('#wme-title').textContent !== title) return;
      var art = root.querySelector('.wme-info-art');
      if (art) { var img = doc.createElement('img'); img.className = 'wme-info-art'; img.src = image.url; img.alt = title; art.replaceWith(img); }
    });
    root.classList.add('on'); doc.body.classList.add('wme-locked');
  }
  function browserRender(url, title, push) {
    var target = safe(url); if (!target) return;
    if (push !== false) { browserState.history = browserState.history.slice(0, browserState.index + 1); browserState.history.push(target); browserState.index = browserState.history.length - 1; }
    browserState.title = title || target;
    var root = ensureOverlay(), stage = root.querySelector('#wme-stage');
    root.querySelector('#wme-mode').textContent = 'IN-APP BROWSER';
    root.querySelector('#wme-title').textContent = browserState.title;
    stage.innerHTML = '<div class="wme-browser-bar"><button type="button" data-wme-back>‹</button><button type="button" data-wme-forward>›</button><button type="button" data-wme-reload>↻</button><input id="wme-address" type="url" value="' + esc(target) + '" aria-label="Website address"><button type="button" data-wme-go>Go</button></div><iframe id="wme-browser-frame" src="' + esc(target) + '" title="' + esc(browserState.title) + '" loading="eager" referrerpolicy="strict-origin-when-cross-origin" allow="autoplay; encrypted-media; picture-in-picture; fullscreen; clipboard-read; clipboard-write" allowfullscreen></iframe><p class="wme-note-inline">Some sites block in-app frames or require sign-in. Use “Open externally” if the publisher prevents display here.</p>';
    root.querySelector('#wme-info').innerHTML = '<div class="wme-info-art">⌘</div><small>BARANGEL WEB EXPLORER</small><h3>' + esc(browserState.title) + '</h3><p>Browse learning sources, documentation, project pages and media. Some websites deliberately prevent display inside another app.</p><p class="wme-info-hint">If a site blocks this view, use Open externally to continue at the publisher.</p>';
    root.querySelector('#wme-actions').innerHTML = '<button type="button" data-wme-fullscreen>⛶ Full screen</button><button type="button" data-wme-external="' + esc(target) + '">Open externally ↗</button><button type="button" data-wme-close>Close browser</button>';
    root.querySelector('#wme-note').textContent = 'Wonder Browser keeps browsing inside the app where the website allows embedding. Site security policies remain in force.';
    root.classList.add('on'); doc.body.classList.add('wme-locked');
    var address = root.querySelector('#wme-address');
    address.addEventListener('keydown', function (e) { if (e.key === 'Enter') browserNavigate(address.value); });
    root.querySelector('[data-wme-go]').onclick = function () { browserNavigate(address.value); };
    root.querySelector('[data-wme-reload]').onclick = function () { browserRender(target, browserState.title, false); };
    root.querySelector('[data-wme-back]').onclick = function () { if (browserState.index > 0) { browserState.index--; browserRender(browserState.history[browserState.index], browserState.title, false); } };
    root.querySelector('[data-wme-forward]').onclick = function () { if (browserState.index < browserState.history.length - 1) { browserState.index++; browserRender(browserState.history[browserState.index], browserState.title, false); } };
  }
  function browserNavigate(value) {
    var v = String(value || '').trim();
    if (!v) return;
    var lower = v.toLowerCase();
    var hasScheme = lower.indexOf('http://') === 0 || lower.indexOf('https://') === 0;
    var looksLikeDomain = v.indexOf(' ') < 0 && v.indexOf('.') > 0;
    if (hasScheme || looksLikeDomain) {
      if (!hasScheme) v = 'https://' + v;
      browserRender(v, v, true);
    } else searchBrowser(v);
  }
  function browserHome() {
    var root = ensureOverlay(), stage = root.querySelector('#wme-stage');
    root.querySelector('#wme-mode').textContent = 'WONDER BROWSER';
    root.querySelector('#wme-title').textContent = 'Explore the web';
    root.querySelector('#wme-info').innerHTML = '<div class="wme-info-art">⌘</div><small>BARANGEL WEB EXPLORER</small><h3>Search · Browse · Learn</h3><p>Search public learning resources and open sites inside Wonder where publishers permit it.</p><p class="wme-info-hint">Some publishers block embedded browsing. Use the external option when required.</p>';
    stage.innerHTML = '<div class="wme-browser-home"><form id="wme-browser-search" class="wme-browser-search"><input id="wme-home-query" type="search" placeholder="Search the web or enter a website address…" autocomplete="off"><button type="submit">Explore ↗</button></form><div class="wme-browser-shortcuts"><button data-wme-browser="https://www.youtube.com/" title="YouTube">▶<span>Video</span></button><button data-wme-browser="https://commons.wikimedia.org/" title="Wikimedia Commons">▧<span>Images</span></button><button data-wme-browser="https://openstax.org/" title="OpenStax">▤<span>Books</span></button><button data-wme-browser="https://github.com/" title="GitHub">⌘<span>Code</span></button><button data-wme-browser="https://www.nasa.gov/" title="NASA">✧<span>Science</span></button><button data-wme-browser="https://www.wikipedia.org/" title="Wikipedia">◈<span>Reference</span></button></div><div id="wme-browser-results"><div class="wme-browser-welcome"><b>Welcome to Wonder Browser</b><p>Search for a topic, open a website, or use a learning shortcut.</p></div></div></div>';
    root.querySelector('#wme-actions').innerHTML = '<button type="button" data-wme-close>Close browser</button>';
    root.querySelector('#wme-note').textContent = 'Wonder Browser searches the public web and opens publisher pages inside the app where permitted.';
    root.classList.add('on'); doc.body.classList.add('wme-locked');
    root.querySelector('#wme-browser-search').addEventListener('submit', function (e) { e.preventDefault(); browserNavigate(root.querySelector('#wme-home-query').value); });
  }
  function engineButtons(query) {
    var q = encodeURIComponent(query);
    return '<p class="wme-engines">Search the whole web: ' + [['Google', 'https://www.google.com/search?q='], ['Bing', 'https://www.bing.com/search?q='], ['DuckDuckGo', 'https://duckduckgo.com/?q='], ['YouTube', 'https://www.youtube.com/results?search_query=']].map(function (e) {
      return '<button type="button" data-wme-external="' + e[1] + q + '">' + e[0] + ' ↗</button>';
    }).join(' ') + '</p>';
  }
  async function searchBrowser(query) {
    var root = ensureOverlay(), results = root.querySelector('#wme-browser-results');
    if (!results) { browserHome(); results = root.querySelector('#wme-browser-results'); }
    if (!results) return;
    root.querySelector('#wme-mode').textContent = 'WEB SEARCH';
    root.querySelector('#wme-title').textContent = 'Search: ' + query;
    results.innerHTML = '<div class="wme-browser-welcome">Searching public web and learning sources…</div>';
    try {
      var data = await BW.api('/api/search?q=' + encodeURIComponent(query) + '&src=web', { timeout: 35000 });
      var rows = Object.values(data.results || {}).flat().filter(function (x) { return x && safe(x.url); }).slice(0, 18);
      results.innerHTML = engineButtons(query) + rows.length ? '<div class="wme-browser-result-grid">' + rows.map(function (x) {
        return '<article class="wme-browser-result"><small>' + esc(x.source || x.provider || 'WEB') + '</small><h3>' + esc(x.title || 'Web result') + '</h3><p>' + esc(x.snippet || x.description || '') + '</p><button type="button" data-wme-browser="' + esc(x.url) + '">Open in Wonder ↗</button><button type="button" data-wme-external="' + esc(x.url) + '">External ↗</button></article>';
      }).join('') + '</div>' : '<div class="wme-browser-welcome">No results returned. Try a different phrase or enter a website address.</div>';
    } catch (_) {
      results.innerHTML = engineButtons(query) + '<div class="wme-browser-welcome">The search service is unavailable. You can still open a website address or use an external search engine.<p><button type="button" data-wme-external="https://duckduckgo.com/?q=' + encodeURIComponent(query) + '">Search with DuckDuckGo ↗</button></p></div>';
    }
  }
  BW.browser = BW.browser || {};
  BW.browser.open = function (url, title) { browserRender(url, title || 'Wonder Browser', true); };
  BW.browser.launch = browserHome;
  BW.browser.search = searchBrowser;
  BW.universalPlayer = { open: showPlayer, close: close, embedFor: sourceEmbed };
  function itemFromButton(button) {
    var b = button;
    if (b.hasAttribute('data-wm-play')) {
      var p = b.closest('#wm-search-results, #wm-agent-output'); return p && p._wmItems ? p._wmItems[Number(b.dataset.wmPlay)] : null;
    }
    if (b.hasAttribute('data-cm-play')) {
      var results = b.closest('.ba-cm-results'); return results && results._cmItems ? results._cmItems[Number(b.dataset.cmPlay)] : null;
    }
    if (b.hasAttribute('data-ba-media-play')) return { id: b.dataset.baMediaPlay, source: 'youtube', title: b.dataset.baMediaTitle, topic: b.dataset.baMediaTopic || 'Video lesson', url: 'https://www.youtube.com/watch?v=' + b.dataset.baMediaPlay };
    if (b.hasAttribute('data-ba-media-play-url')) return { embed_url: b.dataset.baMediaPlayUrl, url: b.dataset.baMediaSourceUrl || b.dataset.baMediaPlayUrl, source: b.dataset.baMediaSource || '', title: b.dataset.baMediaTitle };
    if (b.hasAttribute('data-play')) return { embed_url: b.dataset.play, url: b.dataset.play, title: b.dataset.t || 'Study video' };
    return null;
  }
  doc.addEventListener('click', function (e) {
    var b = e.target.closest('[data-wm-play], [data-cm-play], [data-ba-media-play], [data-ba-media-play-url], #v-university .bapu-card [data-play]');
    if (!b) return;
    var item = itemFromButton(b);
    if (!item && b.hasAttribute('data-play')) item = { url: b.dataset.play, embed_url: b.dataset.play, title: 'Study video' };
    if (!item) return;
    e.preventDefault(); e.stopPropagation(); if (e.stopImmediatePropagation) e.stopImmediatePropagation();
    showPlayer(item);
  }, true);
  function coursePhoto(title) {
    var t = String(title || '').toLowerCase();
    if (/shamayim|mobility|vehicle|automotive|engine|gearbox|transmission|brake|suspension/.test(t)) return 'afro-supercar.jpg';
    if (/artificial intelligence|machine learning|python|computer|robot|software|digital/.test(t)) return 'tech-ai.jpg';
    if (/weld|fabricat|forge|foundry|machin|workshop|mechanical|manufactur|lathe|milling/.test(t)) return 'barangel-lab.jpg';
    if (/solar|energy|electrical|battery|generator|motor|power/.test(t)) return 'hero-tech.jpg';
    if (/water|pump|fluid|hydraulic|agri|agricultur/.test(t)) return 'barangel-lab.jpg';
    return 'tech-ai.jpg';
  }
  function enrichImage(img, title, category) {
    if (!img || img.dataset.wmeOnlineLookup) return;
    img.dataset.wmeOnlineLookup = '1';
    if (img.complete && img.naturalWidth > 80) return;
    onlineImage(imageQueryFor(title || category)).then(function (result) {
      if (!result || !img.isConnected || (img.complete && img.naturalWidth > 80)) return;
      img.src = result.url; img.alt = title + ' — ' + (category || 'learning') + ' visual';
      img.dataset.wmeImageSource = result.source || ''; img.dataset.wmeImageLicense = result.license || '';
      img.title = [result.title, result.license, result.attribution, result.source].filter(Boolean).join(' · ');
    });
  }
  function decorate() {
    doc.querySelectorAll('#v-university .ba-lesson-card, #v-workshops .ba-lesson-card, .ba-media-card, .wm-card, .ba-cm-item, .bapu-card').forEach(function (card) {
      var heading = card.querySelector('h2,h3,.mi b,b'); var title = heading ? heading.textContent.trim() : 'Learning resource';
      if (card.classList.contains('ba-lesson-card')) {
        if (!card.querySelector('.wme-course-label')) {
          var image = card.querySelector('.ba-lesson-image');
          if (image) {
            image.classList.add('wme-course-art');
            onlineImage(imageQueryFor(title)).then(function (result) {
              if (result && image.isConnected) {
                image.style.backgroundImage = 'linear-gradient(90deg,rgba(4,8,15,.42),rgba(4,8,15,.08)),url("' + result.url.replace(/"/g, '%22') + '")';
                image.dataset.wmeImageSource = result.source || ''; image.dataset.wmeImageLicense = result.license || '';
                image.title = [result.title, result.license, result.attribution, result.source].filter(Boolean).join(' · ');
              }
            });
            var tag = doc.createElement('span'); tag.className = 'wme-course-label'; tag.textContent = (card.closest('#v-workshops') ? '⚒' : '🎓'); tag.title = card.closest('#v-workshops') ? 'Practical workshop' : 'University course'; tag.setAttribute('aria-label', tag.title);
            image.appendChild(tag);
          }
        }
      } else {
        var forceVideoPoster = card.hasAttribute('data-wme-video-poster');
        if (forceVideoPoster) {
          card.querySelectorAll('img.ba-media-thumb, img.wme-generated-poster').forEach(function (old) { if (!old.classList.contains('wme-generated-poster')) old.remove(); });
        }
        if ((forceVideoPoster || (!card.querySelector('img') && !card.querySelector('.wme-generated-poster') && (card.classList.contains('ba-media-card') || card.classList.contains('wm-card') || (card.classList.contains('ba-cm-item') && !card.querySelector('[data-cm-art]'))))) && !card.querySelector('.wme-generated-poster')) {
          var img = doc.createElement('img'); img.className = 'wme-generated-poster'; img.loading = 'lazy'; img.alt = 'Title-matched engineering artwork for ' + title; img.src = poster(title, card.querySelector('small')?.textContent || 'BARANGEL MEDIA');
          card.insertBefore(img, card.firstChild);
        }
      }
      card.querySelectorAll('img').forEach(function (img) {
        var isVideoArtwork = img.classList.contains('ba-media-thumb') || img.classList.contains('wme-generated-poster') || (card.classList.contains('ba-cm-item') && String(card.querySelector('small')?.textContent || '').toLowerCase().includes('video'));
        if (!isVideoArtwork) enrichImage(img, title, card.querySelector('small')?.textContent || 'Engineering learning media');
        if (img.dataset.wmeFallback) return;
        img.dataset.wmeFallback = '1';
        img.addEventListener('error', function () { if (!img.src.startsWith('data:image/svg+xml')) img.src = poster(title, 'BARANGEL LEARNING'); });
      });
    });
  }
  var observer = new MutationObserver(function () { decorate(); });
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', function () { observer.observe(doc.body, { childList: true, subtree: true }); decorate(); });
  else { observer.observe(doc.body, { childList: true, subtree: true }); decorate(); }
  window.WONDER_MEDIA_EXPERIENCE = { version: '1.2.0', decorate: decorate, openPlayer: showPlayer, openBrowser: BW.browser.open, findImage: onlineImage };
})();