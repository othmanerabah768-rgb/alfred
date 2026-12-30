// يو غي يو : téléchargement, cartes, decks et liste d’interdits, duel complet par les vrais boutons, reprise, abandon.
const {chromium,assert,phone,A,wait,shot}=require('./outils.cjs');const fs=require('fs'),path=require('path');
const IX=JSON.parse(fs.readFileSync(path.join(__dirname,'../yugioh/index.json'),'utf8'));
/* répond à la question affichée, en touchant l’écran comme lui */
const coup=()=>{const S=YG.S;if(S.fini)return{fin:1};if(!S.q||S.run&&S.L.length)return{};const q=S.q,w=S.w,R=a=>a[Math.random()*a.length|0],o={t:q.type},sf=()=>[...document.querySelectorAll('#pv .ygsf')].pop();
if(q.type===11||q.type===10){const K=[...S.act.entries()].filter(([,L])=>L.some(a=>a.a[0]!==2));if(K.length&&(S.nb=(S.nb||0)+1)%9){const k=R(K)[0].split(',').map(Number);if(k[1]===2)w.querySelectorAll('.ygma .ygb')[k[2]].click();else for(const e of w.querySelectorAll('.ygz.peut')){e.click();const f=sf();if(!f)continue;if(f.querySelector('.ygac'))break;const b=f.querySelector('.ygb.peut');if(b){b.click();break}f.remove()}
const b=sf()&&sf().querySelectorAll('.ygac .pvb');if(b&&b.length)R([...b]).click();else o.rate='action '+k}else{const b=[...w.querySelectorAll('.ygbt .pvb')].find(b=>!b.disabled);b?b.click():o.rate='phase'}return o}
if(q.type===18||q.type===24){const z=w.querySelector('.ygz.vise:not(.pris)');z?z.click():o.rate='zone';return o}
/* la liste des noms arrive du Worker */if(q.type===142&&!w.querySelector('.ygq .allg'))return{};
const Q=w.querySelector('.ygq'),c=[...Q.querySelectorAll('.ygsi:not(.ok) .ygb,.ygop,.ygpob,.allg,.pvch button:not(.on)')],f=[...Q.querySelectorAll('.pvf .pvb')].filter(b=>!b.disabled);
if(q.type===12||q.type===13){f[0].click();return o}if(q.type===22){[...Q.querySelectorAll('.pvb:not(.g)')].forEach(b=>b.click());return o}
if([15,20,23].includes(q.type)&&f[0]&&!/^(رجع|حتى وحدة)$/.test(f[0].textContent)){f[0].click();return o}if(c.length)R(c).click();else if(f.length)f[0].click();else o.rate='sans bouton';return o};
(async()=>{const br=await chromium.launch(),p=await phone(br,{sess:false,ai:()=>'["2 ورقات: جبد 2."]'}),d=(f,x)=>p.evaluate(f,x);
let gets=0;p.on('request',r=>{if(/\/yugioh\/(?!index)/.test(r.url()))gets++});
await p.goto(A);await p.waitForSelector('.algb .pvb.g');await d(async()=>{await pvCreate('code-yugi-1',true);alEnter(document.getElementById('pv'))});await wait(300);
await d(()=>PV.go('p'));assert(/مبارزات، ديكات/.test(await d(()=>document.getElementById('pv').textContent)),'la section est dans الأقسام');
await d(()=>PV.go('yg'));await p.waitForSelector('.ygin .pvb');assert(gets===0,'rien n’est téléchargé avant son accord');await p.click('.ygin .pvb');await p.waitForSelector('.yggo',{timeout:60000});
assert(gets>=Object.keys(IX.f).length,'téléchargement au premier passage');
/* cartes */
const N=await d(()=>({n:YG.ix.n,c:YG.c.size,s:ygCherche('blue-eyes white dragon',{t:'',a:0,l:0})[0],t:ygCherche('',{t:'l',a:32,l:4}).every(c=>c.ty&YT.L&&c.at===32&&c.l===4),tk:ygCherche('token',{t:'',a:0,l:0}).some(c=>c.ty&YT.TK)}));
assert(N.n>14000&&N.c>=N.n,'plus de 14 000 cartes : '+N.n);assert(N.s.id===89631139&&N.s.a===3000&&N.s.d===2500,'Blue-Eyes White Dragon trouvé en premier, 3000/2500');assert(await d(()=>YG.fr[89631139][0]==='Dragon Blanc aux Yeux Bleus'&&ygCherche('dragon blanc aux yeux bleus',{t:'',a:0,l:0})[0].id===89631139),'nom et texte français');assert(N.t&&!N.tk,'filtres, et pas de jetons');
await d(()=>{YG.onglet='c';PV.rr()});await p.fill('.alchi input','dark magician');await wait(400);assert(await p.locator('.yggr .ygb').count()>10,'la recherche montre des cartes');await p.click('.yggr .ygb');assert(await p.locator('.ygfe .ygtx').count()===1,'fiche avec le texte officiel');await shot(p,'yg-carte');await d(()=>alBack());assert(!await p.locator('.pvs').count(),'retour ferme la fiche');
/* decks de tournoi, numéros provisoires */
assert(await d(()=>YG.v.dk.filter(x=>x.q).length>=10&&YG.v.dk[0].q>=YG.v.dk[1].q&&YG.v.dk.filter(x=>x.q).every(x=>x.ev&&x.pl)),'decks de tournoi en tête, avec leur tournoi');
assert(await d(()=>{const [a,b]=Object.entries(YG.v.im).find(([a,b])=>YG.c.has(+a)&&!YG.c.has(b)),G=ygD();const l=ygLitYdk('#main\n'+b+'\n').m[0]===+a;G.dk.push({id:'x',n:'x',m:[b],e:[]});ygNumeros();const o=G.dk.pop().m[0]===+a;return l&&o}),'un deck suit la carte quand son numéro change');
/* decks */
const K=await d(()=>{const L=YG.v.dk.map(x=>[x.k,ygRegle(x)]).filter(x=>x[1].length),d={id:'t',n:'t',m:[],e:[]},no=+Object.keys(YG.v.ban).find(k=>YG.v.ban[k]===0&&ygC(+k)),un=+Object.keys(YG.v.ban).find(k=>YG.v.ban[k]===1&&ygC(+k));const r=[1,2,3,4].map(()=>ygAjoute(d,89631139,1)),alt=[...YG.c.values()].find(c=>c.al===89631139&&c.art);return{L,r,alt:alt&&ygAjoute(d,alt.id,1),no:ygAjoute(d,no,1),un:[ygAjoute(d,un,1),ygAjoute(d,un,1)],ex:(ygAjoute(d,23995346,1),d.e.length),y:ygLitYdk(ygYdk(YG.v.dk[0])).m.length===YG.v.dk[0].m.length,rg:ygRegle(d)[0]}});
assert(!K.L.length,'les decks prêts respectent la liste '+JSON.stringify(K.L).slice(0,200));assert(K.r.join()==='true,true,true,false'&&!K.alt,'trois exemplaires au plus, autre dessin compris');assert(!K.no&&K.un[0]&&!K.un[1],'interdites et limitées');assert(K.ex===1&&K.y&&/خاص/.test(K.rg),'Extra Deck, fichier .ydk, deck trop court refusé');
await d(()=>{YG.onglet='dk';PV.rr()});assert(/الأكثر لعبا/.test(await p.textContent('#pv')),'groupe des plus joués');await shot(p,'yg-decks');await p.click('.alli .allg');await p.click('text=نسخ وبدل فيه');assert(await d(()=>ygD().dk.length===1&&PV.yg===ygD().dk[0].id),'copie d’un deck prêt');await shot(p,'yg-deck');await p.click('text=زيد ورقة');await p.waitForSelector('.alchi input');await d(()=>alBack());await d(()=>alBack());assert(await d(()=>PV.tab==='yg'&&!PV.yg&&!PV.ygz),'retour : deck, puis liste');
/* comment jouer un deck : idée, cartes et combos en images */
const J=await d(()=>{const c=i=>!i||YG.c.has(Math.abs(i)),A=YG.v.dk.filter(x=>!ygGuide(x)).map(x=>x.k),B=Object.entries(YG.gd).filter(([,g])=>!g.i||!g.c.length||!g.p||[g.i,...g.p,...g.c.map(x=>x[1])].some(t=>[...t.matchAll(/\{(.*?)\}/g)].some(m=>!c(+m[1])||!+m[1]))||!g.c.every(x=>c(x[0]))).map(x=>x[0]);
const L=Object.values(YG.cb).flatMap(x=>x.L),C=L.filter(l=>!l.s.length||!l.d.every(c)||![...l.t.m,...l.t.s,...l.t.h].every(c)||!l.s.every(e=>'nste'.includes(e.k)&&c(e.c)&&e.r.every(r=>ygSuite(r)&&c(r[1])))).length;return{A,B,C,n:L.length}});
assert(!J.A.length&&!J.B.length&&!J.C&&J.n>60,'chaque deck prêt a son guide, et les combos sont lisibles '+JSON.stringify(J));
await d(()=>{PV.ygz=0;PV.yg='BlueEyes';PV.rr()});await p.click('.yggu');assert(await p.locator('.ygcl .ygrl').count()>=4&&await p.locator('.ygco').count()>=1&&await p.locator('.ygsp li').count()>=2,'guide : cartes importantes et combo ouvert');await shot(p,'yg-guide');
await p.locator('.ygcl .ygmi').first().click();assert(await p.locator('.ygfe .ygtx').count()===1,'toucher une carte ouvre sa fiche');await d(()=>alBack());await d(()=>alBack());assert(await d(()=>PV.yg==='BlueEyes'&&!PV.ygg),'retour au deck');
/* traduction gardée seulement si les nombres sont les mêmes */
assert(await d(async()=>{const t='Draw 2 cards.';const r=await ygTrad(55144522,t,1).catch(()=>0);const e=await ygTrad(1,'Draw 3 cards.',1).catch(e=>e.msg);return /جبد 2/.test(r)===false&&r===0&&/مضبوطة/.test(e)}),'traduction aux nombres différents refusée');
/* duels */
await d(()=>{PV.yg=null;YG.onglet='jeu';const G=ygD();G.vit=2;G.niv=0;G.qui='m';G.lui='OldSchool';PV.rr()});
const joue=async(ms,stop)=>{const t=Date.now(),T={};let rate='',fin=0;while(Date.now()-t<ms){const r=await d(coup);if(r.fin){fin=1;break}if(r.t)T[r.t]=(T[r.t]||0)+1;if(r.rate){rate=r.t+' '+r.rate;break}if(stop&&await d(stop))break;await wait(25)}return{T,rate,fin}};
await p.click('.yggo');await p.waitForFunction(()=>YG.S&&YG.S.q,null,{timeout:60000});await wait(300);
assert(await d(()=>{const T=YG.S.T;return T.j[0].h.length===5&&T.j[1].h.length===5&&T.j[1].h.every(c=>!c)&&T.j[0].lp===8000&&T.tour===1}),'cinq cartes, 8000 LP, main de l’adversaire cachée');await shot(p,'yg-duel');
let r=await joue(45000,()=>YG.S.T.tour>=3&&YG.S.q&&YG.S.T.qui===0);assert(!r.rate,'chaque question a sa réponse à l’écran '+r.rate);await shot(p,'yg-duel-2');
if(!r.fin){await p.waitForFunction(()=>YG.S.q&&!YG.S.L.length,null,{timeout:30000});const e=await d(()=>ygEtat(YG.S.T)+YG.S.q.type);await d(()=>{YG.S.w._close()});if(await p.locator('text=كتبقى محفوظة').count())await d(()=>{[...document.querySelectorAll('button')].find(b=>b.textContent==='آه').click()});await wait(200);if(await d(()=>!document.querySelector('.ygd'))){await p.click('text=كمل المبارزة');await p.waitForFunction(()=>YG.S&&YG.S.q,null,{timeout:60000});assert(await d(()=>ygEtat(YG.S.T)+YG.S.q.type)===e,'reprise : même table, même question')}
r=await joue(60000);assert(!r.rate,'la suite aussi '+r.rate);}
if(!r.fin){await d(()=>{document.querySelectorAll('.ygsf').forEach(e=>e.remove())});await p.click('.ygh .pvi');await p.click('text=استسلم');await d(()=>{[...document.querySelectorAll('button')].find(b=>b.textContent==='آه').click()})}
await p.waitForSelector('.ygfin');assert(await d(()=>{const s=sjTot('yg'),x=sjL()[0];return s.w+s.l+s.d===1&&x.m&&x.mn&&x.o&&x.niv===0&&!ygEnCours()&&!YG.S.W}),'fin : comptée une fois, moteur arrêté');await shot(p,'yg-fin');
/* deuxième ouverture : tout vient du téléphone ; une mise à jour coupée laisse l’ancienne version */
gets=0;assert(await d(async()=>{YG.c=null;return await ygCharge()})===0&&gets===0,'ensuite, rien à retélécharger');
await p.route(/\/yugioh\/index\.json/,r=>{const x=JSON.parse(JSON.stringify(IX));x.f['cartes.json']='0'.repeat(64);x.v='neuf';return r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(x)})});
assert(await d(async()=>{await ygCharge();return YG.ix.v})===IX.v&&await d(()=>YG.c.size>14000),'mise à jour incomplète : l’ancienne version sert encore');
assert(!p.errs.length,'aucune erreur de page '+p.errs.join());await br.close()})().catch(e=>{console.log('ERR',e);process.exit(1)});
