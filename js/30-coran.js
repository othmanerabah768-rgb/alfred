/* القرآن الكريم : رواية حفص عن عاصم، نص مجمع الملك فهد. Lecture par page (celles de la mushaf de Médine), explication d’un mot ou d’un verset au toucher.
   RÈGLE : ni le texte ni les explications ne sont écrits ici, ni par une IA. Tout vient de coran/, fabriqué et comparé à la source par tools/coran.py. */
const QR_SHA={'texte.json':'f68ebff23190dffdb96b9530b554a0f7e40a157f82d16b65d4bcd96a78c9ba77','sens.json':'87eb0ae681fe41c77541fe510b8f210cf5eebefb076b1952c48e95a9e0324808','tafsir.json':'c1b2ffc226e1dacc8c0e02a4304ad50c1ee8110e98bda043ea1383701c8ded29','hafs.ttf':'5c47602425fb4190327ab9e1a2e8ed2f53dceaf595d8ccc29ac32b8b209ad398','naskh.ttf':'6580cd225a8acf1173e816414ec8424ca81dc08907ac4c772e329fbca1efe492','saadi.json':'d40e3e184bdf0e1c9e5b153055ea5598958b53689be8abdec7fd56007d86ab9c','adhkar.json':'115bc7da5c165f00b4937df3011ce5adf43d70b93457514af3017ee5e2dd5ede','sunna.json':'5803f52a93906699c6fb68e8ea404693e60a333ceb99edba11db06f5dd110db5','charh.json':'53e863c2218ae125c8e056a92a858c2f57c24a022d7a34e7a66d2432602ab747'};
const QR={},qn=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
const qrD=()=>{const D=PV.d;D.qr=D.qr||{};D.qr.bm=D.qr.bm||[];return D.qr};
/* ---- fichiers : gardés sur le téléphone après la première ouverture, et refusés si une seule lettre a changé (empreinte SHA-256) ---- */
async function qrLire(n){const h=QR_SHA[n],u='coran/'+n+'?'+h.slice(0,12),bon=async b=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',b))].map(x=>x.toString(16).padStart(2,'0')).join('')===h;
const c=await caches.open('coran-alfred').catch(()=>null),g=c&&await c.match(u);if(g){const b=await g.arrayBuffer();if(await bon(b))return b;await c.delete(u)}
for(const m of ['default','reload']){const r=await fetch(u,{cache:m});if(!r.ok)throw new Error('réseau');const b=await r.arrayBuffer();if(!await bon(b))continue;
if(c){for(const k of await c.keys())if(new URL(k.url).pathname.endsWith('/coran/'+n))await c.delete(k);await c.put(u,new Response(b)).catch(()=>{})}return b}throw new Error('empreinte')}
const qrJson=async n=>JSON.parse(new TextDecoder().decode(await qrLire(n)));
const qrPolice=async(nom,f)=>{const p=new FontFace(nom,await qrLire(f));await p.load();document.fonts.add(p)};
const qrUne=(k,f)=>QR['_'+k]||(QR['_'+k]=f().catch(e=>{QR['_'+k]=null;throw e}));
const qrNaskh=()=>qrUne('n',()=>qrPolice('Naskh','naskh.ttf'));
function qrTexte(){return qrUne('t',async()=>{const [t]=await Promise.all([qrJson('texte.json'),qrPolice('Mushaf','hafs.ttf'),qrNaskh()]);let n=0;t.deb=t.sourates.map(s=>{const d=n;n+=s[2];return d});QR.t=t})}
const qrSens=()=>qrUne('s',async()=>{const [s,f]=await Promise.all([qrJson('sens.json'),qrJson('tafsir.json')]);QR.s=s;QR.f=f});
const qrLong=()=>qrUne('l',async()=>{QR.l=await qrJson('saadi.json')});
/* ---- repères : i = rang du verset (0 à 6235) ---- */
const qrRang=(L,i)=>{let a=0,b=L.length-1;while(a<b){const m=(a+b+1)>>1;L[m]<=i?a=m:b=m-1}return a};
const qrSo=i=>qrRang(QR.t.deb,i),qrPg=i=>qrRang(QR.t.pages,i)+1,qrRef=i=>{const s=qrSo(i);return {s:s+1,a:i-QR.t.deb[s]+1,n:QR.t.sourates[s][0]}};
const qrDit=i=>{const r=qrRef(i);return 'سورة '+r.n+' · الآية '+qn(r.a)};
const qrTitre=(b,s)=>{const t=$('#pv .pvt b'),m=$('#pv .pvt small');if(t&&PV.tab==='q'){t.textContent=b;m.textContent=s;m.dir='rtl'}};
/* étoile à huit branches des numéros de sourate */
const QR_ET='<svg viewBox="0 0 44 44" aria-hidden="true"><path d="M22 2l6 6h8v8l6 6-6 6v8h-8l-6 6-6-6H8v-8l-6-6 6-6V8h8z" fill="color-mix(in srgb,var(--g2) 26%,transparent)" stroke="var(--g1)" stroke-width="1.200"/></svg>';
/* cartouche du titre */
const QR_CA='<svg viewBox="0 0 320 56" preserveAspectRatio="none" aria-hidden="true"><path d="M22 4h276q2 10 14 12v24q-12 2-14 12H22q-2-10-14-12V16q12-2 14-12z" fill="var(--qc)" stroke="var(--qo)" stroke-width="1.600"/><path d="M28 9h264q3 8 13 10v18q-10 2-13 10H28q-3-8-13-10V19q10-2 13-10z" fill="none" stroke="var(--qo)" stroke-width=".8"/></svg>',QR_RO='<svg viewBox="0 0 40 40" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.200"><path d="M20 3l5 5h7v7l5 5-5 5v7h-7l-5 5-5-5H8v-7l-5-5 5-5V8h7z"/><path d="M20 10l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill="currentColor" fill-opacity=".25"/><circle cx="20" cy="20" r="2.200"/></g></svg>';
/* ---------- index ---------- */
function qrPage(bd,re){const q=qrD();if(!QR.t){const w=alVide('📖','كنحل المصحف…');w.dir='rtl';bd.appendChild(w);
qrTexte().then(()=>{if(PV.d&&PV.tab==='q'&&PV.rr)PV.rr();qrSens().catch(()=>{})}).catch(e=>{if(!w.isConnected)return;w.lastChild.textContent=/empreinte/.test(e.message)?'الملف ديال المصحف وصل ناقص ولا مبدل، وما بغيتش نوريه ليك حتى يكون صحيح. عاود من بعد.':'المرة الأولى خاصها الإنترنت باش يتحمل المصحف (5 Mo تقريبا). من بعد كيخدم بلا إنترنت.';const b=el('button','pvb','عاود');b.onclick=re;w.appendChild(b)});return}
if(PV.qh)return qrEpreuve(bd,re);if(PV.qp)return qrLecture(bd,re);
const T=QR.t,ix=el('div','qrix');ix.dir='rtl';bd.appendChild(ix);
/* reprendre */
{const c=el('button','qrco'),i=q.p?T.pages[q.p-1]:0,r=qrRef(i),x=el('div');c.type='button';c.append(el('span','qrros'),x);c.firstChild.innerHTML=QR_RO;x.append(el('small',null,q.p?'كمل القراءة':'بدا القراءة'),el('b',null,'سورة '+r.n),el('span',null,'الصفحة '+qn(q.p||1)+' · الجزء '+qn(qrRang(T.juz,i)+1)));
const g=el('i');g.style.width=(q.p||0)/6.04+'%';const ba=el('em');ba.appendChild(g);x.appendChild(ba);c.onclick=()=>qrVa(q.p||1);ix.appendChild(c)}
qrKhCarte(ix,re);
const f=el('form'),se=el('input'),out=el('div');se.type='search';se.placeholder='قلب: كلمة، سورة، 2:255، ولا ص 50';se.setAttribute('aria-label','قلب فالقرآن');se.value=PV.qs||'';se.enterKeyHint='search';f.onsubmit=e=>{e.preventDefault();se.blur()};f.appendChild(se);
const sg=el('div','pvseg');[['s','السور'],['j','الأجزاء'],['h','الحفظ'],['b','العلامات']].forEach(([k,l])=>{const b=el('button',(PV.qt||'s')===k?'on':'',l);b.type='button';b.onclick=()=>{PV.qt=k;se.value=PV.qs='';[...sg.children].forEach(x=>x.classList.toggle('on',x===b));dr()};sg.appendChild(b)});
const lig=(no,t,m,p,fn)=>{const b=el('button','qrli'),e=el('span','qret'),x=el('span','qrlx');b.type='button';e.innerHTML=QR_ET;e.appendChild(el('i',null,qn(no)));x.append(el('b',null,t),el('small',null,m));b.append(e,x);if(p)b.appendChild(el('em',null,p));b.onclick=fn;out.appendChild(b);return b};
const dr=()=>{out.innerHTML='';const v=se.value.trim();if(v){qrCherche(v,out);return}const k=PV.qt||'s';
if(k==='s')T.sourates.forEach((s,i)=>lig(i+1,s[0],(s[1]?'مكية':'مدنية')+' · '+qn(s[2])+' آية','ص '+qn(qrPg(T.deb[i])),()=>qrVa(qrPg(T.deb[i]),T.deb[i])));
else if(k==='j')T.juz.forEach((a,i)=>lig(i+1,'الجزء '+qn(i+1),qrDit(a),'ص '+qn(qrPg(a)),()=>qrVa(qrPg(a),a)));
else if(k==='h')qrHfPage(out,re);
else{const L=q.bm.slice().sort((a,b)=>a.a-b.a);if(!L.length)out.appendChild(alVide('📌','ما كاين حتى علامة. ورك على آية، ومن بعد « حط علامة هنا ».'));
L.forEach(m=>{const b=el('button','qrre');b.type='button';b.append(el('small',null,qrDit(m.a)+' · ص '+qn(qrPg(m.a))),el('span','qrm',T.ayat[m.a]));b.onclick=()=>qrVa(qrPg(m.a),m.a);out.appendChild(b)})}};
let tm=0;se.oninput=()=>{PV.qs=se.value;clearTimeout(tm);tm=setTimeout(dr,180)};ix.append(f,sg,out);dr();
const so=el('button','qrso','رواية حفص عن عاصم · المصادر');so.type='button';so.onclick=qrSources;ix.appendChild(so)}
function qrSources(){pvPanel('منين جاي هادشي',p=>{p.dir='rtl';[['النص','مصحف المدينة النبوية، رواية حفص عن عاصم، الإصدار 3.0، مجمع الملك فهد لطباعة المصحف الشريف. 114 سورة و6236 آية، تقارنات مع ملف المجمع حرف بحرف وحركة بحركة. الصفحات هي 604 ديال مصحف المدينة، ولكن السطور كيتبدلو على حساب التيليفون.'],['معاني الكلمات','« الميسر في غريب القرآن الكريم »، مجمع الملك فهد.'],['تفسير الآيات','« التفسير الميسر »، مجمع الملك فهد.'],['« زيد الشرح »','« تيسير الكريم الرحمن في تفسير كلام المنان »، عبد الرحمن بن ناصر السعدي. النص من قاعدة بيانات مركز تفسير للدراسات القرآنية (tafsir.net)، برخصة CC BY 4.0. تبدلات غير حوايج ديال العرض: حيدنا نص الآية المعاود فأول كل شرح وعلامات العمل ديال المحققين، والهوامش تجمعات لتحت. تقارن كلمة بكلمة مع نسخة أخرى من الكتاب، وفين كاين فرق كيهم المعنى، كتلقى تنبيه.'],['الخطوط','خط حفص وخط النسخ (عثمان طه)، مجمع الملك فهد.'],...DI_SRC].forEach(([a,b])=>p.append(el('div','pvl',a),el('p','pvp',b)));p.appendChild(el('p','pvp','حتى حاجة هنا ما مكتوبة بالذكاء الاصطناعي. وإلى كان عندك سؤال فقهي، سول عالم.'))})}
/* ---- recherche ---- */
const qrN=s=>String(s).replace(/[\u064b-\u065f\u0670\u0640\u06d6-\u06ed]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/ؤ/g,'و').replace(/ئ/g,'ي').replace(/\s+/g,' ').trim();
function qrCherche(v,out){const T=QR.t,x=v.replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)),dit=t=>{const d=el('div','pvmeta',t);d.style.margin='8px 2px';out.appendChild(d)};let m;
const bt=(i,ti)=>{const b=el('button','qrre');b.type='button';b.append(el('small',null,ti||qrDit(i)+' · ص '+qn(qrPg(i))),el('span','qrm',T.ayat[i]));b.onclick=()=>qrVa(qrPg(i),i);out.appendChild(b)};
if((m=x.match(/^(\d{1,3})\s*[:/.\s]\s*(\d{1,3})$/))){const s=T.sourates[m[1]-1];if(s&&+m[2]>=1&&+m[2]<=s[2])bt(T.deb[m[1]-1]+ +m[2]-1);else dit('ما كايناش هاد الآية.');return}
if((m=x.match(/^(?:ص|صفحة|الصفحة|p)\s*(\d{1,3})$/i))){if(+m[1]>=1&&+m[1]<=604)bt(T.pages[m[1]-1],'الصفحة '+qn(m[1]));else dit('المصحف فيه 604 صفحة.');return}
const k=qrN(x.replace(/^سورة\s+/,'')),S=T.sourates.map((s,i)=>[i,qrN(s[0])]).filter(([i,n])=>/^\d+$/.test(k)?+k===i+1:k.length>1&&(n.startsWith(k)||n.replace(/^ال/,'').startsWith(k)));
S.forEach(([i])=>bt(T.deb[i],'سورة '+T.sourates[i][0]+' · '+qn(T.sourates[i][2])+' آية · ص '+qn(qrPg(T.deb[i]))));if(/^\d+$/.test(k)){if(!S.length)dit('السور من 1 حتى 114. للصفحة كتب « ص '+k+' ».');return}
if(k.length<2){dit('زيد شي حرف.');return}QR.i=QR.i||T.imla.map(a=>' '+qrN(a)+' ');const R=[];QR.i.forEach((a,i)=>{if(a.includes(k))R.push(i)});dit(R.length?qn(R.length)+(R.length===1?' آية':' آية فيها')+' « '+v+' »'+(R.length>60?' · هادو اللولين 60':''):S.length?'':'ما لقيت والو. جرب كلمة وحدة، بلا تشكيل.');R.slice(0,60).forEach(i=>bt(i))}
/* ---------- lecture ---------- */
function qrVa(p,i){PV.qp=Math.min(604,Math.max(1,p));PV.qa=i==null?null:i;PV.rr();const b=$('#pv .pvc');if(b&&i==null)b.scrollTop=0}
const QR_TA=[21,24,27,31,36,42];
function qrLecture(bd,re){const T=QR.t,q=qrD(),p=PV.qp,a=T.pages[p-1],z=p<604?T.pages[p]:T.ayat.length,j=qrRang(T.juz,a)+1,h=qrRang(T.hizb,a)+1;
if(q.p!==p){q.p=p;q.t=Date.now();pvSv()}qrTitre('سورة '+qrRef(a).n,'الجزء '+qn(j)+' · الحزب '+qn(h));
const w=el('div','qrw'+(q.nuit?' nuit':'')+(q.nu?' nu':'')),pg=el('div','qrpg'),tx=el('div','qrtx');w.dir='rtl';w.lang='ar';w.style.setProperty('--qf',(QR_TA[q.fs==null?2:q.fs]||27)+'px');pg.innerHTML='<i class="qa"></i><i class="qb"></i><i class="qc"></i><i class="qd"></i>'.replace(/><\/i>/g,'>'+QR_RO+'</i>');pg.appendChild(tx);w.appendChild(pg);bd.appendChild(w);
let par=null;for(let i=a;i<z;i++){const r=qrRef(i);if(r.a===1){const c=el('div','qrca');c.innerHTML=QR_CA;c.appendChild(el('b',null,'سورة '+r.n));tx.appendChild(c);if(r.s!==1&&r.s!==9)tx.appendChild(el('div','qrba',T.basmala[r.s]||T.ayat[0]));par=null}
if(!par){par=el('p','qrm');tx.appendChild(par)}
let k=0;const fin=el('span','qrfi'),M=T.ayat[i].split(' ');/* le numéro reste collé au dernier mot */
M.forEach((m,x)=>{const s=el('span',m==='۞'?'qrub':'qw',m);if(m!=='۞'){s.dataset.a=i;s.dataset.k=k++}(x===M.length-1?fin:par).append(s,' ')});
const n=el('span','qno','\u06dd'+qn(r.a));n.dataset.a=i;n.tabIndex=0;n.setAttribute('role','button');n.setAttribute('aria-label','تفسير الآية '+r.a);if(q.bm.some(b=>b.a===i))n.classList.add('bm');fin.appendChild(n);par.append(fin,' ')}
pg.appendChild(el('div','qrpn',qn(p)));qrLuBar(w,p);
/* mots expliqués : petit trait sous le mot */
const marque=()=>{if(!QR.s||!tx.isConnected)return;for(let i=a;i<z;i++)(QR.s[i]||[]).forEach(e=>e[1].forEach(([b,f])=>{for(let k=b;k<=f;k++){const s=tx.querySelector('[data-a="'+i+'"][data-k="'+k+'"]');if(s)s.classList.add('ex')}}))};
if(QR.s)marque();else qrSens().then(marque).catch(()=>{});
const go=e=>{const s=e.target.closest('.qw,.qno');if(!s)return false;qrFiche(+s.dataset.a,s.dataset.k==null?null:+s.dataset.k);return true};tx.onclick=go;tx.onkeydown=e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches('.qno')){e.preventDefault();go(e)}};
/* barre : page suivante à gauche, comme dans le livre */
const o=el('div','qrto'),B=(l,t,fn,off)=>{const b=el('button',null,t);b.type='button';b.setAttribute('aria-label',l);b.disabled=!!off;b.onclick=fn;o.appendChild(b);return b};o.dir='rtl';
const tourne=s=>{const n=p+s;if(n<1||n>604)return;qrVa(n);const x=$('#pv .qrpg');if(x)x.classList.add(s>0?'vg':'vd')};
B('الصفحة اللي قبل','›',()=>tourne(-1),p<2);B('كبر الخط والألوان','Aa',()=>qrReglages(re));B('سير لصفحة',qn(p)+' / '+qn(604),()=>pvSheet('سير لصفحة',c=>{const i=pvIn(c,'الصفحة (1 حتى 604)',p,'','num');return ()=>Math.round(pvNum(i.value))},v=>{if(!(v>=1&&v<=604)){toast('من 1 حتى 604');return false}setTimeout(()=>qrVa(v))})).className='pn';B('الفهرس','☰',()=>{PV.qp=0;PV.rr()});B('الصفحة الجاية','‹',()=>tourne(1),p>603);w.appendChild(o);
/* glisser vers la droite = page suivante */
let s=null;pg.addEventListener('touchstart',v=>{s=v.touches.length===1?[v.touches[0].clientX,v.touches[0].clientY]:null},{passive:true});
pg.addEventListener('touchend',v=>{if(!s)return;const x=v.changedTouches[0].clientX-s[0],y=v.changedTouches[0].clientY-s[1];s=null;if(Math.abs(x)<60||Math.abs(x)<2*Math.abs(y))return;tourne(x>0?1:-1)},{passive:true});
if(PV.qa!=null){const i=PV.qa;PV.qa=null;requestAnimationFrame(()=>{const e=tx.querySelector('[data-a="'+i+'"]');if(!e)return;if(i!==a)e.scrollIntoView({block:'center'});else bd.scrollTop=0;tx.querySelectorAll('[data-a="'+i+'"]').forEach(x=>{x.classList.add('vu');setTimeout(()=>x.classList.remove('vu'),2600)})})}}
function qrReglages(re){const q=qrD();pvPanel('القراءة',p=>{p.dir='rtl';const ap=()=>{pvSv();const w=$('#pv .qrw');if(w){w.classList.toggle('nuit',!!q.nuit);w.classList.toggle('nu',!!q.nu);w.style.setProperty('--qf',QR_TA[q.fs==null?2:q.fs]+'px')}};
const G=(t,L,v,fn)=>{p.appendChild(el('div','pvl',t));const c=el('div','pvch');L.forEach(([k,l])=>{const b=el('button',k===v()?'on':'',l);b.type='button';b.onclick=()=>{fn(k);[...c.children].forEach(x=>x.classList.toggle('on',x===b));ap()};c.appendChild(b)});p.appendChild(c)};
G('حجم الخط',QR_TA.map((n,i)=>[i,qn(i+1)]),()=>q.fs==null?2:q.fs,k=>q.fs=k);G('الصفحة',[[0,'ورق'],[1,'ليل']],()=>q.nuit?1:0,k=>q.nuit=k);G('خط صغير تحت الكلمات المشروحة',[[0,'بان'],[1,'خبي']],()=>q.nu?1:0,k=>q.nu=k)})}
/* ---------- fiche : le mot touché, puis le verset ---------- */
/* les citations ﴿…﴾ d’une explication gardent l’écriture du mushaf */
const qrCite=(t,c)=>{const d=el('p',c);String(t).split(/(﴿[^﴾]*﴾)/).forEach(x=>{if(x[0]==='﴿')d.append('﴿',el('span','qrm',x.slice(1,-1)),'﴾');else if(x)d.append(x)});return d};
const qrMots=(i,b,f)=>QR.t.ayat[i].split(' ').filter(m=>m!=='۞').slice(b,f+1).join(' ');
/* « زيد الشرح » : as-Saadi. {…} = citation du Coran, ¬…¥ = note de l’éditeur, montrée en bas */
function qrPlus(i){const d=el('div','qrpl'),b=el('button','pvb g','➕ زيد الشرح · تفسير السعدي');b.type='button';d.appendChild(b);
b.onclick=()=>{b.disabled=true;b.textContent=QR.l?'…':'كنجيب التفسير… المرة الأولى خاصها الإنترنت (2 Mo تقريبا)';
qrLong().then(()=>{if(!d.isConnected)return;d.innerHTML='';d.append(el('div','pvl qrt','تفسير السعدي'));if(QR.l.avis[i])d.appendChild(el('p','qrav',QR.l.avis[i]));d.append(...qrSaadi(QR.l.t[i]),el('small','qrsr','تيسير الكريم الرحمن، السعدي · مركز تفسير tafsir.net · CC BY 4.0'))}).catch(()=>{b.disabled=false;b.textContent='ما قدرتش نجيبو. عاود ملي يكون الإنترنت.'})};return d}
function qrSaadi(t){const N=[],out=[],nd=el('details','qrno');
t.replace(/¬([^¬¥]*)¥/g,(_,n)=>{N.push(n);return '\u0001'+N.length+'\u0001'}).split('\n').forEach(l=>{if(!l.trim())return;const p=el('p','qrx'),S=[p];
l.split(/([{}]|\u0001\d+\u0001)/).forEach(x=>{const o=S[S.length-1];if(!x)return;if(x==='{'){const c=el('span','qrci','﴿');o.appendChild(c);S.push(c)}else if(x==='}'){o.append(S.length>1?'﴾':'}');if(S.length>1)S.pop()}
else if(x[0]==='\u0001'){const k=+x.slice(1,-1),u=el('button','qrnb',qn(k));u.type='button';u.setAttribute('aria-label','هامش '+k);u.onclick=()=>{nd.open=true;const e=nd.children[k];e.scrollIntoView({block:'nearest'});e.classList.add('vu');setTimeout(()=>e.classList.remove('vu'),1800)};o.appendChild(u)}else o.append(x)});out.push(p)});
if(N.length){nd.append(el('summary',null,'هوامش المحقق ('+qn(N.length)+')'),...N.map((n,k)=>el('p','qrnt',qn(k+1)+'. '+n)));out.push(nd)}return out}
function qrFiche(i,k){const old=$('#pv .qrf');if(old)old._close();const o=$('#pv'),w=el('div','pvs qrf'),p=el('div','pvsp'),tx=$('#pv .qrtx');w.dir='rtl';w.setAttribute('role','dialog');w.setAttribute('aria-label',qrDit(i));w.appendChild(p);
const vide=()=>tx&&tx.querySelectorAll('.on,.ay').forEach(x=>x.classList.remove('on','ay'));w._close=()=>{vide();w.remove()};
const hd=el('div','qrfh'),N=(l,t,n)=>{const b=el('button','pvi',t);b.type='button';b.setAttribute('aria-label',l);b.disabled=n<0||n>=QR.t.ayat.length;b.onclick=()=>{if(qrPg(n)!==PV.qp){w._close();qrVa(qrPg(n),n)}qrFiche(n,null)};return b},x=el('button','pvi','✕');x.type='button';x.setAttribute('aria-label','سد');x.onclick=()=>w._close();
hd.append(N('الآية اللي قبل','›',i-1),el('b',null,qrDit(i)),N('الآية الجاية','‹',i+1),x);p.appendChild(hd);const c=el('div','qrfc');p.appendChild(c);o.appendChild(w);
if(tx)tx.querySelectorAll('[data-a="'+i+'"]').forEach(e=>e.classList.add('ay'));
const cible=()=>{const e=tx&&(tx.querySelector('.on')||tx.querySelector('[data-a="'+i+'"]')),b=$('#pv .pvc');if(!e||!b)return;const r=e.getBoundingClientRect(),h=p.getBoundingClientRect().top,t=b.getBoundingClientRect().top;if(r.bottom>h-16||r.top<t+8)b.scrollTop+=r.top-t-Math.max(24,(h-t)/2-r.height)};
const plein=()=>{if(!w.isConnected)return;c.innerHTML='';const E=QR.s[i]||[],M=k==null?[]:E.filter(e=>e[1].some(([b,f])=>k>=b&&k<=f)),carte=(e,tt)=>{const d=el('div','qrmo'),h=(k==null?null:e[1].find(([b,f])=>k>=b&&k<=f))||e[1][0];d.append(el('div','qrm qrmt',qrMots(i,h[0],h[1])),qrCite(e[0],'qrx'));if(tt&&e[1].length>1)d.appendChild(el('small',null,'هاد الكلمة معاودة فهاد الآية، والكتاب ما حددش أينا وحدة.'));return d};
if(k!=null){if(M.length){M.forEach(e=>c.appendChild(carte(e,1)));c.appendChild(el('small','qrsr','الميسر في غريب القرآن الكريم · مجمع الملك فهد'))}else{c.append(el('div','qrm qrmt',qrMots(i,k,k)),el('p','pvmeta','الكتاب ما شرحش هاد الكلمة بوحدها. ها معنى الآية كاملة:'))}
if(tx){if(M.length)M.forEach(e=>e[1].forEach(([b,f])=>{if(k>=b&&k<=f)for(let q=b;q<=f;q++){const s=tx.querySelector('[data-a="'+i+'"][data-k="'+q+'"]');if(s)s.classList.add('on')}}));else{const s=tx.querySelector('[data-a="'+i+'"][data-k="'+k+'"]');if(s)s.classList.add('on')}}}
const pl=QR.f.plage[i];c.append(el('div','pvl qrt',pl?'تفسير الآيات '+pl.map(qn).join(' و'):'تفسير الآية'),qrCite(QR.f.t[i],'qrx'),el('small','qrsr','التفسير الميسر · مجمع الملك فهد'),qrPlus(i));
const R=E.filter(e=>!M.includes(e));if(R.length){const d=el('details'),s=el('summary',null,(M.length?'كلمات أخرى فالآية':'معاني كلمات الآية')+' ('+qn(R.length)+')');d.open=k==null;d.append(s,...R.map(e=>carte(e,0)),el('small','qrsr','الميسر في غريب القرآن الكريم · مجمع الملك فهد'));c.appendChild(d)}
const q=qrD(),b=el('button','pvb g'),et=()=>q.bm.some(m=>m.a===i),dr=()=>{b.textContent=et()?'📌 حيد العلامة':'📌 حط علامة هنا'};dr();b.onclick=()=>{if(et())q.bm=q.bm.filter(m=>m.a!==i);else q.bm.push({id:'q'+i,a:i,d:today()});pvSv();dr();const n=tx&&tx.querySelector('.qno[data-a="'+i+'"]');if(n)n.classList.toggle('bm',et())};c.appendChild(b);
const hb=el('button','pvb g'),hd2=()=>{hb.textContent=qrHf(i)?'🧠 حيدها من الحفظ':'🧠 زيدها للحفظ'};hd2();hb.onclick=()=>{if(qrHf(i))q.hf=q.hf.filter(h=>h.a!==i);else qrHfAjoute([i],1);pvSv();hd2()};c.appendChild(hb);p.scrollTop=0;cible()};
if(QR.s)plein();else{c.appendChild(el('p','pvmeta','كنجيب الشرح…'));qrSens().then(plein).catch(()=>{c.textContent='ما قدرتش نجيب الشرح. خاص الإنترنت المرة الأولى.'})}}
