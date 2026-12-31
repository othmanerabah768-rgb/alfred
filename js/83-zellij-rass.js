/* رصّ الزليج : la page et l’écran du second jeu de الزليج. Règles et étapes dans js/82-zellij-rass-regles ; carreaux de js/82-zellij, fenêtre et fin de partie de js/71, cases des étapes de hayya.css.
   Réglages : PV.d.pl.zl.rs = {m:'n' étapes|'c' sans fin, et:{étape:étoiles}, top:[{id,p,li,mc,d}]}. Partie en cours : localStorage alf-zr. Pas d’adversaire : rien pour سجل الألعاب. */
const rsG=()=>{const Z=zlG();Z.rs=Z.rs||{};const G=Z.rs;G.m=G.m||'n';G.et=G.et||{};G.top=G.top||[];return G};
const RS_REG=['الطبلة 8 على 8. كيعطيك 3 ديال القطع لتحت: جر كل وحدة وحطها فين ما بغيتي. ملي تحط الثلاثة، كيجيو 3 جداد.','القطع ما كيدوروش، وما كاين لا وقت لا قطع كيطيحو. فكر على خاطرك.','عمر سطر كامل، عرض ولا طول، كيتمسح. تقدر تمسح بزاف دقة وحدة.','الثلاثة اللي كيعطيك، ديما كاين على الأقل ترتيب واحد كيدخلهم كاملين. إلا خسرتي، راه الترتيب.','كتخسر ملي حتى قطعة من اللي بقاو ما تلقى بلاصة.',
'النقط: 1 على كل خانة حطيتيها. سطر 10، جوج دقة 30، ثلاثة 60، ربعة 100، خمسة 150.','السلسلة: كل مرة كتمسح، نقط السطورة كيتضربو × 2، × 3، × 4... كتقطع إلا حطيتي '+RB_VIE+' قطع متابعين بلا ما تمسح.','إلا خويتي الطبلة كاملة: '+RB_VIDE+' زايدة.',
'المراحل: '+RB_N+' مرحلة ف12 عالم، كل وحدة بطبلة مختلفة. جمع الجواهر المطلوبة (كيتجمعو ملي كيتمسح السطر ديالهم)، ولا وصل للنقط المطلوبة.','الزليجة المسمرة (فيها 4 مسامر): أول مسحة كتحيد غير المسامر، والثانية كتمسحها. كتبدا من العالم الرابع.','النجوم على قد القطع اللي خدمتي: قل ما حطيتي، كثر ما ربحتي.','إلا وحلتي فمرحلة، نقزها: ديما عندك 3 مراحل محلولين.','بلا نهاية: الطبلة خاوية، وشحال ما جمعتي ديال النقط شحال ما كبرو القطع.'];
const RS_JW=['','#ff5d73','#5fd0ff','#c9f26b'],RS_JN=['','حمرة','زرقة','خضرة'];
const rsOuv=(G,n)=>{if(G.et[n])return true;let k=0;for(let i=1;i<n;i++)if(!G.et[i]&&++k>2)return false;return true},rsSuiv=(G,n)=>{for(let i=n+1;i<=RB_N;i++)if(!G.et[i])return i;for(let i=1;i<=RB_N;i++)if(!G.et[i])return i;return 0};
const rsEt=n=>'★'.repeat(n)+'☆'.repeat(3-n),rsTop=G=>[...G.top].sort((a,b)=>b.p-a.p).slice(0,5);
const rsBut=S=>S.but.p?'وصل '+S.but.p+' نقطة':'جمع '+alNb(S.but.j.reduce((a,b)=>a+b),'جوهرة وحدة','جوج جواهر','جواهر','جوهرة');
/* bijou : une forme par couleur, pour ne pas dépendre de la couleur seule */
function rsBijou(x,j,X,Y,n){const p=(P)=>{x.beginPath();P.forEach(([a,b])=>x.lineTo(X+a*n,Y+b*n));x.closePath()},F=j===1?[[0,-.36],[.33,0],[0,.36],[-.33,0]]:j===2?[0,1,2,3,4,5].map(i=>[.34*Math.sin(i*Math.PI/3),-.34*Math.cos(i*Math.PI/3)]):[[0,-.34],[.36,.26],[-.36,.26]];
x.fillStyle='#0b1210';p(F.map(([a,b])=>[a*1.22,b*1.22]));x.fill();x.fillStyle=RS_JW[j];p(F);x.fill();x.fillStyle='#ffffffa6';p(F.map(([a,b])=>[a*.45-.05,b*.45-.06]));x.fill()}
function rsClou(x,X,Y,n){x.strokeStyle='#0b1210';x.lineWidth=n*.1;x.strokeRect(X+n*.05,Y+n*.05,n*.9,n*.9);x.strokeStyle='#cdd6d2';x.lineWidth=n*.05;x.strokeRect(X+n*.05,Y+n*.05,n*.9,n*.9);for(const a of[.2,.8])for(const b of[.2,.8]){x.fillStyle='#0b1210';x.beginPath();x.arc(X+a*n,Y+b*n,n*.13,0,7);x.fill();x.fillStyle='#e8eeeb';x.beginPath();x.arc(X+a*n,Y+b*n,n*.085,0,7);x.fill()}}
function rsPiece(x,p,X,Y,n,al){const F=RB_F[p.f];x.globalAlpha=al||1;F.C.forEach(([a,b],k)=>{x.drawImage(zlCarre(p.c,n),X+a*n,Y+b*n);if(k===p.k)rsBijou(x,p.j,X+a*n+n/2,Y+b*n+n/2,n)});x.globalAlpha=1}
function rsTapis(x,S,X,Y,n,al){x.fillStyle='#0a1411';x.fillRect(X,Y,8*n,8*n);for(let i=0;i<64;i++){const a=X+(i&7)*n,b=Y+(i>>3)*n;if(S.b[i]){x.globalAlpha=al||1;x.drawImage(zlCarre(S.b[i],n),a,b);x.globalAlpha=1;if(S.e[i]===9)rsClou(x,a,b,n);else if(S.e[i])rsBijou(x,S.e[i],a+n/2,b+n/2,n)}else{x.fillStyle=(i+(i>>3))&1?'#ffffff0d':'#ffffff16';x.fillRect(a+1,b+1,n-2,n-2)}}}
/* ---- la page ---- */
function rsPage(bd,re){const G=rsG();plEnCours(bd,'alf-zr',S=>S.n?'المرحلة '+S.n+' · '+rsBut(S):S.pts+' نقطة',S=>rsJeu(S),re);
plSeg(bd,'كيفاش تلعب',[['n','المراحل'],['c','بلا نهاية']],G.m,k=>G.m=k,re);
if(G.m==='n'){const n=rsSuiv(G,0),f=Object.keys(G.et).length;if(n){const V=rbNiv(n),c=el('div','pvcard hyca'),cv=el('canvas'),t=el('div');cv.width=cv.height=320;cv.style.width=cv.style.height='112px';cv.setAttribute('aria-hidden','true');rsTapis(cv.getContext('2d'),V,0,0,40);t.append(el('b',null,'المرحلة '+n),el('p','pvp',RB_M[V.mo]+' · '+rsBut(V)),el('small','pvmeta',f?'كملتي '+f+' من '+RB_N+' · '+Object.values(G.et).reduce((a,b)=>a+b,0)+' ★':RB_N+' مرحلة، كل وحدة بوحدها'),plBtn('🧩 بدا اللعب','yggo',()=>rsNeuf(n)));c.append(cv,t);bd.append(c)}
else bd.append(el('p','pvp','كملتي '+RB_N+' مرحلة كاملين! 🏆 دابا جمع 3 نجوم فكل وحدة.'));
alTitre(bd,'العوالم');const a=el('div','alli');RB_M.forEach((m,i)=>{let k=0,e=0;for(let j=1;j<=RB_PM;j++){const x=G.et[i*RB_PM+j];if(x){k++;e+=x}}const o=rsOuv(G,i*RB_PM+1);a.append(alLigne(o?'🧩':'🔒',(i+1)+'. '+m,o?k+' من '+RB_PM+' · '+e+' ★':'من المرحلة '+(i*RB_PM+1),{s:'zl',fn:()=>rsMonde(i)}))});bd.append(a)}
else{bd.append(plBtn('🧩 بدا اللعب','yggo',()=>rsNeuf(0)));const T=rsTop(G);if(T.length){alTitre(bd,'أحسن النتائج ديالك');const a=el('div','alli');T.forEach((r,i)=>a.append(alLigne(i?'🧩':'🏆',r.p+' نقطة',zlSc(r.li)+' · أحسن سلسلة × '+r.mc,{s:'zl',fin:el('small','pvmeta',alJour(r.d))})));bd.append(a)}}
bd.append(plBtn('📖 القوانين كاملين','g',()=>plRegles('قوانين رصّ الزليج',RS_REG)))}
function rsMonde(i){const G=rsG();pvPanel(RB_M[i],(p,cl)=>{const g=el('div','hygr');for(let j=1;j<=RB_PM;j++){const n=i*RB_PM+j,o=rsOuv(G,n),e=G.et[n]||0,b=el('button','hyn'+(e?' ok':''));b.type='button';b.disabled=!o;b.setAttribute('aria-label','المرحلة '+n+(e?'، '+e+' نجوم':o?'':'، مسدودة'));b.append(el('b',null,String(n)),el('small',null,o?rsEt(e):'🔒'));b.onclick=()=>{cl();rsNeuf(n)};g.append(b)}p.append(g)})}
const rsNeuf=n=>rsJeu(rbPartie(n,Math.floor(Math.random()*4294967296)));
/* ---- la table : le tapis et les trois pièces sur une même toile ---- */
function rsJeu(S0){const S=S0,G=rsG(),X=plTable('plzl plrs',S.n?'المرحلة '+S.n:'رصّ الزليج',()=>menu()),w=X.w,doux=matchMedia('(prefers-reduced-motion: reduce)').matches;w._S=S;
const inf=el('div','hyin rsin'),mil=el('div','zlmi rsmi'),cv=el('canvas','rscv'),dit=el('div','zldi');dit.setAttribute('aria-live','polite');mil.append(cv,dit);w.append(inf,mil);
let n=40,N=40,dpr=1,tg=null,fx=[],vols=[],prev=false,tdit=0,fini=0;
/* place des trois pièces, sous le tapis */
const bac=()=>8*N+Math.round(N*.45),part=()=>cv.width/3;
const taille=()=>{dpr=Math.min(3,devicePixelRatio||1);const s=getComputedStyle(w),H=w.clientHeight-parseFloat(s.paddingTop)-parseFloat(s.paddingBottom)-44-inf.offsetHeight-24;n=Math.max(24,Math.floor(Math.min((innerWidth-16)/8,H/11.5,64)));N=Math.round(n*dpr);cv.width=8*N;cv.height=Math.round(11.4*N);cv.style.width=cv.width/dpr+'px';cv.style.height=cv.height/dpr+'px';w._g={n:N/dpr,bac:bac()/dpr};peint()};
const nb=()=>{const m=Math.floor(N*.52);return m};
const coin=i=>{const p=S.m[i],F=RB_F[p.f],q=nb();return[Math.round(part()*(i+.5)-F.w*q/2),Math.round(bac()+N*1.45-F.h*q/2)]};
/* case visée : la pièce est tenue au-dessus du doigt, pour rester visible */
const vise=()=>{const F=RB_F[S.m[tg.i].f],a=tg.x-F.w*N/2,b=tg.y-N*1.1-F.h*N;return{a,b,x:Math.round(a/N),y:Math.round(b/N)}};
const place=()=>{const v=vise();if(v.b<-N*.9)v.y=Math.max(0,v.y);if(rbPeut(S,tg.i,v.x,v.y)&&v.b<8*N-N*.3)return v;/* tout près d’une place libre : elle s’y met */let d=1e9,r=null;for(let y=v.y-1;y<=v.y+1;y++)for(let x=v.x-1;x<=v.x+1;x++)if(rbPeut(S,tg.i,x,y)){const e=Math.hypot(v.a-x*N,v.b-y*N);if(e<d){d=e;r={...v,x,y}}}return d<N*.85?r:null};
function peint(){const t=performance.now(),x=cv.getContext('2d');x.clearRect(0,0,cv.width,cv.height);rsTapis(x,S,0,0,N,S.ph==='perdu'?.4:1);const P=tg&&place();
if(P){const p=S.m[tg.i],L=rbLignes(S,tg.i,P.x,P.y);x.fillStyle='#fff6d640';L.forEach(l=>l<8?x.fillRect(0,l*N,8*N,N):x.fillRect((l-8)*N,0,N,8*N));rsPiece(x,p,P.x*N,P.y*N,N,.45);x.strokeStyle='#fff6d6';x.lineWidth=Math.max(1,N*.05);RB_F[p.f].C.forEach(([a,b])=>x.strokeRect((P.x+a)*N+N*.06,(P.y+b)*N+N*.06,N*.88,N*.88))}
x.fillStyle='#ffffff0f';for(let i=0;i<3;i++){x.beginPath();x.roundRect(part()*i+N*.08,bac(),part()-N*.16,N*2.9,N*.25);x.fill()}
const M=rbMas(S.b);S.m.forEach((p,i)=>{if(p&&!(tg&&tg.i===i)){const[a,b]=coin(i);rsPiece(x,p,a,b,nb(),S.ph==='joue'&&!rbLibre(M,p.f)?.28:1)}});
fx=fx.filter(f=>t-f.t<f.d);fx.forEach(f=>{const k=Math.max(0,(t-f.t)/f.d),z=N*(1-k);if(z<1)return;x.globalAlpha=1-k*.6;x.drawImage(zlCarre(f.c,N),(f.q&7)*N+(N-z)/2,(f.q>>3)*N+(N-z)/2,z,z);x.globalAlpha=1});
vols=vols.filter(f=>t-f.t<900);vols.forEach(f=>{const k=(t-f.t)/900;x.globalAlpha=Math.min(1,2-2*k);rsBijou(x,f.j,(f.q%8+.5)*N,((f.q>>3)+.5-k*1.6)*N,N*(1+.5*Math.sin(k*3)));x.globalAlpha=1});
if(tg){const v=vise();rsPiece(x,S.m[tg.i],Math.round(v.a),Math.round(v.b),N,P?.92:.8)}}
const anime=()=>{if(prev)return;prev=true;requestAnimationFrame(function f(t){if(!w.isConnected){prev=false;return}peint();if(tdit&&t>tdit){tdit=0;dit.className='zldi'}if(fx.length||vols.length||tdit)requestAnimationFrame(f);else prev=false})};
const infos=()=>{inf.innerHTML='';const c=(a,b)=>{const d=el('div');d.append(el('small',null,a),b.nodeType?b:el('b',null,String(b)));inf.append(d);return d},se=()=>c('السلسلة',S.co>1?'× '+S.co:S.co?'× 1':'—').classList.toggle('on',S.co>0);
if(!S.n){c('النقط',S.pts);se();c('أحسن نتيجة',Math.max(S.pts,(rsTop(G)[0]||{p:0}).p));return}
if(S.but.p){c('النقط',S.pts+' / '+S.but.p);se();c('القطع',S.np);return}
const b=el('b','rsjw');[1,2,3].forEach(j=>{if(!S.but.j[j-1])return;const s=el('span'),k=el('canvas'),r=rbReste(S,j);k.width=k.height=66;rsBijou(k.getContext('2d'),j,33,33,64);s.append(k,document.createTextNode(r?String(r):'✓'));s.setAttribute('aria-label','جوهرة '+RS_JN[j]+': باقي '+r);b.append(s)});c('الجواهر الباقيين',b).classList.add('rsl');se();c('القطع',S.np)};
const mot=t=>{dit.textContent=t;dit.className='zldi on';tdit=performance.now()+1100};
const garde=()=>{if(S.ph==='joue')plGarde('alf-zr',S)};
function lache(P,i){const ev=rbPose(S,i,P.x,P.y),t=performance.now();if(!ev)return;if(!doux)ev.x.forEach(([q,c])=>fx.push({q,c,t,d:320}));if(!doux)ev.j.forEach(([q,j])=>vols.push({q,j,t}));
if(ev.l.length){const L=[];if(ev.vid)L.push('الطبلة خوات!');if(ev.l.length>1)L.push(zlSc(ev.l.length)+' دقة!');if(ev.co>1)L.push('سلسلة × '+ev.co);if(L.length)mot(L.join(' '));if(navigator.vibrate)navigator.vibrate(ev.l.length>1?[25,30,45]:20)}else if(navigator.vibrate)navigator.vibrate(8);
infos();garde();peint();anime();if(S.ph!=='joue')fin()}
/* le doigt prend une pièce dans son bac et la pose sur le tapis */
const pt=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)*dpr,(e.clientY-r.top)*dpr]};
cv.addEventListener('pointerdown',e=>{if(tg||S.ph!=='joue')return;const[x,y]=pt(e);if(y<bac()-N*.2)return;const i=Math.max(0,Math.min(2,Math.floor(x/part())));if(!S.m[i])return;tg={i,x,y,id:e.pointerId};try{cv.setPointerCapture(e.pointerId)}catch(_){}peint()});
cv.addEventListener('pointermove',e=>{if(!tg||tg.id!==e.pointerId)return;[tg.x,tg.y]=pt(e);peint()});
cv.addEventListener('pointerup',e=>{if(!tg||tg.id!==e.pointerId)return;[tg.x,tg.y]=pt(e);const P=place(),i=tg.i;tg=null;if(P)lache(P,i);else peint()});
cv.addEventListener('pointercancel',e=>{if(tg&&tg.id===e.pointerId){tg=null;peint()}});w.addEventListener('contextmenu',e=>e.preventDefault());
const taille2=()=>{if(w.isConnected)taille();else removeEventListener('resize',taille2)};addEventListener('resize',taille2);
function fin(){if(fini)return;fini=1;localStorage.removeItem('alf-zr');const ok=S.ph==='gagne',B=[],sort=plBtn('خرج','g',()=>w._sort()),va=(l,n)=>plBtn(l,'',()=>{w.remove();rsNeuf(n)});let ti,L,et=0;
if(S.n){if(ok){et=rbEtoiles(S);G.et[S.n]=Math.max(G.et[S.n]||0,et);pvSv();const s=rsSuiv(G,S.n);ti='كملتي المرحلة '+S.n+'! 🏆';L=['ب'+alNb(S.np,'قطعة وحدة','جوج قطع','قطع','قطعة')+' · '+S.pts+' نقطة'];if(s)B.push(va('المرحلة '+s,s));if(et<3)B.push(plBtn('عاودها','g',()=>{w.remove();rsNeuf(S.n)}))}
else{ti='ما بقات بلاصة';L=[S.but.p?'وصلتي '+S.pts+' من '+S.but.p+' نقطة':'بقاو '+alNb([1,2,3].reduce((a,j)=>a+rbReste(S,j),0),'جوهرة وحدة','جوج جواهر','جواهر','جوهرة')];B.push(va('عاود المرحلة',S.n))}B.push(sort);suite(ok)}
else{const av=(rsTop(G)[0]||{p:0}).p,best=S.pts>av;if(S.pts){G.top.push({id:pvId(),p:S.pts,li:S.li,mc:S.mc,d:today()});G.top=rsTop(G);pvSv()}ti=best?'رقم جديد! 🏆':'ما بقات بلاصة';L=[S.pts+' نقطة · '+zlSc(S.li)+' · أحسن سلسلة × '+S.mc];if(!best)L.push('أحسن نتيجة: '+av);B.push(va('عاود طرح جديد',0),sort);suite(best)}
function suite(k){setTimeout(()=>{if(!w.isConnected)return;plFin(w,k,ti,L,B);if(et){const c=w.querySelector('.ygfin'),e=el('div','hyet',rsEt(et));e.setAttribute('aria-label',et+' نجوم من 3');c.insertBefore(e,c.children[1])}},doux?60:900)}}
function menu(){pvPanel(S.n?'المرحلة '+S.n:'رصّ الزليج',(p,cl)=>{p.append(plBtn('📖 القوانين','g',()=>{cl();plRegles('قوانين رصّ الزليج',RS_REG)}));if(S.ph==='joue')p.append(plBtn('🔄 عاود من اللول','g',()=>ask('تعاود من اللول؟ هاد الطرح كيتمسح.',()=>{cl();if(S.ph!=='joue')return;if(S.n){w.remove();rsNeuf(S.n)}else{S.ph='perdu';fin()}})));p.append(plBtn('خرج وكمل من بعد','g',()=>{cl();garde();w._sort()}))})}
infos();taille();garde()}
