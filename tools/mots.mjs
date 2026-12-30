// كلمات متقاطعة : fabrique mots/grilles.json à partir de mots/mots.txt. Aucun mot et aucune définition ne revient d’une grille à l’autre.
//   node tools/mots.mjs          refait toutes les grilles (même tirage à chaque fois ; les parties déjà jouées ne correspondent plus : à éviter une fois en ligne)
//   node tools/mots.mjs --garde  garde les grilles et ne reprend que les définitions corrigées
//   node tools/mots.mjs --check  vérifie seulement
// Mots et définitions : rédigés pour Alfred (pas repris d’un jeu ni d’un dictionnaire). Contrôlés à la rédaction, le 30/12/2026 : orthographe et pluriels avec le dictionnaire libre Arramooz et les
// fréquences de wordfreq, capitales avec les données Unicode CLDR et world-countries. Ces données ne sont pas dans le dépôt. Pas de texte religieux cité (règle du projet : jamais sans source nommée).
import fs from 'node:fs';import path from 'node:path';
const R=path.resolve(path.dirname(new URL(import.meta.url).pathname),'..'),TXT=path.join(R,'mots/mots.txt'),OUT=path.join(R,'mots/grilles.json');
/* الهمزة لا تُحتسب : أ إ آ ا même case */
export const plie=s=>s.replace(/[أإآ]/g,'ا');
const pur=s=>plie(s).replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/ؤ/g,'و').replace(/ئ/g,'ي');
export function lire(){const L=[],vu=new Map(),vd=new Map();let n=1,g='';for(const l of fs.readFileSync(TXT,'utf8').split('\n')){if(!l||/^# /.test(l))continue;const h=l.match(/^## (\d) (.*)$/);if(h){n=+h[1];g=h[2];continue}
const [m,d]=l.split('|');if(!/^[ء-ي]{2,}$/.test(m)||!d)throw Error('ligne : '+l);if(vu.has(pur(m)))throw Error('mot en double : '+m);if(vd.has(d))throw Error('définition en double : '+d);vu.set(pur(m),1);vd.set(d,1);L.push({m,d,n,g,k:plie(m)})}return L}
/* niveaux : mots par grille, colonnes, lignes, difficulté des mots */
const NIV=[[7,8,8,[1]],[8,8,9,[1]],[9,9,9,[1]],[10,10,10,[2]],[10,10,10,[2]],[11,10,11,[2]],[12,10,12,[2]],[12,11,12,[3,2]],[13,11,12,[3,2]],[13,11,13,[3,2]]],PAR=18;
let sd=20261230;const al=()=>{sd=(sd+0x6D2B79F5)|0;let t=Math.imul(sd^sd>>>15,1|sd);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const nu=s=>pur(s).replace(/^ال(?=...)/,''),mots=d=>new Set((pur(d).match(/[ء-ي]+/g)||[]).flatMap(x=>[x,x.replace(/^(?:وال|بال|كال|فال|لل|ال|[وبلفك])/,'')]));
/* une réponse ne doit pas être écrite dans la définition d’un autre mot de la même grille */
const vend=(a,b)=>mots(a.d).has(nu(a===b?'':b.m))||mots(b.d).has(nu(a.m));
/* pose : a = 0 horizontal (de droite à gauche), 1 vertical ; x compté depuis la droite */
function essai(C,[nb,W,H]){const G=new Map(),P=[],cl=(x,y)=>x+','+y;let x0=0,x1=0,y0=0,y1=0,cr=0;
const peut=(w,x,y,a)=>{const n=w.k.length,dx=a?0:1,dy=a?1:0;const X0=Math.min(x0,x),X1=Math.max(x1,x+dx*(n-1)),Y0=Math.min(y0,y),Y1=Math.max(y1,y+dy*(n-1));if(X1-X0>=W||Y1-Y0>=H)return -1;if(G.has(cl(x-dx,y-dy))||G.has(cl(x+dx*n,y+dy*n)))return -1;let c=0;
for(let i=0;i<n;i++){const X=x+dx*i,Y=y+dy*i,g=G.get(cl(X,Y));if(g){if(g.l!==w.k[i]||g.a&(1<<a))return -1;c++}else if(G.has(cl(X+dy,Y+dx))||G.has(cl(X-dy,Y-dx)))return -1}return c===n?-1:c*10-((X1-X0+1)*(Y1-Y0+1)-(x1-x0+1)*(y1-y0+1))*.22+n*.4};
const met=(w,x,y,a)=>{const dx=a?0:1,dy=a?1:0;[...w.k].forEach((l,i)=>{const k=cl(x+dx*i,y+dy*i),g=G.get(k);if(g){g.a|=1<<a;cr++}else G.set(k,{l,a:1<<a})});const n=w.k.length;if(!P.length){x0=x1=x;y0=y1=y}x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x+dx*(n-1));y1=Math.max(y1,y+dy*(n-1));P.push({w,x,y,a})};
const gr={},bon=w=>!(w.g!=='عام'&&gr[w.g]>=2)&&!P.some(p=>vend(p.w,w)),plus=w=>gr[w.g]=(gr[w.g]||0)+1;
const p=C.slice(0,14).filter(w=>w.k.length<=Math.min(W,H)).sort((a,b)=>b.k.length-a.k.length)[0];met(p,0,0,al()<.5?0:1);plus(p);let reste=C.filter(w=>w!==p);
while(P.length<nb){let b=null,bs=-1e9;for(const w of reste){if(w.k.length>Math.max(W,H))continue;for(let i=0;i<w.k.length;i++)for(const [k,g] of G){if(g.l!==w.k[i]||g.a===3)continue;const a=g.a===1?1:0,[X,Y]=k.split(',').map(Number),x=a?X:X-i,y=a?Y-i:Y,s=peut(w,x,y,a);if(s>-1&&s+al()*2>bs&&bon(w)){bs=s;b=[w,x,y,a]}}}if(!b)return null;met(...b);plus(b[0]);reste=reste.filter(w=>w!==b[0])}
return{P:P.map(p=>({w:p.w,x:p.x-x0,y:p.y-y0,a:p.a})),W:x1-x0+1,H:y1-y0+1,cr,n:G.size,s:cr*3-(x1-x0+1)*(y1-y0+1)*.12}}
const mele=L=>{for(let i=L.length-1;i>0;i--){const j=Math.floor(al()*(i+1));[L[i],L[j]]=[L[j],L[i]]}return L};
function fabrique(){const L=lire(),pris=new Set(),O=[];NIV.forEach((N,iv)=>{for(let g=0;g<PAR;g++){let b=null;for(let e=0;e<40||(!b&&e<400);e++){const S=N[3].map(d=>mele(L.filter(w=>w.n===d&&!pris.has(w))));/* niveaux durs : moitié mots rares */const C=S.length>1?mele([...S[0].slice(0,60),...S[1].slice(0,50)]):S[0].slice(0,110);/* les mots longs d’abord, tant qu’il en reste */const lg=S.flat().filter(w=>w.k.length>=7).slice(0,3);const r=essai([...lg,...C.filter(w=>!lg.includes(w))],N);if(r&&(!b||r.s>b.s))b=r}
if(!b)throw Error('grille impossible : niveau '+(iv+1)+' n° '+(g+1));b.P.forEach(p=>pris.add(p.w));O.push({n:iv+1,w:b.W,h:b.H,m:b.P.sort((p,q)=>p.y-q.y||p.x-q.x||p.a-q.a).map(p=>[p.w.m,p.w.d,p.x,p.y,p.a])})}process.stderr.write('niveau '+(iv+1)+' ')});return O}
/* contrôle complet, aussi lancé par tests/mots.test.cjs */
export function controle(O,L){const D=new Map(L.map(w=>[w.m,w])),vu=new Set(),e=[];let cr=0;O.forEach((g,i)=>{const c=new Map(),S=new Set();g.m.forEach(([m,d,x,y,a])=>{const t='grille '+(i+1)+' « '+m+' » : ';if(!D.has(m)||D.get(m).d!==d)e.push(t+'définition différente de mots.txt');if(vu.has(pur(m)))e.push(t+'déjà servi');vu.add(pur(m));if(S.has(x+','+y+','+a))e.push(t+'même départ');S.add(x+','+y+','+a);
[...plie(m)].forEach((l,k)=>{const X=x+(a?0:k),Y=y+(a?k:0),q=X+','+Y;if(X<0||Y<0||X>=g.w||Y>=g.h)e.push(t+'hors de la grille');const o=c.get(q);if(o){if(o.l!==l||o.a===a||o.x)e.push(t+'croisement faux');o.x=1;cr++}else c.set(q,{l,a})})});
/* toute suite de deux cases voisines ou plus est un mot annoncé, et tout se touche */
const has=(x,y)=>c.has(x+','+y);let n=0;for(let y=0;y<g.h;y++)for(let x=0;x<g.w;x++)if(has(x,y)){if(!has(x-1,y)&&has(x+1,y)){n++;if(!S.has(x+','+y+',0'))e.push('grille '+(i+1)+' : suite sans définition')}if(!has(x,y-1)&&has(x,y+1)){n++;if(!S.has(x+','+y+',1'))e.push('grille '+(i+1)+' : suite sans définition')}}if(n!==g.m.length)e.push('grille '+(i+1)+' : compte de mots');
const f=[[...c.keys()][0]],v=new Set(f);while(f.length){const [x,y]=f.pop().split(',').map(Number);for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const k=(x+a)+','+(y+b);if(c.has(k)&&!v.has(k)){v.add(k);f.push(k)}}}if(v.size!==c.size)e.push('grille '+(i+1)+' : en morceaux');
g.m.forEach((p,j)=>g.m.forEach((q,k)=>{if(j<k&&vend({m:p[0],d:p[1]},{m:q[0],d:q[1]}))e.push('grille '+(i+1)+' : « '+p[0]+' » et « '+q[0]+' » se donnent la réponse')}))});return{e,grilles:O.length,mots:vu.size,croisements:cr}}
if(process.argv[1]===new URL(import.meta.url).pathname){const o=process.argv[2],L=lire();let O;if(o)O=JSON.parse(fs.readFileSync(OUT,'utf8'));else O=fabrique();
if(o==='--garde'){const D=new Map(L.map(w=>[w.m,w.d]));O.forEach(g=>g.m.forEach(m=>m[1]=D.get(m[0])||m[1]))}
const r=controle(O,L);if(r.e.length){console.error(r.e.join('\n'));process.exit(1)}if(o!=='--check')fs.writeFileSync(OUT,'['+O.map(g=>JSON.stringify(g)).join(',\n')+']\n');console.log(r.grilles+' grilles, '+r.mots+' mots différents sur '+L.length+', '+r.croisements+' croisements')}
