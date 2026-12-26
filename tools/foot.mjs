// Matchs des quatre championnats qu’Othman suit (demande du 26/12/2026) : horaires, résultats, et le classement à la fin de chaque journée.
// Écrit jarida/foot.json, lu par js/55-jarida.js. Source : api.football-data.org, offre gratuite (12 compétitions, 10 requêtes par minute, scores donnés en différé),
// mention obligatoire « Football data provided by the Football-Data.org API ». La clé vit dans le secret FOOTBALL_DATA_KEY du dépôt, jamais dans le code ; sans clé, ce script ne fait rien.
import fs from 'node:fs';import path from 'node:path';import {fileURLToPath,pathToFileURL} from 'node:url';
const R=path.join(path.dirname(fileURLToPath(import.meta.url)),'..'),J=864e5;
export const LIGUES=['PL','PD','SA','BL1'];
/* nom arabe des clubs : le premier motif trouvé dans le nom donné par la source ; un club absent d’ici garde son nom latin */
const NOMS=[['arsenal','أرسنال'],['aston villa','أستون فيلا'],['bournemouth','بورنموث'],['brentford','برينتفورد'],['brighton','برايتون'],['burnley','بيرنلي'],['chelsea','تشيلسي'],['coventry','كوفنتري'],['crystal palace','كريستال بالاس'],['everton','إيفرتون'],['fulham','فولهام'],['hull','هال سيتي'],['ipswich','إيبسويتش'],['leeds','ليدز'],['leicester','ليستر'],['liverpool','ليفربول'],['manchester city','مانشستر سيتي'],['manchester united','مانشستر يونايتد'],['newcastle','نيوكاسل'],['nottingham','نوتنغهام فورست'],['sunderland','سندرلاند'],['tottenham','توتنهام'],['west ham','وست هام'],['wolverhampton','وولفرهامبتون'],
['espanyol','إسبانيول'],['barcelona','برشلونة'],['real madrid','ريال مدريد'],['atletico de madrid','أتلتيكو مدريد'],['athletic','أتلتيك بلباو'],['alaves','ألافيس'],['betis','بيتيس'],['celta','سيلتا فيغو'],['coruna','ديبورتيفو لاكورونيا'],['elche','إلتشي'],['getafe','خيتافي'],['girona','جيرونا'],['levante','ليفانتي'],['malaga','ملقة'],['mallorca','مايوركا'],['osasuna','أوساسونا'],['oviedo','أوفييدو'],['racing','راسينغ سانتاندير'],['rayo','رايو فايكانو'],['real sociedad','ريال سوسيداد'],['sevilla','إشبيلية'],['valencia','فالنسيا'],['villarreal','فياريال'],
['atalanta','أتالانتا'],['bologna','بولونيا'],['cagliari','كالياري'],['como','كومو'],['fiorentina','فيورنتينا'],['frosinone','فروزينوني'],['genoa','جنوى'],['internazionale','إنتر ميلان'],['juventus','يوفنتوس'],['lazio','لاتسيو'],['lecce','ليتشي'],['milan','ميلان'],['monza','مونزا'],['napoli','نابولي'],['parma','بارما'],['roma','روما'],['sassuolo','ساسولو'],['torino','تورينو'],['udinese','أودينيزي'],['venezia','فينيزيا'],['verona','هيلاس فيرونا'],
['bayern','بايرن ميونخ'],['dortmund','بوروسيا دورتموند'],['leverkusen','باير ليفركوزن'],['leipzig','لايبزيغ'],['frankfurt','آينتراخت فرانكفورت'],['stuttgart','شتوتغارت'],['freiburg','فرايبورغ'],['monchengladbach','مونشنغلادباخ'],['wolfsburg','فولفسبورغ'],['bremen','فيردر بريمن'],['augsburg','أوغسبورغ'],['mainz','ماينز'],['hoffenheim','هوفنهايم'],['union berlin','يونيون برلين'],['koln','كولن'],['hamburger','هامبورغ'],['schalke','شالكه'],['paderborn','بادربورن'],['elversberg','إلفيرسبيرغ'],['heidenheim','هايدنهايم'],['pauli','سانت باولي']];
const plat=s=>String(s||'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
export const nom=e=>(NOMS.find(([m])=>plat(e.name).includes(m))||[])[1]||String(e.shortName||e.name||'').slice(0,24);
/* les clubs suivis par Othman, écrits comme dans NOMS ; liste vide : tous */
export const SUIVIS=[];
export const suivi=n=>!SUIVIS.length||SUIVIS.includes(n);
const FINI=['FINISHED','AWARDED'],HORS=['POSTPONED','CANCELLED','SUSPENDED'];
/* M : { ligue: matchs de la saison }. Garde les matchs des clubs suivis, de l’avant-veille à huit jours */
export const matchs=(M,now)=>LIGUES.flatMap(c=>(M[c]||[]).map(m=>({m,c,q:Date.parse(m.utcDate)}))).filter(({q})=>q>now-2*J&&q<now+8*J).map(({m,c,q})=>{const f=(m.score||{}).fullTime||{},ok=FINI.includes(m.status)&&Number.isInteger(f.home)&&Number.isInteger(f.away);
return {c,j:m.matchday|0,q:new Date(q).toISOString().slice(0,16)+'Z',h:nom(m.homeTeam||{}),a:nom(m.awayTeam||{}),...(ok?{s:[f.home,f.away]}:{}),...(HORS.includes(m.status)?{x:1}:m.status==='SCHEDULED'?{o:1}:{})}}).filter(m=>suivi(m.h)||suivi(m.a)).sort((a,b)=>a.q<b.q?-1:a.q>b.q?1:LIGUES.indexOf(a.c)-LIGUES.indexOf(b.c));
/* la journée qui vient de finir (dernier match il y a moins de deux jours), sinon null ; un match reporté n’empêche pas le classement, un match en retard joué seul ne le ramène pas */
export function journee(L,now){const P={};for(const m of L||[])(P[m.matchday]=P[m.matchday]||[]).push(m);let r=null;for(const k in P){const F=P[k].filter(m=>FINI.includes(m.status));if(!F.length||P[k].some(m=>!FINI.includes(m.status)&&!HORS.includes(m.status)))continue;
const q=F.map(m=>Date.parse(m.utcDate)),fin=Math.max(...q);if(now-fin>2*J||q.filter(x=>fin-x<5*J).length<P[k].length/2)continue;if(!r||fin>r.fin)r={j:+k,fin}}return r}
export const table=S=>{const t=((S.standings||[]).find(x=>x.type==='TOTAL')||{}).table||[];return t.map(r=>[nom(r.team||{}),r.playedGames|0,r.goalDifference|0,r.points|0])};
async function main(){const cle=process.env.FOOT_KEY;if(!cle)return console.log('pas de clé FOOTBALL_DATA_KEY : pas de matchs');
const now=Date.now(),F=path.join(R,'jarida/foot.json'),lit=async u=>{const r=await fetch('https://api.football-data.org/v4/competitions/'+u,{headers:{'X-Auth-Token':cle},signal:AbortSignal.timeout(25000)});if(!r.ok)throw 'HTTP '+r.status+' '+u;return r.json()};
/* au plus huit requêtes par passage. Une panne garde le fichier d’avant : un simple avertissement, une erreur enverrait un courriel chaque heure */
try{const M={},t=[];for(const c of LIGUES){M[c]=(await lit(c+'/matches')).matches||[];if(!M[c].length)throw 'aucun match '+c}
for(const c of LIGUES){const d=journee(M[c],now);if(!d)continue;const L=table(await lit(c+'/standings'));if(L.length)t.push({c,j:d.j,q:new Date(d.fin).toISOString().slice(0,16)+'Z',l:L})}
const T=JSON.stringify({v:1,m:matchs(M,now),t})+'\n';let v='';try{v=fs.readFileSync(F,'utf8')}catch(_){}
if(v!==T){fs.mkdirSync(path.dirname(F),{recursive:true});fs.writeFileSync(F,T)}console.log(LIGUES.map(c=>c+' '+M[c].length).join(', ')+' ; classements : '+(t.map(x=>x.c).join()||'aucun'))}
catch(e){console.log('::warning::matchs non lus : '+(e.message||e))}}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)main();
