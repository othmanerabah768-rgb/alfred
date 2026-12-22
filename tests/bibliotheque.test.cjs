// Bibliothèque : partage (vrai service worker), dossier relié, reprise, lecture sans connexion.
const {chromium,assert,A,wait,shot}=require('./outils.cjs');const fs=require('fs'),path=require('path');
const VID=fs.readFileSync(path.join(__dirname,'essai.webm'));
/* PDF minimal de n pages */
const pdf=n=>{const O=['<</Type/Catalog/Pages 2 0 R>>','<</Type/Pages/Count '+n+'/Kids['+Array.from({length:n},(_,i)=>(4+2*i)+' 0 R').join(' ')+']>>','<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>'];for(let i=0;i<n;i++){const s='BT /F1 90 Tf 60 420 Td (Page '+(i+1)+') Tj ET';O.push('<</Type/Page/Parent 2 0 R/MediaBox[0 0 420 595]/Resources<</Font<</F1 3 0 R>>>>/Contents '+(5+2*i)+' 0 R>>','<</Length '+s.length+'>>stream\n'+s+'\nendstream')}
let t='%PDF-1.4\n';const X=O.map((o,i)=>{const p=t.length;t+=(i+1)+' 0 obj\n'+o+'\nendobj\n';return p}),x=t.length;return Buffer.from(t+'xref\n0 '+(O.length+1)+'\n0000000000 65535 f \n'+X.map(p=>String(p).padStart(10,'0')+' 00000 n \n').join('')+'trailer<</Size '+(O.length+1)+'/Root 1 0 R>>\nstartxref\n'+x+'\n%%EOF')};
(async()=>{const br=await chromium.launch(),c=await br.newContext({viewport:{width:390,height:844},deviceScaleFactor:process.env.SHOT?2:1,hasTouch:true,isMobile:true,reducedMotion:'reduce'});
await c.route(/^https?:\/\/(?!localhost)/,r=>r.abort());const p=await c.newPage(),errs=[];p.on('pageerror',e=>{errs.push(e.message);console.log('pageerror',e.message)});
await p.goto(A);await p.waitForSelector('.algb .pvb.g');await p.evaluate(()=>navigator.serviceWorker.ready);await p.waitForFunction(()=>navigator.serviceWorker.controller,null,{timeout:15000});
await p.evaluate(async()=>{await pvCreate('code-bib-1',true);alEnter($('#pv'));PV.go('b')});await wait(200);assert(/خاوية/.test(await p.textContent('.pvc')),'bibliothèque vide expliquée');await shot(p,'60-vide');
// Partager : même envoi POST que la feuille de partage d’Android
const partage=async F=>{await p.evaluate(()=>{const f=document.createElement('form');f.method='POST';f.enctype='multipart/form-data';f.action='partager';f.id='pf';f.innerHTML='<input name="titre" value="x"><input type="file" name="fichiers" multiple>';document.body.append(f)});await p.setInputFiles('#pf input[type=file]',F);await Promise.all([p.waitForURL(/#partage|alfred\/$/),p.evaluate(()=>document.getElementById('pf').submit())]);await p.waitForSelector('#pv.lk form input',{timeout:15000})};
const ouvre=async()=>{await p.fill('#pv.lk input','code-bib-1');await p.click('#pv.lk form .pvb');await p.waitForFunction(()=>PV.d&&document.querySelector('.pvn'))};
/* un corps qui contient des débuts de séparateur ne doit pas être coupé */
const piege=Buffer.concat([VID,Buffer.from('\r\n------WebKitFormBoundary\r\n--\r\n\r'),Buffer.alloc(200000,13)]);
await partage([{name:'حلقة_12 "x".webm',mimeType:'video/webm',buffer:piege},{name:'Cours HSE.pdf',mimeType:'application/pdf',buffer:pdf(12)},{name:'notes.txt',mimeType:'text/plain',buffer:Buffer.from('non')}]);
assert(await p.evaluate(()=>!PV.d),'le partage arrive pendant qu’Alfred est verrouillé');await ouvre();await p.waitForSelector('.bibl .bibr');
const L=await p.evaluate(()=>PV.d.bib.map(x=>[x.k,x.n,x.sz]));assert(L.length===2&&L[0][0]==='v'&&L[0][1]==='حلقة 12 "x"'&&L[1][1]==='Cours HSE','PDF et vidéo rangés, texte refusé '+JSON.stringify(L));
const same=await p.evaluate(async()=>{const f=await bibFichier(PV.d.bib[0]),h=await crypto.subtle.digest('SHA-256',await f.arrayBuffer());return [...new Uint8Array(h)].map(b=>b.toString(16).padStart(2,'0')).join('')});assert(same===require('crypto').createHash('sha256').update(piege).digest('hex'),'fichier identique octet par octet');
await p.waitForFunction(()=>document.querySelectorAll('.bibl .bibt img').length===2,null,{timeout:15000});assert(true,'vignettes vidéo et PDF');
// hors connexion à partir d’ici
await c.setOffline(true);
await p.click('.bibl .bibr:has-text("Cours HSE") .bibt');await p.waitForSelector('.bibp canvas');assert(await p.locator('.bibp').count()===12,'PDF ouvert sans connexion');await wait(300);await shot(p,'61-pdf');
await p.evaluate(()=>{const b=document.querySelector('.bibb'),e=b.children[6];b.scrollTop=e.offsetTop+e.offsetHeight/2});await wait(700);assert(/^7 \/ 12$/.test(await p.textContent('.bibh .pvi[aria-label="Aller à une page"]')),'numéro de page');
assert(await p.locator('.bibp canvas').count()<8,'pages lointaines libérées');await p.click('.bibh .pvi[aria-label="Agrandir"]');await wait(400);assert(/^7 /.test(await p.textContent('.bibh .pvi[aria-label="Aller à une page"]')),'le zoom garde la page');
await p.goBack();await wait(300);assert(await p.locator('.bibv').count()===0&&await p.locator('.bibgo').count()===1,'retour Android ferme le lecteur, « continuer » proposé');
await p.click('.bibgo .bibt');await p.waitForSelector('.bibp canvas');await wait(300);assert(/^7 /.test(await p.textContent('.bibh .pvi[aria-label="Aller à une page"]')),'reprise à la page 7');await p.click('.bibh .pvi[aria-label="Fermer"]');
await p.click('.bibl .bibr:has-text("حلقة") .bibt');await p.waitForFunction(()=>{const v=document.querySelector('.bibv video');return v&&v.readyState>1});await p.evaluate(()=>document.querySelector('.bibv video').currentTime=50);await wait(900);await shot(p,'62-video');
// verrouillage en pleine lecture : position gardée
await p.evaluate(()=>alLock());await p.waitForSelector('#pv.lk form input');assert(await p.locator('video').count()===0,'le verrou arrête la vidéo');await ouvre();await p.evaluate(()=>PV.go('b'));
const pos=await p.evaluate(()=>PV.d.bib[0].p);assert(pos>=50&&pos<60,'position de la vidéo gardée ('+pos+')');await p.click('.bibl .bibr:has-text("حلقة") .bibt');await p.waitForFunction(()=>{const v=document.querySelector('.bibv video');return v&&v.currentTime>=49&&!v.seeking},null,{timeout:8000});assert(true,'la vidéo reprend au même endroit');await p.evaluate(()=>alBack());
await c.setOffline(false);
// dossier relié (un dossier OPFS joue le rôle de Movies/Telegram)
await p.evaluate(async B=>{const u=Uint8Array.from(atob(B),c=>c.charCodeAt(0)),t=await(await navigator.storage.getDirectory()).getDirectoryHandle('Telegram',{create:true});window.put=async(d,n)=>{const w=await(await d.getFileHandle(n,{create:true})).createWritable();await w.write(u);await w.close()};for(const n of ['VID_1.webm','VID_2.webm','VID_10.webm','photo.jpg'])await put(t,n);await put(await t.getDirectoryHandle('sous',{create:true}),'VID_11.webm');window.showDirectoryPicker=async()=>t;window.tg=t;PV.rr()},VID.toString('base64'));
await p.click('button:has-text("ربط مجلد")');await p.waitForFunction(()=>PV.d.bib.length===6);assert(true,'dossier relié : 4 vidéos, sous-dossier compris, photo ignorée');
await p.click('button:has-text("رتبهم")');await p.fill('.pvsp input[type=text]','Série A');await p.check('.pvsp input[type=checkbox]');await shot(p,'63-ranger');await p.click('.pvsp .pvb:has-text("Enregistrer")');
await p.click('.bibc button:has-text("Série A")');const T=()=>p.evaluate(()=>[...document.querySelectorAll('.bibl .bibn')].map(x=>x.textContent));assert((await T()).slice(-4).every(x=>/^Série A \d$/.test(x)),'série numérotée '+await T());await wait(1500);await shot(p,'64-serie');
await p.evaluate(async()=>{await tg.removeEntry('VID_2.webm');await put(tg,'VID_12.webm');await bibScan(1);PV.rr()});assert(await p.evaluate(()=>PV.d.bib.length===6&&PV.d.bib.some(x=>x.path==='VID_12.webm')&&!PV.d.bib.some(x=>x.path==='VID_2.webm')),'nouveau fichier ajouté, fichier effacé retiré');
await p.evaluate(()=>{BIB.dirs[0].h={name:'Telegram',queryPermission:async()=>window.okp?'granted':'prompt',requestPermission:async()=>{window.okp=1;return 'granted'},entries:()=>tg.entries(),getFileHandle:n=>tg.getFileHandle(n),getDirectoryHandle:n=>tg.getDirectoryHandle(n)};PV.rr()});await p.click('button:has-text("حل المجلد")');await wait(400);assert(await p.locator('button:has-text("حل المجلد")').count()===0&&await p.evaluate(()=>PV.d.bib.length)===6,'permission perdue : un bouton la redonne, rien n’est oublié');
await p.evaluate(()=>PV.go('p'));assert(/vidéos · 1 PDF/.test(await p.textContent('.altile[data-s=b]')),'tuile dans Plus');
await p.evaluate(()=>{BIB.c='';PV.go('b');document.querySelector('.pvc').scrollTop=0});await wait(300);await shot(p,'65-liste');
// supprimer efface aussi le fichier
await p.evaluate(()=>bibOte(PV.d.bib.find(x=>x.k==='p')));assert(await p.evaluate(async()=>{let n=0;for await(const _ of (await bibRoot()).keys())n++;return n})===1,'supprimer libère la place');
assert(!errs.length,'aucune erreur '+errs);await br.close()})().catch(e=>{console.log('FAIL',e);process.exit(1)});
