/* الفرائض : cinquième endroit de la section القرآن (js/33). Listes de fiqh malikite : أركان, فرائض, سنن, نواقض, شروط…
   RÈGLE : aucun texte religieux n’est écrit ici, ni par une IA. Tout vient de coran/fiqh.json (tools/fiqh.py) : passages de quatre livres malikites, vers de المرشد المعين, hadiths et versets des fichiers vérifiés. Seuls les titres et les petites explications de mots (z) sont de l’application.
   PV.fq : liste ouverte ; PV.fg : partie choisie ; PV.fs : recherche ; PV.fb : liste d’où l’on a ouvert un hadith. */
const fqTout=()=>qrUne('fq',async()=>{const [d]=await Promise.all([qrJson('fiqh.json'),qrTexte(),qrNaskh()]);d.i={};d.l.forEach(l=>d.i[l.i]=l);QR.fq=d});
DI_L.push(['f','الفرائض']);DI_IC.f=DI_S('<path d="M10 6h10.500M10 12h10.500M10 18h10.500M3 6l1.400 1.400L7 4.800M3 12l1.400 1.400L7 10.800M3 18l1.400 1.400L7 16.800"/>');
const fqP=l=>l.s.flatMap(s=>s.p),fqN=l=>fqP(l).reduce((n,p)=>n+p.x.filter(x=>!x[0]).length,0);
/* nom de la source d’un passage : livre, hadith ou verset */
const fqSrc=k=>{const b=QR.fq.livres[k];if(b)return b[0]+'، '+b[1];return k[0]==='H'?'حديث نبوي · HadeethEnc.com':qrDit(fqAya(k))};
const fqAya=k=>{const [s,a]=k.slice(1).split(':');return QR.t.deb[s-1]+(+a)-1};
const fqVa=i=>{const b=$('#pv .pvc');if(!PV.fq)PV.fy=b?b.scrollTop:0;PV.qm='f';PV.fq=i;PV.rr();diHaut()};
/* un hadith s’ouvre dans السنة ; le retour ramène à la liste */
const fqHadith=async h=>{const i=PV.fq;try{await snTout()}catch(_){toast('خاص الإنترنت باش يتحمل الحديث أول مرة');return}if(!PV.d||PV.tab!=='q'||PV.fq!==i||QR.sn.rg[h]==null)return;PV.fb=i;PV.fq=null;PV.qm='s';PV.sh=null;snVa(QR.sn.rg[h])};
function fqRetour(){if(PV.sh!=null&&PV.fb){PV.sh=null;PV.sy=0;PV.qm='f';PV.fq=PV.fb;PV.fb=null;PV.rr();diHaut();return true}if(PV.qm==='f'&&PV.fq){PV.fq=null;PV.rr();const b=$('#pv .pvc');if(b)b.scrollTop=PV.fy||0;PV.fy=0;return true}return false}
function fqPage(p){const F=QR.fq;if(PV.fq&&F.i[PV.fq])return fqListe(p,F.i[PV.fq]);qrTitre('الفرائض','على مذهب الإمام مالك');
const s=el('input'),g=el('div','fqg'),out=el('div');s.type='search';s.placeholder='قلب: نواقض الصوم، التيمم، النية…';s.setAttribute('aria-label','قلب فالفرائض');s.value=PV.fs||'';s.enterKeyHint='search';p.append(s,g,out);
const li=l=>{const b=snDossier(l.t,fqN(l),()=>fqVa(l.i));b.dataset.i=l.i;return b};
F.g.forEach(([k,t])=>{const b=el('button',null,t);b.type='button';b.dataset.g=k;b.onclick=()=>{PV.fg=k;PV.fs=s.value='';dr()};g.appendChild(b)});
const dr=()=>{out.innerHTML='';const v=s.value.trim(),k=PV.fg||'i';g.querySelectorAll('button').forEach(b=>{const o=!v&&b.dataset.g===k;b.classList.toggle('on',o);b.setAttribute('aria-pressed',o)});
const L=v?fqCherche(v):F.l.filter(l=>l.g===k);if(!L.length)out.appendChild(el('p','pvmeta','ما لقيت والو. جرب كلمة وحدة.'));L.forEach(l=>out.appendChild(li(l)))};
let tm=0;s.oninput=()=>{PV.fs=s.value;clearTimeout(tm);tm=setTimeout(dr,180)};dr();
p.appendChild(el('p','qrsr fqav','النصوص منقولة من كتب المالكية، ماشي مكتوبة بالذكاء الاصطناعي. العدد كيقدر يختلف من كتاب لكتاب. على شي حالة خاصة ديالك سول عالم.'));diSrc(p)}
/* titres d’abord, puis le texte des listes */
function fqCherche(q){const F=QR.fq,W=knMots(q).map(knRe);if(!W.length){const v=qrN(q);return F.l.filter(l=>qrN(l.t).includes(v))}const T=l=>knN(l.t+' '+fqMots(l)),X=l=>knN(fqP(l).map(p=>p.f||'').join(' '));
return F.l.map((l,i)=>{const t=T(l),x=X(l);let n=0;for(const r of W){const a=r.test(t)?5:r.test(x)?1:0;if(!a)return null;n+=a}return [l,n,i]}).filter(Boolean).sort((a,b)=>b[1]-a[1]||a[2]-b[2]).map(x=>x[0])}
/* mots de tous les jours pour chaque liste : seulement pour la recherche, jamais montrés */
const FQ_G={i:'الدين',t:'الطهارة',s:'الصلاة صلاة salat sala',w:'الصيام صيام الصوم رمضان siyam sawm ramadan',z:'الزكاة zakat',h:'الحج العمرة hajj'},FQ_M=[[/^(wudu)/,'الوضوء لوضو wudu wodo2 lwodo'],[/^ghusl/,'الغسل الجنابة ghusl'],[/^tay/,'التيمم tayammum'],[/^hayd/,'الحيض النفاس العادة الشهرية'],[/^islam/,'أركان قواعد arkan islam'],[/^iman/,'arkan iman'],[/^sahw/,'السهو نسيت'],[/^janaza/,'الميت'],[/^sawm-r/,'السفر المرض الحامل المرضع يفطر'],[/-f$/,'فرائض فروض أركان واجبات fara2id faraid'],[/-s$/,'سنن sunan'],[/-m$/,'فضائل مستحبات مندوبات fada2il'],[/-n$/,'نواقض مبطلات مفسدات يبطل كيبطل تبطل يفسد كيفسد ينقض كينقض كيفطر nawa9id nawaqid mobtilat'],[/-[cw]$/,'شروط chorot'],[/-k$/,'مكروهات makrohat'],[/-r$/,'أركان']];
const fqMots=l=>FQ_G[l.g]+' '+FQ_M.filter(m=>m[0].test(l.i)).map(m=>m[1]).join(' ');
/* les passages d’une partie : numérotés à la suite, le livre nommé dessous */
function fqPart(s){const d=el('div','adc fqs');if(s.t)d.appendChild(el('div','fqt',s.t));let n=0;s.p.forEach((p,i)=>{const L=el('ol');L.start=n+1;p.x.forEach(([a,t])=>{if(a){if(L.children.length)L.appendChild(el('li','fqi qrx',t));else d.appendChild(el('p','qrx fqi',t));return}n++;const x=el('li','qrx');x.append(el('i',null,qn(n)),el('span',p.k[0]==='Q'?'qrm':null,t));L.appendChild(x)});d.appendChild(L);
if(!s.p[i+1]||s.p[i+1].k!==p.k)d.appendChild(el('small','qrsr fqk',fqSrc(p.k)))});return d}
function fqListe(p,l){const F=QR.fq;qrTitre('الفرائض','على مذهب الإمام مالك');const h=el('div','adh fx');h.append(el('small',null,F.g.find(g=>g[0]===l.g)[1]),el('b','qrx',l.t));p.appendChild(h);l.s.forEach(s=>p.appendChild(fqPart(s)));
if(l.z)p.appendChild(el('p','fqz',l.z));
if(l.q.length||l.h.length){const o=el('div','snjb fqd');l.q.forEach(q=>{const b=el('button','pvb g','📖 '+qrDit(q));b.type='button';b.onclick=()=>qrVa(qrPg(q),q);o.appendChild(b)});l.h.forEach(x=>{const b=el('button','pvb g','🕌 الحديث');b.type='button';b.onclick=()=>fqHadith(x);o.appendChild(b)});p.append(el('div','pvl qrt','من القرآن والسنة'),o)}
if(l.v.length){const o=el('div','fqn');l.v.forEach(v=>{const [a,b]=F.nazm[v],r=el('div','qrx');r.append(el('span',null,a),el('span',null,b));o.appendChild(r)});p.append(el('div','pvl qrt','من نظم ابن عاشر'),o,el('small','qrsr','المرشد المعين على الضروري من علوم الدين، عبد الواحد بن عاشر'))}
const P=fqP(l).filter(x=>F.livres[x.k]),e=el('details','tbd');if(P.length){e.append(el('summary',null,'النص كامل كما فالكتاب'));P.forEach(x=>e.append(el('p','qrx',x.f),el('small','qrsr',fqSrc(x.k))));p.appendChild(e)}
p.appendChild(el('p','qrsr fqav','هادو نصوص للتعلم، ماشي فتوى. على شي حالة خاصة ديالك سول عالم.'));diSrc(p)}
DI_SRC.push(['الفرائض','على مذهب الإمام مالك. اللوائح منقولة كلمة بكلمة من أربعة كتب: مختصر الأخضري، متن العشماوية، القوانين الفقهية لابن جزي، والرسالة لابن أبي زيد القيرواني، وكل فقرة تقارنات مع نسخة ثانية من الكتاب. الأبيات من « المرشد المعين » لابن عاشر: الحروف تقارنو مع نسخة أخرى ولا مع شرح ميارة، والتشكيل من نسخة وحدة. تصلحو شي همزات وأخطاء ديال الطباعة على حساب النسخة الثانية. العناوين وشرح الكلمات الصعيبة مكتوبين فالتطبيق.']);
