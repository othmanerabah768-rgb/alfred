// Bibliothèque retirée (v2.4) : ses restes partent, mais jamais une copie de fichier sans demander.
const {chromium,assert,phone,A,wait}=require('./outils.cjs');
(async()=>{const br=await chromium.launch(),p=await phone(br,{sess:false});await p.goto(A);await p.waitForSelector('.algb .pvb.g');
const n=()=>p.evaluate(async()=>{let n=0;try{for await(const _ of(await(await navigator.storage.getDirectory()).getDirectoryHandle('bib')).keys())n++}catch(_){}return n}),bib=()=>p.evaluate(()=>!!PV.d.bib);
await p.evaluate(async()=>{await pvCreate('code-reste-1',true);PV.d.bib=[{id:'z',src:'d',path:'a.mp4',n:'a'}];await pvPut('x','bibth:z');alEnter($('#pv'))});await wait(400);
assert(!await bib()&&await p.evaluate(async()=>await pvGet('bibth:z'))===null&&await p.locator('.ald').count()===0,'sans copie : nettoyé sans rien demander');
await p.evaluate(async()=>{const d=await(await navigator.storage.getDirectory()).getDirectoryHandle('bib',{create:true}),w=await(await d.getFileHandle('q',{create:true})).createWritable();await w.write('contenu');await w.close();PV.d.bib=[{id:'q',k:'v',n:'Episode 1'}];alEnter($('#pv'))});
await p.waitForSelector('.ald');assert(await n()===1,'une copie : rien n’est effacé avant la réponse');
const [dl]=await Promise.all([p.waitForEvent('download'),p.click('.ald button:has-text("خرجهم")')]);assert(dl.suggestedFilename()==='Episode 1.mp4','fichier rendu avec son nom');
await p.waitForSelector('.ald:has-text("تأكد")');assert(await n()===1,'toujours là avant confirmation');await p.click('.ald button:has-text("مسح")');await wait(300);assert(await n()===0&&!await bib(),'copies effacées après confirmation');
await p.evaluate(()=>PV.go('p'));assert(!/المكتبة/.test(await p.textContent('.pvc')),'plus de tuile');assert(!p.errs.length,'aucune erreur');await br.close()})().catch(e=>{console.log('FAIL',e);process.exit(1)});
