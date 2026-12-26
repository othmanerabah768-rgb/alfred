// Jeux : counter et matchup (LoL / Wild Rift), patch des champions ⭐, conseils selon où on en est (sans spoilers), jeux à venir + durée.
const {chromium,assert,EXT,phone,A,wait,shot}=require('./outils.cjs');
const DD='https://ddragon.leagueoflegends.com',V='16.24.1';
const CH={Ahri:['Ahri','Mage'],Yasuo:['Yasuo','Fighter'],Malphite:['Malphite','Tank'],Annie:['Annie','Mage'],LeeSin:['Lee Sin','Fighter']};
const rep=b=>{const t=JSON.stringify(b);
 if(/HowLongToBeat/.test(t))return /Hades/.test(t)?'{"n":"Hades","main":22,"extra":48,"all":95}':'{"main":0}';
 if(/قلب على patch notes الرسمية/.test(t))return '## الملخص\n- Ahri: 🔴 nerf — مزال مزيانة\n- Yasuo: ⚪ ماتبدل والو\n## التفاصيل\n- Ahri Q damage 40 ← 35';
 if(/أحسن 4 counters/.test(t))return '## أحسن 4 counters\n- Malphite: الـ armor كيقتل Yasuo\n- Annie: stun قبل ما يدخل\n## Build\n- Plated Steelcaps';
 if(/والعدو فـ lane هو/.test(t))return '## الأفضلية\n- Malphite عندو الأفضلية\n## Build مبدل\n- Plated Steelcaps';
 if(/بلا spoilers/.test(t))return '## دابا\n- كمل Act 2 بالهدوء\n## ماتفوتش\n- Fox dens';
 return '## جواب\n- ok'};
(async()=>{const br=await chromium.launch(),p=await phone(br,{sess:false,ai:rep});
await p.route(DD+'/**',r=>{const u=r.request().url();if(u.endsWith('versions.json'))return r.fulfill({json:[V]});if(/champion\.json$/.test(u))return r.fulfill({json:{data:Object.fromEntries(Object.entries(CH).map(([id,[n,t]])=>[id,{id,name:n,tags:[t],image:{full:id+'.png'}}]))}});
 if(/\.png$/.test(u))return r.fulfill({status:200,contentType:'image/png',body:Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=','base64')});return r.fulfill({json:[]})});
await p.goto(A);await p.waitForSelector('.algb .pvb.g');
await p.evaluate(async V=>{await pvCreate('code-jeux-1',true);const t=today();PV.d.gm={L:[{k:'league of legends',n:'League of Legends',kind:'lol',d:t},{k:'ghost of tsushima',n:'Ghost of Tsushima',kind:'',d:t,st:'cur',vu:1},{k:'hades',n:'Hades',kind:'',vu:1,d:t,st:'next'},{k:'jeu inconnu',n:'Jeu Inconnu',kind:'',vu:1,d:t,st:'next'}],c:{},fav:{lol:['Ahri','Yasuo']},qa:{},pt:{lol:'16.23'}};
 alEnter(document.getElementById('pv'))},V);await wait(200);
// liste : jeux à venir avec durée, badge du patch
await p.evaluate(()=>PV.go('g'));await p.waitForFunction(()=>/22 ساعة/.test(document.querySelector('.pvc').textContent)&&(pvgD().L.find(g=>g.k==='jeu inconnu')||{}).hl,null,{timeout:8000});
const L=await p.textContent('.pvc');assert(/الألعاب الجاية · 2/.test(L)&&/⏱ ~22 ساعة/.test(L),'jeux à venir : groupe et total des heures');
assert(await p.evaluate(()=>{const G=pvgD();return G.L.find(g=>g.k==='hades').hl.all===95&&G.L.find(g=>g.k==='jeu inconnu').hl.main===0}),'durées HowLongToBeat gardées (jeu inconnu : 0)');
const nx=await p.evaluate(()=>[...document.querySelectorAll('.pvgi b')].map(b=>b.textContent));assert(nx.indexOf('Hades')<nx.indexOf('Jeu Inconnu'),'le plus court d’abord');
// ajout « plus tard »
await p.click('.pvgau button');await p.fill('.pvc .pvoin input','Hollow Knight');await p.click('.pvc .pvoin .pvb.g');assert(await p.evaluate(()=>pvgGame('hollow knight').st==='next'),'⏭ ajoute aux jeux à venir');
await p.evaluate(()=>{const G=pvgD();G.L.find(g=>g.k==='hollow knight').hl={main:27,extra:42,all:63,d:today(),web:true};G.lol=null;PV.gv=null;pvSv();PV.rr()});await wait(300);
// LoL : patch détecté au chargement des champions
await p.click('.pvgi:has-text("League of Legends")');await p.waitForSelector('.pvgpt:has-text("26.24")',{timeout:8000});
assert(/Patch 26\.24 خرج/.test(await p.textContent('.pvgpt')),'nouveau patch annoncé');await p.waitForFunction(()=>/الملخص/.test(document.querySelector('.pvc').textContent),null,{timeout:8000});
assert(EXT.some(x=>/patch 26\.24/.test(x)&&/Ahri, Yasuo/.test(x)),'patch : l’IA reçoit le patch et les ⭐');assert(await p.evaluate(()=>pvgD().pt.lol==='16.24'),'patch marqué comme vu');await shot(p,'30-patch');
// counter
await p.fill('.pvgcnt input','yasuo');await p.click('.pvgcnt .pvch button:has-text("Mid")');await p.press('.pvgcnt input','Enter');await p.waitForSelector('.pvgcc button',{timeout:8000});
assert(EXT.some(x=>/العدو اللي قدامي فـ lane فـ Mid: Yasuo/.test(x)&&/Ahri, Yasuo/.test(x)),'counter : adversaire, role et ⭐ envoyés');
const cc=await p.$$eval('.pvgcc button',b=>b.map(x=>x.textContent));assert(cc.join()==='Malphite,Annie','champions cités → boutons '+cc);await shot(p,'31-counter');
await p.click('.pvgcc button:has-text("Malphite")');await p.waitForFunction(()=>/الأفضلية/.test(document.querySelector('.pvc').textContent),null,{timeout:8000});
assert(EXT.some(x=>/أنا كنلعب Malphite والعدو فـ lane هو Yasuo/.test(x)),'matchup : build adapté demandé');assert(await p.evaluate(()=>PV.gv.ch==='Malphite'&&PV.gv.vs==='Yasuo'),'page Malphite contre Yasuo');await shot(p,'32-matchup');
// Ghost : où j'en suis
await p.evaluate(()=>{PV.gv=null;PV.rr()});await p.click('.pvgi:has-text("Ghost")');await p.fill('.pvgpr input','Act 2');await p.press('.pvgpr input','Enter');await p.waitForFunction(()=>/Fox dens/.test(document.querySelector('.pvc').textContent),null,{timeout:8000});
assert(await p.evaluate(()=>pvgGame('ghost of tsushima').pr==='Act 2'),'progression gardée');assert(EXT.some(x=>/وصلت لـ: «Act 2»/.test(x)&&/بلا spoilers/.test(x)),'conseils sans spoilers demandés');
const n=EXT.length;await p.evaluate(()=>PV.rr());await wait(300);assert(EXT.length===n,'réponse gardée, pas de nouvel appel');await shot(p,'33-progression');
// page d'un jeu à venir : durée
await p.evaluate(()=>{PV.gv={k:'hades'};PV.rr()});assert(/القصة: 22 ساعة · كلشي: 95 ساعة/.test(await p.textContent('.pvghl')),'durée sur la page du jeu');
const w=await p.evaluate(()=>[document.querySelector('.pvc').scrollWidth,document.querySelector('.pvc').clientWidth]);assert(w[0]<=w[1]+1,'pas de débordement');
await p.evaluate(()=>{PV.gv=null;PV.rr()});await wait(200);await shot(p,'34-liste');
assert(!p.errs.length,'aucune erreur de page');await br.close()})().catch(e=>{console.log('ERR',e);process.exit(1)});
