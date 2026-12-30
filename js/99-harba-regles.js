/* الهربة : courir sur trois voies, sauter, glisser. Les règles et le chemin, sans écran (écran js/99-harba.js, dessin js/99-harba-3d.js).
   Le jeu, son nom, ses personnages, ses villes et ses étapes sont d’ici : ne rien reprendre d’un jeu du commerce.
   Tout dépend seulement de l’état et du numéro : hrMonde(n, g) refait toujours le même chemin (n = étape 1 à 200, 0 = sans fin avec la graine g), hrPas avance d’un soixantième de seconde.
   Un tram qui arrive en face est, pour les règles, un obstacle fixe : sa place est une fonction de celle du coureur (HR_A), seul le dessin le fait bouger.
   Après un changement ici : node tools/harba-etapes.cjs, puis les tests. */
const HR_N=200,HR_PM=20,HR_L=2.2,HR_H=2.6,HR_X=1.45,HR_G=31,HR_A=.9,HR_VI=600;
const HR_W=['كازا','شفشاون','مراكش','غابة الأرز','الصحرا','الكورنيش','السوق بالليل','جبال الأطلس','المحطة تحت الأرض','القصبة'];
/* pouvoirs : durée en pas au niveau 0, et ce que chaque amélioration ajoute */
const HR_PO={ai:[480,120],ba:[480,120],du:[600,120],zr:[330,50]};
/* étapes dont le tirage a été refait (graine de plus) et dirhams demandés pour la deuxième étoile : écrits par tools/harba-etapes.cjs */
const HR_RE={22:1,40:1,49:1,60:1,62:1,66:1,69:1,77:1},HR_DH=[80,90,90,95,70,65,90,90,70,85,70,80,75,85,65,55,65,80,75,70,75,70,70,70,90,90,70,70,70,85,75,80,80,85,95,80,85,80,90,80,75,80,85,90,80,80,70,90,80,90,95,95,85,90,100,85,90,95,100,100,95,105,90,80,105,90,95,90,100,115,100,110,100,100,100,85,120,105,115,100,105,105,105,105,110,110,105,110,110,110,95,110,115,105,110,105,105,105,110,120,115,105,115,125,110,100,115,115,120,120,120,120,130,115,115,120,105,120,130,125,120,120,125,125,140,110,130,135,135,135,120,135,130,130,130,120,130,140,145,140,115,125,140,135,140,145,145,150,120,150,125,125,145,135,145,145,135,135,150,145,155,155,145,140,160,170,150,165,145,160,150,160,155,145,165,150,160,165,170,160,160,165,165,170,160,165,155,155,165,160,150,155,160,150,165,155,155,150,165,160];
const hrHas=o=>{o.g=o.g*16807%2147483647;return(o.g-1)/2147483646};
/* ---- le chemin ---- */
function hrMonde(n,g,re){const w=n?Math.floor((n-1)/HR_PM):0,i=n?(n-1)%HR_PM:0,r=re===undefined?HR_RE[n]||0:re,o={g:(n?n*7919+r*104729+13:(g||1)*48271)%2147483646+1};for(let j=0;j<5;j++)hrHas(o);
const M={n,g:g||0,w,i,ch:n&&i===9?1:0,tr:n&&i===HR_PM-1?1:0,o,O:[],P:[],B:{},Q:{},su:[],z:26,id:0,ti:0,po:0,der:-1};
if(n){const v0=11+w*.8+i*.04+(M.tr?.6:0);M.v0=v0;M.len=Math.round((v0+.7)*(42+w*2+(i%5)));M.v=z=>v0+1.5*Math.min(1,z/M.len);M.d=Math.min(1,(w*HR_PM+i)/190);M.th=()=>w;
/* chaque étape a ses propres passages préférés */
const L=HR_R.map((x,k)=>k).filter(k=>HR_R[k][0]<=M.d);M.pr={};for(const k of L)M.pr[k]=hrHas(o)<.45?.25:1+hrHas(o)*2;if(M.tr)for(const k of[10,11,12])M.pr[k]=6}
else{M.len=Infinity;M.v=z=>11+12*(1-Math.exp(-z/2600));M.th=z=>(Math.floor(z/HR_VI)+M.g)%10}
if(n)hrSuite(M,M.len);return M}
const hrBac=(B,x,a,b)=>{for(let k=Math.floor(a/10);k<=Math.floor(b/10);k++)(B[k]=B[k]||[]).push(x)};
function hrOb(M,k,l,z,L){const x={i:++M.id,k,l,z,L};M.O.push(x);hrBac(M.B,x,z-1,z+L+1);return x}
function hrPi(M,k,l,z,y){const x={i:++M.id,k,l,z,y};M.P.push(x);hrBac(M.Q,x,z-1,z+1);return x}
/* dirhams en ligne ou en arc */
const hrLi=(M,l,a,b,y)=>{for(let z=a;z<=b;z+=2)hrPi(M,'c',l,z,(y||0)+.75)},hrArc=(M,l,z,v)=>{for(let j=-2;j<=2;j++)hrPi(M,'c',l,z+j*v*.115,.8+1.45*(1-j*j/6.25))};
/* un passage : [difficulté où il apparaît, (M, z, v, d, voies mélangées, hasard)] ; rend sa longueur */
const hrBh=R=>R()<.5?'b':'h',hrCd=(M,k,l,z,v)=>k==='b'?hrArc(M,l,z,v):hrLi(M,l,z-3,z+3,-.25);
const HR_R=[
[0,(M,z,v,d,[a,b],R)=>{const k=hrBh(R);hrOb(M,k,a,z,.3);R()<.5?hrLi(M,b,z-4,z+6):hrCd(M,k,a,z,v);return 1}],
[0,(M,z,v,d,[a,b,c],R)=>{const k=hrBh(R),q=hrBh(R);hrOb(M,k,a,z,.3);hrOb(M,q,b,z,.3);R()<.5?hrLi(M,c,z-4,z+4):hrCd(M,k,a,z,v);return 1}],
[0,(M,z,v,d,[a,b,c])=>{for(const l of[a,b,c])hrOb(M,'b',l,z,.3);hrArc(M,a,z,v);return 1}],
[0,(M,z,v,d,[a,b,c])=>{for(const l of[a,b,c])hrOb(M,'h',l,z,.3);hrLi(M,a,z-4,z+4,-.25);return 1}],
[0,(M,z,v,d,[a,b,c])=>{hrOb(M,'x',a,z,3.4);hrOb(M,'b',b,z+1,.3);hrOb(M,'h',c,z+1,.3);R2(M,z,v,b,c);return 4}],
[0,(M,z,v,d,[a,b,c],R)=>{hrOb(M,'x',a,z,3.4);hrOb(M,'x',b,z+R()*2,3.4);if(R()<d*1.2){const k=hrBh(R);hrOb(M,k,c,z+1.5,.3);hrCd(M,k,c,z+1.5,v)}else hrLi(M,c,z-4,z+6);return 5}],
/* zigzag entre des voitures */
[.04,(M,z,v,d,p,R)=>{const e=v*Math.max(.62,.95-.4*d),n=3+Math.floor(R()*3);let l=p[0],q=z;for(let j=0;j<n;j++){for(const m of[-1,0,1])if(m!==l)hrOb(M,'x',m,q,3.4);hrLi(M,l,q-1,q+4);l=l?0:R()<.5?-1:1;q+=3.4+e}return q-z-e}],
/* deux rames à l’arrêt, une voie libre avec ses barrières */
[.02,(M,z,v,d,[a,b,c],R)=>{const n=1+Math.floor(R()*3);for(let j=0;j<n;j++){hrOb(M,'w',a,z+j*11.6,11);hrOb(M,'w',b,z+j*11.6,11)}const e=v*Math.max(.85,1.25-.5*d);let q=z+v*.4;while(q<z+n*11.6-3){const k=hrBh(R);hrOb(M,k,c,q,.3);hrCd(M,k,c,q,v);q+=e+R()*4}return n*11.6}],
/* une rampe : le toit, ou la voie d’en bas */
[.02,(M,z,v,d,[a,b,c],R)=>{const n=1+Math.floor(R()*3);hrOb(M,'r',a,z,4.6);for(let j=0;j<n;j++){hrOb(M,'w',a,z+4.6+j*11.6,j<n-1?11.6:11);hrOb(M,'w',b,z+3+j*11.6,11)}hrLi(M,a,z+5,z+3+n*11.6,HR_H);if(R()<d)hrOb(M,'w',c,z+6,11);else{const k=hrBh(R);hrOb(M,k,c,z+8,.3)}return 5+n*11.6+v*.35}],
/* de toit en toit : la voie de la rampe finit, celle d’à côté continue */
[.1,(M,z,v,d,p,R)=>{const s=R()<.5?1:-1,a=R()<.5?0:-s,b=a+s,c=[-1,0,1].find(x=>x!==a&&x!==b);hrOb(M,'r',a,z,4.6);hrOb(M,'w',a,z+4.6,11+v*.3);hrOb(M,'w',b,z+4,11.6);hrOb(M,'w',b,z+15.6,12+v*.5);hrOb(M,'w',c,z+3,11);hrLi(M,a,z+5,z+12,HR_H);hrLi(M,b,z+16,z+25+v*.5,HR_H);if(R()<.6)hrOb(M,'x',a,z+20+v*.9,3.4);return 28+v*.8}],
/* trams qui arrivent en face */
[.05,(M,z,v,d,[a,b,c],R)=>{hrOb(M,'v',a,z,8+R()*5);hrLi(M,b,z-6,z+8);if(R()<.3+d*.6){const k=hrBh(R);hrOb(M,k,c,z+4,.3)}return 12}],
[.08,(M,z,v,d,[a,b,c],R)=>{hrOb(M,'v',a,z,8+R()*5);hrOb(M,'v',b,z+R()*3,8+R()*5);if(R()<d*.8){const k=hrBh(R);hrOb(M,k,c,z+6,.3);hrCd(M,k,c,z+6,v)}else hrLi(M,c,z-2,z+10);return 14}],
[.15,(M,z,v,d,p,R)=>{const e=v*Math.max(.7,1-.35*d),L=6+R()*3;p.forEach((l,j)=>{hrOb(M,'v',l,z+j*(L*.55+e),L);hrLi(M,p[(j+1)%3],z+j*(L*.55+e)-2,z+j*(L*.55+e)+4)});return 2*(L*.55+e)+L}],
/* sauter puis glisser, ou l’inverse */
[.12,(M,z,v,d,[a,b,c],R)=>{const e=v*Math.max(.8,1.05-.3*d),n=2+Math.floor(R()*2);let k=hrBh(R);for(let j=0;j<n;j++){for(const l of[a,b,c])hrOb(M,k,l,z+j*e,.3);hrCd(M,k,[a,b,c][j%3===2?0:j%2&&d>.3?1:0],z+j*e,v);k=k==='b'?'h':'b'}return(n-1)*e+1}],
/* sauter sur le toit des taxis */
[.06,(M,z,v,d,[a,b,c],R)=>{const e=v*.62;for(let j=0;j<3;j++){hrOb(M,'x',a,z+j*e*1.4,3.4);hrPi(M,'c',a,z+j*e*1.4+1,HR_X+.75);hrPi(M,'c',a,z+j*e*1.4+2.6,HR_X+.75)}hrOb(M,hrBh(R),b,z+e*.5,.3);hrOb(M,hrBh(R),c,z+e*.5,.3);hrOb(M,hrBh(R),b,z+e*2.3,.3);return e*2.8+3.4}],
/* deux couloirs qui changent */
[.2,(M,z,v,d,p,R)=>{const s=R()<.5?1:-1,L=11,e=v*Math.max(.6,.9-.35*d);hrOb(M,'w',0,z,L);hrOb(M,'w',s,z+1,L);hrLi(M,-s,z,z+L);hrOb(M,'w',0,z+L+e,L);hrOb(M,'w',-s,z+L+e,L);hrLi(M,s,z+L+e+1,z+L+e+L);return 2*L+e}]];
const R2=(M,z,v,b,c)=>{hrArc(M,b,z+1,v);hrPi(M,'c',c,z-1,.5);hrPi(M,'c',c,z+1,.5);hrPi(M,'c',c,z+3,.5)};
/* les pouvoirs posés sur le chemin ; th = thé, protège une fois */
const HR_PK=['ai','ba','du','zr','th'];
/* fabrique le chemin jusqu’à zm */
function hrSuite(M,zm){const R=()=>hrHas(M.o);while(M.z<zm){const v=M.v(M.z),d=M.n?M.d:Math.min(1,.02+M.z/5200),fin=M.n&&M.z>M.len-v*2.4;if(fin){M.z=Infinity;break}
let k;const nb=M.su.length;if(M.n===1&&nb<4)k=[5,2,3,8][nb];else{const L=[];let s=0;HR_R.forEach((x,j)=>{if(x[0]<=d&&j!==M.der){const p=M.n?M.pr[j]:1;s+=p;L.push([j,s])}});const q=R()*s;k=L.find(x=>x[1]>=q)[0]}M.der=k;
const p=[-1,0,1];for(let j=2;j;j--){const q=Math.floor(R()*(j+1));[p[j],p[q]]=[p[q],p[j]]}
const o0=M.O.length,L=HR_R[k][1](M,M.z,v,d,p,R);M.su.push([k,Math.round(M.z),p.join('')]);const N=M.O.slice(o0);
/* trois zelliges par étape : là où il faut faire quelque chose (au-dessus d’une barrière, sous une autre, sur un toit) */
if(M.n&&M.ti<3&&M.z>M.len*(.18+.27*M.ti)){const C=N.filter(x=>x.k==='b'||x.k==='h');if(C.length){const x=C[Math.floor(R()*C.length)];hrPi(M,'z',x.l,x.z+.15,x.k==='b'?2.05:.45);M.ti++}}
M.z+=L;const e=v*(1.3-.55*d+R()*.35)+(k===8||k===9?v*.25:0);
/* un pouvoir dans l’espace entre deux passages */
if(++M.po>(M.n?6:7)+R()*3){M.po=0;const x=HR_PK[Math.floor(R()*5)];hrPi(M,x,Math.floor(R()*3)-1,M.z+e*.5,1)}
M.z+=e}}
/* ---- la partie ---- */
/* am : niveaux des améliorations {ai, ba, du, zr} */
function hrPartie(n,g,am){return{n,g:g||0,t:0,z:0,l:0,lo:0,x:0,y:0,vy:0,gr:1,gl:0,js:0,cy:0,ai:0,ba:0,du:0,zr:0,th:0,inv:0,pr:0,co:0,sc:0,mu:1,ti:0,nt:0,am:am||{},pris:{},ho:{},ci:[],fin:'',st:{s:0,g:0,p:0,t:0,h:0,n:0},ev:[]}}
const hrHaut=(o,z)=>o.k==='r'?HR_H*Math.max(0,Math.min(1,(z-o.z)/o.L)):o.k==='x'?HR_X:HR_H;
/* les dirhams du ciel, pendant le vol : toujours les mêmes pour le même tapis */
function hrCiel(M,i,z,L){if(M['c'+i])return;M['c'+i]=1;const o={g:i*7919+17};hrHas(o);let l=Math.floor(hrHas(o)*3)-1,a=z;const id=M.id;M.id=1e6+i*1000;while(a<z+L){hrLi(M,l,a,Math.min(z+L,a+12),HR_VO);a+=17;l=l?0:hrHas(o)<.5?-1:1}M.id=id}
const HR_VO=5.6;
const hrDur=(S,k)=>HR_PO[k][0]+HR_PO[k][1]*(S.am[k]||0);
function hrTouche(S,q){if(S.inv>0||S.zr>0){S.inv=Math.max(S.inv,6);return}if(S.th){S.th=0;S.inv=80;S.ev.push('the-');return}S.fin=q;S.ev.push(q)}
/* a : 0 rien, 1 gauche, 2 droite, 3 sauter, 4 glisser */
function hrPas(S,M,a){if(S.fin)return;S.ev.length=0;if(!M.n&&M.z<S.z+220)hrSuite(M,S.z+260);S.t++;const v=M.v(S.z),z0=S.z,mg=S.mg||0;S.z+=v/60;
if(a===1&&S.l>-1){S.lo=S.l;S.l--;S.ev.push('cote')}else if(a===2&&S.l<1){S.lo=S.l;S.l++;S.ev.push('cote')}else if(a===3)S.js=10;else if(a===4){S.js=0;if(!S.zr){if(!S.gr)S.vy=Math.min(S.vy,-20);S.gl=38;S.st.g++;S.ev.push('glisse')}}
const but=S.l*HR_L,dx=but-S.x;S.x=Math.abs(dx)<=.22?but:S.x+Math.sign(dx)*.22;
if(S.zr>0){S.zr--;S.vy=0;S.gr=0;S.gl=0;S.js=0;S.y+=(HR_VO-S.y)*.09;if(!S.zr)S.inv=110}
else{if(S.cy>0)S.cy--;if(S.js>0){S.js--;if(S.gr||S.cy>0){S.vy=S.ba?14.4:10.4;S.gr=0;S.cy=0;S.gl=0;S.js=0;S.st.s++;S.ev.push('saut')}}if(!S.gr){S.vy-=HR_G/60;if(S.inv>60&&S.vy<-7)S.vy=-7;S.y+=S.vy/60}}
if(S.gl>0&&S.gr)S.gl--;if(S.ai>0)S.ai--;if(S.ba>0)S.ba--;if(S.du>0)S.du--;if(S.pr>0)S.pr--;
/* obstacles */
let sol=0,dans=0;const ht=S.gl>0?.75:1.5;for(const o of M.B[Math.floor(S.z/10)]||[]){if(S.ho[o.i]||S.z<=o.z-.25-mg||S.z>=o.z+o.L+.25+mg)continue;const cx=o.l*HR_L,ox=1.25-Math.abs(S.x-cx);if(ox<=0)continue;
if(o.k==='b'||o.k==='h'){if(ox<.4)continue;if(o.k==='b'?S.y<.68+mg*.3:S.y+ht>1.02&&S.y<2.25){dans=1;hrTouche(S,'choc')}continue}
const h=hrHaut(o,S.z);if(S.y>=h-.7){if(ox>.12||S.y<=h+.05)sol=Math.max(sol,h);continue}
if(S.inv>0||S.zr>0){dans=1;continue}
if(z0<=o.z-.25-mg&&ox>.5){dans=1;hrTouche(S,'choc');continue}
/* de côté : il rebondit et le bélier se rapproche */
const s=S.x<cx||S.x===cx&&S.lo<o.l?-1:1;S.x=cx+s*1.25;S.l=Math.max(-1,Math.min(1,o.l+s));if(S.l===o.l){hrTouche(S,'choc');continue}S.lo=S.l;S.st.h++;if(S.pr>0||M.ch){if(S.th)hrTouche(S,'pris');else{S.fin='pris';S.ev.push('pris')}}else{S.ev.push('heurt');S.pr=330}}
if(S.fin)return;if(!S.co)S.st.n=Math.floor(S.z);if(dans)S.inv=Math.max(S.inv,2);else if(S.inv>0)S.inv--;
if(!S.zr){if(S.y<=sol&&S.vy<=0){if(!S.gr)S.ev.push('sol');S.y=sol;S.vy=0;S.gr=1}else if(S.gr){if(S.y>sol+.02){S.gr=0;S.cy=7;S.vy=0}}}
if(S.gr&&S.y>2)S.st.t+=v/60;
/* dirhams, zelliges, pouvoirs */
for(let b=Math.floor(S.z/10);b<=Math.floor((S.z+(S.ai?7:0))/10);b++)for(const p of M.Q[b]||[]){if(S.pris[p.i])continue;const dz=p.z-S.z,px=p.l*HR_L;if(dz<-1||dz>7)continue;if(!(Math.abs(dz)<.75&&Math.abs(S.x-px)<1&&S.y+ht+.35>p.y&&S.y-.35<p.y)&&!(S.ai>0&&p.k==='c'&&dz>-1&&dz<6&&Math.abs(p.y-S.y)<3.2))continue;S.pris[p.i]=p.z;
if(p.k==='c'){S.co++;S.sc+=5*S.mu*(S.du?2:1);S.ev.push('sou:'+p.i)}else if(p.k==='z'){S.ti|=1<<S.nt;S.nt++;S.ev.push('zellij:'+p.i)}else if(!S.sp){S.st.p++;S.ev.push(p.k);if(p.k==='th')S.th=1;else{S[p.k]=hrDur(S,p.k);if(p.k==='zr'){S.pr=0;const L=M.v(S.z)*hrDur(S,'zr')/60-34;S.ci=[p.i,S.z+24,L];hrCiel(M,...S.ci)}}}}
if(S.t%60===0)for(const k in S.pris)if(S.pris[k]<S.z-4)delete S.pris[k];
S.sc+=v/60*S.mu*(S.du?2:1);if(M.n&&S.z>=M.len){S.fin='ok';S.ev.push('ok')}}
/* reprendre sur place : le chemin devant lui se vide */
function hrReprend(S,M){for(const o of M.O)if(o.z+o.L>S.z-2&&o.z<S.z+M.v(S.z)*2.2)S.ho[o.i]=1;Object.assign(S,{fin:'',y:0,vy:0,gr:1,gl:0,js:0,inv:120,pr:0,x:S.l*HR_L,lo:S.l,ev:[]})}
/* les missions : sans fin, trois à la fois ; [mot, but de départ, pas, dans une seule partie] */
const HR_MI=[['c',60,40,1],['m',500,250,1],['s',30,20,0],['g',20,15,0],['p',5,3,0],['t',120,80,0],['n',150,75,1]];
const hrMi=k=>{const T=HR_MI[k%HR_MI.length],e=Math.floor(k/HR_MI.length);return{q:T[0],b:T[1]+T[2]*e,u:T[3],dh:60+30*e}};
