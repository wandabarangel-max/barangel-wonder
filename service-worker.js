/* barAngel Wonder AI - offline shell. APIs and media are never cached. */
const VERSION = 'bw-v24';
const SHELL = ['./', 'index.html', 'style.css', 'wonder-workspace.css', 'chat-polish.css', 'experience.css', 'workspace.css', 'barangel-identity.css', 'config.js', 'core.js', 'gen.js', 'app.js', 'chat.js', 'studio.js',
  'university.js', 'agents.js', 'workspace.js', 'explore.js', 'hub.js', 'brain-ui.js', 'public-experience.js', 'fresh-websites.js', 'learning-network.js', 'research-workspace.js', 'learning-network.css', 'manifest.json', 'data/images.json', 'data/technology.json',
  'wonder-ai.jpg', 'hero-tech.jpg', 'barangel-lab.jpg', 'afro-supercar.jpg', 'tech-ai.jpg', 'tech-automotive.jpg',
  'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'barangel-wonder-logo.svg', 'barangel-wonder-icon.svg', 'barangel-wonder-maskable.svg'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return; // backend, YouTube, media: straight to network
  if (u.pathname.includes('/data/') || u.pathname.includes('/images/uploads/')) {
    e.respondWith(fetch(e.request).catch(() => caches.match(e.request))); return;
  }
  e.respondWith(
    fetch(e.request).then(r => {
      if (r.ok) { const copy = r.clone(); caches.open(VERSION).then(c => c.put(e.request, copy)); }
      return r;
    }).catch(() => caches.match(e.request).then(m => m || caches.match('index.html')))
  );
});
