// الطبيعة : fait tabi3a/tabi3a.json à partir de tools/tabi3a/*.txt (écrits à la main) et de tools/tabi3a/liens.json (Wikipédia). Voir README.
//   node tools/tabi3a.mjs           vérifie la forme et écrit tabi3a/tabi3a.json
//   node tools/tabi3a.mjs --wiki    lit la page Wikipédia de chaque fiche nouvelle : statut UICN et liens ar/fr gardés, nombres du texte absents de la page signalés (à vérifier à la main)
//   node tools/tabi3a.mjs --statut  relit toutes les pages : montre les statuts qui ont changé (le texte « d » peut alors être à corriger)
// Forme d’un fichier : « @ clé|nom|symbole|mots de recherche » puis, par fiche :
//   = nom|page Wikipédia anglaise|mots de recherche
//   k statut à la main, sinon celui de Wikipédia (l n v e c w x i, f fossile, d domestique ; vide : aucun) · q « nom: valeur » séparés par ; · b l’idée en une phrase
//   s كيف يعيش (une ligne = un paragraphe) · m هل تعلم · d ce qui le menace · g في المغرب (il y vit, ou on l’y trouve) · x في المغرب (il en a disparu) · r في المغرب (disparu, puis ramené dans des réserves)
// Langue : arabe standard simple, sans mot savant non expliqué (demande d’Othman, 1/1/2027).
// L’identifiant vient de la page anglaise : ne pas le changer une fois en ligne (favoris et « قريتيها » s’en servent).
import fs from 'node:fs';import path from 'node:path';import {execFile} from 'node:child_process';
const R=path.resolve(path.dirname(new URL(import.meta.url).pathname),'..'),T=R+'/tools/tabi3a/',LF=T+'liens.json',W=fs.existsSync(LF)?JSON.parse(fs.readFileSync(LF)):{};
const nu=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase(),id=e=>nu(e).replace(/['’]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const esp=s=>s.replace(/« /g,'«\u00a0').replace(/ »/g,'\u00a0»').replace(/(\d) (?=\d)/g,'$1\u00a0');
const D=[],L=[],er=[];
for(const f of fs.readdirSync(T).filter(f=>f.endsWith('.txt')).sort()){let c,g;fs.readFileSync(T+f,'utf8').split('\n').forEach((l,n)=>{const ou=f+':'+(n+1)+' ';if(!l.trim())return;const k=l[0],r=l.slice(2).trim();if(l.length>1&&l[1]!==' '){er.push(ou+'forme');return}
if(k==='@'){const [a,b,i,x]=r.split('|');g=a;D.push([a,b,i,x])}
else if(k==='='){const [t,p,x]=r.split('|');if(!t||!p||x==null)er.push(ou+'titre');L.push(c={i:id(p),g,t,x,p})}
else if(k==='k')c.k=r;else if(k==='q'){c.q=r.split(';').map(x=>{const i=x.indexOf(':');if(i<1)er.push(ou+'fait sans « : »');return [x.slice(0,i).trim(),esp(x.slice(i+1).trim())]})}
else if('bsmdgxr'.includes(k)){if('gxr'.includes(k)&&c.g2)er.push(ou+'deux fois المغرب');if('gxr'.includes(k)){c.g2=1;c.mk=k;c.ma=esp(r)}else{if(c[k]&&k!=='s')er.push(ou+'deux fois '+k);c[k]=(c[k]?c[k]+'\n':'')+esp(r)}}else er.push(ou+'ligne inconnue')})}
const vu=new Set();for(const c of L){if(vu.has(c.i))er.push('deux fois '+c.i);vu.add(c.i);if(!c.b||!c.s||!c.q)er.push(c.i+' : الفكرة, شرح ou أرقام manque');delete c.g2;if(c.k===undefined&&c.g==='dn')c.k='f';if(c.k===undefined&&c.g==='bl')c.k='d'}
if(er.length){console.error(er.join('\n'));process.exit(1)}
const ST=[[/extinct in the wild/,'w'],[/critically/,'c'],[/extinct/,'x'],[/endangered/,'e'],[/vulnerable/,'v'],[/near threat/,'n'],[/least/,'l'],[/data def/,'i']],arg=process.argv[2];
if(arg==='--wiki'||arg==='--statut'){const N=L.filter(c=>arg==='--statut'||!W[c.p]),dec=s=>decodeURIComponent(s).replace(/_/g,' ');console.log(N.length+' pages à lire');let i=0;
const lit=p=>new Promise(ok=>execFile('curl',['-sL','--max-time','25','-w','\n%{http_code}','https://en.wikipedia.org/wiki/'+encodeURIComponent(p.replace(/ /g,'_'))],{maxBuffer:3e7},(e,o)=>ok(/\n200$/.test(o||'')?o:'')));
await Promise.all([0,1,2,3].map(async()=>{while(i<N.length){const c=N[i++];let h='';for(let k=0;k<4&&!h;k++){h=await lit(c.p);if(!h)await new Promise(r=>setTimeout(r,3000))}if(!h){console.log('PAGE  '+c.p);continue}
const x=nu(h.replace(/<(script|style)[\s\S]*?<\/\1>/g,'').replace(/<[^>]+>/g,' ').replace(/&#160;|&nbsp;/g,' ')).replace(/\s+/g,' '),l=k=>dec((h.match(new RegExp('href="https://'+k+'\\.wikipedia\\.org/wiki/([^"#?]+)"'))||[])[1]||''),m=(x.match(/conservation status ([a-z ,]{4,50})/)||[])[1]||'',s=(ST.find(a=>a[0].test(m))||[])[1]||'';
if(arg==='--statut'){if(W[c.p]&&W[c.p][2]!==s)console.log('STATUT '+c.t+' : '+W[c.p][2]+' → '+s)}
else{const y=x.replace(/(\d)[,  ](?=\d{3})/g,'$1'),pas=[];for(const t of [...c.q.map(q=>q.join(' ')),c.b,c.s,c.m||'',c.d||'',c.ma||''])for(const a of t.matchAll(/(\d+(?:\.\d+)?)( ألف| مليون| مليار)?/g)){const v=a[2]===' ألف'?[a[1]*1000+'']:a[2]?[a[1]+' (?:m|b)illion',a[1]+' (?:m|b)n']:[a[1]];if(!v.some(z=>new RegExp('(?<![\\d.])'+z.replace('.','\\.')+'(?!\\d)').test(y)))pas.push('…'+t.slice(Math.max(0,a.index-25),a.index+22).replace(/\n/g,' ')+'…')}
if(pas.length)console.log('NOMBRE '+c.p+'\n   '+pas.join('\n   '))}
W[c.p]=[l('ar'),l('fr'),s]}}));
const P=new Set(L.map(c=>c.p));fs.writeFileSync(LF,'{'+Object.keys(W).filter(p=>P.has(p)).sort().map(k=>JSON.stringify(k)+':'+JSON.stringify(W[k])).join(',\n')+'}\n')}
/* images : tools/sowar.json, écrit par tools/sowar.py */
const IMG=JSON.parse(fs.readFileSync(R+'/tools/sowar.json'));
const O={d:D,t:L.map(({p,...c})=>{const im=IMG['tabi3a/'+c.i];const w=W[p];if(!w){console.error('lancer --wiki : '+p);process.exitCode=1}const [a,f,s]=w||[];return {...c,...(im?{im}:{}),k:c.k===undefined?s||'':c.k,e:p.replace(/ \(.*\)$/,''),...(a?{a}:{p}),...(f?{f:f.replace(/ \(.*\)$/,'')}:{})}})};
/* une espèce menacée doit dire ce qui la menace */
for(const c of O.t)if(/[vecwx]/.test(c.k||'-')&&!c.d){console.error(c.i+' : menacée, sans « d »');process.exitCode=1}
fs.mkdirSync(R+'/tabi3a',{recursive:true});fs.writeFileSync(R+'/tabi3a/tabi3a.json',JSON.stringify(O)+'\n');
const n={};O.t.forEach(c=>n[c.k||'-']=(n[c.k||'-']||0)+1);console.log(L.length+' fiches, '+D.length+' groupes, '+O.t.filter(c=>c.ma).length+' liées au Maroc',n,Math.round(fs.statSync(R+'/tabi3a/tabi3a.json').size/1024)+' Ko');
