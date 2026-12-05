/* Public image detail, richer barAngel context, and feed-linked publications. */
(function () {
  const BW = window.BW, $ = BW.$, esc = BW.esc;
  let overlay = null;

  function close() {
    if (!overlay) return;
    overlay.remove(); overlay = null;
    document.body.classList.remove('noscroll');
  }
  function recordFor(img) {
    const card = img.closest('.chan, .ucard, .post, .hero, .card');
    if (!card) return { title: img.alt || 'barAngel image', text: '', slot: '' };
    const title = card.querySelector('h1,h2,h3,h4,b')?.textContent?.trim() || img.alt || 'barAngel image';
    const text = card.querySelector('.mut,p,small')?.textContent?.trim() || '';
    return { title, text, slot: img.getAttribute('src') || '' };
  }
  function terms(s) { return String(s || '').toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(w => w.length > 3); }
  async function related(title, details) {
    const posts = await BW.data('feed', []).catch(() => []);
    const allTerms = new Set([...terms(title), ...terms(details)].slice(0, 20));
    return (Array.isArray(posts) ? posts : []).map(p => {
      const hay = `${p.title || ''} ${p.text || ''} ${p.tag || ''} ${p.slot || ''}`.toLowerCase();
      return { post: p, score: [...allTerms].reduce((n, w) => n + (hay.includes(w) ? 1 : 0), 0) };
    }).filter(x => x.score > 0).sort((a, b) => b.score - a.score).slice(0, 4).map(x => x.post);
  }
  async function openImage(img) {
    const info = recordFor(img);
    overlay = document.createElement('div'); overlay.className = 'ba-image-viewer'; overlay.setAttribute('role', 'dialog'); overlay.setAttribute('aria-modal', 'true'); overlay.setAttribute('aria-label', info.title);
    overlay.innerHTML = `<button class="ba-viewer-close" type="button" aria-label="Close image">×</button><div class="ba-viewer-layout"><div class="ba-viewer-media"><img alt="${esc(info.title)}"></div><aside class="ba-viewer-info"><span class="badge">BARANGEL · IMAGE STORY</span><h2 class="gold"></h2><p class="ba-viewer-description"></p><div class="ba-viewer-context"></div><section><h3>Related publications</h3><div class="ba-viewer-posts"><p class="mut">Finding related barAngel posts…</p></div></section><a class="ba-viewer-source" target="_blank" rel="noopener noreferrer" hidden>View image source</a></aside></div>`;
    const image = overlay.querySelector('img'); image.src = img.currentSrc || img.src;
    overlay.querySelector('h2').textContent = info.title;
    overlay.querySelector('.ba-viewer-description').textContent = info.text || 'A barAngel image and idea. Explore related notes, publications and projects below.';
    const context = overlay.querySelector('.ba-viewer-context');
    context.innerHTML = '<p class="mut">Loading barAngel vision and development method…</p>';
    const src = img.currentSrc || img.src;
    if (/^https?:/i.test(src) && new URL(src).origin !== location.origin) {
      const link = overlay.querySelector('.ba-viewer-source'); link.href = src; link.hidden = false; link.textContent = 'Open original image source ↗';
    }
    document.body.appendChild(overlay); document.body.classList.add('noscroll');
    overlay.querySelector('.ba-viewer-close').onclick = close;
    overlay.addEventListener('click', e => { if (e.target === overlay) close(); });
    const keydown = e => { if (e.key === 'Escape' && overlay) { close(); document.removeEventListener('keydown', keydown); } };
    document.addEventListener('keydown', keydown);
    try {
      const site = await BW.data('site', {});
      if (!overlay) return;
      context.innerHTML = `<h3>barAngel vision</h3><p>${esc(site.vision || '')}</p><h3>Mission</h3><p>${esc(site.mission || '')}</p><h3>From idea to industry</h3><div class="ba-method">${(site.process || []).map((p, i) => `<span>${i + 1}. ${esc(p)}</span>`).join('')}</div><a href="README.md" target="_blank" rel="noopener noreferrer">About the barAngel platform ↗</a>`;
      const posts = await related(info.title, info.text);
      if (!overlay) return;
      const box = overlay.querySelector('.ba-viewer-posts');
      box.innerHTML = posts.length ? posts.map(p => `<article class="ba-related"><span class="badge">${esc(p.tag || p.type || 'Publication')}</span><b>${esc(p.title || '')}</b><p>${esc(p.text || '')}</p>${p.source ? `<a href="${esc(p.source)}" target="_blank" rel="noopener noreferrer">Source ↗</a>` : ''}</article>`).join('') : '<p class="mut">No related publications yet. Admin can add a post or use the AI content studio.</p>';
    } catch (_) { if (overlay) context.textContent = 'barAngel information is temporarily unavailable.'; }
  }
  document.addEventListener('click', e => {
    const img = e.target.closest('img');
    if (!img || img.closest('.ba-image-viewer') || img.closest('a')) return;
    if (img.closest('.playbtn,button')) return;
    e.preventDefault(); e.stopPropagation(); openImage(img);
  }, true);

  function publicationSection(title, posts) {
    const list = (Array.isArray(posts) ? posts : []).filter(p => {
      const s = `${p.tag || ''} ${p.title || ''} ${p.text || ''} ${p.slot || ''}`.toLowerCase();
      return title === 'Technology' ? /techn|workshop|lab|engineering|agri|farm|energy|robot|mechanical|prototype|ai\b/.test(s) : /universe|supercar|spaceship|city|shamayim|energy|concept|farm/.test(s);
    }).slice(0, 4);
    const section = document.createElement('section'); section.className = 'ba-publications';
    section.innerHTML = `<h2>Latest barAngel ${title} publications</h2><p class="mut">Updates from the shared barAngel feed. Admin and AI-assisted drafts appear here after publication.</p><div class="grid">${list.map(p => `<article class="card ba-publication">${p.image ? `<img loading="lazy" src="${esc(p.image)}" alt="${esc(p.title || '')}">` : p.slot ? BW.img(p.slot, p.title || 'barAngel publication') : ''}<span class="badge">${esc(p.tag || p.type || 'Update')}</span><h3>${esc(p.title || '')}</h3><p class="mut">${esc(p.text || '')}</p>${p.source ? `<a href="${esc(p.source)}" target="_blank" rel="noopener noreferrer">Read source ↗</a>` : ''}</article>`).join('') || '<p class="mut">No matching publications yet. Add one in Admin → Feed or Content Studio.</p>'}</div><button class="btn sm" data-go="feed">View all publications</button>`;
    return section;
  }
  async function appendPublications(view, title) {
    if (!view || view.querySelector('.ba-publications')) return;
    const feed = await BW.data('feed', []).catch(() => []);
    if (!view.isConnected) return;
    view.appendChild(publicationSection(title, feed));
  }
  const techShow = BW.views.technology.show;
  BW.views.technology.show = async function (...args) { await techShow.apply(this, args); await appendPublications($('#v-technology'), 'Technology'); };
  const uniShow = BW.views.universe.show;
  BW.views.universe.show = async function (...args) { await uniShow.apply(this, args); await appendPublications($('#v-universe'), 'Universe'); };
})();
