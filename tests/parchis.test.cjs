// بارشيسي à l’écran : réglages, plateau, partie jouée en touchant les pièces, reprise, fin.
const {chromium,assert,phone,A,wait,shot}=require('./outils.cjs');
(async()=>{const br=await chromium.launch(),p=await phone(br,{sess:false}),d=(f,x)=>p.evaluate(f,x);
/* le temps passe dix fois plus vite : mêmes étapes, même ordre */
await p.addInitScript(()=>{const f=window.setTimeout.bind(window);window.setTimeout=(g,ms,...a)=>f(g,ms<4000?ms/10:ms,...a)});
await p.goto(A);await p.waitForSelector('.algb .pvb.g');await d(async()=>{await pvCreate('code-plateau-1',true);alEnter(document.getElementById('pv'))});await wait(300);
await d(()=>PV.go('p'));const t=await d(()=>document.getElementById('pv').textContent);assert(/بارشيسي/.test(t)&&/مونوبولي/.test(t),'les deux jeux sont dans الأقسام');
const joue=async(ms,stop,f)=>{const t=Date.now();while(Date.now()-t<ms){if(stop&&await d(stop))return;const r=await d(f);if(r==='fin')return r;await wait(15)}return'temps'};
/* ---- بارشيسي ---- */
await d(()=>{plD().vit=2;PV.go('pc')});assert(await d(()=>plD().pc.rg==='m'),'règlement marocain par défaut');await shot(p,'pc-page');
/* plateau : chaque case à sa place, deux cases qui se suivent se touchent */
assert(await d(()=>{const V=new Set();for(let k=0;k<4;k++)for(let q=1;q<72;q++){const a=pcXY(k,q),b=pcXY(k,q+1);if(q<65)V.add(a[0]+','+a[1]);if(q<71&&Math.hypot(a[0]-b[0],a[1]-b[1])>112)return false}return V.size===68&&pcXY(0,1)[0]===650&&pcXY(1,1).join()===pcTourne(...pcXY(0,1).slice(0,2),1).concat(1).join()}),'68 cases dessinées, chemin sans saut');
await p.click('text=القوانين كاملين');assert(await p.locator('.plrg li').count()>=9,'règles écrites');await d(()=>alBack());
await d(()=>{const s=document.querySelectorAll('.plpl select');s[1].value='b';s[1].dispatchEvent(new Event('change'))});await d(()=>{const s=document.querySelectorAll('.plpl select');s[2].value='b';s[2].dispatchEvent(new Event('change'))});
await p.click('.yggo');await p.waitForSelector('.plpc .plbt .pvb',{timeout:30000});
const pc=()=>{const w=document.querySelector('.plpc');if(!w)return'fin';if(w.querySelector('.ygfin'))return'fin';const b=w.querySelector('.plbt .pvb');if(b){b.click();return}const g=[...w.querySelectorAll('.pcp.peut')];if(g.length){const r=g[Math.random()*g.length|0].getBoundingClientRect();w.querySelector('svg').dispatchEvent(new MouseEvent('click',{clientX:r.left+r.width/2,clientY:r.top+r.height/2,bubbles:true}));window.nbT=(window.nbT||0)+1}};
await joue(40000,()=>{const S=document.querySelector('.plpc')._S;return window.nbT>0&&S.n>50&&document.querySelectorAll('.pcp.peut').length>1},pc);await shot(p,'pc-jeu');await p.setViewportSize({width:360,height:640});await wait(100);await shot(p,"pc-petit");assert(await d(()=>{const w=document.querySelector(".plpc"),b=w.querySelector(".plba").getBoundingClientRect();return b.bottom<=innerHeight+1&&w.scrollWidth<=innerWidth}),"petit écran : tout est visible");await p.setViewportSize({width:390,height:844});
assert(await d(()=>window.nbT>0),'il choisit en touchant une pièce');
/* débordement, et reprise de la même partie */
assert(await d(()=>document.querySelector('.plpc').scrollWidth<=innerWidth&&document.querySelector('.pcsv').getBoundingClientRect().width>340),'le plateau tient dans l’écran');
await d(()=>{document.querySelector('.plpc')._sort()});await wait(150);const G0=await d(()=>localStorage.getItem('alf-pc'));await p.click('text=كمل اللعب');await wait(60);assert(await d(g=>{const S=document.querySelector('.plpc')._S,o=JSON.parse(g).S;return JSON.stringify(S.j)===JSON.stringify(o.j)&&S.h>=o.h},G0),'reprise de la partie');
/* la fin plus vite : il ne lui reste que peu de cases */await d(()=>{document.querySelector('.plpc')._sort();const e=plLit('alf-pc');e.S.p.forEach(L=>{L[0]=L[1]=L[2]=72});e.S.ph='lance';e.S.cp=[];plGarde('alf-pc',e.S);PV.rr()});await p.click('text=كمل اللعب');const r=await joue(40000,null,pc);assert(r==='fin','partie de بارشيسي jouée jusqu’au bout');
if(r==='fin'){assert(await d(()=>{const s=sjTot('pc');return s.w+s.l===1}),'résultat compté une fois');await shot(p,'pc-fin');await d(()=>[...document.querySelectorAll('.ygfin .pvb')].pop().click());assert(!await d(()=>localStorage.getItem('alf-pc')),'partie finie oubliée')}
assert(!p.errs.length,'aucune erreur de page '+p.errs.join());await br.close()})().catch(e=>{console.log('ERR',e);process.exit(1)});
