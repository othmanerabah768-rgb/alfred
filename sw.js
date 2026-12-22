/* Hors ligne + notification du matin. V est calculé par « node tools/version.mjs » : ne pas le changer à la main. */
const V='alfred-0158989a7d';
const F=['./','index.html','app.css','base.css','icones.css','design.css','polices/texte-la.woff2','polices/texte-ar.woff2','polices/titre-la.woff2','polices/titre-ar.woff2','manifest.webmanifest','icon-192.png','icon-512.png','icon-maskable-512.png','js/01-base.js','js/02-ia.js','js/03-coffre-argent-journal.js','js/04-synchro.js','js/05-echecs.js','js/06-echecs-entrainement.js','js/07-discussion.js','js/08-jeux.js','js/09-visage.js','js/10-alfred.js','js/11-accueil.js','js/12-demenagement.js','js/14-soir-semaine.js','js/17-jeux-plus.js','js/15-empreinte.js','js/16-agent.js','js/18-echecs-ouvertures.js','js/19-candidature.js','js/20-echecs-prof.js','js/21-emploi.js','js/22-hedra.js','js/23-resumes.js','js/24-hors-ligne.js','js/25-comptes.js','js/26-chesscom.js','js/27-apparence.js','js/13-demarrage.js'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
/* OSS partage le même stockage : on n’efface que les anciennes versions d’Alfred */
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>/^alfred-/.test(x)&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
/* fichiers de l’application : la copie complète d’une même version ; le reste passe normalement */
/* images officielles de Riot : gardées sur le téléphone (cache à part, conservé d’une version à l’autre) ; après un patch, l’ancienne image sert si le réseau manque */
const IM='img-alfred';
async function image(u){const c=await caches.open(IM),v=u.pathname.split('/')[2],k=u.origin+u.pathname.replace('/cdn/'+v+'/','/cdn/'),h=await c.match(k+'?v='+v);if(h)return h;
try{const r=await fetch(u.href,{mode:'cors',credentials:'omit'});if(!r.ok)throw 0;await c.delete(k,{ignoreSearch:true});await c.put(k+'?v='+v,r.clone()).catch(()=>{});return r}catch(_){return await c.match(k,{ignoreSearch:true})||Response.error()}}
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method==='GET'&&u.host==='ddragon.leagueoflegends.com'&&/^\/cdn\/[\d.]+\/img\/champion\/\w+\.png$/.test(u.pathname)){e.respondWith(image(u));return}
if(e.request.method!=='GET'||u.origin!==location.origin||u.search)return;
e.respondWith(caches.open(V).then(c=>c.match(e.request.mode==='navigate'?'index.html':e.request)).then(h=>h||fetch(e.request)))});
const db=()=>new Promise((ok,ko)=>{const q=indexedDB.open('alfred',1);q.onupgradeneeded=()=>q.result.createObjectStore('k');q.onsuccess=()=>ok(q.result);q.onerror=()=>ko(q.error)});
const op=(d,m,f)=>new Promise((ok,ko)=>{const t=d.transaction('k',m),q=f(t.objectStore('k'));t.oncomplete=()=>ok(q.result);t.onerror=()=>ko(t.error)});
async function jour(){const d=await db();try{const p=await op(d,'readonly',s=>s.get('plan')),n=new Date(),z=v=>String(v).padStart(2,'0'),t=n.getFullYear()+'-'+z(n.getMonth()+1)+'-'+z(n.getDate());if(!p||!p.on||n.getHours()<9||!p.days[t]||await op(d,'readonly',s=>s.get('vu'))===t)return;
await op(d,'readwrite',s=>s.put(t,'vu'));await self.registration.showNotification('Alfred',{body:p.days[t]===1?'عندك تذكير واحد كيتسناك اليوم.':'عندك '+p.days[t]+' تذكيرات كيتسناوك اليوم.',tag:'alfred-jour',icon:'icon-192.png',lang:'ar',dir:'rtl'})}finally{d.close()}}
self.addEventListener('periodicsync',e=>{if(e.tag==='alfred-jour')e.waitUntil(jour().catch(()=>{}))});
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(self.clients.matchAll({type:'window'}).then(L=>L.length?L[0].focus():self.clients.openWindow('./')))});
