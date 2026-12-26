// Copie Alfred (le site) dans l’application. node android/preparer.mjs [--essai]
// --essai : ajoute essai.js (faux coffre, fausse IA) pour l’émulateur ; jamais dans la version donnée à Othman.
import fs from 'node:fs';import path from 'node:path';
const D=path.dirname(new URL(import.meta.url).pathname),R=path.resolve(D,'..'),S=path.join(D,'app/src/main/assets/alfred'),E=process.argv.includes('--essai');
fs.rmSync(S,{recursive:true,force:true});fs.mkdirSync(S,{recursive:true});
/* le reste (jeux/, lol/, albion/, coran/…) est lu sur le site quand il faut */
for(const f of fs.readdirSync(R))if(/\.(css|png|webmanifest)$/.test(f))fs.copyFileSync(path.join(R,f),path.join(S,f));
for(const d of ['js','visage','polices','academie','pdf','ramz','journal'])fs.cpSync(path.join(R,d),path.join(S,d),{recursive:true});
fs.copyFileSync(path.join(D,'pont.js'),path.join(S,'pont.js'));if(E)fs.copyFileSync(path.join(D,'essai/essai.js'),path.join(S,'essai.js'));
const h=fs.readFileSync(path.join(R,'index.html'),'utf8'),m='<script src="js/13-demarrage.js"></script>';if(!h.includes(m))throw new Error('index.html : js/13-demarrage.js introuvable');
fs.writeFileSync(path.join(S,'index.html'),h.replace(m,'<script src="pont.js"></script>\n'+(E?'<script src="essai.js"></script>\n':'')+m));
console.log('assets prêts'+(E?' (essai)':''));
