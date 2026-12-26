/* الأكاديمية : l’Académie QHSE, venue d’OSS (v256). Ici : l’entrée, les fichiers, l’état et la reprise des progrès.
   academie/ : outils.js (langue, calculateurs), cours.js (leçons), jeu.js (Aventure QHSE), ecrans.js (pages). Lus à la première ouverture de la section, puis gardés sur le téléphone.
   PV.d.ac = {isor:{leçon:1}, acs:{lg:{jour:séance}, rv:{leçon:révision}, md}, gm:{monde:{s:[étoiles], f:[ratés]}, _…}, ui:{réglages, meilleurs scores}, imp}. PV.ac = ce qui est affiché. */
/* empreintes écrites par tools/version.mjs */
const AC_SHA={'outils.js':'9811ecb7640dd6095e20db5ce91cc9cf4076b37bca8bb550d4e87de47aca2a73','cours.js':'51decd4f25d40747a54b1dff742e7757714f3ed94ae86325d2848983f5e307da','jeu.js':'c984a7e84ae7dd7ff697f2685e8a8852cd239d8f20b38994182631ab0cc69547','ecrans.js':'c73df80ed8cbc658d5a812c44aa191e5cfd19a1129bdc43e00e1bb5d71b32881'};
const AC={};
const acEt=()=>PV.ac||(PV.ac={t:'j'});
/* une seule copie vivante (PV.ach) : une synchronisation peut remplacer PV.d pendant une partie, on réunit alors les deux au lieu de perdre la partie */
function acD(){const D=PV.d;if(!D)return PV.ach||(PV.ach={});const n=D.ac||(D.ac={});if(!PV.ach)PV.ach=n;else if(PV.ach!==n)D.ac=acUnir(PV.ach,n);return PV.ach}
const acSv=()=>{acD();pvSv()};
const acUi={get:k=>{const v=(acD().ui||{})[k];return v==null?null:v},set:(k,v)=>{const a=acD();a.ui=a.ui||{};if(a.ui[k]!==v){a.ui[k]=v;acSv()}}};
/* réunit deux progrès : tout ce qui a été gagné d’un côté ou de l’autre est gardé. Modifie et rend a ; b n’est pas touché. */
function acUnir(a,b){b=JSON.parse(JSON.stringify(b||{}));const O=(o,k)=>pvObj(o[k])?o[k]:o[k]={},plus=(o,p)=>{for(const k in p)if(o[k]==null)o[k]=p[k]},max=(o,p)=>{for(const k in p)o[k]=Math.max(+o[k]||0,+p[k]||0)};
if(b.isor)plus(O(a,'isor'),b.isor);
if(b.acs){const A=O(a,'acs'),B=b.acs,L=O(A,'lg'),V=O(A,'rv');for(const d in B.lg||{}){const x=L[d],y=B.lg[d];if(!x||y&&y.ok&&!x.ok)L[d]=y}for(const i in B.rv||{}){const x=V[i],y=B.rv[i];if(!x||y&&y.d>x.d)V[i]=y}A.md=A.md||B.md}
if(b.gm){const G=O(a,'gm');for(const k in b.gm){const x=G[k],y=b.gm[k];if(y==null)continue;
if(k[0]!=='_'&&y&&y.s){const W=O(G,k);['s','f'].forEach(c=>{const p=W[c]||(W[c]=[]);(y[c]||[]).forEach((v,i)=>p[i]=Math.max(p[i]||0,v||0))})}
else if(x==null)G[k]=y;
else if(k==='_sp'||k==='_ic'||k==='_ex'||k==='_ev'||k==='_v')max(x,y);
else if(k==='_mx')plus(x,y);
else if(k==='_dc'){const r=Math.max(x.b||0,y.b||0);if((y.l||'')>(x.l||''))Object.assign(x,y);x.b=r}
else if(k==='_wk'){const n=Math.max(x.a||0,y.a||0);if(y.k===x.k){max(O(x,'c'),y.c);plus(O(x,'r'),y.r)}else if(y.k>x.k)Object.assign(x,y);x.a=n}
else if(k==='_ac'&&y.s>x.s)x.s=y.s}}
if(b.ui){const U=O(a,'ui');for(const k in b.ui)U[k]=/^isoq/.test(k)?String(Math.max(+U[k]||0,+b.ui[k]||0)):U[k]==null?b.ui[k]:U[k]}
if(b.imp&&!a.imp)a.imp=b.imp;return a}
/* ---- reprise depuis OSS : sa base (« hse-v1 » et les autres espaces) et sa copie du cloud sont seulement LUES ---- */
const acOss={ec:[],tk:[],rq:[],inc:[]};
const AC_UI=['aclang','gmtm','gmsnd','isod','isoq','isoq14','isoq9','isoqa','isoqr','isoqt','isoqg','isoqn','isoh','detc','dotz','dotm','dgc_deg','dgc_des','dgc_alm'];
function acBase(n){return new Promise(ok=>{let q;try{q=indexedDB.open(n)}catch(_){ok(null);return}q.onupgradeneeded=()=>{try{q.transaction.abort()}catch(_){}};q.onerror=e=>{e.preventDefault();ok(null)};q.onsuccess=()=>{const d=q.result;d.onversionchange=()=>d.close();if(!d.objectStoreNames.contains('k')){d.close();ok(null);return}
const g=d.transaction('k','readonly').objectStore('k').get('state');g.onsuccess=()=>{ok(g.result||null);d.close()};g.onerror=()=>{ok(null);d.close()}}})}
const acPart=s=>{const o={};if(s)['isor','acs','gm'].forEach(k=>{if(pvObj(s[k])&&Object.keys(s[k]).length)o[k]=s[k]});return o};
const acGagne=o=>{const n=x=>Object.keys(x||{}).length,et=Object.entries(o.gm||{}).reduce((t,[k,w])=>t+(k[0]!=='_'&&w&&w.s?w.s.reduce((a,b)=>a+(b||0),0):0),0);return {l:n(o.isor),s:Object.values((o.acs||{}).lg||{}).filter(x=>x&&x.ok).length,e:et}};
const acPlein=o=>{const g=acGagne(o);return g.l+g.s+g.e+Object.keys(((o.gm||{})._mx)||{}).length>0};
/* rend 1 si quelque chose a changé. La copie du cloud ne sert que si ce téléphone n’a rien, et une seule fois. */
async function acReprend(){const D=PV.d;if(!D)return 0;let L=['hse-v1'];try{L=(await indexedDB.databases()).map(x=>x.name).filter(n=>n==='hse-v1'||/^hse-ws-/.test(n))}catch(_){}
const o={};for(const n of L){const s=await acBase(n);if(!s)continue;if(n==='hse-v1')Object.keys(acOss).forEach(k=>acOss[k]=Array.isArray(s[k])?s[k]:[]);acUnir(o,acPart(s))}
if(PV.d!==D&&!PV.d)return 0;const a=acD(),imp=a.imp||{};let cl=imp.cl;
if(!acPlein(o)&&!cl&&!imp.h&&pvCanCloud()&&navigator.onLine)try{const r=await sbFetch('state?select=data');r.forEach(x=>acUnir(o,acPart(x.data)));cl=1}catch(_){}
if(!PV.d)return 0;const ui={};AC_UI.forEach(k=>{const v=localStorage.getItem('oss-'+k);if(v!=null)ui[k]=v});if(Object.keys(ui).length)o.ui=ui;
const h=alHash(JSON.stringify(o));if(h===imp.h||!acPlein(o)&&!o.ui){if(cl&&!imp.cl){acD().imp=Object.assign(imp,{cl});acSv()}return 0}
const b=acD();/* déjà repris une fois : les erreurs apprises depuis ne reviennent pas */if(imp.h&&o.gm)delete o.gm._mx;acUnir(b,o);b.imp=Object.assign({},imp,{h,cl},!imp.n&&acPlein(o)?{n:acGagne(o)}:{});acSv();return 1}
/* ---- fichiers ---- */
const acCharge=()=>AC.p||(AC.p=(async()=>{const T=await Promise.all(['outils.js','cours.js','jeu.js','ecrans.js'].map(async n=>new TextDecoder().decode(await alLire('academie',n,AC_SHA[n]))));
T.forEach(t=>{const s=el('script');s.textContent=t;document.head.appendChild(s);s.remove()});if(typeof acPage!=='function')throw new Error('empreinte');AC.ok=1})().catch(e=>{AC.p=null;throw e}));
/* ---- section ---- */
function acVue(bd,re){const re2=()=>{if(PV.d&&PV.tab==='ac'&&PV.rr)PV.rr()};
if(AC.ok&&PV.aci){acEcran(bd,re);return}
const w=alVide('🎓','كنحل الأكاديمية…');w.dir='rtl';bd.appendChild(w);
acCharge().then(async()=>{if(!PV.aci&&PV.d){await acReprend().catch(()=>{});if(PV.d)PV.aci=1}re2()}).catch(e=>{if(!w.isConnected)return;w.lastChild.textContent=/empreinte/.test(e.message)?'الملفات ديال الأكاديمية وصلو ناقصين. عاود من بعد.':'المرة الأولى خاصها الإنترنت باش يتحملو الدروس (نص Mo تقريبا). من بعد كيخدمو بلا إنترنت.';const b=el('button','pvb','عاود');b.onclick=re;w.appendChild(b)})}
/* retour : du livre vers les livres */
function acRetour(){const e=PV.ac;if(!e||!e.b)return false;e.b=null;e.y=0;PV.rr();return true}
