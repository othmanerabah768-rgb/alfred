// قلب بالمعنى : téléchargement par morceaux qui reprend, empreinte du fichier, recherche, chiffrement, journal secret. Le modèle est faux (trois thèmes) : le vrai pèse 278 Mo.
const {chromium,assert,phone,A,wait,shot}=require('./outils.cjs');const crypto=require('crypto');
(async()=>{const br=await chromium.launch(),p=await phone(br,{sess:false}),faux=crypto.randomBytes(2500),dem=[];let coupe=2,vus=0;
await p.context().route(/huggingface\.co/,r=>{const m=r.request().headers().range.match(/(\d+)-(\d+)/),a=+m[1],z=+m[2];dem.push(a);if(a>0&&coupe>0){vus++;return r.abort()}return r.fulfill({status:206,headers:{'access-control-allow-origin':'*'},body:faux.subarray(a,z+1)})});
await p.goto(A);await p.waitForSelector('.algb .pvb.g');const sha=crypto.createHash('sha256').update(faux).digest('hex');
await p.evaluate(async sha=>{await pvCreate('code-sens-1',true);SN_M.n=2500;SN_M.part=1000;SN_M.sha=sha;const t=today();
/* faux moteur : un nombre par thème */
window.ENVOI=[];const T=[/شاف|غوت|معصب/,/بحر|نعوم|عمنا/,/كتاب|نقرا/];snVec=async x=>{ENVOI.push(x);await new Promise(r=>setTimeout(r,2));return snNorme([...T.map(r=>r.test(x)?1:0),.2])};
PV.d.jr=[{d:addD(t,-1),m:'😡',t:'🌙 شنو فرحك؟\nالشاف غوت عليا قدام الناس'},{d:addD(t,-2),m:'😄',t:'مشينا للبحر وعمنا'},{d:addD(t,-3),m:'🙂',t:'بديت نقرا كتاب جديد'},{d:addD(t,-4),m:'😐',t:'نهار عادي'},{d:addD(t,-5),m:'😐',t:''}];alEnter(document.getElementById('pv'));PV.go('j');PV.jv=1;PV.rr()},sha);
const ouvre=()=>p.click('.jrto >> text=قلب بالمعنى'),txt=()=>p.textContent('.pvs .pvsp');
await ouvre();await p.waitForSelector('.pvs >> text=حمل الموديل');assert(!dem.length,'rien n’est téléchargé sans son accord');assert(/290/.test(await txt()),'la taille est annoncée');await shot(p,'sens-1');
await p.click('text=حمل الموديل');await p.waitForSelector('.pvs .pvb:text-is("كمل")',{timeout:20000});assert(vus===3&&/محفوظ/.test(await txt()),'coupure : trois essais puis un message');
coupe=0;const av=dem.length;await p.click('.pvs .pvb:text-is("كمل")');await p.waitForSelector('.pvs form');assert(!dem.slice(av).includes(0),'reprise : le premier morceau n’est pas repris');
const q=async t=>{await p.fill('.pvs form input',t);await p.click('.pvs form .pvb');await p.waitForSelector('.snl')};
await q('نهار كنت معصب من الخدمة');let L=await p.locator('.snl').allTextContents();assert(L.length===3&&/الشاف غوت/.test(L[0]),'trois pages, la bonne en premier');assert(/اقتراحات/.test(await txt()),'annoncé comme suggestions');await shot(p,'sens-2');
assert(await p.evaluate(()=>!ENVOI.some(x=>/شنو فرحك/.test(x))&&!Object.keys(SN.x).includes(addD(today(),-5))),'ni la question du soir ni une page vide');
const brut=await p.evaluate(async()=>{const r=await pvGet('sens');return r.iv.length===12&&!new TextDecoder().decode(r.ct).includes('"h"')});assert(brut,'empreintes chiffrées');
await p.evaluate(()=>{ENVOI.length=0});await q('فين نعوم');L=await p.locator('.snl').allTextContents();assert(/عمنا/.test(L[0])&&await p.evaluate(()=>ENVOI.length)===1,'pages déjà lues : seule la question est calculée');
await p.locator('.snl').first().click();assert(!await p.locator('.pvs').count()&&await p.evaluate(()=>PV.jd===addD(today(),-2)&&!SN.x),'la page s’ouvre, la mémoire est rendue');
await p.evaluate(()=>{PV.d.jr.find(e=>e.d===addD(today(),-4)).t='الشاف غوت مرة خرى';PV.d.jr=PV.d.jr.filter(e=>e.d!==addD(today(),-3));PV.jv=1;PV.rr();ENVOI.length=0});await ouvre();await p.waitForSelector('.pvs form');await q('معصب');assert(await p.evaluate(()=>ENVOI.length===2&&!SN.x[addD(today(),-3)]),'page changée relue, page supprimée oubliée');
for(const w of [320,390]){await p.setViewportSize({width:w,height:700});assert(await p.evaluate(()=>{const s=document.querySelector('.pvs .pvsp');return s.scrollWidth<=s.clientWidth}),w+' px : rien ne déborde')}
await p.evaluate(()=>alBack());assert(!await p.locator('.pvs').count(),'bouton retour');
await p.evaluate(()=>{PV.d.rz={k:1,p:1};PV.rr()});assert(!await p.locator('.jrto >> text=قلب بالمعنى').count(),'journal secret fermé : pas de recherche');await p.evaluate(()=>{delete PV.d.rz;PV.rr()});
await ouvre();await p.waitForSelector('.pvs form');await p.click('.pvs >> text=مسح الموديل من');await p.click('.rzn .pvb.r');await wait(400);assert(await p.evaluate(async()=>!await snPret()&&!await pvGet('sens')),'modèle et empreintes effacés');
await p.evaluate(()=>{SN_M.sha='0'});await ouvre();await p.click('text=حمل الموديل');await p.waitForSelector('.pvs >> text=خاسر');assert(await p.evaluate(async()=>!await snPret()&&!await(await caches.open(SN_C)).match(snK(0))),'mauvais fichier : refusé et effacé');
await p.evaluate(()=>alLock());await wait(500);assert(await p.evaluate(()=>!SN.x&&!SN.p),'verrouillage : plus rien en mémoire');
assert(!p.errs.length,'aucune erreur '+p.errs);await br.close()})().catch(e=>{console.log('ERR',e);process.exit(1)});
