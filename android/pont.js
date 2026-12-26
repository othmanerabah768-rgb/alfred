/* Alfred dans l’application Android. Chargé par index.html, avant js/13-demarrage.js, seulement si AlfredAndroid (Pont.java) existe : le site n’en voit rien.
   Une seule page pour deux fenêtres : « plein » (l’icône, Alfred entier) et « bulle » (petite fenêtre au-dessus d’une autre application, la discussion d’abord). */
const APP=window.AlfredAndroid;
/* empreinte : la clé reste dans le téléphone (Android Keystore) et ne sert qu’après l’empreinte */
if(!window.PublicKeyCredential)window.PublicKeyCredential=function(){};
if(!navigator.credentials)Object.defineProperty(navigator,'credentials',{value:{}});
const appAtt={};let appN=0;
const appBio=(m,...a)=>new Promise((ok,ko)=>{const i=++appN;appAtt[i]={ok,ko};APP[m](i,...a)});
function appRep(i,v,e){const w=appAtt[i];delete appAtt[i];if(!w)return;e?w.ko({name:e}):w.ok(v)}
alBioSet=async c=>{await pvPut({nat:1,v:await appBio('chiffrer',c)},'bio')};
alBioCode=async()=>{const r=await pvGet('bio');return r&&r.nat?appBio('dechiffrer',r.v):null};
/* fichiers : une page dans une application ne sait ni partager, ni télécharger, ni ouvrir un PDF ; le téléphone le fait */
const appB64=b=>new Promise((ok,ko)=>{const f=new FileReader();f.onload=()=>ok(String(f.result).split(',')[1]||'');f.onerror=()=>ko(f.error);f.readAsDataURL(b)});
async function appFichier(quoi,b,nom,titre,texte){if(!APP.fichier(quoi,nom||'fichier',b?b.type||'application/octet-stream':'text/plain',b?await appB64(b):'',titre||'',texte||''))throw new Error('fichier')}
navigator.canShare=d=>!!d&&(!d.files||d.files.length===1);
navigator.share=async d=>{const f=(d.files||[])[0];await appFichier('partager',f,f&&f.name,d.title,[d.text,d.url].filter(Boolean).join('\n'))};
const appLien=(quoi,u,nom)=>fetch(u).then(r=>r.blob()).then(b=>appFichier(quoi,b,nom)).then(()=>{if(quoi==='garder')toast('تسجل فـ Téléchargements ✅')},()=>info('ما قدرتش نحل هاد الملف.'));
const appOpen=window.open;window.open=function(u,...a){if(/^blob:/.test(u)){appLien('voir',u,'document');return null}return appOpen.call(window,u,...a)};
document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a[download]');if(a&&/^blob:/.test(a.href)){e.preventDefault();appLien('garder',a.href,a.download)}},true);
/* gate : l’empreinte est demandée toute seule quand une fenêtre s’ouvre */
let appBioT=0;
function appOuvert(){clearInterval(appBioT);let n=0;appBioT=setInterval(()=>{if(PV.d||++n>20)return clearInterval(appBioT);const b=[...document.querySelectorAll('#pv.lk .algb button')].find(x=>x.textContent.includes('بالبصمة'));if(b&&!document.hidden){clearInterval(appBioT);b.click()}},150)}
/* fenêtre de la bulle : fond = ce qui était ouvert dessous (un formulaire commencé reste là) ; sec = une carte a ouvert une section */
let appM=APP.mode(),appChatW=null,appFond=0,appSec=0;
const appPvs=()=>document.querySelectorAll('#pv .pvs'),appDisc=()=>document.querySelector('#pv .pvoc:not(.pqc)');
function appChat(){if(!PV.d)return;appSec=0;if(!appDisc())pvoChat();appChatW=appDisc();appFond=appPvs().length-1}
function appMode(m){const av=appM;appM=m;if(PV.d){if(m==='bulle')appChat();else if(av==='bulle'){const w=appChatW;appChatW=null;if(w&&w.isConnected)w._close()}}appOuvert()}
/* bouton retour : true = géré ici, false = quitter la fenêtre */
function appRetour(){const S=appPvs();if(!PV.d){if(S.length){S[S.length-1].remove();return true}return false}
if(appM!=='bulle')return alBack();if(S[S.length-1]===appChatW&&appChatW)return false;if(S.length>appFond+(appChatW?1:0))return alBack();if(!appChatW){appChat();return true}return false}
document.addEventListener('DOMContentLoaded',()=>{const o=$('#pv');
/* clés IA : elles sont sur le serveur, rien à recopier */
const iaPret=()=>{if(sess()&&!iaProv())iaSv(Object.assign(iaCfg(),{srv:1,groqs:1,gems:1}))};iaPret();
const lg=sbLogin;sbLogin=async(...a)=>{await lg(...a);iaPret()};
/* la version d’essai (0.1) n’envoyait rien : son coffre est mis de côté (« avant », js/29) et Alfred repart de la copie du cloud. Rien ne part tant que ce n’est pas fait. */
const FINI='app-fini',fini=()=>localStorage.getItem(FINI)==='1',ok=()=>localStorage.setItem(FINI,'1'),pu=pvPush1,du=pvDocsUp;pvPush1=async()=>{if(fini())return pu()};pvDocsUp=async()=>{if(fini())return du()};
let code='';const un=alUnlock;alUnlock=async c=>{if(!fini()){if(!await pvGet())ok();else{
if(!sess()){alLogin(()=>alGate(o));throw new Error('دخل للحساب ديالك مرة وحدة باش نكملو.')}
let q;try{q=await pvCloudRow()}catch(_){throw new Error('أول مرة خاصها الإنترنت باش نجيب حوايجك. شوف الكونيكسيون ولا WARP وعاود.')}
if(q){/* l’essai est toujours mis de côté, même s’il se croit déjà envoyé */const y=await pvSyGet();await pvSySet({lv:Math.max(y.lv||0,(y.pv||0)+1)});if(!await pvFromCloud(c))return null;ok();code=c;return {ok:1}}ok()}}
const r=await un(c);code=r&&r.ok?c:'';return r};
const en=alEnter;alEnter=x=>{en(x);const c=code;code='';iaPret();appChatW=null;const go=PV.go;PV.go=k=>{if(appM==='bulle')appSec=1;go(k)};if(appM==='bulle')appChat();
if(c)pvGet('bio').then(b=>{if(b||!APP.bioPrete()||localStorage.getItem('app-bio'))return;localStorage.setItem('app-bio','1');
alDlg('تحل Alfred بالبصمة من هنا لقدام؟ الكود كيبقى خدام.',[['👆 خدم البصمة','',()=>alBioSet(c).then(()=>toast('البصمة خدامة ✅'),e=>info(alBioErr(e)))],['لا، بلاش','g']])})};
/* réglages : la bulle */
const st=alSet;alSet=(bd,re)=>{const c=el('div','pvcard'),n=el('div','pvmeta','ورك على الدائرة فوق أي تطبيق باش تهضر معايا بلا ما تخرج منو.'),b=el('button','pvb g',APP.bulle()?'الدائرة خدامة · بدل':'خدم الدائرة');n.dir='rtl';b.onclick=()=>APP.regler();c.append(el('div','pvl','🎩 الدائرة'),n,b);bd.append(c);return st(bd,re)};
/* discussion fermée dans la bulle : par une carte = la section s’ouvre ; sinon la fenêtre se cache */
new MutationObserver(()=>{if(!PV.d||PV.lk){appChatW=null;return}if(!appChatW||appChatW.isConnected)return;appChatW=null;if(appM==='bulle'&&!appSec&&appPvs().length<=appFond)APP.cacher()}).observe(o,{childList:true,subtree:true})});
