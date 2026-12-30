/* Combos des decks prêts : node tools/yugioh-combos.mjs [secondes par deck] [n° du processus] [nombre de processus]
   Rien n’est écrit à la main ni par une IA : pour chaque deck, le vrai moteur joue un premier tour, essaie des milliers de suites depuis une main donnée
   (une carte de départ, puis deux, le reste ne sert à rien) et on garde la meilleure table. Chaque étape montrée a donc été jouée et acceptée par les règles.
   Sortie : yugioh/combos.json {clé du deck:{h:empreinte du deck, L:[{d:[cartes de départ], s:[étapes], t:{m,s,h}, g:graine, x:carte morte, j:réponses données au moteur}]}} ; g, x et j servent à l’entraînement (js/79). La carte 0 est « n’importe quelle carte de la main ». Un deck inchangé, dont les combos se rejouent pareil, n’est pas refait.
   En plusieurs processus, chacun écrit combos.json.N ; « node tools/yugioh-combos.mjs fin » les réunit et remet yugioh/index.json à jour. */
import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';import {fileURLToPath} from 'node:url';
import {Y,V} from './yugioh-essai.mjs';
const O=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..','yugioh'),SEC=+(process.argv[2]||60),PN=+(process.argv[3]||0),PT=+(process.argv[4]||1),C=Y.C;
const NOM=new Map(JSON.parse(fs.readFileSync(O+'/cartes.json','utf8')).map(c=>[c[0],c[10]]));
const TX=JSON.parse(fs.readFileSync(O+'/textes.json','utf8')),txt=i=>(TX[i]||[''])[0];
const F=O+'/combos.json',cle=d=>crypto.createHash('sha256').update('1'+d.m.join()+'|'+d.e.join()).digest('hex').slice(0,12);let av={};try{av=JSON.parse(fs.readFileSync(F,'utf8'))}catch(_){}
/* gardé : au moins trois étapes, ou deux dont la première va chercher la carte de la seconde ; et quelque chose doit venir du deck. a:1 = des cartes tombent du dessus du deck, donc la suite dépend de la chance */
const utile=l=>l.s.some(e=>e.l===64||e.r.some(r=>(r[2]===1||r[2]===64)&&'imp'.includes(r[0])))&&(l.s.length>2||l.v>1500&&!hasard(l)&&l.s[0].r.some(r=>r[0]==='m'&&r[2]===1)),
hasard=l=>l.s.some(e=>/top (card|\d+ cards?) of your Deck|from the top of your Deck/i.test(txt(e.c))&&e.r.some(r=>r[2]===1&&'gbcb'.includes(r[0]))||/excavate/i.test(txt(e.c))&&e.r.some(r=>r[2]===1&&r[0]==='m'));
const EXT=0x40|0x2000|0x800000|0x4000000;
/* carte morte : un grand monstre normal sans rapport avec le deck ; il ne peut que servir de défausse */
const MORTES=[...C.values()].filter(c=>c.type===0x11&&c.level===7&&!c.setcodes.length&&c.attack<2500).map(c=>c.code);
const alea=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const negue=/\bnegate\b/i,vite=/\(Quick Effect\)/i,inter=new Map();
/* cartes qui se jouent depuis la main au tour de l’autre : ni départ de combo, ni force sur la table */
const main1=i=>{const t=txt(i),c=C.get(i);return !!(c.type&1)&&!(c.type&EXT)&&(/discard this card(?! to add)|send this card from your hand|by discarding/i.test(t)&&/your opponent|either player|Quick Effect/i.test(t)||/if your opponent controls|during (either player's|your opponent's) turn/i.test(t)&&/from your hand/.test(t))&&!/Normal or Special Summoned/.test(t)};
/* ce qu’un monstre sur la table empêche l’adversaire de faire */
const force=i=>{if(!inter.has(i)){const t=main1(i)?'':txt(i);inter.set(i,(vite.test(t)?900:0)+(vite.test(t)&&negue.test(t)?1100:0)+(/cannot be (destroyed|targeted)|unaffected by/i.test(t)?250:0)+(/your opponent cannot|neither player can/i.test(t)?400:0))}return inter.get(i)};
function note(E,main){const M=E.cartes(0,4,1|2|256|512|65536).filter(Boolean),S=E.cartes(0,8,1|2).filter(Boolean),H=E.cartes(0,2,1).filter(Boolean);let v=0;
for(const c of M){if(c.code===E.o.mort)continue;const k=C.get(c.code),b=c.position&10;v+=b?250:250+Math.max(0,c.attack|0)*.4+(k&&k.type&EXT?450:k&&k.type&0x80?350:0)+force(c.code)+(c.overlayCards||[]).length*120}
for(const c of S){const k=C.get(c.code);if(!k)continue;const cache=c.position&10,dep=main.has(c.code);if(cache)v+=dep?60:k.type&4?650:k.type&0x10000?500:60;else v+=250}
for(const c of H)if(!main.has(c.code))v+=c.code===E.o.mort?0:420;v+=Math.min(12,E.nb(0,16))*25;v-=Math.max(0,8000-E.lp()[0])*.05;return v}
const pose=(d,dep,g)=>Y.pose(d,dep,g,MORTES.find(m=>!d.m.includes(m)));
/* joue : début imposé, puis au hasard ; s’arrête à la fin de la phase principale ou quand une pioche rendrait la suite chanceuse */
function joue(T,debut,r,dit){const o=T.o,D=T.D,log=[];let act=0,arr=0;const p0=5;Y.remet(D,T.P);try{for(let n=0;n<260;n++){D.va(L=>{if(dit)dit(L,D,null);if(D.pioche[0]>p0)arr=1;return arr});if(arr)return null;if(D.fin)break;const q=D.q;if(D.refus){D.log.pop();log.pop();if(n>240)return null}
if(D.tour>1)break;let a;if(log.length<debut.length&&!D.refus)a=debut[log.length];else a=q.player?rien(q,D,r):Y.hasard(q,r,0,D.refus?1:0);
if(q.type===11&&!q.player&&(a[0]===6||a[0]===7))break;if(q.type===11&&a[0]===2){log.length>=debut.length&&(a=null);if(!a){n++;const x=[];q.activates.forEach((_,i)=>x.push([5,i]));q.special_summons.forEach((_,i)=>x.push([1,i]));if(!x.length)break;a=x[r()*x.length|0]}}
if(q.type===11&&!q.player)act++;if(dit)dit(null,D,a);log.push(a);D.rep(a)}
return{v:note(D,o.dep)-act*45-log.length*2,log,D,act}}catch(e){return null}}
const pret=o=>{const D=new Y.Duel(o);return{o,D,P:Y.photo(D)}};
/* l’adversaire ne fait rien de lui-même */
const rien=(q,D,r)=>q.type===16&&!q.forced?null:q.type===12||q.type===13?0:Y.hasard(q,r,0,1);
/* montée : on garde la meilleure suite, on la coupe n’importe où et on rejoue la fin autrement */
function cherche(d,dep,ms,g,depuis){const o=pose(d,dep,g);o.dep=new Set(dep);const r=alea(g*31+7),T=pret(o);let best=depuis?joue(T,depuis,r):null;const t0=Date.now();let n=0,der=0;
while(Date.now()-t0<ms){n++;const k=best&&best.log.length&&r()<.88?(r()<.5?Math.max(0,best.log.length-1-(r()*8|0)):r()*best.log.length|0):0;const x=joue(T,k?best.log.slice(0,k):[],r);if(!x)continue;if(!best||x.v>best.v||x.v===best.v&&x.log.length<best.log.length){best=x;der=n}}
T.D.ferme();return best&&{...best,D:null,o,dep,n,der}}
/* les étapes, en clair : l’action, puis ce qu’elle a fait */
function etapes(b){const E=[];let cur=null;const P=x=>x&&(x.location&127),pas=(k,c,l)=>{cur={k,c,l,r:[]};E.push(cur)};
const T0=pret(b.o),x=joue(T0,b.log,alea(1),(L,D,a)=>{if(L){for(const m of L){
if(m.type===70&&!m.controller){if(!(cur&&cur.k==='e'&&cur.c===m.code&&!cur.v)){pas('e',m.code,P(m)&127)}cur.v=1}
else if((m.type===60||m.type===62)&&!m.controller){if(cur&&(cur.k==='n'||cur.k==='s')&&cur.c===m.code&&!cur.v)cur.v=1;else if(cur)cur.r.push(['i',m.code,cur.der&&cur.der[m.code]||0]);else pas('s',m.code,0)}
else if(m.type===50&&cur){const f=m.from,t=m.to,A=P(f),B=P(t);cur.der=cur.der||{};cur.der[m.card]=A;if(f.controller&&f.location||t.controller&&t.location)continue;const mat=m.reason&8,cout=m.reason&0x80;
if(t.overlay_sequence!==undefined)cur.r.push(['x',m.card,A]);else if(B===4||A===B)continue;else if(B===2)cur.r.push(['m',m.card,A]);else if(B===16)cur.r.push([mat?'x':cout?'c':'g',m.card,A]);else if(B===32)cur.r.push([mat?'x':cout?'cb':'b',m.card,A]);else if(B===8&&!(cur.k==='e'&&cur.c===m.card))cur.r.push(['p',m.card,A]);else if(B===1||B===64)cur.r.push(['d',m.card,A])}}}
else if(a&&D.q.type===11&&!D.q.player){const q=D.q,[t,i]=a,c=[q.summons,q.special_summons,0,q.monster_sets,q.spell_sets,q.activates][t];if(c&&c[i])pas(['n','s','','t','t','e'][t],c[i].code,P(c[i]))}});
if(!x){T0.D.ferme();return null}const D=x.D,mo=c=>c===b.o.mort?0:c,g=(l,f)=>D.cartes(0,l,1|2).filter(Boolean).map(c=>c.position&10?-c.code:c.code),t={m:g(4),s:g(8),h:g(2).map(Math.abs).filter(c=>c!==b.o.mort)};D.ferme();t.m=t.m.map(c=>Math.abs(c)===b.o.mort?0:c);for(const e of E){delete e.v;delete e.der;e.c=mo(e.c);for(const r of e.r)r[1]=mo(r[1])}
return{s:E,t,arr:x.log.length<b.log.length}}
const sortie=PT>1?F+'.'+PN:F;
/* retire les gestes inutiles d’un combo trouvé au hasard */
const raccourcit=(d,l)=>{if(!l.j)return l;const E=new Y.Entraine({deck:d,d:l.d,g:l.g,x:l.x,j:l.j},()=>{}),n=E.N,j=E.court();E.ferme();if(!j)return l;const o=Y.pose(d,l.d,l.g,l.x);o.dep=new Set(l.d);const e=etapes({o,log:j,dep:l.d});if(!e||e.arr)return l;RC.push(n);return{...l,s:e.s,t:e.t,j}},RC=[];
if(process.argv[2]==='fin'){for(const f of fs.readdirSync(O).filter(f=>/^combos\.json\.\d+$/.test(f)).sort()){Object.assign(av,JSON.parse(fs.readFileSync(O+'/'+f,'utf8')));fs.unlinkSync(O+'/'+f)}
const o={},non=[];for(const d of V.dk)if(av[d.k]&&av[d.k].h===cle(d)){const L=av[d.k].L.map(l=>raccourcit(d,l)).filter(utile);for(const l of L)if(hasard(l))l.a=1;o[d.k]={h:av[d.k].h,L}}else non.push(d.n);fs.writeFileSync(F,JSON.stringify(o));
const ix=JSON.parse(fs.readFileSync(O+'/index.json','utf8'));for(const f of ['combos.json','guides.json','forces.json'])if(fs.existsSync(O+'/'+f))ix.f[f]=crypto.createHash('sha256').update(fs.readFileSync(O+'/'+f)).digest('hex');ix.v=crypto.createHash('sha256').update(JSON.stringify(ix.f)).digest('hex').slice(0,12);fs.writeFileSync(O+'/index.json',JSON.stringify(ix));
console.log(RC.length+' combos raccourcis ; '+Object.keys(o).length+' decks avec combos'+(non.length?', sans : '+non.join(', '):''));process.exit(0)}
/* un combo gardé se rejoue-t-il encore pareil avec les scripts du jour ? */
const tient=(d,l)=>{if(!l.j)return false;try{const o=Y.pose(d,l.d,l.g,l.x);o.dep=new Set(l.d);const e=etapes({o,log:l.j,dep:l.d});return !!e&&!e.arr&&JSON.stringify([e.s,e.t])===JSON.stringify([l.s,l.t])}catch(_){return false}};
const out={};const seul=process.env.DECK;
V.dk.forEach((d,ix)=>{if(ix%PT!==PN||seul&&d.k!==seul)return;const h=cle(d);if(av[d.k]&&av[d.k].h===h&&!seul&&av[d.k].L.every(l=>tient(d,l))){out[d.k]=av[d.k];return}
const U=[...new Set(d.m)].filter(c=>!main1(c)),T=SEC*1000,t0=Date.now();
/* 1. chaque carte seule */
const vide=note({cartes:()=>[],nb:()=>0,lp:()=>[8000,0],o:{}},new Set()),A=U.map((c,i)=>cherche(d,[c],T*.3/U.length,i+1)).filter(x=>x&&x.v>vide+200).sort((a,b)=>b.v-a.v);
/* 2. les meilleures, plus longtemps */
const B=A.slice(0,4).map(x=>cherche(d,x.dep,T*.07,x.o.graine,x.log)).filter(Boolean).sort((a,b)=>b.v-a.v),un=B.length?B[0].v:0;
/* 3. à deux cartes */
globalThis.N1=A.reduce((s,x)=>s+x.n,0);const S=[...A.slice(0,6).map(x=>x.dep[0]),...U.filter(c=>!A.slice(0,6).some(x=>x.dep[0]===c))],Q=[];for(let i=0;i<Math.min(S.length,14);i++)for(let j=i;j<S.length&&j<18;j++)if(i!==j)Q.push([S[i],S[j]]);
const W=Q.map((p,i)=>cherche(d,p,T*.27/Q.length,500+i)).filter(Boolean).map(x=>({x,g:x.v-Math.max(...x.dep.map(c=>(A.find(a=>a.dep[0]===c)||{v:0}).v))})).sort((a,b)=>b.x.v+b.g*.5-a.x.v-a.g*.5).slice(0,3).map(({x})=>cherche(d,x.dep,T*.05,x.o.graine,x.log)).filter(Boolean).sort((a,b)=>b.v-a.v);
const L=[],vus=new Set();for(const b of [...B.slice(0,2),...W,...B.slice(2)]){if(L.length>=3)break;const e=etapes(b);if(!e||e.arr||e.s.length<2||L.length&&b.v<1500)continue;const f=e.t.m.map(Math.abs).sort().join();if(vus.has(f))continue;vus.add(f);L.push({d:b.dep,v:Math.round(b.v),s:e.s,t:e.t,g:b.o.graine,x:b.o.mort,j:b.log})}
out[d.k]={h,L};fs.writeFileSync(sortie,JSON.stringify(out));console.log(d.n,((Date.now()-t0)/1000).toFixed(0)+'s '+N1+' essais',L.map(l=>(seul?l.s.map(e=>e.k+' '+nm(e.c)+'@'+e.l+' ['+e.r.map(r=>r[0]+' '+nm(r[1])+'<'+r[2]).join('; ')+']').join('\n      ')+'\n':'')+l.d.map(c=>nm(c)).join(' + ')+' => '+l.t.m.map(c=>(c<0?'(posé) ':'')+nm(Math.abs(c))).join(', ')+' | '+l.t.s.map(c=>nm(Math.abs(c))).join(', ')+' ['+l.s.length+' étapes, '+l.v+']').join('\n   '))});
function nm(i){return NOM.get(i)||i}
fs.writeFileSync(sortie,JSON.stringify(out));if(Y.err.length)console.log(Y.err.slice(0,3));process.exit(0);
