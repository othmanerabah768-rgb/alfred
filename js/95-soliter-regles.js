/* سوليتير : le Klondike classique. Ici : la donne, les règles, le conseil (qui ne lit que les cartes visibles) et le chercheur de solution. Sans écran, sans réseau.
   Sources comparées le 30/12/2026 : bicyclecards.com/rules/klondike, help.gnome.org (Aisleriot, Klondike), en.wikipedia.org/wiki/Klondike_(solitaire).
   D’accord partout : 7 piles de 1 à 7 cartes dont la dernière visible, 24 au talon ; on descend en alternant rouge et noir ; un roi seul (ou une suite qu’il commence) va dans une pile vide ; les bases montent par famille de l’as au roi.
   Là où les sources diffèrent, nos choix : tourner 1 ou 3 cartes, au choix du joueur ; on repasse le talon autant de fois qu’on veut, sans mélanger ; on peut déplacer une partie d’une suite (Bicycle déplace toute la suite) ; la dernière carte d’une base peut redescendre (Aisleriot). Une carte cachée se retourne toute seule.
   Cartes : famille*13+rang, 0 = as (mêmes numéros que js/86). S = {dr, P talon, W défausse (dessus = fin), T piles, U nombre de cartes visibles, F hauteur des quatre bases, tr passages du talon}.
   Un coup est un nombre : SO_PIOCHE, ou soM(départ, arrivée, combien). Lieux : 0 à 6 piles, 7 défausse, 8 à 11 bases (8 + famille). */
const SO_PIOCHE=0,soM=(de,a,n)=>1+de+12*a+144*(n||1),soLit=m=>{m--;return{de:m%12,a:(m/12|0)%12,n:m/144|0}};
const soR=c=>c%13,soF=c=>c/13|0,soRouge=c=>c>12&&c<39,soSur=(c,d)=>soR(d)===soR(c)+1&&soRouge(c)!==soRouge(d);
/* tour : quand la liste d’un niveau est finie, on la reprend avec les familles échangées (même donne à résoudre, autres cartes à l’écran) */
const SO_TOUR=[[0,1,2,3],[1,0,3,2],[3,2,1,0],[2,3,0,1],[3,1,2,0],[0,2,1,3],[1,3,0,2],[2,0,3,1]];
function soNeuf(graine,dr,tour){let a=graine>>>0;const h=()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const J=Array.from({length:52},(_,i)=>i);for(let i=51;i;i--){const j=Math.floor(h()*(i+1));[J[i],J[j]]=[J[j],J[i]]}
const p=SO_TOUR[(tour||0)%8],K=J.map(c=>p[soF(c)]*13+soR(c)),T=[[],[],[],[],[],[],[]];
for(let r=0;r<7;r++)for(let i=r;i<7;i++)T[i].push(K.pop());return{dr:dr||1,P:K,W:[],T,U:[1,1,1,1,1,1,1],F:[0,0,0,0],tr:0}}
const soCopie=S=>({dr:S.dr,P:S.P.slice(),W:S.W.slice(),T:S.T.map(t=>t.slice()),U:S.U.slice(),F:S.F.slice(),tr:S.tr});
const soGagne=S=>S.F.every(n=>n===13),soMonte=(S,c)=>S.F[soF(c)]===soR(c);
/* la carte (la plus haute du groupe) qui partirait de « de » ; -1 si le départ n’est pas permis */
function soCarte(S,de,n){if(de<7){const t=S.T[de];return n>0&&n<=S.U[de]?t[t.length-n]:-1}if(n!==1)return-1;if(de===7)return S.W.length?S.W[S.W.length-1]:-1;const h=S.F[de-8];return h?(de-8)*13+h-1:-1}
function soPeut(S,m){if(m===SO_PIOCHE)return!!(S.P.length||S.W.length);const {de,a,n}=soLit(m),c=soCarte(S,de,n);if(c<0||de===a)return false;
if(a>7)return de<8&&n===1&&a===8+soF(c)&&soMonte(S,c);if(a===7)return false;const t=S.T[a];return t.length?soSur(c,t[t.length-1]):soR(c)===12}
/* joue un coup permis ; renvoie {k:'pioche'|'repasse'|'coup', tourne: pile dont une carte cachée vient d’apparaître ou -1}, ou null */
function soJoue(S,m){if(!soPeut(S,m))return null;
if(m===SO_PIOCHE){if(!S.P.length){S.P=S.W.reverse();S.W=[];S.tr++;return{k:'repasse',tourne:-1}}for(let i=0;i<S.dr&&S.P.length;i++)S.W.push(S.P.pop());return{k:'pioche',tourne:-1}}
const {de,a,n}=soLit(m);let L,tourne=-1;if(de<7){const t=S.T[de];L=t.splice(t.length-n,n);S.U[de]-=n;if(!S.U[de]&&t.length){S.U[de]=1;tourne=de}}else if(de===7)L=[S.W.pop()];else{L=[soCarte(S,de,1)];S.F[de-8]--}
if(a>7)S.F[a-8]++;else{S.T[a].push(...L);S.U[a]+=n}return{k:'coup',tourne}}
/* tous les coups permis */
function soCoups(S){const O=[];if(S.P.length||S.W.length)O.push(SO_PIOCHE);for(let de=0;de<12;de++)for(let n=1;n<=(de<7?S.U[de]:1);n++){const c=soCarte(S,de,n);if(c<0)continue;for(let a=0;a<7;a++)if(soPeut(S,soM(de,a,n)))O.push(soM(de,a,n));if(soPeut(S,soM(de,8+soF(c),n)))O.push(soM(de,8+soF(c),n))}return O}
/* poser cette carte sur sa base ne peut plus gêner : les deux cartes de l’autre couleur qui auraient pu venir dessus y sont déjà */
const soSure=(S,c)=>{const r=soR(c),A=soRouge(c)?[0,3]:[1,2];return r<2||S.F[A[0]]>=r&&S.F[A[1]]>=r};
/* tailles de défausse qu’on peut atteindre en tournant le talon sans rien jouer : [[taille, nombre de gestes]] */
function soAtteint(w,l,dr){const O=[],V=new Set();let q=w,g=0;const met=()=>{if(q&&!V.has(q)){V.add(q);O.push([q,g])}};met();while(q<l){q=Math.min(l,q+dr);g++;met()}q=0;g++;while(q<Math.min(w,l)||q<l&&dr>1){q=Math.min(l,q+dr);g++;met()}return O}
/* ---- le conseil : le meilleur coup utile avec les cartes visibles, comme un bon joueur ; null s’il n’en voit pas. h : hasard, pour les joueurs d’essai (tools/soliter.cjs) ---- */
function soConseil(S,h){const O=[],met=(m,p)=>O.push([p+(h?h()*14:0),m]),cache=i=>S.T[i].length-S.U[i],vide=S.T.some(t=>!t.length);
/* un roi attend une place : sur la défausse, ou posé sur des cartes cachées */
const roi=S.W.length&&soR(S.W[S.W.length-1])===12||S.T.some((t,i)=>cache(i)&&soR(t[t.length-S.U[i]])===12);
for(let i=0;i<8;i++){const c=soCarte(S,i,1);if(c<0)continue;if(soMonte(S,c))met(soM(i,8+soF(c),1),soSure(S,c)?100:i<7&&S.U[i]===1&&cache(i)?72:i===7?66:58);
if(i===7){for(let a=0;a<7;a++)if(soPeut(S,soM(7,a,1)))met(soM(7,a,1),S.T[a].length?50:54);continue}
const n=S.U[i],k=cache(i);for(let a=0;a<7;a++){if(k&&soPeut(S,soM(i,a,n)))met(soM(i,a,n),80+k);else if(!k&&roi&&!vide&&S.T[a].length&&soPeut(S,soM(i,a,n)))met(soM(i,a,n),52);
for(let j=1;j<n;j++){const t=S.T[i],d=t[t.length-j-1];if(soMonte(S,d)&&S.T[a].length&&soPeut(S,soM(i,a,j)))met(soM(i,a,j),45)}}}
if(O.length){O.sort((a,b)=>b[0]-a[0]);return O[0][1]}
if(!S.P.length&&!S.W.length)return null;if(!S.tr&&S.P.length)return SO_PIOCHE;
/* tout le talon a été vu : tourner n’est utile que si une carte qu’on peut atteindre se joue */
const K=S.W.concat(S.P.slice().reverse());return soAtteint(S.W.length,K.length,S.dr).some(([q])=>{const c=K[q-1];return soMonte(S,c)||S.T.some(t=>t.length?soSur(c,t[t.length-1]):soR(c)===12)})?SO_PIOCHE:null}
/* plus rien de caché : la suite de coups qui termine toute seule, ou null */
function soFinir(S){if(S.T.some((t,i)=>t.length>S.U[i])||soGagne(S))return null;const X=soCopie(S),M=[];let vide=0;while(!soGagne(X)){let m=-1;for(let i=0;i<8&&m<0;i++){const c=soCarte(X,i,1);if(c>=0&&soMonte(X,c))m=soM(i,8+soF(c),1)}
if(m<0){if(vide>60||!soPeut(X,SO_PIOCHE))return null;m=SO_PIOCHE;vide++}else vide=0;soJoue(X,m);M.push(m)}return M}
/* ---- le chercheur : parcours en profondeur en connaissant TOUTES les cartes, relancé avec un autre ordre quand il s’enfonce. pas(n) : 1 trouvé, 0 pas encore, -1 tout essayé.
   Une solution trouvée est une preuve (elle se rejoue par soJoue) ; ne rien trouver n’en est pas une, car des coups rares sont laissés de côté. ---- */
function soCherche(S0,h){h=h||Math.random;const dr=S0.dr,T=S0.T.map(t=>t.slice()),U=S0.U.slice(),F=S0.F.slice(),K=S0.W.concat(S0.P.slice().reverse());let w=S0.W.length,vus=new Set(),pile=[],noeuds=0,lim=4000,fini=0,bruit=0;
const cle=()=>{let a=0,b=0;for(let i=0;i<7;i++){const t=T[i];let x=0x9E3779B1^U[i]*0x1003F,y=0x85EBCA6B+t.length;for(let j=0;j<t.length;j++){x=Math.imul(x^t[j]+1,0x01000193);x^=x>>>13;y=Math.imul(y+t[j]+7,0x5BD1E995);y^=y>>>15}a=a+Math.imul(x,0x2C1B3C6D)|0;b=b+Math.imul(y,0x297A2D39)|0}
let x=dr>1?w+1:1,y=K.length;for(let j=0;j<K.length;j++){x=Math.imul(x^K[j]+1,0x01000193);x^=x>>>11;y=Math.imul(y+K[j]+3,0x5BD1E995);y^=y>>>13}for(let f=0;f<4;f++){x=Math.imul(x^F[f]+91,0x01000193);y=Math.imul(y+F[f]+17,0x5BD1E995)}a^=Math.imul(x,0x1B873593);b^=y;return(a>>>0)*2097152+(b>>>11)};
const monte=c=>F[soF(c)]===soR(c),sure=c=>{const r=soR(c),A=soRouge(c)?[0,3]:[1,2];return r<2||F[A[0]]>=r&&F[A[1]]>=r};
/* coups d’une position : {p priorité, de, a, n, g gestes de talon, q taille de défausse voulue} */
const coups=()=>{const O=[],met=(p,de,a,n,g,q)=>O.push({p:p+(bruit?h()*bruit:0),de,a,n,g:g||0,q:q||0});let vide=-1,roi=0;for(let i=0;i<7;i++){if(!T[i].length){vide=i;continue}if(T[i].length>U[i]&&soR(T[i][T[i].length-U[i]])===12)roi=1}
for(let i=0;i<7;i++){const t=T[i];if(!t.length)continue;const c=t[t.length-1];if(monte(c)&&sure(c))return[{p:0,de:i,a:8+soF(c),n:1,g:0,q:0}]}
if(!roi)roi=K.some(c=>soR(c)===12);
for(let i=0;i<7;i++){const t=T[i],n=U[i],k=t.length-n;if(!t.length)continue;const c=t[t.length-1],b=t[k];if(monte(c))met(n===1&&k?75:55,i,8+soF(c),1);
for(let a=0;a<7;a++){if(a===i)continue;const d=T[a].length?T[a][T[a].length-1]:-1;if(d<0){if(a===vide&&k&&soR(b)===12)met(78+k,i,a,n);continue}
if(soSur(b,d)){if(k)met(80+k,i,a,n);else if(roi)met(48,i,a,n)}
for(let j=1;j<n;j++){if(soSur(t[t.length-j],d)&&(monte(t[t.length-j-1])))met(44,i,a,j)}}}
const V=soAtteint(w,K.length,dr);for(const [q,g] of V){const c=K[q-1],e=Math.min(g,12)*.8;if(monte(c)){if(dr===1&&sure(c))return[{p:0,de:7,a:8+soF(c),n:1,g,q}];met(68-e,7,8+soF(c),1,g,q)}
for(let a=0;a<7;a++){const t=T[a];if(t.length?soSur(c,t[t.length-1]):a===vide&&soR(c)===12)met((t.length?50:60)-e,7,a,1,g,q)}}
for(let f=0;f<4;f++){const r=F[f]-1;if(r<2)continue;const c=f*13+r;for(let a=0;a<7;a++){const t=T[a];if(t.length&&soSur(c,t[t.length-1])&&(T.some((x,i)=>i!==a&&x.length&&soSur(x[x.length-U[i]],c))||V.some(([q])=>soSur(K[q-1],c))))met(8,8+f,a,1)}}
O.sort((a,b)=>a.p-b.p);return O};
const joue=m=>{const u={m,w,t:0};let L;if(m.de<7){L=T[m.de].splice(T[m.de].length-m.n,m.n);U[m.de]-=m.n;if(!U[m.de]&&T[m.de].length){U[m.de]=1;u.t=1}}else if(m.de===7){L=K.splice(m.q-1,1);w=m.q-1}else{L=[(m.de-8)*13+--F[m.de-8]]}if(m.a>7)F[m.a-8]++;else{T[m.a].push(...L);U[m.a]+=m.n}return u};
const defait=u=>{const m=u.m;let L;if(m.a>7)L=[(m.a-8)*13+--F[m.a-8]];else{L=T[m.a].splice(T[m.a].length-m.n,m.n);U[m.a]-=m.n}if(m.de<7){if(u.t)U[m.de]=0;T[m.de].push(...L);U[m.de]+=m.n}else if(m.de===7)K.splice(m.q-1,0,L[0]);else F[m.de-8]++;w=u.w};
const debut=()=>{while(pile.length){const f=pile.pop();if(f.u)defait(f.u)}vus=new Set([cle()]);noeuds=0;pile=[{u:null,O:coups()}]};debut();
return{pas(n){if(fini)return fini;while(n-->0){if(F[0]+F[1]+F[2]+F[3]===52)return fini=1;const f=pile[pile.length-1];if(!f.O.length){pile.pop();if(f.u)defait(f.u);if(!pile.length)return fini=-1;continue}
const u=joue(f.O.pop()),k=cle();if(vus.has(k)){defait(u);continue}vus.add(k);if(++noeuds>lim){pile.push({u,O:[]});lim*=1.25;bruit=24;debut();continue}pile.push({u,O:coups()})}return 0},
/* la solution, en coups de soJoue */
coups(){const M=[];pile.forEach(f=>{if(!f.u)return;const m=f.u.m;for(let i=0;i<m.g;i++)M.push(SO_PIOCHE);M.push(soM(m.de,m.a,m.n))});return M}}}
