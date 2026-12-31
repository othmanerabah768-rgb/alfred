// Les deux cartes de « رحلة بطل العالم » (BT_MAP, js/99-batal-donnees.js) : la terre seule, sans aucune frontière.
//   node tools/batal-carte.mjs <dossier de world-atlas (npm, Natural Earth, domaine public)>
import fs from 'node:fs';
const T=JSON.parse(fs.readFileSync(process.argv[2]+'/land-50m.json','utf8')),{scale:[sx,sy],translate:[tx,ty]}=T.transform;
const arcs=T.arcs.map(a=>{let x=0,y=0;return a.map(p=>[(x+=p[0])*sx+tx,(y+=p[1])*sy+ty])});
const ring=r=>r.flatMap((i,k)=>{const a=i<0?arcs[~i].slice().reverse():arcs[i];return k?a.slice(1):a});
const polys=T.objects.land.geometries.flatMap(g=>g.type==='Polygon'?[g.arcs]:g.arcs).map(p=>p.map(ring));
const M=l=>Math.log(Math.tan(Math.PI/4+l*Math.PI/360))*180/Math.PI;
const coupe=(P,[x0,y0,x1,y1])=>[[0,x0,1],[0,x1,-1],[1,y0,1],[1,y1,-1]].reduce((Q,[i,v,s])=>{const o=[];Q.forEach((b,k)=>{const a=Q[(k+Q.length-1)%Q.length],ia=(a[i]-v)*s>=0,ib=(b[i]-v)*s>=0;if(ia!==ib){const t=(v-a[i])/(b[i]-a[i]);o.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t])}if(ib)o.push(b)});return o},P);
const simp=(P,e)=>{if(P.length<3)return P;let m=0,k=0;const [a,b]=[P[0],P[P.length-1]],L=Math.hypot(b[0]-a[0],b[1]-a[1]);P.forEach((p,i)=>{const d=L?Math.abs((b[0]-a[0])*(a[1]-p[1])-(a[0]-p[0])*(b[1]-a[1]))/L:Math.hypot(p[0]-a[0],p[1]-a[1]);if(d>m){m=d;k=i}});return m>e?[...simp(P.slice(0,k+1),e).slice(0,-1),...simp(P.slice(k),e)]:[a,b]};
const aire=P=>Math.abs(P.reduce((s,p,i)=>{const q=P[(i+1)%P.length];return s+p[0]*q[1]-q[0]*p[1]},0)/2);
const vue=(lo0,lo1,la0,la1,e,amin)=>{const W=340,k=W/(lo1-lo0),H=Math.round((M(la1)-M(la0))*k),X=([a,b])=>[(a-lo0)*k,(M(la1)-M(b))*k];let d='';
for(const p of polys)for(const r of p){const q=coupe(r.filter(c=>c[1]>-80&&c[1]<84),[lo0-3,la0-3,lo1+3,la1+3]).map(X);if(q.length<4||aire(q)<amin)continue;const s=simp([...q,q[0]],e).slice(0,-1);if(s.length<3)continue;d+='M'+s.map(c=>c.map(v=>+v.toFixed(1)).join(' ')).join('L')+'z'}
return{b:[lo0,lo1,la0,la1],H,d}};
const e=vue(-15,51,27,64.5,.7,6),w=vue(-112,132,-28,68,.8,5);console.error(e.H,w.H,e.d.length,w.d.length);
console.log('const BT_MAP='+JSON.stringify({e,w})+';');
