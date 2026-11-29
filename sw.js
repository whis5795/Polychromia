/* Polychromia: solo gestiona sus propios archivos (no toca los juegos). */
const V = "polychromia-v1";
const FILES = ["./", "index.html", "manifest.webmanifest", "icon-192.png", "icon-512.png", "icon-maskable-512.png", "apple-touch-icon.png", "favicon.svg", "logo.svg",
  "icons/type-them-all.png", "icons/bubul.png", "icons/pokerogue.png", "icons/sellsim.png", "icons/timpo.png"];
const own = new Set(FILES.map(f => new URL(f, self.registration.scope).href));

self.addEventListener("install", e => {
  e.waitUntil(caches.open(V).then(c => Promise.all(FILES.map(u => c.add(new Request(u, { cache: "reload" })).catch(() => {})))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("polychromia-") && k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const r = e.request;
  if (r.method !== "GET") return;
  const u = new URL(r.url); u.search = ""; u.hash = "";
  if (!own.has(u.href)) return; // juegos y todo lo demás: pasa directo
  if (r.mode === "navigate") {
    e.respondWith(fetch(r).then(res => { const c = res.clone(); caches.open(V).then(x => x.put(u.href, c)); return res; })
      .catch(() => caches.match(u.href).then(m => m || caches.match("index.html"))));
    return;
  }
  e.respondWith(caches.match(u.href).then(m => m || fetch(r).then(res => { if (res.ok) { const c = res.clone(); caches.open(V).then(x => x.put(u.href, c)); } return res; })));
});
