/* Only the public application shell is cached. User data remains in IndexedDB. */
const PREFIX = 'personal-kmb-shell-';
const CACHE = PREFIX + 'v1';
const base = new URL(self.registration.scope);
const shell = new URL('index.html', base).href;
const assets = ['manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png']
  .map(path => new URL(path, base).href);
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll([shell, ...assets].map(url => new Request(url, {cache: 'reload'})));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    await Promise.all((await caches.keys()).filter(key => key.startsWith(PREFIX) && key !== CACHE)
      .map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== base.origin) return;
  if (request.mode === 'navigate' && (url.pathname === base.pathname || url.pathname === new URL(shell).pathname)) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE);
      const controller = new AbortController();
      // Avoid hanging at launch on a Wi-Fi connection without internet access.
      const timeout = setTimeout(() => controller.abort(), 4500);
      try {
        const response = await fetch(request, {cache: 'no-store', signal: controller.signal});
        if (response.ok && response.headers.get('content-type')?.includes('text/html')) {
          try { await cache.put(shell, response.clone()); } catch (_) {}
          return response;
        }
        return (await cache.match(shell)) || response;
      } catch (_) {
        return (await cache.match(shell)) || Response.error();
      } finally { clearTimeout(timeout); }
    })());
  } else if (assets.includes(url.href)) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE);
      const cached = await cache.match(url.href);
      return cached || fetch(request);
    })());
  }
});
