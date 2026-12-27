// G-Line: guarda o app no aparelho para abrir sem internet e recebe textos compartilhados pelo Android.
// Ao publicar uma versão nova, troque o número abaixo (ex.: 43). Mesmo se esquecer, o app percebe a mudança e atualiza.
const V = '43', PRE = 'g-line-app-', ENTRADA = 'g-line-entrada', PONTEIRO = 'g-line-atual';
// Obrigatórios: andam sempre juntos (mesma versão). Se um não baixar, a versão antiga inteira continua valendo.
const CORE = ['./index.html', './base.css', './casca.css', './treino.css', './telas.css', './financas.css', './saude.css', './loja.css', './seguro.js', './cofre.js', './financas.js', './saude.js', './loja.js'];
// Opcionais: se faltar algum, a instalação segue; ele é baixado quando for usado.
const EXTRA = ['./manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-maskable-512.png', './apple-touch-icon.png', './termos.html', './privacidade.html',
  './fontes/barlow-latin-400-normal.woff2', './fontes/barlow-latin-500-normal.woff2', './fontes/barlow-latin-600-normal.woff2', './fontes/barlow-latin-700-normal.woff2',
  './vendor/firebase-app-compat.js', './vendor/firebase-auth-compat.js', './vendor/firebase-firestore-compat.js', './vendor/leaflet.js', './vendor/leaflet.css',
  './arte/cap-mare.webp', './arte/pla-mare.webp', './arte/mold-mare.webp', './arte/cap-florada.webp', './arte/pla-florada.webp', './arte/mold-florada.webp', './arte/cap-trem.webp', './arte/pla-trem.webp', './arte/mold-trem.webp', './arte/cap-brasa.webp', './arte/pla-brasa.webp', './arte/mold-brasa.webp', './arte/cap-temporal.webp', './arte/pla-temporal.webp', './arte/mold-temporal.webp', './arte/cap-orbita.webp', './arte/pla-orbita.webp', './arte/mold-orbita.webp', './arte/mold-brasa-luz.webp', './arte/mold-temporal-luz.webp', './arte/peca-vagao.webp', './arte/peca-planeta.webp', './arte/peca-bolha.webp', './arte/peca-petala0.webp', './arte/peca-petala1.webp', './arte/peca-petala2.webp', './arte/peca-petala3.webp'];
const abs = u => new URL(u, self.registration.scope).href;
const paginas = new Map(); // cada janela aberta fica presa ao conjunto de arquivos com que abriu

async function atual() { const r = await (await caches.open(PONTEIRO)).match(abs('./atual')); return r ? r.text() : null; }
async function aponta(n) { await (await caches.open(PONTEIRO)).put(abs('./atual'), new Response(n)); }
async function baixa(u) { const r = await fetch(abs(u), { cache: 'no-cache', credentials: 'same-origin' }); if (!r.ok || r.redirected && u === './index.html' && !r.url.startsWith(self.registration.scope)) throw new Error(u + ' ' + r.status); return r; }

// Monta um conjunto novo completo e só então passa a usá-lo
let montando = null;
function monta() {
  return montando || (montando = (async () => {
    const n = PRE + V + '-' + Date.now(), c = await caches.open(n);
    try { await Promise.all(CORE.map(async u => c.put(abs(u), await baixa(u)))); }
    catch (e) { await caches.delete(n); throw e; }
    const velho = await atual(), cv = velho && await caches.open(velho);
    await Promise.all(EXTRA.map(async u => { try { await c.put(abs(u), await baixa(u)); } catch (e) { const m = cv && await cv.match(abs(u)); if (m) await c.put(abs(u), m); } }));
    await aponta(n);
    return n;
  })().finally(() => { montando = null; }));
}
async function limpa() { // guarda o conjunto atual e os que ainda têm janela aberta
  const usa = new Set([await atual(), ...paginas.values()]);
  for (const k of await caches.keys()) if (k.startsWith('g-line-') && k !== ENTRADA && k !== PONTEIRO && !usa.has(k)) await caches.delete(k);
}
// Compara os arquivos obrigatórios com os do servidor (o navegador só baixa o que mudou)
async function mudou(n) {
  const c = await caches.open(n);
  const r = await Promise.all(CORE.map(async u => { const [a, b] = await Promise.all([baixa(u).then(x => x.text()), c.match(abs(u)).then(x => x ? x.text() : null)]); return a !== b; }));
  return r.includes(true);
}
let conferi = 0;
async function confere() {
  if (Date.now() - conferi < 60000) return; conferi = Date.now();
  const n = await atual(); if (!n || await mudou(n)) await monta(); await limpa();
}

self.addEventListener('install', e => e.waitUntil(monta().then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(limpa().then(() => self.clients.claim())));

async function abrePagina(e) {
  const n = await atual(), c = n && await caches.open(n), guardada = c && await c.match(abs('./index.html'));
  let usar = n, res = guardada;
  try { // pergunta ao servidor se a página mudou; sem resposta em 3 s, abre a guardada
    const nova = await Promise.race([baixa('./index.html'), new Promise((_, no) => setTimeout(() => no(new Error('lento')), guardada ? 3000 : 30000))]);
    const txt = await nova.clone().text();
    if (!guardada || txt !== await guardada.clone().text()) { usar = await monta(); res = await (await caches.open(usar)).match(abs('./index.html')); }
  } catch (x) { if (!res) return fetch(e.request); }
  if (usar && e.resultingClientId) { paginas.set(e.resultingClientId, usar); if (paginas.size > 20) paginas.delete(paginas.keys().next().value); }
  return res;
}
async function arquivo(e) {
  const n = paginas.get(e.clientId) || await atual(), c = n && await caches.open(n), m = c && await c.match(e.request, { ignoreSearch: true });
  if (m) return m;
  const r = await fetch(e.request);
  if (r.ok && c && r.type === 'basic') { const cp = r.clone(); e.waitUntil(c.put(e.request, cp).catch(() => {})); }
  return r;
}
// Texto compartilhado: fica só neste aparelho até o app ler (e é apagado na leitura). Nunca vai para a rede.
async function recebe(r) {
  try {
    const f = await r.formData(), t = ['title', 'text', 'url'].map(k => f.get(k)).filter(x => typeof x === 'string' && x.trim()).join('\n').slice(0, 4000);
    if (t) await (await caches.open(ENTRADA)).put(abs('./entrada/' + Date.now()), new Response(t));
  } catch (x) {}
  return Response.redirect(abs('./?compartilhado=1'), 303);
}

self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (u.origin !== location.origin) return;
  if (r.method === 'POST' && u.pathname.endsWith('/compartilhar')) { e.respondWith(recebe(r)); return; }
  if (r.method !== 'GET') return;
  const raiz = new URL(self.registration.scope).pathname;
  if (r.mode === 'navigate' && (u.pathname === raiz || u.pathname === raiz + 'index.html')) { e.respondWith(abrePagina(e)); e.waitUntil(new Promise(k => setTimeout(k, 4000)).then(confere).catch(() => {})); return; }
  e.respondWith(arquivo(e));
});
