/* أونو (demande d’Othman, 30/12/2026) : les règles seules, sans écran (js/86). Aucune IA en ligne : tout est écrit ici et vérifié par tests/uno-regles.test.cjs.
   Carte = 0 à 107. 0 à 99 : couleur c/25 (rouge, jaune, vert, bleu), puis un 0, deux fois 1 à 9, deux « passe », deux « change de sens », deux « +2 ». 100 à 103 : couleur au choix. 104 à 107 : +4.
   Règle de référence : les notices de Mattel (service.mattel.com, 42885-0920, FWP10, GVX09), recoupées avec en.wikipedia.org/wiki/Uno_(card_game). Points où les tables diffèrent, et choix fait :
   - pas de +2 sur +2 ni de +4 sur +4 : celui qui les reçoit pioche et passe (Mattel) ;
   - +4 permis seulement sans carte de la couleur demandée ; le suivant peut contester : coupable, le poseur prend 4 et le suivant joue ; innocent, le suivant prend 6 et passe ;
   - on pioche une seule carte ; elle peut se jouer tout de suite, elle seule. On peut piocher même avec une carte jouable ;
   - « أونو » oublié et vu avant que le suivant commence : 2 cartes (FWP10, GVX09 ; l’ancienne notice 42885 disait 4) ;
   - première carte retournée : +2, passe, sens et couleur s’appliquent, +4 rentre dans le paquet (notices classiques) ;
   - à deux, « change de sens » vaut « passe » ;
   - 500 points (o.but), ou une seule manche (o.but = 0). */
const UN_PASSE=10,UN_SENS=11,UN_P2=12,UN_COUL=13,UN_P4=14;
const unC=c=>c>99?-1:c/25|0,unV=c=>c>103?UN_P4:c>99?UN_COUL:(k=>k<10?k:k<19?k-9:10+((k-19)>>1))(c%25);
const unPts=c=>{const v=unV(c);return v<10?v:v<13?20:50};
let unHasard=n=>{const a=new Uint32Array(1),m=Math.floor(4294967296/n)*n;do crypto.getRandomValues(a);while(a[0]>=m);return a[0]%n};
const unMele=(L,sim)=>{for(let i=L.length-1;i>0;i--){const k=sim?Math.random()*(i+1)|0:unHasard(i+1);[L[i],L[k]]=[L[k],L[i]]}return L};
const unSuiv=(S,j,n)=>{const N=S.j.length;return(((j+S.sens*(n||1))%N)+N)%N};
/* js : [{t:'h'|'b', n, v}] dans l’ordre des tours ; d : le donneur */
function unNeuf(js,o,d){return{j:js,o:Object.assign({but:500},o),d:d==null?unHasard(js.length):d,man:0,ph:'compte',g:-1,sens:1,pt:js.map(()=>0),bl:js.map(()=>[0,0])}}
/* n cartes pour j ; la pioche vide est refaite avec le talon, sauf la carte du dessus */
function unPrend(S,j,n,ev,why){const l=[];while(l.length<n){if(!S.pq.length){if(S.t.length<2)break;const h=S.t.pop();S.pq=unMele(S.t,S.sim);S.t=[h];ev.push({k:'refait'})}l.push(S.pq.pop())}S.m[j].push(...l);S.un[j]=false;if(why!=='tour')S.sans[j]=0;ev.push({k:'pioche',j,l,why});return l}
/* nouvelle manche : 7 cartes chacun, puis la première carte du talon */
function unManche(S,P){if(S.ph!=='compte')return null;if(S.man)S.d=(S.d+1)%S.j.length;S.man++;S.sens=1;S.pq=P||unMele(Array.from({length:108},(_,i)=>i));S.m=S.j.map(()=>[]);S.un=S.j.map(()=>false);S.sans=S.j.map(()=>0);S.oub=-1;S.tir=-1;S.defi=null;S.gm=-1;S.t=[];
for(let n=0;n<7;n++)for(let i=1;i<=S.j.length;i++)S.m[(S.d+i)%S.j.length].push(S.pq.pop());
const ev=[{k:'manche',d:S.d,m:S.m.map(x=>x.slice())}];let c;while(unV(c=S.pq.pop())===UN_P4){S.pq.splice(unHasard(S.pq.length+1),0,c);ev.push({k:'remet',c})}
S.t=[c];S.col=unC(c);S.ph='joue';S.q=unSuiv(S,S.d);ev.push({k:'premiere',c});const v=unV(c);
if(v===UN_COUL)S.ph='couleur';else if(v===UN_PASSE){ev.push({k:'saute',j:S.q});S.q=unSuiv(S,S.q)}else if(v===UN_SENS){S.sens=-1;ev.push({k:'sens',s:-1});S.q=S.d}else if(v===UN_P2){unPrend(S,S.q,2,ev,'p2');ev.push({k:'saute',j:S.q});S.q=unSuiv(S,S.q)}
return ev}
/* la carte peut-elle se poser ? Le +4 se pose toujours, mais il n’est honnête que sans la couleur demandée (unHonnete) */
const unPeut=(S,c)=>{const v=unV(c);return S.ph==='joue'&&S.m[S.q].includes(c)&&(S.tir<0||S.tir===c)&&(v>12||unC(c)===S.col||v===unV(S.t[S.t.length-1]))};
const unJouables=S=>S.ph==='joue'?S.m[S.q].filter(c=>unPeut(S,c)):[];
const unHonnete=(S,j,c)=>!S.m[j].some(x=>x!==c&&unC(x)===S.col);
/* poser une carte ; col : couleur choisie avec une carte noire */
function unJoue(S,c,col){const j=S.q,v=unV(c),N=S.j.length;if(!unPeut(S,c)||v>12&&!(col>=0&&col<4))return null;S.oub=-1;const ev=[],av=S.col,ok=v!==UN_P4||unHonnete(S,j,c),ms=S.m[j].filter(x=>x!==c);
S.m[j]=ms;S.t.push(c);S.tir=-1;S.col=v>12?+col:unC(c);ev.push({k:'joue',j,c,col:S.col});if(S.sim&&ms.length===1)S.un[j]=true;if(ms.length===1&&!S.un[j])S.oub=j;
const su=unSuiv(S,j);
if(!ms.length){/* dernière carte : le +2 ou le +4 est pris avant de compter */if(v===UN_P2)unPrend(S,su,2,ev,'p2');if(v===UN_P4)unPrend(S,su,4,ev,'p4');return unCompte(S,j,ev)}
if(v===UN_P4){S.defi={j,av,ok,m:ms.slice(),su:S.sans[j]>>av&1};S.sans[j]|=1<<av;S.ph='defi';S.q=su;return ev}
if(v===UN_SENS){S.sens=-S.sens;ev.push({k:'sens',s:S.sens});if(N===2){ev.push({k:'saute',j:su});S.q=j}else S.q=unSuiv(S,j);return ev}
if(v===UN_P2)unPrend(S,su,2,ev,'p2');if(v===UN_P2||v===UN_PASSE){ev.push({k:'saute',j:su});S.q=unSuiv(S,j,2)}else S.q=su;return ev}
/* piocher une carte : jouable, on choisit (unJoue ou unPasse) ; sinon le tour passe */
function unPioche(S){if(S.ph!=='joue'||S.tir>=0)return null;S.oub=-1;const ev=[],j=S.q,l=unPrend(S,j,1,ev,'tour');S.sans[j]|=1<<S.col;if(l.length){S.tir=l[0];if(unPeut(S,l[0]))return ev;S.tir=-1}S.q=unSuiv(S,j);ev.push({k:'passe',j});return ev}
function unPasse(S){if(S.ph!=='joue'||S.tir<0)return null;S.oub=-1;const j=S.q;S.tir=-1;S.q=unSuiv(S,j);return[{k:'passe',j,g:1}]}
/* première carte du talon « couleur au choix » : le premier joueur la choisit, puis joue */
function unCouleur(S,col){if(S.ph!=='couleur'||!(col>=0&&col<4))return null;S.col=+col;S.ph='joue';return[{k:'couleur',j:S.q,col:S.col}]}
/* réponse à un +4 : contester ou piocher */
function unDefi(S,oui){if(S.ph!=='defi')return null;S.oub=-1;const h=S.defi,j=S.q,ev=[];S.defi=null;S.ph='joue';
if(oui){S.bl[h.j][1]++;if(!h.ok)S.bl[h.j][0]++;ev.push({k:'defi',j:h.j,par:j,ok:h.ok,m:h.m,av:h.av});if(!h.ok){unPrend(S,h.j,4,ev,'triche');return ev}}
unPrend(S,j,oui?6:4,ev,oui?'defi':'p4');ev.push({k:'saute',j});S.q=unSuiv(S,j);return ev}
/* « أونو » : à son tour avec deux cartes, ou juste après, tant que personne ne l’a vu */
const unPeutDire=(S,j)=>!S.un[j]&&(S.oub===j||S.ph==='joue'&&S.q===j&&S.m[j].length===2&&unJouables(S).length>0);
function unDit(S,j){if(!unPeutDire(S,j))return null;S.un[j]=true;if(S.oub===j)S.oub=-1;return[{k:'uno',j}]}
function unAttrape(S,par){const j=S.oub;if(j<0||j===par)return null;S.oub=-1;const ev=[{k:'attrape',j,par}];unPrend(S,j,2,ev,'oubli');return ev}
/* fin de manche : le gagnant marque les cartes des autres */
function unCompte(S,j,ev){const r=S.m.map(L=>L.reduce((n,c)=>n+unPts(c),0)),n=r.reduce((a,b)=>a+b,0);S.gm=j;S.rs=r;S.gn=n;S.pt[j]+=n;S.oub=-1;S.ph='compte';ev.push({k:'compte',j,n,r});if(!S.o.but||S.pt[j]>=S.o.but){S.ph='fin';S.g=j;ev.push({k:'fin',j})}return ev}

/* ---- l’adversaire : il ne regarde que sa main, le talon, le nombre de cartes des autres et ce qu’ils ont montré (piocher sur une couleur = ne pas l’avoir, S.sans) ---- */
const unCompteC=L=>{const n=[0,0,0,0];for(const c of L)if(c<100)n[c/25|0]++;return n};
/* couleur à demander : celle qu’il a le plus, et plutôt une qui manque au suivant */
function unTeinte(S,j,c){const n=unCompteC(S.m[j].filter(x=>x!==c)),k=unSuiv(S,j),f=S.m[k].length<4?2:.8;let b=0,m=-9;for(let i=0;i<4;i++){const v=n[i]+(S.sans[k]>>i&1?f:0)+Math.random()*.1;if(v>m){m=v;b=i}}return b}
function unNote(S,j,c,n){const v=unV(c),L=S.m[j],su=S.m[unSuiv(S,j)].length,r=L.length;let s=0;if(v>12){s=r<4?1:-3;if(su<3)s+=v===UN_P4?6:2;return s}
s=n[c/25|0]*.6+unPts(c)*.05;if(v>9)s+=su<3?5:su<5?1:0;if(S.sans[unSuiv(S,j)]>>(c/25|0)&1)s+=su<4?2:.6;return s}
/* jeu rapide, pour les parties imaginées */
function unVite(S){const j=S.q;if(S.ph==='couleur')return unCouleur(S,unTeinte(S,j));if(S.ph==='defi')return unDefi(S,Math.random()<.25);let b=-1,m=-1e9;const n=unCompteC(S.m[j]);for(const c of S.m[j]){if(!unPeut(S,c)||c>103&&!unHonnete(S,j,c))continue;const s=unNote(S,j,c,n)+Math.random();if(s>m){m=s;b=c}}
if(b>=0)return unJoue(S,b,b>99?unTeinte(S,j,b):0);return S.tir>=0?unPasse(S):unPioche(S)}
/* fort : il distribue au hasard les cartes qu’il n’a pas vues (en tenant compte de ce que les autres ont montré), joue la manche jusqu’au bout, et garde le coup qui rapporte le plus en moyenne */
function unReve(S,j){const V=new Set([...S.m[j],...S.t]),U=[];for(let c=0;c<108;c++)if(!V.has(c))U.push(c);unMele(U,1);
const m=S.m.map((L,k)=>{if(k===j)return L.slice();const R=[];for(let i=0;i<L.length;i++){let x=U.length-1;if(S.sans[k]&&Math.random()<.88)for(let y=x;y>=0;y--)if(U[y]>99||!(S.sans[k]>>(U[y]/25|0)&1)){x=y;break}R.push(U.splice(x,1)[0])}return R});return{m,pq:U}}
const unCopie=(S,R)=>({sim:1,j:S.j,o:S.o,d:S.d,man:S.man,ph:S.ph,g:-1,gm:-1,gn:0,sens:S.sens,pt:S.pt.slice(),bl:S.bl.map(x=>x.slice()),m:R.m.map(L=>L.slice()),pq:R.pq.slice(),t:S.t.slice(),col:S.col,q:S.q,un:S.un.slice(),sans:S.sans.slice(),oub:-1,tir:S.tir,defi:null});
/* ce que vaut la manche finie pour j : les points, et la victoire si elle est au bout */
const unVaut=(T,j)=>{const x=T.o.but?T.gn+20+(T.ph==='fin'?200:0):100;return T.gm===j?x:T.gm<0?0:-x/(T.j.length-1)};
let UN_MS=320,UN_N=110;
function unLoin(S,j,O){const N=O.map(()=>0),t=Date.now();let nb=0;for(let n=0;n<UN_N&&(n<14||Date.now()-t<UN_MS);n++){nb++;const R=unReve(S,j);O.forEach((o,i)=>{const T=unCopie(S,R);unFait(T,o);for(let k=0;k<260&&T.gm<0;k++)unVite(T);N[i]+=unVaut(T,j)})}const y=S.j[j].s;if(y){const n=N.map((x,i)=>x/nb+unGout(S,j,O[i],y));return O[n.indexOf(Math.max(...n))]}return O[N.indexOf(Math.max(...N))]}
/* sa façon de jouer (الرحلة, js/99-rihla.js), en points ajoutés à ce que vaut un coup : nr = cartes noires tôt (+) ou gardées (-), at = passe, sens et +2, cl = rester sur la couleur, gr = se débarrasser des grosses cartes, bl = +4 malhonnêtes, pi = piocher. Aussi : df = méfiance devant un +4, dit et voit = « أونو » dit, vu, sur 100 */
function unGout(S,j,o,y){if(o.p)return y.pi||0;if(o.c==null)return 0;const v=unV(o.c);let s=(y.gr||0)*unPts(o.c)/10;if(v>12)s+=y.nr||0;else{if(v>9)s+=y.at||0;if(unC(o.c)===S.col)s+=y.cl||0}if(v===UN_P4&&!unHonnete(S,j,o.c))s+=y.bl||0;return s}
/* un coup = {c,col} | {p:1} piocher | {n:1} passer | {t:couleur} | {d:0|1} */
function unFait(S,o){return'd'in o?unDefi(S,o.d):'t'in o?unCouleur(S,o.t):o.p?unPioche(S):o.n?unPasse(S):unJoue(S,o.c,o.col)}
/* tous les coups utiles, sans doublon ; un +4 malhonnête n’est essayé que par le fort */
function unCoups(S,bluff){const j=S.q,vu=new Set(),O=[],n=unCompteC(S.m[j]);for(const c of unJouables(S)){const v=unV(c),k=v>12?v:unC(c)*20+v;if(vu.has(k)||v===UN_P4&&!bluff&&!unHonnete(S,j,c))continue;vu.add(k);if(v<13)O.push({c});else for(let i=0;i<4;i++)if(n[i]||n.every(x=>!x))O.push({c,col:i})}
if(S.tir>=0)O.push({n:1});else if(!O.some(o=>o.c<100))O.push({p:1});return O}
/* chance que le +4 soit malhonnête : sa main au hasard avait-elle la couleur, et combien de fois l’a-t-on déjà pris ? */
function unSoupcon(S,j){const h=S.defi,V=new Set([...S.m[j],...S.t]);let u=0,U=0;for(let c=0;c<108;c++)if(!V.has(c)){U++;if(unC(c)===h.av)u++}let p=1;for(let i=0;i<h.m.length;i++)p*=Math.max(0,U-u-i)/(U-i);if(h.su)p=Math.max(p,.85);const[g,n]=S.bl[h.j],b=(1+2*g)/(9+2*n);return(1-p)*b/((1-p)*b+p||1)}
function unIA(S){const j=S.q,v=S.j[j].v,y=S.j[j].s||{};if(S.ph==='defi')return{d:+(v?unSoupcon(S,j)>(y.df!=null?y.df:v>1?.24:.4):unHasard(10)===0)};
if(S.ph==='couleur')return v>1?unLoin(S,j,[0,1,2,3].map(t=>({t}))):{t:unTeinte(S,j)};
const O=unCoups(S,y.bl==null?v>1:y.bl>0);if(O.length<2)return O[0];if(v>1)return unLoin(S,j,O);const C=O.filter(o=>o.c!=null);if(!C.length)return O[0];if(!v&&unHasard(10)<2)return C[unHasard(C.length)];
const n=unCompteC(S.m[j]);let b=C[0],m=-1e9;for(const o of C){const s=unNote(S,j,o.c,n)+(v?0:Math.random()*2);if(s>m){m=s;b=o}}if(b.c>99)b={c:b.c,col:unTeinte(S,j,b.c)};return b}
/* dit-il « أونو » ? voit-il l’oubli d’un autre ? sur 100, par niveau */
const UN_DIT=[75,88,96],UN_VOIT=[45,75,95];
const unSien=(S,j,k,T)=>{const y=S.j[j].s;return y&&y[k]!=null?y[k]:T[S.j[j].v]},unBotDit=(S,j)=>unHasard(100)<unSien(S,j,'dit',UN_DIT),unBotVoit=(S,j)=>unHasard(100)<unSien(S,j,'voit',UN_VOIT);
/* le même fichier sert de travailleur (plPense, js/71) : l’écran reste fluide pendant qu’il réfléchit */
if(typeof document==='undefined'&&typeof WorkerGlobalScope!=='undefined')onmessage=e=>{const{id,S}=e.data;postMessage({id,r:unIA(S)})};
