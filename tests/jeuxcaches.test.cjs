// Jeux cachés à la main (g.vu = 0) : derrière « ألعاب مخبية », rien de perdu, aucune recherche tant qu’ils sont cachés ; les autres se voient.
const {chromium,assert,EXT,phone,A,wait,shot}=require('./outils.cjs');
(async()=>{const br=await chromium.launch(),p=await phone(br,{sess:false,ai:()=>'## جواب\n- ok'}),W=[];
await p.route('https://en.wikipedia.org/**',r=>{W.push(decodeURIComponent(r.request().url()));return r.fulfill({json:{batchcomplete:true,query:{pages:[]}}})});
await p.goto(A);await p.waitForSelector('.algb .pvb.g');
await p.evaluate(async()=>{window.IAN=[];tvModele=async(s,u)=>{IAN.push(u);return '?'};await pvCreate('code-caches-1',true);const d=today(),G=(n,st,x)=>Object.assign({k:pvgKey(n),n,kind:pvgKind(n),d,st},pvgKind(n)?{}:{vu:0},x);
PV.d.gm={L:[G('League of Legends (PC)'),G('Wild Rift'),G('Ghost of Tsushima','cur',{pr:'Act 2'}),G('Hades','next'),G('Elden Ring','done',{fin:d,rate:5}),G('Clash of clans'),G('Jeu Inconnu','cur')],c:{},fav:{},qa:{'ghost of tsushima':[{q:'boss?',a:'- parry',d,web:true}]}};
PV.d.acc=[{id:'1',g:'clash of clans',n:'x',s:[{d,tier:'TH12',ch:[],x:[]}]}];alEnter(document.getElementById('pv'))});await wait(300);
const T=()=>p.$$eval('.pvgi b',b=>b.map(x=>x.textContent)),txt=s=>p.textContent(s),avant=await p.evaluate(()=>JSON.stringify(pvgD().L.filter(g=>!g.kind)));
assert(!/Ghost|Hades|Jeu Inconnu/.test(await txt('.pvc')),'accueil : aucun jeu caché');
await p.evaluate(()=>PV.go('g'));await wait(1500);
assert((await T()).sort().join()==='League of Legends (PC),Wild Rift','seulement LoL et Wild Rift '+await T());
assert(/5 لعبات/.test(await txt('.pvgau')),'« ألعاب مخبية » dit combien');await shot(p,'70-jeux');
const lib=()=>W.concat(EXT).filter(x=>/ghost|hades|elden|inconnu|clash/i.test(x)).length;
await p.click('.pvgau button');await wait(1500);const L=await T();assert(L.length===5&&!L.some(x=>/Wild|League/.test(x)),'les 5 autres sont là');await shot(p,'71-autres');
assert(!await p.$('.pvgau'),'une seule entrée');assert(!lib()&&!(await p.evaluate(()=>IAN.length)),'aucune recherche ni IA pour les jeux cachés');
assert(await p.evaluate(a=>JSON.stringify(pvgD().L.filter(g=>!g.kind).map(g=>{const x={...g};if(x.k==='clash of clans'){delete x.im;delete x.il}return x}))===a,avant),'données intactes');
// Alfred
assert(await p.evaluate(()=>{const s=pvoSys(1)+hdLike().join();return /Wild Rift/.test(s)&&!/Ghost of T|Hades|Elden|TH12|Jeu Inconnu/.test(s)}),'Alfred n’en parle pas de lui-même');
assert(await p.evaluate(()=>lnJeux('kifach nghleb boss f ghost of tsushima').length===1),'nommé : Alfred le retrouve');
// ouvrir, retour, ramener, recacher
await p.click('.pvgi:has-text("Ghost")');await p.waitForSelector('.pvgvu');assert(await p.inputValue('.pvgpr input')==='Act 2'&&/parry/.test(await txt('.pvc')),'page du jeu complète');await shot(p,'72-page');
await p.click('.pvgtop .pvi');assert((await T()).length===5,'retour vers « ألعاب مخبية »');
await p.click('.pvgi:has-text("Ghost")');await p.click('.pvgvu');await p.click('.pvgtop .pvi');assert((await T()).includes('Ghost of Tsushima')&&(await T()).length===3,'ramené dans la liste');
assert(await p.evaluate(()=>/Ghost/.test(pvoSys(1))),'et Alfred en parle de nouveau');
await p.click('.pvgi:has-text("Ghost")');await p.click('.pvgvu');await p.click('.pvgtop .pvi');await p.click('.pvgtop .pvi');assert((await T()).length===2,'recaché');
assert(await p.evaluate(()=>{const g=pvgGame('hades');delete g.vu;const r=pvgVis(g);g.vu=0;return r}),'sans choix de sa part, un jeu se voit');
// LoL absent : proposé
await p.evaluate(()=>{const G=pvgD();G.L=G.L.filter(g=>g.kind!=='lol');PV.rr()});assert(/＋ League of Legends/.test(await txt('.pvc'))&&!/＋ (Wild|Ghost)/.test(await txt('.pvc')),'LoL proposé s’il manque');
await p.setViewportSize({width:320,height:640});for(const v of [null,{au:1},{k:'hades'}]){await p.evaluate(v=>{PV.gv=v;PV.rr()},v);assert(await p.evaluate(()=>{const b=document.querySelector('.pvc');return b.scrollWidth<=b.clientWidth}),'320 px : rien ne dépasse')}
assert(!p.errs.length,'aucune erreur de page');await br.close()})().catch(e=>{console.log('ERR',e);process.exit(1)});
