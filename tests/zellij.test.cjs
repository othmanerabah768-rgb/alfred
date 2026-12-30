// الزليج à l’écran : réglages, boutons, gestes, pause et reprise, duel jusqu’au bout, seul, résultats.
const {chromium,assert,phone,A,wait,shot}=require('./outils.cjs');
(async()=>{const br=await chromium.launch(),p=await phone(br,{sess:false}),d=(f,x)=>p.evaluate(f,x);
await p.goto(A);await p.waitForSelector('.algb .pvb.g');await d(async()=>{await pvCreate('code-plateau-1',true);alEnter(document.getElementById('pv'))});await wait(300);
await d(()=>PV.go('p'));assert(/الزليج/.test(await d(()=>document.getElementById('pv').textContent)),'الزليج est dans الأقسام');
await d(()=>PV.go('zl'));await shot(p,'zl-page');assert(await d(()=>zlG().m==='d'&&zlG().niv===2),'duel et niveau صعيب par défaut');
await p.click('text=القوانين كاملين');assert(await p.locator('.plrg li').count()>=14,'règles écrites');await d(()=>alBack());
await p.click('.yggo');const pret=()=>p.waitForFunction(()=>{const c=document.querySelector('.zlcd');return c&&!c.textContent&&document.querySelector('.plzl')._S.t>30},null,{timeout:8000});await pret();
const E=()=>d(()=>{const P=document.querySelector('.plzl')._S.p[0];return{x:P.c.x,y:P.c.y,r:P.c.r,t:P.c.t,np:P.np,h:P.h,q:P.q[0]}});
/* une pièce connue, loin du fond */
const mets=t=>d(t=>{const P=document.querySelector('.plzl')._S.p[0];P.b.forEach(r=>r.fill(0));P.rec=[];zlEntre(P,t);P.hu=0},t);
await mets(3);await p.click('.zlg');assert((await E()).x===2,'bouton à gauche');await p.click('.zld');await p.click('.zld');assert((await E()).x===4,'bouton à droite');await p.click('.zlr');assert((await E()).r===1,'tourner à droite');await p.click('.zlt');assert((await E()).r===0,'tourner à gauche');
let a=await E();await p.click('.zlh');let b=await E();assert(b.h===a.t&&b.np===a.np,'mettre de côté');await p.click('.zlx');assert((await E()).np===a.np+1,'faire tomber');
await mets(3);{const q=await p.locator('.zlg').boundingBox();await p.mouse.move(q.x+20,q.y+20);await p.mouse.down();await wait(700);await p.mouse.up();assert((await E()).x<=0,'bouton gardé appuyé : jusqu’au bord')}
await mets(3);a=await E();{const q=await p.locator('.zlb').boundingBox();await p.mouse.move(q.x+20,q.y+20);await p.mouse.down();await wait(350);await p.mouse.up();b=await E();assert(b.np===a.np&&b.y<=a.y-3,'descente rapide')}
/* gestes au doigt */
const cv=await p.locator('.zlcv').boundingBox(),cx=cv.x+cv.width/2,cy=cv.y+cv.height/2,cell=cv.width/10.4;
const doigt=async(pts,ms)=>{await p.mouse.move(cx,cy);await p.mouse.down();for(const [x,y] of pts){await p.mouse.move(cx+x*cell,cy+y*cell,{steps:3});if(ms)await wait(ms)}await p.mouse.up()};
await mets(3);await doigt([]);assert((await E()).r===1,'toucher le terrain : tourner');await mets(3);await doigt([[2.1,0]],20);assert((await E()).x===5,'glisser de deux cases');
await mets(3);a=await E();await doigt([[0,-3]]);b=await E();assert(b.np===a.np&&b.h===3&&await d(()=>document.querySelector('.plzl')._S.p[0].hu===1),'glisser vers le haut : mettre de côté');
await mets(3);a=await E();await doigt([[0,4]]);assert((await E()).np===a.np+1,'coup sec vers le bas : tomber');await mets(3);a=await E();await doigt([[0,1],[0,2],[0,4]],110);b=await E();assert(b.np===a.np&&b.y<=a.y-3,'glisser lentement vers le bas : descendre');
/* un écran plausible pour la photo, et la place */
await d(()=>{const S=document.querySelector('.plzl')._S,g=(P,s)=>{const o={g:s};P.b.forEach((r,y)=>{for(let x=0;x<10;x++)r[x]=y<7-(x%3)&&x!==9&&zlHas(o)>.07?1+Math.floor(zlHas(o)*7):0})};g(S.p[0],3);g(S.p[1],8);zlEntre(S.p[0],3);S.p[0].h=1;S.p[0].env=6;S.p[0].li=17;S.p[0].rec=[{n:3,x:4}]});await wait(60);await shot(p,'zl-jeu');
for(const [x,y] of [[360,640],[320,568],[412,915],[390,844]]){await p.setViewportSize({width:x,height:y});await wait(150);await shot(p,'zl-'+x);const r=await d(()=>{const w=document.querySelector('.plzl'),B=s=>w.querySelector(s).getBoundingClientRect(),v=B('.zlcv'),t=B('.zlbt'),o=B('.zlad');return{ok:t.bottom<=innerHeight+1&&w.scrollWidth<=innerWidth&&v.bottom<=t.top+1&&v.left>=0&&B('.zljeu').right<=innerWidth+1&&o.bottom<=t.top+1&&o.left>=0,n:v.width/10.4}});assert(r.ok&&r.n>=12,x+'×'+y+' : tout est visible, case de '+r.n.toFixed(0)+' px')}
/* pause sous une fenêtre, puis reprise */
await p.click('.plzl .plh [aria-label="الاختيارات"]');await wait(120);const t0=await d(()=>document.querySelector('.plzl')._S.t);await wait(400);assert(await d(t=>document.querySelector('.plzl')._S.t===t,t0),'menu ouvert : le temps s’arrête, l’adversaire aussi');await d(()=>alBack());await wait(700);assert(await d(t=>document.querySelector('.plzl')._S.t>t,t0),'menu fermé : ça repart');
await d(()=>alBack());await wait(150);await p.click('.ald .pvb >> nth=0');await wait(200);const reste=await d(()=>{const w=document.querySelector('.plzl');return{w:!!w,l:!!plLit('alf-zl'),b:[...document.querySelectorAll('.ald .pvb')].map(b=>b.textContent)}});if(reste.w){console.log(reste)}assert(!reste.w&&reste.l,'bouton retour : partie gardée');
await d(()=>[...document.querySelectorAll('.ygsu .pvb')].find(b=>/كمل/.test(b.textContent)).click());await wait(100);assert(await d(()=>document.querySelector('.plzl')._S.p[0].env===6),'reprise telle quelle');
/* duel gagné : résultat noté une fois */
await pret();await d(()=>{const S=document.querySelector('.plzl')._S;S.p[0].np=60;S.t=60000;S.p[1].fin=1});await p.waitForSelector('.ygfin');await shot(p,'zl-fin');assert(await d(()=>{const s=sjTot('zl'),x=sjTri('zl')[0];return s.w===1&&s.l===0&&x.niv===2&&!localStorage.getItem('alf-zl')&&Math.abs(zlG().v-1)<.02}),'victoire dans le registre, vitesse du joueur retenue');
/* sans rien faire, on perd contre lui, et il joue vraiment */
await d(()=>[...document.querySelectorAll('.ygfin .pvb')][0].click());await pret();await wait(4000);assert(await d(()=>document.querySelector('.plzl')._S.p[1].np>=2),'l’adversaire pose ses pièces');await d(()=>{const S=document.querySelector('.plzl')._S;S.p[0].fin=1});await p.waitForSelector('.ygfin');assert(await d(()=>sjTot('zl').l===1),'défaite notée');
/* seul */
await d(()=>{[...document.querySelectorAll('.ygfin .pvb')].pop().click();zlG().m='s';PV.go('zl')});await p.click('.yggo');await pret();assert(await d(()=>!document.querySelector('.zlad')),'seul : pas d’adversaire');await d(()=>{const P=document.querySelector('.plzl')._S.p[0];P.pts=4200;P.li=23});await wait(100);assert(await d(()=>document.querySelector('.plzl')._S.p[0].nv===3),'le niveau suit les lignes');await shot(p,'zl-seul');await d(()=>{const P=document.querySelector('.plzl')._S.p[0];P.b.forEach((r,y)=>y<22&&(r[4]=8));});await p.waitForSelector('.ygfin',{timeout:9000});assert(await d(()=>zlG().top.length===1&&zlG().top[0].p>=4200&&sjN(sjTot('zl'))===2),'meilleur résultat gardé, pas compté dans les duels');
await d(()=>{[...document.querySelectorAll('.ygfin .pvb')].pop().click();PV.go('zl')});await wait(100);await shot(p,'zl-page2');
/* abandon */
await d(()=>{zlG().m='d';PV.go('zl')});await p.click('.yggo');await pret();await p.click('.plzl .plh [aria-label="الاختيارات"]');await p.click('text=استسلم');await wait(80);await p.click('.ald .pvb >> nth=0');await wait(100);const ab=await d(()=>({l:sjTot('zl').l,w:!!document.querySelector('.plzl')}));assert(ab.l===2&&!ab.w,'abandon = défaite, fenêtre fermée');
assert(!p.errs.length,'aucune erreur de page '+p.errs.join());await br.close()})().catch(e=>{console.log('ERR',e);process.exit(1)});
