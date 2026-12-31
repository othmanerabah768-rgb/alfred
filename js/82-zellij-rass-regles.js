/* رصّ الزليج : les règles du second jeu de الزليج, sans écran (js/83 le montre). Un tapis de 8 × 8, trois pièces à poser où l’on veut, sans les tourner, sans chrono ; une rangée ou une colonne pleine s’efface.
   Mode de jeu connu (« Block Blast » et ses cousins) ; carreaux, étapes, points et noms à nous. Aucun barème officiel n’est publié : le nôtre est RB_LI, écrit dans les règles montrées au joueur.
   Nouveautés, une par monde (RB_NV), puis mélangées : S.rg. Tout ce que le tapis fait seul arrive après la troisième pièce, avant le tirage : la promesse ci-dessous tient toujours.
   Tapis : b[64] couleur 1..7 ou 0, 8 trou, 9 porte (s’ouvre après S.po lignes sur S.pt = [case, couleur, bijou]), 10 le grand adversaire (S.bo) ; e[64] : 1..3 bijou, 7 plante, 8 clé, 9 carreau cloué (il faut l’effacer deux fois), 11..13 bijou enfermé tant qu’il reste une clé, 20 + n bombe ; sl[64] sol à arroser ; S.ta rangées qui avancent ; m[2].h pièce cachée ; S.mx pièces comptées. Pièces : m = 3 × {f forme, c couleur, k case du bijou ou -1, j bijou} ou null une fois posée.
   Les trois pièces sont toujours tirées de façon qu’un ordre au moins les fasse entrer toutes (rbTient) : perdre vient du choix, pas du tirage.
   Étapes : RB_N, faites de leur numéro ; RB_PAR (pièces d’un bon joueur, pour les étoiles) est écrit par « node tools/zellij-rass.mjs », qui joue chaque étape. À relancer après tout changement ici. */
const RB_L=8,RB_T=64,RB_N=300,RB_PM=25,RB_VIE=3,RB_VIDE=300;
/* H trous, F sol, C clous, I pièce cachée, N pièces comptées, G les carreaux tombent, V rangées qui avancent, P porte, L plante, X bombes, K clés ; puis le grand adversaire de la dernière étape et son attaque */
const RB_NV=[['','الجواهر','بوطوب','b'],['H','الحفاري','بوحفرة','b'],['F','الما فالأرض','الجعرانة الكبيرة','s'],['C','المسامر','بومسمار','c'],['I','القطعة المخبية','الساحر','s'],['N','القطع المحسوبين','حارس الصومعة','c'],['G','الزليج كيطيح','بوخار','s'],['V','السطر اللي كيمشي','الحمّال','v'],['P','الباب المسدود','البواب','b'],['L','النبتة','الغولة الخضرا','l'],['X','القنبلة','المدفعي','x'],['K','الكنز','مول القصر','*']];
const rbGr=n=>n>0&&(n-1)%RB_PM===RB_PM-1,rbA=(S,c)=>!!S.rg&&S.rg.includes(c);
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
function rbMet(M,f,x,y,cl,gr){const m=RB_B[f],R=M.slice();for(let i=0;i<m.length;i++)R[y+i]|=m[i]<<x;let c=255,r=0,n=0;for(let i=0;i<8;i++){c&=R[i];if(R[i]===255){r|=1<<i;n++}}for(let i=0;i<8;i++)n+=c>>i&1;if(n)for(let i=0;i<8;i++){const g=(r>>i&1?255:c)&~(cl?cl[i]:0);R[i]&=~g}
/* carreaux qui tombent (jamais avec des cases fixes) : colonne par colonne, puis de nouvelles lignes peut-être */
if(n&&gr){let H=0;for(let x=0;x<8;x++){let y=7;for(let i=7;i>=0;i--)if(R[i]>>x&1){R[i]&=~(1<<x);R[y--]|=1<<x}}for(let q=0;q<8;q++){let c=255,z=0;for(let i=0;i<8;i++){c&=R[i];if(R[i]===255)z|=1<<i}if(!c&&!z)break;for(let i=0;i<8;i++)R[i]&=~(z>>i&1?255:c);for(let x=0;x<8;x++){let y=7;for(let i=7;i>=0;i--)if(R[i]>>x&1){R[i]&=~(1<<x);R[y--]|=1<<x}}H++}n+=H}
return{M:R,n,r,c}}
const rbLibre=(M,f)=>{for(let y=0;y<8;y++)for(let x=0;x<8;x++)if(rbOu(M,f,x,y))return true;return false};
/* un ordre au moins fait entrer toutes ces formes ? (recherche bornée : au bout, non) */
function rbTient(M,L,cl,gr,der){/* der : la dernière pièce est cachée, elle se pose en dernier */let n=0;const va=(M,L)=>{if(!L.length)return true;for(let i=0;i<L.length;i++){if(L.indexOf(L[i])<i||der&&L.length>1&&i===L.length-1)continue;const s=L.filter((_,j)=>j!==i);for(let y=0;y<8;y++)for(let x=0;x<8;x++){if(!rbOu(M,L[i],x,y))continue;if(++n>1500)return false;if(va(rbMet(M,L[i],x,y,cl,gr).M,s))return true}}return false};return va(M,L)}
const rbClous=S=>{const c=Array(8).fill(0),k=S.e.includes(8);S.e.forEach((e,i)=>{if(e===9||S.b[i]>7||k&&e>10&&e<14)c[i>>3]|=1<<(i&7)});return c};
/* dureté 0..1 : par l’étape, ou par les points dans le jeu sans fin */
const rbDur=S=>S.n?Math.min(.9,.1+S.n/RB_N*.8):Math.min(1,.15+S.pts/6000);
function rbTire(S){const M=rbMas(S.b),cl=rbClous(S);let L;for(let e=0;;e++){const d=Math.max(0,rbDur(S)-e*.08),P=RB_F.map((F,i)=>e>14&&F.C.length>3?0:F.f*(1-d)+F.d*d),T=P.reduce((a,b)=>a+b);L=[0,1,2].map(()=>{let r=rbHas(S.s)*T,i=0;while(i<P.length-1&&(r-=P[i])>=0)i++;return i});if(rbTient(M,L,cl,rbA(S,'G'),rbA(S,'I')))break;if(e>24){L=[0,0,0];break}}
const B=S.but.j?[1,2,3].filter(j=>rbReste(S,j)>0):[];S.m=L.map(f=>{const m={f,c:rbCoul(f),k:-1,j:0};if(B.length&&rbHas(S.s)<.45){m.k=Math.floor(rbHas(S.s)*RB_F[f].C.length);m.j=B[Math.floor(rbHas(S.s)*B.length)]}return m});if(rbA(S,'I'))S.m[2].h=1}
/* bijoux encore à prendre */
const rbReste=(S,j)=>Math.max(0,(S.but.j?S.but.j[j-1]:0)-S.pr[j-1]);
/* ---- étapes ---- */
/* ce que le monde ajoute au tapis de base ; tiré après lui */
function rbNouv(V,n,h){const mo=V.mo,k=(n-1)%RB_PM,u=k/24,W=RB_NV[mo],{b,e}=V,gr=rbGr(n),R=m=>Math.floor(h()*m);let rg=gr?(W[0]==='I'?'I':''):W[0]==='C'?'':W[0];
if(!gr&&mo>5&&W[0]!=='G'&&k%2){const L=[...'HFVLX'].filter(c=>c!==W[0]&&RB_NV.findIndex(w=>w[0]===c)<mo&&!(W[0]==='P'&&c==='H'));rg+=L[R(L.length)]||''}V.rg=rg;if(!rg&&!gr)return V;
const pleines=f=>b.map((_,i)=>i).filter(i=>b[i]&&b[i]<8&&!e[i]&&(!f||f(i))),prend=(m,L)=>{const o=[];while(o.length<m&&L.length)o.push(L.splice(R(L.length),1)[0]);return o},coin=i=>[i,(i&56)+7-(i&7)],oter=i=>{b[i]=0;e[i]=0};
if(gr){const y=2+R(3),x=2+R(3),i=y*8+x;b.forEach((_,j)=>{e[j]=0;if(h()<.45)b[j]=0});[i,i+1,i+8,i+9].forEach(j=>b[j]=10);const pv=6+Math.round(mo*.5);V.bo={i,pv,mx:pv,a:W[3],t:2};V.but={g:1}}
if(rg.includes('G'))e.forEach((v,i)=>{if(v===9)e[i]=0});
if(rg.includes('H')){const m=rg[0]==='H'?2+R(3)+Math.round(u):2;for(let q=0,z=0;q<m&&z<60;z++){const L=coin(R(64));if(L.some(i=>b[i]>7||e[i]))continue;const T=b.map(v=>v>7);L.forEach(i=>T[i]=true);if([...Array(8).keys()].some(a=>[...Array(8).keys()].filter(c=>T[a*8+c]).length>3||[...Array(8).keys()].filter(c=>T[c*8+a]).length>3))continue;L.forEach(i=>b[i]=8);q++}}
if(rg.includes('P')){const cx=R(2)*5,cy=R(2)*5,h3=3;V.pt=[];const J=[1,2,3].filter(j=>V.but.j&&V.but.j[j-1]);for(let y=0;y<h3;y++)for(let x=0;x<3;x++){const i=(cy+y)*8+cx+x;oter(i);b[i]=9;if(h()<.4)V.pt.push([i,1+R(7),J.length&&h()<.8?J[R(J.length)]:0])}V.po=4+R(3)+Math.round(u*2);
/* un bijou effacé avec le coin peut revenir sur les pièces : rien d’autre à compter */}
if(rg.includes('V')){V.ta=[];const L=[0,1,2,3,4,5,6,7].filter(y=>!b.slice(y*8,y*8+8).some(v=>v>7));prend(rg[0]==='V'?2+R(2):1,L).forEach(y=>V.ta.push([y,R(2)?1:-1]))}
if(rg.includes('F')){const seul=rg[0]==='F'&&k%3===0;if(seul){e.forEach((v,i)=>{if(v&&v<4)e[i]=0});V.but={f:1}}else V.but.f=1;V.sl=Array(64).fill(0);const m=seul?16+R(10):8+R(5),d=R(3);for(let q=0,z=0;q<m&&z<200;z++){const i=R(64),L=d===0?[i]:d===1?coin(i):[i,63-i];L.forEach(j=>{if(b[j]<8&&!V.sl[j]){V.sl[j]=1;q++}})}}
if(rg.includes('L')){const m=rg[0]==='L'?2+R(2):1;if(rg[0]==='L'&&k%2===0){e.forEach((v,i)=>{if(v&&v<4)e[i]=0});V.but={l:1}}prend(rg[0]==='L'&&V.but.l?m+2:m,pleines()).forEach(i=>{e[i]=7})}
if(rg.includes('X'))prend(rg[0]==='X'?2+R(3):1,pleines()).forEach(i=>e[i]=20+3+R(3));
if(rg.includes('K')){const G=e.map((v,i)=>i).filter(i=>e[i]>0&&e[i]<4);prend(Math.max(2,Math.ceil(G.length*.6)),G).slice(0,6).forEach(i=>e[i]+=10);prend(2+R(2),pleines()).forEach(i=>e[i]=8);if(!e.includes(8))e.forEach((v,i)=>{if(v>10&&v<14)e[i]-=10})}
/* jamais une ligne pleine au départ */
for(let a=0;a<8;a++)for(const f of[c=>a*8+c,c=>c*8+a]){const L=[...Array(8).keys()].map(f);if(L.every(i=>b[i])){const S=L.filter(i=>b[i]<8&&!e[i]),T=S.length?S:L.filter(i=>b[i]<8);oter(T[R(T.length)])}}
if(V.but.l&&!e.includes(7)){const L=b.map((_,i)=>i).filter(i=>b[i]&&b[i]<8);e[L[R(L.length)]]=7}return V}
/* un motif à symétrie, comme un vrai zellij, jamais une ligne pleine */
function rbNiv(n){const s={g:Math.imul(n,0x9E3779B1)^0x51ab37},h=()=>rbHas(s),mo=Math.floor((n-1)/RB_PM),k=(n-1)%RB_PM,b=Array(RB_T).fill(0),e=Array(RB_T).fill(0),sy=Math.floor(h()*4),vise=Math.round(10+n/RB_N*14+h()*8);
const orbite=(x,y)=>{const O=sy===0?[[x,y],[7-x,y]]:sy===1?[[x,y],[7-x,7-y]]:sy===2?[[x,y],[7-x,y],[x,7-y],[7-x,7-y]]:[[x,y],[7-y,x],[7-x,7-y],[y,7-x]];return[...new Set(O.map(([a,b])=>b*8+a))]};
let q=0;for(let t=0;t<200&&q<vise;t++){const O=orbite(Math.floor(h()*8),Math.floor(h()*8)),c=1+Math.floor(h()*7);if(O.some(i=>b[i]))continue;O.forEach(i=>b[i]=c);const M=rbMas(b);let col=0;for(let x=0;x<8;x++)if(M.filter(r=>r>>x&1).length>6)col=1;if(col||M.some(r=>{let z=0;for(;r;r&=r-1)z++;return z>6})){O.forEach(i=>b[i]=0);continue}q+=O.length}
const P=[];b.forEach((c,i)=>c&&P.push(i));const prend=()=>P.splice(Math.floor(h()*P.length),1)[0];
if(k%5===4){/* points */return rbNouv({b,e,but:{p:Math.round((150+n*2.2)/10)*10},mo},n,h)}
const nb=1+(n>8&&h()<.6?1:0)+(n>40&&h()<.4?1:0),J=[1,2,3].sort((x,y)=>x-y);while(J.length>nb)J.splice(Math.floor(h()*J.length),1);const tot=Math.round(5+n*.055+h()*4),j=[0,0,0];for(let i=0;i<tot;i++)j[J[i%nb]-1]++;
const sur=Math.min(P.length-2,Math.round(tot*.6));for(let i=0;i<sur;i++)e[prend()]=J[i%nb];
/* carreaux cloués à partir du quatrième monde */
if(mo>2&&k%3!==1){const c=Math.min(P.length,2+Math.floor((mo-3)/2)+Math.floor(h()*3));for(let i=0;i<c;i++)e[prend()]=9}
return rbNouv({b,e,but:{j},mo},n,h)}
/* n = 0 : sans fin ; g : graine du tirage */
function rbPartie(n,g){const V=n?rbNiv(n):{b:Array(RB_T).fill(0),e:Array(RB_T).fill(0),but:{},mo:0},S={v:1,n,mo:V.mo,b:V.b,e:V.e,but:V.but,pr:[0,0,0],m:null,s:{g:g|0},pts:0,np:0,li:0,co:0,sec:0,mc:0,ph:'joue'};for(const c of['rg','sl','ta','bo','po','pt'])if(V[c]!=null&&V[c]!=='')S[c]=JSON.parse(JSON.stringify(V[c]));if(rbA(S,'N'))S.mx=rbMax(n);rbTire(S);return S}
const rbMax=n=>{const p=RB_PAR[n-1]||30;return Math.max(p+6,Math.ceil(p*1.5))};
const rbCache=(S,i)=>!!S.m[i]&&!!S.m[i].h&&S.m.some((m,j)=>m&&j!==i);
const rbPeut=(S,i,x,y)=>S.ph==='joue'&&!!S.m[i]&&!rbCache(S,i)&&rbOu(rbMas(S.b),S.m[i].f,x,y);
/* ce qu’une pose effacerait : numéros des rangées, puis 8 + colonnes */
function rbLignes(S,i,x,y){const M=rbMas(S.b),m=RB_B[S.m[i].f],L=[];for(let k=0;k<m.length;k++)M[y+k]|=m[k]<<x;for(let k=0;k<8;k++)if(M[k]===255)L.push(k);for(let k=0;k<8;k++)if(M.every(r=>r>>k&1))L.push(8+k);return L}
const rbPleines=S=>{const L=[];for(let k=0;k<8;k++){let r=1,c=1;for(let i=0;i<8;i++){if(!S.b[k*8+i])r=0;if(!S.b[i*8+k])c=0}if(r)L.push(k);if(c)L.push(8+k)}return L};
/* efface ces lignes et fait tout ce qui en découle ; recommence si la chute ou la porte en remplit d’autres */
function rbVide(S,L,ev){for(let t=0;L.length&&t<9;t++){const Z=new Set(),clef=S.e.includes(8);L.forEach(l=>{for(let k=0;k<8;k++)Z.add(l<8?l*8+k:k*8+l-8)});
if(S.bo&&S.bo.pv>0){const X=S.bo.i&7,Y=S.bo.i>>3,d=L.filter(l=>l<8?l===Y||l===Y+1:l-8===X||l-8===X+1).length;if(d){S.bo.pv=Math.max(0,S.bo.pv-d);ev.bo=(ev.bo||0)+d;if(!S.bo.pv)S.b.forEach((v,q)=>{if(v===10)S.b[q]=0})}}
Z.forEach(q=>{if(S.sl&&S.sl[q]){S.sl[q]=0;(ev.f=ev.f||[]).push(q)}if(!S.b[q]||S.b[q]>7)return;const e=S.e[q];if(e===9){S.e[q]=0;ev.cl.push(q);return}if(e>10&&e<14&&clef)return;if(e>0&&e<4){if(rbReste(S,e)>0)ev.j.push([q,e]);S.pr[e-1]++}if(e===8)ev.cle=1;if(e===7)S.vc=1;ev.x.push([q,S.b[q]]);S.b[q]=0;S.e[q]=0});
if(clef&&!S.e.includes(8)){S.e.forEach((e,q)=>{if(e>10&&e<14)S.e[q]=e-10});ev.tresor=1}
if(S.po>0&&(S.po-=L.length)<=0){S.po=0;S.b.forEach((v,q)=>{if(v===9)S.b[q]=0});S.pt.forEach(([q,c,j])=>{S.b[q]=c;S.e[q]=j});ev.porte=1}
if(rbA(S,'G')){const D=ev.ch=ev.ch||{};for(let x=0;x<8;x++){let y=7;for(let i=7;i>=0;i--){const q=i*8+x;if(!S.b[q])continue;const z=y--*8+x;if(z===q)continue;S.b[z]=S.b[q];S.e[z]=S.e[q];S.b[q]=S.e[q]=0;D[z]=[0,(q>>3)-(z>>3)+(D[q]?D[q][1]:0)];delete D[q]}}}
if(t){ev.pt+=RB_LI(L.length)*Math.max(1,S.co);S.li+=L.length;ev.l=ev.l.concat(L)}L=rbPleines(S)}}
/* ce que le tapis fait seul, les trois pièces posées */
function rbTour(S,ev){const R=m=>Math.floor(rbHas(S.s)*m),vides=()=>S.b.map((_,i)=>i).filter(i=>!S.b[i]),nus=()=>S.b.map((_,i)=>i).filter(i=>S.b[i]&&S.b[i]<8&&!S.e[i]),T=ev.to=[],prend=(m,L)=>{const o=[];while(o.length<m&&L.length)o.push(L.splice(R(L.length),1)[0]);return o},
vois=i=>[i&7?i-1:-1,(i&7)<7?i+1:-1,i-8,i+8<64?i+8:-1].filter(j=>j>=0),avance=(y,d)=>{const b=S.b.slice(y*8,y*8+8),e=S.e.slice(y*8,y*8+8);if(b.some(v=>v>7))return;ev.ch=ev.ch||{};for(let x=0;x<8;x++){const z=(x+d+8)%8;S.b[y*8+z]=b[x];S.e[y*8+z]=e[x];if(b[x]&&Math.abs(z-x)===1)ev.ch[y*8+z]=[-d,0]}T.push(['v',y])};
if(rbA(S,'L')||S.bo&&S.bo.a==='l'){if(!S.vc){const O=[];S.e.forEach((v,i)=>{if(v===7&&S.b[i])vois(i).forEach(j=>{if(!S.b[j])O.push(j)})});const L=vides();if(O.length&&L.length>14){const i=O[R(O.length)];S.b[i]=4;S.e[i]=7;T.push(['l',i])}}S.vc=0}
if(S.ta)S.ta.forEach(([y,d])=>avance(y,d));
for(let i=0;i<64;i++)if(S.e[i]>20&&--S.e[i]===20){/* la bombe éclate : des gravats autour, et elle reste clouée */S.e[i]=9;const L=[],y=i>>3,x=i&7;for(let a=-1;a<2;a++)for(let c=-1;c<2;c++){const p=(y+a)*8+x+c;if(y+a>=0&&y+a<8&&x+c>=0&&x+c<8&&!S.b[p])L.push(p)}prend(3,L).forEach(p=>S.b[p]=7);T.push(['x',i])}
if(S.bo&&S.bo.pv>0&&--S.bo.t<=0){S.bo.t=S.bo.pv*2<=S.bo.mx?1:2;let a=S.bo.a;if(a==='*')a='bcsvxl'[R(6)];const n=vides().length;
if(a==='b'&&n>22)prend(2,vides()).forEach(i=>{S.b[i]=1+R(7);T.push(['b',i])});else if(a==='c')prend(2,nus()).forEach(i=>{S.e[i]=9;T.push(['c',i])});else if(a==='x')prend(1,nus()).forEach(i=>{S.e[i]=23;T.push(['b',i])});else if(a==='l'&&!S.e.includes(7))prend(2,nus()).forEach(i=>{S.e[i]=7;T.push(['b',i])});else if(a==='v')prend(2,[0,1,2,3,4,5,6,7]).forEach(y=>avance(y,R(2)?1:-1));
else if(a==='s'){const V=[0,1,8,9],O=[];for(let i=0;i<55;i++)if((i&7)<7&&V.every(d=>{const q=i+d;return !S.b[q]||S.b[q]===10})&&i!==S.bo.i)O.push(i);if(O.length){V.forEach(d=>S.b[S.bo.i+d]=0);S.bo.i=O[R(O.length)];V.forEach(d=>S.b[S.bo.i+d]=10);T.push(['s',S.bo.i])}}
if(T.length)ev.att=a}
const L=rbPleines(S);if(L.length){ev.l=ev.l.concat(L);ev.pt+=RB_LI(L.length);S.pts+=RB_LI(L.length);S.li+=L.length;const p=ev.pt;rbVide(S,L,ev);S.pts+=ev.pt-p}}
/* pose la pièce i en x, y (son coin haut gauche). Rend ce qui s’est passé, ou null si la place est prise */
function rbPose(S,i,x,y){if(!rbPeut(S,i,x,y))return null;const p=S.m[i],F=RB_F[p.f],L=rbLignes(S,i,x,y),C=F.C.map(([a,b],k)=>{const q=(y+b)*8+x+a;S.b[q]=p.c;S.e[q]=k===p.k?p.j:0;return q}),ev={c:C,l:L,x:[],j:[],cl:[],pt:F.C.length,co:0,vid:0};S.m[i]=null;S.np++;
if(L.length){rbVide(S,L,ev);
S.co++;S.sec=0;S.mc=Math.max(S.mc,S.co);S.li+=L.length;ev.co=S.co;ev.pt+=RB_LI(L.length)*S.co;if(!S.b.some(k=>k&&k<8)){ev.vid=1;ev.pt+=RB_VIDE}}
else if(S.co&&++S.sec>=RB_VIE){S.co=0;S.sec=0;ev.perd=1}
S.pts+=ev.pt;if(rbGagne(S)){S.ph='gagne';return ev}
if(S.m.every(m=>!m)){if(S.rg||S.bo){rbTour(S,ev);if(rbGagne(S)){S.ph='gagne';return ev}}rbTire(S);ev.neuf=1}
if(S.mx&&S.np>=S.mx){S.ph='perdu';ev.fini=1;return ev}
const M=rbMas(S.b);if(!S.m.some((m,i)=>m&&!rbCache(S,i)&&rbLibre(M,m.f)))S.ph='perdu';return ev}
const rbSol=S=>S.sl?S.sl.filter(Boolean).length:0,rbPlante=S=>S.e.filter((v,i)=>v===7&&S.b[i]).length;
const rbGagne=S=>S.n>0&&(!S.but.p||S.pts>=S.but.p)&&[1,2,3].every(j=>!rbReste(S,j))&&!(S.but.f&&rbSol(S))&&!(S.but.l&&rbPlante(S))&&!(S.but.g&&S.bo.pv>0);
const rbEtoiles=S=>{const p=RB_PAR[S.n-1]||30;return S.np<=Math.ceil(p*1.15)?3:S.np<=Math.ceil(p*1.6)?2:1};
/*PAR*/const RB_PAR=[14,9,16,11,13,8,12,12,15,14,14,20,15,15,15,13,16,14,14,11,17,11,13,12,20,20,11,15,13,13,17,14,14,18,15,16,21,20,18,13,17,15,19,15,15,18,17,17,16,32,37,38,29,34,35,30,31,33,34,39,23,39,25,38,51,37,26,29,34,39,31,32,28,23,30,24,15,23,23,19,22,23,24,24,15,23,14,22,17,20,27,22,18,12,23,18,20,23,20,39,23,21,25,15,18,19,19,21,21,18,21,22,16,26,19,27,27,21,21,18,25,20,21,23,32,17,26,23,26,21,17,21,24,20,20,20,17,20,24,22,20,24,18,21,21,23,23,23,20,41,18,14,16,18,25,18,19,15,14,21,20,17,15,18,24,21,21,22,20,27,18,17,23,17,36,23,30,19,23,31,50,21,30,33,24,24,42,21,31,20,24,25,41,22,26,20,33,28,25,41,29,35,25,19,24,21,24,32,21,33,25,20,33,29,22,26,20,42,25,34,31,20,26,27,49,20,37,27,32,20,30,18,30,13,36,31,30,51,31,23,32,12,26,21,28,26,26,20,29,51,28,29,29,26,27,31,29,35,30,25,27,38,33,29,30,25,29,29,26,27,29,26,23,43,48,34,29,34,35,32,30,30,26,39,53,31,29,41,30,31,36,34,34,46,47,36,34,37,32,65];/*FIN*/
/* un joueur simulé, pour les essais : bon, sans être parfait. Rend [pièce, x, y] */
function rbRobot(S,h){const cl=rbClous(S),grv=rbA(S,'G'),PO=S.b.map((b,i)=>(S.sl&&S.sl[i]?4:0)+(b===10?5:0)+(S.e[i]===8?14:S.e[i]===7?(S.but.l?12:6):S.e[i]>20?9:0)),Pl=Array.from({length:16},(_,l)=>PO.reduce((a,v,i)=>a+((l<8?i>>3===l:(i&7)===l-8)?v:0),0)),ligne=o=>{if(!o.n)return 0;let v=0;for(let i=0;i<8;i++){if(o.r>>i&1)v+=Pl[i];if(o.c>>i&1)v+=Pl[8+i]}return v+(S.po>0?o.n*5:0)},V=(M,n)=>{let v=0,pl=0;for(let y=0;y<8;y++)for(let x=0;x<8;x++){const c=M[y]>>x&1;pl+=c;if(x&&c!==(M[y]>>x-1&1))v--;if(y&&c!==(M[y-1]>>x&1))v--;if(!c){const g=!x||M[y]>>x-1&1,d=x>6||M[y]>>x+1&1,u=!y||M[y-1]>>x&1,b=y>6||M[y+1]>>x&1;if(g&&d&&u&&b)v-=6}}let tr=0;for(let y=0;y<6;y++)for(let x=0;x<6;x++)if(!(M[y]>>x&7||M[y+1]>>x&7||M[y+2]>>x&7))tr=1;return v*1.1-pl*1.4+(tr?8:0)};
/* cases qui comptent : bijoux et clous */
const vaut=(M0,M1)=>{let v=0;S.e.forEach((e,i)=>{if(e&&!(M1[i>>3]>>(i&7)&1))v+=e===9?0:e&&rbReste(S,e)?9:0});return v};
let F=[{M:rbMas(S.b),L:S.m.map((m,i)=>m?i:-1).filter(i=>i>=0),v:0,p:null}],best=null;while(F.length){const N=[];for(const o of F)for(const i of o.L)if(!(S.m[i].h&&o.L.length>1))for(let y=0;y<8;y++)for(let x=0;x<8;x++)if(rbOu(o.M,S.m[i].f,x,y)){const r=rbMet(o.M,S.m[i].f,x,y,cl,grv),g=o.v+ligne(r)+(S.but.p?RB_LI(r.n)*.35:r.n*4);N.push({M:r.M,L:o.L.filter(k=>k!==i),v:g,t:g+V(r.M)+vaut(0,r.M),p:o.p||[i,x,y]})}if(!N.length)break;N.sort((a,b)=>b.t-a.t);F=N.slice(0,10);best=F[0];if(!F[0].L.length)break}
return best?best.p:null}
