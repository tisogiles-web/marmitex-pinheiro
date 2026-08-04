/* Service worker do Restaurante Pinheiro.
   Serve para duas coisas:
   1. O site abrir mesmo com internet ruim, depois da primeira visita.
   2. "Adicionar à tela de início" virar um app de verdade, não um
      atalho que mostra erro quando o sinal cai.

   Ao publicar uma versão nova do site, troque o número do CACHE
   abaixo. É isso que faz o celular do cliente baixar a versão nova. */
const CACHE = "pinheiro-v1";

const ESSENCIAIS = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./icon-192.png",
  "./icon-512.png",
  "./icon-180.png",
];

self.addEventListener("install", (e) => {
  e.waitUntil(
    caches.open(CACHE)
      .then((c) => c.addAll(ESSENCIAIS))
      .then(() => self.skipWaiting())
      .catch(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((nomes) => Promise.all(nomes.filter((n) => n !== CACHE).map((n) => caches.delete(n))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;

  const url = new URL(req.url);

  /* O cardápio é o que muda todo dia: sempre tenta a rede primeiro,
     e só usa a cópia guardada se estiver sem sinal. */
  const ehCardapio = url.pathname.endsWith("/cardapio.json");
  /* A página em si também: assim o cliente recebe a versão nova
     sem precisar limpar nada. */
  const ehPagina = req.mode === "navigate" || url.pathname.endsWith(".html") ||
    url.pathname.endsWith("/");

  if (ehCardapio || ehPagina) {
    e.respondWith(
      fetch(req)
        .then((r) => {
          if (r && r.ok) caches.open(CACHE).then((c) => c.put(req, r.clone()));
          return r;
        })
        .catch(() => caches.match(req).then((r) => r || caches.match("./index.html")))
    );
    return;
  }

  /* Ícones, fontes e afins: usa a cópia guardada e atualiza por trás. */
  e.respondWith(
    caches.match(req).then((guardado) => {
      const rede = fetch(req)
        .then((r) => {
          if (r && (r.ok || r.type === "opaque")) {
            caches.open(CACHE).then((c) => c.put(req, r.clone()));
          }
          return r;
        })
        .catch(() => guardado);
      return guardado || rede;
    })
  );
});
