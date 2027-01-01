# python3 testes/cofre_teste.py   (Chrome headless; porta 8160)
from base import *
SEN='trilho manga violeta 47';SEN2='janela azul de pedra 92';PAL=['Terapia da Ana','Salario Vespor','segredo do diario','Remedio Losartana']
srv=servidor(8160)
with sync_playwright() as p:
    b=chrome(p);N=Nuvem()
    # 1. local, sem senha
    A=Aparelho(b,8160,N,demo=True)
    A.js("()=>{S.diary[hoje()]={t:'segredo do diario',m:3,at:new Date().toISOString()};save();const f=cofDados('fin');f.lanc=[{id:'l1',d:hoje(),t:'Terapia da Ana',v:-180},{id:'l2',d:'2026-11-03',t:'Salario Vespor',v:4000}];f.cfg={orc:2500};cofSalva('fin');const s=cofDados('sau');s.rem=[{id:'m1',d:hoje(),t:'Remedio Losartana'}];s.agua={[hoje()]:1500};cofSalva('sau')}")
    A.espera(700)
    bruto=A.js("async()=>{const o=await cofLe(['r:fin','r:sau','chave','meta']);const t=new TextDecoder('latin1');return {fin:t.decode(o['r:fin'].x),sau:t.decode(o['r:sau'].x),exp:o.chave.extractable,ls:JSON.stringify(localStorage)}}")
    confere('fin/sau cifrados no IndexedDB e fora do localStorage',not any(w in bruto['fin']+bruto['sau'] for w in PAL) and 'Terapia da Ana' not in bruto['ls'] and 'Losartana' not in bruto['ls'])
    confere('chave do aparelho não pode ser extraída',bruto['exp'] is False)
    A.reabre();confere('reabrir sem senha mantém os dados',A.js("()=>cofDados('fin').lanc.length==2&&cofDados('sau').rem[0].t=='Remedio Losartana'"))
    # 2. login sem senha: sincroniza legível, fin/sau não saem
    A.js("()=>syLogin()");A.ate("()=>/Sincronizado/.test(SY.st)");A.espera(800)
    env=' '.join(x[3] for x in N.enviado)
    confere('sem senha: rotina sincroniza e fin/sau não saem do aparelho','estado' in N.d['u1'] and 'Terapia' not in env and 'Losartana' not in env and not N.vivos('u1','cofre'),f"{len(N.enviado)} docs")
    # 3. criar a senha pela tela
    fr=A.js("()=>['curta','1234567890','senha12345','aaaaaaaaaa','qwertyuiop12','flamengo2024','12/03/1998 11','abcabcabcabc'].filter(x=>!cofFraca(x,'Rafa')).concat(cofFraca('%s','Rafa')||[])"%SEN);confere('senhas fracas recusadas, frase boa aceita',not fr,fr)
    A.js("()=>cofCria()");A.p.fill('#cof1',SEN);A.p.fill('#cof2',SEN);n0=len(N.enviado);A.p.click('#cofv button.btn');A.p.wait_for_selector('#cofc',timeout=20000)
    cod=A.p.inner_text('#cofc').strip();A.p.fill('#cofu',cod[-4:]);A.p.check('#cofg');A.p.click('#cofv button.btn')
    ok=A.ate("()=>COF.nv=='on'&&COF.cfg.nuv.st=='on'&&!COF.prog",40000);A.espera(1500)
    confere('criar senha: migração da nuvem termina',ok,cod.count('-')+1)
    leg=[(c,i) for c in N.d['u1'] for i,d in N.vivos('u1',c).items() if 'j' in d];tot=sum(len(N.vivos('u1',c)) for c in N.d['u1'])
    confere('nenhum documento legível sobra na nuvem',not leg and tot>100,f'{tot} docs, legíveis {len(leg)}')
    dep=' '.join(x[3] for x in N.enviado[n0:])+json.dumps([list(N.vivos('u1',c).values()) for c in N.d['u1']])
    confere('nenhuma palavra em texto legível depois da senha',not any(w in dep for w in PAL+['Beber água','quests','lanc']))
    confere('fin e sau na nuvem, divididos por mês',{'fin-2026-11','fin-base','meta'}<=set(N.vivos('u1','cofre')),sorted(N.vivos('u1','cofre')))
    confere('formato e:1 com t e gen',all(d.get('e')==1 and 't' in d for d in N.vivos('u1','quests').values()) and all('gen' in d for d in N.vivos('u1','historico').values()))
    # 4. aparelho novo
    n1=len(N.enviado);B=Aparelho(b,8160,N);B.js("()=>{S.ac={v:TV,at:1};S.av={skip:1};AVO=false;save();syLogin()}");B.ate("()=>COF.nv=='pede'");B.espera(900)
    confere('aparelho novo: pede a senha e não envia nada',len(N.enviado)==n1 and B.js("()=>!!document.getElementById('cofs')&&COF.trancado"))
    B.p.fill('#cofs','senha errada qualquer');B.p.click('#cofv button.btn');B.ate("()=>document.getElementById('cofe')&&document.getElementById('cofe').textContent")
    confere('senha errada recusada',B.js("()=>document.getElementById('cofe').textContent=='Senha não confere.'&&COF.nv=='pede'"))
    B.p.fill('#cofs',SEN);B.p.click('#cofv button.btn');ok=B.ate("()=>COF.nv=='on'&&S.total>50&&(cofDados('fin').lanc||[]).length==2&&(cofDados('sau').rem||[]).length==1",30000)
    confere('aparelho novo: recebe tudo com a senha',ok and B.js("()=>S.diary[hoje()].t=='segredo do diario'&&cofDados('fin').cfg.orc==2500&&cofDados('sau').agua[hoje()]==1500"))
    # 5. conflito: os dois offline, cada um mexe
    N.fora=True
    A.js("()=>{const f=cofDados('fin');f.lanc.push({id:'a1',d:hoje(),t:'Mercado A',v:-50});f.lanc.find(x=>x.id=='l1').v=-200;cofSalva('fin')}");A.espera(500)
    B.js("()=>{const f=cofDados('fin');f.lanc.push({id:'b1',d:hoje(),t:'Mercado B',v:-70});f.lanc=f.lanc.filter(x=>x.id!='l2');f.lanc.find(x=>x.id=='l1').v=-220;cofSalva('fin')}");B.espera(500)
    N.fora=False;A.js("()=>cofAgenda(10)");B.js("()=>cofAgenda(10)")
    q="()=>{const L=cofDados('fin').lanc.map(x=>x.id).sort().join();return L=='a1,b1,l1'&&cofDados('fin').lanc.find(x=>x.id=='l1').v==-220}"
    confere('conflito: união dos dois, apagado some, edição mais nova vale',A.ate(q) and B.ate(q),A.js("()=>JSON.stringify(cofDados('fin').lanc)"))
    A.espera(1500);v=N.v;A.espera(2500);confere('sem vai e volta infinito depois de juntar',N.v==v)
    N.fora=True;A.js("()=>{const s=cofDados('sau');s.d=s.d||{};s.d['2026-12-24']={a:1500,e:4};cofSalva('sau')}");B.js("()=>{const s=cofDados('sau');s.d=s.d||{};s.d['2026-12-24']={p:81500};cofSalva('sau')}");A.espera(500);B.espera(500);N.fora=False;A.js("()=>cofAgenda(10)");B.js("()=>cofAgenda(10)")
    q="()=>{const x=(cofDados('sau').d||{})['2026-12-24']||{};return x.a==1500&&x.e==4&&x.p==81500}";confere('mesmo dia mexido nos dois: junta campo a campo',A.ate(q) and B.ate(q));A.espera(1500)
    # 6. adulterado
    ant=A.js("()=>JSON.stringify([S.quests.length,S.lg.length,cofDados('fin')])");x=dict(N.vivos('u1','quests')['qagua']);x['x']='AAAA'+x['x'][4:];N.poe('u1','quests','qagua',x)
    y=dict(N.vivos('u1','cofre')['fin-base']);y['x']=N.vivos('u1','cofre')['fin-'+__import__('datetime').date.today().strftime('%Y-%m')]['x'];N.poe('u1','cofre','fin-base',y);A.espera(1200)
    confere('texto cifrado adulterado ou trocado de lugar: recusa sem apagar nada',A.js("()=>JSON.stringify([S.quests.length,S.lg.length,cofDados('fin')])")==ant and A.js("()=>!!COF.rec['quests/qagua']&&!!COF.rec['cofre/fin-base']"))
    A.js("()=>cofReenvia()");A.espera(1500);confere('reenviar conserta a nuvem',B.ate("()=>!COF.rec['quests/qagua']&&!COF.rec['cofre/fin-base']"))
    # 7. trocar senha e código
    A.js("async s=>{await cofTrocaSenha(s[0],false,s[1])}",[SEN,SEN2]);A.espera(500)
    C=Aparelho(b,8160,N);C.js("()=>{S.ac={v:TV,at:1};S.av={skip:1};AVO=false;save();syLogin()}");C.ate("()=>COF.nv=='pede'")
    r=C.js("async s=>{const o=[];for(const [v,c] of s)try{await cofAbrir(v,c);o.push('ok')}catch(e){o.push(e.message)}return o}",[[SEN,False],['AAAA-BBBB-CCCC-DDDD-EEEE-FFFF-GGGG',True],[cod.lower(),True]])
    confere('senha antiga e código errado recusados; código certo abre',r==['Senha não confere.','Código não confere.','ok'] and C.ate("()=>(cofDados('fin').lanc||[]).length==3"),r)
    # 8. trancar
    A.js("()=>cofTranca()");A.espera(300);v=N.v;A.js("()=>{S.gold+=5;save()}");A.espera(3300)
    confere('trancado: não lê, não envia',A.js("()=>COF.trancado&&Object.keys(cofDados('fin')).length==0&&/trancado/.test(cofTela())") and N.v==v)
    A.reabre();confere('continua trancado ao reabrir',A.js("()=>COF.trancado"));A.js("s=>cofAbrir(s)",SEN2);confere('abre com a senha nova e volta a sincronizar',A.ate("()=>COF.nv=='on'&&cofDados('fin').lanc.length==3&&/Sincronizado/.test(SY.st)"))
    confere('sem erros de JS',not(A.erros+B.erros+C.erros),(A.erros+B.erros+C.erros)[:3])
    b.close()
fim()
