// الحلوى : règle les étapes, pour tests/halwa-regles.test.cjs.
// node tools/halwa-etapes.cjs : un joueur automatique (hwMieux, sans regarder ce qui va tomber) joue chaque étape 40 fois ; le nombre de coups donné est celui qui le fait gagner 9 fois sur 10 au début, 6 sur 10 à la fin, encore moins aux étapes « صعيبة ».
// Une étape trop courte, trop longue, ou à moins de 10 cases d’une autre (miroirs compris) est retirée au sort. Écrit HW_RE et HW_CO dans js/99-halwa-regles.js. Environ 2 min. À lancer après tout changement des règles ou des étapes.
const fs=require('fs'),vm=require('vm'),path=require('path'),W=require('worker_threads'),F=path.join(__dirname,'../js/99-halwa-regles.js');
const charge=()=>{const c=vm.createContext({console,Math});vm.runInContext(fs.readFileSync(F,'utf8')+';var Z={HW_L,HW_H,HW_T,HW_N,HW_PM,HW_RE,HW_CO,HW_M,HW_CMD,HW_MEC,hwNiv,hwPartie,hwCoup,hwPince,hwMelange,hwMieux,hwReste,hwHas,hwCoups,hwGroupes,hwSeuil,hwEt,hwGagne,hwX,hwY};',c);return c.Z};
const signe=N=>N.T.map((t,i)=>t?'#':(N.B[i]||(N.Z[i]?'z':'.'))+'|'+N.M[i]);
/* écart entre deux étapes : cases différentes, au mieux des quatre sens */
const sens=(L,H)=>[(x,y)=>y*L+x,(x,y)=>y*L+L-1-x,(x,y)=>(H-1-y)*L+x,(x,y)=>(H-1-y)*L+L-1-x].map(f=>Array.from({length:L*H},(_,i)=>f(i%L,Math.floor(i/L))));
const ecart=(a,b,Z)=>Math.min(...sens(Z.HW_L,Z.HW_H).map(P=>P.reduce((n,j,i)=>n+(a[i]!==b[j]),0)));
/* une partie du joueur automatique ; rend les coups joués, ou 99 */
const joue=(Z,n,g,co)=>{const S=Z.hwPartie(n,g),o={g:g*31+7};if(co)S.cp=S.co=co;const c=S.co;while(!S.fin){const m=Z.hwMieux(S,()=>Z.hwHas(o));if(!m)break;Z.hwCoup(S,m[0],m[1])}return S.fin==='ok'?c-S.re:99};
const vise=(n,dur)=>n<6?.95:.9-.3*n/500-(dur?.22:0);
module.exports={charge,signe,ecart,joue,sens};
if(!W.isMainThread&&W.workerData==='halwa'){const Z=charge();W.parentPort.on('message',([n,re])=>{Z.HW_RE[n]=re;const N=Z.hwNiv(n),R=[],v=vise(n,N.dur),q=k=>[...R].sort((a,b)=>a-b)[Math.round(v*k)-1];for(let g=0;g<40;g++){R.push(joue(Z,n,g*7919+n,48));/* d’avance trop longue ou trop courte */if(g===11&&(q(12)>44||q(12)<6))break}W.parentPort.postMessage([n,R.length<40?0:q(40),N.ty])})}
else if(require.main===module)(async()=>{const Z=charge(),SG={},RE={},CO={},P=sens(Z.HW_L,Z.HW_H);let att=Array.from({length:Z.HW_N},(_,i)=>i+1);const loin=(s,n)=>{for(const m in SG)if(+m!==n)for(const p of P){let d=0;const t=SG[m];for(let i=0;i<p.length&&d<10;i++)if(s[i]!==t[p[i]])d++;if(d<10)return false}return true};
const T=Array.from({length:Math.max(2,require('os').cpus().length)},()=>new W.Worker(__filename,{workerData:'halwa'}));
for(let tour=1;att.length&&tour<200;tour++){for(const n of att){let r=RE[n]==null?(Z.HW_RE[n]||0):RE[n]+1;for(;r<4000;r++){const N=Z.hwNiv(n,r);if(!N)continue;const s=signe(N);if(loin(s,n)){SG[n]=s;RE[n]=r;break}}if(r===4000)throw Error('étape '+n+' introuvable')}
const q=[...att],R=[];await Promise.all(T.map(w=>new Promise(ok=>{const f=()=>{if(!q.length){w.off('message',m);return ok()}w.postMessage([q[0],RE[q.shift()]])},m=x=>{R.push(x);f()};w.on('message',m);f()})));
att=[];const rate={};for(const [n,co,ty] of R)if(co>=(n<3?7:14)&&co<=40)CO[n]=co;else{att.push(n);if(tour>8)(rate[ty]=(rate[ty]||0)+1);delete SG[n]}att.sort((a,b)=>a-b);console.log('tour '+tour+' : reste '+att.length+' '+JSON.stringify(rate))}
T.forEach(w=>w.terminate());if(att.length)throw Error('étapes sans réglage : '+att);let s=fs.readFileSync(F,'utf8');s=s.replace(/const HW_RE=\{.*?\};/,()=>'const HW_RE='+JSON.stringify(Object.fromEntries(Object.entries(RE).filter(x=>x[1]))).replace(/"/g,'')+';').replace(/const HW_CO='.*?';/,()=>"const HW_CO='"+Array.from({length:Z.HW_N},(_,i)=>String(CO[i+1]).padStart(2,'0')).join('')+"';");fs.writeFileSync(F,s);const V=Object.values(CO);console.log('coups : '+Math.min(...V)+' à '+Math.max(...V)+', moyenne '+Math.round(V.reduce((a,b)=>a+b)/V.length))})();
