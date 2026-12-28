// القصر, la page : noms, interrupteurs, gestes gagnés avec les jours, et ce qu’Alfred en sait.
const {chromium,assert,phone,A,wait,shot}=require('./outils.cjs');
(async()=>{const br=await chromium.launch();const p=await phone(br,{sess:false,motion:true});/* horloge simulée : pas de correction par le serveur */await p.context().route(/manifest\.webmanifest\?h=/,r=>r.abort());const at=t=>p.clock.setFixedTime(new Date(t));await p.clock.install({time:new Date('2026-12-28T14:00:00')});await p.clock.resume();await p.goto(A);await p.waitForSelector('.algb .pvb');
await p.evaluate(async()=>{await pvCreate('code-test-1',true);pvoOz().rd=today();alEnter(document.getElementById('pv'))});const d=f=>p.evaluate(f);
await d(()=>PV.go('p'));await p.click('.altile[data-s=qs]');await p.waitForSelector('.drs .dr-chat');await wait(600);await shot(p,'dar-1');assert(await p.locator('.drs .qs').count()===6,'les six sont là');assert(await d(()=>!PV.d.qs),'regarder n’écrit rien');
for(const w of [320,390]){await p.setViewportSize({width:w,height:844});assert(await d(()=>{const S=document.querySelector('.drs').getBoundingClientRect();return [...document.querySelectorAll('.drs .qs')].every(b=>{const r=b.getBoundingClientRect();return r.left>=S.left-1&&r.right<=S.right+1&&r.bottom<=S.bottom+1})&&document.querySelector('.pvc').scrollWidth<=document.querySelector('.pvc').clientWidth}),w+' px : tout tient')}
/* nom */
await p.click('.drr .allg >> nth=0');await p.fill('.pvs input','Mchmach [[x]]');await p.click('.pvs .pvf .pvb >> nth=0');assert(await d(()=>PV.d.qs.n.chat)==='Mchmach   x','nom gardé, sans crochets');assert(/Mchmach/.test(await p.textContent('.drr >> nth=0')),'affiché');
await d(()=>{PV.d.qs.n.chat='مشماش'});
/* jours et gestes */
const tape=()=>d(()=>{document.querySelector('.drs .dr-chien').click();return document.querySelector('.drs .dr-chien').dataset.g});await tape();await tape();assert(await d(()=>drJours('chien'))===1,'un seul jour compté par jour');
await at('2026-12-29T14:00:00');await tape();assert(await d(()=>drJours('chien'))===2,'deuxième jour');await at('2027-02-20T14:00:00');assert(await tape()==='saute'&&await d(()=>drGagnes('chien'))===1,'troisième jour, même après deux mois d’absence : premier geste gagné');assert(/تعلم حركة جديدة/.test(await p.textContent('#toast')),'il le dit');
const G=[];for(let i=0;i<9;i++)G.push(await tape());assert(G.includes('saute')&&G.includes('penche'),'le geste gagné revient, les autres restent : '+G);
assert(await d(()=>DR_L.every(a=>a[6].every(([g])=>[...document.styleSheets].some(s=>{try{return [...s.cssRules].some(r=>r.selectorText&&r.selectorText.includes('.'+a[3])&&r.selectorText.includes('data-g="'+g+'"'))}catch(_){return false}})))),'chaque geste a son mouvement');
/* interrupteur */
await at('2026-12-28T14:00:00');await p.click('.drv >> nth=2');assert(await d(()=>drCache('chien')&&!document.querySelector('.drs .dr-chien')),'caché dans la maison');await d(()=>PV.go('c'));await p.waitForSelector('.cfv');assert(!await p.locator('.qsg').isVisible(),'et dans sa section');
await d(()=>PV.go('qs'));await p.click('text=خبيهم كاملين');assert(await p.locator('.drs .qs').count()===0,'tous cachés');await d(()=>PV.go('m'));assert(!await p.locator('.pvhero .qse').isVisible(),'l’écureuil aussi');
/* l’écran du code ne lit que la copie hors du coffre */
await d(()=>alLock());await p.waitForSelector('.algb input');assert(await d(()=>{const f=document.querySelector('.algb form');qsAboie(f);return getComputedStyle(f.querySelector('.qsv')).display})==='none','chien caché : pas d’aboiement au code');
await p.fill('.algb input','code-test-1');await p.press('.algb input','Enter');await p.waitForSelector('.pvn',{timeout:20000});await d(()=>PV.go('qs'));await p.click('text=رجعهم كاملين');assert(await p.locator('.drs .qs').count()===6,'tous revenus');
/* Alfred */
const S=t=>p.evaluate(t=>[hdSys([{r:'u',t}]),drSys(t)],t);let [h,s]=await S('كي داير القط اليوم؟');assert(/سميتو « مشماش »/.test(s)&&!/البومة/.test(s)&&h.includes(s),'il parle du chat : seulement le chat');[,s]=await S('فين مشماش؟');assert(/مشماش/.test(s),'reconnu par son nom');assert((await S('كيف دايرين الحيوانات؟'))[1].split('\n- ').length===7,'les six');
for(const t of ['عاود ليا شنو قلتي','صرفت 50 درهم','بغيت نتعلم الشطرنج','واش كاين شي ماتش اليوم','3awd liya','مش مشكل'])assert((await S(t))[1]==='','rien pour « '+t+' »');
await at('2026-12-28T23:30:00');await d(()=>PV.rr());await wait(500);await d(()=>document.querySelector('.pvc').scrollTop=0);await shot(p,'dar-2-nuit');assert(await d(()=>document.querySelector('.drs').classList.contains('nuit')),'nuit');
assert(!p.errs.length,'aucune erreur '+p.errs);await br.close()})().catch(e=>{console.log('ERR',e);process.exit(1)});
