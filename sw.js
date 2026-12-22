/* Network first with no HTTP cache, so every open gets the newest files; the cache is the offline copy.
   Bump CACHE and the ?v= numbers in index.html together. */
const CACHE = 'durianleaf-v28';
const ASSETS = ['./', './index.html', './style.css?v=28', './strings.js?v=28', './app.js?v=28', './manifest.webmanifest', './og-image.png',
  './icons/icon-192.png', './icons/icon-512.png', './icons/maskable-512.png', './icons/apple-touch-icon.png', './icons/favicon-32.png', './icons/leaf.svg'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS.map(p => new Request(p, {cache: 'reload'})))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('durianleaf-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== self.location.origin) return;
  e.respondWith(fetch(e.request, {cache: 'no-cache'}).then(res => {
    if (res.ok) { const copy = res.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(e.request.mode === 'navigate' ? './index.html' : e.request, copy))); }
    return res;
  }).catch(() => caches.open(CACHE).then(c => c.match(e.request, e.request.mode === 'navigate' ? {ignoreSearch: true} : undefined)
    .then(r => r || (e.request.mode === 'navigate' ? c.match('./index.html') : Response.error())))));
});
