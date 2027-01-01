// Calcule la version du cache (sw.js) à partir du contenu des fichiers. --check : vérifie seulement.
import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';
const R=path.resolve(path.dirname(new URL(import.meta.url).pathname),'..'),sw=path.join(R,'sw.js'),s0=fs.readFileSync(sw,'utf8');
const F=JSON.parse(s0.match(/const F=(\[[^\]]*\])/)[1].replace(/'/g,'"')).filter(f=>f!=='./');
const page=fs.readFileSync(path.join(R,'index.html'),'utf8');
for(const m of page.matchAll(/(?:src|href)="([^"]+)"/g))if(!F.includes(m[1])){console.error('absent de sw.js : '+m[1]);process.exit(1)}
/* ouverture rapide : seuls ces fichiers sont lus avant l’écran du code ; toute section est une « suite » (js/13) */
const G=['01','02','03','04','09','11','12','13','15','27','29','31'];
for(const m of page.matchAll(/<script src="js\/(\d+)[^"]*"/g))if(!G.includes(m[1])){console.error('index.html : écrire <script type="suite" '+m[0].slice(8));process.exit(1)}
/* fichiers lus à la demande : leur empreinte est écrite dans js/34, js/46, js/67, js/99-mdreb, js/99-ilm, js/99-tarikh et js/99-tabi3a */
const A=path.join(R,'js/34-academie.js'),a=fs.readFileSync(A,'utf8'),b=a.replace(/const AC_SHA=\{[^}]*\}/,()=>'const AC_SHA={'+['outils.js','cours.js','jeu.js','ecrans.js'].map(f=>"'"+f+"':'"+crypto.createHash('sha256').update(fs.readFileSync(path.join(R,'academie',f))).digest('hex')+"'").join(',')+'}');
if(a!==b){if(process.argv[2]==='--check'){console.error('empreintes de academie/ pas à jour : lancer « node tools/version.mjs »');process.exit(1)}fs.writeFileSync(A,b)}
const D=path.join(R,'js/46-pdf.js'),d=fs.readFileSync(D,'utf8'),e=d.replace(/const PQ_SHA=\{[^}]*\}/,()=>'const PQ_SHA={'+['pdf.min.mjs','pdf.worker.min.mjs'].map(f=>"'"+f+"':'"+crypto.createHash('sha256').update(fs.readFileSync(path.join(R,'pdf',f))).digest('hex')+"'").join(',')+'}');
if(d!==e){if(process.argv[2]==='--check'){console.error('empreintes de pdf/ pas à jour : lancer « node tools/version.mjs »');process.exit(1)}fs.writeFileSync(D,e)}
const Y=path.join(R,'js/67-yugioh.js'),y=fs.readFileSync(Y,'utf8'),z=y.replace(/const YG_SHA=\{[^}]*\}/,()=>'const YG_SHA={'+['ocgcore.js','moteur.js','ocgcore.wasm'].map(f=>"'"+f+"':'"+crypto.createHash('sha256').update(fs.readFileSync(path.join(R,'yugioh',f))).digest('hex')+"'").join(',')+'}');
if(y!==z){if(process.argv[2]==='--check'){console.error('empreintes de yugioh/ pas à jour : lancer « node tools/version.mjs »');process.exit(1)}fs.writeFileSync(Y,z)}
const M=path.join(R,'js/99-mdreb.js'),n0=fs.readFileSync(M,'utf8'),n1=n0.replace(/const MD_SHA=\{[^}]*\}/,()=>"const MD_SHA={'donnees.json':'"+crypto.createHash('sha256').update(fs.readFileSync(path.join(R,'mdreb/donnees.json'))).digest('hex')+"'}");
if(n0!==n1){if(process.argv[2]==='--check'){console.error('empreinte de mdreb/ pas à jour : lancer « node tools/version.mjs »');process.exit(1)}fs.writeFileSync(M,n1)}
const I=path.join(R,'js/99-ilm.js'),i0=fs.readFileSync(I,'utf8'),i1=i0.replace(/const IM_SHA=\{[^}]*\}/,()=>"const IM_SHA={'ilm.json':'"+crypto.createHash('sha256').update(fs.readFileSync(path.join(R,'ilm/ilm.json'))).digest('hex')+"'}");
if(i0!==i1){if(process.argv[2]==='--check'){console.error('empreinte de ilm/ pas à jour : lancer « node tools/version.mjs »');process.exit(1)}fs.writeFileSync(I,i1)}
const X=path.join(R,'js/99-tarikh.js'),x0=fs.readFileSync(X,'utf8'),x1=x0.replace(/const TK_SHA=\{[^}]*\}/,()=>'const TK_SHA={'+['tarikh.json','carte.json'].map(f=>"'"+f+"':'"+crypto.createHash('sha256').update(fs.readFileSync(path.join(R,'tarikh',f))).digest('hex')+"'").join(',')+'}');
if(x0!==x1){if(process.argv[2]==='--check'){console.error('empreintes de tarikh/ pas à jour : lancer « node tools/version.mjs »');process.exit(1)}fs.writeFileSync(X,x1)}
const N=path.join(R,'js/99-tabi3a.js'),t0=fs.readFileSync(N,'utf8'),t1=t0.replace(/const TY_SHA=\{[^}]*\}/,()=>"const TY_SHA={'tabi3a.json':'"+crypto.createHash('sha256').update(fs.readFileSync(path.join(R,'tabi3a/tabi3a.json'))).digest('hex')+"'}");
if(t0!==t1){if(process.argv[2]==='--check'){console.error('empreinte de tabi3a/ pas à jour : lancer « node tools/version.mjs »');process.exit(1)}fs.writeFileSync(N,t1)}
/* après js/34, js/46, js/67, js/99-mdreb, js/99-ilm, js/99-tarikh et js/99-tabi3a, qui viennent peut-être d’être réécrits */
const s=s0.replace(/const H=\{[^}]*\}/,()=>'const H={'+F.map(f=>"'"+f+"':'"+crypto.createHash('sha256').update(fs.readFileSync(path.join(R,f))).digest('hex').slice(0,16)+"'").join(',')+'}');
const h=crypto.createHash('sha256');h.update(s.replace(/const V='[^']*'/,''));for(const f of F)h.update(f).update(fs.readFileSync(path.join(R,f)));
const v="const V='alfred-"+h.digest('hex').slice(0,10)+"'",t=s.replace(/const V='[^']*'/,()=>v);
if(process.argv[2]==='--check'){if(t!==s0){console.error('sw.js pas à jour : lancer « node tools/version.mjs »');process.exit(1)}console.log('version OK')}
else{fs.writeFileSync(sw,t);console.log(v)}
