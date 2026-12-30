// وحوش الأطلس : données, règles des combats, adversaire qui ne triche pas, cartes toutes finissables et différentes, البرج.
const fs=require('fs'),vm=require('vm'),path=require('path'),{assert}=require('./outils.cjs');
const c=vm.createContext({console,Math,assert});vm.runInContext(['donnees','regles','cartes'].map(f=>fs.readFileSync(path.join(__dirname,'../js/98-wuhush-'+f+'.js'),'utf8')).join('\n')+`
/* données */
assert(WH_NE===68&&WH_FAM.every(f=>f[5].split(' ').length===10&&f[5].split(' ').every(m=>WH_M[m])),'68 espèces, dix coups connus par famille');
assert(new Set(WH_S.slice(1).map(s=>s.n)).size===68&&new Set(Object.values(WH_M).map(m=>m[0])).size===Object.keys(WH_M).length,'aucun nom en double');
assert(Object.keys(WH_E).every(e=>Object.keys(WH_E).some(a=>whEff1(a,e)>1)),'chaque élément a une faiblesse');
assert(WH_S.slice(1).every(s=>s.r>5||s.f<3||WH_R.some(r=>r.f.includes(s.f)))&&[0,1,2].every(f=>WH_R.some(r=>r.f.includes(f))),'chaque espèce se trouve quelque part, les trois départs aussi');
assert(whEff('F','P')===1.6&&whEff('W','F')===1.6&&whEff('F','W')===.625&&whEff('W','RF')>2.5&&whEff('N','D')===1,'table des éléments');
/* combat */
const H=(...L)=>{let i=0;return()=>L[i++%L.length]},C=(e,l,m)=>{const x=whCre(e,l,whHas(1),{iv:5});if(m)x.m=m;return x},duo=(m0,m1,a,b)=>whCombat([C(a||10,30,m0)],[C(b||10,30,m1)],{g:'t'});
{const B=duo(['hjm'],['trk']);assert(B.c[0].z[0].en===4&&whPeut(B,0)[0]==='hjm','départ à 4 de souffle');whTour(B,[{t:'m',m:'hjm'},{t:'m',m:'trk'}],H(.5));assert(B.c[0].z[0].en===2&&B.c[1].z[0].en===4,'le coup coûte, puis +2');assert(whPeut(B,0)[0]==='nat','plus de souffle : نطحة');assert(B.c[1].z[0].md[0]===2,'تركيز : attaque +2')}
{const B=duo(['dfa'],['drq','dfa']),n=whDeg(B,0,'dfa');const e=whTour(B,[{t:'m',m:'dfa'},{t:'m',m:'drq'}],H(.5));assert(e.find(x=>x.k==='deg').n<n*.35&&e.findIndex(x=>x.k==='bo')<e.findIndex(x=>x.k==='deg'),'درقة passe avant et arrête les trois quarts');assert(!whPeut(B,1).includes('drq'),'pas deux درقة de suite');whTour(B,[null,{t:'m',m:'dfa'}],H(.5));assert(whPeut(B,1).includes('drq'),'… puis de nouveau')}
{const B=duo(['nwm'],['dfa']);whTour(B,[{t:'m',m:'nwm'},null],H(.1));assert(whAct(B,1).st==='z','sommeil');let d=0;for(let i=0;i<4;i++)d+=whTour(B,[null,{t:'m',m:'dfa'}],H(.5)).filter(x=>x.k==='dort').length;assert(d===2&&!whAct(B,1).st,'deux tours perdus, puis réveil');whTour(B,[{t:'m',m:'nwm'},null],H(.1));assert(whAct(B,1).st===''||B.c[1].z[0].im===0,'pas rendormi tout de suite')}
{const B=duo(['dfl'],['trk']);whTour(B,[{t:'m',m:'dfl'},null],H(.1));const a=whAct(B,1).pv;whTour(B,[null,null],H(.5));const b=whAct(B,1).pv;whTour(B,[null,null],H(.5));assert(whAct(B,1).st==='p'&&b-whAct(B,1).pv>a-b,'le poison grandit')}
{const B=duo(['tjm'],['trk']);whTour(B,[{t:'m',m:'tjm'},null],H(.1));const n=B.c[1].z[0].en;whTour(B,[null,null],H(.5));assert(B.c[1].z[0].en===Math.min(8,n+1),'froid : +1 seulement')}
{const B=duo(['jmr'],['trk'],10,1);whTour(B,[{t:'m',m:'jmr'},null],H(.1));assert(!whAct(B,1).st,'le feu ne brûle pas')}
{const B=whCombat([C(10,30),C(13,30)],[C(17,30)],{g:'t'});B.c[0].z[0].md=[2,2,0];const ev=whTour(B,[{t:'c',i:1},{t:'m',m:whPeut(B,1)[0]}],H(.5));assert(B.c[0].a===1&&B.c[0].z[0].md[0]===0&&ev[0].k==='entre'&&B.c[1].part.length===2,'changer passe d’abord et efface les bonus')}
{const B=whCombat([C(10,40)],[C(13,5)],{g:'s'}),p=whChance(B,1);whAct(B,1).pv=1;const q=whChance(B,1);whAct(B,1).st='z';assert(q>p*2&&whChance(B,1)>q&&whChance(B,2.8)<=.96,'panier : plus facile affaibli ou endormi');const ev=whTour(B,[{t:'p',q:2.8},null],H(.01));assert(B.fin==='a'&&ev[0].ok,'attrapé')}
{const B=duo(['dfa'],['dfa']);whAct(B,1).pv=1;whTour(B,[{t:'m',m:'dfa'},null],H(.5));assert(B.fin==='g','victoire quand tous sont à terre')}
{let n=0,lo=0;const r=whHas(4);for(let i=0;i<300;i++){const B=whCombat([whCre(1+i%68,20+i%50,r)],[whCre(1+(i*7)%68,20+i%50,r)],{g:'t',niv:0});let t=0;while(!B.fin&&t++<200){whTour(B,[{t:'m',m:whPick(whPeut(B,0),r)},{t:'m',m:whPick(whPeut(B,1),r)}],r);for(const s of[0,1]){const z=whAz(B,s),q=whAct(B,s);if(z.en<0||z.en>8||q.pv<0||q.pv>z.s[0]||!Number.isInteger(q.pv)||z.md.some(m=>Math.abs(m)>3))n++}}if(!B.fin)lo++}assert(!n&&lo<3,'300 combats au hasard : bornes respectées, finis en 200 tours (sauf '+lo+')')}
/* expérience */
{const x=C(1,15),E=whGagne(x,whXp(17)-whXp(15));assert(x.l===17&&x.e===2&&E.some(e=>e.k==='evo')&&whXp(17)===x.x,'niveaux et transformation');whGagne(x,1e9);assert(x.l===100&&x.e===3,'niveau 100 au plus');assert(whGain(C(5,20),30)<whGain(C(5,20),20),'un plus faible rapporte moins');const y=C(13,20);y.m=y.m.slice(0,4);y.pv=5;assert(whObjet(y,'dwa',whMax(y))&&y.pv===45&&!whObjet(y,'ash',99)&&whObjet(y,'tm1',99)&&y.dt[1]===1,'objets')}
/* l’adversaire ne lit pas les coups qu’il n’a pas vus */
{const f=m=>{const B=duo(m,null,10,17);B.niv=2;const r=whHas(9);return JSON.stringify([0,1,2,3,4,5].map(()=>whPense(B,r)))};assert(f(['khd','hbb'])===f(['isr','hjm','zwb']),'coups cachés : même décision');const B=duo(['isr'],['dfa']);B.niv=2;whPense(B,whHas(2));assert(!B.c[0].vu[0].length,'réfléchir n’apprend rien')}
{let w=0;for(let i=0;i<60;i++){const r=whHas(i),L=()=>whEquipe(whMele([...Array(28).keys()],r).slice(0,3),[30,30,30],r,5),B=whCombat(L(),L(),{g:'t',niv:2});let t=0;while(!B.fin&&t++<150){whTour(B,[{t:'m',m:whPick(whPeut(B,0),r)},whPense(B,r)],r);if(!B.fin)for(const s of[1,0])if(whAct(B,s).pv<=0)whChange(B,s,s?whSuivant(B,r):B.c[0].q.findIndex(c=>c.pv>0),[])}w+=B.fin==='p'}assert(w>=48,'« صعيب » contre un joueur au hasard : '+w+' sur 60')}
/* cartes */
const MM=WH_LIEUX.map(whCarte);assert(MM.length===32&&MM.every(whVerif),'32 cartes : tout s’atteint, jamais coincé');
{const A=JSON.stringify([...whCarte('r3').t]);for(const k in WH_CAR)delete WH_CAR[k];assert(JSON.stringify([...whCarte('r3').t])===A,'toujours la même carte')}
{let m=1;for(const k of['r','d'])for(let i=1;i<=10;i++)for(let j=i+1;j<=10;j++){const a=whCarte(k+i),b=whCarte(k+j),w=Math.min(a.w,b.w),h=Math.min(a.h,b.h);let n=0,t=0;for(let y=2;y<h-2;y++)for(let x=1;x<w-1;x++){const p=WH_SOL[whT(a,x,y)],q=WH_SOL[whT(b,x,y)];if(p||q){t++;n+=p!==q}}m=Math.min(m,n/t)}assert(m>.3,'deux cartes diffèrent d’au moins '+Math.round(m*100)+' % de leur sol')}
const DR=MM.flatMap(M=>M.o.filter(o=>o.t==='dr').map(o=>({M,o})));assert(DR.length===90&&new Set(DR.map(x=>x.o.ph)).size===90&&new Set(DR.map(({M,o})=>whEqDr(M,o).map(c=>c.e+':'+c.l).join())).size>=88,'90 dresseurs, 90 dialogues, équipes différentes');
assert(DR.every(({M,o})=>whEqDr(M,o).every(c=>c.m.length>1&&c.l<=WH_R[M.g-1].nv[1])),'équipes au niveau de la région');
assert(new Set(MM.flatMap(M=>M.o.filter(o=>o.as!=null).map(o=>o.as))).size===30&&WH_AS.length===30,'30 conseils, une fois chacun');
for(let g=1;g<=10;g++){const q=whMaitre(g),n=q.filter(c=>WH_S[c.e].el.includes(WH_R[g-1].m[1])).length;if(n<q.length/2||new Set(q.map(c=>c.e)).size!==q.length)assert(0,'maître '+g)}
for(const M of MM)for(const o of M.o)if(o.qu&&!WH_R[M.g-1].f.includes(WH_S[o.qu].f))assert(0,'demande '+M.id);
{const T=[];for(let n=1;n<=100;n++)T.push(whEtage(n));assert(new Set(T.map(t=>t.q.map(c=>c.e).sort().join())).size===100&&T.every((t,i)=>!i||t.l>=T[i-1].l)&&T[99].l===100,'100 étages, 100 équipes, de plus en plus haut')}
{const r=whHas(3),M=whCarte('r9'),n=k=>{let s=0;for(let i=0;i<4000;i++)s+=WH_S[whRencontre(M,r,k).e].el.includes('D');return s};assert(n(1)>n(0)*1.04,'l’ombre sort la nuit')}
`,c);
