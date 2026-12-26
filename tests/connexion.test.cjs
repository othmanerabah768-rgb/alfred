// Serveur injoignable : dire où ça coupe, réessayer tout seul, ne jamais bloquer 10 minutes sur une coupure passagère.
const {chromium,assert,phone,A,shot}=require('./outils.cjs');
(async()=>{const br=await chromium.launch(),p=await phone(br,{});p.setDefaultTimeout(30000);let N=0,ko=()=>false;const M={ia:0,sup:0,site:0,autre:0};
const cors={'access-control-allow-origin':'*','access-control-allow-headers':'*'};
await p.context().route(/supabase\.co\/(functions|auth)/,r=>{const u=r.request().url(),ia=/functions/.test(u);if(r.request().method()==='OPTIONS')return r.fulfill({status:200,headers:cors,body:''});if(ia){N++;if(ko())return r.abort();return r.fulfill({headers:cors,json:{choices:[{message:{content:'- REPONSE【1†L1】'}}]}})}
 if(M.sup)return r.abort();return r.fulfill({headers:cors,json:{}})});
await p.context().route(/manifest\.webmanifest\?h=/,r=>M.site?r.abort():r.continue());
await p.context().route(/ddragon\.leagueoflegends\.com\/api\/versions/,r=>M.autre?r.abort():r.fulfill({headers:cors,json:['1']}));
await p.addInitScript(()=>localStorage.setItem('oss-ia',JSON.stringify({p:'groq',srv:1,groqs:1})));
await p.goto(A);await p.waitForSelector('.algb .pvb.g, #pv form input');await p.evaluate(async()=>{const s=sess()||{};localStorage.setItem('oss-sess',JSON.stringify(Object.assign(s,{at:s.at||'x',rt:'r',exp:Date.brut()+1e9})));await pvCreate('code-net-12',true);PV.d.gm={L:[{k:'elden ring',n:'Elden Ring',no:'',kind:'',d:today(),st:'done'}],c:{},fav:{},qa:{}};GW_ENCORE=1000;alEnter(document.getElementById('pv'));PV.go('g')});
const go=()=>p.evaluate(()=>{pvgD().c={};PV.gf={};iaSrv.ko=0;PV.gv={k:'elden ring'};PV.rr()}),err=async()=>{await p.waitForSelector('.pvgr .pvc_out');return p.textContent('.pvgr .pvc_out')},ok=()=>p.waitForFunction(()=>/REPONSE/.test((document.querySelector('.pvgr')||{textContent:''}).textContent));
// deux coupures puis ça passe : rien de visible
N=0;ko=()=>N<=2;await go();await ok();assert(N===3,'coupure courte : réessayé sans rien dire');
// longue coupure : message juste, puis reprise toute seule
N=0;M.sup=1;ko=()=>N<=4;await go();let e=await err();assert(/الأنترنت خدامة/.test(e)&&/supabase\.co/.test(e)&&/g1 s0 a0/.test(e)&&/TypeError/.test(e),'Internet marche, pas le serveur : '+e);await shot(p,'80-net');await ok();assert(true,'reprise toute seule, sans toucher');
N=0;M.sup=0;ko=()=>N<=4;await go();e=await err();assert(/خدمة IA/.test(e)&&/s1 a1/.test(e),'serveur joignable, pas l’IA : '+e);await ok();
N=0;M.sup=M.site=M.autre=1;ko=()=>N<=4;await go();e=await err();assert(/ما كتوصلش للتطبيق/.test(e)&&/g0/.test(e),'rien ne passe : '+e);await ok();
M.autre=0;N=0;ko=()=>N<=4;await go();e=await err();assert(/DNS privé/.test(e)&&/g0 s0 a0 w1/.test(e),'un autre site répond, pas les nôtres : '+e);await ok();
// après abandon, rouvrir la page réessaie tout de suite
M.site=M.sup=0;ko=()=>true;await go();await p.waitForFunction(()=>document.querySelector('.pvgr .pvc_out')&&!/بوحدي/.test(document.querySelector('.pvgr').textContent));ko=()=>false;await p.evaluate(()=>PV.rr());await ok();assert(true,'page rouverte : nouvel essai immédiat');
// discussion : coupure pendant une confidence → pas de vieux messages, et un bouton pour repartir (phrases inventées)
await p.evaluate(()=>{const D=Date.now();pvoOz().h=[{r:'u',t:'المشكل ديال الدراجة عيا ليا راسي',d:D-9e6,hq:0},{r:'a',t:'نصلحوها.',d:D-8e6}];iaSrv.ko=0;PV.gv=null});await p.click('.alnav');ko=()=>true;M.sup=1;
const ask=async q=>{await p.evaluate(()=>{iaSrv.ko=0;iaSrv.er=null});await p.fill('.pvoc textarea',q);await p.click('.pvoc .pvoin .pvb');await p.waitForFunction(()=>!AL_JOB);return p.evaluate(()=>PV.d.oz.h[PV.d.oz.h.length-1])};
let m=await ask('دابا المشكل ديال الدراجة باقي وما عرفتش كيفاش ندير معاه وعييت بزاف');assert(m.cp&&/supabase/.test(m.t)&&!/قلتي ليا/.test(m.t),'confidence : pas de vieux messages');await shot(p,'81-chat');
M.sup=0;ko=()=>false;await p.click('.pvoc button:has-text("عاود جاوبني")');await p.waitForFunction(()=>!AL_JOB&&/REPONSE/.test(PV.d.oz.h[PV.d.oz.h.length-1].t));assert(await p.evaluate(()=>PV.d.oz.h.filter(x=>x.r==='u').length===2&&!PV.d.oz.h.some(x=>x.cp)),'bouton : la même question repart, une seule fois');
ko=()=>true;m=await ask('واش عاقل على الدراجة؟');assert(/قلتي ليا/.test(m.t),'vraie recherche : la mémoire du téléphone répond encore');
const T=await p.evaluate(()=>({oui:['واش عاقل على طنجة','شنو قلت ليك على الدراجة؟','فين حطيت الباسبور؟','شكون سلفني؟','وقتاش الموعد ديال الطبيب'].filter(x=>!hlCherche(x)),non:['كيفاش ندير معا صاحبي حيت تخاصمنا البارح','عييت من الخدمة وما بقيت باغي والو','شنو ندير دابا مع هاد المشكل؟','بغيت نتبدل ولكن ماقديتش نبدا'].filter(hlCherche)}));assert(!T.oui.length&&!T.non.length,'recherche ou confidence '+JSON.stringify(T));
assert(!p.errs.length,'aucune erreur de page');await br.close()})().catch(e=>{console.log('ERR',e);process.exit(1)});
