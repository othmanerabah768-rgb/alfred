// node tools/dar.cjs : peint la pièce du القصر (qasr/dar.webp), un riad marocain vide où js/62-dar.js pose les animaux. Aucune image extérieure, aucune IA.
// Repère 390×470. L’ouverture de l’arc est transparente : le ciel du moment est derrière, en CSS. Le hasard est fixé : relancer donne le même dessin.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),F=path.resolve(__dirname,'../qasr/dar.webp');
function peindre(){
const Q=4,OUT=2.5,W=390,H=470;let g=11;const rnd=()=>(g=(g*16807)%2147483647)/2147483647,rr=(a,b)=>a+(b-a)*rnd(),mix=(a,b,t)=>a+(b-a)*t;
const toile=()=>{const c=document.createElement('canvas');c.width=W*Q;c.height=H*Q;const x=c.getContext('2d');x.scale(Q,Q);x.lineCap=x.lineJoin='round';return x};
const lin=(x,a,b,c,d,L)=>{const G=x.createLinearGradient(a,b,c,d);L.forEach(([t,k])=>G.addColorStop(t,k));return G};
const flou=(x,f,k,d,a,w)=>{x.save();x.filter=f?'blur('+f*Q+'px)':'none';x.globalAlpha=a==null?1:a;const p=new Path2D(d);if(w){x.lineWidth=w;x.strokeStyle=k;x.stroke(p)}else{x.fillStyle=k;x.fill(p)}x.restore()};
const x=toile();
/* l’arc outrepassé, la porte ouverte sur le jardin */
const ARC='M136 352V196C112 170 110 118 142 90C160 74 180 66 195 52C210 66 230 74 248 90C280 118 278 170 254 196V352Z';
/* mur en tadelakt : taches larges, puis grain fin */
x.fillStyle=lin(x,0,0,0,300,[[0,'#c98f5f'],[.5,'#d8a675'],[1,'#bf8455']]);x.fillRect(0,0,W,300);
for(let i=0;i<260;i++)flou(x,9,rnd()<.5?'#e9bd8c':'#a86c41','M'+rr(-10,W)+' '+rr(20,290)+'q'+rr(-30,30)+' '+rr(-14,14)+' '+rr(-60,60)+' '+rr(-10,10),rr(.05,.16),rr(6,22));
for(let i=0;i<9000;i++){x.globalAlpha=rr(.04,.14);x.fillStyle=rnd()<.5?'#fff0d6':'#6b3d20';x.fillRect(rr(0,W),rr(0,290),rr(.3,1.3),rr(.3,.9))}x.globalAlpha=1;
/* lumière du jardin sur le mur */flou(x,26,'#ffe2b0','M150 90h90v200h-90z',.5);flou(x,30,'#3a1c10','M-20 0h60v300h-60zM350 0h60v300h-60z',.45);
/* frise de stuc : deux rangs d’entrelacs */
x.fillStyle=lin(x,0,0,0,40,[[0,'#d9c39a'],[1,'#f2e2bd']]);x.fillRect(0,0,W,38);
for(let i=-1;i<16;i++){const c=i*26+13;flou(x,.5,'#7c5a35','M'+(c-13)+' 34L'+c+' 6L'+(c+13)+' 34M'+(c-13)+' 6L'+c+' 34L'+(c+13)+' 6',.75,2.400);flou(x,0,'#fff6dd','M'+(c-13.8)+' 33.300L'+(c-.8)+' 5.300L'+(c+12.200)+' 33.300M'+(c-13.800)+' 5.300L'+(c-.8)+' 33.300L'+(c+12.200)+' 5.300',.9,1);flou(x,.3,'#1f6a55','M'+c+' 13l5 7-5 7-5-7z',.95)}
flou(x,3,'#4a2a16','M-5 41H395',.8,5);x.fillStyle=lin(x,0,34,0,42,[[0,'#f5dfa8'],[.5,'#b98a3c'],[1,'#6d4a1c']]);x.fillRect(0,35,W,5);
/* zellige du soubassement : étoiles à huit branches */
const Z0=262,Z1=352;x.save();x.beginPath();x.rect(0,Z0,W,Z1-Z0);x.clip();x.fillStyle='#e9dcc0';x.fillRect(0,Z0,W,Z1-Z0);
const carre=(cx,cy,r,a)=>{let d='';for(let i=0;i<4;i++){const t=a+i*Math.PI/2;d+=(i?'L':'M')+(cx+Math.cos(t)*r)+' '+(cy+Math.sin(t)*r)}return d+'Z'};
for(let r=0;r<5;r++)for(let c=-1;c<20;c++){const s=22,cx=c*s+(r%2?s/2:0),cy=Z0+4+r*s,col=(c+r*2)%3?'#1d6b58':'#1f4d86',tn=rr(-.1,.1);for(const [k,a] of [['#241a12',1],[col,0]]){const q=a?.9:0;flou(x,0,k,carre(cx,cy,9+q,Math.PI/4)+carre(cx,cy,9+q,0),1)}
flou(x,0,tn>0?'#fff':'#000','M'+(cx-6)+' '+(cy-6)+'h6v6h-6z',Math.abs(tn));flou(x,0,'#d9a23a',carre(cx,cy,3.800,Math.PI/4),1);flou(x,.5,'#fff','M'+(cx-4)+' '+(cy-5)+'l3-2',.55,1);flou(x,0,'#9c3b26',carre(cx+s/2,cy,2.900,0),1)}
x.fillStyle=lin(x,0,Z0,0,Z1,[[0,'rgba(255,236,200,.18)'],[.5,'rgba(0,0,0,0)'],[1,'rgba(20,8,2,.45)']]);x.fillRect(0,Z0,W,Z1-Z0);x.restore();
flou(x,2,'#2c150a','M-5 '+(Z0-2)+'H395',.6,3);x.fillStyle=lin(x,0,Z0-6,0,Z0,[[0,'#2b7a64'],[.5,'#17493c'],[1,'#0d2a23']]);x.fillRect(0,Z0-6,W,6);
/* sol : carreaux de terre cuite en perspective */
x.save();x.beginPath();x.rect(0,Z1,W,H-Z1);x.clip();x.fillStyle='#7a4228';x.fillRect(0,Z1,W,H-Z1);const L=[];for(let i=0,y=Z1,h=9;y<H;i++,y+=h,h*=1.280)L.push([y,Math.min(H+30,y+h)]);
const px=(u,y)=>195+u*(.62+(y-Z1)/(H-Z1)*.62);L.forEach(([a,b],r)=>{for(let c=-9;c<10;c++){const u=c*46+(r%2?23:0),K=['#b9693f','#a95c36','#c47a4b','#b06540','#9d5230'][rnd()*5|0],d='M'+px(u+.8,a+.7)+' '+(a+.7)+'L'+px(u+45.200,a+.7)+' '+(a+.7)+'L'+px(u+45.200,b-.7)+' '+(b-.7)+'L'+px(u+.8,b-.7)+' '+(b-.7)+'Z';flou(x,0,K,d);flou(x,2,'#e9a873','M'+px(u+6,a+3)+' '+(a+3)+'L'+px(u+30,a+3)+' '+(a+3),.35,2)}});
for(let i=0;i<3500;i++){x.globalAlpha=rr(.05,.2);x.fillStyle=rnd()<.5?'#ffd9ae':'#3c1c0e';x.fillRect(rr(0,W),rr(Z1,H),rr(.4,1.800),rr(.3,.8))}x.globalAlpha=1;
flou(x,14,'#ffe6b8','M150 350L240 350L292 470L98 470Z',.42);flou(x,10,'#200c04','M-10 346H400V358H-10Z',.6);flou(x,24,'#200c04','M-20 350h40v130h-40zM370 350h40v130h-40z',.5);x.restore();
/* tapis berbère */
{const T='M92 392L298 392L332 462L58 462Z';flou(x,5,'#1c0a04','M90 396L300 396L338 468L52 468Z',.6);x.save();x.clip(new Path2D(T));x.fillStyle=lin(x,0,390,0,462,[[0,'#8e2a1f'],[1,'#a8362a']]);x.fillRect(40,380,310,100);const q=(u,v)=>{const a=mix(92,58,v),b=mix(298,332,v);return [mix(a,b,u),mix(392,462,v)]},P=(L)=>'M'+L.map(([u,v])=>q(u,v).join(' ')).join('L')+'Z';
flou(x,0,'#f0dfb8',P([[.03,.08],[.97,.08],[.97,.92],[.03,.92]]),.95,2);flou(x,0,'#d9a23a',P([[.055,.16],[.945,.16],[.945,.84],[.055,.84]]),.9,1.200);for(let i=0;i<8;i++){const u=.105+i*.1;flou(x,0,['#f0dfb8','#1d5a4a','#d9a23a'][i%3],P([[u,.5],[u+.045,.24],[u+.09,.5],[u+.045,.76]]),.95);flou(x,0,'#5a140e',P([[u+.025,.5],[u+.045,.38],[u+.065,.5],[u+.045,.62]]),.9)}
for(let i=0;i<5200;i++){const [a,b]=q(rnd(),rnd());x.globalAlpha=rr(.1,.3);x.strokeStyle=rnd()<.5?'#ffd2b0':'#3d0b07';x.lineWidth=.5;x.beginPath();x.moveTo(a,b);x.lineTo(a+rr(-1,1),b+rr(1,3));x.stroke()}x.globalAlpha=1;x.restore();
for(const [a,b,s] of [[92,58,-1],[298,332,1]])for(let i=0;i<26;i++){const t=i/25;flou(x,0,'#efe0bd','M'+mix(a,b,t)+' '+mix(392,462,t)+'l'+s*rr(5,9)+' '+rr(0,3),.9,.9)}}
/* cadre du dessin au crayon (le cheval) */
flou(x,4,'#2b1207','M22 78h92v78h-92z',.7);x.fillStyle=lin(x,18,72,110,150,[[0,'#8a5a2c'],[.5,'#5c3516'],[1,'#3b200c']]);x.fillRect(17,71,94,80);x.fillStyle='#d8ae5a';x.fillRect(22.500,76.500,83,69);x.fillStyle=lin(x,24,78,104,144,[[0,'#f0e2c0'],[1,'#d8c294']]);x.fillRect(24,78,80,66);flou(x,0,'#e8bd80','M18 72H110M18 72V150',.6,.8);flou(x,.4,'#3b200c','M46 71L64 58L82 71',.8,.9);flou(x,0,'#d8ae5a','M62.500 57.500a1.500 1.500 0 1 0 3 0a1.500 1.500 0 1 0-3 0',1);
/* étagère de la chouette */
flou(x,4,'#2b1207','M280 184h104v10h-104z',.8);x.fillStyle=lin(x,0,174,0,184,[[0,'#a8713a'],[.35,'#7d4c22'],[1,'#452409']]);x.fillRect(278,175,106,8);for(let i=0;i<26;i++)flou(x,0,'#3d1f0a','M'+rr(280,350)+' '+rr(176.500,182)+'h'+rr(8,30),.35,.4);for(const c of [290,366])flou(x,0,'#5c3516','M'+c+' 183v15q0 5 6 0l8-14z',1);
/* arc : claveaux vert et ivoire, ombre dedans */
flou(x,5,'#3a1a0b',ARC,.55,22);flou(x,0,'#f3e4c1',ARC,1,17);x.save();{const c=new Path2D();c.rect(0,0,W,262);x.clip(c)}x.setLineDash([9,9]);flou(x,0,'#1d6b58',ARC,1,17);x.setLineDash([]);x.restore();flou(x,.3,'#7c5a35',ARC,.9,18.500);
x.save();x.setLineDash([9,9]);x.beginPath();x.restore();
{/* redessine les claveaux par-dessus le liseré */x.save();x.lineCap='butt';x.lineWidth=15.500;x.strokeStyle='#f3e4c1';x.stroke(new Path2D(ARC));x.setLineDash([10,10]);x.strokeStyle='#1d6b58';x.stroke(new Path2D(ARC));x.setLineDash([]);x.restore();flou(x,1.500,'#fff',ARC,.16,6)}flou(x,0,'#c79a45',ARC,1,2.600);
/* l’ouverture : on retire le mur, puis on repeint le jardin du bas */
x.save();x.globalCompositeOperation='destination-out';x.fill(new Path2D(ARC));x.restore();
const j=toile();j.save();j.clip(new Path2D(ARC));flou(j,1.500,'#5f7a63','M100 270q20-24 40-12t34-10 40 8 34-8 50 22v90H100z',1);flou(j,.4,'#a9754c','M214 304v-94h20v94zM211 210h26v-5h-26zM218 205v-13h12v13z',1);flou(j,.4,'#2f7a64','M217 192q7-10 14 0z',1);flou(j,0,'#5c3a22','M228 210h6v94h-6z',.35);flou(j,0,'#4a2d18','M221.500 222h5v9h-5zM221.500 240h5v9h-5z',.75);flou(j,0,'#d8ae5a','M223.300 187v-6h1.400v6z',1);
/* minaret au loin, palmier, haie de fleurs */
flou(j,0,'#6d4526','M160 330q-7-60 5-118l5 1q-9 58-2 117z',1);for(let i=0;i<13;i++){const a=-Math.PI*(i/12)*1.300+.45,r=rr(34,46),ex=168+Math.cos(a)*r,ey=212+Math.sin(a)*r*.72+Math.abs(Math.cos(a))*15;for(let k=0;k<26;k++){const t=k/26,mx=168+Math.cos(a)*r*.55,my=212+Math.sin(a)*r*.9,p=(A,B,C)=>(1-t)*(1-t)*A+2*t*(1-t)*B+t*t*C,X=p(168,mx,ex),Y=p(212,my,ey);flou(j,0,['#2f6b3d','#3f8450','#234f30'][rnd()*3|0],'M'+X+' '+Y+'l'+rr(-3,3)+' '+rr(5,10),.95,1)}}
for(let i=0;i<1700;i++){const X=rr(126,264),Y=rr(288,352)+Math.sin(X/11)*5;flou(j,0,['#28563a','#3b7a4a','#1c4029','#5b9a58'][rnd()*4|0],'M'+X+' '+Y+'q'+rr(-3,3)+' '+rr(-4,-1)+' '+rr(-5,5)+' '+rr(-6,-2),.95,rr(1,2))}
for(let i=0;i<70;i++){const X=rr(130,260),Y=rr(290,346);flou(j,.2,['#e2557a','#f6a1b8','#f4d35e','#fff2e0'][rnd()*4|0],'M'+(X-1.700)+' '+Y+'a1.700 1.700 0 1 0 3.400 0a1.700 1.700 0 1 0-3.400 0',1)}
flou(j,7,'#1a0a04','M133 200V352M257 200V352',.35,6);j.restore();x.drawImage(j.canvas,0,0,W,H);
/* seuil de marbre */x.fillStyle=lin(x,0,346,0,356,[[0,'#fff7e6'],[1,'#b9a684']]);x.fillRect(128,347,134,7);
/* oranger en pot, à gauche */
{const p=(a,b,c,d)=>flou(x,a,b,c,d);p(5,'#1c0a04','M8 392q26 12 56 0v-8H8z',.7);x.fillStyle=lin(x,10,0,62,0,[[0,'#1b5d7d'],[.35,'#4fa0bf'],[1,'#123f58']]);x.fill(new Path2D('M12 334H60L54 386Q36 393 18 386Z'));flou(x,0,'#f3e4c1','M13.500 344Q36 350 58.500 344M16.500 376Q36 382 55.500 376',.9,1.600);for(let i=0;i<4;i++)flou(x,0,'#f3e4c1','M'+(20+i*8)+' 360l4-7 4 7-4 7z',.9,1.200);flou(x,0,'#6d4526','M34 336q-2-40 1-70l4 0q-1 34 1 70z',1);
for(let i=0;i<1500;i++){const a=rr(0,6.283),r=Math.sqrt(rnd()),X=36+Math.cos(a)*r*36,Y=238+Math.sin(a)*r*40,o=(X-20)/50+(Y-210)/80;flou(x,0,o<.35?['#6fae5a','#4f9348'][rnd()*2|0]:o<.85?['#3c7c40','#2f6638'][rnd()*2|0]:['#1f4a2a','#18391f'][rnd()*2|0],'M'+X+' '+Y+'q'+rr(-3,3)+' '+rr(-4,0)+' '+rr(-6,6)+' '+rr(-5,4),.95,rr(1.400,3))}
for(const [X,Y] of [[18,226],[46,214],[58,244],[30,254],[42,268],[12,250],[34,206]]){flou(x,1,'#10240f','M'+(X-6)+' '+(Y+1)+'a6 6 0 1 0 12 0a6 6 0 1 0-12 0',.6);const G=x.createRadialGradient(X-2,Y-2,.5,X,Y,6);G.addColorStop(0,'#ffd27a');G.addColorStop(.45,'#f39325');G.addColorStop(1,'#b3530c');x.fillStyle=G;x.beginPath();x.arc(X,Y,5.200,0,7);x.fill()}}
const o=document.createElement('canvas');o.width=W*OUT;o.height=H*OUT;const y=o.getContext('2d');y.imageSmoothingQuality='high';y.drawImage(x.canvas,0,0,o.width,o.height);return o.toDataURL('image/webp',.86)}
(async()=>{const b=await chromium.launch(),p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));const u=await p.evaluate('('+peindre+')()');await b.close();const d=Buffer.from(u.split(',')[1],'base64');fs.writeFileSync(F,d);console.log('dar.webp',(d.length/1024).toFixed(0)+' Ko')})().catch(e=>{console.log(e);process.exit(1)});
