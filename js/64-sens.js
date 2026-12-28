/* Chercher dans le journal par le sens, sans internet (demande d’Othman, 28/12/2026).
   - Un petit modèle (EmbeddingGemma 300M, 278 Mo) est téléchargé une seule fois chez Hugging Face, avec son accord, puis tout se passe sur le téléphone : ni les pages ni la question ne sortent.
   - Mesuré avant de construire, sur 60 questions inventées en darija : la bonne page est parmi les 3 premières 36 fois sur 60, et la première 23 fois. D’où trois suggestions, jamais une réponse sûre.
   - Moteur : wllama (llama.cpp en WebAssembly), dossier sens/, chargé seulement ici.
   - Empreintes des pages : clé « sens » d’IndexedDB, chiffrée avec dk, sur ce téléphone seulement ; tout peut être refait. Journal secret fermé : rien n’est cherché. */
const SN_SHA={'wllama.min.mjs':'2ecbe275d43cfcfb853d431dc4a988bfb39252410b4d647f51db867aa7d117c7','wllama.wasm':'4479bbad00e1d88b434c846313ceac3e47b4fb96107e691546e78ea3d99f62f5'};
const SN_M={u:'https://huggingface.co/ggml-org/embeddinggemma-300m-qat-q4_0-GGUF/resolve/8dd0ca2a66a8f14470acb0e2a71f801afbc5fb73/embeddinggemma-300M-qat-Q4_0.gguf',sha:'50d28e22432a148f6f8a86eab3700f92add5d1f54baf7790675a2a4dadbccf26',n:277852192,part:16<<20};
const SN={w:null,p:null,x:null,job:null,st:'',faire:null},SN_C='sens-modele',snK=i=>'sens/modele/'+i,snErr=t=>Object.assign(new Error(t),{sn:1});
/* ---- le modèle : pris par morceaux de 16 Mo, gardés un par un ; une coupure reprend où elle s’est arrêtée ---- */
const snPret=async()=>!!(await(await caches.open(SN_C)).match(snK('ok')));
const snPeut=()=>typeof WebAssembly==='object'&&'Suspending' in WebAssembly;
async function snPrend(dit){const c=await caches.open(SN_C),N=Math.ceil(SN_M.n/SN_M.part),B=[];
if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});
for(let i=0;i<N;i++){const a=i*SN_M.part,z=Math.min(SN_M.n,a+SN_M.part)-1;let r=await c.match(snK(i)),b=r&&await r.blob();
if(!b||b.size!==z-a+1){b=null;for(let k=0;!b;k++)try{const q=await fetch(SN_M.u,{headers:{Range:'bytes='+a+'-'+z},credentials:'omit',referrerPolicy:'no-referrer'});if(q.status!==206)throw snErr('الموقع ديال الموديل ما جاوبش مزيان ('+q.status+'). عاود من بعد.');const x=await q.blob();if(x.size!==z-a+1)throw new Error('coupure');b=x}catch(e){if(k>=2)throw e.sn?e:snErr('تقطعات الكونيكسيون. اللي وصل محفوظ، وغادي نكمل منو.');await new Promise(f=>setTimeout(f,1500*(k+1)))}
try{await c.put(snK(i),new Response(b))}catch(_){throw snErr('ما بقاتش البلاصة فالتليفون. خاص تقريبا 300 ميگا خاوية.')}}
B.push(await(await c.match(snK(i))).blob());dit((z+1)/SN_M.n);if(PV.d)pvIdleReset()}
dit(1,1);const h=[...new Uint8Array(await crypto.subtle.digest('SHA-256',await new Blob(B).arrayBuffer()))].map(x=>x.toString(16).padStart(2,'0')).join('');
if(h!==SN_M.sha){await caches.delete(SN_C);throw snErr('الملف وصل خاسر ومسحتو. عاود من اللول.')}await c.put(snK('ok'),new Response('1'))}
/* un seul téléchargement à la fois, qui continue si la fenêtre est fermée */
function snCharge(){if(!SN.job)SN.job=snPrend((v,f)=>{SN.st=f?'كنتأكد من الملف…':'وصل '+Math.floor(v*100)+'%';if(SN.faire)SN.faire()}).finally(()=>{SN.job=null;SN.st=''});return SN.job}
async function snEfface(){snFerme();await caches.delete(SN_C);await caches.delete('sens-alfred');await pvDel('sens')}
/* ---- le moteur ---- */
const snMoteur=()=>SN.p||(SN.p=(async()=>{const [a,b]=await Promise.all(['wllama.min.mjs','wllama.wasm'].map(n=>alLire('sens',n,SN_SHA[n]))),U=(x,t)=>URL.createObjectURL(new Blob([x],{type:t})),{Wllama}=await import(U(a,'text/javascript')),u=U(b,'application/wasm'),c=await caches.open(SN_C),B=[];
for(let i=0;i<Math.ceil(SN_M.n/SN_M.part);i++){const r=await c.match(snK(i));if(!r){await c.delete(snK('ok'));throw snErr('الموديل ناقص. عاود التيليشارجي.')}B.push(await r.blob())}
const w=new Wllama({default:u},{suppressNativeLog:true});try{await w.loadModel([new Blob(B)],{embeddings:true,pooling_type:'mean',n_ctx:1024,n_batch:1024,n_ubatch:1024,n_gpu_layers:0,n_threads:1})}catch(e){w.exit().catch(()=>{});throw e}finally{URL.revokeObjectURL(u)}return w})().catch(e=>{SN.p=null;throw e}));
/* phrase → 768 nombres, longueur 1 */
const snNorme=v=>{let s=0;for(const x of v)s+=x*x;s=Math.sqrt(s)||1;return Float32Array.from(v,x=>x/s)};
let snVec=async t=>snNorme((await(await snMoteur()).createEmbedding({input:t})).data[0].embedding);
/* fermeture ou verrouillage : le moteur rend sa mémoire, plus rien en clair */
function snFerme(){const p=SN.p;SN.p=null;SN.x=null;SN.faire=null;SN.t=(SN.t||0)+1;if(p)p.then(w=>w.exit()).catch(()=>{})}
/* ---- les pages : coupées en morceaux d’environ 350 lettres, sans les questions du soir ---- */
function snBouts(t){const L=[];let a='';for(const s of String(t||'').split('\n').filter(l=>!/^🌙/.test(l)).join('\n').split(/(?<=[.!?؟\n])\s*/))for(let r=s.trim();r;r=r.slice(350)){const x=r.slice(0,350);if(a&&a.length+x.length>350){L.push(a);a=''}a+=(a?' ':'')+x}if(a)L.push(a);return L}
const snH=t=>{let a=5381,b=52711;for(let i=0;i<t.length;i++){const c=t.charCodeAt(i);a=a*33^c;b=b*31^c}return (a>>>0).toString(36)+(b>>>0).toString(36)+t.length};
const snQ=v=>Int8Array.from(v,x=>Math.max(-127,Math.min(127,Math.round(x*400))));
async function snLit(){const r=await pvGet('sens');if(!r)return {};try{const o=JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:r.iv},await pvDocKey(),r.ct))),X={};for(const d in o)X[d]={h:o[d].h,v:o[d].v.map(s=>new Int8Array(pvUnB(s).buffer))};return X}catch(_){return {}}}
async function snGarde(X){const o={};for(const d in X)o[d]={h:X[d].h,v:X[d].v.map(v=>pvB64(v.buffer))};const k=await pvDocKey(),iv=crypto.getRandomValues(new Uint8Array(12));await pvPut({iv,ct:await crypto.subtle.encrypt({name:'AES-GCM',iv},k,new TextEncoder().encode(JSON.stringify(o)))},'sens')}
/* seulement les pages nouvelles ou changées, les plus récentes d’abord */
async function snLitPages(dit){const t=SN.t,ok=()=>SN.t===t&&PV.d&&!rzFerme();if(!SN.x){const x=await snLit();if(!ok())return false;SN.x=x}const X=SN.x,J=(PV.d.jr||[]).filter(e=>snBouts(e.t).length),D=new Set(J.map(e=>e.d));let ch=0;
for(const d of Object.keys(X))if(!D.has(d)){delete X[d];ch=1}
const F=J.filter(e=>(X[e.d]||{}).h!==snH(e.t)).sort((a,b)=>a.d<b.d?1:-1);let n=0;
for(const e of F){dit(n++,F.length);const h=snH(e.t),v=[];for(const b of snBouts(e.t)){v.push(snQ(await snVec('title: none | text: '+b)));if(!ok())return false}X[e.d]={h,v};ch=1;pvIdleReset();if(n%20===0){await snGarde(X);if(!ok())return false}}
if(ch)await snGarde(X);return ok()}
/* trois pages : le sens (écart à la moyenne de toutes les pages, sinon les pages « passe-partout » gagnent), plus les mots en commun */
function snClasse(q,qv){const J=(PV.d.jr||[]).filter(e=>SN.x[e.d]),A=[];for(const e of J){const B=snBouts(e.t);SN.x[e.d].v.forEach((v,i)=>A.push({e,b:B[i]||'',v}))}if(!A.length)return [];
const m=new Float32Array(qv.length);if(A.length>5)for(const a of A)for(let i=0;i<m.length;i++)m[i]+=a.v[i]/A.length;
const W=[...new Set(hlW(q).filter(w=>!HL_STOP.has(w)).map(hlStem).filter(w=>w.length>2))];
for(const a of A){let s=0,n=0;for(let i=0;i<m.length;i++){const x=a.v[i]-m[i];s+=x*qv[i];n+=x*x}a.s=s/(Math.sqrt(n)||1)}
const mo=A.reduce((s,a)=>s+a.s,0)/A.length,ec=Math.sqrt(A.reduce((s,a)=>s+(a.s-mo)**2,0)/A.length)||1;
for(const a of A){const T=hlW(a.b).map(hlStem);a.s=(a.s-mo)/ec+W.filter(w=>T.some(t=>t===w||w.length>3&&t.startsWith(w))).length}
const vu=new Set();return A.sort((a,b)=>b.s-a.s).filter(a=>!vu.has(a.e.d)&&vu.add(a.e.d)).slice(0,3)}
/* ---- la fenêtre ---- */
function snOuvre(re){if(rzFerme())return;const o=$('#pv'),w=el('div','pvs'),p=el('div','pvsp'),z=el('div');let mort=0;w._close=()=>{mort=1;snFerme();w.remove()};w.onclick=e=>{if(e.target===w)w._close()};
const sd=el('button','pvb g','سد');sd.onclick=()=>w._close();p.append(el('h2',null,'قلب بالمعنى'),z,sd);w.append(p);o.append(w);
const met=(x,t)=>{x.textContent='';pvoBidi(x,t)},dis=(t,c)=>{const x=el('p',c||'pvp');pvoBidi(x,t);z.append(x);return x},vit=()=>!mort&&w.isConnected&&PV.d;
const prend=()=>{z.innerHTML='';const x=dis(SN.st||'كنبدا…'),b=dis('تقدر تسد هاد الصفحة، ولكن خلي Alfred محلول حتى يكمل. إلا تقطع، غادي يكمل من فين وقف.','pvmeta');x.setAttribute('role','status');SN.faire=()=>{if(vit())met(x,SN.st)};
snCharge().then(()=>{if(vit())cherche()},e=>{if(!vit())return;z.innerHTML='';dis(e.sn?e.message:'ما قدرتش نحفظ الموديل. عاود من بعد.');bouton('كمل')})};
const bouton=t=>{const b=el('button','pvb',t);b.onclick=prend;z.append(b)};
const cherche=()=>{z.innerHTML='';dis('كتب شنو وقع ولا كيفاش كنتي حاس، بالكلمات ديالك. Alfred غادي يقترح 3 صفحات.');const f=el('form'),i=el('input'),b=el('button','pvb','قلب'),s=el('p','pvmeta'),r=el('div','snr');i.type='search';i.dir='auto';i.enterKeyHint='search';i.maxLength=200;i.placeholder='بحال: نهار تصالحت مع صاحبي';i.setAttribute('aria-label','شنو كتقلب عليه');s.setAttribute('role','status');f.append(i,b);
const ef=el('button','pvb g','مسح الموديل من التليفون');ef.onclick=()=>pvAsk('نمسحو الموديل (278 ميگا)؟ الصفحات ديالك ما غاديش يتمسو.',()=>{snEfface().then(()=>{w._close();toast('تمسح الموديل')})});z.append(f,s,r,ef);
const dit=t=>{if(vit())met(s,t)};let pr=null;const pages=()=>pr||(pr=snLitPages((n,N)=>dit('كنقرا اليوميات: '+n+' من '+N+'. هادي غير المرة اللولة.')).then(k=>{pr=null;dit('');return k},e=>{pr=null;throw e}));
const rate=e=>{if(vit())dit(e&&e.sn?e.message:navigator.onLine?'الموديل ما بغاش يخدم فهاد التليفون. يمكن الذاكرة عامرة: سد شي تطبيقات وعاود.':'خاص الإنترنت مرة وحدة باش يكمل التركيب.')};
f.onsubmit=async e=>{e.preventDefault();const q=i.value.trim();if(!q||b.disabled)return;i.blur();b.disabled=true;r.innerHTML='';dit('كنقلب…');try{if(!await pages()||!vit())return;dit('كنقلب…');const v=await snVec('task: search result | query: '+q);if(!vit()||!SN.x)return;dit('');const L=snClasse(q,v);
if(!L.length){dit('مازال ما كتبتي حتى صفحة فاليوميات.');return}L.forEach(a=>{const c=el('button','snl'),t=el('b'),x=el('span',null,rzJr()?'صفحة مكتوبة بالحروف السرية':a.b.length>150?a.b.slice(0,150)+'…':a.b);c.type='button';x.dir='auto';pvoBidi(t,a.e.m+' '+jrDate(a.e.d,{weekday:'long',day:'numeric',month:'long',year:'numeric'}));c.append(t,x);c.onclick=()=>{w._close();jrVa(re,a.e.d,-1)};r.append(c)});
r.append(el('p','pvmeta','هادو غير اقتراحات. الموديل ما كيفهمش الدارجة مزيان، وتقدر الصفحة الصحيحة ما تكونش فيهم.'))}catch(e){rate(e)}finally{b.disabled=false}};
pages().catch(rate)};
if(!snPeut()){dis('خاص Chrome يكون جديد باش تخدم هادي. دير ليه mise à jour من Play Store وعاود.');return}
if(SN.job){prend();return}
snPret().then(k=>{if(!vit())return;if(k)return cherche();dis('كتقلب فاليوميات بالمعنى، ماشي غير بالكلمات، وبلا إنترنت. الصفحات ديالك ما كيخرجوش من التليفون.');dis('خاص موديل صغير يتحمل مرة وحدة: 290 ميگا. الأحسن فالويفي.');dis('فالتجربة بالدارجة، الصفحة الصحيحة كانت بين 3 الاقتراحات تقريبا مرة على جوج.','pvmeta');bouton('حمل الموديل')}).catch(()=>{if(vit())dis('التليفون ما خلانيش نحفظ الملفات. واش محلول فالوضع الخاص (navigation privée)؟')})}
/* bouton dans la table du journal */
function snTable(bd,re){if(rzFerme())return;const o=el('div','jrto'),b=el('button',null,'🔎 قلب بالمعنى');b.type='button';b.onclick=()=>snOuvre(re);o.append(b);bd.append(o)}
