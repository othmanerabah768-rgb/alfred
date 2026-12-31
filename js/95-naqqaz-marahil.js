/* النقّاز : les 200 étapes, fabriquées à partir de leur numéro (aucune donnée à charger, toujours les mêmes). Une étape = une suite de passages (NQ_G) choisis dans ceux de son monde ; chaque monde apporte du nouveau, puis mélange avec l’ancien.
   Étape 10 d’un monde : la tempête poursuit le joueur. Étape 20 : le grand adversaire du monde.
   Après tout changement ici ou dans js/94 : node tools/naqqaz-etapes.cjs. Il joue chaque étape (jusqu’à la porte, en passant par les trois étoiles) et retire au sort celles qui bloquent ou qui ressemblent trop à une autre (NQ_RE). */
const NQ_RE={15:1,20:2,47:1,51:1,53:2,55:1,72:1,86:1,87:1,91:1,92:1,93:4,95:2,96:2,97:2,98:2,99:1,120:5,131:1,147:1,152:1,154:2,155:1,156:1,159:3,160:11,161:1,167:1,171:1,174:1,175:1,183:1,189:1,195:2,200:3};
/* nom, passages courants, passages nouveaux, bêtes [k marche, q pique, h saute], sol glissant, eau ou feu au fond, grand adversaire {m façon, sp son attaque, v vitesse, pv coups} */
const NQ_M=[
['المدينة القديمة',['plat','marches','trous','blocs'],['piliers','haut','cave'],'kk',0,0,{m:'c',v:.8,pv:3,sp:0}],
['غابة الأرز',['plat','marches','trous','blocs','haut'],['ressort','oiseaux','pont'],'kh',0,0,{m:'s',v:.85,pv:3,sp:1}],
['الصحرا',['plat','trous','haut','piliers','oiseaux'],['tombe','pics','ressort'],'kq',0,0,{m:'c',v:1,pv:3,sp:2}],
['المغارة',['marches','blocs','pont','cave','piliers'],['plafond','pics','gouttes'],'kqo',0,1,{m:'v',v:.85,pv:3,sp:3}],
['شط البحر',['plat','pont','haut','oiseaux','tombe'],['mobile','canon','ressort'],'kq',0,1,{m:'c',v:1.1,pv:4,sp:4}],
['السطوح',['trous','pont','haut','blocs','oiseaux'],['ascens','gouttes','tour'],'kh',0,0,{m:'v',v:1,pv:4,sp:5}],
['جبال الأطلس',['plat','marches','trous','pont','pics'],['canon','mobile','gouttes'],'kqh',1,0,{m:'s',v:1,pv:4,sp:6}],
['المعمل',['blocs','piliers','mobile','tombe','plafond'],['tapis','jets','scies'],'kq',0,1,{m:'c',v:1.25,pv:4,sp:7}],
['فوق السحاب',['pont','oiseaux','ressort','tombe','haut'],['cligne','ascens','mobile'],'kho',0,0,{m:'v',v:1.2,pv:5,sp:8}],
['القصبة',['piliers','pics','canon','cave','tour','oiseaux'],['jets','scies','cligne','tapis','mobile','gouttes'],'kqh',0,1,{m:'s',v:1.25,pv:5,sp:9}]];
function nqHas(o){let t=o.g=(o.g+0x6D2B79F5)|0;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}
function nqBat(m,u,o){const B={T:[],E:[],et:[],cp:[],cy:[],g:11,u,m},R=B.R=n=>Math.floor(nqHas(o)*n),M=NQ_M[m];
const terre=()=>M[4]&&R(3)?9:1;let tr=1;
B.sol=(w,s)=>{if(s===undefined)s=tr;for(let i=0;i<w;i++){const c=new Uint8Array(NQ_H);for(let y=B.g;y<NQ_H;y++)c[y]=y===B.g?s:1;B.T.push(c)}};
B.vide=w=>{for(let i=0;i<w;i++){const c=new Uint8Array(NQ_H);if(M[5])c[14]=14;B.T.push(c)}};
B.neuf=()=>{tr=terre()};
B.x=()=>B.T.length;B.met=(x,y,k)=>{if(B.T[x]&&y>=0&&y<NQ_H)B.T[x][y]=k};B.lit=(x,y)=>B.T[x]?B.T[x][y]:0;
B.sous=(x,y)=>{if(!B.lit(x,y))B.met(x,y,18)};B.etoile=(x,y)=>B.et.push([x,y]);
B.niv=(d,mi,ma)=>{B.g=Math.max(mi||6,Math.min(ma||12,B.g+d))};
/* une bête sur un sol plat, des colonnes a à b comprises */
B.bete=(a,b,o)=>{if(b-a<2)return;o=o||{};const K=M[3].replace('o','');let k=o.k||K[R(K.length)];if(k==='q'&&u<.12)k='k';if(k==='h'&&b-a<3)k='k';const A=a*16+2,D=b*16+2,y=(o.y===undefined?B.g:o.y)*16-14,f=R(200);
if(k==='h'){const l=Math.min(3,b-a),s=a+R(b-a-l+1);B.E.push({k,a:s*16+2,b:(s+l)*16+2,y,ht:30+R(3)*6,f})}else B.E.push({k,a:A,b:D,y,v:+(.4+u*.35+R(4)*.08).toFixed(2),f})};
B.oiseau=(a,b,y,o)=>B.E.push(Object.assign({k:'o',a:a*16+2,b:b*16+2,y:y*16,am:4+R(8),w:+(.04+R(3)*.012).toFixed(3),v:+(.45+u*.45).toFixed(2),f:R(200)},o||{}));
B.planche=(x,y,x2,y2,l,P,f)=>B.E.push({k:'p',a:x*16,b:x2*16,y:y*16,z:y2*16,l,P,f:f||0});
B.arc=(x,y,n)=>{for(let i=0;i<n;i++)B.sous(x+i,y-(i>0&&i<n-1?1:0))};
return B}
/* passages : chacun commence et finit sur un sol sûr */
const NQ_G={
/* une bête propre au monde (NQ_NV), avec la place qu’il lui faut */
garde(B,R,u,g){const m=B.m;if(g===undefined)g=m===9&&!R(4)?R(18):m*2+R(2);const w=12+R(4),P=Math.round(150-u*30)+R(3)*8,f=R(200),E=(c,d,o)=>B.E.push(Object.assign({k:'n',g,a:c*16+1,b:d*16+1,y:B.g*16-14,P,f,v:+(.45+u*.3).toFixed(2)},o||{}));
if(g===9){B.sol(4);const x=B.x();B.vide(3);E(x+1,x+1,{y:(B.g-3)*16,am:20+R(10)});B.arc(x,B.g-5,3);B.etoile(x+1,B.g-5);B.sol(5);return}
B.sol(w);const x=B.x()-w,G=B.g;const y=G*16;
/* relief tiré au sort : marches de pierre aux deux bouts, planches, jarres et caisses au-dessus */
const marche=(c,h)=>{for(let j=1;j<=h;j++)B.met(c,G-j,2)};if(R(3))marche(x,1+R(2));if(R(3))marche(x+w-1,1+R(2));if(!R(3)&&g!==2&&g!==0)marche(x+1,1);
if(![3,5,10,15,16].includes(g)){const c=x+2+R(4),l=2+R(3);if(R(2)){const h=3+R(2);for(let i=0;i<l;i++){B.met(c+i,G-h,3);if(R(2))B.sous(c+i,G-h-1)}}else for(let i=0;i<l;i++)if(R(4))B.met(c+i,G-4,[5,5,6,2][R(4)])}else if(R(2)&&g!==5)B.met(x+3+R(w-6),G-4,[5,6][R(2)]);
B.etoile(x+3+R(3),G-6);B.etoile(x+w-4,G-5);
if(NQ_IMM.has(g)){E(x+w-3,x+w-3,{d:58+R(4)*10,po:(w-5)*16});if(g===7&&u>.4)E(x+4,x+4,{f:f+70});if(R(2))B.arc(x+3,G-2,4)}
else if(g===2||g===13||g===18||g===6||g===11){E(x+3,x+w-3,g===6?{y:y-18}:g===13?{P:P-30}:{});for(let i=3;i<w-2;i+=3)B.sous(x+i,G-1)}
else if(g===3){E(x+4,x+4,{y:Math.max(0,G-7)*16,z:y-15,P:P+20});E(x+w-4,x+w-4,{y:Math.max(0,G-7)*16,z:y-15,P:P+36,f:f+60})}
else if(g===4){for(let i=3;i<w-1;i+=u>.5?3:4)E(x+i,x+i,{f:f+i*17});for(let i=2;i<w;i+=3)B.sous(x+i,G-1)}
else if(g===5)E(x+1,x+w-2,{y:Math.max(1,G-7)*16,z:y-15,P:P+10});
else if(g===17){E(x+(w>>1),x+(w>>1),{y:y-46});B.arc(x+2,G-1,3)}
else{E(x+2,x+w-3,{y:Math.max(1,G-(g===16?6:7))*16,z:y,v:.4});B.arc(x+3,G-2,4)}},
plat(B,R,u){const w=7+R(5);B.sol(w);const x=B.x()-w;B.bete(x+2,x+w-2);if(u>.3&&w>8)B.bete(x+1,x+w-1);const k=R(3);if(k===0)B.arc(x+2,B.g-2,5);else if(k===1){B.met(x+4,B.g-4,6);B.sous(x+3,B.g-4);B.sous(x+5,B.g-4)}else for(let i=2;i<w-1;i+=2)B.sous(x+i,B.g-1);B.etoile(x+3+R(3),B.g-(k===1?6:5))},
marches(B,R,u){const n=3+R(3),s=B.g>9?-1:B.g<8?1:R(2)?1:-1;for(let i=0;i<n;i++){const d=(R(5)?s:-s)*(1+R(u>.25?3:2));B.niv(d);const w=2+R(4);B.sol(w);const x=B.x()-w;if(w>3&&R(3))B.bete(x,x+w-1);else B.sous(x+1,B.g-1);if(i===n-2)B.etoile(x+1,B.g-4)}B.sol(1)},
trous(B,R,u){const n=2+R(3);B.sol(2);for(let i=0;i<n;i++){const d=R(3)-1,g=2+R(u<.1?1:u<.45?2:3);const x=B.x();B.vide(d<0?Math.min(3,g):g);if(R(2))B.arc(x,B.g-3,g);if(i===1)B.etoile(x+(g>>1),B.g-4);B.niv(d);const w=2+R(4);B.sol(w);if(w>3&&u>.15&&R(2))B.bete(B.x()-w+1,B.x()-1)}},
blocs(B,R,u){const w=10+R(4),n=3+R(4),b=3+R(2);B.sol(w);const x=B.x()-w,p=R(n);let th=0;for(let i=0;i<n;i++){let k=[5,5,6,2][R(4)];if(i===p){k=u>.35&&!R(3)?17:7;th=1}B.met(x+b+i,B.g-4,k)}B.bete(x+1,x+w-1);if(u>.4)B.bete(x+1,x+w-1);if(n>3&&B.g>8){B.sous(x+b+1,B.g-5);B.sous(x+b+2,B.g-5);B.etoile(x+b+1+R(2),B.g-8)}else B.etoile(x+b+n+1,B.g-5)},
piliers(B,R,u){const n=2+R(3);B.sol(3);for(let i=0;i<n;i++){const h=1+R(u<.05?2:3),l=1+R(2);const x=B.x();B.sol(l,2);for(let a=0;a<l;a++)for(let y=B.g-h;y<=B.g;y++)B.met(x+a,y,2);if(i===n-1)B.etoile(x,B.g-h-4);else B.sous(x,B.g-h-2);const e=3+R(4);B.sol(e);if(i<n-1){if(u>.3&&e>3&&!R(3))for(let a=1;a<e-2;a++)B.met(x+l+a,B.g-1,4);else B.bete(x+l,x+l+e-1)}}B.sol(1)},
haut(B,R,u){while(B.g<9){B.niv(2);B.sol(2)}const w=11+R(5);B.sol(w);const x=B.x()-w;let a=x+1+R(2),y=B.g-3;const n=2+R(2);for(let i=0;i<n;i++){const l=2+R(3);for(let j=0;j<l;j++)B.met(a+j,y,3),j%2||B.sous(a+j,y-1);if(i===n-1)B.etoile(a+l-1,y-2);a+=l+1+R(2);if(a>x+w-2)break;y=Math.max(3,Math.min(B.g-3,y-[3,2,-1][R(3)]))}B.bete(x+2,x+w-2);if(u>.25)B.bete(x+2,x+w-2)},
cave(B,R,u){while(B.g>10){B.niv(-2);B.sol(2)}const g=B.g,w=6+R(4),dr=R(2);B.sol(2);const x=B.x();B.g=g+3;B.sol(w+2);B.g=g;/* une cave ouverte d’un seul côté, l’étoile au fond */for(let i=0;i<w;i++){const c=x+(dr?i+2:i);B.met(c,g,2);if(i%2)B.sous(c,g+2)}B.etoile(dr?x+w+1:x,g+2);if(u>.2)B.bete(x+(dr?2:1),x+w,{y:g+3,k:'k'});B.sol(3);if(!dr)B.sol(1)},
ressort(B,R,u){while(B.g<11){B.niv(2);B.sol(2)}B.sol(3);const x=B.x();B.sol(1);B.met(x,B.g-1,11);const h=5+R(2);for(let i=1;i<4;i++)B.sous(x,B.g-3-i);B.g-=h;const w=4+R(3);B.sol(w);B.etoile(x+(R(2)?0:1),Math.max(1,B.g-3));B.bete(x+2,x+w);if(R(2)){B.g+=3;B.sol(3)}},
oiseaux(B,R,u){const n=2+R(2);B.sol(2);for(let i=0;i<n;i++){const g=3+R(u>.4?2:1),x=B.x();B.vide(g);B.oiseau(x+(g>>1),x+(g>>1),B.g-3,{am:22+R(16),v:.5});if(!i)B.etoile(x+(g>>1),B.g-5);const w=3+R(3);B.sol(w);if(u>.5&&w>3)B.oiseau(x+g,x+g+w-1,B.g-4)}},
pont(B,R,u){const n=2+R(3);B.sol(2);let y=B.g;for(let i=0;i<n;i++){const e=2+R(u>.3?2:1);B.vide(e);const l=2+R(u>.6?2:3);y=Math.max(5,Math.min(12,y+[-2,-1,0,1,2][R(5)]));const x=B.x();B.vide(l);for(let a=0;a<l;a++)B.met(x+a,y,3);if(R(2))B.sous(x+(l>>1),y-1);if(i===n-1)B.etoile(x+(l>>1),y-4);if(u>.35&&!R(3))B.oiseau(x,x+l,y-4)}B.vide(2);B.g=Math.min(12,Math.max(6,y+R(2)));B.sol(3)},
tombe(B,R,u){const w=6+R(5);B.sol(2);const x=B.x();B.vide(w);let y=B.g;for(let i=1;i<w;i++){if(i%4===0&&R(3)){y=Math.max(6,Math.min(12,y+R(3)-1));continue}B.met(x+i,y,10);if(i%2)B.sous(x+i,y-1)}B.etoile(x+(w>>1),y-4);B.g=y;B.sol(3);if(u>.45)B.oiseau(x+1,x+w-1,Math.max(2,y-5))},
pics(B,R,u){const n=2+R(3);B.sol(2);for(let i=0;i<n;i++){const l=1+R(u<.2?2:3),x=B.x();B.sol(l);for(let a=0;a<l;a++)B.met(x+a,B.g-1,4);if(i===1)B.etoile(x+(l>>1),B.g-5);else B.arc(x,B.g-3,l);const w=3+R(3);B.sol(w);if(w>4&&u>.25)B.bete(x+l+1,x+l+w-1)}},
plafond(B,R,u){while(B.g<9){B.niv(2);B.sol(2)}const w=9+R(6);B.sol(2);const x=B.x();B.sol(w);for(let i=0;i<w;i++)for(let y=0;y<=B.g-5;y++)B.met(x+i,y,2);for(let i=2;i<w-2;i+=3+R(3)){if(R(2)&&i<w-3){B.met(x+i,B.g-1,4);if(u>.4)B.met(x+i+1,B.g-1,4)}else{B.met(x+i,B.g-4,20);B.met(x+i+1,B.g-4,20)}B.sous(x+i+2,B.g-1)}B.etoile(x+w-1,B.g-3);if(u>.3)B.oiseau(x+1,x+w-1,B.g-2,{am:5});B.sol(2)},
gouttes(B,R,u){const w=10+R(5);B.sol(w);const x=B.x()-w,t=Math.max(1,B.g-7);for(let i=2;i<w-1;i+=2+R(3)){B.met(x+i,t-1,2);B.E.push({k:'d',a:(x+i)*16,y:t*16,z:B.g*16-14});if(R(2))B.sous(x+i+1,B.g-1)}B.etoile(x+3+R(4),B.g-4);if(u>.4)B.bete(x+1,x+w-1)},
mobile(B,R,u){B.sol(3);const n=1+R(2);for(let i=0;i<n;i++){const w=7+R(4),l=3-(u>.6?1:0),x=B.x();B.vide(w);B.planche(x+.5,B.g,x+w-l-.5,B.g,l,170+R(4)*20,R(170));B.arc(x+2,B.g-3,w-4);if(!i)B.etoile(x+(w>>1),B.g-5);if(u>.55)B.oiseau(x+(w>>1),x+(w>>1),B.g-4,{am:14,v:.5});B.sol(3+R(2))}},
ascens(B,R,u){while(B.g<11){B.niv(2);B.sol(2)}B.sol(3);const x=B.x(),h=5+R(2),l=3;B.vide(l+1);B.planche(x+.5,B.g,x+.5,B.g-h,l,190+R(3)*20,R(100));for(let i=2;i<h;i+=2)B.sous(x+2,B.g-i);B.etoile(x+(R(2)?0:3),B.g-h-3>1?B.g-h-3:2);B.g-=h;B.sol(4);B.bete(x+l+1,x+l+4);B.vide(2);B.g=Math.min(12,B.g+2+R(3));B.sol(3)},
tour(B,R,u){while(B.g<11){B.niv(2);B.sol(2)}const g=B.g,h=6+R(2);B.sol(7);const x=B.x()-7;let c=R(2);for(let y=g-3;y>g-h;y-=2+R(2)){const a=x+(c?1:4);for(let i=0;i<2+R(2);i++)B.met(a+i,y,3);B.sous(a+1,y-1);c=1-c}for(let y=g-h;y<g;y++)B.met(x+6,y,2);for(let i=4;i<7;i++)B.met(x+i,g-h+(i<6?1:0),i<6?3:2);B.etoile(x+1,Math.max(1,g-h-2));if(u>.5)B.oiseau(x+1,x+4,g-5);B.g=g-h+3;B.sol(3);B.g=Math.min(12,B.g+3);B.sol(3)},
tapis(B,R,u){const n=2+R(2);B.sol(2);for(let i=0;i<n;i++){const w=4+R(4),k=R(2)?12:13,x=B.x();B.sol(w,k);if(w>4&&u>.2)B.met(x+(w>>1),B.g-1,4);else B.sous(x+1,B.g-1);if(i===1)B.etoile(x+(w>>1),B.g-5);if(R(2)){B.vide(2+R(2));B.sol(2)}else{B.sol(3);if(R(2))B.bete(x+w,x+w+2)}}},
jets(B,R,u){const n=2+R(3);B.sol(3);for(let i=0;i<n;i++){const x=B.x(),P=130+R(4)*15;B.sol(1,2);B.E.push({k:'j',a:x*16,y:(B.g-4)*16,h:64,P,f:R(P)});if(u>.85&&R(2)){B.sol(1,2);B.E.push({k:'j',a:(x+1)*16,y:(B.g-4)*16,h:64,P,f:B.E[B.E.length-1].f})}B.sol(3+R(2));if(R(2))B.sous(x+2,B.g-1);if(i===n-1)B.etoile(x,B.g-6)}},
scies(B,R,u){const n=2+R(2);B.sol(2);for(let i=0;i<n;i++){const x=B.x(),v=R(2),w=v?5:7+R(3);if(!v&&R(2)){B.sol(1);B.vide(3);B.sol(w-4);B.E.push({k:'s',a:(x+2)*16,b:(x+2)*16,y:(B.g-4)*16,z:(B.g+1)*16,P:130+R(4)*15,f:R(130),r:9})}else{B.sol(w);B.E.push(v?{k:'s',a:(x+2)*16,b:(x+2)*16,y:(B.g-6)*16,z:(B.g-1)*16,P:120+R(4)*15,f:R(120),r:9}:{k:'s',a:(x+1)*16,b:(x+w-2)*16,y:(B.g-1)*16+6,z:(B.g-1)*16+6,P:190+R(4)*20,f:R(190),r:8})}B.sous(x+w-1,B.g-1);if(!i)B.etoile(x+3,B.g-5);B.sol(2)}},
cligne(B,R,u){const n=3+R(3);B.sol(3);let y=B.g,k=R(2);for(let i=0;i<n;i++){const l=2+R(2),x=B.x()+(u>.7?1:R(2));B.vide(l+x-B.x());y=Math.max(6,Math.min(12,y+R(3)-1));for(let a=0;a<l;a++)B.met(x+a,y,15+k);if(R(2))B.sous(x,y-2);if(i===1)B.etoile(x+1,y-4);k=1-k}B.vide(1);B.g=y;B.sol(3)},
canon(B,R,u){const w=11+R(5);B.sol(w);const x=B.x()-w,p=w-2;B.met(x+p,B.g-1,2);B.E.push({k:'c',a:(x+p)*16-4,y:B.g*16-14-(R(3)?0:0),v:+(.95+u*.45).toFixed(2),P:Math.round(125-u*25),po:p*16-10,f:R(100)});const c=x+3+R(3);if(R(2)){B.met(c,B.g-3,3);B.met(c+1,B.g-3,3);B.sous(c,B.g-4)}else B.arc(c,B.g-3,4);B.etoile(c+1,B.g-6);B.sol(2)}};
const NQ_LENT=['jets','cligne','ascens','mobile','scies','tour','cave','gouttes'];/* rien à attendre quand la tempête arrive */
const NQ_ATT=[4,14,16,19];/* bêtes qu’il faut attendre : pas dans la tempête */
let nqDer=null;
function nqNiv(n,re){if(re===undefined){if(nqDer&&nqDer.n===n)return nqDer;const L=nqFait(n,NQ_RE[n]||0);return nqDer=L}return nqDer=nqFait(n,re)}
function nqFait(n,re){const m=Math.floor((n-1)/NQ_PM),i=(n-1)%NQ_PM,bo=i===NQ_PM-1,ch=i===9,o={g:Math.imul(n,2654435761)^Math.imul(re+1,40503)},M=NQ_M[m];
/* difficulté : chaque monde commence plus bas que la fin du précédent */
const u=Math.min(1,m*.085+i*.012*(1+m*.06)),B=nqBat(m,u,o),R=B.R;B.g=10+R(2);
let P=[...M[1],...M[2]];if(ch)P=P.filter(k=>!NQ_LENT.includes(k));
const nf=ch?null:M[2][i<M[2].length*2?Math.floor(i/2)%M[2].length:R(M[2].length)],ch4=[];if(nf)ch4.push(nf);while(ch4.length<Math.min(P.length,ch||bo?4:5+R(2))){const k=P[R(P.length)];if(!ch4.includes(k))ch4.push(k)}
B.neuf();B.sol(11);B.met(7,B.g-4,22);const nb=bo?3:n===1?5:6+Math.floor(i/6)+R(2)+(m>4?1:0),su=[],sq=[];
for(let k=0;k<nb;k++){let c=nf;if(!nf||k!==1&&k!==nb-2||sq.slice(-1)[0]===nf){const F=ch4.filter(x=>!sq.slice(-(ch4.length>3?3:2)).includes(x)&&!(x===nf&&(k===0||k===nb-3)));c=F[R(F.length)]}if(n===1)c=['plat','trous','blocs','marches','plat'][k];su.push(c);sq.push(c);if(R(3)===0)B.neuf();const d=B.x();NQ_G[c](B,R,u);if(!bo&&n>1&&k%3===1||bo&&k===1){let g=m*2+(k%2^i%2);if(m===9&&!R(3))g=R(18);if(ch&&NQ_ATT.includes(g))g=[1,0,5,7,8,11,13,15,17,18][m];NQ_G.garde(B,R,u,g);su.push('garde'+g)}else if(n===1&&k===3){NQ_G.garde(B,R,u,0);su.push('garde0')}B.et.forEach(e=>{if(e.length<3)e.push(k)});
if(k===Math.floor(nb/3)-1&&nb>6||k===Math.floor(nb*2/3)-(nb>6?0:1)||bo&&k===nb-1){B.sol(5,1);B.cp.push(B.x()-3);B.cy.push(B.g*16)}if(M[3].includes('o')&&!R(4))B.oiseau(d+1,B.x()-2,Math.max(2,B.g-6))}
/* trois étoiles, une par tiers */
const et=[];for(let t=0;t<3;t++){const V=B.et.filter(e=>e[2]>=Math.floor(t*nb/3)&&e[2]<Math.max(1,Math.floor((t+1)*nb/3))&&!B.lit(e[0],e[1])&&e[1]>=0);const e=V.length?V[R(V.length)]:null;if(e){B.met(e[0],e[1],19);et.push(e)}}
let D=null;if(bo){while(B.g<11){B.niv(2);B.sol(2,1)}B.g=11;B.sol(3,1);const x0=B.x();B.sol(15,1);const x1=B.x();B.sol(2,2);const po=[];for(let y=0;y<B.g;y++){B.met(x1,y,y<B.g-3?2:21);if(y>=B.g-3)po.push(y)}D=Object.assign({x0:x0*16,x1:x1*16,y:B.g*16,po,px:x1},M[6])}
B.sol(9,1);const fx=B.x()-5,w=B.x(),T=new Uint8Array(w*NQ_H);B.T.forEach((c,x)=>{for(let y=0;y<NQ_H;y++)T[y*w+x]=c[y]});if(D)D.po=D.po.map(y=>y*w+D.px);
let sy=0;while(!B.T[2][sy])sy++;let fy=0;while(!B.T[fx][fy])fy++;
return{n,m,i,u,w,T,E:B.E,pl:B.E.map((e,i)=>e.k==='p'?i:-1).filter(i=>i>=0),et:et.map(e=>e[1]*w+e[0]),cp:B.cp,cy:B.cy,sx:2*16,sy:sy*16,fx,fy,bo:D,ch:ch?+(1.02+m*.035).toFixed(3):0,noir:m===3&&i>5&&i%2===0,su}}
