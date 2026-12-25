# python3 testes/desempenho.py [commit de comparação]   (1 ano de dados, processador 4x mais lento, porta 8164 e 8165)
from base import *
import subprocess,tempfile,statistics as st
REF=sys.argv[1] if len(sys.argv)>1 else 'e96bf5d'
ANO="""()=>{const L=S.lg.slice(),n=5;for(let k=1;k<n;k++){L.forEach(e=>S.lg.push(Object.assign({},e,{id:e.id+'k'+k,d:addD(e.d,-85*k),at:addD(e.d,-85*k)+e.at.slice(10)})));}
S.quests.forEach(q=>{const l=q.log.slice(),a=Object.assign({},q.amt);for(let k=1;k<n;k++)l.forEach(d=>{const x=addD(d,-85*k);q.log.push(x);if(a[d]!=null)q.amt[x]=a[d]});q.log.sort();q.cr=addD(hoje(),-430)});
const D=Object.assign({},S.diary);for(let k=1;k<n;k++)Object.keys(D).forEach(d=>{S.diary[addD(d,-30*k*2)]=D[d]});const R=S.runs.slice();for(let k=1;k<9;k++)R.forEach(r=>S.runs.push(Object.assign({},r,{id:r.id+'k'+k,d:addD(r.d,-40*k)})));S.total=S.quests.reduce((a,q)=>a+q.log.length,0);S.tab='p';save();render();return [S.lg.length,JSON.stringify(S).length]}"""
MEDE="""async()=>{const med=a=>a.sort((x,y)=>x-y)[a.length>>1],T=f=>{const t=performance.now();f();return performance.now()-t};let n=0;const o=Storage.prototype.setItem;Storage.prototype.setItem=function(){n++;return o.apply(this,arguments)};
const pausa=()=>new Promise(r=>setTimeout(r,120));const q=S.quests.find(x=>x.id=='qler'),m=[],g=[];for(let i=0;i<7;i++){const n0=n;m.push(T(()=>toggle('qler',hoje())));MOD='';await pausa();g.push(n-n0)}
const ab={};for(const k of ['p','t','u','a','d','c','s']){const v=[];for(let i=0;i<5;i++){navGo('p');await pausa();v.push(T(()=>navGo(k)))}ab[k]=+med(v).toFixed(1)}
SY.u={uid:'x'};SY.h={};S.lg.forEach(e=>SY.h['historico/'+e.id]='h');const s=[];for(let i=0;i<5;i++)s.push(T(()=>{const D=docsOf();for(const k in D){if(k.startsWith('historico/')&&SY.h[k])continue;hs(JSON.stringify(D[k]))}}));SY.u=null;
return {marcar:+med(m).toFixed(1),gravacoes:med(g),abas:ab,preparar_envio:+med(s).toFixed(1)}}"""
def mede(porta,pasta):
    s=servidor(porta,pasta);A=Aparelho(b,porta,demo=True);t=A.js(ANO);A.espera(400);A.p.close();A.abre();cd=A.c.new_cdp_session(A.p);cd.send('Emulation.setCPUThrottlingRate',{'rate':4});ab=[]
    for _ in range(5):
        A.p.reload();A.ate("()=>typeof S!='undefined'&&document.getElementById('app').children.length>0");A.espera(400)
        ab.append(A.js("()=>{const n=performance.getEntriesByType('navigation')[0];return n.domContentLoadedEventEnd-n.responseEnd}"))
    r=A.js(MEDE);r['abrir']=round(st.median(ab),1);r['tamanho']=t;A.fecha();s.shutdown();s.server_close();return r
with sync_playwright() as p:
    b=chrome(p);T=tempfile.mkdtemp();subprocess.run(f'git -C {APP} archive {REF} | tar -x -C {T}',shell=True,check=True)
    print('antes ',json.dumps(mede(8164,T)));print('depois',json.dumps(mede(8165,APP)));b.close()
