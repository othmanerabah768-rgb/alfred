/* الحية : les règles et les étapes, sans écran (js/89 le montre). Le jeu de serpent des vieux téléphones, avec un nom, des dessins et des étapes d’ici ; rien n’est repris d’un jeu du commerce.
   Deux façons de jouer : 'c' classique (sans fin, on bat son record) et 'n' étapes : HY_N étapes toutes différentes, fabriquées à partir de leur numéro (toujours les mêmes sur tous les téléphones).
   Une étape est acceptée seulement si le terrain vide reste d’un seul tenant quand on ferme n’importe quelle case (hyCoup) : une longue queue ne peut pas bloquer l’unique passage d’un coin.
   Changer un générateur ou un nombre d’ici change les étapes : tests/hayya-regles.test.cjs vérifie les HY_N (différentes, ouvertes, finies par un joueur automatique).
   Terrain : HY_L × HY_H, case = y*HY_L+x ; sens 0 haut, 1 droite, 2 bas, 3 gauche. Tout l’état est du JSON (localStorage alf-hy). */
const HY_L=15,HY_H=21,HY_T=HY_L*HY_H,HY_N=300,HY_PM=25;
const HY_DX=[0,1,0,-1],HY_DY=[-1,0,1,0];
const HY_VIT=[260,200,150,110,80],HY_BON=30,HY_CIS=36,HY_COUPE=5;
/* mondes de 25 étapes : nom, générateurs, bords fermés (2 = une étape sur deux), portes, hérissons, nouveauté, son nom, serpent rival de la dernière étape.
   Nouveautés (S.rg) : K un fruit sur deux est enfermé, il faut d’abord la clé (S.ke) ; P le fruit est une souris qui s’enfuit ; W l’eau fait aller plus vite (S.eau) ; G portes qui s’ouvrent et se ferment (S.gt) ; D le noir (écran seul) ; F fruits pourris (S.fx) ; E l’aigle frappe un carré de 3 × 3 annoncé d’avance (S.ai). Elles reviennent mélangées plus tard (HY_RV).
   Dernière étape de chaque monde : un serpent rival (S.ri), le premier à S.but fruits gagne. */
/* tirages refaits par tools/hayya-etapes.cjs : étape trop proche d’une autre, ou que le joueur automatique ne finit pas */
const HY_RE={43:1,45:1,50:1,54:1,58:1,64:2,66:3,70:1,71:2,72:4,74:2,75:1,109:1,118:9,121:2,124:2,204:1,206:4,207:1,209:1,211:1,217:2,222:2,231:2,232:1,235:1,236:1,237:4,238:2,241:1,242:1,244:1,245:1,249:3,250:9,258:1,262:1,265:2,267:2,270:1,271:10,273:1,275:1,278:1,283:1,285:1,288:4,289:2,293:3,299:3};
const HY_M=[['الجردة',['blocs'],0,0,0,'','الفواكه','حنش الجردة'],['السور',['piliers'],1,0,0,'','الحيط الداير','حنش السور'],['الدروب',['barres'],2,0,0,'','المقص','بوسكة'],['الرياض',['salles'],1,0,0,'K','الساروت','الرقطاء'],['البيبان',['blocs','piliers','barres'],1,1,0,'','البيبان السحريين','حنش البيبان'],['المدينة القديمة',['ruelles'],0,0,0,'P','الفار','صياد الفيران'],['السوق',['blocs','lacs'],2,0,1,'','القنافد','بولعضام'],['الواحة',['lacs'],2,1,0,'W','الما الجاري','حنش الما'],['القصبة',['anneaux'],1,0,0,'G','البيبان اللي كيتسدو','حارس القصبة'],['المتاهة',['maze'],2,0,0,'D','الظلمة','حنش الظلمة'],['النقش',['motif'],2,0,1,'F','الفاكهة الخامجة','المسمومة'],['الخلا',['blocs','lacs','anneaux','motif','salles'],2,1,1,'E','النسر','ملك الحيات']];
const HY_RV={K:3,P:5,W:7,G:8,D:9,F:10},HY_GT=26,HY_AI=13,hyGr=n=>n>0&&(n-1)%HY_PM===HY_PM-1,hyA=(S,c)=>!!S.rg&&S.rg.includes(c);
function hyHas(o){let t=o.g=(o.g+0x6D2B79F5)|0;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}
/* la case suivante sans regarder les murs ; -1 = hors du terrain fermé */
function hyCote(i,d,mu){let x=i%HY_L+HY_DX[d],y=(i-i%HY_L)/HY_L+HY_DY[d];if(x<0||y<0||x>=HY_L||y>=HY_H){if(mu)return -1;x=(x+HY_L)%HY_L;y=(y+HY_H)%HY_H}return y*HY_L+x}
/* ---- fabrique des étapes ---- */
const HY_G={
blocs(P,R,u){const k=3+Math.floor(u*4)+R(2);for(let a=0;a<k;a++){const w=1+R(3),h=1+R(w>2?2:4),x=R(HY_L-w),y=R(HY_H-h),coude=R(2);for(let i=0;i<w;i++)for(let j=0;j<h;j++)if(!coude||!i||!j)P(x+i,y+j)}},
piliers(P,R,u){const px=3+R(3),py=3+R(3),ox=1+R(2),oy=1+R(3),dec=R(3),w=1+R(px>3?2:1),h=1+R(py>3?2:1),trou=2+R(4);for(let j=0,y=oy;y<HY_H-1;y+=py,j++)for(let i=0,x=ox+j*dec%px;x<HY_L-1;x+=px,i++)if((i*2+j)%trou||u>.8)for(let a=0;a<w;a++)for(let b=0;b<h;b++)P(x+a,y+b)},
barres(P,R,u){const v=R(2),A=v?HY_L:HY_H,B=v?HY_H:HY_L,e=3+R(u>.5?2:3);for(let a=1+R(3);a<A-1;a+=e){const n=1+R(2),t=[];for(let i=0;i<n;i++)t.push([R(B),2+R(3)]);const deb=R(3),fin=B-R(3);for(let b=deb;b<fin;b++)if(!t.some(([o,l])=>b>=o&&b<o+l))v?P(a,b):P(b,a)}},
salles(P,R){const c=2+R(2),l=2+R(3),X=[],Y=[];for(let i=1;i<c;i++)X.push(Math.round(i*HY_L/c)+R(3)-1);for(let j=1;j<l;j++)Y.push(Math.round(j*HY_H/l)+R(3)-1);
const mur=(V,B,f)=>V.forEach(a=>{const S=[0,...B,HY_L+HY_H];for(let b=0;b<(f?HY_H:HY_L);b++){f?P(a,b):P(b,a)}});mur(X,Y,1);mur(Y,X,0);
const bx=[-1,...X,HY_L],by=[-1,...Y,HY_H];X.forEach(x=>{for(let j=0;j<by.length-1;j++){const h=by[j+1]-by[j]-1,o=by[j]+1+R(Math.max(1,h-2)),t=2+R(2);for(let k=0;k<t&&o+k<by[j+1];k++)P(x,o+k,0)}});Y.forEach(y=>{for(let i=0;i<bx.length-1;i++){const w=bx[i+1]-bx[i]-1,o=bx[i]+1+R(Math.max(1,w-2)),t=2+R(2);for(let k=0;k<t&&o+k<bx[i+1];k++)P(o+k,y,0)}})},
ruelles(P,R,u){const ox=R(3),oy=R(3),g=.62+u*.2;for(let j=0;j<7;j++)for(let i=0;i<5;i++){const x=i*3+ox,y=j*3+oy;P(x,y);const d=R(2),k=R(100)/100;if(k<g){if(d)P(x+1,y),P(x+2,y);else P(x,y+1),P(x,y+2)}else if(k>.93)P(x,y,0)}},
lacs(P,R,u){const k=3+R(3)+Math.floor(u*2);for(let a=0;a<k;a++){let x=2+R(HY_L-4),y=2+R(HY_H-4);const n=5+R(9);for(let i=0;i<n;i++){P(x,y);if(R(2))P(x+1,y);const d=R(4);x=Math.min(HY_L-2,Math.max(1,x+HY_DX[d]));y=Math.min(HY_H-2,Math.max(1,y+HY_DY[d]))}}},
anneaux(P,R,u){const e=3+R(2),o=1+R(2),n=2+R(2);for(let k=0;k<n;k++){const a=o+k*e,b=o+k*e+R(2),w=HY_L-1-a,h=HY_H-1-b;if(w-a<2||h-b<2)break;for(let x=a;x<=w;x++)P(x,b),P(x,h);for(let y=b;y<=h;y++)P(a,y),P(w,y);const t=2+R(3);for(let i=0;i<t;i++){const c=R(4),l=2+R(3),q=c%2?b+R(Math.max(1,h-b-1)):a+R(Math.max(1,w-a-1));for(let z=0;z<l;z++)c===0?P(q+z,b,0):c===1?P(w,q+z,0):c===2?P(q+z,h,0):P(a,q+z,0)}}},
maze(P,R,u){const vu={},pile=[[R(7),R(10)]];for(let x=0;x<HY_L;x++)for(let y=0;y<HY_H;y++)if(x%2===0||y%2===0)P(x,y);/* couloirs d’une case aux coordonnées impaires, puis beaucoup de murs percés */
const ouvre=(a,b,d)=>P(a*2+1+HY_DX[d],b*2+1+HY_DY[d],0);vu[pile[0]]=1;while(pile.length){const [a,b]=pile[pile.length-1],D=[0,1,2,3].filter(d=>{const x=a+HY_DX[d],y=b+HY_DY[d];return x>=0&&y>=0&&x<7&&y<10&&!vu[[x,y]]});if(!D.length){pile.pop();continue}const d=D[R(D.length)],n=[a+HY_DX[d],b+HY_DY[d]];ouvre(a,b,d);vu[n]=1;pile.push(n)}
for(let x=0;x<HY_L;x++)P(x,0,0),P(x,HY_H-1,0);for(let y=0;y<HY_H;y++)P(0,y,0),P(HY_L-1,y,0);const k=26-Math.floor(u*8);for(let i=0;i<k;i++)ouvre(R(7),R(10),R(4))},
motif(P,R,u){const w=[5,5,3,7][R(4)],h=[5,7,7,4][R(4)],T=[];const n=4+R(3)+Math.floor(u*2),mi=R(3);for(let i=0;i<n;i++){const x=R(w),y=R(h);T.push([x,y]);if(mi)T.push([w-1-x,y]);if(mi>1)T.push([x,h-1-y],[w-1-x,h-1-y])}const alt=R(2);for(let j=0;j*h<HY_H;j++)for(let i=0;i*w<HY_L;i++)if(!alt||(i+j)%2===0||u>.7)T.forEach(([x,y])=>P(i*w+x,j*h+y))}};
/* cases qui coupent le terrain en deux si on les ferme, et morceaux séparés (Tarjan) */
function hyCoup(M,mu){const n=new Int16Array(HY_T).fill(-1),b=new Int16Array(HY_T),A=new Set(),C=[];let t=0,L;const va=(i,p)=>{n[i]=b[i]=t++;L.push(i);let f=0;for(let d=0;d<4;d++){const j=hyCote(i,d,mu);if(j<0||M[j]||j===p)continue;if(n[j]>=0)b[i]=Math.min(b[i],n[j]);else{f++;va(j,i);b[i]=Math.min(b[i],b[j]);if(p>=0&&b[j]>=n[i])A.add(i)}}if(p<0&&f>1)A.add(i)};
for(let i=0;i<HY_T;i++)if(!M[i]&&n[i]<0){L=[];va(i,-1);C.push(L)}return{A:[...A],C}}
function hyRepare(M,mu,R){for(let k=0;k<400;k++){const{A,C}=hyCoup(M,mu);if(C.length>1){C.sort((a,b)=>a.length-b.length);const c=C[0];if(c.length<9){c.forEach(i=>M[i]=1);continue}/* percer un mur au bord du plus petit morceau */const B=[];c.forEach(i=>{for(let d=0;d<4;d++){const j=hyCote(i,d,mu);if(j>=0&&M[j])B.push(j)}});if(!B.length)return false;M[B[R(B.length)]]=0;continue}
if(!A.length)return true;const i=A[R(A.length)],B=[];for(let d=0;d<4;d++){const j=hyCote(i,d,mu);if(j<0)continue;if(M[j])B.push(j);const l=hyCote(j,(d+1)%4,mu);if(l>=0&&M[l])B.push(l)}if(!B.length)M[i]=1;else M[B[R(B.length)]]=0}return false}
/* l’étape n (1..HY_N) : {n, mo monde, mu bords fermés, M murs, s départ, d sens, po portes, mob hérissons, but fruits à manger, pm longueur gagnée par fruit, per millisecondes par case} */
function hyNiv(n){const mo=Math.floor((n-1)/HY_PM)%HY_M.length,k=(n-1)%HY_PM,u=k/(HY_PM-1),W=HY_M[mo];
for(let essai=(HY_RE[n]||0)*1000,fin=essai+200;essai<fin;essai++){const o={g:Math.imul(n,7919)+Math.imul(essai,104729)|0},R=m=>Math.floor(hyHas(o)*m);for(let i=0;i<4;i++)hyHas(o);
const mu=W[2]===2?n%2:W[2],M=new Uint8Array(HY_T),g=W[1][k%W[1].length],sym=/ruelles|maze|motif/.test(g)?0:R(5),pose=(x,y,v)=>{if(x>=0&&y>=0&&x<HY_L&&y<HY_H)M[y*HY_L+x]=v===0?0:1},
P=(x,y,v)=>{pose(x,y,v);const a=HY_L-1-x,b=HY_H-1-y;if(sym===1||sym===4)pose(a,y,v);if(sym===2||sym===4)pose(x,b,v);if(sym===3||sym===4)pose(a,b,v)};
HY_G[g](P,R,u);const po=[];
/* portes : quatre côtés libres, loin l’une de l’autre ; pour le passage elles comptent comme des murs */
const libre=(i,f)=>[0,1,2,3].every(d=>{const j=hyCote(i,d,mu);return j>=0&&!M[j]&&(!f||f(j))}),T=M.slice();
if(W[3]){const np=k>14?2:1;for(let q=0;q<np;q++){const O=[];for(let i=0;i<HY_T;i++)if(!T[i]&&libre(i,j=>!T[j]))O.push(i);let ok=0;for(let z=0;z<40&&O.length>1&&!ok;z++){const a=O[R(O.length)],b=O[R(O.length)];if(Math.abs(a%HY_L-b%HY_L)+Math.abs(Math.floor(a/HY_L)-Math.floor(b/HY_L))<9)continue;po.push([a,b]);T[a]=T[b]=1;ok=1}}if(po.length<np)continue}
const X=new Set(po.flat());if(!hyRepare(T,mu,R))continue;let bon=1;for(let i=0;i<HY_T;i++)if(X.has(i)){if(!T[i])bon=0;M[i]=0}else M[i]=T[i];if(!bon||po.flat().some(i=>!libre(i)))continue;
let murs=0;for(const v of M)murs+=v;if(murs<(mo?14:6+k/2)||HY_T-murs<(g==='maze'?120:165))continue;
/* départ : quatre cases derrière la tête, cinq devant */
const D=[];for(let i=0;i<HY_T;i++)for(const d of [1,3,0,2]){let j=i,L=[i],ok=!M[i]&&!X.has(i);for(let z=0;z<8&&ok;z++){j=hyCote(j,d,1);ok=j>=0&&!M[j]&&!X.has(j);L.push(j)}if(ok)D.push([L,d])}if(!D.length)continue;const [L,d]=D[R(D.length)],s=L.slice(0,4).reverse(),pris=new Set(L);
/* hérissons : un aller-retour en ligne droite, là où il reste toujours de la place pour l’éviter */
const mob=[];if(W[4]){const nm=1+Math.floor(k/9),large=i=>!M[i]&&!pris.has(i)&&!X.has(i)&&[0,1,2,3].filter(d=>{const j=hyCote(i,d,mu);return j>=0&&!M[j]}).length>2;for(let z=0;z<300&&mob.length<nm;z++){let i=R(HY_T);const e=1+R(2),A=[];while(i>=0&&large(i)&&A.length<7){A.push(i);i=hyCote(i,e,1)}if(A.length<4)continue;A.forEach(i=>pris.add(i));mob.push({a:A,k:R(A.length),d:1})}if(mob.length<nm)continue}
/* nouveautés, tirées après le terrain : il ne change pas */
const gr=k===HY_PM-1,rg=gr?(/[WDG]/.test(W[5])?W[5]:''):W[5]+(mo>6&&k%3===2?(L=>L[R(L.length)])(Object.keys(HY_RV).filter(c=>HY_RV[c]<mo&&!(c==='K'&&W[5]==='P'))):''),plus={rg};
if(rg.includes('W')){const E=new Uint8Array(HY_T);for(let q=2+R(3);q;q--){const c=R(HY_T),w=2+R(2),h=2+R(3);for(let y=-h;y<=h;y++)for(let x=-w;x<=w;x++){const a=c%HY_L+x,b=Math.floor(c/HY_L)+y;if(a>=0&&b>=0&&a<HY_L&&b<HY_H&&x*x/(w*w)+y*y/(h*h)<=1.05&&!M[b*HY_L+a])E[b*HY_L+a]=1}}plus.eau=Array.from(E).join('')}
if(rg.includes('G')){const V=M.slice();X.forEach(i=>V[i]=1);const gt=[],vise=3+R(3);for(let z=0,q=0;z<120&&q<vise;z++){const i=R(HY_T),e=1+R(2),A=[];let j=i;while(A.length<3&&j>=0&&!V[j]&&!pris.has(j)){A.push(j);j=hyCote(j,e,1)}if(A.length<2)continue;A.forEach(i=>V[i]=1);const r=hyCoup(V,mu);if(r.C.length>1||r.A.length)A.forEach(i=>V[i]=0);else{gt.push(...A);q++}}if(gt.length<4)continue;plus.gt=gt}
if(gr){/* le rival part de l’autre bout */const O=D.filter(([l])=>!l.some(i=>pris.has(i)||(plus.gt||[]).includes(i))),e=i=>Math.abs(i%HY_L-s[0]%HY_L)+Math.abs(Math.floor(i/HY_L)-Math.floor(s[0]/HY_L));if(!O.length)continue;O.sort((a,b)=>e(b[0][0])-e(a[0][0]));const [l,dr]=O[R(Math.min(6,O.length))];plus.ri={s:l.slice(0,4).reverse(),d:dr,mg:0,pou:0,ac:0,cd:0,lt:-1,mv:0,fr:Math.round(62+mo*1.6)/100}}
return{n,mo,mu,M:Array.from(M).join(''),s,d,po,mob,g,...plus,but:gr?(g==='maze'?8:10):Math.min(g==='maze'?12:18,6+Math.floor(mo*.7)+Math.floor(u*5)),pm:mo<3||gr?1:g==='maze'||mo<7?2:3,per:Math.round(205-75*mo/11-20*u)}}
throw new Error('étape '+n)}
/* ---- une partie ---- */
const hyMur=(S,i)=>S.M[i]==='1';
function hyPartie(m,o){const S=m==='n'?Object.assign(hyNiv(o.n),{m}):{m,mu:o.mu?1:0,vi:o.vi,M:'0'.repeat(HY_T),s:[157,156,155,154],d:1,po:[],mob:[],but:0,pm:1,per:HY_VIT[o.vi-1]};if(S.rg){if(hyA(S,'K'))S.ke=-1;if(hyA(S,'F'))S.fx=[];if(hyA(S,'E'))S.ai={i:-1,r:22}}return Object.assign(S,{g:o.g|0,q:[],lt:-1,gr:0,pou:0,f:-1,fk:0,b:null,pts:0,mg:0,pas:0,id:0,t:0,fin:'',ev:[]},hyFruit0(S,o.g|0))}
function hyFruit0(S,g){const T=Object.assign({},S,{g,b:null,f:-1,mg:0,id:0});hyFruit(T);const r={g:T.g,f:T.f,fk:T.fk,id:T.id};if(T.ke!=null)r.ke=T.ke;if(T.fx)r.fx=T.fx;return r}
/* case où mène un pas : murs, portes, bords ; -1 = mur */
function hyVa(S,i,d){const j=hyCote(i,d,S.mu);if(j<0||hyMur(S,j)||hyFerm(S,j))return -1;for(const [a,b] of S.po){if(j===a)return b;if(j===b)return a}return j}
/* une porte de la قصبة : ouverte la première moitié du cycle, fermée la seconde */
const hyFerm=(S,i)=>!!S.gt&&S.pas%HY_GT>=HY_GT/2&&S.gt.includes(i);
const hyPorte=(S,i)=>S.po.some(p=>p[0]===i||p[1]===i);
/* distances depuis une case, sans compter la queue */
function hyDist(S,i){const D=new Int16Array(HY_T).fill(-1),Q=[i];D[i]=0;for(let k=0;k<Q.length;k++)for(let d=0;d<4;d++){const j=hyVa(S,Q[k],d);if(j>=0&&D[j]<0){D[j]=D[Q[k]]+1;Q.push(j)}}return D}
function hyPlace(S,min){const D=hyDist(S,S.s[0]),pris=new Set(S.s);S.mob.forEach(m=>m.a.forEach(i=>pris.add(i)));if(S.b)pris.add(S.b.i);if(S.f>=0)pris.add(S.f);if(S.gt)S.gt.forEach(i=>pris.add(i));if(S.ri)S.ri.s.forEach(i=>pris.add(i));if(S.fx)S.fx.forEach(i=>pris.add(i));const O=[];for(let i=0;i<HY_T;i++)if(D[i]>=0&&!pris.has(i)&&!hyPorte(S,i))O.push(i);const L=O.filter(i=>D[i]>=min);const C=L.length?L:O;if(!C.length)return[-1,0];const i=C[Math.floor(hyHas(S)*C.length)];return[i,D[i]]}
function hyFruit(S){S.f=-1;if(S.fx)S.fx=[];const [i,d]=hyPlace(S,4);S.f=i;S.id+=d+(hyA(S,'P')?3:0);if(S.ke!=null){S.ke=-1;if(i>=0&&S.mg%2===1){const [c,e]=hyPlace(S,4);if(c>=0){S.ke=c;const D=hyDist(S,c);S.id+=e-d+Math.max(0,D[i])}}}
if(S.fx)for(let q=S.mg>5?3:2;q;q--){const [c]=hyPlace(S,3);if(c>=0)S.fx.push(c)}S.fk=((S.fk|0)+1+Math.floor(hyHas(S)*4))%5;return i>=0}
/* un virage : deux d’avance au plus, jamais demi-tour */
function hyTourne(S,d){const c=S.q.length?S.q[S.q.length-1]:S.d;if(S.fin||S.q.length>1||d===c||d===(c+2)%4)return false;S.q.push(d);return true}
/* un pas du jeu. Juste avant un choc, un pas de grâce pour avoir le temps de tourner. */
function hyPas(S){if(S.fin)return;S.pas++;if(S.q.length)S.d=S.q.shift();
const vise=hyVa(S,S.s[0],S.d);if(S.pas%2===0)for(const m of S.mob){let k=m.k+m.d;if(k<0||k>=m.a.length){m.d=-m.d;k=m.k+m.d}const c=m.a[k];if(c===vise||S.s.includes(c))m.d=-m.d;else m.k=k}
const n=vise,q=S.s.indexOf(n),mob=S.mob.some(m=>m.a[m.k]===n),riv=!!S.ri&&S.ri.s.includes(n),mord=q>=0&&(q<S.s.length-1||S.pou>0);
if(n<0||mord||mob||riv){if(!S.gr){S.gr=1;S.pas--;return}S.fin=n<0?'mur':mob?'mob':riv?'rival':'queue';S.ev.push('fin');return}
S.gr=0;S.s.unshift(n);if(S.pou>0){S.pou--;S.lt=-1}else S.lt=S.s.pop();
if(S.b){if(S.b.i===n){if(S.m==='c'){S.pts+=S.b.r*S.vi;S.ev.push('bonus')}else{const c=Math.min(HY_COUPE,S.s.length-4);S.pou=0;if(c>0){S.s.length-=c;S.lt=-1}S.ev.push('coupe')}S.b=null}else if(--S.b.r<=0)S.b=null}
if(n===S.ke){S.ke=-1;S.ev.push('cle')}
if(S.fx&&S.fx.includes(n)){S.fx=S.fx.filter(i=>i!==n);S.pou+=HY_POU;S.ev.push('pourri')}
if(n===S.f&&!(S.ke>=0)){S.mg++;S.pou+=S.pm;if(S.m==='c')S.pts+=10*S.vi;S.ev.push('mange');if(S.but&&S.mg>=S.but){S.f=-1;S.b=null;S.fin='ok';S.ev.push('fin');return}
if(!hyFruit(S)){S.fin='ok';S.ev.push('fin');return}
if(!S.b&&(S.m==='c'?S.mg%5===0:S.mo>1&&S.mg%4===0)){const [i]=hyPlace(S,3);if(i>=0)S.b={i,r:S.m==='c'?HY_BON:HY_CIS}}}
if(S.rg)hyVit(S);if(S.ri)hyRival(S)}
const HY_POU=4;
/* la souris s’enfuit un pas sur trois ; l’aigle annonce son carré, puis frappe : seule la tête compte */
function hyVit(S){const h=S.s[0];if(hyA(S,'P')&&S.f>=0&&S.pas%3===0){const xy=i=>[i%HY_L,Math.floor(i/HY_L)],[a,b]=xy(h),e=i=>{const[x,y]=xy(i);return Math.abs(x-a)+Math.abs(y-b)},O=[0,1,2,3].map(d=>hyCote(S.f,d,S.mu)).filter(j=>j>=0&&!hyMur(S,j)&&!hyPorte(S,j)&&!S.s.includes(j)&&!S.mob.some(m=>m.a.includes(j))&&!(S.gt||[]).includes(j)&&!(S.b&&S.b.i===j));if(e(S.f)>1&&O.length&&hyHas(S)<.7){O.sort((p,q)=>e(q)-e(p));S.f=O[hyHas(S)<.75?0:Math.floor(hyHas(S)*O.length)]}}
if(S.ai&&--S.ai.r<=0){if(S.ai.i<0){/* il vise un peu devant la tête */let i=h;for(let k=0;k<3;k++){const j=hyCote(i,S.d,1);if(j>=0)i=j}const x=Math.max(1,Math.min(HY_L-2,i%HY_L)),y=Math.max(1,Math.min(HY_H-2,Math.floor(i/HY_L)));S.ai={i:y*HY_L+x,r:HY_AI}}else{if(hyDessous(S,h)){S.fin='aigle';S.ev.push('fin');return}S.ev.push('aigle');S.ai={i:-1,r:16+Math.floor(hyHas(S)*10)}}}}
const hyDessous=(S,i)=>!!S.ai&&S.ai.i>=0&&Math.abs(i%HY_L-S.ai.i%HY_L)<2&&Math.abs(Math.floor(i/HY_L)-Math.floor(S.ai.i/HY_L))<2;
/* le serpent rival : le plus court chemin vers le fruit, un peu moins vite que nous (fr) ; enfermé, il disparaît et revient plus loin */
function hyRival(S){const R=S.ri;if(S.fin)return;R.mv=0;if(R.cd>0){if(--R.cd)return;const L=[];for(let e=0;e<60&&!L.length;e++){let [i]=hyPlace(S,7);const d=Math.floor(hyHas(S)*4),A=[];while(i>=0&&A.length<4&&!hyMur(S,i)&&!S.s.includes(i)&&!hyPorte(S,i)){A.push(i);i=hyCote(i,d,1)}if(A.length===4){L.push(...A.reverse());R.d=d}}if(!L.length){R.cd=5;return}R.s=L;R.lt=-1;return}
R.ac+=R.fr;if(R.ac<1)return;R.ac-=1;const occ=new Uint8Array(HY_T);S.s.forEach(i=>occ[i]=1);R.s.slice(0,-1).forEach(i=>occ[i]=1);S.mob.forEach(m=>m.a.forEach(i=>occ[i]=1));const D=new Int16Array(HY_T).fill(-1),Q=S.f>=0?[S.f]:[],V=[];if(Q.length)D[S.f]=0;
/* en remontant depuis le fruit : les portes se prennent dans les deux sens */
for(let k=0;k<4;k++){const j=hyVa(S,R.s[0],k);if(j>=0&&!occ[j])V.push([k,j])}for(let k=0;k<Q.length;k++)for(let d=0;d<4;d++){const j=hyVa(S,Q[k],d);if(j>=0&&D[j]<0&&!occ[j]){D[j]=D[Q[k]]+1;Q.push(j)}}
if(!V.length){R.s=[];R.cd=14;R.pou=0;R.lt=-1;S.ev.push('coince');return}
const place=j=>[0,1,2,3].filter(d=>{const z=hyVa(S,j,d);return z>=0&&!occ[z]}).length;V.sort((a,b)=>(D[a[1]]<0?999-place(a[1]):D[a[1]])-(D[b[1]]<0?999-place(b[1]):D[b[1]]));const [d,j]=V[0];R.d=d;R.s.unshift(j);R.mv=1;if(R.pou>0){R.pou--;R.lt=-1}else R.lt=R.s.pop();
if(j===S.f){R.mg++;R.pou+=1;S.ev.push('vole');if(R.mg>=S.but){S.fin='course';S.ev.push('fin');return}hyFruit(S)}}
/* étoiles : le chemin fait, comparé au plus court chemin entre les fruits */
const HY_ET=[1.35,1.8],hyEt=S=>{if(S.ri){const e=S.but-S.ri.mg;return e>4?3:e>1?2:1}const r=S.pas/Math.max(1,S.id);return r<=HY_ET[0]?3:r<=HY_ET[1]?2:1};
