/* الحية : la page et l’écran de jeu. Règles et étapes dans js/88 ; fenêtre, choix et fin de partie viennent de js/71.
   Réglages : PV.d.pl.hy = {m:'n' étapes|'c' classique, vi vitesse 1..5, mu murs, bt boutons, et:{étape:étoiles}, top:[{id,p,l longueur,vi,mu,d}]}. Partie en cours : localStorage alf-hy.
   Pas de victoire ni de défaite contre le téléphone : rien pour سجل الألعاب. */
const hyG=()=>{const D=plD();D.hy=D.hy||{};const G=D.hy;G.m=G.m||'n';G.vi=G.vi||3;if(G.mu==null)G.mu=1;if(G.bt==null)G.bt=1;G.et=G.et||{};G.top=G.top||[];return G};
/* couleurs d’un monde : sol 1, sol 2, mur, serpent */
const HY_COU=[['#1d4a35','#205039','#7ea86b','#ffd45e'],['#2f3a4c','#334054','#a9b6c9','#8fe388'],['#4a3328','#50382c','#d1986d','#9ae6d8'],['#173f4d','#1a4655','#5fb7c4','#ffc06b'],['#33294f','#392e57','#a48be0','#ffe27a'],['#533626','#5a3b2a','#e2a673','#a6ec8c'],['#4b2a34','#522e39','#d98598','#ffe08a'],['#17483f','#1a5046','#58bfa2','#ffb27d'],['#54301f','#5b3523','#d98a5b','#9fe0ff'],['#26304f','#2a3557','#8195dd','#ffd45e'],['#1f3f56','#22465f','#6db3e3','#ffc48a'],['#262626','#2c2c2c','#a59a87','#ff9b7d']];
const HY_REG=['الحية كتمشي بوحدها. نتا غير كتدورها: فوق، تحت، ليمن، ليسر. ما كترجعش اللور.','كل فاكهة كتاكلها كتطوّل ليك الذيل. شحال ما طوال، شحال ما صعاب.','كتخسر إلا ضربتي فالحيط ولا عضيتي راسك. قبل الضربة عندك خطوة وحدة زايدة باش تدور.','إلا ما كانش الحيط داير بالطبلة، كتخرج من جهة وكتدخل من الجهة الأخرى.',
'المراحل: كل مرحلة عندها عدد ديال الفواكه. كمّلهم وكتحل ليك المرحلة اللي من بعد. كاينين '+HY_N+' مرحلة ف12 عالم، وحتى وحدة ما كتشبه للأخرى.','النجوم على قد الطريق: 3 إلا مشيتي للفواكه بلا دوران بزاف، و1 إلا كملتي وصافي.','البيبان الملونين: دخل من وحدة وكتخرج من صاحبتها، فنفس الاتجاه.','القنافد كيمشيو ويجيو. إلا دخلتي فيهم خسرتي، هوما ما كيدخلوش فيك.','المقص: كيقص ليك '+HY_COUPE+' خانات من الذيل. كيبان كل 4 فواكه من العالم الثالث، وكيغبر من بعد شوية.',
'الكلاسيكية: بحال التيليفونات القدام، ما كتسالاش. كل فاكهة كتعطي 10 × السرعة، وكل 5 فواكه كيبان واحد البونيس: شحال ما زربتي عليه شحال ما عطاك.','إلا وحلتي فمرحلة، تقدر تنقزها: ديما عندك 3 مراحل محلولين.'];
const HY_MAN=['جر بصبعك فأي بلاصة فالشاشة: الحية كتدور لديك الجهة. تقدر تبقى جار وتدور بزاف ديال المرات بلا ما تهز صبعك.','ولا خدم بالسهام اللي لتحت. تقدر تحيدهم من الاختيارات باش تكبر الطبلة.','تقدر تزرب بجوج دورات متابعين، بجوج كيتحسبو.'];HY_REG.push(...HY_MAN);
const hyFr=n=>alNb(n,'فاكهة وحدة','جوج فواكه','فواكه','فاكهة'),hyMo=n=>HY_M[Math.floor((n-1)/HY_PM)][0];
const hyFaites=G=>Object.keys(G.et).length,hyOuv=(G,n)=>{if(G.et[n])return true;let k=0;for(let i=1;i<n;i++)if(!G.et[i]&&++k>2)return false;return true},hySuiv=(G,n)=>{for(let i=n+1;i<=HY_N;i++)if(!G.et[i])return i;for(let i=1;i<=HY_N;i++)if(!G.et[i])return i;return 0};
const hyTop=G=>[...G.top].sort((a,b)=>b.p-a.p).slice(0,5),hyEts=n=>'★'.repeat(n)+'☆'.repeat(3-n);
/* ---- la page ---- */
function hyPage(bd,re){const G=hyG();plEnCours(bd,'alf-hy',S=>S.m==='n'?'المرحلة '+S.n+' · '+S.mg+' من '+S.but:S.pts+' نقطة · الطول '+S.s.length,S=>hyJeu(S),re);
plSeg(bd,'كيفاش تلعب',[['n','المراحل'],['c','الكلاسيكية']],G.m,k=>G.m=k,re);
if(G.m==='n'){const n=hySuiv(G,0),f=hyFaites(G);
if(n){const c=el('div','pvcard hyca'),cv=el('canvas'),t=el('div');cv.setAttribute('aria-hidden','true');t.append(el('b',null,'المرحلة '+n),el('p','pvp','العالم: '+hyMo(n)),el('small','pvmeta',f?'كملتي '+f+' من '+HY_N+' · '+Object.values(G.et).reduce((a,b)=>a+b,0)+' ★':HY_N+' مرحلة، كل وحدة بوحدها'),plBtn('▶ بدا اللعب','yggo',()=>hyNeuf(n)));c.append(cv,t);bd.append(c);hyVue(cv,hyNiv(n),108)}
else bd.append(el('p','pvp','كملتي '+HY_N+' مرحلة كاملين! 🏆 دابا جمع 3 نجوم فكل وحدة.'));
alTitre(bd,'العوالم');const a=el('div','alli');HY_M.forEach((m,i)=>{let k=0,e=0;for(let j=1;j<=HY_PM;j++){const x=G.et[i*HY_PM+j];if(x){k++;e+=x}}const ou=hyOuv(G,i*HY_PM+1),r=alLigne(ou?'🎮':'🔒',(i+1)+'. '+m[0],ou?k+' من '+HY_PM+' · '+e+' ★':'من المرحلة '+(i*HY_PM+1),{s:'hy',fn:()=>hyMonde(i,re)});a.append(r)});bd.append(a)}
else{plSeg(bd,'السرعة',[1,2,3,4,5].map(k=>[k,String(k)]),G.vi,k=>G.vi=k);plSeg(bd,'الحيط داير بالطبلة',[[1,'كاين'],[0,'ما كاينش']],G.mu,k=>G.mu=k);bd.append(plBtn('▶ بدا اللعب','yggo',()=>hyNeuf(0)));
const T=hyTop(G);if(T.length){alTitre(bd,'أحسن النتائج ديالك');const a=el('div','alli');T.forEach((r,i)=>a.append(alLigne(i?'🎮':'🏆',r.p+' نقطة','الطول '+r.l+' · السرعة '+r.vi+(r.mu?' · بالحيط':' · بلا حيط'),{s:'hy',fin:el('small','pvmeta',alJour(r.d))})));bd.append(a)}}
bd.append(plBtn('📖 القوانين كاملين','g',()=>plRegles('قوانين الحية',HY_REG)))}
/* les 25 étapes d’un monde */
function hyMonde(i,re){const G=hyG();pvPanel(HY_M[i][0],(p,cl)=>{const g=el('div','hygr');for(let j=1;j<=HY_PM;j++){const n=i*HY_PM+j,ou=hyOuv(G,n),e=G.et[n]||0,b=el('button','hyn'+(e?' ok':''));b.type='button';b.disabled=!ou;b.setAttribute('aria-label','المرحلة '+n+(e?'، '+e+' نجوم':ou?'':'، مسدودة'));b.append(el('b',null,String(n)),el('small',null,ou?hyEts(e):'🔒'));b.onclick=()=>{cl();hyNeuf(n)};g.append(b)}p.append(g)})}
function hyNeuf(n){const G=hyG();hyJeu(hyPartie(n?'n':'c',{n,mu:G.mu,vi:G.vi,g:Math.floor(Math.random()*4294967296)}))}
/* ---- dessin ---- */
const hyXY=i=>[i%HY_L,(i-i%HY_L)/HY_L];
const hyTon=(c,k)=>{const n=parseInt(c.slice(1),16),f=v=>Math.max(0,Math.min(255,Math.round(k<0?v*(1+k):v+(255-v)*k)));return'rgb('+f(n>>16)+','+f(n>>8&255)+','+f(n&255)+')'};
/* sol et murs, une seule fois par taille */
function hyFond(S,N){const c=document.createElement('canvas'),x=c.getContext('2d'),K=HY_COU[S.mo||0];c.width=HY_L*N;c.height=HY_H*N;const lcd=S.m==='c';
for(let i=0;i<HY_T;i++){const[a,b]=hyXY(i);x.fillStyle=lcd?'#a9bf84':K[(a+b)%2];x.fillRect(a*N,b*N,N,N)}
if(lcd)return c;const M=i=>i>=0&&hyMur(S,i),e=Math.max(2,Math.round(N*.16)),r=N*.3,rond=(a,b,f,dy)=>{const h=M((b*HY_L+a)-HY_L)&&b>0,ba=b<HY_H-1&&M(b*HY_L+a+HY_L),g=a>0&&M(b*HY_L+a-1),d=a<HY_L-1&&M(b*HY_L+a+1),i=.5;x.fillStyle=f;x.beginPath();x.roundRect(a*N+(g?0:i),b*N+dy,N-(g?0:i)-(d?0:i),N,[h||g?0:r,h||d?0:r,ba||d?0:r,ba||g?0:r]);x.fill()};
for(let i=0;i<HY_T;i++)if(M(i)){const[a,b]=hyXY(i);rond(a,b,'#00000059',e)}for(let i=0;i<HY_T;i++)if(M(i)){const[a,b]=hyXY(i);rond(a,b,hyTon(K[2],-.38),0)}
for(let i=0;i<HY_T;i++)if(M(i)){const[a,b]=hyXY(i);x.save();x.beginPath();x.rect(a*N,b*N,N,N-(b<HY_H-1&&M(i+HY_L)?0:e));x.clip();rond(a,b,K[2],0);x.restore();/* petite étoile à huit branches, comme sur le زليج */x.fillStyle=hyTon(K[2],.32);x.beginPath();for(let k=0;k<16;k++){const t=k*Math.PI/8,q=N*(k%2?.13:.2);x.lineTo(a*N+N/2+q*Math.sin(t),b*N+N*.45-q*Math.cos(t))}x.fill()}return c}
const HY_PO=['#4fb4ff','#ff7bc0'];
function hyPorteD(x,i,k,N){const[a,b]=hyXY(i),X=a*N+N/2,Y=b*N+N/2;x.fillStyle=HY_PO[k];x.beginPath();x.roundRect(X-N*.46,Y-N*.46,N*.92,N*.92,[N*.46,N*.46,N*.12,N*.12]);x.fill();x.fillStyle='#0c1020';x.beginPath();x.roundRect(X-N*.28,Y-N*.27,N*.56,N*.73,[N*.28,N*.28,0,0]);x.fill();x.fillStyle=HY_PO[k];x.beginPath();x.arc(X,Y+N*.08,N*.1,0,7);x.fill()}
function hyFruitD(x,X,Y,N,k){const c=['#ff5a4d','#ff9d2e','#b86bff','#ffd93b','#ff6fa8'][k];x.fillStyle='#0000004d';x.beginPath();x.ellipse(X,Y+N*.36,N*.27,N*.09,0,0,7);x.fill();x.fillStyle=c;x.beginPath();if(k===2){for(const[a,b]of[[-.15,-.08],[.15,-.08],[0,-.02],[-.09,.13],[.09,.13],[0,.26]]){x.moveTo(X+a*N+N*.14,Y+b*N);x.arc(X+a*N,Y+b*N,N*.14,0,7)}}else if(k===3)x.ellipse(X,Y+N*.04,N*.36,N*.26,-.5,0,7);else x.arc(X,Y+N*.05,N*.33,0,7);x.fill();x.fillStyle='#ffffff80';x.beginPath();x.ellipse(X-N*.12,Y-N*.07,N*.09,N*.06,-.6,0,7);x.fill();x.fillStyle='#63d06a';x.beginPath();x.ellipse(X+N*.1,Y-N*.33,N*.15,N*.075,-.5,0,7);x.fill()}
function hyHerisson(x,X,Y,N,s){x.fillStyle='#2b1a12';x.beginPath();for(let k=0;k<22;k++){const a=k*Math.PI/11,r=N*(k%2?.34:.49);x.lineTo(X+r*Math.cos(a),Y+r*Math.sin(a))}x.fill();x.fillStyle='#9a6a45';x.beginPath();x.arc(X,Y,N*.29,0,7);x.fill();const[a,b]=s;x.fillStyle='#ffe2bd';x.beginPath();x.arc(X+a*N*.22,Y+b*N*.22,N*.19,0,7);x.fill();x.fillStyle='#1a0f0a';for(const e of[-1,1]){x.beginPath();x.arc(X+a*N*.24+b*e*N*.1,Y+b*N*.24+a*e*N*.1,N*.05,0,7);x.fill()}}
function hyCiseaux(x,X,Y,N){x.strokeStyle='#eef4ff';x.lineWidth=N*.1;x.lineCap='round';x.beginPath();x.moveTo(X-N*.13,Y+N*.1);x.lineTo(X+N*.22,Y-N*.38);x.moveTo(X+N*.13,Y+N*.1);x.lineTo(X-N*.22,Y-N*.38);x.stroke();x.strokeStyle='#ff5a4d';x.lineWidth=N*.09;for(const e of[-1,1]){x.beginPath();x.arc(X+e*N*.18,Y+N*.24,N*.13,0,7);x.stroke()}}
/* le serpent glisse d’une case à l’autre : f = part du pas déjà faite */
function hySerpent(x,S,N,f,mort){const C=i=>{const[a,b]=hyXY(i);return[a*N+N/2,b*N+N/2]},K=HY_COU[S.mo||0][3],s=S.s,seg=[],pts=[];
/* morceau de la case i vers sa voisine j, de t0 à t1 ; par un bord il se dessine des deux côtés, par une porte il est coupé */
const lien=(i,j,t0,t1)=>{const[a,b]=C(i),[c,d]=C(j);let u=c-a,v=d-b;if(Math.abs(u)+Math.abs(v)>N*1.01){const W=HY_L*N,H=HY_H*N;if(!v&&Math.abs(u)>W-N*1.5)u-=Math.sign(u)*W;else if(!u&&Math.abs(v)>H-N*1.5)v-=Math.sign(v)*H;else{if(t1>.5||t0>.5)pts.push([c,d]);if(t0<.5)pts.push([a,b]);return}
seg.push([c-u+u*t0,d-v+v*t0,c-u+u*t1,d-v+v*t1])}seg.push([a+u*t0,b+v*t0,a+u*t1,b+v*t1])};
const n=s.length;if(S.lt>=0&&f<1)lien(S.lt,s[n-1],f,1);for(let k=n-1;k>1;k--)lien(s[k],s[k-1],0,1);lien(s[1],s[0],0,f);
const trace=(l,c)=>{x.strokeStyle=x.fillStyle=c;x.lineWidth=l*N;x.lineCap=x.lineJoin='round';x.beginPath();seg.forEach(([a,b,c,d])=>{x.moveTo(a,b);x.lineTo(c,d)});x.stroke();pts.forEach(([a,b])=>{x.beginPath();x.arc(a,b,l*N/2,0,7);x.fill()})};
const base=mort?'#9aa3a0':K;trace(.86,'#0a1210');trace(.7,base);trace(.3,hyTon(mort?'#9aa3a0':K,-.28));trace(.12,hyTon(mort?'#9aa3a0':K,.45));
/* tête */
const[a,b]=C(s[0]),[c,d]=C(s[1]),dx=HY_DX[S.d],dy=HY_DY[S.d];let v=Math.abs(a-c)+Math.abs(b-d)>N*1.01&&hyPorte(S,s[0])?1:f;const X=a-dx*N*(1-v),Y=b-dy*N*(1-v);x.fillStyle='#0a1210';x.beginPath();x.arc(X,Y,N*.52,0,7);x.fill();x.fillStyle=base;x.beginPath();x.arc(X,Y,N*.44,0,7);x.fill();
for(const e of[-1,1]){const p=X+dx*N*.12-dy*e*N*.22,q=Y+dy*N*.12+dx*e*N*.22;x.fillStyle='#fff';x.beginPath();x.arc(p,q,N*.14,0,7);x.fill();x.fillStyle='#101010';x.beginPath();x.arc(p+dx*N*.05,q+dy*N*.05,N*.075,0,7);x.fill()}
if(!mort&&S.pas%8<2){x.strokeStyle='#ff4d5e';x.lineWidth=N*.07;x.beginPath();x.moveTo(X+dx*N*.44,Y+dy*N*.44);x.lineTo(X+dx*N*.68,Y+dy*N*.68);x.stroke()}}
/* écran à cristaux liquides, pour le mode classique */
function hyLcd(x,S,N,t){const p=Math.max(1,Math.round(N*.07)),F='#26321c',c=i=>{const[a,b]=hyXY(i);x.fillRect(a*N+p,b*N+p,N-2*p,N-2*p)};x.fillStyle='#26321c14';for(let i=0;i<HY_T;i++)c(i);x.fillStyle=F;
if(!S.fin||Math.floor(t/220)%2)S.s.forEach(c);const[a,b]=hyXY(S.s[0]),dx=HY_DX[S.d],dy=HY_DY[S.d],e=N*.16;x.fillStyle='#a9bf84';for(const k of[-1,1])x.fillRect(a*N+N/2+dx*N*.12-dy*k*N*.2-e/2,b*N+N/2+dy*N*.12+dx*k*N*.2-e/2,e,e);
x.fillStyle=F;const u=N/5,des=(i,L)=>{const[a,b]=hyXY(i);L.forEach((r,y)=>[...r].forEach((v,z)=>{if(v==='1')x.fillRect(Math.round(a*N+z*u),Math.round(b*N+y*u),Math.ceil(u),Math.ceil(u))}))};if(S.f>=0)des(S.f,['00110','01110','11111','11111','01110']);if(S.b)des(S.b.i,['10101','01110','11011','01110','10101'])}
function hyVue(cv,S,w){const r=Math.min(3,devicePixelRatio||1),N=Math.max(4,Math.round(w*r/HY_L));cv.width=N*HY_L;cv.height=N*HY_H;cv.style.width=w+'px';const x=cv.getContext('2d');x.drawImage(hyFond(S,N),0,0);S.po.forEach((p,k)=>p.forEach(i=>hyPorteD(x,i,k,N)));S.mob.forEach(m=>{const[a,b]=hyXY(m.a[m.k]);hyHerisson(x,a*N+N/2,b*N+N/2,N,[1,0])});hySerpent(x,Object.assign({lt:-1,pas:5},S),N,1)}
/* ---- la partie ---- */
function hyJeu(S0){const S=S0,G=hyG(),C=S.m==='c',X=plTable('plhy'+(C?' lcd':''),C?'الحية':'المرحلة '+S.n+' · '+hyMo(S.n),()=>menu()),w=X.w,doux=matchMedia('(prefers-reduced-motion: reduce)').matches;w._S=S;S.ev=[];
const rec=(hyTop(G)[0]||{p:0}).p,inf=el('div','hyin'),mil=el('div','hymi'+(S.mu?' mu':'')),cv=el('canvas','hycv'),cpt=el('div','zlcd'),dit=el('div','zldi'),bt=el('div','hybt');dit.setAttribute('aria-live','polite');mil.append(cv,cpt,dit);w.append(inf,mil,bt);
const V=(C?[['النقط'],['الرقم ديالك'],['الطول']]:[['الفواكه'],['الطول'],['أحسن نتيجة']]).map(([l])=>{const d=el('div'),b=el('b');d.append(el('small',null,l),b);inf.append(d);return b}),jauge=el('i','hyja');mil.append(jauge);
let N=20,dpr=1,fond=null,last=0,ac=0,pause=1,cd=0,fini=0,tdit=0;
const taille=()=>{bt.hidden=!G.bt;dpr=Math.min(3,devicePixelRatio||1);const s=getComputedStyle(w),W=innerWidth-20,H=w.clientHeight-parseFloat(s.paddingBottom)-parseFloat(s.paddingTop)-44-inf.offsetHeight-bt.offsetHeight-32,n=Math.max(8,Math.min(W/HY_L,H/HY_H));N=Math.floor(n*dpr);cv.width=N*HY_L;cv.height=N*HY_H;cv.style.width=cv.width/dpr+'px';cv.style.height=cv.height/dpr+'px';fond=hyFond(S,N);dessine(performance.now())};
function dessine(t){const x=cv.getContext('2d'),f=doux||pause&&!fini?1:Math.min(1,ac/S.per);x.drawImage(fond,0,0);
if(C)hyLcd(x,S,N,t);else{const c=i=>{const[a,b]=hyXY(i);return[a*N+N/2,b*N+N/2]};S.po.forEach((p,k)=>p.forEach(i=>hyPorteD(x,i,k,N)));const g=doux?1:1+.07*Math.sin(t/170);if(S.f>=0)hyFruitD(x,...c(S.f),N*g,S.fk);if(S.b&&(S.b.r>8||S.b.r%2))hyCiseaux(x,...c(S.b.i),N*g);
S.mob.forEach(m=>{const[a,b]=c(m.a[m.k]),[p,q]=c(m.a[1]),[r,s]=c(m.a[0]);hyHerisson(x,a,b,N,[Math.sign(p-r)*m.d,Math.sign(q-s)*m.d])});hySerpent(x,S,N,S.gr||S.fin?1:f,S.fin&&S.fin!=='ok')}
const L=C?[S.pts,Math.max(rec,S.pts),S.s.length]:[S.mg+' / '+S.but,S.s.length,G.et[S.n]?hyEts(G.et[S.n]):'☆☆☆'];L.forEach((v,i)=>{if(V[i]._v!==v)V[i].textContent=V[i]._v=v});
jauge.style.width=S.b?100*S.b.r/(C?HY_BON:HY_CIS)+'%':0}
const mot=t=>{dit.textContent=t;dit.className='zldi on';tdit=performance.now()+900},vib=v=>{if(navigator.vibrate)navigator.vibrate(v)};
const garde=()=>{if(!fini&&!S.fin)plGarde('alf-hy',S)},haut=()=>{const L=document.querySelectorAll('#pv .pvs');return L[L.length-1]===w&&!document.hidden},joue=()=>!pause&&!fini;
function arrete(){if(pause)return;pause=1;cd=0;T=null;S.q=[];garde()}
/* une fenêtre au-dessus ou le téléphone rangé = pause, puis un petit compte avant de reprendre */
function tour(t){if(!w.isConnected){fermer();return}const dt=Math.min(100,t-last);last=t;if(!haut()){arrete();cpt.textContent='';requestAnimationFrame(tour);return}
if(pause&&!fini){if(!cd)cd=t+(doux?300:1500);const s=Math.ceil((cd-t)/500);if(t>=cd){pause=0;cd=0;ac=0;cpt.textContent=''}else cpt.textContent=String(s)}
if(joue()){S.t+=dt;ac=Math.min(ac+dt,S.per*2);while(ac>=S.per&&!S.fin){ac-=S.per;hyPas(S);for(const e of S.ev){if(e==='mange'){vib(14);garde()}else if(e==='bonus'){vib([20,30,20]);mot('بونيس!')}else if(e==='coupe'){vib([20,30,20]);mot('قصيتي الذيل!')}}S.ev=[]}if(S.fin)fin()}
if(tdit&&t>tdit){tdit=0;dit.className='zldi'}dessine(t);if(!fini||C&&!doux)requestAnimationFrame(tour)}
const va=d=>{if(joue())hyTourne(S,d)};
/* glisser n’importe où : chaque trait d’une demi-case tourne, sans lever le doigt */
let T=null;w.addEventListener('pointerdown',e=>{if(e.target.closest('button')||T||fini)return;T={id:e.pointerId,x:e.clientX,y:e.clientY};try{w.setPointerCapture(e.pointerId)}catch(_){}});
w.addEventListener('pointermove',e=>{if(!T||T.id!==e.pointerId)return;const a=e.clientX-T.x,b=e.clientY-T.y,A=Math.abs(a),B=Math.abs(b);if(Math.max(A,B)<18)return;if(Math.max(A,B)>Math.min(A,B)*1.25)va(A>B?a>0?1:3:b>0?2:0);T.x=e.clientX;T.y=e.clientY});
const leve=e=>{if(T&&T.id===e.pointerId)T=null};w.addEventListener('pointerup',leve);w.addEventListener('pointercancel',leve);w.addEventListener('contextmenu',e=>e.preventDefault());
[['u','الفوق','m5 15 7-7 7 7',0],['l','لليسر','M15 5 8 12l7 7',3],['d','لتحت','m5 9 7 7 7-7',2],['r','لليمن','m9 5 7 7-7 7',1]].forEach(([c,l,p,d])=>{const b=el('button','zlto hy'+c);b.type='button';b.setAttribute('aria-label',l);b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+p+'"/></svg>';b.addEventListener('pointerdown',e=>{e.preventDefault();b.classList.add('on');va(d)});const h=()=>b.classList.remove('on');b.addEventListener('pointerup',h);b.addEventListener('pointercancel',h);b.addEventListener('pointerleave',h);b.addEventListener('click',e=>{if(e.detail===0)va(d)});bt.append(b)});
const touche=e=>{if(!haut())return;const d={ArrowUp:0,ArrowRight:1,ArrowDown:2,ArrowLeft:3,KeyW:0,KeyD:1,KeyS:2,KeyA:3}[e.code];if(d==null)return;e.preventDefault();if(!e.repeat)va(d)};
addEventListener('keydown',touche);addEventListener('resize',taille);document.addEventListener('visibilitychange',arrete);
function fermer(){removeEventListener('keydown',touche);removeEventListener('resize',taille);document.removeEventListener('visibilitychange',arrete)}
const HY_F={mur:'ضربتي فالحيط',queue:'عضيتي راسك',mob:'ضربتي فالقنفود'};
function fin(){fini=1;pause=1;cpt.textContent='';localStorage.removeItem('alf-hy');const ok=S.fin==='ok',s=Math.round(S.t/1000),temps='المدة '+Math.floor(s/60)+':'+String(s%60).padStart(2,'0');vib(ok?[30,40,60]:120);let ti,L,B,gagne=ok;
const re=()=>{w.remove();hyNeuf(C?0:S.n)},sort=plBtn('خرج','g',()=>w._sort());
if(C){gagne=S.pts>rec;if(S.pts){G.top.push({id:pvId(),p:S.pts,l:S.s.length,vi:S.vi,mu:S.mu,d:today()});G.top=hyTop(G);pvSv()}ti=gagne?'رقم جديد! 🏆':HY_F[S.fin]||'عمرتي الطبلة كاملة! 🏆';L=[S.pts+' نقطة · الطول '+S.s.length,gagne&&!rec?temps:'أحسن نتيجة: '+Math.max(rec,S.pts)];B=[plBtn('عاود','',re),sort]}
else if(ok){const e=hyEt(S),av=G.et[S.n]||0;if(e>av){G.et[S.n]=e;pvSv()}const n=hySuiv(G,S.n);ti='كملتي المرحلة '+S.n;L=[hyEts(e),temps,e<3?'باش تجيب 3 نجوم، قصر الطريق بين الفواكه.':'طريق مقادة. ما كاين ما يتقال.'];B=[...(n?[plBtn('المرحلة '+n,'',()=>{w.remove();hyNeuf(n)})]:[]),plBtn('عاودها','g',re),sort]}
else{const n=hySuiv(G,S.n);ti=HY_F[S.fin];L=[S.mg?'كليتي '+hyFr(S.mg)+' من '+S.but+'.':'ما كليتي حتى فاكهة هاد المرة.'];B=[plBtn('عاود المرحلة','',re),...(n&&n!==S.n&&hyOuv(G,n)?[plBtn('نقز للمرحلة '+n,'g',()=>{w.remove();hyNeuf(n)})]:[]),sort]}
setTimeout(()=>{if(w.isConnected){plFin(w,gagne,ti,L,B);if(!C&&ok)w.querySelector('.ygfin p').className='hyet'}},doux?50:900)}
function menu(){if(fini)return;pvPanel('الحية',(p,cl)=>{p.append(el('p','pvp','اللعب واقف. ملي تسد هاد الصفحة كيكمل.'));plSeg(p,'السهام اللي لتحت',[[1,'كاينين'],[0,'غير بالصبع']],G.bt,k=>{G.bt=k;taille()});p.append(plBtn('📖 القوانين','g',()=>{cl();plRegles('قوانين الحية',HY_REG)}));if(!C)p.append(plBtn('🔁 عاود المرحلة من الأول','g',()=>{cl();fini=1;localStorage.removeItem('alf-hy');w.remove();hyNeuf(S.n)}));else p.append(plBtn('🏳 سالي الطرح','r',()=>ask('تسالي الطرح دابا؟ النقط كيتسجلو.',()=>{cl();if(!fini){S.fin='stop';fin()}})));p.append(plBtn('خرج وكمل من بعد','g',()=>{cl();garde();w._sort()}))})}
taille();garde();requestAnimationFrame(t=>{last=t;tour(t)})}
AL_V.hy=['الحية',(b,r)=>hyPage(b,r)];AL_HD.hy=()=>{const G=hyG(),f=hyFaites(G);return f?'كملتي '+f+' من '+HY_N+' مرحلة':HY_N+' مرحلة، والكلاسيكية ديال زمان'};
AL_GR.find(g=>g[0]==='وقت الراحة')[1].push(['hy','🐍','الحية',()=>plLit('alf-hy')?'طرح كيتسناك':HY_N+' مرحلة، والكلاسيكية ديال زمان','snake serpent hayya lhayya 7ayya l7ya الحية حية سنيك سناك ثعبان nokia نوكيا']);
