// Quitter la discussion ou l’application pendant qu’Alfred répond : la réponse n’est jamais perdue, ni payée deux fois.
const {chromium,assert,phone,A,shot,code,wait}=require('./outils.cjs');
(async()=>{const br=await chromium.launch(),L=[];let W=[],mode='ok';const p=await phone(br,{sess:false,groq:()=>''});p.setDefaultTimeout(8000);
// chaque appel attend « lache » ; mode « coupe » : le réseau tombe
await p.context().route(/generativelanguage|api\.groq/,async r=>{const b=JSON.parse(r.request().postData());if(b.tools&&b.tools[0].type==='browser_search')return r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({choices:[{message:{content:'والو'}}]})});
L.push(b);const f=await new Promise(ok=>W.push(ok));if(f.abort)return r.abort();await r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({candidates:[{content:{parts:f.fc?[{functionCall:f.fc}]:[{text:f.t}]}}]})})});
const J=(r,o)=>({t:JSON.stringify(Object.assign({m:'x',k:'hdra',r},o))}),att=async()=>{for(let i=0;i<300&&!W.length;i++)await wait(20);if(!W.length)throw new Error('aucun appel');return W.shift()},lache=async f=>(await att())(f);
const cache=h=>p.evaluate(h=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>h});document.dispatchEvent(new Event('visibilitychange'))},h);
const h=()=>p.evaluate(()=>PV.d.oz.h.map(x=>x.r+':'+x.t)),libre=()=>p.waitForFunction(()=>!AL_JOB),ouvre=async()=>{if(!await p.$('.pvoc'))await p.click('.alnav');await p.waitForSelector('.pvoc')};
const dit=async q=>{L.length=0;await ouvre();await p.fill('.pvoc textarea',q);await p.click('.pvoin .pvb')},vide=()=>p.evaluate(()=>{PV.d.oz.h=[];PV.d.oz.nw={d:today(),t:''}});
await p.goto(A);await p.waitForSelector('.algb .pvb.g');await p.evaluate(async()=>{await pvCreate('code-att-1',true);pvoOz();alEnter(document.getElementById('pv'))});await vide();
// 1. fenêtre fermée puis rouverte
await dit('كيداير');const f1=await att();await p.click('.pvoch [aria-label="سد"]');await ouvre();
assert(await p.$('.pvow')&&await p.$eval('.pvoin .pvb',b=>b.disabled),'fenêtre rouverte : « كيفكر » toujours là');await shot(p,'90-rouverte');
f1(J('لاباس، ونتا؟'));await p.waitForSelector('.pvom.a:has-text("لاباس، ونتا؟")');assert(L.length===1&&!await p.$('.pvow')&&!await p.$eval('.pvoin .pvb',b=>b.disabled),'la réponse s’affiche dans la fenêtre rouverte, un seul appel');
// 2. réponse arrivée pendant le verrouillage
await vide();await dit('شنو رأيك فهادشي');const f2=await att();await p.evaluate(()=>localStorage.setItem('alf-lock','0'));await cache(true);await p.waitForFunction(()=>!PV.d);f2(J('SECRETREP جواب'));await libre();
assert(await p.evaluate(async()=>{const r=await pvGet('rep');return !!r&&!new TextDecoder().decode(r.ct).includes('SECRETREP')}),'verrouillé : réponse gardée, chiffrée');
await cache(false);assert(await code(p,'code-att-1'),'ouverture');await p.waitForFunction(()=>PV.d.oz.h.length===2);assert((await h())[1]==='a:SECRETREP جواب'&&L.length===1,'réponse rangée à l’ouverture, sans deuxième appel');
await p.waitForFunction(async()=>!await pvGet('rep'));await ouvre();await shot(p,'91-apres-verrou');
// 3. recherche web : l’agent continue pendant le verrouillage
await vide();await dit('أخبار الشامبيونز ليغ');const f3=await att();await cache(true);await p.waitForFunction(()=>!PV.d);f3({fc:{name:'chercher_web',args:{question:'ligue des champions'}}});await lache({t:'recherche'}).catch(()=>{});
for(let i=0;i<100&&await p.evaluate(()=>!!AL_JOB);i++){if(W.length)W.shift()({t:'هادي الأخبار'});await wait(50)}
await cache(false);await code(p,'code-att-1');await p.waitForFunction(()=>PV.d.oz.h.length===2);assert(/^a:(هادي الأخبار|recherche)/.test((await h())[1]),'question avec recherche : réponse retrouvée après le verrouillage');
// 4. le téléphone coupe l’appel : reprise au retour, sans message d’erreur
await p.evaluate(()=>localStorage.setItem('alf-lock','300'));await vide();await dit('واش نتا هنا');const f4=await att();await cache(true);f4({abort:1});const fin=Date.now()+6000;while(Date.now()<fin&&await p.evaluate(()=>!!AL_JOB)){if(W.length)W.shift()({abort:1});await wait(50)}
assert((await h()).length===1,'appel coupé en arrière-plan : pas d’erreur, question en attente');L.length=0;await cache(false);await lache(J('آه أنا هنا.'));await libre();assert((await h()).join('|')==='u:واش نتا هنا|a:آه أنا هنا.','reprise automatique au retour, question pas doublée');
// 5. limites : au bout de trois essais, un bouton
await p.click('.pvoch [aria-label="سد"]');await p.evaluate(()=>{PV.d.oz.h=[{r:'u',t:'قديمة',d:Date.now()-6e4,rt:3}]});L.length=0;await ouvre();await p.evaluate(()=>alReprend());await wait(200);assert(!L.length,'pas de reprise sans fin');await shot(p,'92-bouton');
await p.click('button:has-text("جاوبني على هادي")');await lache(J('ها أنا.'));await libre();assert((await h())[1]==='a:ها أنا.','le bouton relance la question');
// 6. coffre remplacé par la synchro, conversation effacée
await vide();await dit('مزيان بزاف');const f6=await att();await p.evaluate(()=>{PV.d=JSON.parse(JSON.stringify(PV.d));alVue()});f6(J('الحمد لله.'));await p.waitForSelector('.pvom.a:has-text("الحمد لله.")');assert((await h()).length===2,'synchro pendant l’attente : réponse gardée et affichée');
await vide();await dit('واش كاين');const f7=await att();await p.evaluate(()=>{PV.d.oz.h=[]});f7(J('كاين.'));await libre();assert(!(await h()).length,'conversation effacée : la réponse ne revient pas');
assert(!p.errs.length,'aucune erreur JavaScript');await br.close()})().catch(e=>{console.log('ERR',e.message);process.exit(1)});
