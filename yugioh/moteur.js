/* Duel : le moteur (OCG, yugioh/ocgcore.js) + l’adversaire. Tourne dans un Worker (js/67-yugioh.js) et, pour les essais, dans Node (tools/yugioh-essai.mjs).
   - Les règles viennent toutes du moteur : ici on ne fait que lui poser la question et lui rendre la réponse.
   - Ce que le joueur n’a pas le droit de voir (main, cartes posées, ordre du deck) ne sort jamais du Worker.
   - L’adversaire essaie des suites dans le moteur, puis revient en arrière (photo, remet).
     Il ne regarde ni la main ni les cartes posées du joueur, et s’arrête dès qu’une suite lui ferait piocher (il ne connaît donc pas sa pioche). */
(function(G){
const RETRY=1,HINT=2,WIN=5,BATTLECMD=10,IDLECMD=11,EFFECTYN=12,YESNO=13,OPTION=14,CARD=15,CHAIN=16,PLACE=18,POSITION=19,TRIBUTE=20,SORTCHAIN=21,COUNTER=22,SUM=23,DISFIELD=24,SORTCARD=25,UNSELECT=26,RACE=140,ATTRIB=141,ACARD=142,NUMBER=143,RPS=132;
const QS=new Set([BATTLECMD,IDLECMD,EFFECTYN,YESNO,OPTION,CARD,CHAIN,PLACE,POSITION,TRIBUTE,SORTCHAIN,COUNTER,SUM,DISFIELD,SORTCARD,UNSELECT,RACE,ATTRIB,ACARD,NUMBER,RPS]);
const M=4,S=8,HAND=2,DECK=1,GY=16,BAN=32,EX=64;
const alea=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const melange=(a,r)=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=r()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const petit=o=>JSON.parse(JSON.stringify(o,(k,v)=>typeof v==='bigint'?Number(v):v));

G.YgMoteur=async function({wasm,cartes,paquets}){
const core=await OCG.createCore({sync:true,wasmBinary:wasm,print(){},printErr(){}});
const C=new Map();for(const [id,alias,sc,type,lv,atk,def,race,attr] of cartes){const k=type&0x4000000;C.set(id,{code:id,alias,setcodes:sc,type,level:lv&0xff,attribute:attr,race:BigInt(race),attack:atk,defense:k?0:def,lscale:lv>>>24&0xff,rscale:lv>>>16&0xff,link_marker:k?def:0})}
/* scripts : gardés en octets, lus un par un */
const IX=new Map(),dec=new TextDecoder(),txt=new Map();for(const b of paquets){const u=new Uint8Array(b),n=u.indexOf(10),o=n+1;for(const [f,d,l] of JSON.parse(dec.decode(u.subarray(0,n))))IX.set(f,[u,o+d,l])}
const script=n=>{let t=txt.get(n);if(t===undefined){const x=IX.get(n);t=x?dec.decode(x[0].subarray(x[1],x[1]+x[2])):null;txt.set(n,t)}return t};
/* une carte dont le script porte l’ancien numéro : le moteur demande c<id>.lua ; le script de l’alias sert alors */
const lire=n=>{const t=script(n);if(t!=null)return t;const m=/^c(\d+)\.lua$/.exec(n),c=m&&C.get(+m[1]);return c&&c.alias?script('c'+c.alias+'.lua'):null};
const err=[];
/* photo du moteur : tout l’état d’un duel tient dans la mémoire du WebAssembly. La recopier revient en arrière dix fois plus vite que rejouer le duel. */
const mod=core[Symbol.for('OcgCoreInternal')].module,CH=['tour','qui','ph','fin','q','ch','refus','attend','at'];
function photo(D){const H=mod.HEAPU8,W=new Uint32Array(H.buffer,0,H.length>>2);let n=W.length;while(n&&!W[n-1])n--;const e={};for(const k of CH)e[k]=D[k];return{m:H.slice(0,n*4),e,log:D.log.slice(),vu:[...D.vu],hint:D.hint.slice(),pioche:D.pioche.slice()}}
function remet(D,P){mod.HEAPU8.set(P.m);Object.assign(D,P.e);D.log=P.log.slice();D.vu=new Map(P.vu);D.hint=P.hint.slice();D.pioche=P.pioche.slice()}

/* ---- un duel : j[0] commence toujours ---- */
class Duel{
constructor(o){this.o=o;this.log=[];this.tour=0;this.qui=0;this.ph=0;this.fin=null;this.q=null;this.vu=new Map();this.hint=[0,0];this.pioche=[0,0];this.ch=0;
const r=alea(o.graine),P={drawCountPerTurn:1,startingDrawCount:5,startingLP:o.lp||8000};
const h=this.h=core.createDuel({flags:OCG.OcgDuelMode.MODE_MR5,seed:[0,1,2,3].map(()=>BigInt(1+Math.floor(r()*2**32))),team1:P,team2:P,cardReader:c=>C.get(c)||null,scriptReader:lire,errorHandler:(t,x)=>{if(err.length<50)err.push(x)}});
if(!h)throw new Error('duel');for(const n of ['constant.lua','utility.lua'])core.loadScript(h,n,script(n));
o.j.forEach((d,p)=>{/* d.fixe : ordre voulu (tools/yugioh-combos.mjs), la dernière carte est la première piochée */for(const c of d.fixe?d.m:melange(d.m,r))core.duelNewCard(h,{team:p,duelist:0,code:c,controller:p,location:DECK,sequence:0,position:8});for(const c of d.e)core.duelNewCard(h,{team:p,duelist:0,code:c,controller:p,location:EX,sequence:0,position:8})});
core.startDuel(h)}
ferme(){if(this.h){core.destroyDuel(this.h);this.h=null}}
/* un pas ; rend les messages du moteur. this.q = la question posée, this.fin = {p,r} */
pas(){const st=core.duelProcess(this.h),L=core.duelGetMessage(this.h);this.refus=false;
for(const m of L){const t=m.type;if(t===RETRY)this.refus=true;else if(QS.has(t)){this.q=m;m.phrase=this.hint[m.player]||0;this.hint[m.player]=0}else if(t===HINT){if(m.hint_type===3)this.hint[m.player]=Number(m.hint)}else if(t===WIN)this.fin={p:m.player,r:m.reason};else if(t===40){this.tour++;this.qui=m.player;this.ph=0}else if(t===41){this.ph=m.phase;this.vu.clear()}else if(t===90)this.pioche[m.player]+=m.drawn.length;else if(t===70)this.ch=m.chain_size;else if(t===74){this.ch=0;this.vu.clear()}
else if(t===31||t===30||t===42)for(const c of m.cards)this.vu.set(c.controller+','+c.location+','+c.sequence,c.code);else if(t===33||t===32)for(const k of [...this.vu.keys()])if(k.startsWith(m.player+','+(t===33?2:1)+','))this.vu.delete(k)}
if(st===0&&!this.fin)this.fin={p:2,r:0};this.attend=st===1;return L}
/* avance jusqu’à une question ou la fin */
va(f){for(let n=0;n<5000;n++){const L=this.pas();if(f&&f(L,this))return false;if(this.fin)return true;if(this.attend)return true}throw new Error('boucle')}
rep(r,muet){if(!muet)this.log.push(r);core.duelSetResponse(this.h,conv(this.q,r))}
lp(){const f=core.duelQueryField(this.h);return[f.players[0].lp|0,f.players[1].lp|0]}
cartes(p,l,fl){return core.duelQueryLocation(this.h,{flags:fl,controller:p,location:l})}
nb(p,l){return core.duelQueryCount(this.h,p,l)}
}
/* réponse courte (se garde en JSON) -> réponse du moteur */
function conv(q,r){switch(q.type){
case BATTLECMD:return{type:0,action:r[0],index:r[1]||0};case IDLECMD:return{type:1,action:r[0],index:r[1]||0};
case EFFECTYN:return{type:2,yes:!!r};case YESNO:return{type:3,yes:!!r};case OPTION:return{type:4,index:r};
case CARD:return{type:5,indicies:r};case UNSELECT:return{type:7,index:r};case CHAIN:return{type:8,index:r};
case DISFIELD:case PLACE:return{type:q.type===PLACE?10:9,places:r.map(([p,l,s])=>({player:p,location:l,sequence:s}))};
case POSITION:return{type:11,position:r};case TRIBUTE:return{type:12,indicies:r};case COUNTER:return{type:13,counters:r};case SUM:return{type:14,indicies:r};
/* ocgcore-wasm écrit la longueur avant l’ordre, le moteur attend l’ordre seul : le premier élément prend donc la place de la longueur */
case SORTCARD:case SORTCHAIN:return{type:15,order:r&&r.length?{length:r[0],[Symbol.iterator]:()=>r.slice(1)[Symbol.iterator]()}:null};
case RACE:return{type:16,races:[BigInt(r)]};case ATTRIB:return{type:17,attributes:[r]};case ACARD:return{type:18,card:r};case NUMBER:return{type:19,value:r};case RPS:return{type:20,value:r}}throw new Error('question '+q.type)}

/* ---- zones possibles d’un masque ---- */
function zones(q){const o=[];for(let b=0;b<32;b++)if(!(q.field_mask>>>b&1)){const s=b%16;if(s===7)continue;o.push([b>15?1-q.player:q.player,s<8?M:S,s<8?s:s-8])}return o}
/* une somme juste : niveaux d’un rituel, d’une synchro… (même calcul que le moteur) */
function sommeOk(q,ix){const L=[...q.selects_must,...ix.map(i=>q.selects[i])].map(c=>{const a=c.amount>>>0;return a&0x80000000?[a&0x7fffffff,0]:[a&0xffff,a>>>16]});
if(q.select_max){let s=0,mx=0,mn=1/0;for(const [a,b] of L){const m=b&&b<a?b:a;s+=m;mx+=b>a?b:a;if(m<mn)mn=m}return ix.length>0&&mx>=q.amount&&s-mn<q.amount}
if(ix.length<q.min||ix.length>q.max)return false;let T=new Set([0]);for(const [a,b] of L){const n=new Set();for(const t of T){n.add(t+a);if(b)n.add(t+b)}T=n}return T.has(q.amount)}
function sommes(q,max){const out=[],n=q.selects.length,ix=[],mx=q.select_max?n:Math.min(q.max,n);let k=0;const f=i=>{if(out.length>=max||k++>20000)return;if(sommeOk(q,ix))out.push(ix.slice());if(ix.length>=mx)return;for(let j=i;j<n;j++){ix.push(j);f(j+1);ix.pop()}};f(0);return out}

/* ---- réponses de l’adversaire, au hasard mais sensées : elles servent aux essais (roule) ---- */
const permis=new Map();
function annonce(q){const k=q.opcodes.join();if(!permis.has(k)){const L=[];for(const c of C.values())if(!(c.type&0x4000)&&OCG.cardMatchesOpcode(c,q.opcodes))L.push(c.code);if(permis.size>20)permis.clear();permis.set(k,L)}return permis.get(k)}
const tireN=(n,k,r)=>{const a=[...Array(n).keys()];for(let i=0;i<k;i++){const j=i+(r()*(n-i)|0);[a[i],a[j]]=[a[j],a[i]]}return a.slice(0,k)};
/* force approchée d’une carte, pour choisir quoi donner et quoi prendre */
const poids=c=>{const k=C.get(c);if(!k)return 500;return k.type&1?(k.type&(0x40|0x2000|0x800000|0x4000000)?900:300)+Math.max(0,k.attack):700};
const PRISE=new Set([502,503,504,505,507,515,520,521,549,551,560,575,576]);/* détruire, bannir, renvoyer… : d’abord chez l’autre */
function choix(q,L,k,r){const me=q.player,don=[500,501,504,511,512,513,519,531,533].includes(q.phrase);
const v=L.map((c,i)=>{let s=r()*900;const w=poids(c.code);if(c.controller!==me)s+=PRISE.has(q.phrase)?1500+w:w;else if(don)s-=w;else if(PRISE.has(q.phrase))s-=800+w;else s+=w*.8;return[s,i]});
return v.sort((a,b)=>b[0]-a[0]).slice(0,k).map(x=>x[1])}
function hasard(q,r,ia,essai){const n=a=>r()*a|0;switch(q.type){
case IDLECMD:{const o=[];q.summons.forEach((_,i)=>o.push([0,i],[0,i],[0,i]));q.special_summons.forEach((_,i)=>o.push([1,i],[1,i],[1,i]));q.activates.forEach((_,i)=>o.push([5,i],[5,i],[5,i]));q.monster_sets.forEach((_,i)=>o.push([3,i]));q.spell_sets.forEach((_,i)=>o.push([4,i],[4,i]));if(r()<.45)q.pos_changes.forEach((_,i)=>o.push([2,i]));
if(!o.length||r()<.08)return q.to_bp?[6,0]:[7,0];return o[n(o.length)]}
case BATTLECMD:{if(q.attacks.length&&r()<.85)return[1,n(q.attacks.length)];return q.to_m2?[2,0]:[3,0]}
case EFFECTYN:return r()<.88?1:0;case YESNO:return r()<.8?1:0;case OPTION:return n(q.options.length);
case CARD:{const mx=Math.min(q.max,q.selects.length),k=r()<.6?mx:q.min+n(mx-q.min+1);if(q.can_cancel&&!q.min&&r()<.05)return null;return choix(q,q.selects,Math.max(k,1,q.min),r)}
case UNSELECT:if(q.can_finish&&(!q.select_cards.length||r()<.45))return null;if(!q.select_cards.length)return q.can_cancel?null:0;if(q.can_cancel&&r()<.03)return null;return choix(q,q.select_cards,1,r)[0];
case CHAIN:if(!q.selects.length)return null;if(q.forced)return n(q.selects.length);if(q.player!==ia)return null;return r()<(q.spe_count===0x7f?.85:.4)?n(q.selects.length):null;
case PLACE:case DISFIELD:{const Z=zones(q);if(Z.length<=q.count)return Z.slice(0,q.count);const T=q.type===DISFIELD?Z:Z.filter(z=>z[0]===q.player).length>=q.count?Z.filter(z=>z[0]===q.player):Z;const bas=T.filter(z=>z[1]!==M||z[2]<5),P=bas.length>=q.count&&r()<.6?bas:T;return tireN(P.length,q.count,r).map(i=>P[i])}
case POSITION:{const P=[1,2,4,8].filter(x=>q.positions&x);if(P.length===1)return P[0];const c=C.get(q.code);if(c&&r()<.75){const a=c.attack>=Math.max(1500,c.defense)&&(P.includes(1)&&1);if(a)return 1;const d=P.find(x=>x>=4);if(d)return d}return P[n(P.length)]}
case TRIBUTE:{const L=choix(q,q.selects,q.selects.length,r),o=[];let t=0;for(const i of L){if(t>=q.min)break;o.push(i);t+=q.selects[i].release_param}return o.length?o:null}
case COUNTER:{let k=q.count;return q.cards.map(c=>{const x=Math.min(k,c.count);k-=x;return x})}
case SUM:{const L=sommes(q,40);return L.length?L[n(L.length)]:tireN(q.selects.length,Math.min(q.max||1,q.selects.length),r)}
case SORTCARD:case SORTCHAIN:return null;
case RACE:{let v=0,k=q.count;const a=BigInt(q.available);for(let b=0n;b<32n&&k;b++)if(a>>b&1n&&(r()<.3||!v)){v+=Number(1n<<b);k--}for(let b=0n;b<32n&&k;b++)if(a>>b&1n&&!(BigInt(v)>>b&1n)){v+=Number(1n<<b);k--}return v}
case ATTRIB:{let v=0,k=q.count;const L=melange([1,2,4,8,16,32,64].filter(x=>q.available&x),r);for(const x of L)if(k){v|=x;k--}return v}
case ACARD:{const L=annonce(q);return L[n(L.length)]||0}
case NUMBER:return n(q.options.length);case RPS:return 1+n(3)}return null}

/* ---- valeur de la table pour le joueur p. Une carte posée de l’autre vaut toujours pareil : on ne la regarde pas ---- */
const QM=1|2|8|16|32|256|512|65536|524288;
function monstres(D,p,moi){return D.cartes(p,M,QM).map((c,s)=>c&&{s,c:c.code,p:c.position,a:c.attack|0,d:c.defense|0,t:c.type,m:(c.overlayCards||[]).length,cache:!!(c.position&10),neg:!!(c.status&1),moi}).filter(Boolean)}
function valeur(D,p){if(D.fin)return D.fin.p===p?1e6-D.tour:D.fin.p===1-p?-1e6:0;const o=1-p,lp=D.lp(),A=monstres(D,p,1),B=monstres(D,o,0);let v=0;
const vide=!B.some(x=>!x.cache),oa=vide?1700:B.reduce((m,x)=>x.cache?m:Math.max(m,x.a),0),ma=A.reduce((m,x)=>!x.cache&&x.p&1?Math.max(m,x.a):m,0),spe=0x40|0x2000|0x800000|0x4000000|0x80;
for(const x of A){v+=350+(x.t&spe?250:0)+(x.t&0x20&&!x.neg?90:0)+x.m*60;if(x.p&1){v+=x.a;if(x.a<oa)v-=vide?(oa-x.a)*.25+40:Math.min(900,(oa-x.a)*.55+150)}else v+=x.d*.45+x.a*.35+(x.cache?60:0)}
for(const x of B){if(x.cache){v-=1150;continue}v-=350+(x.t&spe?250:0)+(x.t&0x20&&!x.neg?90:0)+x.m*60+(x.p&1?x.a:x.d*.5+x.a*.4)}
for(const c of D.cartes(p,S,1|2|8))if(c)v+=c.position&10?(c.type&4?430:310):380;for(const c of D.cartes(o,S,1|2|8))if(c)v-=360;
/* ne pas vider son propre deck : on perd en piochant */const dk=D.nb(p,DECK),dl=D.nb(o,DECK);if(dk<9)v-=(9-dk)**2*110+(dk?0:3e4);if(!dl)v+=5000;
v+=D.nb(p,HAND)*350-D.nb(o,HAND)*320+Math.min(15,D.nb(p,GY))*22-Math.min(15,D.nb(o,GY))*8;
v+=lp[p]*.13-Math.max(0,2500-lp[p])*.35-lp[o]*.27+Math.max(0,2500-lp[o])*.3;return v}
/* gain approché des attaques du tour, pour savoir si un monstre prêt à attaquer vaut son prix */
function assaut(D,p){if(D.tour<2)return 0;const A=monstres(D,p,1).filter(x=>x.p===1).sort((a,b)=>a.a-b.a),B=monstres(D,1-p,0).map(x=>({v:x.cache?1500:x.p&1?x.a:x.d,pos:x.cache||!(x.p&1),w:x.cache?1000:700+x.a})).sort((a,b)=>b.v-a.v);let g=0,dg=0;
for(const x of A.slice().reverse()){const i=B.findIndex(b=>x.a>b.v);if(i>=0){g+=B[i].w*.7;if(!B[i].pos)dg+=x.a-B[i].v;B.splice(i,1)}else if(!B.length)dg+=x.a}
return g+dg*.3+(dg>=D.lp()[1-p]?2e5:0)}

/* ---- recherche : repartir de la photo du duel, essayer des suites, garder la meilleure ---- */
const sig=q=>JSON.stringify(q,(k,v)=>typeof v==='bigint'?Number(v):v);
/* une suite jusqu’à un moment calme ; premier = réponse imposée au premier choix */
function roule(D,ph,ia,r,premier){const E=D,L=[],main=D.qui===ia&&(D.ph===4||D.ph===256),t0=D.tour,p0=E.pioche[ia];let stop=0,pari=0,n=0,b=0;
try{for(;n<160;n++){const q=E.q;if(E.fin||!q)break;
/* prochain moment calme atteint ? */
if(n&&!main&&(q.type===IDLECMD||q.type===BATTLECMD))break;
let a=n===0&&premier!==undefined?premier:hasard(q,r,ia);
if(q.type===CARD&&q.phrase===549&&q.player===ia){const c=q.selects[a[0]];if(c&&c.position&10){/* attaquer une carte cachée : un pari, on ne regarde pas */const at=E.at||0;pari=(at-1450)*.8;L.push([sig(q),a]);stop=1;break}}
if(q.type===BATTLECMD&&q.player===ia&&a[0]===1){const k=q.attacks[a[1]],m=monstres(E,ia,1).find(x=>x.s===k.sequence);E.at=m?m.a:0}
if(q.player===ia)L.push([sig(q),a]);
let fin=0,ok=0;E.rep(a);
for(let t=0;t<12;t++){E.va((M0)=>{for(const m of M0){if(m.type===41&&main&&(m.phase>=8&&m.phase!==256))fin=1;if(m.type===40)fin=1;if(m.type===90&&m.player===ia)fin=2}return fin});if(fin||!E.refus){ok=1;break}
a=hasard(q,r,ia,t);if(q.player===ia)L[L.length-1][1]=a;E.log.pop();E.rep(a)}
if(!ok){L.length=0;break}if(fin){stop=fin;break}}
let v=valeur(E,ia)+pari-n*3;if(main&&!E.fin)v+=assaut(E,ia)*(ph.e.ph===4?1:0);return{v,L}}finally{remet(D,ph)}}
/* premiers choix à essayer tous au moins une fois */
function premiers(q){switch(q.type){
case CHAIN:return[null,...q.selects.map((_,i)=>i)].slice(q.forced?1:0,9);case EFFECTYN:case YESNO:return[1,0];case OPTION:return q.options.map((_,i)=>i);
case BATTLECMD:return[q.to_m2?[2,0]:[3,0],...q.attacks.map((_,i)=>[1,i]),...q.chains.slice(0,3).map((_,i)=>[0,i])];
case IDLECMD:return[q.to_bp?[6,0]:[7,0],...q.special_summons.map((_,i)=>[1,i]),...q.activates.map((_,i)=>[5,i]),...q.summons.map((_,i)=>[0,i]),...q.spell_sets.slice(0,2).map((_,i)=>[4,i]),...q.monster_sets.slice(0,3).map((_,i)=>[3,i]),...q.pos_changes.map((_,i)=>[2,i])];
case CARD:if(q.min===1&&q.max===1)return q.selects.slice(0,14).map((_,i)=>[i]);return[];case UNSELECT:return q.select_cards.slice(0,10).map((_,i)=>i);
case POSITION:return[1,4,8,2].filter(x=>q.positions&x);default:return[]}}
/* Essayé le 30/12/2026 par des duels à deck égal (80 à 160 par essai), sans gain : autres poids de valeur(), valeur apprise sur 500 duels, recherche qui repart des meilleures suites. Quatre fois plus d’essais : 56 % de victoires. C’est donc le temps, et surtout le deck (ygTirage, js/80), qui font la difficulté. */
class Adversaire{
constructor(p,niv){this.p=p;this.niv=niv;this.plan=[];this.r=alea(0x5eed+p+niv*7)}
decide(D){const q=D.q,s=sig(q);
if(q.type===CHAIN&&!q.selects.length)return null;if(q.type===SORTCARD||q.type===SORTCHAIN)return null;
if(this.plan.length&&this.plan[0][0]===s)return this.plan.shift()[1];this.plan=[];
const F=premiers(q);if(F.length===1&&q.type!==IDLECMD&&q.type!==BATTLECMD)return F[0];
const F0=photo(D),main=q.type===IDLECMD,ms=(this.ms||[500,1300,3500][this.niv])*(main?1:.4),t0=Date.now(),min=this.niv?F.length:Math.min(F.length,3);let best=null,neutre=null,n=0;
/* le plus faible oublie parfois de répondre */
if(!this.niv&&q.type===CHAIN&&!q.forced&&this.r()<.2)return null;
for(;n<4000;n++){const dt=Date.now()-t0;if(dt>ms&&(n>=min||dt>ms*3))break;const f=n<F.length?F[n]:undefined;if(n>=F.length&&!main&&n>F.length*3+6)break;let R;try{R=roule(D,F0,this.p,this.r,f)}catch(e){continue}
if(!R.L.length)continue;if(!this.niv)R.v+=(this.r()-.5)*600;if(n===0)neutre=R;if(!best||R.v>best.v)best=R}
if(!best)return hasard(q,this.r,this.p);
/* garder une carte vaut mieux qu’un gain minuscule */
if(neutre&&best!==neutre&&(q.type===CHAIN||q.type===EFFECTYN&&0)&&best.v-neutre.v<140)best=neutre;
this.plan=best.L.slice(1);this.n=n;return best.L[0][1]}
}

/* ---- ce que le joueur « moi » voit. Partout : 0 = lui, 1 = l’adversaire ---- */
const QV=1|2|8|16|32|64|128|256|512|1024|2048|65536|131072|262144|524288|1048576|2097152|4194304|8388608;
function table(D,moi){const lp=D.lp();return{tour:D.tour,qui:D.qui===moi?0:1,ph:D.ph,ch:D.ch,j:[moi,1-moi].map((p,i)=>{
const f=(c,s)=>{if(!c)return null;const cache=!!(c.position&10),k=!cache||!i;return{s,c:k?c.code:0,p:c.position,...(k&&{a:c.attack|0,d:c.defense|0,ba:c.baseAttack|0,bd:c.baseDefense|0,l:c.level||c.rank||(c.link||{}).rating||0,t:c.type,ls:c.leftScale,rs:c.rightScale,at:c.attribute,neg:c.status&1&&!cache?1:0}),o:(c.overlayCards||[]).slice(),n:c.counters&&Object.keys(c.counters).length?c.counters:undefined,v:c.owner===undefined||c.owner===p?undefined:1}};
const G1=l=>D.cartes(p,l,1|2).filter(Boolean).map(c=>c.position&10&&i?0:c.code);
return{lp:lp[p],m:D.cartes(p,M,QV).map(f),s:D.cartes(p,S,QV).map(f),h:D.cartes(p,HAND,1|2|1048576).filter(Boolean).map((c,s)=>!i||c.isPublic||D.vu.has(p+',2,'+s)?c.code:0),g:G1(GY),b:G1(BAN),e:D.cartes(p,EX,1|2).filter(Boolean).map(c=>!i||c.position&5?c.code:0),k:D.nb(p,DECK),x:D.nb(p,EX)}})}}
function voit(D,moi,c){if(!c)return 0;if(c.controller===moi)return c.code;const k=D.vu.get(c.controller+','+c.location+','+c.sequence);if(c.overlay_sequence!==undefined)return c.code;
if(c.location&(M|S|GY|BAN)){const p=c.position!==undefined?c.position:((core.duelQuery(D.h,{flags:2,controller:c.controller,location:c.location,sequence:c.sequence,overlaySequence:0})||{}).position||10);if(p&5)return c.code}return k||0}
/* la question, sans rien de caché */
function question(D,moi){const q=D.q,o=petit({...q,opcodes:undefined}),rel=x=>{if(x&&x.controller!==undefined)x.controller=x.controller===moi?0:1};
for(const k of ['selects','selects_must','select_cards','unselect_cards','cards','chains','attacks','summons','special_summons','pos_changes','monster_sets','spell_sets','activates'])if(o[k])o[k].forEach((c,i)=>{c.code=voit(D,moi,q[k][i]);rel(c)});
if(o.controller!==undefined){o.code=voit(D,moi,q)||(q.controller===moi?q.code:0);rel(o)}o.player=0;
if(q.type===PLACE||q.type===DISFIELD)o.zones=zones(q).map(([p,l,s])=>[p===moi?0:1,l,s]);if(q.type===RACE)o.available=Number(q.available);
if(q.type===SUM)o.selects.forEach((c,i)=>{const a=q.selects[i].amount>>>0;c.v=a&0x80000000?[a&0x7fffffff]:[a&0xffff,a>>>16].filter(Boolean)});return o}
/* un message du moteur -> un évènement à montrer (ou rien) */
function evenement(D,m,moi){const J=p=>p===moi?0:1,P=x=>x&&{p:J(x.controller),l:x.location,s:x.sequence,o:x.overlay_sequence};switch(m.type){
case 40:return{k:'tour',p:J(m.player),n:D.tour};case 41:return{k:'phase',ph:m.phase};
case 90:return{k:'pioche',p:J(m.player),n:m.drawn.length,c:m.player===moi?m.drawn.map(x=>x.code):[]};
case 60:case 62:case 64:return{k:'inv',t:{60:'n',62:'s',64:'f'}[m.type],c:m.position&5||m.controller===moi?m.code:0,...P(m)};case 54:return{k:'pose',c:m.controller===moi?m.code:0,...P(m)};
case 70:return{k:'chaine',c:m.code,n:m.chain_size,d:Number(m.description),...P(m)};case 72:return{k:'resout',n:m.chain_size};case 75:case 76:return{k:'nie',n:m.chain_size};case 74:return{k:'finch'};
case 50:{const a=m.from,b=m.to,pub=b.location&(GY|BAN|M|S)&&b.position&5||a.location&(M|S|GY|BAN)&&a.position&5||b.overlay_sequence!==undefined,c=pub||a.controller===moi&&a.location||b.controller===moi&&b.location&(HAND|M|S|EX)?m.card:0;return{k:'va',c,a:P(a),b:P(b),r:m.reason}}
case 53:return{k:'pos',c:m.position&5||m.controller===moi?m.code:0,...P(m),x:m.position};
case 110:return{k:'attaque',a:P(m.card),b:m.target&&P(m.target)};case 112:return{k:'stop'};case 111:return{k:'choc',a:P(m.card),b:P(m.target),x:m.card.destroyed,y:m.target.destroyed};
case 91:case 100:return{k:'lp',p:J(m.player),d:-m.amount,cout:m.type===100?1:0};case 92:return{k:'lp',p:J(m.player),d:m.amount};case 94:return{k:'lp0',p:J(m.player),lp:m.lp};
case 31:{const vis=m.player===moi||m.cards.some(c=>c.location!==DECK);return vis&&m.cards.length?{k:'montre',p:J(m.cards[0].controller),c:m.cards.map(c=>c.code)}:null}case 30:case 42:return{k:'montre',p:J(m.player),c:m.cards.map(c=>c.code)};
case 130:return{k:'piece',p:J(m.player),r:m.results};case 131:return{k:'de',p:J(m.player),r:m.results};case 83:return{k:'cible',L:m.cards.map(P)};
case 101:case 102:return{k:'jeton',t:m.counter_type,n:m.type===101?m.count:-m.count,p:J(m.controller),l:m.location,s:m.sequence};case 93:return{k:'equipe',a:P(m.card),b:P(m.target)};
case 120:return{k:'rate',c:m.code};
case 2:{const t=m.hint_type;if(t===2&&m.player===moi)return{k:'dit',d:Number(m.hint)};if(m.player===moi||t<4||t===10&&0)return t===10?{k:'dit',c:Number(m.hint)}:null;return{k:'choisit',t,v:Number(m.hint)}}
case 32:return{k:'bat',p:J(m.player)};case 5:return{k:'fin',p:m.player>1?2:J(m.player),r:m.reason}}return null}

/* ---- une partie : le joueur contre l’adversaire. dit(o) envoie à l’écran ---- */
class Partie{
constructor(o,dit){this.o=o;this.dit=dit;this.moi=o.premier?0:1;const j=o.premier?[o.moi,o.lui]:[o.lui,o.moi];this.D=new Duel({graine:o.graine,j,lp:o.lp});this.ia=new Adversaire(1-this.moi,o.niv);this.lot=[];this.passe=!o.toujours}
envoi(x){if(this.lot.length||x)this.dit(Object.assign({t:'suite',L:this.lot},x));this.lot=[]}
/* questions sans choix : on n’embête pas le joueur */
auto(q){if(q.type===CHAIN){if(!q.selects.length)return[null];if(!q.forced&&q.spe_count===0&&this.passe)return[null];if(q.forced&&q.selects.length===1)return[0]}
if(q.type===POSITION&&[1,2,4,8].includes(q.positions))return[q.positions];if(q.type===OPTION&&q.options.length===1)return[0];if(q.type===NUMBER&&q.options.length===1)return[0];
if((q.type===CARD)&&q.selects.length===q.min&&!q.can_cancel&&q.selects.every(c=>c.controller===this.moi&&q.min===1&&0))return[q.selects.map((_,i)=>i)];
if(q.type===PLACE){const Z=zones(q);if(Z.length===q.count)return[Z];if(this.o.place!==1&&q.count===1&&Z.every(z=>z[1]===S))return[[[2,1,3,0,4,5,6,7].map(s=>Z.find(z=>z[2]===s)).find(Boolean)]]}return null}
avance(log){const D=this.D;let i=0;for(let g=0;g<1e5;g++){const L=D.pas();if(!log||i>=log.length){let vu=0;for(const m of L){const e=evenement(D,m,this.moi);if(e){this.lot.push(e);vu=1}}if(vu)this.lot[this.lot.length-1].T=table(D,this.moi);if(this.lot.length>30)this.envoi()}
if(D.fin){this.envoi({fin:{p:D.fin.p>1?2:D.fin.p===this.moi?0:1,r:D.fin.r},T:table(D,this.moi)});return}
if(!D.attend)continue;const q=D.q;
if(D.refus){D.log.pop();if(q.player===this.moi){this.envoi({refus:1,q:question(D,this.moi),T:table(D,this.moi)});return}this.ia.plan=[];const n=this.bad=(this.bad||0)+1;if(n>200)throw new Error('adversaire bloqué : '+sig(q));D.rep(hasard(q,this.ia.r,1-this.moi,n));continue}this.bad=0;
if(log&&i<log.length){D.rep(log[i++]);continue}
if(q.player!==this.moi){this.envoi(this.lot.length?{}:{pense:1});D.rep(this.ia.decide(D));continue}
const a=this.auto(q);if(a){D.rep(a[0]);continue}
this.envoi({q:question(D,this.moi),T:table(D,this.moi),log:D.log});return}}
repond(r){const q=this.D.q;if(q.type===PLACE||q.type===DISFIELD)r=r.map(([p,l,s])=>[p?1-this.moi:this.moi,l,s]);this.D.rep(r);this.avance()}
ferme(){this.D.ferme()}}
/* main d’un combo (tools/yugioh-combos.mjs, entraînement) : les cartes de départ, complétées par une carte morte ; le reste du deck mélangé par la graine. L’autre deck ne joue pas */
function pose(d,dep,g,mort){const r=alea(g),L=d.m.slice();for(const x of dep)L.splice(L.indexOf(x),1);return{graine:g,mort,j:[{m:[...melange(L,r),...Array(5-dep.length).fill(mort),...dep],e:d.e,fixe:1},{m:Array(40).fill(mort),e:[]}]}}
/* ---- entraînement : refaire un combo à la main (js/79). Le combo est d’abord rejoué tel que tools/yugioh-combos.mjs l’a trouvé, et chaque réponse est notée par son sens (action, carte, lieu), pas par son numéro.
   Une réponse différente n’est pas fausse d’office : le moteur la joue, suit le reste du plan, et regarde si les cartes de la fin y sont toutes. Sinon il revient en arrière et dit lesquelles manqueraient. ---- */
const LI=['summons','special_summons','pos_changes','monster_sets','spell_sets','activates'],car=c=>({c:c.code,l:c.location&127,p:c.controller}),mm=(a,b)=>a.c===b.c&&a.l===b.l&&a.p===b.p;
const choisis=q=>q.type===UNSELECT?[...q.select_cards,...q.unselect_cards]:q.selects;
function sens(q,r){switch(q.type){case IDLECMD:{const c=(q[LI[r[0]]]||[])[r[1]];return c?{a:r[0],...car(c),d:r[0]===5?String(c.description):''}:{a:r[0]}}
case CARD:case TRIBUTE:case SUM:return r&&r.map(i=>car(choisis(q)[i]));case UNSELECT:return r===null?null:[car(choisis(q)[r])];
case CHAIN:return r===null?null:{...car(q.selects[r]),d:String(q.selects[r].description)};case EFFECTYN:return{c:q.code,v:r?1:0};case YESNO:return{d:String(q.description),v:r?1:0};case OPTION:return{d:String(q.options[r])};case NUMBER:return{n:Number(q.options[r])};default:return{r}}}
/* le même choix dans une autre question ; undefined s’il n’y est pas */
function rend(q,s){const i=L=>{const k=L.indexOf(true);return k<0?undefined:k};switch(q.type){
case IDLECMD:{const L=q[LI[s.a]];if(!L)return undefined;const k=i(L.map(c=>mm(car(c),s)&&(s.a!==5||String(c.description)===s.d)));return k===undefined?k:[s.a,k]}
case CARD:case TRIBUTE:case SUM:{if(!s)return q.can_cancel?null:undefined;const L=choisis(q).map(car),o=[];for(const f of [mm,(a,b)=>a.c===b.c&&a.p===b.p])for(const x of s){if(o.length>=s.length)break;const k=L.findIndex((c,j)=>!o.includes(j)&&f(c,x));if(k>=0&&o.filter(j=>L[j].c===x.c).length<s.filter(y=>y.c===x.c).length)o.push(k)}
if(o.length!==s.length)return undefined;if(q.type===CARD&&(o.length<q.min||o.length>q.max))return undefined;return o}
case UNSELECT:{if(!s)return q.can_finish||q.can_cancel?null:undefined;return i(q.select_cards.map(c=>mm(car(c),s[0])))}
case CHAIN:if(!s)return q.forced?undefined:null;return i(q.selects.map(c=>mm(car(c),s)&&String(c.description)===s.d));
case EFFECTYN:return q.code===s.c?s.v:undefined;case YESNO:return String(q.description)===s.d?s.v:undefined;case OPTION:return i(q.options.map(d=>String(d)===s.d));case NUMBER:return i(q.options.map(n=>Number(n)===s.n));
case PLACE:case DISFIELD:{const Z=zones(q).map(String);return s.r.length===q.count&&s.r.every(z=>Z.includes(String(z)))?s.r:undefined}case POSITION:return q.positions&s.r?s.r:undefined;default:return s.r}}
/* la réponse notée si elle veut encore dire la même chose (deux exemplaires d’une carte), sinon la première qui convient */
const redit=(q,s,r)=>{try{if(r!==undefined&&rend(q,s)!==undefined&&trie(sens(q,r))===trie(s))return r}catch(_){}return rend(q,s)};
const cleQ=q=>q.type+':'+(q.phrase||0)+':'+(q.code||q.description||'')+':'+(q.selects||q.select_cards||q.options||[]).map(c=>c&&c.code!==undefined?c.code:c).join();
const trie=s=>JSON.stringify(Array.isArray(s)?s.map(x=>JSON.stringify(x)).sort():s);
class Entraine{
constructor(o,dit){this.dit=dit;this.moi=0;this.mort=o.x;this.lot=[];const p=pose(o.deck,o.d,o.g,o.x);
/* le modèle */let D=this.D=new Duel(p);this.P=[{L:[]}];for(const r of o.j){D.va();const q=D.q;if(D.refus||D.fin||!q)throw new Error('combo');this.note(this.P,q,r);D.rep(r)}
D.va();if(D.refus)throw new Error('combo');this.but=this.fin(D);D.ferme();this.D=new Duel(p);this.N=this.P.length-1;this.k=0;this.L=this.P.shift().L}
note(P,q,r){if(q.type===IDLECMD&&!q.player)P.push({a:sens(q,r),r,L:[]});else P[P.length-1].L.push({p:q.player,t:q.type,k:cleQ(q),s:sens(q,r),r})}
fin(D){const g=l=>D.cartes(0,l,1|2).filter(Boolean).map(c=>c.code).filter(c=>c!==this.mort);return{m:g(M),s:g(S),h:g(HAND)}}
manque(F){const o=[];for(const k of ['m','s','h']){const L=F[k].slice();for(const c of this.but[k]){const i=L.indexOf(c);i<0?o.push(c):L.splice(i,1)}}return o}
/* réponse prévue : [place dans L, réponse] ; place −1 = rien de prévu, réponse neutre */
prevu(q,L){const ok=e=>e.p===q.player&&e.t===q.type,k=cleQ(q);for(const f of [e=>ok(e)&&e.k===k,e=>ok(e)&&e.s,ok])for(let i=0;i<L.length;i++)if(f(L[i])){const r=redit(q,L[i].s,L[i].r);if(r!==undefined)return[i,r]}
if(q.type===CHAIN&&!q.forced)return[-1,null];if(q.type===EFFECTYN||q.type===YESNO)return[-1,0];if(q.type===UNSELECT&&q.can_finish)return[-1,null];return[-1,hasard(q,alea(7),0,1)]}
/* suit le plan jusqu’au bout depuis la question en cours ; rend le plan vraiment joué */
suit(L,P){const D=this.D,T=[{L:[]}];L=L.slice();P=P.slice();for(let n=0;n<300;n++){D.va();if(D.refus)return null;const q=D.q;if(D.fin||D.tour>1)break;let r;
if(q.type===IDLECMD&&!q.player){let i=0;for(;i<P.length;i++){r=redit(q,P[i].a,P[i].r);if(r!==undefined)break}if(i>=P.length)break;L=P.splice(i,1)[0].L.slice()}else{const x=this.prevu(q,L);r=x[1];if(x[0]>=0)L.splice(x[0],1)}
this.note(T,q,r);D.rep(r)}return{T,manque:this.manque(this.fin(D))}}
/* le même combo sans les gestes inutiles : chaque geste est retiré à l’essai, et on garde la suite si la fin est encore là. Rend les réponses à donner au moteur (tools/yugioh-combos.mjs) */
court(){const F=photo(this.D),L=this.L;let P=this.P;for(let i=P.length-1;i>=0;i--){let x=null;try{x=this.suit(L,P.filter((_,j)=>j!==i))}catch(_){}remet(this.D,F);if(x&&!x.manque.length&&x.T.length-1<P.length){P=x.T.slice(1);i=Math.min(i,P.length)}}
if(P===this.P)return null;return[...L,...P.flatMap(e=>[e,...e.L])].map(e=>e.r)}
/* même carte, autre exemplaire : le sien s’il mène au bout, sinon celui du plan */
copie(r,b,m){const F=photo(this.D);let x=null;try{this.D.rep(r);x=this.suit(m.L,m.P)}catch(_){}remet(this.D,F);return x&&!x.manque.length?{L:x.T[0].L,P:x.T.slice(1)}:{...m,r:b}}
/* la réponse r tient-elle ? */
juge(q,r){const D=this.D,idle=q.type===IDLECMD;let L=this.L,P=this.P,s=sens(q,r);if(idle&&r[0]>5)return{fin:1,manque:this.manque(this.fin(D))};
let tard=0;if(idle){const i=P.findIndex(e=>rend(q,e.a)!==undefined&&trie(e.a)===trie(s));if(i===0){const m={L:P[0].L,P:P.slice(1)},b=redit(q,P[0].a,P[0].r);return String(b)===String(r)?m:this.copie(r,b,m)}tard=i>0;L=i>0?P[i].L:[];P=P.filter((_,j)=>j!==i)}
else{const [i,b]=this.prevu(q,L);if(trie(sens(q,b))===trie(s)){const m={L:L.filter((_,j)=>j!==i),P};return String(b)===String(r)?m:this.copie(r,b,m)}const m=L.findIndex(e=>e.t===q.type&&!e.p&&trie(e.s)===trie(s));L=L.filter((_,j)=>j!==(m>=0?m:i))}
const F=photo(D);let x=null;try{D.rep(r);x=this.suit(L,P)}catch(_){}remet(D,F);if(!x)return{refus:1};if(x.manque.length)return{manque:x.manque,tard};return{L:x.T[0].L,P:x.T.slice(1),autre:1}}
vue(q,r){const s=sens(q,r),z=c=>c===this.mort?0:c;if(!s)return{rien:1};if(Array.isArray(s))return{L:s.map(c=>z(c.c))};return{...s,...(s.c!==undefined&&{c:z(s.c)}),...(s.d&&{d:Number(s.d)})}}
envoi(x){if(this.lot.length||x)this.dit(Object.assign({t:'suite',L:this.lot},x));this.lot=[]}
demande(x){const D=this.D,q=D.q,b=q.type===IDLECMD?redit(q,this.P[0].a,this.P[0].r):this.prevu(q,this.L)[1];this.envoi({q:question(D,0),T:table(D,0),pas:[Math.max(1,this.k+(q.type===IDLECMD?1:0)),this.k+this.P.length],bon:this.vue(q,b),...x})}
avance(){const D=this.D;for(let g=0;g<1e5;g++){let vu=0;for(const m of D.pas()){const e=evenement(D,m,0);if(e){this.lot.push(e);vu=1}}if(vu)this.lot[this.lot.length-1].T=table(D,0);
if(!D.fin&&!D.attend)continue;const q=D.q;if(D.refus)throw new Error('refus');
const idle=q.type===IDLECMD&&!q.player;if(D.fin||D.tour>1||idle&&!this.P.length){this.envoi({reussi:1,T:table(D,0)});return}
if(idle){if(rend(q,this.P[0].a)===undefined){this.envoi({reussi:!this.manque(this.fin(D)).length?1:0,T:table(D,0)});return}this.demande();return}
const [i,r]=this.prevu(q,this.L),seul=q.type===CHAIN&&(r===null||q.selects.length===1&&q.forced)||q.type===CARD&&q.selects.length===q.min&&!q.can_cancel||q.type===OPTION&&q.options.length===1||q.type===NUMBER&&q.options.length===1||q.type===UNSELECT&&r===null&&!q.select_cards.length;
if(q.player||seul||[PLACE,DISFIELD,POSITION,SORTCARD,SORTCHAIN,COUNTER,RPS].includes(q.type)){if(i>=0)this.L.splice(i,1);D.rep(r);continue}
this.demande();return}}
repond(r){const q=this.D.q,j=this.juge(q,r);if(j.refus){this.demande({refus:1});return}if(!j.L){this.demande({faux:{f:this.vue(q,r),t:q.type,manque:j.manque,tard:j.tard?1:0,fin:j.fin}});return}
if(q.type===IDLECMD)this.k++;this.L=j.L.slice();this.P=j.P.slice();this.D.rep('r' in j?j.r:r);this.avance()}
ferme(){this.D.ferme()}}
return{pose,Entraine,Duel,Partie,Adversaire,hasard,valeur,sommeOk,annonce,question,table,err,C,script,core,photo,remet}};

/* ---- côté Worker ---- */
if(typeof WorkerGlobalScope!=='undefined'&&self instanceof WorkerGlobalScope){let Y=null,P=null;const di=o=>postMessage(o);
onmessage=async e=>{const m=e.data;try{if(m.t==='init'){Y=await G.YgMoteur(m);di({t:'pret'})}
else if(m.t==='duel'){if(P)P.ferme();P=new Y.Partie(m.o,di);P.avance(m.log)}
else if(m.t==='combo'){if(P)P.ferme();P=new Y.Entraine(m.o,di);P.avance()}
else if(m.t==='rep')P.repond(m.r);else if(m.t==='regle'){if(P.o){P.passe=!m.toujours;P.o.place=m.place}}
else if(m.t==='annonce')di({t:'annonce',L:Y.annonce(P.D.q)});else if(m.t==='stop'){if(P)P.ferme();P=null}}
catch(x){di({t:'panne',m:String(x&&x.message||x)+(Y&&Y.err.length?' · '+Y.err[Y.err.length-1]:'')})}}}
})(globalThis);
