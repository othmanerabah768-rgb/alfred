// Choisit les donnes de سوليتير (js/96) : chacune est gagnée ici, puis la partie gagnée est rejouée coup par coup avec les règles du jeu. node tools/soliter.cjs [--check]
// Difficulté : part des parties gagnées par un joueur d’essai qui ne voit que les cartes visibles et ne revient jamais en arrière (soConseil, 30 parties par donne).
const fs=require('fs'),path=require('path'),vm=require('vm'),os=require('os'),W=require('worker_threads'),R=path.join(__dirname,'..');
vm.runInThisContext(fs.readFileSync(R+'/js/95-soliter-regles.js','utf8'));
const N=2000,ES=30,CL={1:[[.9,1],[.3,.7],[0,.07]],3:[[.5,1],[.1,.4],[0,.03]]},hasard=a=>()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const rejoue=(g,dr,M)=>{const S=soNeuf(g,dr);return M.every(m=>soJoue(S,m))&&soGagne(S)};
/* {v: part gagnée, M: une partie gagnée ou null} */
function juge(g,dr,noeuds){const h=hasard(g*31+dr);let v=0,M=null;for(let k=0;k<ES;k++){const S=soNeuf(g,dr),L=[];for(let m;(m=soConseil(S,h))!=null;){soJoue(S,m);L.push(m);if(L.length>3000)throw new Error('boucle '+g)}if(soGagne(S)){v++;M=M||L}}
if(!M&&noeuds){const C=soCherche(soNeuf(g,dr),h);if(C.pas(noeuds)===1)M=C.coups()}return{v:v/ES,M}}
if(!W.isMainThread){const {dr,de,pas,lots}=W.workerData;if(lots){W.parentPort.postMessage(lots.filter(([d,g])=>{const {M}=juge(g,d,4e6);return!M||!rejoue(g,d,M)}));return}
const O=[[],[],[]];for(let g=de;O.some(l=>l.length<N/pas*1.35);g+=pas){const {v,M}=juge(g,dr,/* niveau difficile déjà plein : inutile de chercher */O[2].length<N/pas*1.35?30000:0);if(!M)continue;const k=CL[dr].findIndex(([a,b])=>v>=a&&v<=b);if(k<0)continue;if(!rejoue(g,dr,M))throw new Error('solution fausse '+g);O[k].push(g);if(process.env.VOIR&&O[k].length%100===0)fs.writeSync(2,dr+' '+de+' '+g+' '+O.map(l=>l.length).join()+'\n')}W.parentPort.postMessage({O});return}
const n=os.cpus().length,lance=d=>new Promise((ok,ko)=>{const w=new W.Worker(__filename,{workerData:d});w.on('message',ok);w.on('error',ko)});
(async()=>{const f=R+'/js/96-soliter-tawzi3at.js';
if(process.argv[2]==='--check'){vm.runInThisContext(fs.readFileSync(f,'utf8'));const T=[];for(const dr of [1,3])for(let k=0;k<3;k++)soListe(dr,k).forEach(g=>T.push([dr,g]));const L=(await Promise.all(Array.from({length:n},(_,i)=>lance({lots:T.filter((_,j)=>j%n===i)})))).flat();console.log(T.length+' donnes, '+L.length+' sans preuve',L.slice(0,10).join(' '));process.exit(L.length?1:0)}
const X={};for(const dr of [1,3]){const P=await Promise.all(Array.from({length:n},(_,i)=>lance({dr,de:i+1,pas:n})));X[dr]=[0,1,2].map(k=>{/* chaque fil s’est arrêté à une graine différente : au-delà de la plus petite, la liste a des trous, sans importance */const L=P.flatMap(p=>p.O[k]).sort((a,b)=>a-b).slice(0,N);let q=0;return L.map(g=>{const d=(g-q).toString(36);q=g;return d}).join()})}
fs.writeFileSync(f,`/* سوليتير : ${N} donnes par niveau, pour une et trois cartes. Fait par tools/soliter.cjs, ne pas changer à la main. Chaque donne a été gagnée au moins une fois et la partie rejouée avec les règles de js/95. Écrites en écarts (base 36) entre deux graines de soNeuf. */
const SO_D=${JSON.stringify(X)},SO_L={};
const soListe=(dr,niv)=>SO_L[dr+'-'+niv]=SO_L[dr+'-'+niv]||(q=>SO_D[dr][niv].split(',').map(x=>q+=parseInt(x,36)))(0);
`);console.log('écrit',fs.statSync(f).size)})();
