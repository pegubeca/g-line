# python3 testes/sw_teste.py   (service worker, offline, compartilhar, versão junta; porta 8161)
from base import *
import tempfile,shutil,time
with sync_playwright() as p:
    T=tempfile.mkdtemp();D=T+'/app';shutil.copytree(APP,D,ignore=shutil.ignore_patterns('.git','testes'));os.remove(D+'/icon-512.png')
    srv=servidor(8161,D);b=chrome(p);A=Aparelho(b,8161,None,sw='allow')
    ok=A.ate("async()=>!!(await navigator.serviceWorker.getRegistration())?.active",20000);A.espera(800)
    confere('instala mesmo faltando um arquivo opcional',ok)
    L=A.js("async()=>{const n=(await caches.keys()).find(k=>k.startsWith('g-line-app-'));return (await (await caches.open(n)).keys()).map(r=>new URL(r.url).pathname)}")
    confere('guarda html, css, js, fontes e vendor',all(x in L for x in ['/index.html','/cofre.js','/base.css','/vendor/firebase-firestore-compat.js','/vendor/leaflet.js','/fontes/barlow-latin-500-normal.woff2']),len(L))
    A.reabre();confere('página controlada pelo service worker',A.js("()=>!!navigator.serviceWorker.controller"))
    A.js("()=>{S.ac={v:TV,at:1};S.av={skip:1};AVO=false;S.gold=77;save();cofDados('fin').x=5;cofSalva('fin')}");A.espera(600)
    # compartilhar
    A.js("()=>{const f=document.createElement('form');f.method='POST';f.action='./compartilhar';for(const[k,v]of[['title','Banco'],['text','Compra de R$ 45,90 no Mercado']]){const i=document.createElement('input');i.name=k;i.value=v;f.appendChild(i)}document.body.appendChild(f);f.submit()}")
    A.espera(1800);r=A.js("async()=>{const c=await caches.open('g-line-entrada');return {u:location.search,n:(await c.keys()).length,tab:S.tab,tx:document.body.innerText.includes('45,90')||[...document.querySelectorAll('textarea,input')].some(e=>e.value.includes('45,90'))}}")
    confere('texto compartilhado chega às finanças',r['tab']=='f' and r['tx'],r)

    confere('texto apagado da entrada depois de entregue',r['n']==0,r)
    # versão nova: html e js juntos
    h=open(D+'/index.html').read().replace('<body>','<body data-v="nova">');open(D+'/index.html','w').write(h);c=open(D+'/cofre.js').read()+'\nconst COF_NOVA=1;';open(D+'/cofre.js','w').write(c)
    A.reabre();confere('versão nova: página e JS chegam juntos na mesma abertura',A.js("()=>document.body.dataset.v=='nova'&&typeof COF_NOVA=='number'"))
    # versão nova quebrada: um js obrigatório faltando
    open(D+'/index.html','w').write(h.replace('data-v="nova"','data-v="quebrada"'));os.rename(D+'/financas.js',D+'/financas.fora')
    A.reabre();confere('publicação incompleta: continua na versão inteira anterior',A.js("()=>document.body.dataset.v=='nova'&&typeof finTela=='function'"))
    srv.shutdown();srv.server_close();A.reabre()
    confere('offline total: abre com os dados',A.js("()=>S.gold==77&&cofDados('fin').x==5&&document.fonts.check('16px Barlow')"))
    confere('sem erros de JS',not A.erros,A.erros[:3]);b.close();shutil.rmtree(T)
fim()
