// البيار والسنوكر à l’écran : réglages, viser, puissance, effet, vues, blanche en main, annonces, téléphone, reprise, résultats, تحديات.
const {chromium,assert,phone,A,wait,shot}=require('./outils.cjs');
(async()=>{const br=await chromium.launch(),p=await phone(br,{sess:false}),d=(f,x)=>p.evaluate(f,x);await p.goto(A);await p.waitForSelector('.algb .pvb.g');await d(async()=>{await pvCreate('code-plateau-1',true);alEnter(document.getElementById('pv'))});await wait(300);
await d(()=>PV.go('p'));assert(/البيار والسنوكر/.test(await d(()=>document.getElementById('pv').textContent)),'le بيار est dans الأقسام');await d(()=>PV.go('bl'));await shot(p,'bl-page');assert(await d(()=>blG().niv===2&&blG().ap==='o'),'niveau صعيب et règles officielles par défaut');
await p.click('text=القوانين كاملين');assert(await p.locator('.plrg li').count()>=13,'règles du 8-ball écrites');await d(()=>alBack());await wait(80);
const S=f=>d(f=>{const S=document.querySelector('.plbl')._S();return new Function('S','return '+f)(S)},f),vise=()=>p.waitForFunction(()=>{const w=document.querySelector('.plbl');return w&&!w.querySelector('.blpu').classList.contains('off')},null,{timeout:40000});
/* tirer la queue : h = part de la course */
const tire=async h=>{const b=await p.locator('.blpu').boundingBox(),x=b.x+b.width/2;await p.mouse.move(x,b.y+12);await p.mouse.down();await p.mouse.move(x,b.y+12+b.height*.8*h,{steps:5});await p.mouse.up()};
const force=(k,f)=>d(([k,f])=>{const P=blNeuf(k,[{t:'h',n:'أنا'},{t:'b',n:'كريم',v:2}],{r:6});P.pl=P.deb=0;new Function('S',f)(P);document.querySelectorAll('.plbl').forEach(w=>w.remove());blJeu(P)},[k,f]);
/* frapper sous le centre : la blanche ne suit pas la bille dans la poche */
const retro=async()=>{await d(()=>{const w=document.querySelector('.plbl');w.querySelector('.blef').click()});await wait(60);{const b=await p.locator('.blbo').boundingBox();await p.mouse.click(b.x+b.width/2,b.y+b.height*.72)}};
/* casse */
await force('p','');await vise();await wait(200);await shot(p,'bl-casse');assert(await S('S.ph==="casse"&&S.main==="k"'),'casse : blanche derrière la ligne');
await tire(.02);assert(await S('S.ph==="casse"&&!S.tir'),'tirée à peine puis lâchée : rien ne part');await tire(1);await wait(60);assert(await S('!!S.tir||S.ph!=="casse"'),'lâchée : le coup part');assert(await d(()=>!!plLit('alf-bl').S.tir||plLit('alf-bl').S.ph!=='casse'),'le coup est gardé dès qu’il part');
await p.waitForFunction(()=>document.querySelector('.plbl')._S().ph!=='casse',null,{timeout:20000});assert(await S('S.b.filter(Boolean).length>8'),'la casse se termine');
/* une bille droite devant une poche, viser en touchant, annonce automatique, rentrer, continuer */
const droit="S.ph='jeu';S.main=0;S.b=S.b.map(()=>null);S.b[0]=[0,-.2];S.b[3]=[.425,.826];S.b[2]=[-.4,.3];S.b[12]=[-.2,-.9];S.b[8]=[.3,-1];S.gr=[0,1];";
await force('p',droit);await vise();await wait(150);await shot(p,'bl-vise');assert(/سميتي/.test(await p.textContent('.blch')),'la poche évidente est annoncée toute seule');
await d(()=>document.querySelector('.blbt:last-child').click());await wait(150);await shot(p,'bl-haut');assert(await d(()=>blG().vue===1),'vue d’en haut');
/* toucher la bille 2 : la visée change */
const ec=(x,y)=>d(([x,y])=>{const r=document.querySelector('.blcv').getBoundingClientRect(),q=document.querySelector('.plbl')._ecran(x,y);return[r.left+q[0],r.top+q[1]]},[x,y]);
await p.mouse.click(...await ec(-.4,.3));await wait(60);const t2=await p.textContent('.blch');await p.mouse.click(...await ec(.425,.826));await wait(60);const t3=await p.textContent('.blch');assert(t2!==t3&&/3/.test(t3),'toucher une bille : on la vise');
await p.mouse.click(...await ec(-.66,1.3));await wait(60);assert(await d(()=>/سميتي/.test(document.querySelector('.blch').textContent)),'toucher une poche : elle est annoncée');await p.mouse.click(...await ec(-.66,1.3));
await retro();await shot(p,'bl-effet');assert(/ترجع/.test(await p.textContent('.blep')),'effet rétro choisi');await p.click('.blep .pvb >> nth=0');
await tire(.35);await p.waitForFunction(()=>{const S=document.querySelector('.plbl')._S();return !S.tir&&!S.b[3]},null,{timeout:20000});await vise();assert(await S('S.pl===0&&!S.b[3]&&!!S.b[2]&&S.gr[0]===0'),'bille annoncée rentrée : il continue');
/* la 8 : la poche doit être dite */
await force('p',"S.ph='jeu';S.main=0;S.b=S.b.map(()=>null);S.b[0]=[.1,.3];S.b[8]=[.4675,.994];S.b[12]=[-.2,-.9];S.gr=[0,1];");await vise();await wait(80);await tire(.5);await wait(80);assert(await S('!S.tir&&!!S.b[8]')&&/8/.test(await p.textContent('.bldi')),'la 8 sans poche dite : le coup ne part pas');
await p.mouse.click(...await ec(.66,1.3));await wait(60);await retro();await p.click('.blep .pvb >> nth=0');await tire(.42);await p.waitForSelector('.ygfin',{timeout:20000});await shot(p,'bl-gagne');assert(await d(()=>{const s=sjTot('bl'),x=sjTri('bl')[0];return s.w===1&&x.niv===2&&x.c==='بيار 8'&&!localStorage.getItem('alf-bl')&&blG().f.p<1}),'gagné : noté une fois, partie effacée, l’adversaire sera plus précis');
/* blanche en main : la déplacer */
await force('p',"S.ph='jeu';S.main='t';S.b=S.b.map(()=>null);S.b[0]=[0,-.2];S.b[3]=[.42,.9];S.b[12]=[-.2,-.9];S.b[8]=[.3,-1];S.gr=[0,1];");await vise();await wait(100);{const a=await ec(0,-.2),b=await ec(.2,.4);await p.mouse.move(...a);await p.mouse.down();await p.mouse.move(...b,{steps:6});await p.mouse.up()}const q=await S('S.b[0]');assert(Math.hypot(q[0]-.2,q[1]-.4)<.03,'blanche en main : déplacée du doigt');
/* le téléphone joue */
await force('p',"S.pl=1;S.ph='jeu';S.main=0;S.b=S.b.map(()=>null);S.b[0]=[0,-.2];S.b[12]=[.42,.9];S.b[3]=[-.2,-.9];S.b[8]=[.3,-1];S.gr=[0,1];");await p.waitForFunction(()=>{const S=document.querySelector('.plbl')._S();return S.tir||!S.b[12]||S.pl===0},null,{timeout:20000});assert(1,'le téléphone réfléchit et tire');await p.waitForFunction(()=>{const S=document.querySelector('.plbl')._S();return !S.tir},null,{timeout:20000});
/* snooker */
await force('s','S.main=0;S.b[0]=[.35,-.9];');await d(()=>{blG().vue=0});await vise();await wait(200);await force('s',"S.main=0;S.b[0]=[.35,-.6];S.on='c';S.pts=[1,4];");await vise();await wait(200);await shot(p,'bl-snooker');assert(await p.locator('.blnm button').count()===6,'une couleur à nommer : six choix');await p.click('.blnm button >> nth=5');assert(/الكحلا/.test(await p.textContent('.blch')),'couleur choisie');await p.click('.blbt:last-child');await wait(150);await shot(p,'bl-snooker-haut');
await force('s',"S.main='d';");await vise();assert(/D/.test(await p.textContent('.blch')),'blanche dans le D');await shot(p,'bl-d');
/* faute de l’autre : choix */
await force('s',"S.main=0;S.b[0]=[.35,-.6];S.pts=[0,0];S.pl=1;blJuge(S,{a:0},{b:S.b,prem:-1,ap:0,ban:0,in:[],ymax:0})");await p.waitForSelector('.blpa.on .pvb');await shot(p,'bl-choix');assert(await p.locator('.blpa .pvb').count()===3,'miss : trois choix');await p.click('.blpa .pvb >> nth=0');await vise();assert(await S('S.pl===0&&S.pts[0]===4'),'il joue, avec les points de la faute');
/* quitter, reprendre */
const v=await S('JSON.stringify(S.b)');await d(()=>alBack());await wait(150);await p.click('.ald .pvb >> nth=0');await wait(200);assert(await d(()=>!document.querySelector('.plbl')&&!!plLit('alf-bl')),'quitter garde la partie');await d(()=>{PV.go('bl')});await wait(80);await p.click('.ygsu .pvb >> nth=0');await vise();assert(await S('JSON.stringify(S.b)')===v,'reprise telle quelle');
/* abandon */
await p.click('.plbl .plh [aria-label="الاختيارات"]');await wait(80);await shot(p,'bl-menu');await p.click('text=استسلم');await wait(100);await p.click('.ald .pvb >> nth=0');await wait(150);assert(await d(()=>sjTot('bl').l===1&&!document.querySelector('.plbl')),'abandon = défaite');
/* تحديات */
await d(()=>{blG().k='d';PV.go('bl')});await wait(80);await shot(p,'bl-defis');assert(await p.locator('.blni').count()===30,'30 تحديات par page');await d(()=>{plD().vit=2;blJeu(blDf(1))});await vise();await shot(p,'bl-defi');
await p.click('.plbl .plh [aria-label="الاختيارات"]');await wait(80);await p.click('text=وريني الحل');await p.waitForSelector('.ygfin',{timeout:60000});assert(/هاكدا/.test(await p.textContent('.ygfin'))&&await d(()=>!blG().df[1]),'la solution se joue toute seule, sans étoile');
await p.click('.ygfin .pvb >> nth=0');await vise();await d(()=>{const S=document.querySelector('.plbl')._S();S.b.forEach((q,i)=>{if(i>1)S.b[i]=null});S.b[0]=[.1,.3];S.b[1]=[.4675,.994];blG().vue=1});await p.mouse.click(...await ec(.4675,.994));await wait(50);await retro();await p.click('.blep .pvb >> nth=0');await tire(.42);await p.waitForSelector('.ygfin',{timeout:20000});assert(await d(()=>blG().df[1]===3&&sjN(sjTot('bl'))===2),'تحدي réussi : étoiles, sans toucher au registre');
/* petits écrans */
await d(()=>{document.querySelectorAll('.plbl').forEach(w=>w.remove());blG().vue=0});for(const [x,y] of [[320,568],[360,640],[412,915]]){await p.setViewportSize({width:x,height:y});await force('s',"S.main=0;S.b[0]=[.35,-.6];S.on='c';");await vise();await wait(120);await shot(p,'bl-'+x);const r=await d(()=>{const w=document.querySelector('.plbl'),B=s=>w.querySelector(s).getBoundingClientRect();return{o:w.scrollWidth<=innerWidth&&B('.blba').bottom<=innerHeight+1&&B('.blnm').right<=innerWidth+1&&B('.blnm').left>=-1&&B('.blco').right<=innerWidth+1,h:B('.blta').height}});assert(r.o&&r.h>260,x+'×'+y+' : tout est visible, table de '+Math.round(r.h)+' px')}
assert(!p.errs.length,'aucune erreur de page '+p.errs.join());await br.close()})().catch(e=>{console.log('ERR',e);process.exit(1)});
