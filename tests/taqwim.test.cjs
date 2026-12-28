// التقويم ومواقيت الصلاة : dates annoncées, fêtes, jeûnes, marge des mois à venir, communiqué reconnu, heures officielles, écrans.
const {chromium,assert,phone,A,wait,shot}=require('./outils.cjs');const fs=require('fs');
(async()=>{
/* ---- le communiqué dans les flux ---- */
const T=await import('../tools/taqwim.mjs'),q=s=>Date.parse(s),a=(s,t,d,h,o)=>({s,o:o||'ma',t,d:d||'',q:q(h||'2027-01-08T19:30Z')}),now=q('2027-01-08T21:00Z'),V=(L,n,g)=>T.annonces(L,g||{},n||now);
const oui=[a('هسبريس','فاتح شهر شعبان يوم الأحد بالمغرب'),a('Le12','وزارة الأوقاف.. بعد غد الأحد أول أيام شهر شعبان بالمغرب')];
assert(V(oui)['1448-8'].d==='2027-01-10','deux journaux : 1er chaabane le dimanche 10');assert(!V(oui.slice(0,1))['1448-8'],'un seul journal : rien');
assert(V([a('هسبريس','فاتح شعبان غدا السبت بالمغرب'),a('لكم','وزارة الأوقاف تعلن غدا السبت فاتح شهر شعبان')])['1448-8'].d==='2027-01-09','croissant vu : samedi 9');
assert(!V([...oui,a('لكم','فاتح شعبان غدا السبت بالمغرب')])['1448-8'],'journaux en désaccord : rien');
assert(!V([a('هسبريس','فلكي: فاتح شعبان بالمغرب يوم الأحد'),a('Le12','هل يكون الأحد فاتح شعبان بالمغرب؟')])['1448-8'],'un calcul ou une question ne compte pas');
assert(!V([a('هسبريس','السعودية تعلن الأحد فاتح شعبان، والمغرب ينتظر'),a('Le12','مصر: الأحد فاتح شعبان وزارة الأوقاف المصرية')])['1448-8'],'un autre pays ne compte pas');
assert(!V(oui.map(x=>({...x,q:q('2027-01-07T10:00Z')})))['1448-8'],'avant le soir du 29 : rien');assert(!V(oui.map(x=>({...x,t:x.t.replace('الأحد','الثلاثاء')})))['1448-8'],'jour impossible : rien');
const fitr=[a('هسبريس','عيد الفطر غدا الأربعاء في المغرب .. هسبريس تتمنى لكم عيدا مباركا سعيدا','',"2027-03-09T19:40Z"),a('العمق المغربي','رسميا.. الأربعاء أول أيام عيد الفطر بالمغرب','','2027-03-09T19:45Z')];
assert(V(fitr,q('2027-03-09T21:00Z'),{'1448-8':{d:'2027-01-10'},'1448-9':{d:'2027-02-08'}})['1448-10'].d==='2027-03-10','عيد الفطر reconnu par son nom');
const adha=[a('هسبريس','وزارة الأوقاف تعلن فاتح ذي الحجة غدا السبت وعيد الأضحى يوم الاثنين 17 ماي','','2027-05-07T20:30Z'),a('Le12','فاتح ذي الحجة غدا السبت بالمغرب وعيد الأضحى الاثنين','','2027-05-07T20:30Z')];
assert(V(adha,q('2027-05-07T22:00Z'),{'1448-8':{d:'2027-01-10'},'1448-9':{d:'2027-02-08'},'1448-10':{d:'2027-03-10'},'1448-11':{d:'2027-04-08'}})['1448-12'].d==='2027-05-08','le jour de l’Aïd dans le titre ne trompe pas');
/* ---- l’application ---- */
const br=await chromium.launch();for(const w of [390,320]){const p=await phone(br,{sess:false,vp:{width:w,height:844},ai:()=>'مزيان'}),J={v:1,m:{}};await p.route(/hijri\.json/,r=>r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(J)}));
await p.route(/manifest\.webmanifest\?h=/,r=>r.abort());/* sinon l’heure du serveur corrige celle du test */
await p.clock.setFixedTime(new Date('2026-12-28T11:30:00Z'));
await p.goto(A);await p.waitForSelector('.algb .pvb.g');await p.evaluate(async()=>{await pvCreate('code-taqw-1',true);alEnter(document.getElementById('pv'))});await wait(500);
const d=(f,x)=>p.evaluate(f,x),H=s=>d(s=>{const h=tqH(tqN(s));return h&&h.j+'-'+h.M.m+'-'+h.M.y},s),ev=s=>d(s=>tqEv(tqN(s)).map(e=>e.n+(e.f?'*':'')).join('|'),s),jn=s=>d(s=>tqS(tqN(s)).join(),s);
if(w===390){
/* communiqués du ministère, relus dans la presse */
for(const [s,h] of [['2025-06-27','1-1-1447'],['2025-09-05','12-3-1447'],['2026-02-19','1-9-1447'],['2026-03-20','1-10-1447'],['2026-05-27','10-12-1447'],['2026-06-17','1-1-1448'],['2026-08-25','12-3-1448'],['2026-11-11','1-6-1448'],['2026-12-10','30-6-1448'],['2026-12-11','1-7-1448'],['2026-12-28','18-7-1448']])assert(await H(s)===h,s+' = '+h);
assert(await d(()=>{let n=tqMois()[0].n;for(const M of tqMois()){if(M.n!==n||M.l<29||M.l>30)return false;n+=M.l}return true}),'mois de 29 ou 30 jours, sans trou');
for(const [s,e] of [['2026-10-31','عيد الوحدة*'],['2025-10-31',''],['2027-01-01','رأس السنة الميلادية*'],['2027-01-06','ذكرى الإسراء والمعراج'],['2027-01-11','ذكرى تقديم وثيقة المطالبة بالاستقلال*'],['2027-01-14','رأس السنة الأمازيغية 2977*'],['2027-03-05','ليلة 27 من رمضان'],['2027-03-10','عيد الفطر*'],['2027-05-17','عيد الأضحى*'],['2027-06-06','فاتح السنة الهجرية*'],['2027-06-15','عاشوراء'],['2027-08-14','ذكرى استرجاع إقليم وادي الذهب*'],['2027-08-15','عيد المولد النبوي*'],['2027-11-18','عيد الاستقلال*']])assert(await ev(s)===e,s+' : '+(e||'rien')+' '+await ev(s));
/* jeûnes : les interdits passent avant tout */
for(const [s,k] of [['2026-12-28','lt'],['2026-12-23','bd'],['2026-12-24','bd,lt'],['2026-12-29',''],['2027-02-08','rm'],['2027-03-10','id'],['2027-03-11','lt,sh'],['2027-05-15','dh'],['2027-05-16','ar'],['2027-05-17','id'],['2027-05-20','tc'],['2027-05-21','bd'],['2027-06-14','ta,lt,mh'],['2027-06-15','as,mh'],['2027-02-07','av'],['2027-01-26','cb']])assert(await jn(s)===k,'jeûne '+s+' : '+(k||'rien')+' / '+await jn(s));
await p.waitForTimeout(100);const ids=await d(async()=>{await snTout();return [...Object.values(TQ_S).map(x=>x[2]),4540,...Object.values(SL_S).flat().map(x=>x[3]),65715,11280,7186].filter(i=>QR.sn.rg[i]==null)});assert(!ids.length,'chaque hadith existe dans le fichier vérifié '+ids);
/* heures de prière : tableaux officiels */
const O=JSON.parse(fs.readFileSync(__dirname+'/salat.json','utf8')),R=await d(O=>{let n=0,f=0,mx=0,casa=0;for(const c in O)for(const s in O[c]){const v=SL_V.find(x=>x[0]===c);slCalc(tqN(s),v).forEach((t,i)=>{const o=O[c][s].split(' ')[i],e=Math.abs(t-(+o.slice(0,2)*60+ +o.slice(3)));n++;if(e){f++;if(v===SL_V[0])casa++}mx=Math.max(mx,e)})}return {n,f,mx,casa}},O);
assert(R.n>=960&&R.f<=2&&R.mx<=1&&!R.casa,'heures officielles : '+(R.n-R.f)+' sur '+R.n+' à la minute, Casablanca toutes');
assert(await d(()=>{for(let n=tqN('2027-01-01');n<tqN('2028-01-01');n++)for(const v of SL_V){const L=slCalc(n,v);if(L.some((x,i)=>!(x>0&&x<1440)||i&&x<=L[i-1]+30))return false}return true}),'toute l’année 2027, toutes les villes : heures dans l’ordre');
assert(await d(()=>{const x=slProch();return x.i===2&&slH(x.t)==='12:37'&&x.m===67}),'prochaine prière : الظهر dans 67 minutes');
assert(await d(()=>slProche(33.6,-7.6).c==='الدار البيضاء'&&!slProche(33.6,-7.6).la&&slProche(31.13,-7.92).la===31.13&&slProche(48.85,2.35)===null),'position : ville, campagne, étranger');
const X=await d(()=>pvoSys());assert(/18 رجب 1448/.test(X)&&!/12:37|الدار البيضاء/.test(X),'l’IA reçoit la date, pas la ville')}
/* écrans */
assert(/18رجب/.test(await p.textContent('.tqh'))&&/28دجنبر/.test(await p.textContent('.tqh'))&&/الظهر 12:37/.test(await p.textContent('.slh')),'cartes de l’accueil');
if(process.env.SHOT){await p.locator('.slh').evaluate(e=>e.scrollIntoView({block:'start'}));await wait(200);await shot(p,'tq-accueil-'+w)}
const deb=()=>d(()=>{const b=document.querySelector('.pvc');return b.scrollWidth>b.clientWidth||[...b.querySelectorAll('*')].some(e=>{const r=e.getBoundingClientRect();return r.width&&(r.right>innerWidth+1||r.left<-1)})});
await p.click('.tqh');assert(await d(()=>PV.tab==='ta'),'la carte ouvre le calendrier');assert(!await deb(),w+' px : le calendrier ne dépasse pas');await shot(p,'tq-mois-'+w);
await p.click('.tqnv .pvi >> nth=1');assert(/يناير 2027/.test(await p.textContent('.tqnv'))&&/شعبان/.test(await p.textContent('.tqnv')),'mois suivant');await p.click('.tqg button >> nth=24');assert(/متوقع: يقدر يتبدل بنهار/.test(await p.textContent('.tqc')),'mois pas encore annoncé : dit clairement');await shot(p,'tq-janvier-'+w);
await p.click('.pvseg button >> nth=1');assert(/شعبان 1448/.test(await p.textContent('.tqnv b'))&&!await deb(),'vue par mois hégirien');await shot(p,'tq-hijri-'+w);
if(w===390){for(let i=0;i<3;i++){await d(()=>{PV.tq=null;PV.rr()})}await p.locator('.alli .tqr').first().evaluate(e=>e.scrollIntoView({block:'start'}));await wait(150);await shot(p,'tq-siyam');
await p.click('.alli .tqr:has-text("الأيام البيض") .tqb');await p.waitForFunction(()=>PV.sh!=null);assert(/ثلاث عشرة|البيض/.test((await p.textContent('.pvc')).replace(/[\u064b-\u0652]/g,'')),'le bouton ouvre le hadith')}
await d(()=>PV.go('sl'));assert(!await deb(),w+' px : les prières ne dépassent pas');await shot(p,'sl-'+w);
if(w===390){await p.evaluate(()=>document.querySelector('.slp').scrollIntoView());await shot(p,'sl-sunan');
await p.click('.alli .allg');await p.fill('.pvsp .alchi input','مراك');await p.click('.pvsp .allg');assert(await d(()=>PV.d.sl.c==='مراكش')&&/12:39/.test(await p.textContent('.slp')),'ville changée : Marrakech');
await d(()=>{PV.sl=tqN('2027-01-01');PV.rr()});assert(/الجمعة/.test(await p.textContent('.slp'))&&!/4 ركعات، جوج بجوج.*4 ركعات بلاصة/.test(await p.textContent('.slp')),'vendredi : sunna de الجمعة');
/* le communiqué arrive, puis la correction à la main */
await p.clock.setFixedTime(new Date('2027-01-08T19:40:00Z'));await d(()=>PV.go('ta'));assert(/هلال شعبان/.test(await p.textContent('.pvc')),'soir du 29 : on peut noter le communiqué');await shot(p,'tq-hilal');await p.click('.tqc .pvf .pvb >> nth=0');assert(await d(()=>PV.d.tq['1448-8']==='2027-01-09'&&tqMois().find(M=>M.c==='1448-8').s==='m'),'noté à la main');
J.m['1448-8']={d:'2027-01-10',s:['هسبريس','Le12']};await d(async()=>{TQ.lu=0;await tqLire()});assert(await d(()=>{const M=tqMois().find(M=>M.c==='1448-8');return M.s==='o'&&tqI(M.n)==='2027-01-10'}),'le communiqué officiel l’emporte');
J.m={'1448-8':{d:'2027-01-20'},'x':{d:'<b>'}};await d(async()=>{TQ.lu=0;await tqLire()});assert(await d(()=>tqI(tqMois().find(M=>M.c==='1448-8').n)==='2027-01-09'),'date impossible refusée')}
assert(!p.errs.length,'aucune erreur '+p.errs);await p.context().close()}
await br.close()})().catch(e=>{console.log('FAIL',e);process.exit(1)});
