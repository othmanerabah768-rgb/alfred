// E-Sports : guide de chaque jeu (histoire, façon de jouer, conseils de l’étape choisie), sans IA ; autre jeu : une seule recherche ; LoL et Wild Rift intacts ; noms des sections.
const {chromium,assert,EXT,phone,A,wait,shot}=require('./outils.cjs');
(async()=>{const br=await chromium.launch(),p=await phone(br,{sess:false,ai:b=>/HowLongToBeat/.test(JSON.stringify(b))?'{"main":0}':'## لمحة على القصة\n- REPONSE'}),d=(f,x)=>p.evaluate(f,x);p.setDefaultTimeout(10000);
await p.goto(A);await p.waitForSelector('.algb .pvb.g');
const N=['Ghost of Tsushima','Red Dead Redemption 2','GTA V','Marvels spider man','Clash of Clans','Clash royal','eFootball','Albion Online'];
await d(async N=>{await pvCreate('code-dalil-1',true);const c=await caches.open('img-alfred');for(const u of ['jeux/gta/x.json?v=1','jeux/couvertures/gtav.webp','albion/builds.json?v=1','lol/pc.json?v=1'])await c.put(u,new Response('x'));PV.d.gm={L:[...N,'Machin Truc','Genshin Impact','Wild Rift'].map(n=>({k:pvgKey(n),n,kind:pvgKind(n),d:today()})),c:{},fav:{},qa:{}};alEnter(document.getElementById('pv'))},N);await wait(200);
const go=k=>d(k=>{PV.go('g');PV.gv={k:pvgKey(k)};PV.rr()},k),txt=s=>p.textContent(s);
// contenu
const C=await d(N=>({f:N.filter(n=>!dlDe({k:pvgKey(n)})),x:DL.filter(D=>!D.h.length||D.j.length<6||D.m.length<4||D.m.some(m=>m[1].length<4||m[1].some(t=>!PVO_AR.test(t)))).map(D=>D.s),non:['Spider-Man 2','Marvel\'s Spider-Man: Miles Morales','GTA IV','Red Dead Redemption','Tekken 8','Football Manager'].filter(n=>dlDe({k:pvgKey(n)})),oui:['Marvel\'s Spider-Man','GTA 5','Grand Theft Auto V','Clash Royale','eFootball 2027','RDR2'].filter(n=>!dlDe({k:pvgKey(n)}))}),N);
assert(!C.f.length&&!C.x.length&&!C.non.length&&!C.oui.length,'huit guides complets, bons noms '+JSON.stringify(C));
// chaque jeu : tout est là, sans IA
for(const n of N){EXT.length=0;await go(n);await p.waitForSelector('.dlm');assert(await p.$('.dlh .dlp')&&await p.$('.dlj .pvokv')&&!await p.$('.dlm .pvokv, .dlm .pvob')&&!await p.$('.jlgr'),n+' : histoire, façon de jouer, aucun conseil avant le choix');assert(!EXT.some(x=>!/HowLongToBeat/.test(x)),n+' : sans IA')}
// étape
await go('Red Dead Redemption 2');await shot(p,'dalil-1');await p.click('.dlc button:has-text("Chapter 2")');assert(/Jack Hall/.test(await txt('.dlm'))&&!/Beaver|Guarma|Our Best/.test((await txt('.dlm')).replace(await txt('.dlc'),''))&&await d(()=>pvgGame('red dead redemption 2').et===1),'conseils de l’étape choisie seulement, choix gardé');
await p.evaluate(()=>document.querySelector('.dlm').scrollIntoView());await shot(p,'dalil-2');
const K=await d(()=>{const g=pvgGame('red dead redemption 2'),a=JSON.stringify(dlSu(g));g.et=null;const b=JSON.stringify(dlSu(g));g.et=1;return[a,b]});assert(/Jack Hall/.test(K[0])&&!/Our Best/.test(K[0])&&!/Jack Hall/.test(K[1])&&/Arthur Morgan/.test(K[1]),'Alfred ne connaît que cette étape');
await d(()=>{const g=pvgGame('ghost of tsushima');g.st='done';PV.gv={k:g.k};PV.rr()});assert(/New Game\+/.test(await txt('.dlm')),'jeu fini : dernière étape');
// jeu sans guide
EXT.length=0;await go('Genshin Impact');await p.waitForFunction(()=>/REPONSE/.test(document.querySelector('.pvc').textContent));assert(EXT.filter(x=>/لمحة على القصة/.test(x)&&/بلا spoilers/.test(x)).length===1&&EXT.length===1,'autre jeu : une seule recherche');
await p.fill('.pvgpr input','AR 20');await p.press('.pvgpr input','Enter');await p.waitForFunction(()=>document.querySelectorAll('.pvgr').length===2&&/REPONSE/.test(document.querySelectorAll('.pvgr')[1].textContent));assert(EXT.some(x=>/واصل لـ: «AR 20»/.test(x)),'jeu sans fin : conseils pour son niveau');
// Wild Rift et sections
await go('Wild Rift');await p.waitForSelector('.pvgcnt');assert(!await p.$('.dl')&&await p.$('.pvgch'),'Wild Rift inchangé');
assert((await d(async()=>(await (await caches.open('img-alfred')).keys()).map(r=>r.url.replace(/.*alfred\//,'')).filter(u=>/jeux|builds|lol.pc/.test(u)).join()))==='jeux/couvertures/gtav.webp,lol/pc.json?v=1','anciennes images oubliées, les autres gardées');
await d(()=>{PV.gv=null;PV.go('g')});await wait(200);assert((await p.$$('.pvgi')).length===11&&!await p.$('.pvgau'),'tous ses jeux se voient');await shot(p,'dalil-3');
await d(()=>PV.go('p'));const G=await p.$$eval('.alh',h=>h.map(x=>x.textContent));assert(G.includes('الألعاب')&&G.includes('وقت الراحة')&&/E-Sports/.test(await txt('.pvc'))&&await d(()=>AL_GR.find(g=>g[0]==='وقت الراحة')[1].map(a=>a[0]).join())==='g,rd,nt','sections '+G);await p.evaluate(()=>document.querySelector('.altile[data-s=g]').scrollIntoView());await shot(p,'dalil-4');
for(const w of [320,390]){await p.setViewportSize({width:w,height:760});for(const n of N){await go(n);await p.waitForSelector('.dlm');await p.click('.dlc button >> nth=2');assert(await d(()=>{const c=document.querySelector('.pvc');return c.scrollWidth<=c.clientWidth}),n+' '+w+' px : rien ne dépasse')}}
assert(!p.errs.length,'aucune erreur de page');await br.close()})().catch(e=>{console.log('ERR',e);process.exit(1)});
