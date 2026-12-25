# Apoio dos testes: servidor local, nuvem de mentira compartilhada e "aparelhos" (contextos separados do Chrome).
import sys,os,json,threading,http.server,socketserver,functools,copy
from playwright.sync_api import sync_playwright
AQUI=os.path.dirname(os.path.abspath(__file__));APP=os.path.dirname(AQUI)
DEMO=open(os.environ.get('GL_DEMO','/home/claude/ferramentas/demo.js')).read();MOCK=open(AQUI+'/nuvem_falsa.js').read()
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
class Nuvem:
    def __init__(s):s.d={};s.v=0;s.log=[];s.nega=set();s.enviado=[];s.queda=None;s.fora=False;s.n=0
    def c(s,u,c):return s.d.setdefault(u,{}).setdefault(c,{})
    def poe(s,u,c,i,d):
        s.v+=1
        if d is not None:s.enviado.append((u,c,i,json.dumps(d,ensure_ascii=False)))
        s.c(u,c)[i]=(s.v,d)
    def vivos(s,u,c):return {i:x[1] for i,x in s.c(u,c).items() if x[1] is not None}
    def op(s,op,a):
        s.n+=1
        if s.fora:return {'erro':'unavailable'}
        a=json.loads(a);u=a.get('u');cs=set([a.get('c')] if a.get('c') else a.get('cols') or [])|{o['c'] for o in a.get('ops',[])}
        if cs&s.nega and not (op=='muda' and not cs<=s.nega):return {'erro':'permission-denied'}
        if op=='col':return {'v':s.vivos(u,a['c'])}
        if op=='commit' or op=='troca':
            if s.queda is not None:
                if s.queda<=0:return {'erro':'unavailable'}
                s.queda-=1
        if op=='commit':
            for o in a['ops']:s.poe(u,o['c'],o['id'],o['data'])
            return {'v':1}
        if op=='troca':
            for o in a['L']:
                x=s.vivos(u,o['c']).get(o['id'])
                if x and x.get('j')==o['j']:s.poe(u,o['c'],o['id'],o['data'])
            return {'v':1}
        if op=='le':x=s.c(u,a['c']).get(a['id'],(0,None));return {'v':{'ver':x[0],'d':x[1]}}
        if op=='poeSe':
            if s.c(u,a['c']).get(a['id'],(0,None))[0]!=a['ver']:return {'v':False}
            s.poe(u,a['c'],a['id'],a['d']);return {'v':True}
        if op=='cria':
            x=s.vivos(u,a['c']).get(a['id'])
            if x:return {'v':x}
            s.poe(u,a['c'],a['id'],a['d']);return {'v':None}
        if op=='muda':
            ch=[]
            for c in a['cols']:
                if c in s.nega:continue
                for i,(v,d) in s.c(u,c).items():
                    if v>a['v'] and not(c=='historico' and d and d.get('t',0)<=a['desde']) and not(a['v']==0 and d is None):ch.append({'c':c,'id':i,'data':d})
            return {'v':{'v':s.v,'ch':ch}}
        return {'v':None}
socketserver.TCPServer.allow_reuse_address=True
def servidor(porta,pasta=APP):
    s=socketserver.ThreadingTCPServer(('127.0.0.1',porta),functools.partial(Q,directory=pasta));threading.Thread(target=s.serve_forever,daemon=True).start();return s
class Aparelho:
    def __init__(s,b,porta,nuvem=None,uid='u1',sw='block',demo=False,html=None):
        s.c=b.new_context(viewport={'width':412,'height':892},locale='pt-BR',timezone_id='America/Sao_Paulo',is_mobile=True,has_touch=True,service_workers=sw,accept_downloads=True)
        s.erros=[];s.nuvem=nuvem;s.url=html or f'http://127.0.0.1:{porta}/index.html'
        if nuvem:
            s.c.expose_function('__nuvem',lambda op,a:json.dumps(nuvem.op(op,a)));s.c.add_init_script(f"window.__UID={json.dumps(uid)};"+MOCK)
        s.abre()
        if demo:s.js(DEMO);s.espera(200)
    def abre(s):
        s.p=s.c.new_page();s.p.on('pageerror',lambda e:s.erros.append(str(e)));s.p.on('console',lambda m:s.erros.append(m.text) if m.type=='error' and 'Failed to load' not in m.text else None)
        s.p.goto(s.url);s.ate("()=>typeof COF=='undefined'||!!(COF.pronto||COF.erro)");s.espera(150)
    def reabre(s):s.p.close();s.abre()
    def js(s,c,*a):return s.p.evaluate(c,*a)
    def espera(s,ms):s.p.wait_for_timeout(ms)
    def ate(s,cond,ms=15000):
        # sem wait_for_function: ele usa eval, e a CSP do app (que queremos testar ligada) proíbe eval
        import time;t=time.time()+ms/1000
        while time.time()<t:
            if s.js(cond):return True
            s.espera(60)
        return False
    def fecha(s):s.c.close()
R=[]
def confere(nome,ok,extra=''):
    R.append((nome,bool(ok)));print(('PASSOU ' if ok else 'FALHOU ')+nome+(' · '+str(extra) if extra!='' else ''),flush=True)
def chrome(p):return p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
def fim():
    f=[n for n,o in R if not o];print(f'\n{len(R)-len(f)} de {len(R)} passaram');[print('  falhou:',n) for n in f];sys.exit(1 if f else 0)
