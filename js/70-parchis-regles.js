/* بارشيسي (demande d’Othman, 30/12/2026) : les règles seules, sans écran (js/71). Aucune IA : tout est écrit ici et vérifié par tests/plateau-regles.test.cjs.
   Position d’une pièce, vue par son propriétaire : 0 = دار, 1 = sa sortie, 2 à 64 = le tour, 65 à 71 = son couloir, 72 = arrivée (71 pas de la sortie à l’arrivée).
   Deux règlements, chacun recoupé sur plusieurs sources :
   - m, marocain (parchisfiesta.com/es/rules/moroccan, barchi.fun) : un dé ; le premier 5 sort deux pièces, l’une sur la sortie, l’autre 5 cases plus loin ; plus personne à la maison : le 6 vaut 12 (6 si aucune pièce ne peut faire 12) ; deux pièces sur une case, même de deux couleurs, ferment le passage.
   - e, espagnol à un dé (es.wikipedia, ludoteka.com, juegoparchis.com, bases du championnat Parchisaña) : le premier 5 sort deux pièces sur la sortie ; plus personne à la maison : le 6 vaut 7 ; ne ferment le passage que deux pièces de même couleur sur une case sûre ou dans le couloir ; à la sortie, on mange la dernière arrivée quand la case est pleine.
   Dans les deux : le 5 oblige à sortir, le 6 rejoue et oblige à ouvrir son barrage, le troisième 6 de suite renvoie la dernière pièce jouée (sauf dans le couloir), manger = 20, arriver = 10, arrivée au compte exact, 20 ou 10 perdus si aucune pièce ne peut les faire en entier. */
const PC_N=68,PC_FIN=72,PC_SUR=new Set([5,12,17,22,29,34,39,46,51,56,63,68]);
const PC_RG={m:{gros:12,repli:1,mixte:1,partout:1,loin:1,chaine:0,seul:1},e:{gros:7,repli:0,mixte:0,partout:0,loin:0,chaine:1,seul:0}};
const pcCase=(k,p)=>p>0&&p<65?(3+17*k+p)%PC_N+1:0;
let pcDe=()=>{const a=new Uint8Array(1);do crypto.getRandomValues(a);while(a[0]>=252);return a[0]%6+1};
/* js : [{k:couleur 0-3, t:'h' joueur | 'b' téléphone, n, v:niveau}] dans l’ordre des tours */
const pcNeuf=(js,rg,q)=>({rg,j:js,p:js.map(()=>[0,0,0,0]),tm:js.map(()=>[0,0,0,0]),h:0,pr:js.map(()=>0),q:q||0,six:0,der:-1,de:0,val:0,ph:'lance',cp:[],cl:[],n:1});
/* qui est sur la case p du joueur j : [[joueur, pièce]…] */
function pcQui(S,j,p){const o=[];if(p<1||p>=PC_FIN)return o;if(p>64){S.p[j].forEach((x,i)=>{if(x===p)o.push([j,i])});return o}
const c=pcCase(S.j[j].k,p);S.p.forEach((L,a)=>L.forEach((x,i)=>{if(x>0&&x<65&&pcCase(S.j[a].k,x)===c)o.push([a,i])}));return o}
const pcSur=(S,j,p)=>p>64||PC_SUR.has(pcCase(S.j[j].k,p));
/* deux pièces qui ferment le passage */
function pcMur(S,j,p){const o=pcQui(S,j,p);if(o.length<2)return false;const R=PC_RG[S.rg];return(R.mixte||o[0][0]===o[1][0])&&(R.partout||pcSur(S,j,p))}
function pcPeut(S,j,i,n){const p=S.p[j][i];if(p<1||p+n>PC_FIN)return false;for(let s=1;s<=n;s++){const x=p+s;if(x===PC_FIN)return true;if(pcMur(S,j,x))return false;if(s===n&&pcQui(S,j,x).length>1)return false}return true}
const pcMaison=(S,j)=>S.p[j].filter(x=>!x).length;
/* sortie possible : false, ou la liste des pièces mangées */
function pcSortie(S,j){if(!pcMaison(S,j))return false;const o=pcQui(S,j,1),R=PC_RG[S.rg],E=o.filter(x=>x[0]!==j);
if(R.seul)return o.length>1?false:E;/* espagnol : une pièce seule est à l’abri, case pleine : la dernière arrivée est mangée */if(o.length<2)return[];if(!E.length)return false;return[E.sort((a,b)=>S.tm[b[0]][b[1]]-S.tm[a[0]][a[1]])[0]]}
/* coups permis : {t:'s'} sortir, {i,n} avancer la pièce i de n cases */
function pcCoups(S){const j=S.q,av=n=>[0,1,2,3].filter(i=>pcPeut(S,j,i,n)).map(i=>({i,n}));if(S.ph==='compte')return av(S.cp[0]);if(S.ph!=='joue')return[];const R=PC_RG[S.rg];
if(S.de===5&&pcSortie(S,j))return[{t:'s'}];if(S.de!==6)return av(S.de);let L;if(pcMaison(S,j))L=av(6);else{L=av(R.gros);if(!L.length&&R.repli)L=av(6)}
const B=L.filter(c=>{const p=S.p[j][c.i];return S.p[j].filter(x=>x===p).length>1&&pcMur(S,j,p)});return B.length?B:L}
const pcSuivant=S=>{if(S.cl.length>=S.j.length-1){S.j.forEach((_,i)=>{if(!S.cl.includes(i))S.cl.push(i)});S.ph='fin';return}do S.q=(S.q+1)%S.j.length;while(S.cl.includes(S.q));S.six=0;S.der=-1;S.cp=[];S.ph='lance';S.n++};
/* pose les pièces, note ce qui s’est passé dans ev */
function pcPose(S,j,i,b,ev,compte){const a=S.p[j][i],o=b<65?pcQui(S,j,b):[];S.p[j][i]=b;S.tm[j][i]=++S.h;S.der=i;ev.push({k:a?'va':'sort',j,i,a,b});let g=0;
if(a&&b<65&&!pcSur(S,j,b))for(const [x,y] of o)if(x!==j)g+=pcMange(S,x,y,ev,j);if(b===PC_FIN){ev.push({k:'but',j,i});if(S.p[j].every(x=>x===PC_FIN)){S.cl.push(j);ev.push({k:'gagne',j,r:S.cl.length});return}if(!compte||PC_RG[S.rg].chaine)S.cp.push(10)}
if(g&&(!compte||PC_RG[S.rg].chaine))for(;g--;)S.cp.push(20)}
function pcMange(S,x,y,ev,par){ev.push({k:'mange',j:x,i:y,a:S.p[x][y],par});S.p[x][y]=0;return 1}
/* après un coup : compter 20 ou 10, rejouer après un 6, ou passer */
function pcApres(S,ev){if(S.cl.includes(S.q)){S.cp=[];return pcSuivant(S)}while(S.cp.length){S.ph='compte';if(pcCoups(S).length)return;ev.push({k:'perdu',j:S.q,n:S.cp.shift()})}if(S.de===6)S.ph='lance';else pcSuivant(S)}
function pcLance(S,n){const ev=[],j=S.q;if(S.ph!=='lance')return ev;S.de=n=n||pcDe();S.six=n===6?S.six+1:0;ev.push({k:'de',j,n});
if(S.six===3){const i=S.der,p=i<0?0:S.p[j][i];if(p>0&&p<65){S.p[j][i]=0;ev.push({k:'trois',j,i,a:p})}else ev.push({k:'trois',j,i:-1});pcSuivant(S);return ev}
S.ph='joue';if(!pcCoups(S).length){ev.push({k:'rien',j,n});S.cp=[];pcApres(S,ev)}return ev}
function pcJoue(S,c){const ev=[],j=S.q,C=pcCoups(S).find(x=>x.t===c.t&&x.i===c.i&&(c.t||x.n===c.n));if(!C)return null;
if(C.t){const m=pcSortie(S,j),R=PC_RG[S.rg],i=S.p[j].indexOf(0);let g=0;for(const [x,y] of m)g+=pcMange(S,x,y,ev,j);pcPose(S,j,i,1,ev);
if(!S.pr[j]){S.pr[j]=1;const k=S.p[j].indexOf(0);if(k>=0){if(R.loin){S.p[j][k]=1;const ok=(()=>{for(let s=2;s<7;s++)if(pcMur(S,j,s)||s===6&&pcQui(S,j,s).length>1)return false;return true})();S.p[j][k]=0;if(ok){ev.push({k:'sort',j,i:k,a:0,b:1});S.p[j][k]=1;pcPose(S,j,k,6,ev)}}else if(pcQui(S,j,1).length<2)pcPose(S,j,k,1,ev)}}
for(;g--;)S.cp.push(20);pcApres(S,ev);return ev}
const compte=S.ph==='compte';if(compte)S.cp.shift();pcPose(S,j,C.i,S.p[j][C.i]+C.n,ev,compte);pcApres(S,ev);return ev}
/* ---- l’adversaire : il essaie chaque coup permis et compare les positions ---- */
function pcRisque(S,j,p){if(p<1||p>64||pcSur(S,j,p)||pcQui(S,j,p).length>1)return 0;const c=pcCase(S.j[j].k,p);let r=0;const W=S.rg==='m'?12:7;
S.p.forEach((L,a)=>{if(a===j||S.cl.includes(a))return;L.forEach(x=>{const d=x?(c-pcCase(S.j[a].k,x)+PC_N)%PC_N:0;if(!x||!d||x+d>64)return;if(d<7||d===W)r+=1/6;else if(d<13)r+=.06;else if(d===20)r+=.05})});return Math.min(1,r)}
function pcNote(S,j){let v=0;const moi=S.p[j];moi.forEach(p=>{v+=p===PC_FIN?95:p?12+p:0;if(p>0&&p<65){if(pcSur(S,j,p))v+=5;v-=pcRisque(S,j,p)*(p+14)}else if(p>64&&p<PC_FIN)v+=6});
if(moi.some((p,i)=>p>0&&p<65&&moi.indexOf(p)!==i&&pcMur(S,j,p)))v+=5;S.p.forEach((L,a)=>{if(a!==j)L.forEach(p=>{v-=(p===PC_FIN?95:p?12+p:0)/(S.j.length-1)*.8})});return v}
/* copie rapide d’une partie, sans l’historique */
const pcCop=S=>({...S,p:S.p.map(L=>L.slice()),tm:S.tm.map(L=>L.slice()),pr:S.pr.slice(),cp:S.cp.slice(),cl:S.cl.slice()});
/* niveau fort : la position vue par j, risques et barrages des deux côtés. Poids réglés par des milliers de parties contre l’ancien niveau fort */
/* y : sa façon de jouer (الرحلة, js/99-rihla.js) : su = cases sûres, ri = peur d’être mangé, mu = barrages, en = gêner et manger, te = faire courir la première pièce, qu = amener la dernière ; pr = lancers regardés d’avance */
const PC_ORD={su:5,ri:1,mu:5,en:.8,te:0,qu:0,pr:2};
function pcNote2(S,j){if(S.cl.length)return S.cl[0]===j?500:-500;let v=0;const n=S.j.length,Y=S.j[j].s?{...PC_ORD,...S.j[j].s}:PC_ORD;for(let a=0;a<n;a++){const L=S.p[a],y=a===j?Y:PC_ORD;let x=a===j&&(Y.te||Y.qu)?Y.te*Math.max(...L)+Y.qu*Math.min(...L):0;for(let i=0;i<4;i++){const p=L[i];x+=p===PC_FIN?95:p?12+p:0;if(p>0&&p<65){if(pcSur(S,a,p))x+=y.su;x-=pcRisque(S,a,p)*(p+14)*(a===j?y.ri:.5)}else if(p>64&&p<PC_FIN)x+=6;
if(i&&p>0&&p<65&&L.indexOf(p)<i&&pcMur(S,a,p)){x+=y.mu;S.p.forEach((M,b)=>{if(b!==a)for(const q of M)if(q>0&&q<65){const d=(pcCase(S.j[a].k,p)-pcCase(S.j[b].k,q)+PC_N)%PC_N;if(d>0&&d<13&&q+d<65)x+=2}})}}
v+=a===j?x:-x*Y.en/(n-1)}return v}
/* joue c, puis les 20 et les 10 au mieux */
function pcSuiteDe(S,c,j,N){const T=pcCop(S);pcJoue(T,c);while(T.q===j&&T.ph==='compte'){const C=pcCoups(T);let b=C[0],m=-1e9;if(C.length>1)for(const d of C){const U=pcCop(T);pcJoue(U,d);const x=N(U,j);if(x>m){m=x;b=d}}pcJoue(T,b)}return T}
/* deux pièces sur la même case : un seul coup à étudier */
const pcDiff=(S,C)=>{const v=new Set();return C.filter(c=>{const k=c.t||S.p[S.q][c.i]+'+'+c.n;return!v.has(k)&&v.add(k)})};
/* moyenne sur les six faces du dé, chacun jouant ensuite son meilleur coup, pr lancers d’avance : il ne connaît pas le dé qui vient */
function pcEspere(S,j,pr){if(S.cl.length||!pr)return pcNote2(S,j);let t=0;const q=S.q;for(let n=1;n<7;n++){const T=pcCop(S);pcLance(T,n);if(T.ph!=='joue'||T.q!==q){t+=T.q===q?pcNote2(T,j):pcEspere(T,j,pr-1);continue}
let m=-1e9,B=null;for(const c of pcDiff(T,pcCoups(T))){const U=pcSuiteDe(T,c,q,pcNote2),x=pcNote2(U,q);if(x>m){m=x;B=U}}t+=B.q===q&&B.ph==='lance'?pcNote2(B,j):pcEspere(B,j,pr-1)}return t/6}
/* 0 : avance, mange, se met à l’abri ; 1 : pèse aussi les risques ; 2 : regarde en plus les deux lancers suivants */
function pcIA(S){const L=pcDiff(S,pcCoups(S)),j=S.q,v=S.j[j].v;if(L.length<2)return L[0];let b=L[0],m=-1e9;for(const c of L){let n;if(v<1){const T=pcCop(S);pcJoue(T,c);n=T.p[j].reduce((a,p)=>a+(p?p+8:0),0)+(T.p.some((X,a)=>a!==j&&X.some((p,i)=>!p&&S.p[a][i]))?40:0)+(c.i!=null&&pcSur(T,j,T.p[j][c.i])?4:0)}
else n=v<2?pcNote(pcSuiteDe(S,c,j,pcNote),j):pcEspere(pcSuiteDe(S,c,j,pcNote2),j,S.j[j].s&&S.j[j].s.pr!=null?S.j[j].s.pr:2);if(n>m){m=n;b=c}}return b}
/* le même fichier sert de travailleur (plPense, js/71) : l’écran reste fluide pendant qu’il réfléchit */
if(typeof document==='undefined'&&typeof WorkerGlobalScope!=='undefined')onmessage=e=>{const{id,S}=e.data;postMessage({id,r:pcIA(S)})};
