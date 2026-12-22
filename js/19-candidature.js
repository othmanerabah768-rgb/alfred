/* Candidatures : les deux modèles d’Othman (offre / spontanée) en trois langues, avec le CV de la même langue pris dans son portfolio
   (même adresse web). Rien ne passe par l’IA. Le nom, le téléphone et l’e-mail ne sont pas dans ce code public : lus dans le portfolio
   la première fois, puis gardés chiffrés (PV.d.pro).
   Un lien mailto ne peut pas joindre de fichier : on ouvre donc le partage Android avec le CV, l’objet et le texte ; l’adresse est copiée. */
const CD_BASE='/Portfolio-/',CD_CV={fr:'cv/CV_Othmane_Rabah_FR.pdf',en:'cv/Resume_Othmane_Rabah_EN.pdf',ar:'cv/CV_Othmane_Rabah_AR.pdf'},CD_L={fr:'Français',en:'English',ar:'العربية'};
const CD_T={
fr:{o:(p,n)=>'Candidature – '+p+' – '+n,s:n=>'Candidature spontanée – HSE – '+n,h:'Madame, Monsieur,',
 a:p=>'Votre offre de '+p+' a retenu mon attention. Passionné par la prévention des risques, j\'ai à cœur de contribuer concrètement à la sécurité des équipes et à la progression de la culture HSE sur le terrain.',
 b:'Passionné par la prévention des risques, je souhaite mettre mon expérience terrain au service de votre entreprise et vous adresse ma candidature spontanée dans le domaine HSE.',
 c:u=>'Vous trouverez en pièce jointe mon CV. Mon portfolio, qui illustre mes réalisations, est consultable ici : '+u,d:'Je serais heureux d\'échanger avec vous lors d\'un entretien, à la date qui vous conviendra.',e:'Cordialement,'},
en:{o:(p,n)=>'Application – '+p+' – '+n,s:n=>'Unsolicited application – HSE – '+n,h:'Dear Sir or Madam,',
 a:p=>'Your job offer for '+p+' caught my attention. Passionate about risk prevention, I am committed to making a concrete contribution to the safety of your teams and to strengthening HSE culture in the field.',
 b:'Passionate about risk prevention, I would like to put my field experience at the service of your company, and I am pleased to send you my unsolicited application in the HSE field.',
 c:u=>'Please find my resume attached. My portfolio, which showcases my work, is available here: '+u,d:'I would be glad to talk with you in an interview, on a date that suits you.',e:'Kind regards,'},
ar:{o:(p,n)=>'طلب ترشيح – '+p+' – '+n,s:n=>'طلب ترشيح تلقائي – HSE – '+n,h:'السيدة، السيد،',
 a:p=>'لفت انتباهي عرضكم الخاص بمنصب '+p+'. وبحكم شغفي بالوقاية من المخاطر، أحرص على المساهمة بشكل ملموس في سلامة الفرق وفي ترسيخ ثقافة الصحة والسلامة والبيئة في الميدان.',
 b:'بحكم شغفي بالوقاية من المخاطر، أرغب في وضع خبرتي الميدانية في خدمة مؤسستكم، وأتقدم إليكم بترشيحي التلقائي في مجال الصحة والسلامة والبيئة (HSE).',
 c:u=>'تجدون رفقته سيرتي الذاتية. كما يمكنكم الاطلاع على ملف أعمالي الذي يعرض إنجازاتي عبر الرابط التالي:\n'+u,d:'يسعدني أن ألتقي بكم في مقابلة في الموعد الذي يناسبكم.',e:'وتفضلوا بقبول فائق الاحترام والتقدير،'}};
const cdPro=()=>(PV.d&&PV.d.pro)||{};
function cdText(l,poste){const T=CD_T[l],P=cdPro(),n=P.n||'';return {s:poste?T.o(poste,n):T.s(n),x:[T.h,poste?T.a(poste):T.b,T.c(location.origin+CD_BASE),T.d,T.e,[n,P.tel,P.ml].filter(Boolean).join('\n')].join('\n\n')}}
/* coordonnées : une seule fois, depuis la page du portfolio */
async function cdLoad(){const D=PV.d;if(!D||D.pro)return;const h=await (await fetch(CD_BASE)).text(),m=h.match(/"contact"\s*:\s*(\{[^{}]*\})/),nm=h.match(/var D=\{\s*"name"\s*:\s*"([^"]+)"/),c=m?JSON.parse(m[1]):{},dec=v=>{try{return new TextDecoder().decode(Uint8Array.from(atob(v),x=>x.charCodeAt(0))).split('').reverse().join('')}catch(_){return ''}};
if(PV.d!==D||D.pro)return;const p={n:nm?nm[1]:'',tel:c.phone||(c.p?dec(c.p):''),ml:c.email||(c.m?dec(c.m):'')};if(p.n&&(p.tel||p.ml)){D.pro=p;pvSv()}}
function cdProForm(re){const P=cdPro();pvSheet('Mes coordonnées',p=>{const a=pvIn(p,'Nom complet',P.n),b=pvIn(p,'Téléphone',P.tel,'','tel'),c=pvIn(p,'E-mail',P.ml,'','email');return ()=>({n:a.value.trim(),tel:b.value.trim(),ml:c.value.trim()})},v=>{if(!v.n){info('Nom requis.');return false}PV.d.pro=v;pvSv();re()})}
const CD_F={};
async function cdCv(l){if(CD_F[l])return CD_F[l];const r=await fetch(CD_BASE+CD_CV[l]);if(!r.ok)throw 0;const b=await r.arrayBuffer();if(String.fromCharCode(...new Uint8Array(b,0,4))!=='%PDF')throw 0;return CD_F[l]=new File([b],CD_CV[l].split('/').pop(),{type:'application/pdf'})}
const cdMail=v=>/^[^\s@,;?&]+@[^\s@,;?&]+\.[a-zA-Z]{2,}$/.test(v);
function cdForm(o,done){o=Object.assign({to:'',poste:'',ent:'',lang:'fr'},o);const D=PV.d;
const close=pvPanel('💼 طلب خدمة',p=>{const to=pvIn(p,'E-mail de l’entreprise',o.to,'rh@entreprise.ma','email'),dup=el('div','pvmeta pvc_out');dup.dir='rtl';p.appendChild(dup);const en=pvIn(p,'Entreprise (facultatif)',o.ent);en.dir='auto';const chk=()=>{const v=to.value.trim().toLowerCase(),y=v&&cdL().filter(z=>z.to.toLowerCase()===v).pop();dup.textContent=y?'سبق ليك صيفطتي لهاد العنوان نهار '+cdFr(y.d)+'.':''};to.oninput=chk;chk();const po=pvIn(p,'Poste (vide = candidature spontanée)',o.poste,'ex. Responsable HSE');po.dir='auto';p.appendChild(el('label','pvl','Langue'));let l=CD_L[o.lang]?o.lang:'fr',my=false;
const inv=Object.fromEntries(Object.entries(CD_L).map(([k,v])=>[v,k]));pvChips(p,Object.values(CD_L),CD_L[l],x=>{l=inv[x];fill(1);cv()});
const s=pvIn(p,'Objet','');s.dir='auto';const x=pvIn(p,'Message','','','area');x.rows=12;x.dir='auto';x.style.lineHeight='1.55';[s,x].forEach(i=>i.oninput=()=>my=true);
const fill=force=>{if(my&&!force)return;my=false;const t=cdText(l,po.value.trim());s.value=t.s;x.value=t.x};po.oninput=()=>fill();
const st=el('div','pvmeta cdcv');st.dir='rtl';p.appendChild(st);let f=null;const cv=()=>{const k=l;f=null;st.textContent='📎 كنجيب الـ CV…';go.disabled=true;cdCv(k).then(v=>{if(k!==l)return;f=v;st.textContent='📎 '+v.name;go.disabled=false},()=>{if(k===l)st.textContent='⚠️ ما قدرتش نجيب الـ CV. شوف الإنترنت.'})};
const go=el('button','pvb','✉️ حل فـ Gmail مع الـ CV');go.dir='rtl';go.onclick=async()=>{const a=to.value.trim();if(!f)return;if(a&&!cdMail(a)){info('العنوان ديال المايل ماشي صحيح.');return}if(!s.value.trim()||!x.value.trim())return;
pvAway();if(a)try{await navigator.clipboard.writeText(a);toast('📋 العنوان تنسخ: لصقو فـ «À»')}catch(_){info('نقل العنوان بيدك: '+a)}
const data={files:[f],title:s.value.trim(),text:x.value.trim()};if(!(navigator.canShare&&navigator.canShare(data))){info('هاد المتصفح ما كيقدرش يصيفط الـ CV. جرب من Alfred المركب فالتيليفون.');return}
try{await navigator.share(data)}catch(e){if(!e||e.name!=='AbortError')info('ما قدرتش نحل المشاركة. عاود ضغط.');return}if(PV.d!==D)return;if(done)done();if(p.isConnected)cdYes('واش صيفطتي المايل من Gmail؟','آه، صيفطتو',()=>{cdAdd({to:a,ent:en.value.trim(),poste:po.value.trim(),lang:l});const w=p.closest('.pvs');if(w)w.remove();toast('تسجل الطلب ✅ من بعد سيمانة نفكرك');if(done)done()})};
const n=el('p','pvp','ختار Gmail، ومن بعد لصق العنوان فـ «À» (كيكون منسوخ)، راجع وصيفط.');n.dir='rtl';p.append(go,n);
const me=el('button','pvb g','👤 Mes coordonnées');me.onclick=()=>cdProForm(()=>fill());p.appendChild(me);
fill();cv();if(!D.pro)cdLoad().then(()=>{if(p.isConnected)fill()},()=>{}).then(()=>{if(p.isConnected&&PV.d&&!PV.d.pro)cdProForm(()=>fill())})});return close}
/* carte dans la discussion */
function cdCard(o,re){const c=el('div','alact'),l=el('div'),b=el('b',null,o.poste||'Candidature spontanée'),m=el('div','pvmeta',(o.to||'بلا عنوان')+' · CV '+CD_L[o.lang]);b.dir=m.dir='auto';l.append(el('small',null,'💼 طلب خدمة'),b,m);c.appendChild(l);
const f=el('div','alab'),y=el('button','pvb'+(o.st?' g':''),'حل');y.onclick=()=>cdForm(o,()=>{o.st=1;pvSv();re()});f.appendChild(y);c.appendChild(f);if(o.st)l.appendChild(el('span','alst','تحل للإرسال'));return c}
