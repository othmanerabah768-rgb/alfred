/* البيار والسنوكر : la tête du téléphone. Tourne à part (Worker) et ne connaît que ce que le joueur voit : les billes et les règles (js/92, js/93).
   Il essaie des coups dans la vraie simulation, regarde où la blanche s’arrête et ce qu’il laisse à l’autre, puis tire avec une main qui tremble (BL_NIV) : c’est ce tremblement qui le rend battable, jamais une triche.
   Mesuré le 30/12/2026 par tools/biyar-niveaux.mjs. */
if(typeof blNeuf==='undefined')importScripts('92-biyar-physique.js','93-biyar-regles.js');
/* a : tremblement de l’angle (rad), v : de la force, n : essais avec tremblement, g : regarde la suite, p : poches regardées */
const BL_NIV=[{a:.0085,v:.09,n:0,g:.25,p:4},{a:.0055,v:.055,n:5,g:.8,p:6},{a:.0038,v:.03,n:9,g:1,p:9}];
const blHas=()=>{let u=0;while(!u)u=Math.random();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*Math.random())};
const blErf=x=>{const t=1/(1+.3275911*x);return 1-(((((1.061405429*t-1.453152027)*t)+1.421413741)*t-.284496736)*t+.254829592)*t*Math.exp(-x*x)};
/* le chemin d’une bille est-il libre ? */
function blLigne(T,b,x,y,X,Y,s1,s2){const dx=X-x,dy=Y-y,l=Math.hypot(dx,dy)||1e-9,ux=dx/l,uy=dy/l,D=2*T.R;for(let i=1;i<b.length;i++){const p=b[i];if(!p||i===s1||i===s2)continue;const a=p[0]-x,c=p[1]-y,s=a*ux+c*uy;if(s<-1e-6||s>l+D)continue;const e=s>l?Math.hypot(p[0]-X,p[1]-Y):Math.abs(a*uy-c*ux);if(e<D)return false}return true}
/* chance de rentrer la bille i dans la poche k depuis (x,y), avec un tremblement sig ; null si impossible en direct */
function blChance(T,b,x,y,i,k,sig){const p=b[i],t=T.tr[k],dx=t.mx-p[0],dy=t.my-p[1],d2=Math.hypot(dx,dy)||1e-6,near=d2<.05,ux=near?t.dx:dx/d2,uy=near?t.dy:dy/d2,cp=ux*t.dx+uy*t.dy;if(cp<(t.dy?.5:.55))return null;const gx=p[0]-2*T.R*ux,gy=p[1]-2*T.R*uy;if(Math.abs(gx)>T.W/2-T.R*.98||Math.abs(gy)>T.L/2-T.R*.98)return null;
const cx=gx-x,cy=gy-y,d1=Math.hypot(cx,cy)||1e-6,cc=(cx*ux+cy*uy)/d1;if(cc<.18)return null;const tol=(t.m/2*cp-T.R*.82);if(tol<=0)return null;if(!blLigne(T,b,p[0],p[1],t.mx,t.my,i)||!blLigne(T,b,x,y,gx,gy,i))return null;
const e=sig*d1/(2*T.R*cc)*Math.max(.05,d2)+1e-6;return{i,k,pr:blErf(tol/(Math.SQRT2*e)),a:Math.atan2(cy,cx),d1,d2,cc}}
/* billes qu’il peut viser, avec ce qu’elles rapportent et ce qu’il faut annoncer */
function blButs(S){const L=blPermis(S);if(S.k==='p')return L.map(i=>({i,g:i===8?12:1}));const A=L.map(i=>({i,g:S.on==='r'?1:S.on==='c'?blVal(i):S.on,nom:S.on==='c'?i:0}));if(S.lib)S.b.forEach((p,i)=>{if(p&&i>15&&!L.includes(i))A.push({i,g:S.on==='r'?1:S.on,nom:i})});return A}
/* ce que vaut la table pour celui qui a la main, en billes (8-ball) ou en points (snooker) */
function blVaut(S,N){if(S.ph==='fin')return 0;const T=BL_T[S.k],sn=S.k==='s',A=blButs(S),q=sn?.62:.7;let P=[[S.b[0][0],S.b[0][1]]];if(S.main==='t')return 1/(1-q);if(S.main==='d')P=[[.2,T.D.y-.03],[-.2,T.D.y-.03],[0,T.D.y-.2]];if(S.main==='k')P=[[0,T.ligne-.05],[.35,T.ligne-.05],[-.35,T.ligne-.05]];let m=0,m2=0;
for(const [x,y] of P)for(const o of A)for(let k=0;k<6;k++){const c=blChance(T,S.b,x,y,o.i,k,N.a*1.25);if(!c)continue;const s=c.pr*(sn?S.on==='r'?1.2:o.g/5:1);if(s>m){m2=m;m=s}else if(s>m2)m2=s}
const v=(m+.12*m2)/(1-q)*(sn?3.6:1);return S.k==='p'&&A.length===1&&A[0].i===8?v+m*6:v}
/* note d’un état après un coup de j */
function blNote(S,E,j,N){const sn=S.k==='s';let u=0;for(const e of E){if(e.k==='fin')return e.g===j?sn?25:14:sn?-25:-14;if(e.k==='pts')u+=e.n;if(e.k==='faute'&&sn)u-=e.pts;if(e.k==='faute'&&!sn)u-=.6;if(e.k==='in'&&!sn&&e.i!==8&&S.gr[j]!=null)u+=blGr(e.i)===S.gr[j]?1:-.7}
if(S.ph==='choix'&&S.ch){const m=S.pl===j?1:-1;return u+m*(sn?Math.max(1.5,blVaut(S,N)):1.5)}const v=blVaut(S,N);return S.pl===j?u+v*N.g+(sn?.4:.15):u-v*.95}
function blEssai(S,c,N,t){const X=blCopie(S),d=t?{a:c.a+N.a*blHas(),v:c.v*(1+N.v*blHas()),h:c.h,ap:c.ap,nom:c.nom}:c;if(c.x){X.b[0]=c.x}const E=blEntier(X,d).E;return{X,E,u:blNote(X,E,S.pl,N)}}
const BL_V=[.7,1.1,1.6,2.3,3.2,4.4],BL_H=[[0,0],[0,.38],[0,-.42],[.32,.1],[-.32,.1]];
/* meilleur coup trouvé, sans tremblement ajouté : {a,v,h,ap,nom,x: place de la blanche,u,pr} */
function blCherche(S,N,ms){const T=BL_T[S.k],sn=S.k==='s',t0=Date.now(),/* téléphone lent : le temps est partagé, il en reste toujours pour les essais avec tremblement */lim=f=>Date.now()-t0>ms*(f||1),A=blButs(S),j=S.pl,C=[];let P=[null];
/* blanche en main : quelques places, gardées si elles offrent une bonne poche */
if(S.main){const Q=[];const voit=(x,y)=>{if(!blPlaceOk(S,x,y))return;let m=0;for(const o of A)for(let k=0;k<6;k++){const c=blChance(T,S.b,x,y,o.i,k,N.a);if(c)m=Math.max(m,c.pr*(sn?1:1)-(1-c.cc)*.08+(c.cc<.995&&c.cc>.8?.03:0))}Q.push([m,x,y])};
if(S.main==='t'){for(const o of A)for(let k=0;k<6;k++){const p=S.b[o.i],t=T.tr[k],w=Math.atan2(t.my-p[1],t.mx-p[0]);for(const d of [.22,.45])for(const e of [0,.25,-.25,.55,-.55])voit(p[0]-Math.cos(w+e)*d,p[1]-Math.sin(w+e)*d)}}
else if(S.main==='d')for(let i=0;i<=8;i++)for(const r of [.35,.75,.99])voit(T.D.r*r*Math.cos(Math.PI*(1+i/8)),T.D.y+T.D.r*r*Math.sin(Math.PI*(1+i/8)));
else for(let i=-4;i<=4;i++)for(const y of [.01,.25])voit(i*.135,T.ligne-y);
Q.sort((a,b)=>b[0]-a[0]);P=Q.slice(0,S.main==='t'?4:3).map(q=>[q[1],q[2]]);if(!P.length)P=[S.b[0]]}
for(const x of P){const [cx,cy]=x||S.b[0],b=S.b.slice();b[0]=[cx,cy];for(const o of A)for(let k=0;k<6;k++){const c=blChance(T,b,cx,cy,o.i,k,N.a);if(c&&c.pr>.02)C.push(Object.assign(c,{o,x}))}}
C.sort((a,b)=>b.pr*(sn?1+b.o.g*.12:1)-a.pr*(sn?1+a.o.g*.12:1));const R=[],met=(c,pr)=>{const e=blEssai(S,c,N,0);c.pr=pr;c.u0=e.u;c.ok=(!c.ap&&!c.i||e.E.some(z=>z.k==='in'&&z.i===c.i))&&e.X.pl===j&&e.X.ph!=='choix'||e.X.ph==='fin'&&e.X.g===j;c.u=pr==null?e.u:c.ok?pr*e.u-(1-pr)*(sn?3:1.6):-99;R.push(c)};
for(const c of C.slice(0,N.p)){const besoin=Math.sqrt(2*T.mr*BL_G*(c.d2/(c.cc*c.cc)*1.6+c.d1))*1.15;for(const v of BL_V){if(v<besoin)continue;for(const h of N.g<.5?[[0,0]]:BL_H){if(lim(.42))break;met({a:c.a,v,h,ap:S.k==='p'?{b:c.i,p:c.k}:null,nom:c.o.nom,x:c.x,i:c.i},c.pr)}}}
R.sort((a,b)=>b.u-a.u);let B=R.slice(0,N.n?7:3);
/* jouer la défense, ou au moins toucher une bille permise */
if(!B.length||B[0].pr<.62){const D=[],x=P[0],[cx,cy]=x||S.b[0],n0=R.length;for(const o of A.slice().sort(()=>Math.random()-.5).slice(0,7)){const p=S.b[o.i],d=Math.hypot(p[0]-cx,p[1]-cy),w=Math.atan2(p[1]-cy,p[0]-cx),z=Math.asin(Math.min(1,2*T.R/d));for(const f of N.g<.5?[-.4,.4]:[-.93,-.7,-.35,.02,.35,.7,.93]){const m=blPremiere(T,S.b,cx,cy,w+f*z);if(!m||m.i!==o.i)continue;for(const v of N.g<.5?[1.4]:[.6,1.1,1.8,2.8]){if(lim(.6)&&R.length>n0)break;met({a:w+f*z,v,h:[0,0],ap:null,nom:o.nom,x})}}}
if(R.length===n0||R.slice(n0).every(c=>c.u0<(sn?-3.9:-1.5))){/* caché : par la bande */for(let i=0;i<(N.g<.5?70:220);i++){if(lim(.7)&&i>60)break;const o=A[i%A.length];met({a:Math.random()*2*Math.PI,v:i%2?1.7:2.8,h:[0,0],ap:null,nom:o.nom,x})}}
D.push(...R.slice(n0).sort((a,b)=>b.u-a.u).slice(0,N.n?8:3));B=B.concat(D)}
if(N.n){for(const c of B){if(lim()&&c!==B[0])break;let s=0;for(let i=0;i<N.n;i++)s+=blEssai(S,c,N,1).u;c.u=s/N.n;c.su=1}const M=B.filter(c=>c.su);if(M.length)B=M}
B.sort((a,b)=>b.u-a.u);return B[0]}
/* le coup joué : cherché, puis tremblé */
/* f : sa main suit le niveau du joueur (js/96) ; 1 au départ, plus petit = plus précis */
function blIA(S,niv,ms,f){const N=Object.assign({},BL_NIV[niv]),T=BL_T[S.k];N.a*=f||1;const rond=c=>({a:c.a+N.a*blHas(),v:Math.min(BL_VMAX[S.k],c.v*(1+N.v*blHas())),h:c.h,ap:c.ap||null,nom:c.nom||0,x:c.x||null});if(S.k==='p'&&S.ph==='casse'&&!S.df){const x=(Math.random()<.5?-1:1)*(.05+Math.random()*.25),y=T.ligne-.02,p=S.b[1]&&S.b.slice(1).reduce((m,q)=>!m||q[1]<m[1]?q:m,null);return rond({a:Math.atan2(p[1]-y,p[0]-x),v:[6.5,8,9][niv],h:[0,0],x:[x,y]})}
return rond(blCherche(S,N,ms||2200)||{a:Math.random()*6.28,v:2,h:[0,0]})}
const BL_VMAX={p:9,s:7.5};
/* ce qu’il choisit après une faute ou une casse ratée */
function blChoixIA(S,niv){const N=BL_NIV[niv],C=S.ch,h=x=>C.includes(x);if(S.k==='s'){const v=blVaut(S,N),X=blCopie(S);X.pl=1-X.pl;X.lib=0;const w=blVaut(X,N);if(h('remet')&&v<3.2)return'remet';return v<1&&w<.8&&niv?'rejoue':'joue'}
if(h('garde8'))return'garde8';if(h('cuis8'))return'cuis8';if(h('moi'))return'moi';const X=blCopie(S);X.main='k';return blVaut(S,N)>=blVaut(X,N)?'prend':'cuisine'}
if(typeof document==='undefined'&&typeof WorkerGlobalScope!=='undefined')onmessage=e=>{const d=e.data;postMessage({id:d.id,r:d.ch?blChoixIA(d.S,d.v):blIA(d.S,d.v,d.ms,d.f)})};
