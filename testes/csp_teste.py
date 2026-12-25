# python3 testes/csp_teste.py   (CSP com as bibliotecas reais do Firebase e do mapa, e fotos das telas do cofre; porta 8166)
from base import *
OUT=sys.argv[1] if len(sys.argv)>1 else ''
with sync_playwright() as p:
    s=servidor(8166);b=chrome(p);A=Aparelho(b,8166,demo=True);A.js("()=>{window.__v=[];document.addEventListener('securitypolicyviolation',e=>__v.push(e.violatedDirective+' '+e.blockedURI))}")
    r=A.js("async()=>{const f=await fbLoad();return [typeof f.cofTx,typeof f.commit,firebase.SDK_VERSION]}");confere('Firebase real carrega com a CSP',r[0]=='function',r)
    for t in ['p','t','g','h','f','s','u','a','d','j','c','cfg']:A.js(f"()=>navGo('{t}')");A.espera(250)
    A.js("()=>{const u=['https://identitytoolkit.googleapis.com/v1/','https://firestore.googleapis.com/','https://api.open-meteo.com/v1/forecast?latitude=1','https://geocoding-api.open-meteo.com/v1/search?name=a'];u.forEach(x=>fetch(x,{mode:'no-cors'}).catch(()=>{}))}")
    A.js("()=>{const j=document.createElement('script');j.src='https://apis.google.com/js/api.js';document.head.appendChild(j)}");A.espera(900)
    v=A.js("()=>__v");confere('nenhum endereço usado pelo app é barrado',not v,v)
    A.js("()=>{const j=document.createElement('script');j.src='https://exemplo.com/x.js';document.head.appendChild(j);fetch('https://exemplo.com/').catch(()=>{})}");A.espera(300);v=A.js("()=>__v");confere('endereço de fora é barrado',len(v)>=2,v)
    if OUT:
        os.makedirs(OUT,exist_ok=True);f=lambda n:(A.espera(350),A.p.screenshot(path=f'{OUT}/{n}.png'))
        A.js("()=>{navGo('cfg');document.getElementById('cofcfg').scrollIntoView()}");f('1-config');A.js("()=>cofCria()");f('2-criar')
        A.p.fill('#cof1','trilho manga violeta 47');A.p.fill('#cof2','trilho manga violeta 47');A.p.click('#cofv button.btn');A.ate("()=>!!document.getElementById('cofc')");f('3-codigo')
        c=A.p.inner_text('#cofc').strip();A.p.fill('#cofu',c[-4:]);A.p.check('#cofg');A.p.click('#cofv button.btn');A.ate("()=>!!COF.m");A.espera(300);A.js("()=>document.getElementById('cofcfg').scrollIntoView()");f('4-com-senha')
        A.js("()=>cofTranca()");A.js("()=>{document.getElementById('app').innerHTML=cofTela();cofPede()}");f('5-abrir')
    b.close()
fim()
