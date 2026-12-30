/* البيار والسنوكر : le mouvement des billes, sans écran ni règles (js/93 juge, js/94 joue pour le téléphone, js/95 dessine, js/96 est l’écran).
   Mètres, secondes. x = largeur, y = longueur (−y : le côté de la casse), z vers le haut. Bille : {x,y,vx,vy,wx,wy,wz,on}.
   Sources, lues le 30/12/2026 : frottements et rebonds drdavepoolinfo.com (physical properties) ; bande : modèle de Han 2005 (pooltool.readthedocs.io, ball_cushion/han_2005) ;
   snooker : dimensions du règlement WPBSA, section 1 ; 8-ball : table de 9 pieds de la WPA (2,54 × 1,27 m).
   Choix : la bille ne quitte jamais le tapis (ni saut, ni massé), et deux billes se touchent sans frottement : la ligne de visée dit donc toujours vrai.
   Le calcul ne dépend que de l’état, jamais de la vitesse de l’écran : même coup, même résultat, à l’écran comme dans la tête du téléphone. */
const BL_G=9.81;
const BL_T={p:blTable('p',{W:1.27,L:2.54,R:.028575,mc:.126,ms:.138,tc:38,ts:76,rc:.012,rs:.012,pc:.062,dc:.044,ps:.062,ds:.069,h:1.27,ec:.95,mr:.0095}),s:blTable('s',{W:1.778,L:3.569,R:.02625,mc:.094,ms:.104,tc:45,ts:90,rc:.05,rs:.045,pc:.052,dc:.038,ps:.05,ds:.056,h:1.3,ec:.95,mr:.0075})};
/* mc, ms : largeur des bouches (coin, milieu) ; tc, ts : angle des joues ; rc, rs : leur arrondi ; pc, ps : rayon du trou ; dc, ds : son recul derrière le coin ou la bande */
function blTable(k,o){const T=Object.assign({k,seg:[],arc:[],tr:[],bandes:[]},o),X=o.W/2,Y=o.L/2,rad=Math.PI/180,a=o.mc/Math.SQRT2,s=o.ms/2;
/* une bande : du point V1 au point V2 (bouches), n vers le tapis ; chaque bout tourne vers le trou */
const bande=(v1,v2,n,t1,r1,t2,r2)=>{const L=Math.hypot(v2[0]-v1[0],v2[1]-v1[1]),u=[(v2[0]-v1[0])/L,(v2[1]-v1[1])/L],o=[-n[0],-n[1]],P=[],c=T.bandes.length;
const bout=(v,d,t,r)=>{const q=t*rad,g=r*Math.tan(q/2),e=[v[0]-d[0]*g,v[1]-d[1]*g],f=[d[0]*Math.cos(q)+o[0]*Math.sin(q),d[1]*Math.cos(q)+o[1]*Math.sin(q)],C=[e[0]+o[0]*r,e[1]+o[1]*r],b=[v[0]+f[0]*g,v[1]+f[1]*g],z=[b[0]+f[0]*.085,b[1]+f[1]*.085],m=[-d[0]*-Math.sin(q)+n[0]*Math.cos(q),-d[1]*-Math.sin(q)+n[1]*Math.cos(q)];
T.arc.push({x:C[0],y:C[1],r,c});T.seg.push({x:b[0],y:b[1],ux:f[0],uy:f[1],l:.085,nx:m[0],ny:m[1],c});const A=[];for(let i=0;i<=8;i++){const w=q*i/8;A.push([C[0]+(n[0]*Math.cos(w)+d[0]*Math.sin(w))*r,C[1]+(n[1]*Math.cos(w)+d[1]*Math.sin(w))*r])}return{e,A,z}};
const B=bout(v2,u,t2,r2),A=bout(v1,[-u[0],-u[1]],t1,r1),l=Math.hypot(B.e[0]-A.e[0],B.e[1]-A.e[1]);T.seg.push({x:A.e[0],y:A.e[1],ux:u[0],uy:u[1],l,nx:n[0],ny:n[1],c,nez:1});P.push(A.z,...A.A.slice().reverse(),...B.A,B.z);T.bandes.push({p:P,n})};
for(const q of [1,-1]){bande([q*X,q*(s)],[q*X,q*(Y-a)],[-q,0],o.ts,o.rs,o.tc,o.rc);bande([q*X,-q*(s)],[q*X,-q*(Y-a)],[-q,0],o.ts,o.rs,o.tc,o.rc);bande([-(X-a),q*Y],[X-a,q*Y],[0,-q],o.tc,o.rc,o.tc,o.rc)}
/* trous : 0 1 en bas, 2 3 au milieu, 4 5 en haut. m = milieu de la bouche, d = sens d’entrée */
for(const [i,j] of [[-1,-1],[1,-1],[-1,0],[1,0],[-1,1],[1,1]]){const h=Math.SQRT1_2;T.tr.push(j?{x:i*(X+o.dc*h),y:j*(Y+o.dc*h),r:o.pc,mx:i*(X-a/2),my:j*(Y-a/2),dx:i*h,dy:j*h,m:o.mc}:{x:i*(X+o.ds),y:0,r:o.ps,mx:i*X,my:0,dx:i,dy:0,m:o.ms})}
if(k==='s'){const b=-Y+.737;T.D={y:b,r:.292};T.mou={16:[.292,b],17:[-.292,b],18:[0,b],19:[0,0],20:[0,Y/2],21:[0,Y-.324]}}else{T.ligne=-Y/2;T.mouche=[0,Y/2]}return T}
/* b : [[x,y]|null…], la blanche en 0 */
function blSim(T,b,o){o=o||{};return{T,t:0,b:b.map(p=>p?{x:p[0],y:p[1],vx:0,vy:0,wx:0,wy:0,wz:0,on:1,g:-1}:{x:0,y:0,vx:0,vy:0,wx:0,wy:0,wz:0,on:0,g:-1}),prem:-1,tprem:-1,ap:0,ban:new Set(),in:[],bb:0,ch:0,ymax:p0y(b),son:o.son?[]:null}}
const p0y=b=>b[0]?b[0][1]:0;
/* coup : a angle, v vitesse, h = [côté, haut], en rayons, dans un disque de 0,5 */
function blFrappe(S,c){const q=S.b[0],R=S.T.R,ca=Math.cos(c.a),sa=Math.sin(c.a),w=2.5*c.v/R,h=c.h||[0,0];q.vx=ca*c.v;q.vy=sa*c.v;q.wx=-sa*w*h[1];q.wy=ca*w*h[1];q.wz=w*h[0];
/* une bille déjà collée à une bande ne « touche » cette bande qu’après l’avoir quittée (WPA 3.3) */
S.b.forEach(p=>{if(p.on)S.T.seg.forEach(s=>{if(s.nez&&Math.abs((p.x-s.x)*s.nx+(p.y-s.y)*s.ny-R)<5e-4&&Math.abs((p.x-s.x)*s.ux+(p.y-s.y)*s.uy-s.l/2)<=s.l/2)p.g=s.c})})}
const blBouge=p=>p.vx!==0||p.vy!==0||p.wz!==0||p.wx!==0||p.wy!==0;
/* avance d’un pas ; rend faux quand tout est arrêté */
function blPas(S){const T=S.T,R=T.R,B=S.b,n=B.length,M=[];let vm=0,gl=0;for(let i=0;i<n;i++){const p=B[i];if(p.on&&blBouge(p)){M.push(i);const v=p.vx*p.vx+p.vy*p.vy;if(v>vm)vm=v;if(Math.abs(p.vx-R*p.wy)+Math.abs(p.vy+R*p.wx)>1e-6)gl=1}}if(!M.length)return false;vm=Math.sqrt(vm);
/* tout roule : la vitesse change à peine, le pas peut être long */const m=gl?.006:.04,h=vm>0?Math.min(m,.03/vm):m;let tc=h,ka=0,A=null,C=null;
/* vitesse moyenne pendant le pas : c’est elle qui dit qui se touche, et quand */
for(const i of M)blMoy(B[i],R,h,T.mr);
for(const i of M){const p=B[i],r=Math.abs(p.ax)+Math.abs(p.ay);if(!r)continue;const reach=r*h+2*R+vm*h;
for(let j=0;j<n;j++){const q=B[j];if(j===i||!q.on)continue;const dx=q.x-p.x,dy=q.y-p.y;if(dx>reach||dx<-reach||dy>reach||dy<-reach)continue;const mq=blBouge(q);if(mq&&j<i&&(q.ax||q.ay))continue;const wx=p.ax-(mq?q.ax:0),wy=p.ay-(mq?q.ay:0),b=dx*wx+dy*wy;if(b<=0)continue;const a=wx*wx+wy*wy,c=dx*dx+dy*dy-4*R*R,D=b*b-a*c;if(c<=4e-6*R){/* déjà au contact : seulement si elles se rapprochent pour de vrai */if((tc>0||!ka)&&(p.vx-q.vx)*dx+(p.vy-q.vy)*dy>2e-3*R){tc=0;ka=1;A=p;C=q;A.i=i;C.i=j}continue}/* deux billes qui se poussent tout doucement restent au contact, sans choc à chaque instant */if(D<4e-6*R*R)continue;const t=c/(b+Math.sqrt(D));if(t<tc){tc=t;ka=1;A=p;C=q;A.i=i;C.i=j}}
if(Math.abs(p.x)<T.W/2-R-r*h&&Math.abs(p.y)<T.L/2-R-r*h)continue;
for(const s of T.seg){const vn=p.ax*s.nx+p.ay*s.ny;if(vn>=0)continue;const d=(p.x-s.x)*s.nx+(p.y-s.y)*s.ny-R;if(d<-R)continue;if(d<=1e-6&&p.vx*s.nx+p.vy*s.ny>-1e-3)continue;const t=d<=0?0:-d/vn;if(t>=tc&&!(t===0&&!ka))continue;const e=(p.x+p.ax*t-s.x)*s.ux+(p.y+p.ay*t-s.y)*s.uy;if(e<0||e>s.l)continue;tc=t;ka=2;A=p;C=s;A.i=i}
for(const s of T.arc){const dx=s.x-p.x,dy=s.y-p.y,b=dx*p.ax+dy*p.ay;if(b<=0)continue;const k=R+s.r,c=dx*dx+dy*dy-k*k;if(c<=2e-6*k){if((tc>0||!ka)&&p.vx*dx+p.vy*dy>1e-3*k){tc=0;ka=3;A=p;C=s;A.i=i}continue}const a=p.ax*p.ax+p.ay*p.ay,D=b*b-a*c;if(D<0)continue;const t=c/(b+Math.sqrt(D));if(t<tc){tc=t;ka=3;A=p;C=s;A.i=i}}}
for(const i of M)blAvance(B[i],R,tc,T.mr);S.t+=tc;
if(ka===1){const dx=C.x-A.x,dy=C.y-A.y,d=Math.hypot(dx,dy),nx=dx/d,ny=dy/d,o=(2*R-d)/2;if(o>0){A.x-=nx*o;A.y-=ny*o;C.x+=nx*o;C.y+=ny*o}const vn=(A.vx-C.vx)*nx+(A.vy-C.vy)*ny;if(vn>.05&&blAmas(S,A.i,C.i)){if(S.prem<0&&(A.i===0||C.i===0)){S.prem=A.i||C.i;S.tprem=S.t}if(S.son)S.son.push([1,vn])}else if(vn>0){const J=vn*(vn<.02?.5:.985);A.vx-=J*nx;A.vy-=J*ny;C.vx+=J*nx;C.vy+=J*ny;if(S.prem<0&&(A.i===0||C.i===0)){S.prem=A.i||C.i;S.tprem=S.t}if(S.son)S.son.push([1,vn])}}
else if(ka){let nx=C.nx,ny=C.ny;if(ka===3){const d=Math.hypot(A.x-C.x,A.y-C.y);nx=(A.x-C.x)/d;ny=(A.y-C.y)/d}const vn=blBande(A,-nx,-ny,T);if(A.g!==C.c){if(A.i)S.ban.add(A.i);if(S.prem>=0)S.ap=1;if(A.i===0&&S.prem<0)S.bb++}if(S.son&&vn>.05)S.son.push([2,vn])}
for(const i of M){const p=B[i];if(p.g>=0){const s=T.seg.find(s=>s.nez&&s.c===p.g);if((p.x-s.x)*s.nx+(p.y-s.y)*s.ny-R>1e-3)p.g=-1}if(i===0&&S.prem<0&&p.y>S.ymax)S.ymax=p.y;
if(Math.abs(p.x)<T.W/2-.05&&Math.abs(p.y)<T.L/2-.05)continue;for(let k=0;k<6;k++){const h=T.tr[k];if((p.x-h.x)**2+(p.y-h.y)**2<h.r*h.r||Math.abs(p.x)>T.W/2+.2||Math.abs(p.y)>T.L/2+.2){p.on=0;p.tr=k;S.in.push([i,k]);if(S.son)S.son.push([3,Math.hypot(p.vx,p.vy)]);break}}}
return true}
/* billes serrées (le triangle, la casse) : elles se compriment toutes ensemble. Ressorts de Hertz à très petit pas, 3 ms au plus. Rend faux s’il n’y a pas d’amas */
function blAmas(S,i,j){const R=S.T.R,B=S.b,G=(2*R+4e-4)**2,pres=(a,b)=>a!==b&&B[b].on&&(B[a].x-B[b].x)**2+(B[a].y-B[b].y)**2<G;let k=0;for(let q=0;q<B.length;q++)if(q!==i&&q!==j&&(pres(j,q)||pres(i,q)))k=1;if(!k)return false;
const V=[i,j];B.forEach((p,q)=>{if(p.on&&blBouge(p)&&!V.includes(q))V.push(q)});for(let a=0;a<V.length;a++)for(let q=0;q<B.length;q++)if(!V.includes(q)&&B[q].on&&(B[V[a]].x-B[q].x)**2+(B[V[a]].y-B[q].y)**2<(.03+2*R)**2)V.push(q);
const L=V.map(q=>B[q]),n=L.length,h=4e-6,X=S.T.W/2-R,Y=S.T.L/2-R,F=new Float64Array(2*n),P=[],/* celles déjà dans une bouche n’arrêtent rien */O=L.map(p=>Math.abs(p.x)>X||Math.abs(p.y)>Y);for(let a=0;a<n;a++)for(let b=a+1;b<n;b++)if((L[a].x-L[b].x)**2+(L[a].y-L[b].y)**2<(2*R+.055)**2)P.push(a,b);
/* d’abord séparer ce qui se chevauche d’un cheveu, sinon les ressorts le rendraient en vitesse */
for(let t=0,o=1;t<60&&o;t++){o=0;for(let z=0;z<P.length;z+=2){const p=L[P[z]],q=L[P[z+1]],dx=q.x-p.x,dy=q.y-p.y,d=Math.sqrt(dx*dx+dy*dy)||1e-9,e=(2*R-d)/2;if(e>5e-9){o=1;p.x-=dx/d*e;p.y-=dy/d*e;q.x+=dx/d*e;q.y+=dy/d*e}}}
for(let t=0,vide=0;(t<750||!vide)&&t<2500&&vide<40;t++){F.fill(0);let c=0;for(let z=0;z<P.length;z+=2){const a=P[z],b=P[z+1],p=L[a],q=L[b],dx=q.x-p.x,dy=q.y-p.y,d2=dx*dx+dy*dy;if(d2>=4*R*R)continue;const d=Math.sqrt(d2),o=2*R-d,nx=dx/d,ny=dy/d,vn=(p.vx-q.vx)*nx+(p.vy-q.vy)*ny,f=4.5e9*o*Math.sqrt(o)*(vn<0?.93:1);if(o>1e-6)c=1;F[2*a]-=f*nx;F[2*a+1]-=f*ny;F[2*b]+=f*nx;F[2*b+1]+=f*ny}
vide=c?0:vide+1;let bord=0;for(let a=0;a<n;a++){const p=L[a];p.vx+=F[2*a]*h;p.vy+=F[2*a+1]*h;p.x+=p.vx*h;p.y+=p.vy*h;if((Math.abs(p.x)>X+.002||Math.abs(p.y)>Y+.002)&&!O[a])bord=1}S.t+=h;if(bord)break}
return true}
/* p.ax,p.ay : vitesse moyenne sur h */
function blMoy(p,R,h,mr){const x=p.vx,y=p.vy,a=p.wx,b=p.wy,c=p.wz,X=p.x,Y=p.y;blAvance(p,R,h,mr);p.ax=(p.x-X)/h;p.ay=(p.y-Y)/h;p.x=X;p.y=Y;p.vx=x;p.vy=y;p.wx=a;p.wy=b;p.wz=c}
/* glisse, puis roule, puis s’arrête ; l’effet de côté s’use à part */
function blAvance(p,R,h,mr){if(h<=0)return;if(p.wz){const d=10*h;p.wz=Math.abs(p.wz)<=d?0:p.wz-Math.sign(p.wz)*d}
const ux=p.vx-R*p.wy,uy=p.vy+R*p.wx,u=Math.sqrt(ux*ux+uy*uy);if(u>1e-6){const mg=.2*BL_G,t1=u/(3.5*mg),t=t1<h?t1:h,ax=-mg*ux/u,ay=-mg*uy/u;p.x+=p.vx*t+ax*t*t/2;p.y+=p.vy*t+ay*t*t/2;p.vx+=ax*t;p.vy+=ay*t;if(t1<h){p.wy=p.vx/R;p.wx=-p.vy/R;h-=t}else{p.wx+=2.5/R*ay*t;p.wy-=2.5/R*ax*t;return}}
const v=Math.sqrt(p.vx*p.vx+p.vy*p.vy),d=mr*BL_G;if(v<=d*h+1e-9){if(v>0){const t=v/d;p.x+=p.vx*t/2;p.y+=p.vy*t/2}p.vx=p.vy=p.wx=p.wy=0;return}const k=(v-d*h)/v;p.x+=p.vx*h*(1+k)/2;p.y+=p.vy*h*(1+k)/2;p.vx*=k;p.vy*=k;p.wy=p.vx/R;p.wx=-p.vy/R}
/* Han 2005 : la bande touche la bille plus haut que son centre ; (X,Y) = vers la bande. Rend la vitesse d’impact */
function blBande(p,X,Y,T){const R=T.R,s=T.h-1,c=Math.sqrt(1-s*s),vx=p.vx*X+p.vy*Y,vy=-p.vx*Y+p.vy*X;if(vx<=0)return 0;const wx=p.wx*X+p.wy*Y,wy=-p.wx*Y+p.wy*X,wz=p.wz,e=Math.max(.75,T.ec-.025*vx),sx=vx*s+R*wy,sy=-vy-R*wz*c+R*wx*s,N=(1+e)*vx*c,q=Math.sqrt(sx*sx+sy*sy),k=q>1e-9?Math.min(2/7,.2*N/q):0,PX=-k*sx*s-N*c,PY=k*sy,PZ=k*sx*c-N*s;
const Vx=vx+PX,Vy=vy+PY,Wx=wx-2.5/R*PY*s,Wy=wy+2.5/R*(PX*s-PZ*c),Wz=wz+2.5/R*PY*c;p.vx=Vx*X-Vy*Y;p.vy=Vx*Y+Vy*X;p.wx=Wx*X-Wy*Y;p.wy=Wx*Y+Wy*X;p.wz=Wz;return vx}
/* un coup entier, sans écran */
function blTir(T,b,c,o){const S=blSim(T,b,o);blFrappe(S,c);let n=0;while(blPas(S)&&n++<60000);if(n>=60000)S.b.forEach(p=>{p.vx=p.vy=p.wx=p.wy=p.wz=0});return S}
const blPos=S=>S.b.map(p=>p.on?[Math.round(p.x*1e5)/1e5,Math.round(p.y*1e5)/1e5]:null);
/* première bille touchée en ligne droite depuis (x,y) dans le sens a ; sans rebond. {i, d, gx, gy} ou null */
function blPremiere(T,b,x,y,a,saut){const ux=Math.cos(a),uy=Math.sin(a),D2=4*T.R*T.R;let m=null;for(let i=1;i<b.length;i++){const p=b[i];if(!p||i===saut)continue;const dx=p[0]-x,dy=p[1]-y,s=dx*ux+dy*uy;if(s<=0)continue;const k=dx*dx+dy*dy-s*s;if(k>=D2)continue;const d=Math.max(0,s-Math.sqrt(D2-k));if(!m||d<m.d)m={i,d}}if(m){m.gx=x+ux*m.d;m.gy=y+uy*m.d}return m}
/* où la blanche rencontre une bande en ligne droite */
function blMur(T,x,y,a){const ux=Math.cos(a),uy=Math.sin(a),X=T.W/2-T.R,Y=T.L/2-T.R;let d=9;if(ux>1e-9)d=Math.min(d,(X-x)/ux);if(ux<-1e-9)d=Math.min(d,(-X-x)/ux);if(uy>1e-9)d=Math.min(d,(Y-y)/uy);if(uy<-1e-9)d=Math.min(d,(-Y-y)/uy);return Math.max(0,d)}
/* une place libre pour la bille i */
const blLibre=(T,b,x,y,i)=>Math.abs(x)<=T.W/2-T.R&&Math.abs(y)<=T.L/2-T.R&&b.every((p,j)=>!p||j===i||(p[0]-x)**2+(p[1]-y)**2>4*T.R*T.R+1e-9);
