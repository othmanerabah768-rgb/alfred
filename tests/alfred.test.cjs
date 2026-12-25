// Écrans, discussion avec actions, vie privée, verrou, bouton retour.
const {chromium,assert,S,EXT,phone,A,wait,shot,code}=require('./outils.cjs');
(async()=>{const br=await chromium.launch();let rep='';const p=await phone(br,{sess:false,ai:()=>rep});
await p.goto(A);await p.waitForSelector('.algb .pvb.g');await p.click('.algb .pvb.g');const F=await p.$$('.algb input');await F[0].fill('code-neuf-1');await F[1].fill('code-neuf-1');await p.click('.algb form .pvb');await p.waitForSelector('.pvn');
await p.evaluate(()=>{const D=PV.d,t=today();D.start=3000;D.tx=[{id:'a',t:'in',a:6200,c:'💼 Salaire',n:'',d:t},{id:'b',t:'out',a:777.77,c:'🏠 Logement',n:'SECRETLOYER',d:t}];D.rem=[{id:'r',n:'SECRETRAPPEL',d:t,h:'18:00',done:0}];D.jr=[{d:'2026-12-02',m:'🙂',t:'SECRETJOURNAL'}];D.gm={L:[{k:'elden ring',n:'Elden Ring',d:t}]};pvSv();PV.go('h')});await shot(p,'3-accueil');
const ask=async(q,a)=>{rep=a;await p.fill('.pvoc textarea',q);await p.click('.pvoin .pvb');await p.waitForFunction(()=>!document.querySelector('.pvoin .pvb').disabled)};
await p.click('.alnav');await p.waitForSelector('.pvoc');await shot(p,'4-discussion-vide');const td=await p.evaluate(()=>today()),tm=await p.evaluate(()=>addD(today(),1));
await ask('sajel srft 45 dh f l9ahwa w fekrni ghda nkhelles lma','وجدتهم ليك، غير أكد.\n[[do:{"t":"out","a":45,"c":"Alimentation","n":"قهوة","d":"'+td+'"}]]\n[[do:{"t":"rem","n":"نخلص الما","d":"'+tm+'","h":"18:00"}]]\n[[عقل: كيبغي القهوة]]');
assert((await p.$$('.alact')).length===2&&!/\[\[/.test(await p.textContent('.pvol2')),'deux actions proposées, aucune balise visible');
assert(await p.evaluate(()=>PV.d.tx.length===2&&PV.d.rem.length===1),'rien n’est écrit avant confirmation');await shot(p,'5-actions');
await p.click('.alact .alab .pvb');await p.click('.alact .alab .pvb');assert(await p.evaluate(()=>PV.d.tx[2].a===45&&PV.d.tx[2].c==='🛒 Alimentation'&&PV.d.rem[1].h==='18:00'&&PV.d.oz.mem[0].t==='كيبغي القهوة'),'dépense, rappel et souvenir enregistrés');
await ask('ch7al b9a 3ndi?','ها الحساب ديالك.\n[[show: money]]');assert(/الماكلة|السكن/.test(await p.textContent('.alsh')),'solde affiché par le téléphone');await shot(p,'6-solde');
await ask('سجل هادشي','جرب [[do:{"t":"out","a":-5}]] [[do:{"t":"rem","n":"x","d":"2026-02-31"}]] [[do:{cassé}]] [[do: {"t":"out"');assert((await p.$$('.alact:not(.alsh)')).length===2&&!/\[\[/.test(await p.textContent('.pvol2')),'actions invalides ignorées');
assert(EXT.length>=3&&!EXT.some(x=>/SECRETLOYER|SECRETRAPPEL|SECRETJOURNAL|777|6200/.test(x)),'aucun montant, rappel ni page de journal envoyé à l’IA');
await p.goBack();await wait(250);assert(!(await p.$('.pvoc'))&&await p.evaluate(()=>!!PV.d),'retour ferme la discussion');
for(const [k,n] of [['m','7-argent'],['j','8-journal'],['p','9-plus'],['r','10-rappels'],['c','11-coffre'],['x','12-echecs'],['g','13-jeux'],['s','14-reglages']]){await p.evaluate(k=>PV.go(k),k);await wait(k==='x'?1500:250);const w=await p.evaluate(()=>[document.querySelector('.pvc').scrollWidth,document.querySelector('.pvc').clientWidth]);assert(w[0]<=w[1]+1,n+' : pas de débordement '+w);assert(!/salle|غرفة|Ossy/i.test(await p.textContent('.pvc')),n+' : plus de texte de l’ancienne salle');await shot(p,n)}
await p.goBack();await wait(200);assert(await p.evaluate(()=>PV.tab)==='p','retour : réglages → Plus');await p.goBack();await wait(200);assert(await p.evaluate(()=>PV.tab)==='h','retour : Plus → accueil');
// verrou
const hide=h=>p.evaluate(h=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>h});document.dispatchEvent(new Event('visibilitychange'))},h);
await hide(true);assert(await p.evaluate(()=>document.getElementById('pv').classList.contains('cov')),'contenu flouté en arrière-plan');await hide(false);assert(await p.evaluate(()=>!!PV.d),'absence courte : reste ouvert');
await hide(true);await p.evaluate(()=>{PV.hidAt-=61000});await hide(false);await wait(400);assert(await p.evaluate(()=>!PV.d&&!!document.querySelector('#pv.lk')&&!/SECRET/.test(document.body.innerHTML)),'plus d’une minute : verrouillé, rien ne reste à l’écran');
await wait(300);await shot(p,'15-code');for(let i=0;i<5;i++)await code(p,'faux'+i);await p.fill('#pv.lk input','code-neuf-1');await p.click('#pv.lk form .pvb');await wait(300);assert(await p.evaluate(()=>!PV.d),'5 erreurs : attente imposée');
await p.evaluate(()=>pvFlSet({}));assert(await code(p,'code-neuf-1'),'le bon code rouvre');assert(await p.evaluate(()=>PV.d.tx.length===3),'données gardées');
// changement de code, sauvegarde/restauration du plan de notification
await p.evaluate(()=>alNewCode(['code-neuf-1','tout-neuf-22','tout-neuf-22']));await p.evaluate(()=>alLock());await wait(300);assert(await code(p,'tout-neuf-22'),'nouveau code accepté');
await p.evaluate(async()=>{PV.d.nt=1;await pvSave()});const pl=await p.evaluate(()=>pvGet('plan'));assert(pl.on&&pl.days[td]===1&&pl.days[tm]===1&&!/SECRET/.test(JSON.stringify(pl)),'plan du matin : des nombres seulement');
assert(!p.errs.length,'aucune erreur de page');
const m=await phone(br,{sess:false,vp:{width:320,height:640}});await m.goto(A);await m.waitForSelector('.algb .pvb.g');await m.evaluate(async()=>{await pvCreate('petit-1',true);PV.d.rem=[{id:'r',n:'تذكير طويل بزاف باش نشوفو واش كيخرج على الشاشة الصغيرة',d:today(),h:'10:00',done:0}];alEnter(document.getElementById('pv'))});await wait(300);assert(await m.evaluate(()=>document.documentElement.scrollWidth<=320&&document.querySelector('.pvc').scrollWidth<=320),'petit écran 320 px');await shot(m,'16-petit');
await br.close()})().catch(e=>{console.log('ERR',e);process.exit(1)});
