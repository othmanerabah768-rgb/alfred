// الكلمات المتقاطعة à l’écran : saisie, verrouillage, aides, vérification, reprise, fin, tailles d’écran.
const {chromium,assert,phone,A,wait,shot}=require('./outils.cjs');
(async()=>{const br=await chromium.launch(),p=await phone(br,{sess:false}),d=(f,x)=>p.evaluate(f,x);
await p.goto(A);await p.waitForSelector('.algb .pvb.g');await d(async()=>{await pvCreate('code-plateau-1',true);alEnter(document.getElementById('pv'))});await wait(300);
await d(()=>PV.go('p'));assert(/الكلمات المتقاطعة/.test(await d(()=>document.getElementById('pv').textContent)),'dans الأقسام');
await d(()=>PV.go('km'));await p.waitForSelector('.kmgr button');assert(await p.locator('.kmni button').count()===10&&await p.locator('.kmgr button').count()===18,'10 niveaux, 18 grilles');await shot(p,'km-page');
await p.click('.yggo');await p.waitForSelector('.plkm');
const K=l=>p.locator('.kmcl button',{hasText:new RegExp('^'+l+'$')}).click(),E=()=>d(()=>JSON.parse(JSON.stringify(document.querySelector('.plkm')._km.E)));
const mot=()=>d(()=>{const w=document.querySelector('.plkm'),t=w.querySelector('.kmtx span').textContent;return w._km.M.find(m=>m.d===t)});
const tape=async m=>{for(const l of m.m.replace(/[أإآ]/g,'ا').replace(/ى/g,'ي'))await K(l)};
let m=await mot();await tape(m);assert(await d(k=>document.querySelector('.plkm')._km.M[k].c.every((q,i)=>true)&&document.querySelectorAll('.kmc.ok').length===document.querySelector('.plkm')._km.M[k].c.length,m.k),'mot juste : signalé et verrouillé');
let m2=await mot();assert(m2.k!==m.k,'on passe au mot suivant');await shot(p,'km-jeu');
/* faux puis effacé */
const vide=m2.c.findIndex((q,i)=>!m.c.includes(q));const faux=m2.m[vide]==='ظ'?'ث':'ظ';await K(faux);let e=await E();assert(Object.values(e.L).includes(faux),'lettre écrite');await p.click('.kmou >> nth=2');await wait(50);assert(await p.locator('.kmc.fx').count()===1&&(await E()).a===1,'تحقق montre la lettre fausse et compte une aide');
await p.click('.kmef');if(await p.locator('.kmc.fx').count())await p.click('.kmef');assert(!Object.values((await E()).L).includes(faux),'effacer');
await p.click('.kmou >> nth=0');e=await E();assert(e.a===2&&Object.keys(e.r).length===1,'une lettre donnée');
/* toucher deux fois une case croisée change de sens */
const x=await d(()=>{const k=document.querySelector('.plkm')._km;return[...k.C.keys()].findIndex(q=>k.C.get(q).m.length>1)}),cs=await d(i=>{const k=document.querySelector('.plkm')._km,q=[...k.C.keys()][i],c=k.C.get(q);const b=[...document.querySelectorAll('.kmc')].find(b=>+b.style.gridColumnStart===c.x+1&&+b.style.gridRowStart===c.y+1);b.click();const a=document.querySelector('.kmtx').textContent;b.click();return[a,document.querySelector('.kmtx').textContent]},x);assert(cs[0]!==cs[1],'croisement : deuxième toucher = autre mot');
await p.click('.kmou >> nth=3');assert(await p.locator('.kmli button').count()===7,'liste des définitions');await shot(p,'km-list');await d(()=>alBack());
/* sortir et reprendre */
await d(()=>alBack());await wait(100);assert(!await p.locator('.plkm').count(),'retour : fermé sans question');assert(/كمل الشبكة 1/.test(await p.locator('.yggo').textContent()),'reprise proposée');await p.click('.yggo');assert((await E()).a===2,'aides et lettres gardées');
/* au clavier, jusqu’au bout : les cases vertes sont sautées, on tape la bonne lettre de la case en cours */
await d(()=>{window.bon=()=>{const w=document.querySelector('.plkm'),b=w.querySelector('.kmc.ici'),k=w._km,c=k.C.get((b.style.gridColumnStart-1)+','+(b.style.gridRowStart-1));dispatchEvent(new KeyboardEvent('keydown',{key:c.l,cancelable:true}))};for(let i=0;i<90&&document.querySelector('.kmc.ici');i++)bon()});
await p.waitForSelector('.ygfin');await shot(p,'km-fin');const f=await d(()=>PV.d.pl.km.f[0]);assert(f&&f[0]===2&&f[2]===2,'fini : deux étoiles avec deux aides');assert(await d(()=>!kmS().g[0]),'grille en cours oubliée');
await p.click('.ygfin .pvb >> nth=0');assert(/الشبكة 2/.test(await p.locator('.plh b').textContent()),'grille suivante');
/* sans signalement automatique */
await d(()=>{kmG().v=0;document.querySelector('.plkm')._sort();kmJeu(2)});m=await mot();await tape(m);assert(await p.locator('.kmc.ok').count()===0,'mode « نتحقق بوحدي » : rien n’est signalé');
/* chaque grille s’ouvre, se résout, et tient à l’écran */
const r=await d(()=>{kmG().v=1;const bad=[];document.querySelector('.plkm')._sort();KM.forEach((g,i)=>{kmJeu(i);const w=document.querySelector('.plkm'),k=w._km;for(const [q,c] of k.C)k.E.L[q]=kmPli(c.l);const c=w.querySelector('.kmde').getBoundingClientRect();if(w.scrollWidth>innerWidth||w.querySelector('.kmcl').getBoundingClientRect().bottom>innerHeight||w.querySelector('.kmca').getBoundingClientRect().bottom>c.top+1||k.M.some(m=>m.c.some(q=>!k.C.has(q))))bad.push(i+1);bon();if(!kmG().f[i])bad.push('fin '+(i+1));w.remove()});return bad});assert(!r.length,'les 180 grilles tiennent et se terminent '+r.slice(0,8));
assert(await d(()=>kmFaites()===180&&kmSuite(0)===-1),'180 finies');await d(()=>{const G=kmG();for(let i=23;i<180;i++)delete G.f[i];G.nv=2;PV.go('km')});await wait(100);await shot(p,'km-page2');
for(const [a,b] of [[320,568],[360,640],[412,915]]){await p.setViewportSize({width:a,height:b});await d(()=>kmJeu(170));await wait(80);await shot(p,'km-'+a);const z=await d(()=>{const w=document.querySelector('.plkm'),B=s=>w.querySelector(s).getBoundingClientRect();return{ok:w.scrollWidth<=innerWidth&&B('.kmcl').bottom<=innerHeight&&B('.kmzo').height>120,c:B('.kmc').width,k:B('.kmcl button').width}});assert(z.ok&&z.c>=26.5&&z.k>=24,a+'×'+b+' : case '+z.c+' px, touche '+z.k.toFixed(0)+' px');await d(()=>document.querySelector('.plkm')._sort())}
await d(()=>{PV.go('p')});assert(!p.errs.length,'aucune erreur de page '+p.errs.join());await br.close()})().catch(e=>{console.log('ERR',e);process.exit(1)});
