/* كلمات متقاطعة : mots croisés en arabe, sans IA ni réseau. Les 180 grilles sont dans mots/grilles.json, faites par tools/mots.mjs à partir de mots/mots.txt ; aucun mot ne revient d’une grille à l’autre.
   Une grille = {n:niveau 1..10, w, h, m:[[mot, définition, x depuis la droite, y, 0 أفقي | 1 عمودي]]}. Fenêtre et fin de partie : js/71.
   Fini : PV.d.pl.km = {f:{numéro:[étoiles, secondes, aides]}, nv:niveau ouvert, v:1 mot juste signalé tout de suite}. En cours : localStorage alf-km, {d:dernière grille, g:{numéro:{L:{case:lettre}, r:{case:1} données, a:aides, t:secondes}}}. */
const kmG=()=>{const D=plD();D.km=D.km||{};const G=D.km;G.f=G.f||{};if(G.v==null)G.v=1;return G};
let KM=null;const kmLit=async()=>{if(KM)return KM;const r=await fetch('mots/grilles.json');if(!r.ok)throw Error('mots');return KM=await r.json()};
const kmS=()=>{const e=plLit('alf-km');return e?e.S:{g:{}}};
/* الهمزة ما كتحسبش ; ى = ي et ة = ه au clavier, la bonne lettre s’affiche une fois le mot juste */
const kmPli=c=>({'أ':'ا','إ':'ا','آ':'ا','ى':'ي','ة':'ه','ؤ':'و','ئ':'ي'}[c]||c);
const KM_REG=['كل خانة فيها حرف واحد. كتب الكلمة اللي كيوصفها التعريف: أفقي من اليمن لليسر، عمودي من الفوق للتحت.','ملي كيتلاقاو جوج كلمات، الحرف اللي فالخانة كيصلح لبجوج.','الهمزة فوق الألف ما كتحسبش: كتب ا بلاصة أ ولا إ ولا آ. حتى ه بلاصة ة، وي بلاصة ى مقبولين.','الكلمات كيتكتبو بلا تشكيل. إلا كانت السمية من جوج كلمات، كيكتبو لاصقين بلا خاوي بيناتهم، والتعريف كيقولها ليك.','الحروف الخضرين صحاح وكيتنقزو بوحدهم: كتب غير الحروف اللي ناقصين.',
'💡 حرف: كيعطيك حرف واحد. 🔑 كلمة: كتعمر الكلمة كاملة. ✔ تحقق: كيوريك الحروف الغالطين.','3 نجوم: بلا حتى مساعدة. نجمتين: من مساعدة وحدة حتى لثلاثة. نجمة: كثر. الكلمة كاملة كتحسب بثلاثة.','كاينين 10 مستويات، فكل واحد 18 شبكة. كتبدا بكلمات ساهلين وشبكات صغار، وكتزاد الصعوبة.','حتى كلمة وحتى تعريف ما كيتعاودو بين شبكة وشبكة. إلا عاودتي نفس الشبكة، كتلقى نفس الكلمات.'];
const KM_NV=18,kmTemps=s=>Math.floor(s/60)+':'+String(Math.round(s)%60).padStart(2,'0'),kmEt=n=>'★'.repeat(n)+'☆'.repeat(3-n);
const kmFaites=()=>Object.keys(kmG().f).length;
/* la première grille pas encore finie, à partir de i */
const kmSuite=i=>{const f=kmG().f;for(let k=0;k<KM.length;k++){const j=(i+k)%KM.length;if(!f[j])return j}return -1};
function kmPage(bd,re){const G=kmG();if(!KM){const p=el('p','pvmeta','كنوجد الشبكات…');bd.append(p);kmLit().then(()=>{if(p.isConnected)re()}).catch(()=>{p.textContent='ما قدرتش نقرا الشبكات. حل Alfred مرة وحدة بالإنترنت وعاود.'});return}
const S=kmS(),n=kmFaites(),et=Object.values(G.f).reduce((a,x)=>a+x[0],0),en=S.d!=null&&S.g[S.d]&&!G.f[S.d]?S.d:null,p=en!=null?en:kmSuite(0),nv=G.nv||(p<0?1:KM[p].n);
const c=el('div','pvcard kmre'),b=el('div','kmba'),i=el('i');i.style.width=100*n/KM.length+'%';b.append(i);c.append(el('b',null,n?'حليتي '+n+' من '+KM.length+' شبكة':KM.length+' شبكة كتسناك'),b,el('small','pvmeta',n?et+' نجمة من '+KM.length*3:'10 مستويات، وحتى كلمة ما كتعاود'));bd.append(c);
if(p>=0)bd.append(plBtn(en!=null?'كمل الشبكة '+(p+1):n?'الشبكة الجاية: '+(p+1):'✏️ بدا اللعب','yggo',()=>kmJeu(p)));
alTitre(bd,'المستوى');const s=el('div','kmni');for(let k=1;k<=KM.length/KM_NV;k++){const d=KM.filter((g,j)=>g.n===k&&G.f[j]).length,x=el('button',k===nv?'on':'');x.type='button';x.setAttribute('aria-pressed',k===nv);x.append(el('b',null,String(k)),el('small',null,d===KM_NV?'✓':d+'/'+KM_NV));x.onclick=()=>{G.nv=k;pvSv();re()};s.append(x)}bd.append(s);
const g=el('div','kmgr');KM.forEach((q,j)=>{if(q.n!==nv)return;const f=G.f[j],x=el('button',f?'ok':S.g[j]?'en':'');x.type='button';x.setAttribute('aria-label','الشبكة '+(j+1)+(f?'، محلولة، '+f[0]+' نجوم':S.g[j]?'، بديتيها':''));x.append(el('b',null,String(j+1)),el('small',null,f?kmEt(f[0]):S.g[j]?'بديتي':alNb(q.m.length,'كلمة','جوج كلمات','كلمات','كلمة')));x.onclick=()=>f&&!S.g[j]?ask('هاد الشبكة حليتيها فـ '+kmTemps(f[1])+'. تعاودها من الأول؟ أحسن نتيجة كتبقى.',()=>kmJeu(j)):kmJeu(j);g.append(x)});bd.append(g);
plSeg(bd,'ملي تكمل كلمة صحيحة',[[1,'وريني نيشان'],[0,'خليني نتحقق بوحدي']],G.v,k=>G.v=k);
bd.append(plBtn('📖 كيفاش كتلعب','g',()=>plRegles('الكلمات المتقاطعة',KM_REG)))}
const KM_CL=['ضصثقفغعهخحج','شسيبلاتنمكط','ئءؤرةوزظدذ'];
function kmJeu(i){const g=KM[i],G=kmG(),S=kmS(),X=plTable('plkm','الشبكة '+(i+1)+' · المستوى '+g.n,()=>menu()),w=X.w;S.d=i;const E=S.g[i]=S.g[i]||{L:{},r:{},a:0,t:0};let fini=0,der=Date.now();
/* cases : bonne lettre (deux formes d’alif qui se croisent : ا), mots qui passent, numéro */
const C=new Map(),M=g.m.map(([m,d,x,y,a],k)=>({k,m,d,a,n:0,c:[...m].map((l,j)=>{const q=(x+(a?0:j))+','+(y+(a?j:0)),o=C.get(q);if(o){if(o.l!==l)o.l=kmPli(l);o.m.push(k)}else C.set(q,{l,m:[k],x:x+(a?0:j),y:y+(a?j:0)});return q})}));
let no=0;const ordre=[...C.entries()].sort((a,b)=>a[1].y-b[1].y||a[1].x-b[1].x);ordre.forEach(([q,c])=>{const L=M.filter(m=>m.c[0]===q);if(L.length){c.n=++no;L.forEach(m=>m.n=no)}});
const liste=[...M].sort((a,b)=>a.a-b.a||a.n-b.n),bonne=q=>!!E.L[q]&&kmPli(E.L[q])===kmPli(C.get(q).l),juste=m=>m.c.every(bonne);
const sur=new Set();/* cases verrouillées : mot juste signalé, ou lettre donnée */
const scelle=()=>{sur.clear();Object.keys(E.r).forEach(q=>sur.add(q));if(G.v||fini)M.forEach(m=>{if(juste(m))m.c.forEach(q=>sur.add(q))});sur.forEach(q=>E.L[q]=C.get(q).l)};
let cur=liste[0],pos=0,faux=new Set();
const zone=el('div','kmzo'),gr=el('div','kmca'),bar=el('div','kmde'),aide=el('div','kmai'),cl=el('div','kmcl'),B=new Map();gr.style.setProperty('--w',g.w);gr.style.setProperty('--h',g.h);
ordre.forEach(([q,c])=>{const b=el('button','kmc');b.type='button';b.tabIndex=-1;b.style.gridColumn=c.x+1;b.style.gridRow=c.y+1;if(c.n)b.append(el('i',null,String(c.n)));b.append(el('b'));b.onclick=()=>{const ici=cur.c[pos]===q,L=c.m.map(k=>M[k]);let m=L.find(z=>z===cur)||L[0];if(ici&&L.length>1)m=L.find(z=>z!==cur);else if(!L.includes(cur)&&L.length>1)m=L.find(z=>z.c[0]===q)||L.find(z=>!juste(z))||L[0];va(m,m.c.indexOf(q))};B.set(q,b);gr.append(b)});
const pv=el('button','kmfl'),nx=el('button','kmfl'),tx=el('button','kmtx');pv.type=nx.type=tx.type='button';pv.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg>';nx.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5 8 12l7 7"/></svg>';pv.setAttribute('aria-label','التعريف اللي قبل');nx.setAttribute('aria-label','التعريف الجاي');tx.setAttribute('aria-live','polite');
const pas=s=>{const j=liste.indexOf(cur);va(liste[(j+s+liste.length)%liste.length])};pv.onclick=()=>pas(-1);nx.onclick=()=>pas(1);tx.onclick=()=>definitions();bar.append(pv,tx,nx);
const outil=(l,f,al)=>{const b=el('button','kmou',l);b.type='button';if(al)b.setAttribute('aria-label',al);b.onclick=()=>{if(!fini)f()};aide.append(b)};
outil('💡 حرف',()=>{const L=cur.c.filter(q=>!bonne(q));if(!L.length)return;const q=bonne(cur.c[pos])?L[0]:cur.c[pos];E.a++;E.r[q]=1;E.L[q]=C.get(q).l;faux.delete(q);pos=cur.c.indexOf(q);apres()},'عطيني حرف');
outil('🔑 كلمة',()=>{if(juste(cur))return;ask('نعمر ليك هاد الكلمة كاملة؟ كتحسب بثلاثة ديال المساعدات.',()=>{E.a+=3;cur.c.forEach(q=>{E.r[q]=1;E.L[q]=C.get(q).l;faux.delete(q)});apres()})},'عطيني الكلمة');
outil('✔ تحقق',()=>{const K=[...C.keys()].filter(q=>E.L[q]);if(!K.length)return toast('مازال ما كتبتي والو.');faux=new Set(K.filter(q=>!bonne(q)));E.a++;garde();dessine();toast(faux.size?alNb(faux.size,'حرف واحد غالط','جوج حروف غالطين','حروف غالطين','حرف غالط'):'كلشي اللي كتبتي صحيح ✓')},'تحقق من الحروف');
outil('☰ التعريفات',()=>definitions());
KM_CL.forEach((r,j)=>{const d=el('div');[...r].forEach(l=>{const b=el('button',null,l);b.type='button';b.onclick=()=>ecrit(l);d.append(b)});if(j===2){const b=el('button','kmef','⌫');b.type='button';b.setAttribute('aria-label','مسح');b.onclick=()=>efface();d.append(b)}cl.append(d)});
zone.append(gr);w.append(zone,bar,aide,cl);
function va(m,p){cur=m;if(p==null){p=m.c.findIndex(q=>!E.L[q]);if(p<0)p=0}pos=p;dessine();const b=B.get(m.c[pos]);if(b.scrollIntoView&&(zone.scrollHeight>zone.clientHeight+2))b.scrollIntoView({block:'nearest'})}
function dessine(){B.forEach((b,q)=>{const c=C.get(q);b.lastChild.textContent=E.L[q]||'';b.className='kmc'+(cur.c.includes(q)&&!fini?' mo':'')+(cur.c[pos]===q&&!fini?' ici':'')+(sur.has(q)?' ok':'')+(E.r[q]?' do':'')+(faux.has(q)?' fx':'');b.setAttribute('aria-label',(c.n?c.n+'، ':'')+(E.L[q]||'خاوية'))});
legende()}
function legende(){tx.innerHTML='';tx.append(el('small',null,cur.n+' '+(cur.a?'عمودي':'أفقي')+' · '+alNb(cur.c.length,'حرف','جوج حروف','حروف','حرف')),el('span',null,cur.d))}
const garde=()=>{const t=Date.now();if(!fini){E.t+=Math.min(90,Math.max(0,(t-der)/1000));der=t;plGarde('alf-km',S)}};
function ecrit(l){if(fini)return;const q=cur.c[pos];if(!sur.has(q)){E.L[q]=l;faux.delete(q)}/* case suivante à remplir ; une case déjà pleine est sautée seulement si elle est sûre */let p=pos+1;while(p<cur.c.length&&sur.has(cur.c[p]))p++;if(p<cur.c.length)pos=p;apres()}
function efface(){if(fini)return;let q=cur.c[pos];if(!E.L[q]||sur.has(q)){let p=pos-1;while(p>=0&&sur.has(cur.c[p]))p--;if(p<0)return;pos=p;q=cur.c[pos]}delete E.L[q];faux.delete(q);garde();dessine()}
function apres(){const av=sur.size,etait=cur.c.every(q=>sur.has(q));scelle();garde();if(M.every(juste))return fin();
if(sur.size>av&&!etait&&cur.c.every(q=>sur.has(q))){if(navigator.vibrate)navigator.vibrate(18);const j=liste.indexOf(cur);for(let k=1;k<=liste.length;k++){const m=liste[(j+k)%liste.length];if(!juste(m)){va(m);return}}}
if(sur.has(cur.c[pos])){const p=cur.c.findIndex(q=>!sur.has(q));if(p>=0)pos=p}
if([...C.keys()].every(q=>E.L[q])&&!w._pl){w._pl=1;toast('عمرتي كلشي، ولكن باقي شي حرف غالط.')}else if(![...C.keys()].every(q=>E.L[q]))w._pl=0;dessine()}
function definitions(){pvPanel('التعريفات',(p,close)=>{[0,1].forEach(a=>{p.append(el('h3','kmh',a?'عمودي':'أفقي'));const d=el('div','kmli');liste.filter(m=>m.a===a).forEach(m=>{const b=el('button',m===cur?'on':'');b.type='button';if((G.v||fini)&&juste(m))b.classList.add('ok');b.append(el('b',null,String(m.n)),el('span',null,m.d),el('small',null,String(m.c.length)));b.onclick=()=>{close();va(m)};d.append(b)});p.append(d)})})}
function fin(){fini=1;const t=Math.round(E.t),e=E.a?E.a<=3?2:1:3,a=G.f[i];scelle();dessine();delete S.g[i];delete S.d;plGarde('alf-km',S);if(!a||e>a[0]||e===a[0]&&t<a[1])G.f[i]=[e,t,E.a];G.nv=0;pvSv();const s=kmSuite(i+1),nf=KM.filter((q,j)=>q.n===g.n&&!G.f[j]).length;
const L=[kmEt(e)+' · '+kmTemps(t),E.a?alNb(E.a,'مساعدة وحدة','جوج مساعدات','مساعدات','مساعدة'):'بلا حتى مساعدة. برافو!'];if(!a&&!nf)L.push('كملتي المستوى '+g.n+' كامل! 🏆');if(s<0)L.push('حليتي الشبكات كاملين.');
setTimeout(()=>{if(w.isConnected)plFin(w,true,'محلولة! ✏️',L,[...(s>=0?[plBtn('الشبكة الجاية','',()=>{w.remove();kmJeu(s)})]:[]),plBtn('شوف الحل','g',()=>w.querySelector('.ygfin').remove()),plBtn('خرج','g',()=>w._sort())])},matchMedia('(prefers-reduced-motion: reduce)').matches?50:500)}
function menu(){pvPanel('الشبكة '+(i+1),(p,c)=>{p.append(plBtn('📖 كيفاش كتلعب','g',()=>{c();plRegles('الكلمات المتقاطعة',KM_REG)}));if(!fini)p.append(plBtn('🧽 مسح الشبكة وبدا من الأول','r',()=>ask('نمسح كلشي اللي كتبتي فهاد الشبكة؟',()=>{c();const a=E.a;E.L={};E.r={};faux=new Set();/* les aides déjà prises restent comptées */E.a=a;scelle();va(liste[0],0);garde()})))})}
w._close=()=>{garde();w._sort()};
/* la case la plus grande qui tient ; en dessous de 27 px on fait défiler */
const taille=()=>{/* la place de la plus longue définition est réservée : la grille ne bouge pas d’un mot à l’autre */bar.style.minHeight='';let hb=0;const c0=cur;for(const m of liste){cur=m;legende();hb=Math.max(hb,bar.offsetHeight)}cur=c0;legende();bar.style.minHeight=hb+'px';const W=zone.clientWidth-4,H=zone.clientHeight-4;gr.style.setProperty('--c',Math.max(27,Math.min(46,Math.floor((W-(g.w-1)*2)/g.w),Math.floor((H-(g.h-1)*2)/g.h)))+'px')};
const touche=e=>{if(!w.isConnected)return ferme();const L=document.querySelectorAll('#pv .pvs');if(L[L.length-1]!==w||fini||e.ctrlKey||e.metaKey)return;const k=e.key;if(k==='Backspace'){e.preventDefault();efface()}else if(/^[ء-ي]$/.test(k)&&k!=='ـ'){e.preventDefault();ecrit('أإآ'.includes(k)?'ا':k==='ى'?'ي':k)}else if(k==='Tab'){e.preventDefault();pas(e.shiftKey?-1:1)}else if(/^Arrow/.test(k)){e.preventDefault();const c=C.get(cur.c[pos]),q=(c.x+(k==='ArrowLeft')-(k==='ArrowRight'))+','+(c.y+(k==='ArrowDown')-(k==='ArrowUp'));if(C.has(q)){const v=/Up|Down/.test(k)?1:0,z=C.get(q).m.map(j=>M[j]);const m=z.find(j=>j.a===v)||z[0];va(m,m.c.indexOf(q))}}};
const cache=()=>{if(!w.isConnected)return ferme();if(document.hidden)garde();else der=Date.now()};
const ferme=()=>{removeEventListener('keydown',touche);removeEventListener('resize',taille);document.removeEventListener('visibilitychange',cache)};
addEventListener('keydown',touche);addEventListener('resize',taille);document.addEventListener('visibilitychange',cache);
w._km={E,C,M};scelle();taille();va(liste.find(m=>!juste(m))||liste[0]);garde();if(M.every(juste))fin()}
AL_V.km=['الكلمات المتقاطعة',(b,r)=>kmPage(b,r)];AL_HD.km=()=>{const n=kmFaites();return n?'حليتي '+n+' شبكة':'180 شبكة بالعربية، بلا تكرار'};
AL_GR.find(g=>g[0]==='وقت الراحة')[1].push(['km','✏️','الكلمات المتقاطعة',()=>{const n=kmFaites();return kmS().d!=null?'شبكة كتسناك':n?'حليتي '+n+' من 180':'180 شبكة بالعربية، من الساهل للصعيب'},'kalimat mota9ati3a mots croises crossword كلمات متقاطعة شبكة مسهمة ألغاز الغاز تعريفات']);
