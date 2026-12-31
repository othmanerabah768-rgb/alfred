/* رحلة بطل العالم : préparer et juger une partie, sans écran. Données : js/99-batal-donnees.js ; écrans : js/99-batal.js ; mesures : tools/batal.cjs.
   Deux nombres à ne pas confondre : c = la cote de l’adversaire **dans la رحلة** (760 au début, 2840 à la fin), qui fait monter celle d’Othman ; btForce = la force donnée au moteur, qui part de SON niveau (X.gr au départ, puis réglé pendant les premiers matchs) et monte doucement. La cote de la رحلة ne touche jamais X.gr.
   Dans le coffre, PV.d.rb = {v niveau de départ, nv matchs de réglage, R cote, mx plus haute, n matchs, wn gagnés, h:[[jour,R]], w:{adversaire:1 gagné | 2 gagné à pleine force}, f:{adversaire:défaites de suite}, m:{adversaire:force enlevée}, q:{adversaire:matchs joués, pour alterner les couleurs}, b:{pays:[ses victoires, celles du chef]}, c:{pays:jour de la coupe}, s:{pays:1 moment trouvé}, bw:[adversaire, cote] plus belle victoire, tc minutes, df difficulté, tr tournoi en cours}.
   La partie en cours est dans localStorage (alf-rb) : une seule à la fois, l’abandonner la perd. Clés = codes des pays et des adversaires, jamais des numéros : on peut corriger les listes sans perdre son chemin. */
const BT_K=40,BT_NEUF=20,BT_SOUS=140,BT_R0=800,BT_CL='alf-rb',BT_PLEIN=2700;
const btP=k=>BT_P.findIndex(p=>p.k===k),BT_OU={};BT_P.forEach((p,i)=>p.L.forEach((id,j)=>BT_OU[id]=[i,j]));
const btInv=id=>!!BT_I[id],btNom=id=>(BT_I[id]||BT_A[id])[0],btS=id=>btInv(id)?BT_I[id][3]:BT_A[id][4],btChef=i=>BT_P[i].L[BT_P[i].L.length-1],btEstChef=id=>btChef(BT_OU[id][0])===id;
/* sa cote dans la رحلة : elle monte d’un adversaire à l’autre jusqu’au chef, qui dépasse de BT_SOUS la cote qu’il demande */
const btCote=id=>{const [i,j]=BT_OU[id],a=i?BT_P[i-1].g+BT_SOUS-20:760,b=BT_P[i].g+BT_SOUS;return Math.round((a+(b-a)*j/(BT_P[i].L.length-1))/5)*5};
const btPlancher=i=>i?BT_P[i-1].g-60:700;
function btEt(){const D=PV.d;let G=D.rb;if(!G||!G.R){G=D.rb={v:Math.max(500,Math.min(2200,cxTr().gr)),nv:0,R:BT_R0,mx:BT_R0,n:0,wn:0,h:[[cxDay(),BT_R0]],tc:0,df:0}}for(const k of ['w','f','m','q','b','c','s'])G[k]=G[k]||{};return G}
/* pays ouvert : le précédent a perdu son chef */
const btOuv=(G,i)=>i===0||!!G.w[btChef(i-1)];
const btIci=G=>{const i=BT_P.findIndex((p,i)=>!G.w[btChef(i)]);return i<0?BT_P.length-1:i};
/* le plancher du pays ; tous battus sauf le chef : jamais à plus de 80 points de lui */
const btBas=G=>{const i=btIci(G);return btReste(G,i).length?btPlancher(i):Math.max(btPlancher(i),BT_P[i].g-80)};
const btReste=(G,i)=>BT_P[i].L.slice(0,-1).filter(id=>!G.w[id]);
const btSuiv=(G,i)=>{const r=btReste(G,i);return r.length?r[0]:G.w[btChef(i)]?null:btChef(i)};
/* un adversaire s’ouvre quand celui d’avant est battu ; le chef demande tous les autres et la cote (sauf si son duel a commencé) */
function btPeut(G,id){const [i,j]=BT_OU[id];if(!btOuv(G,i))return 'pays';if(G.w[id])return '';if(btEstChef(id)){if(btReste(G,i).length)return 'avant';return G.R>=BT_P[i].g||G.b[BT_P[i].k]?'':'cote'}return !j||G.w[BT_P[i].L[j-1]]?'':'avant'}
const btGagne=id=>id===btChef(BT_P.length-1)?3:2;
/* force du moteur : écart avec son niveau, selon la cote de l’adversaire ; mesuré par tools/batal.cjs */
const BT_E=[[760,-170],[1060,-90],[1500,-30],[2100,15],[2760,50]];
const btEcart=c=>{let k=1;while(k<BT_E.length-1&&c>BT_E[k][0])k++;const [a,x]=BT_E[k-1],[b,y]=BT_E[k];return x+(y-x)*Math.max(0,Math.min(1,(c-a)/(b-a)))};
const btForce=(G,id,plein)=>plein?BT_PLEIN:Math.round(Math.max(450,Math.min(2600,G.v+btEcart(btCote(id))+(G.df||0)-(G.m[id]||0))));
/* ce qui se voit, et ce qui compte dans la cote : un adversaire affaibli vaut moins */
const btVue=(G,id,plein)=>plein?BT_PLEIN:btCote(id)+(G.df||0)-(G.m[id]||0);
const btCouleur=(G,id)=>((G.q[id]||0)+BT_OU[id][1]+BT_OU[id][0])%2?-1:1;
const btAttendu=(R,c)=>1/(1+Math.pow(10,(c-R)/400));
const btGain=(R,c,s)=>Math.round(BT_K*(s-btAttendu(R,c)));
const BT_T=[[0,'هاوي'],[1200,'لاعب نادي'],[1600,'لاعب قوي'],[2000,'خبير'],[2200,'أستاذ مرشح'],[2300,'أستاذ فيدرالي'],[2400,'أستاذ دولي'],[2500,'أستاذ كبير']];
/* le titre suit la plus haute cote : comme en vrai, il ne se perd pas */
const btTitre=G=>G.w[btChef(BT_P.length-1)]?'بطل العالم':BT_T.filter(t=>G.mx>=t[0]).pop()[1];
const btRang=G=>1+Object.keys(BT_A).filter(id=>btCote(id)>G.R).length;
/* ---- la partie ---- */
function btNeuve(G,id,o){o=o||{};return{id,k:pvId(),me:o.me||btCouleur(G,id),mv:[],el:btForce(G,id,o.plein),c:btVue(G,id,o.plein),plein:o.plein?1:0,tr:o.tr?1:0,za:o.za?1:0,tc:G.tc||0,ck:G.tc?[G.tc*6e4,G.tc*6e4]:null}}
const btHist=S=>{const h=[cxNew()];S.mv.forEach(m=>h.push(cxMake(h[h.length-1],m)));return h};
/* '' tant que rien n’est fini ; sinon [w|l|d, raison] */
function btJuge(S,h){const s=h[h.length-1];if(S.ab)return ['l','ab'];if(S.nul)return ['d','nul'];if(S.ck&&S.ck[0]<=0)return [btSeul(s,-S.me)?'d':'l','temps'];if(S.ck&&S.ck[1]<=0)return [btSeul(s,S.me)?'d':'w','temps'];
const r=cxStatus(s,cxLegal(s))||(cxRep3(h)?'rep':'');return !r?'':r==='mate'?[s.t===S.me?'l':'w',r]:['d',r]}
/* t n’a plus de quoi mater */
const btSeul=(s,t)=>{const P=s.b.filter(p=>p*t>0&&Math.abs(p)!==6).map(Math.abs);return !P.length||P.length===1&&(P[0]===2||P[0]===3)};
/* un adversaire battu pour la première fois, ou un match « زايد » gagné, rapporte BT_NEUF points de plus : sans eux, gagner un match sur deux ne ferait jamais monter la cote, et chaque chef demanderait des dizaines de matchs (tools/batal.cjs voyage).
   Le résultat dans le coffre ; une partie ne compte qu’une fois (G.der) */
function btFini(G,S,r){if(G.der===S.k)return null;G.der=S.k;const id=S.id,[i]=BT_OU[id],p=BT_P[i],chef=btEstChef(id),o={r,R0:G.R,t0:btTitre(G)},s=r==='w'?1:r==='d'?.5:0;
G.n++;if(r==='w')G.wn++;G.q[id]=(G.q[id]||0)+1;G.R=Math.max(btBas(G),Math.min(3000,G.R+btGain(G.R,S.c,s)+(o.plus=r==='w'&&!S.plein&&!S.tr&&!chef&&(!G.w[id]||S.za)?BT_NEUF:0)));
/* premiers matchs : son vrai niveau contre ce moteur se cherche encore */
if(!S.plein&&G.nv<10){G.nv++;G.v=Math.max(450,Math.min(2300,G.v+(s-.65)*(G.nv<6?60:35)))}
if(r==='w'){G.f[id]=0;if(!G.bw||S.c>G.bw[1])G.bw=[id,S.c]}else if(r==='l')G.f[id]=(G.f[id]||0)+1;
if(S.plein){if(r==='w'){o.neuf=G.w[id]!==2;G.w[id]=2}}
else if(S.tr&&G.tr)o.tr=btTrNote(G,s);
else if(chef&&!G.w[id]){const b=G.b[p.k]=G.b[p.k]||[0,0],n=btGagne(id);if(r==='w')b[0]++;if(r==='l')b[1]++;o.b=b.slice();if(b[0]>=n){G.w[id]=1;G.c[p.k]=cxDay();delete G.b[p.k];o.neuf=o.coupe=true;if(i<BT_P.length-1)o.pays=BT_P[i+1].k;else o.monde=true}else if(b[1]>=n){delete G.b[p.k];o.perdu=true}}
else if(r==='w'&&!G.w[id]){G.w[id]=1;o.neuf=true}
if(o.perdu||!chef&&r==='l')o.aide=G.f[id]>=3&&(G.m[id]||0)<300&&!S.plein;
G.mx=Math.max(G.mx,G.R);const t=cxDay(),l=G.h[G.h.length-1];if(l&&l[0]===t)l[1]=G.R;else G.h.push([t,G.R]);G.h=G.h.slice(-200);o.R1=G.R;o.t1=btTitre(G);return o}
/* « نقص القوة شوية » : seulement s’il le demande, après trois défaites de suite */
function btAide(G,id){G.m[id]=Math.min(300,(G.m[id]||0)+100);G.f[id]=0}
/* ---- cote trop basse pour le chef : un match de plus, ou un petit tournoi à quatre, contre ceux du pays déjà battus ---- */
function btPlus(G,i){const L=BT_P[i].L.slice(0,-1).filter(id=>G.w[id]&&id!==G.pl);L.sort((a,b)=>btCote(b)-btCote(a));const id=L[Math.floor(Math.random()*Math.min(4,L.length))];G.pl=id;return id}
function btTrNeuf(G,i){const L=BT_P[i].L.slice(0,-1).filter(id=>G.w[id]).sort((a,b)=>btCote(b)-btCote(a)).slice(0,5);while(L.length>3)L.splice(Math.floor(Math.random()*L.length),1);G.tr={p:BT_P[i].k,L:L.sort((a,b)=>btCote(a)-btCote(b)),P:[0,0,0,0],i:0};return G.tr}
/* une ronde : lui contre L[i], les deux autres entre eux, au hasard de leurs cotes */
function btTrNote(G,s){const T=G.tr,k=T.i,[a,b]=[0,1,2].filter(x=>x!==k),e=btAttendu(btCote(T.L[a]),btCote(T.L[b])),x=Math.random(),q=x<e-.15?1:x<e+.15?.5:0;T.P[0]+=s;T.P[k+1]+=1-s;T.P[a+1]+=q;T.P[b+1]+=1-q;T.i++;
if(T.i>=3){T.fin=1;T.pl=1+T.P.slice(1).filter(p=>p>T.P[0]).length;if(T.pl===1){T.bo=20;G.R=Math.min(3000,G.R+20)}}return T}
/* ---- ses vraies ouvertures : chess/rihla.txt ---- */
const BTL={B:null,O:{},G:{},M:{},p:null};
function btLire(t){const B={};t.split('\n').forEach(l=>{const a=l.split('|');if(a[0]==='B')B[a[1]+a[2]]=a[4];else if(a[0]==='O')BTL.O[a[1]+a[2]]=a[4].split(',').map(x=>{const i=x.lastIndexOf(':');return [x.slice(0,i),+a[3]<15?0:+x.slice(i+1)]/* trop peu de parties : pas de pourcentage */});else if(a[0]==='G')BTL.G[a[1]]={w:a[2],b:a[3],e:a[4].replace(/\s+/g,' ').trim(),y:a[5],r:a[6],m:a[7].split(' ')}});if(Object.keys(B).length<190)throw new Error('rihla : fichier coupé');BTL.B=B}
function btCharge(){if(BTL.B)return Promise.resolve();return BTL.p=BTL.p||(async()=>{try{btLire(await(await cxFile('chess/rihla.txt')).text())}finally{BTL.p=null}})()}
/* arbre « coup nombre ( suites ) » -> position : [[coup, nombre]…], les transpositions ensemble */
function btArbre(t,M){const T=t.split(' ').filter(Boolean);let i=0;const go=s=>{const k=cxKey(s);while(i<T.length&&T[i]!==')'){const u=T[i++],n=+T[i++],L=M.get(k)||M.set(k,[]).get(k),e=L.find(x=>x[0]===u);e?e[1]+=n:L.push([u,n]);if(T[i]==='('){i++;const m=cxParse(s,u);go(m?cxMake(s,m):s);i++}}};go(cxNew());return M}
/* c = sa couleur à lui */
function btLivre(id,c){const k=id+c;if(BTL.M[k])return BTL.M[k];const M=new Map(),x=BT_I[id];(x?c===1?['~'+x[4]+'w']:['~'+x[5]+'b','~'+x[6]+'b']:[id+(c===1?'w':'b')]).forEach(q=>BTL.B[q]&&btArbre(BTL.B[q],M));return BTL.M[k]=M}
function btTire(M,s){const L=(M.get(cxKey(s))||[]).filter((x,_,a)=>x[1]*12>=Math.max(...a.map(y=>y[1])));let z=Math.random()*L.reduce((a,x)=>a+x[1],0);for(const x of L)if((z-=x[1])<=0){const m=cxParse(s,x[0]);if(m)return m}return null}
/* la suite la plus probable d’un adversaire, pour se préparer : lui joue son coup k-ième le plus fréquent, en face le plus fréquent aussi */
function btLignes(id,c,n){const M=btLivre(id,c),O=[],suite=U=>{let s=cxNew();const V=[];let q=1;for(;;){const L=(M.get(cxKey(s))||[]).slice().sort((a,b)=>b[1]-a[1]),u=U[V.length]||(L[0]||[])[0];if(!u||V.length>=12)break;const m=cxParse(s,u);if(!m)break;if((s.t===c)&&L.length){const e=L.find(x=>x[0]===u);q*=e?e[1]/L.reduce((a,x)=>a+x[1],0):1}V.push(u);s=cxMake(s,m)}return{U:V,q}};
const R=(M.get(cxKey(cxNew()))||[]).slice().sort((a,b)=>b[1]-a[1]);
if(c===1)R.slice(0,2).forEach(x=>{const s=cxMake(cxNew(),cxParse(cxNew(),x[0])),L=(M.get(cxKey(s))||[]).slice().sort((a,b)=>b[1]-a[1]);L.slice(0,2).forEach(y=>O.push(suite([x[0],y[0]])))});
else R.slice(0,3).forEach(x=>{const s=cxMake(cxNew(),cxParse(cxNew(),x[0])),L=(M.get(cxKey(s))||[]).slice().sort((a,b)=>b[1]-a[1]);L.slice(0,x===R[0]?2:1).forEach(y=>O.push(suite([x[0],y[0]])))});
return O.filter(x=>x.U.length>=4).slice(0,n||3)}
/* ---- sa façon de jouer, en centipions (BT_S) : ne fait que choisir entre des coups corrects ---- */
function btGout(s,st){const v=BT_S[st].v;if(!Object.keys(v).length)return null;const K=s.b.indexOf(-6*s.t),d=q=>Math.max(Math.abs((q>>3)-(K>>3)),Math.abs((q&7)-(K&7)));return m=>{const a=Math.abs(s.b[m.f]),q=Math.abs(s.b[m.t]),n=cxMake(s,m),ch=cxIn(n);let g=0;if(q)g+=v.e&&CXV[q]>=CXV[a]-50&&a!==1?v.e:0;if(ch)g+=v.c||0;if(v.k&&a!==1&&a!==6)g+=v.k*Math.max(-1,Math.min(1,(d(m.f)-d(m.t))/2));if(v.p&&a===1&&!q)g+=v.p;if(v.q&&!q&&!ch)g+=v.q;
if(v.s&&a>1&&a<6&&CXV[a]-CXV[q]>=150){let at=false;for(const dc of [-1,1]){const r=(m.t>>3)-s.t,c=(m.t&7)+dc;if(r>=0&&r<8&&c>=0&&c<8&&n.b[r*8+c]===-s.t)at=true}if(at||!cxAtt(n,m.t,s.t)&&cxAtt(n,m.t,-s.t))g+=v.s}
return Math.max(-60,Math.min(60,g))}}
/* profondeur : elle monte par petits pas (3,4 = 3 six fois sur dix), sinon la force saute d’un coup à 900, 1300 et 1700 */
const btProf=e=>{const x=e<700?2.5+(e-450)/500:3+(e-700)/200;return Math.max(2,Math.min(11,Math.floor(x+Math.random())))};
/* un coup de l’adversaire : son livre tant qu’il en a, puis le moteur à sa façon. S.lv : sorti du livre */
async function btCoup(S,h){const s=h[h.length-1];if(!S.lv&&S.mv.length<16&&BTL.B){const m=btTire(btLivre(S.id,-S.me),s);if(m)return{m,livre:1}}S.lv=1;return{m:await cxReply(s,S.el,h,{g:btGout(s,btS(S.id)),d:S.el<2100?btProf(S.el):0})}}
/* accepte-t-il le nul ? après 30 coups, et s’il n’est pas mieux */
async function btNul(S,h){if(S.mv.length<60)return false;const s=h[h.length-1],r=await cxGo(cxToFen(s),{d:12,mt:600});return !!r[0]&&r[0].cp*(s.t===S.me?-1:1)<=35}
/* ---- ce qu’Alfred dit pendant le match : des faits, jamais une indication ---- */
function btDit(S,h){const n=S.mv.length;if(!n)return '';const m=S.mv[n-1],a=h[n-1],s=h[n],lui=a.t!==S.me,p=Math.abs(a.b[m.f]),V=S.di=S.di||{},une=(k,t)=>{if(V[k])return '';V[k]=1;return t},N=btNom(S.id),q=t=>s.b.filter(x=>x===5*t).length;
if(m.p)return lui?'الترقية: '+CXP[m.p]+' جديدة عند '+N+'.':'الترقية! ولات عندك '+CXP[m.p]+' جديدة.';
if(!q(1)&&!q(-1)&&(Math.abs(a.b[m.t])===5||p===5)){const t=une('q','الملكات خرجو من الرقعة. من دابا الملوك يقدرو يتحركو أكثر.');if(t)return t}
if(p===6&&Math.abs(m.t-m.f)===2)return une(lui?'r1':'r0',lui?N+' بيّت.':'بيّتي. الملك فبلاصتو.');
if(s.b.filter(x=>x&&Math.abs(x)!==6&&Math.abs(x)!==1).length<=4&&n>30){const t=une('f','دخلنا للفينال: كل نقلة كتسوى.');if(t)return t}
if(S.ck&&S.ck[0]<6e4){const t=une('t','بقات ليك أقل من دقيقة، سيدي.');if(t)return t}
if(lui&&S.lv&&n>5){const t=une('l',btInv(S.id)?N+' خرج من الافتتاح ديالو. من دابا كلشي من راسو.':'هنا كيساليو الماتشات ديال '+N+' اللي عندنا. من دابا كيكمل المحرك بالطريقة ديالو.');if(t)return t}
if(cxIn(s)&&lui)return une('c','شاه! خود وقتك.');return ''}
