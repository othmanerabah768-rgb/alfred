// نسور الجو : pilote automatique, pour tests/nosour-regles.test.cjs.
// node tools/nosour-etapes.cjs [de à] : fait finir chaque étape au pilote, avec le premier avion, rien d’acheté et sans reprise, et réussir sa mission avec les améliorations du moment ; retire au sort (NS_RE, js/99-nosour-marahil.js) celles qu’il ne finit pas, ou dont la mission est hors d’atteinte. À lancer après tout changement des règles ou des étapes.
// Le pilote ne voit que l’écran, ne décide que tous les 4 pas et ne va pas plus vite qu’un doigt.
const fs=require('fs'),vm=require('vm'),path=require('path'),J=f=>path.join(__dirname,'../js/'+f);
const charge=()=>{const c=vm.createContext({console,Math});vm.runInContext(fs.readFileSync(J('99-nosour-regles.js'),'utf8')+fs.readFileSync(J('99-nosour-awalim.js'),'utf8')+fs.readFileSync(J('99-nosour-marahil.js'),'utf8')+';var Z={NS_N,NS_PM,NS_M,NS_AV,NS_AM,NS_E,NS_AT,NS_RE,NS_BO,NS_SF,nsNiv,nsPartie,nsPas,nsEtoiles,nsMission,nsEnnemi,nsRoute,nsMeurt,nsBombe,nsBossDe,nsChefDe,nsBossNe,NS_EN,NS_AR,NS_VI,NS_FN,nsCiel,nsHas,nsFrap}',c);return c.Z};
module.exports=Z=>{const DIR=[[0,0]];for(const v of[2.6,5.5])for(let i=0;i<8;i++)DIR.push([Math.cos(i*Math.PI/4)*v,Math.sin(i*Math.PI/4)*v]);
/* style : 0…3, façons de jouer un peu différentes (hauteur, marge) */
function decide(S,st){const L=S.L,haut=[520,480,555,440][st%4],mar=[15,18,13,16][st%4];
let cx=null,p0=-1e9;const E=S.E;const vise=(x,y,w)=>{const p=w-Math.abs(x-S.px)*.8+(y>S.py-40?-900:0);if(p>p0){p0=p;cx=x}};
for(const e of E)if(e.Y>-110&&e.k!=='h'&&!e.ca&&!e.bl&&!(e.pr>0)&&e.X>-10&&e.X<370)vise(e.X+(e.X-(e.x_||e.X))*8,e.Y,e.k==='m'?-150:100+e.Y*.3+(e.dr?120:0));if(S.b&&S.b.ok&&!S.b.fin){const q=S.b.P.find(p=>!p.mort);vise(S.b.X+(q?q.dx:0),S.b.Y,240)}
let dx=null,dy=null,b0=-1e9;for(const o of S.D){const v=(o[0]==='j'?420:o[0]==='o'?60:260)-Math.hypot(o[1]-S.px,o[2]-S.py);if(o[2]>(o[0]==='j'?100:250)&&v>b0&&v>0){b0=v;dx=o[1];dy=o[2]}}
let best=null,c0=1e18;for(const [vx,vy] of DIR){let c=0;const N=34;const X=k=>Math.max(14,Math.min(346,S.px+vx*Math.min(k,16))),Y=k=>Math.max(150,Math.min(612,S.py+vy*Math.min(k,16)));
const pres=(bx,by,ux,uy,r,poids)=>{for(let k=1;k<=N;k+=2){const h=Math.hypot(bx+ux*k-X(k),by+uy*k-Y(k))-r;if(h<0){c+=poids*(N+8-k)*90;return}if(h<mar)c+=(mar-h)*(N-k)*.35}};
for(const b of S.B)if(Math.abs(b[0]-S.px)<230&&Math.abs(b[1]-S.py)<260)pres(b[0],b[1],b[2],b[3],[9.5,9.5,12,14.5,12.5,8.5,10,11.5][b[4]],1);
for(const e of E)if(e.ca){/* le guetteur annoncé en bas : sa colonne */if(e.k==='8b'&&e.t>1){const h=Math.abs(X(16)-e.X);if(h<30)c+=1800-h*20}}else if(!Z.NS_E[e.k].s&&Math.abs(e.Y-S.py)<330)pres(e.X,e.Y,e.x_==null?0:e.X-e.x_,e.x_==null?1:e.Y-e.y_,e.r*.72+9,1);
for(const e of E)if(e.fil)for(let u=.1;u<1;u+=.1)pres(e.X+(e.fil.X-e.X)*u,e.Y+(e.fil.Y-e.Y)*u,0,1.02,10,1);else if(e.vis>1){const nx=-Math.sin(e.a),ny=Math.cos(e.a),h=Math.abs((X(16)-e.X)*nx+(Y(16)-e.Y)*ny);if(h<20)c+=1500-h*30}
for(const z of S.Z){const k0=z[3]-z[2],k1=k0+z[4];if(k1<0)continue;for(const k of[Math.max(1,k0),(Math.max(1,k0)+k1)/2,k1])if(k<60){const h=Math.abs(S.px+vx*Math.min(k,16)-z[0])-z[1]/2-4;if(h<0)c+=2600-h*20}}
if(S.b)if(Y(20)<S.b.Y+S.b.D.h*.5+30)c+=4000;
const fx=X(16),fy=Y(16);if(dx!=null)c+=Math.hypot(fx-dx,fy-dy)*b0*.02;else if(cx!=null)c+=Math.abs(fx-cx)*1.6;else c+=Math.abs(fx-180)*.4;c+=Math.abs(fy-haut)*(dx!=null?.2:.9);if(fx<34||fx>326)c+=25;
if(c<c0){c0=c;best=[vx,vy]}}return{dx:best[0],dy:best[1],b:S.bo>0&&!S.bt&&S.inv<=0&&c0>2300&&(S.hp<2||S.B.length>45||S.b)?1:0}}
function vol(n,st,o,max){const S=Z.nsPartie(n,o);if(o&&o.gr)S.gr=o.gr;let I={dx:0,dy:0},mb=0;const hu=o&&o.hu,F=[];let hg=st*77+n*13+5;const al=()=>{hg=(hg*1103515245+12345)&0x7fffffff;return hg/0x7fffffff-.5};max=max||16000;while(!S.fin&&S.t<max){if(S.t%4===0){I=decide(S,st);if(hu){I.dx+=al()*2.4;I.dy+=al()*2.4;F.push(I);I=F.length>hu?F.shift():{dx:0,dy:0}}for(const e of S.E){e.x_=e.X;e.y_=e.Y}}const xs=S.E;Z.nsPas(S,I);I.b=0;for(const e of xs){if(S.t%4===3){e.x_=e.X;e.y_=e.Y}}mb=Math.max(mb,S.B.length);S.ev=[]}S.mb=mb;return S}
/* ce qu’un joueur a pu s’acheter à l’étape n en dépensant ses pièces (compté large) */
const achats=n=>({f:Math.min(10,n/14|0),c:Math.min(3,n/45|0),d:Math.min(2,n/60|0)});
/* finie sans rien acheter ; la mission, avec des améliorations de cet endroit du jeu */
function joue(n){let r={ok:0};for(let st=0;st<5&&!r.ok;st++){const S=vol(n,st);r.E=st+1;if(S.fin==='ok'){r.ok=1;r.t=S.t;r.cas=S.cas;if(S.st&2)r.mi=1}}if(!r.ok)return r;for(let st=0;st<5&&!r.mi;st++){const S=vol(n,st,{am:achats(n)});if(S.fin==='ok'&&S.st&2)r.mi=1}r.fini=1;r.ok=r.mi?1:0;return r}
/* ressemblance : part des paires de vagues qui se suivent communes à deux étapes */
const vue=n=>{const V=Z.nsNiv(n).V.map(v=>v.su);return new Set(V.slice(1).map((v,i)=>V[i]+'|'+v))},pareil=(a,b)=>{let k=0;for(const x of a)if(b.has(x))k++;return k/Math.min(a.size,b.size)};
/* hu = retard de réaction (en quarts de coup d’œil de 4 pas) : un joueur ordinaire */
return{achats,decide,vol,joue,vue,pareil}};
module.exports.charge=charge;
if(require.main===module){const {Worker,isMainThread,parentPort,workerData}=require('worker_threads');
if(isMainThread){(async()=>{const a=+process.argv[2]||1,b=+process.argv[3]||200,R={};let m=a;await Promise.all([1,2,3,4].map(async()=>{while(m<=b){const k=m;m+=5;await new Promise((ok,non)=>{const w=new Worker(__filename,{workerData:[k,Math.min(b,k+4)]});w.on('message',x=>Object.assign(R,x));w.on('error',non);w.on('exit',ok)})}}));
if(process.env.VOIR)for(const n in R)console.log(n,JSON.stringify(R[n]));const T=Object.values(R);console.log(T.length+' étapes, '+T.filter(x=>x.r).length+' retirées au sort, '+Math.round(T.reduce((s,x)=>s+x.t,0)/T.length/60)+' s en moyenne');
if(a===1&&b===200){const F=J('99-nosour-marahil.js'),N={};for(const n in R)if(R[n].r)N[n]=R[n].r;fs.writeFileSync(F,fs.readFileSync(F,'utf8').replace(/const NS_RE=\{[^}]*\}/,()=>'const NS_RE='+JSON.stringify(N).replace(/"/g,'')))}})()}
else{const Z=charge(),O=module.exports(Z),R={};for(let n=workerData[0];n<=workerData[1];n++)for(let r=0;;r++){Z.nsNiv(n,r);const q=O.joue(n);if(q.ok||r>=(process.env.VOIR?0:12)){if(!q.ok)console.log('étape '+n+' jamais finie',JSON.stringify(q));R[n]={r,...q};break}}parentPort.postMessage(R)}}
