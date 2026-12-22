/* Rappels à l’heure, même quand Alfred est fermé (notification envoyée par le serveur).
   Le serveur (supabase/rappels.sql) ne reçoit que des heures, l’adresse de notification et, pour chaque heure, un laissez-passer VAPID signé ici :
   la clé privée ne quitte pas le téléphone. La notification arrive vide ; sw.js lit le texte dans la base du téléphone (clé « rh »).
   rh : on = date d’activation, tel, vp/pub = clés VAPID, k = clé du texte, url = adresse de notification, txt = montrer le texte, L = rappels, up = heures déjà sur le serveur, ec = écart d’horloge, test, err */
let rhOn=0,rhP=Promise.resolve();
const rhGet=async()=>(await pvGet('rh'))||{};
const rhSet=async o=>{const r=Object.assign(await rhGet(),o);await pvPut(r,'rh');rhOn=r.on||0;return r};
/* une seule opération à la fois */
const rhSeul=f=>{const p=rhP.then(f);rhP=p.catch(()=>{});return p};
const rhReel=()=>Date.now()-alHeure.fuseau(alHeure.D,Date.now());
const rhAt=(d,h)=>{const [y,m,j]=d.split('-').map(Number),[H,M]=h.split(':').map(Number),t=new Date(y,m-1,j,H,M).getTime();return t-alHeure.fuseau(alHeure.D,t)};
const rhB64u=b=>pvB64(new Uint8Array(b)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const rhIso=t=>new Date(t).toISOString();
/* valable jusqu’à 12 h après l’heure prévue (les services de notification refusent plus de 24 h) */
async function rhJwt(r,at){const T=o=>rhB64u(new TextEncoder().encode(JSON.stringify(o))),m=T({typ:'JWT',alg:'ES256'})+'.'+T({aud:new URL(r.url).origin,exp:Math.floor(at/1000)+43200,sub:'mailto:rappels@example.com'});
return m+'.'+rhB64u(await crypto.subtle.sign({name:'ECDSA',hash:'SHA-256'},r.vp,new TextEncoder().encode(m)))}
const rhReg=()=>Promise.race([navigator.serviceWorker.ready,new Promise((_,ko)=>setTimeout(()=>ko({code:'push'}),8000))]);
async function rhAbo(r,neuf){if(Notification.permission!=='granted')throw {code:'perm'};const g=await rhReg();let s=await g.pushManager.getSubscription();if(s&&(neuf||!r.url||s.endpoint!==r.url)){await s.unsubscribe();s=null}
if(!s)try{s=await g.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:pvUnB(r.pub.replace(/-/g,'+').replace(/_/g,'/').padEnd(88,'='))})}catch(_){throw {code:'push'}}return s.endpoint}
const rhCode=e=>e&&(e.code==='auth'||e.code==='perm'||e.code==='push'||e.code==='net')?e.code:e&&/PGRST205|42P01|alf_rappels.*(schema cache|does not exist)/.test(e.txt||'')?'sql':e instanceof TypeError?'net':String(e&&(e.txt||e.message||e.code)||'erreur').slice(0,100);
/* liste du téléphone, puis envoi des seules heures ajoutées ou retirées. plein : on compare d’abord avec ce qui est vraiment sur le serveur */
const rhPlan=plein=>rhSeul(async()=>{const D=PV.d;if(!D)return;let r=await rhGet();rhOn=r.on||0;if(!r.on)return;const n=rhReel(),vieux=new Set((r.L||[]).map(x=>x.k)),L=[];
for(const x of D.rem||[]){if(x.done||!x.d||!/^\d\d:\d\d/.test(x.h||''))continue;const at=rhAt(x.d,x.h),k=x.id+'|'+at;if(!(at>n||at>n-864e5&&vieux.has(k)))continue;const o={k,at,h:x.h.slice(0,5)};
if(r.txt){o.iv=crypto.getRandomValues(new Uint8Array(12));o.ct=await crypto.subtle.encrypt({name:'AES-GCM',iv:o.iv},r.k,new TextEncoder().encode(x.n))}L.push(o)}
r=await rhSet({L,ec:n-Date.brut()});
/* la notification du matin profite du même chemin : 9 h 02 */
const T=L.map(x=>x.at);if(r.test)T.push(r.test);if(D.nt)Object.keys(((await pvGet('plan'))||{}).days||{}).forEach(d=>T.push(rhAt(d,'09:02')));
const V=[...new Set(T)].filter(t=>t>n).sort((a,b)=>a-b).slice(0,200);
try{let up=r.up||[];if(plein||r.err||V.some(t=>!up.includes(t))||up.some(t=>t>n&&!V.includes(t))){if(!pvCanCloud())throw {code:sess()?'net':'auth'};const q='alf_rappels?tel=eq.'+r.tel;
if(plein||r.err){const R=await sbFetch(q+'&select=at,err'),mort=R.some(x=>x.err===404||x.err===410),url=await rhAbo(r,mort);up=R.map(x=>Date.parse(x.at));
if(url!==r.url||mort){r=await rhSet({url});await sbFetch(q+'&select=at',{method:'DELETE',headers:{Prefer:'return=representation'}});up=[]}
else if(R.some(x=>x.err!=null))await sbFetch(q+'&err=not.is.null&at=lt.'+encodeURIComponent(rhIso(n))+'&select=at',{method:'DELETE',headers:{Prefer:'return=representation'}})}
const plus=V.filter(t=>!up.includes(t)),moins=up.filter(t=>t>n&&!V.includes(t));
if(plus.length){const rows=[];for(const t of plus)rows.push({tel:r.tel,at:rhIso(t),url:r.url,jwt:await rhJwt(r,t),pub:r.pub,essais:0,err:null});
await sbFetch('alf_rappels?on_conflict=owner,tel,at&select=at',{method:'POST',keepalive:rows.length<50,headers:{Prefer:'resolution=merge-duplicates,return=representation'},body:JSON.stringify(rows)})}
for(let i=0;i<moins.length;i+=40)await sbFetch(q+'&at=in.('+encodeURIComponent(moins.slice(i,i+40).map(t=>'"'+rhIso(t)+'"').join(','))+')&select=at',{method:'DELETE',keepalive:true,headers:{Prefer:'return=representation'}})}
await rhSet({up:V,err:''})}
catch(e){await rhSet({err:rhCode(e)});clearTimeout(PV.rht);PV.rht=setTimeout(()=>rhPlan().catch(()=>{}),6e4)}});
/* ---- activer, essayer, arrêter ---- */
const RH_ERR={sql:'خاص كود SQL يتنفذ مرة وحدة فـ Supabase.',auth:'الحساب ديال cloud تسد. دخل ليه من جديد.',perm:'Android ما عطاش الإذن للإشعارات ديال Alfred.',push:'التيليفون ما قدرش يتسجل فالإشعارات. جرب بـ 4G، وتأكد بلي Alfred مثبت.',net:'السيرفر ما كيجاوبش فهاد الكونيكسيون. جرب بـ 4G.'};
const rhMsg=e=>RH_ERR[e]||'مشكل: '+e;
async function rhActiver(re){if(!sess()){alLogin(()=>rhActiver(re));return}
if(!('Notification' in window)||!('PushManager' in window)||await Notification.requestPermission()!=='granted'){info(RH_ERR.perm);return}
try{await sbFetch('alf_rappels?select=at&limit=1')}catch(e){const c=rhCode(e);if(c==='sql')rhSql(re);else info(rhMsg(c));return}
alDlg('شنو يبان فالإشعار، حتى إلا كان التيليفون مسدود؟\nالسيرفر اللي كيصيفط الإشعار كيعرف غير الوقت، ماشي النص.',[['وري النص','',()=>rhGo(1,re)],['بلا نص','g',()=>rhGo(0,re)]])}
async function rhGo(txt,re){try{await rhSeul(async()=>{const r=await rhGet(),v=await crypto.subtle.generateKey({name:'ECDSA',namedCurve:'P-256'},false,['sign','verify']),o={on:rhReel(),tel:r.tel||pvId(),vp:v.privateKey,pub:rhB64u(await crypto.subtle.exportKey('raw',v.publicKey)),k:await crypto.subtle.generateKey({name:'AES-GCM',length:256},false,['encrypt','decrypt']),txt,L:[],up:[],test:0,err:'',url:''};
o.url=await rhAbo(o,1);
/* un ancien téléphone (perdu, changé) ne doit plus sonner ; s’il est encore à vous, il se réinscrit quand vous ouvrez Alfred dessus */
await sbFetch('alf_rappels?at=gt.2000-01-01&select=at',{method:'DELETE',headers:{Prefer:'return=representation'}});await rhSet(o)});
await rhPlan();const e=(await rhGet()).err;if(e)info(rhMsg(e));else alDlg('التذكيرات اللي فيهم الساعة غادي يوصلوك فوقتهم ✅\nنجربو؟ غادي يوصلك إشعار من هنا دقيقة ولا جوج.',[['جرب','',()=>rhEssai(re)],['من بعد','g']])}catch(e){info(rhMsg(rhCode(e)))}if(re)re()}
async function rhEssai(re){await rhSet({test:Math.ceil((rhReel()+2e4)/6e4)*6e4});await rhPlan();const e=(await rhGet()).err;info(e?rhMsg(e):'سد Alfred دابا وتسنى. الإشعار غادي يوصل من هنا دقيقة ولا جوج.');if(re)re()}
const rhCouper=()=>rhSeul(async()=>{const r=await rhGet();clearTimeout(PV.rht);await pvPut({tel:r.tel},'rh');rhOn=0;try{const s=await(await rhReg()).pushManager.getSubscription();if(s)await s.unsubscribe()}catch(_){}
if(r.tel)await sbFetch('alf_rappels?tel=eq.'+r.tel+'&select=at',{method:'DELETE',headers:{Prefer:'return=representation'}}).catch(()=>{})});
async function rhSql(re){let t='';try{const r=await fetch('supabase/rappels.sql');if(r.ok)t=await r.text()}catch(_){}if(!t){info(RH_ERR.net);return}
const D=()=>alDlg('السيرفر خاصو كود صغير، مرة وحدة:\n1. نسخ الكود.\n2. حل Supabase، لصقو، وضغط Run.\n3. رجع لهنا وضغط «شعل».',[['📋 نسخ الكود','',()=>navigator.clipboard.writeText(t).then(()=>{toast('تنسخ ✅');D()},()=>{info('ما قدرتش ننسخ.')})],['↗ حل Supabase','',()=>{pvAway();window.open('https://supabase.com/dashboard/project/'+new URL(SB.url).host.split('.')[0]+'/sql/new','_blank','noopener');D()}],['شعل','',()=>rhActiver(re)],['من بعد','g']]);D()}
function rhCard(card,note,B,re){const c=card('⏰ RAPPELS À L’HEURE'),d=note(c,'…');rhGet().then(r=>{rhOn=r.on||0;
if(!r.on){d.textContent='Une notification à l’heure du rappel, même quand Alfred est fermé. Le serveur ne reçoit que l’heure, jamais le texte.';B(c,'Activer',()=>rhActiver(re));return}
if(r.err){d.textContent='⚠️ '+rhMsg(r.err);if(r.err==='sql')B(c,'📋 Code SQL',()=>rhSql(re));B(c,'Réessayer',()=>rhPlan(1).then(re))}
else d.textContent='✔ Activé. Le serveur connaît '+(r.up||[]).filter(t=>t>rhReel()).length+' heure(s), jamais le texte. '+(r.txt?'Le texte du rappel s’affiche dans la notification, même téléphone verrouillé.':'La notification dit seulement qu’un rappel attend.');
B(c,'Essayer (1 à 2 minutes)',()=>rhEssai(re));B(c,r.txt?'Cacher le texte':'Afficher le texte',()=>rhSet({txt:r.txt?0:1}).then(()=>rhPlan()).then(re));B(c,'Désactiver',()=>rhCouper().then(re))}).catch(()=>{})}
/* page des rappels : proposer l’activation, ou dire que le serveur n’a pas encore reçu les derniers rappels */
pvRem=(function(old){return function(bd,re){const c=el('div','pvcard');c.hidden=true;c.dir='rtl';bd.appendChild(c);old(bd,re);rhGet().then(r=>{if(r.on&&!r.err)return;c.append(el('div',null,r.on?'⚠️ آخر التذكيرات ما وصلوش للسيرفر. '+rhMsg(r.err):'⏰ التذكيرات اللي فيهم الساعة يقدرو يوصلوك فوقتهم، واخا Alfred مسدود.'));const b=el('button','pvb',r.on?'عاود':'شعل');b.style.marginTop='10px';b.onclick=()=>r.on?rhPlan(1).then(re):rhActiver(re);c.appendChild(b);c.hidden=false}).catch(()=>{})}})(pvRem);
/* ---- branchements ---- */
alPlan=(function(old){return async function(){await old();rhPlan().catch(()=>{})}})(alPlan);
pvPull=(function(old){return async function(c){const x=await old(c);alPlan().catch(()=>{});return x}})(pvPull);
pvCloudWipe=(function(old){return async function(ids){await rhCouper().catch(()=>{});if(pvCanCloud())await sbFetch('alf_rappels?at=gt.2000-01-01&select=at',{method:'DELETE',headers:{Prefer:'return=representation'}}).catch(()=>{});return old(ids)}})(pvCloudWipe);
window.addEventListener('online',()=>rhPlan().catch(()=>{}));
