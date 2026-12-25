// Agent : permission, données seulement chez Groq, modifications confirmées, recherche web, plusieurs étapes.
const {chromium,assert,EXT,GRQ,phone,A,wait,shot}=require('./outils.cjs');
(async()=>{const br=await chromium.launch();let gem=()=>'',grq=()=>'';const p=await phone(br,{sess:false,ai:b=>gem(b),groq:b=>grq(b)});
await p.goto(A);await p.waitForSelector('.algb .pvb.g');await p.evaluate(async()=>{await pvCreate('code-agent-1',true);const D=PV.d,t=today();D.start=1000;D.tx=[{id:1766.25,t:'out',a:777.77,c:'🏠 Logement',n:'SECRETLOYER',d:t},{id:'b',t:'out',a:40,c:'🛒 Alimentation',n:'SECRETCAFE',d:t}];D.rem=[{id:'r1',n:'SECRETDENTISTE',d:t,h:'10:00',done:0},{id:'r2',n:'SECRETFACTURE',d:addD(t,-2),h:'',done:0}];D.debts=[{id:'d1',dir:'io',who:'SECRETAHMED',a:500,paid:[{a:100,d:t}],due:'',n:''}];D.jr=[{d:t,m:'🙂',t:'SECRETJOURNAL'}];alEnter(document.getElementById('pv'))});
const tool=(n,a,id)=>({content:null,tool_calls:[{id:id||'c1',type:'function',function:{name:n,arguments:JSON.stringify(a)}}]}),fc=(name,args)=>[{functionCall:{name,args,id:'g1'},thoughtSignature:'SIG'}],last=b=>b.messages[b.messages.length-1];
const idle=()=>p.waitForFunction(()=>!document.querySelector('.pvoin .pvb').disabled),ask=async q=>{await p.fill('.pvoc textarea',q);await p.click('.pvoin .pvb');await idle()};
await p.click('.alnav');await p.waitForSelector('.pvoc');
// 1. permission d'abord
gem=()=>fc('lire',{quoi:'operations'});await ask('fin mchaw flousi had chher?');
assert(!!(await p.$('.agask'))&&GRQ.length===0,'permission demandée, rien envoyé');await shot(p,'30-permission');
await p.click('.agask .pvb.g');assert(!(await p.evaluate(()=>agOk('argent')))&&/الرصيد/.test(await p.textContent('.alsh')),'refus : affiché par le téléphone');
await ask('hlel liya lmasrouf w bdel lghalat');let step=0;grq=()=>{step++;return step===1?tool('lire',{quoi:'operations'}):step===2?tool('lire',{quoi:'solde'},'c2'):'صرفتي 817.77 درهم، وأغلبها فالسكن.\n[[do:{"t":"mod","r":"R2","set":{"a":45,"c":"Loisirs"}}]]\n[[do:{"t":"del","r":"R1"}]]\n[[do:{"t":"mod","r":"R99","set":{"a":1}}]]\n[[عقل: السكن كياخد بزاف]]'};
await p.click('.agask .alab .pvb:not(.g)');await idle();await wait(100);
assert(step===3&&/SECRETLOYER/.test(JSON.stringify(GRQ[1]))&&/mois_precedent/.test(JSON.stringify(GRQ[2])),'permission : réponse relancée, données lues en deux étapes');assert(GRQ.every(b=>b.model==='openai/gpt-oss-120b'),'modèle Groq actuel');
assert((await p.$$('.alact .alab')).length===2,'ref inventée ignorée');assert(await p.evaluate(()=>PV.d.tx.length===2),'rien changé avant confirmation');await shot(p,'31-actions');
await p.click('.alact:has-text("بدل") .pvb');await p.click('.alact:has-text("مسح") .pvb');assert(await p.evaluate(()=>PV.d.tx.length===1&&PV.d.tx[0].a===45&&PV.d.tx[0].c==='🎉 Loisirs'),'modification et suppression confirmées');
// 2. rien de privé vers Gemini ensuite
gem=()=>'مرحبا';await ask('chokran');assert(!/SECRET|817|السكن/.test(JSON.stringify(EXT))&&/معلومات خاصة/.test(EXT[EXT.length-1]),'Gemini ne voit ni données, ni réponse, ni souvenir privés');
// 3. web : signature renvoyée, recherche par Groq
gem=b=>/functionResponse/.test(JSON.stringify(b))?'الماتش مع 8.':fc('chercher_web',{question:'match Maroc'});grq=()=>'Le match est à 20:00【1†L1-L2】';await ask('فوقاش الماتش؟');
const g=EXT[EXT.length-1];assert(/"thoughtSignature":"SIG"/.test(g)&&/"id":"g1"/.test(g)&&/Le match est à 20:00"/.test(g)&&GRQ[GRQ.length-1].tools[0].type==='browser_search','recherche web et signature Gemini renvoyée');assert(/🌐/.test(await p.textContent('.pvol2')),'source web indiquée');
// 4. plusieurs actions, tout enregistrer
await p.evaluate(()=>{PV.d.ag.rappels=1});gem=()=>fc('lire',{quoi:'rappels'});const tm=await p.evaluate(()=>addD(today(),1));
grq=b=>last(b).role==='tool'?'رتبتهم ليك.\n[[do:{"t":"ok","r":"R1"}]]\n[[do:{"t":"mod","r":"R2","set":{"d":"'+tm+'","h":"18:30"}}]]\n[[do:{"t":"debt","dir":"om","who":"Karim","a":200,"due":""}]]':tool('lire',{quoi:'rappels'});await ask('rteb rappels');await shot(p,'32-plusieurs');
await p.click('text=سجل كلشي');assert(await p.evaluate(d=>PV.d.rem[1].done===1&&PV.d.rem[0].d===d&&PV.d.rem[0].h==='18:30'&&PV.d.debts[1].who==='Karim',tm),'trois actions enregistrées ensemble');
// 5. ligne disparue, boucle bornée
gem=()=>fc('lire',{quoi:'dettes'});grq=b=>last(b).role==='tool'?'ها هو [[do:{"t":"pay","r":"R1","a":150}]]':tool('lire',{quoi:'dettes'});await ask('سجل بلي khellest Ahmed 150');await p.evaluate(()=>{PV.d.debts=[]});await p.click('.alact .alab .pvb');assert(/ما بقاتش/.test(await p.textContent('.pvol2')),'ligne disparue : rien inventé');
let n=0;grq=b=>{n++;return b.tool_choice==='none'?'سالينا.':tool('lire',{quoi:'solde'})};await ask('boucle');assert(n===6,'boucle bornée à 6 étapes');
// mail : adresse seulement si Othman l'a écrite, ouverture dans Gmail, jamais « envoyé »
gem=()=>'وجدتو ليك.\n[[do:{"t":"mail","to":"chef@exemple.ma","s":"Absence & congé","x":"Bonjour,\\nJe serai absent demain."}]]\n[[do:{"t":"mail","to":"invente@exemple.ma","s":"x","x":"y"}]]';await ask('كتب مايل لـ Chef@exemple.ma، غدا ما جايش');
const U=await p.$$eval('.agmail a',L=>L.map(a=>a.getAttribute('href')));assert(U.length===2&&U[0]==='mailto:chef@exemple.ma?subject=Absence%20%26%20cong%C3%A9&body=Bonjour%2C%0D%0AJe%20serai%20absent%20demain.','mail prêt à ouvrir '+U[0]);assert(U[1].startsWith('mailto:?'),'adresse inventée retirée');assert(await p.evaluate(()=>[...document.querySelectorAll('.pvom.u bdi')].some(b=>b.textContent==='Chef@exemple.ma')),'adresse lisible dans un texte arabe');await shot(p,'34-mail');
await p.evaluate(()=>document.querySelector('.agmail a').addEventListener('click',e=>e.preventDefault()));await p.click('.agmail a >> nth=0');await wait(600);assert(/تحل فـ Gmail/.test(await p.textContent('.agmail >> nth=0')),'état : ouvert, pas envoyé');gem=()=>'واخا';await ask('ok');assert(/ماشي مؤكد/.test(EXT[EXT.length-1]),'Alfred sait que l’envoi n’est pas confirmé');
assert(await p.evaluate(()=>alParse('[[do:{"t":"mail","to":"","s":"a","x":"l1\nl2"}]]').act[0].x==='l1\nl2'),'texte de mail sur plusieurs lignes accepté');
// 6. réglages, retrait
await p.goBack();await wait(200);await p.evaluate(()=>PV.go('s'));const c='.pvcard:has-text("شنو يقدر Alfred يقرا")';assert((await p.$$(c+' [aria-pressed=true]')).length===2,'permissions visibles');await p.locator(c).scrollIntoViewIfNeeded();await shot(p,'33-reglages');await p.click(c+' [aria-pressed=true] >> nth=0');assert(!(await p.evaluate(()=>agOk('argent'))),'permission retirée');
assert(!/SECRET/.test(JSON.stringify(EXT)),'Gemini : jamais de donnée privée');await p.evaluate(()=>{PV.d.oz.h=[]});if(!await p.$('.pvoc')){await p.evaluate(()=>PV.go('h'));await p.click('.alnav');await p.waitForSelector('.pvoc')}
// une dépense racontée n'ouvre aucune carte, même si l'IA en propose une
{const f=gem;gem=()=>'80 درهم، مزيان.\n🕓 تذكير: رجوع للدار.\n[[do:{"t":"in","a":67,"c":"","n":""}]]\n[[do:{"t":"rem","n":"x","d":"2030-01-01"}]]';const c=await p.$$eval('.alact',x=>x.length);for(const q of ['Ra wlat 80dh mab9atch 13','Inchallah mazal ankhroj htal 4:30','واش 80 درهم كافية؟']){await ask(q);const m=await p.evaluate(()=>PV.d.oz.h[PV.d.oz.h.length-1]);assert(!m.act&&!/تذكير/.test(m.t)&&/80/.test(m.t),'sans ordre, aucune carte : '+q)}
gem=()=>'واش نسجلها ليك؟';await ask('هادي 67 درهم كاع؟');gem=()=>'أكد ليا [[do:{"t":"in","a":67,"c":"","n":""}]]';await ask('اه');assert(await p.evaluate(()=>PV.d.oz.h[PV.d.oz.h.length-1].act.length===1),'oui à une proposition : carte');
await ask('فكرني نعيط لخويا');await p.evaluate(()=>{const h=PV.d.oz.h;h[h.length-1]={r:'a',t:'وقتاش؟',d:Date.now()}});gem=()=>'أكد ليا [[do:{"t":"rem","n":"x","d":"2030-01-01"}]]';await ask('غدا مع 6');assert(await p.evaluate(()=>PV.d.oz.h[PV.d.oz.h.length-1].act.length===1),'suite d’un ordre : carte');
await ask('لا صافي غير هضرة معاك');assert(await p.evaluate(()=>{const L=['سجلها','fekrni ghda nkhelles lma','بغيتك تفكرني نعيط ليه','dir lia rappel ghda','rteb rappels'].every(orDit),N=['Ylh tslft wahd 50 dh','ما تسجلش هادي','سجلت هدف اليوم','بدلت الخدمة','khellest Ahmed 150'].some(orDit);return L&&!N}),'ordres reconnus');gem=f}
assert(!p.errs.length,'aucune erreur de page');
await br.close()})().catch(e=>{console.log('ERR',e);process.exit(1)});
