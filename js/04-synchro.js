/* Synchro chiffrée avec le compte cloud. */
/* La salle part dans Supabase telle qu'elle est stockée ici : chiffrée avec le code (AES-GCM, clé PBKDF2). Le cloud ne voit jamais le code ni le contenu.
   Ligne ws_state ws='__alf' (meta vide : wsPull l'ignore). Documents du coffre : Storage photos/<uid>/alf/<id> (iv 12 octets + données chiffrées ; phClean ne touche qu'aux noms à 32 hex). */
const PVW='__alf';
const pvFl=()=>{try{return JSON.parse(localStorage.getItem('alf-vf')||'{}')}catch(_){return {}}};
const pvFlSet=o=>{try{localStorage.setItem('alf-vf',JSON.stringify(o))}catch(_){}};
const pvSyGet=async()=>(await pvGet('sync'))||{};
const pvSySet=async o=>{const c=await pvSyGet();await pvPut(Object.assign(c,o),'sync');return c};
const pvCanCloud=()=>{try{return !!(sess()&&navigator.onLine)}catch(_){return false}};
const pvSame=(a,b)=>!!a&&!!b&&a.length===b.length&&[...a].every((v,i)=>v===b[i]);
const pvRecOut=r=>({pv:2,salt:pvB64(r.salt),iv:pvB64(r.iv),ct:pvB64(r.ct)});
const pvRecIn=d=>({enc:1,salt:pvUnB(d.salt),iv:pvUnB(d.iv),ct:pvUnB(d.ct)});
const pvDec=async(k,rec)=>JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:rec.iv},k,rec.ct)));
async function pvCloudRow(full){const r=await sbFetch('ws_state?ws=eq.'+PVW+'&select='+(full?'data,updated_at':'updated_at'));return r[0]||null}
async function pvCloudHas(){if(!pvCanCloud())return false;try{return !!(await pvCloudRow())}catch(_){return false}}
/* chaque enregistrement local = une version de plus ; pv = dernière version envoyée */
async function pvDirty(now){const c=await pvSySet({lv:((await pvSyGet()).lv||0)+1});pvPushSoon(now?0:1500);return c}
function pvPushSoon(ms){clearTimeout(PV.pt);PV.pt=setTimeout(()=>pvPush().catch(()=>{}),ms==null?1500:ms)}
async function pvPush(){if(PV.pu){PV.pu2=1;return PV.pu}PV.pu=(async()=>{try{do{PV.pu2=0;await pvPush1()}while(PV.pu2)}finally{PV.pu=null}})();return PV.pu}
async function pvPush1(){
if(!pvCanCloud())return;const r=await pvGet();if(!r||!r.enc)return;const sy=await pvSyGet(),lv=sy.lv||0;
try{
if(lv>(sy.pv||0)||!sy.up){
const body=JSON.stringify({ws:PVW,meta:null,data:pvRecOut(r),updated_at:new Date().toISOString()});let rows;
if(!sy.up){if(await pvCloudRow())return pvPull(null);rows=await sbFetch('ws_state?on_conflict=owner,ws&select=updated_at',{method:'POST',headers:{Prefer:'resolution=merge-duplicates,return=representation'},body})}
else rows=await sbFetch('ws_state?ws=eq.'+PVW+'&updated_at=eq.'+encodeURIComponent(sy.up)+'&select=updated_at',{method:'PATCH',headers:{Prefer:'return=representation'},body});
if(!rows.length)return pvPull(null);/* modifiée ailleurs entre-temps : on fusionne */
await pvSySet({up:rows[0].updated_at,pv:lv})}
await pvDocsUp();await pvSySet({at:Date.now(),err:''})
}catch(e){await pvSySet({err:e&&e.code==='auth'?'auth':String(e&&(e.txt||e.message||e.code)||'erreur').slice(0,100)})}}
/* fusion : listes par id (le journal par date), ce téléphone gagne en cas de doublon */
function pvMerge(a,b){const o=Object.assign({},b,a);for(const k of Object.keys(b)){const x=a[k],y=b[k];if(!Array.isArray(x)||!Array.isArray(y))continue;const f=k==='jr'?'d':'id';if(!x.concat(y).every(v=>v&&typeof v==='object'&&v[f]!=null))continue;const m=new Map();y.forEach(v=>m.set(v[f],v));x.forEach(v=>m.set(v[f],v));o[k]=[...m.values()]}return o}
/* réception : avec le code (à l'ouverture) ou avec la clé en cours (même sel) */
async function pvPull(code){
if(!pvCanCloud())return;
try{const sy=await pvSyGet(),c=await pvCloudRow(true);
if(!c){if(PV.d)pvPushSoon(0);return}
if(c.updated_at===sy.up){if((sy.lv||0)>(sy.pv||0))pvPushSoon(0);return}
if(!PV.d)return;
const rec=pvRecIn(c.data);let cd,k=null;
try{if(code){k=await pvKeyOf(code,rec.salt);cd=await pvDec(k,rec)}else if(PV.key&&pvSame(rec.salt,PV.salt))cd=await pvDec(PV.key,rec);else throw 0}
catch(_){await pvSySet({err:'code'});return}
const dirty=(sy.lv||0)>(sy.pv||0)||!sy.up;
PV.d=dirty?pvMerge(PV.d,cd):Object.assign(pvEmpty(),cd);if(k){PV.key=k;PV.salt=rec.salt}
if(dirty){await pvSySet({up:c.updated_at});await pvSave()}/* pvSave relance l'envoi */
else{clearTimeout(PV.t);await pvPut({enc:1,salt:rec.salt,iv:rec.iv,ct:rec.ct});await pvSySet({up:c.updated_at,pv:sy.lv||0,at:Date.now(),err:''});await pvDocsUp()}
if(PV.rr)PV.rr()}catch(e){await pvSySet({err:String(e&&(e.txt||e.message||e.code)||'erreur').slice(0,100)}).catch(()=>{})}}
/* nouveau téléphone, ou code changé sur un autre téléphone : on ouvre la copie du cloud */
async function pvFromCloud(code){
if(!pvCanCloud())return false;
let c;try{c=await pvCloudRow(true)}catch(_){return false}if(!c)return false;
const rec=pvRecIn(c.data);let k,d;try{k=await pvKeyOf(code,rec.salt);d=await pvDec(k,rec)}catch(_){return false}
PV.d=Object.assign(pvEmpty(),d);PV.key=k;PV.salt=rec.salt;PV.enc=1;PV.hash=null;
await pvPut(rec);const sy=await pvSyGet();await pvSySet({up:c.updated_at,pv:sy.lv||0,err:''});return true}
/* documents du coffre */
const pvDocPath=async id=>'photos/'+(await sbUid())+'/alf/'+encodeURIComponent(id);
async function pvStor(method,path,body,ct){const tk=await sbTok(),h={apikey:SB.key,Authorization:'Bearer '+tk};if(ct)h['Content-Type']=ct;return fetch(SB.url+'/storage/v1/object/'+path,{method,headers:h,body})}
async function pvDocKeys(){const d=await pvIdb();return new Promise(ok=>{const q=d.transaction('k').objectStore('k').getAllKeys();q.onsuccess=()=>ok((q.result||[]).filter(k=>typeof k==='string'&&k.startsWith('doc:')).map(k=>k.slice(4)));q.onerror=()=>ok([])})}
async function pvDocsUp(){const sy=await pvSyGet(),done=new Set(sy.du||[]),ids=(await pvDocKeys()).filter(id=>!done.has(id));
for(const id of ids){const x=await pvGet('doc:'+id);if(!x)continue;const r=await pvStor('POST',await pvDocPath(id),new Blob([x.iv,x.ct]),'application/octet-stream');
if(!r.ok){const t=await r.text().catch(()=>'');if(!(r.status===409||/Duplicate|already exists/i.test(t)))throw {code:r.status,txt:'coffre : '+t.slice(0,60)}}
done.add(id);await pvSySet({du:[...done]})}}
async function pvDocDown(m){if(!pvCanCloud())return null;const r=await pvStor('GET','authenticated/'+await pvDocPath(m.id));if(!r.ok)return null;
const u=new Uint8Array(await r.arrayBuffer());if(u.length<13)return null;const x={iv:u.slice(0,12),ct:u.slice(12),type:m.type};await pvPut(x,'doc:'+m.id);
const sy=await pvSyGet();await pvSySet({du:[...new Set((sy.du||[]).concat(m.id))]});return x}
function pvDocCloudDel(id){if(!pvCanCloud())return;pvDocPath(id).then(p=>pvStor('DELETE',p)).catch(()=>{});pvSyGet().then(sy=>pvSySet({du:(sy.du||[]).filter(x=>x!==id)})).catch(()=>{})}
async function pvCloudWipe(ids){clearTimeout(PV.pt);if(!(await pvCloudHas()))return;try{await sbFetch('ws_state?ws=eq.'+PVW+'&select=ws',{method:'DELETE',headers:{Prefer:'return=representation'}});for(const id of ids)await pvStor('DELETE',await pvDocPath(id)).catch(()=>{})}catch(_){toast('⚠️ Copie du cloud pas effacée (connexion)')}}
window.addEventListener('online',()=>{pvSyGet().then(sy=>{if((sy.lv||0)>(sy.pv||0))pvPushSoon(0)}).catch(()=>{})});
