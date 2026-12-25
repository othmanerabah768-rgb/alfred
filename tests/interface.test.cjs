// Interface v3 : catégories (affichage en darija, valeur inchangée), pavé, gestes et « رجعها », recherche de l’accueil, sections rangées, filtres et plafond.
const {chromium,assert,phone,A,wait,shot}=require('./outils.cjs');
(async()=>{const br=await chromium.launch(),p=await phone(br,{sess:false,vp:{width:390,height:844},ai:()=>'مزيان'});await p.goto(A);await p.waitForSelector('.algb .pvb.g');
await p.evaluate(async()=>{await pvCreate('code-inter-1',true);const D=PV.d,t=today();D.start=1000;D.tx=[{id:1,t:'out',a:640,c:'🛒 Alimentation',n:'مرجان',d:t},{id:2,t:'out',a:180,c:'🚌 Transport',n:'',d:t},{id:3,t:'in',a:7000,c:'💼 Salaire',n:'',d:t}];D.rem=[{id:'a',n:'خلص الضو',d:t,h:'18:00',done:0},{id:'b',n:'عيط لخويا',d:addD(t,2),done:0}];D.jr=[];alEnter(document.getElementById('pv'))});await wait(500);
const d=f=>p.evaluate(f),toast=()=>p.textContent('#toast'),rend=()=>p.click('#toast button');
assert(await d(()=>document.documentElement.dir==='rtl'&&document.documentElement.lang==='ar'),'page de droite à gauche');
// l’accueil
assert(/خلص الضو/.test(await p.textContent('.alsay p')),'Alfred nomme la chose du jour');await p.click('.alsb button >> nth=0');assert(await d(()=>PV.d.rem[0].done===1)&&/سالات/.test(await toast()),'سالات depuis la bulle');await rend();await wait(80);assert(await d(()=>!PV.d.rem[0].done),'رجعها : le rappel revient');
const glisse=async(sens,n)=>{const e=p.locator('.alro .alrem').nth(n||0);await e.scrollIntoViewIfNeeded();const b=await e.boundingBox(),x=b.x+b.width/2,y=b.y+b.height/2;await p.mouse.move(x,y);await p.mouse.down();for(let i=1;i<=8;i++)await p.mouse.move(x+sens*i*18,y);await p.mouse.up();await wait(350)};
await glisse(1);assert(await d(()=>PV.d.rem[0].d===addD(today(),1)&&!PV.d.rem[0].done),'glisser à droite : غدا');await rend();await wait(80);assert(await d(()=>PV.d.rem[0].d===today()),'date rendue');
await glisse(-1);assert(await d(()=>PV.d.rem[0].done===1),'glisser à gauche : سالات');await rend();await wait(80);
{const e=p.locator('.alro .alrem').first(),b=await e.boundingBox();await p.mouse.move(b.x+200,b.y+20);await p.mouse.down();await p.mouse.move(b.x+240,b.y+22,{steps:4});await p.mouse.up();await wait(300);assert(await d(()=>!PV.d.rem[0].done&&PV.d.rem[0].d===today()&&!document.querySelector('.pvs')),'petit geste : rien ne change, rien ne s’ouvre')}
// saisie
await p.click('.alqk button >> nth=0');for(const k of ['1','2','0',',','5'])await p.click('.alkp button:text-is("'+k+'")');assert(await p.inputValue('.pvsp input')==='120,5','pavé');await p.click('.alkp button >> nth=11');await p.click('.alkp button >> nth=11');await p.click('.alca button:has-text("النقل")');await shot(p,'interface-saisie');await p.click('.pvsp .pvb:text-is("سجل")');
let x=await d(()=>PV.d.tx.slice(-1)[0]);assert(x.a===120&&x.c==='🚌 Transport'&&x.t==='out','catégorie enregistrée sous son ancien nom (sauvegardes, IA)');await rend();assert(await d(()=>PV.d.tx.length===3),'رجعها : l’opération est retirée');
await p.click('.alqk button >> nth=0');await p.click('.pvsp .pvb:text-is("سجل")');await p.waitForSelector('.ald');assert(await d(()=>PV.d.tx.length===3),'sans montant : rien');await p.click('.ald .pvb');await p.click('.pvsp .pvseg button >> nth=1');await p.click('.alkp button:text-is("7")');await p.click('.pvsp .pvb:text-is("سجل")');x=await d(()=>PV.d.tx.slice(-1)[0]);assert(x.t==='in'&&x.a===7&&x.c==='💼 Salaire','bascule vers مدخول');await rend();
// recherche
await p.click('.alask');await p.fill('.alch input','صرفت 50 قهوة');await p.keyboard.press('Enter');x=await d(()=>PV.d.tx.slice(-1)[0]);assert(x.a===50&&x.c==='🛒 Alimentation'&&!await p.locator('.pvoc').count(),'« صرفت 50 قهوة » enregistré d’ici');
await p.click('.alask');await p.fill('.alch input','مرجان');assert(/640/.test(await p.textContent('.alch .alli')),'retrouve une opération');await p.fill('.alch input','قران');await p.click('.alch .allg >> nth=0');await wait(200);assert(await d(()=>PV.tab==='q'),'ouvre une section, même sans hamza');
await d(()=>PV.go('h'));await p.click('.alask');await p.fill('.alch input','عطيني فكرة');await p.keyboard.press('Enter');await p.waitForSelector('.pvoc');assert(await d(()=>pvoOz().h.some(m=>m.r==='u'&&m.t==='عطيني فكرة')),'le reste part à Alfred');await d(()=>{while(document.querySelector('.pvs'))alBack()});
// humeur
await p.locator('.alhum input').scrollIntoViewIfNeeded();await p.fill('.alhum input','4');await wait(100);assert(await d(()=>PV.d.jr.length===1&&PV.d.jr[0].m==='😄'),'humeur enregistrée');
// sections
await d(()=>PV.go('p'));assert(await p.locator('.alh').count()===5&&await p.locator('.altile').count()===11,'11 sections en 5 groupes');await p.fill('.alchi input','خزنة');assert(await p.locator('.altile').count()===1,'recherche de section');
// argent
await d(()=>PV.go('m'));const t=await p.textContent('.pvc');assert(/الماكلة/.test(t)&&!/Alimentation|Transport|Salaire|DH/.test(t),'catégories et monnaie en darija');
await p.click('.alfl button:has-text("النقل")');assert(await p.locator('.pvgrp .pvtx').count()===1,'filtre par catégorie');await p.click('button.pvcr');await p.fill('.pvsp input','100');await p.click('.pvsp .pvb:text-is("سجل")');assert(await d(()=>PV.d.lim['🚌 Transport']===100)&&await p.locator('button.pvcr .pvc_out').count()===1,'plafond dépassé signalé');await shot(p,'interface-argent');
await p.click('.pvcol >> nth=4');assert(/حتى عملية/.test(await p.textContent('.pvc'))&&await p.locator('.pvcol.on').count()===1,'toucher un mois l’ouvre');await p.click('.pvcol >> nth=5');assert(await p.locator('.pvgrp .pvtx').count()===4,'retour au mois');
await p.click('.pvgrp .pvtx:has-text("مرجان")');await p.click('.pvsp .pvb.r');await p.click('.pvs:last-child .pvb:text-is("آه")');assert(await d(()=>!PV.d.tx.some(x=>x.a===640)),'effacée après confirmation');await rend();assert(await d(()=>PV.d.tx.some(x=>x.a===640)),'رجعها : elle revient');
assert(!p.errs.length,'aucune erreur '+p.errs);await br.close()})().catch(e=>{console.log('FAIL',e);process.exit(1)});
