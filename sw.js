/* Hors ligne + notification du matin. V est calculé par « node tools/version.mjs » : ne pas le changer à la main. */
const V='alfred-df3e28f8d1';
/* lecteur PDF (pdf.js) : gros et rarement changé, donc dans son propre cache ; le renommer quand on change les fichiers de pdf/ */
const VP='alfred-pdfjs-6.5.438',P=['pdf/pdf.min.mjs','pdf/pdf.worker.min.mjs','pdf/wasm/openjpeg.wasm','pdf/wasm/jbig2.wasm','pdf/wasm/qcms_bg.wasm'];
const F=['./','index.html','app.css','base.css','icones.css','design.css','polices/texte-la.woff2','polices/texte-ar.woff2','polices/titre-la.woff2','polices/titre-ar.woff2','manifest.webmanifest','icon-192.png','icon-512.png','icon-maskable-512.png','js/01-base.js','js/02-ia.js','js/03-coffre-argent-journal.js','js/04-synchro.js','js/05-echecs.js','js/06-echecs-entrainement.js','js/07-discussion.js','js/08-jeux.js','js/09-visage.js','js/10-alfred.js','js/11-accueil.js','js/12-demenagement.js','js/14-soir-semaine.js','js/17-jeux-plus.js','js/15-empreinte.js','js/16-agent.js','js/18-echecs-ouvertures.js','js/19-candidature.js','js/20-echecs-prof.js','js/21-emploi.js','js/22-hedra.js','js/23-resumes.js','js/24-hors-ligne.js','js/25-comptes.js','js/26-chesscom.js','js/27-apparence.js','js/28-bibliotheque.js','js/13-demarrage.js'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'reload'})))).then(pdfLa).then(()=>self.skipWaiting())));
const pdfLa=async()=>{const c=await caches.open(VP);for(const u of P)if(!await c.match(u))await c.add(u)};
/* OSS partage le même stockage : on n’efface que les anciennes versions d’Alfred */
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>/^alfred-/.test(x)&&x!==V&&x!==VP).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
/* fichiers de l’application : la copie complète d’une même version ; le reste passe normalement */
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method==='POST'&&u.origin===location.origin&&u.pathname===new URL('partager',self.registration.scope).pathname){e.respondWith(partage(e));return}
if(e.request.method!=='GET'||u.origin!==location.origin||u.search)return;
e.respondWith(caches.open(/\/pdf\//.test(u.pathname)?VP:V).then(c=>c.match(e.request.mode==='navigate'?'index.html':e.request)).then(h=>h||fetch(e.request)))});
const db=()=>new Promise((ok,ko)=>{const q=indexedDB.open('alfred',1);q.onupgradeneeded=()=>q.result.createObjectStore('k');q.onsuccess=()=>ok(q.result);q.onerror=()=>ko(q.error)});
const op=(d,m,f)=>new Promise((ok,ko)=>{const t=d.transaction('k',m),q=f(t.objectStore('k'));t.oncomplete=()=>ok(q.result);t.onerror=()=>ko(t.error)});
async function jour(){const d=await db();try{const p=await op(d,'readonly',s=>s.get('plan')),n=new Date(),z=v=>String(v).padStart(2,'0'),t=n.getFullYear()+'-'+z(n.getMonth()+1)+'-'+z(n.getDate());if(!p||!p.on||n.getHours()<9||!p.days[t]||await op(d,'readonly',s=>s.get('vu'))===t)return;
await op(d,'readwrite',s=>s.put(t,'vu'));await self.registration.showNotification('Alfred',{body:p.days[t]===1?'عندك تذكير واحد كيتسناك اليوم.':'عندك '+p.days[t]+' تذكيرات كيتسناوك اليوم.',tag:'alfred-jour',icon:'icon-192.png',lang:'ar',dir:'rtl'})}finally{d.close()}}
self.addEventListener('periodicsync',e=>{if(e.tag==='alfred-jour')e.waitUntil(jour().catch(()=>{}))});
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(self.clients.matchAll({type:'window'}).then(L=>L.length?L[0].focus():self.clients.openWindow('./')))});

/* ---- Partager vers Alfred (manifest : share_target) ----
   Le fichier peut peser des centaines de Mo : on lit l’envoi morceau par morceau et on l’écrit au fur et à mesure dans le stockage privé (OPFS, dossier « bib »), sans jamais le garder en mémoire.
   Alfred est peut-être verrouillé : le fichier attend sous la clé « bibin:<id> », js/28-bibliotheque.js le range après l’ouverture. */
const bibNote=async(k,v)=>{const d=await db();try{await op(d,'readwrite',s=>s.put(v,k))}finally{d.close()}};
const bibGenre=(n,t)=>/pdf/i.test(t)||/\.pdf$/i.test(n)?'p':/^video\//i.test(t)||/\.(mp4|m4v|mkv|webm|mov|3gp)$/i.test(n)?'v':'';
function cherche(b,m,i){for(;(i=b.indexOf(m[0],i))>=0;i++){if(i+m.length>b.length)return -1;let k=1;while(k<m.length&&b[i+k]===m[k])k++;if(k===m.length)return i}return -1}
async function recevoir(req,say){const bo=(req.headers.get('content-type')||'').match(/boundary="?([^";]+)/i);if(!bo||!req.body)throw new Error('envoi vide');
const E=new TextEncoder(),fin=E.encode('\r\n--'+bo[1]),tete=E.encode('\r\n\r\n'),dir=await(await navigator.storage.getDirectory()).getDirectoryHandle('bib',{create:true}),rd=req.body.getReader();
let b=E.encode('\r\n'),stop=false,cur=null,n=0,total=0,mode='debut';
const plus=async()=>{const {done,value}=await rd.read();if(done)return false;const x=new Uint8Array(b.length+value.length);x.set(b);x.set(value,b.length);b=x;return true};
const ecrit=async x=>{if(cur&&x.length){await cur.w.write(x);cur.sz+=x.length;total+=x.length;say(total)}};
try{while(!stop){
if(mode==='tete'){const i=cherche(b,tete,0);if(i<0){if(b.length>65536||!await plus())throw new Error('envoi illisible');continue}
const h=new TextDecoder().decode(b.subarray(0,i));b=b.slice(i+4);const f=(h.match(/filename="([^"]*)"/i)||[])[1],t=((h.match(/content-type:\s*([^\r\n;]+)/i)||[])[1]||'').trim(),nm=f&&f.replace(/%22/g,'"').replace(/%0D|%0A/gi,' '),k=nm!=null?bibGenre(nm,t):'';
if(k){const id=Date.now().toString(36)+Math.random().toString(36).slice(2,8);cur={id,k,n:nm,sz:0,w:await(await dir.getFileHandle(id,{create:true})).createWritable()}}mode='corps';continue}
/* début ou corps : jusqu’au prochain séparateur */
const i=cherche(b,fin,0);if(i<0){const g=Math.max(0,b.length-fin.length+1);if(mode==='corps')await ecrit(b.subarray(0,g));b=b.slice(g);if(!await plus())throw new Error('envoi coupé');continue}
if(mode==='corps')await ecrit(b.subarray(0,i));b=b.slice(i+fin.length);
if(cur){await cur.w.close();const {w,...r}=cur;cur=null;if(r.sz){await bibNote('bibin:'+r.id,Object.assign(r,{d:Date.now()}));n++}else await dir.removeEntry(r.id)}
while(b.length<2)if(!await plus())throw new Error('envoi coupé');
if(b[0]===45&&b[1]===45)stop=true;mode='tete';/* après le séparateur : \r\n puis les en-têtes */}
}catch(e){if(cur){const id=cur.id;await cur.w.abort().catch(()=>{});await dir.removeEntry(id).catch(()=>{})}throw e}
return n}
function partage(e){const E=new TextEncoder();let ctl;const page=new ReadableStream({start(c){ctl=c}}),put=t=>{try{ctl.enqueue(E.encode(t))}catch(_){}};
put('<!DOCTYPE html><html lang="ar" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Alfred</title><style>body{margin:0;height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;background:#0a1311;color:#edf3ef;font:17px/1.6 system-ui,sans-serif;text-align:center}img{width:96px;border-radius:28px}#n{color:#f0cf85;font-variant-numeric:tabular-nums}</style><img src="icon-192.png" alt=""><div>كندخل الملف للمكتبة…<br>خلي Alfred محلول.</div><div id="n" dir="ltr"></div>'+' '.repeat(1024));
let vu=0;const say=t=>{if(t-vu<8e6)return;vu=t;put('<script>document.getElementById("n").textContent="'+Math.round(t/1048576)+' Mo"</script>')};
e.waitUntil(recevoir(e.request,say).then(n=>n?0:bibNote('biberr','type'),x=>bibNote('biberr',x&&x.name==='QuotaExceededError'?'place':String(x&&x.message||x)).catch(()=>{})).then(()=>{put('<script>location.replace("./#partage")</script>');try{ctl.close()}catch(_){}}));
return new Response(page,{headers:{'content-type':'text/html; charset=utf-8','cache-control':'no-store'}})}
