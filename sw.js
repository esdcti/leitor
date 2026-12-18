/* Service worker da versão web (PWA): app shell em cache para funcionar offline.
   Conteúdo (conteudo/) e bibliotecas (vendor/) usam "rede primeiro / cache depois". */
importScripts('js/versao.js'); // define self.APP_VERSAO (o navegador detecta mudanças e atualiza o cache)
const VERSAO = 'leitor-' + (self.APP_VERSAO || 'dev');
const SHELL = [
  './',
  'index.html',
  'manifest.webmanifest',
  'css/app.css',
  'js/versao.js',
  'js/i18n.js',
  'js/nucleo.js',
  'js/store.js',
  'js/markdown.js',
  'js/nativo.js',
  'js/extras.js',
  'js/app-base.js',
  'js/app-telas.js',
  'js/app-leitor.js',
  'js/app.js',
  'icons/icon-192.png',
  'icons/icon-512.png',
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches
      .open(VERSAO)
      .then((c) => c.addAll(SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((ks) => Promise.all(ks.filter((k) => k.startsWith('leitor-') && k !== VERSAO).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== self.location.origin) return;
  const dinamico = /\/(conteudo|vendor)\//.test(url.pathname);
  if (dinamico) {
    e.respondWith(
      fetch(e.request)
        .then((r) => {
          const copia = r.clone();
          if (r.ok) caches.open(VERSAO).then((c) => c.put(e.request, copia));
          return r;
        })
        .catch(() => caches.match(e.request))
    );
  } else {
    e.respondWith(caches.match(e.request).then((r) => r || fetch(e.request)));
  }
});
