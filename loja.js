/* G-Line v43 · Loja de estilo: só itens visuais, comprados com ouro.
   6 coleções com 5 peças cada: moldura (mold), efeito de perfil (efe), placa de nome (pla), capa (cap) e linha do dia (lin).
   O que a pessoa tem fica em S.est.tem {id: data} e o que está usando em S.est.usa {tipo: id}. As imagens ficam em arte/. */
const LJC={
 mare:{n:'Maré',d:'Ondas calmas em noite de lua',c:'#79bfd1',e:'#2b6680',f:'#0d1d27',rk:0,m:1,p:['Respingo','Bolhas','Água funda','Lua cheia','Ondulação']},
 florada:{n:'Florada',d:'Um galho que resolveu abrir',c:'#e2a3b4',e:'#7d9a76',f:'#241a20',rk:0,m:1,p:['Ramo em flor','Pétalas ao vento','Galho baixo','Fim de tarde','Broto']},
 trem:{n:'Último trem',d:'A cidade dormindo pela janela',c:'#e0b657',e:'#4d5f86',f:'#121622',rk:1,m:1.15,p:['Volta completa','Janelas acesas','Plataforma','Cidade à noite','Trilhos']},
 brasa:{n:'Brasa',d:'O que sobra quando o fogo baixa',c:'#ec8a4a',e:'#a83c26',f:'#1f100c',rk:2,m:1.3,p:['Carvão em brasa','Fagulhas','Cinza quente','Rio de lava','Pavio']},
 temporal:{n:'Temporal',d:'Chuva grossa e cheiro de terra',c:'#9db4cf',e:'#f0dc8c',f:'#141a22',rk:3,m:1.5,p:['Nuvem carregada','Chuva','Vidraça','Chuva no vidro','Relâmpago']},
 orbita:{n:'Órbita',d:'Longe, em silêncio e girando',c:'#b3a4dc',e:'#e6dcc2',f:'#13101f',rk:4,m:1.8,p:['Anel de gelo','Estrelas cadentes','Poeira cósmica','Planeta gigante','Constelação']}};
const LJT={mold:['Moldura','Molduras',400,'Em volta da sua foto'],efe:['Efeito de perfil','Efeitos',550,'Passa por cima do seu perfil'],pla:['Placa de nome','Placas',250,'Atrás do seu nome, no Hoje e no Perfil'],cap:['Capa','Capas',300,'No topo do seu perfil'],lin:['Linha do dia','Linhas',200,'Muda o traço das quests feitas no Hoje']};
const LJK=Object.keys(LJT);
const LJI=Object.keys(LJC).flatMap(c=>LJK.map((k,i)=>({id:k+'-'+c,k,col:c,t:LJC[c].p[i],cost:Math.round(LJT[k][2]*LJC[c].m/10)*10,rk:LJC[c].rk,rq:0,lim:0,disc:5,wr:{}})));
const ljI=id=>LJI.find(i=>i.id===id);
const ljEst=()=>{if(!S.est||typeof S.est!='object')S.est={tem:{},usa:{}};if(!S.est.tem)S.est.tem={};if(!S.est.usa)S.est.usa={};return S.est};
const ljTem=id=>!!ljEst().tem[id];
/* Coleção em uso naquele tipo de peça ('' se nenhuma) */
const ljUsa=k=>{const e=ljEst(),i=ljI(e.usa[k]);return i&&i.k==k&&e.tem[i.id]?i.col:''};
const ljObjs=()=>S.wish.map(ljI).filter(i=>i&&!ljTem(i.id));

/* ---------- Imagens ----------
   Cenas 3D próprias, renderizadas para o G-Line e guardadas em arte/. O movimento é feito aqui, por cima delas. */
const ljSvg=(()=>{let LJU=0;
const ljR=s=>()=>((s=(s*16807)%2147483647)-1)/2147483646,n1=v=>+v.toFixed(1);
const an=(c,t,d)=>`class="${c}" style="--t:${t}s;--d:-${n1(d)}s"`;
const im=(n,x,y,w,h,e='')=>`<image href="arte/${n}.webp" x="${x}" y="${y}" width="${w}" height="${h}" ${e}/>`;
const aro=(n,e='',m=60)=>im('mold-'+n,-m,-m,m*2,m*2,e);
const gota=(id,L)=>`<defs><radialGradient id="${id}">${L.map(p=>`<stop offset="${p[0]}" stop-color="${p[1]}" stop-opacity="${p[2]}"/>`).join('')}</radialGradient></defs>`;
const cena=(k,c)=>im(k+'-'+c,0,0,LJW[k][0],LJW[k][1],'preserveAspectRatio="none"');
const LJW={cap:[400,100],pla:[320,64]};
const LJD={
mold:{
 mare:()=>`<g ${an('cz-gira',90,0)}>${aro('mare')}</g>`,
 florada:()=>`<g ${an('cz-bal',7,2)}>${aro('florada','',63.5)}</g>`,
 trem:()=>`${aro('trem')}<g ${an('cz-gira',22,2.3)}>${[0,-22,-44].map(a=>`<g transform="rotate(${a})">${im('peca-vagao',-9.6,-58.6,19.2,8.8)}</g>`).join('')}</g>`,
 brasa:()=>{const R=ljR(11),u='m'+(++LJU);return `${gota(u,[[0,'#fff1cf',1],[.3,'#ffa94d',.9],[1,'#ff5a1f',0]])}<g ${an('cz-pulsa',2.6,.6)}>${aro('brasa-luz')}</g>${aro('brasa')}<g ${an('cz-pulsa',1.9,1.2)} opacity=".6">${aro('brasa-luz')}</g>${Array.from({length:11},()=>{const a=(200+R()*140)*Math.PI/180,r=50+R()*8;return `<circle cx="${n1(r*Math.cos(a))}" cy="${n1(r*Math.sin(a))}" r="${n1(1+R()*1.1)}" fill="url(#${u})" ${an('cz-sobe',2.4+R()*2,R()*4)}/>`}).join('')}`},
 temporal:()=>`${aro('temporal')}<g ${an('cz-raio',6,1)}>${aro('temporal-luz')}</g>`,
 orbita:()=>`<g ${an('cz-gira',140,0)}>${aro('orbita')}</g><g ${an('cz-gira',30,3)}><g transform="rotate(-42) translate(0 -49)"><g transform="rotate(42)">${im('peca-planeta',-15,-7.5,30,15)}</g></g></g>`},
/* Efeitos: 400 x 340, por cima do perfil. Leves, para não atrapalhar a leitura */
efe:{
 mare:()=>{const R=ljR(21);return Array.from({length:19},()=>{const r=n1(7+R()*R()*28),x=n1(R()*400),y=n1(60+R()*260);return `<g ${an('cz-bolha',7+R()*5,R()*12)}>${im('peca-bolha',n1(x-r/2),n1(y-r/2),r,r)}</g>`}).join('')},
 florada:()=>{const R=ljR(33);return Array.from({length:19},(_,i)=>{const s=n1(9+R()*13),x=n1(R()*420-10),y=n1(R()*320);return `<g ${an('cz-petala',8+R()*6,R()*14)}><g transform="translate(${x} ${y}) rotate(${n1(R()*360)})">${im('peca-petala'+i%4,-s/2,-s/2,s,s)}</g></g>`}).join('')},
 trem:()=>{const R=ljR(9),u='b'+(++LJU),c=[['#ffb457','q'],['#ffd9a0','w'],['#7f9be0','a']];return `${c.map(k=>gota(u+k[1],[[0,k[0],.30],[.8,k[0],.38],[.93,k[0],.62],[1,k[0],0]])).join('')}${Array.from({length:22},(_,i)=>`<circle cx="${n1(R()*400)}" cy="${n1(10+R()*300)}" r="${n1(5+R()*R()*24)}" fill="url(#${u+c[i%5==4?2:i%2][1]})" fill-opacity="${n1(.35+R()*.45)}" ${an('cz-passa',7+R()*9,R()*14)}/>`).join('')}`},
 brasa:()=>{const R=ljR(13),u='f'+(++LJU);return `${gota(u,[[0,'#fff4d6',1],[.22,'#ffb259',1],[.5,'#ff6a22',.45],[1,'#ff4a10',0]])}${Array.from({length:34},()=>`<circle cx="${n1(R()*400)}" cy="${n1(40+R()*300)}" r="${n1(2.2+R()*R()*6.5)}" fill="url(#${u})" ${an('cz-fag',4+R()*4,R()*8)}/>`).join('')}`},
 temporal:()=>{const R=ljR(17),u='c'+(++LJU);return `<defs><linearGradient id="${u}" x1="1" y1="0" x2="0" y2="1"><stop stop-color="#dfeaf7" stop-opacity="0"/><stop offset=".8" stop-color="#dfeaf7" stop-opacity=".75"/><stop offset="1" stop-color="#fff" stop-opacity=".95"/></linearGradient></defs>${Array.from({length:50},()=>{const l=16+R()*30,x=R()*430,y=R()*320,w=.5+R()*.9;return `<path d="M${n1(x)} ${n1(y)}l${n1(-l*.16-w)} ${n1(l)}h${n1(w*1.3)}Z" fill="url(#${u})" fill-opacity="${n1(.3+R()*.6)}" ${an('cz-agua',.7+R()*.6,R()*2)}/>`}).join('')}`},
 orbita:()=>{const R=ljR(29),u='e'+(++LJU);return `<defs><linearGradient id="${u}" x1="1" y1="0" x2="0" y2="1"><stop stop-color="#b3a4dc" stop-opacity="0"/><stop offset="1" stop-color="#fff"/></linearGradient></defs>${gota(u+'s',[[0,'#fff',1],[.25,'#efe8ff',.9],[.55,'#b9a8ee',.25],[1,'#b9a8ee',0]])}${Array.from({length:32},()=>`<circle cx="${n1(R()*400)}" cy="${n1(R()*330)}" r="${n1(1.4+R()*R()*3.4)}" fill="url(#${u}s)" ${an('cz-pisca',2.5+R()*3,R()*5)}/>`).join('')}${[[330,30,0],[210,70,2.4],[380,150,4.4]].map(p=>`<g ${an('cz-cadente',7,p[2])}><path d="M${p[0]} ${p[1]}l-70 43.4l1 1.2Z" fill="url(#${u})"/><circle cx="${p[0]-70}" cy="${p[1]+44}" r="3.400" fill="url(#${u}s)"/></g>`).join('')}`}},
pla:{},cap:{}};
['mare','florada','trem','brasa','temporal','orbita'].forEach(c=>{LJD.pla[c]=()=>cena('pla',c);LJD.cap[c]=()=>cena('cap',c)});
const LJV={mold:'-60 -60 120 120',efe:'0 0 400 340',pla:'0 0 320 64',cap:'0 0 400 100'};
return (k,c)=>c&&LJD[k]&&LJD[k][c]?`<svg class="cz cz-${k}" viewBox="${LJV[k]}" preserveAspectRatio="${k=='pla'||k=='cap'?'xMaxYMid':'xMidYMid'} slice" aria-hidden="true">${LJD[k][c]()}</svg>`:''})();
/* Foto com moldura: a moldura passa um pouco da borda da foto */
const ljFoto=(z,c)=>`<span class="cz-av" style="width:${z}px;height:${z}px">${tlFoto(z)}${ljSvg('mold',c)}</span>`;
const ljPla=c=>c?` cz-comp" style="background-color:${LJC[c].f}`:'';
/* Trecho da linha do dia com o estilo escolhido */
const ljTrecho=c=>`<div class="cz-tre" ${c?`data-ln="${c}"`:''}><ol class="linha dia" aria-hidden="true">${['Arrumar a cama','Beber água','Ler 10 páginas'].map((t,i)=>`<li class="est l-estudo${i<2?' ok':''}"><span class="no"><i>${CHK}</i></span><b>${t}</b></li>`).join('')}</ol></div>`;

/* ---------- Tela ---------- */
let LJF='col';
function ljFil(k){LJF=k;render();const b=document.querySelector('.lj-filtro .on'),p=b&&b.parentNode;if(p)p.scrollLeft=b.offsetLeft-p.offsetLeft-(p.clientWidth-b.offsetWidth)/2}
const ljPr=i=>price(i,ri(S.lvl)),ljBlq=i=>ri(S.lvl)<i.rk;
const ljFalta=c=>LJI.filter(i=>i.col==c&&!ljTem(i.id)),ljConj=c=>Math.round(ljFalta(c).reduce((a,i)=>a+ljPr(i),0)*.8);
function ljEsta(i){return ljUsa(i.k)==i.col?'<span class="lj-on">Em uso</span>':ljTem(i.id)?'<span>Você tem</span>':ljBlq(i)?`<span>Rank ${RK[i.rk]}</span>`:`<span class="lj-preco${S.gold<ljPr(i)?' nao':''}">${tlN(ljPr(i))}</span>`}
function ljMostra(i){const c=i.col;return i.k=='mold'?ljFoto(64,c):i.k=='pla'?`<span class="cz-pn${ljPla(c)}">${ljSvg('pla',c)}<b>${esc(S.name)}</b></span>`:i.k=='lin'?`<span class="cz-lp" data-ln="${c}"><i></i><i></i></span>`:ljSvg(i.k,c)}
function ljCard(i){return `<button class="lj-card${ljTem(i.id)?' tem':''}" onclick="ljVer('${i.id}')" aria-label="${LJT[i.k][0]} ${i.t}, coleção ${LJC[i.col].n}"><span class="lj-cena cz-${i.k}c" style="background:${i.k=='lin'?'var(--sup)':LJC[i.col].f}">${ljMostra(i)}</span><b>${i.t}</b><span class="row"><small>${LJF=='meu'?LJT[i.k][0]:LJC[i.col].n}</small>${ljEsta(i)}</span></button>`}
function ljColCard(c){const C=LJC[c],n=5-ljFalta(c).length,b=ri(S.lvl)<C.rk;return `<button class="lj-col" onclick="ljColVer('${c}')"><span class="lj-capa">${ljSvg('cap',c)}<span class="lj-mi">${ljFoto(52,c)}</span></span><span class="row"><span class="t"><b>${C.n}</b><small>${C.d}</small></span><small class="lj-q">${n==5?'Completa':n?n+' de 5':b?'Rank '+RK[C.rk]:'5 peças'}</small></span></button>`}
function loja(){const F=[['col','Coleções'],['meu','Minhas'],...LJK.map(k=>[k,LJT[k][1]])],ob=ljObjs()[0],op=ob?ljPr(ob):0,L=LJF=='meu'?LJI.filter(i=>ljTem(i.id)):LJI.filter(i=>i.k==LJF),us=LJK.filter(ljUsa).length;
 return `<section class="lj-saldo"><span class="leg">Seu ouro</span><div class="num g lj-ouro">${tlN(S.gold)}</div>${ob?`<button class="lj-ob" onclick="ljVer('${ob.id}')">${ljBlq(ob)?'':`<span class="trilho viva"><i style="width:${S.gold>0?Math.max(2,Math.min(100,S.gold/Math.max(1,op)*100)):0}%"></i></span>`}<small>${ljBlq(ob)?`<b>${ob.t}</b> libera no rank ${RK[ob.rk]}`:S.gold>=op?`Já dá para comprar <b>${ob.t}</b>`:`Faltam <b>${tlN(op-S.gold)}</b> para ${ob.t}`}</small></button>`:'<p class="leg lj-expl">Complete quests, junte ouro e deixe o app com a sua cara.</p>'}</section>
 ${mochila()}${gameOn()&&(S.gs>=1||S.ses.on)?gCard():''}
 <div class="seg lj-filtro" role="group" aria-label="Escolher o que ver">${F.map(f=>`<button class="${LJF==f[0]?'on':''}" aria-pressed="${LJF==f[0]}" onclick="ljFil('${f[0]}')">${f[1]}</button>`).join('')}</div>
 ${LJF=='col'?`<div class="lj-cols">${Object.keys(LJC).map(ljColCard).join('')}</div>`:`<p class="leg">${LJF=='meu'?(L.length?us?`Usando ${us} de 5. Toque numa peça para usar ou tirar.`:'Toque numa peça para usar.':''):LJT[LJF][3]+'.'}</p>${L.length?`<div class="lj-gr g-${LJF}">${L.map(ljCard).join('')}</div>`:'<div class="vazio">Você ainda não tem nenhuma peça. Veja as coleções e experimente antes de comprar.<br><button class="ghost" onclick="LJF=\'col\';render()">Ver coleções</button></div>'}`}`}
/* Seu perfil em miniatura, com as peças que usa mais as que está experimentando */
function ljProva(x,so){const u=k=>x[k]||ljUsa(k),p=u('pla'),c=u('cap'),bi=tlImg(S.bannerImg);
 return `<div class="lj-prova">${so=='lin'?ljTrecho(x.lin):`<div class="lj-pc">${c?ljSvg('cap',c):bi?`<img src="${bi}" alt="">`:''}</div><div class="lj-pp">${ljFoto(68,u('mold'))}<div class="cz-pn${ljPla(p)}">${ljSvg('pla',p)}<b>${esc(S.name)}</b><small>${esc(title())}</small></div></div>${ljSvg('efe',u('efe'))}`}</div>`}
const ljFolha=(t,b,f)=>{MOD=folhaHtml(t,b,f,1);render();if(typeof bkMarca=='function')bkMarca()};
function ljVer(id){const i=ljI(id);if(!i)return;const p=ljPr(i),tem=ljTem(id),on=ljUsa(i.k)==i.col,b=ljBlq(i),ob=S.wish.includes(id),k=ri(S.lvl);
 ljFolha(i.t,`${ljProva({[i.k]:i.col},i.k)}<p class="lj-sobre"><b>${LJT[i.k][0]}</b>, coleção ${LJC[i.col].n}. ${LJT[i.k][3]}.</p>${tem?'':`<dl class="tl-dados"><div><dt>Preço</dt><dd class="tl-ouro">${tlN(p)} de ouro</dd></div>${b?`<div><dt>Libera no rank</dt><dd>${RK[i.rk]}</dd></div>`:S.gold<p?`<div><dt>Faltam</dt><dd>${tlN(p-S.gold)}</dd></div>`:`<div><dt>Você fica com</dt><dd>${tlN(S.gold-p)}</dd></div>`}${k<5&&!b?`<div><dt>No rank ${RK[k+1]}</dt><dd>${tlN(price(i,k+1))}</dd></div>`:''}</dl>`}`,
 tem?`<button class="${on?'ghost':'btn'}" onclick="ljPoe('${id}')">${on?'Parar de usar':'Usar'}</button>`:b||S.gold<p?`<button class="${ob?'ghost':'btn'}" onclick="ljObj('${id}')">${ob?'Tirar do objetivo':'Marcar como objetivo'}</button>`:`<button class="btn" onclick="ljPaga('${id}')">Comprar e usar</button>`)}
function ljColVer(c){const C=LJC[c];if(!C)return;const F=ljFalta(c),p=ljConj(c),b=ri(S.lvl)<C.rk,x=Object.fromEntries(LJK.map(k=>[k,c])),us=LJK.every(k=>ljUsa(k)==c);
 ljFolha(C.n,`${ljProva(x)}<div class="lj-pecas">${LJI.filter(i=>i.col==c).map(i=>`<button onclick="ljVer('${i.id}')"><span class="t"><b>${i.t}</b><small>${LJT[i.k][0]}</small></span>${ljEsta(i)}${tlI.vai}</button>`).join('')}</div>${F.length>1?`<p class="leg">${F.length==5?'A coleção inteira':'As '+F.length+' que faltam'} de uma vez: <b class="tl-ouro">${tlN(p)}</b> de ouro, 20% a menos.</p>`:''}${b?`<p class="leg">Esta coleção libera no rank ${RK[C.rk]}.</p>`:''}`,
 !F.length?(us?`<button class="ghost" onclick="ljTudo('${c}',0)">Parar de usar tudo</button>`:`<button class="btn" onclick="ljTudo('${c}',1)">Usar tudo</button>`):F.length>1&&!b?`<button class="btn" ${S.gold<p?'disabled':''} onclick="ljPagaCol('${c}')">${S.gold<p?'Faltam '+tlN(p-S.gold)+' para a coleção':'Comprar a coleção'}</button>`:'')}
function ljPoe(id){const i=ljI(id);if(!i||!ljTem(id))return;const e=ljEst(),on=e.usa[i.k]==id;if(on)delete e.usa[i.k];else e.usa[i.k]=id;MOD='';save();render();toast(on?i.t+' guardada':i.t+' em uso')}
function ljTudo(c,on){const e=ljEst();if(!LJC[c])return;LJK.forEach(k=>{const id=k+'-'+c;if(on&&e.tem[id])e.usa[k]=id;else if(!on&&e.usa[k]==id)delete e.usa[k]});MOD='';save();render();toast(on?'Coleção '+LJC[c].n+' em uso':'Coleção guardada')}
function ljDa(i,g){const e=ljEst();S.gold-=g;led('buy','Compra: '+i.t,0,-g,{item:i.id});e.tem[i.id]=hoje();e.usa[i.k]=i.id;S.wish=S.wish.filter(w=>w!=i.id)}
function ljPaga(id){const i=ljI(id);if(!i)return;const p=ljPr(i);if(ljTem(id)||ljBlq(i)||S.gold<p){MOD='';return render()}
 ljDa(i,p);save();ljFeito(i.t,{[i.k]:i.col},i.k)}
function ljPagaCol(c){const F=ljFalta(c),p=ljConj(c);if(!LJC[c]||F.length<2||ri(S.lvl)<LJC[c].rk||S.gold<p){MOD='';return render()}
 let r=p;F.forEach((i,n)=>{const g=n==F.length-1?r:Math.min(r,Math.round(ljPr(i)*.8));r-=g;ljDa(i,g)});LJK.forEach(k=>{S.est.usa[k]=k+'-'+c});save();ljFeito('Coleção '+LJC[c].n,Object.fromEntries(LJK.map(k=>[k,c])))}
function ljFeito(t,x,k){ljFolha(t,`${ljProva(x,k)}<p>É sua e já está em uso. Você ficou com <b class="tl-ouro">${tlN(S.gold)}</b> de ouro.</p>`,`<button class="ghost" onclick="fechaMod()">Continuar na loja</button><button class="btn" onclick="MOD='';navGo('${k=='lin'?'p':'u'}')">${k=='lin'?'Ver no Hoje':'Ver no perfil'}</button>`)}
function ljObj(id){const ob=S.wish.includes(id);S.wish=S.wish.filter(x=>x!=id);if(!ob)S.wish.unshift(id);MOD='';save();render();toast(ob?'Objetivo removido':'Objetivo marcado no topo da loja')}
