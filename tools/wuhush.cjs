// وحوش الأطلس : un joueur automatique fait toute l’aventure (équipe des cinq premières rencontres, aucun objet, jamais de changement d’équipe) pour mesurer la difficulté.
// node tools/wuhush.cjs [force du joueur 0..2] [graine] : à lancer après tout changement de niveaux, de coups ou de js/98-wuhush-regles.js. But : 1 à 6 essais par maître avec la force 1 ou 2.
const fs=require('fs'),vm=require('vm'),path=require('path'),c=vm.createContext({console,Math,Date,nj:+(process.argv[2]||1),gr:+(process.argv[3]||1)});
vm.runInContext(['donnees','regles','cartes'].map(f=>fs.readFileSync(path.join(__dirname,'../js/98-wuhush-'+f+'.js'),'utf8')).join('\n')+`
const miroir=B=>{const X=whCopie(B);X.c=[X.c[1],X.c[0]];X.sac=[];X.g='t';X.niv=nj;return X};
function joue(q0,q1,o,seed){const R=whHas(seed),B=whCombat(q0,q1,o);let g=0;while(!B.fin&&g++<150){const a=whPense(miroir(B),R),b=whPense(B,R),ev=whTour(B,[a,b],R);
for(const e of ev)if(e.k==='ko'&&e.s===1)q0.forEach((c,i)=>{if(c.pv>0){whGagne(c,Math.round(whGain(q1[e.i],c.l,o.g==='t')*(B.c[1].part.includes(i)?1:.5)));B.c[0].z[i].s=[0,1,2,3].map(k=>whStat(c,k))}});
if(B.fin)break;for(const s of[1,0])if(whAct(B,s).pv<=0)whChange(B,s,s?whSuivant(B,R):whSuivant(miroir(B),R),[])}return B.fin==='g'}
const out={},note=(k,m,eq,e,p)=>{const o=out[k]=out[k]||{n:0,e:0,l:0,p:0,m};o.n++;o.e+=e;o.p+=p;o.l+=eq.reduce((a,c)=>a+c.l,0)/eq.length};
function aventure(sd){const r=whHas(sd),eq=[whCre([1,4,7][sd%3],5,r)],soin=()=>eq.forEach(c=>{whSoigne(c);c.m=whCoupsBons(c.e,c.l)}),bat=(f,o,max,apres)=>{let e=0;for(;;){soin();e++;if(joue(eq,f(),Object.assign({g:'t',niv:2},o),r()*1e9)||e>=max)return e;if(apres)apres()}};
for(let g=1;g<=10;g++){let p=0;for(const k of['r','d']){const M=whCarte(k+g);for(const o of M.o.filter(o=>o.t==='dr')){for(let j=0;j<2;j++){soin();const x=whRencontre(M,r,0);if(!j&&eq.length<5&&!eq.some(c=>WH_S[c.e].f===WH_S[x.e].f))eq.push(x);else joue(eq,[x],{g:'s'},r()*1e9)}p+=bat(()=>whEqDr(M,o),{},4)-1}if(k==='d')p+=bat(()=>whEqGang(g),{},4)-1}
/* ce qu’un joueur a déjà gagné à porter */['hr','hb','hd','hk','hv'].slice(0,g-1).forEach((h,i)=>{if(eq[i])eq[i].h=h});const l=eq.map(c=>({l:c.l}));note('maître '+g,WH_R[g-1].nv[2],l,bat(()=>whMaitre(g),{sac:g>7?['dw2','dw2']:g>3?['dw2']:g>1?['dwa']:[]},12,()=>{for(let j=0;j<4;j++){soin();joue(eq,[whRencontre(whCarte('d'+g),r,0)],{g:'s'},r()*1e9)}}),p)}
for(let i=0;i<5;i++)note('champion '+(i+1),65+i,eq,bat(()=>whChampion(i),{sac:['dw2']},10),0)}
const t0=Date.now();for(let s=gr;Date.now()-t0<45000;s++)aventure(s);for(const k in out){const o=out[k];console.log(k,'· niveau',o.m,'· équipe',(o.l/o.n).toFixed(1),'· essais',(o.e/o.n).toFixed(1),'· défaites en route',(o.p/o.n).toFixed(1),'· n =',o.n)}`,c);
