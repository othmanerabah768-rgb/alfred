// Rappels à l’heure : activation, ce que le serveur reçoit, laissez-passer VAPID, réveil du service worker (exécuté dans la page : les vrais sont bloqués ici).
const {chromium,assert,phone,A,wait,shot}=require('./outils.cjs');const crypto=require('node:crypto'),fs=require('node:fs'),path=require('node:path');
const R=new Map(),VU=[];let sql=false,coupe=false;
async function table(route){const q=route.request(),u=new URL(q.url()),m=q.method(),J=(s,b)=>route.fulfill({status:s,contentType:'application/json',body:JSON.stringify(b)});if(coupe)return route.abort();VU.push(m+' '+decodeURIComponent(u.search)+' '+(q.postData()||''));
if(!sql)return J(404,{code:'PGRST205',message:"Could not find the table 'public.alf_rappels' in the schema cache"});
const F=[...u.searchParams].filter(([k])=>!['select','limit','on_conflict'].includes(k)),T=v=>Date.parse(v),ok=r=>F.every(([k,v])=>{const [,o,x]=v.match(/^(eq|gt|lt|in|not\.is)\.(.*)$/);return o==='eq'?String(r[k])===x:o==='gt'?T(r[k])>T(x):o==='lt'?T(r[k])<T(x):o==='in'?x.slice(1,-1).split(',').some(y=>T(y.replace(/"/g,''))===T(r[k])):r[k]!=null});
if(m==='POST'){const L=JSON.parse(q.postData());L.forEach(r=>R.set(r.tel+T(r.at),r));return J(201,L.map(r=>({at:r.at})))}
const L=[...R].filter(([,r])=>ok(r));if(m==='DELETE')L.forEach(([k])=>R.delete(k));return J(200,L.map(([,r])=>({at:r.at.replace('.000Z','+00:00'),err:r.err})))}
const heures=()=>[...R.values()].map(r=>r.at.slice(0,16)).sort();
const calme=p=>p.evaluate(async()=>{await pvSave();for(let i=0;i<4;i++){await rhP;await new Promise(r=>setTimeout(r,20))}});
/* exécute sw.js avec un faux « self » et envoie un évènement */
const sw=(p,type)=>p.evaluate(async([src,type])=>{const H={},N=[];const self={addEventListener:(t,f)=>H[t]=f,registration:{showNotification:async(t,o)=>{N.push(t+' | '+o.body)}},clients:{}};new Function('self','caches','skipWaiting',src)(self,{},()=>{});let w;H[type]({tag:'alfred-jour',waitUntil:x=>w=x});await w;return N},[fs.readFileSync(path.join(__dirname,'../sw.js'),'utf8'),type]);
(async()=>{const br=await chromium.launch(),p=await phone(br);await p.context().route(/manifest\.webmanifest\?h=/,r=>r.abort());await p.context().route(/\/rest\/v1\/alf_rappels/,table);
await p.addInitScript(()=>{let s=null,n=0;window.__sub=()=>s;const pm={getSubscription:async()=>s,subscribe:async o=>{window.__cle=[...o.applicationServerKey];const e='https://fcm.googleapis.com/fcm/send/tel'+(++n);return s={endpoint:e,unsubscribe:async()=>{s=null;return true}}}};
Object.defineProperty(navigator,'serviceWorker',{value:{ready:Promise.resolve({pushManager:pm,periodicSync:{register:async()=>{}}}),register:async()=>({update:async()=>{}}),addEventListener(){}}});window.Notification=class{static permission='granted';static async requestPermission(){return 'granted'}};window.PushManager=class{};
Object.defineProperty(navigator,'clipboard',{value:{writeText:async t=>{window.__copie=t}}})});
await p.clock.install({time:new Date('2026-12-22T10:00:30Z')});await p.clock.resume();
p.setDefaultTimeout(8000);await p.goto(A);await p.waitForSelector('.algb .pvb.g');
await p.evaluate(async()=>{await pvCreate('code-rappel-1',true);PV.d.rem=[{id:'a',n:'SECRET dentiste',d:'2026-12-22',h:'18:00',done:0},{id:'b',n:'SECRET banque',d:'2026-12-23',h:'09:30',done:0},{id:'c',n:'sans heure',d:'2026-12-23',h:'',done:0},{id:'d',n:'fait',d:'2026-12-23',h:'11:00',done:1},{id:'e',n:'passé',d:'2026-12-22',h:'08:00',done:0},{id:'f',n:'même heure',d:'2026-12-22',h:'18:00',done:0}];alEnter(document.getElementById('pv'))});
const utc=s=>p.evaluate(s=>new Date(new Date(s).getTime()).toISOString().slice(0,16),s);const h18=await utc('2026-12-22T18:00'),h930=await utc('2026-12-23T09:30');
/* 1. table absente : le code SQL est proposé */
await p.evaluate(()=>PV.go('r'));await p.waitForSelector('text=يقدرو يوصلوك فوقتهم');await shot(p,'40-proposer');await p.click('.pvc .pvb:has-text("شعل")');await p.waitForSelector('.ald:has-text("Supabase")');await shot(p,'41-sql');await p.click('.ald .pvb:has-text("نسخ")');await wait(100);
assert(await p.evaluate(()=>/create table if not exists public\.alf_rappels/.test(window.__copie)&&/cron\.schedule/.test(window.__copie)),'code SQL copié');
/* 2. activation avec le texte */
sql=true;R.set('vieux1',{tel:'perdu',at:'2027-01-01T00:00:00.000Z',err:null});await p.click('.ald .pvb:has-text("شعل")');await p.waitForSelector('text=وري النص');await shot(p,'42-choix');await p.click('.ald .pvb:has-text("وري النص")');await p.waitForSelector('.ald:has-text("نجربو")');
assert(JSON.stringify(heures())===JSON.stringify([h18,h930]),'serveur : les deux heures à venir seulement, ancien téléphone retiré '+heures());
assert(!/SECRET|dentiste|banque/.test(VU.join())&&[...R.values()].every(r=>Object.keys(r).sort().join()==='at,err,essais,jwt,pub,tel,url'),'le serveur ne reçoit aucun texte');
const r0=[...R.values()].find(r=>r.at.startsWith(h18)),[h,c,s]=r0.jwt.split('.'),cl=JSON.parse(Buffer.from(c,'base64url')),raw=Buffer.from(r0.pub,'base64url');
const key=crypto.createPublicKey({key:{kty:'EC',crv:'P-256',x:raw.subarray(1,33).toString('base64url'),y:raw.subarray(33).toString('base64url')},format:'jwk'});
assert(crypto.verify('sha256',Buffer.from(h+'.'+c),{key,dsaEncoding:'ieee-p1363'},Buffer.from(s,'base64url'))&&cl.aud==='https://fcm.googleapis.com'&&cl.exp*1000-Date.parse(r0.at)===432e5,'laissez-passer signé, 12 h après l’heure prévue');
assert(Buffer.from(await p.evaluate(()=>window.__cle)).equals(raw),'abonnement fait avec la même clé');
assert(await p.evaluate(async()=>{const r=await pvGet('rh');return !r.vp.extractable&&!r.k.extractable&&!JSON.stringify(r.L).includes('SECRET')}),'clés non extractibles, texte chiffré sur le téléphone');
/* 3. essai */
await p.click('.ald .pvb:has-text("جرب")');await p.waitForSelector('.ald:has-text("تسنى")');assert(heures().length===3,'essai envoyé');await p.click('.ald .pvb');
await p.clock.setFixedTime(new Date('2026-12-22T10:01:30Z'));let N=await sw(p,'push');assert(N.length===1&&/التجربة نجحات/.test(N[0]),'essai affiché');
/* 4. à l’heure : les deux rappels, une seule fois */
await p.clock.setFixedTime(new Date(h18+':02Z'));N=await sw(p,'push');assert(N.length===2&&N.some(x=>/^SECRET dentiste \| ⏰ 18:00/.test(x)),'à 18:00 : textes affichés '+N);N=await sw(p,'push');assert(!N.length,'pas de doublon');
await p.clock.setFixedTime(new Date('2026-12-22T10:05:00Z'));
/* 5. modifier, terminer, ajouter : seules les différences partent */
VU.length=0;await p.evaluate(()=>{PV.d.rem.find(r=>r.id==='b').h='10:30';PV.d.rem.push({id:'g',n:'neuf',d:'2026-12-24',h:'07:15',done:0});PV.d.rem.find(r=>r.id==='a').done=1});await calme(p);
assert(heures().includes(await utc('2026-12-23T10:30'))&&heures().includes(await utc('2026-12-24T07:15'))&&!heures().includes(h930)&&heures().includes(h18),'heures à jour '+heures());const n0=VU.length;await calme(p);assert(VU.length===n0,'rien de changé : rien d’envoyé');
/* 6. notification du matin par le même chemin */
await p.evaluate(()=>{PV.d.nt=1});await calme(p);assert(heures().includes(await utc('2026-12-23T09:02')),'matin à 9 h 02');await p.clock.setFixedTime(new Date((await utc('2026-12-23T09:02'))+':01Z'));N=await sw(p,'push');assert(N.some(x=>/كيتسناوك اليوم|كيتسناك اليوم/.test(x)),'matin affiché '+N);await p.clock.setFixedTime(new Date('2026-12-22T10:06:00Z'));
/* 7. serveur injoignable, puis revenu */
coupe=true;await p.evaluate(()=>{PV.d.rem.push({id:'h',n:'x',d:'2026-12-25',h:'12:00',done:0})});await calme(p);await p.evaluate(()=>PV.go('r'));await p.waitForSelector('text=ما وصلوش للسيرفر');await shot(p,'43-attente');coupe=false;await p.click('.pvc .pvb:has-text("عاود")');await p.evaluate(()=>rhP);assert(heures().includes(await utc('2026-12-25T12:00')),'renvoyé quand le serveur revient');
/* 8. adresse morte (410) : nouvelle adresse à l’ouverture */
[...R.values()][0].err=410;await p.evaluate(()=>rhPlan(1));assert([...R.values()].every(r=>r.url===[...R.values()][0].url&&r.err==null)&&await p.evaluate(()=>window.__sub().endpoint)===[...R.values()][0].url,'adresse refaite, tout renvoyé');
/* 9. sans texte */
await p.evaluate(()=>PV.go('s'));await p.waitForSelector('text=Cacher le texte');await p.locator('text=RAPPELS À L’HEURE').scrollIntoViewIfNeeded();await shot(p,'44-reglages');await p.click('text=Cacher le texte');await p.waitForSelector('text=Afficher le texte');
assert(await p.evaluate(async()=>(await pvGet('rh')).L.every(x=>!x.ct)),'texte retiré');await p.clock.setFixedTime(new Date((await utc('2026-12-24T07:15'))+':01Z'));N=await sw(p,'push');assert(N.every(x=>!/neuf/.test(x))&&N.some(x=>/07:15/.test(x)),'notification sans le texte '+N);await p.clock.setFixedTime(new Date('2026-12-22T10:07:00Z'));
/* 10. ancien fuseau du navigateur (+1) : l’heure réelle envoyée est celle du Maroc (GMT) */
assert(await p.evaluate(()=>{const f=alHeure.fuseau;alHeure.fuseau=()=>-36e5;const t=new Date(2026,11,22,18,0).getTime(),x=rhAt('2026-12-22','18:00');alHeure.fuseau=f;return x===t+36e5}),'ancien fuseau corrigé');
/* 11. désactiver, effacer */
await p.click('text=Désactiver >> nth=0');await p.waitForSelector('.pvcard:has-text("RAPPELS À L’HEURE") >> text="Activer"');assert(!R.size&&!(await p.evaluate(()=>window.__sub())),'désactivé : serveur vidé');N=await sw(p,'periodicsync');
R.set('x',{tel:'autre',at:'2027-01-01T00:00:00.000Z',err:null});await p.evaluate(()=>pvCloudWipe([]));assert(!R.size,'tout effacer : heures comprises');
assert(!p.errs.length,'aucune erreur de page');await br.close()})().catch(e=>{console.log('ERR',e);process.exit(1)});
