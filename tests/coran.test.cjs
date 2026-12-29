// القرآن الكريم : fichiers intacts, texte affiché = texte source, explications au toucher, recherche, reprise, hors ligne.
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const {chromium,assert,phone,A,wait,shot}=require('./outils.cjs');
const R=path.join(__dirname,'..'),rd=f=>JSON.parse(fs.readFileSync(R+'/coran/'+f,'utf8')),T=rd('texte.json'),S=rd('sens.json'),F=rd('tafsir.json');
/* empreintes fixées ici aussi : changer coran/ sans refaire les vérifications fait échouer le test */
const js=fs.readFileSync(R+'/js/30-coran.js','utf8'),H=JSON.parse(js.match(/const QR_SHA=(\{[^}]*\})/)[1].replace(/'/g,'"'));
(async()=>{
assert(Object.keys(H).length===10&&Object.entries(H).every(([f,h])=>crypto.createHash('sha256').update(fs.readFileSync(R+'/coran/'+f)).digest('hex')===h),'fichiers conformes à leur empreinte');
assert(T.ayat.length===6236&&T.sourates.length===114&&T.sourates.reduce((a,s)=>a+s[2],0)===6236&&T.pages.length===604&&T.juz.length===30&&T.hizb.length===60,'114 sourates, 6236 versets, 604 pages, 30 juz');
assert(F.t.length===6236&&F.t.every(t=>t.length>3)&&S.length===6236,'un tafsir pour chaque verset');
const W=T.ayat.map(a=>a.split(' ').filter(x=>x!=='۞').length);assert(W.reduce((a,b)=>a+b)===77432&&S.every((L,i)=>!L||L.every(([g,P])=>g&&P.length&&P.every(([b,f])=>b>=0&&b<=f&&f<W[i]))),'77432 mots, chaque explication vise des mots qui existent');
const br=await chromium.launch(),p=await phone(br,{sess:false,ai:()=>'مزيان'});let net=0;p.on('request',r=>{if(r.url().includes('/coran/'))net++});await p.goto(A);await p.waitForSelector('.algb .pvb.g');
await p.evaluate(async()=>{await pvCreate('code-test-1',true);pvoOz().rd=today();alEnter(document.getElementById('pv'));PV.go('p')});
await shot(p,'coran-0-plus');await p.click('.altile[data-s=q]');await p.waitForSelector('.qrli');await wait(300);
assert(await p.locator('.qrli').count()===114,'114 sourates dans l’index');await shot(p,'coran-1-index');
await p.click('.qrli >> nth=0');await p.waitForSelector('.qw.ex');await wait(200);await shot(p,'coran-2-fatiha');
/* toutes les pages : ce qui est affiché est exactement la source */
const bad=await p.evaluate(()=>{const o=[],T=QR.t;for(let n=1;n<=604;n++){PV.qp=n;PV.rr();const a=T.pages[n-1],z=n<604?T.pages[n]:6236;let vu='',src='';document.querySelectorAll('.qrtx .qrm').forEach(x=>vu+=x.textContent);for(let i=a;i<z;i++)src+=T.ayat[i]+' \u06dd'+qn(qrRef(i).a)+' ';if(vu!==src)o.push(n);const t=[...document.querySelectorAll('.qrca')].length,b=[...document.querySelectorAll('.qrba')].length,d=T.deb.filter(x=>x>=a&&x<z);if(t!==d.length||b!==d.filter(x=>x&&T.deb.indexOf(x)!==8).length)o.push('t'+n)}return o});
assert(!bad.length,'604 pages affichées = texte source, titres et basmalas à leur place '+bad.slice(0,5));
/* un mot : son explication ; une expression : tous ses mots */
await p.evaluate(()=>qrVa(1));await p.click('.qw:text-is("ٱلۡعَٰلَمِينَ")');await wait(400);let t=await p.textContent('.qrfc');assert(t.includes('جميعِ الخلْقِ')&&t.includes(F.t[1])&&/الميسر في غريب القرآن/.test(t)&&/التفسير الميسر/.test(t),'mot touché : son sens, le tafsir du verset et les sources');await shot(p,'coran-3-mot');
await p.click('.qw[data-a="4"][data-k="1"]');await wait(100);assert(await p.locator('.qrtx .on').count()===2&&await p.locator('.qrf').count()===1,'expression entière surlignée, une seule fiche');
await p.click('.qno[data-a="5"]');t=await p.textContent('.qrfc');assert(t.includes(F.t[5].slice(0,40)),'numéro touché : tafsir du verset');
await p.click('.qrf .pvb:has-text("حط علامة هنا")');assert(await p.evaluate(()=>PV.d.qr.bm[0].a)===5,'signet enregistré');await p.evaluate(()=>alBack());assert(await p.locator('.qrf').count()===0&&await p.locator('.qrpg').count()===1&&!await p.locator('.qrtx .ay').count(),'retour ferme la fiche');
/* sens de lecture */
await p.click('.qrto button:last-of-type');assert(await p.evaluate(()=>PV.qp)===2,'page suivante à gauche');await wait(400);await shot(p,'coran-4-page2');
await p.evaluate(()=>{qrVa(597)});assert((await p.locator('.qrba').allTextContents()).includes(T.ayat[0].replace('\u0628\u0650','\u0628\u0651\u0650'))&&T.basmala[97]===T.basmala[95],'basmala de 95 et 97 comme dans le document');
await p.evaluate(()=>qrVa(187));assert(await p.locator('.qrca').count()===1&&await p.locator('.qrba').count()===0,'sourate 9 sans basmala');
await p.evaluate(()=>{qrD().nuit=1;qrVa(604)});await wait(300);await shot(p,'coran-5-nuit');await p.evaluate(()=>{qrD().nuit=0;qrVa(42,261)});await wait(500);await shot(p,'coran-6-kursi');
await p.evaluate(()=>alBack());await p.waitForSelector('.qrco');assert(/٤٢/.test(await p.textContent('.qrco')),'reprise à la page lue');
/* recherche */
const cherche=async v=>{await p.fill('.qrix input',v);await wait(350);return p.locator('.qrre')};
let L=await cherche('2:255');assert(await L.count()===1&&(await L.textContent()).includes(T.ayat[261]),'2:255');L=await cherche('الحي القيوم');assert(await L.count()===2,'« الحي القيوم » : 2 versets');await shot(p,'coran-7-recherche');
L=await cherche('ص 604');assert(await L.count()===1,'page 604');L=await cherche('الكهف');assert((await L.first().textContent()).includes('ص ٢٩٣'),'sourate par son nom');await L.first().click();assert(await p.evaluate(()=>PV.qp)===293,'الكهف page 293');
/* petit écran */
await p.setViewportSize({width:320,height:640});const dep=await p.evaluate(()=>{const o=[];qrD().fs=5;for(let n=1;n<=604;n++){PV.qp=n;PV.rr();const b=document.querySelector('.pvc'),W=innerWidth;if(b.scrollWidth>b.clientWidth||[...document.querySelectorAll('.qrtx .qw,.qrtx .qno')].some(e=>{const r=e.getBoundingClientRect();return r.left<0||r.right>W}))o.push(n)}return o});await p.evaluate(()=>qrVa(255));await shot(p,'coran-8-320');assert(!dep.length,'320 px, plus grande police : rien ne dépasse dans les 604 pages '+dep);
/* deuxième ouverture sans réseau : tout vient du téléphone */
const n0=net;await p.reload();await p.route('**/coran/**',r=>r.abort());await p.waitForSelector('#pv.lk form input');await p.fill('#pv.lk input','code-test-1');await p.click('#pv.lk form .pvb');await p.waitForFunction(()=>PV.d);await p.evaluate(()=>PV.go('q'));await p.waitForSelector('.qrco');await p.click('.qrco');await p.waitForSelector('.qw.ex');assert(net===n0,'ouverture suivante sans réseau');
/* fichier abîmé dans le cache : refusé */
const ab=await p.evaluate(async()=>{const c=await caches.open('coran-alfred'),k=(await c.keys()).find(k=>k.url.includes('texte.json'));await c.put(k,new Response('{"ayat":["x"]}'));try{await qrLire('texte.json');return 'accepté'}catch(_){return 'refusé'}});assert(ab==='refusé','fichier modifié refusé');
assert(!p.errs.length,'aucune erreur '+p.errs);await br.close()})().catch(e=>{console.log('FAIL',e);process.exit(1)});
