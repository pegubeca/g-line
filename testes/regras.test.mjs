// Testes das regras do Firestore no emulador. AINDA NÃO FORAM EXECUTADOS (o emulador não baixa no ambiente onde foram escritos).
// Como rodar em um PC com internet, Node 20 e Java 21, dentro da pasta do app:
//   npm i -D @firebase/rules-unit-testing firebase firebase-tools
//   npx firebase emulators:exec --only firestore --project g-line-teste "node --test testes/regras.test.mjs"
import { test, before, after, beforeEach } from 'node:test';
import { readFileSync } from 'node:fs';
import { initializeTestEnvironment, assertSucceeds as pode, assertFails as nega } from '@firebase/rules-unit-testing';
import { doc, getDoc, getDocs, setDoc, deleteDoc, collection, query, where } from 'firebase/firestore';

let amb;
before(async () => { amb = await initializeTestEnvironment({ projectId: 'g-line-teste', firestore: { rules: readFileSync(new URL('../firestore.rules', import.meta.url), 'utf8'), host: '127.0.0.1', port: 8080 } }); });
after(() => amb.cleanup());
beforeEach(() => amb.clearFirestore());
const eu = () => amb.authenticatedContext('ana').firestore(), outro = () => amb.authenticatedContext('beto').firestore(), ninguem = () => amb.unauthenticatedContext().firestore();
const leg = { j: '{"a":1}', t: 1766600000000 }, cif = { e: 1, x: 'QUJD', t: 1766600000000 };
const cx = { s: 'c2Fs', it: 600000, w: 'Y2FpeGE=' }, meta = { v: 1, kid: 'chave_01', ps: cx, rc: cx, at: 1766600000000 };
const semear = (p, d) => amb.withSecurityRulesDisabled(c => setDoc(doc(c.firestore(), p), d));

test('dona lê e grava nas coleções conhecidas, legível e cifrado', async () => {
  for (const p of ['estado/principal', 'quests/q1', 'historico/h1', 'diario/2026-12-24', 'corridas/c1', 'imagens/foto']) {
    await pode(setDoc(doc(eu(), 'usuarios/ana/' + p), leg));
    await pode(setDoc(doc(eu(), 'usuarios/ana/' + p), cif));
    await pode(getDoc(doc(eu(), 'usuarios/ana/' + p)));
  }
  await pode(setDoc(doc(eu(), 'usuarios/ana/historico/h2'), { ...cif, gen: 'abc' }));
  await pode(getDocs(query(collection(eu(), 'usuarios/ana/historico'), where('t', '>', 1))));
  await pode(deleteDoc(doc(eu(), 'usuarios/ana/quests/q1')));
});
test('outra pessoa e visitante não leem, não listam, não gravam e não apagam', async () => {
  await semear('usuarios/ana/diario/2026-12-24', leg); await semear('usuarios/ana/cofre/meta', meta);
  for (const db of [outro(), ninguem()]) for (const p of ['diario/2026-12-24', 'cofre/meta']) {
    await nega(getDoc(doc(db, 'usuarios/ana/' + p))); await nega(setDoc(doc(db, 'usuarios/ana/' + p), leg)); await nega(deleteDoc(doc(db, 'usuarios/ana/' + p)));
    await nega(getDocs(collection(db, 'usuarios/ana/' + p.split('/')[0])));
  }
});
test('coleção desconhecida, campo extra, tipo errado e id estranho são negados', async () => {
  await nega(setDoc(doc(eu(), 'usuarios/ana'), { a: 1 })); await nega(setDoc(doc(eu(), 'usuarios/ana/outra/x'), leg)); await nega(setDoc(doc(eu(), 'solta/x'), leg));
  await nega(setDoc(doc(eu(), 'usuarios/ana/quests/q1'), { ...leg, admin: true })); await nega(setDoc(doc(eu(), 'usuarios/ana/quests/q1'), { j: 5, t: 1 }));
  await nega(setDoc(doc(eu(), 'usuarios/ana/quests/q1'), { ...cif, j: 'x' })); await nega(setDoc(doc(eu(), 'usuarios/ana/quests/q1'), { j: 'x' }));
  await nega(setDoc(doc(eu(), 'usuarios/ana/estado/segundo'), leg)); await nega(setDoc(doc(eu(), 'usuarios/ana/diario/hoje'), leg)); await nega(setDoc(doc(eu(), 'usuarios/ana/imagens/x'), leg));
});
test('tamanho tem limite', async () => {
  await nega(setDoc(doc(eu(), 'usuarios/ana/historico/h1'), { j: 'x'.repeat(40001), t: 1 }));
  await pode(setDoc(doc(eu(), 'usuarios/ana/historico/h1'), { j: 'x'.repeat(39000), t: 1 }));
});
test('cofre só aceita cifrado, meses válidos e chave no formato certo', async () => {
  const p = 'usuarios/ana/cofre/';
  await pode(setDoc(doc(eu(), p + 'meta'), meta)); await pode(setDoc(doc(eu(), p + 'meta'), { ...meta, at: meta.at + 1 }));
  await nega(setDoc(doc(eu(), p + 'meta'), { ...meta, kid: 'outra_chave' }));
  await nega(setDoc(doc(eu(), p + 'meta'), { ...meta, ps: { ...cx, it: 1000 } }));
  for (const id of ['fin-base', 'sau-base', 'fin-2026-12', 'sau-2026-01.3']) await pode(setDoc(doc(eu(), p + id), cif));
  await nega(setDoc(doc(eu(), p + 'fin-2026-12'), leg)); await nega(setDoc(doc(eu(), p + 'xyz-2026-12'), cif)); await nega(setDoc(doc(eu(), p + 'fin-dezembro'), cif));
});
test('assinatura: dona só lê; ninguém grava; eventos de pagamento fechados', async () => {
  await semear('assinaturas/ana', { ativa: true }); await semear('eventosPagamento/e1', { v: 1 });
  await pode(getDoc(doc(eu(), 'assinaturas/ana'))); await nega(getDoc(doc(outro(), 'assinaturas/ana'))); await nega(getDocs(collection(eu(), 'assinaturas')));
  await nega(setDoc(doc(eu(), 'assinaturas/ana'), { ativa: true })); await nega(getDoc(doc(eu(), 'eventosPagamento/e1'))); await nega(setDoc(doc(eu(), 'eventosPagamento/e2'), { v: 1 }));
});
