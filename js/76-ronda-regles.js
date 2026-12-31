/* روندا (demande d’Othman, 30/12/2026) : les règles seules, sans écran (js/78). Aucune IA : tout est écrit ici et vérifié par tests/ronda-regles.test.cjs.
   Carte = 0 à 39 : famille c/10 (ذهب، كوباس، شبادا، خال), rang c%10 (0 à 9 = 1 2 3 4 5 6 7 10 11 12) ; il n’y a ni 8 ni 9, le 10 suit le 7.
   Règle de référence : pagat.com/fishing/ronda.html, recoupée avec fr.wikipedia, cardrulesplus.com, ramimaroc.online, rasderb.com, roonda.online, playronda.com, jawaker. Là où les tables diffèrent :
   - deux روندا égales entre adversaires se partagent les points, moitié perdue (pagat, wikipedia, cardrulesplus ; ailleurs personne ne marque) ;
   - deux ترينكا : la plus haute gagne (pagat, wikipedia, cardrulesplus, ramimaroc ; roonda et playronda : la plus basse) ;
   - بخمسة annule le point de بواحد, بعشرة annule بخمسة (wikipedia, rasderb, roonda, atlas) : les points d’une prise attendent donc la carte du joueur suivant ;
   - réglables : le but o.but (41, 25, 21), la dernière carte du donneur o.der, et بخمسة / بعشرة à deux joueurs o.ch2 (non chez pagat, oui chez jawaker et rasderb).
   À quatre : deux équipes, partenaires face à face. Non fait : la première donne de 4 cartes sans tapis (variante à quatre). */
const RN_V=[1,2,3,4,5,6,7,10,11,12],rnR=c=>c%10;
let rnHasard=n=>{const a=new Uint32Array(1),m=Math.floor(4294967296/n)*n;do crypto.getRandomValues(a);while(a[0]>=m);return a[0]%n};
const rnCote=(S,j)=>S.j.length===4?j%2:j,rnNbC=S=>S.j.length===4?2:S.j.length,rnSuiv=(S,j)=>(j+1)%S.j.length;
/* js : [{t:'h'|'b', n, v}] dans l’ordre des tours ; d : le donneur (au hasard par défaut) */
function rnNeuf(js,o,d){const S={j:js,o:Object.assign({but:41,der:1,ch2:0},o),d:d==null?rnHasard(js.length):d,man:0,ph:'compte',g:-1};S.pt=Array(rnNbC(S)).fill(0);return S}
const rnMele=()=>{const L=Array.from({length:40},(_,i)=>i);for(let i=39;i>0;i--){const k=rnHasard(i+1);[L[i],L[k]]=[L[k],L[i]]}return L};
const rnSuite=L=>{const R=L.map(rnR).sort((a,b)=>a-b);return R.length===4&&R.every((r,i)=>!i||r===R[i-1]+1)};
/* le tapis : 4 rangs différents, et pas une suite de quatre ; la carte fautive rentre dans le paquet */
function rnTapis(P){const T=[];while(T.length<4){const c=P.pop();if(T.some(x=>rnR(x)===rnR(c))||T.length===3&&rnSuite([...T,c]))P.splice(rnHasard(P.length+1),0,c);else T.push(c)}return T}
/* nouvelle manche : 3 cartes chacun puis 4 sur le tapis */
function rnManche(S,P){if(S.ph!=='compte')return null;if(S.man)S.d=rnSuiv(S,S.d);S.man++;S.pq=P||rnMele();S.w=S.pt.map(()=>[]);S.m=S.j.map(()=>[]);S.rs=S.pt.map(()=>({}));S.der=-1;S.dn=0;S.ph='joue';const ev=[{k:'manche',d:S.d}];rnDonne(S,ev,()=>{S.t=rnTapis(S.pq)});ev.push({k:'tapis',l:S.t.slice()});return ev}
function rnDonne(S,ev,f){for(let n=0;n<3;n++)for(let i=1;i<=S.j.length;i++)S.m[(S.d+i)%S.j.length].push(S.pq.pop());if(f)f();S.dn++;S.q=rnSuiv(S,S.d);S.an=S.j.map(()=>null);S.nx=S.j.map(()=>[]);S.jo=S.j.map(()=>[]);S.pot=0;S.lp=-1;S.ch=null;ev.push({k:'donne',m:S.m.map(x=>x.slice()),fin:!S.pq.length})}
/* paire ou brelan parmi ces cartes : {k:'r'|'t', r:rang} */
function rnCombi(L){for(let r=9;r>=0;r--){const n=L.filter(c=>rnR(c)===r).length;if(n>1)return{k:n>2?'t':'r',r}}return null}
const rnPeutDire=(S,j)=>S.ph==='joue'&&S.q===j&&!S.jo[j].length&&!S.an[j]&&rnCombi(S.m[j]);
/* annoncer, avant de jouer sa première carte de la donne ; le rang n’est pas dit */
function rnDit(S){const a=rnPeutDire(S,S.q);if(!a)return null;S.an[S.q]=a;return[{k:'annonce',j:S.q,a:a.k}]}
/* ce que la carte c prend sur le tapis : la même, puis la suite qui monte sans trou */
function rnPrend(T,c){const L=[];for(let r=rnR(c);r<10;r++){const x=T.find(y=>rnR(y)===r);if(x==null)break;L.push(x)}return L}
function rnPts(S,s,n,why,ev,j){if(!n)return;S.pt[s]+=n;S.rs[s][why]=(S.rs[s][why]||0)+n;ev.push({k:'pts',s,n,why,j})}
/* le premier à atteindre le but gagne tout de suite ; ensemble : le plus haut, et à égalité on continue */
function rnFini(S,ev){if(S.ph==='fin')return true;const m=Math.max(...S.pt);if(m<S.o.but)return false;const L=S.pt.map((p,i)=>p===m?i:-1).filter(i=>i>=0);if(L.length>1)return false;S.ph='fin';S.g=L[0];ev.push({k:'fin',s:S.g});return true}
const RN_CH=[0,1,5,10];
/* la prise en attente est à lui : ses points et ses cartes */
function rnRegle(S,ev){const h=S.ch;if(!h)return false;S.ch=null;const s=rnCote(S,h.j);S.w[s].push(...h.l);ev.push({k:'pile',j:h.j,l:h.l});rnPts(S,s,RN_CH[h.n],'ch'+h.n,ev,h.j);if(h.mi)rnPts(S,s,1,'mi',ev,h.j);return rnFini(S,ev)}
/* les annonces : la meilleure prend tout. On attend que tout le monde ait joué une carte, puis, entre adversaires à égalité de genre, que leurs cartes soient vues */
function rnAnnonces(S,ev){if(S.pot||S.jo.some(L=>!L.length))return false;const A=S.an.map((a,j)=>a&&{...a,j}).filter(Boolean);if(!A.length){S.pot=1;return false}
const g=A.some(a=>a.k==='t')?'t':'r',T=A.filter(a=>a.k===g),un=new Set(T.map(a=>rnCote(S,a.j))).size===1;if(!un&&!T.every(a=>S.jo[a.j].filter(c=>rnR(c)===a.r).length>1))return false;
S.pot=1;const tot=A.reduce((n,a)=>n+(a.k==='t'?5:1),0),m=Math.max(...T.map(a=>a.r)),G=un?[rnCote(S,T[0].j)]:[...new Set(T.filter(a=>a.r===m).map(a=>rnCote(S,a.j)))];
ev.push({k:'annonces',s:G,n:Math.floor(tot/G.length),r:un?-1:m,nb:A.length});G.forEach(s=>rnPts(S,s,Math.floor(tot/G.length),'an',ev));return rnFini(S,ev)}
/* روندا ou ترينكا gardée sous silence : 1 ou 5 aux adversaires, à la fin de la donne */
function rnOublis(S,ev){S.jo.forEach((L,j)=>{const a=rnCombi(L);if(!a||S.an[j])return;ev.push({k:'oubli',j,a:a.k});S.pt.forEach((_,s)=>{if(s!==rnCote(S,j))rnPts(S,s,a.k==='t'?5:1,'ou',ev)})});return rnFini(S,ev)}
function rnJoue(S,c){const j=S.q,s=rnCote(S,j);if(S.ph!=='joue'||!S.m[j].includes(c))return null;const ev=[];S.m[j]=S.m[j].filter(x=>x!==c);S.jo[j].push(c);
const vide=S.m.every(L=>!L.length),der=vide&&!S.pq.length;let pris=true;
if(S.ch&&rnR(S.ch.l[0])===rnR(c)){const h=S.ch;h.l.push(c);h.n++;h.j=j;if(der)h.mi=false;S.der=s;S.lp=-1;ev.push({k:'prend',j,c,l:[],n:h.n,mi:h.mi})}
else{if(rnRegle(S,ev)){ev.unshift({k:'jette',j,c});return ev}
const L=rnPrend(S.t,c);if(L.length){const n=S.lp===L[0]?1:0;S.t=S.t.filter(x=>!L.includes(x));const mi=!S.t.length&&!der;ev.push({k:'prend',j,c,l:L,n,mi});S.ch={j,n,l:[L[0],c,...L.slice(1)],mi};S.der=s;S.lp=-1}
else{/* il pose sans prendre : il n’avait sans doute aucune carte de ces rangs (ce que tout le monde peut voir) */if(S.nx)S.nx[j]=[...S.nx[j],...S.t.map(rnR)];S.t.push(c);S.lp=c;pris=false;ev.push({k:'pose',j,c})}}
/* on n’attend que si le suivant peut encore répondre */
const h=S.ch;if(h&&(!h.n||h.n>2||vide||S.j.length===2&&!S.o.ch2)&&rnRegle(S,ev))return ev;
if(rnAnnonces(S,ev))return ev;S.q=rnSuiv(S,j);if(!vide)return ev;
if(rnOublis(S,ev))return ev;if(!der){rnDonne(S,ev);return ev}
/* dernière carte de la manche, celle du donneur : le 12 lui donne 5 ; le 1, ou aucune prise, donne 5 aux autres */
if(S.o.der){const b=!pris||rnR(c)===0?-1:rnR(c)===9?1:0;if(b){ev.push({k:'der',j,b,pris});S.pt.forEach((_,x)=>{if(b>0===(x===s))rnPts(S,x,5,'de',ev)});if(rnFini(S,ev))return ev}}
if(S.t.length&&S.der>=0){ev.push({k:'reste',s:S.der,l:S.t});S.w[S.der].push(...S.t);S.t=[]}
S.ph='compte';ev.push({k:'compte',n:S.w.map(L=>L.length)});const base=S.j.length===3?13:20;S.w.forEach((L,x)=>rnPts(S,x,Math.max(0,L.length-base),'ca',ev));rnFini(S,ev);return ev}
/* ---- l’adversaire : il ne regarde que sa main, le tapis, les cartes déjà vues et les annonces ---- */
function rnVues(S,j){const V=new Set([...S.t,...S.m[j]]);S.w.forEach(L=>L.forEach(c=>V.add(c)));if(S.ch)S.ch.l.forEach(c=>V.add(c));return V}
/* chance que le joueur k ait au moins une carte du rang r, vue par j */
function rnChance(S,j,k,r,V){const u=[0,1,2,3].filter(f=>!V.has(f*10+r)).length,N=40-V.size,h=S.m[k].length;if(!u||!h)return 0;let p=1;for(let i=0;i<h;i++)p*=Math.max(0,N-u-i)/(N-i);p=1-p;if(S.an[k]&&!S.jo[k].length&&u>1)p=Math.min(1,p*1.6);return p}
function rnNote(S,j,c,v){const s=rnCote(S,j),V=v<1?null:rnVues(S,j),k=rnSuiv(S,j),ami=rnCote(S,k)===s?-1:1,der=S.m[j].length===1&&!S.pq.length&&j===S.d,R=rnR(c),L=rnPrend(S.t,c),ch=S.ch&&rnR(S.ch.l[0])===R;let n=0,T=S.t;const suite=S.j.length>2||S.o.ch2;
if(ch)n+=RN_CH[S.ch.n+1]+S.ch.l.length+(rnCote(S,S.ch.j)===s?-RN_CH[S.ch.n]-S.ch.l.length:RN_CH[S.ch.n]);
else if(L.length){T=S.t.filter(x=>!L.includes(x));n+=L.length+1+(S.lp===L[0]?1:0)+(!T.length&&!der?1:0);if(V&&suite&&S.lp===L[0])n-=5*rnChance(S,j,k,R,V)*ami}
else{T=[...S.t,c];n-=.2}
if(v<1)return n;
/* ce que la table laisse au suivant : cartes prises, بواحد sur la carte posée, ميسة */
let d=0;if(S.m[k].length)for(let r=0;r<10;r++){const p=rnChance(S,j,k,r,V);if(!p)continue;const q=rnPrend(T,r);if(q.length)d+=p*(q.length*.5+.5+(q.length===T.length?1:0)+(!ch&&!L.length&&r===R?1.6:0))}return n-d*.3*ami}
/* fort : il distribue au hasard les cartes qu’il n’a pas vues, joue la donne jusqu’au bout, plusieurs fois, et garde la carte qui rapporte le plus en moyenne */
function rnReve(S,j){const V=rnVues(S,j),U=[];for(let c=0;c<40;c++)if(!V.has(c))U.push(c);const m=S.m.map(L=>L.slice()),an=S.an.map(a=>a&&{...a});let P;for(let e=0;e<25;e++){P=U.slice();for(let i=P.length-1;i>0;i--){const k=Math.random()*(i+1)|0;[P[i],P[k]]=[P[k],P[i]]}let bon=true;S.m.forEach((L,k)=>{if(k===j)return;m[k]=P.splice(0,L.length);if(S.an[k]){const a=rnCombi([...S.jo[k],...m[k]]);if(a&&a.k===S.an[k].k)an[k]=a;else bon=false}if(S.nx&&m[k].some(c=>S.nx[k].includes(rnR(c)))&&Math.random()<.85)bon=false});if(bon)break}
/* annonce impossible à placer : son rang reste inconnu */S.an.forEach((a,k)=>{if(a&&k!==j&&!(rnCombi([...S.jo[k],...m[k]])||{}).k)an[k]={k:a.k,r:-1}});
return{j:S.j,o:S.o,d:S.d,man:S.man,ph:S.ph,g:S.g,pt:S.pt.slice(),pq:P,w:S.w.map(L=>L.slice()),m,rs:S.rs.map(r=>({...r})),der:S.der,dn:S.dn,t:S.t.slice(),q:S.q,an,jo:S.jo.map(L=>L.slice()),pot:S.pot,lp:S.lp,ch:S.ch&&{...S.ch,l:S.ch.l.slice()}}}
/* y : sa façon de jouer (الرحلة, js/99-rihla.js) : hi = jette d’abord ses grosses cartes quand il ne prend pas, mi et ch = goût des ميسة et des بواحد, op = envie de gêner l’autre ; n = parties imaginées, g = 1 : prend sans regarder ce qu’il laisse, ou = oublis d’annonce sur 100. Sans y : le joueur ordinaire */
function rnValeur(S,s,y){y=y||{};const f=x=>S.pt[x]+(S.ph==='joue'?S.w[x].length*.9:0)+(S.ph==='fin'&&S.g===x?25:0);let a=-1e9;S.pt.forEach((_,x)=>{if(x!==s)a=Math.max(a,f(x))});const r=S.rs[s];return f(s)+(y.mi||0)*(r.mi||0)+(y.ch||0)*((r.ch1||0)+(r.ch2||0)+(r.ch3||0))-(y.op||1)*a}
const rnOublie=(S,j)=>{const y=S.j[j].s;return!!(y&&y.ou&&rnPeutDire(S,j)&&rnHasard(100)<y.ou)};
function rnLoin(S,j,L,fois){const s=rnCote(S,j),N=L.map(()=>0),t=Date.now();for(let n=0;n<fois&&(n<30||Date.now()-t<600);n++){const R=rnReve(S,j);L.forEach((c,i)=>{const T=i<L.length-1?{...R,pt:R.pt.slice(),pq:R.pq.slice(),w:R.w.map(x=>x.slice()),m:R.m.map(x=>x.slice()),rs:R.rs.map(r=>({...r})),t:R.t.slice(),jo:R.jo.map(x=>x.slice()),ch:R.ch&&{...R.ch,l:R.ch.l.slice()}}:R,dn=T.dn;rnJoue(T,c);while(T.ph==='joue'&&T.dn===dn){let b=T.m[T.q][0],m=-1e9;if(T.m[T.q].length>1)for(const x of T.m[T.q]){const v=rnNote(T,T.q,x,0);if(v>m){m=v;b=x}}rnJoue(T,b)}N[i]+=rnValeur(T,s,S.j[j].s)})}const y=S.j[j].s;if(y&&y.hi)L.forEach((c,i)=>{if(!rnPrend(S.t,c).length)N[i]+=y.hi*rnR(c)*fois});return L[N.indexOf(Math.max(...N))]}
/* 0 : regarde ce qu’il laisse au suivant ; 1 : imagine huit fois la suite ; 2 : quatre-vingts fois */
function rnIA(S){const j=S.q,L=S.m[j],v=S.j[j].v,y=S.j[j].s||{};if(L.length<2)return L[0];if(v&&!y.g)return rnLoin(S,j,L,y.n||(v>1?80:8));let b=L[0],m=-1e9;for(const c of L){const n=rnNote(S,j,c,y.g?0:1)+rnHasard(100)/1e4;if(n>m){m=n;b=c}}return b}
/* le même fichier sert de travailleur (plPense, js/71) : l’écran reste fluide pendant qu’il réfléchit */
if(typeof document==='undefined'&&typeof WorkerGlobalScope!=='undefined')onmessage=e=>{const{id,S}=e.data;postMessage({id,r:rnIA(S)})};
