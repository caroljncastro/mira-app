// Necessário para o Android oferecer "Instalar app" e para os avisos do MIRA chegarem no celular.
// Não guarda nada: tudo vem da internet.
// A página principal é sempre buscada de novo (sem cache), para as atualizações aparecerem na hora.
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', function (e) {
  if (e.request.mode === 'navigate') {
    e.respondWith(fetch(e.request, { cache: 'no-store' }).catch(function () { return fetch(e.request); }));
  }
});

// Aviso do MIRA (sem nota nem posição: só o convite para abrir o app)
self.addEventListener('push', function (e) {
  var d = {};
  try { d = e.data ? e.data.json() : {}; } catch (x) { d = { t: 'MIRA', b: e.data ? e.data.text() : '' }; }
  e.waitUntil(self.registration.showNotification(d.t || 'MIRA', {
    body: d.b || '', icon: 'icone-192.png?v=2', badge: 'favicon-64.png?v=2', lang: 'pt-BR',
    tag: d.tag || 'mira', renotify: true, data: { u: d.u || './?app=1' }
  }));
});

// Tocou no aviso: abre o MIRA na tela certa (ou leva o MIRA já aberto até ela)
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  var alvo = new URL((e.notification.data && e.notification.data.u) || './?app=1', self.registration.scope).href;
  var aviso = (/[?&]aviso=([A-Za-z0-9]+)/.exec(alvo) || [])[1] || '';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (lista) {
    for (var i = 0; i < lista.length; i++) {
      var c = lista[i];
      if (c.url.indexOf(self.registration.scope) === 0 && 'focus' in c && (!c.frameType || c.frameType === 'top-level')) {
        c.postMessage({ mira: 'aviso', id: aviso });
        return c.focus();
      }
    }
    return self.clients.openWindow(alvo);
  }));
});
