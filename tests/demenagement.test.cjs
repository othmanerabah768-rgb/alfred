// Déménagement réel : on remplit la salle privée du vrai OSS, puis on ouvre Alfred avec le même code.
const {chromium,assert,S,phone,A,H,wait,shot,code}=require('./outils.cjs');
(async()=>{if(!process.env.HAS_HSE){console.log('ok   (OSS absent : test ignoré)');return}const br=await chromium.launch(),p=await phone(br);
await p.goto(H);await p.waitForFunction(()=>typeof db!=='undefined'&&db&&typeof pvCreate==='function');await p.waitForTimeout(1200);
await p.evaluate(async()=>{await pvCreate('vieux-code-1',true);const D=PV.d,t=today();D.start=1200;D.tx=[{id:'t1',t:'in',a:5000,c:'💼 Salaire',n:'paie',d:t},{id:1.5,t:'out',a:64.5,c:'🛒 Alimentation',n:'courses',d:t}];D.fx=[{id:'f1',t:'out',a:100,c:'🧾 Factures',n:'net',day:1,from:t.slice(0,7),last:t.slice(0,7)}];D.debts=[{id:'d1',dir:'om',who:'Ahmed',a:300,paid:[],d:t}];D.goals=[{id:'g1',n:'Tel',target:2000,dep:[{d:t,a:50}]}];
D.jr=[{d:'2026-12-01',m:'😄',t:'نهار زوين'}];D.rem=[{id:'r1',n:'Facture',d:t,done:0}];D.gm={L:[{k:'elden ring',n:'Elden Ring',d:t}]};D.oz={h:[{r:'u',t:'salam',d:1},{r:'a',t:'أهلا',d:2}],mem:[{t:'كنبغي الأتاي',d:t}]};D.cxg=[{d:t,mv:[],res:'win'}];
const k=await pvDocKey(),iv=crypto.getRandomValues(new Uint8Array(12)),ct=await crypto.subtle.encrypt({name:'AES-GCM',iv},k,new TextEncoder().encode('CIN-SECRET'));await pvPut({iv,ct,type:'image/jpeg'},'doc:x1');D.docs=[{id:'x1',n:'CIN',type:'image/jpeg',size:10,d:t}];await pvSave();clearTimeout(PV.pt);await pvPush()});
const dump=()=>p.evaluate(async()=>{const q=indexedDB.open('hse-priv');const d=await new Promise(o=>q.onsuccess=()=>o(q.result));const s=d.transaction('k').objectStore('k'),g=r=>new Promise(o=>r.onsuccess=()=>o(r.result));const K=await g(s.getAllKeys()),V=await g(d.transaction('k').objectStore('k').getAll());d.close();return JSON.stringify([K,V],(k,v)=>v instanceof ArrayBuffer?[...new Uint8Array(v)]:ArrayBuffer.isView(v)?[...v]:v)});
const oldD=await p.evaluate(()=>JSON.stringify(PV.d)),cloudOld=JSON.stringify(S.rows.__pv);await p.evaluate(()=>{pvLockNow()});await wait(400);
await p.goto(A);await p.waitForSelector('#pv.lk form');const before=await dump();
assert(/الغرفة القديمة/.test(await p.textContent('.algb')),'écran d’accueil propose l’ancien code');await shot(p,'1-premiere-fois');
assert(!(await code(p,'mauvais-code')),'mauvais code refusé');assert(await code(p,'vieux-code-1'),'l’ancien code ouvre Alfred');await shot(p,'2-liste');
const r=await p.evaluate(o=>{const D=JSON.parse(JSON.stringify(PV.d)),O=JSON.parse(o),F=D.alf.from;delete D.alf;D.oz.h.pop();return {bad:Object.keys(O).filter(k=>k!=='v'&&JSON.stringify(D[k])!==JSON.stringify(O[k])),n:F.n,miss:F.miss}},oldD);
assert(!r.bad.length&&!r.miss.length,'toutes les données identiques '+JSON.stringify(r.bad));
assert(await p.evaluate(async()=>{const x=await pvGet('doc:x1');return new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:x.iv},await pvDocKey(),x.ct))})==='CIN-SECRET','document lisible chez Alfred');
await p.evaluate(()=>pvPush());assert(S.rows.__alf&&S.rows.__alf.meta===null&&!JSON.stringify(S.rows.__alf).includes('Ahmed'),'copie cloud d’Alfred, chiffrée');assert(S.obj['photos/u1/alf/x1']&&S.obj['photos/u1/pv/x1'],'documents dans leur propre dossier');
assert(await dump()===before&&JSON.stringify(S.rows.__pv)===cloudOld,'ancienne salle intacte (téléphone et cloud)');
// ajout tardif dans l’ancienne salle + suppression chez Alfred
await p.evaluate(async()=>{PV.d.tx=PV.d.tx.filter(x=>x.id!=='t1');await pvSave()});await p.goto(H);await p.waitForFunction(()=>typeof db!=='undefined'&&db&&typeof pvUnlock0==='function');
await p.evaluate(async()=>{await pvUnlock0('vieux-code-1');PV.d.tx.push({id:'t9',t:'out',a:9,c:'💼 Autre',n:'tard',d:today()},{id:'t10',t:'out',a:100,c:'🧾 Factures',n:'net',d:today(),fx:'f1'});await pvSave();clearTimeout(PV.pt)});
await p.goto(A);assert(await code(p,'vieux-code-1'),'réouverture');await p.waitForFunction(()=>PV.d.tx.some(x=>x.id==='t9'),null,{timeout:8000}).catch(()=>{});
const ids=await p.evaluate(()=>PV.d.tx.map(x=>String(x.id)).join());assert(/t9/.test(ids)&&!/t1(,|$)/.test(ids),'ajout tardif récupéré, suppression respectée : '+ids);
await p.click('.almv .pvb');await wait(400);assert(!(await p.$('.almv')),'confirmation : la carte disparaît');
// nouveau téléphone sans OSS local : Alfred vient du cloud
const q=await phone(br);await q.goto(A);assert(await code(q,'vieux-code-1'),'nouveau téléphone : copie du cloud');assert(await q.evaluate(()=>PV.d.debts[0].who)==='Ahmed','données présentes');
// téléphone neuf, seulement l’ancienne salle dans le cloud
delete S.rows.__alf;const z=await phone(br);await z.goto(A);assert(await code(z,'vieux-code-1'),'déménagement depuis le cloud seul');assert(await z.evaluate(()=>PV.d.alf.from.miss.length===0&&PV.d.docs.length===1),'documents récupérés du cloud');
assert(await z.evaluate(async()=>!(await indexedDB.databases()).some(d=>d.name==='hse-priv')),'aucune base OSS créée par erreur');
assert(!p.errs.length&&!q.errs.length&&!z.errs.length,'aucune erreur de page');await br.close()})().catch(e=>{console.log('ERR',e);process.exit(1)});
