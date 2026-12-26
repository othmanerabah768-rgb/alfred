// Apparence : icônes au trait, couleurs par section, raccourcis de l’accueil, petit écran sans débordement.
const {chromium,assert,phone,A,wait,shot}=require('./outils.cjs');
(async()=>{const br=await chromium.launch();
for(const w of [320,390]){const p=await phone(br,{sess:false,vp:{width:w,height:720},ai:()=>'مزيان'});await p.goto(A);await p.waitForSelector('.algb .pvb.g');
await p.evaluate(async()=>{await pvCreate('code-test-1',true);const D=PV.d,t=today();D.start=1200;D.tx=[{id:1,t:'in',a:7200,c:'💼 Salaire',n:'',d:t},{id:2,t:'out',a:2100,c:'🏠 Logement',n:'Loyer',d:t},{id:3,t:'out',a:35,c:'🛒 Alimentation',n:'قهوة',d:t}];
D.rem=[{id:'r',n:'Payer 🧾 la facture',d:t,h:'18:00',done:0}];D.jr=[{d:addD(t,-1),m:'😄',t:'نهار زوين 🎉'}];D.cand=[{id:'c',d:addD(t,-9),to:'',ent:'Atlas',poste:'Responsable HSE',lang:'fr',st:'int',di:t,rl:[]}];pvgAdd('Wild Rift');pvgAdd('Elden Ring');pvoOz().rd=t;alEnter(document.getElementById('pv'))});await wait(500);
const bad=[],col=new Set();for(const v of ['h','m','j','p','r','c','x','g','cd','s']){await p.evaluate(v=>PV.go(v),v);await wait(60);
 const r=await p.evaluate(()=>{const W=innerWidth,b=document.querySelector('.pvc');return {o:b.scrollWidth-b.clientWidth,x:[...document.querySelectorAll('.pvc *,.pvt *,.pvn *')].filter(e=>{if(e.closest('svg,.alsky,.pvseg,.chr,.alnav,.em,.alsuite,.alfl'))return false;const q=e.getBoundingClientRect();return q.width&&(q.right>W+1||q.left<-1)&&!e.matches('.alhero,.alf')}).map(e=>e.className||e.tagName).slice(0,3),c:getComputedStyle(document.querySelector('#pv')).getPropertyValue('--g1').trim()}});
 if(r.o>0||r.x.length)bad.push(v+':'+r.o+' '+r.x);col.add(r.c);if(w===320)await shot(p,'apparence-320-'+v)}
assert(!bad.length,w+' px : rien ne dépasse '+bad);assert(col.size>=8,'une couleur par section ('+col.size+')');
if(w===390){await p.evaluate(()=>PV.go('h'));
 assert(await p.locator('.alsky svg').count()===1,'ciel dessiné');
 const tot=await p.evaluate(()=>[...document.querySelectorAll('.em')].every(e=>getComputedStyle(e,':before').maskImage.startsWith('url(')));assert(tot,'chaque icône a son dessin');
 const V=await p.evaluate(()=>{const g=ALF_M.map(m=>alfSvg(m,{corps:1}).replace(/an\d+/g,'an'));return {n:new Set(g).size,x:g.every(t=>!new DOMParser().parseFromString(t.replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" '),'image/svg+xml').querySelector('parsererror')),big:!!document.querySelector('.alf.big .an-tete'),petit:document.querySelector('.alnav svg').getAttribute('viewBox')}});assert(V.n===17&&V.x&&V.big&&V.petit==='378 84 326 326','dix-sept expressions d’Alfred, visage seul dans les petits ronds');
 await p.click('.alqk button:has-text("مصروف")');await p.fill('.pvsp input','50');await p.click('.pvsp .pvch button:has-text("النقل")');await p.click('.pvsp .pvb:has-text("سجل")');
 assert(await p.evaluate(()=>PV.d.tx.slice(-1)[0].c)==='🚌 Transport','la catégorie enregistrée garde son symbole');
 await p.click('.alqk button:has-text("واش نشري")');await p.fill('.pvsp input','100');assert(/آه/.test(await p.textContent('.pvsp')),'« واش نشري؟ » répond');await p.evaluate(()=>alBack());
 await p.evaluate(()=>PV.go('m'));const o=await p.evaluate(()=>{const t=document.querySelector('.pvc').textContent;return t.indexOf('قهوة')<t.indexOf('حصيلة')&&t.indexOf('قهوة')>0&&t.includes('واش نشري')});assert(o,'opérations avant le bilan');
 await p.click('.pvgrp .pvtx:has-text("Loyer")');assert(await p.inputValue('.pvsp input')==='2100','une opération s’ouvre');await p.evaluate(()=>alBack());
 await p.evaluate(()=>PV.go('j'));assert(await p.locator('.jrtx .em').count()===0,'le texte du journal n’est pas touché');
 const F=await p.evaluate(async()=>{await document.fonts.ready;return [...document.fonts].filter(f=>f.status==='loaded').length});assert(F>=5,'polices chargées depuis le téléphone ('+F+')')}
assert(!p.errs.length,'aucune erreur '+p.errs)}
await br.close()})().catch(e=>{console.log('FAIL',e);process.exit(1)});
