// الأذكار، السبحة، السنة النبوية : textes affichés = fichiers vérifiés, compteurs, retour, hors ligne, petit écran.
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const {chromium,assert,phone,A,wait,shot}=require('./outils.cjs');
const rd=f=>JSON.parse(fs.readFileSync(path.join(__dirname,'../coran',f),'utf8')),T=rd('texte.json'),AD=rd('adhkar.json'),S=rd('sunna.json'),X=rd('charh.json');
(async()=>{
const js=fs.readFileSync(path.join(__dirname,'../js/30-coran.js'),'utf8');for(const f of ['adhkar.json','sunna.json','charh.json'])assert(js.includes(crypto.createHash('sha256').update(fs.readFileSync(path.join(__dirname,'../coran',f))).digest('hex')),'empreinte '+f);
const E=AD.flatMap(c=>c.d);assert(AD.length===134&&E.length===331&&E.every(e=>e.s&&e.n>=1&&e.x.length),'134 chapitres, 331 textes, chacun avec sa source');
assert(S.h.length===3582&&X.length===3582&&S.v==='v1.8.0'&&S.h.every((h,i)=>h[2].trim()&&S.g[h[3]]&&X[i][0].trim()),'3582 hadiths : texte, degré, explication');
const br=await chromium.launch(),p=await phone(br,{sess:false,ai:()=>'مزيان'}),vus=[];p.on('request',r=>{const m=r.url().match(/coran\/(\w+\.json)/);if(m)vus.push(m[1])});let err=0;p.on('pageerror',e=>{err++;console.log(e.stack)});
await p.goto(A);await p.waitForSelector('.algb .pvb.g');await p.evaluate(async()=>{await pvCreate('code-test-1',true);pvoOz().rd=today();alEnter(document.getElementById('pv'));PV.go('q')});await p.waitForSelector('.qrli');
assert(!vus.some(f=>/adhkar|sunna|charh/.test(f)),'rien de plus n’est chargé avec le Coran');
const na=n=>p.click('.dinav button >> nth='+n),back=()=>p.evaluate(()=>alBack()),PVv=k=>p.evaluate(k=>PV[k],k);
/* ---- الأذكار ---- */
await na(1);await p.waitForSelector('.adg');assert(await p.locator('.adl').count()===134,'134 chapitres dans la liste');await shot(p,'adhkar-1');
/* chaque texte affiché, comparé à la source, versets compris */
const bad=await p.evaluate(()=>{const o=[];QR.ad.forEach(c=>c.d.forEach(e=>{const d=adTexte(e),vu=[...d.children].filter(x=>x.matches('.qrx,.qrm:not(.diba)')).map(x=>x.textContent.replace(/ ?\u06dd[٠-٩]+/g,'').replace(/\s+/g,' ').trim()).join('|');
const v=e.x.flatMap(x=>typeof x==='string'?x.split('\n').map(l=>l.replace(/\s+/g,' ').trim()):x[1]-x[0]>11?['سورة '+qrRef(x[0]).n+' كاملة ('+qn(x[1]-x[0]+1)+' آية)']:[QR.t.ayat.slice(x[0],x[1]+1).map((t,k)=>k===0&&x[2]?t.split(' ').filter(m=>m!=='۞').slice(x[2]).join(' '):t).join(' ')]).join('|');if(vu!==v)o.push([e.i,vu,v])}));return o});
assert(!bad.length,'les 331 textes affichés sont ceux du fichier '+JSON.stringify(bad.slice(0,2)));
await p.click('.t29');assert(await p.locator('.adc').count()===24&&await p.evaluate(()=>/بِسۡمِ|بِّسۡمِ/.test(document.querySelector('.diba').textContent)),'أذكار الصباح, basmala avant les sourates');await p.click('.adn >> nth=0');
const c94='.adc[data-i="94"]';await p.click(c94+' .adn');await p.click(c94+' .adn');assert(!await p.locator(c94+'.ok').count()&&/١/.test(await p.textContent(c94+' .adn b')),'compteur : il en reste une');await p.click(c94+' .adn');await p.click(c94+' .adn');
assert(await p.locator(c94+'.ok').count()===1&&await p.evaluate(()=>adVu(29,QR.ae[94])===3)&&/بقاو ٢٢ من ٢٤/.test(await p.textContent('.adh small')),'fini à 3, jamais au-delà');
await wait(700);await shot(p,'adhkar-2');await p.click('.adc[data-i="95"] summary');assert(/مسلم/.test(await p.textContent('.adc[data-i="95"] .adso')),'source du livre');
await back();assert(await PVv('ad')==null&&/بقاو ٢٢ من ٢٤/.test(await p.textContent('.t29')),'retour à la liste, avancement montré');
await p.evaluate(()=>{adVa(29);QR.ad.find(c=>c.i===29).d.forEach(e=>{const b=document.querySelector('.adc[data-i="'+e.i+'"] .adn');for(let k=0;k<e.n;k++)b.click()})});assert(await p.locator('.adf:visible').count()===1&&await p.evaluate(()=>adReste(29)===0),'chapitre fini');await wait(500);
/* accueil, selon l’heure : rien le matin (fini), seulement المساء l’après-midi */
const ho=async h=>{await p.evaluate(h=>{const v=Date.prototype.getHours;Date.prototype.getHours=()=>h;PV.go('h');Date.prototype.getHours=v},h);return (await p.locator('.alrit[data-s=q]').allTextContents()).join()};
assert(await ho(8)===''&&await ho(13)===''&&/أذكار المساء/.test(await ho(17)),'accueil : seulement ce qui reste, à son heure');await p.click('.alrit[data-s=q]');assert(await PVv('ad')===30,'accueil → أذكار المساء');
await p.evaluate(()=>{PV.d.qr.dk.d='2020-01-01';PV.rr()});assert(await p.evaluate(()=>adReste(29)===24),'un nouveau jour repart de zéro');
await p.evaluate(()=>adVa(31));const n=await p.locator('.adc .pvb.g').count();assert(n===2,'السجدة et الملك : ouvertes dans le mushaf');await p.click('.adc .pvb.g >> nth=0');assert(await PVv('qp')===415,'sourate as-Sajda, page 415');await back();assert(await p.locator('.adc').count()===16,'retour aux adhkar');await back();
await p.fill('.di input[type=search]','السفر');await wait(300);assert(await p.locator('.adl').count()>2&&(await p.locator('.adl').allTextContents()).some(t=>t.normalize('NFD').replace(/[\u064b-\u0652]/g,'').includes('دعاء السفر')),'recherche '+await p.locator('.adl').allTextContents());await p.evaluate(()=>{PV.aq='';PV.rr()});
/* ---- السبحة ---- */
await na(2);const tap=async k=>p.evaluate(k=>{for(let i=0;i<k;i++)document.querySelector('.tbr').click()},k),nb=()=>p.textContent('.tbr b');await p.click('.tbr');await tap(32);assert(await nb()==='٣٣','33');await tap(1);assert(await nb()==='١'&&await p.evaluate(()=>PV.d.qr.tb.k[86]===34),'le tour repart, le total du jour continue');await shot(p,'adhkar-3');
await p.click('.tbo button >> nth=1');await p.click('.tbc button >> nth=5');assert(await nb()==='٠'&&/أَسْتَغْفِرُ/.test(await p.textContent('.tbx')),'autre dhikr');await tap(100);assert(await nb()==='١٠٠','100');
await p.click('.pvseg button >> nth=1');await tap(33);assert(/الْحَمْدُ/.test(await p.textContent('.tbx')),'après la prière : la suite avance seule');await tap(33);await tap(33);assert(/وَحْدَهُ/.test(await p.textContent('.tbx')),'fin de la centaine');await shot(p,'adhkar-4');await tap(1);assert(await p.evaluate(()=>PV.d.qr.tb.s===0),'33 + 33 + 33 + 1');
/* ---- السنة ---- */
await na(3);await p.waitForSelector('.snj');assert(vus.includes('sunna.json')&&!vus.includes('charh.json'),'explications chargées seulement à la demande');const j=await p.evaluate(()=>[snJour(),snJour(),new Set(Array.from({length:snJourL().length},(_,d)=>{const v=today;let i;try{today=()=>addD('2026-12-22',d);i=snJour()}catch(_){i=d}finally{try{today=v}catch(_){}}return i})).size===snJourL().length,snJourL().length]);
assert(j[0]===j[1]&&S.g[S.h[j[0]][3]]==='صحيح'&&S.c.find(c=>c[0]===5)[3].includes(j[0]),'حديث اليوم : صحيح, le même toute la journée ('+j[3]+' différents : '+j[2]+')');assert((await p.textContent('.snj .qrx'))===S.h[j[0]][2],'texte exact');await shot(p,'adhkar-5');
await p.click('.snj .pvb >> nth=0');await p.waitForSelector('.snx ul');await shot(p,'adhkar-6');assert(/v1\.8\.0/.test(await p.textContent('.snx .qrsr'))&&await p.getAttribute('.snx a','href')==='https://hadeethenc.com/ar/browse/hadith/'+S.h[j[0]][0],'source, version et lien');
/* les 3582 hadiths affichés = fichier officiel, aux seuls blancs près */
const b2=await p.evaluate(()=>{const N=t=>t.replace(/\s+/g,''),o=[],p=document.createElement('div');document.querySelector('#pv').appendChild(p);QR.sn.h.forEach((h,i)=>{p.innerHTML='';snFiche(p,i);const [a,b,d]=QR.sx[i],m=b.replace(/[.\s…]/g,'')?b:'',c=p.querySelector('.snf').textContent,x=p.querySelector('.snx').textContent;if(N(c)!==N(h[2]+QR.sn.g[h[3]]+h[4])||!N(x).startsWith(N('الشرح'+a+(m?'معاني الكلمات'+m:'')+(d.trim()?'من فوائد الحديث'+d:'')+'النص والشرح')))o.push(h[0])});p.remove();return o});
assert(!b2.length,'3582 hadiths : texte, degré, source, explication, mots et enseignements identiques '+b2.slice(0,5));
await p.click('.snjb .pvb >> nth=0');assert(await p.evaluate(()=>PV.d.qr.sn.length===1&&PV.d.qr.sn[0].id==='s'+PV.d.qr.sn[0].h),'favori');await back();assert(await p.locator('.fav').count()===1,'المفضلة');
await p.click('.di .adl:has-text("الفضائل والآداب")');await p.click('.di .adl >> nth=0');const cc=await PVv('sc');assert(cc===265,'sous-catégorie');await p.click('.di .adl >> nth=3');assert(await p.locator('.snl').count()===16,'فضائل بر الوالدين : 16 hadiths');await shot(p,'adhkar-7');await p.click('.snl >> nth=9');await back();assert(await p.locator('.snl').count()===16,'retour à la liste');await back();assert(await PVv('sc')===265,'retour au dossier au-dessus');await back();await back();assert(await p.locator('.snj').count()===1,'retour à la Sunna');
const cov=await p.evaluate(()=>{const S=QR.sn,o=[];S.c.forEach(c=>{const U=S.c.filter(x=>x[1]===c[0]&&x[3].length),D=new Set(U.flatMap(x=>x[3]));if(U.some(u=>u[3].some(i=>!c[3].includes(i))))o.push(c[0])});return o});assert(!cov.length,'chaque dossier contient ses sous-dossiers');
await p.fill('.di input[type=search]','إنما الأعمال بالنيات');await wait(450);assert(await p.locator('.snl').count()>=1,'recherche dans les hadiths');await p.evaluate(()=>{PV.sq='';PV.rr()});
/* ---- petit écran ---- */
await p.setViewportSize({width:320,height:640});for(const [n,f] of [['a',"PV.qm='a';PV.ad=null"],['chap',"PV.qm='a';PV.ad=96"],['t',"PV.ad=null;PV.qm='t'"],['s',"PV.qm='s'"],['hadith',"PV.qm='s';PV.sh=0"]]){await p.evaluate(f=>{(0,eval)(f);PV.rr()},f);await wait(120);const o=await p.evaluate(()=>{const b=document.querySelector('#pv .pvc');return b.scrollWidth-b.clientWidth});assert(o<=0,'320 px sans débordement : '+n+' '+o)}await shot(p,'adhkar-8');
/* ---- hors ligne ---- */
await p.context().setOffline(true);const h=await p.evaluate(async()=>{const o=[];for(const f of ['adhkar.json','sunna.json','charh.json'])o.push((await qrLire(f)).byteLength);return o});await p.context().setOffline(false);assert(h.every(x=>x>1e5),'relus et vérifiés sans réseau');
/* fichier abîmé : refusé */
const re=await p.evaluate(async()=>{const c=await caches.open('coran-alfred'),h=QR_SHA['adhkar.json'];await c.put('coran/adhkar.json?'+h.slice(0,12),new Response('[]'));const b=await qrLire('adhkar.json');return b.byteLength});assert(re>1e5,'copie abîmée remplacée');
await p.evaluate(()=>{PV.go('h');PV.go('q')});assert(await p.evaluate(()=>PV.qm==null&&PV.sh==null)&&await p.locator('.qrli').count()===114,'la section rouvre sur le Coran');
assert(!err,'aucune erreur');await br.close()})().catch(e=>{console.error(e);process.exit(1)});
