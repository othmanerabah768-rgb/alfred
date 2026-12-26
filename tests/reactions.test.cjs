// Alfred réagit : toucher, regard, actions de l’accueil, discussion, images du visage.
const {chromium,assert,phone,A,wait,shot}=require('./outils.cjs');
let HM='triste';
(async()=>{const br=await chromium.launch(),p=await phone(br,{sess:false,motion:1,ai:()=>JSON.stringify({m:'x',k:'hdra',h:HM,r:'أنا معاك.',mem:''})}),bad=[];p.on('response',r=>{if(/visage\//.test(r.url())&&r.status()!==200)bad.push(r.url())});
await p.goto(A);await p.waitForSelector('.algb .pvb.g');await shot(p,'0-code');
await p.evaluate(async()=>{await pvCreate('code-test-1',true);PV.d.start=100;PV.d.rem=[{id:'r',n:'Facture',d:today(),h:'',done:0}];pvoOz().rd=today();alEnter(document.getElementById('pv'))});await wait(700);
const m=()=>p.evaluate(()=>[...document.querySelector('.alstage .alfs').classList].find(c=>c.startsWith('m-')).slice(2)),dit=()=>p.textContent('.alsay p');
const m0=await m(),t0=await dit();await shot(p,'1-accueil');
const V=[];for(let i=0;i<7;i++){await p.click('.alstage .alf');V.push(await m());await wait(60);await shot(p,'2-touche-'+V[i])}
assert(new Set(V).size===7&&V[6]==='fache','chaque toucher change l’expression : '+V);assert(await dit()!==t0,'et la phrase');assert(!await p.locator('.pvoc').count(),'toucher Alfred n’ouvre pas la discussion');
await wait(4900);assert(await m()===m0&&await dit()===t0,'il revient à son humeur du jour');
await p.mouse.move(380,60);const ex=await p.evaluate(()=>parseFloat(document.querySelector('.alstage .alfs').style.getPropertyValue('--ex')));assert(ex>2,'les yeux suivent le doigt');
await p.click('.alrem .pvi');await wait(80);assert(await m()==='fete'&&await p.evaluate(()=>PV.d.rem[0].done===1),'dernier rappel fait : fête');
await p.fill('.alhum input','1');await wait(400);assert(await m()==='coeur','mauvais jour : la main sur le cœur');assert(await p.locator('.alnav .m-coeur').count()===1,'le rond de la barre réagit aussi');await shot(p,'3-coeur');
await p.click('.alqk button:has-text("مدخول")');await p.fill('.pvsp input','500');await p.click('.pvsp .pvch button');await p.click('.pvsp .pvb:has-text("سجل")');await wait(80);assert(await m()==='fete','argent reçu : fête');await wait(500);await p.evaluate(()=>document.querySelector('.pvc').scrollTop=0);await wait(200);await shot(p,'4-fete');
await p.click('.alsay');await p.waitForSelector('.pvoc');const C=()=>p.evaluate(()=>document.querySelector('.alfch svg').getAttribute('class')),vu=(c,ms)=>p.waitForFunction(c=>document.querySelector('.alfch '+c),c,{timeout:ms||9000}),dire=async q=>{await p.fill('.pvoc textarea',q);assert(/m-lit/.test(await C()),'il lit pendant que j’écris');await p.click('.pvoc .pvoin .pvb')};
await shot(p,'5-chat');await dire('ana 7azin lyoum');await vu('.m-triste');assert(true,'message triste : visage triste');await vu('.m-triste.dit');await vu('.m-triste:not(.dit)');await wait(500);await shot(p,'6-triste');
HM='fete';await dire('kml dakchi li hdrna 3lih');await vu('.m-fete.dit');assert(true,'le modèle choisit le visage quand les mots ne suffisent pas');await wait(500);await shot(p,'7-fete');
HM='clown';await dire('hhhhh');await vu('.m-rire');await vu('.m-rire.dit');await wait(500);await shot(p,'8-rire');assert(true,'je ris, il rit ; visage inconnu du modèle ignoré');assert(await p.evaluate(()=>PV.d.oz.h.filter(x=>x.hm).map(x=>x.hm).join())==='triste,fete','visage gardé avec le message');
const T=await p.evaluate(()=>Object.entries({'شنو عندي اليوم؟':'calme','كلمات كتاب':'calme','hmd wnta':'calme','l matt3am':'calme','ماشي حزين':'calme','machi 3yan':'calme','ههههه':'rire','hhhh':'rire','nj7t f limti7an':'fete','jaddi twfa':'triste','عييت من الخدمة':'coeur','وحزين شوية':'triste','tl3 lia dm':'inquiet','mrid chwiya':'coeur','ana m9l9':'coeur','mqelleq bzaf':'coeur'}).filter(([q,m])=>alTon(q)!==m).map(([q])=>q+' → '+alTon(q)));assert(!T.length,'mots compris, négation comprise '+T);
assert(await p.evaluate(()=>Object.keys(HD_VIS).every(m=>ALF_M.includes(m))&&HD_EX.every(x=>HD_VIS[x[3]])),'chaque visage proposé au modèle existe');
assert(!bad.length&&!p.errs.length,'images présentes, aucune erreur '+bad+p.errs);await br.close()})().catch(e=>{console.log('FAIL',e);process.exit(1)});
