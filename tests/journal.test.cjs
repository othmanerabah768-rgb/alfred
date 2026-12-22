// Journal : anciennes pages intactes, écriture enregistrée seule, humeurs, choix du dessin, feuilles de taille fixe, table, pages manquées, suppression.
const {chromium,assert,phone,A,wait,shot}=require('./outils.cjs');
(async()=>{const br=await chromium.launch();
for(const w of [320,390]){const p=await phone(br,{sess:false,motion:w===390,vp:{width:w,height:760}});await p.goto(A);await p.waitForSelector('.algb .pvb.g');
await p.evaluate(async()=>{await pvCreate('code-carnet-1',true);const t=today();PV.d.jr=[{d:addD(t,-40),m:'😡',t:'page du mois dernier'},{d:addD(t,-2),m:'😐',t:'لعبت ماتش ديال الكورة 🎉\n\n🌙 شنو فرحك؟\nالأتاي'},{d:addD(t,-1),m:'😄',t:''}];alEnter(document.getElementById('pv'));PV.go('j')});await wait(700);
const J=()=>p.evaluate(()=>JSON.parse(JSON.stringify(PV.d.jr))),deb=()=>p.evaluate(()=>{const b=document.querySelector('.pvc');return b.scrollWidth-b.clientWidth}),av=J0=>J0.length;
const j0=await J();assert(av(j0)===3&&await p.textContent('.jrh small')==='Aujourd’hui',w+' : ouvre la page du jour sans rien créer');
await p.fill('.jrta','x');await p.fill('.jrta','');assert((await J()).length===3,'page vidée : pas de page fantôme');
await p.click('.jrhu [data-m="😞"]');await p.fill('.jrta','اليوم مشيت للبحر');let e=(await J()).slice(-1)[0];assert(e.t==='اليوم مشيت للبحر'&&e.m==='😞','texte et humeur enregistrés sans bouton');
await wait(1400);assert(await p.getAttribute('.jrsk','data-k')==='bhar','le croquis suit les mots');assert(await deb()<=0,'pas de débordement');await shot(p,'journal-'+w);
await p.fill('.jrta','');assert((await J()).length===4,'humeur choisie : la page reste');await p.fill('.jrta','نهار زوين');
await p.click('.jrto >> text=Dessins');assert(await p.getAttribute('.jrch .jrhu [aria-pressed=true]','data-m')==='😞','planche ouverte à l’humeur du jour');await shot(p,'journal-choix-'+w);
await p.click('.jrch [data-m="😡"]');await p.click('.jrch [data-k=volcan]');e=(await J()).slice(-1)[0];assert(e.c==='volcan'&&e.t==='نهار زوين'&&await p.getAttribute('.jrsk','data-k')==='volcan','dessin choisi gardé avec la page');
await p.click('.jrsk');await p.click('text=Sans dessin');assert(await p.locator('.jrsk').count()===0,'sans dessin');await p.click('.jrto >> text=Dessins');await p.click('text=Automatique');assert(!(await J()).slice(-1)[0].c&&await p.locator('.jrsk').count()===1,'automatique');
await p.evaluate(()=>{PV.d.jr.slice(-1)[0].s=['1.8 20 30 40 12 60 20'];PV.rr()});assert(await p.getAttribute('.jrsk','data-k')==='main','un ancien dessin au doigt reste visible');
await p.click('[aria-label="Page précédente"]');await wait(700);await p.click('[aria-label="Page précédente"]');await wait(700);
assert(await p.locator('.jrta').count()===0&&await p.locator('.jrtx .em').count()===0&&await p.textContent('.jrq')==='شنو فرحك؟','ancienne page : lecture seule, texte intact');assert(await p.getAttribute('.jrsk','data-k')==='balle','croquis du ballon');assert(await p.locator('.jrpg').count()===1,'une seule feuille après avoir tourné');
await p.click('text=Corriger');await p.fill('.jrta','corrigé');assert((await J())[1].t==='corrigé','ancienne page corrigée');
await p.click('.jrto >> text=Table');await wait(700);assert(await p.locator('.jrcal .pl').count()>=1&&await deb()<=0,'table du mois');await shot(p,'journal-table-'+w);
await p.click('[aria-label="Mois précédent"]');await wait(700);await p.click('[aria-label="Mois précédent"]');await wait(700);
await p.click('.jrcal button:not(.pl) >> nth=2');await wait(700);const n=(await J()).length;await p.fill('.jrta','oubliée');assert((await J()).length===n+1,'une page pour un jour manqué');
await p.evaluate(()=>{alBack()});assert(await p.textContent('.jrh small')==='Aujourd’hui','retour : page du jour');
await p.click('[aria-label="Page précédente"]');await wait(700);await p.click('[aria-label="Arracher la page"]');await p.click('.pvs .pvb.r');await wait(700);assert((await J()).length===n&&!(await J()).some(x=>x.m==='😄'),'page arrachée après confirmation');
// texte long : feuilles de taille fixe, rien de perdu, rien de coupé
const long=Array.from({length:40},(_,i)=>i%5===4?'اليوم '+i+' كان نهار طويل بزاف، مشينا للسوق ورجعنا فالعشية 🎉.':'Phrase '+i+' yjbni nktb bzaf w nkml f sfha jdida'+(i%7===3?'\n\n':'.')).join(' ')+'\nfin';
await p.evaluate(()=>PV.go('h'));await p.evaluate(()=>PV.go('j'));await wait(500);await p.fill('.jrta','');
const mots=long.match(/\s*\S+/g);for(let i=0;i<mots.length;i+=6){const bout=mots.slice(i,i+6).join('');await p.evaluate(x=>document.execCommand('insertText',false,x),bout)}await wait(700);
e=(await J()).find(x=>x.t.endsWith('fin'));assert(e&&e.t===long,'texte long tapé : gardé en entier, dans l’ordre');
const etat=()=>p.evaluate(()=>{const c=document.querySelector('.jrzo .jrta,.jrzo .jrtx:not(.jrmi)');return {v:c.value??null,cut:c.scrollHeight-c.clientHeight,l:document.querySelector('.jrsk')?0:c.scrollWidth-c.clientWidth,h:document.querySelector('.jrpg').offsetHeight,f:document.activeElement===c,no:document.querySelector('.jrno').textContent,sk:!!document.querySelector('.jrsk')}});
let s1=await etat();assert(s1.f&&+s1.no.match(/\d+/)[0]>2&&s1.v.endsWith('fin'),'la page a tourné toute seule, clavier gardé '+s1.no);
while(!(await p.isDisabled('[aria-label="Page suivante"]'))){await p.click('[aria-label="Page suivante"]');await wait(620)}
const n1=+s1.no.match(/\/ (\d+)/)[1],F=[];for(let i=0;i<n1;i++){const q=await etat();F.unshift(q);if(i===0)await shot(p,'journal-long-fin-'+w);if(i===n1-1)await shot(p,'journal-long-'+w);if(i<n1-1){await p.click('[aria-label="Page précédente"]');await wait(620)}}
assert(n1>2&&F.map(q=>q.v).join('').replace(/\s/g,'')===long.replace(/\s/g,''),n1+' feuilles : bout à bout = le texte');assert(F.every(q=>q.cut<=1&&q.h===F[0].h),'même taille, aucune ligne coupée '+F.map(q=>q.cut+'/'+q.h));assert(F.every((q,i)=>q.sk===(i===n1-1)),'croquis sur la dernière feuille');
// clavier du téléphone : les mots arrivent en composition, la page tourne sans les répéter ni les perdre
if(w===390){const c=await p.context().newCDPSession(p);await p.evaluate(()=>{const e=PV.d.jr.find(x=>x.d===today());e.t='';PV.jn=null;PV.rr();document.querySelector('.jrta').focus()});let W='';for(let i=0;i<90;i++){const m='kelma'+i;for(const n of [3,m.length])await c.send('Input.imeSetComposition',{text:m.slice(0,n),selectionStart:n,selectionEnd:n});await c.send('Input.insertText',{text:m});await c.send('Input.insertText',{text:' '});W+=m+' '}await wait(700);
assert((await J()).some(x=>x.t===W.trim())&&/^— [2-9] \//.test((await etat()).no)&&(await etat()).f,'clavier Android : mots intacts en changeant de page');await p.evaluate(t=>{PV.d.jr.find(x=>x.d===today()).t=t;PV.jn=0;PV.rr()},long)}
// écrire au milieu pousse la suite ; effacer au début revient
await p.evaluate(()=>{const c=document.querySelector('.jrta');c.focus();c.setSelectionRange(0,0);document.execCommand('insertText',false,'DEBUT ')});await wait(650);assert((await J()).some(x=>x.t==='DEBUT '+long)&&(await etat()).v.startsWith('DEBUT '),'ajout au début : la suite glisse, on reste sur la feuille');
await p.click('[aria-label="Page suivante"]');await wait(620);await p.evaluate(()=>{const c=document.querySelector('.jrta');c.focus();c.setSelectionRange(0,0)});await p.keyboard.press('Backspace');await wait(620);
assert(await p.evaluate(l=>PV.d.jr.some(x=>x.t.length===l),long.length+5)&&(await etat()).v.length>0&&(await etat()).cut<=1,JSON.stringify(await p.evaluate(l=>[PV.d.jr.map(x=>x.t.length),l],long.length))+' effacer au tout début d’une feuille enlève la lettre d’avant');
// lecture d’une ancienne page longue, puis correction
await p.evaluate(([d,t])=>{PV.d.jr.find(x=>x.d===addD(today(),-2)).t=t;PV.jd=addD(today(),-2);PV.jn=0;PV.rr()},['',long]);await wait(200);const n2=+(await etat()).no.match(/\/ (\d+)/)[1];let lu='',cut=0;for(let i=0;i<n2;i++){lu+=await p.textContent('.jrzo .jrtx:not(.jrmi)');cut=Math.max(cut,(await etat()).cut);if(i<n2-1){await p.click('[aria-label="Page suivante"]');await wait(620)}}
assert(lu.replace(/\s/g,'')===long.replace(/\s/g,'')&&cut<=1,'lecture : '+n2+' feuilles, texte complet '+cut);assert(!(await p.isDisabled('[aria-label="Page suivante"]')),'après la dernière feuille : le jour suivant');
await p.setViewportSize({width:w,height:420});await wait(150);assert(await p.locator('.pvn').isHidden()&&(await etat()).h===F[0].h,'clavier ouvert : même feuille, barre cachée');await p.setViewportSize({width:w,height:760});await wait(150);
assert(await p.evaluate(()=>Object.values(JR_ART).every(f=>!new DOMParser().parseFromString(jrSvg('0 0 9 9',f(),'x').replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" '),'image/svg+xml').querySelector('parsererror'))&&JR_MOTS.every(m=>JR_ART[m[0]])&&pvMoods.every(m=>JR_PAR[m].length>=7)&&Object.keys(JR_ART).every(k=>Object.values(JR_PAR).flat().filter(x=>x===k).length===1)&&jrTrait('2 <x> 1')===''),'croquis valides, traits douteux ignorés');
assert(!p.errs.length,'aucune erreur '+p.errs)}
await br.close()})().catch(e=>{console.log('FAIL',e);process.exit(1)});
