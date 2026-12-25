/* G-Line · cofre.js
   O que este arquivo faz:
   1. Guarda finanças ('fin') e saúde ('sau') cifradas neste aparelho (IndexedDB "g-line-cofre", AES-256-GCM).
   2. Sem senha criada, a chave nasce no aparelho, não pode ser copiada, e nada de fin/sau sai daqui.
   3. Com a senha do cofre, cifra no aparelho tudo que vai para a nuvem (o servidor só recebe texto embaralhado).
   Só usa a criptografia do próprio navegador (WebCrypto). No topo só há declarações. */
const COF={pronto:false,trancado:false,d:{},ix:{},z:{},w:{},k:null,m:null,cfg:{lock:false,nuv:null},nv:'off',nvOk:false,pn:null,lt:false,rec:{},gr:{},dan:{},erro:'',prog:null,A:null};
const COFN=['fin','sau'],COFIT=600000,COFDB='g-line-cofre',COFAB='0123456789ABCDEFGHJKMNPQRSTVWXYZ',COFRUIM=/(^|\/)(__proto__|constructor|prototype)(\/|$)/;

/* ---- Peças de criptografia ---- */
const cofU=s=>new TextEncoder().encode(s),cofRnd=n=>crypto.getRandomValues(new Uint8Array(n));
function cofB64(u){let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(s)}
function cofDe64(t){const s=atob(t),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return u}
async function cofZip(u,abre){return new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(abre?new DecompressionStream('gzip'):new CompressionStream('gzip'))).arrayBuffer())}
/* Resultado: 12 bytes de IV sorteado + texto cifrado. O 1º byte do conteúdo diz se foi compactado. "aad" amarra o texto cifrado ao lugar dele. */
async function cofCifra(k,txt,aad){let u=cofU(txt),f=0;
 if(u.length>900&&typeof CompressionStream=='function'){const z=await cofZip(u);if(z.length<u.length){u=z;f=1}}
 const p=new Uint8Array(u.length+1);p[0]=f;p.set(u,1);
 const iv=cofRnd(12),c=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:cofU(aad)},k,p)),o=new Uint8Array(12+c.length);o.set(iv);o.set(c,12);return o}
async function cofDecifra(k,o,aad){const p=new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv:o.subarray(0,12),additionalData:cofU(aad)},k,o.subarray(12))),u=p.subarray(1);
 return new TextDecoder().decode(p[0]==1?await cofZip(u,true):u)}
const cofImporta=raw=>crypto.subtle.importKey('raw',raw,{name:'AES-GCM'},false,['encrypt','decrypt']);
async function cofKek(seg,sal,it){const b=await crypto.subtle.importKey('raw',cofU(seg),'PBKDF2',false,['deriveKey']);
 return crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt:sal,iterations:it},b,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])}
async function cofEmbrulha(raw,seg,tipo,kid){const sal=cofRnd(16),k=await cofKek(seg,sal,COFIT),iv=cofRnd(12),c=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:cofU('g-line|'+tipo+'|'+kid)},k,raw)),o=new Uint8Array(12+c.length);o.set(iv);o.set(c,12);
 return {s:cofB64(sal),it:COFIT,w:cofB64(o)}}
async function cofDesembrulha(w,seg,tipo,kid){const k=await cofKek(seg,cofDe64(w.s),w.it),o=cofDe64(w.w);
 return new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv:o.subarray(0,12),additionalData:cofU('g-line|'+tipo+'|'+kid)},k,o.subarray(12)))}
/* Confere os dados da chave que vêm da nuvem ou de um arquivo: iterações nem baixas (fraco) nem absurdas (trava o aparelho) */
function cofMetaOk(m){const w=x=>!!(x&&typeof x.s=='string'&&typeof x.w=='string'&&x.s.length<64&&x.w.length<200&&x.it>=COFIT&&x.it<=5e6);return !!(m&&typeof m.kid=='string'&&/^[\w-]{4,40}$/.test(m.kid)&&w(m.ps)&&w(m.rc))}
const cofSn=s=>String(s).normalize('NFKC');
const cofCodN=t=>String(t).toUpperCase().replace(/O/g,'0').replace(/[IL]/g,'1').replace(/[^0-9A-Z]/g,'');
function cofCodNovo(){let s='';cofRnd(28).forEach(x=>s+=COFAB[x&31]);return s.match(/.{4}/g).join('-')}/* 28 letras de 5 bits = 140 bits */
function cofH(t){let a=0xdeadbeef,b=0x41c6ce57;for(let i=0;i<t.length;i++){const c=t.charCodeAt(i);a=Math.imul(a^c,2654435761);b=Math.imul(b^c,1597334677)}
 a=Math.imul(a^(a>>>16),2246822507)^Math.imul(b^(b>>>13),3266489909);b=Math.imul(b^(b>>>16),2246822507)^Math.imul(a^(a>>>13),3266489909);return ((b>>>0)*2097152+(a>>>11)).toString(36)}

/* ---- Força da senha: devolve '' se serve, ou o motivo da recusa ---- */
function cofFraca(s,nome){s=cofSn(s);if(s.length<10)return 'Use pelo menos 10 caracteres.';if(s.length>200)return 'Use no máximo 200 caracteres.';
 const n=s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,''),l=n.replace(/[@4]/g,'a').replace(/[0]/g,'o').replace(/[1!]/g,'i').replace(/3/g,'e').replace(/[5$]/g,'s').replace(/7/g,'t');
 if(new Set(n).size<5)return 'Essa senha repete poucos caracteres. Misture mais.';
 if(/^[\d\s./-]+$/.test(n)&&n.replace(/\D/g,'').length<16)return 'Só números é fácil de adivinhar (datas, telefones). Junte palavras.';
 if(/^(.{1,6}?)\1+.{0,2}$/.test(n))return 'Essa senha repete o mesmo pedaço. Escolha outra.';
 let r=n;['0123456789','9876543210','1234567890','abcdefghijklmnopqrstuvwxyz','zyxwvutsrqponmlkjihgfedcba','qwertyuiop','poiuytrewq','asdfghjkl','lkjhgfdsa','zxcvbnm','1q2w3e4r5t6y7u8i9o0p','qazwsxedcrfvtgb'].forEach(q=>{for(let t=q.length;t>=4;t--)for(let i=0;i+t<=q.length;i++)r=r.split(q.substr(i,t)).join('')});
 if(r.length<5)return 'Essa senha é uma sequência do teclado. Escolha outra.';
 let m=l.replace(/[^a-z]/g,'');const com=['senha','password','brasil','flamengo','corinthians','palmeiras','saopaulo','santos','gremio','vasco','internacional','cruzeiro','amor','deus','jesus','jesuscristo','familia','teamo','euteamo','princesa','futebol','iloveyou','welcome','admin','letmein','monkey','dragon','football','minha','meu','secreta','segredo','cofre','gline','google','android','xiaomi','samsung','qwerty','asdfgh','zxcvbn','abc','mudar','trocar','teste','naruto','goku','pokemon'];
 (nome||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').split(/[^a-z]+/).filter(x=>x.length>2).forEach(x=>com.push(x));
 com.sort((a,b)=>b.length-a.length).forEach(c=>{m=m.split(c).join('')});
 let q=r.replace(/(19|20)\d\d/g,'');com.forEach(c=>{q=q.split(c).join('')});
 if(m.length<4&&n.replace(/[a-z]/g,'').length<9||q.length<4)return 'Essa senha é muito comum. Junte palavras que não combinem entre si.';return ''}

/* ---- Banco do aparelho (IndexedDB). Cada gravação é uma transação só: ou grava tudo, ou não muda nada ---- */
function cofBanco(){return COF.db||(COF.db=new Promise((ok,no)=>{const r=indexedDB.open(COFDB,1);r.onupgradeneeded=()=>{if(!r.result.objectStoreNames.contains('kv'))r.result.createObjectStore('kv')};
 r.onsuccess=()=>{const d=r.result;d.onversionchange=()=>{d.close();COF.db=null};d.onclose=()=>{COF.db=null};ok(d)};r.onerror=()=>{COF.db=null;no(r.error)}}))}
async function cofLe(ks){const d=await cofBanco();return new Promise((ok,no)=>{const t=d.transaction('kv'),s=t.objectStore('kv'),o={};ks.forEach(k=>{const q=s.get(k);q.onsuccess=()=>{o[k]=q.result}});t.oncomplete=()=>ok(o);t.onerror=t.onabort=()=>no(t.error)})}
async function cofPoe(p){const d=await cofBanco();return new Promise((ok,no)=>{let t;try{t=d.transaction('kv','readwrite',{durability:'strict'});const s=t.objectStore('kv');for(const k in p)p[k]===undefined?s.delete(k):s.put(p[k],k)}catch(e){try{t&&t.abort()}catch(x){}return no(e)}
 t.oncomplete=()=>ok();t.onerror=()=>no(t.error);t.onabort=()=>no(t.error||new Error('A gravação foi cancelada'))})}
/* Uma coisa por vez, também entre abas abertas do mesmo app */
function cofTrava(f){return navigator.locks&&navigator.locks.request?navigator.locks.request(COFDB,f):(COF.tv=(COF.tv||Promise.resolve()).catch(()=>{}).then(f))}

/* ---- Abrir ---- */
function cofInicia(){if(COF.ini)return COF.ini;
 COF.ini=cofTrava(cofCarrega).catch(e=>{COF.erro=(e&&e.message)||'erro ao abrir';}).then(()=>{try{cofEscuta()}catch(e){}cofPinta();if(COF.pronto)cofEntrada()});return COF.ini}
async function cofCarrega(){
 if(!window.isSecureContext||!window.crypto||!crypto.subtle||!window.indexedDB){COF.erro='Este navegador não oferece a criptografia necessária. Abra pelo app instalado ou por um endereço https.';return}
 const o=await cofLe(['chave','meta','cfg','dek']);COF.cfg=Object.assign({lock:false,nuv:null},o.cfg||{});COF.m=o.meta||null;
 if(COF.m){if(o.dek&&!COF.cfg.lock)COF.k=o.dek;else{COF.k=null;COF.lt=COF.trancado=true;COF.pronto=true;return}}
 else if(o.chave)COF.k=o.chave;
 else{const k=await crypto.subtle.generateKey({name:'AES-GCM',length:256},false,['encrypt','decrypt']);await cofPoe({chave:k});COF.k=k}
 await cofLeTudo();COF.pronto=true}
const cofAL=n=>'g-line|aparelho|'+n;
async function cofLeTudo(){const o=await cofLe(COFN.map(n=>'r:'+n));
 for(const n of COFN){const r=o['r:'+n];COF.d[n]=COF.d[n]||{};COF.ix[n]={};COF.z[n]=0;COF.w[n]=r?r.w:'';if(!r)continue;
  try{const v=JSON.parse(await cofDecifra(COF.k,r.x,cofAL(n)));cofTroca1(COF.d[n],v.d||{});COF.ix[n]=v.ix||{};COF.z[n]=v.z||0}
  catch(e){COF.dan[n]=1;const g={};g['dan:'+n+':'+Date.now()]=r;await cofPoe(g)}}}/* registro danificado: guarda uma cópia antes de qualquer gravação nova */
function cofTroca1(D,v){Object.keys(D).forEach(k=>delete D[k]);Object.keys(v).forEach(k=>{if(!COFRUIM.test(k))D[k]=v[k]})}
function cofDados(n){if(COF.pronto&&!COF.lt&&COFN.includes(n))return COF.d[n]||(COF.d[n]={});return {}}
function cofPinta(){try{if(typeof render=='function'&&typeof S!='undefined'&&S)render()}catch(e){}cofCfgPinta()}

/* ---- Pedaços: cada lançamento (lista com id), cada dia (mapa) ou cada ajuste vira um item com data de alteração ---- */
const COFDIA=/^\d{4}-\d{2}-\d{2}$/,cofObj=v=>!!v&&typeof v=='object'&&!Array.isArray(v);
function cofEnt(D){const E={};Object.keys(D).forEach(K=>{const v=D[K];if(v===undefined||typeof v=='function'||COFRUIM.test(K))return;
  if(Array.isArray(v)){const ids=v.map(x=>cofObj(x)&&x.id!=null?String(x.id):null);if(!K.includes('/')&&ids.every(x=>x!==null&&x!==''&&!COFRUIM.test(x))&&new Set(ids).size==ids.length){E[K]={v:0,t:'L'};v.forEach((x,i)=>{E[K+'/'+ids[i]]={v:x,t:'l',o:i}});return}}
  else if(cofObj(v)&&!K.includes('/')){E[K]={v:0,t:'M'};Object.keys(v).forEach(s=>{const x=v[s];if(x===undefined||COFRUIM.test(s))return;
    if(COFDIA.test(s)&&cofObj(x)){E[K+'/'+s]={v:0,t:'D'};Object.keys(x).forEach(f=>{if(x[f]!==undefined&&!f.includes('/')&&!COFRUIM.test(f))E[K+'/'+s+'/'+f]={v:x[f],t:'f'}})}/* dia a dia: cada campo do dia se junta sozinho */
    else E[K+'/'+s]={v:x,t:'m'}});return}
  E[K]={v,t:'V'}});return E}
function cofMes(k,v){let d='';if(cofObj(v))d=[v.d,v.dt,v.data,v.at].find(x=>typeof x=='string'&&/^\d{4}-\d{2}/.test(x))||'';if(!d)d=k.slice(k.indexOf('/')+1);const m=/^(\d{4}-(0[1-9]|1[0-2]))(-|$|T)/.exec(d);return k.includes('/')&&m?m[1]:'base'}
/* Compara com o índice e marca o que mudou agora, inclusive o que foi apagado */
function cofDif(n){const D=COF.d[n]||{},X=COF.ix[n]||(COF.ix[n]={}),E=cofEnt(D),now=Date.now();let mu=0;
 for(const k in E){const e=E[k],h=cofH(e.t+JSON.stringify(e.v)),x=X[k];if(!x||x.x||x.h!==h){X[k]={h,a:Math.max(now,(x?x.a:0)+1,(COF.z[n]||0)+1),m:cofMes(k,e.v)};if(e.o!=null)X[k].o=e.o;mu++}}
 for(const k in X)if(!E[k]&&!X[k].x){X[k]={x:1,a:Math.max(now,X[k].a+1),m:X[k].m};mu++}
 return mu}
function cofTira(D,k){const i=k.indexOf('/');if(i<0){delete D[k];return}const K=k.slice(0,i),s=k.slice(i+1),c=D[K];if(Array.isArray(c)){const j=c.findIndex(x=>x&&String(x.id)===s);if(j>=0)c.splice(j,1)}else if(cofObj(c)){const p=s.split('/');if(p.length==2&&COFDIA.test(p[0])){if(cofObj(c[p[0]]))delete c[p[0]][p[1]]}else delete c[s]}}
function cofBota(D,k,r){const i=k.indexOf('/');
 if(i<0){if(r.t=='L'){if(!Array.isArray(D[k]))D[k]=[]}else if(r.t=='M'){if(!cofObj(D[k]))D[k]={}}else D[k]=r.v;return}
 const K=k.slice(0,i),s=k.slice(i+1);
 if(r.t=='l'){if(!Array.isArray(D[K]))D[K]=[];const L=D[K],j=L.findIndex(x=>x&&String(x.id)===s);if(j>=0)L[j]=r.v;else L.splice(Math.min(L.length,r.o||0),0,r.v)}
 else{if(!cofObj(D[K]))D[K]={};const c=D[K],p=s.split('/');if(r.t=='D'){if(!cofObj(c[s]))c[s]={}}else if(r.t=='f'){if(!cofObj(c[p[0]]))c[p[0]]={};c[p[0]][p[1]]=r.v}else c[s]=r.v}}
/* Junta o que veio de outro lugar: vale a alteração mais nova de cada item; nada some sem marca de apagado */
function cofJunta(n,R,nuvem){const D=COF.d[n]||(COF.d[n]={}),X=COF.ix[n]||(COF.ix[n]={});let mu=0;
 if(R.z>(COF.z[n]||0)){COF.z[n]=R.z;for(const k in X)if(X[k].a<=R.z){if(!X[k].x)cofTira(D,k);delete X[k];mu++}}
 const z=COF.z[n]||0,L=Object.keys(R.e||{}).filter(k=>!COFRUIM.test(k)&&cofObj(R.e[k])&&R.e[k].a>z).sort((a,b)=>b.split('/').length-a.split('/').length||(R.e[a].o||0)-(R.e[b].o||0)||R.e[b].a-R.e[a].a);
 L.forEach(k=>{const r=R.e[k],x=X[k],h=r.x?'':cofH(r.t+JSON.stringify(r.v));
  if(x&&(x.a>r.a||(x.a==r.a&&(x.h||'')>=h))){if(nuvem&&x.a==r.a&&(x.h||'')==h)x.s=x.a;return}
  if(r.x){const q=k.split('/');if(q.length==2&&COFDIA.test(q[1])&&cofObj(D[q[0]])&&cofObj(D[q[0]][q[1]])&&Object.keys(D[q[0]][q[1]]).length)return;/* o dia foi apagado lá, mas aqui tem campo mais novo: fica */
   if(x&&!x.x)cofTira(D,k);X[k]={x:1,a:r.a,m:x&&x.m||cofMes(k)}}else{cofBota(D,k,r);X[k]={h,a:r.a,m:cofMes(k,r.v)};if(r.o!=null)X[k].o=r.o}
  if(nuvem)X[k].s=r.a;mu++});return mu}
function cofExp(n,quais){const E=cofEnt(COF.d[n]||{}),X=COF.ix[n]||{},e={};(quais||Object.keys(X)).sort().forEach(k=>{const x=X[k];if(!x)return;if(x.x)e[k]={x:1,a:x.a};else if(E[k]){e[k]={v:E[k].v,t:E[k].t,a:x.a};if(x.o!=null)e[k].o=x.o}});return {z:COF.z[n]||0,e}}

/* ---- Gravar no aparelho ---- */
function cofSalva(n){if(!COF.pronto||COF.lt||!COFN.includes(n))return;COF.sj=COF.sj||{};COF.sj[n]=1;clearTimeout(COF.st);COF.st=setTimeout(cofFlush,250)}
function cofFlush(){clearTimeout(COF.st);const L=Object.keys(COF.sj||{});COF.sj={};if(!L.length)return COF.fila||Promise.resolve();
 return COF.fila=(COF.fila||Promise.resolve()).then(()=>cofTrava(()=>cofGrava(L))).then(()=>{COF.cheio=0;COF.can&&COF.can.postMessage({t:'mudou',n:L});if(COF.nv=='on')cofAgenda()},e=>{L.forEach(n=>{COF.sj[n]=1});cofFalha(e)})}
function cofFalha(e){const cheio=/quota|full|space/i.test(((e&&e.name)||'')+((e&&e.message)||''));if(COF.cheio&&Date.now()-COF.cheio<60000)return;COF.cheio=Date.now();
 if(typeof modal=='function')modal(cheio?'Armazenamento cheio':'Não consegui guardar',`<p>A última alteração em finanças ou saúde <b>ainda não foi gravada</b>${cheio?' porque o espaço do aparelho acabou':''}. Ela continua aberta na tela enquanto você não fechar o app.</p><p class="mute">${cheio?'Libere espaço no aparelho ou remova o banner e fotos grandes. O app tenta de novo na próxima alteração.':esc((e&&e.message)||'')}</p>`,'<button class="btn" onclick="fechaMod();cofFlush()">Tentar de novo</button>')}
async function cofReg(n){const w=cofB64(cofRnd(9));return {w,r:{w,x:await cofCifra(COF.k,JSON.stringify({d:COF.d[n]||{},ix:COF.ix[n]||{},z:COF.z[n]||0}),cofAL(n))}}}
async function cofGrava(L){if(!COF.k)throw new Error('Cofre trancado');const at=await cofLe(['meta'].concat(L.map(n=>'r:'+n)));
 if((at.meta&&at.meta.kid)!==(COF.m&&COF.m.kid)){const eu={};L.forEach(n=>{cofDif(n);eu[n]=JSON.parse(JSON.stringify(cofExp(n)))});COF.d={};await cofCarrega();if(COF.lt)throw new Error('O cofre foi trancado em outra aba. Abra com a senha e anote de novo.');L.forEach(n=>cofJunta(n,eu[n]))}
 const p={},w={};for(const n of L){cofDif(n);const r=at['r:'+n];if(r&&r.w!==COF.w[n]&&COF.k)try{const v=JSON.parse(await cofDecifra(COF.k,r.x,cofAL(n)));cofJuntaReg(n,v)}catch(e){}
  const g=await cofReg(n);p['r:'+n]=g.r;w[n]=g.w}
 await cofPoe(p);Object.assign(COF.w,w)}
/* Outra aba gravou: junta o registro inteiro dela com o desta aba */
function cofJuntaReg(n,v){const g={d:COF.d[n],ix:COF.ix[n],z:COF.z[n]};COF.d[n]=v.d||{};COF.ix[n]=v.ix||{};COF.z[n]=v.z||0;const R=cofExp(n);COF.d[n]=g.d;COF.ix[n]=g.ix;COF.z[n]=g.z;return cofJunta(n,JSON.parse(JSON.stringify(R)))}
function cofEscuta(){if(COF.esc)return;COF.esc=1;
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState=='hidden')cofFlush()});addEventListener('pagehide',()=>{cofFlush()});addEventListener('offline',()=>{COF.nvOk=false});
 if(typeof BroadcastChannel=='function'){COF.can=new BroadcastChannel(COFDB);COF.can.onmessage=e=>{const m=e.data||{};
  if(m.t=='tranca'&&!COF.lt)cofTrancaMem();
  if(m.t=='mudou'&&COF.k&&!COF.lt)cofTrava(async()=>{let mu=0;const o=await cofLe((m.n||[]).filter(n=>COFN.includes(n)).map(n=>'r:'+n));for(const k in o){const n=k.slice(2),r=o[k];if(!r||r.w===COF.w[n])continue;try{const v=JSON.parse(await cofDecifra(COF.k,r.x,cofAL(n)));cofDif(n);mu+=cofJuntaReg(n,v)}catch(x){}}if(mu)cofPinta()}).catch(()=>{});
  if(m.t=='zera')location.reload()}}}

/* ---- Nuvem: camada em volta do FBA. Quem chama continua usando commit/getAll/listen como antes ---- */
const cofNega=e=>/permission-denied|insufficient permissions/i.test(((e&&e.code)||'')+' '+((e&&e.message)||''));
const cofTemE=d=>!!(d&&d.e&&typeof d.x=='string');
async function cofDoc(u,c,id,d){const o={e:1,x:cofB64(await cofCifra(COF.k,d.j,u+'/'+c+'/'+id)),t:d.t||Date.now()};if(d.gen!=null)o.gen=d.gen;if(o.x.length>1040000){COF.gr[c+'/'+id]=1;throw new Error('Um item ficou grande demais para a nuvem ('+c+'). Reduza a imagem ou o texto dele.')}return o}
const cofAbreDoc=(d,u,c,id)=>cofDecifra(COF.k,cofDe64(d.x),u+'/'+c+'/'+id);
function cofMotivo(){return {tranc:'Cofre trancado: digite a senha para sincronizar',pede:'Falta a senha do cofre para sincronizar neste aparelho',erro:COF.nvMsg||'A nuvem recusou o cofre'}[COF.nv]||'Cofre trancado'}
/* Descobre como falar com a nuvem desta conta. Só devolve 'off' (texto legível, como sempre foi) se esta conta nunca teve senha de cofre */
async function cofModo(u){await COF.ini;if(!COF.A||!COF.A.metaLe)return 'off';if(!COF.nvOk||COF.nvU!==u)await cofNuvem({uid:u});
 if(COF.nv=='on'&&COF.k&&!COF.lt)return 'on';if(COF.nv=='off'||COF.nv=='neg')return 'off';throw new Error(cofMotivo())}
async function cofNuvem(u){await cofInicia();const A=COF.A,uid=u.uid;COF.nvU=uid;if(!A||!A.metaLe){COF.nv='off';COF.nvOk=true;return ''}
 const era=!!(COF.cfg.nuv&&COF.cfg.nuv.uid==uid);let m;
 const nega=e=>{if(!cofNega(e))throw e;COF.nv=era?'erro':'neg';COF.nvMsg='As regras do Firestore recusaram o cofre';COF.nvOk=true;return era?'⚠ '+COF.nvMsg+'. Nada foi enviado':''};
 try{m=await A.metaLe(uid)}catch(e){return nega(e)}
 if(m){
  if(!cofMetaOk(m)){COF.nv='erro';COF.nvMsg='A chave do cofre na nuvem está danificada';COF.nvOk=true;return '⚠ '+COF.nvMsg+'. Nada foi enviado'}
  if(COF.m&&COF.m.kid==m.kid){
   if((m.at||0)>(COF.m.at||0)){COF.m=m;await cofPoe({meta:m})}else if((COF.m.at||0)>(m.at||0))try{await A.cofTx(uid,'meta',async a=>!a||(a.kid==COF.m.kid&&(a.at||0)<COF.m.at)?COF.m:null)}catch(e){}
   COF.pn=null;COF.nvOk=true;if(COF.lt){COF.nv='tranc';return '🔒 '+cofMotivo()}
   if(!era){COF.cfg.nuv={uid,st:'mig'};await cofPoe({cfg:COF.cfg})}COF.nv='on';return ''}
  COF.pn=m;COF.nv='pede';COF.nvOk=true;COF.trancado=COF.lt||!COFN.some(n=>Object.keys(COF.ix[n]||{}).length);setTimeout(()=>{cofPinta();cofPede()},50);return '🔒 '+cofMotivo()}
 COF.pn=null;if(!COF.m){COF.nv='off';COF.nvOk=true;return ''}
 if(COF.lt){COF.nv='tranc';COF.nvOk=true;return '🔒 '+cofMotivo()}
 let ja;try{ja=await A.metaCria(uid,COF.m)}catch(e){return nega(e)}
 if(ja)return cofNuvem(u);/* outro aparelho criou a senha agora há pouco */
 COF.cfg.nuv={uid,st:'mig'};await cofPoe({cfg:COF.cfg});COF.nv='on';COF.nvOk=true;return ''}
function cofEnv(A){if(A.__cof)return A;COF.A=A;const W=Object.assign({},A,{__cof:1});
 W.commit=async(u,ops)=>{if(await cofModo(u)=='off')return A.commit(u,ops);
  for(let i=0;i<ops.length;i+=200)await A.commit(u,await Promise.all(ops.slice(i,i+200).map(async o=>o.data?Object.assign({},o,{data:await cofDoc(u,o.c,o.id,o.data)}):o)))};
 W.getAll=async u=>{const modo=await cofModo(u),R=await A.getAll(u);
  for(const c in R)await Promise.all(Object.keys(R[c]).map(async id=>{const d=R[c][id];if(!cofTemE(d))return;if(modo!='on'){throw new Error('Os dados desta conta estão cifrados e falta a chave. Nada foi alterado')}
   try{R[c][id]={j:await cofAbreDoc(d,u,c,id),t:d.t,gen:d.gen}}catch(e){COF.rec[c+'/'+id]=1;delete R[c][id];if(c=='estado')throw new Error('Os dados da nuvem não conferem com a chave. Nada foi alterado')}}));return R};
 W.listen=(u,cb,o)=>{let f=Promise.resolve(),viva=true;const un=A.listen(u,ch=>{f=f.then(()=>cofAbreCh(u,ch)).then(L=>{if(viva&&L.length)cb(L)}).catch(e=>console.warn('sync',e&&e.message))},Object.assign({},o,{pronto:()=>{f=f.then(()=>{if(viva&&o&&o.pronto)o.pronto()})}}));return()=>{viva=false;un()}};
 return W}
async function cofAbreCh(u,ch){const leg=[],L=await Promise.all(ch.map(async x=>{const d=x.data;if(d==null)return x;
  if(cofTemE(d)){if(COF.nv!='on'||!COF.k)return null;try{const j=await cofAbreDoc(d,u,x.c,x.id);delete COF.rec[x.c+'/'+x.id];return {c:x.c,id:x.id,data:{j,t:d.t,gen:d.gen}}}catch(e){COF.rec[x.c+'/'+x.id]=1;cofCfgPinta();return null}}
  if(COF.nv=='on'&&typeof d.j=='string'){/* veio de um aparelho com a versão antiga: aceita, avisa e regrava cifrado */
   COF.antigo=Date.now();if(x.c=='estado'){let g;try{g=JSON.parse(d.j).gen}catch(e){}if(g!==S.gen){SY.h[x.c+'/'+x.id]='x';sched();return null}}leg.push({c:x.c,id:x.id,j:d.j,t:d.t,gen:d.gen})}
  return x}));
 if(leg.length&&COF.cfg.nuv&&COF.cfg.nuv.st=='on')cofRegrava(u,leg).catch(()=>{COF.cfg.nuv.st='mig'});return L.filter(Boolean)}
async function cofRegrava(u,L){const A=COF.A;const g=await Promise.all(L.map(async o=>({c:o.c,id:o.id,j:o.j,data:await cofDoc(u,o.c,o.id,o)})));
 const h=g.filter(o=>o.c=='historico'),r=g.filter(o=>o.c!='historico');if(h.length)await A.commit(u,h.map(o=>({c:o.c,id:o.id,data:o.data})));if(r.length)await A.troca(u,r)}
/* Troca o que já estava legível na nuvem por cifrado. Pode cair no meio: na próxima vez continua do que faltou */
async function cofMigra(){if(COF.mig||COF.nv!='on'||!COF.cfg.nuv||COF.cfg.nuv.st!='mig')return;COF.mig=true;const u=COF.cfg.nuv.uid;clearTimeout(COF.mt);
 try{for(let v=0;v<4;v++){const R=await COF.A.getAll(u),L=[];for(const c in R)Object.keys(R[c]).forEach(id=>{const d=R[c][id];if(d&&typeof d.j=='string'&&!cofTemE(d))L.push({c,id,j:d.j,t:d.t,gen:d.gen})});
   if(!L.length){COF.cfg.nuv={uid:u,st:'on'};await cofPoe({cfg:COF.cfg});break}
   COF.prog={f:0,n:L.length};for(let i=0;i<L.length;){const p=[];let b=0;while(i<L.length&&p.length<60&&(b<2e6||!p.length)){b+=L[i].j.length;p.push(L[i++])}if(COF.nv!='on'||!COF.k)throw new Error('Cofre trancado');await cofRegrava(u,p);COF.prog.f=i;cofCfgPinta()}}}
 catch(e){if(cofNega(e))COF.nvMsg='As regras do Firestore recusaram dados cifrados';COF.mErr=(e&&e.message)||'erro';COF.mt=setTimeout(cofMigra,60000)}
 COF.mig=false;COF.prog=null;cofCfgPinta()}

/* Finanças e saúde na nuvem: usuarios/{uid}/cofre/fin-AAAA-MM etc. */
/* Quem conhece o formato é o módulo: ele confere e descarta o que veio torto (backup ou outro aparelho). O segDoc não serve aqui: trocaria aspas e & dos lançamentos por sinais parecidos */
function cofArruma(n){try{const f=window[n=='fin'?'finArruma':'sauNorm'];if(typeof f=='function')f(COF.d[n])}catch(e){}}
function cofPed(n){const X=COF.ix[n]||{},P={};Object.keys(X).forEach(k=>{const id=n+'-'+(X[k].m||'base');(P[id]=P[id]||[]).push(k)});
 for(const id in P){const L=P[id];let t=0;if(L.length>400){t=JSON.stringify(cofExp(n,L)).length;const q=Math.ceil(t/450000);if(q>1){delete P[id];L.forEach(k=>{const p=id+'.'+(parseInt(cofH(k).slice(-6),36)%q);(P[p]=P[p]||[]).push(k)})}}}
 return P}
const cofIdOk=id=>/^(fin|sau)-(base|\d{4}-\d{2})(\.\d{1,3})?$/.test(id);
function cofLiga(){cofDesliga();if(!COF.A||!COF.A.cofOuve||!SY.u)return;const u=SY.u.uid;let f=Promise.resolve(),viva=true;
 const un=COF.A.cofOuve(u,ch=>{f=f.then(()=>viva&&cofRecebe(u,ch)).catch(e=>console.warn('cofre',e&&e.message))},e=>{if(cofNega(e)){if(COF.nv=='on'){COF.nv='erro';COF.nvMsg='As regras do Firestore recusaram o cofre'}else if(COF.nv=='off')COF.nv='neg';cofCfgPinta()}});
 COF.un=()=>{viva=false;un()};if(COF.nv=='on'){cofAgenda(50);if(COF.cfg.nuv&&COF.cfg.nuv.st=='mig')cofMigra()}}
function cofDesliga(){if(COF.un)try{COF.un()}catch(e){}COF.un=null;clearTimeout(COF.pt)}
async function cofRecebe(u,ch){let mu=0;const sal={};
 for(const x of ch){if(x.id=='meta'){
   if(!x.data)continue;/* sumiu da nuvem: não recria nem apaga nada sozinho */
   if(!COF.m||COF.m.kid!=x.data.kid){if(COF.nv!='pede'){COF.nvOk=false;if(SY.un){SY.un();SY.un=null}const m=await cofNuvem({uid:u});if(m)setSy(m);else if(SY.u)syStart(SY.u)}return}
   if((x.data.at||0)>(COF.m.at||0)&&cofMetaOk(x.data)){COF.m=x.data;await cofPoe({meta:COF.m});cofCfgPinta()}continue}
  if(!cofIdOk(x.id)||!x.data||COF.nv!='on'||!COF.k)continue;let R;
  try{if(!cofTemE(x.data))throw 0;R=JSON.parse(await cofAbreDoc(x.data,u,'cofre',x.id));delete COF.rec['cofre/'+x.id]}catch(e){COF.rec['cofre/'+x.id]=1;cofCfgPinta();continue}
  mu+=cofEntra(x.id,R);sal[x.id.slice(0,3)]=1}
 Object.keys(sal).forEach(cofSalva);if(mu)cofPinta()}
function cofEntra(id,R){const n=id.slice(0,3);cofDif(n);
 const mu=cofJunta(n,R,true);if(mu)cofArruma(n);if(R.z&&R.z===COF.z[n]&&/-base$/.test(id))(COF.zs=COF.zs||{})[n]=R.z;const X=COF.ix[n],P=cofPed(n)[id]||[];P.forEach(k=>{const r=(R.e||{})[k];if(X[k].s&&(!r||r.a<X[k].a))delete X[k].s});return mu}
function cofAgenda(ms){if(COF.nv!='on')return;clearTimeout(COF.pt);COF.pt=setTimeout(cofEnvia,ms||1500)}
async function cofEnvia(){if(COF.nv!='on'||!COF.k||!SY.u||!COF.A.cofTx)return;if(COF.env){COF.env2=1;return}COF.env=1;const u=SY.u.uid;let mu=0;
 try{do{COF.env2=0;for(const n of COFN){cofDif(n);const X=COF.ix[n],P=cofPed(n),zs=COF.zs=COF.zs||{},zp=!!COF.z[n]&&zs[n]!==COF.z[n];let foi=0;if(zp&&!P[n+'-base'])P[n+'-base']=[];
   for(const id in P){if(!P[id].some(k=>X[k].s!==X[k].a)&&!(zp&&id==n+'-base'))continue;if(COF.rec['cofre/'+id])continue;let env=null;
    await COF.A.cofTx(u,id,async at=>{if(at&&!cofTemE(at)&&Object.keys(at).length){COF.rec['cofre/'+id]=1;return null}
     if(at){let R;try{R=JSON.parse(await cofAbreDoc(at,u,'cofre',id))}catch(e){COF.rec['cofre/'+id]=1;return null}mu+=cofEntra(id,R)}
     if(!COF.k||COF.nv!='on')throw new Error('Cofre trancado');
     const ks=(cofPed(n)[id]||P[id]).filter(k=>COF.ix[n][k]),R2=cofExp(n,ks);env=ks.map(k=>[k,COF.ix[n][k].a]);return cofDoc(u,'cofre',id,{j:JSON.stringify(R2)})});
    if(env&&!COF.rec['cofre/'+id]){env.forEach(([k,a])=>{const x=COF.ix[n][k];if(x&&x.a===a)x.s=a});if(id==n+'-base')zs[n]=COF.z[n];foi=1}}
   if(foi)cofSalvaS(n)}}while(COF.env2)}
 catch(e){if(cofNega(e)){COF.nv='erro';COF.nvMsg='As regras do Firestore recusaram o cofre'}else if(SY.u&&COF.nv=='on')COF.pt=setTimeout(cofEnvia,30000)}
 COF.env=0;if(mu)cofPinta();cofCfgPinta()}
/* guarda só as marcas de "já enviado", sem agendar novo envio */
function cofSalvaS(n){COF.fila=(COF.fila||Promise.resolve()).then(()=>cofTrava(()=>cofGrava([n]))).catch(()=>{})}

/* ---- Senha, código, trancar ---- */
async function cofPrepara(senha){const raw=cofRnd(32),kid=cofB64(cofRnd(9)).replace(/[^\w]/g,'x'),cod=cofCodNovo();
 const m={v:1,kid,ps:await cofEmbrulha(raw,cofSn(senha),'senha',kid),rc:await cofEmbrulha(raw,cofCodN(cod),'codigo',kid),at:Date.now()};COF.novo={raw,m,cod};return cod}
async function cofCriaOk(){const N=COF.novo;if(!N)return;COF.novo=null;const k=await cofImporta(N.raw);N.raw.fill(0);await cofNovaChave(k,N.m,COF.cfg);if(SY.u){COF.nvOk=false;await syRetoma()}}
/* Troca a chave do aparelho e regrava fin/sau com ela, tudo em uma transação: se a luz cair, fica o estado de antes ou o de depois */
async function cofNovaChave(k,m,cfg){await cofFlush();await cofTrava(async()=>{const antes=COF.k;try{COF.k=k;const p={meta:m,cfg,chave:undefined,dek:cfg.lock?undefined:k},w={};
  for(const n of COFN){cofDif(n);Object.values(COF.ix[n]||{}).forEach(x=>{delete x.s});const g=await cofReg(n);p['r:'+n]=g.r;w[n]=g.w}await cofPoe(p);Object.assign(COF.w,w)}catch(e){COF.k=antes;throw e}
  COF.m=m;COF.cfg=cfg;COF.pn=null;COF.lt=COF.trancado=false});COF.can&&COF.can.postMessage({t:'mudou',n:COFN});cofPinta()}
/* Abre com a senha ou com o código de recuperação. Serve para o cofre local e para o da nuvem em aparelho novo */
async function cofAbrir(seg,cod){const tipo=cod?'codigo':'senha',s=cod?cofCodN(seg):cofSn(seg),campo=cod?'rc':'ps';
 if((COF.erros||0)>=5){const esp=Math.min(30,2**(COF.erros-4));if(Date.now()-(COF.ue||0)<esp*1000)throw new Error('Muitas tentativas. Espere '+esp+' segundos.')}
 const abre=async m=>{try{const r=await cofDesembrulha(m[campo],s,tipo,m.kid);COF.erros=0;return r}catch(e){COF.erros=(COF.erros||0)+1;COF.ue=Date.now();throw new Error(cod?'Código não confere.':'Senha não confere.')}};
 if(COF.lt){const raw=await abre(COF.m),k=await cofImporta(raw);raw.fill(0);COF.k=k;if(!COF.cfg.lock)await cofPoe({dek:k});COF.d={};await cofTrava(cofLeTudo);COF.lt=COF.trancado=false;COF.pronto=true;cofPinta();if(!COF.pn){if(SY.u){COF.nvOk=false;await syRetoma()}cofEntrada();return true}}
 if(COF.pn){const m=COF.pn,raw=await abre(m),k=await cofImporta(raw);raw.fill(0);await cofNovaChave(k,m,Object.assign({},COF.cfg,{nuv:{uid:COF.nvU,st:'mig'}}));COF.nvOk=false;if(SY.u)await syRetoma();cofEntrada();return true}
 return true}
async function cofTrocaSenha(atual,cod,nova){const m=COF.m,raw=await cofDesembrulha(m[cod?'rc':'ps'],cod?cofCodN(atual):cofSn(atual),cod?'codigo':'senha',m.kid).catch(()=>{throw new Error(cod?'Código não confere.':'A senha atual não confere.')});
 const n=Object.assign({},m,{ps:await cofEmbrulha(raw,cofSn(nova),'senha',m.kid),at:Math.max(Date.now(),(m.at||0)+1)});raw.fill(0);await cofMetaNova(n)}
async function cofNovoCodigo(senha){const m=COF.m,raw=await cofDesembrulha(m.ps,cofSn(senha),'senha',m.kid).catch(()=>{throw new Error('Senha não confere.')}),cod=cofCodNovo();
 const n=Object.assign({},m,{rc:await cofEmbrulha(raw,cofCodN(cod),'codigo',m.kid),at:Math.max(Date.now(),(m.at||0)+1)});raw.fill(0);return {cod,n}}
async function cofMetaNova(n){await cofPoe({meta:n});COF.m=n;if(COF.nv=='on'&&SY.u&&COF.A.cofTx)try{await COF.A.cofTx(SY.u.uid,'meta',async a=>!a||a.kid==n.kid?n:null)}catch(e){}cofCfgPinta()}
function cofTrancaMem(){COF.k=null;COF.d={};COF.ix={};COF.z={};COF.w={};COF.lt=COF.trancado=true;if(COF.nv=='on')COF.nv='tranc';if(typeof SY!='undefined'&&SY.un){SY.un();SY.un=null}cofDesliga();if(typeof setSy=='function'&&SY.u)setSy('🔒 '+cofMotivo());cofPinta()}
async function cofTranca(){if(!COF.m)return;await cofFlush();await cofPoe({dek:undefined});COF.can&&COF.can.postMessage({t:'tranca'});cofTrancaMem()}
async function cofTrancaAoFechar(on){COF.cfg=Object.assign({},COF.cfg,{lock:!!on});await cofPoe({cfg:COF.cfg,dek:on?undefined:COF.k});cofCfgPinta()}

/* ---- Apagar ---- */
/* Recomeçar do zero: esvazia fin/sau aqui e, pela marca "z", também nos outros aparelhos */
async function cofZera(){await cofInicia();if(COF.lt){COF.d={};COF.ix={}}COFN.forEach(n=>{const D=COF.d[n]||(COF.d[n]={});cofTroca1(D,{});COF.ix[n]={};COF.z[n]=Date.now()});if(!COF.k)return;COF.zs={};
 await cofTrava(async()=>{const p={},w={};for(const n of COFN){const g=await cofReg(n);p['r:'+n]=g.r;w[n]=g.w;p['dan:'+n]=undefined}await cofPoe(p);Object.assign(COF.w,w)});
 if(COF.nv=='on'&&SY.u&&COF.A.cofIds)try{const L=(await COF.A.cofIds(SY.u.uid)).filter(i=>cofIdOk(i)&&!/-base$/.test(i));if(L.length)await COF.A.cofApaga(SY.u.uid,L);await cofEnvia()}catch(e){cofAgenda(5000)}}
async function cofApagaTudo(){cofDesliga();clearTimeout(COF.st);COF.sj={};try{const d=await cofBanco();d.close()}catch(e){}COF.db=null;COF.k=null;COF.m=null;COF.d={};COF.ix={};COF.pronto=false;
 await new Promise(ok=>{const r=indexedDB.deleteDatabase(COFDB);r.onsuccess=r.onerror=r.onblocked=()=>ok()});try{await caches.delete('g-line-entrada')}catch(e){}COF.can&&COF.can.postMessage({t:'zera'})}

/* ---- Texto compartilhado pelo Android (guardado pelo sw.js, só no aparelho) ---- */
async function cofEntrada(){if(!COF.pronto||COF.lt||typeof finRecebe!='function'||!window.caches)return;try{const c=await caches.open('g-line-entrada'),L=await c.keys();for(const r of L){const t=await (await c.match(r)).text();await c.delete(r);if(t.trim())finRecebe(t.slice(0,4000))}}catch(e){}
 if(/[?&]compartilhado=/.test(location.search))history.replaceState(history.state,'',location.pathname)}

/* ---- Backup ---- */
const cofTemDados=()=>COFN.some(n=>Object.keys(COF.d[n]||{}).some(k=>{const v=COF.d[n][k];return cofObj(v)?Object.keys(v).length:Array.isArray(v)?v.length:v!=null}));
const cofCopia=()=>COF.pronto&&!COF.lt?JSON.parse(JSON.stringify({fin:COF.d.fin||{},sau:COF.d.sau||{}})):null;
async function cofFecha(o,senha){/* cifra o arquivo inteiro. Com o cofre criado, abre com a senha ou o código dele; sem cofre, com a senha escolhida agora */
 let k=COF.k,m=COF.m;if(senha!=null){const raw=cofRnd(32),kid=cofB64(cofRnd(9)).replace(/[^\w]/g,'x');k=await cofImporta(raw);m={v:1,kid,ps:await cofEmbrulha(raw,cofSn(senha),'senha',kid)};raw.fill(0)}
 const at=o.exportadoEm;return {app:o.app,versaoArquivo:2,versaoDados:o.versaoDados,exportadoEm:at,cifrado:1,chave:{kid:m.kid,ps:m.ps,rc:m.rc},x:cofB64(await cofCifra(k,JSON.stringify(o),'g-line|backup|'+at))}}
async function cofAbreArq(o,seg,cod){const w=cod?o.chave.rc:o.chave.ps;if(!w)throw new Error('Este arquivo só abre com a senha.');if(!(w.it>=1e5&&w.it<=5e6))throw new Error('Arquivo com proteção desconhecida.');let raw;try{raw=await cofDesembrulha(w,cod?cofCodN(seg):cofSn(seg),cod?'codigo':'senha',o.chave.kid)}catch(e){throw new Error(cod?'Código não confere.':'Senha não confere.')}
 const k=await cofImporta(raw);raw.fill(0);try{return JSON.parse(await cofDecifra(k,cofDe64(o.x),'g-line|backup|'+o.exportadoEm))}catch(e){throw new Error('O arquivo está danificado ou foi alterado.')}}
async function cofRestaura(c){if(!COF.pronto||COF.lt||!cofObj(c))return false;await cofFlush();const g={};COFN.forEach(n=>{g['bkp:'+n]=undefined});for(const n of COFN)g['bkp:'+n]=(await cofReg(n)).r;await cofPoe(g);
 COFN.forEach(n=>{if(cofObj(c[n])){cofTroca1(COF.d[n]||(COF.d[n]={}),JSON.parse(JSON.stringify(c[n])));cofArruma(n);cofSalva(n)}});await cofFlush();return true}

/* ---- Telas ---- */
/* A folha fica fora do render(): o que a pessoa está digitando não some quando a tela se atualiza */
function cofFolha(tit,corpo,trava){cofFecha1();const d=document.createElement('div');d.id='cofv';d.className='veu';d.innerHTML=`<section class="folha l-fin" role="dialog" aria-modal="true" aria-labelledby="coft"><div class="cab" style="margin-bottom:12px"><h2 id="coft">${tit}</h2>${trava?'':'<button class="icb" aria-label="Fechar" onclick="cofFecha1()"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>'}</div>${corpo}<p id="cofe" role="alert" style="color:var(--bad);margin:10px 0 0"></p></section>`;
 if(!trava)d.addEventListener('click',e=>{if(e.target==d)cofFecha1()});d.addEventListener('keydown',e=>{if(e.key=='Escape'&&!trava)cofFecha1()});document.body.appendChild(d);const i=d.querySelector('input:not([type=checkbox])');if(i)i.focus();return d}
function cofFecha1(){const d=document.getElementById('cofv');if(d)d.remove();if(COF.novo&&COF.novo.raw){COF.novo.raw.fill(0);COF.novo=null}}
const cofVal=id=>{const i=document.getElementById(id);return i?i.value:''};
const cofErr=t=>{const e=document.getElementById('cofe');if(e)e.textContent=t||''};
async function cofFaz(ev,txt,f){if(ev&&ev.preventDefault)ev.preventDefault();const d=document.getElementById('cofv'),b=d&&d.querySelector('button.btn'),r=b&&b.textContent;cofErr('');if(b){b.disabled=true;b.textContent=txt}
 try{await new Promise(ok=>setTimeout(ok,30));await f()}catch(e){cofErr((e&&e.message)||'Não deu certo. Tente de novo.')}finally{if(b&&b.isConnected){b.disabled=false;b.textContent=r}}return false}
const cofSen=(id,rot,novo)=>`<label class="campo"><span>${rot}</span><input id="${id}" type="password" autocomplete="${novo?'new-password':'current-password'}" maxlength="200" autocapitalize="off" spellcheck="false"></label>`;
const cofVer=ids=>`<label class="row" style="justify-content:flex-start;margin:0 0 16px;min-height:44px"><input type="checkbox" onchange="${ids.map(i=>`document.getElementById('${i}').type=this.checked?'text':'password'`).join(';')}"><span>Mostrar o que digitei</span></label>`;
/* O que os módulos mostram quando ainda não dá para ler */
function cofTela(){if(COF.erro)return `<div class="vazio" role="alert"><h2>O cofre não abriu</h2><p style="margin-top:8px">${esc(COF.erro)}</p></div>`;
 if(!COF.pronto)return '<div class="vazio" role="status">Abrindo o cofre</div>';
 if(COF.trancado)return `<div class="vazio l-fin"><h2 style="color:var(--ink)">Cofre trancado</h2><p style="margin-top:8px">${COF.lt?'Digite a senha do cofre para ver finanças e saúde.':'Esta conta tem uma senha de cofre. Digite para trazer finanças e saúde para este aparelho.'}</p><button class="btn" onclick="cofPede()">Digitar a senha</button></div>`;return ''}
function cofPede(cod){if(document.getElementById('cofv')&&!cod&&cod!==false)return;if(!COF.lt&&!COF.pn)return;
 cofFolha('Abrir o cofre',`<p class="leg">${cod?'Digite o código de recuperação que você guardou ao criar a senha.':COF.lt?'Digite a senha do cofre.':'Esta conta já tem uma senha de cofre, criada em outro aparelho. Sem ela, este aparelho não sincroniza e não envia nada.'}</p><form onsubmit="return cofPedeOk(event,${cod?1:0})">${cod?'<label class="campo"><span>Código de recuperação</span><input id="cofs" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="XXXX-XXXX-XXXX-XXXX-XXXX-XXXX-XXXX"></label>':cofSen('cofs','Senha do cofre')+cofVer(['cofs'])}<button class="btn larga">Abrir</button></form><button class="ghost larga" style="margin-top:10px" onclick="cofPede(${cod?'false':'true'})">${cod?'Usar a senha':'Esqueci a senha: usar o código'}</button>`)}
function cofPedeOk(ev,cod){const v=cofVal('cofs');cofFaz(ev,'Abrindo',async()=>{if(!v)throw new Error(cod?'Digite o código.':'Digite a senha.');await cofAbrir(v,!!cod);cofFecha1();if(COF.pn)return cofPede();toast('Cofre aberto');if(cod)cofSenhaNova(v)});return false}
/* Criar a senha: aviso, senha, código mostrado uma vez, confirmação */
function cofCria(){if(COF.m)return;if(!COF.pronto||COF.lt)return toast('Espere o cofre abrir');if(COF.pn)return cofPede();
 cofFolha('Criar a senha do cofre',`<p>Com a senha, tudo é cifrado neste aparelho antes de ir para a nuvem: quests, diário, corridas, fotos, finanças e saúde. Quem administra o banco de dados vê só texto embaralhado.</p><p><b>Se você perder a senha e o código de recuperação, ninguém consegue abrir seus dados.</b> Nem o suporte, nem quem fez o app. Não existe botão de “esqueci a senha” por e-mail.</p><form onsubmit="return cofCriaVai(event)">${cofSen('cof1','Senha nova (10 caracteres ou mais)',1)}${cofSen('cof2','Repita a senha',1)}${cofVer(['cof1','cof2'])}<button class="btn larga">Continuar</button></form><p class="leg" style="margin:12px 0 0">Uma frase de quatro ou cinco palavras que não combinam é mais forte e mais fácil de lembrar.</p>`)}
function cofCriaVai(ev){const a=cofVal('cof1'),b=cofVal('cof2');cofFaz(ev,'Preparando',async()=>{const f=cofFraca(a,(typeof S!='undefined'&&S.name||'')+' '+(typeof SY!='undefined'&&SY.u&&(SY.u.name+' '+String(SY.u.email||'').split('@')[0])||''));if(f)throw new Error(f);if(cofSn(a)!==cofSn(b))throw new Error('As duas senhas estão diferentes.');
  if(typeof SY!='undefined'&&SY.u&&COF.A&&COF.A.metaLe){COF.nvOk=false;await cofNuvem(SY.u);if(COF.pn){cofFecha1();return cofPede()}}
  const cod=await cofPrepara(a);cofCodTela(cod,'cofCriaFim')});return false}
function cofCodTela(cod,fim){const N=COF.novo;COF.novo=null;cofFolha('Guarde o código de recuperação',`<p>Este código abre o cofre se você esquecer a senha. <b>Ele aparece só agora.</b> Escreva em um papel ou guarde em um gerenciador de senhas, longe deste aparelho.</p><div id="cofc" style="user-select:all;-webkit-user-select:all;font:700 24px/1.5 var(--fd);letter-spacing:.04em;background:var(--sup2);border-radius:12px;padding:14px;text-align:center;overflow-wrap:anywhere">${cod.replace(/-/g,'-<wbr>')}</div><button class="ghost larga" style="margin:10px 0 16px" onclick="cofCopiaCod()">Copiar o código</button><form onsubmit="return cofCodOk(event,'${fim}')"><label class="campo"><span>Para confirmar que guardou, digite os 4 últimos caracteres</span><input id="cofu" maxlength="6" autocomplete="off" autocapitalize="characters" spellcheck="false"></label><label class="row" style="justify-content:flex-start;margin:0 0 16px;min-height:44px"><input type="checkbox" id="cofg"><span>Guardei o código fora deste aparelho</span></label><button class="btn larga">Pronto, guardei</button></form>`,true);
 document.getElementById('cofv').querySelector('.folha').insertAdjacentHTML('beforeend','<button class="ghost larga" style="margin-top:10px" onclick="cofFecha1()">Cancelar sem mudar nada</button>');COF.novo=N;COF.fimCod=cod.slice(-4)}
function cofCopiaCod(){const t=document.getElementById('cofc').textContent;try{navigator.clipboard.writeText(t).then(()=>toast('Código copiado. Cole em um lugar seguro.'),()=>toast('Não consegui copiar'))}catch(e){toast('Não consegui copiar')}}
function cofCodOk(ev,fim){const u=cofVal('cofu'),g=document.getElementById('cofg');cofFaz(ev,'Cifrando',async()=>{if(cofCodN(u)!==COF.fimCod)throw new Error('Os 4 últimos caracteres não conferem. Olhe o código de novo.');if(!g.checked)throw new Error('Marque que você guardou o código.');COF.fimCod='';if(fim=='cofCriaFim')await cofCriaOk();else{const n=COF.novo;COF.novo=null;await cofMetaNova(n.m)}cofFecha1();toast(fim=='cofCriaFim'?'Senha do cofre criada':'Código novo valendo. O antigo não abre mais.');cofPinta()});return false}
function cofSenhaNova(cod){const c=typeof cod=='string';COF.codUso=c?cod:'';cofFolha(c?'Escolha uma senha nova':'Trocar a senha',`<form onsubmit="return cofSenhaVai(event)">${c?'<p class="leg">Você entrou com o código. Crie uma senha nova para usar no dia a dia.</p>':cofSen('cof0','Senha atual')}${cofSen('cof1','Senha nova (10 caracteres ou mais)',1)}${cofSen('cof2','Repita a senha nova',1)}${cofVer((c?[]:['cof0']).concat('cof1','cof2'))}<button class="btn larga">Trocar</button></form><p class="leg" style="margin:12px 0 0">O código de recuperação continua o mesmo. Seus dados não precisam ser cifrados de novo.</p>`)}
function cofSenhaVai(ev){const c=COF.codUso,a0=c||cofVal('cof0'),a=cofVal('cof1'),b=cofVal('cof2');cofFaz(ev,'Trocando',async()=>{const f=cofFraca(a,typeof S!='undefined'&&S.name||'');if(f)throw new Error(f);if(cofSn(a)!==cofSn(b))throw new Error('As duas senhas novas estão diferentes.');await cofTrocaSenha(a0,!!c,a);COF.codUso='';cofFecha1();toast('Senha do cofre trocada')});return false}
function cofCodigoNovo(){cofFolha('Novo código de recuperação',`<p>O código antigo deixa de funcionar quando você confirmar o novo.</p><form onsubmit="return cofCodigoVai(event)">${cofSen('cof0','Senha do cofre')}${cofVer(['cof0'])}<button class="btn larga">Gerar código</button></form>`)}
function cofCodigoVai(ev){const s=cofVal('cof0');cofFaz(ev,'Gerando',async()=>{const r=await cofNovoCodigo(s);COF.novo={m:r.n};cofCodTela(r.cod,'novo')});return false}
/* Tela de configuração do cofre */
function cofCfg(){return `<div id="cofcfg">${cofCfgHtml()}</div>`}
function cofCfgPinta(){const e=typeof document!='undefined'&&document.getElementById('cofcfg');if(e)e.innerHTML=cofCfgHtml()}
function cofCfgHtml(){const L=[],on=!!COF.m,cfg=COF.cfg||{},nr=Object.keys(COF.rec).length;let h='<div class="sec"><h2>Cofre</h2>';
 if(COF.erro)return h+`<p role="alert">${esc(COF.erro)}</p></div>`;if(!COF.pronto)return h+'<p class="mute">Abrindo o cofre</p></div>';
 if(!on)h+=COF.pn?`<p>Esta conta tem uma senha de cofre criada em outro aparelho. Enquanto você não digitar, nada é enviado daqui.</p><button class="btn larga" onclick="cofPede()">Digitar a senha</button>`:`<p>Finanças e saúde ficam criptografadas neste aparelho e não vão para a nuvem. O resto (quests, diário, corridas, fotos) sincroniza pela sua conta Google e fica legível para quem administra o banco de dados.</p><p class="mute">Com a senha do cofre, tudo é criptografado aqui antes de sair, e finanças e saúde também sincronizam.</p><button class="btn larga" onclick="cofCria()">Criar senha do cofre</button>`;
 else if(COF.lt)h+=`<p>O cofre está trancado. A sincronização fica parada até você abrir.</p><button class="btn larga" onclick="cofPede()">Abrir com a senha</button>`;
 else{h+=`<p>${COF.nv=='on'?(cfg.nuv&&cfg.nuv.st=='mig'?'Aberto. O que já estava na nuvem está sendo criptografado agora.':'Aberto. Tudo que sai deste aparelho para a nuvem vai criptografado.'):COF.nv=='neg'?'Aberto. Finanças e saúde ficam criptografadas só neste aparelho por enquanto.':'Aberto. Quando você entrar com a conta Google, a sincronização já começa criptografada.'}</p>
  <label class="row" style="margin:4px 0 14px;min-height:48px"><span class="t">Pedir a senha sempre que abrir o app</span><input type="checkbox" ${cfg.lock?'checked':''} onchange="cofTrancaAoFechar(this.checked)"></label>
  <button class="ghost larga" onclick="cofTranca()">Trancar agora</button><div class="f2" style="gap:10px;margin-top:10px"><button class="ghost" onclick="cofSenhaNova()">Trocar a senha</button><button class="ghost" onclick="cofCodigoNovo()">Novo código</button></div>`}
 if(COF.prog)L.push(`Cifrando o que já estava na nuvem: ${COF.prog.f} de ${COF.prog.n}. Pode fechar o app, ele continua de onde parou.`);
 if(on&&COF.nv=='neg')L.push('<b>Falta um passo no Firebase.</b> As regras do Firestore ainda não aceitam o cofre. A sincronização de quests e diário continua como antes, em texto legível. Publique o arquivo firestore.rules no console do Firebase (Firestore Database, aba Regras) e abra o app de novo.');
 if(COF.nv=='erro')L.push(`<b>${esc(COF.nvMsg||'A nuvem recusou o cofre')}.</b> O envio parou para não mandar nada sem cifra. Seus dados continuam neste aparelho.`);
 if(COF.antigo)L.push('Um aparelho com a versão antiga do G-Line ainda manda dados sem cifra. Abra o app nele com internet para atualizar.');
 if(nr)L.push(`${nr} ${nr==1?'registro da nuvem não confere e foi recusado':'registros da nuvem não conferem e foram recusados'}. Nada foi apagado aqui. <button class="ghost" style="margin-top:8px" onclick="cofReenvia()">Reenviar a cópia deste aparelho</button>`);
 if(Object.keys(COF.dan).length)L.push('Uma parte do cofre estava danificada. Guardei uma cópia dela antes de continuar. Se você usa a nuvem, o que falta volta sozinho.');
 return h+L.map(t=>`<p class="leg" role="status" style="margin-top:12px">${t}</p>`).join('')+'</div>'}
/* Só por toque da pessoa: troca os registros recusados pela cópia boa deste aparelho */
async function cofReenvia(){if(COF.nv!='on'||!SY.u)return toast('Conecte a conta e abra o cofre antes');const u=SY.u.uid,ks=Object.keys(COF.rec),D=docsOf();for(const k of ks){if(k.startsWith('cofre/')){const id=k.slice(6),n=id.slice(0,3),P=cofPed(n)[id];if(P)try{await COF.A.cofTx(u,id,async()=>cofDoc(u,'cofre',id,{j:JSON.stringify(cofExp(n,P))}));delete COF.rec[k]}catch(e){}}else if(D[k]){SY.h[k]='x';delete COF.rec[k]}}
 syPush();cofAgenda(50);cofCfgPinta();toast('Cópia deste aparelho reenviada')}
