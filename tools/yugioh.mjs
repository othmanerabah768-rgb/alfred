/* Données de la section « يو غي يو » (js/67-yugioh.js) : node tools/yugioh.mjs <dossier> [textes français] [cartes anglaises] [decks de tournoi]
   <dossier> contient trois clones de ProjectIgnis : BabelCDB (cartes), CardScripts (règles de chaque carte, en Lua), LFLists (cartes interdites),
   plus Distribution (phrases du moteur) et WindBot-Ignite (decks). Rien n’est écrit à la main : une carte entre avec son texte et son script, ou n’entre pas. */
import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';import {DatabaseSync} from 'node:sqlite';
const R=path.resolve(path.dirname(new URL(import.meta.url).pathname),'..'),O=path.join(R,'yugioh'),S=path.resolve(process.argv[2]||'');
const D=n=>path.join(S,n),lit=f=>fs.readFileSync(f,'utf8').replace(/\r\n/g,'\n'),stop=m=>{console.error(m);process.exit(1)};
for(const n of ['BabelCDB','CardScripts','LFLists','Distribution','WindBot-Ignite'])if(!fs.existsSync(D(n)))stop('manque : '+D(n));
/* ---- cartes : officielles (OCG et TCG), sorties ou annoncées ; ni Rush Duel, ni cartes de dessin animé ---- */
const C=new Map(),T={};
for(const f of fs.readdirSync(D('BabelCDB')).filter(x=>/^(cards|(pre)?release-.*)\.cdb$/.test(x)&&!/rush|skill|unofficial/.test(x)).sort()){
const db=new DatabaseSync(path.join(D('BabelCDB'),f),{readOnly:true}),q=db.prepare('select d.id,d.ot,d.alias,d.setcode,d.type,d.atk,d.def,d.level,d.race,d.attribute,t.* from datas d join texts t on t.id=d.id');q.setReadBigInts(true);
for(const r of q.iterate()){const id=Number(r.id),sc=[];let s=BigInt.asUintN(64,r.setcode);while(s){const x=Number(s&0xffffn);if(x)sc.push(x);s>>=16n}
if(!(Number(r.ot)&(1|2|256)))continue;
const st=[];for(let i=1;i<=16;i++)st.push(String(r['str'+i]||''));while(st.length&&!st[st.length-1])st.pop();
C.set(id,[id,Number(r.alias),sc,Number(r.type),Number(r.level),Number(r.atk),Number(r.def),Number(r.race),Number(r.attribute),Number(r.ot),String(r.name)]);T[id]=st.length?[String(r.desc),st]:[String(r.desc)]}db.close()}
/* ---- scripts : 128 paquets, une ligne d’index [[nom, début, octets]…] puis les fichiers tels quels (crédits compris) ---- */
const dirs=['official','pre-release','pre-errata'].map(x=>path.join(D('CardScripts'),x)),P=Array.from({length:128},()=>[]),sans=[];
const trouve=n=>{for(const d of dirs){const f=path.join(d,n);if(fs.existsSync(f))return fs.readFileSync(f)}return null};
const faux=new Set();
for(const c of C.values()){const n='c'+c[0]+'.lua',b=trouve(n);if(b)P[c[0]%128].push([n,b]);else if(!(c[3]&0x4000)&&(c[3]&0x20||c[3]&6)&&!(c[1]&&Math.abs(c[1]-c[0])<10)&&!(c[1]&&trouve('c'+c[1]+'.lua'))){sans.push(c[0]+' '+c[10]);faux.add(c[0])}}
/* une carte sans script ne ferait rien : elle attend la prochaine mise à jour */
for(const id of faux){C.delete(id);delete T[id]}
const base=fs.readdirSync(D('CardScripts')).filter(f=>f.endsWith('.lua')).sort().map(f=>[f,fs.readFileSync(path.join(D('CardScripts'),f))]);
const paquet=L=>{let o=0;const ix=L.map(([n,b])=>{const e=[n,o,b.length];o+=b.length;return e});return Buffer.concat([Buffer.from(JSON.stringify(ix)+'\n'),...L.map(x=>x[1])])};
/* ---- liste TCG des cartes interdites ---- */
const lf=lit(D('LFLists')+'/0TCG.lflist.conf'),ban={};for(const l of lf.split('\n')){const m=l.match(/^(\d+)\s+([0-2])\b/);if(m)ban[m[1]]=+m[2]}const bann=(lf.match(/^!(.+)$/m)||[])[1]||'';
/* ---- phrases du moteur : français, sinon anglais ---- */
const conf=f=>{const o={system:{},setname:{},counter:{},victory:{}};for(const l of lit(f).split('\n')){const m=l.match(/^!(system|setname|counter|victory)\s+(\S+)\s+(.*)$/);if(m)o[m[1]][Number(m[2])]=m[3].trim()}return o};
const en=conf(D('Distribution')+'/config/strings.conf'),fr=conf(D('Distribution')+'/config/languages/Français/strings.conf');
const sys=Object.fromEntries(Object.keys(en.system).filter(k=>k<200||k>=500&&k<1200||k>=2200&&k<2300||k>=3000&&k<3300).map(k=>[k,fr.system[k]||en.system[k]]));
/* ---- decks : ceux de WindBot et d’EDOPro, remis en règle avec la liste du moment ---- */
const nom=c=>c[1]&&Math.abs(c[1]-c[0])<10||c[1]&&C.has(c[1])?c[1]:c[0],XT=0x40|0x2000|0x800000|0x4000000,max=id=>ban[id]??3;
const ydk=f=>{const m=[],e=[];let c=m;for(const l of lit(f).split('\n')){if(/^#extra/.test(l))c=e;else if(/^!side/.test(l))break;else if(/^\d+/.test(l))c.push(parseInt(l))}return[m,e]};
const NOMS={ABC:'ABC Dragon',Altergeist:'Altergeist',Blackwing:'Blackwing',BlueEyes:'Blue-Eyes White Dragon',BlueEyesMaxDragon:'Blue-Eyes Chaos MAX',Burn:'Burn',ChainBurn:'Chain Burn',CyberDragon:'Cyber Dragon',DarkMagician:'Dark Magician',Dogmatika:'Dogmatika',Dragunity:'Dragunity',Evilswarm:'Evilswarm',Frog:'Frog',Gravekeeper:"Gravekeeper's",Graydle:'Graydle',Horus:'Horus',Level8:'Level 8 Synchro',Lightsworn:'Lightsworn',Mathmech:'Mathmech',Nekroz:'Nekroz',OldSchool:'Old School',Orcust:'Orcust',Phantasm:'Phantasm Spiral',PureWinds:'Pure Winds',Qliphort:'Qliphort',Rainbow:'Rescue Rabbit',Rank5:'Rank 5 Xyz',Salamangreat:'Salamangreat',SkyStriker:'Sky Striker',Timethief:'Time Thief',ToadallyAwesome:'Toadally Awesome',Trickstar:'Trickstar',Yosenju:'Yosenju',ZexalWeapons:'ZEXAL Weapons',Zoodiac:'Zoodiac'};
const L=[];for(const f of fs.readdirSync(D('WindBot-Ignite')+'/Decks').sort()){const k=f.replace(/^AI_|\.ydk$/g,'');if(NOMS[k])L.push([k,NOMS[k],D('WindBot-Ignite')+'/Decks/'+f])}
for(const f of fs.readdirSync(D('Distribution')+'/deck').filter(f=>/\.ydk$/.test(f)).sort()){const n=f.replace(/^\[.*?\]\s*|\.ydk$/g,'');L.push(['TT '+n,n,D('Distribution')+'/deck/'+f])}
/* pour remplacer une carte interdite : des cartes simples, utiles dans tout deck */
const RESERVE=['Mystical Space Typhoon','Mirror Force','Dark Hole','Raigeki','Book of Moon','Sakuretsu Armor','Fiendish Chain','Monster Reborn','Bottomless Trap Hole','Swords of Revealing Light','Dimensional Prison','Compulsory Evacuation Device'].map(n=>[...C.values()].find(c=>c[10]===n&&!c[1])).filter(Boolean).map(c=>c[0]);
const dk=[];for(const [k,n,f] of L){const [m,e]=ydk(f),nb={},garde=(x,ex)=>{const c=C.get(x);if(!c||c[3]&0x4000||!!(c[3]&XT)!==ex)return false;const a=nom(c);if((nb[a]||0)>=max(a))return false;nb[a]=(nb[a]||0)+1;return true};
const M=m.filter(x=>garde(x,false)),E=e.filter(x=>garde(x,true)).slice(0,15),chg=m.length-M.length+e.length-E.length;
for(let t=0;M.length<40&&t<3;t++)for(const x of RESERVE)if(M.length<40&&garde(x,false))M.push(x);
if(M.length<40||M.length>60)continue;const O1=M.map(x=>C.get(x)).filter(c=>c[3]&1).sort((a,b)=>b[5]-a[5]);
/* la carte montrée : la plus connue du deck = le monstre dont le nom ressemble au deck, sinon le plus fort */
const w=n.toLowerCase().split(/[^a-z]+/).filter(x=>x.length>3),V=[...E.map(x=>C.get(x)),...O1],fig=V.filter(c=>w.some(y=>c[10].toLowerCase().includes(y))).sort((a,b)=>b[5]-a[5])[0]||O1[0];
dk.push({k,n,m:M,e:E,f:fig?fig[0]:M[0],x:chg})}
/* ---- cartes annoncées : leur numéro provisoire (100 millions et plus) -> le vrai, par le nom exact. Sert aux images, aux fichiers .ydk, et aux decks gardés quand le vrai numéro remplace l’autre ---- */
const lu=i=>{try{return JSON.parse(lit(process.argv[i]))}catch(_){return null}},vieux=(()=>{try{return JSON.parse(lit(O+'/divers.json'))}catch(_){return {}}})();
const im={...(vieux.im||{})},cle=s=>String(s).toLowerCase().replace(/[^a-z0-9]+/g,' ').trim(),PN=new Map(),VN=new Map();for(const x of (lu(4)||{}).data||[])VN.set(cle(x.name),x.id);
for(const c of C.values())if(c[0]>=1e8){const v=VN.get(cle(c[10]));if(v&&v<1e8&&!C.has(v))im[c[0]]=v}for(const [a,b] of Object.entries(im))if(C.has(+a)&&!PN.has(b))PN.set(b,+a);
/* ---- decks de tournoi (tools/yugioh-decks.mjs) : la première liste entièrement connue et permise ; sans nouvelles, ceux d’avant restent ---- */
const vrai=i=>C.has(i)?i:PN.get(i)||(C.has(im[i])?im[i]:0),permis=l=>{const nb={};for(const [L,ex] of [[l.m,false],[l.e,true]])for(const i of L){const c=C.get(i);if(!c||c[3]&0x4000||!!(c[3]&XT)!==ex)return false;const a=nom(c);if((nb[a]=(nb[a]||0)+1)>max(a))return false}return l.m.length>=40&&l.m.length<=60&&l.e.length<=15};
let mt=[];for(const x of lu(5)||[]){for(const l0 of x.L){const l={...l0,m:l0.m.map(vrai),e:l0.e.map(vrai)};if(!permis(l))continue;const w=cle(x.n).split(' ').filter(y=>y.length>3),V=[...l.e,...l.m].map(i=>C.get(i)).filter(c=>c[3]&1),fig=V.filter(c=>w.some(y=>cle(c[10]).includes(y))).sort((a,b)=>b[5]-a[5])[0]||V[0];mt.push({k:'M '+x.n,n:x.n,m:l.m,e:l.e,f:fig?fig[0]:l.m[0],q:x.q,ev:l.ev,pl:l.pl});break}}
if(mt.length<5){mt=(vieux.dk||[]).filter(d=>d.q).map(d=>({...d,m:d.m.map(vrai),e:d.e.map(vrai),f:vrai(d.f)})).filter(permis);console.log('decks de tournoi gardés : '+mt.length)}dk.unshift(...mt);
/* ---- écriture ---- */
fs.rmSync(O+'/scripts',{recursive:true,force:true});fs.mkdirSync(O+'/scripts',{recursive:true});const F={},ecrit=(n,b)=>{b=Buffer.from(b);F[n]=crypto.createHash('sha256').update(b).digest('hex');fs.writeFileSync(path.join(O,n),b)};
let av=null;try{av=JSON.parse(lit(O+'/index.json'))}catch(_){}let anciennes=null;try{anciennes=new Set(JSON.parse(lit(O+'/cartes.json')).map(c=>c[0]))}catch(_){}
if(anciennes&&C.size<anciennes.size*.98)stop('des cartes ont disparu : '+anciennes.size+' -> '+C.size);if(C.size<14000)stop('trop peu de cartes : '+C.size);if(Object.keys(ban).length<100)stop('liste des interdites illisible');if(dk.length<20)stop('trop peu de decks');
const jour=new Date().toISOString().slice(0,10),nv={};for(const [d,ids] of Object.entries(av&&av.nv||{}))if(Date.parse(jour)-Date.parse(d)<120*864e5)nv[d]=ids.filter(i=>C.has(i));
if(anciennes){const J=[...C.keys()].filter(i=>!anciennes.has(i)&&!(C.get(i)[3]&0x4000));if(J.length)nv[jour]=[...new Set([...(nv[jour]||[]),...J])]}
const tri=[...C.values()].sort((a,b)=>a[0]-b[0]);
ecrit('cartes.json','['+tri.map(c=>JSON.stringify(c)).join(',\n')+']');ecrit('textes.json','{'+tri.map(c=>JSON.stringify(String(c[0]))+':'+JSON.stringify(T[c[0]])).join(',\n')+'}');
/* ---- textes français (YGOPRODeck, second paramètre : la réponse de cardinfo.php?language=fr) ; sans elle, les anciens restent ---- */
{const O2={};let L=[];try{L=JSON.parse(lit(process.argv[3])).data||[]}catch(_){}for(const c of L)if(C.has(c.id)&&c.desc&&c.name)O2[c.id]=[c.name,String(c.desc).replace(/\r/g,'').replace(/\[ Pendulum Effect \]/,'[ Effet Pendule ]').replace(/\[ Monster Effect \]/,'[ Effet de Monstre ]').trim()];
let v=null;try{v=lit(O+'/fr.json')}catch(_){}const n=Object.keys(O2).length;if(v&&n<Object.keys(JSON.parse(v)).length*.98){console.log('textes français gardés');ecrit('fr.json',v)}else ecrit('fr.json','{'+Object.keys(O2).map(k=>JSON.stringify(k)+':'+JSON.stringify(O2[k])).join(',\n')+'}')}
ecrit('divers.json',JSON.stringify({ban,bann,sys,set:en.setname,cnt:en.counter,vic:Object.fromEntries(Object.keys(en.victory).map(k=>[k,fr.victory[k]||en.victory[k]])),im,dk}));
ecrit('scripts/base.txt',paquet(base));P.forEach((L,i)=>ecrit('scripts/'+String(i).padStart(3,'0')+'.txt',paquet(L.sort((a,b)=>a[0]<b[0]?-1:1))));
/* le guide des decks (écrit à la main) et leurs combos (tools/yugioh-combos.mjs) : gardés tels quels */
for(const f of ['combos.json','guides.json','forces.json'])if(fs.existsSync(O+'/'+f))F[f]=crypto.createHash('sha256').update(fs.readFileSync(O+'/'+f)).digest('hex');
const v=crypto.createHash('sha256').update(JSON.stringify(F)).digest('hex').slice(0,12),n=tri.filter(c=>!(c[3]&0x4000)&&!(c[1]&&(Math.abs(c[1]-c[0])<10||C.has(c[1])&&C.get(c[1])[10]===c[10]))).length;
if(av&&av.v===v&&av.n===n)console.log('rien de nouveau');else fs.writeFileSync(O+'/index.json',JSON.stringify({v,d:jour,n,nv,f:F}));
console.log(n+' cartes, '+dk.length+' decks, liste '+bann+', sans script : '+(sans.join(' ; ')||'aucune'));
