// Bouton retour du téléphone : ferme la fenêtre, puis page d’avant, puis accueil ; plusieurs « retour » de suite sans toucher l’écran ne font pas sortir ; l’écran du code n’est pas contourné.
const {chromium,assert,phone,A,wait}=require('./outils.cjs');
(async()=>{const br=await chromium.launch(),p=await phone(br,{sess:false});await p.goto(A);await p.waitForSelector('.algb .pvb.g');
await p.evaluate(()=>{/* une étape ajoutée pendant un « retour » serait sautée par Chrome */window.PEND=0;let en=0;addEventListener('popstate',()=>{en=1;setTimeout(()=>en=0)},true);const f=history.pushState;history.pushState=function(){if(en)PEND++;return f.apply(this,arguments)}});
await p.evaluate(async()=>{await pvCreate('code-retour-1',true);alEnter($('#pv'))});await p.waitForSelector('.pvn');
const d=f=>p.evaluate(f),retour=async()=>{await d(()=>history.back());await wait(120)},et=()=>d(()=>alEt());
await p.click('.pvn button[data-k=p]');assert(await et()===15,'réserve pleine après un toucher');
await d(()=>PV.go('c'));await d(()=>pvTxForm('out',null,()=>{}));assert(await p.locator('.pvs').count()===1,'fenêtre ouverte');
await retour();assert(await p.locator('.pvs').count()===0&&await d(()=>PV.tab==='c'),'1er retour : la fenêtre se ferme');
await retour();assert(await d(()=>PV.tab==='p'),'2e : la page d’avant');await retour();assert(await d(()=>PV.tab==='h'&&!!PV.d),'3e de suite : accueil, toujours ouvert');
assert(await et()===12&&!await d(()=>PEND),'aucune étape ajoutée pendant un retour');
await retour();assert(/باش تخرج/.test(await p.textContent('#toast'))&&await d(()=>!!PV.d),'à l’accueil : prévient avant de sortir');await wait(150);assert(await et()===0,'le retour suivant quitte');
await p.click('.pvn button[data-k=m]');assert(await et()===15,'toucher l’écran : on reste');await retour();assert(await d(()=>PV.tab==='h'),'retour à l’accueil');
await p.click('.pvn button[data-k=m]');await d(()=>alLock());await wait(300);await retour();await wait(150);assert(await d(()=>!PV.d)&&await p.locator('#pv.lk form input').count()===1&&await et()===0,'fermé : le retour laisse l’écran du code');
await p.click('#pv.lk h1');assert(await et()===0,'pas de réserve tant que c’est fermé');
assert(!p.errs.length,'aucune erreur '+p.errs);await br.close()})().catch(e=>{console.log('FAIL',e);process.exit(1)});
