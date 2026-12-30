// ضامة à l’écran : réglages, partie jouée au doigt, prise en plusieurs sauts, reprise, النفخ, nulle, fin.
const {chromium,assert,phone,A,wait,shot}=require('./outils.cjs');
(async()=>{const br=await chromium.launch(),p=await phone(br,{sess:false}),d=(f,x)=>p.evaluate(f,x);
await p.addInitScript(()=>{const f=window.setTimeout.bind(window);window.setTimeout=(g,ms,...a)=>f(g,ms<4000?ms/10:ms,...a)});
await p.goto(A);await p.waitForSelector('.algb .pvb.g');await d(async()=>{await pvCreate('code-plateau-1',true);alEnter(document.getElementById('pv'))});await wait(300);
await d(()=>PV.go('p'));assert(/ضامة/.test(await d(()=>document.getElementById('pv').textContent)),'ضامة est dans الأقسام');await d(()=>{plD().vit=2;PV.go('da')});await shot(p,'da-page');assert(await d(()=>daG().niv===1&&!daG().nf),'niveau moyen, النفخ éteint au départ');
await p.click('text=القوانين كاملين');assert(await p.locator('.plrg li').count()===10,'règles écrites');await shot(p,'da-regles');await d(()=>alBack());
/* l’écran montre exactement la table des règles */
const pareil=()=>d(()=>{const w=document.querySelector('.plda'),S=w._S,L=[...w.querySelectorAll('.dap:not(.parti):not(.souffle)')];return L.length===S.b.filter(Boolean).length&&L.every(x=>{const c=parseFloat(x.style.left)/12.5,r=parseFloat(x.style.top)/12.5;return S.b[r*4+(c>>1)]===+x.dataset.v})});
const toi=ms=>p.waitForFunction(()=>{const w=document.querySelector('.plda');return !w||w.querySelector('.ygfin')||w._S.j[w._S.q].t==='h'&&/دور/.test(w.querySelector('.plms').textContent)},null,{timeout:ms||15000});
const q=i=>p.locator('.daq').nth(i).click();
await p.click('.yggo');await toi();await shot(p,'da-jeu');for(const [x,y] of [[360,640],[390,844]]){await p.setViewportSize({width:x,height:y});await wait(80);if(x===360)await shot(p,'da-petit');assert(await d(()=>{const w=document.querySelector('.plda'),b=w.querySelector('.plba').getBoundingClientRect();return b.bottom<=innerHeight+1&&w.scrollWidth<=innerWidth&&w.scrollHeight<=innerHeight+1}),x+'×'+y+' : tout est visible')}
await q(20);assert(await p.locator('.daq.but').count()===2-await d(()=>daRC(20)[1]===0?1:0),'les cases possibles s’allument');await q(16);await wait(30);await toi();assert(await d(()=>document.querySelector('.plda')._S.n===2),"il a joué, le téléphone aussi");assert(await pareil(),'l’écran suit les règles');assert(await d(()=>!!daTete.w&&!daTete.non),'le téléphone réfléchit à part');
/* reprise */
const av=await d(()=>JSON.stringify(document.querySelector('.plda')._S.b));await d(()=>document.querySelector('.plda')._sort());await d(()=>PV.go('da'));await shot(p,'da-reprise');await p.click('.ygsu .pvb:has-text("كمل")');await toi();assert(await d(()=>JSON.stringify(document.querySelector('.plda')._S.b))===av,'reprise telle quelle');
/* jouée jusqu’au bout en touchant les cases */
const joue=async max=>{for(let k=0;k<max;k++){await toi(20000);if(await p.locator('.plda .ygfin').count())return'fin';if(k%9===0&&!await pareil())return'écart';await d(()=>{const w=document.querySelector('.plda'),S=w._S,L=daTous(S),m=daCherche(S.b,S.q,{p:4,b:20,g:7}).m||L[0],n=S.n,t=i=>w.querySelectorAll('.daq')[i].click();t(m.f);for(const x of m.p){if(S.n!==n)break;if(!w.querySelectorAll('.daq')[x].classList.contains('but'))break;t(x)}});await wait(15)}return'long'};
const r=await joue(400);assert(r==='fin','partie jouée jusqu’au bout : '+r);await wait(100);await shot(p,'da-fin');assert(await d(()=>sjN(sjTot('da'))===1&&!localStorage.getItem('alf-da')),'résultat compté une fois, partie oubliée');
/* table montée à la main */
const table=async(L,o)=>{await d(([L,o])=>{document.querySelectorAll('.plda').forEach(x=>x.remove());const S=daNeuf(o.j||[{t:'h',n:'أنا'},{t:'b',n:'كريم',v:1}],{nf:o.nf||0});S.b.fill(0);L.forEach(([r,c,v])=>S.b[r*4+(c>>1)]=v);S.n=9;S.h=[daCle(S.b,0)];daJeu(S)},[L,o||{}]);await toi()};
const I=(r,c)=>r*4+(c>>1);
/* deux chemins : il choisit au milieu de la prise */
await table([[5,3,1],[6,6,1],[4,4,-1],[2,4,-1],[2,6,-1],[0,0,-1]]);assert(await p.locator('.daq.doit').count()===1&&/ضروري تاكل جوج/.test(await p.locator('.plms').innerText()),'prise obligatoire annoncée');await q(I(6,6));assert(/ضروري/.test(await p.locator('.plms').innerText()),'une autre pièce est refusée, et il dit pourquoi');
await q(I(5,3));await q(I(3,5));await wait(40);assert(await p.locator('.daq.but').count()===2,'deux suites possibles');await shot(p,'da-prise');await q(I(1,7));await p.waitForFunction(()=>document.querySelector('.plda')._S.n>9);assert(await d(()=>{const S=document.querySelector('.plda')._S;return S.b[2*4+2]===-1||S.n>10}),'la suite choisie est jouée');await toi();assert(await pareil(),'pièces prises enlevées');
/* النفخ */
await table([[4,2,1],[4,6,1],[5,3,1],[7,7,1],[3,1,-1],[0,0,-1],[0,4,-1]],{nf:1});assert(await p.locator('.daq.doit').count()===0,'avec النفخ, il ne prévient pas');await q(I(4,6));await q(I(3,5));await p.waitForFunction(()=>document.querySelector('.plda')._S.n===11,null,{timeout:15000});assert(await d(()=>!document.querySelector('.plda')._S.b.some((v,i)=>v===1&&i===4*4+1)),'le téléphone a soufflé la pièce');await toi();assert(await pareil(),'l’écran suit');
const J2=[{t:'h',n:'أنا'},{t:'h',n:'لاعب 2'}];await table([[4,2,1],[4,6,1],[5,3,1],[7,7,1],[3,1,-1],[0,0,-1],[0,4,-1]],{nf:1,j:J2});await q(I(4,6));await q(I(3,5));await p.waitForSelector('.daq.faute');await shot(p,'da-nfikh');await p.click('.plbt .pvb');await p.waitForFunction(()=>!document.querySelector('.plda')._S.nf);await wait(150);assert(await d(()=>{const S=document.querySelector('.plda')._S;return S.q===1&&!S.b[17]})&&await pareil(),'entre amis : il souffle, puis il joue');
/* nulle proposée */
await table([[7,7,2],[0,2,-2]]);await p.click('.plda .plh [aria-label="الاختيارات"]');await p.click('text=اقترح التعادل');await p.waitForSelector('.plda .ygfin');assert(await d(()=>sjTot('da').d>=1),'nulle acceptée et notée');
/* ضامة */
await table([[1,1,1],[7,3,2],[5,5,-1],[3,7,-1],[0,6,-1],[2,2,-2]]);await shot(p,'da-malika');
assert(!p.errs.length,'aucune erreur de page '+p.errs.join());await br.close()})().catch(e=>{console.log('ERR',e);process.exit(1)});
