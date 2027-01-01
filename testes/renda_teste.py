# Minha renda (v45). Uso: python3 testes/renda_teste.py
import os,threading,http.server,socketserver,functools,json
from playwright.sync_api import sync_playwright
app=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
socketserver.TCPServer.allow_reuse_address=True
s=socketserver.ThreadingTCPServer(('127.0.0.1',8173),functools.partial(Q,directory=app));threading.Thread(target=s.serve_forever,daemon=True).start()
ok=n=0
def ck(t,c,x=''):
    global ok,n
    n+=1;ok+=bool(c);print('PASSOU' if c else 'FALHOU',t,'' if c else x)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.environ.get('CHROME','/usr/bin/google-chrome'),args=['--no-sandbox']);g=b.new_context(viewport={'width':412,'height':892},service_workers='block').new_page();er=[]
    g.on('pageerror',lambda e:er.append(str(e)));g.clock.install(time='2027-01-12T10:00:00');g.goto('http://127.0.0.1:8173/index.html');g.wait_for_timeout(500);j=g.evaluate
    j("()=>{S.ac={v:TV,at:new Date().toISOString()};S.av={at:new Date().toISOString(),skip:1};AVO=false;S.ach=Object.fromEntries(ACH.map(a=>[a[0],hoje()]));S.gold=1000;save();navGo('f')}")
    M=lambda m:j("m=>{const D=finD(),A=finSoma(D);return [finOrc(D,m),finEnAt(D,m).map(c=>c.n+' '+finEnD(c,m)+' '+finEnV(c,m))]}",m)
    j("()=>{const D=finD();D.orc={'2026-12':250000};D.l.push({id:'z',d:'2027-01-05',v:300000,t:'Salário',k:'r',c:'sal',o:'m'});finSalva();render()}")
    liga=lambda k:(j("k=>finRdLiga(k,true)",k),g.wait_for_timeout(350))
    j("()=>finRenda()");ck('abre tudo desligado',j("()=>FIN.rd.au==0&&Object.values(FIN.rd.s).every(x=>!x.on)"))
    liga('sal');j("()=>finRdS()");ck('sem valor não salva',j("()=>!!document.getElementById('finfo')&&finD().en.length==0"))
    g.fill('#finr-sal','3000');g.fill('#finrx-sal','2');liga('com');ck('o cursor vai para o campo ligado',j("()=>document.activeElement.id")=='finr-com',j("()=>document.activeElement.id"));g.fill('#finr-com','400');liga('val');g.fill('#finr-val','300');j("()=>{FIN.rd.s.val.nf=1}");liga('vtr');g.fill('#finr-vtr','10');liga('dec');liga('fer')
    ck('13º sugere metade do salário',g.input_value('#finrd0')=='1.500,00' and g.input_value('#finrd1')=='1.500,00',g.input_value('#finrd0'))
    g.fill('#finr-sal','3200');ck('13º acompanha o salário',g.input_value('#finrd0')=='1.600,00');g.fill('#finr-sal','3000');g.fill('#finrd1','1300')
    g.fill('#finr-fer','3500');g.fill('#finrx-fer','2027-07-15');g.dispatch_event('#finrx-fer','change')
    ck('total do mês ao vivo',j("()=>document.getElementById('finrt').textContent").replace('\xa0',' ')=='R$ 3.600,00',j("()=>document.getElementById('finrt').textContent"))
    j("()=>{FIN.rd.au=1}");j("()=>finRdS()");r=M('2027-01');ck('salva e vira orçamento',r[0]==360000 and len(r[1])==4,r)
    ck('liga o salário que já tinha caído',j("()=>finD().l[0].en==finD().en.find(c=>c.c=='sal').id"))
    r=M('2027-03');ck('todo mês se repete sozinho',len(r[1])==4 and any(x.startswith('Salário 2027-03-02') for x in r[1]),r)
    ck('13º em novembro e dezembro, todo ano',[len(M(m)[1]) for m in('2027-10','2027-11','2027-12','2028-01','2028-11','2028-12')]==[4,5,5,4,5,5],[M(m)[1] for m in('2027-11','2028-11')])
    ck('férias só no mês escolhido',len(M('2027-07')[1])==5 and len(M('2028-07')[1])==4,M('2027-07'))
    k=j("()=>finD().en.length");j("()=>finRenda()");ck('reabre preenchido',g.input_value('#finr-sal')=='3.000,00' and g.input_value('#finrd1')=='1.300,00' and g.input_value('#finrx-fer')=='2027-07-15')
    j("()=>finRdS()");ck('salvar de novo não duplica',j("()=>finD().en.length")==k)
    j("()=>{finRenda();}");g.fill('#finr-sal','3300');j("()=>finRdS()");ck('aumento não mexe no que já caiu',M('2027-01')[0]==360000 and M('2027-02')[0]==330000+40000+1000*j("()=>finUteis('2027-02').length"),(M('2027-01'),M('2027-02')))
    b0=j("()=>JSON.stringify(finD().en)");j("()=>{finRenda();finRdLiga('com',false);finRdLiga('dec',false);finRdS()}");ck('desligar tira',j("()=>!finD().en.some(c=>c.c=='com'||c.c=='dec')"))
    g.click('#finsn button');ck('Desfazer volta tudo',j("()=>JSON.stringify(finD().en)")==b0)
    j("()=>{finRenda();finRdLiga('sal',false);finRdS()}");ck('desligar salário guarda o que caiu',j("()=>finD().l.length==1&&finEnAt(finD(),'2027-01').some(c=>c.c=='sal')&&!finEnAt(finD(),'2027-02').some(c=>c.c=='sal')"));g.click('#finsn button')
    j("()=>{finRenda();finRdS('nova')}");j("()=>finEnSug(4)");g.fill('#finn2','200');j("()=>finEnS()");j("()=>finRenda()");ck('outra entrada aparece na lista',j("()=>/Renda extra/.test(document.getElementById('finfo').innerText)"))
    j("()=>{FIN.rd.au=0;finRdS()}");ck('orçamento fixo volta intacto',M('2027-02')[0]==250000,M('2027-02'))
    ck('13º abre como todo ano',j("()=>{finEnAbre(finD().en.find(c=>c.c=='dec').id);const t=document.querySelector('#finfo .fin-sg .on').textContent;finEnS();return t=='Todo ano'&&finEnAt(finD(),'2029-11').some(c=>c.c=='dec')}"))
    g.set_viewport_size({'width':360,'height':740});j("()=>finRenda()");ck('nada vaza na lateral (360 px)',j("()=>{const e=document.getElementById('finfo');return [...e.querySelectorAll('*')].every(x=>x.getBoundingClientRect().right<=361)}"))
    j("()=>finFecha()");g.wait_for_timeout(600);k=j("()=>finD().en.length");g.reload();g.wait_for_timeout(900);ck('continua depois de reabrir',j("()=>finD().en.length")==k)
    ck('sem erros de JS',not er,er);print(f'\n{ok} de {n} passaram');b.close()
