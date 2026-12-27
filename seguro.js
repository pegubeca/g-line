// G-Line · seguro.js: limpeza dos dados que entram no app (backup, nuvem, aparelho)
//
// Por que existe: as telas são montadas como texto HTML. Um arquivo alheio poderia esconder código dentro de um id,
// de um número ou de uma cor. Aqui cada campo é conferido na entrada e só passa o que tem a forma certa.
//
//   segLimpa(o)               limpa o estado inteiro (chamada no começo de migra())
//   segDoc(colecao, id, v)    limpa um documento da nuvem (ou um registro do cofre: 'fin' e 'sau'); devolve null quando não serve
//   segArquivo(o)             limpa a capa do arquivo de backup (versão e data)
//   segAparelho(KEY)          limpa as outras gavetas do localStorage (conversa, treino em andamento, loja guardada)
//   segTexto(t, max)          texto que veio de fora (compartilhado, extrato): sem caracteres invisíveis e com limite
//
// Regras da casa: não cria campo que não existia, não apaga campo desconhecido (só deixa inofensivo) e mexe no próprio
// objeto, para ser rápido. Campo novo do app? Se for texto que a pessoa digita e a tela mostra com esc(), registre na
// tabela certa com txt(); sem registro ele continua salvo, mas aspas e sinais < > viram sinais parecidos.
const SEG=(function(){
'use strict';
const ID=/^[\w-]{1,40}$/,TOK=/^[\w:-]{0,60}$/,
 DIA=/^(?:19|20|21)\d\d-(?:0[1-9]|1[0-2])-(?:0[1-9]|[12]\d|3[01])$/,
 COR=/^#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i,
 IMG=/^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+\/]+={0,2}$/,
 MAU=/[<>"'`&\\\u0000-\u001f\u007f\u2028\u2029]/,
 CTL=/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f\u2028\u2029]/,CTLG=/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f\u2028\u2029]/g,
 VAZIO={},FUNDO=14,MAXS=4e6,MAXL=2e4;
// nomes que existem em todo objeto do JavaScript (__proto__, constructor, toString...): nunca servem de chave nem de id
const proib=k=>k in VAZIO||k=='prototype';
const ehObj=v=>!!v&&typeof v=='object'&&!Array.isArray(v);
const hojeL=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
// número curto e sempre igual para o mesmo texto: um id ruim vira o mesmo id novo em todo lugar que o cita, em qualquer aparelho
function hash(s){let a=0xdeadbeef,b=0x41c6ce57;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);a=Math.imul(a^c,2654435761);b=Math.imul(b^c,1597334677)}
 a=Math.imul(a^a>>>16,2246822507)^Math.imul(b^b>>>13,3266489909);b=Math.imul(b^b>>>16,2246822507)^Math.imul(a^a>>>13,3266489909);return (4294967296*(2097151&b)+(a>>>0)).toString(36)}

/* ---- Peças: cada uma recebe um valor e devolve o valor seguro ---- */
const idOk=v=>typeof v=='string'?ID.test(v)&&!proib(v):typeof v=='number'&&Number.isSafeInteger(v);
const id=v=>v==null||v===''||typeof v=='boolean'||idOk(v)?v:'s'+hash(typeof v=='string'?v:JSON.stringify(v)||'');
const TROCA={'<':'‹','>':'›','"':'”',"'":'’','`':'´','\\':'∖'};
// texto sem força de código em nenhum lugar da tela (para campo que a tela mostra sem esc() ou que não conheço)
const inerte=s=>MAU.test(s)?s.replace(/[<>"'`\\]/g,c=>TROCA[c]).replace(/&(?=#|[a-z][a-z0-9]{1,30};|(?:lt|gt|quot|amp|apos)\b)/gi,'＆').replace(CTLG,''):s;
const corta=(s,m)=>{if(s.length<=m)return s;const c=s.charCodeAt(m-1);return s.slice(0,c>=0xd800&&c<=0xdbff?m-1:m)};
function texto(v,m,p){if(typeof v!='string'){if(typeof v!='number'&&typeof v!='boolean')return p===undefined?'':p;v=String(v)}
 if(CTL.test(v))v=v.replace(CTLG,'');return corta(v,m||2000)}
// null e undefined passam: o app usa os dois como "não tem"
const txt=(m,p)=>v=>v==null?v:texto(v,m,p);
const seco=m=>v=>v==null?v:inerte(texto(v,m,''));
const num=(a,b,p)=>v=>{if(v==null)return v;if(typeof v!='number')v=typeof v=='string'&&v.trim()!==''?+v:typeof v=='boolean'?+v:NaN;
 return v>=a&&v<=b?v:v>b&&v!==Infinity?b:v<a&&v!==-Infinity?a:p};
const numF=(a,b,p)=>{const f=num(a,b,p);return v=>{const n=f(v);return n==null?p:n}};
const flag=v=>v==null||typeof v=='boolean'||v===0||v===1?v:typeof v=='number'?(v?1:0):v?1:0;
const tok=p=>v=>v==null?v:typeof v=='string'&&TOK.test(v)&&!proib(v)?v:p;
const um=(L,p)=>v=>v==null||L.includes(v)?v:p;
const diaDe=v=>typeof v!='string'?undefined:DIA.test(v)?v:v.length>10&&v[10]=='T'&&DIA.test(v.slice(0,10))?v.slice(0,10):undefined;
const dia=p=>v=>v==null||v===''?v:diaDe(v)||p;
const hora=v=>v==null?v:typeof v=='number'?gen(v,1):typeof v=='string'&&v.length<=40&&!MAU.test(v)?v:'';
const icone=p=>v=>v==null||v===''?v:typeof v=='string'&&v.length<=24&&!MAU.test(v)?v:p;
const cor=p=>v=>v==null||v===''?v:typeof v=='string'&&COR.test(v)?v:p;
const img=v=>v==null?v:typeof v=='string'&&v.length<MAXS&&IMG.test(v)?v:'';
const nota=num(0,1e9,0),conta=num(-1e12,1e12,0),carimbo=v=>{const n=num(0,1e14,0)(v);return n==null?n:Math.min(n,Date.now()+864e5)};

/* ---- Limpeza genérica, para o que não conheço ---- */
function gen(v,p){const t=typeof v;
 if(t=='string')return inerte(corta(v,MAXS));
 if(t=='number')return v-v===0?v:0;
 if(t=='boolean'||v==null)return v;
 if(t!='object')return undefined;
 if(p>FUNDO)return null;
 if(Array.isArray(v)){if(v.length>MAXL)v.length=MAXL;for(let i=0;i<v.length;i++){const a=v[i],b=gen(a,p+1);if(b!==a)v[i]=b===undefined?null:b}return v}
 return obj(v,null,p)}
/* Limpa um objeto usando a tabela T (campo -> peça); campo fora da tabela vai pela limpeza genérica */
function obj(o,T,p){const ks=Object.keys(o);
 for(let i=0;i<ks.length;i++){const k=ks[i];if(proib(k)){delete o[k];continue}
  const v=o[k],f=T&&T[k],n=f?f(v):gen(v,(p||0)+1);
  if(!f&&(MAU.test(k)||k.length>200)){delete o[k];o[corta(inerte(k),200)]=n;continue}
  if(n!==v){if(n===undefined)delete o[k];else o[k]=n}}
 return o}
const tab=o=>Object.assign(Object.create(null),o);
/* Lista: descarta o que não for do tipo certo, sem copiar quando está tudo bem */
function lista(a,f,max){if(!Array.isArray(a))return [];let j=0;const n=Math.min(a.length,max);
 for(let i=0;i<n;i++){const x=f(a[i],i);if(x!==undefined){if(a[j]!==x)a[j]=x;j++}}
 if(j!==a.length)a.length=j;return a}
const L=(f,max)=>v=>v==null?v:lista(v,f,max||2000);
const itens=(T,fim,max)=>L((x,i)=>{if(!ehObj(x))return undefined;obj(x,T);return fim?fim(x,i):x},max);
const comId=(x,i)=>{if(x.id==null||x.id==='')x.id='s'+hash(JSON.stringify(x)+i);return x};
/* Mapa: chave conferida por fk, valor conferido por fv */
const mapa=(fk,fv,max)=>v=>{if(v==null)return v;if(!ehObj(v))return {};const ks=Object.keys(v);let n=0;
 for(const k of ks){const kk=proib(k)?undefined:fk(k),x=kk===undefined||++n>(max||2e4)?undefined:fv(v[k]);
  if(x===undefined||kk!==k)delete v[k];if(x!==undefined&&(kk===k?v[k]!==x:!(kk in v)))v[kk]=x}
 return v};
const so=(T,fim)=>v=>{if(v==null)return v;if(!ehObj(v))return null;obj(v,T);return fim?fim(v):v};
const kTok=k=>TOK.test(k)?k:undefined,kId=k=>id(k),kTxt=k=>corta(inerte(k),200);
const dias=L(diaDe,2e4),ids=L(v=>v==null||v===''?undefined:id(v),5000);
const semana=v=>{if(!Array.isArray(v))return [0,1,2,3,4,5,6];const a=lista(v,x=>{x=typeof x=='string'?+x:x;return Number.isInteger(x)&&x>=0&&x<=6?x:undefined},50);return a.length>7?[...new Set(a)]:a};

/* ---- Tabelas: a forma de cada parte dos dados ---- */
const QUEST=tab({id,t:txt(300),cat:tok('saude'),f:tok('d'),n:num(1,1e6,1),days:semana,xp:nota,g:nota,pr:tok('p'),mq:num(0,1e12,0),mu:txt(60),dif:tok('medio'),
 log:dias,cr:dia(),skip:dias,pz:L(x=>Array.isArray(x)&&diaDe(x[0])?[diaDe(x[0]),x[1]==null?null:diaDe(x[1])||null]:undefined,2000),amt:mapa(diaDe,num(0,1e12,0)),arch:flag,mod:tok(),tr:id});
// pausas certas ficam como estão (não troca a lista por outra igual)
{const f=QUEST.pz;QUEST.pz=v=>Array.isArray(v)&&v.every(x=>Array.isArray(x)&&x.length==2&&DIA.test(x[0])&&(x[1]===null||DIA.test(x[1])))&&v.length<2000?v:f(v)}
const quest=(q,i)=>{comId(q,i);if(typeof q.t!='string')q.t='Quest';if(!Array.isArray(q.log))q.log=[];if(!Array.isArray(q.days))q.days=[0,1,2,3,4,5,6];if(q.f==null)q.f='d';return q};
const ITEM=tab({id,t:txt(300),cost:num(0,1e12,0),type:tok('real'),kind:tok('xp'),lim:nota,rk:num(0,5,0),rq:nota,disc:num(0,1e6,0),ic:icone(''),img,sc:tok('lazer'),min:nota,wr:mapa(kTok,num(0,1e6,0),50)});
const item=(x,i)=>{comId(x,i);if(typeof x.t!='string')x.t='Item';return x};
const META=tab({id,t:txt(300),tg:num(1,1e9,1),cur:nota,un:txt(60),dl:dia(''),xp:nota,g:nota,cl:flag,cr:dia()});
const OBJET=tab({id,k:tok('t'),q:id,m:id,n:num(1,1e6,1),t:txt(300),ok:flag});
const diaOuSim=v=>v==null||typeof v=='boolean'?v:diaDe(v)||flag(v);
const CAP=tab({id,t:txt(200),u:dia(),ok:diaOuSim,objs:itens(OBJET,(x,i)=>{comId(x,i);if(x.k=='q'&&x.n==null)x.n=1;return x},500)});
const CAMP=tab({id,t:txt(200),ds:txt(1000),dur:num(1,1e5,30),a:dia(),b:dia(),st:um(['ativa','pausada','concluida','abandonada','expirada'],'abandonada'),
 chs:itens(CAP,(x,i)=>{comId(x,i);if(typeof x.t!='string')x.t='';if(!Array.isArray(x.objs))x.objs=[];return x},300),xp:nota,g:nota,ti:txt(100),it:um(['','xp','gold'],''),cl:flag,pa:dia(),fim:dia()});
const camp=(c,i)=>{comId(c,i);if(typeof c.t!='string')c.t='Campanha';if(!Array.isArray(c.chs))c.chs=[];if(!c.a)c.a=hojeL();if(!c.b)c.b=c.a;return c};
const STATUS=tab({id,n:txt(80),ic:icone('⚡'),b:um(['xp','gold','desc','game'],'xp'),c:tok(''),p:num(0,1e6,0)});
const REG=tab({id,at:hora,d:diaDe,k:tok('ajuste'),src:txt(600),xp:conta,g:conta,sp:conta,qty:conta,n:conta,min:conta,q:id,ref:id,item:id,gid:id,run:id,cat:tok(),f:tok(),ach:tok(),sec:flag,rv:flag});
const reg=e=>{if(e.d===undefined)e.d=diaDe(e.at)||'2000-01-01';if(typeof e.src!='string')e.src='';if(typeof e.k!='string')e.k='ajuste';return e};
const TAREFA=tab({id,t:txt(300),pr:tok('p'),done:flag});
const tarefa=(x,i)=>{comId(x,i);if(typeof x.t!='string')x.t='';return x};
const PLANO=tab({f:ids,t:itens(TAREFA,tarefa,500)});
const plano=v=>{if(!ehObj(v))return undefined;obj(v,PLANO);if(!Array.isArray(v.f))v.f=[];if(!Array.isArray(v.t))v.t=[];return v};
const DIARIO=tab({m:num(0,5,0),t:txt(20000),at:hora});
const diario=v=>typeof v=='string'?{t:texto(v,20000),m:0}:ehObj(v)?obj(v,DIARIO):undefined;
const REVI=tab({ok:txt(5000),dif:txt(5000),aj:txt(5000),at:hora,seen:flag});
const grau=x=>typeof x=='number'&&x>=-180&&x<=180;
const ponto=p=>{if(!Array.isArray(p)||!grau(p[0])||!grau(p[1]))return undefined;if(p.length>4)p.length=4;if(p.length>2&&!(p[2]>=0&&p[2]<=1e8&&typeof p[2]=='number'))p[2]=0;if(p.length>3&&typeof p[3]!='number')p[3]=1;return p};
const CORRIDA=tab({id,a:hora,d:diaDe,dur:num(0,1e8,0),dist:num(0,1e9,0),pts:L(ponto,2e4),q:id,t:num(0,1e8,0),r0:num(0,1e14,null),ls:num(0,1e14,0),acc:num(0,1e6,0),err:seco(300),brk:flag});
const corrida=(r,i)=>{comId(r,i);if(!r.d)r.d=diaDe(r.a)||hojeL();if(!Array.isArray(r.pts))r.pts=[];return r};
const serie=e=>Array.isArray(e)?[texto(e[0],200),num(1,50,1)(e[1])||1,texto(e[2],100)]:undefined;
const exs=v=>v==null?v:Array.isArray(v)&&v.length<=60&&v.every(e=>Array.isArray(e)&&e.length==3&&typeof e[0]=='string'&&e[0].length<=200&&Number.isInteger(e[1])&&e[1]>=1&&e[1]<=50&&typeof e[2]=='string'&&e[2].length<=100&&!CTL.test(e[0]+e[2]))?v:lista(v,serie,60);
const TREINO=tab({id,c:um(['acad','aero','bas'],'acad'),s:tok(),k:um(['gps','bike'],undefined),r:num(0,5,0),n:txt(120),i:txt(300),xp:nota,g:nota,rs:num(0,3600,60),m:txt(120),ex:exs,
 ph:v=>v==null?v:lista(v,p=>Array.isArray(p)?[texto(p[0],120),exs(p[1])||[]]:undefined,30),q:so(tab({f:tok('w'),n:num(1,1e6,1),days:semana,mq:num(0,1e12,0),mu:txt(60),cat:tok('saude')})),my:flag});
const treino=(t,i)=>{comId(t,i);if(typeof t.n!='string')t.n='Treino';if(t.c==null)t.c='acad';if(t.r!=null)t.r=Math.round(t.r);if(!t.ph&&!t.k&&!Array.isArray(t.ex))t.ex=[];return t};
const FEITO=tab({id,k:id,n:txt(200),c:tok(),d:diaDe,dur:num(0,1e8,0),xp:conta,g:conta,lb:txt(300),q:id});
const TR=tab({h:itens(FEITO,x=>x.d===undefined?undefined:x,5000),my:itens(TREINO,treino,500),wb:mapa(diaDe,flag),wg:num(1,14,3),cam:so(tab({a:dia(),ok:diaOuSim}),c=>c.a?c:null)});
const CORES=tab({bg:cor(),panel:cor(),line:cor(),ink:cor(),acc:cor(),gold:cor(),nt:flag,mn:flag,cz:flag});
const JV=tab({fab:flag,x:um(['l','r'],'l'),y:num(-5,5,null),ap:txt(60),av:flag,avd:dia(),mem:flag,clima:flag,loc:so(tab({lat:num(-90,90,0),lon:num(-180,180,0),n:txt(200,''),m:tok(''),t:carimbo}))});
const titulo=v=>v==null?v:typeof v!='string'||proib(v)?'n':TOK.test(v)?v:v.startsWith('c:')?'c:'+id(v.slice(2)):'n';
const TOPO=tab({
 versao:v=>v==null?v:num(1,1e4,undefined)(v),name:v=>texto(v,80,'Caçador')||'Caçador',bio:v=>texto(v,2000),photo:img,bannerImg:img,banner:cor('#1b3a8a'),title:titulo,emb:tok(''),
 lvl:numF(1,9999,1),lv0:numF(1,9999,1),xp:numF(0,1e9,0),gold:numF(-1e12,1e12,0),total:numF(0,1e9,0),gs:num(0,1e9,0),tab:tok('p'),qt:tok('d'),sub:tok('s'),
 ts:carimbo,lastExp:carimbo,rst:carimbo,gen:v=>v==null||v===''?v:idOk(v)?v:undefined,chk:dia(undefined),
 quests:itens(QUEST,quest,3000),shop:itens(ITEM,item,3000),goals:itens(META,(m,i)=>{comId(m,i);if(typeof m.t!='string')m.t='Meta';return m}),cmp:itens(CAMP,camp,500),
 st:itens(STATUS,(x,i)=>{comId(x,i);if(typeof x.n!='string')x.n='Status';return x},60),lg:itens(REG,reg,2e4),
 inv:itens(tab({id,kind:tok('xp'),t:txt(200)}),(x,i)=>{comId(x,i);if(typeof x.t!='string')x.t='Buff';return x},5000),
 buffs:itens(tab({kind:um(['xp','gold'],undefined),until:num(0,1e14,0)}),x=>x.kind?x:undefined,200),
 buys:itens(tab({id,m:v=>typeof v=='string'&&/^\d{4}-\d\d$/.test(v)?v:''}),null,5e4),wish:ids,
 rest:itens(tab({id,a:diaDe,b:diaDe,m:txt(200)}),(r,i)=>r.a&&r.b?comId(r,i):undefined,1000),
 ct:itens(tab({id,n:seco(100)}),(x,i)=>{comId(x,i);if(typeof x.n!='string')x.n='Título';return x},500),
 sth:itens(tab({d:diaDe,pts:mapa(kId,conta,100)}),x=>x.d&&ehObj(x.pts)?x:undefined),
 gl:v=>v==null?v:lista(v,x=>{const n=num(0,1e5,120)(x);return n==null?120:n},7),gp:mapa(diaDe,num(0,1e6,0)),
 diary:mapa(diaDe,diario),plan:mapa(diaDe,plano),rev:mapa(diaDe,v=>ehObj(v)?obj(v,REVI):undefined),
 ach:mapa(kTok,v=>v?diaDe(v)||hojeL():undefined),sug:mapa(kTxt,v=>ehObj(v)?obj(v,tab({st:tok('ok'),d:dia()})):undefined),
 runs:itens(CORRIDA,corrida,5000),run:so(CORRIDA,r=>corrida(r,0)),tr:v=>v==null?v:ehObj(v)?obj(v,TR):undefined,
 cfg:v=>v==null?v:ehObj(v)?obj(v,tab({pen:so(tab({on:flag,deb:num(0,100,20),loss:num(0,100,5),min:num(1,100,1)})),game:flag})):{},
 rec:so(tab({a:diaDe,b:diaDe}),r=>r.a&&r.b?r:null),ret:so(tab({d:diaDe,gap:num(0,1e6,0),cl:flag}),r=>r.d?r:null),
 pen:so(tab({d:diaDe,t:txt(300),n:nota,done:flag}),p=>p.d?(typeof p.t=='string'||(p.t=''),p):null),
 ses:v=>v==null?v:ehObj(v)?obj(v,tab({on:flag,run:num(0,1e14,null),sec:num(0,1e9,0)})):undefined,
 est:v=>v==null?v:ehObj(v)?obj(v,tab({tem:mapa(kTok,diaDe,500),usa:mapa(kTok,tok(''),20)})):{tem:{},usa:{}},
 theme:so(CORES),jv:v=>v==null?v:ehObj(v)?obj(v,JV):undefined,
 av:so(tab({at:hora,skip:flag,legacy:flag,mod:flag,r:so(tab({nome:txt(80)}))})),ac:so(tab({v:num(0,1e6,0),at:hora})),
 // formatos antigos (até a versão 8 dos dados), que migra() ainda converte
 hist:itens(tab({id,t:txt(600),at:hora,d:dia(),xp:conta,g:conta,buy:flag,gp:conta,cat:tok()}),null,2e4),
 ev:itens(tab({k:tok(''),d:diaDe,a:hora,n:txt(300),q:id,c:tok()}),e=>e.d?e:undefined,2e4)});

function limpa(o){if(!ehObj(o))return {};
 // Object.assign(def(),o) com uma chave "__proto__" troca o molde do objeto e deixa campos escondidos: volta ao normal
 if(Object.getPrototypeOf(o)!==Object.prototype)Object.setPrototypeOf(o,Object.prototype);
 obj(o,TOPO,0);
 // versão estragada: com histórico novo não pode cair na conversão antiga, que refaz o histórico
 if('versao' in o===false&&Array.isArray(o.lg)&&o.lg.length)o.versao=typeof o.lv0=='number'?22:9;
 return o}

/* Registro do cofre (finanças e saúde): pode ser qualquer valor e o nome dele tem barra ("gastos/abc"). Só quem tem a
   chave consegue gravar ali, e os módulos mostram os textos com esc(): o texto fica como está; id, número e chave são conferidos */
function doCofre(v,p){const t=typeof v;if(t=='string')return texto(v,MAXS);if(t=='number')return v-v===0?v:0;if(t=='boolean'||v==null)return v;if(t!='object'||p>FUNDO)return null;
 if(Array.isArray(v)){if(v.length>MAXL)v.length=MAXL;for(let i=0;i<v.length;i++){const b=doCofre(v[i],p+1);if(b!==v[i])v[i]=b}return v}
 Object.keys(v).forEach(k=>{if(proib(k)){delete v[k];return}const b=k=='id'?id(v[k]):doCofre(v[k],p+1);if(b!==v[k])v[k]=b});return v}

/* ---- Documento da nuvem ---- */
const FORA=['quests','lg','diary','runs','photo','bannerImg','tab','qt','sub','run'];
const COLS=['estado','quests','historico','diario','corridas','imagens'];
function doc(c,i,v){i=String(i);if(c=='fin'||c=='sau')return i.length>500||i.split('/').some(proib)?null:doCofre(v,1);
 if(!COLS.includes(c))return proib(i)?null:gen(v,1);if(!ehObj(v))return null;const mesmo=x=>{if(String(x.id)!==i)x.id=i;return x};
 if(c=='estado'){if(i!='principal')return null;FORA.forEach(k=>{delete v[k]});return limpa(v)}
 if(c=='quests')return idOk(i)?quest(obj(mesmo(v),QUEST),0):null;
 if(c=='historico')return idOk(i)?reg(obj(mesmo(v),REG)):null;
 if(c=='corridas')return idOk(i)?corrida(obj(mesmo(v),CORRIDA),0):null;
 if(c=='diario')return DIA.test(i)?obj(v,DIARIO):null;
 if(i!='foto'&&i!='banner')return null;const u=img(v.v);return u||v.v===''?{v:u}:null}

/* ---- Capa do arquivo de backup ---- */
function arquivo(o){if(!ehObj(o))return null;const r={};Object.keys(o).forEach(k=>{if(!proib(k))r[k]=o[k]});
 if('versaoDados' in r)r.versaoDados=num(1,1e6,1)(r.versaoDados)||1;if('versaoArquivo' in r)r.versaoArquivo=num(1,1e6,1)(r.versaoArquivo)||1;
 if('exportadoEm' in r)r.exportadoEm=hora(r.exportadoEm);return r}

/* ---- Outras gavetas do aparelho ---- */
function andamento(o){if(!ehObj(o)||!idOk(o.k)||!Array.isArray(o.ex))return null;
 obj(o,tab({k:id,n:txt(200),c:tok(''),lb:txt(200),rs:num(0,3600,0),ex:exs,i:numF(0,100,0),t0:num(0,1e14,0),ru:num(0,1e14,0),rn:flag,gq:id,dn:v=>v}));
 if(!o.ex.length)return null;if(typeof o.n!='string')o.n='Treino';
 const dn=Array.isArray(o.dn)?o.dn:[];o.dn=o.ex.map((e,j)=>{const a=Array.isArray(dn[j])?dn[j]:[];return Array.from({length:e[1]},(_,s)=>a[s]?1:0)});
 o.i=Math.min(o.ex.length-1,Math.floor(o.i));return o}
// A conversa guarda HTML pronto: só ficam as marcas simples que o Engineer usa; o resto vira texto
const conversaHtml=t=>texto(t,20000).replace(/<(?!\/?(?:p|b|i|em|strong|small|ul|ol|li|br|span|div)(?: class="[\w -]{0,60}")?>)/gi,'&lt;');
const BOTAO=/^jv[A-Za-z]{1,40}\((?:'[\w:.-]{0,60}'|\d{1,6})?\)$/;
function conversa(o){if(!ehObj(o)||!Array.isArray(o.m))return null;
 return {d:diaDe(o.d)||null,m:lista(o.m,m=>ehObj(m)&&typeof m.t=='string'?{u:m.u?1:0,sep:m.sep?1:0,t:conversaHtml(m.t),a:Array.isArray(m.a)?m.a.filter(b=>Array.isArray(b)&&typeof b[0]=='string'&&typeof b[1]=='string'&&BOTAO.test(b[1])).slice(0,60).map(b=>[inerte(corta(b[0],200)),b[1]]):[]}:undefined,80)}}
const loja=c=>ehObj(c)?{shop:TOPO.shop(Array.isArray(c.shop)?c.shop:[]),wish:TOPO.wish(Array.isArray(c.wish)?c.wish:[])}:null;
function aparelho(K){const mexe=(s,f)=>{try{const r=localStorage.getItem(K+s);if(!r)return;const n=f(JSON.parse(r));if(n==null)return localStorage.removeItem(K+s);const j=JSON.stringify(n);if(j!==r)localStorage.setItem(K+s,j)}catch(e){}};
 mexe('-treino',andamento);mexe('-jarvis',conversa);mexe('-loja-v20',loja)}
return {limpa,doc,arquivo,aparelho,texto,inerte,id,idOk}})();

function segLimpa(o){return SEG.limpa(o)}
function segDoc(colecao,id,valor){try{return SEG.doc(colecao,id,valor)}catch(e){return null}}
function segArquivo(o){return SEG.arquivo(o)}
function segAparelho(K){SEG.aparelho(K)}
function segTexto(t,max){return SEG.texto(t,max||500)}
