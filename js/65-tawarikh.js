/* التواريخ ديالو وسط التقويم (js/58) : anniversaires, rendez-vous, souvenirs. Aucune notification, rien n’est envoyé à l’IA.
   PV.d.mw=[{id,k,n,c,d,h,no}] ; k : 'a' anniversaire, 'x' souvenir (chaque année), 'm' rendez-vous (une fois) ; c : 'g' grégorien, 'h' hégirien ;
   d : 'AAAA-MM-JJ' dans ce calendrier-là, année 0000 = pas connue (chaque année seulement) ; h : heure d’un rendez-vous.
   Une date hégirienne reste attachée à son mois : elle bouge avec le communiqué du ministère. */
const MW_T={a:['🎂','عيد ميلاد','عيد ميلاد من؟','مثلا: ماما'],m:['📌','موعد','شنو هو الموعد؟','مثلا: طبيب السنان'],x:['❤','ذكرى','ذكرى ديال شنو؟','مثلا: أول نهار فالخدمة']};
const mwL=()=>PV.d&&PV.d.mw||[],mwP=e=>e.d.split('-').map(Number),mwNm=e=>e.k==='a'&&!/ميلاد/.test(e.n)?'عيد ميلاد '+e.n:e.n;
const mwFin=(y,m)=>new Date(Date.UTC(y,m,0)).getUTCDate();/* dernier jour d’un mois grégorien */
/* la prochaine fois, à partir du jour n (nombre, comme tqN) ; null : passé, ou hors du calendrier hégirien. 29 février et 30 d’un mois de 29 : la veille. */
function mwVa(e,n){const [y,m,j]=mwP(e),an=e.k!=='m';
if(e.c==='h'){for(const M of tqMois()){if(M.m!==m||(an?M.y<y:M.y!==y))continue;const v=M.n+Math.min(j,M.l)-1;if(v>=n)return v}return null}
if(!an){const v=tqN(e.d);return v>=n?v:null}
for(let Y=Math.max(y,+tqI(n).slice(0,4)),i=0;i<2;i++,Y++){const v=Date.UTC(Y,m-1,Math.min(j,mwFin(Y,m)))/864e5;if(v>=n)return v}return null}
const mwTri=(a,b)=>a.d-b.d||((a.e.h||'')<(b.e.h||'')?-1:1);
const mwJour=n=>mwL().filter(e=>mwVa(e,n)===n).map(e=>({e,d:n})).sort(mwTri).map(x=>x.e),mwProch=(n,max)=>mwL().map(e=>({e,d:mwVa(e,n)})).filter(x=>x.d!=null&&(max==null||x.d<=n+max)).sort(mwTri);
/* « 30 عام » : seulement si l’année est connue */
function mwAge(e,n){const y=mwP(e)[0];if(e.k==='m'||!y)return '';const h=e.c==='h'&&tqH(n),a=(e.c==='h'?h?h.M.y:0:+tqI(n).slice(0,4))-y;return a>0?alNb(a,'عام','عامين','سنين','عام')+(e.c==='h'?' هجرية':''):''}
const mwDt=e=>{const [y,m,j]=mwP(e);return (j+' '+(e.c==='h'?TQ_M:pvMn)[m-1]+(y?' '+y+(e.c==='h'?' هـ':''):'')).replace(/ /g,'\u00a0')};
const mwFlou=(e,n)=>{const h=e.c==='h'&&tqH(n);return h&&h.M.s==='p'?tqMarge({d:n,M:h.M}):''};
const mwDit=(e,n)=>[e.h?'مع '+e.h:'',mwAge(e,n),e.c==='h'?mwDt(e):'',mwFlou(e,n),e.no].filter(Boolean).join(' · ');
/* ---------- saisie : le jour touché dans la grille est déjà rempli ---------- */
function mwForm(r,n0,re){const D=PV.d,t=tqN(today()),n=n0==null?t:n0,s=tqI(n),cg=+today().slice(0,4),ch=(tqH(t)||{M:{y:0}}).M.y,V={k:r?r.k:'a',c:r?r.c:'g'};
if(r){[V.y,V.m,V.j]=mwP(r)}else{V.y=0;V.m=+s.slice(5,7);V.j=+s.slice(8);V.n=n}
pvSheet(r?'بدل التاريخ':'تاريخ جديد',p=>{p.classList.add('mwf');const seg=(L,lb,cur,fn)=>{const g=el('div','pvseg');g.setAttribute('role','group');g.setAttribute('aria-label',lb);const B=L.map(([k,l])=>{const b=el('button',null,l);b.type='button';b.onclick=()=>{fn(k);B.forEach((x,i)=>{const on=L[i][0]===k;x.className=on?'on':'';x.setAttribute('aria-pressed',on)})};b.className=k===cur?'on':'';b.setAttribute('aria-pressed',k===cur);g.append(b);return b});p.append(g)};
/* le jour choisi, traduit dans l’autre calendrier quand il y est ; sinon à remplir */
const jour=()=>{if(!V.m||!V.j)return null;const e={k:V.k,c:V.c,d:mwIso(V)};if(V.k!=='m'&&!V.y)return V.n!=null&&mwVa(e,V.n)===V.n?V.n:mwVa(e,t);if(V.c==='g')return tqN(e.d);const M=tqMois().find(M=>M.y===V.y&&M.m===V.m);return M?M.n+Math.min(V.j,M.l)-1:null};
const met=n=>{const h=tqH(n),a=tqI(n);if(V.c==='h'){if(!h){V.y=V.m=V.j=0;return}V.y=h.M.y;V.m=h.M.m;V.j=h.j}else{V.y=+a.slice(0,4);V.m=+a.slice(5,7);V.j=+a.slice(8)}};
seg(Object.entries(MW_T).map(([k,x])=>[k,x[0]+' '+x[1]]),'النوع',V.k,k=>{if(k===V.k)return;const n=jour();if(k==='m'&&!V.y&&n!=null){V.k=k;met(n)}else if(V.k==='m'&&V.y>=(V.c==='h'?ch:cg)){V.n=n;V.y=0}V.k=k;dr()});
const nm=pvIn(p,'',r&&r.n,''),lb=nm.previousSibling;nm.maxLength=80;lb.htmlFor=nm.id='mwn';
seg([['g','تاريخ ميلادي'],['h','تاريخ هجري']],'التقويم',V.c,c=>{if(c===V.c)return;const n=jour(),an=V.k!=='m'&&!V.y;V.c=c;if(n==null)V.y=V.m=V.j=0;else{met(n);V.n=n;if(an)V.y=0}dr()});
const z=el('div','mwd'),aide=el('p','pvp'),hw=el('div'),h=pvIn(hw,'الساعة (إلا بغيتي)',r&&r.h,'','time');p.append(z,aide,hw);const no=pvIn(p,'ملاحظة (إلا بغيتي)',r&&r.no);no.maxLength=300;
const dr=()=>{const [,,q,ex]=MW_T[V.k];lb.textContent=q;nm.placeholder=ex;hw.hidden=V.k!=='m';z.innerHTML='';const S=(l,L,cur,fn)=>{const w=el('label','mws',l),x=el('select');x.append(new Option('…',0));L.forEach(([v,t])=>x.append(new Option(t,v)));x.value=cur||0;x.onchange=()=>fn(+x.value);w.append(x);z.append(w)};
aide.textContent=V.k==='m'?(V.c==='h'?'الموعد غادي يبقى تابع الشهر الهجري: إلا تبدل بنهار مع بلاغ الوزارة، كيتبدل حتى هو.':''):V.c==='h'?'كيرجع كل عام فنفس النهار الهجري.':'كيرجع كل عام فنفس النهار.';aide.hidden=!aide.textContent;
z.classList.toggle('un',V.k==='m'&&V.c==='g');if(V.k==='m'&&V.c==='g'){const w=el('label','mws','النهار'),x=el('input');x.type='date';x.value=V.y&&V.m&&V.j?mwIso(V):'';x.oninput=()=>{[V.y,V.m,V.j]=x.value?x.value.split('-').map(Number):[0,0,0]};w.append(x);z.append(w);return}
S('النهار',Array.from({length:V.c==='h'?30:31},(_,i)=>[i+1,i+1]),V.j,v=>V.j=v);S('الشهر',(V.c==='h'?TQ_M:pvMn).map((m,i)=>[i+1,m]),V.m,v=>V.m=v);
if(V.k==='m')S('العام',[...new Set([...tqMois().map(M=>M.y).filter(y=>y>=ch),V.y].filter(Boolean))].sort((a,b)=>a-b).map(y=>[y,y]),V.y,v=>V.y=v);
else{const w=el('label','mws','العام (إلا عرفتيه)'),x=el('input');x.inputMode='numeric';x.maxLength=4;x.placeholder='…';x.value=V.y||'';x.oninput=()=>{V.y=+x.value.replace(/[٠-٩]/g,c=>c.charCodeAt(0)-1632).replace(/\D/g,'')||0};w.append(x);z.append(w)}};dr();
return ()=>({n:nm.value.trim(),h:V.k==='m'?h.value:'',no:no.value.trim()})},
v=>{const an=V.k!=='m',h=V.c==='h',non=m=>{info(m);return false};if(!v.n)return non('كتب السمية.');if(!V.m||!V.j||!an&&!V.y)return non('كمل التاريخ.');
if(V.j>(h?30:mwFin(V.y||2024,V.m)))return non(V.j+' '+(h?TQ_M:pvMn)[V.m-1]+' ما كاينش. شوف النهار.');
if(an&&V.y&&(V.y<(h?1300:1900)||(h?V.y>ch:mwIso(V)>today())))return non('شوف العام، ما يمكنش يكون '+V.y+'.');if(!an&&!h&&(V.y<2000||V.y>2099))return non('شوف العام ديال الموعد.');
const o=Object.assign({k:V.k,c:V.c,d:mwIso(V)},v),x=r||{id:pvId()};D.mw=D.mw||[];Object.assign(x,o);if(!r)D.mw.push(x);pvSv();mwMontre(x);re();const q=mwVa(x,t);toast('تسجل: '+mwNm(x)+(q!=null?' · '+tqDans(q,t):''),r?null:()=>{D.mw=D.mw.filter(y=>y!==x);pvSv();PV.rr()})},
r?()=>{D.mw=D.mw.filter(x=>x!==r);pvSv();re()}:null)}
const mwIso=V=>String(V.y||0).padStart(4,'0')+'-'+pvPad(V.m)+'-'+pvPad(V.j);
/* le calendrier s’ouvre sur la date enregistrée */
function mwMontre(e){const n=mwVa(e,tqN(today()));if(PV.tq&&n!=null&&tqH(n))PV.tq.n=PV.tq.j=n}
/* ---------- dans le calendrier ---------- */
function mwCarte(c,n,re){const L=mwJour(n);L.forEach(e=>{const r=el('div','tqr'),v=el('div'),b=el('button','tqb','✏ بدل'),s=mwDit(e,n);b.type='button';b.setAttribute('aria-label','بدل '+mwNm(e));b.onclick=()=>mwForm(e,n,re);v.append(el('b',null,mwNm(e)));if(s)v.append(el('small',null,s));r.append(el('u','emw'),v,b);c.append(r)});return L.length}
function mwBtn(n,re){const b=el('button','pvb g mwp','➕ زيد تاريخ فهاد النهار');b.type='button';b.onclick=()=>mwForm(null,n,re);return b}
function mwListe(bd,re,t){alTitre(bd,'التواريخ ديالك');const L=mwProch(t),P=mwL().filter(e=>mwVa(e,t)==null).sort((a,b)=>a.d<b.d?1:-1),bloc=(X)=>{const b=el('div','alli');b.dataset.s='ta';X.forEach(x=>b.append(x));bd.append(b)};
if(L.length)bloc(L.map(({e,d})=>alLigne(MW_T[e.k][0],mwNm(e),TQ_J[tqW(d)]+' '+tqGt(d)+(mwDit(e,d)?' · '+mwDit(e,d):''),{fin:el('em',null,tqDans(d,t)),fn:()=>mwForm(e,d,re)})));
else bd.append(el('p','pvp','أعياد الميلاد، المواعيد والذكريات ديالك كيبانو هنا ووسط الشهر، بالميلادي ولا بالهجري.'));
const a=el('button','pvb','➕ تاريخ جديد');a.type='button';a.onclick=()=>mwForm(null,PV.tq?PV.tq.j:t,re);bd.append(a);
if(P.length){const b=el('button','pvb g',(PV.mwp?'خبي':'شوف')+' اللي فاتو ('+P.length+')');b.type='button';b.setAttribute('aria-expanded',!!PV.mwp);b.onclick=()=>{PV.mwp=!PV.mwp;re()};bd.append(b);if(PV.mwp)bloc(P.map(e=>alLigne(MW_T[e.k][0],mwNm(e),mwDt(e)+(e.no?' · '+e.no:''),{fn:()=>mwForm(e,null,re)})))}}
/* accueil : ce qu’il y a aujourd’hui, sinon le prochain dans le mois */
function mwHome(t){const L=mwProch(t,30),A=L.filter(x=>x.d===t);return (A.length?A.slice(0,3):L.slice(0,1)).map(({e,d})=>[mwNm(e)+(d===t&&mwAge(e,d)?' · '+mwAge(e,d):''),tqDans(d,t)+(e.h?' '+e.h:'')])}
