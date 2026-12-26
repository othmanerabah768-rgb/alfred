// Mise à jour sur un réseau faible : les fichiers inchangés ne sont pas retéléchargés, une coupure ne fait pas tout recommencer, un fichier d’une autre version est refusé.
const http=require('http'),fs=require('fs'),path=require('path'),crypto=require('crypto');const {chromium,assert}=require('./outils.cjs');
const R=path.resolve(__dirname,'..'),SW=fs.readFileSync(R+'/sw.js','utf8'),emp=b=>crypto.createHash('sha256').update(b).digest('hex').slice(0,16);
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css'},CH=['app.css','base.css'],vus=[];let v=1,panne=()=>false;
const lit=f=>{const b=fs.readFileSync(path.join(R,f));return v>1&&CH.includes(f)?Buffer.concat([b,Buffer.from('/* v'+v+' */')]):b};
const sw=()=>v===1?SW:CH.reduce((s,f)=>s.replace(new RegExp("('"+f+"':')[0-9a-f]+"),(_,a)=>a+emp(lit(f))),SW.replace(/const V='[^']*'/,"const V='alfred-essai"+v+"'"));
const srv=http.createServer((q,r)=>{let f=decodeURIComponent(new URL(q.url,'http://x').pathname).slice(1)||'index.html';if(f==='vide.html'){r.writeHead(200,{'content-type':'text/html'});return r.end('<p>.')}
if(f==='sw.js'){r.writeHead(200,{'content-type':'text/javascript','cache-control':'no-store'});return r.end(sw())}
if(!fs.existsSync(path.join(R,f))){r.writeHead(404);return r.end()}vus.push(f);const p=panne(f);if(p===1)return q.socket.destroy();r.writeHead(200,{'content-type':T[path.extname(f)]||'application/octet-stream'});r.end(p||lit(f))});
(async()=>{await new Promise(ok=>srv.listen(0,ok));const br=await chromium.launch(),p=await (await br.newContext()).newPage(),B='http://localhost:'+srv.address().port+'/';p.setDefaultTimeout(40000);
const cache=n=>p.evaluate(async n=>{const k=await caches.keys();return k.includes(n)?(await(await caches.open(n)).keys()).length:0},n),maj=()=>p.evaluate(async()=>{const r=await navigator.serviceWorker.getRegistration();await r.update().catch(()=>{});const w=r.installing;if(w)await new Promise(ok=>{const f=()=>{if(['redundant','activated'].includes(w.state))ok()};w.onstatechange=f;f()});await new Promise(z=>setTimeout(z,300));return caches.keys()});
const total=(SW.match(/const F=(\[[^\]]*\])/)[1].match(/'/g).length)/2;
await p.goto(B+'vide.html');await p.evaluate(async()=>{await navigator.serviceWorker.register('sw.js');await navigator.serviceWorker.ready});await p.waitForFunction(()=>navigator.serviceWorker.controller||navigator.serviceWorker.getRegistration().then(r=>r.active&&r.active.state==='activated'));
const v1=SW.match(/const V='([^']*)'/)[1];assert(await cache(v1)===total,'première installation complète');
// un fichier passe, l’autre est coupé à chaque essai
v=2;vus.length=0;panne=f=>f==='base.css'?1:0;let k=await maj();assert(k.includes(v1)&&await cache('alfred-essai2')===total-2,'coupure : l’ancienne version reste, le reste est gardé');
assert(vus.every(f=>CH.includes(f)),'seuls les fichiers changés sont demandés : '+[...new Set(vus)]);
panne=()=>0;vus.length=0;k=await maj();assert(vus.join()==='base.css','reprise : seulement le fichier manquant : '+vus);assert(k.join()==='alfred-essai2'&&await cache('alfred-essai2')===total,'mise à jour finie, ancienne version effacée');
assert(await p.evaluate(async()=>/v2/.test(await(await caches.match('base.css')).text())),'nouveau contenu');
// le site sert encore l’ancien fichier : jamais mélangé
v=3;panne=f=>f==='app.css'?Buffer.from('ancien'):0;k=await maj();assert(k.includes('alfred-essai2')&&await p.evaluate(async()=>!(await(await caches.open('alfred-essai3')).match('app.css'))),'fichier d’une autre version refusé');
panne=()=>0;k=await maj();assert(k.join()==='alfred-essai3','puis installée');
await p.goto(B);await p.waitForSelector('.algb');await p.context().setOffline(true);await p.reload();await p.waitForSelector('.algb');assert(true,'s’ouvre sans connexion');
await br.close();srv.close()})().catch(e=>{console.log('ERR',e);process.exit(1)});
