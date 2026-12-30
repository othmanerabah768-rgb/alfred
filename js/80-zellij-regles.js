/* الزليج : les règles du jeu de blocs qui tombent, sans écran (js/81 le montre). Dessins, nom et couleurs à nous ; rien n’est repris d’un jeu du commerce.
   Sources, lues le 30/12/2026 : rotation SRS et ses décalages harddrop.com/wiki/SRS ; points harddrop.com/wiki/Scoring ; lignes envoyées tetris.wiki/Garbage ;
   vitesse (0,8 − (n−1) × 0,007)^(n−1) s par case, 0,5 s avant de se fixer, 15 reprises au plus : gamertagmythras.com, guide « gravity and lock delay ».
   Choix là où les jeux diffèrent : « à la suite » (back-to-back) = +1 ligne ; combo = ZL_CO ; un seul trou par envoi ; au-delà de ZL_PRES, les envois grossissent pour que le duel finisse.
   Terrain : rangée 0 en bas, 20 visibles, 0 = vide, 1..7 = pièce, 8 = ligne reçue. Tout l’état est du JSON (gardé dans localStorage alf-zl). */
const ZL_L=10,ZL_H=20,ZL_HT=40,ZL_N=['','I','O','T','S','Z','J','L'];
/* cases de chaque pièce dans son carré, y vers le haut, position de départ */
const ZL_P=[null,[4,[0,2],[1,2],[2,2],[3,2]],[2,[0,0],[1,0],[0,1],[1,1]],[3,[0,1],[1,1],[2,1],[1,2]],[3,[0,1],[1,1],[1,2],[2,2]],[3,[0,2],[1,2],[1,1],[2,1]],[3,[0,2],[0,1],[1,1],[2,1]],[3,[2,2],[0,1],[1,1],[2,1]]];
/* ZL_C[pièce][sens] = 4 cases ; sens 0 départ, 1 droite, 2 demi-tour, 3 gauche */
const ZL_C=ZL_P.map(p=>{if(!p)return null;const n=p[0],R=[p.slice(1)];for(let i=1;i<4;i++)R.push(R[i-1].map(([x,y])=>[y,n-1-x]));return R});
const ZL_K={'01':[[0,0],[-1,0],[-1,1],[0,-2],[-1,-2]],'10':[[0,0],[1,0],[1,-1],[0,2],[1,2]],'12':[[0,0],[1,0],[1,-1],[0,2],[1,2]],'21':[[0,0],[-1,0],[-1,1],[0,-2],[-1,-2]],'23':[[0,0],[1,0],[1,1],[0,-2],[1,-2]],'32':[[0,0],[-1,0],[-1,-1],[0,2],[-1,2]],'30':[[0,0],[-1,0],[-1,-1],[0,2],[-1,2]],'03':[[0,0],[1,0],[1,1],[0,-2],[1,-2]]};
const ZL_KI={'01':[[0,0],[-2,0],[1,0],[-2,-1],[1,2]],'10':[[0,0],[2,0],[-1,0],[2,1],[-1,-2]],'12':[[0,0],[-1,0],[2,0],[-1,2],[2,-1]],'21':[[0,0],[1,0],[-2,0],[1,-2],[-2,1]],'23':[[0,0],[2,0],[-1,0],[2,1],[-1,-2]],'32':[[0,0],[-2,0],[1,0],[-2,-1],[1,2]],'30':[[0,0],[1,0],[-2,0],[1,-2],[-2,1]],'03':[[0,0],[-1,0],[2,0],[-1,2],[2,-1]]};
const ZL_PT=[0,100,300,500,800],ZL_PTT=[400,800,1200,1600],ZL_PTM=[100,200,400],ZL_PV=[0,800,1200,1800,2000];
const ZL_EN=[0,0,1,2,4],ZL_ENT=[0,2,4,6],ZL_ENM=[0,0,1],ZL_CO=[0,1,1,2,2,3,3,4,4,4,5],ZL_FIX=500,ZL_REP=15,ZL_PRES=150000;
const zlVit=n=>1000*Math.pow(.8-(Math.min(n,20)-1)*.007,Math.min(n,20)-1);
/* hasard à graine : dans un duel, les deux reçoivent les mêmes pièces dans le même ordre */
function zlHas(o){let t=o.g=(o.g+0x6D2B79F5)|0;t=Math.imul(t^t>>>15,1|t);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}
function zlSac(P){while(P.q.length<7){const s=[1,2,3,4,5,6,7];for(let i=6;i>0;i--){const j=Math.floor(zlHas(P.s)*(i+1));[s[i],s[j]]=[s[j],s[i]]}P.q.push(...s)}}
const zlVide=()=>Array(ZL_L).fill(0);
function zlNeuf(g,nv){const P={b:Array.from({length:ZL_HT},zlVide),q:[],s:{g:g|0},h:0,hu:0,c:null,pts:0,li:0,nv:nv||1,n0:nv||1,bb:0,co:-1,rec:[],env:0,np:0,fin:0,ev:[]};zlSac(P);zlEntre(P);return P}
const zlCases=c=>ZL_C[c.t][c.r].map(([x,y])=>[c.x+x,c.y+y]);
const zlLibre=(P,c)=>zlCases(c).every(([x,y])=>x>=0&&x<ZL_L&&y>=0&&y<ZL_HT&&!P.b[y][x]);
/* une pièce entre dans les rangées 21 et 22, puis descend tout de suite d’une case si elle peut */
function zlEntre(P,t){if(!t){t=P.q.shift();zlSac(P)}const c={t,r:0,x:t===2?4:3,y:t===1?18:t===2?20:19};P.c=c;P.tg=P.tl=P.nr=0;P.rot=-1;if(!zlLibre(P,c)){P.fin=1;P.ev.push({k:'fin'});return}if(zlBouge(P,0,-1,1))P.rot=-1;P.bas=c.y}
const zlPose=P=>!zlLibre(P,{...P.c,y:P.c.y-1});
function zlTouche(P){if(P.nr<ZL_REP){P.nr++;P.tl=0}}
function zlBouge(P,dx,dy,muet){if(P.fin)return false;const d={...P.c,x:P.c.x+dx,y:P.c.y+dy};if(!zlLibre(P,d))return false;const s=!muet&&dx&&zlPose(P);P.c=d;P.rot=-1;if(dy<0){P.tl=0;if(P.bas==null||d.y<P.bas){P.bas=d.y;P.nr=0}}else if(s)zlTouche(P);return true}
/* s = 1 à droite, -1 à gauche ; P.rot = numéro de l’essai qui a marché, pour reconnaître un T tourné */
function zlTourne(P,s){if(P.fin)return false;const c=P.c;if(c.t===2)return false;const r=(c.r+s+4)%4,K=(c.t===1?ZL_KI:ZL_K)[''+c.r+r],sol=zlPose(P);for(let i=0;i<5;i++){const d={t:c.t,r,x:c.x+K[i][0],y:c.y+K[i][1]};if(zlLibre(P,d)){P.c=d;P.rot=i;if(d.y<P.bas){P.bas=d.y;P.nr=0;P.tl=0}else if(sol||zlPose(P))zlTouche(P);return true}}return false}
/* une seule fois par pièce */
function zlGarde(P){if(P.fin||P.hu)return false;const t=P.c.t,h=P.h;P.h=t;zlEntre(P,h);P.hu=1;return true}
const zlOmbre=P=>{const d={...P.c};do d.y--;while(zlLibre(P,d));d.y++;return d};
function zlTombe(P){if(P.fin)return;const d=zlOmbre(P),n=P.c.y-d.y;if(n){P.c=d;P.rot=-1}P.pts+=2*n;zlFixe(P,n)}
/* T tourné : dernier geste = rotation et 3 coins sur 4 pris ; 2 coins devant (ou 5e essai) = entier, sinon petit */
function zlT(P){const c=P.c;if(c.t!==3||P.rot<0)return'';const p=([x,y])=>{x+=c.x;y+=c.y;return x<0||x>=ZL_L||y<0||P.b[y][x]?1:0},K=[[0,2],[2,2],[2,0],[0,0]].map(p);if(K[0]+K[1]+K[2]+K[3]<3)return'';return K[c.r]+K[(c.r+1)%4]===2||P.rot===4?'t':'m'}
function zlFixe(P,ch){const T=zlT(P),C=zlCases(P.c),t=P.c.t;C.forEach(([x,y])=>P.b[y][x]=t);P.np++;P.ev.push({k:'pose',c:C,ch:ch||0});
const L=[];P.b.forEach((r,y)=>{if(r.every(Boolean))L.push(y)});const n=L.length;if(!n&&C.every(([,y])=>y>=ZL_H)){P.fin=1;P.ev.push({k:'fin'});return}
let a=0;if(n){const R=L.map(y=>P.b[y].slice());P.b=P.b.filter((_,y)=>!L.includes(y));while(P.b.length<ZL_HT)P.b.push(zlVide());const fort=n===4||!!T,bb=fort&&P.bb,vid=P.b.every(r=>!r.some(Boolean));P.co++;P.bb=fort?1:0;
P.pts+=Math.round((T==='t'?ZL_PTT[n]:T==='m'?ZL_PTM[n]:ZL_PT[n])*(bb?1.5:1))*P.nv+50*P.co*P.nv+(vid?ZL_PV[n]*P.nv:0);
a=(T==='t'?ZL_ENT[n]:T==='m'?ZL_ENM[n]:ZL_EN[n])+(bb?1:0)+ZL_CO[Math.min(P.co,10)]+(vid?10:0);
P.li+=n;P.ev.push({k:'lignes',l:L,r:R,n,T,bb:bb?1:0,co:P.co,vid:vid?1:0,a})}
else{P.co=-1;if(T)P.pts+=(T==='t'?ZL_PTT:ZL_PTM)[0]*P.nv;zlRecoit(P)}
P.att=(P.att||0)+a;P.hu=0;if(!P.fin)zlEntre(P)}
/* les lignes reçues montent quand une pièce se pose sans rien effacer */
function zlRecoit(P){let n=0;for(const g of P.rec)for(let i=0;i<g.n;i++){const r=Array(ZL_L).fill(8);r[g.x]=0;P.b.unshift(r);const h=P.b.pop();n++;if(h.some(Boolean)){P.fin=1}}P.rec=[];if(n)P.ev.push({k:'recu',n});if(P.fin)P.ev.push({k:'fin'})}
/* dt en ms ; bas = descente rapide (20 fois plus vite, 1 point par case) */
function zlPas(P,dt,bas){if(P.fin)return;const v=bas?Math.min(zlVit(P.nv),zlVit(P.nv)/20):zlVit(P.nv);
if(zlPose(P)){P.tg=0;P.tl+=dt;if(P.tl>=ZL_FIX||P.nr>=ZL_REP)zlFixe(P);return}
P.tg+=dt;while(P.tg>=v&&!P.fin){P.tg-=v;if(!zlBouge(P,0,-1))break;if(bas)P.pts++;if(zlPose(P)){P.tg=0;break}}}
/* seul : un niveau de plus toutes les 10 lignes */
const zlNiv=P=>{P.nv=Math.max(P.n0,1+Math.floor(P.li/10))};
/* ---- duel ---- S = {v:1, d:1 duel, p:[moi, lui], t:ms, niv, rs:{g} trous, g:-1|0|1 gagnant} */
function zlPartie(duel,g,niv,nv){const S={d:duel?1:0,p:[zlNeuf(g,duel?1:nv)],t:0,niv,rs:{g:(g^0x5bd1e995)|0},g:-1};if(duel)S.p.push(zlNeuf(g,1));return S}
const zlPres=S=>S.t<ZL_PRES?1:1+Math.floor((S.t-ZL_PRES)/30000)*.5+.5;
/* après chaque pas : ce que chacun envoie annule d’abord ce qui l’attend, le reste part chez l’autre */
function zlRegle(S){S.p.forEach((P,j)=>{if(!S.d){zlNiv(P);return}P.nv=Math.min(8,1+Math.floor(S.t/30000));let a=Math.floor((P.att||0)*zlPres(S));P.att=0;while(a&&P.rec.length){const g=P.rec[0],m=Math.min(a,g.n);g.n-=m;a-=m;if(!g.n)P.rec.shift()}if(a){P.env+=a;S.p[1-j].rec.push({n:a,x:Math.floor(zlHas(S.rs)*ZL_L)});P.ev.push({k:'envoi',n:a})}});
if(S.g<0){if(S.p[0].fin)S.g=S.d?1:0;else if(S.d&&S.p[1].fin)S.g=0}return S.g}
/* ---- l’adversaire. Il ne connaît que son terrain, sa pièce, sa réserve et les pièces annoncées, comme le joueur. ---- */
const zlMas=b=>b.map(r=>r.reduce((m,v,x)=>v?m|1<<x:m,0)),ZL_PL=(1<<ZL_L)-1;
const ZL_CM=ZL_C.map(R=>R&&R.map(C=>{const y0=Math.min(...C.map(c=>c[1])),x0=Math.min(...C.map(c=>c[0])),w=Math.max(...C.map(c=>c[0]))-x0+1,m=[];C.forEach(([x,y])=>{m[y-y0]=(m[y-y0]||0)|1<<x-x0});return{x0,w,m}}));
const ZL_SENS=[0,4,1,4,2,2,4,4];
/* toutes les places où la pièce peut tomber droit */
function zlPlaces(M,t,f){for(let r=0;r<ZL_SENS[t];r++){const p=ZL_CM[t][r],h=p.m.length;for(let x=0;x+p.w<=ZL_L;x++){let y=ZL_HT-h;const pris=y=>{for(let i=0;i<h;i++)if(M[y+i]&p.m[i]<<x)return true;return false};while(M[y-1]===0&&y>0)y--;if(pris(y))continue;while(y>0&&!pris(y-1))y--;const B=M.slice();for(let i=0;i<h;i++)B[y+i]|=p.m[i]<<x;let n=0,K=B;if(p.m.some((_,i)=>B[y+i]===ZL_PL)){K=B.filter(l=>l!==ZL_PL);n=ZL_HT-K.length;while(K.length<ZL_HT)K.push(0)}f({r,x:x-p.x0,y,h,n},K)}}}
/* note d’un terrain : trous, cases au-dessus d’un trou, bosses, hauteur ; à partir du niveau 1 il laisse une colonne libre au bord pour envoyer 4 lignes */
function zlNote(M,niv){let haut=0;while(haut<ZL_HT&&M[haut])haut++;const H=[];let trous=0,sur=0,puits=0;for(let x=0;x<ZL_L;x++){let h=haut;while(h>0&&!(M[h-1]>>x&1))h--;H.push(h);let c=0;for(let y=h-1;y>=0;y--){if(M[y]>>x&1)c++;else{trous++;sur+=Math.min(c,4)}}}
const att=niv>0&&trous<4&&haut<12;let s=-trous*9-sur*1.2;const D=att?ZL_L-1:ZL_L;for(let x=0;x<D-1;x++){const d=Math.abs(H[x]-H[x+1]);s-=d+d*d*.18}
for(let x=0;x<D;x++){const g=x?H[x-1]:99,d=x<D-1?H[x+1]:99,p=Math.min(g,d)-H[x];if(p>2)puits+=p-2}s-=puits*3;
if(att){s-=H[ZL_L-1]*5;const m=Math.min(...H.slice(0,-1));s+=Math.min(m,4)*1.5}else s-=haut*1.2;
if(haut>9)s-=(haut-9)*(haut-9)*1.1;return s}
const zlGain=(n,haut,niv)=>niv>0&&haut<11?[0,-7,-4,1,34][n]:[0,3,8,15,30][n];
const zlHaut=M=>{let h=0;while(h<ZL_HT&&M[h])h++;return h};
const ZL_ERR=[.14,.05,.015];
/* rend {g: prendre la réserve, r, x} */
function zlCerveau(P,niv,has){const M=zlMas(P.b),haut=zlHaut(M),L=[],O=[[P.c.t,0,P.q[0]]];if(!P.hu)O.push([P.h||P.q[0],1,P.h?P.q[0]:P.q[1]]);
for(const [t,g,su] of O){if(g&&t===P.c.t)continue;zlPlaces(M,t,(o,K)=>{if(o.y>=ZL_H&&!o.n)return;L.push({g,r:o.r,x:o.x,K,su,n:zlNote(K,niv)+zlGain(o.n,haut,niv)-(g?.2:0)-o.y*.3,ga:zlGain(o.n,haut,niv)})})}
if(!L.length)return{g:0,r:0,x:P.c.x};L.sort((a,b)=>b.n-a.n);
if(niv>0){const T=L.slice(0,niv>1?14:7);T.forEach(a=>{const h=zlHaut(a.K);let m=-1e9;zlPlaces(a.K,a.su,(o,K)=>{const v=zlNote(K,niv)+zlGain(o.n,h,niv)-o.y*.3;if(v>m)m=v});a.n=m+a.ga});T.sort((a,b)=>b.n-a.n);L.splice(0,T.length,...T)}
/* une main humaine se trompe : parfois la deuxième, troisième ou quatrième idée */
return L[has()<ZL_ERR[niv]?Math.min(L.length-1,1+Math.floor(has()*3)):0]}
/* il joue par les mêmes gestes que le joueur, un à la fois ; R = {b: but, w: attente, per: ms par pièce} gardé dans S.r */
function zlRobot(S,dt,has){const P=S.p[1],R=S.r;if(P.fin||S.g>=0)return;if(R.np!==P.np){R.np=P.np;R.b=null;R.w=0;R.t=R.per*(.75+has()*.5);R.e=0}
R.w+=dt;if(!R.b){if(R.w<R.t*.3)return;R.b=(({g,r,x})=>({g,r,x}))(zlCerveau(P,S.niv,has));R.w=0;R.t*=.7;R.pas=R.t/8;return}
if(R.w<R.pas*(R.e+1)&&R.w<R.t)return;R.e++;const b=R.b,c=P.c;if(b.g){b.g=0;zlGarde(P);return}
if(c.r!==b.r&&!R.bl){if(!zlTourne(P,(b.r-c.r+4)%4===3?-1:1))R.bl=1;return}
if(c.x!==b.x&&R.bl!==2){if(!zlBouge(P,Math.sign(b.x-c.x),0))R.bl=2;return}
if(R.w>=R.t){R.bl=0;zlTombe(P)}}
/* sa vitesse part de celle du joueur : v = pièces par seconde du joueur (moyenne de ses duels) */
const ZL_RY=[.75,.9,1.05],zlPer=(v,niv)=>1000/Math.min(2.6,Math.max(.35,v*ZL_RY[niv]));
