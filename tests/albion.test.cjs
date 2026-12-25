// Albion Online : armes et sorts du jeu (arabe officiel), tenues des gagnants, builds par activité avec les vrais sorts, données trop vieilles jamais montrées.
const {chromium,assert,phone,A,wait,shot}=require('./outils.cjs'),fs=require('fs'),path=require('path'),R=path.join(__dirname,'..','albion'),J=n=>JSON.parse(fs.readFileSync(R+'/'+n+'.json','utf8'));
(async()=>{const D=J('objets'),S=J('sorts'),B0=J('builds'),O=Object.entries(D.o);
// fichiers
const arme=O.filter(([,o])=>/^T\d_(2H|MAIN)_/.test(o.t));
assert(arme.length>=130&&O.every(([,o])=>Object.values(o.s||{}).flat().every(s=>S[s])),'armes et sorts : tout se tient');
assert(arme.every(([,o])=>o.s&&o.s.Q&&o.s.W&&o.s.E&&o.s.E.length===1&&o.s.P),'chaque arme : Q, W, un seul E, passifs '+arme.filter(([,o])=>!(o.s&&o.s.E&&o.s.E.length===1)).map(x=>x[0]));
assert(!Object.values(S).some(s=>/[${}]|\[\/?[a-z]+\]/.test(s.d+s.t))&&Object.values(S).filter(s=>/[\u0621-\u064A]/.test(s.t)).length>450,'textes propres, en arabe');
assert(D.o['2H_BOW_AVALON'].n==='Mistpiercer'&&D.o.MAIN_CURSEDSTAFF_AVALON.n==='Shadowcaller'&&/\d/.test(S.BOLTSHOT.d),'Mistpiercer et Shadowcaller');
assert(Object.keys(B0).join()==='d0,d1,n,w'&&Object.values(B0.w).every(w=>Object.values(w).every(x=>x.n>=5&&x.B.length&&x.T.length===7&&x.B.every(b=>b[1].every(i=>/^[A-Z0-9_]*$/.test(i))))),'combats : seulement des objets, aucun joueur, jamais moins de 5');
const IO=J('images-objets'),IS=J('images-sorts'),sans=[...O.filter(([,o])=>!IO[o.t]).map(x=>x[1].n),...Object.keys(S).filter(k=>!IS[k])];assert(sans.length<=2,'une image par objet et par sort, sauf '+sans);
// écran
const L=[];const br=await chromium.launch(),p=await phone(br,{sess:false,groq:b=>{L.push(JSON.stringify(b));return '- Lucent Hawk و Assassin Jacket TESTBUILD【1†L1】'}});p.setDefaultTimeout(12000);
const auj=new Date().toISOString().slice(0,10),x={n:12,B:[[7,['','HEAD_LEATHER_SET3','ARMOR_LEATHER_SET3','SHOES_LEATHER_SET3','CAPEITEM_KEEPER','POTION_HEAL','MEAL_OMELETTE']]],T:[[],[['HEAD_LEATHER_SET3',80]],[['ARMOR_LEATHER_SET3',75]],[],[],[],[]]};let d1=auj;
await p.context().route(/albion\/builds\.json/,r=>r.fulfill({json:{d0:d1,d1,n:12,w:{'2H_BOW_AVALON':{s:x}}}}));
/* le service d’images ne répond pas (comme sur son téléphone) : Alfred a ses copies */await p.context().route('https://render.albiononline.com/**',r=>r.abort());
await p.goto(A);await p.waitForSelector('.algb .pvb.g');
await p.evaluate(async()=>{await pvCreate('code-ao-1',true);PV.d.gm={L:[{k:pvgKey('Albion Online'),n:'Albion Online',kind:'',d:today()},{k:pvgKey('Genshin Impact'),n:'Genshin Impact',kind:'',d:today()}],c:{},fav:{},qa:{}};alEnter(document.getElementById('pv'))});
const go=v=>p.evaluate(v=>{PV.go('g');PV.gv=v;PV.rr()},v),k='albion online',T=()=>p.textContent('.pvc');
await go({k});await p.waitForSelector('.jlgr .pvcard');assert((await p.$$('.jlgr .pvcard')).length===6&&/Tracking[\s\S]*Mists[\s\S]*Corrupted[\s\S]*Gank[\s\S]*ZvZ/.test(await p.textContent('.pvgtb')),'page du jeu : six familles, boutons d’Albion');
await p.waitForFunction(()=>/TESTBUILD/.test(document.body.textContent));L.length=0;
// chaque activité : un build par rôle ; la réponse d’avant (healer seulement) n’est plus montrée
await p.evaluate(()=>{pvgD().c['albion online|Tracking|4']={t:'- VIEUXHEALER',d:today(),web:true,src:[]}});
await go({k,t:'Tracking'});await p.waitForFunction(()=>/TESTBUILD/.test(document.body.textContent));assert(L.length&&['Tank','Healer','melee','ranged','Support','Solo'].every(x=>L[0].includes(x))&&!/VIEUXHEALER/.test(await T()),'Tracking : tous les rôles demandés');L.length=0;
await go({k,t:'PvP solo'});await p.waitForFunction(()=>/TESTBUILD/.test(document.body.textContent));assert(L.length&&/Bruiser/.test(L[0])&&!/Support/.test(L[0]),'PvP solo : pas de rôles de groupe');assert(await p.$$eval('.pvocn',s=>s.length===2&&s.every(x=>getComputedStyle(x).whiteSpace==='nowrap'&&x.querySelector('img')&&/^(Lucent|Assassin)$/.test(x.textContent))),'image collée à son nom');L.length=0;
await p.click('.jlgr .pvcard >> nth=0');await p.waitForSelector('.aoi');assert((await p.$$('.aoi')).length>=130,'toutes les armes');await p.waitForFunction(()=>{const L=[...document.querySelectorAll('.aoi img')];return L.filter(i=>!/^data:image\/webp/.test(i.src)).length<=1&&L.length>99});assert(await p.$eval('.aoi img',i=>i.decode().then(()=>i.naturalWidth>90))&&(await p.$$('.aoi .bqph')).length<=1,'images des armes, sans le service en ligne');
await p.fill('.pvcard input','mistp');assert((await p.$$('.aoi')).length===1,'recherche');await p.click('.aoi');await p.waitForSelector('.aos .aor');
assert((await p.$$eval('.aos .aol',b=>b.map(x=>x.textContent))).join()==='Q,W,E,Passive'&&/Lucent Hawk[\s\S]*30s[\s\S]*صقر متوهج/.test(await p.textContent('.aos')),'sorts : E d’abord, recharge, arabe');
await p.waitForFunction(()=>[...document.querySelectorAll('.aos img')].every(i=>/webp/.test(i.src)));assert(await p.$('.bqkn img.aok'),'image à côté de l’explication du sort');await p.click('.aos .bqs >> nth=0');assert(/Multishot[\s\S]*مخروط/.test(await p.textContent('.aos')),'un autre sort');
await p.click('.aos button:has-text("English")');assert(/cone in front of you/.test(await p.textContent('.aos')),'texte anglais');
await p.waitForSelector('.aob .aox');assert(/12 ربحة[\s\S]*Healing Potion[\s\S]*80%/.test(await p.textContent('.aop'))&&/Europe/.test(await p.textContent('.aop')),'tenues des gagnants, avec la source');await shot(p,'98-albion');
await p.evaluate(()=>{AO_IM=null});assert(!L.length,'aucune demande à l’IA avant un bouton');
await p.click('button:has-text("Tracking")');await p.waitForFunction(()=>/TESTBUILD/.test(document.body.textContent));
assert(/Mistpiercer/.test(L[0])&&/Lucent Hawk/.test(L[0])&&/Tracking/.test(L[0])&&!/Q > E/.test(L[0]),'build demandé avec les vrais sorts');
await p.waitForSelector('.pvgr img.pvoic');assert((await p.$$eval('.pvgr img.pvoic',b=>b.map(x=>x.src))).filter(u=>/^data:image\/webp/.test(u)).length===2,'images dans la réponse');
await p.click('.aox:has-text("Assassin Jacket") >> nth=0');await p.waitForFunction(()=>/Assassin Jacket/.test(document.querySelector('.pvgh').textContent));assert(!await p.$('.aop')&&await p.$('.aos'),'une pièce s’ouvre, avec ses sorts');
// vieilles données
await p.evaluate(()=>{AO.builds=Promise.resolve({d0:'2026-01-02',d1:'2026-01-02',n:12,w:{'2H_BOW_AVALON':{}}})});
await go({k,bq:'ao:arme:2H_BOW_AVALON'});await p.waitForFunction(()=>/قدامت/.test(document.body.textContent));assert(!await p.$('.aox'),'combats trop vieux : pas montrés');
await go({k,bq:'ao:arme:MAIN_CURSEDSTAFF_AVALON'});await p.waitForSelector('.aos');assert(/Inner Shadow/.test(await T()),'Shadowcaller');
// un autre jeu garde ses boutons
await go({k:'genshin impact'});await p.waitForSelector('.pvgtb');assert(!/Tracking/.test(await p.textContent('.pvgtb')),'autre jeu : inchangé');
for(const w of [320,390]){await p.setViewportSize({width:w,height:800});for(const v of [{k},{k,bq:'ao:arme'},{k,bq:'ao:arme:2H_BOW_AVALON'}]){await go(v);await wait(300);const q=await p.evaluate(()=>{const c=document.querySelector('.pvc');return c.scrollWidth-c.clientWidth});assert(q<=0,'pas de débordement '+(v.bq||'jeu')+' '+w)}}
assert(!p.errs.length,'aucune erreur de page');await br.close()})().catch(e=>{console.log('ERR',e);process.exit(1)});
