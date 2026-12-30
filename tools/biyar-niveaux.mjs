// Mesure la force du téléphone au بيار et au سنوكر : node tools/biyar-niveaux.mjs p|s niveauA niveauB cadres [tremblement de A] [ms par coup]
// Avec un tremblement donné, A est un « joueur » : il vise bien ou mal selon ce nombre et regarde moins loin.
import fs from 'node:fs';import vm from 'node:vm';import path from 'node:path';
const R=path.resolve(path.dirname(new URL(import.meta.url).pathname),'..'),c=vm.createContext({console,Math,Date});
vm.runInContext(['92-biyar-physique','93-biyar-regles','94-biyar-robot'].map(f=>fs.readFileSync(R+'/js/'+f+'.js','utf8')).join('\n')+';var Z={blNeuf,blIA,blChoixIA,blEntier,blChoisit,BL_NIV,BL_T}',c);
const Z=c.Z,[k,a,b,n,tr,ms]=process.argv.slice(2),V=[+a,+b];if(+tr){Z.BL_NIV.push({a:+tr,v:.06,n:3,g:.5,p:6});V[0]=3}
if(process.env.B)Object.assign(Z.BL_NIV[+b],JSON.parse(process.env.B));
const st={g:[0,0],coups:[0,0],pots:[0,0],essais:[0,0],fautes:[0,0],serie:[0,0],long:0};
for(let i=0;i<+n;i++){const S=Z.blNeuf(k,[{},{}],{but:1,r:+process.env.ROUGES||15});S.deb=S.pl=i%2;let t=0;while(S.ph!=='fin'&&t++<400){const q=S.pl;if(S.ph==='choix'){Z.blChoisit(S,Z.blChoixIA(S,Math.min(2,V[q])));continue}const h=Z.blIA(S,V[q],+ms||400);if(h.x)S.b[0]=h.x;const cas=S.ph==='casse',o=Z.blEntier(S,h);st.coups[q]++;if(h.ap&&!cas){st.essais[q]++;if(o.r.in.some(x=>x[0]===h.ap.b&&x[1]===h.ap.p))st.pots[q]++}if(o.E.some(e=>e.k==='faute'))st.fautes[q]++}
if(t>=400)st.long++;else st.g[S.g]++;if(S.bm)S.bm.forEach((x,q)=>st.serie[q]=Math.max(st.serie[q],x))}
console.log(k,'A',a,tr||'','B',b,JSON.stringify(st));
