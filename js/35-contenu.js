/* Alfred connaît tout le contenu de l’application : الأكاديمية, القرآن والتفسير, الأذكار, الأحاديث, les leçons d’échecs et le mode d’emploi.
   L’agent (js/16) cherche avec l’outil « chercher_contenu » ; la recherche se fait sur le téléphone, et seuls les passages trouvés partent vers l’IA (rien de personnel dedans).
   RÈGLE : un texte religieux n’est jamais écrit par l’IA. Elle donne une référence, et le téléphone montre le texte du fichier vérifié (knCarte). knPropre retire un verset ou un hadith qu’elle aurait écrit elle-même.
   Repère d’un passage : « L:pdca » leçon, « Q:254 » verset (rang), « D:27 » chapitre de حصن المسلم, « H:2754 » hadith, « E:fork » échecs, « A:argent » mode d’emploi. */
const KN={};
/* questions sur le contenu, reconnues sur le téléphone : directement à l’agent */
const KN_REQ=/\b(iso|apsad|nebosh|caces|qhse|hse|epi|pdca|extincteurs?|consignation|loto|atex|duerp|ishikawa|45001|14001|9001|andragogi\w*|causerie|plan de prévention|risques? chimiques?|code du travail|dgpc|hadith|7adit|hadit|tafsir|sourat\w*|sora|adkar|adhkar|do3a|dou3a|ayat|l?9or2an|coran|academie|académie|leçons?)\b|سور[ةه]|(^|\s)(ال)?[آا]ي(ة|ه|ات)(\s|$|[؟?])|تفسير|حديث (نبوي|شريف|على|عن|ديال)|أحاديث|الأحاديث|أذكار|الأذكار|دعاء|القر[آا]ن|الأكاديمية|اكاديمية|مدونة الشغل|طفاي|الأندراغوجيا|السلامة المهنية/i;
/* ---- mode d’emploi : ce que fait chaque section, vérifié dans le programme ---- */
const KN_APP=[['accueil','الصفحة الأولى (Accueil)','h','الترحيب، التذكيرات القريبة، شحال باقي من الفلوس والاختصارات. إلا استعملتي أذكار الصباح ولا المساء كيبانو هنا فالوقت ديالهم.','accueil home الرئيسية'],
['argent','الفلوس (Argent)','m','تسجل المصروف والدخل بالزر « − » ولا تكتبها لـ Alfred (بحال: صرفت 50 درهم فالقهوة). فيها الرصيد، الميزانية ديال كل نوع، المصاريف الثابتة، الديون (شكون خاصو يرد لشكون)، أهداف التوفير، والحوايج اللي بغيتي تشري.','argent budget فلوس مصروف ديون ميزانية توفير دخل'],
['journal','Journal','j','دفتر ديال الجلد: كل نهار عندو نص واحد، مع المزاج وتصاور بقلم الرصاص كيتختارو على حساب شنو كتبتي.','journal carnet يوميات دفتر مزاج'],
['rappels','التذكيرات (Rappels)','r','فـ Plus. تزيد تذكير بالنهار والساعة، ولا تقولها لـ Alfred (بحال: فكرني نعيط لخويا غدا مع 18:00). كيبانو ملي كتحل التطبيق: ما كاينش إشعارات.','rappel تذكير فكرني notification إشعار'],
['discussion','الدردشة مع Alfred','','الزر اللي فالوسط. كيفهم الدارجة بالعربية وباللاتينية والفرنسية. كيسجل غير من بعد ما تضغط « سجل ». كيقدر يقلب فالويب، ويقرا المعلومات ديالك غير إلا عطيتيه الإذن (Réglages). بلا إنترنت كيفهم الجمل الساهلين ويقلب فالدروس اللي تحلو من قبل.','chat discussion دردشة هضرة ia إذن permission'],
['memoire','الذاكرة 🧠','mem','فـ Plus ولا الزر 🧠 فالدردشة: شنو كيعرف عليك Alfred. تقدر تزيد ولا تمسح، وتمسح الهضرة كاملة.','memoire ذاكرة'],
['ma3jbnich','الزر 👎 تحت الجواب','mem','إلا ما عجبكش جواب ديال Alfred (فالدردشة ولا فالألعاب)، ورك على 👎 وقول ليه علاش: كيعقل عليها باش ما يعاودهاش، ويقدر يعاود يجاوب ديك الساعة. الملاحظات كيبانو فـ 🧠 وتقدر تمسحهم.','avis correction ملاحظة تصحيح غلط جواب عجبني'],
['promesses','الوعود ديالك 🤝','mem','إلا قلتي لـ Alfred « غادي ندير… » كيعقل عليها، وكيسولك من بعد فالصفحة الأولى ولا فالدردشة (بلا إشعارات). كيبانو فـ 🧠 وتقدر تمسحهم.','promesse وعد وعود التزام'],
['semaine','حصيلة السيمانة','h','كتبان فالصفحة الأولى نهار الأحد والإثنين: المزاج، المصروف، ملاحظة صريحة ديال Alfred (كتحسب فالتليفون بلا IA)، وهدف للسيمانة الجاية.','bilan semaine حصيلة سيمانة ملاحظة'],
['academie','الأكاديمية','ac','14 كتاب و341 درس QHSE بالعربية والفرنسية، جلسة ديال كل نهار، سؤال اليوم، quiz، لعبة « مغامرة QHSE »، و6 حاسبات: TF/TG، عدد الطفايات (APSAD R4)، كواشف الحريق (R7)، المخارج، إخراج الدخان ونوع الإنذار (DGPC).','academie أكاديمية دروس لعبة quiz حاسبة calculateur'],
['coran','القرآن الكريم','q','المصحف كامل برواية حفص (604 صفحة). ورك على كلمة باش تشوف المعنى ديالها، وعلى رقم الآية باش تشوف التفسير الميسر، ومن بعد « زيد الشرح » ديال السعدي. كاين البحث، العلامات، الختمة، والحفظ مع المراجعة.','coran quran قرآن مصحف ختمة حفظ علامة'],
['adhkar','الأذكار، السبحة والسنة','q','وسط قسم القرآن: حصن المسلم كامل (134 باب) مع العداد، السبحة، و3582 حديث من HadeethEnc.com مع الشرح والفوائد والمفضلة.','adhkar أذكار سبحة تسبيح سنة حديث'],
['echecs','الشطرنج (Échecs)','x','تدريب يومي (تكتيك، فينالات)، اللعب ضد Stockfish، دروس، مدرب الافتتاحات، واستيراد الماتشات من Chess.com مع تحليل الأغلاط وشرح « علاش؟ ».','echecs chess شطرنج ouverture افتتاح'],
['jeux','الألعاب (Jeux)','g','الألعاب اللي كتلعب: الحالة، الوقت، نصائح بلا spoiler، builds وcounters ديال League of Legends وWild Rift، والرانك كيتقرا من تصويرة ديال الشاشة.','jeux games ألعاب lol wild rift rank'],
['candidature','طلبات الخدمة (Candidature)','cd','كيوجد المايل والـ CV بالفرنسية، الإنجليزية ولا العربية، كيتبع الطلبات والـ relance، وكيدير معاك entretien تجريبي.','candidature emploi خدمة cv relance entretien stage'],
['coffre','الخزنة (Coffre)','c','فـ Plus. فيها 4 خزنات مشفرين بالكود ديالك: خزنة PDF، خزنة التصاور، خزنة الحسابات (السمية، الإيميل ولا اسم المستخدم، وكلمة السر، مع زر النسخ)، وخزنة الأرقام (أرقام الهواتف ديال الناس، مع زر عيط). كلمات السر والأرقام كيتزادو غير من الخزنة: Alfred ما كيقراهمش، وما خاصهمش يتكتبو فالدردشة.','coffre documents وثائق خزنة pdf تصاور صور photos حسابات comptes mot de passe password كلمة السر facebook gmail riot أرقام رقم هاتف تيليفون نمرة numero telephone contact'],
['securite','الكود، النسخة الاحتياطية والتليفون الجديد','s','كلشي مشفر بالكود ديالك، وكتزيد البصمة ووقت القفل فـ Réglages. النسخة كتمشي للـ cloud مشفرة، مع نسخة كل نهار. « كود الإنقاذ » كيرجع ليك الكود إلا نسيتيه: صاوبو من Réglages وخبيه برا التليفون. فالتليفون الجديد: دخل لحساب cloud ومن بعد كتب الكود.','code password كود نسيت بصمة empreinte cloud sauvegarde réglages إعدادات تليفون جديد secours']];
/* ---- texte comparable : sans voyelles, sans articles ; latin sans accents ---- */
const knN=s=>' '+hlN(String(s||'').replace(/[\u0670\u06d6-\u06ed]/g,'')).replace(/[^\p{L}\p{N}]+/gu,' ').trim()+' ';
const KN_STOP=new Set(('شرح شرحي اشرح فسر معنى تفسير سوره ايه الايه الايات حديث احاديث الاحاديث دعاء درس دروس قول قولي عطيني اعطيني بغيت نعرف كيدار كنديرو خاص خاصني هداك هديك داكشي هادشي اين متى كيف ماذا لماذا كم '+
'c quel quelle quels alfred الفرد تطبيق التطبيق فالتطبيق app application quelles combien comment pourquoi quoi explique expliquer definition cest ce se sa son ses au aux en par avec doit faut il elle on nous vous je tu chra7 shra7 ma3na dial dyal bghit na3ref').split(' '));
/* mots de la question → motifs. Un mot arabe accepte les articles collés devant ; un mot court ne prend que des terminaisons connues (بر ≠ برق), et صدقة ≠ صدق. */
const KN_SYN=[['طفاي','extincteur'],['طفا','extincteur'],['حريق','incendie'],['حرائق','incendie'],['تكوين','formation'],['كهرب','electri'],['اسعاف','sst','secour'],['مخرج','issue','degagement'],['مخارج','issue','degagement'],['دخان','desenfumage'],['كيماوي','كيميائي','chimique'],['حمام','خلاء'],['طواليط','خلاء'],['نعاس','نوم'],['مات','ميت'],['والد','ابو']];
const KN_AR=/\p{Script=Arabic}/u,KN_FIN='(?:ا|ه|ها|هم|هما|ي|ك|كم|نا|ت|ات|ين|ون|ان|وا|و)?(?= )';
const knMot=w=>{if(!KN_AR.test(w))return w.length>5?w.replace(/(?:ements?|ations?|es|s|e)$/,''):w;const x=hlStem(w);return x.length===3&&/ه$/.test(w)&&w.length>3?x+'(?:ه|ت|ات)':x};
const knMots=q=>[...new Set(knN(q).trim().split(' ').filter(w=>w&&!HL_STOP.has(w)&&!KN_STOP.has(w)).map(knMot).filter(w=>w.length>1&&!KN_STOP.has(w)))].slice(0,12);
const knRe=w=>{const S=KN_SYN.find(L=>L.includes(w))||[w];return new RegExp(S.map(x=>KN_AR.test(x)?' (?:[وف]?(?:ال|لل|بال|كال|[بلك])?)?'+x+(x.length<4||/\)$/.test(x)?KN_FIN:''):' '+x).join('|'))};
/* classe les passages : B = [[titre, mots-clés, texte], …] déjà passés par knN ; rend les rangs, le meilleur d’abord. Un très long texte contient tout : il compte moins. */
const KN_L=new WeakMap();
function knRang(B,W,ok,q){if(!W.length)return [];let L=KN_L.get(B);if(!L){const n=B.map(b=>b[1].length+b[2].length),m=n.reduce((a,b)=>a+b,0)/n.length;KN_L.set(B,L=n.map(x=>1/(.6+.4*x/m)))}
/* الربا écrit pareil vaut plus que ربا trouvé par ses lettres */const X=knN(q||'').trim().split(' ').filter(w=>w.length>3),R=W.map(knRe),E=R.map(r=>X.filter(w=>r.test(' '+w+' ')).map(w=>' '+w+' ')),T=(t,j)=>t&&R[j].test(t)?(E[j].some(w=>t.includes(w))?1.6:1):0,V=B.map((b,i)=>ok&&!ok(i)?null:R.map((_,j)=>T(b[0],j)*5+(T(b[1],j)*3+T(b[2],j))*L[i])),n=R.map((_,j)=>V.reduce((s,v)=>s+(v&&v[j]?1:0),0)),p=n.map((x,j)=>(1+Math.log(B.length/(1+x)))*(/^\d{3}$/.test(W[j])?2.5:1)/* un numéro d’article dit tout */);
return V.map((v,i)=>{if(!v)return [i,0,0];const k=v.filter(Boolean).length;return [i,v.reduce((s,x,j)=>s+x*p[j],0)*(k/W.length),k]}).filter(x=>x[2]).sort((a,b)=>b[1]-a[1]||a[0]-b[0])}
/* de quoi parle la question, quand elle le dit */
const knDevine=q=>/التطبيق|\b(alfred|app|application)\b/i.test(q)?'app':/سور[ةه]|(^|\s)(ال)?[آا]ي(ة|ه|ات)(\s|$)|القر[آا]ن|تفسير|\b(sourat\w*|coran|tafsir|ayat)\b/i.test(q)?'coran':/حديث|أحاديث|احاديث|\b(hadit\w*|7adit\w*)\b/i.test(q)?'hadith':/دعاء|[أا]?ذكار|\b(do3a|dou3a|adkar|adhkar)\b/i.test(q)?'adhkar':/شطرنج|\b(echecs?|échecs?|chess|roque|ouverture)\b/i.test(q)?'echecs':/تطبيق|الكود/.test(q)?'app':'';
/* ---- les sources ---- */
const knPlat=e=>[e.t,...e.s,e.ex?'Exemple : '+e.ex:'',e.n||''].filter(Boolean).join('\n');
const KN_S={
cours:{l:'الدروس',async f(){await acCharge();if(!KN.cours)KN.cours=acTout.map(e=>{const f=FR[e.id]||{t:'',s:[]};return [knN(e.t+' '+f.t),knN((e.k||[]).join(' ').replace(/#/g,' ')+' '+(e.c||[]).join(' ')),knN(e.s.join(' ')+' '+(e.ex||'')+' '+f.s.join(' ')+' '+(f.ex||''))]})},n:3},
coran:{l:'القرآن',async f(){await Promise.all([qrTexte(),qrSens()]);if(!KN.coran)KN.coran=QR.t.imla.map((a,i)=>[knN(a),knN(QR.f.t[i]),''])},n:4},
hadith:{l:'الأحاديث',async f(){await Promise.all([snTout(),snPlus()]);if(!KN.hadith)KN.hadith=QR.sn.h.map((h,i)=>[knN(h[1]),knN(h[2]),knN(QR.sx[i].join(' '))])},n:3},
adhkar:{l:'الأذكار',async f(){await adTout();if(!KN.adhkar)KN.adhkar=QR.ad.map(c=>[knN(c.t),'',knN(c.d.map(knDhikr).join(' '))])},n:2},
echecs:{l:'الشطرنج',async f(){if(KN.echecs)return;KN.ech=cxLessons().map(l=>({id:l.id,t:l.t,x:l.p.join('\n')})).concat(CXOL.map(l=>({id:'o-'+l.id,t:'افتتاح: '+l.n+(l.me===1?' (بالأبيض)':' (بالأسود)'),x:l.i})),CXFI.map(l=>({id:'f-'+l[0],t:'فينال: '+l[1],x:l[4]})),Object.entries(CXTH).map(([k,l])=>({id:'t-'+k,t:'تكتيك: '+l[0],x:l[1]})));KN.echecs=KN.ech.map(e=>[knN(e.t),'',knN(e.x)])},n:3},
app:{l:'التطبيق',async f(){KN.app=KN.app||KN_APP.map(a=>[knN(a[1]),knN(a[4]),knN(a[3])])},n:3},
/* ses jeux : étape, champions ⭐ et réponses déjà enregistrées ; relu à chaque fois */
jeux:{l:'الألعاب',async f(){KN.jeux=pvgD().L.map(g=>[knN(g.n),'',''])},n:3}};
const knDhikr=e=>e.x.map(x=>typeof x==='string'?x:QR.t.imla.slice(x[0],Math.min(x[1],x[0]+11)+1).join(' ')).join(' ');
/* rang dans la source → repère, et retour */
const knId=(ou,i)=>ou==='cours'?'L:'+acTout[i].id:ou==='coran'?'Q:'+i:ou==='hadith'?'H:'+QR.sn.h[i][0]:ou==='adhkar'?'D:'+QR.ad[i].i:ou==='echecs'?'E:'+KN.ech[i].id:ou==='jeux'?'J:'+pvgD().L[i].k:'A:'+KN_APP[i][0];
const KN_OU={L:'cours',Q:'coran',H:'hadith',D:'adhkar',E:'echecs',A:'app',J:'jeux'};
const knLit=id=>{const v=id.slice(2);return {L:()=>AC_ID[v],Q:()=>QR.t.ayat[+v]&&+v,H:()=>QR.sn.rg[v],D:()=>QR.ad.find(c=>c.i===+v),E:()=>KN.ech.find(e=>e.id===v),A:()=>KN_APP.find(a=>a[0]===v),J:()=>pvgGame(v)}[id[0]]()};
const knNom=id=>{const x=knLit(id);return {L:()=>x.t,Q:()=>qrDit(x),H:()=>'حديث: '+QR.sn.h[x][1].slice(0,60),D:()=>'حصن المسلم: '+x.t,E:()=>x.t,A:()=>x[1],J:()=>x.n}[id[0]]()};
/* ---- versets : « 2:255 », « 18:1-10 », « البقرة 255 », noms connus ---- */
const KN_AYA=[[/الكرسي|korsi|kursi/i,[2,255,255]],[/الدين(?=\s|$).*(كتاب|مداين)|اطول ايه/,[2,282,282]],[/خواتيم (سوره )?البقره|اخر البقره/,[2,285,286]]];
function knVersets(q){const s=String(q||'').replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)),n=hlN(s),out=(S,a,z)=>{const x=QR.t.sourates[S-1];if(!x||a<1||a>x[2])return null;return [QR.t.deb[S-1]+a-1,QR.t.deb[S-1]+Math.min(z||a,x[2])-1]};
let m=s.match(/(?<![\d:])(\d{1,3})\s*:\s*(\d{1,3})(?:\s*[-–]\s*(\d{1,3}))?(?![\d:])/);if(m)return out(+m[1],+m[2],+m[3]);
for(const [r,[S,a,z]] of KN_AYA)if(r.test(n))return out(S,a,z);
const i=knSourate(s);if(i==null)return null;m=s.match(/\d{1,3}/g);if(!m||!/\p{Script=Arabic}|[a-z]/iu.test(s))return null;return out(i+1,+m[0],+m[1])}
/* sourate nommée dans la question (rang), seulement après « سورة » ou si le nom est la question entière */
function knSourate(q){const n=knN(q),S=QR.t.sourates.map(s=>knN(s[0]).trim()),g=n.match(/ (?:سوره|sourate?|sora|surat) (?:ال)?(.+)/);const dit=(g?g[1]:n.replace(/\d+/g,'').replace(/ (?:ايه|الايه|ايات) /g,' ').trim().replace(/^ال/,'')).trim();if(!dit)return null;
let b=-1,l=0;S.forEach((s,i)=>{const x=s.replace(/^ال/,'');if((dit===x||dit.startsWith(x+' '))&&x.length>l){b=i;l=x.length}});return b<0?null:b}
/* ---- l’outil ---- */
const knCoupe=(t,n)=>{t=String(t||'');return t.length>n?t.slice(0,n).replace(/\s+\S*$/,'')+'…':t};
function knExtrait(id,n,long){const x=knLit(id),o={};if(id[0]==='L'){const f=FR[x.id],s=acStd(AC_DE[x.id]);Object.assign(o,{livre:s[1],titre:x.t,titre_fr:f.t,texte:knCoupe(knPlat(acFr()&&f.s.length?f:x),n)})}
else if(id[0]==='Q'){const pl=QR.f.plage[x];Object.assign(o,{verset:qrDit(x),texte:QR.t.imla[x],tafsir_muyassar:knCoupe(QR.f.t[x],n),...(pl?{tafsir_des_versets:pl.join('-')}:{})});if(long&&QR.l)o.tafsir_saadi=knCoupe(QR.l.t[x],n*2)}
else if(id[0]==='H'){const h=QR.sn.h[x],c=QR.sx[x];Object.assign(o,{hadith:knCoupe(h[2],n),degre:QR.sn.g[h[3]],source:h[4],explication:knCoupe(c[0],n),mots:knCoupe(c[1],long?600:0),bienfaits:knCoupe(c[2],long?900:250)})}
else if(id[0]==='D')Object.assign(o,{chapitre:x.t,nombre:x.d.length,textes:x.d.slice(0,long?12:4).map(e=>({texte:knCoupe(knDhikr(e),260),repeter:e.n,source:knCoupe(e.s,90)}))});
else if(id[0]==='E')Object.assign(o,{titre:x.t,texte:knCoupe(x.x,n)});
else if(id[0]==='J'){const G=pvgD(),C=Object.entries(G.c).filter(([k,v])=>k.startsWith(x.k+'|')&&v.t).filter(([,v])=>!gwVieux(v,x.kind)).sort((a,b)=>(a[1].d||'')<(b[1].d||'')?1:-1).slice(0,4).map(([,v])=>v.t).concat((G.qa[x.k]||[]).filter(q=>!gwVieux(q,x.kind)).slice(-4).reverse().map(q=>q.q+' : '+q.a)),m=Math.floor(n/Math.max(1,C.length));Object.assign(o,{jeu:x.n,etat:{cur:'en cours',next:'à jouer plus tard',done:'fini',inf:'sans fin'}[pvgSt(x)]||'',...(x.pr?{il_en_est_a:x.pr,attention:'ne rien révéler après cette étape'}:{}),...(x.kind?{champions_preferes:pvgFavN(x.kind).slice(0,12)}:{}),conseils_enregistres:C.map(t=>knCoupe(t,m))})}else Object.assign(o,{section:x[1],texte:x[3]});return o}
/* sommaire : ce que contient l’application, ou la liste d’un livre / d’une partie */
async function knSommaire(q){const w=knN(q).trim();await KN_S.cours.f();const L=AC_STD.find(x=>w&&[x[1],x[7],x[5]].some(t=>{const k=knN(t);return k.includes(' '+w+' ')||(' '+w+' ').includes(k)}));
if(L)return {livre:L[1],lecons:L[4].length,titres:L[4].map(e=>e.t)};
const o={academie:{lecons:acTout.length,livres:AC_STD.map(x=>({titre:x[1]+' · '+x[5],lecons:x[4].length}))},echecs:{lecons:cxLessons().map(l=>l.t),ouvertures:CXOL.length,finales:CXFI.length},sections:KN_APP.map(a=>a[1])};
o.coran={sourates:114,versets:6236,pages:604,riwaya:'حفص عن عاصم',tafsirs:['التفسير الميسر','تفسير السعدي']};o.adhkar={livre:'حصن المسلم',chapitres:134};o.hadiths={source:'HadeethEnc.com',nombre:3582};
if(/قران|سور|coran/.test(w)){await KN_S.coran.f();o.coran.liste=QR.t.sourates.map((s,i)=>(i+1)+' '+s[0]+' ('+s[2]+')').join(' · ')}if(/ذكار|دعي|adhkar/.test(w)){await KN_S.adhkar.f();o.adhkar.liste=QR.ad.map(c=>c.t).join(' · ')}return o}
/* cherche(question, où) → repères, les meilleurs d’abord. min : sous ce score, rien (réponse sans IA) */
async function knCherche(q,ou,min){const L=ou&&KN_S[ou]?[ou]:Object.keys(KN_S),W=knMots(q),T=[],dev=L.length>1?knDevine(q):'';let ko=0;
await Promise.all(L.map(async k=>{try{await KN_S[k].f()}catch(e){ko++}}));
for(const k of L){const B=KN[k];if(!B)continue;const S=KN_S[k];let M=W,dans=null;if(k==='coran'){const v=knVersets(q);if(v){for(let i=v[0];i<=Math.min(v[1],v[0]+9);i++)T.push([knId(k,i),1e3-i+v[0]]);continue}
/* « سورة الكهف » : son début ; « سورة الكهف الخضر » : seulement dans cette sourate */
const s=L.length===1||/سور[ةه]|\b(sourat|sorat)/i.test(q)?knSourate(q):null;if(s!=null){const d=QR.t.deb[s],n=QR.t.sourates[s][2],N=knMots(QR.t.sourates[s][0]);M=W.filter(w=>!N.includes(w));if(!M.length){for(let i=0;i<Math.min(n,n<=8?n:3);i++)T.push([knId(k,d+i),1e3-i]);continue}dans=i=>i>=d&&i<d+n}}
if(k==='jeux'){const J=lnJeux(q);(J.length?J:L.length===1?pvgD().L:[]).forEach((g,i)=>T.push(['J:'+g.k,(J.length?60:1)-i/10]));continue}
if(k==='cours'){/* la recherche de la section d’abord : elle connaît les numéros d’articles et les clauses */const p=isoPick(q);if(p&&p.top&&(p.iso||L.length===1))T.push(['L:'+p.top.id,p.iso?60:12])}
knRang(B,M,dans,q).slice(0,L.length===1?S.n+2:S.n).forEach(([i,s])=>{if(k===dev)s*=3;const id=knId(k,i),x=T.find(t=>t[0]===id);if(x)x[1]+=s;else T.push([id,s])})}
if(ko&&!T.length&&ko===L.length)throw new Error('réseau');T.sort((a,b)=>b[1]-a[1]);return T.filter(t=>t[1]>=(min||0)).map(t=>t[0])}
async function knOutil(a,ctx){const q=String(a.question||'').trim().slice(0,300),ou=KN_S[a.ou]?a.ou:'',court=ctx.p==='groq';ctx.say((ou?KN_S[ou].l:'المحتوى')+' · كيقلب…');ctx.st.add('📚 '+(ou?KN_S[ou].l:'المحتوى ديال التطبيق'));
try{if(a.ou==='sommaire')return await knSommaire(q);if(!q)return {erreur:'question vide'};
let id=/^C\d+$/.test(q)&&ctx.refs[q]&&ctx.refs[q].k==='kn'?ctx.refs[q].id:'',L=[];if(id){await KN_S[KN_OU[id[0]]].f();if(id[0]==='Q')await qrLong().catch(()=>{});L=[id]}else L=await knCherche(q,ou);
if(!L.length)return {resultats:[],note:'Rien trouvé. Essaie d’autres mots (arabe classique pour la religion, français ou arabe pour les leçons), sinon dis que ce n’est pas dans l’application.'};
const versets=L[0][0]==='Q'&&knVersets(q),M=L.slice(0,id?1:versets?10:court?3:5),n=id?(court?3000:6000):Math.floor((court?3600:8000)/M.length),R=M.map(x=>{let r=Object.keys(ctx.refs).find(k=>ctx.refs[k].k==='kn'&&ctx.refs[k].id===x);if(!r){r='C'+(Object.values(ctx.refs).filter(v=>v.k==='kn').length+1);ctx.refs[r]={k:'kn',id:x,n:knNom(x)}}return Object.assign({ref:r},knExtrait(x,n,!!id))});
const s=ou==='coran'?knSourate(q):null,o={resultats:R};if(s!=null){const x=QR.t.sourates[s];o.sourate={numero:s+1,nom:x[0],versets:x[2],type:x[1]?'مكية':'مدنية',page:qrPg(QR.t.deb[s])}}
if(L.length>M.length)o.autres_titres=L.slice(M.length,M.length+5).map(knNom);return o}catch(e){return {erreur:'contenu pas encore sur le téléphone et connexion absente'}}}
const KN_TOOL={name:'chercher_contenu',description:'Chercher dans le contenu de l’application : 341 leçons QHSE (ISO 45001/14001/9001, APSAD R4/R7, Code du travail marocain, règlement incendie DGPC, CACES, SST, NEBOSH, EPI, risque chimique, outils HSE, formation de formateurs), Coran avec tafsir, adhkar (حصن المسلم), hadiths avec explication, leçons d’échecs, ses jeux, et mode d’emploi d’Alfred. À utiliser avant de répondre à toute question sur ces sujets.',parameters:{type:'object',properties:{ou:{type:'string',enum:['cours','coran','hadith','adhkar','echecs','jeux','app','sommaire','tout'],description:'cours = leçons QHSE ; jeux = ses jeux, où il en est, conseils et builds déjà enregistrés ; app = comment utiliser Alfred ; sommaire = combien de leçons, liste des livres, ou titres d’un livre (nom du livre dans question)'},question:{type:'string',description:'2 à 6 mots-clés. Religion : arabe classique (ex. « الصبر على البلاء »), ou « 2:255 », « 18:1-10 ». Leçons : français ou arabe. Une ref déjà reçue (C1) donne le texte complet.'}},required:['ou','question']}};
const KN_SYS='\n\nالمحتوى ديال التطبيق: خاصك تكون عارف فيه كلشي. أي سؤال على الدروس QHSE، القرآن، التفسير، الأذكار، الأحاديث، دروس الشطرنج، الألعاب اللي عندو، ولا كيفاش كيخدم Alfred: عيط لـ chercher_contenu الأول، وجاوب على حساب اللي لقيتي، ماشي من راسك. إلا النتيجة ما كافياش عاود قلب بكلمات أخرى ولا عيط بـ ref باش تاخد النص كامل. إلا ما كاينش فالتطبيق قولها، ومن بعد إلا كنتي عارف الجواب زيدو وقول بلي ماشي من التطبيق. '+
'جاوب على السؤال نيشان بالدارجة، بالأرقام والمواد كيف كاينين فالنص، وطول على قد السؤال. حط فآخر الجواب [[ref: C1]] (ولا [[ref: C1, C2]]) ديال اللي جاوبتي بيه، والتطبيق كيوري النص الأصلي بوحدو.\n'+
'الدين: عمرك ما تكتب نص آية ولا حديث ولا ذكر فالجواب: عطي غير ref والتطبيق كيوري النص الصحيح. المعنى خودو غير من التفسير ولا الشرح اللي رجع ليك، وقول منين (التفسير الميسر، السعدي، HadeethEnc). ماتعطيش فتوى ولا حكم من راسك: إلا سول على حكم، وري اللي كاين وقول ليه يسول عالم.';
/* ---- dernière relecture : un verset ou un hadith écrit par l’IA est comparé aux fichiers. Trouvé : remplacé par sa référence et montré en carte ; sinon retiré. ---- */
const KN_AYA_T=/﴿|(?:قال الله|قال تعالى|قوله تعالى|الله تعالى)[^«"“\n]{0,40}[«"“]/;
const KN_HAD=/((?:رسول الله|النبي|الرسول|نبينا)[^«"“\n]{0,60})[«"“]([^»"”\n]{12,})[»"”]/g;
async function knPropre(t,refs){t=String(t||'').replace(/((?:قال الله|قال تعالى|قوله تعالى|الله تعالى)[^«"“﴿\n]{0,40})[«"“]([^»"”\n]{6,})[»"”]/g,'$1﴿$2﴾');const aya=/﴿[^﴾]*﴾?/.test(t),had=t.search(KN_HAD)>=0;if(!aya&&!had)return t;const pose=(id,n)=>{let r=Object.keys(refs).find(k=>refs[k].k==='kn'&&refs[k].id===id);if(!r){r='C'+(Object.values(refs).filter(v=>v.k==='kn').length+1);refs[r]={k:'kn',id,n}}return '\u0001'+r+'\u0001'};const ajout=[];
const garde=x=>{const m=x.split('\u0001');if(m[1]&&!ajout.includes(m[1]))ajout.push(m[1]);return m[0]+(m[2]||'')};
if(aya){let ok=1;try{await KN_S.coran.f()}catch(_){ok=0}t=t.replace(/﴿([^﴾\n]*)﴾?/g,(_,x)=>{const k=knN(x);if(ok&&k.trim().split(' ').length>1){const i=KN.coran.findIndex(b=>b[0].includes(k));if(i>=0)return '«'+qrDit(i)+'»'+garde(pose('Q:'+i,qrDit(i)))}return '(شوف النص فالمصحف)'})}
if(had){let ok=1;try{await KN_S.hadith.f()}catch(_){ok=0}t=t.replace(KN_HAD,(_,a,x)=>{const k=knN(x);if(ok){const i=KN.hadith.findIndex(b=>b[0].includes(k));if(i>=0)return a+'(النص لتحت)'+garde(pose('H:'+QR.sn.h[i][0],knNom('H:'+QR.sn.h[i][0])))}return a+'(هاد النص ما لقيتوش فالأحاديث ديال التطبيق، ما نقدرش ننقلو ليك من راسي)'})}
return ajout.length?t+'\n[[ref: '+ajout.join(', ')+']]':t}
/* [[ref: C1, C2]] → repères à garder avec le message. L’IA l’a oublié : la première source trouvée est montrée si la réponse est religieuse */
function knRefs(t,refs){const L=[],dit=/\[\[\s*ref\s*:/i.test(t);t=t.replace(/\[\[\s*ref\s*:\s*([^\]]*)\]\]/gi,(_,x)=>{(x.match(/C\d+/gi)||[]).forEach(c=>{const r=(refs||{})[c.toUpperCase()];if(r&&r.k==='kn'&&!L.some(y=>y.i===r.id))L.push({i:r.id,n:r.n})});return ''}).replace(/[（(]?\bC\d{1,2}\b[)）]?/g,m=>(refs||{})[(m.match(/C\d+/)||[])[0]]?'':m);
if(!L.length&&!dit){const r=Object.values(refs||{}).find(r=>r.k==='kn');if(r&&/^[QHD]/.test(r.id))L.push({i:r.id,n:r.n})}return {t:t.replace(/[ \t]+\n/g,'\n').trim(),src:knSuite(L).slice(0,4)}}
/* versets qui se suivent : une seule carte */
const knSuite=L=>L.reduce((R,s)=>{const p=R[R.length-1],q=x=>x&&x.i[0]==='Q',n=+s.i.slice(2);if(q(p)&&q(s)&&n===(p.z||+p.i.slice(2))+1){p.z=n;return R}R.push(s);return R},[]);
/* ---- la carte : le texte du fichier, jamais celui de l’IA ---- */
function knCarte(s,close,ancien,fini){const c=el('div','alact kncd'),d=el('div'),k=s.i[0];c.dir='rtl';c.dataset.s=k==='L'?'ac':k==='E'?'x':k==='J'?'g':'q';c.appendChild(d);
const va=(l,f)=>{const b=el('button','pvb g',l);b.type='button';b.onclick=()=>{if(f!==va0)close();f()};d.appendChild(b)},petit=t=>d.appendChild(el('small',null,t)),plie=(l,f)=>{const e=el('details'),m=el('summary',null,l);e.appendChild(m);e.addEventListener('toggle',()=>{if(e.open&&e.children.length===1)f(e)});d.appendChild(e)};
const dr=()=>{d.innerHTML='';const x=knLit(s.i);if(x==null||x===false){petit('ما بقاش كاين هاد النص.');return}
if(k==='L'){const S=acStd(AC_DE[x.id]);petit(S[2]+' '+S[1]);d.appendChild(el('b',null,acTitre(x)));va(LX('📖 حل الدرس','📖 Ouvrir la leçon'),()=>{PV.go('ac');acLecon(x)})}
else if(k==='Q'){const z=s.z||x,A=[];for(let i=x;i<=z;i++)A.push(i);petit(qrDit(x)+(z>x?' ← '+qn(qrRef(z).a):''));const m=el('p','knay');A.forEach(i=>m.append(el('span','qrm',QR.t.ayat[i]),z>x?' '+qn(qrRef(i).a)+' ':''));d.appendChild(m);plie('التفسير الميسر',e=>e.append(...A.filter(i=>i===x||QR.f.t[i]!==QR.f.t[i-1]).map(i=>qrCite((z>x?qn(qrRef(i).a)+'. ':'')+QR.f.t[i],'qrx')),el('small',null,'التفسير الميسر · مجمع الملك فهد')));va('📖 حل فالمصحف',()=>{PV.go('q');qrVa(qrPg(x),x)})}
else if(k==='H'){const h=QR.sn.h[x];d.append(...snTx(h[2]));petit(QR.sn.g[h[3]]+' · '+h[4]);plie('الشرح',e=>e.append(...snTx(QR.sx[x][0]),el('small',null,'HadeethEnc.com · '+QR.sn.v)));va('📖 حل الحديث',()=>{PV.go('q');PV.qm='s';snVa(x)})}
else if(k==='D'){petit('حصن المسلم');d.appendChild(el('b',null,x.t));const n=el('div');x.d.slice(0,2).forEach(e=>n.append(adTexte(e),el('small',null,(e.n>1?qn(e.n)+' مرات · ':'')+e.s)));d.appendChild(n);n.querySelectorAll('button').forEach(b=>b.remove());va(x.d.length>2?'📖 حل الباب كامل ('+qn(x.d.length)+')':'📖 حل الباب',()=>{PV.go('q');adVa(x.i)})}
else if(k==='E'){petit('♟ الشطرنج');d.appendChild(el('b',null,x.t));va('♟ حل الشطرنج',()=>{if(/^[oft]-/.test(x.id))PV.cxs='train';else{PV.cxs='learn';PV.cxl=x.id}PV.go('x')})}
else if(k==='J'){petit('🎮 الألعاب');d.appendChild(el('b',null,x.n));if(x.pr)petit('وصلتي لـ: '+x.pr);va('🎮 حل اللعبة',()=>{PV.go('g');PV.gv={k:x.k};PV.rr()})}
else{petit('كيفاش كيخدم');d.appendChild(el('b',null,x[1]));if(x[2])va('حل ›',()=>PV.go(x[2]))}};
d.appendChild(el('b',null,s.n));const S=KN_S[KN_OU[k]];const va0=()=>S.f().then(()=>{dr();if(fini)fini()}).catch(()=>{d.appendChild(el('small',null,'النص غادي يبان ملي يكون الإنترنت.'))});if(!S)return c;/* vieux messages : seulement le titre, le texte au toucher */if(ancien)va('وري النص',va0);else va0();return c}
/* ---- sans IA (pas de réseau, quota fini) : la leçon ou le texte trouvé sur le téléphone ---- */
async function knSeul(q){if(!knMots(q).length&&!KN_REQ.test(q))return null;let L=[];const dev=knDevine(q);/* rien de sûr : pas de réponse, et jamais un verset ou un hadith pris au hasard */
try{if(dev||KN_REQ.test(q))L=await knCherche(q,dev,8);else for(const k of ['cours','echecs','app']){const x=await knCherche(q,k,24);if(x.length){L=x;break}}}catch(_){}if(!L.length)return null;
const id=L[0],x=knLit(id);let src=(id[0]==='Q'?L.slice(0,3):[id]).filter(y=>y[0]===id[0]).map(i=>({i,n:knNom(i)}));src=knSuite(src);let t='ها شنو لقيت فالتطبيق:';if(id[0]==='L'){const e=eL(x);t=[e.t,...e.s.slice(0,5)].join('\n')}else if(id[0]==='E')t=x.t+'\n'+x.x;else if(id[0]==='A')t=x[1]+': '+x[3];return {t,src}}
/* ---- ses progrès : lus avec sa permission (lire → progres), ou montrés par le téléphone ---- */
function knProgres(){const D=PV.d,a=D.ac||{},q=D.qr||{},X=D.cxt||{},n=o=>Object.keys(o||{}).length,k=q.kh&&!q.kh.x?q.kh:null,w=k&&qrWird(k),lu=n(a.isor),o={academie:{lecons_lues:lu,sur:341,seances_reussies:Object.values((a.acs||{}).lg||{}).filter(x=>x&&x.ok).length}};
if(AC.ok)o.academie.par_livre=AC_STD.map(x=>({livre:x[1],lues:x[4].filter(e=>(a.isor||{})[e.id]).length,sur:x[4].length}));
o.coran={khatma:k?{derniere_page:k.lu,sur:604,wird_du_jour:w.but,fait_aujourdhui:w.fait,fin_prevue:w.fin}:'aucune en cours',khatmas_finies:(q.kf||[]).length,versets_en_memorisation:(q.hf||[]).length,a_reviser:(q.hf||[]).filter(h=>h.d<=today()).length};
o.echecs={elo_problemes:X.pr?Math.round(X.pr):null,elo_parties:X.gr?Math.round(X.gr):null,lecons_finies:Object.values(X.done||(D.chess||{}).done||{}).filter(Boolean).length,sur:cxLessons().length};
o.jeux=((D.gm||{}).L||[]).map(g=>({nom:g.n,etat:{cur:'en cours',done:'fini',inf:'sans fin'}[pvgSt(g)]||''}));return o}
function knLignes(){const o=knProgres(),k=o.coran.khatma;return [['🎓 دروس الأكاديمية',o.academie.lecons_lues+' / 341'],['📖 الختمة',k.sur?'صفحة '+k.derniere_page+' / 604':'ما كايناش'],['🧠 آيات فالحفظ',String(o.coran.versets_en_memorisation)],['♟ Elo problèmes',String(o.echecs.elo_problemes||'-')]]}
AG_TOOLS.push(KN_TOOL);
