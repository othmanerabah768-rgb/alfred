// العلم : fait ilm/ilm.json à partir de tools/ilm/*.txt (écrits à la main) et de tools/ilm/liens.json (Wikipédia). Voir README.
//   node tools/ilm.mjs           vérifie la forme et écrit ilm/ilm.json
//   node tools/ilm.mjs --wiki    lit la page Wikipédia de chaque fiche nouvelle : noms et date présents dans la page, liens ar/fr gardés
// Forme d’un fichier : « @ clé|nom|symbole|mots de recherche » puis, par fiche :
//   = statut|nom|nom anglais (page Wikipédia)|qui|année (~ approchée, - avant J.-C.)|mots de recherche
//   w autre page Wikipédia (facultatif) · b l’idée en une phrase · s شرح (une ligne = un paragraphe, deux d’habitude) · m مثال · d دليل · h حدود
// Langue : arabe standard simple, sans mot savant non expliqué (demande d’Othman, 1/1/2027).
// L’identifiant vient du nom anglais : ne pas le changer une fois en ligne (favoris et « قريتها » s’en servent).
import fs from 'node:fs';import path from 'node:path';import {execFile} from 'node:child_process';
const R=path.resolve(path.dirname(new URL(import.meta.url).pathname),'..'),T=R+'/tools/ilm/',LF=T+'liens.json',W=fs.existsSync(LF)?JSON.parse(fs.readFileSync(LF)):{};
const nu=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase(),id=e=>nu(e).replace(/['’]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const D=[],L=[],er=[];
for(const f of fs.readdirSync(T).filter(f=>f.endsWith('.txt')).sort()){let c,g;fs.readFileSync(T+f,'utf8').split('\n').forEach((l,n)=>{const ou=f+':'+(n+1)+' ';if(!l.trim())return;const k=l[0],r=l.slice(2).trim();if(l[1]!==' '){er.push(ou+'forme');return}
if(k==='@'){const [a,b,i,x]=r.split('|');g=a;D.push([a,b,i,x])}
else if(k==='='){const [s,t,e,w,y,x]=r.split('|');if(!/^[kqnjfx]$/.test(s)||!t||!e||x==null||!/^(~?-?\d+)?$/.test(y))er.push(ou+'titre');L.push(c={i:id(e),g,k:s,t,e,w,y,x,p:e})}
else if(k==='w')c.p=r;else if('bsmdh'.includes(k)){if(c[k]&&k!=='s')er.push(ou+'deux fois '+k);c[k]=(c[k]?c[k]+'\n':'')+r.replace(/« /g,'«\u00a0').replace(/ »/g,'\u00a0»').replace(/ـ (?=[A-Za-z])/g,'ـ\u00a0')/* rien ne se coupe après un guillemet ou « الـ » */}else er.push(ou+'ligne inconnue')})}
const vu=new Set();for(const c of L){if(vu.has(c.i))er.push('deux fois '+c.i);vu.add(c.i);if(!c.b||!c.s||!c.m)er.push(c.i+' : الفكرة, شرح ou مثال manque');if('jfx'.includes(c.k)&&!c.h)er.push(c.i+' : une idée discutée, non prouvée ou dépassée doit dire pourquoi (h)');if('kq'.includes(c.k)&&!c.d&&!c.h)er.push(c.i+' : دليل manque')}
if(er.length){console.error(er.join('\n'));process.exit(1)}
if(process.argv[2]==='--wiki'){const N=L.filter(c=>!W[c.p]),dec=s=>decodeURIComponent(s).replace(/_/g,' ');console.log(N.length+' pages à lire');let i=0;
const lit=p=>new Promise(ok=>execFile('curl',['-sL','--max-time','20','-w','\n%{http_code}','https://en.wikipedia.org/wiki/'+encodeURIComponent(p.replace(/ /g,'_'))],{maxBuffer:3e7},(e,o)=>ok(/\n200$/.test(o||'')?o:'')));
await Promise.all([0,1,2].map(async()=>{while(i<N.length){const c=N[i++];let h='';for(let k=0;k<4&&!h;k++){h=await lit(c.p);if(!h)await new Promise(r=>setTimeout(r,3000))}if(!h){console.log('PAGE  '+c.p);continue}
const x=nu(h.replace(/<(script|style)[\s\S]*?<\/\1>/g,'').replace(/<[^>]+>/g,' ')),l=k=>dec((h.match(new RegExp('href="https://'+k+'\\.wikipedia\\.org/wiki/([^"#?]+)"[^>]*(?:interlanguage|hreflang)'))||[])[1]||''),no=c.w.split(', ').filter(n=>!x.includes(nu(n.split(' ').pop())));
if(no.length)console.log('NOM   '+c.p+' : '+no);if(c.y&&!x.includes(c.y.replace(/\D/g,'')))console.log('ANNÉE '+c.p+' : '+c.y);W[c.p]=[l('ar'),l('fr')]}}));
fs.writeFileSync(LF,'{'+Object.keys(W).sort().map(k=>JSON.stringify(k)+':'+JSON.stringify(W[k])).join(',\n')+'}\n')}
/* images : tools/sowar.json, écrit par tools/sowar.py */
const IMG=JSON.parse(fs.readFileSync(R+'/tools/sowar.json'));
const O={d:D,t:L.map(({p,...c})=>{const im=IMG['ilm/'+c.i];const w=W[p];if(!w){console.error('lancer --wiki : '+p);process.exitCode=1}const [a,f]=w||[];return {...c,...(im?{im}:{}),...(a?{a}:{p}),...(f&&p===c.e?{f:f.replace(/ \(.*\)$/,'')}:{})}})};
fs.mkdirSync(R+'/ilm',{recursive:true});fs.writeFileSync(R+'/ilm/ilm.json',JSON.stringify(O)+'\n');
const n={};L.forEach(c=>n[c.k]=(n[c.k]||0)+1);console.log(L.length+' fiches, '+D.length+' domaines',n,Math.round(fs.statSync(R+'/ilm/ilm.json').size/1024)+' Ko');
