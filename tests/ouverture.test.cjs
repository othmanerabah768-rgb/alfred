// Ouverture rapide (alReste, js/13) : l’écran du code marche sans les sections, et rien ne s’ouvre avant qu’elles soient toutes arrivées.
const fs=require('fs'),path=require('path');const {chromium,assert,phone,A,wait}=require('./outils.cjs');
const H=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8'),SU=[...H.matchAll(/(?:type|rel)="suite" (?:src|href)="([^"]+)"/g)].map(m=>m[1]),JS=SU.filter(f=>f.endsWith('.js'));
const est=u=>SU.find(f=>u.endsWith('/alfred/'+f)),estU=u=>!!est(u.pathname);
(async()=>{const br=await chromium.launch();assert(JS.length>40,JS.length+' fichiers après l’écran du code');
const p=await phone(br,{vite:1});let ouvre,barre=new Promise(ok=>ouvre=ok),dem=[];
await p.route(estU,async r=>{dem.push(est(new URL(r.request().url()).pathname));await barre;await r.continue()});
/* premier contact : créer */
await p.goto(A,{waitUntil:'commit'});await p.waitForSelector('.algb .pvb.g');assert(await p.evaluate(()=>typeof pvoChat==='undefined'),'écran du code affiché avant les sections');
await p.click('.algb .pvb.g');const F=await p.$$('.algb input');await F[0].fill('code-vite-1');await F[1].fill('code-vite-1');await p.click('.algb form .pvb');await wait(600);
assert(await p.evaluate(()=>!PV.d&&!!document.querySelector('#pv.lk')),'création : attend les sections');
ouvre();await p.waitForSelector('.pvn');assert(await p.evaluate(()=>!!PV.d),'puis s’ouvre');assert(SU.every(f=>dem.includes(f)),'tous les fichiers « suite » sont lus');
const ordre=await p.evaluate(()=>[...document.head.querySelectorAll('script[src]')].map(s=>s.getAttribute('src')));assert(ordre.join()===JS.join(),'même ordre que index.html');
assert(await p.evaluate(()=>!document.querySelector('link[rel=suite]')&&[...document.querySelectorAll('link[rel=stylesheet]')].every(l=>l.sheet)),'tous les styles sont là');
/* retour : le code tapé avant l’arrivée des sections n’est pas perdu */
await p.evaluate(()=>pvSave());barre=new Promise(ok=>ouvre=ok);await p.reload({waitUntil:'commit'});await p.waitForSelector('#pv.lk form input');await p.click('.rko');await p.waitForSelector('.pvs');await p.evaluate(()=>document.querySelector('.pvs').remove());
await p.fill('#pv.lk input','code-vite-1');await p.click('#pv.lk form .pvb');await wait(500);assert(await p.evaluate(()=>!PV.d),'code tapé : attend');ouvre();await p.waitForSelector('.pvn');assert(true,'s’ouvre dès que tout est là');
/* un fichier manque : jamais à moitié ouvert, une barre propose de recharger */
const casse=r=>r.abort();await p.route('**/js/30-coran.js',casse);await p.reload();await p.waitForSelector('.almaj');await p.fill('#pv.lk input','code-vite-1');await p.click('#pv.lk form .pvb');await wait(400);assert(await p.evaluate(()=>!PV.d),'fichier manquant : ne s’ouvre pas à moitié');
await p.unroute('**/js/30-coran.js',casse);await Promise.all([p.waitForEvent('load'),p.click('.almaj .pvb:not(.pvi)')]);await p.waitForSelector('#pv.lk form input');await p.fill('#pv.lk input','code-vite-1');await p.click('#pv.lk form .pvb');await p.waitForSelector('.pvn');assert(true,'rechargé : s’ouvre');
/* connexion au compte depuis l’écran du code, sections toujours absentes */
const q=await phone(br,{vite:1,sess:false});await q.route(estU,()=>{});await q.goto(A,{waitUntil:'commit'});await q.click('.algb .pvb');await q.fill('.pvs input[type=email]','t@t');await q.fill('.pvs input[type=password]','x');await q.click('.pvs .pvb:not(.g)');await q.waitForFunction(()=>!!sess(),null,{timeout:8000});assert(true,'connexion au compte sans les sections');
assert(!p.errs.length&&!q.errs.length,'aucune erreur');await br.close()})().catch(e=>{console.log('ERR',e.message);process.exit(1)});
