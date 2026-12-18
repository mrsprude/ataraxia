// Service worker do Ataraxia: só o mínimo para o app poder ser instalado.
// NÃO guarda dados de estudo no aparelho: tudo vem sempre da internet.
// Sem conexão, abrir uma página mostra o aviso "Sem conexão".

const PAGINA_OFFLINE = `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1"><title>Ataraxia</title>
<style>:root{color-scheme:light dark}
body{font-family:system-ui,sans-serif;background:#fff;color:#221c3d;display:grid;place-items:center;min-height:100vh;margin:0;text-align:center;padding:24px;box-sizing:border-box}
h1{font-family:Georgia,serif}p{color:#635c80}
button{font:inherit;border:0;border-radius:999px;background:#5146c2;color:#fff;padding:10px 18px;font-weight:600;cursor:pointer}
@media(prefers-color-scheme:dark){body{background:#16131f;color:#ece8f7}p{color:#a9a1c6}button{background:#a39bf2;color:#17132b}}</style></head>
<body><div><h1>Sem conexão</h1><p>O Ataraxia precisa de internet para mostrar os seus estudos.</p>
<button onclick="location.reload()">Tentar de novo</button></div></body></html>`;

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (evento) => evento.waitUntil(self.clients.claim()));

self.addEventListener("fetch", (evento) => {
  // Só a abertura de páginas passa por aqui; dados, imagens e scripts vão direto para a rede.
  if (evento.request.mode !== "navigate") return;
  evento.respondWith(
    fetch(evento.request).catch(
      () => new Response(PAGINA_OFFLINE, { status: 503, headers: { "Content-Type": "text/html; charset=utf-8" } })
    )
  );
});
