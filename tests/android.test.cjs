// Couche de l’application Android (android/pont.js) sur le vrai site : discussion seule, cloud jamais modifié, empreinte.
const {chromium,assert,phone,A,wait,code,S,shot}=require('./outils.cjs');const fs=require('fs'),path=require('path');
const C='code-android-1',R=path.resolve(__dirname,'..');
(async()=>{const br=await chromium.launch(),a=await phone(br);await a.goto(A);await a.waitForSelector('.algb');
await a.evaluate(async C=>{await pvCreate(C,true);PV.d.rem=[{id:'r1',n:'rdv',d:today(),done:0}];await pvSave();clearTimeout(PV.pt);await pvPush()},C);
const av=JSON.stringify(S.rows),ob=Object.keys(S.obj).join();assert(S.rows.__alf,'copie du cloud prête');
const b=await phone(br,{vp:{width:390,height:620}}),ecrit=[];b.on('request',q=>{if(/supabase/.test(q.url())&&!['GET','OPTIONS'].includes(q.method())&&!/\/list\//.test(q.url()))ecrit.push(q.method()+' '+q.url())});
await b.addInitScript(()=>{window.CACHE=0;window.AlfredAndroid={cacher(){CACHE++},bioPrete:()=>true,chiffrer(i,c){setTimeout(()=>appRep(i,'x.'+btoa(c)),20)},dechiffrer(i,v){setTimeout(()=>appRep(i,atob(v.split('.')[1])),20)}}});
await b.route(/\/alfred\/(index\.html)?(\?.*)?$/,r=>r.fulfill({contentType:'text/html; charset=utf-8',body:fs.readFileSync(R+'/index.html','utf8').replace('<script src="js/13-demarrage.js">','<script src="pont.js"></script>$&')}));
await b.route(/\/alfred\/pont\.js$/,r=>r.fulfill({contentType:'text/javascript',body:fs.readFileSync(R+'/android/pont.js','utf8')}));
await b.goto(A);assert(await code(b,C),'code et copie du cloud : ouvert');await b.waitForSelector('.pvoc .appnote');await b.waitForSelector('.ald');assert(await b.evaluate(()=>PV.d.rem[0].n==='rdv'),'les données du cloud sont là');
await b.click('.ald .pvb');await b.waitForFunction(()=>pvGet('bio').then(x=>x&&x.nat));assert(!(await b.evaluate(async C=>JSON.stringify(await pvGet('bio')).includes(C),C)),'empreinte activée, code pas en clair');
await shot(b,'android-1');
/* une écriture reste sur ce téléphone */
await b.evaluate(async()=>{PV.d.rem.push({id:'r2',n:'essai',d:today(),done:0});PV.d.docs=[];await pvPut({iv:new Uint8Array(12),ct:new Uint8Array(5)},'doc:z');await pvSave();await pvPush();await pvDocsUp()});await wait(1800);
await b.evaluate(()=>document.querySelector('.pvoc')._close());await wait(200);assert(await b.evaluate(()=>CACHE===1&&!!document.querySelector('.pvoc')),'✕ : la fenêtre se cache, la discussion est prête');
await b.evaluate(()=>{document.querySelector('.pvoc')._close();PV.go('r')});await wait(200);assert(await b.evaluate(()=>CACHE===1&&!document.querySelector('.pvoc')&&PV.tab==='r'),'une carte ouvre sa section');
await b.evaluate(()=>appRetour());await wait(100);await b.evaluate(()=>{if(PV.tab!=='h')appRetour()});await wait(200);assert(await b.evaluate(()=>CACHE===1&&!!document.querySelector('.pvoc')),'retour : de nouveau la discussion');
assert(await b.evaluate(()=>appRetour())===false,'retour dans la discussion : ferme la fenêtre');
await b.evaluate(()=>alLock());await b.waitForSelector('#pv.lk form');await b.evaluate(()=>appOuvert());await b.waitForFunction(()=>PV.d&&document.querySelector('.pvoc'),null,{timeout:9000});assert(await b.evaluate(()=>PV.d.rem.length===2),'verrouillé puis ouvert par l’empreinte');
assert(JSON.stringify(S.rows)===av&&Object.keys(S.obj).join()===ob&&!ecrit.length,'cloud intact, aucune écriture tentée '+ecrit.join());
const n=await phone(br,{sess:false});await n.addInitScript(()=>{window.AlfredAndroid={cacher(){},bioPrete:()=>false}});await n.route(/\/alfred\/$/,r=>r.fulfill({contentType:'text/html; charset=utf-8',body:fs.readFileSync(R+'/index.html','utf8').replace('<script src="js/13-demarrage.js">','<script src="pont.js"></script>$&')}));await n.route(/\/alfred\/pont\.js$/,r=>r.fulfill({contentType:'text/javascript',body:fs.readFileSync(R+'/android/pont.js','utf8')}));
await n.goto(A);await n.waitForSelector('.algb .pvb');await wait(200);assert(!(await n.locator('text=بدا من الصفر').count()),'pas de coffre vide');await n.click('.algb .pvb');await n.fill('.pvs input[type=email]','t@t');await n.fill('.pvs input[type=password]','x');await n.evaluate(()=>localStorage.removeItem('oss-ia'));await n.locator('.pvs .pvf .pvb').first().click();await n.waitForSelector('#pv.lk form input');assert(await n.evaluate(()=>iaProv()&&iaKey(iaCfg(),'gem')==='@srv'),'après connexion : IA du serveur prête');await shot(n,'android-2');
assert(!a.errs.length&&!b.errs.length&&!n.errs.length,'aucune erreur');await br.close()})().catch(e=>{console.log('ERR',e.message);process.exit(1)});
