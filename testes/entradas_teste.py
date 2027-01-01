# Entradas do mês (v44). Uso: python3 testes/entradas_teste.py
import os,threading,http.server,socketserver,functools,json
from playwright.sync_api import sync_playwright
app=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
socketserver.TCPServer.allow_reuse_address=True
s=socketserver.ThreadingTCPServer(('127.0.0.1',8172),functools.partial(Q,directory=app));threading.Thread(target=s.serve_forever,daemon=True).start()
ok=n=0
def ck(t,c,x=''):
    global ok,n
    n+=1;ok+=bool(c);print('PASSOU' if c else 'FALHOU',t,'' if c else x)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.environ.get('CHROME','/usr/bin/google-chrome'),args=['--no-sandbox']);g=b.new_context(viewport={'width':412,'height':892},service_workers='block').new_page();er=[]
    g.on('pageerror',lambda e:er.append(str(e)));g.clock.install(time='2027-01-12T10:00:00');g.goto('http://127.0.0.1:8172/index.html');g.wait_for_timeout(500);j=g.evaluate
    j("()=>{S.ac={v:TV,at:new Date().toISOString()};S.av={at:new Date().toISOString(),skip:1};AVO=false;S.ach=Object.fromEntries(ACH.map(a=>[a[0],hoje()]));S.gold=1000;save();navGo('f')}")
    en=lambda:j("()=>{const D=finD(),A=finSoma(D),R=finMesR(D,A,FIN.m||hoje().slice(0,7));return {orc:R.orc,cai:R.cai,rc:R.rc,au:R.au,n:D.en.length,en:R.en.map(x=>[x.c.n,x.d,x.v,x.s])}}")
    ck('dia útil pula feriado e fim de semana',j("()=>finUteis('2027-01')[1]=='2027-01-05'&&finUteis('2027-01').length==20&&!finUteis('2027-03').includes('2027-03-26')"),j("()=>finUteis('2027-01')"))
    ck('começo pergunta por tipo',j("()=>/O que entra no seu mês/.test(document.getElementById('app').innerText)"))
    g.fill('#finie0','3000');j("()=>finIniE(1)");g.fill('#finie1','1000');j("()=>finIni1()");j("()=>finIni2()");r=en();ck('começo cria as entradas e soma o orçamento',r['orc']==400000 and r['au'] and r['n']==2,r)
    ck('salário de dia útil fica atrasado',[x for x in r['en'] if x[0]=='Salário'][0][3]=='at',r)
    def nova(i,v,ex=''):
        j("()=>finEnAbre()");j("i=>finEnSug(i)",i);g.fill('#finn2',v);j("()=>{%s;finFolhaR()}"%(ex or '0'));j("()=>finEnS()")
    nova(3,'10');r=en();ck('vale transporte multiplica os dias úteis',[x for x in r['en'] if x[0]=='Vale transporte'][0][2]==1000*20 and r['orc']==400000+20000,r)
    nova(2,'300','FIN.nx.nf=1');r=en();ck('fora do orçamento não soma',r['orc']==420000 and r['n']==4,r)
    nova(6,'1500',"FIN.nx.dt='2027-11-30'");ck('uma vez só aparece no mês certo',j("()=>{const D=finD();return finEnAt(D,'2027-11').length==5&&finEnAt(D,'2027-12').length==4&&finEnAt(D,'2027-10').length==4}"))
    j("()=>finEnCaiu(finD().en[0].id)");g.fill('#finv1','3100');j("()=>finPedeS()");g.wait_for_timeout(50);r=en();ck('recebi com outro valor ajusta o orçamento',r['rc']==310000 and r['orc']==310000+100000+20000,r)
    ck('botão Desfazer aparece',j("()=>/Desfazer/.test(document.getElementById('finsn').innerText)"))
    L=lambda t:j("t=>{FIN.nv=null;const r=finLe(t,finD());const q=finLigaE(finD(),finSoma(finD()),r);return [r.k,r.c,q&&q.n,r.v,r.cm||'']}",t)
    x=L('recebi comissão 870');ck('comissão escrita liga à prevista',x[:3]==['r','com','Comissão'],x)
    x=L('recebi 2850 salário');ck('salário já recebido não liga de novo',x[2] is None,x)
    x=L('recebi freela 300');ck('renda extra avulsa fica solta',x[:3]==['r','ext',None],x)
    x=L('mercado 84,30');ck('gasto continua gasto',x[:2]==['g','mer'],x)
    x=L('paguei aluguel 780');ck('aluguel pago continua gasto',x[:2]==['g','mor'],x)
    j("()=>{const D=finD();const r=finLe('recebi freela 300',D);finGuarda(D,[r],'m')}");r=en();ck('avulsa soma no orçamento',r['orc']==460000,r)
    l=j("()=>{const D=finD(),L=[{d:'2027-01-08',v:95000,t:'PIX RECEBIDO COMISSAO VENDAS',k:'r',h:'x1'}];finCompara(D,L);return [L[0].en==D.en[1].id,L[0].y]}");ck('extrato reconhece a entrada prevista',l[0],l)
    l=j("()=>{const D=finD(),L=[{d:'2027-01-29',v:300000,t:'SALARIO',k:'r',h:'x2'}];finCompara(D,L);return [L[0].cm,L[0].en]}");ck('salário adiantado liga ao mês seguinte',l[0]=='2027-02' or l[1] is None,l)
    b0=en();j("()=>{finOrcAbre();FIN.pd.au=0;finFolhaR()}");g.fill('#finv1','2000');j("()=>finOrcS()");r=en();ck('dá para voltar ao valor fixo',r['orc']==200000 and not r['au'],r)
    j("()=>finEnUsa()");ck('e usar a soma outra vez',en()['orc']==b0['orc'],en())
    i0=j("()=>finD().en[1].id");j("i=>{finEnDel(i)}",i0);ck('encerrar sem histórico apaga',en()['n']==4);j("i=>finEnDel(i)",j("()=>finD().en[0].id"));r=en();ck('encerrar com histórico guarda o que caiu',r['n']==4 and any(x[0]=='Salário' for x in r['en']) and j("()=>!finEnAt(finD(),'2027-02').some(c=>c.n=='Salário')"),r)
    g.clock.set_system_time('2027-02-10T10:00:00');r=j("()=>{const D=finD();return finOrc(D,'2027-01')}");ck('mês encerrado conta só o que caiu',r==340000,r)
    r=j("()=>{const D=finD();D.en.find(c=>c.c=='vtr').v=99900;return finOrc(D,'2027-01')}");ck('mudar o valor não mexe no passado',r==340000,r)
    r=j("""()=>{const D=finD();D.en.push({id:'"><img>',v:1},{id:'ok1',v:'12',n:'<img src=x onerror=1>',c:'zzz',dia:99,ini:'<b>'});FIN.od=null;finD();navGo('f');return [D.en.some(c=>/</.test(c.id)),D.en.find(c=>c.id=='ok1'),!document.querySelector('#app img[src=x]')]}""");ck('dado torto é limpo',not r[0] and r[1]['c']=='our' and r[1]['dia']==31 and 'ini' not in r[1] and r[2],r)
    r=j("""()=>{const D=finD();Object.keys(D).forEach(k=>delete D[k]);Object.assign(D,{v:1,l:[{id:'a',d:'2027-02-05',v:285000,t:'Salário',k:'r',c:'sal',o:'m'}],cf:[],orc:{'2026-12':250000},lim:{},ob:[],rg:{}});FIN.od=null;navGo('f');const R=finMesR(finD(),finSoma(D),'2027-02');return [R.orc,R.au,/Entradas do mês/.test(document.getElementById('app').innerText)]}""");ck('quem já usa abre com o mesmo orçamento',r==[250000,False,True],r)
    nova(0,'2850');r=en();ck('entrada nova reconhece a que já caiu',r['cai']==0 and r['orc']==250000 and j("()=>finD().l[0].en==finD().en[0].id"),r)
    g.set_viewport_size({'width':360,'height':740});ck('nada vaza na lateral (360 px)',j("()=>{const a=document.getElementById('app');return a.scrollWidth<=a.clientWidth+1}"))
    g.wait_for_timeout(600);g.reload();g.wait_for_timeout(900);ck('continua depois de reabrir',j("()=>finD().en.length==1"))
    j("()=>finRecebe('Compra de R$ 45,90 no Mercado')");g.wait_for_timeout(100);ck('texto compartilhado do banco ainda chega',j("()=>[...document.querySelectorAll('textarea,input')].some(e=>e.value.includes('45,90'))"))
    ck('sem erros de JS',not er,er);print(f'\n{ok} de {n} passaram');b.close()
