// Dates de fin des papiers (js/65) : saisie, accueil un mois avant, renouvellement, rien vers l’IA. Papiers inventés.
const {chromium,assert,S,EXT,GRQ,phone,A,wait,shot,code}=require('./outils.cjs');
(async()=>{const br=await chromium.launch();let grq=()=>'واخا';const p=await phone(br,{ai:()=>'مرحبا',groq:b=>grq(b)});
await p.goto(A);await p.waitForSelector('.algb .pvb.g');await p.evaluate(()=>pvCreate('code-wraq-1',true));await p.evaluate(()=>{const o=document.getElementById('pv');pvMain(o);PV.go('c')});
const j=n=>p.evaluate(n=>addD(today(),n),n),D=()=>p.evaluate(()=>JSON.parse(JSON.stringify(PV.d.wr||[]))),last=()=>p.locator('.pvs').last(),ok=()=>last().locator('.pvf .pvb').first().click(),home=()=>p.evaluate(()=>PV.go('h'));
await p.click('.cfv[data-v=wr]');assert(/حتى ورقة/.test(await p.textContent('.pvc')),'page vide');
const F=async(n,f,no)=>{await p.click('.pvc>.pvb');if(n==='الباسبور')await p.click('.pvs .pvch button:has-text("الباسبور")');else await p.locator('.pvs input').first().fill(n);if(f)await p.fill('.pvs input[type=date]',f);if(no)await p.fill('.pvs textarea',no);await ok()};
await F('الباسبور',await j(31),'NOTEWRAQ');await F('PAPIERTEST',await j(900));
await F('Sans date','');await p.waitForSelector('.ald');await p.click('.ald .pvb');await last().locator('.pvb.g:has-text("بلاش")').click();
const d=await D();assert(d.length===2&&d[0].n==='الباسبور'&&d[0].no==='NOTEWRAQ'&&d[0].id&&d[0].m,'deux papiers gardés, sans date refusé');
/* accueil : la limite est à 30 jours */
await home();assert(!(await p.$('.wrl')),'31 jours : rien sur l’accueil');
await p.evaluate(f=>{PV.d.wr[0].f=f;PV.rr()},await j(30));assert((await p.$$('.wrl .allg')).length===1&&/الباسبور/.test(await p.textContent('.wrl'))&&/باقي 30 يوم/.test(await p.textContent('.wrl')),'30 jours : le papier est sur l’accueil');
await p.evaluate(([a,b])=>{PV.d.wr.push({id:'t1',n:'التأمين',f:a,no:'',m:1},{id:'t2',n:'البطاقة الوطنية',f:b,no:'',m:1});PV.rr()},[await j(-3),await j(1)]);
const T=await p.$$eval('.wrl .allg',L=>L.map(x=>x.textContent));assert(T.length===3&&/التأمين.*هادي 3 أيام/.test(T[0])&&/البطاقة.*غدا/.test(T[1])&&/الباسبور/.test(T[2]),'le plus urgent en premier, le papier fini reste : '+T.join(' | '));
assert(await p.evaluate(()=>[0,2,-1,-2,-61,61].map(n=>wrDit(addD(today(),n)).split(' · ')[0].replace(/ \d+ .*/,'')).join('|'))==='كتسالي اليوم|باقي يومين|سالات هادي يوم واحد|سالات هادي يومين|سالات نهار|صالحة حتى','façon de dire la durée');
await wait(2600);await shot(p,'1-accueil');
/* renouveler depuis l’accueil, même si une synchro remplace PV.d pendant ce temps */
await p.click('.wrl .allg:has-text("التأمين")');await wait(200);await shot(p,'3-papier');await p.click('.pvs .pvb:has-text("جددتها")');await p.fill('.pvs input[type=date]',await j(-1));await ok();await p.waitForSelector('.ald');await p.click('.ald .pvb');
await p.evaluate(()=>{PV.d=JSON.parse(JSON.stringify(PV.d))});await last().locator('input[type=date]').fill(await j(365));await ok();assert((await D()).find(x=>x.id==='t1').f===await j(365)&&!(await p.$('.pvs')),'renouvelé, date passée refusée');assert((await p.$$('.wrl .allg')).length===2,'il quitte l’accueil');
/* liste, modification, suppression */
await p.evaluate(()=>PV.go('c'));assert(/4/.test(await p.textContent('.cfv[data-v=wr] em')),'compteur');await wait(2600);await shot(p,'4-coffre');await p.click('.cfv[data-v=wr]');assert((await p.$$('.wrl .allg')).length===4,'tous dans la خزنة');await shot(p,'2-liste');
await p.click('.allg:has-text("PAPIERTEST")');await p.click('.pvs .pvb:has-text("بدل")');await last().locator('input').first().fill('PAPIERNEUF');await ok();assert((await D()).some(x=>x.n==='PAPIERNEUF')&&(await D()).length===4,'modifié');
await p.click('.allg:has-text("البطاقة")');await p.click('.pvs .pvb:has-text("مسح")');await last().locator('.pvb:has-text("آه")').click();assert((await D()).length===3,'supprimé');
/* deux téléphones : la dernière modification gagne */
assert(await p.evaluate(()=>{const f=(m,d)=>({wr:[{id:'1',f:d,m}]}),a=f(1,'2026-01-01'),b=f(2,'2031-01-01');return pvMerge(a,b,0).wr[0].f===b.wr[0].f&&pvMerge(b,a,0).wr[0].f===b.wr[0].f&&pvM3('wr',a.wr,b.wr,f(0,'2025-01-01').wr)[0].f===b.wr[0].f}),'fusion');
/* rien vers l’IA, rien en clair */
await p.evaluate(()=>{PV.d.ag={argent:1,rappels:1,journal:1,emploi:1,progres:1}});let n=0;const Q=['wr','وراق','rappels','progres'];grq=()=>n<Q.length?{content:null,tool_calls:[{id:'c'+n,type:'function',function:{name:'lire',arguments:JSON.stringify({quoi:Q[n++]})}}]}:'ها هوما';
await p.click('.alnav');await p.fill('.pvoc textarea','فوقاش كيسالي الباسبور ديالي؟');await p.click('.pvoin .pvb');await p.waitForFunction(()=>!document.querySelector('.pvoin .pvb').disabled,null,{timeout:20000});assert(EXT.length+GRQ.length>0&&!/PAPIERNEUF|NOTEWRAQ/.test(JSON.stringify(EXT)+JSON.stringify(GRQ)),'aucun papier envoyé à l’IA');await p.evaluate(()=>alBack());
await p.evaluate(async()=>{await pvSave();clearTimeout(PV.pt);await pvPush()});assert(S.rows.__alf&&!/PAPIERNEUF|NOTEWRAQ/.test(JSON.stringify(S.rows)),'cloud chiffré');
const q=await phone(br);await q.goto(A);assert(await code(q,'code-wraq-1')&&await q.evaluate(()=>PV.d.wr.length===3),'de retour sur un autre téléphone');
await q.setViewportSize({width:320,height:640});await q.evaluate(()=>{PV.d.wr[0].n='ورقة بسمية طويلة بزاف بزاف بزاف بزاف بزاف';PV.go('h')});assert(await q.evaluate(()=>{const b=document.querySelector('.pvc');return !!document.querySelector('.wrl')&&b.scrollWidth<=b.clientWidth}),'320 px : rien ne dépasse');
for(const x of [p,q])assert(!x.errs.length,'aucune erreur de page');await br.close()})().catch(e=>{console.log('ERR',e);process.exit(1)});
