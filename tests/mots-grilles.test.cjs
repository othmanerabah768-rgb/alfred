// الكلمات المتقاطعة : contrôle complet des grilles livrées, sans écran.
const fs=require('node:fs'),path=require('node:path'),R=path.resolve(__dirname,'..'),assert=(c,m)=>{if(!c){console.log('FAIL',m);process.exitCode=1}else console.log('ok  ',m)};
(async()=>{const {lire,controle}=await import(require('node:url').pathToFileURL(R+'/tools/mots.mjs').href),O=JSON.parse(fs.readFileSync(R+'/mots/grilles.json','utf8')),L=lire(),r=controle(O,L);
assert(!r.e.length,'croisements, définitions, suites de cases, réponses cachées : '+(r.e.slice(0,5).join(' ; ')||'tout est juste'));
assert(O.length===180&&[...Array(10)].every((_,i)=>O.filter(g=>g.n===i+1).length===18),'180 grilles, 18 par niveau');
const m=O.flatMap(g=>g.m);assert(new Set(m.map(x=>x[0])).size===m.length&&new Set(m.map(x=>x[1])).size===m.length,m.length+' mots et définitions, aucun deux fois');
assert(O.every((g,i)=>g.w<=11&&g.h<=13&&(!i||g.n>=O[i-1].n)),'les grilles tiennent sur un téléphone, dans l’ordre des niveaux');
/* le contrôle voit bien une erreur */
const F=JSON.parse(JSON.stringify(O));F[3].m[0][2]++;F[4].m[0]=F[5].m[0];assert(controle(F,L).e.length>=2,'une grille abîmée est refusée');
const clav=new Set('ضصثقفغعهخحجشسيبلاتنمكطئءؤرةوزظدذأإآى');assert(m.every(x=>[...x[0]].every(c=>clav.has(c))),'chaque lettre est sur le clavier')})().catch(e=>{console.log('ERR',e);process.exit(1)});
