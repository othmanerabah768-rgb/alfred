/* Alfred se vérifie : un bouton essaie pour de vrai le site, le compte, l’IA, la recherche et la جريدة, puis dit ce qui est en panne et quoi faire.
   Chaque essai rend {e, t, b} : e = ok | moy (marche à moitié) | ko | non (pas essayé), t = la phrase montrée, b = [texte, action] pour réparer.
   Les modèles retirés sont remplacés par iaUp lui-même (iaRepare, js/02) : l’essai ne fait que le provoquer. */
const FZ_IC={ok:'✅',moy:'⚠️',ko:'❌',non:'➖'};
const FZ_L=[['site','🌐','السيت والإنترنت'],['compte','☁','الحساب والنسخة'],['gem','🤖','Gemini'],['groq','🧠','Groq'],['web','🔎','البحث فالويب'],['jarida','📰','الجريدة']];
const fzN=x=>'\u2066'+x+'\u2069',fzH=t=>{const d=new Date(t);return pvPad(d.getHours())+':'+pvPad(d.getMinutes())};
/* certains appels du cloud n’ont pas de délai à eux */
const fzMax=(p,ms)=>{let t;return Promise.race([p,new Promise((_,ko)=>{t=setTimeout(()=>ko({name:'AbortError'}),ms)})]).finally(()=>clearTimeout(t))};
const fzReseau='شعل WARP ولا VPN، ولا بدل بين 4G والـ Wi-Fi، ومن بعد عاود الفحص.';
/* rien ne répond : une seule cause, dite une seule fois, sur la ligne du site */
const FZ_ATT={e:'non',t:'كيتسنا الإنترنت.'},fzCoupe=S=>S.g!==1&&S.s!==1&&S.w!==1;
const fzEntrer=re=>['☁ دخل للحساب',()=>alLogin(re)];
async function fzSite(S){if(S.g!==1)return {e:'ko',t:S.s===1?'السيت ديالي ما كيجاوبش دابا، ولكن السيرفر خدام. التطبيق باقي خدام من النسخة اللي فالتيليفون.':S.w===1?'الإنترنت خدامة، ولكن هاد الشبكة ما كتوصلش لـ Alfred. '+fzReseau:'ما كاينش الإنترنت. شوف الشبكة ديال التيليفون.'};
const v=await iaFetch('js/01-base.js?v='+Date.brut(),{cache:'no-store',_to:10000}).then(r=>r.text()).then(t=>(t.match(/BUILD='([\d.]+)'/)||[])[1],()=>null);
if(v&&v!==BUILD)return {e:'moy',t:'السيت خدام. عندك النسخة '+fzN(BUILD)+' وكاينة '+fzN(v)+'.',b:['⬇️ جيب النسخة الجديدة',async()=>{const r=navigator.serviceWorker&&await navigator.serviceWorker.getRegistration().catch(()=>null);if(!r){location.reload();return}toast('كتتحمل… ملي توجد غادي نقولها ليك.');r.update().catch(()=>info('ما قدرتش نجيبها دابا. عاود من بعد.'))}]};
return {e:'ok',t:'خدام، وعندك آخر نسخة ('+fzN(BUILD)+').'}}
async function fzCompte(S,re){if(!sess())return {e:'ko',t:'ما داخلش للحساب: حوايجك كاينين غير فهاد التيليفون.',b:fzEntrer(re)};if(fzCoupe(S))return FZ_ATT;if(S.s!==1)return {e:'ko',t:'السيرفر ما كيوصلش من هاد الشبكة. '+fzReseau};
try{await fzMax(sbTok(),20000);const r=await fzMax(pvCloudRow(),12000),y=await pvSyGet();await fzMax(pvCloudList('sv-'),12000);
if(y.err==='code')return {e:'ko',t:'الحساب خدام، ولكن النسخة اللي فالـ cloud عندها كود آخر. سد التطبيق وحلو بالكود الجديد.'};
if(!r||(y.lv||0)>(y.pv||0))return {e:'moy',t:r?'الحساب خدام، ولكن كاين تبديلات مازال ما تحفظوش.':'الحساب خدام، ولكن مازال ما كاينة حتى نسخة فالـ cloud.',b:['🔄 حفظ دابا',()=>pvPush().then(()=>pvSyGet()).then(z=>toast((z.lv||0)>(z.pv||0)?'ما بغاتش تمشي دابا. عاود من بعد.':'تحفظات ✅'),()=>toast('ما بغاتش تمشي دابا. عاود من بعد.'))]};
return {e:'ok',t:'الحساب خدام، والنسخة محفوظة.'}}
catch(e){if(e&&(e.code==='auth'||e.code===401))return {e:'ko',t:'الحساب تسد. عاود دخل ليه باش نحفظ حوايجك ونقدر نجاوبك.',b:fzEntrer(re)};return {e:'ko',t:'السيرفر كيجاوب، ولكن الحساب ولا التخزين ما خدامينش. المشكل من السيرفر، ماشي منك: عاود من هنا شوية.'}}}
/* un petit appel réel par modèle : la liste du service n’est pas une preuve */
async function fzModele(p,m,k){const ex=iaEx();if(ex[m])return {m,q:ex[m]};try{const o={_seul:1,_to:20000,method:'POST',headers:Object.assign({'Content-Type':'application/json'},p==='gem'?{'x-goog-api-key':k}:{Authorization:'Bearer '+k}),body:JSON.stringify(p==='gem'?{contents:[{role:'user',parts:[{text:'Réponds : ok'}]}],generationConfig:{maxOutputTokens:64}}:iaBody({max_tokens:64,messages:[{role:'user',content:'Réponds : ok'}]},m))};
const r=await iaUp(p,p==='gem'?'/models/'+m+':generateContent':'/chat/completions',o,k);if(r.ok){const x=iaRm()[p+':'+m+':'];return {m,ok:1,to:x&&x.to}}const g=await iaGone(r);return {m,q:iaEx()[m],er:g?{gone:1}:{status:r.status}}}catch(e){return {m,er:e||{}}}}
const FZ_M=()=>({gem:[...new Set([PVO_GM,...HD_GEM])],groq:PQ_M});
async function fzIA(p,S,re){const c=iaCfg(),k=iaKey(c,p),n=IA_P[p].n;if(!k)return {e:'non',t:'ما كاينش المفتاح ديال '+n+'.'+(iaProv()?' Alfred خدام بلا بيه.':' زيدو فالإعدادات باش نقدر نجاوبك.')};
if(fzCoupe(S))return FZ_ATT;if(k==='@srv'){if(!sess())return {e:'ko',t:'خاصك تدخل للحساب باش يخدم الذكاء.',b:fzEntrer(re)};if(S.s!==1)return {e:'ko',t:'كيدوز من السيرفر، والسيرفر ما كيوصلش من هاد الشبكة. '+fzReseau}}
/* nouvel essai demandé : on oublie les échecs récents */
Object.keys(IA_KO).forEach(x=>{if(x.startsWith(p+':'))delete IA_KO[x]});delete IA_LI[p];
const R=await Promise.all(FZ_M()[p].map(m=>fzModele(p,m,k))),ok=R.filter(x=>x.ok),ko=R.filter(x=>!x.ok),ch=ok.filter(x=>x.to).map(x=>'🔧 '+fzN(x.m)+' تحيد، وبدلتو بـ '+fzN(x.to)+'.');
const N=ko.map(x=>x.q?fzN(x.m)+': الكوطا المجانية سالات، كترجع تقريبا مع '+fzN(fzH(x.q))+'.':x.er.gone?fzN(x.m)+': تحيد، وما لقيتش اللي يعوضو.':x.er.status==='oss'?'':fzN(x.m)+': '+iaErr(x.er)),d=[...ch,...new Set(N.filter(Boolean))].join('\n');
if(!ko.length)return {e:'ok',t:'خدام مزيان.'+(d?'\n'+d:'')};if(ok.length)return {e:'moy',t:'خدام، ولكن ماشي بكلشي. Alfred كيستعمل اللي باقي.\n'+d};
const o=ko.find(x=>x.er&&x.er.status==='oss');if(o)return {e:'ko',t:iaErr(o.er),b:o.er.oss==='auth'?fzEntrer(re):null};
if(ko.every(x=>x.er&&[401,403].includes(x.er.status)))return {e:'ko',t:'المفتاح ما بقاش مقبول. صاوب واحد جديد وبدلو'+(k==='@srv'?' فالسيرفر (Supabase).':' فالإعدادات.'),b:['🔑 حل '+n,()=>{pvAway();window.open(IA_P[p].u,'_blank','noopener')}]};
return {e:'ko',t:'ما كيجاوبش.\n'+d}}
/* recherche : une vraie question à Groq ; Tavily est essayé s’il a une clé */
async function fzWeb(S,G){if(fzCoupe(S))return FZ_ATT;const k=iaKey(iaCfg(),'groq'),T=tvCle();let g=null,q=0;
if(k&&G.e!=='ko'&&G.e!=='non'){const L=['openai/gpt-oss-20b','openai/gpt-oss-120b'],ex=iaEx();q=L.every(m=>ex[m]);for(const m of L.filter(m=>!ex[m])){try{const r=await iaUp('groq','/chat/completions',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+k},_seul:1,_to:25000,body:JSON.stringify({model:m,max_tokens:800,reasoning_effort:'low',tool_choice:'required',tools:[{type:'browser_search'}],messages:[{role:'user',content:'Search the web once: what is the current League of Legends patch number? Answer in five words.'}]})},k);
if(!r.ok){g=g||{status:r.status};continue}const x=((await r.json()).choices||[{}])[0].message||{};if(/【\d/.test(String(x.content||''))||(x.executed_tools||[]).length){g=1;break}g={vide:1}}catch(e){g=e||{}}}}
let t=null;if(T)t=await tvPages('League of Legends current patch',0).then(L=>L.length?1:{},e=>e||{});
const tm=t&&t!==1?t.tv||'Tavily ما كيجاوبش دابا.':'';
if(g===1)return {e:tm?'moy':'ok',t:'خدام'+(t===1?'، وحتى Tavily خدام.':'.')+(tm?' '+tm:'')};
const pq=q?'البحث المجاني ديال Groq سالا اليوم.':g&&g.status===429?'البحث ديال Groq عامر دابا، عاود من هنا دقيقة.':g&&g.vide?'Groq جاوب بلا ما يقلب فالويب.':g?'البحث ديال Groq ما خدامش: '+iaErr(g):'Groq ما خدامش، وهو اللي كيقلب.';
if(t===1)return {e:'moy',t:pq+' Tavily خدام وكيعوضو فالألعاب.'};
return {e:'ko',t:pq+(tm?' '+tm:T?'':' إلا زدتي مفتاح Tavily (فابور) فالإعدادات، كيعوضو فالألعاب.')}}
/* cinq éditions par jour, 7 h d’écart au plus ; au-delà de 10 h, la fabrication est en panne */
async function fzJarida(S){if(S.g!==1)return jaGarde()?{e:'moy',t:'السيت ما كيوصلش، ولكن العدد ديال '+fzH(JA.j.at)+' محفوظ عندك.'}:{e:'non',t:'كتسنا السيت.'};
try{const r=await iaFetch('jarida/jour.json?'+Date.brut(),{cache:'no-store',_to:12000}),j=r.ok&&jaPropre(await r.json());if(!j)return {e:'ko',t:'الملف ديال الجريدة خاسر. ما عندك ما دير: قولها لـ Claude فالمشروع.'};
const h=Math.round((Date.now()-j.at)/36e5);return h>10?{e:'moy',t:'آخر عدد عندو '+h+' ساعة، والعادة كيخرج كل بضع ساعات. إلا بقات هاكا حتى لغدا، قولها لـ Claude فالمشروع.'}:{e:'ok',t:'خدامة، آخر عدد خرج مع '+fzN(fzH(j.at))+'.'}}catch(_){return {e:'ko',t:'ما وصلاتش دابا. عاود من هنا شوية.'}}}
/* dit(clé, résultat) à chaque essai fini */
async function fzTout(dit,re){const S=await iaSonde(),R={},go=async(k,p)=>{let x;try{x=await p}catch(_){x={e:'ko',t:'وقع مشكل فهاد الفحص. عاودو.'}}R[k]=x;dit(k,x);return x};
/* la recherche attend Groq : même quota à la minute */
await Promise.all([go('site',fzSite(S)),go('compte',fzCompte(S,re)),go('gem',fzIA('gem',S,re)),go('groq',fzIA('groq',S,re)).then(G=>go('web',fzWeb(S,G))),go('jarida',fzJarida(S))]);return {R,S}}
function fzPage(re){pvPanel('🩺 فحص كلشي',p=>{const st=svP(p,''),l=el('div','alli fzl'),bx=el('div'),L={};st.setAttribute('role','status');FZ_L.forEach(([k,i,n])=>{const f=el('em'),r=alLigne(i,n,'…',{fin:f});r.querySelector('small').style.whiteSpace='pre-line';l.append(r);L[k]={r,f}});
const b=el('button','pvb','🔄 عاود الفحص');p.append(l,bx,b);
const go=async()=>{b.disabled=true;bx.innerHTML='';st.textContent='كنجرب كل حاجة بصح. تقدر توصل لدقيقة.';FZ_L.forEach(([k])=>{L[k].f.textContent='⏳';L[k].r.querySelector('small').textContent='كنجرب…'});
const {R,S}=await fzTout((k,x)=>{L[k].f.textContent=FZ_IC[x.e];L[k].f.setAttribute('aria-label',{ok:'خدام',moy:'خدام بالنص',ko:'طايح',non:'ما تجربش'}[x.e]);L[k].r.querySelector('small').textContent=alRl(x.t)},re);if(!p.isConnected)return;
const N=e=>FZ_L.filter(([k])=>R[k].e===e).map(x=>x[2]),ko=N('ko'),moy=N('moy');st.textContent=ko.length?'❌ طايح: '+ko.join('، ')+'. شوف لتحت شنو تدير.':moy.length?'⚠️ كلشي خدام، ولكن شوف: '+moy.join('، ')+'.':'✅ كلشي خدام.';
const vu=new Set();FZ_L.forEach(([k])=>{const x=R[k].b;if(!x||vu.has(x[0]))return;vu.add(x[0]);const q=el('button','pvb',x[0]);q.onclick=x[1];bx.append(q)});
bx.append(el('p','pvmeta',fzN('g'+S.g+' s'+S.s+' a'+S.a+' w'+S.w+' · '+BUILD)));b.disabled=false};b.onclick=go;go()})}
function fzCarte(card,note,B,re){const c=card('🩺 واش كلشي خدام؟'),M=Object.entries(iaRm());note(c,'كنجرب السيت، الحساب، الذكاء، البحث والجريدة، ونقول ليك شنو طايح وشنو تدير.'+(M.length?'\n'+[...new Set(M.map(([k,x])=>'🔧 '+fzN(k.split(':')[1])+' تحيد، وبدلتو بـ '+fzN(x.to)))].join('\n'):'')).style.whiteSpace='pre-line';B(c,'🩺 فحص كلشي',()=>fzPage(re),' ')}
