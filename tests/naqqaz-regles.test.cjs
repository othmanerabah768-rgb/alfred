// النقّاز : les gestes, et les 200 étapes (toutes finies par le joueur automatique avec leurs trois étoiles, toutes différentes). Quatre fils à la fois.
const {Worker,isMainThread,parentPort,workerData}=require('worker_threads'),O=require('../tools/naqqaz-etapes.cjs'),Z=O.charge(),q=O(Z);
if(!isMainThread){const R=[];for(let n=workerData+1;n<=Z.NQ_N;n+=4){const r=q.joue(n);if(!r.ok)R.push(n+' ('+r.non+')')}parentPort.postMessage(R)}
else{const assert=(c,m)=>{if(!c){console.log('FAIL',m);process.exitCode=1}else console.log('ok  ',m)};
/* un sol plat d’essai */
const L=Z.nqNiv(1),W=60,T=new Uint8Array(W*15);for(let x=0;x<W;x++)for(let y=11;y<15;y++)T[y*W+x]=1;const mets=(x,y,k)=>T[y*W+x]=k,vide=()=>{for(let y=0;y<11;y++)for(let x=0;x<W;x++)T[y*W+x]=0;for(let x=0;x<W;x++)T[11*W+x]=1;L.E.length=0};
Object.assign(L,{w:W,T,E:[],et:[],cp:[],cy:[],fx:55,fy:11,sx:80,sy:176});
const S0=o=>Object.assign(Z.nqPartie(1),o||{}),va=(S,n,g,s)=>{for(let i=0;i<n&&!S.fin;i++)Z.nqPas(S,{g:g||0,s:typeof s==='function'?s(i,S):s||0});return S},haut=s=>{const S=S0();let m=S.y;for(let i=0;i<70;i++){Z.nqPas(S,{g:0,s:s(i)});m=Math.min(m,S.y)}return(162-m)/16};
const g=haut(()=>1),p=haut(i=>i<3);assert(g>4&&g<4.6,'saut tenu : '+g.toFixed(1)+' cases');assert(p>.6&&p<2.2,'petite tape : '+p.toFixed(1)+' case');
let S=va(S0(),60,1);assert(Math.abs(S.vx-1.8)<.01&&S.gr,'course');S=va(S,20,0);assert(S.vx===0,'il s’arrête vite');
/* au bord : saut encore possible juste après */
for(let x=10;x<14;x++)for(let y=11;y<15;y++)mets(x,y,0);S=S0({x:150,vx:1.8});while(S.gr)Z.nqPas(S,{g:1,s:0});va(S,3,1);Z.nqPas(S,{g:1,s:1});assert(S.vy<-4,'saut un peu en retard accepté');S=S0({x:150,vx:1.8});va(S,60,1);assert(S.fin==='trou','sans sauter : tombé');
for(let x=10;x<14;x++)for(let y=11;y<15;y++)mets(x,y,1);S=S0();va(S,30,0,1);while(!S.gr){const pres=S.vy>0&&S.y>148;Z.nqPas(S,{g:0,s:pres?1:0});if(pres&&S.vy<0)break}assert(S.vy<-4||S.js,'saut demandé un peu tôt accepté');
/* jarres, caisse, dirham */
vide();mets(5,7,6);S=va(S0({x:83}),40,0,1);assert(S.co===3&&Z.nqT(S,L,5,7)===8,'jarre à dirhams');vide();mets(5,7,7);S=va(S0({x:83}),40,0,1);assert(S.bo===1,'thé : protégé');vide();mets(5,7,5);S=va(S0({x:83}),40,0,1);assert(Z.nqT(S,L,5,7)===0,'caisse cassée');vide();mets(5,7,17);S=va(S0({x:83}),40,0,1);assert(S.bl===1,'babouche');
vide();S=S0({bl:1});va(S,22,0,1);va(S,2,0,0);Z.nqPas(S,{g:0,s:1});assert(S.vy<-4,'deuxième saut en l’air avec la babouche');S=S0();va(S,22,0,1);va(S,2,0,0);Z.nqPas(S,{g:0,s:1});assert(S.vy>-4,'pas sans elle');
/* bêtes */
const bete=k=>({k,a:80,b:80,y:162,v:.5,f:0});L.E.push(bete('k'));S=va(S0({x:82,y:110}),40);assert(S.mo[0]!==undefined&&!S.fin,'sauter sur une bête l’écrase');S=va(S0({x:60}),30,1);assert(S.fin==='bete','la toucher de côté fait perdre');S=S0({x:60,bo:1});va(S,20,1);assert(!S.fin&&!S.bo&&S.inv>0,'le thé protège une fois');L.E[0]=bete('q');S=va(S0({x:82,y:110}),40);assert(S.fin==='bete','une bête qui pique ne s’écrase pas');
/* épines, planche, ressort, planche qui tombe, tapis, dalles */
vide();mets(8,10,4);S=va(S0(),60,1);assert(S.fin==='pics','épines');vide();for(const x of[4,5,6])mets(x,8,3);S=va(S0(),60,0,i=>i<30);assert(S.gr&&S.y===8*16-14,'planche traversée par-dessous, puis debout dessus');vide();mets(5,10,11);S=S0({x:83,y:120});let m=200;for(let i=0;i<60;i++){Z.nqPas(S,{g:0,s:0});m=Math.min(m,S.y)}assert(m<40,'ressort : très haut');
vide();mets(5,7,10);S=va(S0({x:83,y:7*16-14}),25);assert(S.gr,'la planche tient un peu');va(S,30);assert(S.y>7*16,'puis tombe');vide();for(let x=3;x<12;x++)mets(x,11,12);S=va(S0(),30);assert(S.x>95,'tapis roulant');
vide();S=S0();S.t=0;assert([0,60,114].every(t=>{S.t=t;mets(9,9,15);mets(9,8,16);return Z.nqDur(S,L,9,9)&&!Z.nqDur(S,L,9,8)})&&(S.t=130,!Z.nqDur(S,L,9,9)&&Z.nqDur(S,L,9,8)),'dalles à tour de rôle');
/* les étapes */
const Z2=O.charge(),q2=O(Z2);let bon=1,V=[],pire=0;for(let n=1;n<=Z2.NQ_N;n++){const l=Z2.nqNiv(n);if(l.et.length!==3||!l.cp.length||l.w<60)bon=0;const v=q2.vue(n);V.forEach(w=>{pire=Math.max(pire,q2.pareil(v,w))});V.push(v)}
assert(Z2.NQ_N===200&&bon,'200 étapes : trois étoiles et un fanal chacune');assert(pire<=O.LIM,'aucune ne ressemble à une autre (au plus '+Math.round(pire*100)+' % en commun)');
Promise.all([0,1,2,3].map(k=>new Promise((ok,non)=>{const w=new Worker(__filename,{workerData:k});w.on('message',ok);w.on('error',non)}))).then(R=>{const r=R.flat();assert(!r.length,'toutes finies avec leurs étoiles'+(r.length?' sauf '+r.join(', '):''))})}
