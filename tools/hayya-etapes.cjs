// الحية : joueur automatique et comparaison des étapes, pour tests/hayya-regles.test.cjs.
// node tools/hayya-etapes.cjs : retire au sort (HY_RE, js/88) les étapes trop proches d’une autre ou jamais finies. À lancer après tout changement d’un générateur.
const fs=require('fs'),vm=require('vm'),path=require('path'),F=path.join(__dirname,'../js/88-hayya-regles.js');
const charge=()=>{const c=vm.createContext({console,Math});vm.runInContext(fs.readFileSync(F,'utf8')+';var Z={HY_L,HY_H,HY_T,HY_N,HY_RE,hyNiv,hyPartie,hyVa,hyPas,hyDessous}',c);return c.Z};
module.exports=Z=>{const L=Z.HY_L,H=Z.HY_H,T=Z.HY_T;
const im=[p=>p,p=>p-p%L+L-1-p%L,p=>(H-1-Math.floor(p/L))*L+p%L,p=>T-1-p],vues=v=>im.map(f=>Uint8Array.from({length:T},(_,p)=>+v.M[f(p)]));
/* part des murs différents, dans le miroir le plus ressemblant */
const loin=(A,B)=>Math.min(...B.map(b=>{let e=0,u=0;for(let p=0;p<T;p++){e+=A[0][p]^b[p];u+=A[0][p]|b[p]}return e/u}));
const ecart=N=>{const V=N.map(vues);let m=[1,0,0];for(let a=0;a<N.length;a++)for(let b=0;b<a;b++){const e=loin(V[a],V[b]);if(e<m[0])m=[e,b+1,a+1]}return m};
/* joueur automatique : plus court chemin s’il garde ensuite un chemin vers sa queue, sinon il suit sa queue */
function joue(S,max){const occ=(s,x)=>{const o=new Uint8Array(T);s.forEach(p=>o[p]=1);S.mob.forEach(m=>m.a.forEach(p=>o[p]=o[p]||(x?1:0)));for(const p of (S.gt||[]).concat(S.fx||[],S.ri?S.ri.s:[]))o[p]=1;if(S.ai&&S.ai.i>=0&&!Z.hyDessous(S,S.s[0]))for(let p=0;p<T;p++)if(Z.hyDessous(S,p))o[p]=1;return o};
const bfs=(de,vers,o)=>{const P=new Int16Array(T).fill(-1),Q=[de];P[de]=-2;for(let k=0;k<Q.length;k++){for(let d=0;d<4;d++){const j=Z.hyVa(S,Q[k],d);if(j<0||P[j]!==-1||o[j]&&j!==vers)continue;P[j]=Q[k]*4+d;if(j===vers){const R=[];let x=j;while(P[x]!==-2){R.push([P[x]%4,x]);x=Math.floor(P[x]/4)}return R.reverse()}Q.push(j)}}return null};
while(!S.fin&&S.pas<max){let d=-1;const s=S.s,h=s[0];for(const x of [1,0]){const r=bfs(h,S.ke>=0?S.ke:S.f,occ(s,x));if(r){const v=r.map(e=>e[1]).reverse().concat(s).slice(0,s.length+S.pou+S.pm),o=occ(v,x);if(bfs(v[0],v[v.length-1],o)||v.length<8){d=r[0][0];break}}}
/* sous l’aigle : sortir au plus vite */if(S.ai&&S.ai.i>=0&&Z.hyDessous(S,h)){const o=occ(s,1);let m=null;for(let p=0;p<T;p++)if(!o[p]&&!Z.hyDessous(S,p)&&Math.abs(p%L-h%L)<5&&Math.abs(Math.floor(p/L)-Math.floor(h/L))<5){const r=bfs(h,p,o);if(r&&(!m||r.length<m.length))m=r}if(m)d=m[0][0]}
if(d<0){let best=-1;for(let k=0;k<4;k++){const j=Z.hyVa(S,h,k);if(j<0||s.includes(j)&&(j!==s[s.length-1]||S.pou)||S.mob.some(m=>m.a[m.k]===j)||S.ri&&S.ri.s.includes(j)||(S.gt||[]).includes(j))continue;const v=[j,...s].slice(0,s.length+(S.pou?1:0)),r=bfs(j,v[v.length-1],occ(v,0)),n=r?r.length+1000:0;if(n>best){best=n;d=k}}}
if(d>=0&&d!==S.d)S.q=[d];Z.hyPas(S);S.ev=[]}return S.fin==='ok'}
return{vues,loin,ecart,joue}};
if(require.main===module){const Z=charge(),O=module.exports(Z),V=[];const RE0={...Z.HY_RE};for(const k in Z.HY_RE)delete Z.HY_RE[k];
for(let n=1;n<=Z.HY_N;n++)for(let r=RE0[n]||0;;r++){if(r>400)throw new Error('étape '+n);if(r)Z.HY_RE[n]=r;const v=O.vues(Z.hyNiv(n));if(V.some(w=>O.loin(v,w)<.4))continue;let ok=0;for(let g=1;g<=4&&!ok;g++)ok=O.joue(Z.hyPartie('n',{n,g:g*31}),6000);if(ok){V.push(v);break}}
fs.writeFileSync(F,fs.readFileSync(F,'utf8').replace(/const HY_RE=\{[^}]*\}/,()=>'const HY_RE='+JSON.stringify(Z.HY_RE).replace(/"/g,'')));console.log(Object.keys(Z.HY_RE).length+' étapes retirées au sort')}
