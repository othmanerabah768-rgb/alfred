// Boutons de conseils selon la nature du jeu : foot sans combat, jeu inconnu classé une fois par l’IA, choix à la main.
const {chromium,assert,EXT,phone,A,wait,shot}=require('./outils.cjs');
let code='course';
const rep=b=>{const t=JSON.stringify(b);if(/classify video games/.test(t))return '{"type":"'+code+'"}';if(/HowLongToBeat/.test(t))return '{"main":12,"extra":20,"all":30}';return '## نصائح\n- نصيحة'};
(async()=>{const br=await chromium.launch(),p=await phone(br,{sess:false,ai:rep});p.setDefaultTimeout(10000);
await p.goto(A);await p.waitForSelector('.algb .pvb.g');
await p.evaluate(async()=>{await pvCreate('code-types-1',true);const d=today(),j=(n,x)=>Object.assign({k:pvgKey(n),n,kind:pvgKind(n),d},x);
 PV.d.gm={L:[j('eFootball'),j('Ghost of Tsushima'),j('Zorblax Turbo'),j('Machin Truc'),j('Wild Rift')],c:{'efootball|القتال|4':{t:'VIEUXCOMBAT',d,web:true},'efootball|بداية|4':{t:'GARDE',d,web:true}},fav:{},qa:{}};alEnter(document.getElementById('pv'))});await wait(200);
const T=()=>p.$$eval('.pvgtb button',b=>b.map(x=>x.textContent.replace(/[^\u0600-\u06ffA-Za-zé\- ]/g,'').trim())),go=k=>p.evaluate(k=>{PV.go('g');PV.gv={k};PV.rr()},k),ty=k=>p.evaluate(k=>pvgGame(k).ty||'',k),nIA=()=>EXT.filter(x=>/classify video games/.test(x)).length;
// noms connus
const N={'eFootball 2026':'foot','EA SPORTS FC 26':'foot','PES 2021':'foot','Football Manager 2026':'simu','Rocket League':'sport','NBA 2K26':'sport','Gran Turismo 7':'course','Forza Horizon 5':'course','Mario Kart World':'course','Super Mario Odyssey':'plat','Tekken 8':'combat','Call of Duty Mobile':'tir','Call of Duty: Warzone':'br','PUBG Mobile':'br','Free Fire':'br','Mobile Legends: Bang Bang':'moba','Clash of Clans':'strat','Clash Royale':'cartes','Minecraft':'survie','Resident Evil 4':'horreur','Genshin Impact':'gacha','Final Fantasy XIV':'gacha','Final Fantasy XVI':'rpg','Elden Ring':'rpg','GTA V':'monde','Red Dead Redemption 2':'monde','God of War':'aventure','The Last of Us':'aventure','Hollow Knight':'aventure','Horizon Zero Dawn':'aventure','Among Us':'party','Stardew Valley':'simu','Candy Crush Saga':'puzzle','Trust Fall':''};
const r=await p.evaluate(L=>L.map(n=>[n,pvgTy({k:pvgKey(n),kind:pvgKind(n)})]),Object.keys(N));const faux=r.filter(([n,t])=>t!==N[n]);assert(!faux.length,'type reconnu par le nom '+JSON.stringify(faux));
const S=await p.evaluate(()=>({dbl:Object.entries(PVG_TY).filter(([,x])=>new Set(x.T.map(y=>y[1])).size!==x.T.length||x.T.length<5).map(x=>x[0]),en:Object.keys(PVG_TY).sort().join()===Object.keys(PVG_TYEN).sort().join(),nom:PVG_NOM.every(x=>PVG_TY[x[0]]),ic:[...new Set(Object.values(PVG_TY).flatMap(x=>x.T.map(y=>y[0].replace('\ufe0f',''))))].filter(i=>!AL_EM.includes(i))}));
assert(!S.dbl.length&&S.en&&S.nom&&!S.ic.length,'types complets, boutons uniques, icônes connues '+JSON.stringify(S));
// foot
await go('efootball');await p.waitForSelector('.pvgtb');assert(!await p.$('.pvgr'),'aucun bouton ouvert tout seul');await p.click('.pvgtb button:has-text("بداية")');await p.waitForSelector('.pvgr');let t=await T();assert(t.includes('التشكيلة')&&t.includes('الدفاع')&&!t.some(x=>/القتال|أسرار|Troph/.test(x)),'eFootball : boutons de foot '+t.join('، '));
assert(EXT.every(x=>/HowLongToBeat/.test(x))&&/GARDE/.test(await p.textContent('.pvgr')),'jeu connu : l’IA n’est pas appelée, la bonne réponse gardée reste');assert(await p.evaluate(()=>!pvgD().c['efootball|القتال|4']),'réponse de combat retirée');
assert(!await p.$('.pvgpr')&&!await p.$('.pvghl')&&await p.evaluate(()=>pvgSt(pvgGame('efootball'))==='inf'),'jeu sans fin avec guide : ni champ libre ni durée');assert(/تشكيلة/.test(await p.getAttribute('.pvc textarea','placeholder')),'exemple de question de foot');
await p.click('.pvgtb button:has-text("التشكيلة")');await p.waitForFunction(()=>/نصيحة/.test(document.querySelector('.pvgr').textContent));assert(EXT.some(x=>/نوع اللعبة: كرة القدم/.test(x)&&/formations/.test(x)),'demande : type du jeu et tactique');assert((await p.$$('.pvgtb .on')).length===1&&/التشكيلة/.test(await p.textContent('.pvgtb .on')),'bouton choisi marqué');
await p.evaluate(()=>document.querySelector('.pvgcs').scrollIntoView({block:'center'}));await shot(p,'80-foot');
// histoire : inchangé
await go('ghost of tsushima');await p.waitForSelector('.pvgtb');t=await T();assert(t.join()==='بداية,القتال,التطوير,أسرار,Trophées'&&await p.$('.pvgpr'),'Ghost : combat, secrets et étape restent');
// inconnu : classé une fois
await go('zorblax turbo');await p.waitForSelector('.pvgtb');t=await T();assert(t.includes('السياقة')&&await ty('zorblax turbo')==='course'&&nIA()===1,'jeu inconnu classé par l’IA '+t.join('، '));await go('zorblax turbo');await wait(300);assert(nIA()===1,'classé une seule fois');await shot(p,'82-course');
// réponse inutilisable : boutons neutres, pas de boucle ; puis choix à la main
code='nimporte';await go('machin truc');await p.waitForSelector('.pvgtb');t=await T();assert(t.includes('كيفاش نتحسن')&&!t.some(x=>/القتال/.test(x))&&await ty('machin truc')==='','type introuvable : boutons neutres');await go('machin truc');await wait(300);assert(nIA()===2,'pas de nouvel essai tout de suite');
await p.click('.pvgtyb');await p.waitForSelector('.pvgtl');await wait(300);await shot(p,'81-choix');await p.click('.pvgtl button:has-text("Battle Royale")');await p.click('button:text-is("سجل")');
await p.waitForFunction(()=>/فين تهبط/.test((document.querySelector('.pvgtb')||{textContent:''}).textContent));assert(await ty('machin truc')==='br','type changé à la main');
// Wild Rift inchangé
await go('wild rift');await p.waitForSelector('.pvgtb');t=await T();assert(t.join()==='Meta,Jungle,Rank'&&!await p.$('.pvgtyb'),'Wild Rift garde ses boutons');
const w=await p.evaluate(()=>[document.querySelector('.pvc').scrollWidth,document.querySelector('.pvc').clientWidth]);assert(w[0]<=w[1]+1,'pas de débordement');
assert(!p.errs.length,'aucune erreur de page');await br.close()})().catch(e=>{console.log('ERR',e);process.exit(1)});
