// سوليتير à l’écran : réglages, toucher, glisser, talon, « رجع », conseil, « واش باقي كتربح؟ », reprise, donne jamais resservie, partie gagnée, abandon.
const {chromium,assert,phone,A,wait,shot}=require('./outils.cjs');
(async()=>{const br=await chromium.launch(),p=await phone(br,{sess:false}),d=(f,x)=>p.evaluate(f,x);
await p.goto(A);await p.waitForSelector('.algb .pvb.g');await d(async()=>{await pvCreate('code-plateau-1',true);alEnter(document.getElementById('pv'))});await wait(300);
await d(()=>PV.go('p'));assert(/سوليتير/.test(await d(()=>document.getElementById('pv').textContent)),'سوليتير est dans الأقسام');
await d(()=>PV.go('so'));await shot(p,'so-page');assert(/التوزيعة 1 من 2,000/.test(await p.textContent('.plno')),'numéro de la donne et combien il y en a');await p.click('text=القوانين >> nth=0');assert(await p.locator('.plrg li').count()>=18,'règles écrites');await shot(p,'so-regles');await d(()=>alBack());
await d(()=>{plD().vit=2;PV.go('so')});await p.click('.yggo');await wait(80);
const S=f=>d('(S=>'+f+')(document.querySelector(".plso")._S)'),T=f=>d('(T=>'+f+')(soTable(document.querySelector(".plso")._S))');
assert(await d(()=>document.querySelectorAll('.sota .rnc').length===52&&[...document.querySelectorAll('.sota .rnc')].filter(x=>x._v).length===7),'52 cartes, 7 visibles');
assert(await d(()=>[...document.querySelectorAll('.sota .rnc')].every(x=>x._v?x.getAttribute('aria-label'):!x.getAttribute('aria-label'))),'une carte cachée ne dit pas son nom');
assert(await d(()=>Array.from({length:52},(_,c)=>soDessin(c)).every((x,c)=>x.includes(soRouge(c)?RM_CO[1]:RM_CO[0])&&!x.includes(RM_CO[2])&&!x.includes(RM_CO[3]))),'cartes en rouge et noir seulement');
for(const [x,y] of [[360,640],[390,844],[820,1180]]){await p.setViewportSize({width:x,height:y});await wait(120);await shot(p,'so-'+x);assert(await d(()=>{const w=document.querySelector('.plso'),b=w.querySelector('.plbt').getBoundingClientRect();return b.bottom<=innerHeight+1&&w.scrollWidth<=innerWidth&&[...w.querySelectorAll('.sota .rnc')].every(c=>{const r=c.getBoundingClientRect(),t=w.querySelector('.sota').getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&r.bottom<=t.bottom+1})}),x+'×'+y+' : tout est visible')}
await p.setViewportSize({width:390,height:844});await wait(80);
/* talon et retour */
await p.click('.sops');assert(await T('T.W.length===1&&T.P.length===23')&&/حركة وحدة/.test(await p.textContent('.soin')),'talon : une carte');await p.click('.plso .plbt .pvb:has-text("رجع")');assert(await S('S.M.length===0')&&await T('!T.W.length'),'« رجع »');
/* table montée : une donne quelconque où l’on joue les coups utiles ; ici on cherche une donne qui commence par un déplacement entre piles */
const pose=async(dr,niv,i,M)=>{await d(([dr,niv,i,M])=>{const w=document.querySelector('.plso');if(w)w._sort();localStorage.setItem('alf-so',JSON.stringify({v:1,S:{dr,niv,i,M,t:5}}));PV.go('so')},[dr,niv,i,M]);await p.click('.ygsu .pvb >> nth=0');await wait(80)};
const dep=await d(()=>{for(let i=0;i<200;i++){const T=soNeuf(soListe(1,1)[i],1);for(let a=0;a<7;a++)for(let b=0;b<7;b++)if(soPeut(T,soM(a,b,1)))return{i,a,b,c:soCarte(T,a,1),t:soCarte(T,b,1),pas:[0,1,2,3,4,5,6].find(z=>z!==a&&!soPeut(T,soM(a,z,1))&&z!==b)}}});
await pose(1,1,dep.i,[]);const centre=c=>d(c=>{const r=[...document.querySelectorAll('.sota .rnc')].find(x=>x._c===c).getBoundingClientRect();return[r.x+r.width/2,r.y+r.height/2]},c),glisse=async(c,x,y)=>{const [a,b]=await centre(c);await p.mouse.move(a,b);await p.mouse.down();await p.mouse.move((a+x)/2,(b+y)/2,{steps:3});await p.mouse.move(x,y,{steps:3});await p.mouse.up();await wait(60)};
const mauvais=await d(z=>{const T=soTable(document.querySelector('.plso')._S);return soCarte(T,z,1)},dep.pas);await glisse(dep.c,...await centre(mauvais));assert(await S('S.M.length===0'),'posée au mauvais endroit : la carte revient');
const [tx,ty]=await centre(dep.t);await glisse(dep.c,tx,ty+15);assert(await S('S.M.length===1')&&await T('T.T['+dep.b+'].length==='+(dep.b+2)),'glissée au bon endroit');assert(await d(()=>[...document.querySelectorAll('.sota .rnc')].filter(x=>x._v).length)===7+(dep.a>0),'la carte cachée s’est retournée');
await p.click('.plso .plbt .pvb:has-text("رجع")');{const [x,y]=await centre(dep.c);await p.mouse.click(x,y)}await wait(50);assert(await S('S.M.length===1'),'un simple toucher la joue aussi');
/* carte sans destination */
await pose(1,1,dep.i,[]);const nul=await d(()=>{const T=soTable(document.querySelector('.plso')._S);for(let a=0;a<7;a++)if(!soCoups(T).some(m=>m&&soLit(m).de===a))return soCarte(T,a,1);return-1});if(nul>=0){const [x,y]=await centre(nul);await p.mouse.click(x,y);await wait(30);assert(await S('!S.M.length')&&/ما عندها فين/.test(await p.textContent('.plso .plms')),'sans destination : il le dit')}
/* conseil */
await p.click('.plso .plbt .pvb:has-text("عاوني")');assert(await p.locator('.sota .montre').count()>0&&(await p.textContent('.plso .plms')).length>8,'conseil montré');await shot(p,'so-conseil');
/* des coups au hasard jusqu’à une impasse : question, puis retour en arrière */
const mal=await d(()=>{for(let i=0;i<60;i++){const T=soNeuf(soListe(3,2)[i],3),M=[];for(let m;(m=soConseil(T))!=null;){soJoue(T,m);M.push(m)}if(soGagne(T)||M.length<15)continue;const C=soCherche(T);if(C.pas(60000)===-1)return{i,M}}});assert(!!mal,'une impasse pour l’essai');
await pose(3,2,mal.i,mal.M);assert(/حتى حركة/.test(await p.textContent('.plso .plms')),'plus de coup utile : il le dit');await shot(p,'so-impasse');await p.click('.plso .plbt .pvb:has-text("واش باقي")');await p.waitForSelector('.plbt .pvb:has-text("رجعني")',{timeout:9000});await p.click('.plbt .pvb:has-text("رجعني")');await p.waitForFunction(()=>/رجعنا/.test(document.querySelector('.plso .plms').textContent),null,{timeout:25000});
assert(await d(()=>{const S=document.querySelector('.plso')._S,C=soCherche(soTable(S));return C.pas(3e6)===1}),'ramené là où la partie se gagne encore');
/* reprise */
const n=await S('S.M.length');await d(()=>document.querySelector('.plso')._sort());await p.click('.ygsu .pvb >> nth=0');await wait(60);assert(await S('S.M.length')===n&&await S('S.dr===3&&S.niv===2'),'partie reprise au même coup');
/* gagner : tous les coups d’une solution sauf la fin, puis « كملها بوحدها » */
const sol=await d(()=>{const T=soNeuf(soListe(1,0)[0],1),C=soCherche(T);C.pas(3e6);const M=[];for(const m of C.coups()){soJoue(T,m);M.push(m);if(soFinir(T))break}return M});await d(()=>{PV.d.sj=[]});await pose(1,0,0,sol);await shot(p,'so-fin-proche');await p.click('.plbt .pvb:has-text("كملها")');await p.waitForSelector('.ygfin',{timeout:20000});await wait(100);await shot(p,'so-fin');
assert(await d(()=>{const s=sjTot('so'),x=PV.d.sj[0];return s.w===1&&!s.l&&x.niv===0&&!localStorage.getItem('alf-so')&&plD().so.top['1-0'].n===1}),'gagné : compté une fois, record gardé, partie oubliée');
/* la donne suivante n’est jamais la même */
await d(()=>{plD().so.niv=0;plD().so.dr=1});await p.click('.ygfin .pvb >> nth=0');await wait(60);const a=await S('S.i');await d(()=>{document.querySelector('.plso')._sort();localStorage.removeItem('alf-so');PV.go('so')});await p.click('.yggo');await wait(60);assert(await S('S.i')===a+1,'donne suivante, même après avoir quitté');
/* recommencer, abandonner */
await p.click('.sops');await p.click('.plso .plh .pvi >> nth=1');await shot(p,'so-menu');await p.click('.pvsp .pvb:has-text("استسلم")');await p.click('.pvb:text-is("آه")');await wait(60);assert(await d(()=>sjTot('so').l===1&&PV.d.sj[1].ab===1&&!document.querySelector('.plso')),'abandon : une défaite');
await d(()=>PV.go('sj'));assert(/سوليتير/.test(await p.textContent('.pvc')),'dans سجل الألعاب');await shot(p,'so-sijill');
/* clavier */
await d(()=>PV.go('so'));await p.click('.yggo');await wait(60);await p.focus('.sops');await p.keyboard.press('Enter');assert(await S('S.M.length===1'),'au clavier aussi');
assert(!p.errs.length,'aucune erreur de page '+p.errs.join());await br.close()})().catch(e=>{console.log('ERR',e);process.exit(1)});
