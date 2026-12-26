// Mizaj : humeur qui dure, visage, accueil, discussion, lien, limites (aucun reproche, réponse honnête, vie privée).
const {chromium,assert,phone,A,shot,wait}=require('./outils.cjs');
(async()=>{const br=await chromium.launch(),L=[];let rep=()=>'لاباس';const p=await phone(br,{sess:false,ai:b=>{const S=b.systemInstruction.parts[0].text;L.push(S);return rep(S)}});p.setDefaultTimeout(8000);
await p.context().route(/manifest\.webmanifest\?h=/,r=>r.abort());let T=0;const at=t=>p.clock.setFixedTime(T=new Date(t));await p.clock.install({time:new Date('2026-12-15T12:00:00')});await p.clock.resume();
await p.goto(A);await p.waitForSelector('.algb .pvb.g');await p.evaluate(async()=>{await pvCreate('code-miz-1',true);pvoOz().rd='2027-12-31';alEnter(document.getElementById('pv'))});await at('2026-12-15T12:00:00');
const E=()=>p.evaluate(()=>mzEtat()),J=(h,r,o)=>()=>JSON.stringify(Object.assign({m:'x',k:'hdra',h,r,mem:'',w:''},o)),ask=async q=>{await at(+T+1000);L.length=0;await p.fill('.pvoc textarea',q);await p.click('.pvoin .pvb');await p.waitForFunction(()=>!document.querySelector('.pvoin .pvb').disabled)},ouvre=()=>p.click('.alnav'),ferme=()=>p.click('.pvoch .pvi:last-child'),nw=()=>p.evaluate(()=>{pvoOz().nw={d:today(),t:''};PV.go('h')}),face=()=>p.evaluate(()=>[...document.querySelector('.alstage .alfs').classList].find(c=>c.startsWith('m-')).slice(2)),dit=()=>p.textContent('.alsay p'),der=()=>p.evaluate(()=>PV.d.oz.h.slice(-1)[0].t);
await nw();assert((await E()).k==='hadi','au départ : calme');
assert(await p.evaluate(async()=>{await pvSave();const a=JSON.stringify(PV.d);mzEtat();mzLien();mzSouvenir();mzSys(1,'salut');PV.go('h');return a===JSON.stringify(PV.d)}),'ouvrir et regarder n’écrit rien');
// un mot de jeu n’est pas un deuil
await ouvre();rep=J('clin','مزيان.');await ask('lboss mat');assert((await E()).k==='hadi','« lboss mat » : pas de tristesse');
// jour difficile dit dans la discussion
rep=J('coeur','أنا معاك. شنو وقع؟');await ask('ana m9l9 bzaf');assert((await E()).k==='qalaq'&&/مشغول عليك/.test(await p.textContent('.pvoch')),'inquiet dès la réponse, écrit sous son nom');await ferme();
assert(await face()==='doux'&&/ثقيل|بزاف|الصعيب/.test(await dit()),'accueil le jour même : '+await dit());
// le lendemain
await at('2026-12-16T10:00:00');await nw();assert((await E()).q===1&&await face()==='doux'&&/البارح/.test(await dit()),'le lendemain, toujours là : '+await dit());await shot(p,'1-ghda');
await p.evaluate(()=>{PV.d.oz.pr=[{id:'a',k:1,t:'gym',c:'2026-12-10',d:'2026-12-16',n:0,st:''}]});
await ouvre();await shot(p,'2-hedra');rep=J('calme','وعليكم السلام. كي بقيتي من البارح؟');await ask('slm');assert(/كي بقى من بعد/.test(L[0])&&!/بلا لوم على P1/.test(L[0]),'il prend des nouvelles d’abord, une seule question');
await ask('slm');assert(!/كي بقى من بعد/.test(L[0])&&/بلا لوم على P1/.test(L[0]),'une seule fois par jour, puis la promesse');
rep=J('fete','مبروك!');await ask('nj7t f limti7an');assert((await E()).k==='irtah','bonne nouvelle après un jour difficile : soulagé');await ferme();
// limites
await ouvre();rep=J('calme','وعليكم السلام. خليتيني بوحدي هاد الأيام. كي داير؟');await ask('slm');assert(!/خليتيني/.test(await der())&&/وعليكم السلام/.test(await der()),'reproche retiré même si le modèle insiste : '+await der());assert(L.length===2,'et une reprise a été demandée');
let n=0;rep=()=>J('calme',n++?'لا، أنا برنامج، وعندي غير مزاج.':'آه كنحس بزاف.')();await ask('wach kat7ss b s7');assert(/برنامج/.test(await der()),'« tu ressens vraiment ? » : la vérité');assert(/نتا برنامج وما كتحسش/.test(L[0]),'règle dans la consigne');
await ferme();
// promesse tenue, dont une privée
const pose=f=>p.evaluate(f=>{const D=PV.d,O=pvoOz();O.mz=[];O.h=[];O.pr=[];O.res=[];D.jr=[];D.tx=[];D.rem=[];new Function('D','O','j',f)(D,O,n=>addD(today(),-n));PV.go('h')},f);
await at('2026-12-20T12:00:00');await pose("O.pr=[{id:'a',k:1,t:'يمشي 10 دقايق',c:j(5),d:j(1),f:j(1),st:'ok',pv:1}]");assert((await E()).k==='fkhour'&&/يمشي 10 دقايق/.test((await dit()).replace(/\s+/g,' '))&&await face()==='content','promesse tenue : fier, il la cite');await shot(p,'3-fkhour');
assert(await p.evaluate(()=>!pvoSys(0).includes('يمشي 10')&&!hdSys([{r:'u',t:'slm'}]).includes('يمشي 10')&&/فخور/.test(pvoSys(0))),'promesse privée jamais donnée à Gemini');
await pose("O.pr=[{id:'a',k:1,t:'x',c:j(9),d:j(4),f:j(4),st:'ok'}];O.mz=[{id:j(1)}]");assert((await E()).k==='hadi','la fierté passe après trois jours');
// journal
await pose("D.jr=[{d:j(1),m:'😞',t:'SECRETJR'},{d:j(2),m:'😡',t:''}]");assert((await E()).q===2,'plusieurs jours difficiles');assert(await p.evaluate(()=>!hdSys([{r:'u',t:'slm'}]).includes('SECRETJR')&&!/😞|😡/.test(mzSys(0))),'le journal ne part pas');
await pose("O.mz=[{id:j(1),k:'khf'}]");assert((await E()).k==='hadi','simple fatigue d’hier : oubliée');await pose("O.mz=[{id:j(2),k:'hzn'}]");assert((await E()).k==='qalaq','un deuil dure plus longtemps');
await pose("D.tx=[{id:'1',t:'out',a:500,c:'A',n:'',d:today()},{id:'2',t:'in',a:100,c:'A',n:'',d:today()}];O.mz=[{id:j(1),k:'hzn'}]");assert(!/المصروف/.test(await dit()),'jour difficile : pas de remarque sur l’argent');
// retour
await pose("O.mz=[{id:j(9)}];D.tx=[{id:'1',t:'out',fx:'f',a:5,c:'A',n:'',d:j(1)}]");const r=await dit();assert((await E()).k==='rj3'&&!/\d|غبت|توحشت/.test(r),'retour après 9 jours : bienvenue sans compter : '+r);
assert(await p.evaluate(()=>Object.values(MZ_D).flat(2).every(t=>!MZ_LOUM.test(t))&&Object.values(MZ_T).every(x=>ALF_M.includes(x[1]))),'aucune phrase de reproche, visages existants');
// lien et souvenirs
assert(await p.evaluate(()=>mzLien().n===0&&mzSouvenir()===null),'début : pas encore proches, aucun souvenir inventé');
await pose("for(let i=0;i<40;i++)O.mz.push({id:j(i)});O.mz[20].k='hzn';for(let i=30;i>0;i--)O.res.push({d:j(i),t:i===20?'TRISTE':'حكى على الماتش '+i});O.pr=[{id:'a',k:1,t:'gym',c:j(30),d:j(20),f:j(20),st:'ok'}]");
const l=await p.evaluate(()=>{const S=new Set();for(let i=0;i<60;i++){const o=alDayN;alDayN=()=>i;S.add(mzSouvenir().t);alDayN=o}return {n:mzLien(),S:[...S]}}).catch(async()=>({n:await p.evaluate(()=>mzLien()),S:[await p.evaluate(()=>mzSouvenir().t)]}));assert(l.n.n===2&&l.n.j===40&&!l.S.includes('TRISTE'),'lien : 40 jours, jamais un souvenir triste');
assert(await p.evaluate(()=>/ذكرى بيناتكم/.test(mzSys(0,'salut'))&&!/ذكرى بيناتكم/.test(mzSys(0,''))),'souvenir proposé au salut seulement');
await ouvre();await p.click('.pvoch .pvi >> nth=0');assert(/صحاب/.test(await p.textContent('.mzc'))&&/ماشي إحساس/.test(await p.textContent('.mzc')),'🧠 : humeur, lien et honnêteté');await shot(p,'4-lien');
await p.click('text=مسح الهضرة كاملة');await p.click('.rzn .pvb.r');assert(await p.evaluate(()=>PV.d.oz.mz.length===40&&!PV.d.oz.mz.some(x=>x.k)),'discussion effacée : les tons partent, le nombre de jours reste');
assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'rien ne dépasse');assert(!p.errs.length,'aucune erreur de page '+p.errs);await br.close()})().catch(e=>{console.log('ERR',e);process.exit(1)});
