// G-Line · finanças
// Tudo mora em cofDados('fin'), que o cofre criptografa. Valores em centavos inteiros, datas 'AAAA-MM-DD' na hora local.
// Lançamento: {id, d:data, v:centavos, t:texto, c:categoria, k:'g' gasto | 'r' entrada | 't' guardado, o:origem, m:meio, pa:[i,n], cf+cm:conta fixa e mês, en+cm:entrada prevista e mês, ob:objetivo, h:marca do extrato, nf:1 fora do orçamento}
const FIN={m:'',f:'',q:'',nl:30,re:null,nv:null,rv:null,ed:null,cx:null,obx:null,pend:'',n:0,ini:null,voz:null,od:null,ol:null,sw:'',sn:0};
const FIN_TETO=40;/* XP máximo por dia vindo das finanças */
const finMapa=o=>Object.assign(Object.create(null),o);
const FIN_C=finMapa({mer:'Mercado',com:'Comer fora',tra:'Transporte',mor:'Moradia',con:'Contas da casa',sau:'Saúde',cmp:'Compras',laz:'Lazer',ass:'Assinaturas',est:'Estudo',pet:'Pets',div:'Dívidas',out:'Outros'});
const FIN_E=finMapa({sal:'Salário',com:'Comissão e bônus',val:'Vale alimentação',vtr:'Vale transporte',fer:'Férias',dec:'13º salário',ext:'Renda extra',ben:'Benefício ou pensão',alu:'Aluguel recebido',ren:'Rendimentos',pre:'Presente ou ajuda',dev:'Devolução',our:'Outra entrada'});
const FIN_M=finMapa({c:'crédito',d:'débito',p:'Pix',n:'dinheiro',b:'boleto'});
const FIN_MES=['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];
const FIN_SEM=['domingo','segunda','terça','quarta','quinta','sexta','sábado'];
const finSv=(p,t)=>`<svg width="${t||24}" height="${t||24}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const FIN_I={x:finSv('<path d="M6 6l12 12M18 6L6 18"/>'),e:finSv('<path d="M15 5l-7 7 7 7"/>'),d:finSv('<path d="M9 5l7 7-7 7"/>'),olho:finSv('<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>'),olhof:finSv('<path d="M4 4l16 16M9.6 5.8A9.6 9.6 0 0 1 12 5.5c6 0 9.5 6.5 9.5 6.5a17 17 0 0 1-3 3.7M6.2 7.6A16.500 16.500 0 0 0 2.500 12S6 18.500 12 18.500a9.300 9.300 0 0 0 4-.9M10 10a3 3 0 0 0 4 4"/>'),cfg:finSv('<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>'),mic:finSv('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.500 11.500a6.500 6.500 0 0 0 13 0M12 18v3"/>'),cola:finSv('<rect x="5" y="5" width="14" height="16" rx="2"/><path d="M9 5V3h6v2M9 11h6M9 15h4"/>',22),arq:finSv('<path d="M12 4v11M8 11l4 4 4-4M5 20h14"/>',22),mais:finSv('<path d="M12 5v14M5 12h14"/>'),ok:finSv('<path d="M5 13l4 4L19 7" stroke-width="3.600"/>')};

/* ---------- Ajudantes ---------- */
const finP2=n=>String(n).padStart(2,'0');
const finSA=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const finId=()=>'f'+Date.now().toString(36)+(FIN.n++).toString(36)+Math.random().toString(36).slice(2,6);
const finOkId=x=>/^[\w-]{1,40}$/.test(String(x||''));
/* Só um id bem formado entra num onclick */
const finJ=x=>finOkId(x)?x:'';
const finFim=m=>new Date(+m.slice(0,4),+m.slice(5,7),0).getDate();
const finMesN=(m,n)=>{const x=new Date(+m.slice(0,4),+m.slice(5,7)-1+n,1);return x.getFullYear()+'-'+finP2(x.getMonth()+1)};
const finDia=(m,d)=>m+'-'+finP2(Math.min(d,finFim(m)));
const finNm=(m,cur)=>{const n=FIN_MES[+m.slice(5,7)-1];return m.slice(0,4)==(cur||hoje()).slice(0,4)?n:n+' de '+m.slice(0,4)};
function finDv(s){if(!/^\d{4}-\d{2}-\d{2}$/.test(s))return false;const a=s.split('-').map(Number);if(a[0]<1990||a[0]>2100)return false;const x=new Date(a[0],a[1]-1,a[2]);return x.getMonth()==a[1]-1&&x.getDate()==a[2]}
const finNu=(c,z)=>{let a=Math.abs(Math.round(c));if(z)a=Math.round(a/100)*100;const i=String(Math.floor(a/100)).replace(/\B(?=(\d{3})+$)/g,'.');return z?i:i+','+finP2(a%100)};
const finOc=()=>!!cofDados('fin').oc;
const finR=(c,z)=>'R$\u00a0'+(finOc()?'•••':finNu(c,z));
const finRs=(c,k)=>(k=='r'?'+\u00a0':k=='t'?(c<0?'+\u00a0':'−\u00a0'):'−\u00a0')+finR(c);
function finDiaTxt(d,h){h=h||hoje();const x=parse(d);if(d==h)return 'Hoje';if(d==addD(h,-1))return 'Ontem';const b=x.getDate()+' de '+FIN_MES[x.getMonth()].toLowerCase();return d.slice(0,4)==h.slice(0,4)?b:b+' de '+d.slice(0,4)}
/* Lê um valor em dinheiro, formato brasileiro ou americano. Devolve centavos (com sinal) ou null. */
function finNum(s){s=String(s==null?'':s).replace(/[\u2212\u2013]/g,'-').replace(/\u00a0/g,' ').trim();
 const neg=/^\(.*\)$/.test(s)||/-/.test(s)||/\d\s*D\s*$/i.test(s);let x=s.replace(/[^\d.,]/g,'').replace(/[.,]+$/,'');if(!/\d/.test(x))return null;
 const p=x.lastIndexOf('.'),c=x.lastIndexOf(','),q=Math.max(p,c);let i=x,f='';
 if(p>=0&&c>=0){i=x.slice(0,q);f=x.slice(q+1)}
 else if(q>=0&&x.split(x[q]).length==2&&(x.length-q-1!=3||/^0?$/.test(x.slice(0,q)))){i=x.slice(0,q);f=x.slice(q+1)}
 const v=(+i.replace(/\D/g,'')||0)*100+Math.round(+('0.'+(f.replace(/\D/g,'')||'0'))*100);
 return Number.isSafeInteger(v)&&v<=99999999999?(neg?-v:v):null}

/* ---------- Dados ---------- */
const finPode=()=>typeof COF!='undefined'&&COF.pronto&&!COF.trancado;
function finD(){const D=cofDados('fin');if(FIN.od!==D||FIN.ol!==D.l||!Array.isArray(D.l)){finArruma(D);FIN.od=D;FIN.ol=D.l}return D}
/* Completa o que falta e descarta o que veio torto de um backup ou da sincronização */
function finArruma(D){const ob=x=>x&&typeof x=='object'&&!Array.isArray(x)?x:{},ar=x=>Array.isArray(x)?x.filter(e=>e&&typeof e=='object'):[],int=x=>{x=Math.round(+x);return Number.isSafeInteger(x)?x:0},ms=x=>/^\d{4}-\d{2}$/.test(x||'');
 D.v=1;D.l=ar(D.l).filter(e=>finDv(e.d)&&int(e.v));
 D.l.forEach(e=>{if(!finOkId(e.id))e.id=finId();if(!['r','t'].includes(e.k))e.k='g';e.v=int(e.v);if(e.k!='t'&&e.v<0)e.v=-e.v;e.t=String(e.t||'').slice(0,60);if(e.k!='t'&&!(e.k=='r'?FIN_E:FIN_C)[e.c])e.c=e.k=='r'?'ext':'out';if(e.m&&!FIN_M[e.m])delete e.m;if(e.pa&&!(Array.isArray(e.pa)&&e.pa.every(Number.isInteger)))delete e.pa;['cf','ob','en'].forEach(k=>{if(e[k]&&!finOkId(e[k]))delete e[k]});if(e.cm&&!ms(e.cm))delete e.cm});
 D.cf=ar(D.cf).filter(c=>finOkId(c.id)&&int(c.v)>0);D.cf.forEach(c=>{c.v=int(c.v);c.n=String(c.n||'Conta').slice(0,40);c.dia=Math.min(31,Math.max(1,int(c.dia)||1));if(!FIN_C[c.c])c.c='con';if(c.ini&&!ms(c.ini))delete c.ini;if(c.fim&&!ms(c.fim))delete c.fim});
 D.en=ar(D.en).filter(c=>finOkId(c.id)&&int(c.v)>0);D.en.forEach(c=>{c.v=int(c.v);if(!FIN_E[c.c])c.c='our';c.n=String(c.n||FIN_E[c.c]).slice(0,40);c.dia=Math.min(c.du?15:31,Math.max(1,int(c.dia)||1));if(c.ini&&!ms(c.ini))delete c.ini;if(c.fim&&!ms(c.fim))delete c.fim;if(c.an&&!c.ini)delete c.an});if(!ms(D.om))D.om='';
 D.ob=ar(D.ob).filter(o=>finOkId(o.id)&&int(o.alvo)>0);D.ob.forEach(o=>{o.tp=o.tp=='d'?'d':'r';o.alvo=int(o.alvo);o.ini=Math.max(0,int(o.ini));o.n=String(o.n||'').slice(0,40)||(o.tp=='d'?'Dívida':'Reserva')});
 D.orc=ob(D.orc);Object.keys(D.orc).forEach(k=>{if(!ms(k)||!(int(D.orc[k])>0))delete D.orc[k];else D.orc[k]=int(D.orc[k])});
 D.lim=ob(D.lim);Object.keys(D.lim).forEach(k=>{if(!FIN_C[k]||!(int(D.lim[k])>0))delete D.lim[k];else D.lim[k]=int(D.lim[k])});
 D.rg=ob(D.rg)}
function finSalva(){cofSalva('fin')}
/* O orçamento guarda o mês em que passou a valer, para não mexer nos meses antigos */
function finOrc(D,m,A){if(D.om&&m>=D.om){const t=finEnTot(D,A||finSoma(D),m);if(t>0)return t}return finOrcFx(D,m)}
function finOrcFx(D,m){const k=Object.keys(D.orc).sort();let r=0;for(const x of k)if(x<=m||!r)r=D.orc[x];return r}
/* ---------- Entradas do mês: o que você espera receber e o que já caiu ---------- */
/* Feriados nacionais, para contar dia útil (Sexta-feira Santa sai da data da Páscoa) */
const FIN_FR={};
function finFeri(y){if(FIN_FR[y])return FIN_FR[y];const a=y%19,b=Math.floor(y/100),c=y%100,d=(19*a+b-Math.floor(b/4)-Math.floor((b-Math.floor((b+8)/25)+1)/3)+15)%30,e=(32+2*(b%4)+2*Math.floor(c/4)-d-c%4)%7,f=Math.floor((a+11*d+22*e)/451),g=d+e-7*f+114,pa=y+'-'+finP2(Math.floor(g/31))+'-'+finP2(g%31+1);
 return FIN_FR[y]=new Set(['01-01','04-21','05-01','09-07','10-12','11-02','11-15','11-20','12-25'].map(x=>y+'-'+x).concat(addD(pa,-2)))}
function finUteis(m){const F=finFeri(+m.slice(0,4)),L=[];for(let d=1,n=finFim(m);d<=n;d++){const x=m+'-'+finP2(d),w=parse(x).getDay();if(w&&w<6&&!F.has(x))L.push(x)}return L}
const finEnV=(c,m)=>c.pd?c.v*finUteis(m).length:c.v;
const finEnD=(c,m)=>{if(!c.du)return finDia(m,c.dia);const u=finUteis(m);return u[Math.min(c.dia,u.length)-1]};
const finEnAt=(D,m)=>D.en.filter(c=>(!c.ini||c.ini<=m)&&(!c.fim||c.fim>=m)&&(!c.an||c.ini.slice(5)==m.slice(5)));
/* Total que vale como orçamento: o que caiu mais o que ainda vai cair. Mês passado conta só o que caiu. */
function finEnTot(D,A,m){return(A.rc[m]||0)+(m<hoje().slice(0,7)?0:finEnAt(D,m).reduce((s,c)=>s+(c.nf||A.pe[c.id+'|'+m]?0:finEnV(c,m)),0))}
/* O dinheiro que caiu é uma entrada que já estava prevista? Mesmo nome, ou mesmo tipo com valor parecido. Olha também o mês seguinte, para o salário que cai adiantado. */
function finCasaE(D,A,r){if(r.k!='r'||!D.en.length)return null;const m0=r.d.slice(0,7),k=' '+finChave(r.t)+' ';
 for(const m of[m0,finMesN(m0,1)]){const L=finEnAt(D,m).filter(c=>!A.pe[c.id+'|'+m]&&(m==m0||finEnD(c,m)<=addD(r.d,6))),pt=(c,f)=>Math.abs(finEnV(c,m)-r.v)<=finEnV(c,m)*f,nm=L.find(c=>{const n=finChave(c.n);return n.length>2&&k.includes(' '+n+' ')&&pt(c,.4)}),tp=L.filter(c=>c.c==r.c),c=nm||(!['ext','our','dev'].includes(r.c)&&tp.length==1&&(r.c=='com'||pt(tp[0],.35))?tp[0]:tp.find(c=>finEnV(c,m)==r.v));if(c)return{c,m}}return null}
function finLigaE(D,A,r){const x=finCasaE(D,A,r);if(!x)return null;r.en=x.c.id;r.cm=x.m;r.c=x.c.c;if(x.c.nf)r.nf=1;A.pe[x.c.id+'|'+x.m]=r;return x.c}

/* Soma tudo uma única vez por desenho da tela */
function finSoma(D){const M=Object.create(null),pg=Object.create(null),ob=Object.create(null),pe=Object.create(null),rc=Object.create(null),L=D.l;
 for(let i=0;i<L.length;i++){const e=L[i],m=e.d.slice(0,7),a=M[m]||(M[m]={g:0,r:0,t:0,tu:0,u:0,fx:0,c:Object.create(null),ix:[]});a.ix.push(e);
  if(e.k=='g'){a.g+=e.v;if(!e.nf)a.u+=e.v;a.c[e.c]=(a.c[e.c]||0)+e.v;if(e.cf){a.fx+=e.v;pg[e.cf+'|'+(e.cm||m)]=e}}
  else if(e.k=='r'){a.r+=e.v;const q=e.en&&e.cm||m;if(!e.nf)rc[q]=(rc[q]||0)+e.v;if(e.en)pe[e.en+'|'+q]=e}else{a.t+=e.v;if(!e.nf){a.u+=e.v;a.tu+=e.v}}
  if(e.ob)ob[e.ob]=(ob[e.ob]||0)+e.v}
 return{M,pg,ob,pe,rc}}
const FIN_0={g:0,r:0,t:0,tu:0,u:0,fx:0,c:{},ix:[]};
function finMesR(D,A,m){const h=hoje(),mh=h.slice(0,7),a=A.M[m]||FIN_0,fim=finFim(m),st=m==mh?'a':m<mh?'p':'f',dia=st=='a'?+h.slice(8):st=='p'?fim:0,orc=finOrc(D,m,A);
 const en=finEnAt(D,m).map(c=>{const p=A.pe[c.id+'|'+m],d=finEnD(c,m);return{c,d,p,v:p?p.v:finEnV(c,m),s:p?'ok':d<h?'at':d==h?'ho':d<=addD(h,5)?'pr':'fu'}}).sort((x,y)=>x.d<y.d?-1:x.d>y.d?1:x.c.n.localeCompare(y.c.n)),cai=st=='p'?0:en.reduce((s,x)=>s+(x.p||x.c.nf?0:x.v),0);
 const ct=D.cf.filter(c=>(!c.ini||c.ini<=m)&&(!c.fim||c.fim>=m)).map(c=>{const p=A.pg[c.id+'|'+m],d=finDia(m,c.dia);return{c,d,p,s:p?'ok':d<h?'at':d==h?'ho':d<=addD(h,5)?'pr':'fu'}}).sort((x,y)=>x.d<y.d?-1:x.d>y.d?1:x.c.n.localeCompare(y.c.n));
 const prev=st=='p'?0:ct.reduce((s,x)=>s+(x.p?0:x.c.v),0),livre=orc-a.u-prev,dias=st=='a'?fim-dia+1:st=='f'?fim:0;
 return{m,a,orc,en,cai,rc:A.rc[m]||0,au:!!(D.om&&m>=D.om&&finEnTot(D,A,m)>0),ct,prev,livre,dias,dia,fim,st,pd:livre>0&&dias?Math.floor(livre/dias/100)*100||Math.floor(livre/dias):0,fxt:ct.reduce((s,x)=>s+(x.p?x.p.v:x.c.v),0)}}
/* Frase honesta sobre o ritmo do mês. Só fala em ritmo depois do dia 4, quando já há o que medir. */
function finFrase(R){if(R.st!='a'||!R.orc)return null;
 if(R.livre<0)return['r','Você passou '+finR(-R.livre,1)+' do orçamento, contando as contas que ainda vão vencer.'];
 const vo=R.orc-R.fxt-R.a.tu,vg=Math.max(0,R.a.u-R.a.fx-R.a.tu),q=vo>0?vg/vo:1,t=R.dia/R.fim;
 if(vg&&R.dia>=4&&q>t+.03){const d=Math.max(R.dia,Math.floor(vo/(vg/R.dia)));if(d<R.fim)return['b','Acima do ritmo: assim, o dinheiro livre acaba por volta do dia '+d+'. Ficando em '+finR(R.pd,1)+' por dia, chega ao fim do mês.']}
 if(vg&&R.dia<4&&q>.25)return['b','O mês mal começou e já foram '+Math.round(q*100)+'% do dinheiro do dia a dia.'];
 if(vg&&R.a.u/R.orc>t)return['o','As contas do mês pesaram, mas no dia a dia você está dentro do ritmo.'];
 return['o',vg?'Dentro do ritmo do mês.':'Nenhum gasto do dia a dia anotado ainda.']}
function finResumo(){if(!finPode())return null;const D=finD(),m=hoje().slice(0,7);const A=finSoma(D);if(!finOrc(D,m,A))return null;const R=finMesR(D,A,m),px=R.ct.find(x=>!x.p);return{gasto:R.a.u,orc:R.orc,livre:R.livre,dias:R.dias,porDia:R.pd,prox:px?{n:px.c.n,d:px.d,v:px.c.v}:null}}

/* ---------- Categoria automática ---------- */
const FIN_RX=[['com',/\b(ifood|ifd|rappi|99 ?food|uber ?eats|ze delivery)\b/],['cmp',/\b(mercado ?livre|mercadolivre|meli|shopee|shein|aliexpress|temu|magalu|magazine|amazon(?! ?prime))\b/],
['ass',/\b(netflix|spotify|prime video|amazon ?prime|disney|hbo|globoplay|youtube|deezer|apple|icloud|google (one|play|storage)|chatgpt|openai|claude|canva|office 365|xbox|game ?pass|playstation|psn|crunchyroll|paramount|assinatura|streaming)\b/],
['pet',/\b(pet ?shop|petz|cobasi|veterinari\w*|racao|banho e tosa|cachorro|gato)\b/],['mor',/\b(aluguel|condominio|iptu|imobiliaria|financiamento d[ao] (casa|ape\w*|imovel))\b/],
['con',/\b(luz|energia|copel|enel|cemig|cpfl|celesc|coelba|equatorial|energisa|agua|sanepar|sabesp|copasa|saneamento|gas|ultragaz|liquigas|internet|fibra|vivo|claro|tim|telefone|recarga|plano celular)\b/],
['sau',/\b(farmacia\w*|drogaria\w*|droga ?raia|drogasil|pague menos|panvel|nissei|remedio\w*|medic[oa]s?|consulta|dentista|odonto\w*|exames?|laboratorio|hospital|clinica|psicolog\w*|terapia|plano de saude|unimed|hapvida|academia|smart ?fit|bluefit|nutri\w*|suplementos?|whey|creatina|otica|oculos|vacina)\b/],
['mer',/\b(mercados?|supermercados?|hiper\w*|atacad\w*|assai|carrefour|pao de acucar|condor|muffato|angeloni|hortifruti|sacolao|feira|acougue|mercearia|quitanda|compras do mes)\b/],
['tra',/\b(uber|99|99 ?(app|pop)|taxi|cabify|indrive|onibus|metro|trem|passagem|combustivel|gasolina|etanol|diesel|posto|auto ?posto|ipiranga|shell|petrobras|estaciona\w*|pedagio|sem parar|conectcar|veloe|mecanic\w*|oficina|pneus?|ipva|detran|multa|lava ?(jato|rapido|car)|autopecas|blablacar|buser|rodoviaria|viacao)\b/],
['est',/\b(escola|faculdade|cursos?|udemy|alura|hotmart|livros?|livraria|mensalidade|matricula|apostila|universidade|ingles|colegio)\b/],
['com',/\b(lanch\w*|pizz\w*|restaurante|hamburg\w*|burger|mc ?donald\w*|bobs|subway|habib\w*|padaria|panificadora|cafe|cafeteria|starbucks|sorvet\w*|acai|marmita\w*|almoco|janta\w*|churrasc\w*|bar|boteco|pastel\w*|sushi|espetinho|salgados?|doceria|confeitaria|food|delivery|cerveja|comida|doces?)\b/],
['laz',/\b(cinema\w*|cinemark|ingressos?|show|teatro|parque|festa|balada|viagem|hotel|airbnb|booking|pousada|steam|jogos?|games?|nuuvem|riot|passeio|boliche|praia|clube|futebol)\b/],
['cmp',/\b(americanas|casas bahia|havan|renner|riachuelo|c&a|cea|zara|marisa|pernambucanas|centauro|netshoes|decathlon|roupas?|tenis|sapatos?|camis\w*|calca|blusa|celular|notebook|fone|eletr\w*|kabum|leroy|moveis|presentes?|perfume|boticario|natura|cabelo|barbear\w*|barbeiro|salao|manicure|papelaria|lojas?|compras?)\b/],
['div',/\b(emprestimo|financiamento|divida|acordo|serasa|juros|anuidade|tarifa|iof|encargos|consorcio|fatura)\b/]];
/* Nome curto do estabelecimento, usado para lembrar a categoria que a pessoa escolheu */
function finChave(t){return finSA(t).replace(/[^a-z0-9& ]+/g,' ').split(/\s+/).filter(w=>w&&!/^\d{3,}$/.test(w)&&!/^(ltda|sa|me|epp|eireli|cia|comercio|de|do|da|dos|das|e|o|a|no|na|em|com|br|pag)$/.test(w)).slice(0,3).join(' ')}
function finCat(t,k,D){const n=finSA(t);if(k=='r'){const x=[['dev',/\b(estorno|reembolso|devoluc\w*|cashback)\b/],['dec',/\b(decimo terceiro|13o?)\b/],['fer',/\bferias\b/],['val',/\b(vale (alimentacao|refeicao|mercado)|ticket|sodexo|alelo|va|vr)\b/],['vtr',/\b(vale transporte|vt)\b/],['com',/\b(comissao|comissoes|bonus|premiacao|gratificacao|plr|ppr)\b/],['sal',/\b(salario|folha|adiantamento|pagto sal|proventos)\b/],['ben',/\b(aposentadoria|pensao|inss|beneficio|bolsa|auxilio|seguro desemprego)\b/],['alu',/\baluguel\b/],['ren',/\b(rendimentos?|dividendos?|juros|jcp)\b/],['pre',/\b(presente|mesada)\b/]].find(x=>x[1].test(n));return x?x[0]:'ext'}
 const w=finChave(t).split(' ');if(D&&w[0])for(let i=w.length;i;i--){const x=w.slice(0,i).join(' ');if(Object.prototype.hasOwnProperty.call(D.rg,x)&&FIN_C[D.rg[x]])return D.rg[x]}
 for(const r of FIN_RX)if(r[1].test(n))return r[0];return 'out'}
function finAprende(D,t,c){const k=finChave(t);if(!k||k.length<2||!FIN_C[c]||k=='__proto__')return 0;if(finCat(t,'g',D)==c)return 0;const ks=Object.keys(D.rg);if(ks.length>800)delete D.rg[ks[0]];D.rg[k]=c;return 1}

/* ---------- Leitor de frases e de textos do banco ---------- */
/* Guarda o texto original e uma cópia sem acento do mesmo tamanho; o que já foi entendido vira espaço nas duas */
function finTx(s){s=String(s||'').slice(0,20000).normalize('NFC');let n=finSA(s);if(n.length!=s.length)s=n;return{o:s,n,tira(re,x){const m=re.exec(this.n);if(!m)return null;const y=(x||' ')+' '.repeat(Math.max(0,m[0].length-1)),a=m.index,b=a+m[0].length;this.o=this.o.slice(0,a)+y+this.o.slice(b);this.n=this.n.slice(0,a)+y+this.n.slice(b);m.y=a;return m}}}
const FIN_MM='(jan(?:eiro)?|fev(?:ereiro)?|mar(?:co)?|abr(?:il)?|mai(?:o)?|jun(?:ho)?|jul(?:ho)?|ago(?:sto)?|set(?:embro)?|out(?:ubro)?|nov(?:embro)?|dez(?:embro)?)';
const finMN=s=>['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov','dez'].indexOf(s.slice(0,3))+1;
function finDt(h,d,m,y){if(y){y=+y;if(y<100)y+=2000;const s=y+'-'+finP2(m)+'-'+finP2(d);return finDv(s)?s:null}
 for(let Y=+h.slice(0,4),i=0;i<9;i++,Y--){const s=Y+'-'+finP2(m)+'-'+finP2(d);if(finDv(s)&&s<=h)return s}return null}
function finDataTx(k,h,frase){let m;
 if(m=k.tira(/\b(\d{4})-(\d{2})-(\d{2})(?:t[\d:.]+z?)?\b/,'|'))return finDt(h,+m[3],+m[2],m[1]);
 if(m=k.tira(/(?:\bdia\s+)?\b(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4}|\d{2})\b/,'|'))return finDt(h,+m[1],+m[2],m[3]);
 if(m=k.tira(/(?:\bdia\s+)?\b(\d{1,2})\/(\d{1,2})\b(?![\/,\d])/,'|'))return finDt(h,+m[1],+m[2]);
 if(m=k.tira(new RegExp('(?:\\bdia\\s+)?\\b(\\d{1,2})[ \\/]*(?:de\\s+)?'+FIN_MM+'\\b\\.?(?:[ \\/]*(?:de\\s+)?(\\d{4}))?'),'|'))return finDt(h,+m[1],finMN(m[2]),m[3]);
 if(!frase)return null;
 if(k.tira(/\banteontem\b/))return addD(h,-2);if(k.tira(/\bontem\b(?: (?:a |de )?(?:noite|tarde|manha))?/))return addD(h,-1);if(k.tira(/\bhoje\b/))return h;if(k.tira(/\bamanha\b/))return addD(h,1);
 if(m=k.tira(/\bha (\d{1,3}) dias?\b|\b(\d{1,3}) dias? atras\b/))return addD(h,-(+(m[1]||m[2])));
 if(m=k.tira(/\bdia (primeiro|\d{1,2})\b(?![,.]\d)/)){const d=m[1]=='primeiro'?1:+m[1];if(d<1||d>31)return null;let x=h.slice(0,7);for(let i=0;i<4;i++,x=finMesN(x,-1)){const s=x+'-'+finP2(d);if(finDv(s)&&s<=h)return s}return null}
 if(m=k.tira(/\b(?:n[oa] )?(domingo|segunda|terca|quarta|quinta|sexta|sabado)(?:[- ]feira)?\b(?: passad[oa])?/)){const w=FIN_SEM.map(finSA).indexOf(m[1]);let n=(parse(h).getDay()-w+7)%7;if(!n&&/passad/.test(m[0]))n=7;return addD(h,-n)}
 return null}
const FIN_ML={um:1,uma:1,dois:2,duas:2,tres:3,quatro:4,cinco:5,seis:6,sete:7,oito:8,nove:9,dez:10,onze:11,doze:12,treze:13,quatorze:14,catorze:14,quinze:15,dezesseis:16,dezessete:17,dezoito:18,dezenove:19,vinte:20,trinta:30,quarenta:40,cinquenta:50,sessenta:60,setenta:70,oitenta:80,noventa:90,cem:100,cento:100,duzentos:200,trezentos:300,quatrocentos:400,quinhentos:500,seiscentos:600,setecentos:700,oitocentos:800,novecentos:900,mil:1000};
/* "vinte e cinco reais" = 25,00; "cinco e cinquenta" = 5,50 */
function finExtenso(k){const P=Object.keys(FIN_ML).join('|'),m=new RegExp('\\b(?:'+P+')(?:(?: e | )(?:'+P+'))*\\b(?: reais| real)?(?: e (?:'+P+')(?: e (?:'+P+'))? centavos)?').exec(k.n);if(!m)return null;
 const c=/ (?:reais|real) e (.+) centavos$/.exec(m[0]),w=m[0].replace(/ (?:reais|real).*$/,'').split(/ e | /);let t=0,g=0,u=1e4,ct=0;
 for(let i=0;i<w.length;i++){const n=FIN_ML[w[i]];if(n==1000){t+=(g||1)*1000;g=0;u=1e4;continue}if(n<u&&(u>=100||(u>=20&&n<10))){g+=n;u=n;continue}if(i==w.length-1||i==w.length-2){ct=w.slice(i).reduce((a,x)=>a+(FIN_ML[x]||0),0);if(ct<100)break}return null}
 if(c)ct=c[1].split(' e ').reduce((a,x)=>a+(FIN_ML[x]||0),0);const v=(t+g)*100+ct;if(!v)return null;k.tira(new RegExp(m[0].replace(/[.*+?^${}()|[\]\\]/g,'\\$&')));return v}
function finValor(k){let m=k.tira(/(?:r\$\s*)?\b(\d{1,6})\s*reais\s*e\s*(\d{1,2})(?:\s*centavos?)?\b/);if(m)return +m[1]*100+(+m[2]);
 const re=/(r\$\s*)?(\d{1,3}(?:\.\d{3})+(?:,\d{1,2})?|\d{1,3}(?:,\d{3})+\.\d{2}|\d+(?:[.,]\d{1,2})?)(\s*(?:mil|k|reais|real|contos?|pilas?|paus?|conto)\b)?/g;let b=null;
 while(m=re.exec(k.n)){const a=k.n[m.index-1]||' ',z=k.n[m.index+m[0].length]||' ';if(!m[1]&&/[a-z0-9]/.test(a))continue;if(!m[3]&&/[a-z0-9%º°]/.test(z))continue;let v=finNum(m[2]);if(!v)continue;if(m[3]&&/mil|k/.test(m[3]))v*=1000;
  const p=(m[1]?4:0)+(m[3]?3:0)+(/[.,]\d{1,2}$/.test(m[2])?2:0)-(m[2]=='99'?1:0);if(!b||p>b.p||(p==b.p&&v>b.v))b={p,v,i:m.index,l:m[0].length}}
 if(!b)return null;const s=k.n.substr(b.i,b.l);k.tira(new RegExp('(?<=^[\\s\\S]{'+b.i+'})'+s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')));return b.v}
const FIN_LX=/^(gastei|gasto|paguei|pago|pagar|comprei|recebi|ganhei|guardei|poupei|entrou|entrada|caiu|foi|foram|deu|custou|saiu|torrei|anota|anotar|anote|lanca|lancar|adiciona|registra|coloca|um|uma|uns|umas|no|na|nos|nas|num|numa|em|de|do|da|dos|das|com|o|a|os|as|por|para|pra|pro|ao|e|reais|real|r\$|meu|minha|mais|total|valor|-|:|,|\.|\+)$/;
function finNomeL(o){let w=o.replace(/[|\u0001]/g,' ').split(/\s+/).filter(Boolean);while(w.length&&FIN_LX.test(finSA(w[0])))w.shift();while(w.length&&FIN_LX.test(finSA(w[w.length-1])))w.pop();return finNome(w.join(' '))}
/* Frase livre: devolve {v,t,c,k,d,n,m} (n = parcelas; v = valor total) */
function finLe(tx,D){const h=hoje(),k=finTx(tx.replace(/\s+/g,' ')),r={v:null,d:h,n:1,m:'',k:'g',t:'',c:'out'};let m,vp=null;
 const ga=/\b(gastei|paguei|comprei|torrei|gasto|saiu)\b/.test(k.n),en=/^\s*\+/.test(k.n)||/\b(recebi|ganhei|salario|entrou|caiu|vendi|freela|reembolso|estorno|cashback|decimo terceiro|adiantamento|comissao|bonus|vale alimentacao|vale transporte|vale refeicao|mesada)\b/.test(k.n);
 if(/\b(guardei|poupei)\b/.test(k.n))r.k='t';else if(en&&!ga)r.k='r';
 const d=finDataTx(k,h,1);if(d)r.d=d;
 if(m=k.tira(/\b(\d{1,2}) ?(?:x|vezes) ?(?:de |iguais de )?(?:r\$ ?)?(\d[\d.,]*)(?: ?reais)?\b/)){r.n=+m[1];vp=finNum(m[2]);if(vp)r.v=vp*r.n}
 else if(m=k.tira(/\b(?:em |parcelad[oa] (?:em )?|dividid[oa] em )?(\d{1,2}) ?(?:x|vezes|parcelas)\b(?: sem juros)?/))r.n=+m[1];
 if(r.n<1||r.n>48)r.n=1;
 if(!/\bfatura\b/.test(k.n)&&(m=k.tira(/\b(?:n[oa] |com |pelo |via |em |por )?(cartao de credito|cartao de debito|cartao|credito|debito|pix|dinheiro|boleto)\b/)))r.m=/deb/.test(m[1])?'d':m[1]=='pix'?'p':m[1]=='dinheiro'?'n':m[1]=='boleto'?'b':'c';
 if(r.v==null)r.v=finValor(k);if(r.v==null)r.v=finExtenso(k);if(r.v!=null&&r.n>1&&!r.m)r.m='c';
 r.t=finNomeL(k.o);r.c=finCat(r.t||tx,r.k,D);if(r.k!='g')r.n=1;if(!r.t)r.t=r.k=='t'?'Guardado':(r.k=='r'?FIN_E:FIN_C)[r.c];return r}
/* Tira números longos (cartão, conta, CPF, chave, autenticação), e-mail e ruído; deixa um nome curto */
function finNome(s){s=String(s||'').replace(/[\u0000-\u001f|<>]/g,' ').replace(/\S+@\S+/g,' ').replace(/(?:[•*]{2,}|\b[xX]{3,})[\d.*•xX-]*/g,' ').replace(/\b\d{2,3}\.\d{3}\.\d{3}\S*/g,' ').replace(/\(?\d{2}\)?\s?9?\d{4}[- ]?\d{4}\b/g,' ').replace(/\b(?=[\w-]*\d)[\w-]{12,}\b/g,' ').replace(/\b[\d][\d .\/-]{4,}\d\b/g,' ').replace(/\b\d{5,}\b/g,' ')
 .replace(/^\s*(pagseguro|pag|mp|mercadopago|sumup|ton|stone|ec|pic|ebn|dl|pg|zoop|getnet|cielo|iz|ifd)\s*\*\s*/i,(a,b)=>/ifd/i.test(b)?'iFood ':'').replace(/\*/g,' ').replace(/\s+/g,' ').replace(/^[\s,.;:–-]+|[\s,;:–-]+$/g,'').replace(/\.$/,'').trim().slice(0,40).trim();
 if(!s)return '';const up=s==s.toUpperCase()&&/[A-Z]{3}/.test(s);if(up)s=s.replace(/\s+(LTDA|ME|EPP|EIRELI|S\/?A)\.?$/,'').replace(/[\s,;]+$/,'').toLowerCase().replace(/(^|[\s.'&-])([a-zà-ú])/g,(a,b,c)=>b+c.toUpperCase()).replace(/ (De|Do|Da|Dos|Das|E) /g,a=>a.toLowerCase());
 s=s[0].toUpperCase()+s.slice(1);return s.replace(/\bifood\b/i,'iFood')}
const finEhBanco=t=>{const n=finSA(t);return /r\$\s*\d/.test(n)&&(/aprovad|autorizad|final \d{4}|comprovante|voce (recebeu|enviou|pagou|fez|transferiu)|transferencia (recebida|enviada|realizada)|pix (enviado|recebido|realizado|de r\$)|estorno de|boleto (pago|de)|pagamento (de r\$|efetuado|realizado|aprovado)|debito automatico|saque/.test(n)||(n.length>60&&/\b(compra|pix|pagamento|transferencia)\b/.test(n)))};
const FIN_RS=/\b(nubank|nu|itau|bradesco|cartoes|santander|caixa|bb|banco do brasil|banco|inter|c6|picpay|mercado pago|google|carteira|informa|compras?|parcelad[ao]|aprovad[ao]|autorizad[ao]|transacao|realizad[ao]|efetuad[ao]|automatico|no|na|em|as|credito|debito|cartao|final|valor|de|do|da|voce|seu|sua|foi|com|para|pix|enviad[ao]|recebid[ao]|transferencia|pagamento|comprovante|visa|mastercard|master|elo|vencimento|boleto|limite|consulte)\b/g;
const finRuido=t=>!/[a-z]{2}|\d/.test(finSA(t).replace(FIN_RS,' '));
const FIN_RV='r\\$\\s*(\\d{1,3}(?:\\.\\d{3})+,\\d{2}|\\d{1,3}(?:,\\d{3})+\\.\\d{2}|\\d+(?:[.,]\\d{1,2})?)';
function finValsB(n){const re=new RegExp(FIN_RV,'g'),L=[];let m;while(m=re.exec(n))if(!/(limite|saldo|disponivel|cashback|pontos)[^\n]{0,28}$/.test(n.slice(0,m.index)))L.push(m);return L}
/* Um ou vários avisos do banco no mesmo texto. Devolve {l:[...], fora:n} */
function finBanco(tx,D){tx=String(tx||'').slice(0,20000).replace(/\r/g,'');const L=[];let fora=0;
 tx.split(/\n\s*\n/).forEach(b=>{if(!b.trim())return;const n=finSA(b);if(finValsB(n).length<2||/comprovante|\bvalor\s*(total|pago|da|do)?\s*:?\s*\n/.test(n))return L.push(b);let ac='';b.split('\n').forEach(x=>{ac+=(ac?'\n':'')+x;if(finValsB(finSA(ac)).length){L.push(ac);ac=''}});if(ac.trim()&&L.length)L[L.length-1]+='\n'+ac});
 /* cabeçalho solto (sem valor) pertence ao bloco seguinte */
 for(let i=0;i<L.length-1;i++)if(!finValsB(finSA(L[i])).length){L[i+1]=L[i]+'\n'+L[i+1];L[i]=''}
 const R=[];L.filter(Boolean).forEach(x=>{const r=finBanco1(x,D);if(r)R.push(r);else fora++});return{l:R,fora}}
function finBanco1(tx,D){const h=hoje(),k=finTx(tx),n0=k.n;let m;
 if(/nao (foi )?(aprovad|autorizad|concluid|realizad)|recusad|negad/.test(n0))return null;
 if(/fatura (fechou|fechada|chegou|disponivel|do seu cartao)|sua fatura|fatura .{0,30}venc|limite (aumentou|foi aumentado)|agendad/.test(n0)&&!/\bcompra\b/.test(n0))return null;
 const V=finValsB(n0);if(!V.length)return null;let p=V[0];const lb=V.find(x=>/valor[^\d\n]{0,24}\n?\s*$/.test(n0.slice(0,x.index)));if(lb)p=lb;
 const v=Math.abs(finNum(p[1]));if(!v)return null;const r={v,d:h,n:1,k:'g',m:''};
 if(/(^|[^m] )(voce )?recebeu (um |uma )?(pix|transf|r\$|pagamento)|voce recebeu|pix recebido|transferencia recebida|recebemos|deposito (de|recebido)|credito (de salario|em conta)|estorno|reembolso|devoluc|salario/.test(n0)&&!/quem recebeu/.test(n0))r.k='r';
 r.m=/\bpix\b/.test(n0)?'p':/debito/.test(n0)?'d':/credito|\d ?x\b/.test(n0)?'c':/boleto/.test(n0)?'b':/cartao|compra/.test(n0)?'c':'';
 const y=(i,l,c)=>{const s=c+' '.repeat(Math.max(0,l-1));k.o=k.o.slice(0,i)+s+k.o.slice(i+l);k.n=k.n.slice(0,i)+s+k.n.slice(i+l)};y(p.index,p[0].length,'\u0001');
 if(m=k.tira(/\b(\d{1,2}) ?x (?:de )?r\$ ?([\d.,]*\d)/,'|')){r.n=+m[1];const q=finNum(m[2]);if(q&&q*r.n>r.v*1.02&&q>=r.v)r.v=q*r.n}
 else if(m=k.tira(/\b(?:em |parcelad[oa] em )?(\d{1,2}) ?(?:x|vezes|parcelas)\b\s*\u0001?/,/\u0001/.test((/\b(?:em )?\d{1,2} ?x (?:de )?\u0001/.exec(k.n)||[''])[0])?'\u0001':'|')){r.n=+m[1]}
 if(/\b\d{1,2} ?x (?:de )?r\$/.test(n0)&&V.length==1&&r.n>1)r.v=v*r.n;if(r.n<1||r.n>48)r.n=1;
 while(k.tira(new RegExp('r\\$\\s*[\\d.,]*\\d'),'|'));
 const d=finDataTx(k,h);if(d&&d<=h)r.d=d;while(finDataTx(k,h)!==null&&/\d{1,2}\/\d{1,2}/.test(k.n));
 while(k.tira(/\b(?:as |a[`´]s )?\d{1,2}(?::|h)\d{2}(?::\d{2})?(?: ?(?:h|hrs|horas))?\b/,'|'));
 while(k.tira(/\b(?:(?:para o|no|com o|do|pelo|com|seu) )*(?:seu )?cart[a-z]*(?: (?:de )?(?:credito|debito))?(?: (?:visa|mastercard|master|elo|amex|hipercard|gold|platinum|virtual|black))*(?: com)?(?: final)?[ :.]*[•*x.]*\s?\d{4}\b/,'|'));
 while(k.tira(/\b(?:com )?(?:visa|mastercard|master|elo|amex)?\s*(?:final|[•*]{2,})\s*\d{4}\b/,'|'));
 const F='(?=\\s+(?:no valor|para o cart|no cart|com o cart|foi |aprovad|autorizad|realizad|efetuad|no debito|no credito|via pix|pelo pix|na data|dia )|\\s{2,}|\\s*[|\\u0001\\n,;]|\\.(?:\\s|$)|\\s*$)';
 const go=(re,g)=>{const q=re.exec(k.n);if(!q)return '';const a=q.index+q[0].length-q[g||1].length;const s=finNome(k.o.substr(q.index+q[0].lastIndexOf(q[g||1]),q[g||1].length).replace(/^\s*(?:o|a|os|as)\s+/i,''));return a>=0&&/[a-zà-ú]{2}/i.test(s)&&!/^(a|o|sua?|seu|conta|voce|cartao)$/i.test(finSA(s))&&!finRuido(s)?s:''};
 const T=[new RegExp('\\b(?:estabelecimento\\s*:?|(?:local|loja)\\s*:)\\s+([^|\\u0001\\n]+?)'+F),
  /comprovante|quem recebeu|favorecido|destinatario|beneficiario|recebedor/.test(n0)?/\b(?:destino|destinatario|quem recebeu|recebedor|favorecido|beneficiario|pago a|para)\b\s*:?\s*(?:nome\b\s*:?\s*)?([^|\u0001\n]{3,}?)(?=\s*[|\u0001\n]|\s*$)/:null,
  r.k=='r'?new RegExp('\\b(?:recebid[oa]|\\u0001)\\s+(?:de|por)\\s+([^|\\u0001\\n]+?)'+F):null,r.k=='r'?new RegExp('\\u0001\\s+de\\s+([^|\\u0001\\n]+?)'+F):null,
  new RegExp('\\u0001\\s+(?:para|a|ao)\\s+(?!o cart)([^|\\u0001\\n]+?)'+F),new RegExp('\\bem\\s+(?!\\d)([^|\\u0001\\n]+?)'+F),new RegExp('\\b(?:enviad[oa]|pago|pagamento|pix|transferencia|boleto)\\s+(?:para|a|ao|de)\\s+([^|\\u0001\\n]+?)'+F),
  /aprovad[ao]:?\s+(?!em |no |na |de |cart)([^|\u0001\n]{3,}?)\s*\u0001/,new RegExp('\\u0001\\s+(?:em\\s*\\|\\s*|-\\s*)?([a-z][^|\\u0001\\n]{2,}?)'+F)];
 let t='';for(const e of T)if(e&&(t=go(e)))break;
 if(!t){k.n.split(/[|\u0001\n;,]|\.\s|:\s|\s-\s/).forEach(q=>{const s=q.replace(FIN_RS,' ').replace(/\s+/g,' ').trim();if(s.length>=3&&/[a-z]{3}/.test(s)&&(!t||s.length>t.length))t=s});const i=t?k.n.indexOf(t):-1;t=finNome(i>=0?k.o.substr(i,t.length):t)}
 if(/estorno|reembolso|devoluc/.test(n0)){r.t=t||'Estorno';r.c='dev'}else{r.t=t||(r.k=='r'?(/salario/.test(n0)?'Salário':'Entrada'):r.m=='p'?'Pix enviado':'Compra');r.c=r.k=='r'&&/salario/.test(n0)?'sal':finCat(r.t,r.k,D)}
 if(r.k=='r')r.n=1;return r}

/* ---------- Extrato: OFX e CSV ---------- */
/* UTF-8 primeiro; se não for válido, é Windows-1252 (comum em banco) */
function finDecod(buf){try{return new TextDecoder('utf-8',{fatal:true}).decode(buf).replace(/^\ufeff/,'')}catch(e){return new TextDecoder('windows-1252').decode(buf)}}
const finEnt=s=>s.replace(/&(amp|lt|gt|quot|apos|nbsp|#\d{1,5});/gi,(a,b)=>({amp:'&',lt:'<',gt:'>',quot:'"',apos:"'",nbsp:' '})[b.toLowerCase()]||(b[0]=='#'?String.fromCharCode(+b.slice(1)):a));
/* Marca curta do lançamento do banco: serve para não duplicar, sem guardar o número original */
function finMarca(s){let a=2166136261,b=5381;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);a=Math.imul(a^c,16777619);b=Math.imul(b,33)^c}return(a>>>0).toString(36)+(b>>>0).toString(36)}
function finOfx(tx){const card=/<CREDITCARDMSGSRSV1>|<CCSTMTRS>/i.test(tx),R=[];let fora=0;
 tx.split(/<STMTTRN>/i).slice(1).forEach(b=>{b=b.split(/<\/STMTTRN>|<\/BANKTRANLIST>/i)[0];const g=t=>{const m=new RegExp('<'+t+'>([^<\\r\\n]*)','i').exec(b);return m?finEnt(m[1]).trim():''};
  const q=g('DTPOSTED')||g('DTUSER'),d=q.slice(0,4)+'-'+q.slice(4,6)+'-'+q.slice(6,8),v=finNum(g('TRNAMT')),nm=g('NAME'),me=g('MEMO'),t=me&&nm&&!me.includes(nm)?nm+' '+me:me||nm;
  if(!finDv(d)||!v){fora++;return}const id=g('FITID');R.push(finLinha(d,v,t,id?finMarca(id+'|'+d+'|'+v):'',card))});
 return{l:R.filter(Boolean),fora:fora+R.filter(x=>!x).length,tp:'OFX'}}
function finCsvL(tx,s){const R=[];let l=[],c='',q=false;for(let i=0;i<tx.length;i++){const x=tx[i];if(q){if(x=='"'){if(tx[i+1]=='"'){c+='"';i++}else q=false}else c+=x}else if(x=='"'&&!c.trim())q=true,c='';else if(x==s){l.push(c);c=''}else if(x=='\n'){l.push(c);R.push(l);l=[];c='';if(R.length>20000)break}else if(x!='\r')c+=x}if(c||l.length){l.push(c);R.push(l)}return R.filter(r=>r.some(x=>x.trim()))}
function finDtC(s,us){s=String(s||'').trim();let m;if(m=/^(\d{4})[-\/.](\d{1,2})[-\/.](\d{1,2})/.exec(s))s=m[1]+'-'+finP2(m[2])+'-'+finP2(m[3]);
 else if(m=/^(\d{1,2})[-\/.](\d{1,2})[-\/.](\d{4}|\d{2})(?!\d)/.exec(s)){const y=+m[3]<100?2000+ +m[3]:m[3];s=y+'-'+finP2(us?m[1]:m[2])+'-'+finP2(us?m[2]:m[1])}
 else if(m=/^(\d{4})(\d{2})(\d{2})$/.exec(s))s=m[1]+'-'+m[2]+'-'+m[3];else return finDataTx(finTx(s),hoje());return finDv(s)?s:null}
function finCsv(tx,nome){const am=tx.split(/\r?\n/).filter(x=>x.trim()).slice(0,25);let sp=';',best=-1;[';','\t','|',','].forEach(s=>{const n=am.map(x=>finCsvL(x,s)[0]||[]).map(x=>x.length),mx=Math.max(...n),q=mx>1?n.filter(x=>x==mx).length*10+mx:0;if(q>best){best=q;sp=s}});
 const L=finCsvL(tx,sp),nz=x=>finSA(x).replace(/[^a-z ]/g,' ').replace(/\s+/g,' ').trim();let hi=-1,C={};
 const P={d:/^(data|date|dt)\b(?!.*(vencimento|balancete))|^data /,t:/descri|hist[o]?ri|title|estabelec|memo|lancamento|detalhe|name|loja|description/,v:/^(valor|amount|value|quantia|montante|vlr)\b/,s:/^(saida|debito|debitos|despesa)/,e:/^(entrada|credito|creditos|receita)/,k:/^(tipo|type|d c|natureza)/};
 for(let i=0;i<Math.min(L.length,20);i++){const c={},r=L[i].map(nz);r.forEach((x,j)=>{for(const k of['d','v','s','e','k','t'])if(c[k]==null&&P[k].test(x)&&!(k=='t'&&c.d===j)){c[k]=j;break}});if(c.d!=null&&(c.v!=null||c.s!=null||c.e!=null)){hi=i;C=c;break}}
 const am2=L.slice(hi+1,hi+60);if(hi<0){const w=Math.max(0,...am2.map(r=>r.length));const cj=f=>{let b=-1,bq=0;for(let j=0;j<w;j++){const q=am2.filter(r=>f(r[j]||'')).length;if(q>bq){bq=q;b=j}}return bq>=am2.length*.5?b:null};C.d=cj(x=>/\d/.test(x)&&finDtC(x));C.v=cj(x=>/^[\s\-+(R$]*[\d.]*\d+[.,]\d{1,2}[)\s\-DC]*$/.test(x));C.t=cj(x=>/[a-zà-ú]{3}/i.test(x));if(C.d==null||C.v==null)return{l:[],fora:L.length,tp:'CSV'}}
 if(C.t==null){let b=-1;const w=Math.max(0,...am2.map(r=>r.length));let bq=0;for(let j=0;j<w;j++)if(j!=C.d&&j!=C.v){const q=am2.filter(r=>/[a-zà-ú]{3}/i.test(r[j]||'')).length;if(q>bq){bq=q;b=j}}C.t=b}
 const ds=am2.map(r=>/^(\d{1,2})[-\/.](\d{1,2})[-\/.]/.exec((r[C.d]||'').trim())).filter(Boolean),us=ds.some(m=>+m[2]>12)&&!ds.some(m=>+m[1]>12);
 const hd=hi>=0?L[hi].map(nz):[],vs=[],R=[];let fora=0;
 L.slice(hi+1).forEach(r=>{const d=finDtC(r[C.d],us);let v=C.v!=null?finNum(r[C.v]):null;if(v==null&&(C.s!=null||C.e!=null)){const s=Math.abs(finNum(r[C.s])||0),e=Math.abs(finNum(r[C.e])||0);v=e?e:-s}
  if(C.k!=null&&v>0&&/^(d|deb\w*|saida|despesa|debit)\b/.test(nz(r[C.k]||'')))v=-v;if(!d||!v){fora++;return}vs.push(v);R.push([d,v,C.t>=0?r[C.t]||'':''])});
 const card=(hd.includes('title')&&hd.includes('amount'))||/fatura/.test(finSA(nome||'')),pos=vs.every(v=>v>0)&&C.k==null&&C.e==null,inv=card?vs.filter(v=>v>0).length>=vs.length/2:pos;
 const l=R.map(x=>finLinha(x[0],inv?-x[1]:x[1],x[2],'',card||pos));return{l:l.filter(Boolean),fora:fora+l.filter(x=>!x).length,tp:'CSV'}}
/* Uma linha do extrato: valor negativo é gasto */
function finLinha(d,v,t,h,card){let n=finSA(t);if(/^\s*(saldo|s a l d o|sdo)\b/.test(n))return null;const r={d,v:Math.abs(v),k:v<0?'g':'r',m:card?'c':'',h,n:1};
 if(/\bpix\b/.test(n))r.m='p';else if(/debito/.test(n))r.m='d';else if(/boleto/.test(n))r.m='b';
 let m,x=t;if(m=/\b(?:parcela|parc\.?)?\s*(\d{1,2})\s*(?:\/|de)\s*(\d{1,2})\s*$/i.exec(x)){if(+m[1]>=1&&+m[1]<=+m[2]&&+m[2]<=48&&(card||/parc/i.test(m[0]))){r.pa=[+m[1],+m[2]];x=x.slice(0,m.index)}}
 if(card&&v>0&&/pagamento/.test(n)){r.x='Pagamento da fatura';}
 else if(/(aplicacao|resgate|dinheiro (guardado|resgatado|retirado)|rdb|cdb|poupanca|caixinha|transf\w* entre contas|mesma titularidade)/.test(n))r.x='Parece dinheiro seu mudando de lugar';
 else if(!card&&v<0&&/(pagamento|pagto|pgto|deb\w*)\s*(de |da )?(fatura|cartao|fat\b)/.test(n))r.x='Fatura do cartão: não some se também importar o cartão';
 x=x.replace(/^\s*(transfer[eê]ncia|pix|ted|doc|compra|pagamento|pagto|pgto|d[eé]bito|deb)\b[^-–:]{0,34}\s[-–:]\s*/i,'').split(/\s[-–]\s/)[0].replace(/^\s*(pix\s*(qr ?code|qrs|transf\w*|enviado|recebido|est[aá]tico|din[aâ]mico|des|rem)?[: ]*(des|rem)?[: ]+|compra (com )?(cart[aã]o|elo|visa|master\w*|maestro)( de)?( d[eé]bito| cr[eé]dito)?( [aà]? ?vista)?\s+|rscss-?|rshop-?|int |sispag |deb(ito)?\.? aut\w*\.? )/i,'').replace(/\s*\d{1,2}\/\d{1,2}(\/\d{2,4})?\s*$/,'');
 r.t=finNome(x)||finNome(t)||(v<0?'Gasto':'Entrada');return r}
/* Compara com o que já existe. st: n novo, c conferir, r repetido */
function finCompara(D,L){const hs=new Set(),ks=new Map(),vs=new Map(),kk=e=>e.d+'|'+e.v+'|'+finChave(e.t);D.l.forEach(e=>{if(e.h)hs.add(e.h);const k=kk(e);ks.set(k,(ks.get(k)||0)+1);if(e.o!='x'&&!e.h){const a=vs.get(e.v);a?a.push(e):vs.set(e.v,[e])}});
 const us=new Set(),hh=D.l.length&&new Map(D.l.filter(e=>e.h).map(e=>[kk(e),1])),A=finSoma(D);
 L.forEach(r=>{r.c=finCat(r.t,r.k,D);r.st='n';r.on=1;const k=kk(r);
  if(r.h&&hs.has(r.h)){r.st='r';r.on=0;r.y='Já está no app';return}
  if(ks.get(k)>0&&!(r.h&&hh&&hh.has(k))){ks.set(k,ks.get(k)-1);r.st='r';r.on=0;r.y='Já está no app';return}
  const s=(vs.get(r.v)||[]).find(e=>!us.has(e.id)&&e.k==r.k&&Math.abs(parse(e.d)-parse(r.d))<=3.2*864e5);if(s){us.add(s.id);r.st='c';r.on=0;r.y='Parece o que você já anotou: '+s.t+', '+finDiaTxt(s.d).toLowerCase();return}
  if(r.x){r.st='c';r.on=0;r.y=r.x;return}
  const c=finCasa(D,A,r);if(c){r.cf=c.id;r.cm=r.d.slice(0,7);r.c=c.c;A.pg[c.id+'|'+r.cm]=r;r.y='Paga a conta '+c.n;return}
  const q=finLigaE(D,A,r);if(q){r.y='É a entrada '+q.n;return}
  if(r.k=='g'&&r.c=='out')r.y='Sem categoria'});return L}
/* A compra é o pagamento de uma conta fixa? Mesmo nome, ou mesmo valor e mesma categoria */
function finCasa(D,A,r){if(r.k!='g')return null;const m=r.d.slice(0,7),k=' '+finChave(r.t)+' ';return D.cf.find(c=>{if(A.pg[c.id+'|'+m]||(c.ini&&c.ini>m)||(c.fim&&c.fim<m))return false;const n=finChave(c.n);return(n.length>2&&(k.includes(' '+n+' ')||(' '+n+' ').includes(k)))||(c.v==r.v&&c.c==r.c)})||null}

/* ---------- Gravar, desfazer e jogo ---------- */
/* Aviso com desfazer, fora da tela que o app redesenha */
function finAviso(msg,rot,fn){let e=document.getElementById('finsn');if(!e){e=document.createElement('div');e.id='finsn';e.setAttribute('role','status');document.body.appendChild(e)}
 e.innerHTML='<span></span>'+(fn?'<button type="button"></button>':'');e.firstChild.textContent=msg;if(fn){const b=e.lastChild;b.textContent=rot;b.onclick=()=>{e.classList.remove('on');fn()}}
 e.classList.add('on');clearTimeout(FIN.sn);FIN.sn=setTimeout(()=>e.classList.remove('on'),fn?7000:2800)}
/* O teto é medido no livro-razão do app: apagar e lançar de novo não rende nada */
function finPremio(q,xp,g,src,ex){const h=hoje();let t=0;for(let i=0;i<S.lg.length&&i<500;i++){const e=S.lg[i];if(e.d==h&&e.fin){t+=e.xp;if(q=='r'&&e.fin=='r')return 0;if(ex&&ex.ref&&e.ref==ex.ref)return 0}}
 xp=Math.min(xp,FIN_TETO-t);if(xp<=0)return 0;addXp(xp);S.gold+=g;led('bonus',src,xp,g,Object.assign({fin:q},ex));save();return xp}
const finPremioR=()=>finPremio('r',10,6,'Primeiro registro do dia em Finanças');
function finSemana(D){const h=hoje(),w=wk(h);if(FIN.sw==w||!D.l.length)return;FIN.sw=w;const a=addD(w,-7),b=addD(w,-1);if(S.lg.some(e=>e.fin=='s'&&e.ref==a))return;
 const ds=new Set();let g=0;D.l.forEach(e=>{if(e.k=='g'&&e.d>=a&&e.d<=b){ds.add(e.d);if(!e.cf&&!e.nf)g+=e.v}});const m=b.slice(0,7),o=finOrc(D,m);if(ds.size<3||!o)return;
 const fx=D.cf.filter(c=>(!c.ini||c.ini<=m)&&(!c.fim||c.fim>=m)).reduce((s,c)=>s+c.v,0);if(g<=(o-fx)/finFim(m)*7){const x=finPremio('s',30,15,'Semana fechada dentro do ritmo',{ref:a});if(x)setTimeout(()=>finAviso('Semana fechada dentro do ritmo: +'+x+' XP'),400)}}
/* Cria o lançamento; compra parcelada vira um por mês */
function finCria(D,r,o){const n=r.n>1&&r.k=='g'?r.n:1,b=Math.floor(r.v/n),L=[];for(let i=0;i<n;i++){const m=finMesN(r.d.slice(0,7),i),e={id:finId(),d:n>1?finDia(m,+r.d.slice(8)):r.d,v:i?b:r.v-b*(n-1),t:String(r.t||'').slice(0,60),k:r.k,o:o||'m'};if(r.k!='t')e.c=r.c;if(r.m)e.m=r.m;if(n>1)e.pa=[i+1,n];else if(r.pa)e.pa=r.pa;['cf','cm','en','ob','h','nf'].forEach(k=>{if(r[k])e[k]=r[k]});D.l.push(e);L.push(e)}return L}
function finTira(ids){const D=finD(),s=new Set(ids);D.l=D.l.filter(e=>!s.has(e.id));finSalva();render()}
function finGuarda(D,rs,o,msg){const L=[];rs.forEach(r=>L.push(...finCria(D,r,o)));finSalva();const x=finPremioR();finFecha();const ids=L.map(e=>e.id);finAviso((msg||'Anotado')+(x?' (+'+x+' XP)':''),'Desfazer',()=>finTira(ids));return L}

/* ---------- Folha (painel que sobe) ---------- */
/* FIN.re desenha a folha atual. MOD é a janela do app, então o botão voltar do celular também fecha. */
function finFolha(t,re){const h=()=>`<div class="veu" onclick="if(event.target==this)finFecha()"><section class="folha l-fin fin-fo" id="finfo" role="dialog" aria-modal="true" aria-label="${t}"><div class="cab fin-fc"><h2>${t}</h2><button class="icb" aria-label="Fechar" onclick="finFecha()">${FIN_I.x}</button></div><div id="finco">${re()}</div></section></div>`;
 FIN.re=()=>h().replace('fin-fo"','fin-fo fin-q"');const e=document.getElementById('finfo');if(e){MOD=FIN.re();const p=document.getElementById('pop');if(p)p.innerHTML=MOD}else{MOD=h();const p=FIN.re;FIN.re=null;render();FIN.re=p;MOD=FIN.re();if(typeof bkMarca=='function')bkMarca()}}
/* Redesenha só o miolo da folha, sem mexer no resto da tela */
function finMiolo(id,h){const e=document.getElementById(id);if(e)e.innerHTML=h;if(FIN.re)MOD=FIN.re()}
function finFolhaR(){const e=document.getElementById('finfo');if(!e||!FIN.re)return;const y=e.scrollTop;MOD=FIN.re();document.getElementById('pop').innerHTML=MOD;const f=document.getElementById('finfo');if(f)f.scrollTop=y}
function finFecha(){finVozPara();FIN.re=null;MOD='';render()}
const finFoco=id=>setTimeout(()=>{const e=document.getElementById(id);if(e){if(e.tagName=='TEXTAREA')finAltura(e);e.focus();try{e.setSelectionRange(e.value.length,e.value.length)}catch(x){}}},60);
function finAltura(e){e.style.height='auto';e.style.height=Math.min(e.scrollHeight,128)+'px'}

/* ---------- Anotar ---------- */
function finNovo(tx){if(!finPode()){FIN.pend=String(tx||'');return render()}FIN.nv={tx:String(tx||''),fx:{},ab:'',k0:''};finFolha('Anotar',finNvH);finFoco('fintx')}
const finMicOk=()=>typeof window!='undefined'&&!!(window.webkitSpeechRecognition||window.SpeechRecognition);
function finNvH(){const n=FIN.nv;return `<div class="fin-esc"><textarea id="fintx" rows="1" maxlength="20000" enterkeyhint="done" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="O que você gastou ou recebeu" placeholder="mercado 84,30" oninput="finNvI(this)" onkeydown="if(event.key=='Enter'&&!event.shiftKey){event.preventDefault();finNvS()}">${esc(n.tx)}</textarea>${finMicOk()?`<button class="icb fin-mic${FIN.voz?' on':''}" id="finmic" aria-label="${FIN.voz?'Parar de ouvir':'Falar o gasto'}" onclick="finVoz()">${FIN_I.mic}</button>`:''}</div><div id="finpv">${finNvP()}</div>`}
function finNvI(e){const n=FIN.nv;n.tx=e.value;if(!n.tx.trim())n.fx={};finAltura(e);finMiolo('finpv',finNvP())}
/* Junta o que foi lido com o que a pessoa corrigiu à mão */
function finNvR(){const n=FIN.nv,D=finD();if(!n.tx.trim())return null;if(finEhBanco(n.tx)){const b=finBanco(n.tx,D);if(b.l.length>1)return{varios:b.l,fora:b.fora};if(!b.l.length)return{nada:1};n.b=1;return finNvF(b.l[0],n.fx)}n.b=0;return finNvF(finLe(n.tx,D),n.fx)}
function finNvF(r,f){if(f.k&&f.k!=r.k){r.k=f.k;r.c=finCat(r.t,r.k,finD());if(r.k!='g')r.n=1}if(f.n)r.n=r.k=='g'?f.n:1;if(f.tot&&r.n>1)r.v=f.tot==1?r.v*r.n:Math.round(r.v/r.n);['d','m'].forEach(k=>{if(f[k]!=null)r[k]=f[k]});if(f.c&&(r.k=='r'?FIN_E:FIN_C)[f.c])r.c=f.c;return r}
function finNvP(){const n=FIN.nv,D=finD(),r=finNvR();
 if(!r){const f=finFreq(D);return (f.length?`<h3 class="fin-h3">Repetir</h3><div class="fin-chs">${f.map((x,i)=>`<button class="fin-op" onclick="finRep(${i})">${esc(x.t)} <b>${finR(x.v)}</b></button>`).join('')}</div>`:`<ul class="fin-ex">${['mercado 84,30','uber 18,50 ontem no cartão','recebi 2850 salário','3x 120 tênis'].map(x=>`<li><button onclick="finEx(this)">${x}</button></li>`).join('')}</ul>`)+`<p class="leg fin-dica">Também dá para colar aqui o aviso do banco ou o comprovante do Pix.</p>`}
 if(r.nada)return '<p class="fin-av">Não achei uma compra aprovada nesse texto. Confira se ele tem o valor em reais.</p>';
 if(r.varios){const t=r.varios.reduce((a,x)=>a+(x.k=='g'?x.v:0),0);return `<div class="fin-pv"><div class="num">${r.varios.length} lançamentos</div><p class="leg">${finRs(t,'g')} em gastos${r.fora?'. '+r.fora+' aviso(s) sem compra ficaram de fora':''}</p></div><button class="btn larga" onclick="finNvS()">Conferir e salvar</button>`}
 if(!r.v)return `<p class="fin-av">Falta o valor. Escreva junto, por exemplo: ${esc(r.t&&r.t!='Outros'?r.t.toLowerCase():'mercado')} 25,90</p>`;
 const N=r.k=='r'?FIN_E:FIN_C,ch=(k,t)=>`<button class="fin-op${n.ab==k?' on':''}" aria-expanded="${n.ab==k}" onclick="finNvA('${k}')">${t}</button>`,op=(k,v,t,on)=>`<button class="fin-op${on?' sel':''}" aria-pressed="${!!on}" onclick="finNvX('${k}','${v}')">${t}</button>`,h=hoje();
 let p='';if(n.ab=='c')p=Object.keys(N).map(c=>op('c',c,N[c],r.c==c)).join('');
 if(n.ab=='d')p=[0,1,2,3].map(i=>{const d=addD(h,-i);return op('d',d,i<2?finDiaTxt(d):FIN_SEM[parse(d).getDay()],r.d==d)}).join('')+`<label class="fin-dt">Outro dia<input type="date" value="${esc(r.d)}" max="${addD(h,366)}" onchange="finNvX('d',this.value)"></label>`;
 if(n.ab=='m')p=Object.keys(FIN_M).map(m=>op('m',m,FIN_M[m][0].toUpperCase()+FIN_M[m].slice(1),r.m==m)).join('');
 if(n.ab=='n')p=[1,2,3,4,5,6,8,10,12].map(i=>op('n',i,i==1?'À vista':i+'x',r.n==i)).join('')+(r.n>1?`<button class="fin-op" onclick="finNvX('tot',${n.fx.tot?0:/\d\s*(x|vezes)\s*(de\s*)?(r\$\s*)?\d/i.test(n.tx)?2:1})">${n.fx.tot?'Desfazer':/\d\s*(x|vezes)\s*(de\s*)?(r\$\s*)?\d/i.test(n.tx)?finR(r.v/r.n)+' é o total':finR(r.v)+' é cada parcela'}</button>`:'');
 return `<div class="fin-pv"><div class="num" style="${r.k=='r'?'color:var(--ok)':''}">${finRs(r.v,r.k)}</div><b class="fin-pt">${esc(r.t)}</b>${r.n>1?`<p class="leg">${r.n} parcelas de ${finR(Math.floor(r.v/r.n))}, uma por mês</p>`:''}
 <div class="fin-chs">${r.k!='t'?ch('c',N[r.c]):''}${ch('d',finDiaTxt(r.d))}${r.k=='g'?ch('n',r.n>1?r.n+'x':'À vista')+ch('m',r.m?FIN_M[r.m][0].toUpperCase()+FIN_M[r.m].slice(1):'Como pagou'):''}</div>${p?`<div class="fin-chs fin-ab">${p}</div>`:''}
 <div class="seg fin-tp">${[['g','Gasto'],['r','Entrada'],['t','Guardado']].map(x=>`<button class="${r.k==x[0]?'on':''}" aria-pressed="${r.k==x[0]}" onclick="finNvX('k','${x[0]}')">${x[1]}</button>`).join('')}</div></div>
 <button class="btn larga" onclick="finNvS()">${r.k=='r'?'Salvar entrada':r.k=='t'?'Salvar guardado':'Salvar gasto'}</button>`}
function finNvA(k){FIN.nv.ab=FIN.nv.ab==k?'':k;finMiolo('finpv',finNvP())}
function finNvX(k,v){const f=FIN.nv.fx;if(k=='d'&&!finDv(v))return;f[k]=k=='n'||k=='tot'?+v:v;if(k=='k')delete f.c;if(k!='tot'&&k!='n')FIN.nv.ab='';finMiolo('finpv',finNvP())}
function finPoe(t){const e=document.getElementById('fintx');FIN.nv.tx=t;FIN.nv.fx={};if(e){e.value=t;finNvI(e)}}
function finEx(b){finPoe(b.textContent);finFoco('fintx')}
function finNvS(){const n=FIN.nv,D=finD(),r=finNvR();if(!r)return finFoco('fintx');if(r.varios)return finRevisa(r.varios,'Texto do banco',r.fora,'b');if(r.nada||!r.v)return;
 if(n.fx.c&&r.k=='g')finAprende(D,r.t,r.c);const c=finCasa(D,finSoma(D),r);if(c&&r.n==1){r.cf=c.id;r.cm=r.d.slice(0,7)}const q=finLigaE(D,finSoma(D),r);
 if(r.k=='t'){const o=D.ob.find(x=>x.tp=='r');if(o)r.ob=o.id}
 const o=n.b?'b':n.vz?'v':'m';FIN.m=r.d.slice(0,7)<=hoje().slice(0,7)?r.d.slice(0,7):FIN.m;finGuarda(D,[r],o,(c&&r.cf?'Conta '+c.n+' paga':q?q.n+' caiu: '+finR(r.v):r.t+', '+finR(r.v)))}
/* Gastos que mais se repetem nos últimos 90 dias */
function finFreq(D){const a=addD(hoje(),-90),M=new Map();D.l.forEach(e=>{if(e.k!='g'||e.d<a||e.cf||e.pa||e.d>hoje())return;const k=finChave(e.t);if(!k)return;const x=M.get(k)||{n:0,v:new Map(),t:e.t,c:e.c,m:e.m,u:''};x.n++;x.v.set(e.v,(x.v.get(e.v)||0)+1);if(e.d>=x.u){x.u=e.d;x.t=e.t;x.c=e.c;x.m=e.m;x.l=e.v}M.set(k,x)});
 return FIN.fq=[...M.values()].filter(x=>x.n>1).sort((a,b)=>b.n-a.n).slice(0,5).map(x=>{const t=[...x.v].sort((a,b)=>b[1]-a[1])[0];return{t:x.t,v:t[1]>1?t[0]:x.l,c:x.c,m:x.m}})}
function finRep(i){const x=(FIN.fq||[])[i];if(!x)return;finPoe(x.t+' '+finNu(x.v));Object.assign(FIN.nv.fx,{c:x.c},x.m?{m:x.m}:{});finMiolo('finpv',finNvP())}
/* Voz: quem transcreve é o próprio navegador */
function finVozPara(){const v=FIN.voz;FIN.voz=null;if(v)try{v.stop()}catch(e){}}
function finVoz(){if(FIN.voz){finVozPara();return finFolhaR()}const C=window.webkitSpeechRecognition||window.SpeechRecognition;if(!C)return;const v=new C();v.lang='pt-BR';v.interimResults=true;v.maxAlternatives=1;
 v.onresult=e=>{let t='';for(let i=0;i<e.results.length;i++)t+=e.results[i][0].transcript;if(FIN.nv){FIN.nv.vz=1;finPoe(t.trim())}};
 v.onerror=e=>{FIN.voz=null;finFolhaR();finAviso({'not-allowed':'O microfone está bloqueado. Libere nas permissões do site.','service-not-allowed':'O microfone está bloqueado. Libere nas permissões do site.',network:'A voz precisa de internet neste aparelho.','no-speech':'Não ouvi nada. Toque no microfone e fale de novo.'}[e.error]||'Não consegui ouvir. Tente de novo ou escreva.')};
 v.onend=()=>{if(FIN.voz===v){FIN.voz=null;finFolhaR()}};try{v.start();FIN.voz=v;finFolhaR();finAviso('Pode falar. O navegador transforma a fala em texto.')}catch(e){FIN.voz=null}}

/* ---------- Colar do banco e receber do Android ---------- */
function finCola(){finNovo('');const e=document.getElementById('fintx');if(!navigator.clipboard||!navigator.clipboard.readText)return;navigator.clipboard.readText().then(t=>{if(!FIN.nv||!t||!t.trim())return;if(finEhBanco(t)||/r\$\s*\d/i.test(t)){finPoe(t)}else finAviso('O que está copiado não parece um aviso de compra. Cole ou escreva no campo.')}).catch(()=>{finAviso('Segure o dedo no campo e escolha Colar.')})}
/* O Android chama esta função quando a pessoa compartilha um texto com o app */
function finRecebe(t){FIN.pend=String(t||'').slice(0,20000);if(!FIN.pend.trim())return;if(typeof navGo=='function')navGo('f');else{S.tab='f';render()}}
function finPend(){if(!FIN.pend||!finPode())return;const t=FIN.pend;FIN.pend='';finNovo(t)}

/* ---------- Importar extrato ---------- */
function finArq(){let e=document.getElementById('finfl');if(!e){e=document.createElement('input');e.type='file';e.id='finfl';e.className='vh';e.tabIndex=-1;e.accept='.ofx,.csv,.txt,text/csv,application/x-ofx,application/vnd.ms-excel,text/plain,application/octet-stream,*/*';e.setAttribute('aria-label','Arquivo do extrato');e.onchange=()=>{const f=e.files[0];e.value='';if(f)finLeArq(f)};document.body.appendChild(e)}e.click()}
function finLeArq(f){if(f.size>6e6)return finAviso('Arquivo muito grande. Exporte um período menor no app do banco.');const r=new FileReader();r.onerror=()=>finAviso('Não consegui abrir o arquivo.');r.onload=()=>finLeTexto(finDecod(r.result),f.name);r.readAsArrayBuffer(f)}
function finLeTexto(tx,nome){let r;try{r=/<OFX>|<STMTTRN>/i.test(tx)?finOfx(tx):finCsv(tx,nome)}catch(e){r={l:[],fora:0}}
 if(!r.l.length)return finFolha('Importar extrato',()=>`<p>Não achei lançamentos em <b>${esc(String(nome||'arquivo').slice(0,80))}</b>.</p><p class="leg">No app do banco, procure por “Exportar extrato” e escolha OFX ou CSV. Arquivo PDF não funciona aqui.</p><button class="btn larga" onclick="finArq()">Escolher outro arquivo</button>`);
 finRevisa(r.l,String(nome||'').slice(0,80),r.fora,'x')}
function finRevisa(l,nome,fora,o){const D=finD();finCompara(D,l);l.sort((a,b)=>a.d<b.d?1:a.d>b.d?-1:0);const cf=l.some(r=>r.st!='n'&&r.st!='r');FIN.rv={l,nome,fora,o,ab:l.some(r=>r.st=='n')?'n':cf?'c':'r',lim:40,ed:-1};const e=document.getElementById('finfo');if(e){MOD='';FIN.re=null;document.getElementById('pop').innerHTML=''}finFolha('Conferir antes de salvar',finRvH)}
const finRvG=r=>r.st=='r'?'r':r.st=='c'?'c':'n';
function finRvH(){const R=FIN.rv,l=R.l,n={n:0,c:0,r:0};let on=0,g=0,e=0,sc=0;l.forEach(r=>{n[finRvG(r)]++;if(r.on){on++;if(r.k=='g'){g+=r.v;if(r.c=='out')sc++}else if(r.k=='r')e+=r.v}});
 const vis=l.map((r,i)=>[r,i]).filter(x=>finRvG(x[0])==R.ab);if(R.ab=='n')vis.sort((a,b)=>(b[0].k=='g'&&b[0].c=='out')-(a[0].k=='g'&&a[0].c=='out'));
 const ds=l.map(r=>r.d).sort();
 return `<p class="leg fin-rn">${esc(R.nome)}, de ${finDiaTxt(ds[0]).toLowerCase()} a ${finDiaTxt(ds[ds.length-1]).toLowerCase()}. ${finR(g)} em gastos e ${finR(e)} em entradas.${R.fora?' '+R.fora+(R.fora>1?' linhas não eram lançamentos.':' linha não era lançamento.'):''}</p>
 <div class="seg">${[['n','Novos'],['c','Conferir'],['r','Repetidos']].map(x=>`<button class="${R.ab==x[0]?'on':''}" onclick="FIN.rv.ab='${x[0]}';FIN.rv.lim=40;FIN.rv.ed=-1;finFolhaR()">${x[1]} ${n[x[0]]}</button>`).join('')}</div>
 ${R.ab=='c'&&n.c?'<p class="leg">Estes ficam de fora, a não ser que você marque.</p>':R.ab=='n'&&sc?`<p class="leg">${sc} sem categoria. Toque para escolher: vale para todos do mesmo lugar, agora e nos próximos.</p>`:''}
 <div class="fin-rv">${vis.slice(0,R.lim).map(([r,i])=>`<div class="fin-ri"><input type="checkbox" id="finr${i}" ${r.on?'checked':''} onchange="finRvO(${i},this.checked)" aria-label="Salvar ${esc(r.t)}"><button class="fin-rt" aria-expanded="${R.ed==i}" onclick="finRvE(${i})"><b>${esc(r.t)}</b><small>${finDiaTxt(r.d)}${r.k=='g'?`, <span class="${r.c=='out'?'fin-sc':''}">${FIN_C[r.c]}</span>`:', '+FIN_E[r.c]}${r.pa?`, parcela ${+r.pa[0]} de ${+r.pa[1]}`:''}${r.y&&r.y!='Sem categoria'?`<br>${esc(r.y)}`:''}</small></button><span class="v" style="${r.k=='r'?'color:var(--ok)':''}">${finRs(r.v,r.k)}</span></div>${R.ed==i?`<div class="fin-chs fin-ab">${Object.keys(r.k=='r'?FIN_E:FIN_C).map(c=>`<button class="fin-op${r.c==c?' sel':''}" onclick="finRvC(${i},'${c}')">${(r.k=='r'?FIN_E:FIN_C)[c]}</button>`).join('')}</div>`:''}`).join('')||'<p class="vazio">Nada aqui.</p>'}</div>
 ${vis.length>R.lim?`<button class="ghost larga" onclick="FIN.rv.lim+=80;finFolhaR()">Mostrar mais ${Math.min(80,vis.length-R.lim)}</button>`:''}
 ${R.o=='x'?`<button class="fin-lk" onclick="finRvI()">Entradas e gastos vieram trocados? Inverter</button>`:''}
 <div class="fin-pe"><button class="btn larga" ${on?'':'disabled'} onclick="finRvS()">${on?`Salvar ${on} ${on>1?'lançamentos':'lançamento'}`:'Nada marcado para salvar'}</button></div>`}
function finRvO(i,v){FIN.rv.l[i].on=v?1:0;finFolhaR()}
function finRvE(i){FIN.rv.ed=FIN.rv.ed==i?-1:i;finFolhaR()}
function finRvC(i,c){const R=FIN.rv,r=R.l[i],k=finChave(r.t);if(r.k=='g'){R.l.forEach(x=>{if(x.k=='g'&&finChave(x.t)==k)x.c=c});finAprende(finD(),r.t,c);finSalva()}else r.c=c;R.ed=-1;finFolhaR()}
function finRvI(){const R=FIN.rv;R.l.forEach(r=>{r.k=r.k=='g'?'r':'g';delete r.cf;delete r.cm;delete r.x;delete r.y});finCompara(finD(),R.l);R.ab='n';finFolhaR()}
function finRvS(){const R=FIN.rv,D=finD(),l=R.l.filter(r=>r.on);if(!l.length)return;const mx=l.reduce((a,r)=>r.d>a?r.d:a,'');FIN.m=mx.slice(0,7)>hoje().slice(0,7)?hoje().slice(0,7):mx.slice(0,7);finGuarda(D,l,R.o,l.length+(l.length>1?' lançamentos salvos':' lançamento salvo'))}

/* ---------- Tela do mês ---------- */
function finTela(){if(!finPode())return cofTela();const D=finD(),h=hoje(),mh=h.slice(0,7);
 if(FIN.pend)setTimeout(finPend,0);
 if(FIN.re&&MOD.includes('id="finfo"')){MOD=FIN.re();const a=document.activeElement;if(a&&a.id&&a.closest&&a.closest('#finfo')){const p=a.selectionStart;setTimeout(()=>{const b=document.getElementById(a.id);if(b&&b!=document.activeElement){b.focus();try{b.setSelectionRange(p,p)}catch(e){}}},0)}}else if(FIN.voz&&!MOD)finVozPara();
 if(!Object.keys(D.orc).length)return finIni(D);
 if(!FIN.m||!/^\d{4}-\d{2}$/.test(FIN.m))FIN.m=mh;const m=FIN.m,A=finSoma(D),R=finMesR(D,A,m);setTimeout(()=>{try{if(finPode())finSemana(finD())}catch(e){}},0);
 const ult=Object.keys(A.M).sort().pop()||mh,mx=ult>mh?ult:mh;
 return `<div class="l-fin fin"><div class="cab fin-top"><div class="fin-nav"><button class="icb" aria-label="Mês anterior" onclick="finVai(-1)">${FIN_I.e}</button><h1>${finNm(m)}</h1><button class="icb" aria-label="Próximo mês" onclick="finVai(1)" ${m>=finMesN(mx,1)?'disabled':''}>${FIN_I.d}</button></div><div class="fin-nav"><button class="icb" aria-label="${D.oc?'Mostrar valores':'Ocultar valores'}" aria-pressed="${!!D.oc}" onclick="finOlho()">${D.oc?FIN_I.olhof:FIN_I.olho}</button><button class="icb" aria-label="Ajustes de Finanças" onclick="finCfgAbre()">${FIN_I.cfg}</button></div></div>
 ${finTopo(D,R)}
 <div class="fin-ac"><button class="btn larga" onclick="finNovo()">Anotar gasto</button><div><button class="ghost" onclick="finCola()">${FIN_I.cola}Colar do banco</button><button class="ghost" onclick="finArq()">${FIN_I.arq}Importar extrato</button></div></div>
 ${finEntra(D,R)}${finContas(D,R)}${finOnde(D,A,R)}${finSeis(D,A,m,mh)}${finObjs(D,A)}
 <section class="sec" id="finls"><div class="cab"><h2>Lançamentos</h2>${R.a.r&&!FIN.f?`<span class="leg">Entrou ${finR(R.a.r,1)}</span>`:''}</div><div class="fin-bs"><input id="finq" type="search" placeholder="Buscar em todos os meses" aria-label="Buscar lançamento" value="${esc(FIN.q)}" oninput="FIN.q=this.value;FIN.nl=30;finLs()"></div><div id="finl">${finLista(D,R)}</div></section></div>`}
function finVai(n){FIN.m=finMesN(FIN.m||hoje().slice(0,7),n);FIN.f='';FIN.nl=30;render()}
function finIr(m){if(!/^\d{4}-\d{2}$/.test(m))return;FIN.m=m;FIN.f='';FIN.nl=30;render();const a=document.getElementById('app');if(a)a.scrollTop=0}
function finOlho(){const D=finD();D.oc=D.oc?0:1;finSalva();render()}
/* O topo: quanto resta, e duas linhas com a mesma medida. A dourada é o mês que passou; a azul é o dinheiro que saiu. */
function finTopo(D,R){const f=finFrase(R),pc=x=>Math.max(0,Math.min(100,x*100)).toFixed(2);if(!R.orc)return `<p>Falta dizer quanto você tem para o mês.</p><button class="btn" onclick="finOrcAbre()">Definir orçamento</button>`;
 const pu=R.a.u/R.orc,pp=Math.min(R.prev/R.orc,Math.max(0,1-pu)),t=R.dia/R.fim;
 const n=R.st=='a'?(R.livre<0?['R$\u00a0'+(D.oc?'•••':finNu(R.livre,1)),'acima do orçamento']:[finR(Math.floor(R.livre/100)*100,1),'livres até dia '+R.fim]):R.st=='p'?[finR(Math.abs(R.livre),1),R.livre<0?'acima do orçamento':'sobraram']:[finR(R.a.u+R.prev,1),'já comprometidos'];
 const es=R.ct.map(x=>`<i class="fin-es ${x.s}" style="left:${pc((+x.d.slice(8)-.5)/R.fim)}%"></i>`).join('');
 return `<div class="fin-hr"><p class="num g${R.livre<0?' fin-ne':''}">${n[0]}<small>${n[1]}</small></p>${R.st=='a'&&R.livre>0?`<p class="fin-pd"><b>${finR(R.pd,R.pd%100?0:1)}</b> por dia</p>`:''}</div>
 <div class="fin-tr"><div class="row"><small>${R.st=='a'?'O mês está no dia '+R.dia+' de '+R.fim:R.st=='p'?'Mês encerrado':'Ainda não começou'}</small>${R.ct.length?`<small>${R.ct.filter(x=>x.p).length} de ${R.ct.length} ${R.ct.length>1?'contas pagas':'conta paga'}</small>`:''}</div>
 <div class="fin-ln" role="img" aria-label="Passaram ${Math.round(t*100)}% do mês"><b style="width:${pc(R.st=='a'?(R.dia-.5)/R.fim:t)}%"></b>${es}${R.st=='a'?`<em style="left:${pc((R.dia-.5)/R.fim)}%"></em>`:''}</div>
 <div class="fin-gs" role="img" aria-label="Usou ${Math.round(pu*100)}% do orçamento">${pu>0?`<i style="width:${pc(pu)}%"></i>`:''}${pp>0?`<i class="pv" style="width:${pc(pp)}%"></i>`:''}</div>
 <div class="row fin-lp"><small>${R.st=='f'?'Parcelas':'Saiu'} ${finR(R.a.u,1)}</small>${R.prev?`<small class="pv">${finR(R.prev,1)} em contas</small>`:''}<small>de ${finR(R.orc,1)}</small></div></div>
 ${f?`<p class="fin-fr ${f[0]}">${f[1]}</p>`:''}${finFalta(D,R)}`}

/* ---------- Entradas do mês na tela ---------- */
/* Dinheiro que ainda não caiu não é dinheiro na mão: o app diz quanto sobra sem ele */
function finFalta(D,R){if(!R.au||R.st!='a'||!R.cai)return '';const s=R.livre-R.cai;return `<p class="leg fin-fl">Esse valor conta com ${finR(R.cai,1)} que ainda não caíram. ${s>=0?`Só com o que já caiu, restam ${finR(Math.floor(s/100)*100,1)}.`:`Só com o que já caiu, faltam ${finR(-s,1)}.`}</p>`}
function finEntra(D,R){const h=hoje(),add=`<button class="icb" aria-label="Adicionar entrada" onclick="finEnAbre()">${FIN_I.mais}</button>`,av=Object.create(null);R.a.ix.forEach(e=>{if(e.k=='r'&&!e.en){const a=av[e.c]||(av[e.c]={v:0,n:0,id:e.id});a.v+=e.v;a.n++}});const ks=Object.keys(av).sort((a,b)=>av[b].v-av[a].v);
 if(!R.en.length&&!ks.length)return `<section class="sec"><h2>Entradas do mês</h2><p class="leg">Salário, comissão, vale, renda extra: preencha uma vez e marque quando cair.</p><button class="ghost" onclick="finRenda()">${FIN_I.mais}Preencher minha renda</button></section>`;
 const tt=R.rc+R.cai,pc=tt?Math.min(100,R.rc/tt*100):0;
 return `<section class="sec"><div class="cab"><h2>Entradas do mês</h2><div class="fin-nav">${R.cai?`<span class="leg">${finR(R.cai,1)} a cair</span>`:''}${add}</div></div>
 ${tt?`<div class="fin-eb" role="img" aria-label="Caiu ${Math.round(pc)}% do previsto"><i style="width:${pc.toFixed(2)}%"></i></div><div class="row fin-lp"><small>Caiu ${finR(R.rc,1)}</small>${R.cai?`<small>de ${finR(tt,1)}</small>`:''}</div>`:''}
 <ol class="linha fin-ct">${R.en.map(x=>{const c=x.c,q=Math.round((parse(x.d)-parse(h))/864e5),n=+x.d.slice(8),tx=x.p?'Caiu, '+finDiaTxt(x.p.d).toLowerCase():R.st=='p'?'Não foi marcada':x.s=='at'?`Era para cair dia ${n}`:x.s=='ho'?'Cai hoje':q==1?'Cai amanhã':`Cai dia ${n}`,j=finJ(c.id),tp=finSA(FIN_E[c.c]).includes(finSA(c.n))?'':FIN_E[c.c];
  return `<li class="est ${x.s}${x.p?' ok':''}"><button class="no" aria-label="${x.p?'Desmarcar':'Marcar que caiu'}: ${esc(c.n)}" onclick="finEnCaiu('${j}')"><i>${FIN_I.ok}</i></button><div class="row"><button class="t fin-cb" onclick="finEnAbre('${j}')"><b>${esc(c.n)}</b><small>${tx}${c.nf?', fora do orçamento':tp?', '+tp.toLowerCase():''}</small></button>${!x.p&&['at','ho','pr'].includes(x.s)&&R.st!='f'?`<button class="ghost fin-pg" onclick="finEnCaiu('${j}')">Recebi</button>`:''}<span class="v">${finR(x.v)}</span></div></li>`}).join('')}${ks.map(k=>`<li class="est ok"><span class="no" aria-hidden="true"><i>${FIN_I.ok}</i></span><div class="row"><button class="t fin-cb" onclick="${av[k].n==1?`finEdita('${finJ(av[k].id)}')`:`finVeE('${k}')`}"><b>${FIN_E[k]}</b><small>${av[k].n==1?'Sem previsão':av[k].n+' entradas sem previsão'}</small></button><span class="v">${finR(av[k].v)}</span></div></li>`).join('')}</ol><button class="fin-lk" onclick="finRenda()">Editar minha renda</button>
 ${R.en.length&&!D.om&&R.st!='p'?`<p class="leg fin-so">${tt==R.orc?'Seu orçamento é um valor fixo.':`Seu orçamento é ${finR(R.orc,1)} e as entradas somam ${finR(tt,1)}.`} <button class="fin-lk in" onclick="finEnUsa()">Usar a soma das entradas</button></p>`:''}</section>`}
function finVeE(k){FIN.q=FIN_E[k];FIN.f='';FIN.nl=30;render();const e=document.getElementById('finls');if(e)e.scrollIntoView({block:'start'})}
function finEnUsa(){const D=finD(),a=D.om;finEnAuto();render();finAviso('O orçamento agora é a soma das entradas','Desfazer',()=>{finD().om=a;finSalva();render()})}
/* Caiu: pergunta o valor, porque comissão, vale e desconto na folha mudam todo mês */
function finEnCaiu(id){const D=finD(),c=D.en.find(x=>x.id==id);if(!c)return;const h=hoje(),m=FIN.m||h.slice(0,7),p=finSoma(D).pe[id+'|'+m];
 if(p){D.l=D.l.filter(e=>e!==p);finSalva();render();return finAviso(c.n+' voltou para a cair','Desfazer',()=>{finD().l.push(p);finSalva();render()})}
 const pv=finEnD(c,m),d=m<h.slice(0,7)?pv:h;finPede(c.n,'Quanto caiu',finEnV(c,m),`Estava previsto ${finR(finEnV(c,m))}. Mude se veio outro valor.`,v=>{if(!v){finErro('finv1','Coloque o valor que caiu');return false}const r={d,v,t:c.n,k:'r',c:c.c,en:id,cm:m,n:1};if(c.nf)r.nf=1;const e=finCria(finD(),r,'f')[0];finSalva();const x=finPremioR();setTimeout(()=>finAviso(c.n+' caiu: '+finR(v)+(x?' (+'+x+' XP)':''),'Desfazer',()=>finTira([e.id])),0)})}
const FIN_SUGE=[['Salário','sal',5,1],['Comissão','com',10],['Vale alimentação','val',1],['Vale transporte','vtr',1],['Renda extra','ext',15],['Férias','fer',1,0,1],['13º salário','dec',20,0,1],['Benefício','ben',5],['Aluguel recebido','alu',10]];
function finEnAbre(id){const c=id&&finD().en.find(x=>x.id==id),h=hoje(),m=FIN.m||h.slice(0,7),m1=m<h.slice(0,7)?h.slice(0,7):m;FIN.nx=c?Object.assign({},c,{uma:!!(c.an||c.ini&&c.ini==c.fim)}):{n:'',v:0,dia:5,c:'sal',novo:1};const x=FIN.nx;if(x.uma)x.dt=finEnD(x,x.ini);else x.dt=finDia(m1,Math.max(+h.slice(8),1));const p=c&&finSoma(finD()).pe[c.id+'|'+m];if(p){x.pv=p.v;x.pi=p.id}
 finFolha(c?'Entrada':'Nova entrada',()=>{const pd=x.pd&&!x.uma,v=x.vt!=null?finNum(x.vt):x.v;
  return `${x.novo?`<div class="fin-chs" style="margin-bottom:14px">${FIN_SUGE.map((s,i)=>`<button class="fin-op${x.n==s[0]?' sel':''}" onclick="finEnSug(${i})">${s[0]}</button>`).join('')}</div>`:''}<label class="campo"><span>Nome</span><input id="finn1" maxlength="40" value="${esc(x.n)}" oninput="FIN.nx.n=this.value" autocomplete="off"></label><div class="fin-2"><label class="campo"><span>${pd?'Valor por dia útil':'Valor'}</span><input id="finn2" inputmode="decimal" value="${x.vt!=null?esc(x.vt):x.v?finNu(x.v):''}" placeholder="0,00" oninput="FIN.nx.vt=this.value" autocomplete="off"></label><label class="campo"><span>Tipo</span><select id="finn4" onchange="FIN.nx.c=this.value">${Object.keys(FIN_E).map(k=>`<option value="${k}" ${x.c==k?'selected':''}>${FIN_E[k]}</option>`).join('')}</select></label></div>
  <div class="seg fin-sg">${[['Todo mês',0,0],['Todo ano',1,1],['Uma vez só',1,0]].map(t=>{const on=!!x.uma==!!t[1]&&!!(x.uma&&x.an)==!!t[2];return `<button class="${on?'on':''}" aria-pressed="${on}" onclick="FIN.nx.uma=${t[1]};FIN.nx.an=${t[2]};finFolhaR()">${t[0]}</button>`}).join('')}</div>${x.uma?`<label class="campo"><span>Data em que cai</span><input id="finn3" type="date" value="${esc(x.dt)}" onchange="FIN.nx.dt=this.value"></label>`:`<div class="fin-2"><label class="campo"><span>Cai no dia</span><input id="finn3" inputmode="numeric" maxlength="2" value="${esc(x.dia)}" oninput="FIN.nx.dia=this.value" autocomplete="off"></label><label class="campo"><span>Contado em</span><select id="finn5" onchange="FIN.nx.du=+this.value;finFolhaR()"><option value="0">Dias corridos</option><option value="1" ${x.du?'selected':''}>Dias úteis</option></select></label></div>
  <label class="reg fin-sw"><span><b>Valor por dia útil</b><small>${pd&&v>0?`${finUteis(m1).length} dias úteis em ${finNm(m1).toLowerCase()}: ${finR(Math.abs(v)*finUteis(m1).length)}`:'Como vale transporte pago por dia trabalhado'}</small></span><input type="checkbox" ${x.pd?'checked':''} onchange="FIN.nx.pd=this.checked?1:0;finFolhaR()"></label>`}
  <label class="reg fin-sw"><span><b>Conta no orçamento</b><small>Desligue se o dinheiro não fica com você</small></span><input type="checkbox" ${x.nf?'':'checked'} onchange="FIN.nx.nf=this.checked?0:1"></label>
  ${x.pv?`<p class="leg">Caiu neste mês: ${finR(x.pv)}. <button class="fin-lk in" onclick="finEdita('${finJ(x.pi)}')">Corrigir o valor que caiu</button></p>`:''}<div class="fin-pe">${x.novo?'':`<button class="ghost fin-del" onclick="finEnDel('${finJ(x.id)}')">Encerrar</button>`}<button class="btn t" onclick="finEnS()">Salvar entrada</button></div>`})}
function finEnSug(i){const s=FIN_SUGE[i],x=FIN.nx;x.n=s[0];x.c=s[1];x.dia=s[2];x.du=s[3]?1:0;x.pd=s[1]=='vtr'?1:0;x.uma=s[4]?1:0;x.an=s[1]=='dec'?1:0;finFolhaR();finFoco('finn2')}
/* Entrada recém-cadastrada que já caiu e estava anotada solta: liga as duas em vez de contar em dobro */
function finEnAcha(D,c,m){const v=finEnV(c,m),q=D.l.find(e=>e.k=='r'&&!e.en&&e.d.slice(0,7)==m&&e.c==c.c&&Math.abs(e.v-v)<=v*.1);if(q){q.en=c.id;q.cm=m;if(c.nf)q.nf=1}return q}
function finEnS(){const x=FIN.nx,D=finD(),h=hoje().slice(0,7),v=Math.abs((x.vt!=null?finNum(x.vt):x.v)||0),n=x.n.trim();let dia=parseInt(x.dia,10);if(!n)return finErro('finn1','Dê um nome para a entrada');if(!v)return finErro('finn2','Coloque o valor, pode ser aproximado');
 if(x.uma){if(!finDv(x.dt))return finErro('finn3','Escolha a data');dia=+x.dt.slice(8)}else if(!(dia>=1&&dia<=(x.du?15:31)))return finErro('finn3',x.du?'O dia útil vai de 1 a 15':'O dia vai de 1 a 31');
 const o={n,v,c:x.c,dia,du:x.du&&!x.uma?1:0,pd:x.pd&&!x.uma?1:0,nf:x.nf?1:0};if(x.uma){o.ini=x.dt.slice(0,7);if(x.an)o.an=1;else o.fim=o.ini}let id=x.id;
 if(x.novo){id=finId();D.en.push(Object.assign({id,ini:h},o))}else{const c=D.en.find(y=>y.id==id);if(!c)return finFecha();if(!x.uma&&(c.an||c.ini&&c.ini==c.fim)){delete c.fim;if(c.ini>h)c.ini=h}delete c.an;if(x.an&&x.uma)delete c.fim;const mf=!!c.nf!=!!o.nf;Object.assign(c,o);if(mf)D.l.forEach(e=>{if(e.en==id&&(e.cm||e.d.slice(0,7))>=h){if(o.nf)e.nf=1;else delete e.nf}})}
 const q=x.novo&&finEnAcha(D,D.en.find(y=>y.id==id),x.uma?o.ini:h);
 finSalva();finFecha();finAviso(q?n+' salva, e já marquei a que caiu':'Entrada salva')}
/* ---------- Minha renda: preenche uma vez, vale todo mês ---------- */
const FIN_RD=[['sal','Salário',5,1],['com','Comissão',10,0],['val','Vale alimentação',1,0],['vtr','Vale transporte',1,1,1]];
function finRenda(){const D=finD(),h=hoje(),m=h.slice(0,7),us=new Set(),viva=c=>!c.fim||c.fim>=m,R=FIN.rd={au:D.om||!Object.keys(D.orc).length?1:0,s:{},us};
 FIN_RD.forEach(t=>{const c=D.en.find(c=>c.c==t[0]&&viva(c)&&!c.an&&!(c.ini&&c.ini==c.fim));if(c)us.add(c.id);R.s[t[0]]=c?{on:1,id:c.id,v:finNu(c.v),dia:c.dia,du:c.du?1:0,pd:c.pd?1:0,nf:c.nf?1:0}:{on:0,v:'',dia:t[2],du:t[3],pd:t[4]||0,nf:0}});
 const d=['11','12'].map(k=>D.en.find(c=>c.c=='dec'&&viva(c)&&c.ini&&(c.an||c.ini==c.fim)&&c.ini.slice(5)==k));d.forEach(c=>c&&us.add(c.id));R.dec={on:d.some(Boolean)?1:0,id:d.map(c=>c?c.id:''),v:d.map(c=>c?finNu(c.v):d.some(Boolean)?'':null)};
 const f=D.en.find(c=>c.c=='fer'&&c.ini&&(c.an||c.ini==c.fim)&&(c.an||c.ini>=m));if(f)us.add(f.id);R.fer=f?{on:1,id:f.id,v:finNu(f.v),dt:finEnD(f,f.ini)}:{on:0,v:'',dt:''};
 finFolha('Minha renda',finRdH)}
const finRdV=x=>Math.abs(finNum(x)||0);
/* Sem valor digitado, o 13º acompanha o salário: metade em cada parcela */
const finRdDec=i=>{const R=FIN.rd,v=R.dec.v[i];if(v!=null)return finRdV(v);const s=R.s.sal.on?finRdV(R.s.sal.v):0;return i?Math.floor(s/2):Math.ceil(s/2)};
function finRdT(){const R=FIN.rd,m=hoje().slice(0,7);let t=0;FIN_RD.forEach(([k])=>{const x=R.s[k];if(x.on&&!x.nf)t+=finRdV(x.v)*(x.pd?finUteis(m).length:1)});finD().en.forEach(c=>{if(!R.us.has(c.id)&&!c.nf&&!c.an&&!(c.ini&&c.ini==c.fim)&&(!c.fim||c.fim>=m))t+=finEnV(c,m)});return t}
function finRdM(){const e=document.getElementById('finrt');if(e)e.textContent=finR(finRdT());[0,1].forEach(i=>{const d=document.getElementById('finrd'+i);if(d&&FIN.rd.dec.v[i]==null)d.value=finRdDec(i)?finNu(finRdDec(i)):''})}
function finRdLiga(k,on){const R=FIN.rd,x=R.s[k]||R[k];x.on=on?1:0;finFolhaR();finRdM();if(on&&R.s[k])finFoco('finr-'+k)}
function finRdH(){const R=FIN.rd,D=finD(),m=hoje().slice(0,7),sw=(k,n,x,sub)=>`<label class="reg fin-sw"><span><b>${n}</b>${sub?`<small>${sub}</small>`:''}</span><input type="checkbox" ${x.on?'checked':''} onchange="finRdLiga('${k}',this.checked)"></label>`,ot=D.en.filter(c=>!R.us.has(c.id)&&(!c.fim||c.fim>=m));
 return `<p class="leg">Preencha uma vez. Todo mês já começa com isso previsto, e você só toca em Recebi.</p>
 ${FIN_RD.map(([k,n])=>{const x=R.s[k];return `<div class="fin-rd">${sw(k,n,x)}${x.on?`<div class="fin-3"><label class="campo"><span>${x.pd?'Por dia útil':'Por mês'}</span><input id="finr-${k}" inputmode="decimal" placeholder="0,00" value="${esc(x.v)}" oninput="FIN.rd.s.${k}.v=this.value;finRdM()" autocomplete="off"></label><label class="campo"><span>Cai no dia</span><input id="finrx-${k}" inputmode="numeric" maxlength="2" value="${esc(x.dia)}" oninput="FIN.rd.s.${k}.dia=this.value" autocomplete="off"></label><label class="campo"><span>Contado em</span><select onchange="FIN.rd.s.${k}.du=+this.value"><option value="0">corridos</option><option value="1" ${x.du?'selected':''}>úteis</option></select></label></div>${k=='vtr'?`<div class="seg fin-sg">${[[1,'Valor por dia'],[0,'Valor do mês']].map(t=>`<button class="${x.pd==t[0]?'on':''}" aria-pressed="${x.pd==t[0]}" onclick="FIN.rd.s.vtr.pd=${t[0]};finFolhaR();finRdM()">${t[1]}</button>`).join('')}</div>`:''}${k=='val'||k=='vtr'?`<label class="fin-ck"><input type="checkbox" ${x.nf?'':'checked'} onchange="FIN.rd.s.${k}.nf=this.checked?0:1;finRdM()"><span>Conta no meu orçamento</span></label>`:''}`:''}</div>`}).join('')}
 <div class="fin-rd">${sw('dec','13º salário',R.dec,R.dec.on?'':'Todo ano, em novembro e dezembro')}${R.dec.on?`<div class="fin-2">${[0,1].map(i=>`<label class="campo"><span>${i?'2ª parcela, dezembro':'1ª parcela, novembro'}</span><input id="finrd${i}" inputmode="decimal" placeholder="0,00" value="${esc(R.dec.v[i]!=null?R.dec.v[i]:finRdDec(i)?finNu(finRdDec(i)):'')}" oninput="FIN.rd.dec.v[${i}]=this.value" autocomplete="off"></label>`).join('')}</div><p class="leg">Sugestão: metade do salário em cada uma. A segunda costuma vir menor, por causa dos descontos.</p>`:''}</div>
 <div class="fin-rd">${sw('fer','Férias',R.fer)}${R.fer.on?`<div class="fin-2"><label class="campo"><span>Quanto cai</span><input id="finr-fer" inputmode="decimal" placeholder="0,00" value="${esc(R.fer.v)}" oninput="FIN.rd.fer.v=this.value" autocomplete="off"></label><label class="campo"><span>Quando cai</span><input id="finrx-fer" type="date" value="${esc(R.fer.dt)}" onchange="FIN.rd.fer.dt=this.value"></label></div><p class="leg">O salário costuma vir menor no mês das férias ou no seguinte. Acerte o valor ao tocar em Recebi.</p>`:''}</div>
 <h3 class="fin-h3">Outras</h3>${ot.map(c=>`<button class="reg" onclick="finRdS('${finJ(c.id)}')"><span><b>${esc(c.n)}</b><small>${c.an?'Todo ano, em '+FIN_MES[+c.ini.slice(5)-1].toLowerCase():c.ini&&c.ini==c.fim?'Uma vez, em '+finNm(c.ini).toLowerCase():'Todo mês'}</small></span><span class="v">${finR(c.v)}${c.pd?' por dia':''}</span></button>`).join('')}<button class="ghost fin-ro" onclick="finRdS('nova')">${FIN_I.mais}Adicionar outra</button>
 <label class="reg fin-sw"><span><b>Usar como orçamento</b><small>Desligado, vale o valor fixo que você definiu</small></span><input type="checkbox" ${R.au?'checked':''} onchange="FIN.rd.au=this.checked?1:0"></label>
 <div class="row fin-rs2"><span class="leg">Conta no orçamento de ${finNm(m).toLowerCase()}, fora férias e 13º</span><b class="num p" id="finrt">${finR(finRdT())}</b></div><button class="btn larga" onclick="finRdS()">Salvar minha renda</button>`}
function finRdS(vai){const R=FIN.rd,D=finD(),h=hoje(),m=h.slice(0,7);
 for(const[k]of FIN_RD){const x=R.s[k];if(!x.on)continue;if(!finRdV(x.v))return finErro('finr-'+k,'Coloque o valor ou desligue');const d=parseInt(x.dia,10);if(!(d>=1&&d<=(x.du?15:31)))return finErro('finrx-'+k,x.du?'O dia útil vai de 1 a 15':'O dia vai de 1 a 31')}
 if(R.dec.on&&!finRdDec(0)&&!finRdDec(1))return finErro('finrd0','Coloque o valor ou desligue');
 if(R.fer.on){if(!finRdV(R.fer.v))return finErro('finr-fer','Coloque o valor ou desligue');if(!finDv(R.fer.dt))return finErro('finrx-fer','Escolha a data')}
 const an=JSON.stringify([D.en,D.om,D.orc]),ant=D.l.filter(e=>e.k=='r').map(e=>[e,e.en,e.cm,e.nf]),A=finSoma(D);
 const tira=id=>{const i=D.en.findIndex(c=>c.id==id);if(i<0)return;const c=D.en[i];if(D.l.some(e=>e.en==id)){c.fim=A.pe[id+'|'+m]?m:finMesN(m,-1)}else D.en.splice(i,1)};
 const poe=(id,o,ini,mm)=>{let c=id&&D.en.find(c=>c.id==id);if(c){if(!!c.nf!=!!o.nf)D.l.forEach(e=>{if(e.en==id&&(e.cm||e.d.slice(0,7))>=m){if(o.nf)e.nf=1;else delete e.nf}});delete c.an;delete c.fim;Object.assign(c,o);if(ini)c.ini=ini}else{c=Object.assign({id:finId(),ini:ini||m},o);D.en.push(c);if(c.ini<=m)finEnAcha(D,c,m)}return c};
 FIN_RD.forEach(([k,n])=>{const x=R.s[k];if(!x.on)return x.id&&tira(x.id);const o={v:finRdV(x.v),c:k,dia:parseInt(x.dia,10),du:x.du?1:0,pd:x.pd?1:0,nf:x.nf?1:0};if(!x.id)o.n=n;poe(x.id,o)});
 /* Prazos do 13º: fim de novembro e dia 20 de dezembro. Passou deste ano, começa no próximo. */
 [0,1].forEach(i=>{const id=R.dec.id[i],v=R.dec.on?finRdDec(i):0;if(!v)return id&&tira(id);const k=i?'12':'11',c=id&&D.en.find(c=>c.id==id);if(c){c.v=v;c.an=1;delete c.fim;return}const y=+m.slice(0,4)+(m.slice(5)>k?1:0);poe('',{n:(i?'2ª':'1ª')+' parcela do 13º',v,c:'dec',dia:i?20:30,du:0,pd:0,nf:0,an:1},y+'-'+k)});
 if(!R.fer.on)R.fer.id&&tira(R.fer.id);else{const f=R.fer.dt.slice(0,7),c=poe(R.fer.id,{v:finRdV(R.fer.v),c:'fer',dia:+R.fer.dt.slice(8),du:0,pd:0},f);if(!c.n)c.n='Férias';c.fim=f}
 if(R.au){if(!D.om)D.om=m}else if(Object.keys(D.orc).length)D.om='';if(!Object.keys(D.orc).length){const t=finEnTot(D,finSoma(D),m)||finRdT();if(t)D.orc[m]=t}
 finSalva();finFecha();if(vai)return finEnAbre(vai=='nova'?'':vai);
 finAviso('Minha renda salva','Desfazer',()=>{const D=finD(),x=JSON.parse(an);D.en=x[0];D.om=x[1];D.orc=x[2];ant.forEach(([e,a,b,c])=>{[['en',a],['cm',b],['nf',c]].forEach(([k,v])=>{if(v===undefined)delete e[k];else e[k]=v})});finSalva();render()})}
/* Encerrar mantém o que já caiu: a entrada só deixa de ser esperada */
function finEnDel(id){const D=finD(),i=D.en.findIndex(x=>x.id==id);if(i<0)return;const c=D.en[i],at=Object.assign({},c),m=hoje().slice(0,7);if(D.l.some(e=>e.en==id))c.fim=finSoma(D).pe[id+'|'+m]?m:finMesN(m,-1);else D.en.splice(i,1);finSalva();finFecha();finAviso(c.n+' encerrada','Desfazer',()=>{const D=finD(),j=D.en.findIndex(x=>x.id==id);if(j<0)D.en.push(at);else D.en[j]=at;finSalva();render()})}

/* ---------- Contas fixas: estações do mês ---------- */
function finContas(D,R){const n=R.ct.length,ap=R.ct.filter(x=>!x.p).reduce((s,x)=>s+x.c.v,0),h=hoje();
 if(!n)return `<section class="sec"><h2>Contas do mês</h2><p class="leg">Aluguel, luz, internet: cadastre uma vez e o app já separa o dinheiro todo mês.</p><button class="ghost" onclick="finConta()">${FIN_I.mais}Adicionar conta</button></section>`;
 return `<section class="sec"><div class="cab"><h2>Contas do mês</h2><div class="fin-nav">${ap&&R.st!='p'?`<span class="leg">${finR(ap,1)} a pagar</span>`:''}<button class="icb" aria-label="Adicionar conta" onclick="finConta()">${FIN_I.mais}</button></div></div><ol class="linha fin-ct">${R.ct.map(x=>{const c=x.c,q=Math.round((parse(x.d)-parse(h))/864e5),tx=x.p?(x.p.d>x.d?'Paga com atraso, ':'Paga, ')+finDiaTxt(x.p.d).toLowerCase():R.st=='p'?'Não foi marcada como paga':x.s=='at'?`Venceu dia ${+x.d.slice(8)}`:x.s=='ho'?'Vence hoje':q==1?'Vence amanhã':x.s=='pr'?`Vence em ${q} dias`:`Vence dia ${+x.d.slice(8)}`;
  return `<li class="est ${x.s}${x.p?' ok':''}"><button class="no" aria-label="${x.p?'Desmarcar':'Marcar como paga'}: ${esc(c.n)}" onclick="finPaga('${finJ(c.id)}')"><i>${FIN_I.ok}</i></button><div class="row"><button class="t fin-cb" onclick="finConta('${finJ(c.id)}')"><b>${esc(c.n)}</b><small>${tx}</small></button>${!x.p&&['at','ho','pr'].includes(x.s)&&R.st!='f'?`<button class="ghost fin-pg" onclick="finPaga('${finJ(c.id)}')">Paguei</button>`:''}<span class="v">${finR(x.p?x.p.v:c.v)}</span></div></li>`}).join('')}</ol></section>`}
function finPaga(id){const D=finD(),c=D.cf.find(x=>x.id==id);if(!c)return;const m=FIN.m||hoje().slice(0,7),A=finSoma(D),p=A.pg[id+'|'+m],h=hoje();
 if(p){D.l=D.l.filter(e=>e!==p);finSalva();render();return finAviso(c.n+' voltou para a pagar','Desfazer',()=>{D.l.push(p);finSalva();render()})}
 const v=finDia(m,c.dia),d=m==h.slice(0,7)?h:m<h.slice(0,7)?v:h,e=finCria(D,{d,v:c.v,t:c.n,k:'g',c:c.c,cf:id,cm:m,n:1},'f')[0];finSalva();let x=finPremioR();if(d<=v&&m==h.slice(0,7))x+=finPremio('c',5,3,'Conta paga em dia',{ref:id+'|'+m});render();finAviso(c.n+' paga'+(x?' (+'+x+' XP)':''),'Desfazer',()=>finTira([e.id]))}
const FIN_SUG=[['Aluguel','mor',10],['Luz','con',15],['Água','con',15],['Internet','con',20],['Celular','con',10],['Academia','sau',5],['Faculdade','est',10],['Streaming','ass',12]];
function finConta(id){const c=id&&finD().cf.find(x=>x.id==id),m=FIN.m||hoje().slice(0,7);FIN.cx=c?Object.assign({},c):{n:'',v:0,dia:+hoje().slice(8),c:'con',novo:1};const x=FIN.cx,p=c&&finSoma(finD()).pg[c.id+'|'+m];if(p)x.pv=p.v;
 finFolha(c?'Conta fixa':'Nova conta fixa',()=>`${x.novo?`<div class="fin-chs" style="margin-bottom:14px">${FIN_SUG.map((s,i)=>`<button class="fin-op" onclick="finCtSug(${i})">${s[0]}</button>`).join('')}</div>`:''}<label class="campo"><span>Nome</span><input id="finc1" maxlength="40" value="${esc(x.n)}" oninput="FIN.cx.n=this.value" autocomplete="off"></label><div class="fin-2"><label class="campo"><span>Valor</span><input id="finc2" inputmode="decimal" value="${x.vt!=null?esc(x.vt):x.v?finNu(x.v):''}" placeholder="0,00" oninput="FIN.cx.vt=this.value" autocomplete="off"></label><label class="campo"><span>Vence todo dia</span><input id="finc3" inputmode="numeric" value="${esc(x.dia)}" maxlength="2" oninput="FIN.cx.dia=this.value" autocomplete="off"></label></div><label class="campo"><span>Categoria</span><select id="finc4" onchange="FIN.cx.c=this.value">${Object.keys(FIN_C).map(k=>`<option value="${k}" ${x.c==k?'selected':''}>${FIN_C[k]}</option>`).join('')}</select></label>
 ${x.pv?`<p class="leg">Paga neste mês: ${finR(x.pv)}. Se a conta veio com outro valor, <button class="fin-lk in" onclick="finCtPg('${finJ(x.id)}')">corrija o pagamento</button>.</p>`:''}<div class="fin-pe">${x.novo?'':`<button class="ghost fin-del" onclick="finCtDel('${finJ(x.id)}')">Encerrar</button>`}<button class="btn t" onclick="finCtS()">Salvar conta</button></div>`);if(!c)finFoco('finc1')}
function finCtSug(i){const s=FIN_SUG[i],x=FIN.cx;x.n=s[0];x.c=s[1];x.dia=s[2];finFolhaR();finFoco('finc2')}
function finCtPg(id){const p=finSoma(finD()).pg[id+'|'+(FIN.m||hoje().slice(0,7))];if(p)finEdita(p.id)}
function finCtS(){const x=FIN.cx,D=finD(),v=x.vt!=null?finNum(x.vt):x.v,dia=parseInt(x.dia,10),n=x.n.trim();if(!n)return finErro('finc1','Dê um nome para a conta');if(!(v>0))return finErro('finc2','Coloque o valor da conta');if(!(dia>=1&&dia<=31))return finErro('finc3','O dia vai de 1 a 31');
 if(x.novo)D.cf.push({id:finId(),n,v,dia,c:x.c,ini:hoje().slice(0,7)});else{const c=D.cf.find(y=>y.id==x.id);if(c)Object.assign(c,{n,v,dia,c:x.c})}finSalva();finFecha();finAviso('Conta salva')}
function finErro(id,m){const e=document.getElementById(id);if(e){e.setAttribute('aria-invalid','true');e.focus()}finAviso(m)}
/* Encerrar mantém o histórico: a conta só deixa de aparecer deste mês em diante */
function finCtDel(id){const D=finD(),i=D.cf.findIndex(x=>x.id==id);if(i<0)return;const c=D.cf[i],at=Object.assign({},c),m=hoje().slice(0,7),us=D.l.some(e=>e.cf==id);if(us){const pg=finSoma(D).pg[id+'|'+m];c.fim=pg?m:finMesN(m,-1)}else D.cf.splice(i,1);finSalva();finFecha();finAviso(c.n+' encerrada','Desfazer',()=>{const j=D.cf.findIndex(x=>x.id==id);if(j<0)D.cf.push(at);else D.cf[j]=at;finSalva();render()})}

/* ---------- Gráficos ---------- */
function finOnde(D,A,R){const an=A.M[finMesN(R.m,-1)]||FIN_0,ks=[...new Set([...Object.keys(R.a.c),...Object.keys(D.lim)])].map(k=>[k,R.a.c[k]||0,an.c[k]||0]).filter(x=>FIN_C[x[0]]).sort((a,b)=>b[1]-a[1]);if(!R.a.g)return '';
 const mx=Math.max(1,...ks.map(x=>Math.max(x[1],x[2],D.lim[x[0]]||0))),na=finNm(finMesN(R.m,-1),R.m+'-01').toLowerCase(),lim=FIN.tc?ks:ks.slice(0,6);
 return `<section class="sec"><h2>Para onde foi</h2><div class="fin-lg"><span><i></i>${finNm(R.m).toLowerCase()}</span>${an.g?`<span><i class="a"></i>${na} inteiro</span>`:''}</div><div class="fin-br">${lim.map(([k,v,a])=>{const l=D.lim[k],ex=l&&v>l;return `<button class="${FIN.f==k?'on':''}" aria-pressed="${FIN.f==k}" aria-label="${FIN_C[k]}: ${finR(v)}${a?', '+na+' '+finR(a):''}${l?', limite '+finR(l):''}" onclick="finFiltra('${k}')"><span>${FIN_C[k]}</span><span class="v">${finR(v,1)}</span><span class="fin-bg"><i style="width:${(v/mx*100).toFixed(2)}%"></i>${a?`<u style="left:${(a/mx*100).toFixed(2)}%"></u>`:''}</span>${l?`<small class="${ex?'fin-ex2':''}">${ex?`Passou ${finR(v-l,1)} do limite de ${finR(l,1)}`:`Restam ${finR(l-v,1)} do limite de ${finR(l,1)}`}</small>`:''}</button>`}).join('')}</div>${ks.length>6?`<button class="fin-lk" onclick="FIN.tc=!FIN.tc;render()">${FIN.tc?'Mostrar só as maiores':'Ver as '+ks.length+' categorias'}</button>`:''}</section>`}
function finFiltra(k){FIN.f=FIN.f==k?'':k;FIN.q='';FIN.nl=30;render();if(FIN.f){const e=document.getElementById('finls');if(e&&e.scrollIntoView)e.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}}
function finSeis(D,A,m,mh){const ms=[5,4,3,2,1,0].map(i=>finMesN(m,-i)),v=ms.map(x=>(A.M[x]||FIN_0).g);if(v.filter(Boolean).length<2)return '';const au=!!D.om&&m>=D.om,et=ms.map(x=>au&&D.om<=x||A.rc[x]?A.rc[x]||0:0),o=au?0:finOrc(D,m),mx=Math.max(...v,...et,o)*1.02,cp=c=>finOc()?'•••':c>=1e5*10?(c/1e5).toFixed(1).replace('.',',')+' mil':finNu(c,1);
 return `<section class="sec"><div class="cab"><h2>Últimos 6 meses</h2>${o?`<span class="leg fin-or">orçamento ${finR(o,1)}</span>`:''}</div>${et.some(Boolean)?'<div class="fin-lg"><span><i></i>saiu</span><span><i class="e"></i>entrou</span></div>':''}<div class="fin-cl${o?'':' so'}" style="--o:${(o/mx*100).toFixed(2)}%">${ms.map((x,i)=>`<button class="${x==m?'on':''}${o&&v[i]>finOrc(D,x,A)?' ps':''}" ${v[i]?'':'disabled'} aria-label="${finNm(x)}: saiu ${finR(v[i])}${et[i]?', entrou '+finR(et[i]):''}" onclick="finIr('${x}')"><span class="fin-cv">${v[i]?cp(v[i]):''}</span><i style="height:${(v[i]/mx*100).toFixed(2)}%"></i>${et[i]?`<u style="bottom:${(et[i]/mx*100).toFixed(2)}%"></u>`:''}</button>`).join('')}</div><div class="fin-cm">${ms.map(x=>`<span class="${x==m?'on':''}">${FIN_MES[+x.slice(5)-1].slice(0,3).toLowerCase()}${x==mh?'<br>até hoje':''}</span>`).join('')}</div></section>`}

/* ---------- Objetivos ---------- */
function finObjs(D,A){const it=D.ob.filter(o=>!o.arq).map(o=>{const q=Math.max(0,o.ini+(A.ob[o.id]||0)),p=Math.min(1,q/o.alvo),dv=o.tp=='d',f=Math.max(0,o.alvo-q),fe=q>=o.alvo;
  return `<div class="fin-ob ${dv?'dv':''}"><div class="cab"><button class="t fin-cb" onclick="finObj('${finJ(o.id)}')"><b>${esc(o.n)}</b><small>${dv?(fe?'Quitada':`Já pagou ${finR(q,1)} de ${finR(o.alvo,1)}`):fe?'Objetivo completo':`Faltam ${finR(f,1)} para ${finR(o.alvo,1)}`}</small></button><span class="num p">${dv?finR(f,1):finR(q,1)}</span></div>
  ${dv?`<div class="fin-dv" role="img" aria-label="Falta pagar ${Math.round((1-p)*100)}%"><i style="width:${((1-p)*100).toFixed(2)}%"></i></div>`:`<div class="fin-rs" role="img" aria-label="${Math.round(p*100)}% do objetivo"><b style="width:${(p*100).toFixed(2)}%"></b>${[25,50,75,100].map(x=>`<i class="${p*100>=x?'on':''}" style="left:${x}%"></i>`).join('')}</div><div class="fin-rm">${[25,50,75,100].map(x=>`<span style="left:${x}%">${x}%</span>`).join('')}</div>`}
  ${fe?'':`<button class="ghost" onclick="finPoeOb('${finJ(o.id)}')">${dv?'Registrar pagamento':'Guardar dinheiro'}</button>`}</div>`}).join('');
 return `<section class="sec"><div class="cab"><h2>Objetivos</h2>${it?`<button class="icb" aria-label="Novo objetivo" onclick="finObj()">${FIN_I.mais}</button>`:''}</div>${it||`<p class="leg">Uma reserva para emergências ou uma dívida para zerar.</p><div class="fin-dois"><button class="ghost" onclick="finObj('','r')">Criar reserva</button><button class="ghost" onclick="finObj('','d')">Zerar dívida</button></div>`}</section>`}
function finObj(id,tp){const o=id&&finD().ob.find(x=>x.id==id);FIN.obx=o?Object.assign({},o):{tp:tp||'r',n:'',alvo:0,ini:0,novo:1};const x=FIN.obx;
 finFolha(o?'Editar objetivo':'Novo objetivo',()=>{const d=x.tp=='d';return `${x.novo?`<div class="seg">${[['r','Reserva'],['d','Dívida']].map(t=>`<button class="${x.tp==t[0]?'on':''}" onclick="FIN.obx.tp='${t[0]}';finFolhaR()">${t[1]}</button>`).join('')}</div>`:''}<label class="campo"><span>Nome</span><input id="fino1" maxlength="40" value="${esc(x.n)}" placeholder="${d?'Cartão antigo':'Reserva de emergência'}" oninput="FIN.obx.n=this.value" autocomplete="off"></label><div class="fin-2"><label class="campo"><span>${d?'Total da dívida':'Quanto quer juntar'}</span><input id="fino2" inputmode="decimal" value="${x.at!=null?esc(x.at):x.alvo?finNu(x.alvo):''}" placeholder="0,00" oninput="FIN.obx.at=this.value" autocomplete="off"></label><label class="campo"><span>${d?'Já pagou':'Já tem guardado'}</span><input id="fino3" inputmode="decimal" value="${x.it!=null?esc(x.it):x.ini?finNu(x.ini):''}" placeholder="0,00" oninput="FIN.obx.it=this.value" autocomplete="off"></label></div><div class="fin-pe">${x.novo?'':`<button class="ghost fin-del" onclick="finObDel('${finJ(x.id)}')">Apagar</button>`}<button class="btn t" onclick="finObS()">Salvar objetivo</button></div>`})}
function finObS(){const x=FIN.obx,D=finD(),a=x.at!=null?finNum(x.at):x.alvo,i=x.it!=null?Math.max(0,finNum(x.it)||0):x.ini;if(!(a>0))return finErro('fino2','Coloque o valor');const o={n:x.n.trim()||(x.tp=='d'?'Dívida':'Reserva'),alvo:a,ini:i};if(x.novo)D.ob.push(Object.assign({id:finId(),tp:x.tp},o));else{const y=D.ob.find(y=>y.id==x.id);if(y)Object.assign(y,o)}finSalva();finFecha();finAviso('Objetivo salvo')}
function finObDel(id){const D=finD(),i=D.ob.findIndex(x=>x.id==id);if(i<0)return;const o=D.ob.splice(i,1)[0];finSalva();finFecha();finAviso(o.n+' apagado','Desfazer',()=>{D.ob.splice(i,0,o);finSalva();render()})}
function finPoeOb(id){const D=finD(),o=D.ob.find(x=>x.id==id);if(!o)return;const d=o.tp=='d';FIN.po={id,v:'',nf:D.nf||0};finFolha(d?'Pagar '+esc(o.n):'Guardar em '+esc(o.n),()=>`<label class="campo"><span>${d?'Quanto pagou':'Quanto guardou'}</span><input id="finp1" class="fin-gd" inputmode="decimal" placeholder="0,00" value="${esc(FIN.po.v)}" oninput="FIN.po.v=this.value" onkeydown="if(event.key=='Enter')finPoS()" autocomplete="off"></label><label class="fin-ck"><input type="checkbox" ${FIN.po.nf?'':'checked'} onchange="FIN.po.nf=this.checked?0:1"><span>Tirar do dinheiro livre deste mês</span></label><div class="fin-pe">${d?'':`<button class="ghost" onclick="finPoS(1)">Retirar</button>`}<button class="btn t" onclick="finPoS()">${d?'Registrar pagamento':'Guardar'}</button></div>`);finFoco('finp1')}
function finPoS(tira){const p=FIN.po,D=finD(),o=D.ob.find(x=>x.id==p.id),v=Math.abs(finNum(p.v)||0);if(!o||!v)return finErro('finp1','Coloque o valor');D.nf=p.nf;const r={d:hoje(),v:tira?-v:v,t:(o.tp=='d'?'Pagamento: ':tira?'Retirado: ':'Guardado: ')+o.n,k:o.tp=='d'?'g':'t',c:'div',ob:o.id,n:1};if(p.nf)r.nf=1;FIN.m=hoje().slice(0,7);finGuarda(D,[r],'o',tira?'Retirada anotada':o.tp=='d'?'Pagamento registrado':'Guardado')}

/* ---------- Lista ---------- */
function finLista(D,R){const q=finSA(FIN.q.trim()),f=FIN.f;let L=q?D.l.filter(e=>finSA(e.t+' '+((e.k=='r'?FIN_E:FIN_C)[e.c]||'')).includes(q)||finNu(e.v).includes(q)):R.a.ix;if(f&&!q)L=L.filter(e=>e.k=='g'&&e.c==f);
 const ix=new Map(L.map((e,i)=>[e,i]));L=L.slice().sort((a,b)=>a.d<b.d?1:a.d>b.d?-1:ix.get(b)-ix.get(a));const h=hoje(),tt=L.reduce((s,e)=>s+(e.k=='g'?e.v:0),0),cab=q?`<p class="leg">${L.length} encontrados, ${finR(tt)} em gastos.</p>`:f?`<div class="fin-ft"><div class="t"><b>${FIN_C[f]}</b><small>${L.length} ${L.length==1?'lançamento':'lançamentos'}, ${finR(tt)}</small></div><button class="ghost" onclick="finLim('${f}')">${D.lim[f]?'Mudar limite':'Definir limite'}</button><button class="icb" aria-label="Ver todas as categorias" onclick="finFiltra('${f}')">${FIN_I.x}</button></div>`:'';
 if(!L.length)return cab+(q||f?'':`<div class="vazio">Nada anotado em ${finNm(R.m).toLowerCase()}. Escreva como você fala: “mercado 84,30”.</div>`);
 const sd=Object.create(null);L.forEach(e=>{if(e.k=='g')sd[e.d]=(sd[e.d]||0)+e.v});let o='',ud='';L.slice(0,FIN.nl).forEach(e=>{if(e.d!=ud){if(ud)o+='</div>';ud=e.d;o+=`<div class="fin-di"><div class="row"><h3>${finDiaTxt(e.d,h)}</h3>${sd[e.d]?`<small>${finR(sd[e.d])}</small>`:''}</div>`}
  const s=[e.k=='t'?'Objetivo':(e.k=='r'?FIN_E:FIN_C)[e.c],e.m&&FIN_M[e.m],e.pa&&`parcela ${+e.pa[0]} de ${+e.pa[1]}`].filter(Boolean).filter((x,i)=>i||x!=e.t).join(', ');o+=`<button class="reg" onclick="finEdita('${finJ(e.id)}')"><span><b>${esc(e.t)}</b>${s?`<small>${s}</small>`:''}</span><span class="v" style="${e.k=='r'?'color:var(--ok)':''}">${finRs(e.v,e.k)}</span></button>`});
 return cab+o+'</div>'+(L.length>FIN.nl?`<button class="ghost larga" onclick="FIN.nl+=60;finLs()">Mostrar mais</button>`:'')}
function finLs(){const D=finD(),e=document.getElementById('finl');if(e)e.innerHTML=finLista(D,finMesR(D,finSoma(D),FIN.m||hoje().slice(0,7)))}
function finEdita(id){const e=finD().l.find(x=>x.id==id);if(!e)return;FIN.ed=Object.assign({},e);const x=FIN.ed;
 finFolha('Editar lançamento',()=>{const N=x.k=='r'?FIN_E:FIN_C;return `<label class="campo"><span>Valor</span><input id="fine1" class="fin-gd" inputmode="decimal" value="${x.vt!=null?esc(x.vt):finNu(x.v)}" oninput="FIN.ed.vt=this.value" autocomplete="off"></label><label class="campo"><span>Descrição</span><input id="fine2" maxlength="60" value="${esc(x.t)}" oninput="FIN.ed.t=this.value" autocomplete="off"></label><div class="fin-2"><label class="campo"><span>Data</span><input id="fine3" type="date" value="${esc(x.d)}" onchange="FIN.ed.d=this.value"></label>${x.k=='t'?'':`<label class="campo"><span>Categoria</span><select id="fine4" onchange="FIN.ed.c=this.value">${Object.keys(N).map(k=>`<option value="${k}" ${x.c==k?'selected':''}>${N[k]}</option>`).join('')}</select></label>`}</div>${x.pa?`<p class="leg">Parcela ${+x.pa[0]} de ${+x.pa[1]}. As outras continuam como estão.</p>`:''}${x.k=='r'?`<label class="reg fin-sw"><span><b>Conta no orçamento</b><small>Desligue se o dinheiro não fica com você</small></span><input type="checkbox" ${x.nf?'':'checked'} onchange="FIN.ed.nf=this.checked?0:1"></label>`:''}${x.k=='t'||x.ob||x.cf||x.en?'':`<div class="seg">${[['g','Gasto'],['r','Entrada']].map(t=>`<button class="${x.k==t[0]?'on':''}" onclick="finEdK('${t[0]}')">${t[1]}</button>`).join('')}</div>`}<div class="fin-pe"><button class="ghost fin-del" onclick="finApaga('${finJ(x.id)}')">Apagar</button><button class="btn t" onclick="finEdS()">Salvar mudanças</button></div>`})}
function finEdK(k){const x=FIN.ed;if(x.k==k)return;x.k=k;x.c=finCat(x.t,k,finD());finFolhaR()}
function finEdS(){const x=FIN.ed,D=finD(),e=D.l.find(y=>y.id==x.id);if(!e)return finFecha();let v=x.vt!=null?finNum(x.vt):x.v;if(!v)return finErro('fine1','Coloque o valor');if(!finDv(x.d))return finErro('fine3','Escolha uma data');v=e.k=='t'&&e.v<0?-Math.abs(v):Math.abs(v);const mu=x.k=='g'&&x.c!=e.c;
 Object.assign(e,{v,t:x.t.trim()||e.t,d:x.d,k:x.k});if(e.k!='t')e.c=x.c;if(e.k=='r'){if(x.nf)e.nf=1;else delete e.nf}let n=0;if(mu){finAprende(D,e.t,e.c);const k=finChave(e.t);D.l.forEach(y=>{if(y!==e&&y.k=='g'&&y.c!=e.c&&finChave(y.t)==k)n++})}finSalva();finFecha();
 if(mu&&n)finAviso(`${FIN_C[e.c]}: vale para os próximos`,`Mudar ${n} antigos`,()=>{const k=finChave(e.t);finD().l.forEach(y=>{if(y.k=='g'&&finChave(y.t)==k)y.c=e.c});finSalva();render()});else finAviso(mu?'Salvo. O app vai lembrar dessa categoria':'Mudanças salvas')}
function finApaga(id){const D=finD(),i=D.l.findIndex(x=>x.id==id);if(i<0)return;const e=D.l.splice(i,1)[0];finSalva();finFecha();finAviso(e.t+' apagado','Desfazer',()=>{finD().l.push(e);finSalva();render()})}

/* ---------- Limites, orçamento e ajustes ---------- */
function finPede(t,rot,v,aj,fn){FIN.pd={v:v?finNu(v):'',fn};finFolha(t,()=>`<label class="campo"><span>${rot}</span><input id="finv1" class="fin-gd" inputmode="decimal" placeholder="0,00" value="${esc(FIN.pd.v)}" oninput="FIN.pd.v=this.value" onkeydown="if(event.key=='Enter')finPedeS()" autocomplete="off"></label><p class="leg">${aj}</p><button class="btn larga" onclick="finPedeS()">Salvar</button>`);finFoco('finv1')}
function finPedeS(){const v=Math.abs(finNum(FIN.pd.v)||0);if(FIN.pd.fn(v)!==false)finFecha()}
function finLim(k){if(!FIN_C[k])return;const D=finD();finPede('Limite de '+FIN_C[k],'Máximo por mês',D.lim[k],'Só um aviso: nada é bloqueado. Deixe vazio para tirar o limite.',v=>{if(v)D.lim[k]=v;else delete D.lim[k];finSalva()})}
function finOrcAbre(){const D=finD(),m=hoje().slice(0,7),A=finSoma(D),t=finEnTot(D,A,m),f=finOrcFx(D,m);FIN.pd={v:f?finNu(f):'',au:D.en.length&&(D.om||!f)?1:0};
 finFolha('Orçamento do mês',()=>{const P=FIN.pd;return `<div class="seg">${[[1,'Soma das entradas'],[0,'Valor fixo']].map(x=>`<button class="${P.au==x[0]?'on':''}" aria-pressed="${P.au==x[0]}" onclick="FIN.pd.au=${x[0]};finFolhaR()">${x[1]}</button>`).join('')}</div>${P.au?(t?`<p class="num fin-ot">${finR(t)}</p><p class="leg">É o que já caiu mais o que ainda vai cair em ${finNm(m).toLowerCase()}. Muda sozinho quando você recebe.</p>`:'<p class="leg fin-ot">Cadastre suas entradas primeiro: salário, comissão, vale, renda extra.</p>'):`<label class="campo fin-ot"><span>Quanto você tem para o mês</span><input id="finv1" class="fin-gd" inputmode="decimal" placeholder="0,00" value="${esc(P.v)}" oninput="FIN.pd.v=this.value" autocomplete="off"></label><p class="leg">Use um valor menor que as entradas se quiser guardar a diferença. Vale deste mês em diante.</p>`}<button class="btn larga" onclick="${P.au&&!t?'finRenda()':'finOrcS()'}">${P.au&&!t?'Preencher minha renda':'Salvar orçamento'}</button>`})}
function finOrcS(){const D=finD(),m=hoje().slice(0,7);if(FIN.pd.au)finEnAuto();else{const v=Math.abs(finNum(FIN.pd.v)||0);if(!v)return finErro('finv1','Coloque um valor');const ks=Object.keys(D.orc);if(ks.length==1&&ks[0]>=m)D.orc={};D.orc[m]=v;D.om='';finSalva()}finFecha();finAviso('Orçamento salvo')}
/* O valor fixo que existia continua guardado: os meses antigos não mudam e dá para voltar */
function finEnAuto(){const D=finD(),m=hoje().slice(0,7);if(!D.om)D.om=m;if(!Object.keys(D.orc).length)D.orc[m]=finEnTot(D,finSoma(D),m);finSalva()}
/* Conteúdo dos ajustes, para usar aqui e na tela de configurações do app */
function finCfg(){if(!finPode())return cofTela();const D=finD(),n=Object.keys(D.rg).length;return `<div class="l-fin"><button class="reg" onclick="finRenda()"><span><b>Minha renda</b><small>Salário, comissão, vales, 13º e férias</small></span><span class="v">${finEnAt(D,hoje().slice(0,7)).length?'Editar':'Preencher'}</span></button><button class="reg" onclick="finOrcAbre()"><span><b>Orçamento do mês</b><small>${D.om?'Soma das entradas':'Vale deste mês em diante'}</small></span><span class="v">${finOrc(D,hoje().slice(0,7))?finR(finOrc(D,hoje().slice(0,7)),1):'Definir'}</span></button>
 <label class="reg fin-sw"><span><b>Ocultar valores</b><small>Para abrir o app perto de outras pessoas</small></span><input type="checkbox" ${D.oc?'checked':''} onchange="finOlho()"></label>
 <div class="reg"><span><b>Moeda</b></span><span class="v">Real</span></div>
 ${n?`<button class="reg" onclick="finEsq()"><span><b>Categorias aprendidas</b><small>${n} ${n==1?'lugar que você corrigiu':'lugares que você corrigiu'}. Toque para esquecer.</small></span></button>`:''}
 <p class="leg" style="margin:14px 0">Seus dados ficam criptografados. O app não pede senha de banco e descarta número de cartão, conta e CPF dos textos colados.</p><button class="ghost fin-del larga" onclick="finZera()">Apagar meus dados financeiros</button></div>`}
function finCfgAbre(){finFolha('Ajustes de Finanças',finCfg)}
function finEsq(){const D=finD(),a=D.rg;D.rg={};finSalva();finFolhaR();finAviso('Categorias esquecidas','Desfazer',()=>{D.rg=a;finSalva();finFolhaR()})}
function finZera(){const n=finD().l.length;finFolha('Apagar tudo de Finanças?',()=>`<p>Vão embora ${n} ${n==1?'lançamento':'lançamentos'}, contas fixas, limites e objetivos. Não dá para desfazer.</p><p class="leg">Seu nível, ouro e quests continuam.</p><div class="fin-pe"><button class="ghost t" onclick="finFecha()">Cancelar</button><button class="btn t fin-pr" onclick="finZeraS()">Apagar tudo</button></div>`)}
function finZeraS(){const D=cofDados('fin');Object.keys(D).forEach(k=>delete D[k]);FIN.od=null;FIN.ini=null;FIN.m='';FIN.f='';FIN.q='';finSalva();finFecha();finAviso('Dados financeiros apagados')}

/* ---------- Começo: dois passos ---------- */
function finIni(D){const I=FIN.ini||(FIN.ini={p:1,v:'',g:'',ct:[],et:[{i:0,v:'',d:'5'}]}),h=hoje(),mt=+h.slice(8)>3,nm=FIN_MES[+h.slice(5,7)-1].toLowerCase(),ps=`<div class="fin-ps" role="img" aria-label="Passo ${I.p} de 2"><i class="on"></i><b class="${I.p>1?'on':''}"></b><i class="${I.p>1?'on':''}"></i></div>`;
 if(I.p==1&&!I.so)return `<div class="l-fin fin fin-in">${ps}<h1>O que entra no seu mês?</h1><p class="leg">Toque em tudo que você recebe. Valor aproximado serve, e dá para mudar depois.</p><div class="fin-chs">${FIN_SUGE.map((s,i)=>s[4]?'':`<button class="fin-op${I.et.some(c=>c.i==i)?' sel':''}" aria-pressed="${I.et.some(c=>c.i==i)}" onclick="finIniE(${i})">${s[0]}</button>`).join('')}</div>${I.et.map((c,j)=>`<div class="fin-ic"><b>${FIN_SUGE[c.i][0]}</b><label><span>No mês</span><input id="finie${j}" inputmode="decimal" placeholder="0,00" value="${esc(c.v)}" oninput="FIN.ini.et[${j}].v=this.value" autocomplete="off"></label><label><span>${FIN_SUGE[c.i][3]?'Dia útil':'Dia'}</span><input inputmode="numeric" maxlength="2" value="${esc(c.d)}" oninput="FIN.ini.et[${j}].d=this.value" autocomplete="off"></label></div>`).join('')}<button class="fin-lk" onclick="FIN.ini.so=1;render()">Prefiro informar um valor só</button>${mt?`<label class="campo"><span>Quanto já saiu em ${nm}, mais ou menos (opcional)</span><input id="fini2" inputmode="decimal" placeholder="0,00" value="${esc(I.g)}" oninput="FIN.ini.g=this.value" autocomplete="off"></label>`:''}<button class="btn larga" onclick="finIni1()">Continuar</button><p class="leg fin-dica">Tudo fica criptografado. O app não acessa seu banco e não pede senha.</p></div>`;
 if(I.p==1&&I.so)return `<div class="l-fin fin fin-in">${ps}<h1>Quanto você tem para o mês?</h1><p class="leg">Pode ser o salário, ou menos, se quiser guardar uma parte.</p><label class="campo"><span>Orçamento do mês</span><input id="fini1" class="fin-gd" inputmode="decimal" placeholder="2.500,00" value="${esc(I.v)}" oninput="FIN.ini.v=this.value" autocomplete="off"></label>${mt?`<label class="campo"><span>Quanto já saiu em ${nm}, mais ou menos (opcional)</span><input id="fini2" inputmode="decimal" placeholder="0,00" value="${esc(I.g)}" oninput="FIN.ini.g=this.value" autocomplete="off"></label>`:''}<button class="fin-lk" onclick="FIN.ini.so=0;render()">Separar por tipo de entrada</button><button class="btn larga" onclick="finIni1()">Continuar</button><p class="leg fin-dica">Tudo fica criptografado. O app não acessa seu banco e não pede senha.</p></div>`;
 return `<div class="l-fin fin fin-in">${ps}<h1>Quais contas chegam todo mês?</h1><p class="leg">O app separa esse dinheiro e mostra o que sobra de verdade. Dá para pular.</p><div class="fin-chs">${FIN_SUG.map((s,i)=>`<button class="fin-op${I.ct.some(c=>c.i==i)?' sel':''}" aria-pressed="${I.ct.some(c=>c.i==i)}" onclick="finIniC(${i})">${s[0]}</button>`).join('')}</div>${I.ct.map((c,j)=>`<div class="fin-ic"><b>${FIN_SUG[c.i][0]}</b><label><span>Valor</span><input id="finiv${j}" inputmode="decimal" placeholder="0,00" value="${esc(c.v)}" oninput="FIN.ini.ct[${j}].v=this.value" autocomplete="off"></label><label><span>Dia</span><input id="finid${j}" inputmode="numeric" maxlength="2" value="${esc(c.d)}" oninput="FIN.ini.ct[${j}].d=this.value" autocomplete="off"></label></div>`).join('')}<div class="fin-pe"><button class="ghost" onclick="FIN.ini.p=1;render()">Voltar</button><button class="btn t" onclick="finIni2()">Começar a usar</button></div></div>`}
const finIniV=I=>I.so?finNum(I.v):I.et.reduce((s,c)=>s+Math.abs(finNum(c.v)||0),0);
function finIniE(i){const I=FIN.ini,j=I.et.findIndex(c=>c.i==i);if(j>=0)I.et.splice(j,1);else I.et.push({i,v:'',d:String(FIN_SUGE[i][2])});render();if(j<0)finFoco('finie'+(I.et.length-1))}
function finIni1(){const I=FIN.ini,v=finIniV(I);if(!(v>0)&&!I.so)return I.et.length?finErro('finie0','Coloque um valor, pode ser aproximado'):finAviso('Escolha pelo menos uma entrada');if(!(v>0))return finErro('fini1','Coloque um valor, pode ser aproximado');I.p=2;render();const a=document.getElementById('app');if(a)a.scrollTop=0}
function finIniC(i){const I=FIN.ini,j=I.ct.findIndex(c=>c.i==i);if(j>=0)I.ct.splice(j,1);else I.ct.push({i,v:'',d:String(FIN_SUG[i][2])});render();if(j<0)finFoco('finiv'+(I.ct.length-1))}
function finIni2(){const I=FIN.ini,D=finD(),h=hoje(),m=h.slice(0,7),v=finIniV(I),g=Math.abs(finNum(I.g)||0);if(!(v>0)){I.p=1;return render()}D.orc[m]=v;
 if(!I.so){D.om=m;I.et.forEach(c=>{const s=FIN_SUGE[c.i],x=Math.abs(finNum(c.v)||0);if(x)D.en.push({id:finId(),n:s[0],v:x,c:s[1],dia:Math.min(s[3]?15:31,Math.max(1,parseInt(c.d,10)||s[2])),du:s[3]?1:0,pd:0,nf:0,ini:m})})}
 I.ct.forEach(c=>{const s=FIN_SUG[c.i],x=Math.abs(finNum(c.v)||0),d=Math.min(31,Math.max(1,parseInt(c.d,10)||s[2]));if(!x)return;const id=finId();D.cf.push({id,n:s[0],v:x,dia:d,c:s[1],ini:m})});
 if(g>0)D.l.push({id:finId(),d:m+'-01',v:g,t:'Gastos antes do app',k:'g',c:'out',o:'m'});FIN.ini=null;FIN.m=m;finSalva();render();const a=document.getElementById('app');if(a)a.scrollTop=0}

/* ---------- Cartão da tela Hoje ---------- */
function finCard(){if(!finPode())return '';const r=finResumo();if(!r)return '';const p=r.prox,h=hoje(),q=p?Math.round((parse(p.d)-parse(h))/864e5):0;
 return `<button class="fin-cd l-fin" onclick="navGo('f')"><i class="fin-cdl" aria-hidden="true"></i><span class="t"><b>${r.livre>0?finR(r.porDia,r.porDia%100?0:1)+' por dia':r.livre<0?finR(-r.livre,1)+' acima do orçamento':'Orçamento do mês usado'}</b><small>${p?`${esc(p.n)} ${q<0?'venceu dia '+ +p.d.slice(8):q==0?'vence hoje':q==1?'vence amanhã':'vence dia '+ +p.d.slice(8)}, ${finR(p.v)}`:'Contas do mês em dia'}</small></span>${FIN_I.d}</button>`}
