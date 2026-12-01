// Network first, so every open gets the newest app; the saved copy is only for when there is no signal.
const CACHE = "wellness-v13";
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(
  caches.keys().then(k => Promise.all(k.filter(n => n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim())
));
self.addEventListener("fetch", e => {
  const r = e.request;
  if (r.method !== "GET") return;
  const u = new URL(r.url);
  const font = u.hostname === "fonts.googleapis.com" || u.hostname === "fonts.gstatic.com";
  if (u.origin !== location.origin && !font) return;
  if (u.pathname.indexOf("/gym/") >= 0) return;
  const keep = x => { if (x && (x.ok || x.type === "opaque")) { const c = x.clone(); caches.open(CACHE).then(k => k.put(r, c)); } return x; };
  if (font) { e.respondWith(caches.match(r).then(m => m || fetch(r).then(keep))); return; }
  const net = fetch(r).then(keep);
  const slow = new Promise(res => setTimeout(res, 3500)).then(() => caches.match(r, { ignoreSearch: true }));
  e.respondWith(Promise.race([net.catch(() => undefined), slow]).then(x => x || net)
    .catch(() => caches.match(r, { ignoreSearch: true }).then(m => m || caches.match("./"))));
});
