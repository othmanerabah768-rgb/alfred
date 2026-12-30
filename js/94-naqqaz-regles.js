/* النقّاز : règles du jeu de plateforme, sans écran (étapes js/95, dessins js/96, son js/97, page js/98). Le genre « courir et sauter » est à tout le monde ; le héros, les mondes, les étapes, les dessins et la musique sont d’ici, rien n’est repris d’un jeu du commerce.
   Unités : 16 px par case, 60 pas par seconde, y vers le bas. Une étape (nqNiv(n)) ne change jamais ; l’état S est petit et en JSON.
   Tout ce qui bouge (bêtes, planches, jets…) est une fonction du temps S.t (nqOu) : même étape, même rythme sur tous les téléphones, et l’essayeur automatique (tools/naqqaz-etapes.cjs) peut revenir en arrière sans rien recopier. Seuls le grand adversaire (S.b) et la tempête (S.mu) ont une mémoire. */
const NQ_C=16,NQ_H=15,NQ_N=200,NQ_PM=20,NQ_L=10,NQ_HT=14;
/* cases : 1 terre, 2 pierre, 3 planche (on la traverse par-dessous), 4 épines, 5 caisse, 6 jarre à dirhams, 7 jarre au thé (protection), 8 jarre vide, 9 glace, 10 planche qui tombe, 11 ressort, 12/13 tapis vers la droite/gauche, 14 eau ou feu, 15/16 dalles qui paraissent à tour de rôle, 17 jarre à la babouche (double saut), 18 dirham, 19 étoile, 20 épines du plafond, 21 porte du grand adversaire */
const NQ_DUR=new Set([1,2,5,6,7,8,9,10,11,12,13,17,21]);
const NQ_V=1.8,NQ_SAUT=5.25,NQ_RES=7.3,NQ_CLI=230,NQ_TOM=30,NQ_REV=210;
const nqT=(S,L,x,y)=>{if(x<0||x>=L.w)return 2;if(y<0||y>=NQ_H)return 0;const i=y*L.w+x,m=S.mod[i];return m===undefined?L.T[i]:m};
/* dalle présente ? la première moitié du tour pour 15, l’autre pour 16 */
const nqCli=(t,k)=>(t%NQ_CLI<NQ_CLI/2)===(k===15);
const nqDur=(S,L,x,y)=>{const k=nqT(S,L,x,y);if(k===10){const c=S.cr[y*L.w+x];return!(c!==undefined&&S.t-c>NQ_TOM&&S.t-c<NQ_REV)}return k===15||k===16?nqCli(S.t,k):NQ_DUR.has(k)};
/* où est une chose au temps t : [x, y, sens, active]. x, y = coin haut gauche */
function nqOu(e,t){t+=e.f||0;if(e.k==='k'||e.k==='q'){const l=e.b-e.a;if(l<=0)return[e.a,e.y,1,1];const p=t*e.v%(2*l);return p<l?[e.a+p,e.y,1,1]:[e.b-(p-l),e.y,-1,1]}
if(e.k==='h'){const p=t%220,s=p<110?1:-1,q=p%110,r=q<56?0:(q-56)/54,x=s>0?e.a+(e.b-e.a)*r:e.b-(e.b-e.a)*r;return[x,e.y-4*e.ht*r*(1-r),s,1]}
if(e.k==='o'){const l=e.b-e.a,p=l?t*e.v%(2*l):0,s=p<l||!l?1:-1;return[l?(p<l?e.a+p:e.b-(p-l)):e.a,e.y+Math.sin(t*(e.w||.05))*e.am,s,1]}
if(e.k==='p'||e.k==='s'){const r=.5-.5*Math.cos(2*Math.PI*t/e.P);return[e.a+(e.b-e.a)*r,e.y+(e.z-e.y)*r,1,1]}
if(e.k==='j'){const p=t%e.P;return[e.a,e.y,1,p<e.P*.45?1:p>e.P-26?2:0]}/* 2 = il prévient */
if(e.k==='c'){const p=t%e.P*e.v;return[e.a-p,e.y,-1,p>6&&p<e.po?1:0]}
return[e.a,e.y,1,1]}
/* goutte de pierre ou pot de fleurs : tremble, puis tombe */
const nqGoutte=(S,e,i)=>{const c=S.dr[i];if(c===undefined)return[e.a,e.y,0,1];const d=S.t-c;if(d<20)return[e.a+(d%4<2?-1:1),e.y,0,1];const y=e.y+.14*(d-20)*(d-20)/1.4;return[e.a,Math.min(y,e.z),0,y<e.z?1:0]};
const NQ_BO=30;/* taille du grand adversaire */
function nqPartie(n,o){const L=nqNiv(n);o=o||{};const c=o.cp?L.cp[o.cp-1]:null,x=c?c*NQ_C+3:L.sx,y=(c?L.cy[o.cp-1]:L.sy);
const S={n,t:0,x,y:y-NQ_HT,vx:0,vy:0,gr:1,fa:1,coy:0,buf:0,js:0,sa:0,su:1,pf:-1,inv:o.cp?60:0,bo:o.bo||0,bl:o.bl||0,dj:0,co:o.co||0,st:o.st||0,cp:o.cp||0,mod:{},cr:{},dr:{},mo:{},b:null,mu:null,fin:'',ev:[]};
L.et.forEach((i,k)=>{if(S.st>>k&1)S.mod[i]=0});if(L.ch)S.mu=x-9*NQ_C;return S}
const nqTouche=(ax,ay,aw,ah,bx,by,bw,bh)=>ax<bx+bw&&bx<ax+aw&&ay<by+bh&&by<ay+ah;
function nqMal(S,k){if(S.fin||S.inv&&k!=='trou'&&k!=='tempete')return;if(S.bo&&k!=='trou'&&k!=='tempete'){S.bo=0;S.inv=100;S.ev.push('mal');return}S.fin=k;S.ev.push('mort')}
function nqTape(S,L,x,y){const i=y*L.w+x,k=nqT(S,L,x,y);if(k===5){S.mod[i]=0;S.ev.push('casse:'+i)}else if(k===6){S.mod[i]=8;S.co+=3;S.ev.push('jarre:'+i)}else if(k===7){S.mod[i]=8;S.bo=1;S.ev.push('the:'+i)}else if(k===17){S.mod[i]=8;S.bl=1;S.ev.push('babouche:'+i)}else S.ev.push('toc');
if([5,6,7,17].includes(k))L.E.forEach((e,j)=>{if(S.mo[j]===undefined&&(e.k==='k'||e.k==='h')){const p=nqOu(e,S.t);if(Math.abs(p[0]+7-x*16-8)<14&&Math.abs(p[1]+12-y*16)<5){S.mo[j]=S.t;S.ev.push('tue:'+j)}}})}
/* un pas. I = {g:-1|0|1, s:0|1} */
function nqPas(S,I){if(S.fin)return;const L=nqNiv(S.n),C=NQ_C,W=10,H=NQ_HT;S.t++;if(S.inv)S.inv--;
/* saut : demandé un peu trop tôt ou un peu trop tard, il part quand même */
if(I.s&&!S.js)S.buf=8;else if(S.buf)S.buf--;S.js=I.s?1:0;
const gl=S.gr&&S.su===9,ac=gl?.045:S.gr?.11:.095,fr=gl?.018:S.gr?.16:.06;
if(I.g){S.fa=I.g;S.vx+=I.g*(S.vx*I.g<0&&!gl?ac*2:ac)}else S.vx=Math.abs(S.vx)<=fr?0:S.vx-Math.sign(S.vx)*fr;if(Math.abs(S.vx)>NQ_V)S.vx=Math.sign(S.vx)*NQ_V;
let dep=0;if(S.pf>=0){const e=L.E[S.pf],a=nqOu(e,S.t-1),b=nqOu(e,S.t);dep=b[0]-a[0];S.y=b[1]-H}else if(S.gr&&S.su===12)dep=.75;else if(S.gr&&S.su===13)dep=-.75;
if(S.buf&&(S.gr||S.coy)){S.vy=-NQ_SAUT;S.gr=0;S.coy=0;S.buf=0;S.sa=1;S.pf=-1;S.ev.push('saut')}else if(S.buf&&S.bl&&!S.dj&&!S.gr){S.vy=-4.6;S.dj=1;S.buf=0;S.sa=1;S.ev.push('saut2')}
if(!I.s&&S.sa&&S.vy<-1.9)S.vy=-1.9;S.vy=Math.min(4.6,S.vy+(S.vy<0?.2:.32));
/* gauche et droite */
let nx=S.x+S.vx+dep;const y0=Math.floor(S.y/C),y1=Math.floor((S.y+H-.01)/C);const bute=x=>{for(let y=y0;y<=y1;y++)if(nqDur(S,L,x,y))return true;return false};
if(nx>S.x){const c=Math.floor((nx+W-.01)/C);if(bute(c)&&!bute(Math.floor((S.x+W-.01)/C))){nx=c*C-W;S.vx=0}}else if(nx<S.x){const c=Math.floor(nx/C);if(bute(c)&&!bute(Math.floor(S.x/C))){nx=(c+1)*C;S.vx=0}}
S.x=nx;
/* haut et bas */
const av=S.y+H,ny=S.y+S.vy,etait=S.gr;S.gr=0;let pf=-1;
if(S.vy>=0){const r=Math.floor((ny+H)/C),a=Math.floor((S.x+1)/C),b=Math.floor((S.x+W-1.01)/C);let sol=0,ce=-1;
if(av<=r*C+.01||nqCliSort(S,L,a,b,r))for(let x=a;x<=b;x++){const k=nqT(S,L,x,r);if(k===3||nqDur(S,L,x,r)){if(!sol||x===Math.floor((S.x+W/2)/C)){sol=k;ce=x}}}
let top=sol?r*C:1e9;for(const i of L.pl){const e=L.E[i];if(S.x+W<Math.min(e.a,e.b)||S.x>Math.max(e.a,e.b)+e.l*C)continue;const p=nqOu(e,S.t),q=nqOu(e,S.t-1);if(S.x+W>p[0]+1&&S.x<p[0]+e.l*C-1&&av<=q[1]+3&&ny+H>=p[1]-.5&&p[1]<top){top=p[1];pf=i;sol=3}}
if(sol){S.y=top-H;if(sol===11){S.vy=-NQ_RES;S.sa=0;S.dj=0;S.mod['r']=S.t;S.ev.push('ressort')}else{if(!etait&&S.vy>2.5)S.ev.push('sol');S.vy=0;S.gr=1;S.dj=0;S.sa=0;S.su=sol;if(sol===10&&pf<0){for(let x=a;x<=b;x++)if(nqT(S,L,x,r)===10){const i=r*L.w+x;if(S.cr[i]===undefined||S.t-S.cr[i]>=NQ_REV){S.cr[i]=S.t;S.ev.push('craque')}}}}}else S.y=ny}
else{const r=Math.floor(ny/C),a=Math.floor((S.x+.5)/C),b=Math.floor((S.x+W-.51)/C),c=Math.floor((S.x+W/2)/C);let bl=[];for(let x=a;x<=b;x++)if(nqDur(S,L,x,r))bl.push(x);
if(bl.length&&S.y>=(r+1)*C-.5){/* coin de caisse frôlé : on glisse à côté */
const g=a*C+C-S.x,d=S.x+W-b*C;if(bl.length===1&&a!==b&&(bl[0]===a?g:d)<=4.5){S.x=bl[0]===a?a*C+C:b*C-W;S.y=ny}else{const x=bl.includes(c)?c:bl[0];S.y=(r+1)*C;S.vy=.4;S.sa=0;nqTape(S,L,x,r)}}else S.y=ny}
S.pf=pf;if(S.gr)S.coy=7;else if(S.coy)S.coy--;
/* cases touchées */
for(let y=Math.floor(S.y/C);y<=Math.floor((S.y+H-.01)/C);y++)for(let x=Math.floor(S.x/C);x<=Math.floor((S.x+W-.01)/C);x++){const k=nqT(S,L,x,y),i=y*L.w+x;if(k===18){S.mod[i]=0;S.co++;S.ev.push('sou:'+i)}else if(k===19){S.mod[i]=0;const j=L.et.indexOf(i);S.st|=1<<j;S.ev.push('etoile:'+i)}
else if(k===4){if(nqTouche(S.x,S.y,W,H,x*C+3,y*C+7,10,9))nqMal(S,'pics')}else if(k===20){if(nqTouche(S.x,S.y,W,H,x*C+3,y*C,10,8))nqMal(S,'pics')}else if(k===14&&S.y+H>y*C+6)nqMal(S,'trou')}
if(S.y>NQ_H*C+6)nqMal(S,'trou');
/* bêtes et pièges */
const M=S.marge||0;for(let i=0;i<L.E.length&&!S.fin;i++){const e=L.E[i];if(Math.abs(e.a-S.x)>300||e.k==='p'||S.mo[i]!==undefined)continue;
if(e.k==='d'){if(S.dr[i]===undefined){if(S.x+W/2>e.a-22&&S.x+W/2<e.a+30&&S.y>e.y)S.dr[i]=S.t,S.ev.push('craque')}else if(S.t-S.dr[i]>150)delete S.dr[i];const p=nqGoutte(S,e,i);if(p[3]&&nqTouche(S.x,S.y,W,H,p[0]+4-M,p[1]+1,8+2*M,13+M))nqMal(S,'pierre');continue}
const p=nqOu(e,S.t);if(p[3]!==1)continue;
if(e.k==='s'){const cx=S.x+W/2-p[0]-8,cy=S.y+H/2-p[1]-8,r=e.r+4+M;if(cx*cx+cy*cy<r*r)nqMal(S,'scie');continue}
if(e.k==='j'){if(nqTouche(S.x,S.y,W,H,p[0]+4-M,p[1],8+2*M,e.h))nqMal(S,'jet');continue}
if(e.k==='c'){if(nqTouche(S.x,S.y,W,H,p[0]+3-M,p[1]+3-M,9+2*M,9+M))nqMal(S,'boule');continue}
if(!nqTouche(S.x,S.y,W,H,p[0]+2-M,p[1]+2-M,10+2*M,12+M))continue;
const q=nqOu(e,S.t-1);if(e.k!=='q'&&S.y+H<=p[1]+10&&(S.vy>0||av<=q[1]+4)){S.mo[i]=S.t;S.vy=I.s?-NQ_SAUT:-3.4;S.sa=I.s;S.dj=0;S.gr=0;S.co+=1;S.ev.push('tue:'+i)}else nqMal(S,'bete')}
if(L.bo&&!S.fin)nqGrand(S,L,I);
if(S.mu!==null&&!S.fin){S.mu=Math.max(S.mu+L.ch,S.x-13*C);if(S.x+3<S.mu)nqMal(S,'tempete')}
L.cp.forEach((c,k)=>{if(S.cp<k+1&&S.x+W/2>=c*C&&S.x<c*C+48){S.cp=k+1;S.ev.push('fanal')}});
if(!S.fin&&S.x+W/2>L.fx*C+8&&(!L.bo||S.b&&S.b.pv<=0)){S.fin='ok';S.ev.push('ok')}}
/* une dalle qui reparaît sous les pieds soulève un peu le joueur au lieu de le laisser passer au travers */
const nqCliSort=(S,L,a,b,r)=>{for(let x=a;x<=b;x++){const k=nqT(S,L,x,r);if((k===15||k===16||k===10)&&S.y+NQ_HT<r*NQ_C+6)return true}return false};
/* grand adversaire : c charge, s saute, v vole et plonge ; ti = il lance aussi. Trois coups sur la tête ou plus */
function nqGrand(S,L,I){const D=L.bo,C=NQ_C,B=NQ_BO,g=D.y-B;let b=S.b;if(!b){if(S.x<D.x0+3*C)return;b=S.b={x:D.x1-B-8,y:g,vx:0,vy:0,pv:D.pv,inv:0,ph:0,tm:50,d:-1,k:0,P:[]};S.ev.push('grand')}
if(b.pv<=0)return;const vi=D.v*(1+.14*(D.pv-b.pv)),mi=b.x+B/2,jx=S.x+5;if(b.inv)b.inv--;b.tm--;
const tir=()=>{if(D.ti&&b.k%2===0){const s=jx<mi?-1:1;b.P.push([mi-4,D.y-(D.m==='v'?B+C*3:14),s*(1.1+.2*vi),D.m==='v'?1:0]);S.ev.push('tir')}};
if(D.m==='c'){if(b.ph===0){b.d=jx<mi?-1:1;if(b.tm<=0){b.ph=1;b.k++;tir();b.vx=b.d*1.35*vi}}else{b.x+=b.vx;if(b.x<=D.x0+2||b.x>=D.x1-B-2){b.x=Math.max(D.x0+2,Math.min(D.x1-B-2,b.x));b.ph=0;b.tm=Math.round(64/vi);S.ev.push('boum')}}}
else if(D.m==='s'){if(b.ph===0){b.d=jx<mi?-1:1;if(b.tm<=0){b.ph=1;b.k++;tir();b.vy=-4.8;b.vx=Math.max(-1.7,Math.min(1.7,(jx-mi)/50))}}else{b.vy+=.2;b.y+=b.vy;b.x=Math.max(D.x0+2,Math.min(D.x1-B-2,b.x+b.vx));if(b.y>=g){b.y=g;b.vy=0;b.ph=0;b.tm=Math.round(52/vi);S.ev.push('boum')}}}
else{const ha=g-5.2*C;if(b.ph===0){b.y+=(ha-b.y)*.06;b.d=jx<mi?-1:1;b.x=Math.max(D.x0+2,Math.min(D.x1-B-2,b.x+b.d*.9*vi));if(b.tm<=0&&(Math.abs(jx-mi)<26||b.tm<-150)){b.ph=1;b.tm=24;b.k++;tir()}}else if(b.ph===1){if(b.tm<=0){b.y+=3.1;if(b.y>=g){b.y=g;b.ph=2;b.tm=Math.round(62/vi);S.ev.push('boum')}}}else if(b.tm<=0){b.ph=0;b.tm=Math.round(110/vi)}}
b.P=b.P.filter(p=>{p[0]+=p[2];if(p[3])p[1]=Math.min(D.y-9,p[1]+1.2);if(nqTouche(S.x,S.y,10,NQ_HT,p[0]+1,p[1]+1,7,7))nqMal(S,'boule');return p[0]>D.x0-10&&p[0]<D.x1+4});
if(!b.inv&&!S.fin&&nqTouche(S.x,S.y,10,NQ_HT,b.x+3,b.y+3,B-6,B-4)){if(S.vy>0&&S.y+NQ_HT<=b.y+15){b.pv--;b.inv=75;S.vy=-5;S.sa=0;S.gr=0;S.dj=0;S.vx=(jx<mi?-1:1)*1.8;S.ev.push('coup');if(b.pv<=0){b.P=[];b.t=S.t;D.po.forEach(i=>S.mod[i]=0);S.co+=20;S.ev.push('vaincu')}}else nqMal(S,'bete')}}
