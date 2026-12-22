/* IA : Gemini et Groq (clés partagées avec OSS sur le même téléphone, ou serveur Supabase « ia »), secours automatique quand un modèle est saturé. */
const IA_TO=45000;
const IA_P={groq:{n:'Groq',u:'https://console.groq.com/keys',e:'https://api.groq.com/openai/v1'},gem:{n:'Gemini',u:'https://aistudio.google.com/apikey',e:'https://generativelanguage.googleapis.com/v1beta'}};
const iaCfg=()=>{let c={};try{c=JSON.parse(localStorage.getItem('oss-ia')||'{}')}catch(_){}return Object.assign({p:'groq',anon:1,conf:1},c)};
const iaSv=c=>{try{localStorage.setItem('oss-ia',JSON.stringify(c))}catch(_){}};
/* v205 : clés sur le serveur (fonction Supabase « ia ») : rien de secret sur le téléphone */
const iaKey=(c,p)=>c.srv&&c[p+'s']?'@srv':(c[p+'k']||'');
async function iaUp(p,path,init,key){if(key!=='@srv')return iaFetch(IA_P[p].e+path,init);let tk;try{tk=await sbTok()}catch(_){throw {status:'oss',oss:'auth'}}
const r=await iaFetch(SB.url+'/functions/v1/ia',{method:'POST',headers:{'Content-Type':'application/json',apikey:SB.key,Authorization:'Bearer '+tk},body:JSON.stringify({p,path,body:init&&init.body?JSON.parse(init.body):null})});
if(!r.ok){let j=null;try{j=await r.clone().json()}catch(_){}if(j&&j.oss)throw {status:'oss',oss:j.oss};if(r.status===401)throw {status:'oss',oss:'auth'};if(r.status===404&&!(j&&j.error))throw {status:'oss',oss:'nofn'}}return r}
async function iaFetch(u,init){const ac=new AbortController(),t=setTimeout(()=>ac.abort(),(typeof IA_TO!=='undefined'&&IA_TO)||45000);try{return await fetch(u,Object.assign({signal:ac.signal},init))}finally{clearTimeout(t)}}
async function iaModels(p,key){const g=p==='groq',r=await iaUp(p,g?'/models':'/models?pageSize=200',{headers:g?{Authorization:'Bearer '+key}:{'x-goog-api-key':key}},key);if(!r.ok)throw {status:r.status};const j=await r.json();
return g?(j.data||[]).map(x=>x.id):(j.models||[]).filter(x=>(x.supportedGenerationMethods||[]).includes('generateContent')).map(x=>x.name.replace(/^models\//,''))}
function iaPick(p,ids){if(p==='groq'){for(const m of ['llama-3.3-70b-versatile','openai/gpt-oss-120b','openai/gpt-oss-20b','llama-3.1-8b-instant'])if(ids.includes(m))return m;return ids.find(i=>!/whisper|tts|guard|distil|playai|embed|orpheus/i.test(i))||ids[0]}
if(ids.includes('gemini-flash-latest'))return 'gemini-flash-latest';const f=ids.filter(i=>/flash/.test(i)&&!/image|tts|audio|live|embed|lite|thinking|preview|exp/.test(i)).sort().reverse();return f[0]||ids.find(i=>/flash/.test(i))||ids[0]}
async function iaCall(p,key,model,sys,user,img,json){
if(p==='groq'){const b={model,temperature:.3,max_tokens:1800,messages:[{role:'system',content:sys},{role:'user',content:user}]};if(json)b.response_format={type:'json_object'};
const r=await iaUp('groq','/chat/completions',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+key},body:JSON.stringify(b)},key);if(!r.ok){let m='';try{m=((await r.json()).error||{}).message||''}catch(_){}throw {status:r.status,msg:m.slice(0,120)}}
const j=await r.json();return ((j.choices||[])[0]||{}).message?.content||''}
const parts=[{text:user}];if(img)parts.push({inline_data:{mime_type:'image/jpeg',data:img.split(',')[1]}});
const b={systemInstruction:{parts:[{text:sys}]},contents:[{role:'user',parts}],generationConfig:Object.assign({temperature:.3,maxOutputTokens:2048},json?{responseMimeType:'application/json'}:{})};
const r=await iaUp('gem','/models/'+model+':generateContent',{method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':key},body:JSON.stringify(b)},key);if(!r.ok){let m='';try{m=((await r.json()).error||{}).message||''}catch(_){}throw {status:r.status,msg:m.slice(0,120)}}
const j=await r.json(),c=(j.candidates||[])[0];if(!c)throw {status:0,msg:'réponse bloquée'};return (c.content&&c.content.parts||[]).map(x=>x.text||'').join('')}
function iaProv(need){const c=iaCfg();if(need&&iaKey(c,need))return need;if(!need&&iaKey(c,c.p))return c.p;if(need)return null;const o=c.p==='groq'?'gem':'groq';return iaKey(c,o)?o:null}
const iagClean=x=>String(x||'').replace(/^\s*\*\s+/gm,'- ').replace(/\*\*|__/g,'').replace(/^#+\s*/gm,'').replace(/\*/g,'').trim();
/* secours : autre modèle si surcharge ou quota */
const IA_BUSY=[500,502,503,504],IA_ALT={gem:['gemini-2.5-flash','gemini-2.0-flash','gemini-flash-lite-latest','gemini-2.5-flash-lite'],groq:['openai/gpt-oss-120b','llama-3.3-70b-versatile','openai/gpt-oss-20b','moonshotai/kimi-k2-instruct-0905','meta-llama/llama-4-scout-17b-16e-instruct']};
function iaAlts(p,path,init){let b;try{b=JSON.parse(init.body)}catch(_){return []}
if(p==='gem'){const m=(path.match(/^\/models\/([^:]+):generateContent$/)||[])[1];if(!m)return [];return IA_ALT.gem.filter(x=>x!==m).map(x=>['/models/'+x+':generateContent',init,x])}
if(p==='groq'&&b&&b.model&&!/image_url/.test(init.body))return IA_ALT.groq.filter(x=>x!==b.model).map(x=>[path,Object.assign({},init,{body:JSON.stringify(Object.assign({},b,{model:x}))}),x]);return []}
/* v241 : un modèle Groq qui a épuisé son quota du JOUR est mémorisé (oss-ia-ex) et sauté directement ;
   une limite à la minute (« try again in 7s ») est attendue puis on réessaie ; jusqu'à 5 autres modèles. */
const IA_EXK='oss-ia-ex',iaEx=()=>{try{const o=JSON.parse(localStorage.getItem(IA_EXK)||'{}'),n=Date.now();Object.keys(o).forEach(k=>{if(o[k]<n)delete o[k]});return o}catch(_){return {}}};
const iaExSet=(m,ms)=>{try{const o=iaEx();o[m]=Date.now()+ms;localStorage.setItem(IA_EXK,JSON.stringify(o))}catch(_){}};
function iaWaitS(t){const m=String(t||'').match(/try again in\s*(?:(\d+)h)?\s*(?:(\d+)m(?!s))?\s*(?:([\d.]+)s)?/i);if(!m)return null;return (+m[1]||0)*3600+(+m[2]||0)*60+(+m[3]||0)}
async function iaRL(r){let t='';try{const j=await r.clone().json();t=JSON.stringify(j.error||j)}catch(_){try{t=await r.clone().text()}catch(_){}}
 const w=iaWaitS(t),day=/per day|TPD|RPD|daily/i.test(t);return {t,w,day}}
const iaMdl=init=>{try{return JSON.parse(init.body).model}catch(_){return null}};
const iaSwap=(init,m)=>{const b=JSON.parse(init.body);b.model=m;return Object.assign({},init,{body:JSON.stringify(b)})};
iaUp=(function(old0){const old=async(...a)=>{try{return await old0(...a)}catch(e){if(e&&e.name==='AbortError')return {ok:false,status:504,_ab:e};throw e}};return async function(p,path,init,key){
 const EX=iaEx(),hasB=init&&init.body;
 if(p==='groq'&&hasB){const m0=iaMdl(init);if(m0&&EX[m0]){const f=IA_ALT.groq.find(x=>x!==m0&&!EX[x]);if(f)init=iaSwap(init,f)}}
 let r=await old(p,path,init,key);if(r._ab&&!hasB)throw r._ab;if(r.ok||!hasB||!(IA_BUSY.includes(r.status)||r.status===429||r.status===413))return r;
 if(r.status===429||r.status===413){const L=await iaRL(r),m=p==='groq'?iaMdl(init):((path.match(/^\/models\/([^:]+):/)||[])[1]);
  if(!L.day&&L.w!=null&&L.w<=20&&r.status===429){await new Promise(z=>setTimeout(z,Math.ceil(L.w*1000)+300));const r1=await old(p,path,init,key);if(r1.ok)return r1;if(r1.status===429)r=r1}
  if(m&&(L.day||r.status===429&&L.w>60))iaExSet(m,Math.min(24*3600,Math.max(600,(L.w||3600)))*1000)}
 else{await new Promise(z=>setTimeout(z,1500));const r1=await old(p,path,init,key);if(r1.ok||!(IA_BUSY.includes(r1.status)||r1.status===429))return r1._ab?Promise.reject(r1._ab):r1;r=r1}
 const EX2=iaEx();
 for(const [pa,ini,m] of iaAlts(p,path,init).filter(x=>!EX2[x[2]]).slice(0,5)){let r2=null;try{r2=await old(p,pa,ini,key)}catch(e){if(e&&e.status==='oss')throw e;continue}
  if(r2._ab)continue;if(r2.ok){try{console.log('[ia] '+p+' : autre modèle utilisé → '+m)}catch(_){}return r2}
  if(r2.status===429){const L2=await iaRL(r2);if(L2.day||L2.w>60)iaExSet(m,Math.min(24*3600,Math.max(600,(L2.w||3600)))*1000)}
  if(!(IA_BUSY.includes(r2.status)||r2.status===429||r2.status===413||r2.status===404||r2.status===400))return r2}
 if(r._ab)throw r._ab;return r}})(iaUp);
function iaErr(e){const s=e&&e.status;
if(s==='oss')return ({auth:'الحساب ديال cloud تسد. عاود دخل ليه من Réglages.',forbidden:'هاد الحساب ماعندوش الحق فـ IA ديال السيرفر.',nokey:'المفتاح ناقص فالسيرفر.',nofn:'الخدمة ديال IA ماراكباش فالسيرفر.'})[e.oss]||'مشكل فالسيرفر.';
if(e&&e.name==='AbortError')return 'طول بزاف. عاود جرب.';if(s===401||s===403)return 'المفتاح ديال IA ما تقبلش. شوفو فـ Réglages.';if(s===429)return 'سالا الكوطا المجانية دابا. عاود من بعد شوية.';
if(IA_BUSY.includes(s))return 'خدمة IA عامرة دابا ('+s+'). عاود من هنا دقيقة.';if(s)return 'مشكل فـ IA ('+s+')'+(e.msg?' : '+String(e.msg).slice(0,90):'')+'.';return 'ماوصلتش لـ IA. شوف الإنترنت.'}
