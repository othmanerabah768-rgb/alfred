/* Alfred dans l’application Android (version d’essai) : la discussion seulement, et le cloud en LECTURE SEULE.
   Chargé juste avant js/13-demarrage.js. N’existe pas sur le site. AlfredAndroid = Pont.java */
const APP=window.AlfredAndroid;
/* les fichiers viennent de l’application : pas de service worker */
if(navigator.serviceWorker)navigator.serviceWorker.register=()=>Promise.resolve();
/* rien ne part vers le cloud (Fenetre.java refuse aussi ces requêtes, au cas où) */
pvPush1=async()=>{};pvDocsUp=async()=>{};svJour=async()=>{};pvDocCloudDel=()=>{};pvCloudWipe=async()=>{};
/* empreinte : la clé reste dans le téléphone (Android Keystore) et ne sert qu’après l’empreinte */
if(!window.PublicKeyCredential)window.PublicKeyCredential=function(){};
if(!navigator.credentials)Object.defineProperty(navigator,'credentials',{value:{}});
const appAtt={};let appN=0;
const appBio=(m,...a)=>new Promise((ok,ko)=>{const i=++appN;appAtt[i]={ok,ko};APP[m](i,...a)});
function appRep(i,v,e){const w=appAtt[i];delete appAtt[i];if(!w)return;e?w.ko({name:e}):w.ok(v)}
alBioSet=async c=>{await pvPut({nat:1,v:await appBio('chiffrer',c)},'bio')};
alBioCode=async()=>{const r=await pvGet('bio');return r&&r.nat?appBio('dechiffrer',r.v):null};
/* gate : l’empreinte est demandée toute seule quand la fenêtre s’ouvre */
let appBioT=0;
function appOuvert(){clearInterval(appBioT);let n=0;appBioT=setInterval(()=>{if(PV.d||++n>20)return clearInterval(appBioT);const b=[...document.querySelectorAll('#pv.lk .algb button')].find(x=>x.textContent.includes('بالبصمة'));if(b&&!document.hidden){clearInterval(appBioT);b.click()}},150)}
/* bouton retour : true = géré ici, false = fermer la fenêtre */
function appRetour(){const s=document.querySelectorAll('#pv .pvs');if(s.length===1&&s[0].matches('.pvoc:not(.pqc)'))return false;if(!PV.d&&s.length){s[s.length-1].remove();return true}return alBack()}
document.addEventListener('DOMContentLoaded',()=>{const o=$('#pv'),st=el('style',null,'.pvn,.pvfab{display:none!important}.appnote{font-size:.72rem;opacity:.75;padding:4px 12px;text-align:center}');document.head.append(st);
/* clés IA : elles sont sur le serveur, rien à recopier */
const iaPret=()=>{if(sess()&&!iaProv())iaSv(Object.assign(iaCfg(),{srv:1,groqs:1,gems:1}))};iaPret();
const lg=sbLogin;sbLogin=async(...a)=>{await lg(...a);iaPret()};
let code='';const un=alUnlock;alUnlock=async c=>{const r=await un(c);code=r&&r.ok?c:'';return r};
const en=alEnter;alEnter=x=>{en(x);const c=code;code='';if(!iaProv())iaPret();appChat();if(c)pvGet('bio').then(b=>{if(b||!APP.bioPrete()||localStorage.getItem('app-bio'))return;localStorage.setItem('app-bio','1');
alDlg('تحل Alfred بالبصمة من هنا لقدام؟ الكود كيبقى خدام.',[['👆 خدم البصمة','',()=>alBioSet(c).then(()=>toast('البصمة خدامة ✅'),e=>info(alBioErr(e)))],['لا، بلاش','g']])})};
/* la discussion est l’accueil. Une carte peut ouvrir une section ; en revenir ramène à la discussion. */
let chat=0;function appChat(){pvoChat();const h=$('.pvoc .pvoch');if(h&&!$('.appnote')){const n=el('div','appnote','نسخة تجريبية: اللي كتسجل هنا كيبقى هنا، ما كيمشيش لـ Alfred ديالك.');n.dir='rtl';h.after(n)}chat=1}
new MutationObserver(()=>{if(o.classList.contains('lk')){chat=0;/* un coffre vide n’a pas de sens ici */const b=[...o.querySelectorAll('.algb button')].find(x=>x.textContent==='بدا من الصفر');if(b)b.remove();return}
if(!PV.d||PV.lk||!o.querySelector('.pvn')||o.querySelector('.pvs'))return;if(PV.tab!=='h'){chat=0;return}const f=chat;appChat();if(f)APP.cacher()}).observe(o,{childList:true,subtree:true})});
