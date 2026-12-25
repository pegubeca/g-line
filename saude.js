// G-Line v42 · Corpo (saúde): check-in do dia, evolução, medidas opcionais e ajustes.
// Tudo mora no cofre: cofDados('sau') = {v:1, d:{'AAAA-MM-DD':{a,s,e,p,m}}, g:[dia,...goles], cfg:{só o que a pessoa mudou}}
//  a: água do dia em ml · s: {h: horas dormidas, q: qualidade 1-5, i: 'HH:MM' dormiu, f: 'HH:MM' acordou} · e: energia 1-5
//  p: peso em gramas · m: {c: cintura, b: braço, x: coxa (milímetros), r: batimentos por minuto em repouso}
//  cfg: {ma: meta de água em ml, ua: l|ml, up: kg|lb, um: cm|pol, vp: 0 esconde o peso, vm: medidas ligadas, ad: 1 confirmou 18+, alt: cm, mp: {g,de,ate}}
const SAU={per:'14',v:'',dia:null,r:{},novo:'',de:null,em:'',g:{},tab:false,XP:10,OURO:6};
const SAU_M={c:['Cintura',400,2000],b:['Braço',150,700],x:['Coxa',250,1200],r:['Frequência em repouso',30,200]};
const SAU_Q=['','Péssima','Ruim','Razoável','Boa','Ótima'],SAU_E=['','Muito baixa','Baixa','Média','Boa','Alta'];
const SAU_MES=['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov','dez'];
const SAU_LB=453.59237,SAU_CK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="4" aria-hidden="true"><path d="M5 13l4 4L19 7"/></svg>';
const SAU_I=p=>`<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const SAU_IC={ant:SAU_I('<path d="M15 5l-7 7 7 7"/>'),pro:SAU_I('<path d="M9 5l7 7-7 7"/>'),des:SAU_I('<path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/>'),aj:SAU_I('<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>'),mais:SAU_I('<path d="M12 5v14M5 12h14"/>'),menos:SAU_I('<path d="M5 12h14"/>'),lap:SAU_I('<path d="M4 20h4L19 9l-4-4L4 16z"/>')};

/* ---- Dados ---- */
const sauOb=x=>!!x&&typeof x=='object'&&!Array.isArray(x),sauNe=(x,a,b)=>Number.isInteger(x)&&x>=a&&x<=b,SAU_DT=/^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;
function sauD(){const o=cofDados('sau');if(!sauOb(o.d))o.d={};if(!sauOb(o.cfg))o.cfg={};if(o.v!==1)o.v=1;return o}
// O cofre guarda só o que a pessoa mudou nos ajustes. Assim um aparelho novo não passa o padrão por cima da escolha feita em outro.
const sauC=()=>Object.assign({ma:2000,ua:'l',up:'kg',um:'cm',vp:1,vm:[]},sauD().cfg);
// Confere no lugar o que veio do cofre, de backup ou de outro aparelho: o que não tem o formato certo sai antes de ir para a tela.
function sauNorm(){const o=sauD(),D=o.d,c=o.cfg,tira=(x,k,ok)=>{if(k in x&&!ok(x[k]))delete x[k]},um=L=>v=>L.includes(v);
 tira(c,'ma',v=>sauNe(v,1000,4000));tira(c,'ua',um(['l','ml']));tira(c,'up',um(['kg','lb']));tira(c,'um',um(['cm','pol']));tira(c,'vp',um([0,1]));tira(c,'vm',v=>Array.isArray(v)&&v.every(k=>'cbxr'.includes(k)&&String(k).length==1));tira(c,'ad',um([1]));tira(c,'alt',v=>sauNe(v,130,230));
 tira(c,'mp',v=>c.ad===1&&sauOb(v)&&sauNe(v.g,25000,350000)&&SAU_DT.test(v.de)&&SAU_DT.test(v.ate));
 if('g' in o&&!(Array.isArray(o.g)&&o.g.length<60&&SAU_DT.test(o.g[0])&&o.g.slice(1).every(n=>sauNe(n,1,10000))))delete o.g;
 for(const k in D){const x=D[k];if(!SAU_DT.test(k)||!sauOb(x)){delete D[k];continue}
  if('a' in x&&!sauNe(x.a,1,10000))delete x.a;if('e' in x&&!sauNe(x.e,1,5))delete x.e;if('p' in x&&!sauNe(x.p,25000,350000))delete x.p;
  if('s' in x){const y=x.s;if(!sauOb(y))delete x.s;else{if('h' in y&&!(typeof y.h=='number'&&y.h>=0&&y.h<=18))delete y.h;if('q' in y&&!sauNe(y.q,1,5))delete y.q;if(('i' in y||'f' in y)&&(y.h==null||sauMin(y.i)==null||sauMin(y.f)==null)){delete y.i;delete y.f}if(y.h==null&&!y.q)delete x.s}}
  if('m' in x){const m=x.m;if(!sauOb(m))delete x.m;else{for(const t in SAU_M)if(t in m&&!sauNe(m[t],SAU_M[t][1],SAU_M[t][2]))delete m[t];if(!Object.keys(m).length)delete x.m}}
  if(!sauN1(x)&&!Object.keys(x).length)delete D[k]}
 return o}
// Goles do dia, para desfazer: um item só no cofre, sempre do último dia mexido. Se não bater com o total, vale o total.
function sauGo(ds){const o=sauD(),x=o.d[ds],a=(x&&x.a)||0,g=o.g;return g&&g[0]==ds&&g.slice(1).reduce((s,n)=>s+n,0)==a?g.slice(1):a?[a]:[]}
const sauN1=x=>!!(x&&(x.a||x.s||x.e||x.p||x.m));
const sauMin=t=>{const m=/^([01]\d|2[0-3]):([0-5]\d)$/.exec(t||'');return m?+m[1]*60+ +m[2]:null};
const sauQd=()=>SAU.dia&&SAU.dia<hoje()?SAU.dia:hoje();
function sauReg(ds){const d=sauNorm().d;return d[ds]||(d[ds]={})}
// Grava, dá o XP do primeiro registro do dia e redesenha
function sauGrava(ds,semTela){const o=sauD();if(o.d[ds]&&!sauN1(o.d[ds]))delete o.d[ds]; cofSalva('sau');if(o.d[ds])sauXp(ds);if(!semTela)render();SAU.novo='';SAU.de=null}
function sauGanhou(){const h=hoje();return S.lg.some(e=>e.k=='saude'&&e.d==h)}
function sauXp(ds){if(ds!=hoje()||sauGanhou())return;const up=addXp(SAU.XP);S.gold+=SAU.OURO;led('saude','Check-in do corpo',SAU.XP,SAU.OURO,{cat:'saude'});save();toast(up?'Nível '+S.lvl+'! Check-in do corpo feito':'+'+SAU.XP+' XP e '+SAU.OURO+' de ouro pelo check-in')}

/* ---- Números e textos ---- */
const sauNu=(n,c)=>(+n||0).toLocaleString('pt-BR',{maximumFractionDigits:c==null?1:c});
const sauLt=ml=>sauC().ua=='ml'?sauNu(ml,0)+' ml':sauNu(ml/1000,2)+(ml>=2000?' litros':' litro');
const sauLn=ml=>sauC().ua=='ml'?sauNu(ml,0):sauNu(ml/1000,2);
const sauHm=m=>{m=Math.round(m);const h=Math.floor(m/60),r=m%60;return h?h+'h'+(r?String(r).padStart(2,'0'):''):r+' min'};
const sauMi=s=>s&&s.h!=null?Math.round(s.h*60):null;
const sauPv=g=>sauC().up=='lb'?g/SAU_LB:g/1000;
const sauPt=g=>sauNu(sauPv(g),1)+' '+sauC().up;
const sauMv=(k,v)=>k=='r'?sauNu(v,0)+' bpm':sauNu(sauC().um=='pol'?v/25.4:v/10,1)+(sauC().um=='pol'?' pol':' cm');
const sauDc=ds=>{const x=parse(ds);return x.getDate()+' de '+SAU_MES[x.getMonth()]};
const sauDl=ds=>{const t=parse(ds).toLocaleDateString('pt-BR',{weekday:'long',day:'numeric',month:'long'});return t[0].toUpperCase()+t.slice(1)};
const sauLer=t=>{t=String(t||'').trim().replace(',','.');return /^\d{1,3}(\.\d{1,2})?$/.test(t)?+t:NaN};
const sauE=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' e '+a[a.length-1];

/* ---- Registrar ---- */
function sauAgua(ml,ds){ds=ds||sauQd();if(!(ml>=1&&ml<=2000))return;const x=sauReg(ds),a=x.a||0;if(a+ml>10000){sauGrava(ds);return toast('Já são 10 litros neste dia. Confira o que foi anotado')}
 sauD().g=[ds].concat(sauGo(ds),ml).slice(0,59);x.a=a+ml;if(sauD().g.length>58)delete sauD().g;SAU.de=a;SAU.novo=a?'':'a';sauGrava(ds)}
function sauVolta(){const ds=sauQd(),x=sauD().d[ds];if(!x||!x.a)return;const g=sauGo(ds),n=g.pop();SAU.de=x.a;x.a=Math.max(0,x.a-n);if(x.a)sauD().g=[ds].concat(g);else{delete x.a;delete sauD().g}sauGrava(ds);toast('Desfeito: '+sauNu(n,0)+' ml')}
function sauMetaA(n){const v=sauC().ma+n;if(v<1000||v>4000)return toast('A meta vai de 1 a 4 litros');sauD().cfg.ma=v;cofSalva('sau');render()}
// Sono: quem dorme antes da meia-noite e acorda depois também entra na conta (volta de 24 horas)
function sauDura(i,f){const a=sauMin(i),b=sauMin(f);if(a==null||b==null)return null;return (b-a+1440)%1440}
function sauSono(i,f,semTela){const m=sauDura(i,f);if(m==null)return false;if(m==0){toast('As duas horas estão iguais');return false}if(m>1080){toast('Deu mais de 18 horas de sono. Confira os horários');return false}
 const ds=sauQd(),x=sauReg(ds),n=!x.s||x.s.h==null;x.s=Object.assign({},x.s,{h:Math.round(m/60*100)/100,i,f});SAU.r.i=SAU.r.f=null;if(n)SAU.novo='s';sauGrava(ds,semTela);return true}
// Mudar a hora não redesenha a tela inteira, para não perder o foco de quem está digitando
function sauHora(){const i=document.getElementById('sauI'),f=document.getElementById('sauF');if(!i||!f)return;SAU.r.i=i.value;SAU.r.f=f.value;[['I',i.value],['F',f.value]].forEach(z=>{const s=document.getElementById('sau'+z[0]+'v');if(s){s.textContent=z[1]||'--:--';s.classList.toggle('nd',!z[1])}});const m=sauDura(i.value,f.value);if(m==null)return;if(!sauSono(i.value,f.value,true))return;
 const e=document.getElementById('sauEs'),t=document.getElementById('sauDu'),v=document.getElementById('sauEvo'),k=document.getElementById('sauFal'),q=document.getElementById('sauBs'),r=document.querySelector('.sau-rep');if(r)r.remove();if(e)e.classList.add('ok');if(t)t.textContent=sauHm(m);if(v)v.innerHTML=sauEvo();if(k)k.innerHTML=sauFalta();if(q)q.innerHTML=sauBotao('sono')}
function sauRep(){const u=sauUlt();if(u)sauSono(u.i,u.f)}
function sauUlt(){const d=sauD().d,ds=sauQd();for(let i=1;i<15;i++){const x=d[addD(ds,-i)];if(x&&x.s&&x.s.i&&x.s.f)return x.s}return null}
function sauHoras(n){SAU.r.h=Math.min(1080,Math.max(0,sauHr()+n));render()}
function sauHr(){if(SAU.r.h!=null)return SAU.r.h;const x=sauD().d[sauQd()],m=x&&sauMi(x.s);if(m!=null)return m;const a=sauMed(sauDias(14),y=>sauMi(y.s));return a==null?480:Math.round(a/15)*15}
function sauHorasOk(){const ds=sauQd(),m=sauHr(),x=sauReg(ds),n=!x.s||x.s.h==null,q=x.s&&x.s.q;x.s={h:Math.round(m/60*100)/100};if(q)x.s.q=q;SAU.r.h=null;if(n)SAU.novo='s';sauGrava(ds)}
function sauNivel(k,n){if(!(n>=1&&n<=5))return;const ds=sauQd(),x=sauReg(ds);if(k=='q'){x.s=x.s||{};if(x.s.q==n)delete x.s.q;else x.s.q=n;if(x.s.h==null&&!x.s.q)delete x.s}else{if(x.e==n)delete x.e;else{if(!x.e)SAU.novo='e';x.e=n}}sauGrava(ds)}
function sauPesoOk(){const c=sauC(),n=sauLer(SAU.r.p),g=Math.round(c.up=='lb'?n*SAU_LB:n*1000);if(isNaN(n))return sauErro('sauPe','Digite só o número, como '+(c.up=='lb'?'172,5':'78,4'));if(g<25000||g>350000)return sauErro('sauPe','Esse número parece errado. O app aceita de '+sauNu(sauPv(25000),0)+' a '+sauNu(sauPv(350000),0)+' '+c.up);
 const ds=sauQd(),x=sauReg(ds);if(!x.p)SAU.novo='p';x.p=g;SAU.em='';SAU.r.p=null;sauGrava(ds)}
function sauTira(k){const ds=sauQd(),x=sauD().d[ds];if(!x)return;if(k=='s'){delete x.s;SAU.r.h=SAU.r.i=SAU.r.f=null}else delete x[k];SAU.em='';SAU.r.p=null;SAU.r.m=null;sauGrava(ds)}
function sauMedOk(){const c=sauC(),r=SAU.r.m||{},m={};for(const k of c.vm){const t=String(r[k]==null?'':r[k]).trim();if(!t)continue;const n=sauLer(t),v=Math.round(k=='r'?n:c.um=='pol'?n*25.4:n*10),M=SAU_M[k];if(isNaN(n))return sauErro('sauMe',M[0]+': digite só o número');if(v<M[1]||v>M[2])return sauErro('sauMe',M[0]+': esse número parece errado. O app aceita de '+sauMv(k,M[1])+' a '+sauMv(k,M[2]));m[k]=v}
 if(!Object.keys(m).length)return sauErro('sauMe','Preencha pelo menos uma medida');const ds=sauQd(),x=sauReg(ds);if(!x.m)SAU.novo='m';x.m=Object.assign({},x.m,m);SAU.em='';SAU.r.m=null;sauGrava(ds)}
function sauErro(id,t){const e=document.getElementById(id);if(e){e.textContent=t;e.hidden=false}else toast(t)}
function sauAbre(k){SAU.em=SAU.em==k?'':k;SAU.r.p=SAU.r.m=null;render();const e=document.getElementById(k=='p'?'sauP':k=='m'?'sauM0':'');if(e)e.focus()}
function sauIr(n){const h=hoje(),d=addD(sauQd(),n);if(d>h||d<addD(h,-400))return;SAU.dia=d==h?null:d;SAU.em='';SAU.r={};render()}

/* ---- Quests ligadas (nunca marca sozinho) ---- */
function sauOferta(t){const h=hoje(),x=sauD().d[h];if(!x||sauQd()!=h||typeof devido!='function')return null;
 return S.quests.find(q=>q.mod==t&&q.f=='d'&&/^[\w-]{1,40}$/.test(q.id)&&devido(q,h)&&!q.log.includes(h)&&(t=='agua'?sauQa(q,x)!=null:sauQs(q,x)!=null))||null}
function sauQa(q,x){const u=String(q.mu||'').toLowerCase(),f=u=='ml'?1:1000,v=(x.a||0)/f;if(!(q.mq>0))return (x.a||0)>=sauC().ma?0:null;if(!/^(l|litros?|ml)$/.test(u)||v<q.mq)return null;
 return Math.min(Math.round(v*100)/100,Math.round((q.mq*2-.01)*100)/100)}/* não passa do dobro: beber água demais não vira bônus */
function sauQs(q,x){const s=x.s;if(!s||s.h==null)return null;if(q.mq>0)return /^(h|horas?)$/i.test(q.mu||'')&&s.h>=q.mq?Math.min(s.h,q.mq*2-.01):null;if(!s.i)return null;
 const m=/antes d[aeo]s?\s+(\d{1,2})/i.exec(q.t||''),l=m?(+m[1]<12?+m[1]+24:+m[1]):23,a=sauMin(s.i)/60,b=a<12?a+24:a;return b>=18&&b<l?0:null}
function sauMarca(t){const q=sauOferta(t);if(!q)return;const x=sauD().d[hoje()],n=t=='agua'?sauQa(q,x):sauQs(q,x);toggle(q.id,hoje(),q.mq>0?n:undefined)}
function sauBotao(t){const q=sauOferta(t);return q?`<button class="btn larga sau-qb" onclick="sauMarca('${t}')">Concluir a quest ${esc(q.t)}</button>`:''}

/* ---- Tela ---- */
function sauTela(){if(!COF.pronto||COF.trancado)return cofTela();const seg=typeof sauSeg=='function'?sauSeg('h'):'';
 if(SAU.v=='cfg')return `<div class="sau l-saude">${seg}<div class="cab sau-topo"><h1>Ajustes do corpo</h1><button class="ghost" onclick="SAU.v='';render()">Pronto</button></div>${sauCfg()}</div>`;
 const o=sauNorm(),ds=sauQd(),h=hoje(),x=o.d[ds]||{},c=sauC();
 return `<div class="sau l-saude">${seg}<header class="sau-topo"><h1 class="t">${ds==h?(seg?'Seu dia':'Corpo'):ds==addD(h,-1)?'Ontem':sauDc(ds)}</h1><button class="icb" aria-label="Dia anterior" onclick="sauIr(-1)">${SAU_IC.ant}</button><button class="icb" aria-label="Dia seguinte" onclick="sauIr(1)" ${ds==h?'disabled':''}>${SAU_IC.pro}</button><button class="icb" aria-label="Ajustes do corpo" onclick="SAU.v='cfg';render()">${SAU_IC.aj}</button></header>
 <div class="sau-fal" id="sauFal">${sauFalta()}</div>${sauCuidado()}
 <ol class="linha sau-l">${sauEAgua(x,c,ds)}${sauESono(x)}${sauEEne(x)}${c.vp?sauEPeso(x,c):''}${c.vm.length?sauEMed(x,c):''}</ol>
 <div id="sauEvo">${sauEvo()}</div><p class="leg sau-pe">O G-Line ajuda a acompanhar a rotina e não substitui orientação médica.</p></div>`}
function sauFalta(){const ds=sauQd(),x=sauD().d[ds]||{},f=[];if(!x.a)f.push('água');if(!x.s||x.s.h==null)f.push('sono');if(!x.e)f.push('energia');const g=ds==hoje();
 return `<span>${f.length?'Falta anotar '+sauE(f):g?'Tudo anotado por hoje':'Dia completo'}</span>${g&&!sauGanhou()?`<span class="chip">Vale ${SAU.XP} XP</span>`:''}`}
const sauEst=(k,id,ok,h)=>`<li class="est${ok?' ok':''}${SAU.novo==k?' novo':''}"${id?` id="${id}"`:''}><span class="no" aria-hidden="true"><i>${SAU_CK}</i></span>${h}</li>`;
function sauEAgua(x,c,ds){const a=x.a||0,m=c.ma,p=v=>Math.min(100,Math.round(v/m*1000)/10);let s=0;const g=sauGo(ds).slice(0,-1).map(n=>{s+=n;return p(s)}).filter(v=>v<97),de=SAU.de!=null?p(SAU.de):null;
 return sauEst('a','',a>0,`<div class="sau-tit"><b>Água</b>${a?`<button class="icb" aria-label="Desfazer o último gole" onclick="sauVolta()">${SAU_IC.des}</button>`:''}</div>
 <div class="sau-qt"><span class="num">${sauLn(a)}</span><button class="sau-meta" aria-expanded="${SAU.em=='ma'}" onclick="sauAbre('ma')">de ${sauLt(m)}</button></div>
 ${SAU.em=='ma'?`<div class="sau-ma"><div class="sau-pas"><button class="icb" aria-label="Diminuir a meta" onclick="sauMetaA(-250)">${SAU_IC.menos}</button><b>Meta de ${sauLt(m)}</b><button class="icb" aria-label="Aumentar a meta" onclick="sauMetaA(250)">${SAU_IC.mais}</button></div><small>${SAU_AV}</small></div>`:''}
 <div class="sau-via${a>=m?' fim':''}" role="img" aria-label="${sauLt(a)} de ${sauLt(m)}"><i class="${de!=null?'anda':''}" style="width:${p(a)}%;${de!=null?'--de:'+de+'%':''}"></i>${g.map(v=>`<u style="left:${v}%"></u>`).join('')}<s></s></div>
 <div class="sau-gol">${[200,300,500].map(n=>`<button onclick="sauAgua(${n})" aria-label="Somar ${n} ml de água">+${n}<small>ml</small></button>`).join('')}</div>
 ${a>5000?'<small class="sau-nota">Você passou de 5 litros. Água em excesso também faz mal, então respeite a sua sede.</small>':''}<div id="sauBa">${sauBotao('agua')}</div>`)}
const SAU_AV='Calor, treino e condições de saúde mudam a quantidade certa para você. Se um médico já orientou, siga o que ele disse.';
function sauESono(x){const s=x.s||{},m=sauMi(s),so=SAU.r.modo?SAU.r.modo=='h':m!=null&&!s.i,u=m==null&&!so?sauUlt():null,i=SAU.r.i!=null?SAU.r.i:s.i||'',f=SAU.r.f!=null?SAU.r.f:s.f||'',hr=sauHr();
 return sauEst('s','sauEs',m!=null,`<div class="sau-tit"><b>Sono da noite</b><button class="sau-tx" onclick="SAU.r.modo='${so?'t':'h'}';render()">${so?'Usar horários':'Só as horas'}</button></div>
 ${so?`<div class="sau-pas"><button class="icb" aria-label="15 minutos a menos" onclick="sauHoras(-15)">${SAU_IC.menos}</button><button class="sau-hb${m==hr?' on':''}" onclick="sauHorasOk()"><span class="num p">${sauHm(hr)}</span><small>${m==hr?'anotado':m!=null?'tocar para mudar':'tocar para anotar'}</small></button><button class="icb" aria-label="15 minutos a mais" onclick="sauHoras(15)">${SAU_IC.mais}</button></div>`
 :`<div class="sau-noite">${sauCh('I','Dormi',i)}<div class="sau-tre"><span class="num p" id="sauDu">${m!=null?sauHm(m):''}</span><i></i></div>${sauCh('F','Acordei',f)}</div>${u?`<button class="ghost larga sau-rep" onclick="sauRep()">Repetir ${u.i} às ${u.f}</button>`:''}`}
 ${sauNiv('q','Como foi',s.q,SAU_Q)}<div id="sauBs">${sauBotao('sono')}</div>`)}
const sauCh=(k,r,v)=>`<label class="sau-ho"><span id="sau${k}v" class="${sauMin(v)!=null?'':'nd'}" aria-hidden="true">${sauMin(v)!=null?v:'--:--'}</span><input type="time" id="sau${k}" value="${sauMin(v)!=null?v:''}" onchange="sauHora()"><small>${r}</small></label>`;
function sauEEne(x){return sauEst('e','',!!x.e,`<div class="sau-tit"><b>Energia</b><small class="sau-nv">${x.e?SAU_E[x.e]:''}</small></div>${sauNiv('e','',x.e,SAU_E)}`)}
// Controle de 5 paradas: serve para a qualidade do sono e para a energia
function sauNiv(k,r,v,T){v=v||0;return `${r?`<div class="sau-nr"><small>${r}</small><small class="sau-nv">${v?T[v]:''}</small></div>`:''}<div class="sau-niv n${v}" role="group" aria-label="${r?'Qualidade do sono':'Energia'}">${[1,2,3,4,5].map(n=>`<button aria-pressed="${v==n}" aria-label="${n} de 5, ${T[n].toLowerCase()}" class="${n<=v?'on':''}${n==v?' eu':''}" onclick="sauNivel('${k}',${n})"><i></i></button>`).join('')}</div>`}
function sauEPeso(x,c){const ab=SAU.em=='p',v=SAU.r.p!=null?SAU.r.p:x.p?sauNu(sauPv(x.p),1).replace(/\./g,''):'';
 return sauEst('p','',!!x.p,`<div class="sau-tit"><div class="t"><b>Peso</b>${x.p||ab?'':'<small>Se quiser acompanhar</small>'}</div>${x.p&&!ab?`<span class="num p">${sauPt(x.p)}</span><button class="icb" aria-label="Mudar o peso" onclick="sauAbre('p')">${SAU_IC.lap}</button>`:ab?'':'<button class="ghost sau-ab" onclick="sauAbre(\'p\')">Anotar</button>'}</div>
 ${ab?`<div class="sau-fo"><label><span class="vh">Peso em ${c.up}</span><input id="sauP" inputmode="decimal" autocomplete="off" maxlength="6" placeholder="0,0" value="${esc(v)}" oninput="SAU.r.p=this.value" onkeydown="if(event.key=='Enter'){SAU.r.p=this.value;sauPesoOk()}"><small>${c.up}</small></label><button class="btn" onclick="SAU.r.p=document.getElementById('sauP').value;sauPesoOk()">Salvar</button></div><small class="sau-er" id="sauPe" role="alert" hidden></small><div class="sau-li"><button class="sau-tx" onclick="sauAbre('p')">Cancelar</button>${x.p?'<button class="sau-tx" onclick="sauTira(\'p\')">Apagar o peso deste dia</button>':''}</div>`:''}`)}
function sauEMed(x,c){const ab=SAU.em=='m',m=x.m||{},r=SAU.r.m||{},L=c.vm.filter(k=>m[k]);
 return sauEst('m','',!!L.length,`<div class="sau-tit"><div class="t"><b>Medidas</b><small>${L.length&&!ab?L.map(k=>(k=='r'?'Repouso':SAU_M[k][0])+' '+sauMv(k,m[k])).join(', '):'Uma vez por mês já basta'}</small></div>${ab?'':`<button class="ghost sau-ab" onclick="sauAbre('m')">${L.length?'Mudar':'Anotar'}</button>`}</div>
 ${ab?`<div class="f2">${c.vm.map((k,i)=>`<label class="f"><span>${k=='r'?'Repouso (bpm)':SAU_M[k][0]+' ('+c.um+')'}</span><input ${i?'':'id="sauM0" '}inputmode="decimal" autocomplete="off" maxlength="6" value="${esc(r[k]!=null?r[k]:m[k]?sauNu(k=='r'?m[k]:c.um=='pol'?m[k]/25.4:m[k]/10,1):'')}" oninput="(SAU.r.m=SAU.r.m||{}).${k}=this.value"></label>`).join('')}</div><small class="sau-er" id="sauMe" role="alert" hidden></small><div class="sau-li"><button class="btn" onclick="sauMedDe()">Salvar</button><button class="sau-tx" onclick="sauAbre('m')">Cancelar</button>${L.length?'<button class="sau-tx" onclick="sauTira(\'m\')">Apagar</button>':''}</div>`:''}`)}
// Sem mexer em nada, os valores que já estavam na tela contam como digitados
function sauMedDe(){const c=sauC(),x=sauD().d[sauQd()]||{},m=x.m||{},r=SAU.r.m=SAU.r.m||{};for(const k of c.vm)if(r[k]==null&&m[k])r[k]=sauNu(k=='r'?m[k]:c.um=='pol'?m[k]/25.4:m[k]/10,1);sauMedOk()}

/* ---- Cuidado: perda rápida ---- */
function sauRapido(){const d=sauD().d,h=hoje(),w=[0,1,2,3].map(s=>{const L=[];for(let i=0;i<7;i++)L.push(addD(h,-(s*7+i)));return sauMed(L,x=>x.p)});if(w[0]==null||w[3]==null)return false;
 if(w[1]==null&&w[2]==null){w[1]=w[0]+(w[3]-w[0])/3;w[2]=w[0]+(w[3]-w[0])*2/3}else if(w[1]==null)w[1]=(w[0]+w[2])/2;else if(w[2]==null)w[2]=(w[1]+w[3])/2;
 return w[1]-w[0]>1000&&w[2]-w[1]>1000&&w[3]-w[2]>1000}
function sauCuidado(){return sauC().vp&&sauRapido()?'<div class="bloco sau-cu"><b>Seu peso mudou rápido nas últimas semanas</b><p class="leg">Isso pode ter várias causas. Vale a pena conversar com um médico ou nutricionista, mesmo se você estiver se sentindo bem.</p></div>':''}

/* ---- Evolução ---- */
function sauDias(n){const h=hoje(),L=[];for(let i=n-1;i>=0;i--)L.push(addD(h,-i));return L}
function sauMed(L,f){const d=sauD().d;let s=0,n=0;for(const k of L){const x=d[k],v=x?f(x):null;if(v!=null&&isFinite(v)){s+=v;n++}}return n?s/n:null}
// 14 dias: um por coluna · 3 meses: 13 semanas · 1 ano: 12 meses. Sempre poucas colunas, para caber no celular.
function sauGr(per){const h=hoje(),G=[];if(per=='365'){const b=parse(h);for(let i=11;i>=0;i--){const m=new Date(b.getFullYear(),b.getMonth()-i,1),k=fmt(m).slice(0,7),L=[];for(let j=1;j<32;j++){const ds=k+'-'+String(j).padStart(2,'0');if(ds<=h)L.push(ds)}G.push({L,e:SAU_MES[m.getMonth()],n:SAU_MES[m.getMonth()]+' de '+m.getFullYear()})}return G}
 if(per=='90'){for(let s=12;s>=0;s--){const L=[];for(let i=6;i>=0;i--)L.push(addD(h,-(s*7+i)));const a=parse(L[0]),b=parse(L[6]);G.push({L,e:String(a.getDate()),mm:SAU_MES[a.getMonth()],n:(a.getMonth()==b.getMonth()?a.getDate():sauDc(L[0]))+' a '+sauDc(L[6])})}return G}
 return sauDias(14).map(ds=>({L:[ds],e:ds==h?'hoje':String(parse(ds).getDate()),n:ds==h?'hoje':['dom','seg','ter','qua','qui','sex','sáb'][parse(ds).getDay()]+', '+sauDc(ds)}))}
const sauLarg=()=>{const a=document.getElementById('app');return Math.max(280,Math.min(720,((a&&a.clientWidth)||360)-32))};
function sauEvo(){const o=sauD(),c=sauC(),per=SAU.per,G=sauGr(per);SAU.g={};
 if(!Object.keys(o.d).length)return '<section class="sec"><h2>Evolução</h2><div class="vazio">Seus gráficos aparecem aqui. Comece pelo copo de água que você acabou de beber.</div></section>';
 const T=[].concat(...G.map(g=>g.L)),sm=sauMed(T,x=>sauMi(x.s)),am=sauMed(T,x=>x.a),u=per=='14'?'':'média, ';
 return `<section class="sec"><h2>Evolução</h2><div class="seg" role="group" aria-label="Período">${[['14','14 dias'],['90','3 meses'],['365','1 ano']].map(p=>`<button class="${per==p[0]?'on':''}" aria-pressed="${per==p[0]}" onclick="SAU.per='${p[0]}';render()">${p[1]}</button>`).join('')}</div>${sauFrase()}
 ${sm==null?sauSem('Sono'):sauCol('sono','Sono',G,x=>sauMi(x.s),{n:sauHm(sm),l:'média por noite',top:540,pas:v=>v>720?360:240,ft:v=>v/60+'h',lt:v=>sauHm(v),pre:u})}
 ${am==null?sauSem('Água'):sauCol('agua','Água',G,x=>x.a,{n:sauLn(am)+(c.ua=='ml'?' ml':' L'),l:'média por dia',top:c.ma*1.12,pas:v=>v>5000?2000:1000,ft:v=>c.ua=='ml'?sauNu(v,0):v/1000+' L',lt:v=>sauLt(Math.round(v/10)*10),pre:u,ref:c.ma,rt:'meta'})}
 ${c.vp?sauLin('peso','Peso',x=>x.p,sauPv,sauPt,c.up,per,true):''}${sauMedG(c,per)}${sauTab(G,c,per)}</section>`}
function sauMedG(c,per){const h=c.vm.map(k=>sauLin('m'+k,SAU_M[k][0],x=>x.m&&x.m[k],v=>k=='r'?v:c.um=='pol'?v/25.4:v/10,v=>sauMv(k,v),k=='r'?'bpm':c.um,per,false)).join('');return h||(c.vm.length?sauSem('Medidas'):'')}
const sauSem=n=>`<div class="sau-gr"><h3>${n}</h3><p class="leg">Sem registros neste período.</p></div>`;
const sauCab=(id,t,n,l,a,b)=>`<div class="sau-gc"><div><h3>${t}</h3><div><span class="num p">${n}</span> <small>${l}</small></div></div><div class="sau-lei" id="sauL_${id}"><b>${a}</b><small>${b}</small></div></div>`;
const sauSvg=(id,W,H,al,h)=>`<svg class="sau-svg" id="sauG_${id}" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" tabindex="0" aria-label="${al}" onpointerdown="sauPonto(event,'${id}')" onpointermove="sauPonto(event,'${id}')" onkeydown="sauTec(event,'${id}')">${h}</svg>`;
function sauCol(id,t,G,f,o){const W=sauLarg(),H=150,L=34,R=4,T=10,B=24,iw=W-L-R,ih=H-T-B,n=G.length,cw=iw/n,bw=Math.min(12,Math.round(cw*.5)),V=G.map(g=>sauMed(g.L,f)),mx=Math.max(o.top,...V.map(v=>(v||0)*1.06)),y=v=>T+ih-v/mx*ih,st=o.pas(mx),P=[];
 let h='';for(let v=st;v<=mx;v+=st)h+=`<line class="g" x1="${L}" x2="${W-R}" y1="${y(v).toFixed(1)}" y2="${y(v).toFixed(1)}"/><text x="0" y="${(y(v)+4).toFixed(1)}">${o.ft(v)}</text>`;
 let um='';G.forEach((g,i)=>{const x=L+cw*i+cw/2,v=V[i],fim=T+ih;
  if(v){const a=Math.max(3,v/mx*ih),r=Math.min(4,a),x0=x-bw/2;h+=`<path class="b" data-i="${i}" d="M${x0.toFixed(1)} ${fim}v${(-(a-r)).toFixed(1)}q0 ${-r} ${r} ${-r}h${bw-2*r}q${r} 0 ${r} ${r}v${(a-r).toFixed(1)}z"/>`}else h+=`<circle class="z" cx="${x.toFixed(1)}" cy="${fim-2}" r="1.6"/>`;
  P.push({x,t:v?o.lt(v):'',r:o.pre+g.n});let e='';if(g.mm){if(g.mm!=um&&(i||parse(g.L[0]).getDate()<22)){e=g.mm;um=g.mm}}else if((n-1-i)%2==0)e=g.e;if(e)h+=`<text class="x" x="${Math.min(x,W-(e=='hoje'?13:9)).toFixed(1)}" y="${H-6}">${e}</text>`});
 if(o.ref)h+=`<line class="ref" x1="${L}" x2="${W-R}" y1="${y(o.ref).toFixed(1)}" y2="${y(o.ref).toFixed(1)}"/>`;
 h+=`<line class="eixo" x1="${L}" x2="${W-R}" y1="${T+ih+.5}" y2="${T+ih+.5}"/>`;SAU.g[id]={W,P,c:1};let k=n-1;while(k>0&&!P[k].t)k--;
 return `<div class="sau-gr">${sauCab(id,t,o.n,o.l,P[k].t,P[k].r)}${sauSvg(id,W,H,t+', '+o.n+' '+o.l,h)}${o.ref?`<div class="sau-leg"><span><i class="tr"></i>${o.rt} de ${sauLt(o.ref)}</span></div>`:''}</div>`}
// Peso: a média de 7 dias é a linha; cada registro é um ponto discreto. A escala nunca fica menor que 4 kg, para a variação do dia a dia não assustar.
function sauLin(id,t,f,cv,tx,un,per,peso){const d=sauD().d,N=per=='14'?14:per=='90'?91:365,D=sauDias(N+6),W=sauLarg(),H=156,L=34,R=8,T=12,B=24,iw=W-L-R,ih=H-T-B,A=D.map(k=>{const v=d[k]&&f(d[k]);return v||null}),Q=[];
 for(let i=6;i<A.length;i++){if(!A[i])continue;let s=0,n=0;for(let j=i-6;j<=i;j++)if(A[j]){s+=A[j];n++}Q.push({i:i-6,v:cv(A[i]),m:cv(s/n),g:A[i],mg:s/n,ds:D[i]})}
 if(!Q.length)return peso?sauSem(t):'';const mt=peso&&sauD().cfg.mp&&!sauRapido()?cv(sauD().cfg.mp.g):null,al=Q.map(q=>q.v).concat(Q.map(q=>q.m),mt!=null?[mt]:[]);let a=Math.min(...al),b=Math.max(...al);const mn=peso?cv(4000):Math.max(4,(a+b)*.03);if(b-a<mn){const c=(a+b)/2;a=c-mn/2;b=c+mn/2}const pd=(b-a)*.08;a-=pd;b+=pd;
 const y=v=>T+ih-(v-a)/(b-a)*ih,x=i=>L+(N<2?0:i/(N-1)*iw),st=[1,2,5,10,20,50].find(s=>(b-a)/s<=4.2)||100;let h='';
 for(let v=Math.ceil(a/st)*st;v<=b;v+=st)h+=`<line class="g" x1="${L}" x2="${W-R}" y1="${y(v).toFixed(1)}" y2="${y(v).toFixed(1)}"/><text x="0" y="${(y(v)+4).toFixed(1)}">${sauNu(v,0)}</text>`;
 if(mt!=null)h+=`<line class="ref" x1="${L}" x2="${W-R}" y1="${y(mt).toFixed(1)}" y2="${y(mt).toFixed(1)}"/>`;
 h+=`<path class="p" d="${Q.map(q=>'M'+x(q.i).toFixed(1)+' '+y(q.v).toFixed(1)+'h.01').join('')}"/>`;let p='',ant=null;Q.forEach(q=>{p+=(ant==null||q.i-ant>(peso?21:120)?'M':'L')+x(q.i).toFixed(1)+' '+y(q.m).toFixed(1);ant=q.i});const u=Q[Q.length-1];
 h+=`<path class="l" d="${p}"/><circle class="f" cx="${x(u.i).toFixed(1)}" cy="${y(u.m).toFixed(1)}" r="5"/>`;
 // datas no eixo
 const ini=D[6];if(per=='14')for(let i=1;i<14;i+=3){const e=i==13?'hoje':String(parse(addD(ini,i)).getDate());h+=`<text class="x" x="${Math.min(x(i),W-13).toFixed(1)}" y="${H-6}">${e}</text>`}
 else{const z=[];for(let i=0;i<N;i++){const k=D[i+6];if(k.slice(8)=='01')z.push([i,SAU_MES[+k.slice(5,7)-1]])}z.forEach((e,j)=>{if(per=='365'&&j%2)return;h+=`<text class="x" x="${Math.min(x(e[0]),W-10).toFixed(1)}" y="${H-6}">${e[1]}</text>`})}
 h+=`<line class="cz" y1="${T}" y2="${T+ih}" x1="0" x2="0"/>`;SAU.g[id]={W,P:Q.map(q=>({x:x(q.i),t:tx(q.mg),r:(q.ds==hoje()?'hoje':sauDc(q.ds))+', no dia '+sauNu(q.v,1)}))};const c=sauD().cfg;
 return `<div class="sau-gr">${sauCab(id,t,tx(u.mg),'média de 7 dias','','')}${sauSvg(id,W,H,t+', média de 7 dias '+tx(u.mg),h)}<div class="sau-leg"><span><i class="ln"></i>média de 7 dias</span><span><i class="pt"></i>cada registro</span>${mt!=null?`<span><i class="tr"></i>sua meta, ${sauPt(c.mp.g)}</span>`:''}</div></div>`}
function sauPonto(e,id){const g=SAU.g[id],s=document.getElementById('sauG_'+id);if(!g||!s)return;const r=s.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*g.W;let b=-1,m=1e9;g.P.forEach((p,i)=>{const q=Math.abs(p.x-x);if(p.t&&q<m){m=q;b=i}});sauMos(id,b)}
function sauMos(id,i){const g=SAU.g[id],p=g&&g.P[i],s=document.getElementById('sauG_'+id),l=document.getElementById('sauL_'+id);if(!p||!s||!l||g.s===i)return;g.s=i;l.firstChild.textContent=p.t;l.lastChild.textContent=p.r;if(g.c){s.classList.add('sel');s.querySelectorAll('.b').forEach(b=>b.classList.toggle('on',+b.dataset.i==i))}else{const c=s.querySelector('.cz');c.setAttribute('x1',p.x);c.setAttribute('x2',p.x);c.style.opacity=1}}
function sauTec(e,id){const g=SAU.g[id],n=e.key=='ArrowLeft'?-1:e.key=='ArrowRight'?1:0;if(!g||!n)return;e.preventDefault();let i=(g.s==null?g.P.length:g.s)+n;while(g.P[i]&&!g.P[i].t)i+=n;if(g.P[i])sauMos(id,i)}
function sauTab(G,c,per){const R=G.slice().reverse().map(g=>[g.n,sauMed(g.L,x=>sauMi(x.s)),sauMed(g.L,x=>x.a),c.vp?sauMed(g.L,x=>x.p):null]).filter(r=>r[1]!=null||r[2]!=null||r[3]!=null);
 return `<details class="sau-tab"${SAU.tab?' open':''} ontoggle="SAU.tab=this.open"><summary>Ver os números em tabela</summary><table><thead><tr><th scope="col">${per=='14'?'Dia':per=='90'?'Semana':'Mês'}</th><th scope="col">Sono</th><th scope="col">Água</th>${c.vp?'<th scope="col">Peso</th>':''}</tr></thead><tbody>${R.map(r=>`<tr><th scope="row">${r[0]}</th><td>${r[1]!=null?sauHm(r[1]):'-'}</td><td>${r[2]!=null?sauLn(Math.round(r[2]/10)*10)+(c.ua=='ml'?' ml':' L'):'-'}</td>${c.vp?`<td>${r[3]!=null?sauPt(r[3]):'-'}</td>`:''}</tr>`).join('')}</tbody></table></details>`}
// Relação entre o sono e as quests do próprio usuário. Só aparece com 10 dias ou mais em cada grupo. Quests de sono ficam fora da conta, para não comparar o sono com ele mesmo.
function sauRel(){const d=sauD().d,h=hoje(),Q=S.quests.filter(q=>q.f=='d'&&q.mod!='sono'&&q.mod!='acordar').map(q=>[q,new Set(q.log)]);if(!Q.length||typeof devido!='function')return null;const A=[0,0,0],B=[0,0,0];
 for(let i=1;i<=180;i++){const ds=addD(h,-i),m=d[ds]&&sauMi(d[ds].s);if(m==null)continue;let t=0,f=0;for(const [q,l] of Q)if(l.has(ds)||devido(q,ds)){t++;if(l.has(ds))f++}if(!t)continue;const G=m>=420?A:B;G[0]++;G[1]+=t;G[2]+=f}
 return {na:A[0],nb:B[0],a:A[1]?Math.round(A[2]/A[1]*100):0,b:B[1]?Math.round(B[2]/B[1]*100):0}}
function sauFrase(){const r=sauRel();if(!r||r.na+r.nb<3)return '';if(r.na<10||r.nb<10)return '<p class="leg sau-fr0">Com mais noites anotadas, o app compara o seu sono com as suas quests.</p>';
 const dif=Math.abs(r.a-r.b)<4;return `<div class="bloco sau-fr"><p>${dif?`Dormindo 7 horas ou mais, você concluiu <b>${r.a}%</b> das quests; dormindo menos, <b>${r.b}%</b>. Quase não mudou.`:`Nos dias em que você dormiu 7 horas ou mais, concluiu <b>${r.a}%</b> das quests; nos outros, <b>${r.b}%</b>.`}</p><small>É uma relação em ${r.na+r.nb} dias seus, não uma prova de causa.</small></div>`}

/* ---- Cartão da tela Hoje e resumo ---- */
function sauCard(){if(typeof COF=='undefined'||!COF.pronto||COF.trancado)return '';SAU.v=SAU.em='';const o=sauNorm(),x=o.d[hoje()]||{},a=x.a||0,m=sauC().ma,s=sauMi(x.s),p=Math.min(100,Math.round(a/m*100));
 return `<section class="bloco sau sau-card l-saude"><button class="sau-ab1" onclick="SAU.dia=null;navGo('h')" aria-label="Abrir Corpo"><span><span class="num p">${sauLn(a)}</span> <small>de ${sauLt(m)} de água</small></span><span class="trilho"><i style="width:${p}%"></i></span><small>${s!=null?'Dormiu '+sauHm(s)+(x.s.q?', noite '+SAU_Q[x.s.q].toLowerCase():''):'Sono de hoje ainda não anotado'}</small></button><button class="ghost" onclick="sauAgua(300,hoje())" aria-label="Somar 300 ml de água">+300 ml</button></section>`}
// Resumo para outras telas e para o Engineer. Não leva o peso, que é o dado mais íntimo.
function sauResumo(){if(typeof COF=='undefined'||!COF.pronto||COF.trancado)return null;const o=sauNorm(),h=hoje(),x=o.d[h]||{},L=sauDias(7),m=sauMed(L,y=>sauMi(y.s)),a=sauMed(L,y=>y.a);
 return {dia:h,agua:x.a||0,metaAgua:sauC().ma,sono:sauMi(x.s),qualidade:(x.s&&x.s.q)||null,energia:x.e||null,feito:sauN1(x),sono7:m==null?null:Math.round(m),agua7:a==null?null:Math.round(a)}}

/* ---- Ajustes ---- */
const sauSg=(k,v,L)=>`<div class="sau-sg" role="group">${L.map(l=>`<button class="${v==l[0]?'on':''}" aria-pressed="${v==l[0]}" onclick="sauSet('${k}','${l[0]}')">${l[1]}</button>`).join('')}</div>`;
function sauSet(k,v){const c=sauD().cfg;if(k=='ua')c.ua=v=='ml'?'ml':'l';if(k=='up')c.up=v=='lb'?'lb':'kg';if(k=='um')c.um=v=='pol'?'pol':'cm';if(k=='vp')c.vp=v?1:0;SAU.r={};cofSalva('sau');render()}
function sauVm(k,on){if(!SAU_M[k])return;const L=sauC().vm;sauD().cfg.vm=Object.keys(SAU_M).filter(x=>x==k?on:L.includes(x));cofSalva('sau');render()}
function sauCfg(){if(typeof COF=='undefined'||!COF.pronto||COF.trancado)return cofTela();sauNorm();const c=sauC(),mp=c.mp&&!sauRapido()?c.mp:null;
 return `<div class="sau l-saude sau-cf"><section class="sec"><h2>Água</h2><div class="reg"><div><b>Meta por dia</b><small>${sauLt(c.ma)}</small></div><div class="sau-pas"><button class="icb" aria-label="Diminuir a meta de água" onclick="sauMetaA(-250)">${SAU_IC.menos}</button><button class="icb" aria-label="Aumentar a meta de água" onclick="sauMetaA(250)">${SAU_IC.mais}</button></div></div><div class="reg"><div><b>Mostrar em</b></div>${sauSg('ua',c.ua,[['l','litros'],['ml','ml']])}</div><p class="leg">${SAU_AV}</p></section>
 <section class="sec"><h2>Peso</h2><label class="reg"><div><b>Mostrar o peso</b><small>Desligado, ele some da tela e os registros continuam guardados</small></div><input type="checkbox" ${c.vp?'checked':''} onchange="sauSet('vp',this.checked)"></label>${c.vp?`<div class="reg"><div><b>Unidade</b></div>${sauSg('up',c.up,[['kg','kg'],['lb','lb']])}</div><div class="reg"><div><b>Meta de peso</b><small>${mp?sauPt(mp.g)+' até '+sauDc(mp.ate)+' de '+mp.ate.slice(0,4):'Opcional, para maiores de 18 anos'}</small></div><button class="ghost sau-ab" onclick="${mp?'sauMpTira()':'sauMp()'}">${mp?'Remover':'Definir'}</button></div>`:''}</section>
 <section class="sec"><h2>Medidas</h2>${Object.keys(SAU_M).map(k=>`<label class="reg"><div><b>${SAU_M[k][0]}</b></div><input type="checkbox" ${c.vm.includes(k)?'checked':''} onchange="sauVm('${k}',this.checked)"></label>`).join('')}${c.vm.some(k=>k!='r')?`<div class="reg"><div><b>Mostrar em</b></div>${sauSg('um',c.um,[['cm','cm'],['pol','polegadas']])}</div>`:''}</section>
 <section class="sec"><h2>Seus dados</h2><p class="leg">Ficam guardados no cofre criptografado do app.</p><button class="ghost sau-ap" onclick="sauApPede()">Apagar meus dados de saúde</button></section></div>`}
function sauApPede(){modal('Apagar seus dados de saúde?','<p class="sau-p1">Água, sono, energia, peso, medidas e ajustes desta área serão apagados de vez. Não dá para desfazer.</p><p class="mute">Suas quests, XP e ouro continuam como estão.</p>','<button class="ghost" onclick="fechaMod()">Cancelar</button><button class="btn" style="background:var(--bad);color:#1a0400" onclick="sauApaga()">Apagar</button>')}
function sauApaga(){const o=cofDados('sau');for(const k of Object.keys(o))delete o[k];sauD();SAU.dia=null;SAU.r={};SAU.em='';SAU.v='';cofSalva('sau');fechaMod();toast('Dados de saúde apagados')}

/* ---- Meta de peso: só para adultos, devagar e nunca abaixo do seguro ---- */
function sauMp(){if(sauRapido())return modal('Agora não é uma boa hora','<p class="sau-p1">Seu peso mudou rápido nas últimas semanas. Antes de definir uma meta, converse com um médico ou nutricionista.</p>','<button class="btn" onclick="fechaMod()">Entendi</button>');
 if(!sauD().cfg.ad)return modal('Você tem 18 anos ou mais?','<p class="sau-p1">A meta de peso é só para adultos. O corpo de quem ainda está crescendo não deve seguir meta de aplicativo.</p>','<button class="ghost" onclick="sauMenor()">Ainda não</button><button class="btn" onclick="sauMaior()">Tenho 18 ou mais</button>');sauMpForm()}
function sauMenor(){modal('Tudo bem','<p class="sau-p1">A meta de peso fica desligada. Água, sono e energia continuam funcionando.</p><p class="mute">Se o peso preocupa você, converse com alguém de confiança ou com um profissional de saúde.</p>','<button class="btn" onclick="fechaMod()">Entendi</button>')}
function sauMaior(){sauD().cfg.ad=1;cofSalva('sau');sauMpForm()}
function sauUltP(){const d=sauD().d,h=hoje();for(let i=0;i<60;i++){const x=d[addD(h,-i)];if(x&&x.p)return x.p}return null}
function sauMpForm(){const c=sauC(),p=sauUltP(),i=(id,l,v,m)=>`<label class="f"><span>${l}</span><input id="${id}" inputmode="${m||'decimal'}" autocomplete="off" maxlength="6" value="${v||''}"></label>`;
 modal('Meta de peso',`<p class="mute sau-p1">Grávidas, pessoas em tratamento ou que já tiveram transtorno alimentar devem definir isso com um profissional, não aqui.</p><div class="f2">${i('sauMa','Altura (cm)',c.alt,'numeric')}${i('sauMh','Peso de hoje ('+c.up+')',p?sauNu(sauPv(p),1):'')}${i('sauMm','Peso que você quer ('+c.up+')','')}${i('sauMs','Em quantas semanas','','numeric')}</div><p class="sau-er" id="sauMr" role="alert" hidden></p>`,'<button class="ghost" onclick="fechaMod()">Cancelar</button><button class="btn" onclick="sauMpOk()">Salvar meta</button>')}
// Devolve o texto da recusa, ou '' quando a meta é aceitável. alt em cm, atual e meta em gramas.
function sauMpVe(alt,at,mt,sem){if(!(alt>=130&&alt<=230))return 'Confira a altura. Use centímetros, como 170.';if(!(at>=25000&&at<=350000))return 'Confira o peso de hoje.';if(!(mt>=25000&&mt<=350000))return 'Confira o peso que você quer.';if(!(Number.isInteger(sem)&&sem>=1&&sem<=104))return 'Escolha de 1 a 104 semanas.';
 if(mt/1000/Math.pow(alt/100,2)<18.5)return 'O app não aceita essa meta, porque ela fica abaixo do que é considerado seguro para a sua altura. Um médico ou nutricionista pode ajudar você a escolher um caminho melhor.';
 const d=Math.abs(at-mt);if(d>sem*500)return 'Esse ritmo é rápido demais. O app aceita até meio quilo por semana, então essa mudança pede pelo menos '+Math.ceil(d/500)+' semanas.';return ''}
function sauMpOk(){const c=sauC(),w=sauD().cfg,v=id=>{const e=document.getElementById(id);return sauLer(e&&e.value)},g=n=>Math.round(c.up=='lb'?n*SAU_LB:n*1000),alt=v('sauMa'),at=g(v('sauMh')),mt=g(v('sauMm')),sem=v('sauMs'),e=sauMpVe(alt,at,mt,sem);if(e)return sauErro('sauMr',e);if(!c.ad)return;
 w.alt=Math.round(alt);w.mp={g:mt,de:hoje(),ate:addD(hoje(),sem*7)};cofSalva('sau');fechaMod();toast('Meta de peso salva')}
function sauMpTira(){delete sauD().cfg.mp;cofSalva('sau');render();toast('Meta de peso removida')}
