/* رصّ الزليج : les règles du second jeu de الزليج, sans écran (js/83 le montre). Un tapis de 8 × 8, trois pièces à poser où l’on veut, sans les tourner, sans chrono ; une rangée ou une colonne pleine s’efface.
   Mode de jeu connu (« Block Blast » et ses cousins) ; carreaux, étapes, points et noms à nous. Aucun barème officiel n’est publié : le nôtre est RB_LI, écrit dans les règles montrées au joueur.
   Tapis : b[64] couleur 1..7 ou 0 ; e[64] : 1..3 bijou, 9 carreau cloué (il faut l’effacer deux fois). Pièces : m = 3 × {f forme, c couleur, k case du bijou ou -1, j bijou} ou null une fois posée.
   Les trois pièces sont toujours tirées de façon qu’un ordre au moins les fasse entrer toutes (rbTient) : perdre vient du choix, pas du tirage.
   Étapes : RB_N, faites de leur numéro ; RB_PAR (pièces d’un bon joueur, pour les étoiles) est écrit par « node tools/zellij-rass.mjs », qui joue chaque étape. À relancer après tout changement ici. */
const RB_L=8,RB_T=64,RB_N=300,RB_PM=25,RB_VIE=3,RB_VIDE=300;
const RB_M=['الدار','الدرب','السقاية','الرياض','المدرسة','الصومعة','الحمام','السوق','الباب الكبير','الجنان','القصبة','القصر'];
/* formes [x,y], y vers le bas, avec leur poids : f facile, d difficile */
const RB_F=(()=>{const L=[],a=(s,f,d)=>{const C=[];s.split('/').forEach((r,y)=>[...r].forEach((k,x)=>k==='x'&&C.push([x,y])));L.push({C,w:Math.max(...C.map(c=>c[0]))+1,h:Math.max(...C.map(c=>c[1]))+1,f,d})};
[['x',2,.4],['xx',3,1],['x/x',3,1],['xxx',4,2],['x/x/x',4,2],['xxxx',3,3],['x/x/x/x',3,3],['xxxxx',1.5,3],['x/x/x/x/x',1.5,3],['xx/xx',5,3],['xxx/xxx',2.5,3],['xx/xx/xx',2.5,3],['xxx/xxx/xxx',1.2,3.5],
['xx/x.',2,1.2],['xx/.x',2,1.2],['x./xx',2,1.2],['.x/xx',2,1.2],['xxx/x../x..',1,2],['xxx/..x/..x',1,2],['x../x../xxx',1,2],['..x/..x/xxx',1,2],
['x./x./xx',1.3,1.5],['.x/.x/xx',1.3,1.5],['xx/x./x.',1.3,1.5],['xx/.x/.x',1.3,1.5],['xxx/x..',1.3,1.5],['xxx/..x',1.3,1.5],['x../xxx',1.3,1.5],['..x/xxx',1.3,1.5],
['xxx/.x.',1,1.5],['.x./xxx',1,1.5],['x./xx/x.',1,1.5],['.x/xx/.x',1,1.5],['xx./.xx',.8,1.7],['.xx/xx.',.8,1.7],['x./xx/.x',.8,1.7],['.x/xx/x.',.8,1.7],['x./.x',.3,1],['.x/x.',.3,1]].forEach(x=>a(...x));return L})();
/* chaque forme garde sa couleur */
const rbCoul=f=>1+[0,1,1,2,2,0,0,3,3,4,5,5,6,1,1,1,1,3,3,3,3,2,2,2,2,5,5,5,5,4,4,4,4,6,6,6,6,0,0][f];
/* points d’une pose qui efface n rangées et colonnes, avant la série */
const RB_LI=n=>5*n*(n+1);
function rbHas(o){let t=o.g=(o.g+0x6D2B79F5)|0;t=Math.imul(t^t>>>15,1|t);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}
/* le tapis en 8 rangées de bits, pour chercher vite */
const rbMas=b=>{const M=Array(8).fill(0);for(let i=0;i<RB_T;i++)if(b[i])M[i>>3]|=1<<(i&7);return M},RB_B=RB_F.map(F=>{const m=Array(F.h).fill(0);F.C.forEach(([x,y])=>m[y]|=1<<x);return m});
const rbOu=(M,f,x,y)=>{const m=RB_B[f];if(x<0||y<0||x+RB_F[f].w>8||y+m.length>8)return false;for(let i=0;i<m.length;i++)if(M[y+i]&m[i]<<x)return false;return true};
/* pose et efface ; cl : cases clouées, qui restent. Rend {M, n} */
function rbMet(M,f,x,y,cl){const m=RB_B[f],R=M.slice();for(let i=0;i<m.length;i++)R[y+i]|=m[i]<<x;let c=255,r=0,n=0;for(let i=0;i<8;i++){c&=R[i];if(R[i]===255){r|=1<<i;n++}}for(let i=0;i<8;i++)n+=c>>i&1;if(n)for(let i=0;i<8;i++){const g=(r>>i&1?255:c)&~(cl?cl[i]:0);R[i]&=~g}return{M:R,n}}
const rbLibre=(M,f)=>{for(let y=0;y<8;y++)for(let x=0;x<8;x++)if(rbOu(M,f,x,y))return true;return false};
/* un ordre au moins fait entrer toutes ces formes ? (recherche bornée : au bout, non) */
function rbTient(M,L,cl){let n=0;const va=(M,L)=>{if(!L.length)return true;for(let i=0;i<L.length;i++){if(L.indexOf(L[i])<i)continue;const s=L.filter((_,j)=>j!==i);for(let y=0;y<8;y++)for(let x=0;x<8;x++){if(!rbOu(M,L[i],x,y))continue;if(++n>1500)return false;if(va(rbMet(M,L[i],x,y,cl).M,s))return true}}return false};return va(M,L)}
const rbClous=S=>{const c=Array(8).fill(0);S.e.forEach((e,i)=>{if(e===9)c[i>>3]|=1<<(i&7)});return c};
/* dureté 0..1 : par l’étape, ou par les points dans le jeu sans fin */
const rbDur=S=>S.n?Math.min(.9,.1+S.n/RB_N*.8):Math.min(1,.15+S.pts/6000);
function rbTire(S){const M=rbMas(S.b),cl=rbClous(S);let L;for(let e=0;;e++){const d=Math.max(0,rbDur(S)-e*.08),P=RB_F.map((F,i)=>e>14&&F.C.length>3?0:F.f*(1-d)+F.d*d),T=P.reduce((a,b)=>a+b);L=[0,1,2].map(()=>{let r=rbHas(S.s)*T,i=0;while(i<P.length-1&&(r-=P[i])>=0)i++;return i});if(rbTient(M,L,cl))break;if(e>24){L=[0,0,0];break}}
const B=S.but.j?[1,2,3].filter(j=>rbReste(S,j)>0):[];S.m=L.map(f=>{const m={f,c:rbCoul(f),k:-1,j:0};if(B.length&&rbHas(S.s)<.45){m.k=Math.floor(rbHas(S.s)*RB_F[f].C.length);m.j=B[Math.floor(rbHas(S.s)*B.length)]}return m})}
/* bijoux encore à prendre */
const rbReste=(S,j)=>Math.max(0,(S.but.j?S.but.j[j-1]:0)-S.pr[j-1]);
/* ---- étapes ---- */
/* un motif à symétrie, comme un vrai zellij, jamais une ligne pleine */
function rbNiv(n){const s={g:Math.imul(n,0x9E3779B1)^0x51ab37},h=()=>rbHas(s),mo=Math.floor((n-1)/RB_PM),k=(n-1)%RB_PM,b=Array(RB_T).fill(0),e=Array(RB_T).fill(0),sy=Math.floor(h()*4),vise=Math.round(10+n/RB_N*14+h()*8);
const orbite=(x,y)=>{const O=sy===0?[[x,y],[7-x,y]]:sy===1?[[x,y],[7-x,7-y]]:sy===2?[[x,y],[7-x,y],[x,7-y],[7-x,7-y]]:[[x,y],[7-y,x],[7-x,7-y],[y,7-x]];return[...new Set(O.map(([a,b])=>b*8+a))]};
let q=0;for(let t=0;t<200&&q<vise;t++){const O=orbite(Math.floor(h()*8),Math.floor(h()*8)),c=1+Math.floor(h()*7);if(O.some(i=>b[i]))continue;O.forEach(i=>b[i]=c);const M=rbMas(b);let col=0;for(let x=0;x<8;x++)if(M.filter(r=>r>>x&1).length>6)col=1;if(col||M.some(r=>{let z=0;for(;r;r&=r-1)z++;return z>6})){O.forEach(i=>b[i]=0);continue}q+=O.length}
const P=[];b.forEach((c,i)=>c&&P.push(i));const prend=()=>P.splice(Math.floor(h()*P.length),1)[0];
if(k%5===4){/* points */return{b,e,but:{p:Math.round((150+n*2.2)/10)*10},mo}}
const nb=1+(n>8&&h()<.6?1:0)+(n>40&&h()<.4?1:0),J=[1,2,3].sort((x,y)=>x-y);while(J.length>nb)J.splice(Math.floor(h()*J.length),1);const tot=Math.round(5+n*.055+h()*4),j=[0,0,0];for(let i=0;i<tot;i++)j[J[i%nb]-1]++;
const sur=Math.min(P.length-2,Math.round(tot*.6));for(let i=0;i<sur;i++)e[prend()]=J[i%nb];
/* carreaux cloués à partir du quatrième monde */
if(mo>2&&k%3!==1){const c=Math.min(P.length,2+Math.floor((mo-3)/2)+Math.floor(h()*3));for(let i=0;i<c;i++)e[prend()]=9}
return{b,e,but:{j},mo}}
/* n = 0 : sans fin ; g : graine du tirage */
function rbPartie(n,g){const V=n?rbNiv(n):{b:Array(RB_T).fill(0),e:Array(RB_T).fill(0),but:{},mo:0},S={v:1,n,mo:V.mo,b:V.b,e:V.e,but:V.but,pr:[0,0,0],m:null,s:{g:g|0},pts:0,np:0,li:0,co:0,sec:0,mc:0,ph:'joue'};rbTire(S);return S}
const rbPeut=(S,i,x,y)=>S.ph==='joue'&&!!S.m[i]&&rbOu(rbMas(S.b),S.m[i].f,x,y);
/* ce qu’une pose effacerait : numéros des rangées, puis 8 + colonnes */
function rbLignes(S,i,x,y){const M=rbMas(S.b),m=RB_B[S.m[i].f],L=[];for(let k=0;k<m.length;k++)M[y+k]|=m[k]<<x;for(let k=0;k<8;k++)if(M[k]===255)L.push(k);for(let k=0;k<8;k++)if(M.every(r=>r>>k&1))L.push(8+k);return L}
/* pose la pièce i en x, y (son coin haut gauche). Rend ce qui s’est passé, ou null si la place est prise */
function rbPose(S,i,x,y){if(!rbPeut(S,i,x,y))return null;const p=S.m[i],F=RB_F[p.f],L=rbLignes(S,i,x,y),C=F.C.map(([a,b],k)=>{const q=(y+b)*8+x+a;S.b[q]=p.c;S.e[q]=k===p.k?p.j:0;return q}),ev={c:C,l:L,x:[],j:[],cl:[],pt:F.C.length,co:0,vid:0};S.m[i]=null;S.np++;
if(L.length){const Z=new Set();L.forEach(l=>{for(let k=0;k<8;k++)Z.add(l<8?l*8+k:k*8+l-8)});Z.forEach(q=>{if(S.e[q]===9){S.e[q]=0;ev.cl.push(q);return}if(S.e[q]){const j=S.e[q];if(rbReste(S,j)>0)ev.j.push([q,j]);S.pr[j-1]++}ev.x.push([q,S.b[q]]);S.b[q]=0;S.e[q]=0});
S.co++;S.sec=0;S.mc=Math.max(S.mc,S.co);S.li+=L.length;ev.co=S.co;ev.pt+=RB_LI(L.length)*S.co;if(!S.b.some(Boolean)){ev.vid=1;ev.pt+=RB_VIDE}}
else if(S.co&&++S.sec>=RB_VIE){S.co=0;S.sec=0;ev.perd=1}
S.pts+=ev.pt;if(rbGagne(S)){S.ph='gagne';return ev}
if(S.m.every(m=>!m)){rbTire(S);ev.neuf=1}
const M=rbMas(S.b);if(!S.m.some(m=>m&&rbLibre(M,m.f)))S.ph='perdu';return ev}
const rbGagne=S=>S.n>0&&(S.but.p?S.pts>=S.but.p:[1,2,3].every(j=>!rbReste(S,j)));
const rbEtoiles=S=>{const p=RB_PAR[S.n-1]||30;return S.np<=Math.ceil(p*1.15)?3:S.np<=Math.ceil(p*1.6)?2:1};
/*PAR*/const RB_PAR=[14,9,16,11,13,8,12,12,15,14,14,20,15,15,15,13,16,14,14,11,17,11,13,12,14,19,11,19,10,15,14,15,14,17,20,16,18,17,13,12,17,18,15,13,18,18,14,22,20,13,17,23,13,19,15,21,19,18,14,18,18,16,15,20,20,14,14,17,17,17,15,20,16,17,17,24,15,23,23,19,22,23,24,24,15,23,14,22,17,20,27,22,18,12,23,18,20,23,20,19,24,22,22,17,15,20,20,26,21,16,18,18,12,20,19,23,20,18,23,19,25,23,20,24,19,17,26,23,26,21,17,21,24,20,20,20,17,20,24,22,20,24,18,21,21,23,23,23,20,20,21,18,22,22,23,23,23,18,21,20,21,20,20,23,23,25,20,25,26,21,20,19,26,23,22,26,29,20,23,29,24,21,25,26,23,21,25,17,28,26,21,31,27,21,26,27,26,22,26,21,28,33,23,22,23,22,24,24,29,19,25,25,23,26,26,29,17,28,29,24,28,26,30,27,25,26,25,27,28,24,26,24,25,29,26,26,26,26,30,24,29,24,29,28,23,37,30,22,28,26,33,29,33,30,29,32,30,30,32,24,26,28,31,24,30,25,24,37,33,28,29,29,25,31,26,29,31,24,25,32,26,25,28,31,24,27,27,36,30,30,29,30,32,40,21,37,32,31,33,29];/*FIN*/
/* un joueur simulé, pour les essais : bon, sans être parfait. Rend [pièce, x, y] */
function rbRobot(S,h){const cl=rbClous(S),V=(M,n)=>{let v=0,pl=0;for(let y=0;y<8;y++)for(let x=0;x<8;x++){const c=M[y]>>x&1;pl+=c;if(x&&c!==(M[y]>>x-1&1))v--;if(y&&c!==(M[y-1]>>x&1))v--;if(!c){const g=!x||M[y]>>x-1&1,d=x>6||M[y]>>x+1&1,u=!y||M[y-1]>>x&1,b=y>6||M[y+1]>>x&1;if(g&&d&&u&&b)v-=6}}let tr=0;for(let y=0;y<6;y++)for(let x=0;x<6;x++)if(!(M[y]>>x&7||M[y+1]>>x&7||M[y+2]>>x&7))tr=1;return v*1.1-pl*1.4+(tr?8:0)};
/* cases qui comptent : bijoux et clous */
const vaut=(M0,M1)=>{let v=0;S.e.forEach((e,i)=>{if(e&&!(M1[i>>3]>>(i&7)&1))v+=e===9?0:e&&rbReste(S,e)?9:0});return v};
let F=[{M:rbMas(S.b),L:S.m.map((m,i)=>m?i:-1).filter(i=>i>=0),v:0,p:null}],best=null;while(F.length){const N=[];for(const o of F)for(const i of o.L)for(let y=0;y<8;y++)for(let x=0;x<8;x++)if(rbOu(o.M,S.m[i].f,x,y)){const r=rbMet(o.M,S.m[i].f,x,y,cl),g=o.v+(S.but.p?RB_LI(r.n)*.35:r.n*4);N.push({M:r.M,L:o.L.filter(k=>k!==i),v:g,t:g+V(r.M)+vaut(0,r.M),p:o.p||[i,x,y]})}if(!N.length)break;N.sort((a,b)=>b.t-a.t);F=N.slice(0,10);best=F[0];if(!F[0].L.length)break}
return best?best.p:null}
