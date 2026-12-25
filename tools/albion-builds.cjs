// Albion Online : ce que portent les gagnants des combats, d’après le flux officiel des morts (serveur Europe). Usage : node tools/albion-builds.cjs [minutes]
// Le flux ne remonte qu’à environ 1 000 combats : on le relit toutes les 10 min pendant [minutes]. Aucun nom de joueur ni de guilde n’est lu ni gardé.
// Les combats gardés vivent dans un fichier temporaire (AO_RAW) ; seul le résumé par arme va dans albion/builds.json.
const fs=require('fs'),path=require('path'),os=require('os'),{execFile}=require('child_process'),R=path.resolve(__dirname,'..'),RAW=process.env.AO_RAW||os.tmpdir()+'/albion-brut.jsonl';
const U='https://gameinfo-ams.albiononline.com/api/gameinfo/events?limit=51&offset=',S=['MainHand','OffHand','Head','Armor','Shoes','Cape','Potion','Food'],MIN=+process.argv[2]||0,wait=ms=>new Promise(z=>setTimeout(z,ms));
const curl=u=>new Promise((ok,ko)=>execFile('curl',['-sfL','--retry','2','-m','40',u],{maxBuffer:3e7},(e,o)=>{try{e?ko(e):ok(JSON.parse(o))}catch(x){ko(x)}}));
/* T6_2H_BOW_AVALON@3 → 2H_BOW_AVALON : le niveau et l’enchantement ne changent ni l’objet ni ses sorts */
const nu=t=>String(t||'').replace(/^T\d+_/,'').replace(/@\d+$/,'');
const vus=new Set(),L=[];if(fs.existsSync(RAW))for(const l of fs.readFileSync(RAW,'utf8').split('\n').filter(Boolean)){const x=JSON.parse(l);if(!vus.has(x.i)){vus.add(x.i);L.push(x)}}
async function tour(){let n=0,ko=0;for(let o=0;o<=1000;o+=50){try{for(const e of await curl(U+o)){const q=e.Killer&&e.Killer.Equipment;if(vus.has(e.EventId)||!q||!q.MainHand||!q.Armor||!q.Head)continue;vus.add(e.EventId);
 const x={i:e.EventId,t:String(e.TimeStamp).slice(0,16),g:Math.max(e.groupMemberCount||1,e.numberOfParticipants||1),e:S.map(s=>q[s]?nu(q[s].Type):'')};L.push(x);fs.appendFileSync(RAW,JSON.stringify(x)+'\n');n++}}catch(_){ko++}await wait(1000)}
 console.log(new Date().toISOString().slice(11,16),'+'+n,'→',L.length,ko?ko+' pages ratées':'')}
/* s : seul contre un ou plusieurs ; p : petit groupe (2 à 5) ; g : grand groupe */
const cat=g=>g<2?'s':g<=5?'p':'g';
function resume(){const jour=L.map(x=>x.t.slice(0,10)).sort(),max=jour.at(-1),lim=new Date(Date.parse(max)-14*864e5).toISOString().slice(0,10),K=L.filter(x=>x.t.slice(0,10)>=lim),W={};
 for(const x of K)((W[x.e[0]]=W[x.e[0]]||{})[cat(x.g)]=W[x.e[0]][cat(x.g)]||[]).push(x.e);
 const o={};for(const [w,c] of Object.entries(W))for(const [k,M] of Object.entries(c)){if(M.length<5)continue;/* trop peu de combats : rien dire */
  /* le tronc le plus porté (tête, armure, chaussures), puis ce qui va avec */const T={};M.forEach(e=>{const q=e.slice(2,5).join('|');(T[q]=T[q]||[]).push(e)});const B=Object.values(T).sort((a,b)=>b.length-a.length).slice(0,3).filter((b,i)=>!i||b.length>1);
  const top=(E,i)=>{const N={};E.forEach(e=>{if(e[i])N[e[i]]=(N[e[i]]||0)+1});return Object.entries(N).sort((a,b)=>b[1]-a[1]).map(x=>x[0])};
  (o[w]=o[w]||{})[k]={n:M.length,B:B.map(b=>[b.length,[1,2,3,4,5,6,7].map(i=>i>=2&&i<=4?b[0][i]:top(b,i)[0]||'')]),T:[1,2,3,4,5,6,7].map(i=>{const N=top(M,i).slice(0,3);return N.map(t=>[t,Math.round(100*M.filter(e=>e[i]===t).length/M.length)])})}}
 fs.mkdirSync(R+'/albion',{recursive:true});fs.writeFileSync(R+'/albion/builds.json',JSON.stringify({d0:K.map(x=>x.t.slice(0,10)).sort()[0],d1:max,n:K.length,w:o}));console.log(K.length,'combats,',Object.keys(o).length,'armes')}
(async()=>{const fin=Date.now()+MIN*6e4;if(!process.argv.includes('--resume'))for(;;){await tour();if(Date.now()+6e5>fin)break;await wait(6e5-3e4)}if(L.length)resume()})();
