// سجل الألعاب : anciens compteurs, parties notées, meilleur deck, commentaire, abandon, échecs, deux téléphones, ce que lit Alfred.
const {chromium,assert,phone,A,wait,shot}=require('./outils.cjs');
(async()=>{const br=await chromium.launch(),p=await phone(br,{sess:false}),d=(f,x)=>p.evaluate(f,x);
await p.goto(A);await p.waitForSelector('.algb .pvb.g');await d(async()=>{await pvCreate('code-sijill-1',true);alEnter(document.getElementById('pv'))});await wait(300);
const txt=()=>d(()=>document.querySelector('#pv .pvc').textContent);
await d(()=>PV.go('sj'));assert(/الدفتر واجد/.test(await txt())&&await p.locator('.pvc .allg').count()===4,'registre vide : une invitation, pas de zéro partout');await shot(p,'sj-vide');
/* les parties d’avant le registre restent dans le total */
await d(()=>{PV.d.yg={dk:[{id:'moi1',n:'ديك الليل',m:[],e:[]}],st:{w:3,l:2,d:1}};plD().pc.st={w:1,l:0};PV.rr()});
assert(await d(()=>{const a=sjTot('yg');return a.w===3&&a.l===2&&a.d===1&&sjTot('pc').w===1&&sjJeux().map(j=>j.k).join()==='yg,pc'}),'anciens compteurs repris');
const T0=Date.now();const note=(L)=>d(([L,T0])=>{L.forEach(([k,r,o],i)=>{sjNote(k,r,o);Object.assign(PV.d.sj[PV.d.sj.length-1],{t:T0+i})});PV.rr()},[L,T0]);
const A1={m:'BlueEyes',mn:'Blue-Eyes',o:'Dark Magician',niv:1},M1={m:'moi1',mn:'ancien nom',o:'Blue-Eyes',niv:1};
await note([['yg','w',A1],['yg','w',A1]]);assert(await d(()=>!sjBest()),'deux duels : trop peu pour un meilleur deck');assert(/3 مبارزات بنفس الديك/.test(await txt()),'et c’est dit');
await note([['yg','l',A1],['yg','w',M1],['yg','w',M1],['yg','w',M1],['yg','l',M1],['yg','w',M1],['yg','w',M1],['yg','w',{...M1,c:'البطولة'}],['yg','d',M1],['yg','l',{m:'X',mn:'Exodia',o:'Yugi',niv:0,ab:1}]]);
assert(await d(()=>sjBest().n==='ديك الليل'&&sjBest().s.w===6&&sjDecks().length===3),'meilleur deck, sous son nom actuel');assert(/أحسن ديك عندك/.test(await txt()),'affiché');
assert(await d(()=>{const f=(w,l)=>sjForce({w,l,d:0});return f(18,2)>f(3,0)&&f(3,0)>f(3,3)}),'3 sur 3 ne bat pas 18 sur 20');
/* série : Alfred la remarque, sans reproche si ce sont des défaites */
await note([['mp','w',{niv:0,n:3}],['mp','w',{niv:0,n:3}],['mp','w',{niv:0,n:3}]]);await d(()=>PV.d.sj.slice(-3).forEach((x,i)=>x.t+=9e5+i));await d(()=>PV.rr());assert(/3 ربحات متابعين فـ مونوبولي/.test(await d(()=>sjKlam()[1])),'série de victoires');
await note([['mp','l',{niv:1,n:2}],['mp','l',{niv:1,n:2}],['mp','l',{niv:1,n:2}]]);await d(()=>PV.d.sj.slice(-3).forEach((x,i)=>x.t+=18e5+i));const K=await d(()=>sjKlam());assert(K[0]==='coeur'&&/نقص المستوى/.test(K[1]),'série de défaites : un conseil');
await note([['pc','w',{niv:1,n:2}]]);await d(()=>PV.d.sj[PV.d.sj.length-1].t+=27e5);const S=new Set();for(let i=0;i<6;i++){S.add(await d(()=>sjKlam()[1]));await d(()=>{plD().pc.st.w++})}assert(S.size>1&&![...S].some(t=>/undefined|NaN|null/.test(t)),'le commentaire change avec les parties');await d(()=>{plD().pc.st.w=1});
/* échecs : mat en un, joué au doigt ; reprendre un coup après la fin ne compte pas deux fois */
await d(()=>{let s=cxNew();const mv=[];for(const m of ['e2e4','e7e5','f1c4','b8c6','d1h5','g8f6']){const x=cxParse(s,m);mv.push({f:x.f,t:x.t,p:x.p});s=cxMake(s,x)}PV.d.chess={mode:'ai',lvl:1,me:1,mv,st:{w:2,l:4,d:0},th:'vert',elo:800};PV.d.cxt=Object.assign(PV.d.cxt||{},{mig:1});PV.cxs='play';PV.go('x')});
const mat=async()=>{for(const c of ['h5','f7'])await d(c=>{const L=[...document.querySelectorAll('.pvch .chb button,.pvch .chb>*')].filter(x=>x.onclick);L[(8-c[1])*8+c.charCodeAt(0)-97].click()},c)};
await mat();assert(await d(()=>sjL().filter(x=>x.k==='x').length===1&&sjTot('x').w===3&&sjL().find(x=>x.k==='x').e===800),'échecs : victoire notée avec l’Elo');assert(/ربحتي 3 · خسرتي 4/.test(await txt()),'total aux échecs');
await p.click('text=↩ رجع').catch(()=>d(()=>[...document.querySelectorAll('.pvch .pvb')].find(b=>/رجع/.test(b.textContent)).click()));await wait(100);await mat();assert(await d(()=>sjTot('x').w===3&&PV.d.chess.st.w===2),'la même partie finie deux fois : une seule');
/* abandon depuis le jeu ; à plusieurs sur le même téléphone, rien n’est noté */
await d(()=>{PV.go('pc');const G=plD().pc;G.s=['h','b','x','x'];PV.rr();document.querySelector('.yggo').click();document.querySelector('.plpc').querySelector('.plh .pvi:last-child').click()});await d(()=>[...document.querySelectorAll('.pvb.r')].pop().click());await d(()=>[...document.querySelectorAll('.ald .pvb')].find(b=>b.textContent==='آه').click());
assert(await d(()=>{const x=sjTri('pc').find(x=>x.ab);return!!x&&x.r==='l'&&x.niv===1}),'abandon : une défaite');
assert(await d(()=>{const n=sjL().length;plScore({},{j:[{t:'h'},{t:'h'}]},0,'pc');return sjL().length===n}),'entre amis : pas noté');
/* un jeu ajouté plus tard (روندا) n’a rien à déclarer */
assert(await d(()=>{AL_V.zz=['لعبة جديدة',()=>{}];sjNote('zz','w',{niv:2});const j=sjJeux().find(j=>j.k==='zz');delete AL_V.zz;PV.d.sj.pop();return j.n==='لعبة جديدة'&&j.s.w===1}),'nouveau jeu : visible tout seul');
/* deux téléphones : aucune partie perdue, aucune en double */
assert(await d(()=>{const B={sj:[{id:'a',k:'pc',r:'w',t:1}]},x={sj:[...B.sj,{id:'b',k:'pc',r:'w',t:2}]},y={sj:[...B.sj,{id:'c',k:'mp',r:'l',t:3}]},i=L=>L.sj.map(v=>v.id).sort().join();return i(pvM3('',x,y,B))==='a,b,c'&&i(pvMerge(x,y,0))==='a,b,c'}),'deux téléphones réunis');
assert(await d(()=>{const o=knProgres().resultats_aux_jeux;return o.jeux.length===4&&o.decks_yugioh[0].nom==='ديك الليل'}),'Alfred peut répondre dans la discussion');
/* la page, puis le détail */
await d(()=>PV.go('sj'));await wait(200);assert(await p.locator('.sjb').count()>=7&&!/undefined|NaN/.test(await txt()),'page complète');await shot(p,'sj-1');await d(()=>document.querySelector('.pvc').scrollTop=620);await wait(100);await shot(p,'sj-2');await d(()=>document.querySelector('.pvc').scrollTop=0);
await p.setViewportSize({width:340,height:640});assert(await d(()=>{const c=document.querySelector('.pvc');return c.scrollWidth<=c.clientWidth}),'petit écran : rien ne déborde');await shot(p,'sj-petit');await p.setViewportSize({width:390,height:844});
await p.locator('.pvc .alli .allg').first().click();const f=await p.textContent('.pvsp');assert(/حسب المستوى/.test(f)&&/6 طروحة من قبل السجل/.test(f)&&/البطولة/.test(f)&&/استسلمتي/.test(f),'détail d’un jeu');await wait(150);await shot(p,'sj-3');await d(()=>alBack());assert(!await p.locator('.pvsp').count(),'retour');
assert(!p.errs.length,'aucune erreur '+p.errs);await br.close()})().catch(e=>{console.log('ERR',e);process.exit(1)});
