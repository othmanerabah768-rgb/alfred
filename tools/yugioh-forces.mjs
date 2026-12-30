/* Force des decks prêts, pour le tournoi (js/77) : node tools/yugioh-forces.mjs [duels par deck] [ms par choix] [n° du processus] [nombre] ; puis « node tools/yugioh-forces.mjs fin ».
   Chaque deck joue contre d’autres decks, les deux côtés tenus par l’adversaire de yugioh/moteur.js. Les résultats (yugioh/forces.duels.N) donnent une note par le modèle de Bradley-Terry, ramenée entre 0 et 100, dans yugioh/forces.json {clé : note}.
   À relancer à la main quand beaucoup de decks changent ; d’ici là un deck nouveau reçoit la moyenne de son groupe. */
import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';import {fileURLToPath} from 'node:url';import {Y,V} from './yugioh-essai.mjs';
const O=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..','yugioh'),K=V.dk,n=K.length;
if(process.argv[2]==='fin'){const W=K.map(()=>K.map(()=>0));let nb=0;for(const f of fs.readdirSync(O).filter(f=>/^forces\.duels\.\d+$/.test(f)))for(const l of fs.readFileSync(O+'/'+f,'utf8').trim().split('\n')){const [a,b,p]=l.split(' ').map(Number);nb++;if(p===2){W[a][b]+=.5;W[b][a]+=.5}else W[p?b:a][p?a:b]++}
let S=K.map(()=>1);for(let t=0;t<400;t++){const N=S.map((s,i)=>{let w=.7,d=1.4/(s+1);for(let j=0;j<n;j++){const m=W[i][j]+W[j][i];if(m){w+=W[i][j];d+=m/(s+S[j])}}return w/d});S=N}
const L=S.map(Math.log),a=Math.min(...L),b=Math.max(...L),o={};K.forEach((d,i)=>o[d.k]=Math.round((L[i]-a)/(b-a)*100));fs.writeFileSync(O+'/forces.json',JSON.stringify(o));
const ix=JSON.parse(fs.readFileSync(O+'/index.json','utf8'));ix.f['forces.json']=crypto.createHash('sha256').update(fs.readFileSync(O+'/forces.json')).digest('hex');ix.v=crypto.createHash('sha256').update(JSON.stringify(ix.f)).digest('hex').slice(0,12);fs.writeFileSync(O+'/index.json',JSON.stringify(ix));
console.log(nb+' duels');K.map((d,i)=>[o[d.k],(d.q?'* ':'  ')+d.n,W[i].reduce((x,y)=>x+y,0)+'/'+W.reduce((x,y,j)=>x+y[i]+W[i][j],0)]).sort((x,y)=>x[0]-y[0]).forEach(x=>console.log(x.join('  ')));process.exit(0)}
const NB=+(process.argv[2]||16),MS=+(process.argv[3]||40),PN=+(process.argv[4]||0),PT=+(process.argv[5]||1),out=O+'/forces.duels.'+PN;
let x=0;for(let t=1;t<=NB/2;t++)for(let i=0;i<n;i++){const j=(i+t*7+(t*t)%5)%n;if(i===j||x++%PT!==PN)continue;const g=t*1000+i,I=[new Y.Adversaire(0,1),new Y.Adversaire(1,1)],D=new Y.Duel({graine:g,j:[K[t%2?i:j],K[t%2?j:i]].map(d=>({m:d.m,e:d.e}))});I.forEach(a=>a.ms=MS);let re=0,k=0;const t0=Date.now();
try{for(;k<1500;k++){D.va();if(D.fin||D.tour>40)break;const q=D.q;if(D.refus){D.log.pop();I[q.player].plan=[];D.rep(Y.hasard(q,I[q.player].r,q.player,++re));if(re>200)throw new Error('bloqué');continue}re=0;D.rep(I[q.player].decide(D))}
const lp=D.lp(),p=D.fin?D.fin.p:lp[0]===lp[1]?2:lp[0]>lp[1]?0:1,r=p>1?2:t%2?p:1-p;fs.appendFileSync(out,i+' '+j+' '+r+' '+D.tour+' '+(Date.now()-t0)+'\n')}catch(e){console.log(K[i].n,K[j].n,e.message)}D.ferme()}
process.exit(0);
