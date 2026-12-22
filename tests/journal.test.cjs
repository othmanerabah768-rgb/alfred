// Journal : anciennes pages intactes, écriture enregistrée seule, humeurs, dessin au doigt, table, pages manquées, suppression.
const {chromium,assert,phone,A,wait,shot}=require('./outils.cjs');
(async()=>{const br=await chromium.launch();
for(const w of [320,390]){const p=await phone(br,{sess:false,motion:w===390,vp:{width:w,height:760}});await p.goto(A);await p.waitForSelector('.algb .pvb.g');
await p.evaluate(async()=>{await pvCreate('code-carnet-1',true);const t=today();PV.d.jr=[{d:addD(t,-40),m:'😡',t:'page du mois dernier'},{d:addD(t,-2),m:'😐',t:'لعبت ماتش ديال الكورة 🎉\n\n🌙 شنو فرحك؟\nالأتاي'},{d:addD(t,-1),m:'😄',t:''}];alEnter(document.getElementById('pv'));PV.go('j')});await wait(700);
const J=()=>p.evaluate(()=>JSON.parse(JSON.stringify(PV.d.jr))),deb=()=>p.evaluate(()=>{const b=document.querySelector('.pvc');return b.scrollWidth-b.clientWidth}),av=J0=>J0.length;
const j0=await J();assert(av(j0)===3&&await p.textContent('.jrh small')==='Aujourd’hui',w+' : ouvre la page du jour sans rien créer');
await p.fill('.jrta','x');await p.fill('.jrta','');assert((await J()).length===3,'page vidée : pas de page fantôme');
await p.click('.jrhu [data-m="😞"]');await p.fill('.jrta','اليوم مشيت للبحر');let e=(await J()).slice(-1)[0];assert(e.t==='اليوم مشيت للبحر'&&e.m==='😞','texte et humeur enregistrés sans bouton');
await wait(1400);assert(await p.getAttribute('.jrsk','data-k')==='bhar','le croquis suit les mots');assert(await deb()<=0,'pas de débordement');await shot(p,'journal-'+w);
await p.fill('.jrta','');assert((await J()).length===4,'humeur choisie : la page reste');await p.fill('.jrta','نهار زوين');
await p.click('.jrto >> text=Dessiner');const b=await p.locator('.jrcv svg').boundingBox();await p.mouse.move(b.x+20,b.y+30);await p.mouse.down();for(let i=1;i<20;i++)await p.mouse.move(b.x+20+i*8,b.y+30+i*3);await p.mouse.up();await p.click('text=Coller sur la page');
e=(await J()).slice(-1)[0];assert(e.s&&e.s.length===1&&/^1\.8( -?\d+)+$/.test(e.s[0])&&e.t==='نهار زوين','dessin gardé en traits');assert(await p.getAttribute('.jrsk','data-k')==='main','le dessin remplace le croquis');
await p.click('[aria-label="Page précédente"]');await wait(700);await p.click('[aria-label="Page précédente"]');await wait(700);
assert(await p.locator('.jrta').count()===0&&await p.locator('.jrtx .em').count()===0&&await p.textContent('.jrq')==='شنو فرحك؟','ancienne page : lecture seule, texte intact');assert(await p.getAttribute('.jrsk','data-k')==='balle','croquis du ballon');assert(await p.locator('.jrpg').count()===1,'une seule feuille après avoir tourné');
await p.click('text=Corriger');await p.fill('.jrta','corrigé');assert((await J())[1].t==='corrigé','ancienne page corrigée');
await p.click('.jrto >> text=Table');await wait(700);assert(await p.locator('.jrcal .pl').count()>=1&&await deb()<=0,'table du mois');await shot(p,'journal-table-'+w);
await p.click('[aria-label="Mois précédent"]');await wait(700);await p.click('[aria-label="Mois précédent"]');await wait(700);
await p.click('.jrcal button:not(.pl) >> nth=2');await wait(700);const n=(await J()).length;await p.fill('.jrta','oubliée');assert((await J()).length===n+1,'une page pour un jour manqué');
await p.evaluate(()=>{alBack()});assert(await p.textContent('.jrh small')==='Aujourd’hui','retour : page du jour');
await p.click('[aria-label="Page précédente"]');await wait(700);await p.click('text=Arracher la page');await p.click('.pvs .pvb.r');await wait(700);assert((await J()).length===n&&!(await J()).some(x=>x.m==='😄'),'page arrachée après confirmation');
assert(await p.evaluate(()=>Object.values(JR_ART).every(f=>!new DOMParser().parseFromString(jrSvg('0 0 9 9',f(),'x').replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" '),'image/svg+xml').querySelector('parsererror'))&&JR_MOTS.every(m=>JR_ART[m[0]])&&jrTrait('2 <x> 1')===''),'croquis valides, traits douteux ignorés');
assert(!p.errs.length,'aucune erreur '+p.errs)}
await br.close()})().catch(e=>{console.log('FAIL',e);process.exit(1)});
