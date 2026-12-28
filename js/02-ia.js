/* IA : Gemini et Groq (clés partagées avec OSS sur le même téléphone, ou serveur Supabase « ia »), secours automatique quand un modèle est saturé. */
const IA_TO=45000;
const IA_P={groq:{n:'Groq',u:'https://console.groq.com/keys',e:'https://api.groq.com/openai/v1'},gem:{n:'Gemini',u:'https://aistudio.google.com/apikey',e:'https://generativelanguage.googleapis.com/v1beta'}};
const iaCfg=()=>{let c={};try{c=JSON.parse(localStorage.getItem('oss-ia')||'{}')}catch(_){}return Object.assign({p:'groq',anon:1,conf:1},c)};
const iaSv=c=>{try{localStorage.setItem('oss-ia',JSON.stringify(c))}catch(_){}};
/* v205 : clés sur le serveur (fonction Supabase « ia ») : rien de secret sur le téléphone */
const iaKey=(c,p)=>c.srv&&c[p+'s']?'@srv':(c[p+'k']||'');
/* serveur « ia » injoignable : on réessaie, puis on cherche où ça coupe vraiment, au lieu d’accuser la connexion :
   off = rien ne répond ; bloc = un autre site répond, mais ni celui d’Alfred ni supabase.co (DNS, bloqueur, forfait limité) ; net = Internet marche, pas supabase.co ; fn = supabase.co répond, pas sa partie IA ; sess = il répond, mais la session n’a pas pu être renouvelée.
   d : trace courte montrée sous le message (g site, s serveur, a session, w un autre site ; 1 = répond, 0 = refusé tout de suite, t = pas de réponse en 6 s), sans rien de personnel */
async function iaSonde(){const T=(u,o)=>iaFetch(u,Object.assign({cache:'no-store',_to:6000},o)).then(()=>1,e=>e&&e.name==='AbortError'?'t':0),n={mode:'no-cors'};
const [g,s,a,w]=await Promise.all([T('manifest.webmanifest?h='+Date.brut(),{method:'HEAD'}),T(SB.url+'/auth/v1/health',n),T(SB.url+'/auth/v1/settings',{headers:{apikey:SB.key}}),T('https://ddragon.leagueoflegends.com/api/versions.json')]);return {g,s,a,w}}
async function iaOu(e,t0,ou){const {g,s,a,w}=await iaSonde();
return {status:'oss',oss:s===1?ou==='tok'?'sess':'fn':g===1?'net':w===1?'bloc':'off',d:[ou,'g'+g+' s'+s+' a'+a+' w'+w,((e&&(e.txt||e.name))||'?').slice(0,40),((Date.brut()-t0)/1000).toFixed(1)+'s'].join(' · ')}}
async function iaSrv(init){const go=()=>iaFetch(SB.url+'/functions/v1/ia',init),t0=Date.brut();let e1;try{return await go()}catch(e){if(e&&e.name==='AbortError')throw e;e1=e}
/* l’appel suivant du même message (autre IA, même serveur) n’attend pas une deuxième fois */if(iaSrv.er&&Date.brut()-(iaSrv.ko||0)<3000)throw iaSrv.er;
/* petite coupure 4G : un seul autre essai si on vient d’échouer */
for(const ms of Date.brut()-(iaSrv.ko||0)>2e4?[800,1800,3000]:[800]){await new Promise(z=>setTimeout(z,ms));try{return await go()}catch(e){if(e&&e.name==='AbortError')throw e;e1=e}}
const er=iaSrv.er=await iaOu(e1,t0,'ia');iaSrv.ko=Date.brut();throw er}
async function iaUp(p,path,init,key){if(key!=='@srv')return iaFetch(IA_P[p].e+path,init);let tk;const t0=Date.brut();try{tk=await sbTok().catch(async e=>{if(e&&e.code==='auth')throw e;await new Promise(z=>setTimeout(z,1500));return sbTok()})}catch(e){if(e&&e.code==='auth'){alPerdu();throw {status:'oss',oss:'auth'}}throw await iaOu(e,t0,'tok')}/* une panne de réseau n’est pas une déconnexion */
const r=await iaSrv({method:'POST',headers:{'Content-Type':'application/json',apikey:SB.key,Authorization:'Bearer '+tk},body:JSON.stringify({p,path,body:init&&init.body?JSON.parse(init.body):null}),_to:init&&init._to});
if(!r.ok){let j=null;try{j=await r.clone().json()}catch(_){}if(j&&j.oss)throw {status:'oss',oss:j.oss};if(r.status===401)throw {status:'oss',oss:'auth'};if(r.status===404&&!(j&&j.error))throw {status:'oss',oss:'nofn'}}return r}
/* le délai couvre aussi le corps : une réponse commencée puis coupée laissait « كيفكر » sans fin */
async function iaFetch(u,init){const ac=new AbortController(),t=setTimeout(()=>ac.abort(),init&&init._to||(typeof IA_TO!=='undefined'&&IA_TO)||45000);try{const r=await fetch(u,Object.assign({signal:ac.signal},init));if(r.type==='opaque'||!r.body)return r;const b=await r.arrayBuffer();return new Response([204,205,304].includes(r.status)?null:b,{status:r.status,statusText:r.statusText,headers:r.headers})}finally{clearTimeout(t)}}
async function iaCall(p,key,model,sys,user,img,json){
if(p==='groq'){const b={model,temperature:.3,max_tokens:3000,messages:[{role:'system',content:sys},{role:'user',content:user}]};if(json)b.response_format={type:'json_object'};
const r=await iaUp('groq','/chat/completions',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+key},body:JSON.stringify(b)},key);if(!r.ok){let m='';try{m=((await r.json()).error||{}).message||''}catch(_){}throw {status:r.status,msg:m.slice(0,120)}}
const j=await r.json();return ((j.choices||[])[0]||{}).message?.content||''}
const parts=[{text:user}];if(img)parts.push({inline_data:{mime_type:'image/jpeg',data:img.split(',')[1]}});
const b={systemInstruction:{parts:[{text:sys}]},contents:[{role:'user',parts}],generationConfig:Object.assign({temperature:.3,maxOutputTokens:4096},json?{responseMimeType:'application/json'}:{})};
const r=await iaUp('gem','/models/'+model+':generateContent',{method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':key},body:JSON.stringify(b)},key);if(!r.ok){let m='';try{m=((await r.json()).error||{}).message||''}catch(_){}throw {status:r.status,msg:m.slice(0,120)}}
const j=await r.json(),c=(j.candidates||[])[0];if(!c)throw {status:0,msg:'réponse bloquée'};return (c.content&&c.content.parts||[]).map(x=>x.text||'').join('')}
function iaProv(need){const c=iaCfg();if(need&&iaKey(c,need))return need;if(!need&&iaKey(c,c.p))return c.p;if(need)return null;const o=c.p==='groq'?'gem':'groq';return iaKey(c,o)?o:null}
const iagClean=x=>String(x||'').replace(/^\s*\*\s+/gm,'- ').replace(/\*\*|__/g,'').replace(/^#+\s*/gm,'').replace(/\*/g,'').trim();
/* secours : autre modèle si surcharge ou quota */
const IA_BUSY=[500,502,503,504],IA_ALT={gem:['gemini-3.8-flash','gemini-3.6-flash','gemini-3.5-flash-lite','gemini-3.1-flash-lite'],groq:['openai/gpt-oss-120b','openai/gpt-oss-20b','qwen/qwen3.8-27b']};
/* modèles vérifiés le 22/12/2026 ; un ancien modèle enregistré par OSS (arrêté depuis) est remplacé */
/* Qwen répond sans sa réflexion */
const iaBody=(b,m)=>Object.assign({},b,{model:m},/^qwen/.test(m)?{reasoning_effort:'none'}:{});
/* modèle retiré par le service : on passe au suivant au lieu d’une erreur */
async function iaGone(r){if(r.status===404)return true;if(r.status!==400)return false;try{return /decommission|no longer (supported|available)|model_not_found|does not exist/i.test(await r.clone().text())}catch(_){return false}}
const iaLive=(p,m)=>IA_ALT[p].includes(m)?m:IA_ALT[p][0];
function iaAlts(p,path,init){if(init._seul)return [];/* conversation légère : ne prend pas le quota des autres modèles */let b;try{b=JSON.parse(init.body)}catch(_){return []}
if(p==='gem'){const m=(path.match(/^\/models\/([^:]+):generateContent$/)||[])[1];if(!m)return [];return IA_ALT.gem.filter(x=>x!==m).map(x=>['/models/'+x+':generateContent',init,x])}
if(p==='groq'&&b&&b.model&&!/image_url/.test(init.body))return IA_ALT.groq.filter(x=>x!==b.model).map(x=>[path,Object.assign({},init,{body:JSON.stringify(iaBody(b,x))}),x]);return []}
/* v241 : un modèle Groq qui a épuisé son quota du JOUR est mémorisé (oss-ia-ex) et sauté directement ;
   une limite à la minute (« try again in 7s ») est attendue puis on réessaie ; jusqu'à 5 autres modèles. */
const IA_EXK='oss-ia-ex',iaEx=()=>{try{const o=JSON.parse(localStorage.getItem(IA_EXK)||'{}'),n=Date.now();Object.keys(o).forEach(k=>{if(o[k]<n)delete o[k]});return o}catch(_){return {}}};
const iaExSet=(m,ms)=>{try{const o=iaEx();o[m]=Date.now()+ms;localStorage.setItem(IA_EXK,JSON.stringify(o))}catch(_){}};
function iaWaitS(t){const m=String(t||'').match(/try again in\s*(?:(\d+)h)?\s*(?:(\d+)m(?!s))?\s*(?:([\d.]+)s)?/i);if(!m)return null;return (+m[1]||0)*3600+(+m[2]||0)*60+(+m[3]||0)}
async function iaRL(r){let t='';try{const j=await r.clone().json();t=JSON.stringify(j.error||j)}catch(_){try{t=await r.clone().text()}catch(_){}}
 const w=iaWaitS(t),day=/per day|TPD|RPD|daily/i.test(t);return {t,w,day}}
const iaMdl=init=>{try{return JSON.parse(init.body).model}catch(_){return null}};
const iaSwap=(init,m)=>{return Object.assign({},init,{body:JSON.stringify(iaBody(JSON.parse(init.body),m))})};
/* ---- modèle retiré : Alfred en choisit un autre tout seul ----
   Sous toutes les autres couches, donc valable partout, même pour les appels qui n’essaient qu’un modèle (_seul). La liste du service donne les candidats, mais elle ne suffit pas :
   Google y laisse des modèles qui répondent 404. Le remplaçant est donc celui qui répond vraiment à la demande en cours (image, recherche web ou texte : cap), puis il est gardé 7 jours.
   Après 7 jours l’ancien nom est réessayé : un retrait annoncé par erreur se répare donc aussi. */
const IA_RMK='alf-ia-rm',IA_RMJ=7*864e5,iaRm=()=>{try{const o=JSON.parse(localStorage.getItem(IA_RMK)||'{}'),n=Date.now();Object.keys(o).forEach(k=>{if(!o[k]||!o[k].to||n-o[k].t>IA_RMJ)delete o[k]});return o}catch(_){return {}}};
const iaRmSet=(k,to)=>{try{const o=iaRm();if(to)o[k]={to,t:Date.now()};else delete o[k];localStorage.setItem(IA_RMK,JSON.stringify(o))}catch(_){}};
const iaNomM=(p,path,init)=>p==='gem'?(path.match(/^\/models\/([^:]+):/)||[])[1]:init&&init.body&&path==='/chat/completions'?iaMdl(init):null;
/* « "type":"…" » non échappé : jamais dans un texte écrit par lui */
const iaCap=init=>{const b=String(init&&init.body||'');return /"type":"image_url"|"inline_data":\{/.test(b)?'v':/"type":"browser_search"/.test(b)?'s':/"google_search":\{/.test(b)?'g':''};
/* le même appel pour un autre modèle ; l’effort de réflexion ne s’écrit pas pareil partout */
function iaPose(p,path,init,m){if(p==='gem')return ['/models/'+m+':generateContent',init];const b=JSON.parse(init.body);b.model=m;if(/^qwen/.test(m))b.reasoning_effort='none';else if(!/gpt-oss/.test(m)||b.reasoning_effort==='none')delete b.reasoning_effort;return [path,Object.assign({},init,{body:JSON.stringify(b)})]}
/* modèles ouverts chez le service, gardés 10 min ; f(p,path,init,key) = appel direct */
const IA_LI={};
function iaListe(p,key,f){const c=IA_LI[p];if(c&&Date.now()-c.t<6e5)return c.p;const x=IA_LI[p]={t:Date.now()};
x.p=(async()=>{const r=await f(p,p==='gem'?'/models?pageSize=200':'/models',{_to:8000,headers:p==='gem'?{'x-goog-api-key':key}:{Authorization:'Bearer '+key}},key);if(!r.ok)throw {status:r.status};const j=await r.json();
return p==='gem'?(j.models||[]).filter(m=>(m.supportedGenerationMethods||[]).includes('generateContent')).map(m=>({id:String(m.name).replace(/^models\//,''),c:0})):(j.data||[]).filter(m=>m.active!==false).map(m=>({id:String(m.id),c:+m.created||0}))})();
x.p.catch(()=>{if(IA_LI[p]===x)delete IA_LI[p]});return x.p}
/* candidats, du plus proche au plus lointain. Gemini : même gamme (Flash ou Flash-Lite), version la plus récente, stables d’abord ; pas de Pro (pas de quota gratuit), rien avant la version 3 (réflexion réglée autrement). Groq : même famille, puis ceux qu’Alfred connaît, puis les plus récents. */
function iaCand(p,m,L){const connu=IA_ALT[p];let C;
if(p==='gem'){const lite=/-lite/.test(m),I=id=>{const x=id.match(/^gemini-(\d+(?:\.\d+)?)-flash(-lite)?(-preview[\w-]*|-\d+)?$/);return x&&+x[1]>=3?{id,v:+x[1],l:!!x[2],b:x[3]?1:0}:null};
C=[...new Set(L.map(x=>x.id).concat(L.length?[]:connu))].map(I).filter(Boolean).sort((a,b)=>(a.l===lite?0:1)-(b.l===lite?0:1)||a.b-b.b||b.v-a.v).map(x=>x.id);C.splice(3,0,lite?'gemini-flash-lite-latest':'gemini-flash-latest')}
else{const fam=x=>/gpt-oss/.test(x)?'gpt-oss':x.split('/').pop().split(/[-\d]/)[0],r=x=>fam(x.id)===fam(m)?0:connu.includes(x.id)?1:2;
C=(L.length?L:connu.map(id=>({id,c:0}))).filter(x=>!/whisper|orpheus|tts|guard|compound|embed|allam/i.test(x.id)).sort((a,b)=>r(a)-r(b)||b.c-a.c).map(x=>x.id)}
return C.filter(x=>x!==m)}
const IA_KO={};
async function iaRepare(p,path,init,key,m,non,f){const k=p+':'+m+':'+iaCap(init);if(Date.now()-(IA_KO[k]||0)<6e5)return null;
const L=await iaListe(p,key,f).catch(()=>[]),ex=iaEx();let att=0;
for(const c of iaCand(p,m,L).filter(x=>!non.includes(x)&&!ex[x]).slice(0,5)){let r;try{r=await f(p,...iaPose(p,path,init,c),key)}catch(e){if(e&&e.status==='oss')return null;att=1;continue}
if(r.ok){iaRmSet(k,c);try{console.log('[ia] '+m+' retiré → '+c);if(PV.d&&!$('.fzl'))toast('🔧 موديل ديال الذكاء تحيد، وبدلتو بواحد خدام')}catch(_){}return r}
if(r.status===429||IA_BUSY.includes(r.status))att=1}
/* rien ne convient : pas de nouvelle recherche avant 10 min ; si un candidat était seulement saturé, on réessaiera au prochain appel */if(!att)IA_KO[k]=Date.now();return null}
iaUp=(f=>async function(p,path,init,key){const m=iaNomM(p,path,init);if(!m)return f(p,path,init,key);const k=p+':'+m+':'+iaCap(init),x=iaRm()[k],r=await(x?f(p,...iaPose(p,path,init,x.to),key):f(p,path,init,key));
if(r.ok||!await iaGone(r))return r;if(x)iaRmSet(k);return await iaRepare(p,path,init,key,m,x?[x.to]:[],f)||r})(iaUp);
iaUp=(function(old0){const old=async(...a)=>{try{return await old0(...a)}catch(e){if(e&&e.name==='AbortError')return {ok:false,status:504,_ab:e};throw e}};return async function(p,path,init,key){
 const EX=iaEx(),hasB=init&&init.body;
 if(p==='groq'&&hasB&&!init._seul){const m0=iaMdl(init);if(m0&&EX[m0]){const f=IA_ALT.groq.find(x=>x!==m0&&!EX[x]);if(f)init=iaSwap(init,f)}}
 if(p==='gem'&&hasB){const m0=(path.match(/^\/models\/([^:]+):/)||[])[1];if(m0&&EX[m0]&&!init._seul){const f=IA_ALT.gem.find(x=>x!==m0&&!EX[x]);if(f)path=path.replace(m0,f)}}
 let r=await old(p,path,init,key);if(r._ab&&(!hasB||init._to))throw r._ab;/* délai court demandé : pas de deuxième attente */if(r.ok||!hasB)return r;const gone=await iaGone(r);if(!gone&&!(IA_BUSY.includes(r.status)||r.status===429||r.status===413))return r;
 if(r.status===429||r.status===413){const L=await iaRL(r),m=p==='groq'?iaMdl(init):((path.match(/^\/models\/([^:]+):/)||[])[1]);
  if(!L.day&&L.w!=null&&L.w<=(init._to?4:20)&&r.status===429){await new Promise(z=>setTimeout(z,Math.ceil(L.w*1000)+300));const r1=await old(p,path,init,key);if(r1.ok)return r1;if(r1.status===429)r=r1}
  if(m&&(L.day||r.status===429&&L.w>60))iaExSet(m,Math.min(24*3600,Math.max(600,(L.w||3600)))*1000)}
 else if(!gone){await new Promise(z=>setTimeout(z,1500));const r1=await old(p,path,init,key);if(r1.ok||!(IA_BUSY.includes(r1.status)||r1.status===429))return r1._ab?Promise.reject(r1._ab):r1;r=r1}
 const EX2=iaEx();
 for(const [pa,ini,m] of iaAlts(p,path,init).filter(x=>!EX2[x[2]]).slice(0,5)){let r2=null;try{r2=await old(p,pa,ini,key)}catch(e){if(e&&e.status==='oss')throw e;continue}
  if(r2._ab)continue;if(r2.ok){try{console.log('[ia] '+p+' : autre modèle utilisé → '+m)}catch(_){}return r2}
  if(r2.status===429){const L2=await iaRL(r2);if(L2.day||L2.w>60)iaExSet(m,Math.min(24*3600,Math.max(600,(L2.w||3600)))*1000)}
  if(!(IA_BUSY.includes(r2.status)||r2.status===429||r2.status===413||r2.status===404||r2.status===400))return r2}
 if(r._ab)throw r._ab;return r}})(iaUp);
function iaErr(e){const s=e&&e.status;
if(s==='oss')return (({auth:'خاصك تعاود تدخل للحساب ديال cloud (الأقسام › الإعدادات) باش نقدر نجاوبك.',fn:'السيرفر ديالنا كيجاوب، ولكن خدمة IA اللي فيه ما بغاتش تجاوب (fn). عاود من هنا شوية.',net:'الأنترنت خدامة، ولكن السيرفر ديالي (supabase.co) ما بغاش يتحل من هاد الشبكة.',sess:'ما قدرتش نجدد الدخول للحساب دابا. عاود من هنا شوية.',bloc:'الأنترنت خدامة، ولكن هاد الشبكة ما كتخلينيش نوصل للسيت ديالي ولا للسيرفر. شوف « DNS privé » فإعدادات التيليفون، ولا VPN، ولا الـ pass ديال 4G.',off:'الأنترنت ما كتوصلش للتطبيق دابا.',forbidden:'هاد الحساب ماعندوش الحق فـ IA ديال السيرفر.',nokey:'المفتاح ناقص فالسيرفر.',nofn:'الخدمة ديال IA ماراكباش فالسيرفر.'})[e.oss]||'مشكل فالسيرفر.')+(e.d?' ['+e.d+']':'');
if(e&&e.name==='AbortError')return 'طول بزاف. عاود جرب.';if(s===401||s===403)return 'المفتاح ديال IA ما تقبلش. شوفو فالإعدادات.';if(s===429)return 'سالا الكوطا المجانية دابا. عاود من بعد شوية.';
if(IA_BUSY.includes(s))return 'خدمة IA عامرة دابا ('+s+'). عاود من هنا دقيقة.';if(s)return 'مشكل فـ IA ('+s+')'+(e.msg?' : '+String(e.msg).slice(0,90):'')+'.';return 'ماوصلتش لـ IA. شوف الإنترنت.'}
