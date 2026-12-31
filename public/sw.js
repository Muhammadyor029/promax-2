const CACHE = 'vesna-kids-v43';
const PAGES = ['/', '/harflar/', '/matematika/', '/oyinlar/', '/sfera/', '/yoriqnoma/'];

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll([...PAGES, ...['winter','spring','summer','autumn'].map(season => '/assets/qirov-' + season + '.webp'), '/manifest.webmanifest', '/assets/vesna-atmosphere.svg', '/assets/vesna-card.svg', '/assets/vesna-forest.webp', '/assets/vesna-frost-crest.svg', '/assets/vesna-moon.webp', '/assets/vesna-pendant.svg', '/assets/vesna-snow.svg', '/assets/vesna-winter-valley.svg']);
    const files = new Set();
    for (const path of PAGES) {
      const response = await cache.match(path);
      const html = await response.text();
      for (const [, asset] of html.matchAll(/(?:src|href)="(\/assets\/[^"]+\.(?:js|css))"/g)) files.add(asset);
    }
    const list = await fetch('/offline-assets.json', { cache: 'no-store' });
    if (!list.ok) throw Error('Oflayn fayllar ro‘yxati yuklanmadi');
    for (const asset of await list.json()) {
      if (/^\/assets\/[\w.-]+\.(js|css)$/.test(asset)) files.add(asset);
    }
    await cache.addAll([...files]);
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((key) => key.startsWith('vesna-kids-') && key !== CACHE)
      .map((key) => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin ||
      url.pathname.startsWith('/api/')) return;
  if (request.mode === 'navigate') {
    const page = url.pathname.replace(/index\.html$/, '');
    if (!PAGES.includes(page)) return;
    event.respondWith((async () => {
      const cache = await caches.open(CACHE);
      try {
        const response = await fetch(request);
        if (response.ok) await cache.put(page, response.clone()).catch(() => {});
        return response;
      } catch {
        return (await cache.match(page)) || Response.error();
      }
    })());
    return;
  }

  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const saved = await cache.match(request);
    if (saved) return saved;
    const response = await fetch(request);
    if (response.ok && response.type === 'basic') await cache.put(request, response.clone()).catch(() => {});
    return response;
  })());
});
