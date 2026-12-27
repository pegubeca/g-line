# Loja de estilo (v43). Uso: python3 testes/loja_teste.py
import os,threading,http.server,socketserver,functools,json
from playwright.sync_api import sync_playwright
app=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
socketserver.TCPServer.allow_reuse_address=True
s=socketserver.ThreadingTCPServer(('127.0.0.1',8171),functools.partial(Q,directory=app));threading.Thread(target=s.serve_forever,daemon=True).start()
ok=n=0
def ck(t,c,x=''):
    global ok,n
    n+=1;ok+=bool(c);print('PASSOU' if c else 'FALHOU',t,'' if c else x)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.environ.get('CHROME','/usr/bin/google-chrome'),args=['--no-sandbox']);g=b.new_context(viewport={'width':412,'height':892},service_workers='block').new_page();er=[]
    g.on('pageerror',lambda e:er.append(str(e)));g.goto('http://127.0.0.1:8171/index.html');g.wait_for_timeout(500);j=g.evaluate
    j("()=>{S.ac={v:TV,at:new Date().toISOString()};S.av={at:new Date().toISOString(),skip:1};AVO=false;S.ach=Object.fromEntries(ACH.map(a=>[a[0],hoje()]));S.gold=1000;save();navGo('s')}")
    ck('30 peças, todas com desenho',j("()=>LJI.length==30&&LJI.every(i=>i.k=='lin'||ljSvg(i.k,i.col).length>120)&&!LJI.some(i=>i.k!='lin'&&/NaN|undefined/.test(ljSvg(i.k,i.col)))"))
    p0=j("()=>ljPr(ljI('mold-mare'))");j("()=>ljPaga('mold-mare')");ck('compra desconta o preço certo',j("()=>S.gold")==1000-p0)
    ck('já entra em uso',j("()=>ljUsa('mold')")=='mare');j("()=>ljPaga('mold-mare')");ck('não cobra duas vezes',j("()=>S.gold")==1000-p0)
    g0=j("()=>S.gold");j("()=>ljPaga('mold-orbita')");ck('rank travado não compra',j("()=>S.gold")==g0 and not j("()=>ljTem('mold-orbita')"))
    j("()=>{S.gold=10}");j("()=>ljPaga('efe-mare')");j("()=>ljPagaCol('mare')");ck('sem ouro não compra',j("()=>S.gold")==10 and not j("()=>ljTem('efe-mare')"))
    j("()=>{S.gold=5000}");c=j("()=>ljConj('mare')");j("()=>ljPagaCol('mare')");ck('coleção cobra o valor mostrado',j("()=>S.gold")==5000-c,(c,j("()=>S.gold")));ck('coleção completa',j("()=>LJK.every(k=>ljUsa(k)=='mare')"))
    ck('histórico bate com o gasto',j("()=>-S.lg.filter(e=>e.k=='buy').reduce((a,e)=>a+e.g,0)")==p0+c)
    j("()=>{navGo('u')}");ck('perfil mostra as peças',j("()=>['cap','mold','pla','efe'].every(k=>document.querySelector('.pf-capa .cz-'+k))"))
    j("()=>navGo('p')");ck('linha e placa no Hoje',j("()=>document.body.dataset.ln=='mare'&&!!document.querySelector('.ficha .cz-pla')"))
    j("()=>ljPoe('cap-mare')");ck('dá para tirar',j("()=>ljUsa('cap')")=='')
    g.wait_for_timeout(400);g.reload();g.wait_for_timeout(700);ck('continua depois de reabrir',j("()=>ljUsa('mold')=='mare'&&ljUsa('cap')==''&&ljTem('cap-mare')"))
    ck('backup leva as peças',j("()=>{const n=migra(Object.assign(def(),JSON.parse(JSON.stringify(S))));return Object.keys(n.est.tem).length==5&&n.est.usa.mold=='mold-mare'}"))
    ck('dados antigos sem loja nova abrem',j("()=>{const o=JSON.parse(JSON.stringify(S));delete o.est;const n=migra(Object.assign(def(),o));return !!n.est&&!!n.est.tem}"))
    ck('dado malicioso não entra',j("()=>{const o=JSON.parse(JSON.stringify(S));o.est={tem:{'x\"><img src=x>':'2026-01-01','mold-mare':'<b>'},usa:{mold:'\"><img src=x onerror=1>',cap:'cap-brasa'}};const v=S;S=migra(Object.assign(def(),o));const r=ljUsa('mold')==''&&ljUsa('cap')==''&&!/<|img/.test(JSON.stringify(S.est)) || JSON.stringify(S.est);S=v;return r}")==True,j("()=>JSON.stringify(S.est)"))
    for t in ('col','meu','mold','efe','pla','cap','lin'):j("t=>{navGo('s');ljFil(t)}",t)
    for i in j("()=>LJI.map(i=>i.id)"):j("i=>ljVer(i)",i)
    ck('todas as imagens existem',j("""async()=>{const u=new Set();LJI.forEach(i=>{(i.k=='lin'?'':ljSvg(i.k,i.col)).replace(/href="([^"]+)"/g,(m,x)=>u.add(x))});const r=await Promise.all([...u].map(x=>fetch(x).then(q=>q.ok)));return u.size>=25&&r.every(Boolean)}"""))
    ck('nada vaza na lateral (360 px)',(g.set_viewport_size({'width':360,'height':740}) or j("()=>{MOD='';ljFil('mold');const a=document.getElementById('app');return a.scrollWidth<=a.clientWidth+1}")))
    ck('sem erros de JS',not er,er);print(f'\n{ok} de {n} passaram');b.close()
