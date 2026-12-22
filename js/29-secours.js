/* Secours : code oublié, copies des jours passés, vérification de la copie du cloud.
   Code de secours (rk) : 100 bits tirés au hasard ; il chiffre le code d’Alfred, et ce petit paquet accompagne la copie chiffrée (téléphone, cloud, fichier). Le serveur ne peut pas l’ouvrir. PV.d.rk garde aussi le code de secours, lisible seulement une fois Alfred ouvert.
   Copies : Storage photos/<uid>/alf/sv-AAAA-MM-JJ, une par jour d’utilisation (10 dernières, puis la première de chaque mois pendant un an).
   « avant » (téléphone seulement) : ce que contenait Alfred juste avant un remplacement. */
const RK_A='0123456789ABCDEFGHJKMNPQRSTVWXYZ';
const rkNew=()=>[...alRnd(20)].map((b,i)=>(i&&i%4===0?'-':'')+RK_A[b&31]).join('');
const rkNorm=s=>String(s||'').toUpperCase().replace(/O/g,'0').replace(/[IL]/g,'1').replace(/[^0-9A-Z]/g,'');
const rkKey=async r=>{const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(rkNorm(r)),'HKDF',false,['deriveKey']);return crypto.subtle.deriveKey({name:'HKDF',hash:'SHA-256',salt:new Uint8Array(32),info:new TextEncoder().encode('alfred-secours')},k,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])};
async function rkWrap(r,code,at){const iv=alRnd(12),ct=await crypto.subtle.encrypt({name:'AES-GCM',iv},await rkKey(r),new TextEncoder().encode(code));return {r,iv:pvB64(iv),ct:pvB64(ct),at:at||Date.now()}}
/* code de secours -> code d’Alfred de cette copie, ou null */
async function rkOpen(rec,r){if(!rec||!rec.rk||rkNorm(r).length!==20)return null;try{return new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:pvUnB(rec.rk.iv)},await rkKey(r),pvUnB(rec.rk.ct)))}catch(_){return null}}
const rkOk=async code=>{await pvSave();const l=await pvGet();try{await pvDec(await pvKeyOf(code,l.salt),l);return true}catch(_){return false}};
const svP=(p,t,c)=>{const e=el('p','pvp '+(c||''),t);e.dir='rtl';e.style.whiteSpace='pre-line';p.appendChild(e);return e};
function rkVoir(re){const r=PV.d.rk.r;pvPanel('🛟 كود الإنقاذ',p=>{const c=el('div','rkc',r);c.dir='ltr';p.appendChild(c);
svP(p,'كتبو فورقة وخبيه فبلاصة آمنة برا هاد التيليفون. إلا نسيتي الكود ديالك، هو اللي كيرجعو ليك.');svP(p,'⚠️ اللي عندو هاد الكود والحساب ديالك يقدر يحل Alfred. ما تعطيه لحد.');
const b=el('button','pvb','📋 نسخ');b.onclick=()=>navigator.clipboard.writeText(r).then(()=>toast('تنسخ ✅'),()=>info(r));p.appendChild(b)});if(re)re()}
const rkFaire=re=>pvSheet('🛟 كود الإنقاذ',p=>{svP(p,'دخل الكود ديالك باش نتأكد منو، ونعطيك كود الإنقاذ.');const i=pvIn(p,'الكود ديالك','','','password');return ()=>i.value},v=>{(async()=>{if(!await rkOk(v)){info('ماشي هو هادا الكود.');return}PV.d.rk=await rkWrap(rkNew(),v);await pvSave();rkVoir(re)})().catch(e=>info('Erreur : '+(e&&e.message||e)))});
function rkCard(card,note,B,re){const c=card('🛟 SI VOUS OUBLIEZ LE CODE'),k=PV.d.rk;note(c,k?'Code de secours prêt. Il redonne votre code sur ce téléphone ou sur un nouveau.':'Aujourd’hui, sans le code, personne ne peut rouvrir vos données. Un code de secours, écrit sur papier, permet de le retrouver.');
if(k){B(c,'👁 Voir mon code de secours',()=>rkVoir());B(c,'🔄 En faire un autre (l’ancien ne marchera plus)',()=>rkFaire(re))}else B(c,'🛟 Créer mon code de secours',()=>rkFaire(re),' ');
if(alBioOk())pvGet('bio').then(b=>{if(b&&c.isConnected)B(c,'👆 Voir mon code avec l’empreinte',()=>{pvAway();alBioCode().then(async v=>{if(v)info(await rkOk(v)?'الكود ديالك هو: '+v:'هادا كود قديم، تبدل من بعد.')},e=>info(alBioErr(e)))})})}
/* écran du code */
function rkOubli(o){const b=el('button','pvb g rko','نسيتي الكود؟');b.type='button';b.onclick=()=>pvSheet('نسيتي الكود؟',p=>{svP(p,'إلا شاعلة البصمة، دخل بيها، وغادي تلقى الكود فـ Réglages.\nإلا لا، كتب كود الإنقاذ (20 حرف).');const i=pvIn(p,'كود الإنقاذ','','XXXX-XXXX-XXXX-XXXX-XXXX');i.dir='ltr';i.autocapitalize='characters';i.autocomplete='off';return ()=>i.value},v=>{(async()=>{
const L=[await pvGet()];let net=false;if(pvCanCloud())try{const c=await pvCloudRow(true);if(c)L.push(pvRecIn(c.data))}catch(_){net=true}
for(const r of L){const code=await rkOpen(r,v);if(!code||!await alUnlock(code))continue;pvFlSet({});alEnter(o);info('الكود ديالك هو: '+code+'\nتقدر تبدلو من Réglages.');return}
info(L.some(r=>r&&r.rk)?'ماشي هو هادا كود الإنقاذ. شوف الحروف مزيان وعاود.':net?'ماقدرتش نوصل للـ cloud. شوف الإنترنت وعاود.':'ما كاينش كود الإنقاذ فهاد النسخة. بلا الكود ولا البصمة، حتى واحد ما يقدر يحلها.')})().catch(()=>info('ماقدرتش نوصل للـ cloud. شوف الإنترنت وعاود.'))});return b}
/* ---- copies ---- */
async function svAvant(rec,nv){if(!rec||!rec.enc)return;const L=(await pvGet('avant'))||[];L.unshift({at:Date.now(),nv:nv?1:0,rec});let n=0;await pvPut(L.filter(x=>x.nv||++n<=3).slice(0,8),'avant')}
async function svJour(){const t=today(),y=await pvSyGet();if(y.sd===t)return;const r=await pvGet();if(!r||!r.enc)return;const q=await pvStor('POST',await pvDocPath('sv-'+t),new Blob([JSON.stringify(pvRecOut(r))]),'application/octet-stream');
if(!q.ok&&q.status!==409&&!/Duplicate|already exists/i.test(await q.text().catch(()=>'')))return;await pvSySet({sd:t});
const N=(await pvCloudList('sv-')).map(x=>x.name).sort().reverse(),mois={};N.slice(10).forEach(n=>mois[n.slice(3,10)]=n);const ok=new Set(Object.values(mois).sort().reverse().slice(0,12));
for(const n of N.slice(10))if(!ok.has(n))await pvStor('DELETE',await pvDocPath(n))}
async function svCloud(n){const r=await pvStor('GET','authenticated/'+await pvDocPath(n));if(!r.ok)throw new Error('ماقدرتش نجيب هاد النسخة. شوف الإنترنت.');return pvRecIn(JSON.parse(await r.text()))}
const svDit=e=>info(e&&e.message&&!/fetch|network|load failed/i.test(e.message)?e.message:'ماقدرتش نوصل للـ cloud. شوف الإنترنت وعاود.');
/* ouvre une copie : clé en cours, sinon le code de l’époque */
async function svOuvre(rec,cb){if(PV.key&&pvSame(rec.salt,PV.salt)){try{cb(await pvDec(PV.key,rec));return}catch(_){}}
pvSheet('كود ديال هاد النسخة',p=>{svP(p,'هاد النسخة تصاوبات بكود آخر. دخل الكود ديال داك الوقت، ولا كود الإنقاذ.');const i=pvIn(p,'الكود','','','password');return ()=>i.value},v=>{(async()=>{let d;try{d=await pvDec(await pvKeyOf(await rkOpen(rec,v)||v,rec.salt),rec)}catch(_){info('ماشي هو هادا الكود.');return}cb(d)})()})}
function svTable(p,A,B){const c=el('div','pvcard');c.dir='rtl';const L=alCount(A),M=B&&alCount(B);L.forEach(([l,n],i)=>{const m=M?M[i][1]:0;if(!n&&!m)return;const r=el('div','pvrow'),t=el('b',null,M?n+' ← '+m:n+' ✅');r.append(el('span',null,l),t);c.appendChild(r)});p.appendChild(c)}
function svRestaure(d,nom,re){pvPanel('🕓 '+nom,(p,close)=>{svP(p,'شحال كان فيها، وشحال كاين دابا:');svTable(p,d,PV.d);
const go=(l,f,c)=>{const b=el('button','pvb '+(c||''),l);b.onclick=async()=>{b.disabled=true;try{const D=PV.d;await pvSave();await svAvant(await pvGet());const N=await f();if(PV.d!==D)return;PV.d=N;await pvSave();document.querySelectorAll('#pv .pvs').forEach(w=>w.remove());PV.go('h');info('رجعات ✅\nإلا ما عجبكش، اللي كان قبل باقي فنفس اللائحة، الفوق.')}catch(e){b.disabled=false;svDit(e)}};p.appendChild(b)};
go('➕ رجع غير اللي ناقص',async()=>{const D=PV.d,vu=new Set((D.docs||[]).map(m=>m.id));await pvReDk((d.docs||[]).filter(m=>!vu.has(m.id)),d.dk,D.dk);const N=pvMerge(D,d,2);return N});svP(p,'كيزيد اللي ما بقاش عندك وما كيمس والو من اللي كاين. حتى الحوايج اللي مسحتي بلعاني غادي يرجعو.');
go('🔄 رجع كلشي كيف كان',async()=>{const D=PV.d,N=Object.assign(pvEmpty(),d);delete N.rk;if(D.rk)N.rk=D.rk;if(!N.dk&&D.dk)N.dk=D.dk;return N},'g');svP(p,'كيبدل كلشي بداك النهار. اللي كاين دابا كيتخبا قبل.')})}
const svJ=d=>d.split('-').reverse().join('/');
function svListe(re){pvPanel('🕓 النسخ ديال الأيام اللي فاتو',(p,close)=>{const st=svP(p,'كنشوف…'),bx=el('div');bx.dir='rtl';p.appendChild(bx);const row=(l,s,f)=>{const b=el('button','pvcard pvtx svl'),x=el('div');x.append(el('div',null,l),el('div','pvmeta',s));b.append(x,el('span',null,'‹'));b.onclick=()=>Promise.resolve().then(f).catch(svDit);bx.appendChild(b)};
(async()=>{const A=(await pvGet('avant'))||[];A.forEach(a=>{const n=new Date(a.at).toLocaleString('fr-FR',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'});row('📱 قبل التبديل ديال '+n,a.nv?'كان فهاد التيليفون وما وصلش للـ cloud':'فهاد التيليفون',()=>svOuvre(a.rec,d=>svRestaure(d,n,re)))});if(A.some(a=>a.nv))await pvPut(A.map(a=>Object.assign({},a,{nv:0})),'avant');
let N=[],er='';if(!pvCanCloud())er='دخل للحساب والإنترنت باش تبان النسخ ديال الـ cloud.';else try{N=(await pvCloudList('sv-')).map(x=>x.name).sort().reverse()}catch(_){er='ماقدرتش نوصل للـ cloud. شوف الإنترنت وعاود.'}
N.forEach(n=>row('☁ '+svJ(n.slice(3)),'النسخة ديال داك النهار',async()=>{const r=await svCloud(n);svOuvre(r,d=>svRestaure(d,svJ(n.slice(3)),re))}));
st.textContent=er||(N.length||A.length?'اختار النهار اللي بغيتي ترجع ليه. قبل ما يتبدل والو، غادي نوريك شنو فيه.':'مازال ما كاينة حتى نسخة. كنصاوب وحدة كل نهار كتستعمل فيه Alfred.')})().catch(e=>{st.textContent='مشكل: '+(e&&e.message||e)})})}
/* ---- la copie du cloud est relue et ouverte pour de vrai ---- */
async function svEtat(){await pvSave();clearTimeout(PV.pt);await pvPush();let c=await pvCloudRow(true);if(!c)return {er:'ما كاينة حتى نسخة فالـ cloud.'};const rec=pvRecIn(c.data);if(!pvSame(rec.salt,PV.salt))return {er:'النسخة اللي فالـ cloud عندها كود آخر.',code:1};const d=await pvDec(PV.key,rec);
const D=PV.d,dif=alCount(d).filter(([l,n],i)=>n!==alCount(D)[i][1]).map(x=>x[0]),vus=async()=>new Set((await pvCloudList('')).filter(x=>!x.metadata||x.metadata.size==null||x.metadata.size>12).map(x=>x.name));
let V=await vus(),M=(d.docs||[]).filter(m=>!V.has(m.id));if(M.length){const y=await pvSyGet(),s=new Set(M.map(m=>m.id));await pvSySet({du:(y.du||[]).filter(i=>!s.has(i))});await pvDocsUp().catch(()=>{});V=await vus();M=M.filter(m=>!V.has(m.id))}
return {d,dif,miss:M.map(m=>m.n),sv:[...V].filter(n=>n.startsWith('sv-')).length}}
function svCheck(){if(!pvCanCloud()){info(sess()?'خاصني الإنترنت باش نشوف النسخة.':'دخل للحساب ديال cloud هو الأول.');return}
pvPanel('🔍 النسخة ديال الـ cloud',p=>{const st=svP(p,'كنجيب النسخة وكنحلها…'),x=el('div');p.appendChild(x);svEtat().then(r=>{if(!p.isConnected)return;if(r.er){st.textContent='❌ '+r.er;return}
const ok=!r.dif.length&&!r.miss.length;st.textContent=ok?'✅ حليت النسخة اللي فالـ cloud، ولقيت فيها كلشي:':'⚠️ حليت النسخة، ولكن كاين شي ناقص:';svTable(x,r.d);if(r.dif.length)svP(x,'⚠️ ماشي قد قد مع التيليفون: '+r.dif.join('، ')+'. عاود من بعد شوية.');if(r.miss.length)svP(x,'⚠️ وثائق ما وصلوش للـ cloud: '+r.miss.join('، '));
svP(x,'🕓 النسخ ديال الأيام: '+r.sv);svP(x,'فتيليفون جديد خاصك: الإيميل وكلمة السر ديال الحساب ('+((sess()||{}).em||'')+')، والكود ديال Alfred.'+(PV.d&&PV.d.rk?'':'\n⚠️ مازال ما عندك كود الإنقاذ: صاوبو من Réglages.'))}).catch(()=>{st.textContent='❌ ماقدرتش نوصل للـ cloud. جرب 4G ولا Wi-Fi آخر.'})})}
function svNote(note,c){const n=note(c,'Une copie par jour est gardée dans le cloud, chiffrée.'+(PV.d.xp?'\nDernier fichier de sauvegarde : '+svJ(PV.d.xp)+'.':'\nPas encore de fichier de sauvegarde. Il sert si le compte cloud devient inaccessible.'));n.style.whiteSpace='pre-line'}
/* ---- accueil : une seule alerte à la fois, seulement quand il y a quelque chose à perdre ---- */
const svTot=D=>alCount(D).reduce((s,x)=>s+x[1],0);
const svDodo=()=>{try{return JSON.parse(localStorage.getItem('alf-sv')||'{}')}catch(_){return {}}};
function svCarte(bd,re){const D=PV.d,h=el('div');h.className='svh';bd.appendChild(h);(async()=>{const y=await pvSyGet(),A=(await pvGet('avant'))||[],n=svTot(D),Z=svDodo(),dort=k=>(Z[k]||0)>Date.now(),j=(y.lv||0)>(y.pv||0)&&y.ls?Math.floor((Date.now()-y.ls)/864e5):0;if(!h.isConnected||PV.d!==D)return;let x=null;
if(A.some(a=>a.nv))x=['av','📱 كانو فهاد التيليفون حوايج ما وصلوش للـ cloud. خبيتهم ليك.','شوفهم',()=>svListe(re)];
else if(n&&!sess())x=['ss','⚠️ حوايجك كاينين غير فهاد التيليفون. إلا ضاع، كيمشيو معاه.','دخل للحساب',()=>alLogin(re)];
else if(n&&y.err==='code')x=['cd','⚠️ النسخة اللي فالـ cloud عندها كود آخر، وهاد التيليفون ما كيتحفظش.','جمعهم',()=>svJoindre(re)];
else if(n&&j>=2)x=['lt','⚠️ هادي '+j+' أيام ما تحفظ والو فالـ cloud. جرب 4G ولا Wi-Fi آخر.','حفظ دابا',()=>svCheck()];
else if(n>=10&&!D.rk)x=['rk','🛟 إلا نسيتي الكود، ما كاين حتى طريقة ترجع حوايجك. نصاوبو كود الإنقاذ؟','صاوبو',()=>rkFaire(re)];
if(!x||dort(x[0]))return;const c=el('div','pvcard svk');c.dir='rtl';const f=el('div','pvf'),a=el('button','pvb',x[2]),b=el('button','pvb g','من بعد');a.onclick=x[3];b.onclick=()=>{Z[x[0]]=Date.now()+(x[0]==='rk'?30:x[0]==='av'?1:3)*864e5;try{localStorage.setItem('alf-sv',JSON.stringify(Z))}catch(_){}c.remove()};f.append(a,b);c.append(el('p','pvp',x[1]),f);h.appendChild(c)})().catch(()=>{})}
/* deux coffres commencés séparément : on les réunit, le code devient celui du cloud */
const svJoindre=re=>pvSheet('جمع النسختين',p=>{svP(p,'دخل الكود ديال النسخة اللي فالـ cloud (ولا كود الإنقاذ ديالها). غادي نجمع داكشي مع اللي هنا، ومن بعد غادي يولي هو الكود ديال Alfred.');const i=pvIn(p,'الكود','','','password');return ()=>i.value},v=>{(async()=>{const c=await pvCloudRow(true),code=c&&await rkOpen(pvRecIn(c.data),v)||v;await pvSave();await svAvant(await pvGet());if(await pvPull(code)==='code'){info('ماشي هو هادا الكود.');return}const y=await pvSyGet();if(y.err){info('ماقدرتش نكمل. شوف الإنترنت وعاود.');return}await pvDel('bio');toast('تجمعو ✅');if(re)re()})().catch(svDit)});
