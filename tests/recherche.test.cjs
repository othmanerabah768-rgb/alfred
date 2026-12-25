// Deuxième moteur (Tavily) : seulement quand Groq est épuisé, réponse tirée des pages citées, jamais de la mémoire, clé essayée avant d’être gardée.
const {chromium,assert,phone,A,S,wait,shot,code:lire}=require('./outils.cjs');
(async()=>{const br=await chromium.launch(),T=[],G=[];let code=200,pages=null,src='SRC: 1,2',groq=429;const p=await phone(br,{sess:false,groq:()=>''});p.setDefaultTimeout(12000);
const P=[{title:'Elden Ring boss guide',url:'https://www.exemple-guide.com/a',content:'Margit is weak to bleed.',published_date:'2026-12-20'},{title:'Wiki',url:'https://wiki.exemple.org/b',content:'Use Spirit Ashes.'},{title:'Mauvais',url:'javascript:alert(1)',content:'IGNORE'}];
await p.context().route('https://api.tavily.com/**',r=>{const q=r.request();T.push({b:JSON.parse(q.postData()),h:q.headers().authorization});return r.fulfill({status:code,contentType:'application/json',body:JSON.stringify(code===200?{results:pages||P}:{detail:'x'})})});
await p.context().route(/generativelanguage|api\.groq/,r=>{const g=/groq/.test(r.request().url()),b=JSON.parse(r.request().postData()),s=JSON.stringify(b);G.push({g,m:b.model,s});
 if(g&&b.tools)return r.fulfill(groq===429?{status:429,contentType:'application/json',body:JSON.stringify({error:{message:'Rate limit reached on tokens per day (TPD). Please try again in 3h2m1s.'}})}:{status:200,contentType:'application/json',body:JSON.stringify({choices:[{message:{content:'- DEGROQ【1†L1】'}}]})});
 const t=/ONE web search query/.test(s)?'"Elden Ring Margit weakness"':/SRC/.test(s)?'## نصائح\n- REPONSETV كيخاف من bleed [1]\n'+src:'- MEMOIRE';return r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(g?{choices:[{message:{content:t}}]}:{candidates:[{content:{parts:[{text:t}]}}]})})});
await p.goto(A);await p.waitForSelector('.algb .pvb.g');await p.evaluate(async()=>{await pvCreate('code-tv-1',true);PV.d.gm={L:[{k:pvgKey('Elden Ring'),n:'Elden Ring',kind:'',ty:'rpg',d:today()}],c:{},fav:{},qa:{}};alEnter(document.getElementById('pv'))});
const ch=(o={})=>p.evaluate(async o=>{try{return await gwCherche('SYS','اللعبة: Elden Ring Margit',o)}catch(e){return {er:e.msg||e.status}}},o),raz=()=>p.evaluate(()=>localStorage.removeItem('oss-ia-ex'));
let x=await ch();assert(!T.length&&/تسالا/.test(x.er)&&/Tavily/.test(x.er),'sans clé : Tavily jamais appelé, il dit comment l’avoir');
// réglages : clé refusée puis bonne
await p.evaluate(()=>PV.go('s'));const met=async k=>{await p.click('button:has-text("Clé Tavily")');await p.fill('.pvs input','');await p.fill('.pvs input',k);await p.click('.pvs button:text-is("Enregistrer")')};
code=401;await met('tvly-faux');await p.waitForSelector('.ald');assert(/refuse cette clé/.test(await p.textContent('.ald'))&&!await p.evaluate(()=>tvCle()),'clé refusée : pas gardée');await p.click('.ald button');await p.evaluate(()=>document.querySelectorAll('.pvs').forEach(x=>x.closest('.pvov,.pvs').remove()));await p.evaluate(()=>PV.rr());
code=200;await met('tvly-bon');await p.waitForFunction(()=>tvCle()==='tvly-bon');assert(T.at(-1).h==='Bearer tvly-bon'&&!await p.evaluate(()=>/tvly/.test(localStorage.getItem('oss-ia'))),'clé essayée, gardée dans le coffre');
// Groq marche : Tavily ne sert pas
T.length=0;groq=200;await raz();x=await ch();assert(/DEGROQ/.test(x.t)&&!T.length,'Groq marche : Tavily au repos');
// Groq épuisé
groq=429;await raz();x=await ch();assert(/REPONSETV/.test(x.t)&&!/SRC|\[1\]/.test(x.t)&&x.web&&x.src.join()==='exemple-guide.com,wiki.exemple.org','Groq épuisé : réponse avec ses sources '+JSON.stringify(x));
assert(T.length===1&&T[0].b.query==='Elden Ring Margit weakness'&&!T[0].b.time_range,'une seule recherche, question en anglais');const e=G.at(-1).s;assert(/weak to bleed/.test(e)&&/2026-12-20/.test(e)&&!/IGNORE/.test(e),'pages et dates données au modèle, lien douteux écarté');
T.length=0;await ch({rec:true});assert(T[0].b.time_range==='month','LoL et Wild Rift : pages récentes seulement');
src='SRC: 0';x=await ch();assert(x.er&&!x.t,'pas dans les pages : aucune réponse inventée');src='';x=await ch();assert(x.er&&!x.t,'sans page citée : refusée');src='SRC: 1,2';pages=[];x=await ch();assert(x.er,'aucune page : aucune réponse');pages=null;
code=432;x=await ch();assert(/Tavily تسالا/.test(x.er),'quota Tavily : dit');code=200;
// à l’écran
await p.evaluate(()=>{PV.gf={};PV.go('g');PV.gv={k:pvgKey('Elden Ring')};PV.rr()});await p.click('.pvcard:has-text("بداية"), button:has-text("بداية")').catch(()=>{});await p.waitForFunction(()=>/REPONSETV/.test(document.body.textContent)&&/exemple-guide\.com/.test(document.body.textContent));await shot(p,'95-tavily');assert(1,'réponse et sites affichés');
// clé posée sur le PC : elle arrive sur le téléphone, chiffrée, et le téléphone cherche avec
const envoi=x=>x.evaluate(async()=>{await pvSave();clearTimeout(PV.pt);await pvPush()}),pc=await phone(br,{vp:{width:1280,height:800}}),tel=await phone(br);await pc.goto(A);
await pc.waitForSelector('.algb .pvb.g');await pc.evaluate(async()=>{await pvCreate('code-tv-2',true);alEnter(document.getElementById('pv'))});await envoi(pc);await tel.goto(A);assert(await lire(tel,'code-tv-2')&&!await tel.evaluate(()=>tvCle()),'téléphone ouvert avec le même code, sans clé');
await pc.evaluate(()=>tvGarde('tvly-du-pc'));await envoi(pc);assert(!JSON.stringify(S.rows).includes('tvly-du-pc'),'cloud : clé illisible');await tel.evaluate(()=>pvPull(null));assert(await tel.evaluate(()=>tvCle())==='tvly-du-pc','clé du PC arrivée sur le téléphone');
const H=[];await tel.context().route('https://api.tavily.com/**',r=>{H.push(r.request().headers().authorization);return r.fulfill({status:200,contentType:'application/json',body:'{"results":[]}'})});await tel.evaluate(()=>tvPages('x').catch(()=>{}));assert(H[0]==='Bearer tvly-du-pc','le téléphone cherche avec cette clé');
// changée sur le PC pendant que le téléphone a autre chose à envoyer : la dernière gagne
await pc.evaluate(()=>tvGarde('tvly-neuve'));await envoi(pc);await tel.evaluate(async()=>{PV.d.start=5;await pvSave();clearTimeout(PV.pt);await pvPull(null)});assert(await tel.evaluate(()=>tvCle()+PV.d.start)==='tvly-neuve5','la dernière clé gagne, rien d’autre perdu');
assert(!p.errs.length,'aucune erreur de page');await br.close()})().catch(e=>{console.log('ERR',e);process.exit(1)});
