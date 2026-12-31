/* رامي (demande d’Othman, 30/12/2026) : les règles seules, sans écran (js/87). Aucune IA en ligne : tout est écrit ici et vérifié par tests/rami-regles.test.cjs.
   Carte = 0 à 107 : deux jeux de 52 (famille (c%52)/13 : ♠ ♥ ♦ ♣ ; rang c%13, 0 = as … 12 = roi), puis quatre jokers.
   Règle de référence : le rami marocain « التهبيطة ديال 71 » de ramimaroc.online (règles, joker, tahbita, à deux), recoupé avec rasderb.com, aujourdhui.ma, h24info.ma, rami.fr/rami-marocain et astoraholding. Là où les tables diffèrent :
   - l’ouverture o.seuil : 71 (51 aussi chez h24info, rasderb) ; elle monte à T + 1 après chaque ouverture (ramimaroc, rasderb, aujourdhui) ;
   - une carte du طلاج rend-elle la combinaison « non libre » ? oui chez ramimaroc, non ailleurs : o.ta = 1 la laisse libre ;
   - finir d’un coup avant toute ouverture double la pénalité (rasderb, astora) : o.sec, 1 par défaut ;
   - élimination à o.but : 300 (ramimaroc), 200 conseillé à deux, 1000 chez rasderb ;
   - un seul joker par combinaison (rasderb, « l’usage le plus répandu » chez ramimaroc) ;
   - finir en ouvrant : 71 suffisent même si l’ouverture demandée a monté (ramimaroc ; rasderb n’exige alors aucun total) ;
   - la première carte jetée par le donneur se prend librement (ramimaroc ; rasderb interdit le طلاج au premier tour). */
const RM_F=['♠','♥','♦','♣'],rmJk=c=>c>103,rmF=c=>(c%52)/13|0,rmR=c=>c%13;
let rmHasard=n=>{const a=new Uint32Array(1),m=Math.floor(4294967296/n)*n;do crypto.getRandomValues(a);while(a[0]>=m);return a[0]%n};
const rmMele=L=>{for(let i=L.length-1;i>0;i--){const k=rmHasard(i+1);[L[i],L[k]]=[L[k],L[i]]}return L};
/* points d’une carte à la place p d’une سيرية (1 = as en bas, 14 = as en haut), ou d’un rang en تريا */
const rmVS=p=>p>10?10:p,rmVT=r=>r===0||r>9?10:r+1;
/* lectures possibles d’un choix de cartes : {t:'t', r, c} ou {t:'s', f, a, c} (a = place de la première carte) ; vide si ce n’est pas une combinaison */
function rmLit(L){const J=L.filter(rmJk),N=L.filter(c=>!rmJk(c)),n=L.length;if(n<3||J.length>1)return[];
if(n<5&&N.every(c=>rmR(c)===rmR(N[0]))&&new Set(N.map(rmF)).size===N.length)return[{t:'t',r:rmR(N[0]),c:[...N.sort((a,b)=>rmF(a)-rmF(b)),...J]}];
if(!N.every(c=>rmF(c)===rmF(N[0])))return[];const as=N.filter(c=>rmR(c)===0),X=N.filter(c=>rmR(c)!==0).map(c=>[rmR(c)+1,c]),O=[];
for(const P of as.length>2?[]:as.length===2?[[1,14]]:as.length?[[1],[14]]:[[]]){const Q=[...X,...as.map((c,i)=>[P[i],c])].sort((a,b)=>a[0]-b[0]);if(Q.some((q,i)=>i&&q[0]===Q[i-1][0]))continue;const a=Q[0][0],b=Q[Q.length-1][0],vide=b-a+1-Q.length,M=(d,C)=>O.push({t:'s',f:rmF(N[0]),a:d,c:C});
if(!vide&&!J.length)M(a,Q.map(q=>q[1]));if(vide===1&&J.length){const C=[];for(let p=a;p<=b;p++){const q=Q.find(q=>q[0]===p);C.push(q?q[1]:J[0])}M(a,C)}if(!vide&&J.length){if(b<14)M(a,[...Q.map(q=>q[1]),J[0]]);if(a>1)M(a-1,[J[0],...Q.map(q=>q[1])])}}return O}
const rmAJk=m=>m.c.some(rmJk);
/* une combinaison avec joker ne compte rien dans l’ouverture */
const rmPts=m=>rmAJk(m)?0:m.t==='t'?m.c.length*rmVT(m.r):m.c.reduce((n,_,i)=>n+rmVS(m.a+i),0);
const rmLibre=(S,m)=>!rmAJk(m)&&(S.o.ta||!m.c.some(c=>S.sa.includes(c)));
/* où la carte c peut compléter la combinaison m : 't' (تريا), 'b' (avant), 'h' (après) */
function rmPlaces(m,c){const j=rmJk(c);if(j&&rmAJk(m))return[];if(m.t==='t')return m.c.length<4&&(j||rmR(c)===m.r&&!m.c.some(x=>!rmJk(x)&&rmF(x)===rmF(c)))?['t']:[];
const b=m.a-1,h=m.a+m.c.length,va=p=>p>=1&&p<=14&&(j||rmF(c)===m.f&&(p-1)%13===rmR(c));return[...(va(b)?['b']:[]),...(va(h)?['h']:[])]}
/* le joker de m que la vraie carte c remplace : son rang dans m.c, ou -1 */
function rmTroc(m,c){const i=m.c.findIndex(rmJk);if(i<0||rmJk(c))return-1;return(m.t==='t'?rmR(c)===m.r&&!m.c.some(x=>!rmJk(x)&&rmF(x)===rmF(c)):rmF(c)===m.f&&(m.a+i-1)%13===rmR(c))?i:-1}
/* ---- la partie ---- js : [{t:'h'|'b', n, v}] ; d : le premier donneur */
function rmNeuf(js,o,d){return{j:js,o:Object.assign({but:300,seuil:71,ta:0,sec:1},o),tot:js.map(()=>0),d:d==null?rmHasard(js.length):d,man:0,ph:'compte',g:-1}}
const rmVivant=(S,j)=>S.tot[j]<S.o.but,rmApres=(S,j)=>{do j=(j+1)%S.j.length;while(!rmVivant(S,j));return j};
/* 14 cartes chacun ; le donneur joue le premier : il pioche, puis sa carte jetée ouvre le طلاج */
function rmManche(S,P){if(S.ph!=='compte')return null;if(S.man)S.d=rmApres(S,S.d);S.man++;S.pq=P||rmMele(Array.from({length:108},(_,i)=>i));S.m=S.j.map(()=>[]);for(let n=0;n<14;n++)for(let i=1;i<=S.j.length;i++){const j=(S.d+i)%S.j.length;if(rmVivant(S,j))S.m[j].push(S.pq.pop())}
S.tl=[];S.pr=-1;S.tb=[];S.ov=S.j.map(()=>0);S.ouT=-1;S.thr=S.o.seuil;S.sa=[];S.ob=-1;S.cd=0;S.mis=S.j.map(()=>[]);S.q=S.d;S.n=0;S.ph='joue';S.et='pioche';S.res=null;return[{k:'manche',d:S.d}]}
const rmOte=(S,L)=>{S.m[S.q]=S.m[S.q].filter(c=>!L.includes(c));S.mis[S.q]=S.mis[S.q].filter(G=>!G.some(c=>L.includes(c)));if(L.includes(S.ob))S.ob=-1};
/* piocher ; talon vide : on remêle le طلاج sauf sa dernière carte. Plus rien à piocher : manche nulle */
function rmPioche(S){if(S.ph!=='joue'||S.et!=='pioche')return null;const ev=[],j=S.q;if(!S.pq.length){if(S.tl.length<2){S.ph='compte';S.res={g:-1,p:S.j.map(()=>0)};return[{k:'nulle'}]}const h=S.tl.pop();S.pq=rmMele(S.tl);S.tl=[h];S.pr=-1;ev.push({k:'remele'})}
const c=S.pq.pop();S.m[j].push(c);S.et='pose';ev.push({k:'pioche',j,c});return ev}
/* la première carte du donneur : libre, sans obligation, pour les autres, jusqu’à ce que son tour revienne */
const rmPeutPremiere=S=>S.ph==='joue'&&S.et==='pioche'&&S.pr>=0&&S.m[S.q].length>1;
function rmPremiere(S){if(!rmPeutPremiere(S))return null;const c=S.pr,j=S.q;S.tl=S.tl.filter(x=>x!==c);S.pr=-1;S.m[j].push(c);S.sa.push(c);S.et='pose';return[{k:'premiere',j,c}]}
/* la carte du dessus : seulement si elle peut être posée dans ce tour ; jamais avec une seule carte en main */
function rmPeutPrendre(S){if(S.ph!=='joue'||S.et!=='pioche'||!S.tl.length)return false;const j=S.q,c=S.tl[S.tl.length-1],M=S.m[j];if(M.length<2)return false;if(c===S.pr)return true;
if(S.ov[j])return S.tb.some(m=>rmPlaces(m,c).length||rmTroc(m,c)>=0)||M.length>2&&M.some((a,i)=>M.some((b,k)=>k>i&&rmLit([a,b,c]).length));
const T=Object.assign({},S,{sa:[...S.sa,c],ob:c});return rmResout(T,[...M,c],{ob:c}).ok}
function rmPrendre(S){if(!rmPeutPrendre(S))return null;const c=S.tl[S.tl.length-1],j=S.q;if(c===S.pr)return rmPremiere(S);S.tl.pop();S.m[j].push(c);S.sa.push(c);S.ob=c;S.et='pose';return[{k:'prend',j,c}]}
/* ce que vaut une ouverture : total, تريا libre, سيرية libre */
const rmCompte=(S,L)=>({p:L.reduce((n,m)=>n+rmPts(m),0),t:L.some(m=>m.t==='t'&&rmLibre(S,m)),s:L.some(m=>m.t==='s'&&rmLibre(S,m))});
/* poser des combinaisons nouvelles (lectures de rmLit). Avant d’avoir ouvert : toutes ensemble. Entre la base et le seuil monté : permis seulement pour finir dans ce tour (S.cd) */
function rmPourquoi(S,L){const M=S.m[S.q],C=L.flatMap(m=>m.c);if(S.ph!=='joue'||S.et!=='pose'||!L.length)return'tour';if(new Set(C).size!==C.length||!C.every(c=>M.includes(c)))return'main';if(!L.every(m=>rmLit(m.c.slice()).some(x=>x.t===m.t&&(m.t==='t'?x.r===m.r:x.a===m.a&&x.f===m.f&&x.c.join()===m.c.join()))))return'faux';
if(M.length-C.length<1)return'derniere';if(S.ov[S.q])return'';const k=rmCompte(S,L);return!k.t?'tria':!k.s?'serie':k.p<S.o.seuil?'total':k.p<S.thr?'cd':''}
function rmPose(S,L){const w=rmPourquoi(S,L),j=S.q;if(w&&w!=='cd')return null;const ouv=!S.ov[j],p=rmCompte(S,L).p;if(ouv){S.ouT=S.n;S.cd=w==='cd'?1:0}if(S.ouT===S.n)S.ov[j]+=p;const N=L.map(m=>({...m,c:m.c.slice(),j}));rmOte(S,N.flatMap(m=>m.c));const i=S.tb.length;S.tb.push(...N);return[{k:'pose',j,i,l:N,ouv,p}]}
function rmAjoute(S,k,c,o){const j=S.q,m=S.tb[k];if(S.ph!=='joue'||S.et!=='pose'||!S.ov[j]||!m||!S.m[j].includes(c)||S.m[j].length<2)return null;const P=rmPlaces(m,c);if(!P.length||o&&!P.includes(o))return null;o=o||P[P.length-1];rmOte(S,[c]);if(o==='b'){m.c.unshift(c);m.a--}else m.c.push(c);return[{k:'ajoute',j,i:k,c,o}]}
function rmEchange(S,k,c){const j=S.q,m=S.tb[k];if(S.ph!=='joue'||S.et!=='pose'||!S.ov[j]||!m||!S.m[j].includes(c))return null;const i=rmTroc(m,c);if(i<0)return null;const x=m.c[i];rmOte(S,[c]);m.c[i]=c;S.m[j].push(x);return[{k:'echange',j,i:k,c,x}]}
/* jeter une carte finit le tour ; la dernière carte se jette toujours, elle ne se pose pas */
const rmPeutJeter=S=>S.ph==='joue'&&S.et==='pose'&&S.ob<0&&(!S.cd||S.m[S.q].length===1);
const rmPeine=(S,j)=>S.ov[j]?S.m[j].reduce((n,c)=>n+(rmJk(c)?20:10),0):100;
function rmJette(S,c){const j=S.q;if(!rmPeutJeter(S)||!S.m[j].includes(c))return null;rmOte(S,[c]);S.sa=S.sa.filter(x=>x!==c);S.tl.push(c);if(!S.n)S.pr=c;const ev=[{k:'jette',j,c}];if(S.ouT===S.n&&!S.cd)S.thr=S.ov[j]+1;
if(!S.m[j].length){const sec=S.o.sec&&S.ouT===S.n&&S.ov.every((x,i)=>i===j||!x),p=S.j.map((_,i)=>i===j||!rmVivant(S,i)?0:rmPeine(S,i)*(sec?2:1)),av=S.j.map((_,i)=>rmVivant(S,i));S.res={g:j,p,sec:sec?1:0};S.tot=S.tot.map((t,i)=>t+p[i]);S.ph='compte';ev.push({k:'gagne',j,p,sec:sec?1:0},...S.j.map((_,i)=>i).filter(i=>av[i]&&!rmVivant(S,i)).map(i=>({k:'dehors',j:i})));
const V=S.j.map((_,i)=>i).filter(i=>rmVivant(S,i));/* plus personne de vivant qui tienne le téléphone : on s’arrête là */if(V.length===1||S.j.some(x=>x.t==='h')&&!V.some(i=>S.j[i].t==='h')){S.ph='fin';S.g=V.sort((a,b)=>S.tot[a]-S.tot[b])[0];ev.push({k:'fin',j:S.g})}return ev}
S.n++;S.q=rmApres(S,j);if(S.q===S.d)S.pr=-1;S.et='pioche';return ev}

/* ---- le calcul : la meilleure façon de poser ces cartes (nouvelles combinaisons et compléments de la table) ----
   On raisonne par sorte de carte (0 à 51), exemplaires comptés. Longueurs 3 à 5 : une suite plus longue est la réunion de deux. Rend {ok, v, n:cartes posées, l:[coups], p} */
function rmCoupsDe(N,J,tb){const B=Array.from({length:52},()=>[]);let id=0;const add=x=>{x.id=id++;const t=Math.min(...x.ty);B[t].push(x)};
for(let f=0;f<4;f++){const ty=p=>f*13+(p-1)%13,a=p=>N[ty(p)]>0;for(let p=1;p<=12;p++){for(let n=3;n<=5&&p+n<=15;n++){let man=-1,k=0;for(let i=0;i<n;i++)if(!a(p+i)){man=i;k++}if(k>1)break;if(k&&(!J||n>3&&(man===0||man===n-1)))continue;const T=[];let pt=0;for(let i=0;i<n;i++)if(i!==man){T.push(ty(p+i));pt+=rmVS(p+i)}add({ty:T,j:k,n,p:k?0:pt,k:'s',f,a:p,man})}}}
for(let r=0;r<13;r++){const F=[0,1,2,3].filter(f=>N[f*13+r]>0),m=F.length;for(let b=1;b<16;b++){const G=F.filter((_,i)=>b>>i&1);if(b>>m)break;if(G.length===3||G.length===4)add({ty:G.map(f=>f*13+r),j:0,n:G.length,p:G.length*rmVT(r),k:'t',r});if(G.length===2&&J)add({ty:G.map(f=>f*13+r),j:1,n:3,p:0,k:'t',r})}}
(tb||[]).forEach((m,k)=>{if(m.t==='t'){if(m.c.length<4)for(let f=0;f<4;f++)if(N[f*13+m.r]&&!m.c.some(c=>!rmJk(c)&&rmF(c)===f))add({ty:[f*13+m.r],j:0,n:1,p:0,x:k*2,i:k,o:'t'})}
else{const L=[];for(let p=m.a+m.c.length;p<=14&&N[m.f*13+(p-1)%13];p++){L.push(m.f*13+(p-1)%13);add({ty:L.slice(),j:0,n:L.length,p:0,x:k*2,i:k,o:'h'})}const M=[];for(let p=m.a-1;p>=1&&N[m.f*13+p-1];p--){M.push(m.f*13+p-1);add({ty:M.slice(),j:0,n:M.length,p:0,x:k*2+1,i:k,o:'b'})}}});return B}
/* o : {ob : carte à poser absolument, wp : prix d’un point d’ouverture, max : nœuds} */
function rmResout(S,H,o){o=o||{};const C=new Int8Array(52),D=new Int8Array(52);let J=0,obT=-1;for(const c of H){if(rmJk(c)){J++;continue}const t=c%52;if(S.sa.includes(c))D[t]++;else C[t]++}const obJ=o.ob!=null&&o.ob>=0&&rmJk(o.ob);if(o.ob!=null&&o.ob>=0&&!obJ)obT=o.ob%52;
const N=C.map((x,i)=>x+D[i]),j=S.q,ouvert=!!S.ov[j],B=rmCoupsDe(N,J,S.tb),tot=H.length,wp=o.wp==null?.1:o.wp,base=S.o.seuil,thr=S.thr,U=new Set();let u=0;B.forEach(L=>L.forEach(x=>x.ty.forEach(t=>U.add(t))));U.forEach(t=>u+=N[t]);
const place=S.tb.filter(m=>!rmAJk(m)&&(m.t==='s'?m.c.length<14:m.c.length<4)).length,dt=obT>=0?D[obT]:0;let best={v:-1e9,ok:false,n:0,l:[],p:0},nd=0;const max=o.max||30000,pris=[],cle=new Set();
function rec(t,i,n,p,T,Q,jr,pl,re){if(++nd>max)return;/* feuille */
{let jp=Math.min(jr,pl,tot-1-n);if(n<=tot-1&&(obT<0||D[obT]<dt)&&(!obJ||jr<J||jp>0)){const ok=ouvert?n>0||jp>0:T&&Q&&(p>=thr||p>=base&&n+jp>=tot-1),v=ok?1000+10*(n+jp)-(jp?1:0)+wp*Math.min(p,140):(T?14:0)+(Q?14:0)+Math.min(p,thr)*.8+n*.5;if(v>best.v+1e-9)best={v,ok,n:n+jp,l:pris.slice(),p,jp}}}
if(o.oui&&!ouvert&&p+re*10<base)return;if(best.ok&&1000+10*Math.min(tot-1,n+re+jr)+wp*Math.min(140,p+re*10)<=best.v)return;
for(;t<52;t++,i=0){if(!(C[t]+D[t]))continue;const L=B[t];for(let a=i;a<L.length;a++){const x=L[a];if(x.j>jr||x.x!=null&&(cle.has(x.x)||x.o==='t'&&cle.has(x.x))||!x.ty.every(q=>C[q]+D[q]>0))continue;
/* une sorte présente en « piochée » et en « ramassée » : on essaie les deux */
const deux=x.ty.filter(q=>C[q]&&D[q]);for(let e=0;e<(deux.length?2:1);e++){let sale=0;const us=x.ty.map(q=>{const d=!C[q]||e&&D[q]?1:0;if(d){D[q]--;sale=1}else C[q]--;return d});if(S.o.ta)sale=0;if(x.x!=null)cle.add(x.x);pris.push(x.x==null||!us.includes(1)?{x,us}:{x,us});const lib=!x.j&&!sale;
rec(t,a,n+x.n,p+x.p,T||x.k==='t'&&lib,Q||x.k==='s'&&lib,jr-x.j,pl+(x.x==null&&!x.j&&(x.k==='s'||x.n<4)?1:0)-(x.o==='t'&&!rmAJk(S.tb[x.i])?1:0),re-x.ty.length);
pris.pop();if(x.x!=null)cle.delete(x.x);x.ty.forEach((q,z)=>{if(us[z])D[q]++;else C[q]++})}}if(U.has(t))re-=C[t]+D[t]}}
rec(0,0,0,0,false,false,J,place,u);best.nd=nd;return best}
/* du calcul aux vraies cartes : {pose:[lectures], plus:[[k, c, côté]]} */
function rmVrai(S,H,R){/* la carte à poser passe avant sa jumelle */const M=H.slice().sort((a,b)=>(b===S.ob)-(a===S.ob)),pr=(t,d)=>{let i=M.findIndex(c=>!rmJk(c)&&c%52===t&&S.sa.includes(c)===!!d);if(i<0)i=M.findIndex(c=>!rmJk(c)&&c%52===t);return M.splice(i,1)[0]},jk=()=>M.splice(M.findIndex(rmJk),1)[0],pose=[],plus=[];
for(const {x,us} of R.l){const C=x.ty.map((t,i)=>pr(t,us[i]));if(x.x!=null){C.forEach(c=>plus.push([x.i,c,x.o]));continue}if(x.k==='s'){if(x.j)C.splice(x.man,0,jk());pose.push({t:'s',f:x.f,a:x.a,c:C})}else{C.sort((a,b)=>rmF(a)-rmF(b));if(x.j)C.push(jk());pose.push({t:'t',r:x.r,c:C})}}return{pose,plus,reste:M}}

/* ---- l’adversaire : il ne regarde que sa main, la table, les cartes passées au طلاج et le nombre de cartes des autres ---- */
function rmInconnues(S,j){const V=new Set([...S.m[j],...S.tl]);S.tb.forEach(m=>m.c.forEach(c=>V.add(c)));const U=[];for(let c=0;c<108;c++)if(!V.has(c))U.push(c);return U}
/* simple : ce qui entoure la carte dans la main */
function rmVoisins(H,c){if(rmJk(c))return 9;const f=rmF(c),r=rmR(c);let n=0;const F=new Set(),P=new Set();for(const x of H){if(x===c||rmJk(x))continue;if(rmR(x)===r&&rmF(x)!==f)F.add(rmF(x));if(rmF(x)===f){const d=Math.min(Math.abs(rmR(x)-r),r===0||rmR(x)===0?13-Math.abs(rmR(x)-r):99);if(d===1||d===2)P.add(rmR(x)-r)}}F.forEach(()=>n+=1);P.forEach(d=>n+=Math.abs(d)===1||Math.abs(d)===12?1.1:.6);return n+rmVT(r)*.03}
/* danger de donner c au suivant */
function rmDanger(S,j,c){const k=rmApres(S,j);let d=0;if(S.ov[k]){if(rmJk(c))return 3;for(const m of S.tb){if(rmTroc(m,c)>=0)return 2.2;if(rmPlaces(m,c).length)d=1}const n=S.m[k].length;d=Math.max(d,Math.min(.3,n*.02));if(n<4)d*=1.6}else d=.06;return d}
/* fort : on tire au hasard la suite de la pioche et on regarde quelles cartes de la main servent à ouvrir (ou à finir) le plus vite */
function*rmUtile(S,j,H,fois){const U=rmInconnues(S,j).filter(c=>!H.includes(c)),u=H.map(()=>0),m=H.length;let W=0;const V=S.q===j?S:{...S,q:j};
for(let e=0;e<fois;e++){const T=[];for(let i=0;i<9&&U.length>i;i++){const k=i+Math.floor(Math.random()*(U.length-i));[U[i],U[k]]=[U[k],U[i]];T.push(U[i])}let R=null,k=1;for(k of [1,2,3,5,7,9]){R=rmResout(V,[...H,...T.slice(0,k)],{max:2500,wp:.05,oui:k<9});if(S.ov[j]?R.n>=m-1:R.ok)break;if(k>=9)k=12}
const w=Math.pow(.8,k);W+=w;const pris=new Uint8Array(H.length);let jk=R.jp||0;for(const {x,us} of R.l){jk+=x.j;x.ty.forEach((t,z)=>{let i=H.findIndex((c,q)=>!pris[q]&&!rmJk(c)&&c%52===t&&S.sa.includes(c)===!!us[z]);if(i<0)i=H.findIndex((c,q)=>!pris[q]&&!rmJk(c)&&c%52===t);if(i>=0){pris[i]=1;u[i]+=w}})}H.forEach((c,i)=>{if(rmJk(c)&&jk-->0)u[i]+=w});if(e%4===3)yield}
return u.map(x=>x/W)}
const RM_FOIS=[0,0,48];
/* le prochain geste : {a:'pioche'|'prend'|'premiere'|'echange'|'pose'|'ajoute'|'jette', …}. Générateur : l’écran peut respirer entre deux calculs */
function*rmPense(S){const j=S.q,v=S.j[j].v,M=S.m[j],y=S.j[j].s||{},fois=y.fo||RM_FOIS[v]||0;
/* sa façon de jouer (الرحلة, js/99-rihla.js) : ox = attend une ouverture de tant de points (pas au-delà du douzième tour, ni si un autre a ouvert), pt = laisse le طلاج tant de fois sur 100, ra = oublie de compléter la table, dg = peur de donner, tr et se = goût des تريا et des سيرية, pr = envie de la première carte */
const attend=y.ox&&!S.ov[j]&&S.n<S.j.length*12&&S.ov.every(x=>!x);
if(S.et==='pioche'){const pr=rmPeutPremiere(S),pd=rmPeutPrendre(S)&&S.tl[S.tl.length-1]!==S.pr;if(pd&&(v||rmHasard(2))&&!attend&&!(y.pt&&rmHasard(100)<y.pt))return{a:'prend'};
if(pr){const H=[...M,S.pr];if(rmJk(S.pr))return{a:'premiere'};if(v>1){const T={...S,sa:[...S.sa,S.pr]},u=yield*rmUtile(T,j,H,24);if(u[H.length-1]>(y.pr||.42))return{a:'premiere'}}else if(v&&rmVoisins(H,S.pr)>=2.9)return{a:'premiere'}}return{a:'pioche'}}
/* ouvert sous le seuil monté (S.cd) : il faut finir dans ce tour, le calcul a déjà prévu chaque carte ; prendre un joker ici casserait ce plan et le bloquerait */
if(S.ov[j]&&v&&!S.cd){for(const c of S.ob>=0?[S.ob]:M)for(let k=0;k<S.tb.length;k++)if(rmTroc(S.tb[k],c)>=0)return{a:'echange',k,c}}
if(S.ov[j]&&!v&&S.ob>=0)for(let k=0;k<S.tb.length;k++)if(rmTroc(S.tb[k],S.ob)>=0&&!rmPlaces(S.tb[k],S.ob).length)return{a:'echange',k,c:S.ob};
const seuls=S.j.every((_,i)=>i===j||!rmVivant(S,i)||S.ov[i]),R=rmResout(S,M,{ob:S.ob,wp:seuls?0:v>1?.35:.1});
if(R.ok&&!(attend&&S.ob<0&&R.p<y.ox&&R.n<M.length-1)){const X=rmVrai(S,M,R);if(X.pose.length)return{a:'pose',l:X.pose};if(X.plus.length&&(S.ob>=0||S.cd||!(y.ra&&rmHasard(100)<y.ra))&&(v||S.ob>=0||rmHasard(3)||S.cd)){const [k,c,o]=X.plus[0];return{a:'ajoute',k,c,o}}
/* un joker de reste : gardé tant qu’il ne fait pas finir et que personne n’est près du but, il ira partout */
const J=M.filter(rmJk),pres=Math.min(...S.j.map((_,i)=>i!==j&&rmVivant(S,i)&&S.ov[i]?S.m[i].length:99));if(J.length&&(S.cd||S.ob>=0||M.length-R.jp<2||pres<4||!v)&&M.length>1){const c=S.ob>=0?S.ob:J[0],k=S.tb.findIndex(m=>rmPlaces(m,c).length);if(k>=0)return{a:'ajoute',k,c}}}
if(v===0&&rmHasard(10)<3){const L=M.filter(c=>!rmJk(c));if(L.length)return{a:'jette',c:L[rmHasard(L.length)]}}
if(M.length===1)return{a:'jette',c:M[0]};const u=fois?yield*rmUtile(S,j,M,fois):M.map(c=>rmVoisins(M,c));let b=0,mi=1e9;M.forEach((c,i)=>{const x=u[i]+(rmJk(c)?5:0)+(v>1?rmDanger(S,j,c)*(y.dg==null?.5:y.dg):0)+(y.tr&&M.some(x=>x!==c&&!rmJk(x)&&!rmJk(c)&&rmR(x)===rmR(c)&&rmF(x)!==rmF(c))?y.tr:0)+(y.se&&M.some(x=>x!==c&&!rmJk(x)&&!rmJk(c)&&rmF(x)===rmF(c)&&Math.abs(rmR(x)-rmR(c))===1)?y.se:0)+rmHasard(100)/1e5;if(x<mi){mi=x;b=i}});return{a:'jette',c:M[b]}}
const rmIA=S=>{const g=rmPense(S);let r;do r=g.next();while(!r.done);return r.value};
const rmFait=(S,x)=>x.a==='pioche'?rmPioche(S):x.a==='prend'?rmPrendre(S):x.a==='premiere'?rmPremiere(S):x.a==='pose'?rmPose(S,x.l):x.a==='ajoute'?rmAjoute(S,x.k,x.c,x.o):x.a==='echange'?rmEchange(S,x.k,x.c):rmJette(S,x.c);
