/* النقّاز : règles du jeu de plateforme, sans écran (étapes js/95, dessins js/96, son js/97, page js/98). Le genre « courir et sauter » est à tout le monde ; le héros, les mondes, les étapes, les dessins et la musique sont d’ici, rien n’est repris d’un jeu du commerce.
   Unités : 16 px par case, 60 pas par seconde, y vers le bas. Une étape (nqNiv(n)) ne change jamais ; l’état S est petit et en JSON.
   Tout ce qui bouge (bêtes, planches, jets…) est une fonction du temps S.t (nqOu) : même étape, même rythme sur tous les téléphones, et l’essayeur automatique (tools/naqqaz-etapes.cjs) peut revenir en arrière sans rien recopier. Seuls le grand adversaire (S.b) et la tempête (S.mu) ont une mémoire. */
const NQ_C=16,NQ_H=15,NQ_N=200,NQ_PM=20,NQ_L=10,NQ_HT=14;
/* cases : 1 terre, 2 pierre, 3 planche (on la traverse par-dessous), 4 épines, 5 caisse, 6 jarre à dirhams, 7 jarre au thé (protection), 8 jarre vide, 9 glace, 10 planche qui tombe, 11 ressort, 12/13 tapis vers la droite/gauche, 14 eau ou feu, 15/16 dalles qui paraissent à tour de rôle, 17 jarre à la babouche (double saut), 18 dirham, 19 étoile, 20 épines du plafond, 21 porte du grand adversaire, 22 jarre à l’arme du monde */
const NQ_DUR=new Set([1,2,5,6,7,8,9,10,11,12,13,17,21,22]);
const NQ_V=1.8,NQ_SAUT=5.25,NQ_RES=7.3,NQ_CLI=230,NQ_TOM=30,NQ_REV=210;
const nqT=(S,L,x,y)=>{if(x<0||x>=L.w)return 2;if(y<0||y>=NQ_H)return 0;const i=y*L.w+x,m=S.mod[i];return m===undefined?L.T[i]:m};
/* dalle présente ? la première moitié du tour pour 15, l’autre pour 16 */
const nqCli=(t,k)=>(t%NQ_CLI<NQ_CLI/2)===(k===15);
const nqDur=(S,L,x,y)=>{const k=nqT(S,L,x,y);if(k===10){const c=S.cr[y*L.w+x];return!(c!==undefined&&S.t-c>NQ_TOM&&S.t-c<NQ_REV)}return k===15||k===16?nqCli(S.t,k):NQ_DUR.has(k)};
/* bêtes propres à un monde, k:'n', numéro g = monde × 2 + (0|1) : nom, façon d’attaquer (dite au joueur) */
const NQ_NV=[['قرد السوق','كيرمي البرتقال من فوق'],['مول الطبل','الدقة ديالو كتجري فالأرض من الجهتين'],['الحلوف','كيشوفك، كينفخ، وكيجري عليك'],['الرتيلة','كتهبط وكتطلع فالخيط'],['دودة الرمل','كتخرج من تحت الرملة'],['العقاب','كيهبط من السما وكيرجع'],['الشبح','كيبان وكيغبر: دوز ملي يغبر'],['قنفد البلور','كيرمي الشوك لفوق، وما كيتنقزش عليه'],['الأخطبوط','كيبزق الحبر: مرة لفوق مرة لتحت'],['قنديل البحر','ملي يشعل بالضو ما تقيسوش'],['البلارج','كيطيّح البيض'],['الجني','كيتنقل من بلاصة لبلاصة'],['راجل الثلج','كيرمي كورة كتنقز'],['ديب الثلج','كيقفز قفزة طويلة'],['روبو الليزر','الخط الحمر كيعلمك قبل الليزر'],['الدرون','كيطيّح قنابل كيتفركعو'],['السحابة الغضبانة','البرق كيهبط من تحتها'],['حارس النجوم','جوج كور كيدورو بيه'],['حارس القصبة','ملي يهز الدرع ما تنقزش عليه'],['التنين الصغير','كينفخ العافية قدامو']];
const NQ_IMM=new Set([0,1,7,8,12,14,19]);/* celles qui ne bougent pas */
/* armes, une par monde : nom, pas entre deux tirs, ce qu’elle fait */
const NQ_AR=[['المقلاع',20,'حجرة سريعة نيشان'],['العصا الراجعة',44,'كتمشي وكترجع، وكتضرب فالجوج'],['دوامة الرمل',52,'كتجري على الأرض وكتدي كلشي'],['البلورة النقازة',30,'كتنقز من الأرض والحيوط'],['فقاعة البحر',30,'كتشد العدو وكتعطيك 3 دراهم'],['الحمامة',46,'كتقلب على العدو بوحدها'],['كورة الثلج',26,'كتجمد العدو 5 ثواني'],['الشرارة',36,'كتدوز من عدو لعدو'],['ثلاثة ديال النجوم',38,'ثلاثة فمرة، ف3 جهات'],['الفانوس',52,'كيطيح وكيشعل العافية فالأرض']];
/* où est une chose au temps t : [x, y, sens, active]. x, y = coin haut gauche */
function nqOu(e,t){t+=e.f||0;if(e.k==='k'||e.k==='q'){const l=e.b-e.a;if(l<=0)return[e.a,e.y,1,1];const p=t*e.v%(2*l);return p<l?[e.a+p,e.y,1,1]:[e.b-(p-l),e.y,-1,1]}
if(e.k==='h'){const p=t%220,s=p<110?1:-1,q=p%110,r=q<56?0:(q-56)/54,x=s>0?e.a+(e.b-e.a)*r:e.b-(e.b-e.a)*r;return[x,e.y-4*e.ht*r*(1-r),s,1]}
if(e.k==='o'){const l=e.b-e.a,p=l?t*e.v%(2*l):0,s=p<l||!l?1:-1;return[l?(p<l?e.a+p:e.b-(p-l)):e.a,e.y+Math.sin(t*(e.w||.05))*e.am,s,1]}
if(e.k==='p'||e.k==='s'){const r=.5-.5*Math.cos(2*Math.PI*t/e.P);return[e.a+(e.b-e.a)*r,e.y+(e.z-e.y)*r,1,1]}
if(e.k==='n'){const g=e.g,l=e.b-e.a,P=e.P,p=t%P;if(NQ_IMM.has(g))return[e.a,e.y,-1,g===7?3:1];if(g===2)return[e.b,e.y,-1,1];if(g===3)return[e.a,e.y+(e.z-e.y)*(.5-.5*Math.cos(2*Math.PI*t/P)),-1,1];if(g===4)return[e.a,e.y+(p<8?14-p*1.75:0),-1,p<P*.45?1:p>P-32?2:0];
if(g===5){const q=t%(2*P)/P,s=q<1?-1:1,r=q<1?1-q:q-1,h=Math.sin(Math.PI*r);return[e.a+l*r,e.y+(e.z-e.y)*h*h,s,1]}
if(g===9){return[e.a,e.y+Math.sin(t*.028)*e.am,-1,p<P*.4?3:p>P-24?4:1]}/* 4 : va s’allumer */
if(g===11){const i=Math.floor(t/P)%4,x=[e.b,e.a,e.a+l/2,e.b-l/4][i];return[x,e.y,-1,p<30?2:p>P-14?0:1]}
if(g===13){const r=p<P*.6?0:(p-P*.6)/(P*.4),s=Math.floor(t/P)%2?1:-1;return[s<0?e.b-l*r:e.a+l*r,e.y-4*30*r*(1-r),s,1]}
if(g===17)return[e.a,e.y+Math.sin(t*.04)*5,-1,1];
const q=l>0?t*e.v%(2*l):0,s=q<l?1:-1,x=s>0?e.a+q:e.b-(q-l);if(g===6)return[x,e.y+Math.sin(t*.06)*4,s,p<P*.5?1:p>P-28?2:0];if(g===18)return[x,e.y,s,p<P*.45?3:1];return[x,e.y,s,1]}
if(e.k==='j'){const p=t%e.P;return[e.a,e.y,1,p<e.P*.45?1:p>e.P-26?2:0]}/* 2 = il prévient */
if(e.k==='c'){const p=t%e.P*e.v;return[e.a-p,e.y,-1,p>6&&p<e.po?1:0]}
return[e.a,e.y,1,1]}
/* ce que lance ou allume une bête de monde : [[x, y, l, h, genre, 1 = il blesse | 0 = il prévient]…] */
function nqAtt(e,t){const g=e.g,T=t+(e.f||0),P=e.P,p=T%P,a=e.a,y=e.y,Y=y+14,n=Math.floor(T/P);
if(g===0){if(p>=70)return[];const r=p/70,s=n%3===2?1:-1;return[[a+3+s*e.d*r,y-4-176*r*(1-r)+r*9,8,8,'orange',1]]}
if(g===1){if(p>62)return[];const d=10+p*1.5;return[[a+3-d,Y-9,8,9,'onde',1],[a+3+d,Y-9,8,9,'onde',1]]}
if(g===7){if(p>60)return[];return[-1.1,0,1.1].map(v=>[a+4+v*p,y-3.2*p+.055*p*p,6,8,'eclat',1])}
if(g===8)return p>90?[]:[[a-6-p*1.5,n%2?y-15:y+4,8,8,'encre',1]];
if(g===10||g===15){const x=nqOu(e,t-p)[0]+3,z=Y+.08*p*p,L=e.z-8;if(z<L)return[[x,z,8,8,g===10?'oeuf':'bombe',1]];if(g===15&&p<Math.sqrt((L-Y)/.08)+17)return[[x-13,e.z-20,34,20,'boum',1]];return[]}
if(g===12)return p>104?[]:[[a-6-p*1.35,Y-10-Math.abs(Math.sin(p*.1))*22,10,10,'neige',1]];
if(g===14)return p<P*.35?[[a-e.po,y+3,e.po,5,'laser',1]]:p>P-36?[[a-e.po,y+3,e.po,5,'laser',0]]:[];
if(g===16){const x=nqOu(e,t)[0];return p<P*.28?[[x+3,Y,8,e.z-Y,'foudre',1]]:p>P-32?[[x+3,Y,8,e.z-Y,'foudre',0]]:[]}
if(g===17){const c=nqOu(e,t);return[0,Math.PI].map(d=>[c[0]+3+26*Math.cos(T*.05+d),c[1]+3+26*Math.sin(T*.05+d),8,8,'orbe',1])}
if(g===19)return p<P*.35?[[a-44,y+1,44,11,'flamme',1]]:p>P-28?[[a-44,y+1,44,11,'flamme',0]]:[];return[]}
/* le sanglier attend, souffle, charge puis revient à pied */
const nqSang=(d,e)=>{const l=e.b-e.a;if(d<28)return[e.b+(d%4<2?-1:1),e.y,-1,1];d-=28;const c=l/2.2;if(d<c)return[e.b-d*2.2,e.y,-1,1];d-=c;return d*.7<l?[e.a+d*.7,e.y,1,1]:null};
/* le temps d’une bête : la neige l’arrête, puis elle reprend où elle en était */
const nqTe=(S,i)=>S.t-(S.dec[i]||0);
const nqPos=(S,e,i)=>{if(e.g===2&&e.k==='n'&&S.dr[i]!==undefined)return nqSang(nqTe(S,i)-S.dr[i],e)||nqOu(e,0);return nqOu(e,nqTe(S,i))};
/* goutte de pierre ou pot de fleurs : tremble, puis tombe */
const nqGoutte=(S,e,i)=>{const c=S.dr[i];if(c===undefined)return[e.a,e.y,0,1];const d=S.t-c;if(d<20)return[e.a+(d%4<2?-1:1),e.y,0,1];const y=e.y+.14*(d-20)*(d-20)/1.4;return[e.a,Math.min(y,e.z),0,y<e.z?1:0]};
const NQ_BO=30;/* taille du grand adversaire */
function nqPartie(n,o){const L=nqNiv(n);o=Object.assign({},o);/* partie gardée d’une version d’avant */if(o.cp>L.cp.length)o.cp=L.cp.length;if(o.cp&&o.ar===undefined)o.ar=L.m+1;const c=o.cp?L.cp[o.cp-1]:null,x=c?c*NQ_C+3:L.sx,y=(c?L.cy[o.cp-1]:L.sy);
const S={n,t:0,x,y:y-NQ_HT,vx:0,vy:0,gr:1,fa:1,coy:0,buf:0,js:0,sa:0,su:1,pf:-1,inv:o.cp?60:0,bo:o.bo||0,bl:o.bl||0,dj:0,co:o.co||0,st:o.st||0,cp:o.cp||0,mod:{},cr:{},dr:{},mo:{},dec:{},fz:{},ar:o.ar||0,rt:0,Pr:[],b:null,mu:null,fin:'',ev:[]};
L.et.forEach((i,k)=>{if(S.st>>k&1)S.mod[i]=0});if(L.ch)S.mu=x-9*NQ_C;return S}
const nqTouche=(ax,ay,aw,ah,bx,by,bw,bh)=>ax<bx+bw&&bx<ax+aw&&ay<by+bh&&by<ay+ah;
function nqMal(S,k){if(S.fin||S.inv&&k!=='trou'&&k!=='tempete')return;if(S.bo&&k!=='trou'&&k!=='tempete'){S.bo=0;S.inv=100;S.ev.push('mal');return}S.fin=k;S.ev.push('mort')}
function nqTape(S,L,x,y){const i=y*L.w+x,k=nqT(S,L,x,y);if(k===5){S.mod[i]=0;S.ev.push('casse:'+i)}else if(k===6){S.mod[i]=8;S.co+=3;S.ev.push('jarre:'+i)}else if(k===7){S.mod[i]=8;S.bo=1;S.ev.push('the:'+i)}else if(k===17){S.mod[i]=8;S.bl=1;S.ev.push('babouche:'+i)}else if(k===22){S.mod[i]=8;S.ar=L.m+1;S.ev.push('arme:'+i)}else S.ev.push('toc');
if([5,6,7,17,22].includes(k))L.E.forEach((e,j)=>{if(S.mo[j]===undefined&&(e.k==='k'||e.k==='h')){const p=nqPos(S,e,j);if(Math.abs(p[0]+7-x*16-8)<14&&Math.abs(p[1]+12-y*16)<5){S.mo[j]=S.t;S.ev.push('tue:'+j)}}})}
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
if(S.fz[i]){if(S.fz[i]>S.t)S.dec[i]=(S.dec[i]||0)+1;else delete S.fz[i]}const gele=S.fz[i]!==undefined;
if(e.k==='n'){if(e.g===2){if(S.dr[i]===undefined){if(S.x>e.a-12&&S.x<e.b+4&&Math.abs(S.y-e.y)<34){S.dr[i]=nqTe(S,i);S.ev.push('craque')}}else if(!nqSang(nqTe(S,i)-S.dr[i],e))delete S.dr[i]}
if(!gele)for(const q of nqAtt(e,nqTe(S,i)))if(q[5]&&nqTouche(S.x,S.y,W,H,q[0]+1.5-M,q[1]+1.5-M,q[2]-3+2*M,q[3]-3+2*M))nqMal(S,'tir');if(S.fin)break}
if(gele&&e.k!=='s'&&e.k!=='j'&&e.k!=='c')continue;const p=nqPos(S,e,i),pique=e.k==='q'||e.k==='n'&&p[3]>=3&&p[3]!==4;if(p[3]!==1&&p[3]<3)continue;
if(e.k==='s'){const cx=S.x+W/2-p[0]-8,cy=S.y+H/2-p[1]-8,r=e.r+4+M;if(cx*cx+cy*cy<r*r)nqMal(S,'scie');continue}
if(e.k==='j'){if(nqTouche(S.x,S.y,W,H,p[0]+4-M,p[1],8+2*M,e.h))nqMal(S,'jet');continue}
if(e.k==='c'){if(nqTouche(S.x,S.y,W,H,p[0]+3-M,p[1]+3-M,9+2*M,9+M))nqMal(S,'boule');continue}
if(!nqTouche(S.x,S.y,W,H,p[0]+2-M,p[1]+2-M,10+2*M,12+M))continue;
const q=nqOu(e,nqTe(S,i)-1);if(!pique&&S.y+H<=p[1]+10&&(S.vy>0||av<=q[1]+4)){S.mo[i]=S.t;S.vy=I.s?-NQ_SAUT:-3.4;S.sa=I.s;S.dj=0;S.gr=0;S.co+=1;S.ev.push('tue:'+i)}else nqMal(S,'bete')}
if(!S.fin)nqArmes(S,L,I);if(L.bo&&!S.fin)nqGrand(S,L,I);
if(S.mu!==null&&!S.fin){S.mu=Math.max(S.mu+L.ch,S.x-13*C);if(S.x+3<S.mu)nqMal(S,'tempete')}
L.cp.forEach((c,k)=>{if(S.cp<k+1&&S.x+W/2>=c*C&&S.x<c*C+48){S.cp=k+1;S.ev.push('fanal')}});
if(!S.fin&&S.x+W/2>L.fx*C+8&&(!L.bo||S.b&&S.b.pv<=0)){S.fin='ok';S.ev.push('ok')}}
/* une dalle qui reparaît sous les pieds soulève un peu le joueur au lieu de le laisser passer au travers */
const nqCliSort=(S,L,a,b,r)=>{for(let x=a;x<=b;x++){const k=nqT(S,L,x,r);if((k===15||k===16||k===10)&&S.y+NQ_HT<r*NQ_C+6)return true}return false};
/* ---- armes ---- un projectile = [x, y, vx, vy, arme, âge, mémoire] ; centre en (x, y) */
const nqBlesse=(e,p)=>'kqhon'.includes(e.k)&&p[3]!==0&&p[3]!==2;
function nqTue(S,i,ar){S.mo[i]=S.t;S.co+=ar===4?3:1;S.ev.push('tue:'+i)}
function nqVise(S,L,x,y,r,s){let m=null,d=r;for(let i=0;i<L.E.length;i++){const e=L.E[i];if(S.mo[i]!==undefined||Math.abs(e.a-x)>320)continue;const p=nqPos(S,e,i);if(!nqBlesse(e,p)||S.fz[i])continue;const X=p[0]+7,Y=p[1]+7,q=Math.hypot(X-x,Y-y);if(q<d&&(!s||(X-x)*s>-6)){d=q;m=[X,Y,i]}}
const b=S.b;if(b&&b.pv>0){const X=b.x+15,Y=b.y+15,q=Math.hypot(X-x,Y-y);if(q<d+14&&(!s||(X-x)*s>-6))m=[X,Y,-1]}return m}
/* une arme lente blesse plus : trois secondes de tir sans rien rater valent un saut sur la tête */
function nqToucheG(S,L,a){const b=S.b;if(b.inv)return;b.hw=(b.hw||0)+(a===8?.42:a===1||a===2?.6:a>9?.4:NQ_AR[a][1]/30);S.ev.push('piq');if(b.hw>=6){b.hw=0;b.inv=45;nqCoupG(S,L)}}
function nqArmes(S,L,I){const C=NQ_C;if(S.rt)S.rt--;if(I.f&&S.ar&&!S.rt){const a=S.ar-1,s=S.fa,x=S.x+5+s*7,y=S.y+5;S.rt=NQ_AR[a][1];S.ev.push('lance');
if(a===7){let q=nqVise(S,L,x,y,92,s);const T=[[x,y]];for(let k=0;q&&k<3;k++){T.push([q[0],q[1]]);if(q[2]<0){nqToucheG(S,L,7);break}nqTue(S,q[2],7);q=nqVise(S,L,q[0],q[1],64,0)}if(T.length<2)T.push([x+s*40,y]);S.ch={t:S.t,T}}
else if(a===8)for(const v of[-1.3,0,1.3])S.Pr.push([x,y,s*3.1,v,a,0,0]);
else S.Pr.push(a===0?[x,y,s*4.2,-.35,a,0,0]:a===1?[x,y,s*3.6,0,a,0,s]:a===2?[x,S.y+7,s*2.1,0,a,0,0]:a===3?[x,y,s*2.7,-1.6,a,0,0]:a===4?[x,y,s*1.9,-.1,a,0,0]:a===5?[x,y,s*2.4,-.8,a,0,0]:a===6?[x,y,s*2.9,-1.5,a,0,0]:[x,y,s*2,-2.6,a,0,0])}
if(!S.Pr.length)return;const dur=(x,y)=>nqDur(S,L,Math.floor(x/C),Math.floor(y/C));
S.Pr=S.Pr.filter(p=>{const a=p[4];p[5]++;let vie=p[5]<[60,90,95,110,80,110,70,0,60,70,95][a];
if(a===1){p[2]-=p[6]*.09;p[0]+=p[2];p[1]+=p[5]>40?(S.y+6-p[1])*.12:0;if(p[5]>44&&Math.abs(p[0]-S.x-5)<9)vie=false}
else if(a===2){p[3]=Math.min(4,p[3]+.3);if(dur(p[0]+p[2]+Math.sign(p[2])*5,p[1])){if(!dur(p[0]+p[2]+Math.sign(p[2])*5,p[1]-C))p[1]-=C;else vie=false}p[0]+=p[2];p[1]+=p[3];const r=Math.floor((p[1]+7)/C);if(dur(p[0],p[1]+7)||nqT(S,L,Math.floor(p[0]/C),r)===3){p[1]=r*C-7;p[3]=0}}
else if(a===3){p[3]+=.13;if(dur(p[0]+p[2],p[1]))p[2]*=-1;else p[0]+=p[2];if(dur(p[0],p[1]+p[3]))p[3]=p[3]>0?-2.7:.4;else p[1]+=p[3]}
else if(a===5){const q=nqVise(S,L,p[0],p[1],170,p[5]<20?Math.sign(p[2]):0);if(q){const d=Math.hypot(q[0]-p[0],q[1]-p[1])||1;p[2]+=((q[0]-p[0])/d*3-p[2])*.16;p[3]+=((q[1]-p[1])/d*3-p[3])*.16}p[0]+=p[2];p[1]+=p[3]}
else if(a===10){/* feu posé */}
else{p[3]+=a===0?.035:a===6?.12:a===9?.17:a===4?-.012:0;p[0]+=p[2];p[1]+=p[3];if(dur(p[0],p[1])){if(a===9){p[4]=10;p[5]=0;const r=Math.floor(p[1]/C);p[1]=(p[3]>0?r:Math.floor((p[1]-p[3])/C)+1)*C-6;p[0]-=p[3]>0?0:p[2];S.ev.push('feu')}else vie=false}}
if(!vie||p[1]>NQ_H*C+20)return false;const R=a===10?13:a===2?9:a===4?8:6;
for(let i=0;i<L.E.length;i++){const e=L.E[i];if(S.mo[i]!==undefined||Math.abs(e.a-p[0])>300||S.fz[i])continue;const q=nqPos(S,e,i);if(!nqBlesse(e,q)||!nqTouche(p[0]-R,p[1]-R,2*R,2*R,q[0]+1,q[1]+1,12,12))continue;
if(e.k==='n'&&e.g===18&&q[3]===3&&(p[0]-q[0]-7)*q[2]>0&&a!==1&&a!==10&&a!==5){S.ev.push('toc');return false}/* le bouclier */
if(a===6){S.fz[i]=S.t+300;S.ev.push('gele')}else nqTue(S,i,a);if(a!==1&&a!==2&&a!==10)return false}
const b=S.b;if(b&&b.pv>0&&nqTouche(p[0]-R,p[1]-R,2*R,2*R,b.x+3,b.y+3,24,26)){if(a===1||a===2||a===10){if(p[5]%14===1)nqToucheG(S,L,a)}else{nqToucheG(S,L,a);return false}}return true})}
/* grand adversaire : c charge, s saute, v vole et plonge ; sp = son attaque à lui, une par monde. Trois coups sur la tête ou plus.
   Ce qu’il lance, b.P = [x, y, vx, vy, genre, âge] : 0 file droit, 1 tombe puis file, 2 rebondit, 3 colonne qui sort du sol (prévient 38 pas), 4 tombe du ciel (prévient 30 pas) */
const nqCoupG=(S,L)=>{const b=S.b,D=L.bo;b.pv--;S.ev.push('coup');if(b.pv<=0){b.P=[];b.t=S.t;D.po.forEach(i=>S.mod[i]=0);S.co+=20;S.ev.push('vaincu')}};
const nqBPl=(p,g)=>p[4]===3?p[5]<38?0:1:p[4]===4&&p[5]<30?0:1;/* il blesse ? */
function nqGrand(S,L,I){const D=L.bo,C=NQ_C,B=NQ_BO,g=D.y-B;let b=S.b;if(!b){if(S.x<D.x0+3*C)return;b=S.b={x:D.x1-B-8,y:g,vx:0,vy:0,pv:D.pv,inv:0,ph:0,tm:50,d:-1,k:0,P:[]};S.ev.push('grand')}
if(b.pv<=0)return;const vi=D.v*(1+.14*(D.pv-b.pv)),mi=b.x+B/2,jx=S.x+5;if(b.inv)b.inv--;b.tm--;
const tir=()=>{if(b.k%2)return;const s=jx<mi?-1:1,v=1.1+.2*vi,Y=D.y-14,P=(x,y,vx,vy,k)=>b.P.push([Math.max(D.x0+2,Math.min(D.x1-10,x)),y,vx,vy,k,0]),h=b.y+20;S.ev.push('tir');
[()=>P(mi-4,Y,s*v,0,0),()=>{P(mi-4,Y,v,0,0);P(mi-4,Y,-v,0,0)},()=>P(jx-4,Y,0,0,3),()=>{for(const q of[-1,0,1])P(mi-4,h,q*1.1,1.2,1)},()=>P(mi-4,Y,s*v,-3,2),()=>{for(const q of[-44,0,44])P(jx-4+q,16,0,0,4)},()=>{P(mi-4,Y,s*v,-3,2);P(mi-4,Y,-s*v,-2.4,2)},()=>{P(jx-4,Y,0,0,3);P(jx-4+s*52,Y,0,0,3)},()=>{P(jx-4,Y,0,0,3);P(jx+44,16,0,0,4)},()=>{P(jx-4,Y,0,0,3);P(mi-4,Y,s*v,0,0)}][D.sp]()};
if(D.m==='c'){if(b.ph===0){b.d=jx<mi?-1:1;if(b.tm<=0){b.ph=1;b.k++;tir();b.vx=b.d*1.35*vi}}else{b.x+=b.vx;if(b.x<=D.x0+2||b.x>=D.x1-B-2){b.x=Math.max(D.x0+2,Math.min(D.x1-B-2,b.x));b.ph=0;b.tm=Math.round(64/vi);S.ev.push('boum')}}}
else if(D.m==='s'){if(b.ph===0){b.d=jx<mi?-1:1;if(b.tm<=0){b.ph=1;b.k++;tir();b.vy=-4.8;b.vx=Math.max(-1.7,Math.min(1.7,(jx-mi)/50))}}else{b.vy+=.2;b.y+=b.vy;b.x=Math.max(D.x0+2,Math.min(D.x1-B-2,b.x+b.vx));if(b.y>=g){b.y=g;b.vy=0;b.ph=0;b.tm=Math.round(52/vi);S.ev.push('boum')}}}
else{const ha=g-5.2*C;if(b.ph===0){b.y+=(ha-b.y)*.06;b.d=jx<mi?-1:1;b.x=Math.max(D.x0+2,Math.min(D.x1-B-2,b.x+b.d*.9*vi));if(b.tm<=0&&(Math.abs(jx-mi)<26||b.tm<-150)){b.ph=1;b.tm=24;b.k++;tir()}}else if(b.ph===1){if(b.tm<=0){b.y+=3.1;if(b.y>=g){b.y=g;b.ph=2;b.tm=Math.round(62/vi);S.ev.push('boum')}}}else if(b.tm<=0){b.ph=0;b.tm=Math.round(110/vi)}}
b.P=b.P.filter(p=>{p[5]++;p[0]+=p[2];const k=p[4];if(k===1)p[1]=Math.min(D.y-9,p[1]+1.2);else if(k===2){p[3]+=.14;p[1]+=p[3];if(p[1]>D.y-9){p[1]=D.y-9;p[3]=-3}}else if(k===4&&p[5]>=30){p[3]+=.12;p[1]+=p[3]}
if(k===3){if(p[5]>=38&&nqTouche(S.x,S.y,10,NQ_HT,p[0]-1,D.y-58,10,58))nqMal(S,'tir');return p[5]<60}if(nqBPl(p)&&nqTouche(S.x,S.y,10,NQ_HT,p[0]+1,p[1]+1,7,7))nqMal(S,'boule');return p[0]>D.x0-10&&p[0]<D.x1+4&&p[1]<D.y&&p[5]<420});
if(!b.inv&&!S.fin&&nqTouche(S.x,S.y,10,NQ_HT,b.x+3,b.y+3,B-6,B-4)){if(S.vy>0&&S.y+NQ_HT<=b.y+15){b.inv=75;S.vy=-5;S.sa=0;S.gr=0;S.dj=0;S.vx=(jx<mi?-1:1)*1.8;nqCoupG(S,L)}else nqMal(S,'bete')}}
