// Équilibre de الرحلة : chaque adversaire de js/99-rihla-khoussoum.js contre un joueur ordinaire du téléphone (niveau v), sur de vraies parties.
//   node tools/rihla.cjs [jeu] [ville 1-12 ou « - »] [parties] [niveau du joueur ordinaire] [2 = deuxième رحلة]
// Rend, par ville : victoires de l’ordinaire (à deux, 50 = égalité), et, parmi ces victoires, combien réussissent le défi de la ville.
const fs=require('fs'),vm=require('vm'),path=require('path'),R=path.join(__dirname,'..'),A=process.argv;
const FI={rn:'76-ronda-regles',un:'85-uno-regles',rm:'85-rami-regles',da:'84-dama-regles',pc:'70-parchis-regles',mp:'72-monopoly-regles'};
const X=vm.createContext({crypto:globalThis.crypto,console,Date});
vm.runInContext([...Object.values(FI),'99-rihla-khoussoum','99-rihla-partie'].map(f=>fs.readFileSync(path.join(R,'js',f+'.js'),'utf8')).join('\n')+';UN_N=45;UN_MS=1e9;globalThis.D={RH_A,RH_V,rhNeuf,rhDefi,joue:(k,S)=>rhTourne(k,S)}',X);
/* un tour du téléphone, dans chaque jeu */
vm.runInContext(`const RH_PAS={
rn:S=>{if(S.ph==='compte')return rnManche(S);if(!rnOublie(S,S.q))rnDit(S);rnJoue(S,rnIA(S))},
un:S=>{if(S.ph==='compte')return unManche(S);const q=S.q,o=unIA(S);if(o.c!=null&&S.m[q].length===2&&unBotDit(S,q))unDit(S,q);unFait(S,o);if(S.oub>=0)for(let k=0;k<S.j.length;k++)if(k!==S.oub&&unBotVoit(S,k)){unAttrape(S,k);break}},
rm:S=>{if(S.ph==='compte')return rmManche(S);rmFait(S,rmIA(S))},
da:S=>{const a=daIA(S,S.j[S.q].v,S.gr);if(a.s!=null)daSouffle(S,a.s);if(S.ph==='joue'&&a.m)daJoue(S,a.m.f,a.m.p)},
pc:S=>{if(S.ph==='lance')pcLance(S);else pcJoue(S,pcIA(S))},
mp:S=>{if(mpLimite(S))return;mpJoue(S,mpIA(S));S.ev.length=0}};
function rhTourne(k,S){let n=0;while((k==='mp'||S.ph!=='fin')&&S.ph!=='gagne'&&!(k==='pc'&&S.cl.length)&&n++<20000)RH_PAS[k](S);return n<20000}`,X);
const D=X.D,k0=A[2]||'rn',vi=A[3]&&A[3]!=='-'?[+A[3]-1]:D.RH_A[k0].map((_,i)=>i),N=+(A[4]||40),v=A[5]==null?1:+A[5],t=A[6]==='2'?1:0;
for(const i of vi){const x=D.RH_A[k0][i];let w=0,d=0,nul=0,T=Date.now();for(let g=0;g<N;g++){const S=D.rhNeuf(k0,i,t,v);if(!D.joue(k0,S))nul++;const r=D.rhDefi(S);if(r.w){w++;if(r.or)d++}else if(r.nul)nul++}
console.log(k0+' '+String(i+1).padStart(2)+' '+x.n+' : '+Math.round(100*w/N)+' %'+(nul?' (nuls '+nul+')':'')+', défi '+(w?Math.round(100*d/w):0)+' % des victoires · '+((Date.now()-T)/N/1000).toFixed(2)+' s')}
