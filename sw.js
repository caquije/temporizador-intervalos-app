// Service worker: la app funciona sin conexión desde la primera visita.
//
// Al instalarse descarga (sin pasar por la caché HTTP) TODOS los archivos de esta versión (la lista la
// genera pwa/generar_sw.py al compilar). Cada versión usa su propia caché,
// así que nunca se mezclan archivos de versiones distintas; al activarse
// una versión nueva se borran las cachés viejas.
const VERSION = "b4d1131449ef2e3d";
const ARCHIVOS = [
  "./app-web-2fa72fb12d928ea7_bg.wasm",
  "./app-web-5bb7b18ab91ba58.js",
  "./componentes-674c539b70720ad2.css",
  "./iconos/apple-touch-icon.png",
  "./iconos/icono-192.png",
  "./iconos/icono-512.png",
  "./iconos/icono-maskable-512.png",
  "./index.html",
  "./manifest.webmanifest",
  "./snippets/app-web-76b6c6c6a69707ea/inline0.js",
  "./snippets/app-web-76b6c6c6a69707ea/inline1.js",
  "./snippets/app-web-76b6c6c6a69707ea/inline2.js",
  "./tokens-e0866d42cba66a5f.css",
  "./"
];
const CACHE = 'temporizador-' + VERSION;

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ARCHIVOS.map((u) => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((ks) => Promise.all(ks.filter((k) => k.startsWith('temporizador-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    (async () => {
      const cache = await caches.open(CACHE);
      // Navegación: siempre el index.html de ESTA versión (coincide con sus js/wasm).
      if (req.mode === 'navigate') {
        const index = await cache.match('./index.html');
        if (index) return index;
      }
      const guardada = await cache.match(req, { ignoreSearch: true });
      if (guardada) return guardada;
      return fetch(req);
    })(),
  );
});
