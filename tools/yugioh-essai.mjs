/* Contrôle des données et du moteur, sans écran : node tools/yugioh-essai.mjs [duels] [rapide]
   avec « rapide » : le moteur seul ; sans : des parties entières contre l’adversaire
   1. chaque carte est créée dans le moteur : son script doit se charger sans erreur ; 2. des duels complets entre les decks, sans blocage ni erreur. */
import fs from 'node:fs';import path from 'node:path';import vm from 'node:vm';
const O=path.resolve(path.dirname(new URL(import.meta.url).pathname),'..','yugioh'),lit=f=>fs.readFileSync(path.join(O,f),'utf8');
for(const f of ['ocgcore.js','moteur.js'])vm.runInThisContext(lit(f),{filename:f});
const ab=f=>{const b=fs.readFileSync(path.join(O,f));return b.buffer.slice(b.byteOffset,b.byteOffset+b.length)},F=JSON.parse(lit('index.json')).f,cartes=JSON.parse(lit('cartes.json')),V=JSON.parse(lit('divers.json'));
export const Y=await YgMoteur({wasm:ab('ocgcore.wasm'),cartes,paquets:Object.keys(F).filter(f=>f.startsWith('scripts/')).map(ab)});export {V,cartes};
if(process.argv[1]===new URL(import.meta.url).pathname){let bad=0;const NB=+(process.argv[2]||20);
{const L=cartes.filter(c=>!(c[3]&0x4000)).map(c=>c[0]),t=Date.now();for(let i=0;i<L.length;i+=300){const n=Y.err.length,D=new Y.Duel({graine:1,j:[{m:L.slice(i,i+300),e:[]},{m:L.slice(0,10),e:[]}]});D.va();D.ferme();if(Y.err.length>n){console.log('scripts',i,Y.err.slice(n).join('\n').slice(0,1500));bad++;Y.err.length=0}}console.log(L.length+' cartes chargées, '+bad+' paquets en erreur, '+(Date.now()-t)+' ms')}
let tours=0,rf=0,fins={};for(let g=0;g<NB;g++){const a=V.dk[g%V.dk.length],b=V.dk[(g*7+3)%V.dk.length];
if(process.argv[3]==='rapide'){const D=new Y.Duel({graine:g+1,j:[a,b]});let s=g*99+1;const r=()=>{s=Math.imul(s^s>>>15,2246822519)+0x9e3779b9|0;return(s>>>0)/2**32};let n=0,re=0;try{for(;n<4000;n++){D.va();if(D.fin)break;if(D.refus){rf++;D.log.pop();if(++re>300)throw new Error('bloqué '+JSON.stringify(D.q,(k,v)=>typeof v==='bigint'?Number(v):v).slice(0,600))}else re=0;D.rep(Y.hasard(D.q,r,D.q.player,re))}tours+=D.tour;fins[D.fin?D.fin.r:'long']=(fins[D.fin?D.fin.r:'long']||0)+1}catch(e){bad++;console.log(a.n,'/',b.n,e.message)}D.ferme()}}
/* sans « rapide » : des parties comme sur le téléphone (Partie : table, questions, évènements, adversaire qui réfléchit), le joueur répondant au hasard */
if(process.argv[3]!=='rapide')for(let g=0;g<NB;g++){const a=V.dk[(g*3)%V.dk.length],b=V.dk[(g*11+5)%V.dk.length];let s=g*77+5;const r=()=>{s=Math.imul(s^s>>>15,2246822519)+0x9e3779b9|0;return(s>>>0)/2**32};let m=null,fin=null,re=0,n=0;
const P=new Y.Partie({graine:g+500,premier:g%2,moi:a,lui:b,niv:0},x=>{if(x.q)m=x;if(x.fin)fin=x.fin;if(x.refus)rf++;for(const e of x.L||[])if(e.k==='pioche'&&e.p&&e.c.length||e.k==='pose'&&e.p&&e.c)throw new Error('carte cachée montrée')});
try{P.avance();for(;!fin&&n<700;n++){if(!m)throw new Error('pas de question');const q=P.D.q;re=m.refus?re+1:0;if(re>200)throw new Error('bloqué '+q.type);JSON.stringify(m);m=null;let x=Y.hasard(q,r,q.player,re);if((q.type===18||q.type===24)&&x)x=x.map(([p,l,z])=>[p===P.moi?0:1,l,z]);P.repond(x)}tours+=P.D.tour;fins[fin?fin.r:'long']=(fins[fin?fin.r:'long']||0)+1}catch(e){bad++;console.log(a.n,'/',b.n,e.stack.slice(0,300))}P.ferme()}
if(Y.err.length){bad++;console.log([...new Set(Y.err)].slice(0,8).join('\n'))}console.log(NB+' duels, '+tours+' tours, refus '+rf+', fins',fins);process.exit(bad?1:0)}
