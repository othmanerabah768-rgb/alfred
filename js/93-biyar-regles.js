/* البيار والسنوكر : les deux règlements, sans écran. js/92 fait rouler les billes, blJuge dit ce que le coup vaut.
   Sources, lues le 30/12/2026 : 8-ball, règles WPA du 15/09/2025 (section 3 fautes, section 4 huit) ; snooker, règles officielles WPBSA (édition 2025, avec les mises à jour d’août 2024).
   Ce que ce jeu ne connaît pas, parce que la bille ne quitte jamais le tapis et que la queue ne touche qu’une fois : bille hors de la table, coup sauté, double touche, trois fautes de suite (absent du 8-ball).
   Choix là où il faut un arbitre : tirage au sort au lieu de la rentrée (lag) ; « miss » au snooker seulement si une partie d’une bille permise était visible en ligne droite et que personne n’a besoin de fautes pour gagner.
   S : {k:'p'|'s', j:[{t,n,v}], o:{but, r: rouges, ap:'o' annonce officielle | 't' seulement la 8}, man:[cadres gagnés], deb, pl, b:[[x,y]|null], main:0|'k' derrière la ligne|'t' partout|'d' le D, ph:'casse'|'jeu'|'choix'|'fin', ch:[choix], nul, …}.
   Billes : 0 blanche. 8-ball 1–15. Snooker 1–15 rouges, 16–21 = jaune 2, verte 3, marron 4, bleue 5, rose 6, noire 7. */
if(typeof blTable==='undefined')importScripts('92-biyar-physique.js');
const blVal=i=>i<16?1:i-14,blGr=i=>i<8?0:1,BL_LET=['سادة','مخططة'];
function blNeuf(k,J,o){const S={v:1,k,j:J,o:Object.assign({but:1,r:15,ap:'o'},o),man:[0,0],deb:Math.random()<.5?0:1,bm:[0,0]};return blCadre(S)}
/* un nouveau cadre ; jamais deux fois le même triangle : l’ordre et les jeux de 0,2 mm sont tirés au hasard */
function blCadre(S){const T=BL_T[S.k],R=T.R,b=[],al=()=>(Math.random()-.5)*1.2e-4,H=Math.sqrt(3)*(R+1.1e-4),pl=(r,i,y)=>[(i-r/2)*(2*R+2.2e-4)+al(),y+r*H+al()];Object.assign(S,{pl:S.deb,ph:'casse',ch:null,nul:0,g:null,cas:0});
if(S.k==='p'){const L=[1,2,3,4,5,6,7,9,10,11,12,13,14,15];for(let i=13;i>0;i--){const j=Math.floor(Math.random()*(i+1));[L[i],L[j]]=[L[j],L[i]]}/* la 8 au milieu du 3e rang, une pleine et une rayée aux deux coins du fond */
const Q=Array(15).fill(0);Q[4]=8;const a=L.splice(L.findIndex(x=>x<8),1)[0],c=L.splice(L.findIndex(x=>x>8),1)[0],s=Math.random()<.5;Q[10]=s?a:c;Q[14]=s?c:a;for(let i=0;i<15;i++)if(!Q[i])Q[i]=L.pop();let n=0;for(let r=0;r<5;r++)for(let i=0;i<=r;i++)b[Q[n++]]=pl(r,i,T.mouche[1]);b[0]=[0,T.ligne-.15];Object.assign(S,{gr:[null,null],main:'k'})}
else{for(let i=1;i<16;i++)b[i]=null;let n=1;for(let r=0;n<=S.o.r;r++)for(let i=0;i<=r;i++)b[n++]=pl(r,i,T.mou[20][1]+2*R+5e-4);for(let i=16;i<22;i++)b[i]=T.mou[i].slice();b[0]=[.12,T.D.y-.05];Object.assign(S,{on:'r',pts:[0,0],lib:0,main:'d',mi:0,av:null,serie:0,ph:'jeu'})}S.b=b;return S}
/* ---- ce qui est permis ---- */
const blReste=S=>S.b.reduce((a,p,i)=>a+(i&&i<16&&p?1:0),0),blGroupe=(S,g)=>S.b.reduce((a,p,i)=>a+(p&&i&&i!==8&&blGr(i)===g?1:0),0);
/* les billes que le joueur peut toucher en premier */
function blPermis(S){const L=[],D=S.df;if(D&&D.q!=='s'){S.b.forEach((p,i)=>{if(i&&p&&!D.non.includes(i))L.push(i)});return D.q==='o'?L.slice(0,1):D.q==='u'?L.filter(i=>i===D.x):L}if(S.k==='p'){const g=S.gr[S.pl];if(g==null){S.b.forEach((p,i)=>{if(i&&p&&i!==8)L.push(i)});/* table ouverte, un groupe déjà fini : il peut prendre ce groupe et tirer la 8 */if(!blGroupe(S,0)||!blGroupe(S,1))L.push(8);return L}S.b.forEach((p,i)=>{if(i&&p&&i!==8&&blGr(i)===g)L.push(i)});return L.length?L:[8]}
S.b.forEach((p,i)=>{if(i&&p&&(S.on==='r'?i<16:S.on==='c'?i>15:i===S.on+14))L.push(i)});return L}
/* la bille annoncée compte à la place (couleur après une rouge, bille libre) */
function blCible(S,c){const L=blPermis(S);if(S.k==='p')return{L,free:0,val:0};if(S.on==='c'){const n=c&&c.nom&&L.includes(c.nom)?c.nom:L[0];return{L:[n],free:0,val:blVal(n)}}const val=S.on==='r'?1:S.on;if(S.lib&&c&&c.nom&&!L.includes(c.nom)&&S.b[c.nom])return{L:[c.nom],free:c.nom,val,vrai:L};return{L,free:0,val}}
const blTouche=(T,b)=>b.reduce((L,p,i)=>{if(i&&p&&Math.hypot(p[0]-b[0][0],p[1]-b[0][1])<2*T.R+2.5e-4)L.push(i);return L},[]);
/* vue en ligne droite : libre = les deux bords d’une bille permise ; part = une partie ; plein = son centre */
function blVue(T,b,on,x,y,cache){const r={libre:0,part:0,plein:0},N=b.map((p,i)=>i&&p&&!on.includes(i)&&(!cache||cache.includes(i))?p:null);for(const i of on){const p=b[i];if(!p)continue;const d=Math.hypot(p[0]-x,p[1]-y),a=Math.atan2(p[1]-y,p[0]-x);if(d<2*T.R+2.5e-4)return{libre:1,part:1,plein:1};const w=Math.asin(2*T.R/d)*.9995,ok=f=>{const q=blPremiere(T,N,x,y,a+f*w),m=Math.sqrt(Math.max(0,4*T.R*T.R-(d*Math.sin(f*w))**2));return!q||q.d>=d*Math.cos(f*w)-m-1e-7};
if(!r.libre&&ok(1)&&ok(-1))r.libre=1;if(!r.plein&&ok(0))r.plein=1;if(!r.part)for(let f=-1;f<=1.001;f+=.05)if(ok(f)){r.part=1;break}if(r.libre&&r.plein)break}return r}
/* « snookered » ; en main : seulement si aucune place du D ne voit */
function blCache(S,on,cache){const T=BL_T.s;if(S.main!=='d')return!blVue(T,S.b,on,S.b[0][0],S.b[0][1],cache).libre;for(let i=0;i<=8;i++)for(let j=0;j<=4;j++){const w=Math.PI*(1+i/8),r=T.D.r*j/4,x=r*Math.cos(w),y=T.D.y+r*Math.sin(w);if(blLibre(T,S.b,x,y,0)&&blVue(T,S.b,on,x,y,cache).libre)return false}return true}
/* où la blanche en main peut se poser */
function blPlaceOk(S,x,y){const T=BL_T[S.k];if(!blLibre(T,S.b,x,y,0))return false;if(S.main==='k')return y<=T.ligne;if(S.main==='d')return y<=T.D.y+1e-9&&Math.hypot(x,y-T.D.y)<=T.D.r+1e-9;return S.main==='t'}
function blPoseBlanche(S){const T=BL_T[S.k],o=S.main==='d'?[.12,T.D.y-.05]:[0,T.ligne-(S.main==='k'?.02:0)];S.b[0]=null;for(let r=0;r<1.2;r+=.02)for(let i=0;i<12;i++){const x=o[0]+r*Math.cos(i*Math.PI/6),y=o[1]-r*Math.sin(i*Math.PI/6);if(blPlaceOk(S,x,y)){S.b[0]=[x,y];return}}}
/* ---- replacer ---- */
/* la 8 après la casse : sur la mouche du pied, sinon au plus près derrière elle */
function blRemet8(S){const T=BL_T.p;S.b[8]=null;for(let y=T.mouche[1];y<=T.L/2-T.R;y+=.0005)if(blLibre(T,S.b,0,y,8)){S.b[8]=[0,y];return}for(let y=T.mouche[1];y>-T.L/2+T.R;y-=.0005)if(blLibre(T,S.b,0,y,8)){S.b[8]=[0,y];return}}
/* couleurs : la plus chère d’abord ; sa mouche, sinon la mouche libre la plus chère, sinon au plus près de la sienne vers la bande du haut, sinon (rose, noire) sur la ligne du milieu de l’autre côté */
function blRemetCouleurs(S,L){const T=BL_T.s;L.slice().sort((a,b)=>b-a).forEach(i=>{S.b[i]=null;const m=T.mou[i];if(blLibre(T,S.b,m[0],m[1],i)){S.b[i]=m.slice();return}for(let q=21;q>15;q--){const n=T.mou[q];if(blLibre(T,S.b,n[0],n[1],i)){S.b[i]=n.slice();return}}
for(let y=m[1];y<=T.L/2-T.R;y+=.0002)if(blLibre(T,S.b,m[0],y,i)){S.b[i]=[m[0],y];return}for(let y=m[1];y>-T.L/2+T.R;y-=.0002)if(blLibre(T,S.b,m[0],y,i)){S.b[i]=[m[0],y];return}})}
/* points encore possibles pour le joueur qui a la main */
function blPlus(S){let n=blReste(S)*8+(S.on==='c'?7:0);for(let i=16;i<22;i++)if(S.b[i])n+=blVal(i);return n}
/* ---- jouer ---- */
/* r : ce qui s’est passé, tiré d’une simulation finie */
const blRes=M=>({b:blPos(M),prem:M.prem,ap:M.ap,ban:M.ban.size,in:M.in.slice(),ymax:M.ymax});
function blGagne(S,g,why){S.man[g]++;S.ph='fin';S.g=g;S.ch=null;S.fini=S.man[g]>=S.o.but?1:0;return{k:'fin',g,why}}
const blPasse=S=>{S.pl=1-S.pl;S.serie=0};
/* coup c = {a,v,h,ap:{b,p}|null,nom}. Change S, rend la liste de ce qui est à dire */
function blJuge(S,c,r){return S.df?blJugeD(S,c,r):S.k==='p'?blJugeP(S,c,r):blJugeS(S,c,r)}
/* تحديات : un tableau à finir en D.m coups. q : v tout rentrer, o dans l’ordre des numéros (toucher la plus petite d’abord), u une bille dans une poche en un coup, s une série de D.pts points au snooker, règles du snooker.
   D.non : billes à laisser sur la table. Perdu : blanche rentrée, bille interdite rentrée, plus de coups */
function blJugeD(S,c,r){const D=S.df,E=[],L=blPermis(S),fin=(g,why)=>{S.ph='fin';S.g=g;S.fini=1;S.ch=null;E.push({k:'fin',g,why});return E};D.n++;
if(D.q==='s'){const F=blJugeS(S,c,r);if(S.serie>=D.pts&&!F.some(e=>e.k==='faute')){E.push(...F.filter(e=>e.k!=='fin'));return fin(0,'df')}E.push(...F.filter(e=>e.k!=='fin'));return S.pl===0&&S.ph==='jeu'&&!F.some(e=>e.k==='fin')?E:fin(1,F.some(e=>e.k==='faute')?'faute':'serie')}
const R=r.in.filter(x=>x[0]);S.b=r.b;S.main=0;R.forEach(x=>E.push({k:'in',i:x[0],p:x[1]}));if(r.in.some(x=>!x[0]))return fin(1,'blanche');if(R.some(x=>D.non.includes(x[0])))return fin(1,'interdite');if(D.q==='o'&&!L.includes(r.prem))return fin(1,'ordre');
if(D.q==='u')return R.some(x=>x[0]===D.x&&x[1]===D.p)?fin(0,'df'):fin(1,'rate');if(!S.b.some((p,i)=>i&&p&&!D.non.includes(i)))return fin(0,'df');return D.n>=D.m?fin(1,'coups'):E}
function blJugeP(S,c,r){const T=BL_T.p,E=[],q=S.pl,B=S.b,L=blPermis(S),main=S.main,bl=r.in.some(x=>x[0]===0),R=r.in.filter(x=>x[0]),h=R.find(x=>x[0]===8),y1=r.prem>0?B[r.prem][1]:9;S.b=r.b;S.main=0;R.forEach(x=>E.push({k:'in',i:x[0],p:x[1]}));S.nul=R.length?0:S.nul+1;
if(S.ph==='casse'){S.ph='jeu';const f=bl||r.prem<0,ill=!R.length&&r.ban<4;if(f)E.push({k:'faute',why:bl?'blanche':'rien'});
if(h){S.ph='choix';if(f){blPasse(S);S.ch=['cuis8','lui']}else S.ch=['garde8','moi'];E.push({k:'8casse'});if(bl)S.b[0]=null;return E}
if(ill){S.ph='choix';blPasse(S);S.ch=[bl?'cuisine':'prend','moi','lui'];E.push({k:'illegale'});return E}
if(f){blPasse(S);if(bl){S.main='k';blPoseBlanche(S)}else{S.ph='choix';S.ch=['prend','cuisine']}return E}
if(!R.length)blPasse(S);return E}
const g=S.gr[q];let why='';if(r.prem<0)why='rien';else if(!L.includes(r.prem))why='mauvaise';else if(bl)why='blanche';else if(main==='k'&&y1<T.ligne&&r.ymax<=T.ligne)why='cuisine';else if(!R.length&&!r.ap)why='bande';
if(why)E.push({k:'faute',why});
if(h){/* la 8 : gagné seulement sans faute, son groupe fini avant ce coup, dans la poche annoncée */const ok=!why&&L.includes(8)&&r.prem===8&&(g!=null?L.length===1:true)&&c.ap&&c.ap.b===8&&c.ap.p===h[1];E.push(blGagne(S,ok?q:1-q,ok?'8':why?'8faute':!L.includes(8)?'8tot':'8poche'));return E}
if(why){blPasse(S);S.main='t';if(bl)blPoseBlanche(S);return E}
let bon=null;if(S.o.ap==='o'){if(c.ap){const x=R.find(x=>x[0]===c.ap.b&&x[1]===c.ap.p);if(x&&(g==null||blGr(x[0])===g))bon=x[0]}}else{const x=R.find(x=>g==null||blGr(x[0])===g);if(x)bon=x[0]}
if(bon!=null){if(g==null){S.gr[q]=blGr(bon);S.gr[1-q]=1-blGr(bon);E.push({k:'groupe',g:S.gr[q]})}}else{if(R.length&&S.o.ap==='o')E.push({k:'pasnom',def:!c.ap});blPasse(S)}return E}
function blJugeS(S,c,r){const T=BL_T.s,E=[],q=S.pl,X=blCible(S,c),av={b:S.b,on:S.on,main:S.main,lib:S.lib},bl=r.in.some(x=>x[0]===0),R=r.in.filter(x=>x[0]).map(x=>x[0]),to=blTouche(T,S.b),val=X.val,seq=typeof S.on==='number',ouvert=X.vrai||X.L;
r.in.forEach(x=>x[0]&&E.push({k:'in',i:x[0],p:x[1]}));let f=0,why='',manque=0;const faute=(v,w)=>{if(!why)why=w;f=Math.max(f,4,val,v)};
/* bille collée : jouer vers elle = pousser ; s’en écarter compte comme l’avoir touchée, si elle est permise */
const pousse=to.find(i=>(S.b[i][0]-S.b[0][0])*Math.cos(c.a)+(S.b[i][1]-S.b[0][1])*Math.sin(c.a)>1e-4),colle=to.some(i=>X.L.includes(i));
if(pousse)faute(blVal(pousse),'pousse');else if(!colle&&!X.L.includes(r.prem)){faute(r.prem>0?blVal(r.prem):0,r.prem>0?'mauvaise':'rien');manque=1}if(bl)faute(0,'blanche');
const permis=i=>S.on==='r'?i<16||i===X.free:X.free?i===X.free||ouvert.includes(i):X.L.includes(i);R.forEach(i=>{if(!permis(i))faute(blVal(i),'rentre')});
S.b=r.b;S.main=0;const seule=av.b.every((p,i)=>!i||!p||i===21);
/* se cacher derrière la bille libre qu’on vient de nommer */
const nr=blReste(S),bas=()=>{for(let i=16;i<22;i++)if(S.b[i])return i-14;return 7};
if(!f&&X.free&&!R.length&&S.b[0]){const L=S.on==='r'?S.b.map((p,i)=>i&&i<16&&p?i:0).filter(Boolean):[S.on+14],obj=S.b.filter((p,i)=>i&&p).length;if(!(obj===2&&S.b[21])&&blCache(S,L,[X.free]))faute(0,'libre')}
if(f){S.pts[1-q]+=f;S.serie=0;const re=R.filter(i=>i>15);E.push({k:'faute',why,pts:f,m:0});const e=E[E.length-1];blRemetCouleurs(S,re);if(seule){if(S.pts[0]!==S.pts[1]){E.push(blGagne(S,S.pts[0]>S.pts[1]?0:1,'noire'));return E}return blBelle(S,E)}
const V=manque?blVue(T,av.b,ouvert.concat(X.L),av.b[0][0],av.b[0][1]):null,ec=Math.abs(S.pts[0]-S.pts[1]),ec0=Math.abs(S.pts[q]-(S.pts[1-q]-f)),tot=blPlus(Object.assign({},S,{on:nr?'r':0})),besoin=ec>tot||ec0>blPlus(Object.assign({},av));
const plein=V&&V.plein;if(plein&&S.mi>=2){E.push({k:'miss3'});E.push(blGagne(S,1-q,'miss3'));return E}const miss=manque&&V.part&&(!besoin||plein&&S.mi>=1);e.m=miss?1:0;av.mi=plein?S.mi+1:0;av.nom=S.on==='c'?c.nom:0;S.av=miss?av:null;S.mi=0;
S.on=nr?'r':bas();blPasse(S);if(bl){S.main='d';blPoseBlanche(S)}S.lib=blCache(S,blPermis(S))?1:0;if(S.lib)E.push({k:'libre'});S.nul++;S.ph='choix';S.ch=miss?['joue','remet','rejoue']:['joue','rejoue'];return E}
S.mi=0;S.av=null;S.lib=0;let p=0;if(S.on==='r')p=R.length;else if(R.length)p=val;S.pts[q]+=p;S.serie+=p;if(S.serie>S.bm[q])S.bm[q]=S.serie;const reel=seq&&R.includes(S.on+14);blRemetCouleurs(S,R.filter(i=>i>15&&!(reel&&i===S.on+14)));
if(p){E.push({k:'pts',n:p,s:S.serie});S.nul=0;if(S.on==='r')S.on='c';else if(S.on==='c')S.on=nr?'r':bas();else if(reel){if(!S.b.some((x,i)=>i&&x)){if(S.pts[0]!==S.pts[1]){E.push(blGagne(S,S.pts[0]>S.pts[1]?0:1,'noire'));return E}return blBelle(S,E)}S.on=bas()}}
else{S.nul++;S.on=nr?'r':bas();blPasse(S)}return E}
/* égalité : la noire revient, tirage au sort, blanche en main */
function blBelle(S,E){S.b=S.b.map(()=>null);S.b[21]=BL_T.s.mou[21].slice();S.on=7;S.main='d';S.ph='jeu';S.ch=null;S.lib=0;S.mi=0;S.pl=Math.random()<.5?0:1;S.serie=0;blPoseBlanche(S);E.push({k:'belle',j:S.pl});return E}
/* le joueur S.pl a choisi */
const BL_CH={prend:'لعب من هنا',cuisine:'خود البيضا وحطها مور الخط',moi:'عاود الضربة اللولة بيدك',lui:'خلي الخصم يعاود الضربة اللولة',garde8:'رجع 8 للنقطة وكمل اللعب',cuis8:'رجع 8 للنقطة ولعب من مور الخط',joue:'لعب نتا',rejoue:'خليه يلعب من هنا',remet:'رجع الكورات ويعاود'};
function blChoisit(S,x){if(!S.ch||!S.ch.includes(x))return false;S.ph='jeu';S.ch=null;if(x==='cuisine'){S.main='k';blPoseBlanche(S)}else if(x==='garde8')blRemet8(S);else if(x==='cuis8'){blRemet8(S);S.main='k';blPoseBlanche(S)}
/* le casseur rejoue la casse : le tour de casse du cadre suivant ne change pas */else if(x==='moi'||x==='lui'){const d=S.deb,p=x==='moi'?S.pl:1-S.pl;S.deb=p;blCadre(S);S.deb=d}
else if(x==='rejoue'){blPasse(S);S.lib=0}else if(x==='remet'){const a=S.av;blPasse(S);S.b=a.b.map(p=>p?p.slice():null);S.on=a.on;S.main=a.main;S.lib=a.lib;S.mi=a.mi}S.av=null;return true}
/* personne n’avance : 12 tours sans rien rentrer (8-ball : 3 tours chacun, puis 3 encore après l’annonce) ; même casseur */
const blNulOk=S=>S.nul>=12&&S.ph==='jeu';
/* un tableau écrit par tools/biyar-tahadi.mjs : « genre|coups|billes i:x,y en mm;…|extra|solution » */
function blDefi(t){const [q,m,B,x,sol]=t.split('|'),sn=q==='s',b=Array(sn?22:16).fill(null);B.split(';').forEach(z=>{const [i,X,Y]=z.split(',').map(Number);b[i]=[X/1000,Y/1000]});const D={q,m:+m,n:0,non:[],sol};if(q==='u'){const [i,p]=x.split(',');D.x=+i;D.p=+p;b.forEach((p,j)=>{if(p&&j&&j!==D.x)D.non.push(j)});D.non=D.non.filter(j=>j===8)}else if(sn)D.pts=+x;else if(x)D.non=x.split(',').map(Number);
const S={v:1,k:sn?'s':'p',j:[{t:'h',n:'أنا'},{t:'x',n:''}],o:{but:1,r:15,ap:'t'},man:[0,0],bm:[0,0],deb:0,pl:0,b,main:0,ph:'jeu',ch:null,nul:0,g:null,df:D};if(sn)Object.assign(S,{on:'r',pts:[0,0],lib:0,mi:0,av:null,serie:0});else S.gr=[null,null];return S}
/* la solution trouvée par la machine : a,v,côté,haut,nom ; un coup par « / » */
const blSol=t=>t.split('/').map(z=>{const [a,v,h,k,nom]=z.split(',').map(Number);return{a:a/1e5,v:v/100,h:[h/100,k/100],nom:nom||0,ap:null}});
function blEntier(S,c){const r=blRes(blTir(BL_T[S.k],S.b,c));return{r,E:blJuge(S,c,r)}}
const blCopie=S=>{const N=Object.assign({},S);N.b=S.b.map(p=>p?p.slice():null);N.man=S.man.slice();N.bm=S.bm.slice();if(S.pts)N.pts=S.pts.slice();if(S.gr)N.gr=S.gr.slice();if(S.df)N.df=Object.assign({},S.df);return N};
/* poche visée par la bille i quand on tire dans le sens a : la direction de départ de la bille, contre celle de chaque bouche. null si rien n’est évident */
function blVise(T,b,m,a){if(!m)return null;const p=b[m.i],dx=p[0]-m.gx,dy=p[1]-m.gy,w=Math.atan2(dy,dx);let B=null;T.tr.forEach((t,k)=>{const ux=t.mx-p[0],uy=t.my-p[1],d=Math.hypot(ux,uy),e=Math.abs(Math.atan2(Math.sin(Math.atan2(uy,ux)-w),Math.cos(Math.atan2(uy,ux)-w))),l=Math.max(.05,Math.atan2(t.m*.75,d));if(e<l&&(!B||e/l<B.e)&&blPremiere(T,b,p[0],p[1],Math.atan2(uy,ux),m.i)==null||e<l&&(!B||e/l<B.e)&&blPremiere(T,b,p[0],p[1],Math.atan2(uy,ux),m.i).d>d-.03)B={p:k,e:e/l}});return B?{b:m.i,p:B.p}:null}
