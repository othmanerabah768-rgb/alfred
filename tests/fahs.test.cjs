// Alfred se vérifie, et remplace tout seul un modèle retiré.
const {chromium,assert,phone,A,shot}=require('./outils.cjs');
(async()=>{const br=await chromium.launch(),p=await phone(br,{jarida:()=>({v:1,at:new Date(Date.now()-M.age*36e5).toISOString(),une:N(1),s:[{k:'mo',a:[N(2)]}]})});p.setDefaultTimeout(30000);
const N=i=>({t:'خبر '+i,l:'https://a.example/'+i,r:'mo',i:['a'+i]}),M={age:2,mort:[],plein:[],cle:1,liste:1,srv:1,autre:1,site:1,cherche:1,occupe:[]},V=[];
const cors={'access-control-allow-origin':'*','access-control-allow-headers':'*'},LG=['gemini-3.8-flash','gemini-3.9-flash','gemini-3.6-flash','gemini-3.5-flash-lite','gemini-3.1-flash-lite','gemini-4-pro','gemini-3.9-flash-image','gemini-2.5-flash','gemini-4-flash-tts'],LQ=[['whisper-large-v3',9],['openai/gpt-oss-120b',1],['openai/gpt-oss-20b',1],['qwen/qwen3.8-27b',2],['qwen/qwen4-30b',5],['openai/gpt-oss-safeguard-20b',8],['acme/neuf',7]];
const J=(r,s,j)=>r.fulfill({status:s,headers:cors,json:j}),opt=r=>r.request().method()==='OPTIONS'&&(r.fulfill({status:200,headers:cors,body:''}),1);
await p.context().route(/generativelanguage\.googleapis/,r=>{if(opt(r))return;const u=r.request().url();if(!M.cle)return J(r,403,{error:{message:'bad key'}});if(/pageSize/.test(u)){V.push('liste');return M.liste?J(r,200,{models:LG.map(n=>({name:'models/'+n,supportedGenerationMethods:['generateContent']}))}):J(r,500,{})}
 const m=u.match(/models\/([^:]+):/)[1];V.push(m);if(M.mort.includes(m))return J(r,404,{error:{message:'This model '+m+' is no longer available.'}});if(M.occupe.includes(m))return J(r,503,{});return J(r,200,{candidates:[{content:{parts:[{text:'ok '+m}]}}]})});
await p.context().route(/api\.groq\.com/,r=>{if(opt(r))return;if(!M.cle)return J(r,401,{error:{message:'bad key'}});if(/\/models$/.test(r.request().url()))return J(r,200,{data:LQ.map(([id,created])=>({id,created,active:true}))});
 const b=JSON.parse(r.request().postData()),m=b.model,s=!!b.tools,img=/"type":"image_url"/.test(JSON.stringify(b.messages));V.push(m+(s?'+web':'')+(img?'+img':''));
 if(M.mort.includes(m))return J(r,400,{error:{message:'The model `'+m+'` has been decommissioned'}});if(M.plein.includes(m))return J(r,429,{error:{message:'Rate limit reached: tokens per day (TPD). Please try again in 3h0m0s'}});
 if(s&&!/gpt-oss-\d/.test(m)||img&&!/qwen/.test(m)||b.reasoning_effort==='none'&&!/^qwen/.test(m)||b.reasoning_effort&&m==='acme/neuf')return J(r,400,{error:{message:'unsupported'}});
 return J(r,200,{choices:[{message:{content:s?(M.cherche?'patch【1†L1】':'patch'):'ok '+m}}]})});
await p.context().route(/supabase\.co\/auth\/v1\/(health|settings)/,r=>opt(r)||(M.srv?J(r,200,{}):r.abort()));
await p.context().route(/ddragon\.leagueoflegends\.com\/api\/versions/,r=>M.autre?J(r,200,['1']):r.abort());
await p.context().route(/manifest\.webmanifest\?h=/,r=>M.site?r.continue():r.abort());
await p.addInitScript(()=>{if(!localStorage.getItem('fz'))localStorage.setItem('oss-ia',JSON.stringify({p:'gem',gemk:'k',groqk:'g'}))});
await p.goto(A);await p.waitForSelector('#pv button, #pv form input');await p.evaluate(async()=>{await pvCreate('code-fahs-1',true);alEnter(document.getElementById('pv'));await pvPush();PV.go('s')});
const net=()=>p.evaluate(()=>{['alf-ia-rm','oss-ia-ex'].forEach(k=>localStorage.removeItem(k));[IA_LI,IA_KO].forEach(o=>Object.keys(o).forEach(k=>delete o[k]))});
const tout=()=>p.evaluate(async()=>(await fzTout(()=>{},()=>{})).R);
// 1. tout marche : par le vrai bouton
await p.click('button:has-text("فحص كلشي")');await p.waitForFunction(()=>/كلشي خدام\./.test(document.querySelector('.pvsp [role=status]').textContent));
assert(await p.evaluate(()=>[...document.querySelectorAll('.fzl em')].every(e=>e.textContent==='✅')),'tout marche : six coches');await shot(p,'fahs-1');
// 2. modèles retirés : Gemini Flash (encore dans la liste, comme chez Google) et Qwen
await net();M.mort=['gemini-3.8-flash','qwen/qwen3.8-27b'];V.length=0;await p.click('button:has-text("عاود الفحص")');await p.waitForFunction(()=>/خدام\.|طايح|شوف:/.test(document.querySelector('.pvsp [role=status]').textContent)&&!document.querySelector('.fzl').textContent.includes('كنجرب'));
let t=await p.textContent('.fzl');assert(/gemini-3\.8-flash.*تحيد.*gemini-3\.9-flash/s.test(t)&&/qwen3\.8-27b.*تحيد.*qwen4-30b/s.test(t),'modèle retiré : remplacé et dit');assert(!V.some(m=>/pro|image|tts|2\.5|whisper|safeguard/.test(m)),'jamais un modèle payant, audio, image ou trop vieux');await shot(p,'fahs-2');
await p.click('.pvsp button:has-text("سد")');
// 3. ensuite, tout le reste d’Alfred utilise le remplaçant directement
V.length=0;t=await p.evaluate(async()=>[await iaCall('gem','k',PVO_GM,'s','u'),await tvModele('s','u'),await hdAsk('s',[{r:'u',t:'salam'}])]);assert(t[0]==='ok gemini-3.9-flash'&&t[1]===t[0]&&!V.includes('gemini-3.8-flash')&&!V.includes('liste'),'gardé : plus d’appel perdu '+V);
// 4. chaque capacité a son remplaçant : image et recherche
await net();M.mort=['qwen/qwen3.8-27b','openai/gpt-oss-120b'];const ap=(m,x)=>p.evaluate(async([m,x])=>{const r=await iaUp('groq','/chat/completions',{method:'POST',_seul:1,body:JSON.stringify(iaBody(Object.assign({messages:[{role:'user',content:x==='img'?[{type:'image_url',image_url:{url:'data:,'}}]:'x'}]},x==='web'?{tools:[{type:'browser_search'}],reasoning_effort:'low'}:{}),m))},'g');return r.status+' '+JSON.stringify(iaRm())},[m,x]);
t=await ap('qwen/qwen3.8-27b','img');assert(/^200/.test(t)&&/27b:v":\{"to":"qwen\/qwen4-30b/.test(t),'image : '+t);t=await ap('openai/gpt-oss-120b','web');assert(/^200/.test(t)&&/120b:s":\{"to":"openai\/gpt-oss-20b/.test(t),'recherche : '+t);
// plus aucun Qwen ni GPT-OSS : modèle inconnu, sans réglage de réflexion
await net();M.mort=LQ.map(x=>x[0]).filter(x=>x!=='acme/neuf');t=await ap('openai/gpt-oss-20b','');assert(/^200/.test(t)&&/acme\/neuf/.test(t),'famille disparue : '+t);
// 5. le remplaçant est retiré à son tour ; liste indisponible ; rien ne convient
await net();M.mort=['gemini-3.8-flash'];const gem=()=>p.evaluate(()=>iaCall('gem','k',PVO_GM,'s','u').catch(e=>'KO '+e.status));await gem();M.mort.push('gemini-3.9-flash');t=await gem();assert(t==='ok gemini-3.6-flash','remplaçant retiré : '+t);
await net();M.liste=0;t=await gem();assert(t==='ok gemini-3.6-flash','sans liste : modèles connus : '+t);M.liste=1;
await net();M.mort=[...LG,'gemini-flash-latest','gemini-flash-lite-latest'];t=await gem();V.length=0;const t2=await gem();assert(/^KO 404/.test(t)&&/^KO 404/.test(t2)&&!V.includes('liste'),'rien ne convient : erreur claire, sans tout réessayer');
// un candidat seulement saturé n’est pas adopté, et sera réessayé
await net();M.mort=['gemini-3.8-flash'];M.occupe=['gemini-3.9-flash'];t=await gem();assert(t==='ok gemini-3.6-flash','saturé : suivant : '+t);M.occupe=[];
// une simple surcharge ne remplace rien
await net();M.mort=[];M.occupe=['gemini-3.8-flash'];await gem();assert(await p.evaluate(()=>!Object.keys(iaRm()).length),'surcharge : pas de remplacement');M.occupe=[];
// après 7 jours, l’ancien nom est réessayé
await p.evaluate(()=>localStorage.setItem('alf-ia-rm',JSON.stringify({'gem:gemini-3.8-flash:':{to:'gemini-3.9-flash',t:Date.now()-8*864e5}})));t=await gem();assert(t==='ok gemini-3.8-flash','ancien modèle réessayé après 7 jours');
// 6. pannes dites justement
await net();M.plein=['openai/gpt-oss-120b','openai/gpt-oss-20b'];let R=await tout();assert(R.groq.e==='moy'&&/الكوطا/.test(R.groq.t)&&R.web.e==='ko'&&/سالا اليوم/.test(R.web.t),'quota du jour : '+R.web.t);M.plein=[];
await net();M.cherche=0;R=await tout();assert(R.web.e==='ko'&&/بلا ما يقلب/.test(R.web.t)&&R.groq.e==='ok','réponse sans recherche');M.cherche=1;
await net();M.cle=0;R=await tout();assert(R.gem.e==='ko'&&/المفتاح/.test(R.gem.t)&&/المفتاح/.test(R.groq.t)&&R.gem.b,'clé refusée');M.cle=1;
await net();M.age=15;R=await tout();assert(R.jarida.e==='moy'&&/15/.test(R.jarida.t),'جريدة en retard : '+R.jarida.t);M.age=2;
M.srv=0;R=await tout();assert(R.compte.e==='ko'&&/WARP/.test(R.compte.t)&&R.site.e==='ok'&&R.gem.e==='ok','serveur coupé, le reste marche');M.site=0;R=await tout();assert(R.site.e==='ko'&&/WARP/.test(R.site.t),'site et serveur coupés : WARP');M.autre=0;R=await tout();assert(R.site.e==='ko'&&/ما كاينش الإنترنت/.test(R.site.t)&&['compte','gem','groq','web'].every(k=>R[k].e==='non'),'pas d’Internet : une seule cause');
await p.evaluate(()=>fzPage(()=>{}));await p.waitForFunction(()=>/طايح/.test(document.querySelector('.pvsp [role=status]').textContent));await shot(p,'fahs-3');await p.click('.pvsp button:has-text("سد")');M.srv=M.site=M.autre=1;
await p.evaluate(()=>localStorage.removeItem('oss-sess'));R=await tout();assert(R.compte.e==='ko'&&R.compte.b&&/دخل/.test(R.compte.b[0]),'déconnecté : bouton pour entrer');
assert(!p.errs.length,'aucune erreur de page');await br.close()})().catch(e=>{console.log('ERR',e);process.exit(1)});
