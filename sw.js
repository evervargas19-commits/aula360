// Aula360: guarda la app en la tablet para que abra sin internet.
const CACHE = "aula360-44ef5ac895";
const ARCHIVOS = ["./", "index.html", "manifest.webmanifest", "icono.svg", "icono-192.png", "icono-512.png", "icono-maskable-512.png", "icono-apple-180.png"];
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ARCHIVOS)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys()
    .then((ks) => Promise.all(ks.filter((k) => k.startsWith("aula360-") && k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return;
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then((r) =>
      r || fetch(e.request).catch(() => (e.request.mode === "navigate" ? caches.match("index.html") : Response.error())))
  );
});
