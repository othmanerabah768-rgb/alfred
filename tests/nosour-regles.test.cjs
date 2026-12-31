// نسور الجو : les règles, et les 200 étapes (finies par le pilote automatique sans rien acheter, mission possible, toutes différentes). Quatre fils à la fois.
const {Worker,isMainThread,parentPort,workerData}=require('worker_threads'),O=require('../tools/nosour-etapes.cjs'),Z=O.charge(),q=O(Z);
if(!isMainThread){const R=[];for(let n=workerData+1;n<=Z.NS_N;n+=4){const r=q.joue(n);if(!r.ok)R.push(n+(r.fini?' (mission)':''))}parentPort.postMessage(R)}
else{const assert=(c,m)=>{if(!c){console.log('FAIL',m);process.exitCode=1}else console.log('ok  ',m)};
/* un ciel vide d’essai */
const P=o=>{const S=Z.nsPartie(2,o);S.L=Object.assign({},Z.nsNiv(2),{V:[{E:[],de:1e9,d:0,su:''}]});S.v=0;S.vt=1e9;S.inv=0;return S},va=(S,n,I)=>{for(let i=0;i<n;i++)Z.nsPas(S,Object.assign({dx:0,dy:0},I));return S},pose=(S,k,x,y,o)=>{const e=Z.nsEnnemi(S,0,Object.assign({k,p:0,x,v:0},o));e.p=99;e.v=0;Object.assign(e,{x});return e};
let S=va(P(),20,{dx:5});assert(S.px===280,'l’avion suit le doigt');S=va(P(),60,{dx:17,dy:17});assert(S.px===346&&S.py===614,'il reste dans l’écran');S=va(P(),1,{dx:300});assert(S.px===197,'pas de saut d’un bout à l’autre');
S=va(P(),16);assert(S.M.length===4,'il tire tout seul');
const tue=(k,o)=>{const S=P(o);S.E.push({k,p:-2,vx:0,X:180,Y:300,x:180,t:0,r:Z.NS_E[k].r,pv:Z.NS_E[k].pv,mpv:9,f:0,d:0,a:1.6,ft:1e9,mu:1,dr:'p'});S.to=1;return S};
S=tue('b');va(S,60);assert(S.ki===1&&!S.E.length&&S.D.length>=1,'abattu : il lâche ses pièces et son cadeau');va(S,300);assert(S.w===2,'cadeau : arme plus forte');
for(let i=0;i<7;i++){const a=tue('d',{pl:i});a.E[0].Y=200;va(a,60);assert(a.E.length===0||a.E[0].pv<46||a.M.length>0,'avion '+(i+1)+' : '+Z.NS_AV[i][0]+' tire')}
const don=k=>{const S=P();S.hp=2;S.D.push([k,180,540,0,0,20]);va(S,2);return S};assert(don('h').hp===3&&don('b').bo===3&&don('s').sh===1&&don('w').wg>1000&&don('o').co===1,'cœur, bombe, bouclier, renfort, pièce');
S=P();S.w=6;S.D.push(['p',180,540,0,0,20]);va(S,2);assert(S.w===6&&S.co===5,'arme déjà au plus haut : cinq pièces');
/* coups reçus */
S=P({w:4});S.B.push([180,538,0,0,0,0]);va(S,1);assert(S.hp===3&&S.w===3&&S.cas===1&&S.inv>100,'touché : un cœur, un cran d’arme');S.B.push([180,540,0,0,0,0]);va(S,5);assert(S.hp===3,'à l’abri juste après');
S=P();S.B.push([193,540,0,0,0,0]);va(S,3);assert(S.hp===4,'une balle peut passer sous l’aile');S=P();S.sh=1;S.B.push([180,540,0,0,0,0]);va(S,1);assert(S.hp===4&&!S.sh,'le bouclier prend le coup');S=P();S.hp=1;S.B.push([180,540,0,0,0,0]);va(S,1);assert(S.fin==='mort','plus de cœur : tombé');
S=P();for(let i=0;i<50;i++)S.B.push([20+i*6,100,0,1,0,0]);S.E.push(tue('c').E[0]);va(S,1,{b:1});assert(!S.B.length&&S.bo===1&&S.E.length===0,'bombe : balles effacées, ennemis touchés');va(S,1,{b:1});assert(S.bo===1,'une à la fois');
S=P();S.Z.push([180,36,0,58,34]);va(S,57);assert(S.hp===4,'le rayon prévient');va(S,4);assert(S.hp===3,'puis il touche');S=P();S.Z.push([240,36,0,58,34]);va(S,105);assert(S.hp===4&&!S.Z.length,'à côté : rien');
/* grand adversaire : canons d’abord */
S=P();Z.nsBossNe(S,Z.nsNiv(10).bo);S.b.ok=1;S.b.Y=118;S.b.t=0;const b=S.b,pv=b.pv;S.M.push([180-0,b.Y+b.P[1].dy+10,0,-11,10,0,0,null,180]);S.t=1;S.inv=1e6;Z.nsPas(S,{});assert(b.P[1].pv<b.P[1].mpv&&b.pv===pv,'la balle touche le canon');b.P.forEach(p=>{p.pv=1});S.inv=1e6;S.w=6;let t=0;while(S.b&&t++<9000){S.inv=100;Z.nsPas(S,{dx:(S.b.X-S.px)*.5})}assert(!S.b&&S.cas0===b.P.length,'canons cassés puis abattu : mission faite');
/* étoiles, achats */
const E=o=>Z.nsEtoiles(Object.assign(P(),{to:10,ki:10,L:Z.nsNiv(2)},o));assert(E({})===7&&E({ki:6})===5&&E({cas:2})===3&&E({rv:1})===3,'trois étoiles');assert(Z.nsPartie(1,{am:{c:3,b:2,d:1}}).hpm===7&&Z.nsPartie(1,{am:{b:2}}).bo===4&&Z.nsPartie(1,{am:{d:2}}).w===3,'améliorations');
/* même étape = même partie */
const A=q.vol(7,0),B=q.vol(7,0);assert(A.t===B.t&&A.ki===B.ki&&A.co===B.co,'une étape se rejoue à l’identique');
/* mode sans fin : les vagues continuent, un grand adversaire toutes les douze */
S=Z.nsPartie(0,{am:{f:10,c:3,d:2}});S.gr=5;let boss=0,vu=0;for(let i=0;i<30000&&S.v<30;i++){S.hp=9;S.inv=9;if(S.b&&!vu)boss++;vu=!!S.b;Z.nsPas(S,q.decide(S.L?S:Object.assign(S,{L:Z.nsNiv(0)}),0));S.ev=[]}assert(S.v>=30&&boss===2&&!S.fin,'sans fin : '+S.v+' vagues, '+boss+' grands adversaires');
/* les étapes : genres, matière, et rien en double */
let bon=1,pire=0;const V=[],C=new Set(),su=new Map();for(let n=1;n<=Z.NS_N;n++){const L=Z.nsNiv(n),i=(n-1)%20;if((i===9||i===19)!==(L.g==='boss')||(i===4||i===14)!==(L.g==='chef')||L.V.length<4||L.V.some(v=>!v.E.length))bon=0;if(L.bo)C.add(L.bo.nom+JSON.stringify(L.bo.A));const v=q.vue(n);V.forEach(w=>{pire=Math.max(pire,q.pareil(v,w))});V.push(v);L.V.forEach(v=>su.set(v.su,(su.get(v.su)||0)+1))}
assert(Z.NS_N===200&&bon,'200 étapes, un chef en 5 et 15, un grand adversaire en 10 et 20');assert(C.size===40,'40 adversaires, tous différents ('+C.size+')');assert(pire<=.34,'aucune étape ne ressemble à une autre (au plus '+Math.round(pire*100)+' % de passages communs)');
Promise.all([0,1,2,3].map(k=>new Promise((ok,non)=>{const w=new Worker(__filename,{workerData:k});w.on('message',ok);w.on('error',non)}))).then(R=>{const r=R.flat();assert(!r.length,'toutes finies sans rien acheter'+(r.length?' sauf '+r.join(', '):''))})}
