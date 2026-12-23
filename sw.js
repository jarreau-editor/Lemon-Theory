// Lemon Theory offline cache. Bump VERSION whenever any file changes so phones pick up the update.
const VERSION = 'lt-2026-12-23a';
const FILES = ["./", "index.html", "style.css", "app.js", "figure.js", "fig3d.js", "icons.js", "moves.js", "exercises.js", "workouts.js", "quotes.js", "muscles.js", "results-reader.js", "manifest.json", "icon.svg", "icon-192.png", "icon-512.png", "fonts/barlow-condensed-latin-800-normal.woff2", "fonts/barlow-condensed-latin-700-italic.woff2", "fonts/barlow-condensed-latin-800-italic.woff2", "fonts/barlow-condensed-latin-700-normal.woff2", "fonts/barlow-condensed-latin-500-normal.woff2"];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
// Network first for the weekly workouts file so new classes show up; cache first for everything else.
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (u.pathname.endsWith('workouts.js')) { e.respondWith(fetch(e.request).then(r => { const cp = r.clone(); caches.open(VERSION).then(c => c.put(e.request, cp)); return r; }).catch(() => caches.match(e.request))); return; }
  e.respondWith(caches.match(e.request).then(r => r || fetch(e.request)));
});
