/* ضامة (demande d’Othman, 30/12/2026) : les règles et le jeu du téléphone, sans écran (js/85). Aucune IA extérieure. Chaque règle a son essai dans tests/dama-regles.test.cjs.
   Règlement marocain, recoupé sur checkersonline.io (Moroccan Checkers), rasderb.com, l’application « Dama & Chess El Haj Brahim », les dépôts GitHub SHoussam/moroccan-dama et mbenachour/moroccan-dama, aujourdhui.ma et mindsports.nl :
   - 64 cases, 12 pions chacun sur les cases foncées ; la grande diagonale part de la case à droite du joueur ; les blancs commencent ;
   - le pion avance ET prend en diagonale vers l’avant seulement ; la ضامة va et prend aussi loin que la diagonale est libre, dans les quatre sens ;
   - prendre est obligatoire, et il faut la prise qui emporte le plus de pièces ; à nombre égal on choisit, même si l’une emporte une ضامة (seule différence avec la règle espagnole) ;
   - les pièces prises sont enlevées à la fin du coup, on ne saute jamais deux fois la même ; un pion qui arrive au bout en prenant s’arrête là et devient ضامة ;
   - plus de pièce ou plus de coup : perdu.
   Là où les sources diffèrent : النفخ (o.nf) est au choix, éteint au départ (rasderb : au choix ; El Haj Brahim : toujours ; les autres : absent) ; nulle après 25 coups de chacun sans prise ni pion avancé (El Haj Brahim ; checkersonline et mbenachour : 40), ou trois fois la même position.
   Case i de 0 à 31 : rangée i>>2 (0 en haut), colonne 2*(i&3)+(rangée&1). S.b : 1 pion et 2 ضامة du joueur 0 (en bas, il monte), -1 et -2 du joueur 1. */
const DA_R=(()=>{const L=[];for(let i=0;i<32;i++)for(const [a,b] of [[-1,-1],[-1,1],[1,-1],[1,1]]){const l=[];let r=(i>>2)+a,c=2*(i&3)+(i>>2&1)+b;while(r>=0&&r<8&&c>=0&&c<8){l.push(r*4+(c>>1));r+=a;c+=b}L.push(l)}return L})();
const daRC=i=>[i>>2,2*(i&3)+(i>>2&1)],daMoi=(v,q)=>q?v<0&&v>-9:v>0&&v<9,daBout=(i,q)=>q?i>27:i<4,DA_NUL=50;
/* toutes les prises de q ; sans « tout » : seulement les plus longues. Coup = {f départ, t arrivée, p les cases touchées, c les pièces prises, m les mêmes en bits} */
function daPrises(b,q,tout){const O=[];let max=1;const P=[],C=[];
const met=(f,m)=>{const n=C.length;if(!tout){if(n<max)return;if(n>max){max=n;O.length=0}}O.push({f,t:P[P.length-1],p:P.slice(),c:C.slice(),m})};
const va=(f,s,roi,m)=>{let suite=false;for(let d=roi?0:q*2,e=roi?4:d+2;d<e;d++){const R=DA_R[s*4+d];let k=0;if(roi)while(k<R.length&&!b[R[k]])k++;if(k>=R.length-1)continue;const x=R[k],v=b[x];if(!v||v===9||daMoi(v,q))continue;
for(let l=k+1;l<R.length&&!b[R[l]];l++){suite=true;b[x]=9;P.push(R[l]);C.push(x);const M=m|1<<x;if(!roi&&daBout(R[l],q))met(f,M);else va(f,R[l],roi,M);P.pop();C.pop();b[x]=v;if(!roi)break}}
if(C.length&&(tout||!suite))met(f,m)};
for(let i=0;i<32;i++){const v=b[i];if(v&&daMoi(v,q)){b[i]=0;va(i,i,v===2||v===-2,0);b[i]=v}}return O}
function daPas(b,q){const O=[];for(let i=0;i<32;i++){const v=b[i];if(!v||!daMoi(v,q))continue;const roi=v===2||v===-2;for(let d=roi?0:q*2,e=roi?4:d+2;d<e;d++)for(const t of DA_R[i*4+d]){if(b[t])break;O.push({f:i,t,p:[t],c:[],m:0});if(!roi)break}}return O}
/* les coups permis ; avec النفخ on a le droit de se tromper : tout déplacement, toute prise même incomplète */
const daCoups=(b,q)=>{const L=daPrises(b,q);return L.length?L:daPas(b,q)},daTous=S=>S.o.nf?[...daPrises(S.b,S.q,1),...daPas(S.b,S.q)]:daCoups(S.b,S.q);
const daCle=(b,q)=>b.map(v=>'NnoBb'[v+2]).join('')+q,daNb=(b,q)=>b.reduce((n,v)=>n+(v&&daMoi(v,q)?1:0),0);
/* js : [moi en bas, l’autre en haut] ; d : qui a les blancs et commence */
function daNeuf(js,o,d){const S={j:js,o:Object.assign({nf:0},o),d:d?1:0,b:Array.from({length:32},(_,i)=>i<12?-1:i>19?1:0),ph:'joue',g:-1,n:0,c:0,nf:null,der:null};S.q=S.d;S.h=[daCle(S.b,S.q)];return S}
/* fin de partie, regardée quand c’est à S.q ; s’il peut encore souffler, on attend */
function daFinit(S){const fin=(g,w)=>{S.ph='fin';S.g=g;S.pq=w};if(!daNb(S.b,S.q))return fin(1-S.q,'kolchi');if(!daNb(S.b,1-S.q))return fin(S.q,'kolchi');if(!daCoups(S.b,S.q).length)return S.nf||fin(1-S.q,'ghlaq');if(S.h.filter(k=>k===S.h[S.h.length-1]).length>2)return fin(-1,'3awd');if(S.c>=DA_NUL)fin(-1,'25')}
/* p : les cases touchées. Rend le coup joué {f,t,p,c,j,roi:devenu ضامة} ou null s’il n’est pas permis */
function daJoue(S,f,p){if(S.ph!=='joue')return null;const m=daTous(S).find(m=>m.f===f&&m.p.length===p.length&&m.p.every((x,i)=>x===p[i]));if(!m)return null;const q=S.q,b=S.b,v=b[f],G=S.o.nf?daPrises(b,q):[],roi=(v===1||v===-1)&&daBout(m.t,q);
b[f]=0;m.c.forEach(x=>b[x]=0);b[m.t]=roi?v*2:v;/* pièces qui devaient prendre plus : l’autre peut en souffler une */
S.nf=G.length&&m.c.length<G[0].c.length?[...new Set(G.map(g=>g.f===f?m.t:g.f))]:null;S.q=1-q;S.n++;if(m.c.length||v===1||v===-1){S.c=0;S.h=[]}else S.c++;S.h.push(daCle(b,S.q));S.der=[f,...m.p];daFinit(S);return{f,t:m.t,p:m.p,c:m.c,j:q,roi}}
/* souffler la pièce s, puis on joue son propre coup */
function daSouffle(S,s){if(S.ph!=='joue'||!S.nf||!S.nf.includes(s))return null;S.b[s]=0;S.nf=null;S.c=0;S.h=[daCle(S.b,S.q)];daFinit(S);return{s,j:S.q}}

/* ================= le jeu du téléphone : il regarde plusieurs coups à l’avance, jusqu’au bout des prises =================
   p : profondeur, ms : temps au plus, b : hésitation dans son jugement (centièmes de pion) */
const DA_NIV=[{p:3,b:40},{p:5,b:16},{p:30,ms:1300,b:3}];
const DA_Z=(()=>{let s=0x9e3779b9;const n=()=>{s^=s<<13;s^=s>>>17;s^=s<<5;return s|0},f=()=>Array.from({length:161},n);return[f(),f()]})();
/* qui = ce que vaut la table pour le joueur 0 */
const DA_AV=[0,22,14,9,6,3,1,0];
function daVaut(b){let a=0,h=0,A=0,H=0,s=0,ra=-1,rh=-1;for(let i=0;i<32;i++){const v=b[i];if(!v)continue;const r=i>>2,c=2*(i&3)+(r&1);if(v===1){a++;s+=100+DA_AV[r]+(c>1&&c<6?3:0)+(r===7?9:0)}else if(v===-1){h++;s-=100+DA_AV[7-r]+(c>1&&c<6?3:0)+(r===0?9:0)}else{const k=330+(r===c?18:0)+(r>1&&r<6&&c>1&&c<6?5:0);if(v===2){A++;s+=k;ra=i}else{H++;s-=k;rh=i}}}
const x=a+A,y=h+H;if(x!==y)s+=(x-y)*120/(x+y);
/* une ضامة seule contre deux, ou contre trois en tenant la grande diagonale : presque toujours nulle */
const dg=i=>{const [r,c]=daRC(i);return r===c};if(!h&&H===1&&!a&&(A<3||A===3&&dg(rh))||!a&&A===1&&!h&&(H<3||H===3&&dg(ra)))s/=6;return s}
/* sa façon de jouer (الرحلة, js/99-rihla.js), pour ses pièces à lui : av = avancer, bo = les bords, ce = le centre, ar = garder sa dernière rangée, ro = ses ضامة, ec = échanger, li = pièces qui se tiennent ; aussi p, b, ms (profondeur, hésitation, temps) et sk = prises oubliées sur 100 quand النفخ est allumé */
function daGout(b,q,y){let s=0,n=0;const R=q?-2:2,P=q?-1:1;for(let i=0;i<32;i++){const v=b[i];if(!v)continue;n++;if(v===R)s+=y.ro||0;if(v!==P)continue;const r=i>>2,c=2*(i&3)+(r&1),a=q?r:7-r;s+=(y.av||0)*a;if(c===0||c===7)s+=y.bo||0;if(c>1&&c<6&&r>1&&r<6)s+=y.ce||0;if(!a)s+=y.ar||0;if(y.li)for(let d=q?0:2,e=d+2;d<e;d++){const t=DA_R[i*4+d];if(t.length&&b[t[0]]===P)s+=y.li}}return s+(y.ec||0)*(24-n)}
const DA_TT={n:1<<18};
function daCherche(b0,q0,o){const b=b0.slice(),N=DA_TT.n,Z=DA_Z,T=DA_TT.k?DA_TT:Object.assign(DA_TT,{k:new Int32Array(N),v:new Int32Array(N),d:new Int8Array(N),g:new Uint8Array(N),m:new Int16Array(N)});T.d.fill(-1);
let h=0,k=0,nd=0;const zz=(i,v)=>{const x=i*5+v+2;h^=Z[0][x];k^=Z[1][x]},tour=()=>{h^=Z[0][160];k^=Z[1][160]},H=Array(1024).fill(0),fin=o.ms?Date.now()+o.ms:Infinity,g0=(o.g||0)|0,STOP={},V=[];
const cle=(B,q)=>{let x=0;B.forEach((v,i)=>{if(v)x^=Z[0][i*5+v+2]});return q?x^Z[0][160]:x};(o.h||[]).forEach(s=>V.push(cle([...s.slice(0,32)].map(c=>'NnoBb'.indexOf(c)-2),+s[32])));
b.forEach((v,i)=>{if(v)zz(i,v)});if(q0)tour();
const fais=(m,q)=>{const v=b[m.f],u=[v];zz(m.f,v);b[m.f]=0;for(const x of m.c){u.push(b[x]);zz(x,b[x]);b[x]=0}const w=(v===1||v===-1)&&daBout(m.t,q)?v*2:v;b[m.t]=w;zz(m.t,w);tour();return u},defais=(m,u)=>{b[m.t]=0;for(let i=0;i<m.c.length;i++)b[m.c[i]]=u[i+1];b[m.f]=u[0]};
const juge=q=>{let s=daVaut(b);if(o.y){const x=daGout(b,q0,o.y);s+=q0?-x:x}if(o.b){let x=Math.imul(h^g0,0x5bd1e995);x^=x>>>15;x=Math.imul(x,0x27d4eb2f);x^=x>>>13;s+=((x>>>0)%2001/1000-1)*o.b}return Math.round(q?-s:s)};
const range=(L,x)=>{if(L.length<2)return L;for(const m of L){const i=m.f|m.t<<5;m.s=i===x?1e9:H[i]+(m.c.length?5e5:0)}if(L[0].c.length>1){const vu=new Set();L=L.filter(m=>{const c=m.f+'.'+m.t+'.'+m.m;return!vu.has(c)&&vu.add(c)})}return L.sort((a,b)=>b.s-a.s)};
const va=(q,d,al,be,pl)=>{if(!(++nd&1023)&&Date.now()>fin)throw STOP;if(V.includes(h))return 0;const L0=daPrises(b,q);if(d<=0&&!L0.length||pl>70)return daPas(b,q).length?juge(q):pl-20000;
const L1=L0.length?L0:daPas(b,q);if(!L1.length)return pl-20000;const i=h&N-1;let x=-1;if(T.k[i]===k&&T.d[i]>=0){x=T.m[i];if(T.d[i]>=Math.max(d,0)&&Math.abs(T.v[i])<15000){const v=T.v[i],g=T.g[i];if(g===0||g===1&&v>=be||g===2&&v<=al)return v}}
const L=range(L1,x),a0=al,h0=h,k0=k;let best=-30000,bm=L[0];/* une prise forcée ne coûte pas de profondeur */const e=L0.length?L.length===1?d:d-(d>0):d-1;V.push(h);
for(let j=0;j<L.length;j++){const m=L[j],u=fais(m,q);let v;try{if(j&&d>1){v=-va(1-q,e,-al-1,-al,pl+1);if(v>al&&v<be)v=-va(1-q,e,-be,-al,pl+1)}else v=-va(1-q,e,-be,-al,pl+1)}finally{defais(m,u);h=h0;k=k0}
if(v>best){best=v;bm=m;if(v>al)al=v;if(al>=be){if(!m.c.length)H[m.f|m.t<<5]+=d*d+1;break}}}V.pop();
const y=h0&N-1;T.k[y]=k0;T.d[y]=Math.max(d,0);T.v[y]=best;T.m[y]=bm.f|bm.t<<5;T.g[y]=best>=be?1:best<=a0?2:0;return best};
/* la position de départ est dans l’histoire : elle ne doit pas compter comme une répétition */
let L=daCoups(b,q0),R=null;V.push(h);const h0=h,k0=k;if(!L.length)return{v:-20000,m:null,d:0};if(L.length===1&&!o.v)return{v:0,m:L[0],d:0};
try{for(let d=1;d<=o.p;d++){let al=-30000,bm=null;for(let j=0;j<L.length;j++){const m=L[j],u=fais(m,q0);let v;try{if(j){v=-va(1-q0,d-1,-al-1,-al,1);if(v>al)v=-va(1-q0,d-1,-30000,-al,1)}else v=-va(1-q0,d-1,-30000,30000,1)}finally{defais(m,u);h=h0;k=k0}if(v>al){al=v;bm=m}}R={v:al,m:bm,d,nd};L=[bm,...L.filter(m=>m!==bm)];if(Math.abs(al)>15000)break}}catch(e){if(e!==STOP)throw e}
return R||{v:0,m:L[0],d:0}}
/* le téléphone à son tour : {s: pièce à souffler ou null, m: son coup} ; g : hasard de la partie */
function daIA(S,v,g){const y=(S.j[S.q]||{}).s,o=Object.assign({g,h:S.h.slice(0,-1)},DA_NIV[v]);if(y)Object.assign(o,{y,ms:1300},y.p?{p:y.p}:{},y.b!=null?{b:y.b}:{});let s=null;if(S.nf){let best=-Infinity;for(const x of [null,...S.nf]){const b=S.b.slice();if(x!=null)b[x]=0;const r=daCherche(b,S.q,{p:4,b:0,v:1});if(!daNb(b,1-S.q))r.v=20000;if(r.v>best){best=r.v;s=x}}}
const b=S.b.slice();if(s!=null){b[s]=0;o.h=[]}if(y&&y.sk&&S.o.nf&&s==null&&Math.random()*100<y.sk&&daPrises(b,S.q).length){const L=daPas(b,S.q);if(L.length)return{s,m:L[Math.random()*L.length|0]}}return{s,m:daCherche(b,S.q,o).m}}
/* accepte-t-il la nulle ? il faut peu de pièces et rien à gagner */
const daNulle=(S,j)=>{if(S.b.filter(Boolean).length>8)return false;const r=daCherche(S.b,S.q,{p:7,b:0,v:1});return(S.q===j?r.v:-r.v)<=45};
/* le même fichier sert de travailleur : l’écran reste fluide pendant qu’il réfléchit */
if(typeof document==='undefined'&&typeof WorkerGlobalScope!=='undefined')onmessage=e=>postMessage({id:e.data.id,r:daIA(e.data.S,e.data.v,e.data.g)});
