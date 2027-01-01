/* العلم : théories, lois, hypothèses et modèles de toutes les sciences, expliqués en arabe standard simple.
   Le texte vient de ilm/ilm.json, fait par tools/ilm.mjs à partir de tools/ilm/*.txt ; il est écrit à la main, jamais demandé à l’IA du téléphone. Lu une fois, puis gardé hors ligne (alLire, empreinte IM_SHA).
   Une fiche : i identifiant, g domaine, k statut, t nom, e/f noms anglais et français, w qui, y année (~ approchée), b l’idée en une phrase, s explication (un paragraphe par ligne), m exemple, d preuves, h limites, x mots de recherche, a page Wikipédia arabe (sinon p, anglaise).
   PV.d.il = {v:{id:1} lues, fv:[{id}] favoris}. PV.il = {g domaine | '*' tout | 'fv', k statut, q recherche, o fiche ouverte, y défilement de la liste}. */
/* empreinte écrite par tools/version.mjs */
const IM_SHA={'ilm.json':'b08aabf18e740250163f4709e76d3b4ad0e7e41b7b2030c4eb598b67c3587b70'};
const IM_N=302;/* nombre de fiches, vérifié par tests/ilm.test.cjs : montré avant que le fichier soit lu */
const IM_K={k:['نظرية مؤكدة','تدعمها أدلة قوية، ويعمل بها العلماء اليوم.'],q:['قانون أو مبرهنة','قيس مرات كثيرة، أو بُرهن بالرياضيات.'],n:['نموذج','طريقة مفيدة للفهم، وليست الحقيقة كلها.'],j:['فيها نقاش','لم يتفق عليها العلماء بعد.'],f:['فرضية','فكرة لها ما يبررها، لكنها لم تتأكد بعد.'],x:['تجاوزها العلم','كانت منتشرة، ثم تبين أنها خاطئة أو ناقصة.']};
const IM={},ilD=()=>PV.d.il||(PV.d.il={}),ilLu=i=>!!((PV.d.il||{}).v||{})[i],ilFv=i=>((PV.d.il||{}).fv||[]).some(x=>x.id===i),ilNb=n=>alNb(n,'وحدة','جوج','ديال النظريات','نظرية');
const ilTout=()=>IM.p||(IM.p=(async()=>{const o=JSON.parse(new TextDecoder().decode(await alLire('ilm','ilm.json',IM_SHA['ilm.json'])));IM.d=o.d;IM.t=o.t;IM.i=Object.fromEntries(o.t.map(c=>[c.i,c]))})().catch(e=>{IM.p=null;throw e}));
const ilDom=k=>IM.d.find(d=>d[0]===k),ilAn=y=>{if(!y)return '';const n=+y.replace('~',''),a=n<0?-n+' قبل الميلاد':n+(n<1000?' م':'');return (y[0]==='~'?'تقريبا ':'')+a};
const ilQui=c=>[c.w.replace(/, /g,'، '),ilAn(c.y)].filter(Boolean).join(' · ');
/* la même fiche toute la journée ; une fiche pas encore lue d’abord */
function ilJour(){const n=alDayN(today()),N=IM.t.length;let k=n*97%N;if(IM.jr&&IM.jr[0]===n)return IM.i[IM.jr[1]];for(let i=0;i<N&&ilLu(IM.t[k].i);i++)k=(k+1)%N;IM.jr=[n,IM.t[k].i];return IM.t[k]}
/* titre d’abord, puis noms et mots de recherche, puis le texte */
const ilT=c=>[knN(c.t+' '+c.e+' '+(c.f||'')),knN(c.x+' '+c.w+' '+(c.a||'')+' '+ilDom(c.g)[1]+' '+IM_K[c.k][0]),knN([c.b,c.s,c.m,c.d,c.h].join(' '))];
/* « نظرية ماسلو », « فرضية غايا » : le mot commun ne compte que s’il est seul */
const IM_G=/^(?:نظري|فرضي|قانون|قوانين|مبد|مبدا|مبرهن|حدسي|theor|hypoth|theory|theorie|hypothesis|hypothese|loi|law)/;
function ilCherche(q){const M=knMots(q),P=M.filter(m=>!IM_G.test(m)),W=(P.length?P:M).map(knRe);if(!W.length)return [];IM.ix=IM.ix||IM.t.map(ilT);
return IM.t.map((c,i)=>{let n=0;for(const r of W){const a=r.test(IM.ix[i][0])?6:r.test(IM.ix[i][1])?3:r.test(IM.ix[i][2])?1:0;if(!a)return null;n+=a}return [c,n,i]}).filter(Boolean).sort((a,b)=>b[1]-a[1]||a[2]-b[2]).map(x=>x[0])}
/* ---- l’écran ---- */
const ilHaut=y=>{const b=$('#pv .pvc');if(b)b.scrollTop=y||0};
function ilVa(i){const b=$('#pv .pvc'),e=PV.il=PV.il||{};if(!e.o)e.y=b?b.scrollTop:0;e.o=i;const D=ilD();D.v=D.v||{};if(!D.v[i]){D.v[i]=1;pvSv()}PV.rr();ilHaut()}
function ilRetour(){const e=PV.il;if(!e)return false;if(e.o){const y=e.y;e.o=null;PV.rr();ilHaut(y);return true}if(e.g||e.q){PV.il=null;PV.rr();ilHaut();return true}return false}
const ilPt=k=>{const s=el('i','ilp');s.dataset.k=k;return s};
function ilLigne(c){const b=alLigne(ilDom(c.g)[2],c.t,'',{s:'il',fn:()=>ilVa(c.i)}),s=el('small'),x=b.querySelector('.allt');b.dataset.i=c.i;s.append(ilPt(c.k),IM_K[c.k][0]);if(c.y)s.append(' · '+ilAn(c.y));if(ilLu(c.i))s.append(' · قريتيها');x.append(s);return b}
function ilVue(bd,re){if(IM.t){ilEcran(bd,re);return}const w=alVide('🔬','كنحل العلم…');w.dir='rtl';bd.append(w);
ilTout().then(()=>{if(PV.d&&PV.tab==='il')PV.rr()}).catch(e=>{if(!w.isConnected)return;w.lastChild.textContent=/empreinte/.test(e.message)?'الملف ديال العلم وصل ناقص. عاود من بعد.':'المرة الأولى خاصها الإنترنت (400 Ko تقريبا). من بعد كتخدم بلا إنترنت.';const b=el('button','pvb','عاود');b.onclick=re;w.append(b)})}
function ilEcran(bd,re){const e=PV.il=PV.il||{};if(e.o&&IM.i[e.o])return ilPage(bd,IM.i[e.o],re);
const lb=el('label','alchi'),i=el('input'),out=el('div','ilo');lb.append(el('span',null,'🔎'),i);i.type='search';i.autocomplete='off';i.enterKeyHint='search';i.dir='auto';i.placeholder='مثلا: الجاذبية، Einstein، ماسلو';i.setAttribute('aria-label','قلب فالعلم');i.value=e.q||'';bd.append(lb,out);
const dr=()=>{out.innerHTML='';e.q?ilTrouve(out,e.q):e.g?ilListe(out,e,dr):ilAccueil(out,re)};let t;i.oninput=()=>{clearTimeout(t);t=setTimeout(()=>{e.q=i.value.trim();if(out.isConnected)dr()},180)};dr()}
const ilBloc=(o,L)=>{const a=el('div','alli');a.append(...L);o.append(a)};
function ilTrouve(o,q){const L=ilCherche(q),A=()=>{const b=el('button','pvb g','💬 سول Alfred عليها');b.type='button';b.onclick=()=>pvoChat('شرح ليا: '+q);o.append(b)};
if(!L.length){const c=el('div','pvcard');c.append(el('p','pvp','ما لقيتهاش هنا. جرب سمية أخرى ولا بالفرنسية، ولا سول Alfred: غادي يجاوبك من عندو، ماشي من هاد القسم.'));o.append(c);A();return}
o.append(el('p','pvmeta plno',L.length+' '+(L.length<11?'نتائج':'نتيجة')));ilBloc(o,L.slice(0,40).map(ilLigne));if(L.length>40)o.append(el('p','pvmeta plno','زيد كلمة باش تنقص اللائحة.'));A()}
function ilAccueil(o,re){const j=ilJour(),c=el('button','iljr'),n=Object.keys(ilD().v||{}).filter(i=>IM.i[i]).length,F=(ilD().fv||[]).filter(x=>IM.i[x.id]);c.type='button';c.append(el('small',null,'نظرية اليوم · '+ilDom(j.g)[1]),el('b',null,j.t),el('span',null,j.b));c.onclick=()=>ilVa(j.i);o.append(c);
const va=g=>()=>{PV.il={g};PV.rr();ilHaut()};alTitre(o,'المجالات',n?'قريتي '+n+' من '+IM.t.length:IM.t.length+' نظرية وفرضية');
ilBloc(o,IM.d.map(d=>{const L=IM.t.filter(c=>c.g===d[0]),l=L.filter(c=>ilLu(c.i)).length,b=alLigne(d[2],d[1],ilNb(L.length)+(l?' · قريتي '+l:''),{s:'il',fn:va(d[0])});b.dataset.g=d[0];return b}));
const P=[alLigne('📚','كلشي','كل المجالات مجموعين، وكتقدر تختار غير الفرضيات مثلا',{s:'il',fn:va('*')})];if(F.length)P.unshift(alLigne('⭐','المفضلة',ilNb(F.length),{s:'il',fn:va('fv')}));ilBloc(o,P);
const h=el('details','pvcard ildf'),s=el('summary',null,'ما الفرق بين النظرية والفرضية؟');h.append(s,el('p','pvp','في الكلام العادي تعني «نظرية» مجرد رأي. أما في العلم فالفرضية هي الفكرة قبل أن تُختبر جيدًا، والنظرية تفسير كبير نجح في تجارب كثيرة. والقانون يصف ما يقع، والنظرية تشرح لماذا يقع. وحتى النظرية المؤكدة قد تتغير إذا ظهر دليل جديد.'));
Object.entries(IM_K).forEach(([k,x])=>{const p=el('p','pvp ilk');p.append(ilPt(k),el('b',null,x[0]+': '),x[1]);h.append(p)});o.append(h,el('p','pvmeta plno','هذه ليست كل النظريات الموجودة، بل أهمها في كل مجال. الشرح مكتوب بعربية مبسطة، والأسماء والتواريخ قورنت مع Wikipedia.'))}
function ilListe(o,e,dr){const T=e.g==='*'?IM.t:e.g==='fv'?(ilD().fv||[]).map(x=>IM.i[x.id]).filter(Boolean):IM.t.filter(c=>c.g===e.g),n=k=>T.filter(c=>c.k===k).length,g=el('div','pvch ilf');
alTitre(o,e.g==='*'?'كل المجالات':e.g==='fv'?'المفضلة':ilDom(e.g)[1],T.length+'');if(e.k&&!n(e.k))e.k='';
[['','كلشي'],...Object.entries(IM_K).filter(([k])=>n(k)).map(([k,x])=>[k,x[0]+' '+n(k)])].forEach(([k,l])=>{const b=el('button',(e.k||'')===k?'on':'',l);b.type='button';b.dataset.k=k;b.setAttribute('aria-pressed',(e.k||'')===k);b.onclick=()=>{e.k=k;dr()};g.append(b)});if(T.length>1)o.append(g);
if(!T.length){o.append(el('p','alnul','مازال ما عندك حتى مفضلة.'));return}if(e.k)o.append(el('p','pvmeta plno',IM_K[e.k][1]));ilBloc(o,T.filter(c=>!e.k||c.k===e.k).map(ilLigne))}
/* une fiche ; le nom arabe, puis les noms anglais et français dans leur sens de lecture */
function ilCorps(c){const o=[];[['b','الفكرة باختصار'],['s','الشرح'],['m','مثال'],['d','لماذا يثق بها العلماء؟'],['h',c.k==='x'?'لماذا تخلى عنها العلماء؟':c.k==='f'?'لماذا ما زالت فرضية؟':'الحدود والنقد']].forEach(([k,t])=>{if(!c[k])return;const s=el('section','ils '+k);s.append(el('h3',null,k==='d'&&(c.k==='f'||c.k==='j')?'ما الذي يدعمها؟':t),...c[k].split('\n').map(x=>el('p',null,x)));o.push(s)});return o}
function ilPage(bd,c,re){const d=ilDom(c.g),L=IM.t.filter(x=>x.g===c.g),i=L.indexOf(c),a=el('article','ilpg'),h=el('header'),t=el('div','ilt'),f=el('button','pvi ilfv');f.type='button';
const fv=()=>{const o=ilFv(c.i);f.textContent=o?'★':'☆';f.classList.toggle('on',o);f.setAttribute('aria-pressed',o);f.setAttribute('aria-label',(o?'حيد من المفضلة: ':'زيد للمفضلة: ')+c.t)};fv();f.onclick=()=>{const D=ilD();D.fv=ilFv(c.i)?D.fv.filter(x=>x.id!==c.i):[...(D.fv||[]),{id:c.i}];pvSv();fv();toast(ilFv(c.i)?'تزادت للمفضلة':'تحيدات من المفضلة')};
t.append(el('small',null,d[1]),el('h2',null,c.t));h.append(t,f);const n=el('p','iln');[c.e,c.f!==c.e&&c.f].filter(Boolean).forEach(x=>{const b=el('bdi',null,x);b.dir='ltr';n.append(b)});a.append(h,n,...[swFig('ilm',c)].filter(Boolean));
if(c.w||c.y){const q=el('p','ilq');if(c.w){const b=el('bdi',null,c.w);b.dir='ltr';q.append(b)}if(c.y)q.append(el('span',null,ilAn(c.y)));a.append(q)}
const k=el('p','ilst');k.dataset.k=c.k;const kx=el('span');kx.append(el('b',null,IM_K[c.k][0]+'. '),IM_K[c.k][1]);k.append(ilPt(c.k),kx);a.append(k,...ilCorps(c));
const s=el('button','pvb','💬 سول Alfred عليها');s.type='button';s.onclick=()=>pvoChat('شرح ليا كثر « '+c.t+' » ('+c.e+')');const w=el('a','pvb g ilw','🌐 زيد قرا فـ Wikipedia'+(c.a?'':' (بالإنجليزية)'));w.href='https://'+(c.a?'ar':'en')+'.wikipedia.org/wiki/'+encodeURIComponent((c.a||c.p||c.e).replace(/ /g,'_'));w.target='_blank';w.rel='noopener noreferrer';a.append(s,w);
const v=el('div','ilnv');[[L[i-1],'اللي قبل'],[L[i+1],'اللي من بعد']].forEach(([x,l])=>{if(!x)return;const b=el('button');b.type='button';b.append(el('small',null,l),el('b',null,x.t));b.onclick=()=>ilVa(x.i);v.append(b)});a.append(v);bd.append(a)}
AL_V.il=['العلم',(b,r)=>ilVue(b,r)];AL_HD.il=()=>IM_N+' نظرية وفرضية مشروحين';
AL_GR.find(g=>g[0]==='ديني وعلمي')[1].push(['il','🔬','العلم',D=>{const n=Object.keys((D.il||{}).v||{}).length;return n?'قريتي '+n+' من '+IM_N:'نظريات وفرضيات فكل المجالات، مشروحين'},'science sciences theorie theories hypothese hypotheses علوم نظرية نظريات فرضية فرضيات فيزياء كيمياء بيولوجيا علم النفس اقتصاد رياضيات فلسفة physique chimie biologie psychologie economie maths philosophie']);
