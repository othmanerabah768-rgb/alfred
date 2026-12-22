/* Hors ligne, notification du matin, rappels à l’heure. V est calculé par « node tools/version.mjs » : ne pas le changer à la main. */
const V='alfred-970903a520';
const F=['./','index.html','app.css','base.css','icones.css','design.css','journal.css','journal/papier.webp','journal/cuir.webp','polices/main-la.woff2','polices/main-ar.woff2','polices/texte-la.woff2','polices/texte-ar.woff2','polices/titre-la.woff2','polices/titre-ar.woff2','manifest.webmanifest','icon-192.png','icon-512.png','icon-maskable-512.png','js/01-base.js','js/02-ia.js','js/03-coffre-argent-journal.js','js/04-synchro.js','js/05-echecs.js','js/06-echecs-entrainement.js','js/07-discussion.js','js/08-jeux.js','js/09-visage.js','js/10-alfred.js','js/11-accueil.js','js/12-demenagement.js','js/14-soir-semaine.js','js/17-jeux-plus.js','js/15-empreinte.js','js/16-agent.js','js/18-echecs-ouvertures.js','js/19-candidature.js','js/20-echecs-prof.js','js/21-emploi.js','js/22-hedra.js','js/23-resumes.js','js/24-hors-ligne.js','js/25-comptes.js','js/26-chesscom.js','js/27-apparence.js','js/28-journal.js','js/29-secours.js','js/30-rappels-heure.js','js/13-demarrage.js'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
/* OSS partage le même stockage : on n’efface que les anciennes versions d’Alfred */
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>/^alfred-/.test(x)&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
/* fichiers de l’application : la copie complète d’une même version ; le reste passe normalement */
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||u.search)return;
e.respondWith(caches.open(V).then(c=>c.match(e.request.mode==='navigate'?'index.html':e.request)).then(h=>h||fetch(e.request)))});
const db=()=>new Promise((ok,ko)=>{const q=indexedDB.open('alfred',1);q.onupgradeneeded=()=>q.result.createObjectStore('k');q.onsuccess=()=>ok(q.result);q.onerror=()=>ko(q.error)});
const op=(d,m,f)=>new Promise((ok,ko)=>{const t=d.transaction('k',m),q=f(t.objectStore('k'));t.oncomplete=()=>ok(q.result);t.onerror=()=>ko(t.error)});
async function jour(){const d=await db();try{const p=await op(d,'readonly',s=>s.get('plan')),n=new Date(Date.now()+(p&&p.dt||0)),z=v=>String(v).padStart(2,'0'),t=n.getFullYear()+'-'+z(n.getMonth()+1)+'-'+z(n.getDate());if(!p||!p.on||n.getHours()<9||!p.days[t]||await op(d,'readonly',s=>s.get('vu'))===t)return false;
await op(d,'readwrite',s=>s.put(t,'vu'));await self.registration.showNotification('Alfred',{body:p.days[t]===1?'عندك تذكير واحد كيتسناك اليوم.':'عندك '+p.days[t]+' تذكيرات كيتسناوك اليوم.',tag:'alfred-jour',icon:'icon-192.png',lang:'ar',dir:'rtl'});return true}finally{d.close()}}
self.addEventListener('periodicsync',e=>{if(e.tag==='alfred-jour')e.waitUntil(jour().catch(()=>{}).then(()=>sonne()).catch(()=>{}))});
/* rappels à l’heure (js/30) : le serveur réveille le téléphone avec une notification vide, et le texte se lit ici, dans la base du téléphone.
   Montre ce qui est arrivé à l’heure et n’a pas encore été montré (24 h au plus). Renvoie 1 si quelque chose est affiché, ou l’a été il y a moins de 10 min. */
async function sonne(){const d=await db();try{const p=await op(d,'readonly',s=>s.get('rh'));if(!p||!p.on)return 0;const n=Date.now()+(p.ec||0),vu=await op(d,'readonly',s=>s.get('rhv'))||[],deja=new Set(vu.map(v=>v.k));
const L=(p.L||[]).concat(p.test?[{k:'test|'+p.test,at:p.test,test:1}]:[]).filter(x=>x.at<=n+15e4&&x.at>n-864e5&&!deja.has(x.k)).sort((a,b)=>a.at-b.at);
for(const x of L){let t='';if(p.txt&&x.ct)try{t=new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:x.iv},p.k,x.ct))}catch(_){}
await self.registration.showNotification(t||'Alfred',{body:x.test?'التجربة نجحات. التذكيرات غادي يوصلوك فوقتهم، واخا نكون مسدود.':t?'⏰ '+x.h:'⏰ عندك تذكير مع '+x.h+'. حل Alfred باش تشوفو.',tag:'rh-'+x.k,icon:'icon-192.png',lang:'ar',dir:t?'auto':'rtl',timestamp:x.at-(p.ec||0)});vu.push({k:x.k,t:n})}
if(L.length)await op(d,'readwrite',s=>s.put(vu.slice(-200),'rhv'));return L.length||vu.some(v=>n-v.t<6e5)?1:0}finally{d.close()}}
/* Android exige une notification visible à chaque réveil : sans rien à montrer (rappel effacé entre-temps), une phrase neutre */
async function reveil(){const a=await sonne().catch(()=>0),b=await jour().catch(()=>false);if(!a&&!b)await self.registration.showNotification('Alfred',{body:'شوف التذكيرات ديالك.',tag:'alfred-rh',icon:'icon-192.png',lang:'ar',dir:'rtl'})}
self.addEventListener('push',e=>e.waitUntil(reveil()));
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(self.clients.matchAll({type:'window'}).then(L=>L.length?L[0].focus():self.clients.openWindow('./')))});
