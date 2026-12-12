// Mara — service worker do app (PWA). Cacheia a interface para abrir rápido
// e funcionar sem rede nas respostas por regras; o Gemini precisa de rede.
const CACHE = "mara-v3";
const ARQUIVOS = [
  "./",
  "index.html",
  "chat.html",
  "styles.css?v=3",
  "app.js",
  "data.js",
  "manifest.webmanifest",
  "assets/mara-icon.svg",
  "assets/mara-logo.svg",
  "assets/mara-icon-192.png",
  "assets/mara-icon-512.png"
];
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ARQUIVOS)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  const url = new URL(e.request.url);
  // Nunca cachear o backend da Mara: a resposta da IA tem que ser nova.
  if (url.pathname.startsWith("/api/")) return;
  e.respondWith(
    caches.match(e.request).then((hit) => hit || fetch(e.request).then((r) => {
      if (r.ok && url.origin === self.location.origin) {
        const copia = r.clone();
        caches.open(CACHE).then((c) => c.put(e.request, copia));
      }
      return r;
    }).catch(() => caches.match("chat.html")))
  );
});
