/* سودوكو : les règles, le fabricant de grilles et le raisonnement, sans écran.
   Grille = 81 cases, 0 vide. Règle : chaque ligne, colonne et carré de 3 × 3 contient 1 à 9 une seule fois. Toute grille a une solution et une seule (sdCompte), et se finit
   par le raisonnement seul, sans deviner. Le niveau n’est pas le nombre de cases vides mais la technique la plus dure dont on a besoin (SD_TK) :
   0 un chiffre n’a qu’une place · 1 une case n’a qu’un chiffre · 2 alignements et paires · 3 triplets, quatre cases, X-Wing, XY-Wing · 4 XYZ-Wing, Swordfish, deux couleurs.
   Aucune technique ne s’appuie sur « la solution est unique ». sdFaire(graine, niveau) rend toujours la même grille : js/92 garde 1000 graines par niveau, choisies et triées
   par tools/sudoku.mjs. TOUT CHANGEMENT DE sdHas, sdPleine, sdFaire OU DE L’ORDRE DE SDU CHANGE LES GRILLES : refaire js/92. Vérifié par tests/sudoku-regles.test.cjs. */
const SDU=[],SDV=[];for(let i=0;i<9;i++)SDU.push([...Array(9)].map((_,k)=>i*9+k));for(let i=0;i<9;i++)SDU.push([...Array(9)].map((_,k)=>k*9+i));for(let i=0;i<9;i++)SDU.push([...Array(9)].map((_,k)=>(Math.floor(i/3)*3+Math.floor(k/3))*9+i%3*3+k%3));
for(let i=0;i<81;i++)SDV.push([...new Set(SDU.filter(u=>u.includes(i)).flat())].filter(j=>j!==i));
const sdL=i=>Math.floor(i/9),sdC=i=>i%9,sdB=i=>Math.floor(i/27)*3+Math.floor(i%9/3);
const SDN=[...Array(512)].map((_,m)=>{let n=0;for(;m;m&=m-1)n++;return n}),sdCh=m=>{const L=[];for(let d=1;d<10;d++)if(m>>d-1&1)L.push(d);return L};
const sdVoit=SDV.map(L=>{const t=new Uint8Array(81);L.forEach(j=>t[j]=1);return t});
/* hasard à graine, en entiers : même résultat sur tous les téléphones */
function sdHas(g){let a=g|0;return n=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)%n}}
const sdMele=(L,h)=>{for(let i=L.length-1;i>0;i--){const j=h(i+1);[L[i],L[j]]=[L[j],L[i]]}return L};
/* nombre de solutions, arrêté à max ; la case la plus serrée d’abord. sol reçoit la dernière trouvée */
function sdCompte(v,max,sol){const l=new Uint16Array(9),c=new Uint16Array(9),b=new Uint16Array(9),g=v.slice(),V=[];for(let i=0;i<81;i++){const d=g[i];if(!d){V.push(i);continue}const m=1<<d-1;if((l[sdL(i)]|c[sdC(i)]|b[sdB(i)])&m)return 0;l[sdL(i)]|=m;c[sdC(i)]|=m;b[sdB(i)]|=m}
let n=0;const va=k=>{if(k===V.length){n++;if(sol)g.forEach((d,i)=>sol[i]=d);return}let p=k,pm=0,pn=10;for(let q=k;q<V.length;q++){const i=V[q],m=511&~(l[sdL(i)]|c[sdC(i)]|b[sdB(i)]),z=SDN[m];if(z<pn){p=q;pm=m;pn=z;if(z<2)break}}if(!pn)return;
const i=V[p];V[p]=V[k];V[k]=i;const x=sdL(i),y=sdC(i),z=sdB(i);for(let m=pm;m&&n<max;m&=m-1){const d=m&-m;l[x]|=d;c[y]|=d;b[z]|=d;g[i]=32-Math.clz32(d);va(k+1);l[x]&=~d;c[y]&=~d;b[z]&=~d}g[i]=0;V[k]=V[p];V[p]=i};va(0);return n}
/* une grille pleine au hasard */
function sdPleine(h){const g=Array(81).fill(0),va=()=>{let p=-1,pm=0,pn=10;for(let i=0;i<81;i++)if(!g[i]){let m=511;for(const j of SDV[i])if(g[j])m&=~(1<<g[j]-1);if(SDN[m]<pn){p=i;pm=m;pn=SDN[m]}}if(p<0)return true;for(const d of sdMele(sdCh(pm),h)){g[p]=d;if(va())return true}g[p]=0;return false};va();return g}
/* chiffres laissés au moins, par niveau ; on retire par deux cases opposées, tant que la solution reste unique */
const SD_MIN=[38,31,0,0,0];
function sdFaire(gr,nv){const h=sdHas(gr),s=sdPleine(h),g=s.slice();let n=81;for(const i of sdMele([...Array(41).keys()],h)){const j=80-i,k=i===j?1:2;if(n-k<SD_MIN[nv])continue;g[i]=g[j]=0;if(sdCompte(g,2)>1){g[i]=s[i];g[j]=s[j]}else n-=k}return{g,s}}
/* ---- raisonnement. c = chiffres possibles de chaque case (0 si remplie). Un pas : {t technique, p:[case,chiffre] à poser, ou e:[[case,masque]] à retirer, a et b cases à montrer, u groupes, d chiffres} ---- */
const SD_TK={hb:0,hl:0,ns:1,pt:2,cl:2,n2:2,h2:2,n3:3,h3:3,n4:3,f2:3,xy:3,xz:4,f3:4,co:4};
/* poids pour trier les grilles d’un même niveau */
const SD_PD={hb:1,hl:2,ns:4,pt:12,cl:12,n2:15,h2:20,n3:30,h3:38,n4:45,f2:45,xy:70,xz:80,f3:90,co:80};
function sdPoss(v,x){return v.map((d,i)=>{if(d)return 0;let m=511;for(const j of SDV[i])if(v[j])m&=~(1<<v[j]-1);return x?m&~x[i]:m})}
const sdChoix=(L,k)=>{const R=[],va=(i,a)=>{if(a.length===k){R.push(a);return}for(let j=i;j<=L.length-k+a.length;j++)va(j+1,[...a,L[j]])};va(0,[]);return R};
const sdUni=(a,f)=>a.reduce((m,x)=>m|f(x),0);
function sdPas(c){const ret=(t,e,o)=>e.length?Object.assign({t,e},o):null,sans=(L,m)=>L.filter(i=>c[i]&m).map(i=>[i,c[i]&m]);let r;
for(const u of [...Array(9).keys()].map(k=>18+k).concat([...Array(18).keys()]))for(let d=1;d<10;d++){let n=0,q=0;for(const i of SDU[u])if(c[i]>>d-1&1){n++;q=i}if(n===1)return{t:u>17?'hb':'hl',p:[q,d],a:[q],u:[u],d:[d]}}
for(let i=0;i<81;i++)if(SDN[c[i]]===1)return{t:'ns',p:[i,sdCh(c[i])[0]],a:[i],u:[],d:sdCh(c[i])};
/* un chiffre d’un groupe tient tout entier dans un autre groupe */
for(const [A,B,t] of [[[18,27],[0,18],'pt'],[[0,18],[18,27],'cl']])for(let u=A[0];u<A[1];u++)for(let d=1;d<10;d++){const m=1<<d-1,L=SDU[u].filter(i=>c[i]&m);if(L.length<2||L.length>3)continue;for(let w=B[0];w<B[1];w++)if(L.every(i=>SDU[w].includes(i))&&(r=ret(t,sans(SDU[w].filter(i=>!L.includes(i)),m),{a:L,u:[u,w],d:[d]})))return r}
/* k cases pour k chiffres, puis k chiffres pour k cases */
const nu=k=>{for(let u=0;u<27;u++)for(const L of sdChoix(SDU[u].filter(i=>c[i]&&SDN[c[i]]<=k),k)){const m=sdUni(L,i=>c[i]);if(SDN[m]===k&&(r=ret('n'+k,sans(SDU[u].filter(i=>!L.includes(i)),m),{a:L,u:[u],d:sdCh(m)})))return r}},
ca=k=>{for(let u=0;u<27;u++){const P=d=>sdUni(SDU[u],i=>c[i]>>d-1&1?1<<SDU[u].indexOf(i):0);for(const D of sdChoix([1,2,3,4,5,6,7,8,9].filter(d=>{const n=SDN[P(d)];return n&&n<=k}),k)){const q=sdUni(D,P);if(SDN[q]!==k)continue;const L=SDU[u].filter((_,z)=>q>>z&1),m=sdUni(D,d=>1<<d-1);if(r=ret('h'+k,sans(L,511&~m),{a:L,u:[u],d:D}))return r}}},
/* k lignes où un chiffre n’a que les mêmes k colonnes, et l’inverse */
po=k=>{for(const [A,B] of [[0,9],[9,0]])for(let d=1;d<10;d++){const m=1<<d-1,P=u=>sdUni([...Array(9).keys()],z=>c[SDU[u][z]]&m?1<<z:0);for(const U of sdChoix([...Array(9).keys()].map(z=>A+z).filter(u=>{const n=SDN[P(u)];return n>1&&n<=k}),k)){const q=sdUni(U,P);if(SDN[q]!==k)continue;const W=[...Array(9).keys()].filter(z=>q>>z&1).map(z=>B+z),L=U.flatMap(u=>SDU[u]).filter(i=>c[i]&m);if(r=ret('f'+k,sans(W.flatMap(w=>SDU[w]).filter(i=>!L.includes(i)),m),{a:L,u:[...U,...W],d:[d]}))return r}}};
if(r=nu(2)||ca(2)||nu(3)||ca(3)||nu(4)||po(2))return r;
/* une case ab, ses voisines ac et bc : c est dans l’une des deux ; avec abc au milieu, dans l’une des trois */
for(const n of [2,3])for(let i=0;i<81;i++)if(SDN[c[i]]===n){const V=SDV[i].filter(j=>SDN[c[j]]===2&&SDN[c[j]&c[i]]===n-1);for(const [x,y] of sdChoix(V,2)){const z=c[x]&c[y];if(SDN[z]!==1||c[x]===c[y]||(n===2?z&c[i]:(c[x]|c[y])!==c[i]))continue;if(r=ret(n===2?'xy':'xz',sans([...Array(81).keys()].filter(j=>j!==i&&sdVoit[j][x]&&sdVoit[j][y]&&(n===2||sdVoit[j][i])),z),{a:[x,y],b:[i],u:[],d:sdCh(z)}))return r}}
if(r=po(3))return r;
/* deux couleurs : cases reliées parce qu’un groupe n’a que deux places pour ce chiffre */
for(let d=1;d<10;d++){const m=1<<d-1,E=[...Array(81)].map(()=>[]),K=Array(81).fill(-1);for(const u of SDU){const L=u.filter(i=>c[i]&m);if(L.length===2){E[L[0]].push(L[1]);E[L[1]].push(L[0])}}
for(let s=0;s<81;s++)if(E[s].length&&K[s]<0){const G=[[s],[]],F=[s];K[s]=0;while(F.length){const i=F.pop();for(const j of E[i])if(K[j]<0){K[j]=1-K[i];G[K[j]].push(j);F.push(j)}}
for(const k of [0,1])if(G[k].some(i=>G[k].some(j=>sdVoit[i][j])))return{t:'co',e:sans(G[k],m),a:G[1-k],b:G[k],u:[],d:[d],f:1};
if(r=ret('co',sans([...Array(81).keys()].filter(i=>K[i]<0&&G[0].some(j=>sdVoit[i][j])&&G[1].some(j=>sdVoit[i][j])),m),{a:G[0],b:G[1],u:[],d:[d]}))return r}}
return null}
/* finir une grille par le raisonnement seul : {nv niveau, pt poids, v, n:{technique:fois}} ; nv = -1 si ça ne suffit pas */
function sdNote(g){const v=g.slice(),c=sdPoss(v),n={};let nv=0,pt=0,p;while(v.includes(0)){p=sdPas(c);if(!p)return{nv:-1,pt,v,n};n[p.t]=(n[p.t]||0)+1;nv=Math.max(nv,SD_TK[p.t]);pt+=SD_PD[p.t];if(p.p)sdMet(v,c,...p.p);else p.e.forEach(([i,m])=>c[i]&=~m)}return{nv,pt,v,n}}
function sdMet(v,c,i,d){v[i]=d;c[i]=0;for(const j of SDV[i])c[j]&=~(1<<d-1)}
/* ---- partie. S = {nv,num, g départ, s solution, v, n notes, x chiffres écartés par une aide, t ms, e fautes, a aides, m limite de fautes (0 = sans), h pour revenir, f fini : 'w' ou 'l'} ---- */
const SD_LIM=3;
function sdPartie(nv,num,gr,lim){const {g,s}=sdFaire(gr,nv);return{nv,num,g,s,v:g.slice(),n:Array(81).fill(0),x:Array(81).fill(0),t:0,e:0,a:0,m:lim?SD_LIM:0,h:[],f:''}}
const sdFixe=(S,i)=>S.v[i]===S.s[i];
/* change des cases en gardant de quoi revenir */
function sdChange(S,L){S.h.push(L.map(([i])=>[i,S.v[i],S.n[i]]));if(S.h.length>60)S.h.shift();L.forEach(([i,v,n])=>{S.v[i]=v;S.n[i]=n})}
/* poser d : 'ok', 'faux', 'w', 'l', ou '' si rien ne change */
function sdPose(S,i,d){if(S.f||sdFixe(S,i)||S.v[i]===d)return'';const m=1<<d-1,ok=S.s[i]===d,L=[[i,d,ok?0:S.n[i]]];if(ok)SDV[i].forEach(j=>{if(S.n[j]&m)L.push([j,S.v[j],S.n[j]&~m])});sdChange(S,L);if(!ok){S.e++;return S.m&&S.e>=S.m?S.f='l':'faux'}return S.v.every((x,k)=>x===S.s[k])?S.f='w':'ok'}
function sdCrayon(S,i,d){if(S.f||S.v[i])return false;sdChange(S,[[i,0,S.n[i]^1<<d-1]]);return true}
function sdEfface(S,i){if(S.f||sdFixe(S,i)||!S.v[i]&&!S.n[i])return false;sdChange(S,[[i,0,S.v[i]?S.n[i]:0]]);return true}
/* revenir ne rend pas une faute, et ne retire pas un chiffre juste */
function sdRetour(S){while(!S.f&&S.h.length){const L=S.h.pop();let k=0;L.forEach(([i,v,n])=>{if(!sdFixe(S,i)&&(S.v[i]!==v||S.n[i]!==n)){/* une note que la grille interdit maintenant ne revient pas */const q=sdPoss1(S,i);S.v[i]=v;S.n[i]=n&q;k=1}});if(k)return true}return false}
const sdJuste=S=>S.v.map((d,i)=>d===S.s[i]?d:0),sdPoss1=(S,i)=>{let m=511;for(const j of SDV[i])if(sdFixe(S,j))m&=~(1<<S.v[j]-1);return m};
/* toutes les possibilités en petits chiffres, dans les cases vides */
function sdToutes(S){const c=sdPoss(sdJuste(S),S.x),L=c.map((m,i)=>[i,0,m]).filter(([i,,m])=>!S.v[i]&&S.n[i]!==m);if(L.length)sdChange(S,L);return L.length}
/* l’aide : un pas de raisonnement depuis la grille telle qu’elle est, sans regarder la solution (une faute compte comme une case vide) */
const sdAide=S=>{const v=sdJuste(S),c=sdPoss(v,S.x);return Object.assign({c,sec:c.every((m,i)=>m===sdPoss(v)[i])},sdPas(c))};
function sdApplique(S,p){if(p.p)return sdPose(S,...p.p);p.e.forEach(([i,m])=>S.x[i]|=m);const L=p.e.filter(([i,m])=>!S.v[i]&&S.n[i]&m).map(([i,m])=>[i,0,S.n[i]&~m]);if(L.length)sdChange(S,L);return'ok'}
