/* نسور الجو : jeu d’avion de tir, vu du dessus. Les règles seules, sans écran ni page (tests/nosour-regles.test.cjs, tools/nosour-etapes.cjs).
   Terrain de 360 × 640, 60 pas par seconde, tout est tiré au sort à partir du numéro d’étape : la même étape se rejoue à l’identique. Le haut visible va jusqu’à -120 sur un téléphone long.
   Avions, ennemis, grands adversaires et noms sont d’ici ; l’ennemi est imaginaire : aucun pays, aucun insigne réel. Étapes : js/99-nosour-marahil.js ; ennemis et armes propres à chaque ciel : js/99-nosour-awalim.js. */
const NS_MI=.7,NS_W=360,NS_H=640,NS_HT=-145;
const nsHas=o=>{o.g=(o.g+0x6D2B79F5)|0;let t=Math.imul(o.g^o.g>>>15,1|o.g);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
/* ennemis : r rayon, pv solidité, c pièces, re pas entre deux tirs, s au sol, x ne compte pas dans le total */
const NS_E={a:{r:14,pv:2,c:1,re:170},b:{r:16,pv:5,c:1,re:125},c:{r:22,pv:15,c:3,re:120},d:{r:34,pv:46,c:7,re:125},e:{r:14,pv:3,c:1,re:0},f:{r:18,pv:9,c:2,re:140},g:{r:15,pv:4,c:2,re:60},m:{r:14,pv:5,c:1,re:0,x:1},t:{r:15,pv:8,c:2,re:140,s:1},u:{r:17,pv:14,c:3,re:26,s:1},s:{r:22,pv:24,c:4,re:125,s:1},h:{r:7,pv:2,c:0,re:0,x:1}};
/* les avions du joueur : nom, prix, cadence (pas), ce que fait son tir */
const NS_AV=[['الباز',0,8,'رصاص مقاد القدام'],['الخطاف',300,6,'كيضرب بالزربة'],['اللقلاق',700,9,'كيفرش الرصاص على الجناب'],['الشاهين',1300,10,'رصاص كيدوز من عدو لعدو'],['البومة',2200,9,'صواريخ كتبع العدو'],['العقاب',3400,8,'رصاص ثقيل كيتموج'],['النسر الملكي',5200,8,'كلشي مجموع']];
/* améliorations : clé, nom, niveaux, prix du niveau i, effet */
const NS_AM=[['f','قوة الرصاص',10,i=>60+i*70,'+8% فكل درجة'],['c','القلوب',3,i=>200+i*350,'قلب زايد'],['b','القنابل',3,i=>150+i*250,'قنبلة زايدة'],['d','السلاح فالبدية',2,i=>300+i*500,'كتبدا بسلاح قوى'],['a','المغناطيس',5,i=>80+i*100,'كيجبد الدراهم من بعيد']];
const nsAm=(S,k)=>(S.am&&S.am[k])||0;
/* une partie. o = {pl avion, am améliorations, et ce qu’on garde d’une partie arrêtée} */
function nsPartie(n,o){o=o||{};const S={n,t:0,g:n*7919+13,px:180,py:540,pl:o.pl||0,am:o.am||{},inv:90,sh:0,wg:0,bt:0,E:[],B:[],M:[],D:[],Z:[],q:[],ev:[],v:0,vt:50,b:null,al:0,fin:0,fi:0,co:0,ki:0,to:0,ct:0,sv:0,svt:0,cas:0,hp:0,w:0,bo:0,rv:0,sc:0,ak:0,at:0,A:[]};S.hpm=4+nsAm(S,'c');S.hp=S.hpm;S.w=1+nsAm(S,'d');S.bo=2+nsAm(S,'b');
for(const k of['v','hp','w','bo','co','ki','to','ct','sv','svt','rv','sc','sh','ak','at'])if(o[k]!=null)S[k]=o[k];S.g+=S.v*131;return S}
/* position sur sa route après τ pas ; la route est une fonction du temps */
function nsRoute(e,q){const m=e.m||1;switch(e.p){
case 1:return[e.x+e.am*Math.sin(e.w*q),NS_HT+e.v*q];
case 2:{const u=Math.min(1.02,q/e.T),a=(1-u)*(1-u),b=2*u*(1-u),c=u*u;return[a*e.x+b*e.cx+c*e.ex,a*NS_HT+b*e.cy+c*e.ey]}
case 3:return[m>0?-34+e.v*q:NS_W+34-e.v*q,e.y0+e.am*Math.sin(e.w*q)];
case 4:{const q1=(e.y0-NS_HT)/e.v,tr=2*Math.PI*e.am/e.v;if(q<q1)return[e.x,NS_HT+e.v*q];if(q<q1+tr){const a=(q-q1)/tr*2*Math.PI;return[e.x+m*e.am*(1-Math.cos(a)),e.y0+e.am*Math.sin(a)]}return[e.x,e.y0+(q-q1-tr)*e.v]}
case 5:case 9:{const u=Math.min(1,q/75),k=1-(1-u)**3;let x=e.x+(e.sx-e.x)*k,y=NS_HT+(e.sy-NS_HT)*k;if(q>75){x+=Math.sin((q-75)*.03+(e.ph||0))*(e.am||8);y+=Math.sin((q-75)*.045)*4}if(e.p===5&&q>75+e.T){const z=q-75-e.T;y+=(e.bas?1:-1)*z*z*.035}return[x,y]}
case 8:{const r=e.am+230*Math.exp(-q/42),a=-Math.PI/2+m*e.w*q;return[e.cx+r*Math.cos(a),150+r*.75*Math.sin(a)-(q>e.T?(q-e.T)*3:0)]}
case 7:return[e.x+(e.am?e.am*Math.sin(q*.012):0),NS_HT+1.45*q];
default:return[e.x,NS_HT+e.v*q]}}
function nsEnnemi(S,d,e){const K=NS_E[e.k],o=Object.assign({},e);o.t=0;o.r=K.r;o.pv=o.mpv=Math.max(1,Math.round(K.pv*(1+.95*d)));o.f=0;o.d=d;const [x,y]=nsRoute(o,0);o.X=x;o.Y=o.y==null?y:o.y;o.a=Math.PI/2;o.ft=30+Math.floor(nsHas(S)*70);if(o.k==='a')o.mu=nsHas(S)>Math.min(.75,d*3.2);if(!K.x)S.to++;if(NS_EN[o.k])S.ev.push(['neuf',o.X,o.Y,o.k]);S.E.push(o);return o}
/* les balles ennemies : [x,y,vx,vy,genre,âge] ; 0 ronde, 1 aiguille, 2 grosse */
const nsB=(S,x,y,a,v,k)=>{if(S.B.length<230)S.B.push([x,y,Math.cos(a)*v,Math.sin(a)*v,k||0,0])},nsVise=(S,x,y)=>Math.atan2(S.py-y,S.px-x),nsVit=d=>1.65+1.2*d;
const nsEve=(S,x,y,a,n,pas,v,k)=>{for(let i=0;i<n;i++)nsB(S,x,y,a+(i-(n-1)/2)*pas,v,k)},nsRond=(S,x,y,n,a,v,k)=>{for(let i=0;i<n;i++)nsB(S,x,y,a+i*2*Math.PI/n,v,k)};
function nsTire(S,e){const d=e.d,v=nsVit(d),x=e.X,y=e.Y,a=nsVise(S,x,y);switch(e.k){case'a':nsB(S,x,y,a,v*.9);break;case'b':nsEve(S,x,y,a,d>.45?2:1,.16,v);break;case'c':nsEve(S,x,y,a,d>.5?5:3,.24,v);break;case'd':nsRond(S,x,y,Math.round(8+7*d),nsHas(S)*6,v*.8,2);break;case'f':e.ra=3;break;case'g':nsB(S,x,y,Math.PI/2,v*1.15,1);break;case't':nsB(S,x,y,a,v*.85,2);break;case'u':e.to=(e.to||nsHas(S)*6)+.42;nsRond(S,x,y,2,e.to,v*.75);break;case's':nsEve(S,x,y,a,3,.3,v*.85,2)}}
const nsDon=(S,k,x,y)=>{S.D.push([k,Math.max(16,Math.min(NS_W-16,x)),y,(nsHas(S)-.5)*1.6,-1.2-nsHas(S),0]);if(k==='o')S.ct++};
function nsMeurt(S,e,sans){e.mort=1;S.ev.push([e.r>30?'gros':e.r>18?'moy':'boum',e.X,e.Y,e.r]);if(sans)return;const K=NS_E[e.k];if(NS_MO[e.k])NS_MO[e.k](S,e);if(!K.x)S.ki++;S.sc+=K.pv*10;for(let i=0;i<K.c;i++)nsDon(S,'o',e.X+(nsHas(S)-.5)*e.r,e.Y);if(e.dr)nsDon(S,e.dr,e.X,e.Y);if(e.k==='m')nsRond(S,e.X,e.Y,Math.round(6+4*e.d),nsHas(S)*6,1.35+.5*e.d)}
/* un coup reçu */
function nsTouche(S){if(S.inv>0||S.fin)return;if(S.sh){S.sh=0;S.inv=70;S.ev.push(['bouc',S.px,S.py]);return}S.hp--;S.cas++;S.w=Math.max(Math.min(2,S.w),S.w-1);S.inv=130;S.B=S.B.filter(b=>Math.hypot(b[0]-S.px,b[1]-S.py)>120);S.ev.push(['mal',S.px,S.py]);if(S.hp<=0){S.fin='mort';S.ev.push(['mort',S.px,S.py])}}
/* mes tirs : [x,y,vx,vy,force,genre,âge,déjà touchés] ; 0 droit, 1 traverse, 2 fusée, 3 ondule */
function nsFeu(S){const x=S.px,y=S.py-20,w=S.w,f=1+.08*nsAm(S,'f'),P=(dx,a,k,m)=>S.M.push([x+dx,y+Math.abs(dx)*.4,Math.sin(a)*11,-Math.cos(a)*11,f*(m||1),k||0,0,null,x+dx]);
const N=[2,3,4,4,5,6][w-1];switch(S.pl){
case 1:for(let i=0;i<Math.max(2,N-1);i++)P((i-(Math.max(2,N-1)-1)/2)*8,0,0,.95);break;
case 2:for(let i=0;i<N+1;i++)P((i-N/2)*6,(i-N/2)*(w>3?.12:.1),0,1.12);break;
case 3:for(let i=0,k=w<3?1:w<5?2:3;i<k;i++)P((i-(k-1)/2)*18,0,1,[2.3,3,2,2.5,2.1,2.5][w-1]);break;
case 4:P(-6,0);P(6,0);if(w>2){P(-13,0);P(13,0)}if(S.t%(w>4?18:27)<9){P(-18,-.7,2,2.2);P(18,.7,2,2.2)}break;
case 5:for(let i=0;i<N;i++)P((i-(N-1)/2)*11,0,3,1.18);break;
case 6:for(let i=0;i<N;i++)P((i-(N-1)/2)*8,i===0?-.09:i===N-1?.09:0);if(S.t%27<9){P(-20,-.7,2,2.4);P(20,.7,2,2.4)}break;
default:for(let i=0;i<N;i++)P((i-(N-1)/2)*9,N>3&&(i===0||i===N-1)?(i?.1:-.1):0)}
if(S.wg>0){P(-42,0,0,.8);P(42,0,0,.8)}if(S.t%16<8)S.ev.push(['tir',x,y])}
const nsVu=e=>e.Y>-112&&e.Y<NS_H+20&&e.X>-20&&e.X<NS_W+20;
function nsBombe(S){if(S.bo<1||S.bt>0||S.fin)return;S.bo--;S.bt=70;S.inv=Math.max(S.inv,90);S.B=[];S.ev.push(['bombe',S.px,S.py]);for(const e of S.E)if(!e.mort&&!e.ca&&nsVu(e)){e.pv-=40;e.f=8;if(e.pv<=0)nsMeurt(S,e)}if(S.b&&S.b.ok)nsBlesse(S,null,45)}
/* ---- les grands adversaires : un corps, des canons à casser ; tant qu’il en reste, le corps prend moins ---- */
function nsBossNe(S,D){S.b={D,X:180,Y:-170,t:0,ok:0,pv:D.pv,mpv:D.pv,P:D.P.map(p=>({dx:p[0],dy:p[1],r:p[2],pv:D.pp,mpv:D.pp,f:0,a:Math.PI/2})),f:0,k:0,q:0,ph:0,an:0,tr:180};S.ev.push(['alarme',180,60])}
function nsBlesse(S,p,f){const b=S.b;if(p){p.pv-=f;p.f=5;if(p.pv<=0&&!p.mort){p.mort=1;S.ev.push(['moy',b.X+p.dx,b.Y+p.dy,24]);for(let i=0;i<4;i++)nsDon(S,'o',b.X+p.dx,b.Y+p.dy);if(b.P.filter(x=>x.mort).length===1)nsDon(S,'p',b.X+p.dx,b.Y+p.dy)}}else{b.pv-=b.P.some(x=>!x.mort)?f*.45:f;b.f=4}
if(b.pv<=0&&!b.fin){b.fin=1;b.t=0;S.B=[];S.Z=[];S.sc+=5000;S.cas0=b.P.filter(x=>x.mort).length;for(const p of b.P)p.mort=1;for(const e of S.E)nsMeurt(S,e,1);S.ev.push(['vaincu',b.X,b.Y]);for(let i=0;i<b.D.co;i++)nsDon(S,'o',b.X+(nsHas(S)-.5)*b.D.l,b.Y+(nsHas(S)-.5)*50)}}
/* les attaques : q = pas depuis le début de l’attaque */
const NS_AT={
eventail(S,b,q,d,v){if(q%Math.round(74-18*d)===8)nsCan(b).forEach(([x,y])=>nsEve(S,x,y,nsVise(S,x,y),3+Math.round(2*d),.23,v))},
rond(S,b,q,d,v){if(q%Math.round(80-20*d)===8)nsRond(S,b.X,b.Y+20,Math.round(12+8*d),nsHas(S)*6,v*.85,2)},
spirale(S,b,q,d,v){if(q%6===0){b.an+=.37;nsRond(S,b.X,b.Y+14,d>.45?3:2,b.an,v*.85)}},
pluie(S,b,q,d,v){if(q%Math.round(13-5*d)===0)nsB(S,b.X+(nsHas(S)-.5)*b.D.l*1.5,b.Y+24,Math.PI/2+(nsHas(S)-.5)*.5,v*(.7+.4*nsHas(S)),1)},
mur(S,b,q,d,v){if(q%Math.round(118-26*d)===8){const g=b.tr=Math.max(56,Math.min(304,b.tr+(nsHas(S)-.5)*250));for(let x=8;x<NS_W;x+=24)if(Math.abs(x-g)>46)nsB(S,x,b.Y+28,Math.PI/2,v*.8)}},
aiguilles(S,b,q,d,v){if(q%64<20+10*d&&q%5===0)nsCan(b).slice(0,2).forEach(([x,y])=>nsB(S,x,y,nsVise(S,x,y)+(nsHas(S)-.5)*.1,v*1.35,1))},
rayon(S,b,q,d){if(q%Math.round(120-30*d)===8){const a=S.px,c=[a];if(d>.25)c.push(a>180?a-90-nsHas(S)*60:a+90+nsHas(S)*60);if(d>.6)c.push(a>180?a-190:a+190);c.forEach(x=>S.Z.push([x,36,0,58,34]))}},
fusees(S,b,q,d){if(q%Math.round(105-30*d)===8)nsCan(b).slice(0,2).forEach(([x,y],i)=>{S.E.push({k:'h',p:-1,X:x,Y:y,t:0,r:7,pv:2,mpv:2,f:0,d,a:Math.PI/2+(i?-.8:.8),ft:0})})},
fleur(S,b,q,d,v){if(q%30===4)nsRond(S,b.X,b.Y+16,Math.round(9+5*d),(q/30|0)%2*.35,v*(q%60<30?.7:.95))},
ciseaux(S,b,q,d,v){if(q%Math.round(10-3*d)===0){const u=Math.sin(q*.03),l=b.D.l*.45;nsB(S,b.X-l,b.Y+10,Math.PI/2-.55*u-.1,v);nsB(S,b.X+l,b.Y+10,Math.PI/2+.55*u+.1,v)}},
mines(S,b,q,d){if(q%Math.round(90-25*d)===8&&S.E.length<9)for(const s of[-1,1])S.E.push(Object.assign(nsMine(b.X+s*b.D.l*.35,b.Y+30,s*(.4+nsHas(S)*.8),d)))},
escorte(S,b,q,d){if(q%150===8)for(let i=0;i<3+Math.round(2*d);i++)S.q.push([S.t+i*14,{k:d>.5?'b':'a',p:2,x:b.X<180?330:30,cx:b.X<180?300:60,cy:560,ex:b.X<180?-60:420,ey:150+i*8,T:210,hc:1}])},
croix(S,b,q,d,v){if(q%36===4){b.an+=.28;nsRond(S,b.X,b.Y+10,4+Math.round(3*d),b.an,v*.8,2)}},
serpent(S,b,q,d,v){if(q%Math.round(7-2*d)===0)nsB(S,b.X,b.Y+30,Math.PI/2+.95*Math.sin(q*.045),v*1.05)}};
const nsCan=b=>{const L=b.P.filter(p=>!p.mort).map(p=>[b.X+p.dx,b.Y+p.dy]);return L.length?L.slice(0,3):[[b.X,b.Y+20]]};
const nsMine=(X,Y,vx,d)=>({k:'m',p:-2,X,Y,vx,t:0,r:14,pv:5,mpv:5,f:0,d,a:0,ft:0});
function nsBossPas(S){const b=S.b,D=b.D;b.t++;if(b.f)b.f--;for(const p of b.P)if(p.f)p.f--;
if(b.fin){b.Y+=.25;if(b.t%7===0&&b.t<100)S.ev.push(['moy',b.X+(nsHas(S)-.5)*D.l,b.Y+(nsHas(S)-.5)*D.h,24]);if(b.t===104){S.ev.push(['gros',b.X,b.Y,80]);S.b=null;S.bf=1}return}
if(!b.ok){b.Y+=(D.y-b.Y)*.03+.25;if(b.Y>=D.y){b.ok=1;b.t=0}return}
b.X=180+Math.sin(b.t*D.vi)*(180-D.l*.5+D.jeu);b.Y=D.y+Math.sin(b.t*.013)*14;for(const p of b.P)p.a=nsVise(S,b.X+p.dx,b.Y+p.dy);
const r=b.pv/b.mpv,ph=r>.66?0:r>.33?1:2;if(ph!==b.ph){b.ph=ph;b.k=0;b.q=-70;S.ev.push(['phase',b.X,b.Y]);if(ph===1)nsDon(S,'s',b.X,b.Y);if(ph===2)nsDon(S,S.hp<S.hpm?'h':'p',b.X,b.Y)}
if(b.q>=0){const L=D.A[b.ph],a=L[b.k%L.length],v=nsVit(D.d);for(const k of a)NS_AT[k](S,b,b.q,D.d,v)}if(++b.q>250){b.q=-55;b.k++}
if(Math.abs(S.px-b.X)<D.l*.42&&Math.abs(S.py-b.Y)<D.h*.42)nsTouche(S)}
/* ---- un pas ; I = {dx,dy,b} : déplacement voulu, bombe ---- */
function nsPas(S,I){S.t++;if(S.fin)return;const L=S.L||(S.L=nsNiv(S.n));
const c=(v,m)=>Math.max(-m,Math.min(m,v||0));S.px=Math.max(14,Math.min(NS_W-14,S.px+c(I.dx,17)));S.py=Math.max(-60,Math.min(NS_H-26,S.py+c(I.dy,17)));if(S.inv)S.inv--;if(S.bt)S.bt--;if(S.wg)S.wg--;if(I.b)nsBombe(S);
/* vagues : la suivante part à l’heure, ou dès que le ciel est vide */
const vide=!S.E.some(e=>!NS_E[e.k].s&&e.k!=='m')&&!S.q.length;if(!S.b&&!S.al&&!S.bf){const V=nsVagueN(S,L,S.v);if(V){if(vide&&S.vt>32)S.vt=32;if(--S.vt<=0){S.v++;S.vt=V.de;S.vd=V.d;for(const e of V.E)S.q.push([S.t+(e.dl||0),e]);for(const j of V.J||[])S.q.push([S.t+j[1],j[0]]);S.ev.push(['vague',0,0])}}
else if(!S.E.length&&!S.q.length){const D=nsBossN(S,L);if(D){S.al=130;S.bd=D;S.ev.push(['danger',0,0])}else S.bf=1}}
if(S.al&&--S.al===0)nsBossNe(S,S.bd);
if(S.q.length){const R=[];for(const x of S.q)if(x[0]<=S.t){if(typeof x[1]==='number'){S.D.push(['j',x[1],-130,0,0,0]);S.svt++}else nsEnnemi(S,S.b?S.b.D.d:S.vd,x[1])}else R.push(x);S.q=R}
if(S.b)nsBossPas(S);
if(L.ec&&S.t%L.ec===0&&!S.bf&&!S.b)S.Z.push([nsHas(S)<.6?S.px:20+nsHas(S)*320,40,0,62,16,1]);
/* ennemis */
for(const e of S.E){if(e.mort)continue;if(e.f)e.f--;if(e.pr)e.pr--;/* gelé : un pas sur deux, et pas de tir */if(e.gl){e.gl--;if(S.t&1)continue;if(e.ft<20)e.ft=20}e.t++;const x=e.X,y=e.Y;
if(e.p===-3)NS_VI[e.k](S,e);else if(e.k==='h'){const a=nsVise(S,x,y);let q=a-e.a;q=Math.atan2(Math.sin(q),Math.cos(q));if(e.t<170)e.a+=c(q,.032);const v=1.6+1.1*e.d+Math.min(1,e.t*.01);e.X+=Math.cos(e.a)*v;e.Y+=Math.sin(e.a)*v;if(e.t>330)nsMeurt(S,e,1)}
else if(e.p===-2){e.X+=e.vx;e.Y+=.9;if(e.X<20||e.X>NS_W-20)e.vx=-e.vx}
else if(e.p===9&&e.t>75+(e.T||45)){if(!e.v2){const a=nsVise(S,x,y);e.v2=1;e.a=a;e.vx=Math.cos(a);e.vy=Math.max(.35,Math.sin(a))}const v=Math.min(6.2,2+e.v2++*.11)*(.75+.35*e.d);e.X+=e.vx*v;e.Y+=e.vy*v}
else{const p=nsRoute(e,e.t);e.X=p[0];e.Y=p[1];if(!NS_E[e.k].s&&(p[0]-x||p[1]-y)){const h=Math.hypot(p[0]-x,p[1]-y),a=h>.8?Math.atan2(p[1]-y,p[0]-x):Math.PI/2;let q=a-e.a;q=Math.atan2(Math.sin(q),Math.cos(q));e.a+=q*.14}}
if(e.Y>NS_H+50||e.t>60&&(e.X<-60||e.X>NS_W+60||e.Y<NS_HT-10)||e.p===2&&e.t>e.T*1.02)e.loin=1;
const K=NS_E[e.k];if(K.re&&!e.mu&&e.Y>-20&&e.Y<430&&e.X>4&&e.X<NS_W-4){if(e.ra&&e.t%7===0){e.ra--;nsB(S,e.X,e.Y,nsVise(S,e.X,e.Y),nsVit(e.d)*1.25,1)}if(--e.ft<=0&&Math.hypot(S.px-e.X,S.py-e.Y)>95){e.ft=Math.round(K.re*(1.35-.45*e.d));nsTire(S,e)}}
if(!K.s&&!e.ca&&Math.hypot(S.px-e.X,S.py-e.Y)<e.r*.62+6&&S.inv<=0){nsTouche(S);e.pv-=12;if(e.pv<=0)nsMeurt(S,e)}}
/* mes tirs */
if(!S.bf&&S.t%NS_AV[S.pl][2]===0)nsFeu(S);
for(const m of S.M){m[6]++;if(m[5]===2){let c0=null,d0=1e9;for(const e of S.E)if(!e.mort&&!e.ca&&nsVu(e)&&e.Y<m[1]+30){const d=(e.X-m[0])**2+(e.Y-m[1])**2;if(d<d0){d0=d;c0=e}}if(!c0&&S.b&&S.b.ok)c0=S.b;if(c0&&m[6]>5){const a=Math.atan2(c0.Y-m[1],c0.X-m[0]);let h=Math.atan2(m[3],m[2]),q=a-h;q=Math.atan2(Math.sin(q),Math.cos(q));h+=c(q,.13);m[2]=Math.cos(h)*8;m[3]=Math.sin(h)*8}}
if(m[5]===3)m[0]=m[8]+Math.sin(m[6]*.3)*13;else m[0]+=m[2];m[1]+=m[3];if(m[1]<-122||m[0]<-12||m[0]>NS_W+12||m[1]>NS_H||m[6]>140){m.x=1;continue}
for(const e of S.E){if(e.mort||e.ca||!nsVu(e)||m[7]&&m[7].includes(e))continue;const r=e.r+5;if(Math.abs(e.X-m[0])<r&&Math.abs(e.Y-m[1])<r+4){nsFrap(S,e,m[4],m[0],m[1]);if(m[5]===1)(m[7]=m[7]||[]).push(e);else{m.x=1;break}}}
const b=S.b;if(!m.x&&b&&b.ok&&!b.fin&&!(m[7]&&m[7].includes(b))){let h=0;for(const p of b.P)if(!p.mort&&Math.hypot(b.X+p.dx-m[0],b.Y+p.dy-m[1])<p.r+6){nsBlesse(S,p,m[4]);h=1;break}/* un canon encore debout dans cette colonne : la balle va jusqu’à lui */if(!h&&Math.abs(b.X-m[0])<b.D.l*.4&&Math.abs(b.Y-m[1])<b.D.h*.36&&!b.P.some(p=>!p.mort&&b.Y+p.dy<m[1]&&Math.abs(b.X+p.dx-m[0])<p.r+4)){nsBlesse(S,null,m[4]);h=1}if(h){S.ev.push(['tac',m[0],m[1]]);if(m[5]===1)(m[7]=m[7]||[]).push(b);else m.x=1}}}
nsArme(S);S.M=S.M.filter(m=>!m.x);S.E=S.E.filter(e=>!e.mort&&!e.loin);
/* balles et colonnes */
for(const b of S.B){b[0]+=b[2];b[1]+=b[3];b[5]++;if(b[4]>2)nsBalle(S,b);if(b[5]<900&&(b[0]-S.px)**2+(b[1]-S.py)**2<NS_BR2[b[4]]&&S.inv<=0){nsTouche(S);b[5]=1e4}}S.B=S.B.filter(b=>b[5]<900&&b[0]>-14&&b[0]<NS_W+14&&b[1]>-140&&b[1]<NS_H+16);
for(const z of S.Z){z[2]++;if(z[2]===z[3])S.ev.push([z[5]?'eclair':'rayon',z[0],0]);if(z[2]>z[3]&&z[2]<z[3]+z[4]&&Math.abs(S.px-z[0])<z[1]/2+3)nsTouche(S)}S.Z=S.Z.filter(z=>z[2]<z[3]+z[4]+8);
/* ce qui tombe */
const ai=46+nsAm(S,'a')*26;for(const o of S.D){o[5]++;const dx=S.px-o[1],dy=S.py-o[2],h=Math.hypot(dx,dy)||1;if(o[0]==='j'){o[2]+=1.05;o[1]+=Math.sin(o[5]*.04)*.5}else if(S.bf&&o[5]>12||h<(o[0]==='o'?ai:ai*.8)){const v=S.bf?11:7;o[1]+=dx/h*Math.min(v,h);o[2]+=dy/h*Math.min(v,h)}else{o[1]+=o[3];o[2]+=o[4];o[3]*=.97;o[4]=Math.min(1.5,o[4]+.05);if(o[1]<12||o[1]>NS_W-12)o[3]=-o[3]}
if(h<(o[0]==='j'?32:22)){o.x=1;S.ev.push([o[0]==='o'?'sou':o[0]==='j'?'para':'don',o[1],o[2],o[0]]);switch(o[0]){case'o':S.co++;S.sc+=20;break;case'p':if(S.w<6)S.w++;else{S.co+=5;S.sc+=200}break;case'h':S.hp=Math.min(S.hpm,S.hp+1);break;case'b':S.bo++;break;case's':S.sh=1;break;case'w':S.wg=1100;break;case'x':{const k=nsCiel(S);if(S.ak!==k)S.A=[];S.ak=k;S.at=NS_AD;break}case'j':S.sv++;S.sc+=300}}}
S.D=S.D.filter(o=>!o.x&&o[2]<NS_H+30);
if(S.bf){if(S.n&&++S.fi>70&&!S.D.some(o=>o[0]==='o')||S.fi>200){S.fin='ok';S.st=nsEtoiles(S);S.ev.push(['ok',S.px,S.py])}else if(!S.n&&++S.fi>60){S.bf=0;S.fi=0;S.vt=40}}}
/* étoiles : 1 finir, 2 la mission (abattre, sauver ou casser les canons), 4 au plus un coup reçu */
const nsMission=S=>{const L=S.L||nsNiv(S.n);return L.g==='sauve'?S.sv>=Math.ceil(S.svt*.8):L.bo?S.cas0>=L.bo.P.length:S.ki>=Math.floor(S.to*NS_MI)};
const nsEtoiles=S=>1+(nsMission(S)?2:0)+(S.cas<=1&&!S.rv?4:0);
