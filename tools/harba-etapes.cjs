// الهربة : joueur automatique et comparaison des étapes, pour tests/harba-regles.test.cjs.
// node tools/harba-etapes.cjs : refait HR_RE (étapes à retirer au sort : bloquées, un zellij hors d’atteinte, ou trop proches d’une autre) et HR_DH (dirhams de la deuxième étoile) dans js/99-harba-regles.js. À lancer après tout changement de ce fichier.
// Le joueur automatique ne décide que tous les 6 pas (0,1 s), voit les obstacles plus larges qu’ils ne sont, ne heurte jamais rien et ne prend aucun pouvoir : ce qu’il finit se joue avec un pouce.
const fs=require('fs'),vm=require('vm'),path=require('path'),F=path.join(__dirname,'../js/99-harba-regles.js');
const charge=()=>{const c=vm.createContext({console,Math});vm.runInContext(fs.readFileSync(F,'utf8')+';globalThis.Z={HR_N,HR_PM,HR_R,HR_RS,HR_RE,HR_DH,HR_PO,HR_L,HR_H,HR_X,HR_VO,HR_MI,HR_W,hrMi,hrMonde,hrPartie,hrPas,hrSuite,hrOb,hrPi,hrReprend,hrCiel}',c);return c.Z};
/* copie rapide : ce que le joueur automatique ne touche jamais est partagé ; les prises d’il y a longtemps sont oubliées */
const PAS=6,copie=S=>{const p={},st=S.st;for(const k in S.pris)if(S.pris[k]>S.z-1)p[k]=S.pris[k];return{n:S.n,g:S.g,t:S.t,z:S.z,l:S.l,lo:S.lo,x:S.x,y:S.y,vy:S.vy,gr:S.gr,gl:S.gl,js:S.js,cy:S.cy,ai:0,ba:0,du:0,zr:0,th:0,inv:S.inv,pr:S.pr,co:S.co,sc:0,mu:1,ti:S.ti,nt:S.nt,am:S.am,pris:p,ho:S.ho,ci:S.ci,fin:S.fin,st:{s:0,g:0,p:0,t:0,h:st.h,n:0},ev:[],sp:1,mg:S.mg}};
/* avance couche par couche (le temps est le même pour tous les états d’une couche) ; garde pour chaque état celui qui a le plus de dirhams. zm : sans fin, où s’arrêter ; vite : quelques états suffisent */
function joue(Z,M,o){o=o||{};let S0=o.S||Z.hrPartie(M.n,M.g);S0.sp=1;S0.pr=0;S0.mg=.25;let C=[{S:S0}],max=0;const zm=o.zm||Infinity;for(;;){const N=new Map();let fini=null;for(const q of C)for(let a=0;a<5;a++){const s=q.S;if(a===1&&s.l<0||a===2&&s.l>0||a===3&&!s.gr&&s.y-0>1.2||a===4&&s.gl>12)continue;const S=copie(s),h=S.st.h;let k=0;for(;k<PAS&&!S.fin;k++)Z.hrPas(S,M,k?0:a);if(S.st.h>h||S.fin&&S.fin!=='ok')continue;const nt=S.nt;
if(S.fin==='ok'||S.z>zm){if(!fini||nt>fini.S.nt||nt===fini.S.nt&&S.co>fini.S.co)fini={S,q,a};continue}
const cl=S.l+','+Math.round(S.x*3)+','+Math.round(S.y*2.5)+','+Math.round(S.vy/3)+','+Math.ceil(S.gl/10)+','+S.js+','+nt,v=N.get(cl);if(!v||S.co>v.S.co)N.set(cl,{S,q:o.chemin?q:null,a})}
if(fini)return{ok:1,nt:fini.S.nt,co:fini.S.co,t:fini.S.t,f:fini,max};if(!N.size)return{ok:0,z:C[0].S.z,max};
C=[...N.values()];if(o.vite&&C.length>o.vite){C.sort((a,b)=>b.S.nt-a.S.nt||b.S.co-a.S.co);const g=C.slice(0,o.vite/2);for(let i=0;i<o.vite/2;i++)g.push(C[o.vite/2+Math.floor(i*(C.length-o.vite/2)/(o.vite/2))]);C=g}max=Math.max(max,C.length)}}
const coups=f=>{const A=[];while(f&&f.q){A.push(f.a);f=f.q}return A.reverse()};
/* ressemblance : part des suites de deux passages, avec leurs obstacles exacts, que deux étapes ont en commun */
function vue(M){const P=new Set(),L=M.su.map(([k,z],i)=>{const f=i+1<M.su.length?M.su[i+1][1]:Infinity;return M.O.filter(o=>o.z>=z-.6&&o.z<f-.6).map(o=>o.k+o.l+Math.round((o.z-z)/3)).join(' ')});for(let i=0;i+1<L.length;i++)P.add(L[i]+'|'+L[i+1]);return P}
const pareil=(a,b)=>{let k=0;for(const x of a)if(b.has(x))k++;return k/Math.min(a.size,b.size)},LIM=.25;
module.exports={charge,joue,coups,vue,pareil,LIM,PAS,copie};
if(require.main===module){const {Worker,isMainThread,parentPort,workerData}=require('worker_threads'),Z=charge();for(const k in Z.HR_RE)delete Z.HR_RE[k];
const essaie=(n,r)=>{const M=Z.hrMonde(n,0,r);if(M.ti<3)return null;const x=joue(Z,M,{vite:100});return x.ok&&x.nt===3?x:null};
if(!isMainThread){const R={};for(let n=workerData+1;n<=Z.HR_N;n+=4)for(let r=0;;r++){const x=essaie(n,r);if(x){R[n]=[r,x.co];break}if(r>60)throw new Error('étape '+n)}parentPort.postMessage(R)}
else(async()=>{const R=Object.assign({},...await Promise.all([0,1,2,3].map(k=>new Promise((ok,non)=>{const w=new Worker(__filename,{workerData:k});w.on('message',ok);w.on('error',non)})))),V=[],RE={},DH=[];
for(let n=1;n<=Z.HR_N;n++){let [r,co]=R[n],v=vue(Z.hrMonde(n,0,r));while(V.some(w=>pareil(v,w)>LIM)){let x;do x=essaie(n,++r);while(!x);co=x.co;v=vue(Z.hrMonde(n,0,r))}V.push(v);if(r)RE[n]=r;DH.push(Math.round(co*.7/5)*5)}
const s=fs.readFileSync(F,'utf8').replace(/const HR_RE=\{[^}]*\},HR_DH=\[[^\]]*\]/,'const HR_RE={'+Object.entries(RE).map(x=>x.join(':')).join(',')+'},HR_DH=['+DH.join(',')+']');fs.writeFileSync(F,s);console.log(Object.keys(RE).length+' étapes retirées au sort ; dirhams demandés : '+Math.min(...DH)+' à '+Math.max(...DH))})()}
