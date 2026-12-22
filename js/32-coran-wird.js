/* القرآن الكريم : الختمة (ورد كل نهار) والحفظ. Aucune notification : tout se voit seulement en ouvrant Alfred.
   q.kh={id,d:début,n:jours,lu:dernière page lue,j:{d:jour,de:page atteinte au début de ce jour},x:1 si arrêtée} ; q.kf=[khatmas finies] ; q.hf=[{id,a:rang du verset,n:force 0-6,d:prochaine révision,v:déjà vu}] */
/* ---------- الختمة ---------- */
const qrKh=()=>{const k=qrD().kh;return k&&!k.x?k:null};
const qrJours=(a,b)=>Math.round((Date.parse(b)-Date.parse(a))/864e5);
const qrPages=n=>n===1?'صفحة وحدة':n===2?'جوج صفحات':qn(n)+(n>10?' صفحة':' صفحات'),qrAyas=n=>n===1?'آية وحدة':n===2?'جوج آيات':qn(n)+(n>10?' آية':' آيات');
/* le reste est repartagé chaque matin sur les jours qui restent : un jour manqué ne laisse pas de dette */
function qrWird(k){const t=today(),de=k.j&&k.j.d===t?k.j.de:k.lu,p=qrJours(k.d,t),r=Math.max(1,k.n-p),but=Math.ceil((604-de)/r);return {de,but,z:Math.min(604,de+but),fait:Math.max(0,k.lu-de),r,fin:addD(k.d,k.n-1),tard:p>=k.n}}
function qrLu(p){const q=qrD(),k=qrKh();if(!k)return;const t=today();if(!k.j||k.j.d!==t)k.j={d:t,de:k.lu};k.lu=p;if(p<k.j.de)k.j.de=p;if(p>=604){k.x=1;q.kf=q.kf||[];q.kf.push({id:k.id,d:k.d,f:t})}pvSv()}
const qrKhPrevu=(n,de)=>'تقريبا '+qrPages(Math.ceil((605-de)/n))+' فالنهار';
function qrKhForm(re){const q=qrD(),k=qrKh(),V={n:k?k.n:30};pvPanel(k?'الختمة':'ختمة جديدة',(p,close)=>{p.dir='rtl';p.appendChild(el('div','pvl','فشحال من يوم؟'));const c=el('div','pvch'),dit=el('p','pvp');p.appendChild(c);
const n=pvIn(p,'ولا كتب العدد',V.n,'','num'),de=pvIn(p,k?'آخر صفحة قريتي':'منين تبدا؟ الصفحة',k?k.lu:1,'','num');
const lis=()=>({n:Math.round(pvNum(n.value)),p:Math.round(pvNum(de.value))}),dr=()=>{const v=lis();[...c.children].forEach(b=>b.classList.toggle('on',+b.dataset.n===v.n));const d=k?v.p+1:v.p,r=k?Math.max(1,v.n-qrJours(k.d,today())):v.n;dit.textContent=v.n>=1&&d>=1&&d<=604?qrKhPrevu(r,d)+' · تسالي '+alDm(addD(k?k.d:today(),v.n-1)):''};
[[7,'سيمانة'],[30,'30 يوم'],[60,'شهرين'],[90,'3 شهور'],[180,'6 شهور'],[365,'عام']].forEach(([x,l])=>{const b=el('button',null,l);b.type='button';b.dataset.n=x;b.onclick=()=>{n.value=x;dr()};c.appendChild(b)});n.oninput=de.oninput=dr;p.appendChild(dit);dr();
const ok=el('button','pvb',k?'سجل':'بدا الختمة');ok.onclick=()=>{const v=lis();if(!(v.n>=1&&v.n<=1000)){toast('عدد الأيام من 1 حتى 1000');return}if(!(v.p>=(k?0:1)&&v.p<=(k?603:604))){toast('الصفحة ما صحيحاش');return}
if(k){k.n=v.n;if(v.p!==k.lu)qrLu(v.p);pvSv()}else{q.kh={id:'k'+Date.now(),d:today(),n:v.n,lu:v.p-1,j:{d:today(),de:v.p-1},x:0};pvSv()}close();re()};p.appendChild(ok);
if(k){const s=el('button','pvb g','وقف هاد الختمة');s.onclick=()=>pvAsk('نوقفو هاد الختمة؟',()=>{k.x=1;pvSv();close();re()});p.appendChild(s)}})}
function qrKhCarte(ix,re){const q=qrD(),k=qrKh(),F=(q.kf||[]).length;if(!k){const b=el('button','qrkh vide'),x=el('div');b.type='button';x.append(el('b',null,F?'بدا ختمة جديدة':'دير ختمة'),el('small',null,F?'ختمتي '+(F===1?'مرة وحدة':F===2?'جوج مرات':qn(F)+' مرات')+'، الله يتقبل.':'اختار المدة، ونقول ليك شحال تقرا كل نهار. بلا إشعارات.'));b.append(el('span','almd','📖'),x,el('i',null,'‹'));b.onclick=()=>qrKhForm(re);ix.appendChild(b);return}
const w=qrWird(k),c=el('div','qrkh'),x=el('div'),done=w.fait>=w.but,pc=Math.min(1,w.fait/w.but),r=el('span','qrrd');r.innerHTML='<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="27" fill="none" stroke="#ffffff1f" stroke-width="6"/><circle cx="32" cy="32" r="27" fill="none" stroke="var(--g1)" stroke-width="6" stroke-linecap="round" stroke-dasharray="'+(pc*169.6).toFixed(1)+' 200" transform="rotate(-90 32 32)"'+(pc?'':' opacity="0"')+'/></svg>';r.appendChild(el('b',null,done?'✓':qn(w.but-w.fait)));
x.append(el('b',null,done?'كملتي ورد اليوم 👏':'ورد اليوم: '+qrPages(w.but)),el('small',null,done?'وصلتي للصفحة '+qn(k.lu)+' من ٦٠٤':'من الصفحة '+qn(k.lu+1)+' حتى '+qn(w.z)),el('small',null,w.tard?'المدة سالات. تقدر تزيد فيها من « بدل ».':'بقاو '+(w.r===1?'اليوم فقط':w.r===2?'يومين':qn(w.r)+(w.r>10?' يوم':' أيام'))+' · تسالي '+alDm(w.fin)));
const h=el('div','qrkt');h.append(r,x);const f=el('div','qrkb'),g=el('button','pvb',done?'زيد قرا':'كمل الورد'),m=el('button','pvb g','بدل');g.onclick=()=>qrVa(k.lu+1);m.onclick=()=>qrKhForm(re);f.append(g,m);c.append(h,f);ix.appendChild(c)}
/* sous la page lue : une touche note la page et tourne */
function qrLuBar(w,p){const k=qrKh();if(!k)return;const d=el('div','qrlu');if(p<=k.lu)d.appendChild(el('span',null,'✓ مقرية فهاد الختمة'));else{const W=qrWird(k),b=el('button','pvb',p===k.lu+1?'✓ قريتها':'✓ وصلت حتى لهنا');b.type='button';
b.onclick=()=>{const av=W.fait<W.but;qrLu(p);if(p>=604){PV.qp=0;PV.rr();pvPanel('مبروك الختمة 🤲',x=>{x.dir='rtl';x.appendChild(el('p','pvp','ختمتي القرآن الكريم كامل. الله يتقبل منك، ويجعلو نور ليك.'))});return}if(av&&p-W.de>=W.but)toast('كملتي ورد اليوم 👏');qrVa(p+1)};d.append(b,el('small',null,W.fait>=W.but?'كملتي ورد اليوم':'ورد اليوم: '+qn(W.fait)+' من '+qn(W.but)))}w.appendChild(d)}
/* accueil d’Alfred : seulement s’il reste quelque chose aujourd’hui */
function qrHome(bd){const q=PV.d.qr;if(!q)return;const C=(ic,t,s,fn)=>{const b=el('button','pvcard alrit'),x=el('div');b.type='button';b.dir='rtl';b.dataset.s='q';x.append(el('b',null,t),el('small',null,s));b.append(el('span','alti',ic),x,el('i',null,'‹'));b.onclick=fn;bd.appendChild(b)},k=qrKh();
if(k){const w=qrWird(k);if(w.fait<w.but)C('📖','ورد اليوم','بقاو '+qrPages(w.but-w.fait)+' · من الصفحة '+qn(k.lu+1),()=>{PV.go('q');PV.qp=k.lu+1;PV.rr()})}
const n=qrDues().length;if(n)C('🧠','مراجعة الحفظ',qrAyas(n)+' كتسناك',()=>{PV.go('q');PV.qh=qrSerie(qrDues());PV.rr()})}
/* ---------- الحفظ ---------- */
const QR_IV=[1,3,7,16,35,90];/* jours avant la révision suivante, de plus en plus espacées */
const qrHf=i=>(qrD().hf||[]).find(h=>h.a===i),qrDues=()=>{const t=today();return (qrD().hf||[]).filter(h=>h.d<=t).map(h=>h.a).sort((a,b)=>a-b)},qrSerie=L=>({L:L.slice(),k:0,v:null,f:{},t:0});
function qrHfAjoute(L,par){const q=qrD();q.hf=q.hf||[];let k=0;L.forEach(i=>{if(!qrHf(i))q.hf.push({id:'h'+i,a:i,n:0,d:addD(today(),Math.floor(k++/par))})});return k}
/* 0 = oublié, 1 = hésité, 2 = su. Une révision faite en avance ne change la date que si elle rate. */
function qrNote(h,r,rate){const t=today();h.v=1;if(r===0){h.n=0;h.d=addD(t,1)}else if(r===1||rate){h.d=addD(t,1)}else if(h.d<=t){h.n=Math.min(6,h.n+1);h.d=addD(t,QR_IV[h.n-1])}pvSv()}
function qrHfForm(re){const T=QR.t;pvPanel('زيد آيات للحفظ',(p,close)=>{p.dir='rtl';p.appendChild(el('label','pvl','السورة'));const s=el('select');T.sourates.forEach((x,i)=>{const o=el('option',null,qn(i+1)+' · '+x[0]);o.value=i;s.appendChild(o)});s.setAttribute('aria-label','السورة');p.appendChild(s);
const a=pvIn(p,'من الآية',1,'','num'),z=pvIn(p,'حتى الآية','','','num'),j=pvIn(p,'شحال من آية جديدة فالنهار',5,'','num'),mx=()=>T.sourates[+s.value][2];s.onchange=()=>{a.value=1;z.value=mx()};s.value=113;s.onchange();
const b=el('button','pvb','زيدهم');b.onclick=()=>{const x=Math.round(pvNum(a.value)),y=Math.round(pvNum(z.value)),n=Math.round(pvNum(j.value));if(!(x>=1&&y>=x&&y<=mx())){toast('هاد السورة فيها '+mx()+' آية');return}if(!(n>=1)){toast('كتب شحال فالنهار');return}
const L=[];for(let i=x;i<=y;i++)L.push(T.deb[+s.value]+i-1);const k=qrHfAjoute(L,n);pvSv();toast(k?'تزادو '+k:'راهم ديجا كاينين');close();re()};p.appendChild(b)})}
function qrHfPage(out,re){const T=QR.t,q=qrD(),H=(q.hf||[]).slice().sort((a,b)=>a.a-b.a),D=qrDues(),va=L=>{PV.qh=qrSerie(L);PV.rr();const b=$('#pv .pvc');if(b)b.scrollTop=0};
if(D.length){const c=el('div','qrkh'),h=el('div','qrkt'),x=el('div');x.append(el('b',null,'اليوم: '+qrAyas(D.length)),el('small',null,'الجديد كتقراه وكتخبي كلماتو شوية بشوية، والقديم كتراجعو.'));h.append(el('span','almd','🧠'),x);const b=el('button','pvb','يالله نبداو');b.onclick=()=>va(D);c.append(h,b);out.appendChild(c)}
else if(H.length){const n=H.reduce((m,h)=>h.d<m?h.d:m,'9999');out.appendChild(el('p','pvmeta qrhm','اليوم ما كاين والو للمراجعة. الموعد الجاي: '+alDm(n)+'.'))}
else out.appendChild(alVide('🧠','اختار آيات بغيتي تحفظهم. كيتخباو الكلمات وكتكشفهم وحدة بوحدة، واللي صعاب كيرجعو ليك كتر.'));
const ad=el('button','pvb g','➕ زيد آيات للحفظ');ad.onclick=()=>qrHfForm(re);out.appendChild(ad);
/* versets qui se suivent dans une même sourate : une seule ligne */
const G=[];H.forEach(h=>{const g=G[G.length-1];if(g&&g[g.length-1].a===h.a-1&&qrSo(h.a)===qrSo(g[0].a))g.push(h);else G.push([h])});
G.forEach(g=>{const r=qrRef(g[0].a),z=qrRef(g[g.length-1].a),b=el('button','qrli'),x=el('span','qrlx'),su=g.filter(h=>h.n>=4).length,m=g.reduce((s,h)=>s+h.n,0)/g.length/6,nx=g.reduce((m,h)=>h.d<m?h.d:m,'9999');b.type='button';x.append(el('b',null,r.n+' '+qn(r.a)+(g.length>1?' - '+qn(z.a):'')),el('small',null,(su?'مثبتة '+qn(su)+' من '+qn(g.length):qrAyas(g.length))+' · المراجعة: '+(nx<=today()?'اليوم':alDm(nx))));const ba=el('em','qrfo'),i=el('i');i.style.width=Math.round(m*100)+'%';ba.appendChild(i);x.appendChild(ba);b.appendChild(x);
b.onclick=()=>pvPanel(r.n+' '+qn(r.a)+(g.length>1?' - '+qn(z.a):''),(p,close)=>{p.dir='rtl';const B=(l,c,fn)=>{const y=el('button','pvb'+c,l);y.onclick=fn;p.appendChild(y)};B('جرب راسك دابا','',()=>{close();va(g.map(h=>h.a))});B('حل الصفحة',' g',()=>{close();qrVa(qrPg(g[0].a),g[0].a)});B('حيدهم من الحفظ',' g',()=>pvAsk('نحيدو هاد الآيات من الحفظ؟',()=>{const S=new Set(g.map(h=>h.a));q.hf=q.hf.filter(h=>!S.has(h.a));pvSv();close();re()}))});out.appendChild(b)})}
/* une épreuve : niveau 0 = tout visible, 1 et 2 = une partie cachée, 3 = tout caché, on découvre mot à mot */
function qrEpreuve(bd,re){const T=QR.t,q=qrD(),S=PV.qh;if(S.k>=S.L.length){PV.qh=null;PV.qt='h';toast('كملتي المراجعة 👏');return qrPage(bd,re)}
const i=S.L[S.k],h=qrHf(i)||{n:0,d:'9999'},r=qrRef(i);if(S.v==null)S.v=h.v?3:0;qrTitre('الحفظ',qn(S.k+1)+' من '+qn(S.L.length)+' · سورة '+r.n);
const w=el('div','qrw ep'+(q.nuit?' nuit':'')),pg=el('div','qrpg'),tx=el('div','qrtx');w.dir='rtl';w.style.setProperty('--qf',(QR_TA[q.fs==null?2:q.fs]||27)+'px');pg.append(el('div','qrep','سورة '+r.n+' · الآية '+qn(r.a)));
if(r.a>1){const P=T.ayat[i-1].split(' ').filter(m=>m!=='۞');pg.appendChild(el('div','qrav0 qrm',(P.length>8?'… ':'')+P.slice(-8).join(' ')+' \u06dd'+qn(r.a-1)))}else pg.appendChild(el('div','qrav0','أول السورة'));
const par=el('p','qrm'),W=[];T.ayat[i].split(' ').forEach(m=>{const s=el('span',m==='۞'?'qrub':'qw',m);if(m!=='۞'){s.dataset.k=W.length;W.push(s)}par.append(s,' ')});par.appendChild(el('span','qno','\u06dd'+qn(r.a)));tx.appendChild(par);pg.appendChild(tx);w.appendChild(pg);bd.appendChild(w);
const bt=el('div','qreb'),su=fn=>{fn();PV.rr()},B=(l,c,fn)=>{const b=el('button','pvb'+c,l);b.type='button';b.onclick=fn;bt.appendChild(b);return b},ca=s=>s.classList.contains('ca');
const cache=n=>{W.forEach((s,k)=>s.classList.toggle('ca',n===3||n===1&&k%3===2||n===2&&k%3!==0));if(n===1&&W.length<3)W[W.length-1].classList.add('ca');etat()};
const passe=v=>{const f=S.f[i];qrNote(h,v,f);if(v===0&&!f){S.f[i]=1;S.L.push(i)}S.k++;S.v=null;PV.rr();const b=$('#pv .pvc');if(b)b.scrollTop=0};
const etat=()=>{bt.innerHTML='';const c=W.filter(ca).length;w.classList.toggle('fini',!c);
if(S.v<3){bt.appendChild(el('p','pvmeta',S.v===0?'قراها شي مرات، ومن بعد خبي الكلمات شوية بشوية.':'كملها من راسك. ورك على كلمة مخبية باش تشوفها.'));B(S.v===0?'خبي شوية':S.v===1?'خبي كتر':'خبي كلشي','',()=>{S.v++;cache(S.v)});if(S.v<2)B('جرب راسك نيشان',' g',()=>{S.v=3;cache(3)})}
else if(c){bt.appendChild(el('p','pvmeta','قول الآية من راسك، وكشف باش تأكد.'));B('الكلمة الجاية','',()=>{W.find(ca).classList.remove('ca');etat()});B('كشف كلشي',' g',()=>{W.forEach(s=>s.classList.remove('ca'));etat()})}
else{bt.appendChild(el('p','pvmeta','كيفاش كانت؟'));B('حافظها','',()=>passe(2));B('تلفت شوية',' g',()=>passe(1));B('ما عقلتش',' g',()=>passe(0))}};
/* toucher un mot caché : lui seul pendant l’apprentissage, tout jusqu’à lui pendant l’épreuve */
tx.onclick=e=>{const s=e.target.closest('.ca');if(!s)return;const k=+s.dataset.k;W.forEach((x,n)=>{if(S.v===3?n<=k:n===k)x.classList.remove('ca')});etat()};
w.appendChild(bt);cache(S.v)}
