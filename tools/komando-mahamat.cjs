// الكوموندو : pilote automatique, pour tests/komando-regles.test.cjs.
// node tools/komando-mahamat.cjs [de à] : fait finir chaque mission au pilote, avec quatre recrues et rien d’acheté ; retire au sort (KD_RE, js/99-komando-mahamat.js) celles qu’il ne finit pas, et note le temps de la troisième étoile (KD_TP). À lancer après tout changement des règles ou des missions.
// Le pilote ne décide que tous les 4 pas, et vise comme le jeu vise pour le joueur.
const fs=require('fs'),vm=require('vm'),path=require('path'),J=f=>path.join(__dirname,'../js/99-komando-'+f);
const charge=()=>{const c=vm.createContext({console,Math});vm.runInContext(fs.readFileSync(J('regles.js'),'utf8')+fs.readFileSync(J('mahamat.js'),'utf8')+';var Z={KD_N,KD_PM,KD_M,KD_E,KD_EN,KD_AR,KD_G,KD_BO,KD_AM,KD_RE,KD_TP,KD_SOL,KD_T,KD_IA,kdMission,kdFab,kdPlan,kdBut0,kdPartie,kdPas,kdButs,kdChamp,kdPente,kdVoit,kdVise,kdLibre,kdC,kdNe,kdBoum,kdGarde,kdReprend,kdTouche,kdRang,kdPorte,kdFini,kdMeurt,kdChariot,kdCache}',c);return c.Z};
module.exports=Z=>{const T=Z.KD_T;
/* mémoire du pilote : M */
function decide(S,M){const q=S.sq[0],g=S.L.g,I={dx:0,dy:0,f:0,g:0,s:0};
/* danger : balles, grenades, rails, laser */
let ex=0,ey=0,peur=0;for(const b of S.B){const X=q.x-b.x,Y=q.y-b.y,v=Math.hypot(b.vx,b.vy),l=(X*b.vx+Y*b.vy)/v;if(l<0||l>70)continue;const w=(-X*b.vy+Y*b.vx)/v;if(Math.abs(w)<11){const s=w>=0?1:-1,p=(80-l)/40;ex+=-b.vy/v*s*p;ey+=b.vx/v*s*p;peur=Math.max(peur,p)}}
for(const r of S.R)if((!r.m||r.ba)&&Math.hypot(r.x1-q.x,r.y1-q.y)<r.r+10){const d=Math.hypot(q.x-r.x1,q.y-r.y1)||1;ex+=(q.x-r.x1||.5)/d*2.5;ey+=(q.y-r.y1)/d*2.5;peur=2}
for(const o of S.O)if(o.k==='M'){const d=Math.hypot(q.x-o.x,q.y-o.y)||1;if(d<(o.bo?40:13)){ex+=(q.x-o.x)/d*2;ey+=(q.y-o.y)/d*2;peur=Math.max(peur,1.2)}}
if(S.b){const b=S.b,d=Math.hypot(q.x-b.x,q.y-b.y)||1;if(d<(b.m===8?100:44)||b.pc||b.ch){const s=b.pc||b.ch?1:0;ex+=(s?-(q.y-b.y):(q.x-b.x))/d*1.6;ey+=(s?(q.x-b.x):(q.y-b.y))/d*1.6;peur=Math.max(peur,1.3)}if(b.la){const a=b.d,X=q.x-b.x,Y=q.y-b.y,w=-X*Math.sin(a)+Y*Math.cos(a);if(X*Math.cos(a)+Y*Math.sin(a)>0&&Math.abs(w)<44){const s=b.ls>0?1:-1;ex+=-Math.sin(a)*s*2;ey+=Math.cos(a)*s*2;peur=2}}}
for(const e of S.E)if(e.k==='I'&&e.e===2){const d=Math.hypot(q.x-e.x,q.y-e.y);if(d<72){ex+=(q.x-e.x)/d*1.6;ey+=(q.y-e.y)/d*1.6;peur=Math.max(peur,1.2)}}
const c=Z.kdVise(S,q.x,q.y,S.ar===3?56:S.ar===4?84:112,q.d);if(c){I.f=1;const d=Math.hypot(c.x-q.x,c.y-q.y);if(S.gr>(g==='f'?2:0)&&d>42&&d<108&&(c===S.b||c.k==='m'||c.k==='G'||c.k==='J'||c.k==='t'||c.of&&d<80)&&S.t%40<4)I.g=1}
/* but */
let P=Z.kdButs(S);/* camion arrêté : aller chercher qui le gêne */if(S.k&&S.k.ar===2){const e=S.E.filter(e=>e.e===2&&!e.ca&&Math.hypot(e.x-S.k.x,e.y-S.k.y)<125).map(e=>[e.x,e.y]);if(e.length&&!S.E.some(e=>!e.ca&&Math.hypot(e.x-q.x,e.y-q.y)<100&&Z.kdVoit(S,q.x,q.y,e.x,e.y)))P=e}let dep=S.O.find(o=>o.k==='D');if(S.gr<1&&dep&&!(dep.re>200)&&(g==='f'||S.b))P=[[dep.x,dep.y]];
const mal=S.sq.some(s=>s.hp<s.hm),basse=S.sq[0].hp<=2,so=S.O.filter(o=>(o.k==='h'&&mal&&(basse||Math.hypot(o.x-q.x,o.y-q.y)<70)||(o.k==='g'&&S.gr<12||o.k==='a'&&(S.ar<0||S.mu<4))&&Math.hypot(o.x-q.x,o.y-q.y)<90)&&!o.ok&&(basse&&o.k==='h'||S.ch&&S.ch[Math.floor(o.y/T)*S.W+Math.floor(o.x/T)]<90));const cp=P.concat(so.map(o=>[o.x,o.y])).slice(0,99);const obj=so.length&&!(S.tm>0);if(obj)P=[[so[0].x,so[0].y]]
if(S.t%20<4||!M.D){{const F=Object.assign({},S,{G:S.G.slice()});for(const o of S.O)if(o.k==='M'){const j=Math.floor(o.y/T)*S.W+Math.floor(o.x/T);F.G[j]=3}M.D=Z.kdChamp(F,P)}const i=Math.floor(q.y/T)*S.W+Math.floor(q.x/T);if(M.D[i]>1e8&&cp.length>1)M.D=Z.kdChamp(S,cp);M.haut=M.D[i]>1e8}
const pr=P.length?Math.min(...P.map(p=>Math.hypot(p[0]-q.x,p[1]-q.y))):0,p=Z.kdPente(S,M.D,q.x,q.y);let mx=p?p[0]:0,my=p?p[1]:0;if(!p&&pr<20&&pr>4){const z=P.find(p=>Math.hypot(p[0]-q.x,p[1]-q.y)===pr);mx=(z[0]-q.x)/pr;my=(z[1]-q.y)/pr}
if(g==='f'&&Z.kdC(S,q.x,q.y)!==5&&pr<100&&S.gr>0&&P.length){const o=S.O.find(o=>o.k==='B'&&!o.ok&&Math.hypot(o.x-q.x,o.y-q.y)<100);if(o){mx=my=0;if(!(q.lg>0))I.g=1}}
if(!obj)if((g==='l'||g==='q')&&pr<9||g==='s'&&pr<26||g==='k'&&S.k.ar!==2&&pr<34||S.b&&pr<105&&c)mx=my=0;
/* barbelés autour du but : grenade */
if(M.haut&&S.t%50<4)I.g=1;
/* wagonnets : attendre devant la voie */
if(S.L.ra)for(const r of S.L.ra){const pos=r.h?q.y:q.x,u=r.h?q.x:q.y,f=pos+(r.h?my:mx)*22,X=Z.kdChariot(S,r),t2=Z.kdChariot(Object.assign(Object.create(S),{t:S.t+30}),r),pr2=x=>x!=null&&Math.abs(x-u)<100;if(Math.abs(pos-r.p)>12&&(pos-r.p)*(f-r.p)<150&&Math.abs(f-r.p)<16&&(pr2(X)||pr2(t2))){mx=my=0}if(Math.abs(pos-r.p)<=15&&(pr2(X)||pr2(t2))){peur=2;if(r.h)ey+=pos>=r.p?3:-3;else ex+=pos>=r.p?3:-3}}
if(Z.kdC(S,q.x+mx*14,q.y+my*14)===14&&Z.kdC(S,q.x,q.y)!==14&&S.t%260<150)mx=my=0;
/* contre quelqu’un qu’on voit : on s’arrête et on tourne un peu */
const dan=S.E.some(e=>e.e===2&&!e.ca&&Math.hypot(e.x-q.x,e.y-q.y)<118&&Z.kdVoit(S,q.x,q.y,e.x,e.y));if(dan&&c&&!(S.tm>0&&S.tm<900)&&!c.of){mx=my=0;const s=(S.t>>6)%2?1:-1,a=Math.atan2(c.y-q.y,c.x-q.x);mx=-Math.sin(a)*s*.7;my=Math.cos(a)*s*.7}
if(peur>.3){const h=Math.hypot(ex,ey)||1;mx=mx*.4+ex/h*1.2;my=my*.4+ey/h*1.2;/* pas dans un mur */if(!Z.kdLibre(S,q.x+mx*8,q.y+my*8,4)){const t=mx;mx=-my;my=t;if(!Z.kdLibre(S,q.x+mx*8,q.y+my*8,4)){mx=-mx;my=-my}}}
/* coincé */
if(S.t%90<4){if(M.x!=null&&Math.hypot(M.x-q.x,M.y-q.y)<4&&!c&&(mx||my))M.li=40;M.x=q.x;M.y=q.y}if(M.li>0){M.li--;const a=S.t*.7;mx=Math.cos(a);my=Math.sin(a)}
I.dx=mx;I.dy=my;return I}
const EQ=[0,1,2,3].map(n=>({n,mi:0}));
function mene(n,st,o){o=o||{};/* hu : ne regarde que tous les hu pas, comme un joueur moins vif */const S=Z.kdPartie(n,o.eq||EQ,o.am||{},0);S.g+=st*7717;const M={};let I=null;const mx=(o.max||420)*60;while(!S.fin&&S.t<mx){if(S.t%(o.hu||4)===0||!I)I=decide(S,M);Z.kdPas(S,I);I.g=I.s=0;S.ev=[];if(S.t%60===0){const v=S.ob+S.ki*7+(S.sv||0)*3+(S.k?S.k.i:0)+(S.b?Math.round(S.b.hp):0);const q=S.sq[0],D=M.D?M.D[Math.floor(q.y/T)*S.W+Math.floor(q.x/T)]:0;if(v!==M.v||D<(M.dm||1e9)-10){M.v=v;M.dm=D;M.tv=S.t}else if(D>M.dm+200)M.dm=D;if(S.t-(M.tv||0)>2700)break}}S.M0=M;return S}
function joue(n,k){let r={ok:0,v:0,t:0,p:9},T=[];for(let st=0;st<(k||4);st++){const S=mene(n,st);if(S.fin==='ok'){r.v++;T.push(S.t/60);r.p=Math.min(r.p,S.mt.length)}else r.f=(r.f||'')+(S.fin||'?')[0]+(S.fin?'':JSON.stringify([S.sq[0].x|0,S.sq[0].y|0,S.ob]))}T.sort((a,b)=>a-b);r.t=T[0];r.ok=r.v?1:0;r.n=k||4;return r}
return{decide,mene,joue}};
module.exports.charge=charge;
if(require.main===module){const {Worker,isMainThread,parentPort,workerData}=require('worker_threads');
if(isMainThread){(async()=>{const a=+process.argv[2]||1,b=+process.argv[3]||100,R={};let m=a;const Q=process.env.VOIR&&process.env.VOIR>1||/,/.test(process.env.VOIR||'')?process.env.VOIR.split(',').map(Number):null;await Promise.all([1,2,3,4].map(async()=>{while(Q?Q.length:m<=b){const k=Q?Q.shift():m++;await new Promise((ok,non)=>{const w=new Worker(__filename,{workerData:k});w.on('message',x=>R[k]=x);w.on('error',non);w.on('exit',ok)})}}));
if(process.env.VOIR)for(const n in R)console.log(n,JSON.stringify(R[n]));const T=Object.values(R);console.log(T.length+' missions, '+T.filter(x=>x.r).length+' retirées au sort, '+Math.round(T.reduce((s,x)=>s+(x.t||0),0)/T.length)+' s en moyenne, '+Math.round(100*T.reduce((s,x)=>s+x.v/x.n,0)/T.length)+' % des essais gagnés');
if(a===1&&b===100&&!process.env.VOIR){const F=J('mahamat.js'),N={};for(const n in R)if(R[n].r)N[n]=R[n].r;fs.writeFileSync(F,fs.readFileSync(F,'utf8').replace(/const KD_RE=\{[^}]*\}/,()=>'const KD_RE='+JSON.stringify(N).replace(/"/g,'')).replace(/const KD_TP=\[[^\]]*\]/,()=>'const KD_TP='+JSON.stringify(T.map(x=>Math.ceil(((x.t||90)*(x.g==='s'?1.25:x.g==='k'?1.6:2)+(x.g==='s'?5:22))/10)*10))))}})()}
else{const Z=charge(),O=module.exports(Z),n=workerData;for(let r=0;;r++){for(const k in Z.kdCache)delete Z.kdCache[k];Z.KD_RE[n]=r;const q=O.joue(n);if(q.ok&&q.v>1||r>=(process.env.VOIR?0:14)){if(!q.ok)console.log('mission '+n+' jamais finie',JSON.stringify(q));parentPort.postMessage({r,...q,g:Z.kdBut0(n)});break}}}}
