// Deux appareils sur le même coffre : une modification ou un effacement passe partout, rien n’est annulé, doublé ni perdu.
const {chromium,assert,phone,A,wait,code}=require('./outils.cjs');
const C='code-sync-1';
let b;(async()=>{const br=await chromium.launch(),a=await phone(br);await a.goto(A);await a.waitForSelector('.algb');
const st=p=>p.evaluate(()=>JSON.parse(JSON.stringify(PV.d))),dirty=p=>p.evaluate(async()=>{const y=await pvSyGet();return (y.lv||0)>(y.pv||0)}),envoi=(p,f)=>p.evaluate(async f=>{(0,eval)(f)();await pvSave();clearTimeout(PV.pt);await pvPush()},'('+f+')'),recoit=p=>p.evaluate(()=>pvPull(null)),
/* jusqu’à ce que les deux aient la même version, sans rien en attente */
calme=async()=>{for(let i=0;i<20;i++){const v=[];for(const p of [a,b])v.push(await p.evaluate(async()=>{clearTimeout(PV.pt);await pvPush();await pvPull(null);const y=await pvSyGet();return y.up+((y.lv||0)>(y.pv||0)?'!'+Math.random():'')}));if(v[0]===v[1])return}throw new Error('les deux appareils ne se mettent pas d’accord')};
await a.evaluate(async C=>{const t=today(),m=t.slice(0,7);await pvCreate(C,true);Object.assign(PV.d,{start:100,rem:['r1','r2','r3'].map(id=>({id,n:id,d:t,done:0})),debts:[{id:'d1',who:'X',a:300,paid:[],dir:'io',d:t}],fx:[{id:'f1',from:m,t:'out',a:2000,c:'🏠 Logement',n:'',day:1}],
/* le même loyer, compté deux fois par l’ancienne version */tx:['v2','v1'].map(id=>({id,t:'out',a:2000,c:'🏠 Logement',n:'',d:m+'-01',fx:'f1'}))});await pvSave();alEnter(document.getElementById('pv'));clearTimeout(PV.pt);await pvPush()},C);
const loyer=async p=>(await st(p)).tx.filter(x=>x.fx==='f1').length;await a.evaluate(()=>pvFxApply());assert(await loyer(a)===1,'loyer compté deux fois : réparé');await envoi(a,()=>{});
/* charge fixe : une seule fois, même si les deux appareils l’ajoutent chacun de son côté */
b=await phone(br);await b.goto(A);await code(b,C);await wait(300);
for(const p of [a,b])await p.evaluate(()=>{PV.d.fx.push({id:'f2',from:today().slice(0,7),t:'out',a:99,c:'📱 Téléphone & Internet',n:'net',day:1});pvFxApply()});
for(const p of [a,b])await envoi(p,()=>{});await calme();for(const p of [a,b])assert((await st(p)).tx.filter(x=>x.fx==='f2').length===1,'charge fixe ajoutée des deux côtés : une seule fois');
/* un appareil seulement ouvert ou verrouillé n’a rien à envoyer */
await b.evaluate(async()=>{await pvSave();clearTimeout(PV.pt)});assert(!(await dirty(b)),'enregistrer sans rien changer : rien à envoyer');
await envoi(a,()=>{PV.d.rem=PV.d.rem.filter(x=>x.id!=='r2');PV.d.rem[0].done=1;PV.d.start=777});await b.evaluate(()=>alLock());await code(b,C);await b.waitForFunction(()=>PV.d&&PV.d.start===777,null,{timeout:9000}).catch(()=>{});
let d=await st(b);assert(d.start===777&&d.rem.map(x=>x.id+x.done).join()==='r11,r30','verrouillé puis rouvert : les changements de l’autre appareil restent');
await calme();
/* les deux changent, chacun autre chose */
await envoi(a,()=>{PV.d.rem=PV.d.rem.filter(x=>x.id!=='r3');PV.d.debts[0].paid.push({a:50,d:today()})});
await envoi(b,()=>{PV.d.start=900;PV.d.debts[0].paid.push({a:20,d:today()});PV.d.debts[0].who='Y'});await calme();
for(const p of [a,b]){d=await st(p);assert(d.start===900&&d.rem.map(x=>x.id).join()==='r1'&&d.debts[0].who==='Y'&&d.debts[0].paid.map(x=>x.a).sort().join()==='20,50','changements des deux côtés réunis, effacement gardé')}
/* effacé d’un côté, modifié de l’autre : gardé */
await envoi(a,()=>{PV.d.rem=[]});await envoi(b,()=>{PV.d.rem[0].n='modifié'});assert((await st(b)).rem.map(x=>x.n).join()==='modifié','effacé ici, modifié là : gardé');await calme();
/* modifié juste pendant un envoi : toujours compté comme « à envoyer », jamais perdu */
const pe=await a.evaluate(async()=>{let n=0;for(let i=0;i<120;i++){const x=(await pvSyGet()).lv||0,q=pvDirty();for(let j=0;j<i%6;j++)await pvGet('sync');await Promise.all([q,pvSySet({at:i})]);clearTimeout(PV.pt);if((await pvSyGet()).lv!==x+1)n++}await pvPush();return n});assert(pe===0,'modifié pendant un envoi : jamais oublié ('+pe+')');await calme();
/* un formulaire ouvert pendant une réception écrit au bon endroit */
await envoi(a,()=>{PV.d.start=901});await b.evaluate(async()=>{pvTxForm('out',null,()=>{});await pvPull(null);const w=[...document.querySelectorAll('.pvs')].pop();w.querySelector('.almt').value='33';[...w.querySelectorAll('.pvb')].find(x=>x.textContent==='سجل').click();await pvSave()});
d=await st(b);assert(d.start===901&&d.tx.some(x=>x.a===33),'dépense tapée pendant une réception : gardée');
/* « حوايج بغيتي تشري » : ouvrable sans être passé par les objectifs, priorité telle que choisie */
for(const n of [1,2,3]){await b.evaluate(n=>{delete PV.d.wish;pvEnvForm(null,()=>{},50);const w=[...document.querySelectorAll('.pvs')].pop();w.querySelector('input').value='x';w.querySelectorAll('.pvch button')[n-1].click();w.querySelector('.pvf .pvb').click()},n);assert(((await st(b)).wish||[{}])[0].pri===n,'envie : priorité '+n)}
/* bilan et remarque de la semaine : la catégorie en darija */
const t=await b.evaluate(()=>{const o={},k=addD(today(),-6);PV.d.tx=[[-20,50],[-13,50],[-6,50],[0,300]].map(([j,m],i)=>({id:'z'+i,t:'out',a:m,c:'🎉 Loisirs',d:addD(today(),j),n:''}));PV.d.jr=[];PV.d.rem=[];return obSem(k).t});assert(/التسلية/.test(t),'remarque : pas de catégorie en français ('+t.slice(0,60)+')');
assert(!a.errs.length&&!b.errs.length,'aucune erreur');await br.close()})().catch(e=>{console.log('ERR',e.message);process.exit(1)});
