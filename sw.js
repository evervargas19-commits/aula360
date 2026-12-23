// Aula360: guarda la app en la tablet para que abra sin internet.
const CACHE = "aula360-884ad320f8";
const ARCHIVOS = ["./", "index.html", "manifest.webmanifest", "icono.svg", "icono-192.png", "icono-512.png", "icono-maskable-512.png", "icono-apple-180.png"];
let inicio = 0, primera = true;
self.addEventListener("install", (e) => {
  inicio = Date.now();
  // cache "reload": siempre del servidor, nunca una copia vieja que guardó el navegador.
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ARCHIVOS.map((a) => new Request(a, { cache: "reload" })))).then(() => self.skipWaiting()));
});
const responde = (c) => new Promise((ok) => {
  const m = new MessageChannel();
  m.port1.onmessage = () => ok(true);
  setTimeout(() => ok(false), 1000);
  c.postMessage("version-nueva", [m.port2]);
});
self.addEventListener("activate", (e) => {
  const rapida = inicio && Date.now() - inicio < 8000;
  e.waitUntil(caches.keys()
    .then((ks) => { const viejas = ks.filter((k) => k.startsWith("aula360-") && k !== CACHE); primera = !viejas.length; return Promise.all(viejas.map((k) => caches.delete(k))); })
    .then(() => self.clients.claim())
    .then(() => (primera ? [] : self.clients.matchAll({ type: "window" })))
    // Una página anterior a este aviso no contesta: se recarga solo si recién se abrió.
    .then((cs) => { Promise.all(cs.map(async (c) => { if (!(await responde(c)) && rapida) await c.navigate(c.url).catch(() => {}); })); }));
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
