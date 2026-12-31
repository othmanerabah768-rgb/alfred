/* Synchro chiffrée avec le compte cloud. */
/* La salle part dans Supabase telle qu'elle est stockée ici : chiffrée avec le code (AES-GCM, clé PBKDF2). Le cloud ne voit jamais le code ni le contenu.
   Ligne ws_state ws='__alf' (meta vide : wsPull l'ignore). Documents du coffre : Storage photos/<uid>/alf/<id> (iv 12 octets + données chiffrées ; phClean ne touche qu'aux noms à 32 hex). */
const PVW='__alf';
const pvFl=()=>{try{return JSON.parse(localStorage.getItem('alf-vf')||'{}')}catch(_){return {}}};
const pvFlSet=o=>{try{localStorage.setItem('alf-vf',JSON.stringify(o))}catch(_){}};
/* une écriture à la fois : une modification faite pendant un envoi ne doit pas être oubliée du compte (lv) */
let pvSyQ=Promise.resolve();
const pvSyLit=async()=>(await pvGet('sync'))||{},pvSyGet=()=>pvSyQ.catch(()=>{}).then(pvSyLit);
const pvSyMaj=f=>pvSyQ=pvSyQ.catch(()=>{}).then(async()=>{const c=await pvSyLit();await pvPut(Object.assign(c,f(c)),'sync');return c});
const pvSySet=o=>pvSyMaj(()=>o);
const pvCanCloud=()=>{try{return !!(sess()&&navigator.onLine)}catch(_){return false}};
const pvSame=(a,b)=>!!a&&!!b&&a.length===b.length&&[...a].every((v,i)=>v===b[i]);
/* rk : le code, chiffré avec le code de secours (js/29) */
const pvRecOut=r=>Object.assign({pv:2,salt:pvB64(r.salt),iv:pvB64(r.iv),ct:pvB64(r.ct)},r.rk?{rk:r.rk}:{});
const pvRecIn=d=>Object.assign({enc:1,salt:pvUnB(d.salt),iv:pvUnB(d.iv),ct:pvUnB(d.ct)},d.rk?{rk:d.rk}:{});
const pvDec=async(k,rec)=>JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:rec.iv},k,rec.ct)));
async function pvCloudRow(full){const r=await sbFetch('ws_state?ws=eq.'+PVW+'&select='+(full?'data,updated_at':'updated_at'));return r[0]||null}
async function pvCloudHas(){if(!pvCanCloud())return false;try{return !!(await pvCloudRow())}catch(_){return false}}
/* chaque enregistrement local = une version de plus ; pv = dernière version envoyée ; ls = depuis quand l’envoi attend */
async function pvDirty(now){const c=await pvSyMaj(y=>Object.assign({lv:(y.lv||0)+1},(y.lv||0)>(y.pv||0)&&y.ls?{}:{ls:Date.now()}));pvPushSoon(now?0:1500);return c}
function pvPushSoon(ms){clearTimeout(PV.pt);PV.pt=setTimeout(()=>pvPush().catch(()=>{}),ms==null?1500:ms)}
async function pvPush(){if(PV.pu){PV.pu2=1;return PV.pu}PV.pu=(async()=>{try{do{PV.pu2=0;await pvPush1()}while(PV.pu2)}finally{PV.pu=null}})();return PV.pu}
async function pvPush1(){
if(!pvCanCloud())return;/* le compte d’abord, le contenu ensuite : jamais l’inverse, sinon un ancien contenu passerait pour le dernier */const sy=await pvSyGet(),lv=sy.lv||0,r=await pvGet();if(!r||!r.enc)return;
try{
if(lv>(sy.pv||0)||!sy.up){
const body=JSON.stringify({ws:PVW,meta:null,data:pvRecOut(r),updated_at:new Date().toISOString()});let rows;
/* empreinte de l’envoi : si la réponse se perd en route, on reconnaît notre propre version au lieu de la fusionner */
const si=pvB64(r.iv);await pvSySet({si:(sy.si||[]).filter(x=>x!==si).concat(si).slice(-8)});
if(!sy.up){if(await pvCloudRow())return pvPull(null);rows=await sbFetch('ws_state?on_conflict=owner,ws&select=updated_at',{method:'POST',headers:{Prefer:'resolution=merge-duplicates,return=representation'},body})}
else rows=await sbFetch('ws_state?ws=eq.'+PVW+'&updated_at=eq.'+encodeURIComponent(sy.up)+'&select=updated_at',{method:'PATCH',headers:{Prefer:'return=representation'},body});
if(!rows.length)return pvPull(null);/* modifiée ailleurs entre-temps : on fusionne */
await pvBase(rows[0].updated_at,r);await pvSySet({up:rows[0].updated_at,pv:lv})}
await pvDocsUp();await pvSySet({at:Date.now(),err:''});await svJour().catch(()=>{})
}catch(e){await pvSySet({err:e&&e.code==='auth'?'auth':String(e&&(e.txt||e.message||e.code)||'erreur').slice(0,100)})}}
/* « base » : la dernière version commune avec le cloud, chiffrée. Elle dit qui a changé quoi depuis : une modification ou un effacement fait d’un seul côté passe des deux côtés */
const pvBase=(up,r)=>pvPut({up,salt:r.salt,iv:r.iv,ct:r.ct},'base');
async function pvBaseLit(up,cles){const q=up&&await pvGet('base');if(!q||q.up!==up)return null;for(const [salt,k] of cles)if(k&&pvSame(q.salt,salt))try{return await pvDec(k,q)}catch(_){}return null}
const pvEg=(a,b)=>{if(a===b||a==null&&b==null)return true;if(!a||!b||typeof a!=='object'||typeof b!=='object'||Array.isArray(a)!==Array.isArray(b))return false;if(Array.isArray(a))return a.length===b.length&&a.every((v,i)=>pvEg(v,b[i]));for(const k in a)if(!pvEg(a[k],b[k]))return false;for(const k in b)if(b[k]!=null&&a[k]==null)return false;return true};
/* fusion à trois : z = version commune. Changé des deux côtés : champ par champ, et ce téléphone gagne ; effacé d’un côté mais modifié de l’autre : gardé */
function pvM3(k,x,y,z){if(pvEg(x,y))return x;if(pvEg(x,z))return y;if(pvEg(y,z))return x;if(x==null)return y;if(y==null)return x;
if(k==='ac'&&pvObj(x)&&pvObj(y)&&[x,y].some(v=>v.isor||v.gm||v.acs))return acUnir(JSON.parse(JSON.stringify(x)),y);if((k==='tv'||k==='bz'||k==='grd')&&pvObj(x)&&pvObj(y))return (y.m||0)>(x.m||0)?y:x;
if(Array.isArray(x)&&Array.isArray(y)){const Z=Array.isArray(z)?z:[],f=pvListKey(k,x.concat(y,Z));
if(!f){if(!x.concat(y,Z).every(pvObj))return x;/* paiements, versements : sans identifiant, comptés */const J=JSON.stringify,moins=(A,B)=>{const r=B.map(v=>J(v));return A.filter(v=>{const i=r.indexOf(J(v));if(i<0)return true;r.splice(i,1);return false})};return moins(x,moins(Z,y)).concat(moins(y,Z))}
const M=L=>new Map(L.map(v=>[f(v),v])),X=M(x),Y=M(y),B=M(Z),R=[];for(const q of new Set([...Y.keys(),...X.keys()])){const p=X.get(q),r=Y.get(q),b=B.get(q);const v=p&&r&&!pvEg(p,r)&&!pvEg(p,b)&&!pvEg(r,b)?k==='jr'?pvPage(p,r,0):k==='ap'?apUnir(p,r):(k==='mdp'||k==='tel'||k==='wr')?(r.m||0)>(p.m||0)?r:p:pvM3('',p,r,b):pvM3('',p,r,b);if(v!=null)R.push(v)}
if(k==='h'&&R.every(v=>typeof v.d==='number'))R.sort((p,q)=>p.d-q.d);return R}
if(pvObj(x)&&pvObj(y)){const o={},Z=pvObj(z)?z:{};for(const q of new Set([...Object.keys(x),...Object.keys(y)])){const v=pvM3(q,x[q],y[q],Z[q]);if(v!==undefined)o[q]=v}return o}return x}
/* o devient égal à n sans changer d’objet : un formulaire ouvert pendant une réception écrit toujours au bon endroit */
function pvDans(o,n){if(o===n)return o;for(const k of Object.keys(o))if(!(k in n))delete o[k];for(const k of Object.keys(n)){const x=o[k],y=n[k];if(x===y)continue;if(pvObj(x)&&pvObj(y)){pvDans(x,y);continue}
if(Array.isArray(x)&&Array.isArray(y)){const f=pvListKey(k,x.concat(y)),m=new Map(f?x.map(v=>[f(v),v]):[]),L=y.map(v=>{if(!f)return v;const q=f(v),a=m.get(q);m.delete(q);return a?pvDans(a,v):v});x.length=0;L.forEach(v=>x.push(v));continue}o[k]=y}return o}
/* fusion de a (ce téléphone) et b. Listes : réunies par id (jeux par k, journal par date, messages et souvenirs par contenu) ; objets : champ par champ.
   En cas de désaccord a gagne. md=1 : premier contact avec cette copie (téléphone neuf), les réglages simples de b gagnent (solde de départ…). md=2 : on complète a avec ce qui lui manque, sans toucher aux pages déjà écrites. */
const pvObj=v=>!!v&&typeof v==='object'&&!Array.isArray(v);
function pvListKey(k,L){if(!L.every(pvObj))return null;if(k==='jr')return v=>v.d;const f=['id','k'].find(f=>L.every(v=>v[f]!=null));if(f)return v=>String(v[f]);if(k==='h'&&L.every(v=>v.r&&v.t!=null&&v.d))return v=>v.r+v.d+v.t;if(k==='mem'&&L.every(v=>v.t))return v=>v.t;return k==='cxg'?v=>JSON.stringify(v):null}
function pvPage(x,y,md){const o=Object.assign({},y,x),t=x.t||'',u=y.t||'';o.m=x.m||y.m;o.t=!t?u:md===2||!u||t.includes(u)?t:u.includes(t)?u:u+'\n'+t;
if((y.s||[]).length)o.s=!(x.s||[]).length?y.s:md===2?x.s:y.s.concat(x.s.filter(a=>!y.s.some(b=>JSON.stringify(a)===JSON.stringify(b))));return o}
function pvMerge(a,b,md){const o=Object.assign({},b,a);for(const k of Object.keys(b)){const x=a[k],y=b[k];if(x==null){o[k]=y;continue}if(y==null)continue;
if(k==='ac'&&pvObj(x)&&pvObj(y)&&[x,y].some(v=>v.isor||v.gm||v.acs)){o[k]=acUnir(JSON.parse(JSON.stringify(x)),y);continue}/* الأكاديمية : les progrès s’additionnent */
if(Array.isArray(x)&&Array.isArray(y)){const f=pvListKey(k,x.concat(y));if(!f){if(!x.length||md===1&&y.length)o[k]=y;continue}
const m=new Map();y.forEach(v=>m.set(f(v),v));x.forEach(v=>{const q=f(v);m.set(q,k==='jr'&&m.has(q)?pvPage(v,m.get(q),md):k==='ap'&&m.has(q)?apUnir(v,m.get(q)):(k==='mdp'||k==='tel'||k==='wr')&&md!==2&&m.has(q)&&(m.get(q).m||0)>(v.m||0)?m.get(q)/* comptes, numéros et papiers : le dernier changé gagne */:v)});o[k]=[...m.values()];if(k==='h'&&o[k].every(v=>typeof v.d==='number'))o[k].sort((p,q)=>p.d-q.d);continue}
if((k==='tv'||k==='bz'||k==='grd')&&pvObj(x)&&pvObj(y)){o[k]=(y.m||0)>(x.m||0)?y:x;continue}/* clés Tavily, Bzzoiro et GRID : la dernière changée gagne */
if(pvObj(x)&&pvObj(y))o[k]=pvMerge(x,y,md);else if(md===1)o[k]=y}return o}
/* deux coffres réunis : les documents de l’un sont rechiffrés avec la clé de l’autre (sinon ils deviennent illisibles). Un document déjà converti est laissé tel quel. */
async function pvReDk(docs,de,vers){if(!de||!vers||de===vers)return;const K=k=>crypto.subtle.importKey('raw',pvUnB(k),'AES-GCM',false,['encrypt','decrypt']),a=await K(de),b=await K(vers);
for(const m of docs){const x=await pvGet('doc:'+m.id)||await pvDocDown(m).catch(()=>null);if(!x)continue;let pt;try{pt=await crypto.subtle.decrypt({name:'AES-GCM',iv:x.iv},a,x.ct)}catch(_){continue}
const iv=crypto.getRandomValues(new Uint8Array(12)),ct=await crypto.subtle.encrypt({name:'AES-GCM',iv},b,pt);await pvPut({iv,ct,type:x.type||m.type},'doc:'+m.id);
const du=(await pvSyGet()).du||[];if(du.includes(m.id)){const r=await pvStor('DELETE',await pvDocPath(m.id));if(r.ok)await pvSySet({du:du.filter(i=>i!==m.id)})}}}
/* réception : avec le code (à l'ouverture) ou avec la clé en cours (même sel) */
async function pvPull(code){
if(!pvCanCloud())return;
try{let sy=await pvSyGet();const D0=PV.d,j0=JSON.stringify(D0),c=await pvCloudRow(true);
/* plus de copie dans le cloud : on la refait en entier, documents compris */
if(!c){await pvSySet({up:'',du:[]});if(PV.d)pvPushSoon(0);return}
if(c.updated_at===sy.up){if((sy.lv||0)>(sy.pv||0))pvPushSoon(0);else await pvSySet({at:Date.now(),err:''});return}
if((sy.si||[]).includes(c.data.iv)){await pvBase(c.updated_at,pvRecIn(c.data));await pvSySet({up:c.updated_at});pvPushSoon(0);return}
if(!PV.d)return;
const rec=pvRecIn(c.data);let cd,k=null;
try{if(code){k=await pvKeyOf(code,rec.salt);cd=await pvDec(k,rec)}else if(PV.key&&pvSame(rec.salt,PV.salt))cd=await pvDec(PV.key,rec);else throw 0}
catch(_){await pvSySet({err:'code'});if(sy.err!=='code'&&PV.d&&PV.rr)PV.rr();return 'code'}
if(PV.d!==D0)return;sy=await pvSyGet();
const dirty=(sy.lv||0)>(sy.pv||0)||!sy.up||JSON.stringify(PV.d)!==j0;/* ou modifié pendant le téléchargement */
if(dirty){const vu=new Set(pvFich(cd).map(m=>m.id));await pvReDk(pvFich(PV.d).filter(m=>!vu.has(m.id)),PV.d.dk,cd.dk);if(PV.d!==D0)return;
const R=[PV.d.rk,cd.rk].filter(Boolean).sort((a,b)=>b.at-a.at)[0],rk=R&&(k?await rkWrap(R.r,code,R.at):R);
const B=await pvBaseLit(sy.up,[[PV.salt,PV.key],[rec.salt,k||PV.key]]);if(PV.d!==D0)return;pvDans(PV.d,B?pvM3('',PV.d,cd,B):pvMerge(PV.d,cd,sy.up?0:1));if(cd.dk)PV.d.dk=cd.dk;if(rk)PV.d.rk=rk}
else pvDans(PV.d,Object.assign(pvEmpty(),cd));if(k){PV.key=k;PV.salt=rec.salt}
await pvBase(c.updated_at,rec);if(dirty){PV.sj=null;await pvSySet({up:c.updated_at,err:''});await pvSave()}/* pvSave relance l'envoi */
else{clearTimeout(PV.t);pvSu();await pvPut(rec);await pvSySet({up:c.updated_at,pv:sy.lv||0,at:Date.now(),err:''});await pvDocsUp()}
if(PV.rr)PV.rr();alVue()}catch(e){await pvSySet({err:String(e&&(e.txt||e.message||e.code)||'erreur').slice(0,100)}).catch(()=>{})}}
/* nouveau téléphone, ou code changé sur un autre téléphone : on ouvre la copie du cloud */
async function pvFromCloud(code){
if(!pvCanCloud())return false;
let c;try{c=await pvCloudRow(true)}catch(_){return false}if(!c)return false;
const rec=pvRecIn(c.data);let k,d;try{k=await pvKeyOf(code,rec.salt);d=await pvDec(k,rec)}catch(_){return false}
PV.d=Object.assign(pvEmpty(),d);PV.key=k;PV.salt=rec.salt;PV.enc=1;PV.hash=null;pvSu();
const sy=await pvSyGet(),loc=await pvGet();/* ce que ce téléphone n’avait pas encore envoyé est mis de côté, pas perdu */
if(loc&&loc.enc&&(!sy.up||(sy.lv||0)>(sy.pv||0)))await svAvant(loc,1);
await pvPut(rec);await pvBase(c.updated_at,rec);await pvSySet({up:c.updated_at,pv:sy.lv||0,at:Date.now(),err:''});return true}
/* documents du coffre, croquis du journal (jr[].p, js/66) et copie de la carrière d’entraîneur (pl.md.cp, js/99-mdreb.js) : tous les fichiers « doc:<id> » qu’un coffre D cite */
const pvFich=D=>((D&&D.docs)||[]).concat(((D&&D.jr)||[]).filter(e=>e.p&&e.p.id).map(e=>({id:e.p.id,type:e.p.type,n:'رسمة '+e.d}))).concat(D&&D.pl&&D.pl.md&&D.pl.md.cp?[{id:D.pl.md.cp.id,type:D.pl.md.cp.type,n:'المسيرة ديال المدرّب'}]:[]);
const pvDocPath=async id=>'photos/'+(await sbUid())+'/alf/'+encodeURIComponent(id);
async function pvStor(method,path,body,ct){const tk=await sbTok(),h={apikey:SB.key,Authorization:'Bearer '+tk};if(ct)h['Content-Type']=ct;return fetch(SB.url+'/storage/v1/object/'+path,{method,headers:h,body})}
async function pvDocKeys(){const d=await pvIdb();return new Promise(ok=>{const q=d.transaction('k').objectStore('k').getAllKeys();q.onsuccess=()=>ok((q.result||[]).filter(k=>typeof k==='string'&&k.startsWith('doc:')).map(k=>k.slice(4)));q.onerror=()=>ok([])})}
/* un seul envoi ou effacement de fichier à la fois : sinon un fichier effacé pendant son envoi resterait dans le cloud */
let pvFiQ=Promise.resolve();const pvFiFile=f=>pvFiQ=pvFiQ.catch(()=>{}).then(f);
/* function, pas const : android/pont.js la remplace */
function pvDocsUp(){return pvFiFile(async()=>{let er=null;await pvDocsUp1().catch(e=>{er=e});await pvDocsDel();if(er)throw er})}
/* dx = fichiers à effacer du cloud ; gardés dans la liste tant que ce n’est pas fait (hors ligne…). Un fichier revenu d’une sauvegarde n’est plus à effacer */
async function pvDocsDel(){for(const id of (await pvSyGet()).dx||[]){if(!pvCanCloud())return;let ok=!!(await pvGet('doc:'+id));if(!ok)try{const r=await pvStor('DELETE',await pvDocPath(id));ok=r.ok||r.status===404||/not.?found/i.test(await r.text().catch(()=>''))}catch(_){}if(ok)await pvSyMaj(y=>({dx:(y.dx||[]).filter(x=>x!==id)}))}}
async function pvDocsUp1(){const sy=await pvSyGet(),done=new Set(sy.du||[]),ids=(await pvDocKeys()).filter(id=>!done.has(id));let er=null;
for(const id of ids){const x=await pvGet('doc:'+id);if(!x)continue;const r=await pvStor('POST',await pvDocPath(id),new Blob([x.iv,x.ct]),'application/octet-stream');
if(!r.ok){const t=await r.text().catch(()=>'');if(!(r.status===409||/Duplicate|already exists/i.test(t))){er=er||{code:r.status,txt:'coffre : '+t.slice(0,60)};continue}}/* un document refusé ne bloque pas les autres */
done.add(id);await pvSySet({du:[...done]})}if(er)throw er}
async function pvDocDown(m){if(!pvCanCloud())return null;const r=await pvStor('GET','authenticated/'+await pvDocPath(m.id));if(!r.ok)return null;
const u=new Uint8Array(await r.arrayBuffer());if(u.length<13)return null;const x={iv:u.slice(0,12),ct:u.slice(12),type:m.type};await pvPut(x,'doc:'+m.id);
const sy=await pvSyGet();await pvSySet({du:[...new Set((sy.du||[]).concat(m.id))]});return x}
/* fichiers d’Alfred dans le cloud dont le nom commence par p */
async function pvCloudList(p){const L=[];for(let i=0;;i+=1000){const r=await pvStor('POST','list/photos',JSON.stringify({prefix:await sbUid()+'/alf/',limit:1000,offset:i,sortBy:{column:'name',order:'asc'}}),'application/json');if(!r.ok)throw {code:r.status,txt:(await r.text().catch(()=>'')).slice(0,80)};const a=await r.json();L.push(...a);if(a.length<1000)break}return L.filter(x=>x.name&&x.name.startsWith(p||''))}
function pvDocCloudDel(id){return pvSyMaj(y=>({dx:[...new Set((y.dx||[]).concat(id))]})).then(()=>pvFiFile(async()=>{await pvSyMaj(y=>({du:(y.du||[]).filter(x=>x!==id)}));await pvDocsDel()})).catch(()=>{})}
async function pvCloudWipe(ids){clearTimeout(PV.pt);if(!(await pvCloudHas()))return;try{await sbFetch('ws_state?ws=eq.'+PVW+'&select=ws',{method:'DELETE',headers:{Prefer:'return=representation'}});for(const id of ids.concat((await pvCloudList('sv-')).map(x=>x.name)))await pvStor('DELETE',await pvDocPath(id)).catch(()=>{})}catch(_){toast('⚠️ النسخة ديال cloud ما تمسحاتش (الإنترنت)')}}
window.addEventListener('online',()=>{pvSyGet().then(sy=>{if((sy.lv||0)>(sy.pv||0))pvPushSoon(0)}).catch(()=>{})});
