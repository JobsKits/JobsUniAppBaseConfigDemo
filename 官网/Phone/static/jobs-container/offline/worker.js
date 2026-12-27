const scope = self.registration.scope;
const cacheName = 'jobs-uni-container-offline-v1:' + scope;
const resources = ['practice.html', 'note.txt', '../theme.js'].map(path => new URL(path, scope).href);

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    await cache.addAll(resources.map(url => new Request(url, { cache: 'reload' })));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET' || !resources.includes(event.request.url)) return;
  event.respondWith((async () => {
    const cached = await caches.match(event.request, { cacheName });
    return cached ?? fetch(event.request);
  })());
});
