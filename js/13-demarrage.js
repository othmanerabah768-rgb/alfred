/* Démarrage, écran du code, verrouillage, mises à jour. */
const alLockS=()=>{const v=localStorage.getItem('alf-lock');return v===null?60:+v||0};
const pvIdleReset=()=>{clearTimeout(PV.idle);if(PV.d)PV.idle=setTimeout(()=>alLock(),300000)};
/* sélecteur de fichier, partage, PDF : on laisse 3 minutes */
function pvAway(){PV.grace=Date.now()+180000;pvIdleReset()}
function alLock(anim){if(PV.lk)return PV.lk;const o=$('#pv');bibStop();clearTimeout(PV.t);clearTimeout(PV.idle);clearTimeout(PV.hidT);cxEngineStop();if(PV.url){URL.revokeObjectURL(PV.url);PV.url=null}['place','focus','gv','cxv','cxl','cxm','rr'].forEach(k=>PV[k]=null);PV.tab='h';
PV.lk=(PV.d?pvSave().catch(()=>{}):Promise.resolve()).then(()=>{PV.d=null;PV.key=null;PV.hash=null;PV.lk=null});
const f=()=>{o.classList.remove('cov');alGate(o)};if(anim&&!matchMedia('(prefers-reduced-motion: reduce)').matches)pvDoor(o,'cl',f);else f();return PV.lk}
document.addEventListener('visibilitychange',()=>{const o=$('#pv');if(!PV.d){return}if(document.hidden){pvSave().catch(()=>{});const g=Date.now()<(PV.grace||0),s=g?180:alLockS();PV.hidAt=Date.now();PV.hidS=s;o.classList.add('cov');clearTimeout(PV.hidT);if(!s)alLock();else PV.hidT=setTimeout(()=>{if(document.hidden)alLock()},s*1000)}
else{clearTimeout(PV.hidT);PV.grace=0;o.classList.remove('cov');if(PV.hidAt&&Date.now()-PV.hidAt>=PV.hidS*1000)alLock();else pvIdleReset();PV.hidAt=0}});
async function alClear(){const d=await pvIdb();await new Promise((ok,ko)=>{const t=d.transaction('k','readwrite');t.objectStore('k').clear();t.oncomplete=ok;t.onerror=()=>ko(t.error)});await bibWipe()}
/* ouvre avec le code : ce téléphone, sinon la copie d’Alfred dans le cloud, sinon déménagement depuis OSS */
async function alUnlock(code){if(PV.lk)await PV.lk;const loc=await pvGet();if(loc){if(await pvUnlock0(code)){pvPull(code).then(()=>alOldNews(code)).then(n=>{if(n){toast('📦 زدت ليك '+n+' من الغرفة القديمة');if(PV.rr)PV.rr()}}).catch(()=>{});return {ok:1}}return await pvFromCloud(code)?{ok:1}:null}
if(pvCanCloud()){const c=await pvCloudRow();if(c)return await pvFromCloud(code)?{ok:1}:null}
const m=await alMove(code);return m?{ok:1,moved:m}:null}
async function alState(){if(await pvGet())return 'code';if(await oldGet('r'))return 'old';if(pvCanCloud()){try{if(await pvCloudRow())return 'code';if(await oldRow())return 'old'}catch(_){return 'net'}}return sess()?(navigator.onLine?'new':'net'):'new'}
const alInp=(ph,ac)=>{const i=el('input');i.type='password';i.placeholder=ph;i.setAttribute('aria-label',ph);i.autocomplete=ac;return i};
async function alGate(o){const my=PV.gate=(PV.gate||0)+1;o.innerHTML='';o.className='lk';o.dataset.s='lk';const w=el('div','pvw'),h=new Date().getHours();w.append(alfFace(h<6||h>22?'dodo':'calme','gate'),el('h1',null,'Alfred'));const b=el('div','algb');b.dir='rtl';w.appendChild(b);o.append(alSky(),w);
const st=await alState().catch(()=>'code');if(PV.gate!==my)return;const say=t=>{const p=el('p','pvp alc',t);b.appendChild(p);return p};
const ff=el('form'),c=alInp('الكود ديالك','current-password'),msg=el('div','pvm2'),go=el('button','pvb','دخل');msg.setAttribute('role','alert');
if(st==='net'){say('خاصني الإنترنت باش نلقى حوايجك.');const r=el('button','pvb','عاود');r.onclick=()=>alGate(o);b.appendChild(r);return}
if(st==='new'){say('متشرفين. أنا Alfred، المساعد ديالك.');if(!sess()){say('عندك حساب cloud ديال OSS؟ دخل ليه باش نجيب حوايجك من الغرفة القديمة.');const l=el('button','pvb','☁ دخل للحساب');l.onclick=()=>alLogin(()=>alGate(o));b.appendChild(l)}const n=el('button','pvb g','بدا من الصفر');n.onclick=()=>alCreate(o,b);b.appendChild(n);return}
say(st==='old'?'متشرفين. أنا Alfred. دخل الكود ديال الغرفة القديمة، وأنا نجيب حوايجك كاملين لهنا. الغرفة القديمة ما غاديش تتمس.':alHello()+' الكود، عافاك.');
ff.append(c,msg,go);b.appendChild(ff);
ff.onsubmit=async e=>{e.preventDefault();const v=c.value;if(!v||go.disabled)return;const F=pvFl();if(Date.now()<(F.u||0)){msg.textContent='عاود من هنا '+Math.ceil((F.u-Date.now())/1000)+' ثانية.';return}go.disabled=true;msg.textContent=st==='old'?'كنجيب حوايجك… خلي التطبيق محلول.':'';let r=null,er='';try{r=await alUnlock(v)}catch(x){er=x&&x.message||'ماقدرتش نوصل للـ cloud. شوف الإنترنت.'}go.disabled=false;
if(r){pvFlSet({});alEnter(o);if(r.moved)alMovedList();return}if(er){msg.textContent=er;return}F.n=(F.n||0)+1;if(F.n>=5)F.u=Date.now()+30000*Math.pow(2,Math.min(F.n-5,8));pvFlSet(F);msg.textContent='ماشي هو هادا الكود.';c.value='';c.focus()};
if(st==='code'){const bio=alBioOk()&&await pvGet('bio');if(PV.gate!==my)return;if(!bio){setTimeout(()=>c.focus(),150);return}
const bb=el('button','pvb','👆 دخل بالبصمة');bb.type='button';go.classList.add('g');b.insertBefore(bb,ff);bb.onclick=async()=>{if(bb.disabled)return;bb.disabled=true;msg.textContent='';let v=null;try{v=await alBioCode()}catch(e){msg.textContent=alBioErr(e);bb.disabled=false;return}
let r=null;try{r=v&&await alUnlock(v)}catch(_){}if(r){pvFlSet({});alEnter(o);return}await pvDel('bio');bb.remove();go.classList.remove('g');msg.textContent='الكود تبدل. دخل الكود الجديد، ومن بعد عاود شعل البصمة من Réglages.'}}}
function alCreate(o,b){b.innerHTML='';const p=(t,c)=>b.appendChild(el('p','pvp alc '+(c||''),t));p('اختار كود (6 ديال الحروف ولا كثر). هو اللي كيشفر كلشي.');const f=el('form'),a=alInp('الكود','new-password'),k=alInp('عاود الكود','new-password'),m=el('div','pvm2'),g=el('button','pvb','بدا');f.append(a,k);b.appendChild(f);f.append(el('p','pvp w','⚠️ إلا نسيتي الكود، حتى واحد ما يقدر يرجع ليك البيانات. كتبو فبلاصة آمنة.'),m,g);
f.onsubmit=async e=>{e.preventDefault();if(a.value.length<6){m.textContent='قصير: 6 ديال الحروف على الأقل.';return}if(a.value!==k.value){m.textContent='الكودات ماشي بحال بحال.';return}g.disabled=true;try{await pvCreate(a.value,true);alEnter(o)}catch(x){m.textContent='مشكل: '+(x&&x.message||x);g.disabled=false}};a.focus()}
function alEnter(o){PV.tab='h';pvMain(o);bibArrive();pvIdleReset();if(!matchMedia('(prefers-reduced-motion: reduce)').matches)pvDoor(o,'op');try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(_){}}
/* barre en haut de l’écran, une fois par ouverture : nouvelle version prête, ou session cloud perdue (dans la discussion, le bouton est déjà sous le message) */
function alBarre(t,lab,f){const o=$('.almaj');if(o)o.remove();const w=el('div','almaj'),b=el('button','pvb',lab),x=el('button','pvi','✕');w.dir='rtl';x.setAttribute('aria-label','سد');b.onclick=()=>{w.remove();f()};x.onclick=()=>w.remove();w.append(el('span',null,t),b,x);document.body.appendChild(w)}
function alNeuf(){if(alNeuf.vu)return;alNeuf.vu=1;alBarre('كاينة نسخة جديدة ديال Alfred','حدث دابا',()=>location.reload())}
function alPerdu(){if(!PV.d||$('.pvoc')||$('.almaj'))return;alBarre('الحساب ديال cloud تسد، و Alfred ما يقدرش يجاوب','دخل',()=>alLogin(()=>{if(PV.rr)PV.rr()}))}
(function(){const o=$('#pv');['pointerdown','keydown','input'].forEach(e=>o.addEventListener(e,pvIdleReset,{passive:true}));alGate(o);
/* nouvelle version : prise en compte à l’écran du code, jamais pendant l’utilisation */
if('serviceWorker' in navigator){const had=!!navigator.serviceWorker.controller;navigator.serviceWorker.register('sw.js').then(r=>{setInterval(()=>r.update().catch(()=>{}),36e5)}).catch(()=>{});navigator.serviceWorker.addEventListener('controllerchange',()=>{if(!had)return;const t=()=>{const i=$('#pv.lk input');if(!PV.d&&!PV.lk&&!(i&&i.value))location.reload();else{alNeuf();setTimeout(t,5000)}};t()})}})();
