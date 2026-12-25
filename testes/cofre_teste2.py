# python3 testes/cofre_teste2.py   (quedas, regras recusadas, versão antiga, backup, apagar; porta 8162 e 8163)
from base import *
import subprocess,tempfile
SEN='trilho manga violeta 47';PAL=['Terapia da Ana','segredo do diario']
CRIA="async s=>{const c=await cofPrepara(s);await cofCriaOk();return c}"
DADOS="()=>{S.diary[hoje()]={t:'segredo do diario',m:3,at:new Date().toISOString()};save();cofDados('fin').lanc=[{id:'l1',d:hoje(),t:'Terapia da Ana',v:-180}];cofSalva('fin');cofDados('sau').agua={[hoje()]:1500};cofSalva('sau')}"
NOVO="()=>{S.ac={v:TV,at:1};S.av={skip:1};AVO=false;save();render()}"
srv=servidor(8162)
def legiveis(N,u='u1'):return [(c,i) for c in N.d.get(u,{}) for i,d in N.vivos(u,c).items() if 'j' in d]
with sync_playwright() as p:
    b=chrome(p)
    # A. queda no meio da migração
    N=Nuvem();A=Aparelho(b,8162,N,demo=True);A.js(DADOS);A.js("()=>syLogin()");A.ate("()=>/Sincronizado/.test(SY.st)");A.espera(500)
    N.queda=3;A.js("s=>{(%s)(s)}"%CRIA,SEN);A.espera(3500);m=len(legiveis(N));tot=sum(len(N.vivos('u1',c)) for c in N.d['u1'])
    A.p.close();N.queda=None;A.abre();ok=A.ate("()=>COF.cfg.nuv&&COF.cfg.nuv.st=='on'",30000)
    confere('queda no meio da migração: parou pela metade e continuou ao reabrir',0<m<tot and ok and not legiveis(N),f'faltavam {m} de {tot}, agora {len(legiveis(N))}')
    # B. versão antiga (v41) lendo a nuvem cifrada
    T=tempfile.mkdtemp();open(T+'/index.html','w').write(subprocess.check_output(['git','-C',APP,'show','6175d73:index.html'],text=True));s2=servidor(8163,T)
    ant={c:dict(N.vivos('u1',c)) for c in N.d['u1']};A.fecha()
    V=Aparelho(b,8163,N);V.js("()=>{S.ac={v:TV,at:1};S.av={skip:1};AVO=false;save();render();syLogin()}");V.espera(2500)
    apag=[(c,i) for c in ant for i in ant[c] if i not in N.vivos('u1',c)]
    confere('versão antiga entra na conta cifrada e não apaga nada',not apag,V.js("()=>S.lvl+' '+S.quests.length+' '+SY.st"))
    V.js("()=>{S.gold=3;save()}");V.espera(3500);sobr=legiveis(N);apag=[(c,i) for c in ant for i in ant[c] if i not in N.vivos('u1',c)]
    A=Aparelho(b,8162,N);A.js(NOVO);A.js("()=>syLogin()");A.ate("()=>COF.nv=='pede'")
    confere('versão antiga alterando dados: nada apagado da nuvem',not apag,f'documentos legíveis dela: {sobr}')
    A.fecha();V.fecha();s2.shutdown();s2.server_close()
    # C. aparelho cifrado já em uso recusa o "estado" de uma conta estranha/antiga e regrava o dele
    N=Nuvem();A=Aparelho(b,8162,N,demo=True);A.js(DADOS);A.js("()=>syLogin()");A.ate("()=>/Sincronizado/.test(SY.st)");A.js(CRIA,SEN);A.ate("()=>COF.cfg.nuv.st=='on'",30000)
    N.poe('u1','estado','principal',{'j':json.dumps({'lvl':1,'xp':0,'gold':0,'versao':22,'ts':4102444800000}),'t':1});ok=False
    for _ in range(60):
        A.espera(200)
        if 'x' in N.vivos('u1','estado')['principal']:ok=True;break
    confere('estado legível de versão antiga sem uso não apaga o nível; volta cifrado',ok and A.js("()=>S.lvl>20"),A.js("()=>S.lvl"))
    N.poe('u1','diario','2026-12-20',{'j':json.dumps({'t':'escrito no aparelho antigo','m':4}),'t':2});A.espera(2500)
    confere('diário vindo de versão antiga é aceito e regravado cifrado',A.js("()=>S.diary['2026-12-20'].t=='escrito no aparelho antigo'") and 'x' in N.vivos('u1','diario')['2026-12-20'])
    # meta apagado do servidor: não volta a mandar legível
    N.poe('u1','cofre','meta',None);n=len(N.enviado);A.reabre();A.ate("()=>COF.nv=='on'");A.js("()=>{S.gold+=1;save()}");A.espera(3500)
    confere('chave sumiu da nuvem: segue cifrado, nunca volta ao legível',not legiveis(N) and 'meta' in N.vivos('u1','cofre'),len(N.enviado)-n)
    # D. backup com senha do cofre, importar em aparelho limpo
    with A.p.expect_download() as d:A.js("()=>{exportar()}")
    arq=T+'/b.json';d.value.save_as(arq);t=open(arq).read();confere('backup com cofre sai todo cifrado',not any(w in t for w in PAL+['Beber água']) and '"cifrado":1' in t)
    C=Aparelho(b,8162);C.js(NOVO);C.js("()=>{S.tab='u';S.sub='c';CFS='dados';render()}");C.p.set_input_files('#fk',arq);C.ate("()=>!!document.getElementById('cofs')")
    C.p.fill('#cofs','errada errada errada');C.p.click('#cofv button.btn');C.ate("()=>!!document.getElementById('cofe').textContent");e=C.js("()=>document.getElementById('cofe').textContent")
    C.p.fill('#cofs',SEN);C.p.click('#cofv button.btn');C.ate("()=>!!PEND");C.js("()=>impAplica()")
    confere('importa o backup cifrado com a senha',e=='Senha não confere.' and C.ate("()=>S.lvl>20&&cofDados('fin').lanc[0].t=='Terapia da Ana'&&cofDados('sau').agua[hoje()]==1500"),e)
    # backup sem senha do cofre: pergunta; protegido com senha do arquivo; legível
    C.js("()=>exportar()");confere('sem senha do cofre: pergunta como proteger',C.js("()=>!!document.getElementById('cof1')"))
    C.p.fill('#cof1',SEN);C.p.fill('#cof2',SEN)
    with C.p.expect_download() as d:C.p.click('#cofv button.btn')
    d.value.save_as(arq);t=open(arq).read();o=C.js("async a=>{const o=await cofAbreArq(JSON.parse(a[0]),a[1]);return o.dados.lvl+' '+o.cofre.fin.lanc.length}",[t,SEN]);confere('backup protegido com senha do arquivo',not any(w in t for w in PAL) and o.endswith(' 1') and int(o.split()[0])>20,o)
    C.js("()=>{fechaMod();exportar()}")
    with C.p.expect_download() as d:C.p.click("text=Baixar em texto legível")
    d.value.save_as(arq);o=json.load(open(arq));confere('backup legível inclui fin e sau',o['cofre']['fin']['lanc'][0]['t']=='Terapia da Ana')
    old={'app':'sistema-cacador','versaoArquivo':1,'versaoDados':17,'exportadoEm':'2026-01-01T00:00:00Z','dados':{'versao':17,'lvl':5,'quests':[],'shop':[],'ts':1}};open(arq,'w').write(json.dumps(old))
    C.js("()=>{MOD='';S.tab='u';S.sub='c';CFS='dados';render()}");C.p.set_input_files('#fk',arq);C.ate("()=>!!PEND");C.js("()=>impAplica()");C.espera(400)
    confere('backup antigo (v17) importa e mantém fin/sau',C.js("()=>S.lvl==5&&S.versao==VER&&cofDados('fin').lanc.length==1"))
    # E. armazenamento cheio e gravação interrompida
    r=C.js("async()=>{const g=cofPoe;cofPoe=async()=>{const e=new Error('cheio');e.name='QuotaExceededError';throw e};cofDados('fin').lanc.push({id:'z',d:hoje(),t:'novo',v:-1});cofSalva('fin');await cofFlush();const m=/Armazenamento cheio/.test(MOD);cofPoe=g;await cofFlush();const v=JSON.parse(await cofDecifra(COF.k,(await cofLe(['r:fin']))['r:fin'].x,cofAL('fin')));return [m,v.d.lanc.length]}")
    confere('armazenamento cheio: avisa, mantém na memória e grava depois',r==[True,2],r)
    r=C.js("async s=>{const g=cofPoe;await cofPrepara(s);let e='';cofPoe=async p=>{throw new Error('queda')};try{await cofCriaOk()}catch(x){e=x.message}cofPoe=g;return [e,!!COF.m,COF.trancado]}",SEN);C.reabre()
    confere('queda ao criar a senha: fica o estado de antes, legível com a chave antiga',r==['queda',False,False] and C.js("()=>!COF.m&&cofDados('fin').lanc.length==2"),r)
    # F. regras recusam a coleção cofre
    N2=Nuvem();N2.nega={'cofre'};F=Aparelho(b,8162,N2,demo=True);F.js(DADOS);F.js("()=>syLogin()");ok1=F.ate("()=>/Sincronizado/.test(SY.st)");F.js(CRIA,SEN);F.espera(1500);n=len(N2.enviado);F.js("()=>{S.gold+=2;save()}");F.espera(3300)
    confere('regras antigas no Firestore: sincronização de sempre continua e a tela explica',ok1 and len(N2.enviado)>n and F.js("()=>COF.nv=='neg'&&/firestore.rules/.test(cofCfg())") and not any('Terapia' in x[3] for x in N2.enviado))
    N2.nega=set();F.reabre();confere('depois de publicar as regras: passa a cifrar sozinho',F.ate("()=>COF.nv=='on'&&COF.cfg.nuv.st=='on'",30000) and not legiveis(N2))
    N2.nega={'cofre'};F.reabre();F.espera(1500);n=len(N2.enviado);F.js("()=>{S.gold+=2;save()}");F.espera(3300);confere('regras recusam depois de ligado: para de enviar em vez de voltar ao legível',len(N2.enviado)==n and F.js("()=>COF.nv=='erro'"),F.js("()=>SY.st"));N2.nega=set()
    # G. pedir senha ao abrir, recomeçar do zero, excluir conta
    F.reabre();F.ate("()=>COF.nv=='on'");F.js("()=>cofTrancaAoFechar(true)");F.espera(300);F.reabre();confere('pedir a senha ao abrir',F.js("()=>COF.trancado"));F.js("s=>cofAbrir(s)",SEN);F.ate("()=>COF.nv=='on'&&/Sincronizado/.test(SY.st)")
    G=Aparelho(b,8162,N2);G.js(NOVO);G.js("()=>syLogin()");G.ate("()=>COF.nv=='pede'");G.js("s=>cofAbrir(s)",SEN);ok=G.ate("()=>(cofDados('fin').lanc||[]).length==1")
    F.js("()=>resetOk()");confere('recomeçar do zero limpa o cofre aqui, na nuvem e no outro aparelho',ok and F.ate("()=>S.lvl==1&&!(cofDados('fin').lanc||[]).length") and G.ate("()=>!(cofDados('fin').lanc||[]).length") and sorted(N2.vivos('u1','cofre'))==['fin-base','meta','sau-base'],sorted(N2.vivos('u1','cofre')))
    G.fecha();F.js("()=>delContaExec()");F.ate("()=>/Conta excluída/.test(document.getElementById('app').textContent)");F.espera(300)
    confere('excluir conta: nada na nuvem nem no aparelho',not any(N2.vivos('u1',c) for c in N2.d['u1']) and F.js("async()=>!localStorage.getItem(KEY)&&!(await indexedDB.databases()).some(d=>d.name=='g-line-cofre')"))
    er=A.erros+C.erros+F.erros;confere('sem erros de JS',not er,er[:3]);b.close()
fim()
