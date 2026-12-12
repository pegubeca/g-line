// G-Line: guarda o app no aparelho para abrir sem internet.
// Ao publicar uma versão nova, troque o número abaixo (ex.: g-line-v33).
const CACHE = 'g-line-v32-1';
const CORE = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-maskable-512.png', './apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k !== CACHE && k.startsWith('g-line-')).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  // A página: sempre pergunta ao servidor se há versão nova (sem usar o cache do navegador); sem internet, usa a cópia guardada.
  if (r.mode === 'navigate' || u.pathname.endsWith('index.html')) {
    const app = u.origin === location.origin && (u.pathname.endsWith('/') || u.pathname.endsWith('index.html'));
    e.respondWith(fetch(u.href, { cache: 'no-cache', credentials: 'same-origin' }).then(res => {
      if (res.ok) { const cp = res.clone(); caches.open(CACHE).then(c => c.put(app ? './index.html' : r, cp)); }
      return res;
    }).catch(() => caches.match(app ? './index.html' : r).then(m => m || caches.match('./index.html'))));
    return;
  }
  // Ícones, manifesto e fontes: usa a cópia guardada; se não tiver, baixa e guarda.
  if (u.origin === location.origin || u.hostname.endsWith('fonts.googleapis.com') || u.hostname.endsWith('fonts.gstatic.com') || (u.hostname == 'www.gstatic.com' && u.pathname.startsWith('/firebasejs/'))) {
    e.respondWith(caches.match(r).then(m => m || fetch(r).then(res => {
      if (res.ok || res.type === 'opaque') { const cp = res.clone(); caches.open(CACHE).then(c => c.put(r, cp)); }
      return res;
    })));
  }
});
