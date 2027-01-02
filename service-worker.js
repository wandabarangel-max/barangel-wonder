/* barAngel Wonder AI - resilient PWA shell. API responses are never cached. */
const VERSION = 'bw-v158';
const SHELL = [
  './', './index.html', './manifest.json',
  './style.css', './wonder-chat-immersive-r2.css', './barangel-release-polish.css', './barangel-interface-restoration.css', './wonder-workspace-foundation.css', './header-layout.css', './barangel-royal-system.css', './barangel-heavenly-architecture.css', './barangel-heavenly-royal.css', './barangel-operational-pages.css', './topbar-scroll.css', './topbar-scroll.js', './wonder-workspace.css', './chat-polish.css', './experience.css', './wonder-experience.css', './barangel-labs.css', './barangel-worlds.css', './barangel-library.css', './barangel-content.css', './contact.css',
  './workspace.css', './barangel-identity.css', './learning-network.css',
  './config.js', './core.js', './supabase-client.js?v=2', './gen.js', './app.js', './chat.js', './studio.js',
  './university.js', './university-course-workspaces.js', './university-course-workspaces.css', './university-course-visual-media.js', './university-course-visual-media.css', './university-curriculum.js', './university-curriculum.css', './data/university_curriculum.json', './agents.js', './workspace.js', './explore.js', './hub.js',
  './brain-ui.js', './public-experience.js', './fresh-websites.js',
  './learning-network.js', './barangel-posters.js', './barangel-integrated-forge.js', './assets/cinema/hero-home.jpg', './hero-tech.jpg', './research-workspace.js', './wonder-experience.js', './barangel-labs.js', './barangel-library.js', './barangel-content.js', './barangel-worlds.js', './barangel-royal-navigation.js', './contact.js', './shamayim-academy.js', './shamayim-academy.css', './wonder-command-centre.js', './wonder-command-centre.css', './barangel-media-network.js', './barangel-media-network.css', './wonder-media-tv.js', './wonder-media-tv.css', './wonder-ai-tv.css', './wonder-media-experience.js', './wonder-media-experience.css', './barangel-media-polish.css', './wonder-media-ai.js', './barangel-academy.js', './barangel-academy.css', './data/academy.json', './barangel-hub.js', './barangel-hub.css', './data/hub.json', './data/quiz.json', './data/tracks.json', './barangel-pure.css', './barangel-cinematic-home.css', './barangel-gates.js', './data/cinema.json', './assets/cinema/queen.jpg', './assets/cinema/shamayim.jpg', './assets/cinema/gate-wonder.jpg', './assets/cinema/gate-university.jpg', './assets/cinema/gate-engineering.jpg', './assets/cinema/gate-workshops.jpg', './assets/cinema/gate-research.jpg', './assets/cinema/gate-ailab.jpg', './assets/cinema/gate-cinema.jpg', './assets/cinema/gate-universe.jpg', './assets/cinema/gate-kingdom.jpg', './assets/cinema/gate-media.jpg', './assets/cinema/gate-library.jpg', './assets/cinema/gate-devices.jpg', './barangel-afro-royal.css', './data/loveworld_courses.json', './assets/brand/shamayim-universe.jpg', './barangel-practical-university.js', './barangel-engineering-centre.js', './barangel-engineering-centre.css', './barangel-operational-pages.js', './barangel-inventor-laboratory.js', './barangel-inventor-laboratory.css', './barangel-3d-workshop.js', './barangel-3d-workshop.css', './barangel-ai-tutor-network.js', './barangel-ai-tutor-network.css',
  './data/barangel_links.json', './data/barangel_channels.json', './data/barangel_articles.json', './data/feed.json', './data/site.json', './data/images.json', './data/technology.json', './data/universe.json', './data/university.json', './data/kingdom.json', './data/open_source_labs.json', './data/free_api_catalog.json', './data/media_models.json', './data/visual_library.json', './data/learning_resources.json', './data/barangel_project_courses.json', './data/barangel_course_catalog.json',
  './wonder-ai.jpg', './hero-tech.jpg', './barangel-lab.jpg', './afro-supercar.jpg', './supercar-metropolis-39883511352cdb34.webp',
  './tech-ai.jpg', './tech-automotive.jpg',
  './icon-192.png', './icon-512.png', './icon-maskable-512.png',
  './barangel-wonder-logo.svg', './barangel-wonder-icon.svg', './barangel-wonder-maskable.svg',
  './assets/practical/engine.svg', './assets/practical/gears.svg', './assets/practical/pump.svg', './assets/practical/solar.svg', './assets/practical/forge.svg', './assets/practical/wood.svg', './assets/practical/weld.svg', './assets/practical/ai.svg', './assets/practical/shamayim.svg', './assets/practical/bezalel.svg', './assets/practical/africa.svg', './assets/practical/foundry.svg', './assets/practical/masonry.svg', './assets/practical/textile.svg', './assets/practical/ceramics.svg', './assets/practical/agri.svg', './assets/practical/tools.svg', './assets/practical/technology.svg', './assets/practical/infographics/engine.svg', './assets/practical/infographics/gears.svg', './assets/practical/infographics/pump.svg', './assets/practical/infographics/solar.svg', './assets/practical/infographics/ai.svg', './assets/practical/infographics/shamayim.svg'
];
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(VERSION);
    await Promise.allSettled(SHELL.map(async path => {
      try {
        const response = await fetch(path, { cache: 'reload' });
        if (response.ok && response.type !== 'opaque') await cache.put(path, response);
      } catch (_) {}
    }));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith('bw-v') && key !== VERSION).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  const request = event.request, url = new URL(request.url);
  if (request.method !== 'GET') return;
  // Cache public online artwork after first view. This includes Openverse and
  // Wikimedia thumbnails, so the installed PWA can reuse viewed course images offline.
  if (request.destination === 'image' && url.origin !== self.location.origin && url.protocol === 'https:') {
    event.respondWith((async () => {
      const cache = await caches.open(VERSION);
      const cached = await cache.match(request);
      try {
        const response = await fetch(request);
        if ((response.ok && (response.type === 'cors' || response.type === 'basic')) || response.type === 'opaque') {
          await cache.put(request, response.clone()).catch(() => {});
          const keys = await cache.keys();
          if (keys.length > 120) await cache.delete(keys[0]).catch(() => {});
        }
        return response;
      } catch (_) { return cached || Response.error(); }
    })());
    return;
  }
  if (url.origin !== self.location.origin) return;
  // Never cache API data, credentials, chat, admin state, or media jobs.
  if (url.pathname === '/api' || url.pathname.startsWith('/api/')) return;
  // Research data and user uploads remain network-first.
  if (url.pathname.includes('/data/') || url.pathname.includes('/images/uploads/')) {
    event.respondWith(fetch(request).catch(() => caches.match(request, { ignoreSearch: true })));
    return;
  }
  event.respondWith((async () => {
    try {
      const response = await fetch(request);
      if (response.ok) {
        const copy = response.clone();
        caches.open(VERSION).then(cache => cache.put(request, copy)).catch(() => {});
      }
      return response;
    } catch (_) {
      const cached = await caches.match(request, { ignoreSearch: true });
      if (cached) return cached;
      if (request.mode === 'navigate') return (await caches.match('./index.html')) || Response.error();
      return Response.error();
    }
  })());
});
