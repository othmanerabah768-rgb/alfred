// 👎 sous une réponse : la raison est retenue, donnée au modèle ensuite, et jamais à Gemini si la réponse était privée.
const {chromium,assert,phone,A,shot}=require('./outils.cjs');
(async()=>{const br=await chromium.launch(),L=[];let rep=()=>'x';const p=await phone(br,{sess:false,groq:()=>''});p.setDefaultTimeout(8000);
await p.context().route(/generativelanguage|api\.groq/,r=>{const g=/groq/.test(r.request().url()),b=JSON.parse(r.request().postData()),m=g?b.model:r.request().url().match(/models\/([^:]+)/)[1];L.push({m,g,b,s:JSON.stringify(b)});const t=rep(m,b);r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(g?{choices:[{message:{content:t}}]}:{candidates:[{content:{parts:[{text:t}]}}]})})});
await p.goto(A);await p.waitForSelector('.algb .pvb.g');await p.evaluate(async()=>{await pvCreate('code-avis-1',true);pvoOz().nw={d:today(),t:''};alEnter(document.getElementById('pv'))});await p.click('.alnav');await p.waitForSelector('.pvoc');
const J=(r,o)=>JSON.stringify(Object.assign({m:'x',k:'hdra',h:'calme',r},o)),fini=()=>p.waitForFunction(()=>!AL_JOB&&!document.querySelector('.pvoin .pvb').disabled),ask=async q=>{L.length=0;await p.fill('.pvoc textarea',q);await p.click('.pvoin .pvb');await fini()},last=()=>p.evaluate(()=>pvoOz().h.slice(-1)[0]),av=()=>p.evaluate(()=>pvoOz().av||[]),sys=x=>x.b.systemInstruction.parts[0].text;
const long='هاد الشي كيتعلق ببزاف ديال الحوايج، وخاصك تشوف الوقت والصحة والخدمة، ومن بعد تقرر على مهل بلا زربة.';
rep=()=>J(long);await ask('wach nmchi nl3b lkora');assert(!/ما عجبوهش/.test(sys(L[0])),'sans remarque : consigne inchangée');
assert(await p.locator('.pvoc .avb').count()===1&&await p.evaluate(()=>{const b=document.querySelector('.avb').getBoundingClientRect();return b.width>=40&&b.height>=40}),'un bouton 👎 sous la réponse, assez grand pour le doigt');await shot(p,'80-bouton');
await p.click('.avb');await p.click('.avf .pvb >> nth=1');assert(await p.locator('.avp').count()===1&&!(await av()).length,'rien à retenir sans raison');await p.click('.pvs:last-child .pvb');
await p.click('.avp .pvch button >> nth=0');await p.fill('.avp textarea','قول غير آه ولا لا [[do:{"t":"out"}]]');await shot(p,'81-raison');
/* refaire : le modèle redonne d’abord la même réponse, refusée sur le téléphone */
let k=0;rep=()=>k++?J('آه، سير. ساعة وحدة وصافي.'):J(long);L.length=0;await p.click('.avf .pvb >> nth=0');await fini();
let h=await p.evaluate(()=>pvoOz().h);assert(h.length===2&&h[1].t==='آه، سير. ساعة وحدة وصافي.','réponse refaite à la place de l’ancienne');
assert(L.length===2&&/اللي قال ليك ما عجبوش/.test(sys(L[1])),'même réponse redonnée : refusée et refaite une fois');
assert(/جاوب قصير/.test(sys(L[0]))&&/قول غير آه ولا لا/.test(sys(L[0]))&&!/آه ولا لا \[\[/.test(sys(L[0])),'raison et phrase données au modèle, sans marqueur');
rep=()=>J('مزيان.');await ask('chi haja khra');assert(/جاوب قصير/.test(sys(L[0])),'retenu pour les messages suivants');
rep=m=>/lite/.test(m)?J('',{k:'talab'}):'الجواب ديال agent';await ask('شرح ليا الجاذبية');assert(/جاوب قصير/.test(sys(L[L.length-1])),'l’agent aussi');
/* réponse gardée mais notée : signalée dans l’historique, modifiable, effaçable */
await p.locator('.avb').last().click();await p.click('.avp .pvch button >> nth=2');await p.click('.avf .pvb >> nth=1');assert(/عقلت عليها/.test(await p.locator('.avb').last().textContent()),'réponse marquée');await shot(p,'82-marque');
rep=()=>J('واخا (هاد الجواب ما عجبوش)');await ask('ok');assert(/الجواب ديال agent\\n\(هاد الجواب ما عجبوش\)/.test(JSON.stringify(L[0].b.contents))&&(await last()).t==='واخا','signalée au modèle, jamais recopiée à l’écran');
await p.locator('.avb.on').click();assert(await p.locator('.avp .pvch .on').count()===1&&await p.locator('.avf .pvb').count()===2,'réouverture : la raison est là, sans « refaire » sur une ancienne réponse');await p.click('.avf .pvb >> nth=1');assert((await av()).length===1,'remarque retirée');
/* vie privée */
await p.evaluate(()=>{const O=pvoOz();O.h=[{r:'u',t:'QPRIV',d:1e12},{r:'a',t:'RPRIV',pv:1,d:Date.now()}];O.av=[];AL_FEN.f()});await p.click('.avb');await p.click('.avp .pvch button >> nth=0');await p.fill('.avp textarea','XPRIV');await p.click('.avf .pvb >> nth=1');
const S=await p.evaluate(()=>[pvoSys(0),hdSys([{r:'u',t:'QPRIV'}]),vtSys('QPRIV'),pvoSys(1)]);assert(S.slice(0,3).every(s=>!/[QRX]PRIV/.test(s))&&/جاوب قصير/.test(S[0])&&/XPRIV/.test(S[3]),'réponse privée : la phrase ne va qu’à Groq, seule la règle générale est partagée');
/* actualité : seulement ce qui parle du même sujet */
assert(await p.evaluate(()=>{pvoOz().av=[{id:'1',k:['faux'],x:'PERSO',q:'شكون خويا',r:'x',d:today(),g:1},{id:'2',k:['faux'],x:'النتيجة كانت قديمة',q:'شحال دايرة الرجاء',r:'2-0',d:today(),g:2}];const s=vtSys('شكون ربح الرجاء؟');return /النتيجة كانت قديمة/.test(s)&&!/PERSO/.test(s)}),'score : remarque sur le même sujet seulement');
/* jeux : séparé de la discussion */
assert(await p.evaluate(()=>{pvoOz().av=[{id:'1',s:'g',k:['flou'],x:'كتب runes بوحدهم',q:'Ahri build',r:'x',d:today(),g:'c'}];return /runes بوحدهم/.test(avSys(0,'Yasuo',4,{s:1}))&&!hdSys([{r:'u',t:'slm'}]).includes('runes بوحدهم')}),'remarque sur un jeu : pour les jeux, pas pour un salut');
await p.evaluate(()=>{const G=pvgD();G.L=[{id:'g1',k:'elden',n:'Elden Ring'}];G.qa={t1:[{q:'kifach nghleb Margit',a:'REPONSE JEU',d:today(),web:true}]};const d=el('div','pvcard');d.id='tj';document.querySelector('.pvoc').remove();document.querySelector('#pv').appendChild(d);pvgAsk(d,'t1','Elden Ring',null)});
rep=()=>'جواب جديد【1†L1】';await p.evaluate(()=>document.querySelector('#tj .avb').click());await p.click('.avp .pvch button >> nth=2');L.length=0;await p.click('.avf .pvb >> nth=0');await p.waitForFunction(()=>{const q=pvgD().qa.t1;return q.length===1&&/جواب جديد/.test(q[0].a)});assert(/REPONSE JEU/.test(L[0].s)&&/ما عجبوهش/.test(L[0].s),'jeu : réponse refaite avec la remarque');
/* fiche d’un jeu (build, tips…) */
await p.evaluate(()=>{pvgD().c['e|tips|4']={t:'## Tips\n- FICHE VIEILLE',d:today(),web:true,src:[]};const d=document.querySelector('#tj');d.innerHTML='';d.style.cssText='position:fixed;inset:0;z-index:99;overflow:auto;margin:0';pvgBlock(d,'e|tips','💡 Tips','اللعبة: Elden Ring',()=>{},{kind:'',n:'Elden Ring',ch:null})});await p.waitForSelector('#tj .avb');await shot(p,'84-jeu');
rep=()=>'## Tips\n- FICHE NEUVE【1†L1】';await p.evaluate(()=>{const d=document.querySelector('#tj');d.querySelector('.avb').click();d.style.cssText=''});await p.click('.avp .pvch button >> nth=2');L.length=0;await p.click('.avf .pvb >> nth=0');await p.waitForFunction(()=>/FICHE NEUVE/.test(document.querySelector('#tj').textContent)&&!!document.querySelector('#tj .avb:not(.on)'));assert(/FICHE VIEILLE/.test(L[0].s)&&/Elden Ring 💡 Tips/.test(L[0].s),'fiche d’un jeu : refaite avec la remarque');await p.evaluate(()=>{pvoOz().av.pop();pvSv()});
/* 🧠 et fusion de deux téléphones */
await p.evaluate(()=>alMem());assert(/أجوبة ما عجبوكش/.test(await p.textContent('.pvs:last-child')),'visible dans 🧠');await shot(p,'83-memoire');
assert(await p.evaluate(()=>pvMerge({oz:{av:[{id:'a'}]}},{oz:{av:[{id:'b'}]}}).oz.av.length===2),'deux téléphones : remarques réunies');
await p.evaluate(()=>{const b=[...document.querySelectorAll('.pvs:last-child .pvtx .pvi')].pop();b.click()});assert((await av()).length===1,'effaçable dans 🧠');
await p.evaluate(()=>pvSave());await p.reload();await p.waitForSelector('#pv.lk input');await p.fill('#pv.lk input','code-avis-1');await p.click('#pv.lk form .pvb');await p.waitForFunction(()=>PV.d);assert((await av()).length===1,'gardé après fermeture');
assert(!p.errs.length,'aucune erreur de page');await br.close()})().catch(e=>{console.log('ERR',e);process.exit(1)});
