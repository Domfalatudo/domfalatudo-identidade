const CACHE_NAME = "domfalatudo-v1";
const APP_SHELL = [
  "",
  "index.html",
  "sobre.html",
  "projetos.html",
  "livro.html",
  "videos.html",
  "agora.html",
  "contato.html",
  "redes.html",
  "css/estilo.css",
  "js/animacoes.js",
  "js/scroll-effects.js",
  "manifest.webmanifest",
  "assets/Domfalatudo%20Foto.png",
  "assets/favicon-32.png",
  "assets/apple-touch-icon.png",
  "assets/icon-192.png",
  "assets/icon-512.png",
  "assets/icon-maskable-512.png",
  "assets/Capa%20Dominic%20M%C3%A9morias.png",
  "assets/click.mp3"
].map((path) => new URL(path, self.registration.scope).href);

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
      .catch((error) => {
        console.error("Falha ao preparar o cache offline do Domfalatudo.", error);
        throw error;
      })
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys
          .filter((key) => key.startsWith("domfalatudo-") && key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

function getCleanUrlFallback(requestUrl) {
  const url = new URL(requestUrl);
  const scope = new URL(self.registration.scope);
  const relativePath = url.pathname.slice(scope.pathname.length);

  if (!relativePath) {
    url.pathname = new URL("index.html", scope).pathname;
  } else if (!relativePath.includes(".")) {
    url.pathname += ".html";
  } else {
    return null;
  }

  return url.href;
}

self.addEventListener("fetch", (event) => {
  const request = event.request;
  const url = new URL(request.url);

  if (request.method !== "GET" || url.origin !== self.location.origin) {
    return;
  }

  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    const cached = await cache.match(request);
    if (cached) {
      return cached;
    }

    const fallbackUrl = getCleanUrlFallback(request.url);
    if (fallbackUrl) {
      const fallback = await cache.match(fallbackUrl);
      if (fallback) {
        return fallback;
      }
    }

    const response = await fetch(request);
    if (response.ok && response.type === "basic") {
      try {
        await cache.put(request, response.clone());
      } catch (error) {
        console.error("Falha ao guardar um recurso no cache offline.", error);
      }
    }
    return response;
  })());
});
