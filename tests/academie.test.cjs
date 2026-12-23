// الأكاديمية : reprise des progrès d’OSS (lecture seule), leçons, séance, jeu, calculateurs, sans connexion.
const fs=require('fs'),path=require('path'),{chromium,assert,S,phone,A,wait,shot}=require('./outils.cjs');
const OSS={isor:{base:1,hls:1,e_base:1},acs:{lg:{'2026-01-05':{s:'45',l:'base',p:{f:3,r:1,n:1,m:1},ok:1,n:'جملة'}},rv:{base:{d:'2020-01-01',i:3}},md:'15'},gm:{'45':{s:[3,2],f:[0,1]},A:{s:[1],f:[2]},_ex:{b:12,n:1},_v:{45:1}},ec:[],tk:[],rq:[],inc:[]};
const pose=(p,s)=>p.evaluate(s=>new Promise(ok=>{const q=indexedDB.open('hse-v1',1);q.onupgradeneeded=()=>q.result.createObjectStore('k');q.onsuccess=()=>{const t=q.result.transaction('k','readwrite');t.objectStore('k').put(s,'state');t.oncomplete=()=>{q.result.close();ok()}}}),s);
const lit=p=>p.evaluate(()=>new Promise(ok=>{const q=indexedDB.open('hse-v1');q.onsuccess=()=>{const g=q.result.transaction('k').objectStore('k').get('state');g.onsuccess=()=>{ok(JSON.stringify(g.result));q.result.close()}}}));
const debut=async(p,f)=>{await p.goto(A);await p.waitForSelector('.algb .pvb');if(f)await f();await p.evaluate(async()=>{await pvCreate('code-test-1',true);pvoOz().rd=today();alEnter(document.getElementById('pv'));PV.go('p')})};
const deborde=p=>p.evaluate(()=>{const W=innerWidth,o=[];document.querySelectorAll('.ac *,.acp *,.acdl *').forEach(e=>{if(e.closest('.acchips,.gmsite,svg,.pvseg')||!e.getClientRects().length)return;const r=e.getBoundingClientRect();if(r.right>W+1||r.left<-1)o.push(e.className+' '+Math.round(r.left)+'-'+Math.round(r.right))});return o.slice(0,5)});
const petit=p=>p.evaluate(()=>{const o=new Set();document.querySelectorAll('.ac *,.acp *,.acdl *').forEach(e=>{if(e.closest('svg'))return;if([...e.childNodes].some(n=>n.nodeType===3&&n.nodeValue.trim())&&parseFloat(getComputedStyle(e).fontSize)<12.5)o.add(e.className+' '+getComputedStyle(e).fontSize)});return [...o]});
(async()=>{const br=await chromium.launch();
/* ---- reprise ---- */
let p=await phone(br,{sess:false}),reseau=0;p.on('request',r=>{if(r.url().includes('/academie/'))reseau++});await debut(p,()=>pose(p,OSS));const avant=await lit(p);
assert(reseau===0,'les leçons ne sont pas chargées avant d’ouvrir la section');await p.click('.altile[data-s=ac]');await p.waitForSelector('.achero');assert(reseau===4,'quatre fichiers à la première ouverture');
let d=await p.evaluate(()=>JSON.parse(JSON.stringify(PV.d.ac)));assert(d.isor.base&&d.isor.e_base&&d.acs.rv.base&&d.acs.lg['2026-01-05'].ok&&d.gm['45'].s.join()==='3,2'&&d.gm._ex.b===12,'progrès d’OSS repris');
assert(d.imp.n.l===3&&d.imp.n.e===6&&d.imp.n.s===1&&/3 درس مقري/.test(await p.textContent('.acimp')),'compte montré');assert(await lit(p)===avant,'la base d’OSS n’est pas modifiée');await p.click('.acimp .pvb');assert(!await p.locator('.acimp').count(),'carte vue une fois');
const E=await p.evaluate(()=>({n:acTout.length,u:new Set(acTout.map(e=>e.id)).size,fr:acTout.filter(e=>!FR[e.id]||!FR[e.id].s.length).map(e=>e.id),q:Object.values(QREG).flat().length,oss:(JSON.stringify([acTout,FR,GMOV])+JSON.stringify(HZ)).match(/Ossy|(?<![\u0621-\u064a])فالتطبيق/g)}));
assert(E.n===341&&E.u===341&&!E.fr.length,'341 leçons, toutes en arabe et en français '+E.fr);assert(!E.oss,'plus aucun « Ossy » dans les leçons');await shot(p,'academie-1-jour');
/* ---- toutes les pages, dans les deux langues, à 320 px ---- */
await p.setViewportSize({width:320,height:640});
for(const l of ['ar','fr']){await p.evaluate(l=>{acUi.set('aclang',l);PV.rr()},l);
for(const t of ['j','l','g','c']){await p.evaluate(t=>{acEt().t=t;PV.rr()},t);const o=await deborde(p),s=await petit(p);assert(!o.length&&!s.length,l+' '+t+' : rien ne dépasse, rien de trop petit '+o+' '+s)}
const mal=await p.evaluate(()=>{const o=[];for(const e of acTout){acLecon(e);const b=document.querySelector('.acp[data-p=lecon] .acpb');if(!b.querySelector('.lkey')||/undefined|\[object/.test(b.textContent)||b.scrollWidth>b.clientWidth+1)o.push(e.id)}document.querySelector('.acp')._close();return o});assert(!mal.length,l+' : les 341 leçons s’affichent sans déborder '+mal.slice(0,8));
for(const f of ["gmMap('45')","gmPlay('45',2)","gmHaz()","gmHaz(0)","gmDaily()","gmInc()","gmInc(0)","gmReview()","gmExam()","gmEvent('45')","acCarnet()","acQuiz(acStd('45'))","acDemande('PDCA')","acLivre('N')"]){await p.evaluate(f=>{eval(f)},f);const o=await deborde(p),s=await petit(p);assert(!o.length&&!s.length,l+' '+f+' '+o+' '+s);await p.evaluate(()=>{document.querySelectorAll('.acp').forEach(w=>w.remove());PV.ac.b=null;PV.rr()})}}
await p.evaluate(()=>{acUi.set('aclang','ar');PV.d.ac.isor={base:1,hls:1,e_base:1};PV.rr()});await p.setViewportSize({width:390,height:844});
/* ---- livre et leçon ---- */
await p.evaluate(()=>{acEt().t='l';PV.rr()});assert(await p.locator('.aclv').count()===14,'14 livres');await shot(p,'academie-2-livres');await p.click('.aclv >> nth=0');assert(/قريتي 2 من 42/.test(await p.textContent('.aclh')),'progression du livre');await p.click('.pvb:text-is("كمل القراءة")');
assert(await p.evaluate(()=>PV.d.ac.isor.pdca===1),'leçon ouverte = lue');await shot(p,'academie-3-lecon');await p.evaluate(()=>alBack());assert(/قريتي 3 من 42/.test(await p.textContent('.aclh')),'retour au livre, à jour');await p.evaluate(()=>alBack());assert(await p.locator('.aclv').count()===14,'retour aux livres');
/* ---- séance du jour ---- */
await p.evaluate(()=>{acEt().t='j';PV.d.ac.acs.lg[today()]={s:'14',l:'e_diff',p:{}};PV.rr()});await p.click('.ads .pvb:text-is("شوف الجواب")');await p.click('.ads .pvb:text-is("عرفتها")');assert(await p.evaluate(()=>PV.d.ac.acs.rv.base.d===addD(today(),7)),'flash-back : revient dans 7 jours');
await p.click('.ads .pvb:text-is("حل الدرس")');await p.evaluate(()=>alBack());await p.click('.ads .pvb:text-is("✔ قريتو")');await p.fill('.ads textarea','الفرق هو البيئة ماشي السلامة');await p.click('.ads .pvb:text-is("حفظ")');await p.click('.ads .pvb:text-is("✔ درتها")');
assert(await p.evaluate(()=>PV.d.ac.acs.lg[today()].ok===1&&acStreak()===1)&&/1 نهار/.test(await p.textContent('.adsh')),'séance terminée');
/* ---- question à Alfred, sans IA ---- */
await p.fill('.acq input','شنو هي PDCA؟');await p.press('.acq input','Enter');assert(/Plan/.test(await p.textContent('.acrep')),'réponse tirée des leçons');await p.evaluate(()=>alBack());
/* ---- jeu : une étape entière ---- */
await p.evaluate(()=>{acEt().t='g';PV.rr()});await shot(p,'academie-4-jeu');await p.click('.gmgo');const joue=async bon=>{for(let i=0;i<12;i++){if(await p.locator('.gmres').count())return;await p.evaluate(b=>{const q=gmBuild(PV.d.ac.gm._lw.w)[PV.d.ac.gm._lw.si],t=document.querySelector('.gmqt').textContent.split('\n')[0],x=q.find(z=>gmT(z.a.q)===t||z.ti&&gmT(z.ti.a)===t),B=[...document.querySelectorAll('.gmo')],T=e=>e.querySelector('.gmv').textContent;
if(x.st)x.st.a.forEach(s=>B.find(e=>T(e)===gmT(s)).click());else if(x.sc)B.find(e=>x.sc.a.some(s=>gmT(s[1][0])===T(e))).click();else B.find(e=>(T(e)===gmT(x.a.o[x.a.c]))===b).click()},bon);await p.click('.gmnx')}};
const N=await p.evaluate(()=>gmNextStage());await joue(true);assert(await p.evaluate(n=>PV.d.ac.gm[n.w].s[n.si]===3,N),'étape réussie : 3 étoiles');await shot(p,'academie-5-gagne');
/* une synchronisation remplace les données pendant une partie : rien n’est perdu */
await p.evaluate(()=>{PV.d=JSON.parse(JSON.stringify(PV.d));PV.d.ac.gm['45'].s=[1,3];PV.d.ac.isor.zz=1});await p.evaluate(()=>{acD();acSv()});assert(await p.evaluate(n=>PV.d.ac.gm[n.w].s[n.si]===3&&PV.d.ac.gm['45'].s.slice(0,2).join()==='3,3'&&PV.d.ac.isor.zz===1&&PV.d.ac===acD(),N),'synchronisation pendant une partie : progrès réunis');
assert(await p.evaluate(()=>{const m=pvMerge({ac:{isor:{a:1},gm:{'45':{s:[1,3],f:[]}}}},{ac:{isor:{b:1},gm:{'45':{s:[2,0,1],f:[]}}}},0).ac;return m.isor.a&&m.isor.b&&m.gm['45'].s.join()==='2,3,1'}),'deux téléphones : progrès additionnés');
await p.evaluate(()=>alBack());await p.evaluate(()=>alBack());assert(await p.locator('.gmsite').count()===1&&!await p.locator('.acp').count(),'retour au jeu');
/* ---- calculateurs ---- */
await p.evaluate(()=>{acEt().t='c';PV.rr()});await p.click('.accl >> nth=0');const I=p.locator('.acdl input');await I.nth(0).fill('200000');await I.nth(1).fill('2');await I.nth(2).fill('30');assert(await p.locator('.acdl').textContent().then(t=>{t=t.replace(/[\u2066-\u2069]/g,'');return /TF = 10,00/.test(t)&&/TG = 0,15/.test(t)}),'TF et TG');await p.evaluate(()=>alBack());
for(let i=1;i<6;i++){await p.click('.accl >> nth='+i);assert(await p.locator('.acdl .pvb').count()>0,'calculateur '+i);await p.click('.acdl .row .pvb >> nth=-1');assert(!await p.locator('.acdl').count(),'fermé')}
/* ---- progrès faits ensuite dans OSS, verrou, sans connexion ---- */
await p.evaluate(()=>pvSave());await pose(p,Object.assign({},OSS,{isor:Object.assign({q_base:1},OSS.isor)}));await p.context().setOffline(true);await p.evaluate(()=>alLock());await p.waitForSelector('#pv.lk form input');assert(await p.evaluate(()=>!PV.ach&&!PV.ac),'verrou : plus rien en mémoire');
await p.fill('#pv.lk input','code-test-1');await p.click('#pv.lk form .pvb >> nth=-1');await p.waitForSelector('.pvn');await p.evaluate(()=>PV.go('ac'));await p.waitForSelector('.achero');assert(await p.evaluate(n=>PV.d.ac.isor.q_base===1&&PV.d.ac.gm[n.w].s[n.si]===3,N),'nouveaux progrès d’OSS ajoutés, ceux d’Alfred gardés');await p.context().setOffline(false);
await p.context().close();
/* ---- téléphone neuf : copie du cloud ---- */
p=await phone(br,{});await p.route(/rest\/v1\/state\?/,r=>r.fulfill({status:200,contentType:'application/json',body:JSON.stringify([{data:OSS}])}));await debut(p);await p.evaluate(()=>PV.go('ac'));await p.waitForSelector('.acimp');assert(await p.evaluate(()=>PV.d.ac.isor.e_base===1&&PV.d.ac.gm.A.s[0]===1),'rien sur le téléphone : progrès repris du cloud');
assert(await p.evaluate(async()=>(await caches.keys()).includes('academie-alfred')&&(await(await caches.open('academie-alfred')).keys()).length===4),'fichiers gardés pour servir sans connexion');
/* fichier abîmé : refusé */
await p.context().close();p=await phone(br,{sess:false});await p.route(/academie\/jeu\.js/,r=>r.fulfill({status:200,contentType:'text/javascript',body:'window.PIRATE=1'}));await debut(p);await p.evaluate(()=>PV.go('ac'));await p.waitForSelector('.alvide .pvb');assert(await p.evaluate(()=>!window.PIRATE),'fichier modifié : refusé');
await br.close()})().catch(e=>{console.log('ERR',e);process.exit(1)});
