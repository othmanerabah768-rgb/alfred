// النقّاز : joueur automatique et comparaison des étapes, pour tests/naqqaz-regles.test.cjs.
// node tools/naqqaz-etapes.cjs : retire au sort (NQ_RE, js/95) les étapes jamais finies, dont une étoile est hors d’atteinte, ou trop proches d’une autre. À lancer après tout changement de js/94 ou js/95.
// Le joueur automatique ne décide que tous les 8 pas (0,13 s) et les pièges sont un peu plus gros pour lui : ce qu’il finit se joue aussi avec un pouce.
const fs=require('fs'),vm=require('vm'),path=require('path'),J=f=>path.join(__dirname,'../js/'+f);
const charge=()=>{const c=vm.createContext({console,Math});vm.runInContext(fs.readFileSync(J('94-naqqaz-regles.js'),'utf8')+fs.readFileSync(J('95-naqqaz-marahil.js'),'utf8')+';var Z={NQ_H,NQ_N,NQ_PM,NQ_L,NQ_RE,NQ_M,NQ_G,nqNiv,nqPartie,nqPas,nqOu,nqT,nqDur,nqAtt,nqPos,NQ_NV,NQ_AR}',c);return c.Z};
module.exports=Z=>{
const copie=S=>{const c=Object.assign({},S);c.mod=Object.assign({},S.mod);c.cr=Object.assign({},S.cr);c.dr=Object.assign({},S.dr);c.mo=Object.assign({},S.mo);c.ev=[];if(S.b){c.b=Object.assign({},S.b);c.b.P=S.b.P.map(p=>p.slice())}c.dec=S.dec;c.fz=S.fz;c.Pr=[];return c};
const I=[{g:1,s:1},{g:1,s:0},{g:0,s:0},{g:0,s:1},{g:-1,s:0},{g:-1,s:1}],PAS=8;
/* file de priorité */
class Tas{constructor(){this.a=[]}get n(){return this.a.length}push(v){const a=this.a;let i=a.length;a.push(v);while(i){const p=(i-1)>>1;if(a[p].c<=v.c)break;a[i]=a[p];i=p}a[i]=v}pop(){const a=this.a,r=a[0],v=a.pop();if(a.length){let i=0;for(;;){let k=2*i+1;if(k>=a.length)break;if(k+1<a.length&&a[k+1].c<a[k].c)k++;if(a[k].c>=v.c)break;a[i]=a[k];i=k}a[i]=v}return r}}
/* de l’état S0 jusqu’au but : k = numéro d’étoile, ou -1 pour la porte */
function vers(S0,k,max,f=.6){const L=Z.nqNiv(S0.n),W=L.w,ei=k<0?0:L.et[k],ex=k<0?L.fx*16+10:ei%W*16+3,ey=k<0?0:Math.floor(ei/W)*16;const Q=new Tas(),vu=new Set();
const cout=(S,p)=>{let d=Math.abs(ex-S.x);if(k>=0&&d<80)d+=Math.abs(ey-S.y)*.5;if(L.bo&&k<0){const b=S.b;if(b&&b.pv>0)d=Math.abs(S.x+5-b.x-15)*.2;else if(!b)d=Math.abs(L.bo.x1-S.x);d+=(b?b.pv:L.bo.pv)*1500}return p*PAS*f+d};Q.push({S:S0,p:0,c:0,pa:null,a:-1});let v=0;
while(Q.n&&v<max){const q=Q.pop();v++;for(let a=0;a<6;a++){const S=copie(q.S);let ok=0;for(let j=0;j<PAS&&!S.fin;j++){Z.nqPas(S,I[a]);if(k>=0&&S.st>>k&1){ok=1;break}}if(S.fin==='ok'&&k<0)ok=1;if(ok)return{S,q,a,v};if(S.fin)continue;S.ev=[];
const cl=S.b&&S.b.pv>0?(S.x/14|0)+','+(S.y/14|0)+','+Math.sign(Math.round(S.vx))+','+Math.sign(Math.round(S.vy/2))+','+(S.t/16|0)+','+S.gr+','+S.b.pv:(S.x/6|0)+','+(S.y/6|0)+','+Math.round(S.vx)+','+Math.round(S.vy/1.5)+','+(S.t/24|0)%60+','+S.gr+S.js;if(vu.has(cl))continue;vu.add(cl);Q.push({S,p:q.p+1,c:cout(S,q.p+1),pa:q,a})}}return null}
const chemin=r=>{const A=[r.a];let q=r.q;while(q.pa){A.push(q.a);q=q.pa}return A.reverse()};
/* toute l’étape, les étoiles d’abord ; rend le temps et les coups, ou la raison de l’échec */
function joue(n,max){let r;for(const f of[.6,.9,.35]){r=joue1(n,max,f);if(r.ok)break}return r}
function joue1(n,max,f){let S=Z.nqPartie(n);S.marge=1.5;const L=Z.nqNiv(n),A=[];if(L.et.length<3)return{non:'étoiles '+L.et.length};const O=L.et.map((e,k)=>[e%L.w,k]).sort((a,b)=>a[0]-b[0]).map(e=>e[1]);
for(const k of [...O,-1]){if(k>=0&&S.st>>k&1)continue;const r=vers(S,k,max||(L.bo&&k<0?12000:7000),f);if(!r)return{non:'but '+k};A.push(...chemin(r));S=r.S;S.ev=[]}return{ok:1,t:S.t,A,S}}
/* ressemblance : part des morceaux de 10 colonnes (relief et cases, sans la hauteur du sol ni la jarre à l’arme, au même endroit partout) que deux étapes ont en commun */
function vue(n){const L=Z.nqNiv(n),C=[],P=new Set();for(let x=0;x<L.w;x++){let h=15;for(let y=14;y>=0&&L.T[y*L.w+x];y--)h=y;const c=[];for(let y=0;y<15;y++){const k=L.T[y*L.w+x];if(y<h&&k&&k!==18&&k!==19&&k!==22)c.push(y-h+':'+k)}C.push([h,c.join()])}for(let x=0;x+10<=L.w;x++){const s=C.slice(x,x+10),b=s[0][0],t=s.map(c=>c[0]-b+'/'+c[1]).join('|');if(!/^[0\/|]*$/.test(t))P.add(t)}return P}
const pareil=(a,b)=>{let k=0;for(const x of a)if(b.has(x))k++;return k/Math.min(a.size,b.size)};
/* un but à la fois, pour mettre au point un passage */
function joue2(n,M){const S=()=>{const s=Z.nqPartie(n);s.marge=1.5;return s};return{p:!!vers(S(),-1,M||4000),e:!Z.nqNiv(n).et.length||!!vers(S(),0,M||4000)}}
return{joue,joue2,vue,pareil,copie,I,PAS}};
/* une étape bonne : finie, trois étoiles, différente de celles de V */
const LIM=.3;
function cherche(Z,O,n,r,V,dit){for(;;r++){if(r>150)throw new Error('étape '+n);if(r)Z.NQ_RE[n]=r;else delete Z.NQ_RE[n];Z.nqNiv(n,r);const v=O.vue(n);if(V.some(w=>w&&O.pareil(v,w)>LIM))continue;const q=O.joue(n);if(q.ok)return{r,v,t:q.t};if(dit)console.log(n,r,q.non,Z.nqNiv(n).su.join(' '))}}
module.exports.charge=charge;module.exports.LIM=LIM;
if(require.main===module){const {Worker,isMainThread,parentPort,workerData}=require('worker_threads');
if(isMainThread&&!process.argv[2]){(async()=>{/* un fil par monde, puis comparaison entre les mondes */const W=[],R={};let m=0;await Promise.all([1,2,3,4].map(async()=>{while(m<10){const k=m++;await new Promise((ok,non)=>{const w=new Worker(__filename,{argv:[],workerData:k});w.on('message',x=>Object.assign(R,x));w.on('error',non);w.on('exit',ok)})}}));
const Z=charge(),O=module.exports(Z),V=[];for(const k in Z.NQ_RE)delete Z.NQ_RE[k];let tot=0;for(let n=1;n<=Z.NQ_N;n++){const x=R[n];if(x.r)Z.NQ_RE[n]=x.r;Z.nqNiv(n,x.r);let v=O.vue(n);if(V.some(w=>O.pareil(v,w)>LIM)){const y=cherche(Z,O,n,x.r+1,V,1);v=y.v;x.t=y.t}V.push(v);tot+=x.t}
const F=J('95-naqqaz-marahil.js');fs.writeFileSync(F,fs.readFileSync(F,'utf8').replace(/const NQ_RE=\{[^}]*\}/,()=>'const NQ_RE='+JSON.stringify(Z.NQ_RE).replace(/"/g,'')));console.log(Object.keys(Z.NQ_RE).length+' étapes retirées au sort, '+Math.round(tot/Z.NQ_N/60)+' s en moyenne pour le joueur automatique')})()}
else{const Z=charge(),O=module.exports(Z),V=[],R={},k=isMainThread?+process.argv[2]-1:workerData;for(let n=k*Z.NQ_PM+1;n<=(k+1)*Z.NQ_PM;n++){const x=cherche(Z,O,n,0,V,1);V.push(x.v);R[n]={r:x.r,t:x.t}}if(!isMainThread)parentPort.postMessage(R);else console.log(JSON.stringify(R))}}
