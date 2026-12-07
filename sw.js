// Crate Digger offline shell. Network first for the page (skipping the browser cache) so updates show up right away; cache as fallback.
var CACHE = 'crate-digger-2026-12-07b';
var OCR_CACHE = 'crate-digger-ocr-6.0.1'; // the text reader's files, kept once downloaded
var SHELL = ['./', 'index.html', 'zxing.min.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png'];
self.addEventListener('install', function(e){ e.waitUntil(caches.open(CACHE).then(function(c){ return c.addAll(SHELL.map(function(u){ return new Request(u, {cache:'reload'}); })); }).then(function(){ return self.skipWaiting(); })); });
self.addEventListener('activate', function(e){ e.waitUntil(caches.keys().then(function(ks){ return Promise.all(ks.filter(function(k){ return k !== CACHE && k !== OCR_CACHE; }).map(function(k){ return caches.delete(k); })); }).then(function(){ return self.clients.claim(); })); });
self.addEventListener('fetch', function(e){
  var u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return; // lookups and covers go straight to the network
  if (e.request.mode === 'navigate' || /index\.html$|\/$/.test(u.pathname)) {
    e.respondWith(fetch(e.request.url, {cache:'no-cache'}).then(function(r){ if (!r.ok) throw new Error('bad'); var c = r.clone(); caches.open(CACHE).then(function(ca){ ca.put('index.html', c); }); return r; }).catch(function(){ return caches.match('index.html'); }));
    return;
  }
  if (/\/ocr\//.test(u.pathname)) {
    e.respondWith(caches.open(OCR_CACHE).then(function(ca){ return ca.match(e.request).then(function(r){ return r || fetch(e.request).then(function(n){ if (n.ok) ca.put(e.request, n.clone()); return n; }); }); }));
    return;
  }
  e.respondWith(caches.match(e.request).then(function(r){ return r || fetch(e.request); }));
});
