// يو غي يو : refaire un combo à la main (faute signalée, aide, étoiles) et le tournoi (tirage, tours, deuxième chance, coupe).
const {chromium,assert,phone,A,wait,shot}=require('./outils.cjs');
(async()=>{const br=await chromium.launch(),p=await phone(br,{sess:false}),d=(f,x)=>p.evaluate(f,x);
await p.goto(A);await p.waitForSelector('.algb .pvb.g');await d(async()=>{await pvCreate('code-yugi-2',true);alEnter(document.getElementById('pv'))});await wait(300);await d(()=>PV.go('yg'));await p.click('.ygin .pvb');await p.waitForSelector('.yggo',{timeout:60000});
/* données */
const N=await d(()=>{const L=Object.values(YG.cb).flatMap(x=>x.L);return{n:L.length,j:L.filter(l=>l.j&&l.x&&YG.c.has(l.x)&&l.g!=null).length,f:Object.keys(YG.fo).length,k:YG.v.dk.length}});assert(N.n>60&&N.j===N.n,'chaque combo peut être refait à la main '+JSON.stringify(N));assert(N.f>N.k/2,'force des decks mesurée');
/* un combo : une faute exprès, puis la bonne suite */
const c=await d(()=>{ygD().vit=2;const o=[];for(const x of YG.v.dk){const g=YG.cb[x.k];if(g)g.L.forEach((l,i)=>o.push([l.s.length>2?l.j.length:999,x.k,i]))}return o.sort((a,b)=>a[0]-b[0])[0]});
await d(([,k])=>{PV.yg=k;PV.ygg=1;PV.rr()},c);await wait(200);await d(([,,i])=>{const e=document.querySelectorAll('.ygco')[i];e.open=true},c);await wait(300);await d(([,,i])=>document.querySelectorAll('.ygco')[i].querySelector('.yggu').click(),c);
const attend=()=>p.waitForFunction(()=>document.querySelector('.ygfin')||YG.S&&YG.S.q&&!YG.S.run,null,{timeout:60000});await attend();await shot(p,'yg-tadrib');
assert(await d(()=>YG.S.T.j[0].h.length===5&&!localStorage.getItem('alf-yg')&&/الحركة 1 من/.test(document.querySelector('.ygtb').textContent)),'main du combo, compteur, rien dans le duel gardé');
/* passer à la bataille = faute sûre */
await d(()=>{YG.S.W.postMessage({t:'rep',r:[7,0]});YG.S.q=null;YG.S.act.clear()});await p.waitForSelector('.ygtf');assert(await p.locator('.ygtf .ygre2 .ygmi').count()>0,'faute : elle dit ce qui manquerait');await shot(p,'yg-faute');await p.click('.ygtf .pvb');
let aide=0,mal='';for(let g=0;g<200;g++){await attend();if(await p.$('.ygfin'))break;if(await p.$('.ygtf')){mal='faute sur la bonne réponse';break}
const r=await d(()=>{const S=YG.S,q=S.q,b=document.querySelector('.ygta');if(!b.hidden)b.click();const t=document.querySelector('.ygtd p').textContent;if(!t.startsWith('💡')||/undefined|null|؟؟|NaN/.test(t))return'aide : '+t;
if(q.type===11){const v=S.w.querySelector('.vise');if(!v)return'rien de montré : '+t;v.click();const sf=()=>[...document.querySelectorAll('.ygsf')].pop();let A=[...sf().querySelectorAll('.ygac .pvb')];if(!A.length){const n=S.w.querySelector('.ygtd .ygnm').textContent;const e=[...sf().querySelectorAll('.ygb.peut')].find(x=>x.getAttribute('aria-label')===n);if(!e)return'introuvable '+n;e.click();A=[...sf().querySelectorAll('.ygac .pvb')]}
const w=/نزل/.test(t)?/Normal/:/صاوب|خرج/.test(t)?/Special|Pendulum S/:/حط .*مقلوبة/.test(t)?/Set/:/فعل/;(A.find(x=>w.test(x.textContent))||A[0]).click();return''}
const B=[...S.w.querySelectorAll('.ygsi.bon .ygb')],P=[...S.w.querySelectorAll('.ygq .pvf .pvb')];if(B.length){B.forEach(x=>x.click());if(q.type!==26){const y=P.find(x=>!x.disabled);y&&y.click()}return''}
const m=/« (.+) »/.exec(t),L=[...S.w.querySelectorAll('.ygq .pvb,.ygq .allg,.ygq .pvch button')],e=m?L.find(x=>x.textContent===m[1]):L.find(x=>x.textContent&&t.includes(x.textContent))||L.find(x=>x.classList.contains('allg'));if(!e)return'sans bouton : '+t;e.click();return''});if(r){mal=r;break}aide++;await wait(120)}
assert(!mal,'l’aide mène au bout '+mal);await p.waitForSelector('.ygfin.ok');await shot(p,'yg-tadrib-fin');
assert(await d(()=>{const E=Object.values(ygD().en||{}),s=sjTot('yg');return E.length===1&&E[0]>=1&&E[0]<3&&!s.w&&!s.l&&!s.d&&!YG.S.W}),'étoiles gardées, aucun duel compté, moteur arrêté');
await p.locator('.ygfin .pvb').last().click();await wait(200);assert(await d(()=>!!document.querySelector('.ygco .ygte')),'les étoiles sont sur le combo');
/* tournoi */
await d(()=>{PV.yg=null;PV.ygg=0;ygD().my='BlueEyes';YG.onglet='bt';PV.rr()});await p.click('.yggo');
const T=await d(()=>{const o=[];for(let i=0;i<40;i++){const b=ygBtNeuf(ygDeck('BlueEyes')),F=[0,1,2,3].map(t=>ygForce(ygBtAdv(b,t)));o.push(b.L.length===16&&new Set(b.L).size===16&&!b.L.includes('BlueEyes')&&F.every((f,t)=>!t||f>=F[t-1])&&b.R.map(x=>x.length).join()==='8,4,2,1'&&b.R.every(x=>x[0]===''))}return o.every(Boolean)});assert(T,'tirage : 16 decks différents, adversaires de plus en plus forts');
assert(await p.locator('.ygbf').count()===31,'l’arbre est complet');await shot(p,'yg-tournoi');
await p.click('.yggo');await p.waitForFunction(()=>YG.S&&YG.S.q,null,{timeout:60000});assert(await d(()=>{const X=ygEnCours();return !!ygBtDuel(X)&&X.o.niv===0}),'duel du tournoi reconnu, même après une reprise');
await p.click('.ygh .pvi');await p.click('text=استسلم');await d(()=>{[...document.querySelectorAll('button')].find(b=>b.textContent==='آه').click()});await p.waitForSelector('.ygfin');assert(/فرصة وحدة/.test(await p.textContent('.ygfin'))&&await d(()=>ygD().bt.r===0&&ygD().bt.v===0&&ygD().bt.s==='c'&&sjL()[0].c==='البطولة'&&sjL()[0].m==='BlueEyes'),'première défaite : une deuxième chance, notée au سجل');await p.locator('.ygfin .pvb').nth(1).click();
const F=await d(()=>{const b=ygD().bt,o=[];for(let i=0;i<4;i++){o.push(ygBtFini(b,2).b?1:0);ygBtFini(b,0)}const g=b.s==='g'&&ygD().bh.g===1;const c=ygD().bt=ygBtNeuf(ygDeck('BlueEyes'));ygBtFini(c,1);const x=c.s;ygBtFini(c,1);PV.rr();return{o,g,x,s:c.s,n:ygD().bh.n}});assert(F.o.join()==='1,1,1,1'&&F.g&&F.x==='c'&&F.s==='p'&&F.n===2,'nul rejoué, coupe, élimination '+JSON.stringify(F));await wait(300);await shot(p,'yg-tournoi-fin');
assert(await d(()=>document.querySelector('#pv').scrollWidth<=innerWidth),'rien ne déborde');assert(!p.errs.length,'aucune erreur de page '+p.errs.join());await br.close()})().catch(e=>{console.log('ERR',e);process.exit(1)});
