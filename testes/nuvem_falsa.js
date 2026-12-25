// Nuvem de mentira para os testes: mesma interface do fbReal(), guardada no processo do teste (vale para vários aparelhos).
(function(){const N=(op,a)=>window.__nuvem(op,JSON.stringify(a||{})).then(r=>{const o=JSON.parse(r);if(o.erro){const e=new Error(o.erro);e.code=o.erro;throw e}return o.v});
const COLS=['estado','quests','historico','diario','corridas','imagens'];
const ouve=(u,cols,cb,desde,pronto,er)=>{let v=0,viva=true,pri=true;const visto={};(async function g(){while(viva){try{const r=await N('muda',{u,cols,v,desde:desde||0});if(!viva)return;v=r.v;if(r.ch.length)cb(r.ch);if(pri){pri=false;pronto&&pronto()}}catch(e){if(/permission/.test(e.message)){er&&er(e);return}}await new Promise(k=>setTimeout(k,120))}})();return()=>{viva=false}};
window.__FBMOCK={onUser:cb=>{window.__cbU=cb;if(window.__UID)setTimeout(()=>cb({uid:window.__UID,email:'rafa@exemplo.com',name:'Rafa'}),30)},login:async()=>{setTimeout(()=>window.__cbU({uid:window.__UID,email:'rafa@exemplo.com',name:'Rafa'}),30)},logout:async()=>{window.__cbU(null)},delUser:async()=>N('delUser',{}),
 getAll:async u=>{const R={};for(const c of COLS)R[c]=await N('col',{u,c});return R},
 commit:async(u,ops)=>{for(let i=0;i<ops.length;i+=400)await N('commit',{u,ops:ops.slice(i,i+400).map(o=>({c:o.c,id:o.id,data:o.data||null}))})},
 listen:(u,cb,o)=>ouve(u,COLS,ch=>cb(ch),o&&o.desde,o&&o.pronto),
 metaLe:async u=>(await N('col',{u,c:'cofre'})).meta||null,
 metaCria:(u,d)=>N('cria',{u,c:'cofre',id:'meta',d}),
 cofTx:async(u,id,f)=>{for(let i=0;i<8;i++){const a=await N('le',{u,c:'cofre',id});const n=await f(a.d);if(!n)return;if(await N('poeSe',{u,c:'cofre',id,ver:a.ver,d:n}))return}throw new Error('contenção')},
 cofOuve:(u,cb,er)=>ouve(u,['cofre'],ch=>cb(ch.map(x=>({id:x.id,data:x.data}))),0,null,er),
 cofIds:async u=>Object.keys(await N('col',{u,c:'cofre'})),
 cofApaga:(u,ids)=>N('commit',{u,ops:ids.map(id=>({c:'cofre',id,data:null}))}),
 troca:(u,L)=>N('troca',{u,L})};})();
