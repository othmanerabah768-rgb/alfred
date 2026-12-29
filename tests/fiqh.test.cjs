// الفرائض : listes de fiqh affichées = fichier vérifié, retour, recherche, Alfred, petit écran, hors ligne.
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const {chromium,assert,phone,A,wait,shot}=require('./outils.cjs');
const lire=f=>fs.readFileSync(path.join(__dirname,'..',f)),F=JSON.parse(lire('coran/fiqh.json')),S=JSON.parse(lire('coran/sunna.json')),T=JSON.parse(lire('coran/texte.json'));
(async()=>{
assert(lire('js/30-coran.js').toString().includes(crypto.createHash('sha256').update(lire('coran/fiqh.json')).digest('hex')),'empreinte fiqh.json');
const P=F.l.flatMap(l=>l.s.flatMap(s=>s.p)),lt=t=>t.replace(/[^\u0621-\u064a]/g,'');
assert(F.l.length===52&&new Set(F.l.map(l=>l.i)).size===52&&F.l.every(l=>l.t&&F.g.some(g=>g[0]===l.g)&&l.s.length&&l.s.every(s=>s.p.length&&s.p.every(p=>p.x.some(x=>!x[0])))),'52 listes, aucune vide');
assert(P.every(p=>p.x.every(x=>lt(p.f).includes(lt(x[1])))),'chaque élément est dans son passage');
assert(P.every(p=>F.livres[p.k]||p.k[0]==='H'&&S.h.some(h=>h[0]===+p.k.slice(1))||p.k==='Q9:60'),'chaque passage a sa source');
assert(P.filter(p=>p.k[0]==='H').every(p=>S.h.find(h=>h[0]===+p.k.slice(1))[2].normalize().includes(p.f.normalize())),'hadiths : texte de HadeethEnc');
assert(F.l.every(l=>l.v.every(v=>F.nazm[v])&&l.q.every(q=>T.ayat?T.ayat[q]:true)&&l.h.every(h=>S.h.some(x=>x[0]===h))),'vers, versets et hadiths existent');
const br=await chromium.launch(),p=await phone(br,{sess:false,ai:()=>'مزيان'}),vus=[];p.on('request',r=>{const m=r.url().match(/coran\/(\w+\.json)/);if(m)vus.push(m[1])});let err=0;p.on('pageerror',e=>{err++;console.log(e.stack)});
await p.goto(A);await p.waitForSelector('.algb .pvb.g');await p.evaluate(async()=>{await pvCreate('code-test-1',true);pvoOz().rd=today();alEnter(document.getElementById('pv'));PV.go('q')});await p.waitForSelector('.qrli');
assert(!vus.includes('fiqh.json')&&await p.locator('.dinav button').count()===5,'cinquième bouton, rien chargé d’avance');
const back=()=>p.evaluate(()=>alBack()),PVv=k=>p.evaluate(k=>PV[k],k),noms=()=>p.locator('.di .adl b').allTextContents();
await p.click('.dinav button >> nth=4');await p.waitForSelector('.fqg');assert((await noms()).join('|')===F.l.filter(l=>l.g==='i').map(l=>l.t).join('|'),'première partie : '+await noms());await shot(p,'fiqh-1');
for(const [k] of F.g){await p.click('.fqg [data-g='+k+']');assert((await noms()).length===F.l.filter(l=>l.g===k).length,'partie '+k)}
/* les 52 listes affichées = fichier */
const bad=await p.evaluate(()=>{const o=[],d=document.createElement('div');document.querySelector('#pv').appendChild(d);QR.fq.l.forEach(l=>{d.innerHTML='';fqListe(d,l);const vu=[...d.querySelectorAll('.fqs li:not(.fqi) span,.fqs .fqi')].map(x=>x.textContent).join('|'),v=l.s.flatMap(s=>s.p.flatMap(p=>p.x.map(x=>x[1]))).join('|'),n=[...d.querySelectorAll('.fqn span')].map(x=>x.textContent).join('|'),k=l.s.every((s,i)=>s.p.every(p=>d.querySelectorAll('.fqs')[i].textContent.includes(fqSrc(p.k))));if(vu!==v||n!==l.v.flatMap(x=>QR.fq.nazm[x]).join('|')||!k||[...d.querySelectorAll('.fqs')].some(s=>[...s.querySelectorAll('i')].some((x,i)=>x.textContent!==qn(i+1))))o.push([l.i,vu,v])});d.remove();return o});
assert(!bad.length,'les 52 listes affichées sont celles du fichier '+JSON.stringify(bad.slice(0,1)));
await p.click('.fqg [data-g=t]');await p.click('.di .adl[data-i=wudu-f]');assert(await p.locator('.fqs li').count()===7&&/الأخضري/.test(await p.textContent('.fqs'))&&!await p.locator('.dinav').count(),'فرائض الوضوء : 7, livre nommé');await shot(p,'fiqh-2');
/* verset puis hadith, et retour à la liste */
await p.click('.fqd .pvb >> nth=0');assert(await PVv('qp')===108&&await p.evaluate(()=>{const r=qrRef(674);return r.s===5&&r.a===6}),'verset du wudu dans le mushaf');await back();assert(await PVv('fq')==='wudu-f'&&await p.locator('.fqs').count()>0,'retour du mushaf');
await p.click('.fqd .pvb >> nth=1');await p.waitForSelector('.snf');assert(await p.evaluate(()=>QR.sn.h[PV.sh][0])===3313,'hadith ouvert');await back();assert(await PVv('fq')==='wudu-f'&&await p.locator('.fqs').count()>0,'retour du hadith à la liste');
await back();assert(await PVv('fq')==null&&await PVv('fg')==='t'&&await p.locator('.fqg .on').textContent()==='الطهارة','retour aux listes, même partie');
/* recherche, mots de tous les jours compris */
for(const [q,i] of [['نواقض الصوم','sawm-n'],['نواقض الصيام','sawm-n'],['مبطلات الصلاة','sal-n'],['فرائض الوضوء','wudu-f'],['أركان الإسلام','islam'],['التيمم','tay-f'],['كفارة','kaffara']]){await p.fill('.di input[type=search]',q);await wait(260);assert(await p.locator('.di .adl').first().getAttribute('data-i')===i,'recherche '+q+' : '+(await noms()).slice(0,3))}
await p.fill('.di input[type=search]','زقزقز');await wait(260);assert(/ما لقيت/.test(await p.textContent('.di')),'rien trouvé');await p.click('.fqg [data-g=w]');assert(await p.inputValue('.di input[type=search]')==='','une partie vide la recherche');
/* Alfred : bonne source, carte du fichier, réponse sans IA */
const K=await p.evaluate(async()=>{const o={};for(const q of ['شنو هما فرائض الوضوء','نواقض الصيام','شنو كيبطل الصلاة','أركان الإسلام','شروط صحة الصلاة','فرائض الصلاة'])o[q]=[KN_REQ.test(q),knDevine(q),(await knCherche(q,''))[0],((await knSeul(q)||{}).src||[{}])[0].i];o.x=knExtrait('F:wudu-f',4000);o.r=knRefs('ها هي',{C1:{k:'kn',id:'F:wudu-f',n:'x'}}).src;return o});
for(const [q,i] of [['شنو هما فرائض الوضوء','wudu-f'],['نواقض الصيام','sawm-n'],['شنو كيبطل الصلاة','sal-n'],['أركان الإسلام','islam'],['شروط صحة الصلاة','sal-c'],['فرائض الصلاة','sal-f']])assert(K[q][0]&&K[q][1]==='fiqh'&&K[q][2]==='F:'+i&&K[q][3]==='F:'+i,'Alfred '+q+' '+K[q]);
assert(/النية/.test(K.x.texte)&&/الأخضري/.test(K.x.texte)&&K.x.madhhab==='مالكي'&&K.r[0].i==='F:wudu-f','extrait avec le livre, carte même oubliée');
assert(await p.evaluate(()=>['واش كاين حديث على الصبر','سورة البقرة','دعاء السفر'].map(knDevine).join())==='hadith,coran,adhkar','les autres sujets ne changent pas');
await p.evaluate(()=>{const c=knCarte({i:'F:wudu-f',n:'x'},()=>{},0);c.id='kf';document.querySelector('.di').prepend(c)});await p.waitForSelector('#kf .fqs li');assert(await p.locator('#kf .fqs li').count()===7,'carte : la liste du fichier');await p.click('#kf .pvb');assert(await PVv('fq')==='wudu-f','carte → liste');
/* petit écran */
for(const w of [360,320]){await p.setViewportSize({width:w,height:640});for(const i of [null,'islam','sal-s','hajj-w','zak-a']){await p.evaluate(i=>{PV.qm='f';PV.fq=i;PV.rr()},i);await wait(80);const o=await p.evaluate(()=>{const b=document.querySelector('#pv .pvc');return [b.scrollWidth-b.clientWidth,[...document.querySelectorAll('.dinav button')].some(x=>x.scrollWidth>x.clientWidth)]});assert(o[0]<=0&&!o[1],w+' px sans débordement : '+i+' '+o)}}await p.evaluate(()=>{PV.fq=null;PV.rr()});await shot(p,'fiqh-3');
await p.click('.qrso');assert(/المرشد المعين/.test(await p.textContent('.pvs'))&&/ابن جزي/.test(await p.textContent('.pvs')),'sources');await back();
await p.context().setOffline(true);assert(await p.evaluate(async()=>(await qrLire('fiqh.json')).byteLength)>5e4,'relu et vérifié sans réseau');await p.context().setOffline(false);
await p.evaluate(()=>{PV.go('h');PV.go('q')});assert(await PVv('fq')==null&&await PVv('qm')==null,'la section rouvre sur le Coran');
assert(!err,'aucune erreur');await br.close()})().catch(e=>{console.error(e);process.exit(1)});
