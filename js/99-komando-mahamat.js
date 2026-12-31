/* الكوموندو : les 100 missions, fabriquées à partir de leur numéro. 10 lieux × 10 buts différents ; le terrain vient d’un des 8 plans (KD_PL), le moins servi pour ce but.
   kdMission(n) : {m lieu, g but, pl plan, W, H, G cases, s départ, sd, ex sortie, E ennemis, O objets, …}. KD_RE : missions retirées au sort par tools/komando-mahamat.cjs, KD_TP : temps de la troisième étoile (secondes), mesuré par le pilote. */
const KD_RE={60:1,83:1,97:3};
const KD_TP=[60,60,70,80,70,60,90,90,50,60,70,80,70,80,50,70,100,80,100,70,80,90,80,90,60,60,80,110,90,70,80,90,90,90,100,90,60,70,100,250,70,120,60,60,80,130,100,90,80,80,80,90,100,70,100,150,100,90,100,90,90,70,110,90,160,80,80,100,110,70,80,90,120,100,100,120,80,130,100,100,110,130,90,100,90,170,90,120,120,90,140,120,130,150,120,110,170,100,80,110];
/* ordre des buts dans chaque lieu : on commence calme, le grand adversaire à la fin */
const KD_OR=['tfawsklqob','ftkaoswlqb','atowkfslqb','wtfslaokqb','oatfwqslkb','kftoaqswlb','wfaotkqlsb','lfaqtowskb','sakfotqwlb','wqaftoslkb'];
/* case qui bouche, case qui gêne */
const KD_BL=[2,3,2,2,4,4,4,3,3,4],KD_GN=[5,8,9,5,7,5,6,15,10,14];
const KD_PL=['الطريق الملوي','الواد','المعسكر','البيوت','الزناقي','المغارات','الجزر','الحلقات'];
const kdBut0=n=>KD_OR[Math.floor((n-1)/KD_PM)][(n-1)%KD_PM];
/* plan : le grand adversaire et la position à tenir veulent de la place */
/* à chaque mission, le plan permis le moins servi pour ce but, puis le moins récent */
const KD_PLN=(()=>{const V={},r=[],de=Array(8).fill(-9);for(let n=1;n<=KD_N;n++){const g=kdBut0(n),L=g==='b'?[1,2,5,6]:g==='s'?[1,2,4,6,7]:g==='k'?[0,1,4,5,6]:[0,1,2,3,4,5,6,7];let b=0,s=1e9;for(const p of L){const c=(V[g+p]||0)*100-Math.min(9,n-de[p])*3+(n*5+p*3)%8/8;if(c<s){s=c;b=p}}V[g+b]=(V[g+b]||0)+1;de[b]=n;r.push(b)}return r})(),kdPlan=n=>KD_PLN[n-1];
const kdCache={};
function kdMission(n,re){const k=re==null?n:n+'/'+re;if(kdCache[k])return kdCache[k];const c=Object.keys(kdCache);if(c.length>6)delete kdCache[c[0]];for(let e=0;e<60;e++){const L=kdFab(n,(re==null?KD_RE[n]||0:re)*60+e);if(L)return kdCache[k]=L}throw new Error('komando '+n)}
function kdFab(n,x){const o={g:n*104729+x*15485863+11},R=()=>kdHas(o),I=(a,b)=>a+Math.floor(R()*(b-a+1)),m=Math.floor((n-1)/KD_PM),i=(n-1)%KD_PM,g=kdBut0(n),pl=kdPlan(n),dur=(n-1)/99,BL=KD_BL[m],GN=KD_GN[m];
/* taille et forme */
let W,H;if(g==='b'||g==='s'){W=I(24,28);H=I(28,34)}else{const f=(n*5+m)%3;[W,H]=f===0?[I(29,33),I(52,60)]:f===1?[I(46,52),I(36,40)]:[I(38,43),I(42,47)];if(n<4){W=28;H=38}}
const N=W*H,G=new Array(N).fill(BL),id=(a,b)=>b*W+a,ded=(a,b,k)=>a>=(k||1)&&b>=(k||1)&&a<W-(k||1)&&b<H-(k||1),P=(a,b,v)=>{if(ded(a,b))G[id(a,b)]=v};
const disc=(cx,cy,r,v,f)=>{for(let b=Math.floor(cy-r);b<=cy+r;b++)for(let a=Math.floor(cx-r);a<=cx+r;a++)if(Math.hypot(a-cx,b-cy)<=r-.2+(R()-.5)*(f==null?.9:f)&&ded(a,b))G[id(a,b)]=v},rect=(a0,b0,a1,b1,v)=>{for(let b=b0;b<=b1;b++)for(let a=a0;a<=a1;a++)P(a,b,v)},seg=(a0,b0,a1,b1,r,v)=>{const d=Math.ceil(Math.hypot(a1-a0,b1-b0)*1.3)||1;for(let k=0;k<=d;k++)disc(a0+(a1-a0)*k/d,b0+(b1-b0)*k/d,r,v)},ligne=(a0,b0,a1,b1,v)=>{let a=a0,b=b0;P(a,b,v);while(a!==a1||b!==b1){if(a!==a1&&(b===b1||R()<.5))a+=Math.sign(a1-a);else b+=Math.sign(b1-b);P(a,b,v)}};
const mur=4,sol=m===9||m===4?16:0;let porte=[];
/* plein air : tout est ouvert, avec des bosquets */
const air=(q,r)=>{rect(1,1,W-2,H-2,0);for(let k=0;k<N*q;k++)disc(I(1,W-2),I(1,H-2),1+R()*r,BL,1.4)};
if(pl===0){/* chemin qui serpente, avec des poches */let a=I(5,W-6),b=H-5;const Z=[[a,b]],v=I(5,7);for(let k=1;k<=v;k++)Z.push([k%2?I(4,Math.floor(W*.35)):I(Math.ceil(W*.65),W-5),Math.round(H-5-(H-10)*k/v)]);Z.forEach(([c,d],k)=>{disc(c,d,3+R()*1.6,0);if(k)seg(Z[k-1][0],Z[k-1][1],c,d,1.7+R()*.8,0)});for(let k=0;k<6;k++){const z=Z[I(1,v)],c=z[0]+I(-9,9),d=z[1]+I(-6,6);disc(c,d,2+R()*1.6,0);seg(z[0],z[1],c,d,1.1,0)}}
else if(pl===1){air(.012,2);}
else if(pl===2){/* camp entouré de murs, au milieu du plein air */air(.008,1.6);const a0=I(4,6),a1=W-I(5,7),b0=I(4,6),b1=Math.round(H*(g==='b'?.62:.56));rect(a0,b0,a1,b1,mur);rect(a0+1,b0+1,a1-1,b1-1,sol);for(const [c,d] of[[I(a0+4,a1-5),b1],[a0,I(b0+4,b1-4)],[a1,I(b0+4,b1-4)]]){if(d===b1){rect(c,b1,c+2,b1,0);disc(c+1,b1+2,2,0)}else{rect(c,d,c,d+2,0);disc(c+(c===a0?-2:2),d+1,2,0)}porte.push([c,d])}if(g!=='b')for(let k=0;k<4;k++){const c=I(a0+3,a1-6),d=I(b0+3,b1-5),w=I(2,4),h=I(2,3);rect(c,d,c+w,d+h,mur)}}
else if(pl===3){/* pièces et portes */const S=[];(function coupe(a0,b0,a1,b1,k){const w=a1-a0,h=b1-b0;if(k>4||w<11&&h<11||k>1&&R()<.12&&w<15&&h<15){rect(a0+1,b0+1,a1-1,b1-1,16);S.push([a0,b0,a1,b1]);return}const v=w>h?w>=11:h<11;if(v){const c=I(a0+5,a1-5);coupe(a0,b0,c,b1,k+1);coupe(c,b0,a1,b1,k+1);for(let j=0;j<(b1-b0>14?2:1);j++)porte.push([c,I(b0+2,b1-3),1])}else{const c=I(b0+5,b1-5);coupe(a0,b0,a1,c,k+1);coupe(a0,c,a1,b1,k+1);for(let j=0;j<(a1-a0>14?2:1);j++)porte.push([I(a0+2,a1-3),c,0])}})(1,1,W-2,H-2,0);for(let k=0;k<N;k++)if(G[k]===BL)G[k]=mur;for(const [a,b,v] of porte)v?rect(a-1,b,a+1,b+1,16):rect(a,b-1,a+1,b+1,16);for(const [a0,b0,a1,b1] of S)if(a1-a0>7&&b1-b0>7&&R()<.6)rect((a0+a1>>1)-1,(b0+b1>>1)-1,(a0+a1>>1),(b0+b1>>1),R()<.5?7:mur)}
else if(pl===4){/* rues */rect(1,1,W-2,H-2,m===4||m===5?12:0);let b=3;while(b<H-6){const h=I(4,6);let a=I(1,4);while(a<W-5){const w=I(4,7);if(R()<.88)rect(a,b,Math.min(W-3,a+w),Math.min(H-4,b+h-1),mur);a+=w+I(3,4)}b+=h+I(3,4)}}
else if(pl===5){/* grottes */for(let k=0;k<N;k++)if(ded(k%W,Math.floor(k/W))&&R()<.56)G[k]=0;for(let t=0;t<4;t++){const A=G.slice();for(let b=1;b<H-1;b++)for(let a=1;a<W-1;a++){let c=0;for(let v=-1;v<2;v++)for(let u=-1;u<2;u++)if(A[id(a+u,b+v)]===BL)c++;G[id(a,b)]=c>4?BL:0}}if(g==='b'||g==='k')disc(W/2,H/2,8,0)}
else if(pl===6){/* clairières reliées par des passages étroits */const Z=[];for(let k=0;k<90&&Z.length<(g==='b'?5:11);k++){const r=2.6+R()*2.2,a=I(5,W-6),b=I(5,H-6);if(Z.every(z=>Math.hypot(z[0]-a,z[1]-b)>z[2]+r+1.5))Z.push([a,b,r])}if(g==='b')Z[0]=[W>>1,H>>1,8];Z.forEach(z=>disc(z[0],z[1],z[2],0));Z.forEach((z,k)=>{const V=Z.slice(0,k).sort((p,q)=>Math.hypot(p[0]-z[0],p[1]-z[1])-Math.hypot(q[0]-z[0],q[1]-z[1]));for(const v of V.slice(0,R()<.55?2:1))seg(z[0],z[1],v[0],v[1],1.15,0)})}
else{/* murs en anneaux, avec des brèches */rect(1,1,W-2,H-2,0);for(let k=0;;k++){const e=5+k*5;if(W-2*e<5||H-2*e<5)break;rect(e,e,W-1-e,H-1-e,m===0||m===2||m===3||m===8?BL:mur);rect(e+1,e+1,W-2-e,H-2-e,k?sol:0);for(let j=0;j<(k%2?2:3);j++){const c=(j+k)%4;const a=c<2?I(e+2,W-5-e):c===2?e:W-1-e,b=c>1?I(e+2,H-5-e):c===0?e:H-1-e;c<2?rect(a,b,a+2,b,0):rect(a,b,a,b+2,0)}}}
/* ce qui gêne, propre au lieu : une bande à traverser (plan « الواد »), des taches ailleurs */
const ouvert=c=>!KD_SOL[c],libre=(a,b)=>ded(a,b)&&ouvert(G[id(a,b)]),RA=[];
const bande=(h,p,v,l)=>{const w=h?W:H,f=R()*6,A=[];for(let k=1;k<w-1;k++){const c=Math.round(p+Math.sin(k*.22+f)*2);A.push([k,c]);for(let j=0;j<l;j++)h?P(k,c+j,v):P(c+j,k,v)}const nb=w>32?3:2;for(let j=0;j<nb;j++){const [k,c]=A[Math.round((j+.3+R()*.4)*A.length/nb)];for(let u=0;u<2;u++)for(let z=-2;z<l+2;z++){const e=z<0||z>=l?0:v===14||v===7||v===6?v===14?14:0:11;h?P(k+u,c+z,e):P(c+z,k+u,e)}}};
if(pl===1){const h=H>=W-4,L0=h?H:W,nb=L0>44?2:1;for(let k=0;k<nb;k++){const p=Math.round(L0*(nb>1?.3+k*.32:.45)+(R()-.5)*3);if(GN===15)bande(h,p,3,2);else if(GN===14){bande(h,p,4,1)}else if(GN===7)bande(h,p,3,2);else bande(h,p,GN,GN===6?1:3)}}
if(GN===14)for(const [a,b,v] of porte.concat(pl===7||pl===4?[]:[])){if(R()<.6)for(let u=-1;u<4;u++)for(const [c,d] of[[a+u,b],[a,b+u]])if(libre(c,d)&&(G[id(c-1,d)]===mur&&G[id(c+1,d)]!==mur||G[id(c,d-1)]===mur||G[id(c+1,d)]===mur))G[id(c,d)]=14}
if(GN===15&&g!=='b'){/* voies : une ligne droite ouverte d’un bord à l’autre */for(let k=0;k<2;k++){const h=R()<.5,p=h?I(Math.round(H*.2),Math.round(H*.72)):I(Math.round(W*.25),Math.round(W*.75));for(let j=1;j<(h?W:H)-1;j++)h?P(j,p,15):P(p,j,15);RA.push({h:h?1:0,p:(p+.5)*KD_T,a:KD_T,b:((h?W:H)-1)*KD_T,s:R()<.5?1:-1,T:420+I(0,160),o:I(0,400)})}}
else if('5 8 9'.includes(GN)||GN===10)for(let k=0;k<N/170;k++){const a=I(3,W-4),b=I(3,H-4);if(libre(a,b)){const r=GN===10?1+R()*.8:1.4+R()*1.8;for(let v=-3;v<=3;v++)for(let u=-3;u<=3;u++)if(Math.hypot(u,v)<r+R()*.5&&ded(a+u,b+v,2)&&G[id(a+u,b+v)]===0)G[id(a+u,b+v)]=GN}}
if(m===6)for(let k=0;k<N/130;k++){const a=I(3,W-7),b=I(3,H-4),l=I(2,4),h=R()<.6;for(let j=0;j<l;j++){const c=h?a+j:a,d=h?b:b+j;if(ded(c,d)&&(G[id(c,d)]===0||G[id(c,d)]===16))G[id(c,d)]=6}}
/* abris */
for(let k=0;k<N/(g==='s'||g==='b'?60:75);k++){const a=I(2,W-3),b=I(2,H-3);if(G[id(a,b)]!==0&&G[id(a,b)]!==12&&G[id(a,b)]!==16)continue;let c=0;for(let v=-1;v<2;v++)for(let u=-1;u<2;u++)if(!libre(a+u,b+v))c++;if(c)continue;const t=m===5&&R()<.4?13:R()<(m===4||m===6?.55:.35)?7:m===5||m===9?7:m===0||m===2||m===3?R()<.5?2:3:3;G[id(a,b)]=t;if(t===7&&libre(a+1,b))G[id(a+1,b)]=7}
/* le plus grand morceau d’un seul tenant ; le reste est bouché */
const S0={W,H,G},vue=new Int32Array(N);let mei=0,qui=0,nb=0;for(let k=0;k<N;k++)if(!vue[k]&&ouvert(G[k])){nb++;const Q=[k];vue[k]=nb;for(let h=0;h<Q.length;h++){const j=Q[h];for(const d of[1,-1,W,-W])if(ouvert(G[j+d])&&!vue[j+d]){vue[j+d]=nb;Q.push(j+d)}}if(Q.length>mei){mei=Q.length;qui=nb}}
if(mei<N*(pl===3||pl===4?.3:.24))return null;for(let k=0;k<N;k++)if(ouvert(G[k])&&vue[k]!==qui)G[k]=G[k]===5?5:BL;
const bon=k=>vue[k]===qui&&(G[k]===0||G[k]===12||G[k]===16||G[k]===11),pt=k=>[(k%W+.5)*KD_T,(Math.floor(k/W)+.5)*KD_T],place=(k,r)=>{for(let v=-r;v<=r;v++)for(let u=-r;u<=r;u++)if(!bon(k+u+v*W))return 0;return 1};
const C=[];for(let k=0;k<N;k++)if(place(k,1))C.push(k);if(C.length<40)return null;
/* départ : contre un bord, pas toujours le même */
const bord=g==='b'?0:(n*7+m)%4,cle=k=>{const a=k%W,b=Math.floor(k/W);return(bord===0?H-b:bord===1?b:bord===2?a:W-a)+Math.abs(bord<2?a-W/2:b-H/2)*.25};C.sort((p,q)=>cle(p)-cle(q));let s=C[I(0,Math.min(5,C.length-1))];
if(g==='s'){/* on tient le milieu */const z=C.slice().sort((p,q)=>Math.hypot(p%W-W/2,Math.floor(p/W)-H/2)-Math.hypot(q%W-W/2,Math.floor(q/W)-H/2));s=z[I(0,4)]}
let D=kdChamp(S0,[pt(s)]);const dist=k=>D[k]/10,T=C.filter(k=>D[k]<1e8).sort((p,q)=>D[q]-D[p]);const loin=dist(T[0]);if(g!=='b'&&g!=='s'&&loin<(n<4?28:34))return null;
const L={n,m,i,g,pl,W,H,G,s:pt(s),sd:[-Math.PI/2,Math.PI/2,0,Math.PI][bord],ex:pt(s),E:[],O:[],W0:'ABCDEFGHIJ'[m],nu:g==='l'?1:0,nb:0,m3:g==='w'?'s':'t',tp:KD_TP[n-1]||200};if(RA.length)L.ra=RA;
/* points bien séparés, loin du départ */
const pris=[s],choix=(q,min,ec,L0)=>{const Z=(L0||T).filter(k=>dist(k)>min),r=[];for(let k=0;k<400&&r.length<q&&Z.length;k++){const c=Z[Math.floor(R()*Z.length)];if(pris.every(p=>Math.hypot(p%W-c%W,Math.floor(p/W)-Math.floor(c/W))>ec)){r.push(c);pris.push(c)}}return r};
const but=[],T1=T.slice(0,Math.ceil(T.length*.55));
if(g==='f'){L.nb=3+(i>5?1:0);const Z=choix(L.nb,14,9,T.filter(k=>{for(let v=-2;v<2;v++)for(let u=-2;u<2;u++)if(!bon(k+u+v*W))return 0;return 1}));if(Z.length<L.nb)return null;for(const k of Z){const [a,b]=[k%W,Math.floor(k/W)];for(const [u,v] of[[0,0],[-1,0],[0,-1],[-1,-1]])G[id(a+u,b+v)]=4;L.O.push({k:'B',x:a*KD_T,y:b*KD_T,ob:1,hp:4+(n>50?2:0),sp:n>8?60+but.length*90:0});but.push(k)}}
else if(g==='a'){L.nb=n<30?3:4;const Z=choix(L.nb,16,8);if(Z.length<L.nb)return null;for(const k of Z){const [x,y]=pt(k);L.O.push({k:'P',x,y,ob:1});but.push(k)}}
else if(g==='w'){const k=T1[I(0,Math.min(14,T1.length-1))],[x,y]=pt(k);pris.push(k);L.nb=1;L.O.push({k:'W',x,y,ob:1});but.push(k)}
else if(g==='l'||g==='q'){L.nb=3;const Z=choix(3,14,9);if(Z.length<3)return null;for(const k of Z){const [x,y]=pt(k);L.O.push({k:g==='l'?'L':'C',x,y,ob:1});but.push(k)}/* on sort ailleurs que par où on est entré */const e=T.filter(k=>but.every(b=>Math.hypot(b%W-k%W,Math.floor(b/W)-Math.floor(k/W))>8)&&dist(k)>16);if(!e.length)return null;L.ex=pt(e[I(0,Math.min(20,e.length-1))]);if(g==='q'){const F=kdChamp(S0,[L.ex]);L.dl=Math.round((Math.max(...but.map(k=>F[k]))/10*KD_T/1.28/60*1.6+16)/5)*5}}
else if(g==='o'){L.nb=n<40?2:3;const Z=choix(L.nb,18,9);if(Z.length<L.nb)return null;for(const k of Z){const [x,y]=pt(k);L.E.push({k:'o',x,y,of:1,d:R()*6});but.push(k)}}
else if(g==='s'){L.z=[...pt(s),58];L.nb=Math.round((45+dur*45)/5)*5}
else if(g==='k'){const k=T[I(0,3)];L.ex=pt(k);/* la route du camion : au plus court, à une case des murs quand on peut */const V=[],F=kdChamp({W,H,G:G.map((c,k)=>ouvert(c)&&c!==5&&c!==8&&c!==14&&place2(k)?c:ouvert(c)&&c!==5&&c!==8?8:c)},[L.ex]);let j=s;for(let z=0;z<400;z++){V.push(pt(j));if(F[j]===0)break;let b=F[j],q=-1;for(const d of[1,-1,W,-W])if(F[j+d]<b){b=F[j+d];q=j+d}if(q<0)break;j=q}if(F[j]!==0||V.length<34||V.length>95)return null;for(const [x,y] of V){const q=id(Math.floor(x/KD_T),Math.floor(y/KD_T));if(G[q]===0||G[q]===8)G[q]=12}L.voie=V;L.kh=Math.round(22+dur*36);but.push(j)}
else if(g==='b'){const Z=T.filter(k=>place(k,2)).sort((p,q)=>Math.hypot(p%W-W/2,Math.floor(p/W)-H/2)-Math.hypot(q%W-W/2,Math.floor(q/W)-H/2));const k=Z.find(k=>dist(k)>9);if(k==null)return null;L.bo=m;L.bp=pt(k);L.bh=[130,170,185,205,225,245,265,270,235,320][m];but.push(k)}
function place2(k){for(const d of[1,-1,W,-W])if(!ouvert(G[k+d]))return 0;return 1}
/* après les entrepôts : tout reste-t-il accessible ? */
D=kdChamp(S0,[L.s]);if(but.some(k=>g!=='f'&&D[k]>1e8)||L.ex&&D[id(Math.floor(L.ex[0]/KD_T),Math.floor(L.ex[1]/KD_T))]>1e8)return null;if(g==='f'&&but.some(k=>[1,-2,W,-2*W].every(d=>D[k+d]===undefined||D[k+d]>1e8)))return null;
/* ennemis */
const nbE=g==='b'?n>30?2:0:g==='s'?3:Math.round(({t:15,f:13,a:14,w:15,l:13,q:14,k:8,o:14}[g])+dur*15+(n<4?-6:n<8?-3:0)),z0=g==='s'?8:g==='b'?7:n<4?12:10,SO=()=>{const r=R();return r<.24+dur*.1&&(n%10!==1||n>60)&&n>2?L.W0:r<.36+dur*.08&&n>4?'g':r<.42+dur*.1&&n>6?'m':'r'};
const met=(k,t,f)=>{let [x,y]=pt(k);if(t==='A'){/* contre un arbre */const q=T.concat(C).find(c=>Math.abs(c%W-k%W)+Math.abs(Math.floor(c/W)-Math.floor(k/W))<7&&[2*W,-2*W,2,-2].some(d=>G[c+d]===2));if(q!=null){const d=[-2*W,2*W,2,-2].find(d=>G[q+d]===2);[x,y]=pt(q+d/2)}else t='r'}if(t==='D'){let b=null,h=99;for(let c=0;c<N;c++)if(G[c]===5&&vue[c]===qui){const v=Math.hypot(c%W-k%W,Math.floor(c/W)-Math.floor(k/W));if(v<h&&dist(c)>9){h=v;b=c}}if(b==null||h>12||L.E.some(e=>e.k==='D'&&Math.hypot(e.x-pt(b)[0],e.y-pt(b)[1])<30))t='r';else[x,y]=pt(b)}
const e=Object.assign({k:t,x,y,d:Math.round(R()*60)/10},f);if('rgBFGJCI'.includes(t)&&R()<.62){/* ronde : une ligne droite dégagée */for(let z=0;z<12;z++){const a=R()*7,l=40+R()*80,p=[Math.round(x+Math.cos(a)*l),Math.round(y+Math.sin(a)*l)];if(kdLibre(S1,p[0],p[1],5)&&kdVoit(S1,x,y,p[0],p[1],1)&&Math.hypot(p[0]-L.s[0],p[1]-L.s[1])>120){e.pa=p;break}}}L.E.push(e)};
const S1={W,H,G,t:0};
/* gardes des objectifs, puis le reste, réparti */
const garde=[];if(g!=='b'&&g!=='s')for(const k of but){const q=T.filter(c=>{const h=Math.hypot(c%W-k%W,Math.floor(c/W)-Math.floor(k/W));return h>2&&h<6.5&&D[c]<1e8&&dist(c)>8&&ouvert(G[c])});for(let j=0;j<(g==='k'?2:n<4?1:n>45?2:R()<.5?2:1)&&q.length;j++){garde.push(q.splice(Math.floor(R()*q.length),1)[0])}}garde.slice(0,nbE).forEach((k,j)=>met(k,j===0&&n>1?L.W0:SO()));
const Z=choix(Math.max(0,nbE-garde.length),z0,g==='s'||g==='b'?3:3.6,T.filter(k=>D[k]<1e8&&ouvert(G[k])));for(const k of Z)met(k,SO());if(g==='t'&&L.E.length<6)return null;
if(g!=='b'&&n>1&&!L.E.some(e=>e.k===L.W0)){const e=L.E.find(e=>e.k==='r'&&!e.pa)||L.E.find(e=>e.k==='r');if(e&&!'AD'.includes(L.W0))e.k=L.W0}
/* sacs devant les mitrailleuses, tournées vers l’arrivée du joueur */
for(const e of L.E)if(e.k==='m'){const p=kdPente(S0,D,e.x,e.y);e.d=p?Math.atan2(p[1],p[0]):1.57}
/* tours : partout dans le camp aux barbelés, et dans les missions discrètes */
if(m===6||g==='w'&&n>10){const q=T.filter(k=>dist(k)>13&&D[k]<1e8&&place(k,1)&&!but.includes(k)&&G[k]!==12);for(let j=0;j<(m===6?3:1)+(0)&&q.length;j++){const k=q[Math.floor(R()*q.length)];if(L.E.some(e=>e.k==='t'&&Math.hypot(e.x-pt(k)[0],e.y-pt(k)[1])<110)||g==='s'||g==='b')continue;G[k]=3;const F=kdChamp(S0,[L.s]);if(but.some(b=>g!=='f'&&F[b]>1e8)||[1,-1,W,-W].some(d=>F[k+d]>1e8&&ouvert(G[k+d]))||L.O.some(o=>o.k!=='B'&&Math.hypot(o.x-pt(k)[0],o.y-pt(k)[1])<20)){G[k]=0;continue}const [x,y]=pt(k);L.E=L.E.filter(e=>Math.hypot(e.x-x,e.y-y)>13);L.E.push({k:'t',x,y,a0:R()*6.28,po:92+R()*18})}(L.tours=L.E.filter(e=>e.k==='t').length)}
if(m===6)for(const e of L.E)if(e.k!=='t')if(KD_SOL[kdC(S1,e.x,e.y)])return null;
/* mines de la ville vide, et un peu après */
if(m===4||m>6&&R()<.3)for(const k of choix(m===4?7+Math.round(dur*4):4,9,3,T.filter(k=>D[k]<1e8&&G[k]!==12)))L.O.push({k:'M',x:pt(k)[0],y:pt(k)[1]});
/* caisses : grenades, soins, l’arme du lieu ; dépôt près du départ quand il faut des explosifs */
const q=T.filter(k=>D[k]<1e8&&ouvert(G[k]));const pose=(k,v,min)=>{const c=choix(1,min,3,q)[0];if(c!=null)L.O.push({k,x:pt(c)[0],y:pt(c)[1],v,t0:0})};pose('g',3,8);if(W*H>1300)pose('g',3,16);pose('h',3,10);if(n>12)pose('h',3,14);if(dur>.45)pose('h',3,6);pose('a',m,g==='b'||g==='s'?2:7);if(n>25)pose('a',g==='b'||g==='s'||g==='k'?m:(m+n)%(m+1),12);
/* les barbelés ne ferment jamais tout : un dépôt suffit alors */
if(g==='f'||m===6||g==='b'||g==='s'){const c=C.filter(k=>D[k]<130&&D[k]>25&&ouvert(G[k])&&G[k]!==12)[0];if(c!=null)L.O.push({k:'D',x:pt(c)[0],y:pt(c)[1]})}
for(const e of L.E)if(e.k!=='t'&&KD_SOL[kdC(S1,e.x,e.y)])return null;for(const o of L.O)if(o.k!=='B'&&KD_SOL[kdC(S1,o.x,o.y)])return null;
return L}
