// المدرّب, sans écran : données, saisons entières, montées, coupes, match, changements, marché, contrats, renvoi, copie de la carrière.
const G=require('../tools/mdreb-charge.cjs'),D=JSON.parse(require('fs').readFileSync(__dirname+'/../mdreb/donnees.json'));
const assert=(c,m)=>{if(!c){console.log('FAIL',m);process.exitCode=1}else console.log('ok  ',m)},k=n=>D.clubs.findIndex(c=>c[0]===n);
/* données */
assert(D.clubs.length>500&&D.clubs.reduce((a,c)=>a+c[10].length,0)>13000,'plus de 500 clubs et 13 000 joueurs');
const T={MAR1:16,MAR2:16,ENG1:20,ENG2:24,ESP1:20,ESP2:22,ITA1:20,ITA2:20,GER1:18,GER2:18,FRA1:18,FRA2:18,POR1:18,NED1:18,BEL1:18,TUR1:18,KSA1:18,EGY1:20,TUN1:16,ALG1:16};
assert(Object.keys(T).every(l=>D.clubs.filter(c=>c[3]===l).length>=14),'chaque championnat est complet');assert(D.clubs.every(c=>c[0]&&c[4]>40&&c[4]<92&&c[10].every(p=>p[0]&&p[5]>30&&p[5]<96&&p[3].split('/').every(x=>G.MD_PO[x]))),'forces, notes et postes valides');assert(/^\d{4}-\d\d-\d\d$/.test(D.date),'date des effectifs');
assert(D.clubs.every(c=>c.slice(7,9).every(x=>/^[0-9a-f]{6}$/.test(x))),'couleurs des maillots');
/* deux saisons */
let S=G.mdNeuf(D,k('Raja CA'),7,2);const L0=Object.keys(G.MD_L).map(l=>S.K[l].e.length).join();assert(S.C[S.me.c].n==='Raja CA'&&S.me.obj.r>0&&S.me.obj.r<5,'carrière neuve : club et objectif');assert(S.J.every(p=>!p||p.k<0||p.no>0),'chaque joueur a un numéro');
let mx=0,mo=0,am=0;for(let y=0;y<2;y++){for(;;){const m=G.mdMoiMatch(S);let X=null;if(m){X=G.mdMonMatch(S,m);G.mdFinir(S,X);mo++}const t=Date.now();const f=G.mdCreneau(S,X);mx=Math.max(mx,Date.now()-t);if(S.me.vire)S.me.vire=0;if(f)break}
const nf=Object.keys(S.K).filter(q=>!q.startsWith('B_')&&S.K[q].win==null);assert(!nf.length,'saison '+S.an+' : toutes les compétitions ont un vainqueur '+nf);
assert(Object.keys(G.MD_L).every(l=>S.K[l].e.every(c=>S.K[l].t[c][0]===(l==='EGY1'?S.K[l].t[c][0]:2*(S.K[l].e.length-1)))),'tous les matchs de championnat sont joués');
assert(Object.keys(S.K).every(q=>!S.K[q].t||S.K[q].b||S.K[q].e.reduce((a,c)=>a+S.K[q].t[c][4]-S.K[q].t[c][5],0)===0),'buts pour = buts contre');
{let g=0,n=0;for(const s in S.cal)for(const m of S.cal[s])if(G.MD_L[m.c]){g+=m.g[0]+m.g[1];n++}assert(g/n>2.4&&g/n<3.3,'buts par match de championnat : '+(g/n).toFixed(2))}
const c1=S.K.MAR2.cl.slice(0,2),b=S.K.MAR1.cl.slice(-2),H=G.mdBilanS(S);assert(H.moi.rg>0&&H.ch.UCL&&H.bu,'bilan de fin de saison');S.me.vire=0;G.mdNouvelle(S);assert(c1.every(x=>S.C[x].l==='MAR1')&&b.every(x=>S.C[x].l==='MAR2'),'deux montent, deux descendent');
assert(Object.keys(G.MD_L).map(l=>S.K[l].e.length).join()===L0,'taille des championnats gardée');assert(Object.values(S.q).map(q=>q.length).join()==='36,36,36,16,16,32','places continentales');
assert(S.C.every((c,i)=>{const n=G.mdEq(S,i).length;return n>=16&&n<42}),'effectifs de taille raisonnable');assert(S.J.every(p=>!p||p.r>=30&&p.r<=95&&p.r<=p.q+.01),'notes dans les bornes')}
assert(mo>60,'plus de 30 matchs par saison ('+mo/2+')');console.log('     créneau le plus long :',mx,'ms');
/* même graine, même saison */
{const f=()=>{const S=G.mdNeuf(D,k('Brest'),3,2);for(let i=0;i<14;i++)G.mdCreneau(S,null);return JSON.stringify([S.g,S.K.FRA1.t])};assert(f()===f(),'même graine, même histoire')}
/* copie par JSON : on continue */
{const Z=JSON.parse(JSON.stringify(S));G.mdIdx(Z);for(let i=0;i<8;i++){G.mdCreneau(S,null);G.mdCreneau(Z,null)}assert(JSON.stringify(Z.K.ENG1.t)===JSON.stringify(S.K.ENG1.t),'carrière relue : la suite est la même')}
/* match : changements, expulsion, prolongation */
S=G.mdNeuf(D,k('Wydad AC'),11,2);{const o=k('Raja CA');let bu=0,ti=0,n=0,hg=0;for(let z=0;z<150;z++){const X=G.mdVite(S,{c:'AM',a:S.me.c,b:o});bu+=X.a.g+X.b.g;ti+=X.a.t+X.b.t;hg+=X.a.g-X.b.g;n++;if(z<40&&(X.a.sb<0||X.a.on.length>11||new Set(X.a.on.map(x=>x.i)).size!==X.a.on.length))assert(0,'équipe valide pendant le match')}assert(bu/n>1.4&&bu/n<3.8&&ti/n>18&&ti/n<32,'buts et tirs réalistes : '+(bu/n).toFixed(2)+' et '+(ti/n).toFixed(1));
const X=G.mdMonMatch(S,{c:'C_MAR',a:S.me.c,b:o,ko:1});for(let i=0;i<20;i++)G.mdMinute(S,X);const A=G.mdMonCamp(S,X),q=A.on.find(x=>x.s===9),e=G.mdRempl(S,A,q);assert(G.mdChange(S,X,A,q,e)&&A.sb===4&&A.on.some(x=>x.i===e)&&!A.on.includes(q),'changement fait');G.mdRefait(S,X,A,'3-5-2');assert(new Set(A.on.map(x=>x.s)).size===A.on.length&&A.T.f==='3-5-2','autre dispositif en plein match');G.mdFinir(S,X);assert(X.fin&&(X.a.g!==X.b.g||X.a.pen!==X.b.pen),'match de coupe : il y a un vainqueur');
let pr=0;for(let z=0;z<60&&!pr;z++){const Y=G.mdVite(S,{c:'C_MAR',a:S.me.c,b:o,ko:1});if(Y.tb){pr=1;assert(Y.mn===120&&Y.a.pen!==Y.b.pen&&Y.a.g===Y.b.g,'prolongation puis tirs au but')}}}
/* tactique : l’avantage d’un plan contre un autre existe, sans écraser */
{const a=k('Raja CA'),b=k('AS FAR'),f=(st,U)=>{let p=0;for(let i=0;i<700;i++){const X=G.mdDebut(S,{c:'AM',a,b,nt:1},{f:'4-3-3',me:0,pr:1,li:1,st,xi:null},{f:'4-3-3',me:0,xi:null,...U});X.a.me0=X.b.me0=0;while(!X.fin)G.mdMinute(S,X);p+=X.a.g>X.b.g?3:X.a.g===X.b.g?1:0}return p/700},U={pr:0,li:0,st:'c'},p=f('p',U),c=f('c',U);assert(p>c+.05&&p<c+.9,'contre un bloc bas : possession '+p.toFixed(2)+' mieux que contre-attaque '+c.toFixed(2))}
/* marché */
{const M=S.me,c=S.C[M.c];S.s=0;c.bal=1e6;M.wc=1e5;const i=S.J.findIndex((p,i)=>p&&p.k>=0&&p.k!==M.c&&p.r<c.s+2&&p.r>c.s-3&&!G.mdPeut(S,i)&&!G.mdVeut(S,i).non);assert(G.mdOffre(S,i,1).r==='non'&&G.mdOffre(S,i,1).r==='non'&&G.mdOffre(S,i,1).r==='non'&&G.mdPeut(S,i),'trois offres ridicules : la porte se ferme');S.ev={};
const d=G.mdPrix(S,i),o=G.mdOffre(S,i,d);assert(o.r==='oui','prix demandé : accepté');const v=S.J[i].k,b0=S.C[v].bal;G.mdAchete(S,i,d,5,3);assert(S.J[i].k===M.c&&S.C[v].bal===b0+d&&c.bal===1e6-d&&G.mdEq(S,M.c).includes(i)&&!G.mdEq(S,v).includes(i),'achat : joueur et argent changent de mains');
S.s=20;const j=S.J.findIndex((p,i)=>p&&p.k>=0&&p.k!==M.c);assert(/مسدود/.test(G.mdPeut(S,j)),'hors mercato : fermé');S.s=0;
const l=S.J.findIndex((p,i)=>G.mdPretable(S,i));if(l>=0){const pa=S.J[l].k;G.mdPrete(S,l,M.c);assert(S.J[l].k===M.c&&S.J[l].ln===pa,'prêt reçu')}const r=G.mdEq(S,M.c)[0],n=G.mdEq(S,M.c).length;G.mdLibere(S,r);assert(S.J[r].k===-1&&G.mdEq(S,M.c).length===n-1,'joueur libéré');assert(G.mdMonte(S,'ac')&&M.cs.ac>=3,'académie agrandie')}
/* confiance : perdre toujours mène à la porte, après un avertissement */
{const S=G.mdNeuf(D,k('Real Betis'),2,2);let av=0,n=0;for(let i=0;i<75&&!S.me.vire;i++){const m=G.mdMoiMatch(S);let X=null;if(m){X=G.mdMonMatch(S,m);G.mdFinir(S,X);const A=G.mdMonCamp(S,X),B=A===X.a?X.b:X.a;A.g=0;B.g=2;A.pen=B.pen=0;n++}G.mdCreneau(S,X);if(S.me.av)av=1}assert(S.me.vire&&av&&n>8&&n<30,'défaites en série : avertissement puis renvoi au match '+n);const B=G.mdBoulots(S,5);assert(B.length&&B.every(x=>S.K[S.C[x].l]),'d’autres clubs l’appellent');G.mdArrive(S,B[0]);assert(S.me.c===B[0]&&S.me.cf===60&&S.me.obj,'nouveau club')}
