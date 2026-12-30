/* Decks les plus joués en tournoi : node tools/yugioh-decks.mjs <fichier à écrire>
   YGOPRODeck compte les decks classés dans les tournois TCG récents ; pour chaque archétype du haut du tableau, on prend de vraies listes, la mieux classée d’abord.
   Une page par seconde environ, une fois par semaine. Le nom des joueurs n’est pas gardé. tools/yugioh.mjs choisit la première liste entièrement permise. */
import fs from 'node:fs';
const S='https://ygoprodeck.com/',dodo=ms=>new Promise(z=>setTimeout(z,ms)),lit=async u=>{await dodo(900);const r=await fetch(S+u,{headers:{'user-agent':'yugioh-decks/1.0'}});if(!r.ok)throw new Error(r.status+' '+u);return r.text()};
const NB=14,A=JSON.parse(await lit('api/tournament/getTopArchetypes.php')).archetypes.slice(0,24),D=[];
for(let o=0;o<400;o+=20){let L;try{L=JSON.parse(await lit('api/decks/getDecks.php?_sft_category=Tournament%20Meta%20Decks&offset='+o))}catch(e){if(!D.length)throw e;break}if(!Array.isArray(L)||!L.length)break;D.push(...L)}
const mots=s=>String(s).toLowerCase().replace(/[^a-z0-9]+/g,' ').trim(),rang=p=>{const s=String(p||'').toLowerCase();if(/winner|1st/.test(s))return 1;const m=s.match(/\d+/);return m?+m[0]:999};
/* 3 : le nom exact (pluriel admis) ; 2 : il commence par lui ; 1 : il le contient */
const note=(d,w)=>{const t=' '+mots(d.deck_name).replace(new RegExp('\\b'+w+'s\\b'),w)+' ',k=' '+w+' ';return t===k?3:t.startsWith(k)?2:t.includes(k)?1:0};
const out=[],pris=new Set();for(const a of A){if(out.length>=NB)break;const n=[a.arch_1,a.arch_2,a.arch_3].filter(Boolean).join(' '),w=mots(n);
const C=D.filter(d=>!pris.has(d.pretty_url)&&/^Tournament Meta Decks$/.test(d.format)&&note(d,w)>0).sort((x,y)=>note(y,w)-note(x,w)||rang(x.tournamentPlacement)-rang(y.tournamentPlacement)||(y.tournamentPlayerCount||0)-(x.tournamentPlayerCount||0)).slice(0,3),L=[];
for(const d of C){try{const h=await lit('deck/'+encodeURIComponent(d.pretty_url)),j=k=>JSON.parse((h.match(new RegExp(k+"\\s*=\\s*'(\\[[^']*\\])'"))||[])[1]||'[]').map(Number),m=j('maindeckjs'),e=j('extradeckjs');if(m.length>=40){L.push({m,e,ev:String(d.tournamentName||'').slice(0,60),pl:String(d.tournamentPlacement||'').slice(0,20)});pris.add(d.pretty_url)}}catch(e){console.error(e.message)}}
if(L.length)out.push({n,q:+a.quantity,L});else console.log('pas de liste : '+n+' ('+a.quantity+')')}
if(out.length<5)throw new Error('trop peu de decks : '+out.length);
fs.writeFileSync(process.argv[2],JSON.stringify(out));console.log(D.length+' decks lus ; '+out.map(x=>x.n+' '+x.q+' ('+x.L.map(l=>l.pl).join(', ')+')').join(' ; '));
