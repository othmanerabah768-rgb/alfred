// اللغة السرية : activation, journal fermé (affichage, recherche, IA, copie), geste caché, application entière, leçons. Le vrai fichier est chiffré : ici, un faux (RAMZ_CODE = code réel pour essayer le vrai).
const fs=require('fs'),path=require('path'),C=require('crypto');const {chromium,assert,phone,A,wait,shot}=require('./outils.cjs');
const CODE=process.env.RAMZ_CODE||'TESTA-TESTB-TESTC-TESTD';
function faux(){const L=[...'abcdefghijklmnopqrstuvwxyz3790124568','n3','n7','n9','ط','ch','gh','kh','ou'],o={v:1,k:[['.','fin']],f:fs.readFileSync(path.join(__dirname,'../polices/texte-la.woff2')).toString('base64'),z:L.map((l,i)=>[l,'i'+l,String.fromCharCode(0xE001+i),l==='b'?'a':'']),m:{ia:'image a'},r:['règle'],l:[['un',['a','m'],'x'],['deux',['l','n'],'y'],['arabe',[],'z']],w:['mama ماما','mal مال','lma الماء','ana أنا','nmla نملة'].map(x=>x.split(' ')),s:['lyoum zwin'],ar:['دار','شمس','قلب','بحر','خبز']};
const k=C.createHash('sha256').update('alfred-ramz:'+CODE.replace(/-/g,'')).digest(),iv=C.randomBytes(12),c=C.createCipheriv('aes-256-gcm',k,iv);return Buffer.concat([iv,c.update(JSON.stringify(o)),c.final(),c.getAuthTag()])}
(async()=>{const br=await chromium.launch(),p=await phone(br,{sess:false,vp:{width:process.env.SHOT?390:320,height:760}});if(!process.env.RAMZ_CODE){const b=faux();await p.route('**/ramz/ramz.bin',r=>r.fulfill({status:200,body:b}))}
await p.goto(A);await p.waitForSelector('.algb .pvb.g');const T='Lyoum mchit m3a s7abi l lb7er. اليوم كان زوين';
await p.evaluate(async t=>{await pvCreate('code-ramz-1',true);PV.d.jr=[{d:addD(today(),-1),m:'🙂',t:'sirr dyali'},{d:today(),m:'🙂',t}];alEnter(document.getElementById('pv'))},T);
const deb=()=>p.evaluate(()=>{const b=document.querySelector('.pvc');return Math.max(b.scrollWidth-b.clientWidth,document.documentElement.scrollWidth-innerWidth)}),ff=s=>p.evaluate(s=>getComputedStyle(document.querySelector(s)).fontFamily,s),appui=async()=>{const b=await p.locator('.jrcl').boundingBox();await p.mouse.move(b.x+20,b.y+30);await p.mouse.down();await wait(850);await p.mouse.up()};
assert(await p.isHidden('.rzb')&&!await p.evaluate(()=>rzFerme()),'avant activation : rien ne change');
await p.evaluate(()=>PV.go('ac'));await p.waitForSelector('.rzca .pvb',{timeout:20000});await p.click('.rzca .pvb');await p.fill('#rzcode','MAUVA-ISCOD-EMAUV-AISCO');await p.click('.rzp .pvb');await p.waitForFunction(()=>document.querySelector('.rzp .pvm2').textContent);
assert(!await p.evaluate(()=>!!rzD()),'mauvais code : refusé, rien n’est gardé');
await p.fill('#rzcode',CODE.toLowerCase());await p.click('.rzp .pvb');await p.waitForSelector('.pvs.rzn input');const I=p.locator('.pvs.rzn:not(.acp) input');await I.nth(0).fill('lire-moi');await I.nth(1).fill('autre');await p.click('.pvs.rzn form .pvf .pvb');await wait(400);assert(await p.isVisible('.pvs.rzn .pvm2'),'deux mots de passe différents : refusés');
await I.nth(0).fill('lire-moi');await I.nth(1).fill('lire-moi');await p.click('form.pvsp .pvf .pvb');await p.waitForSelector('.rzsw');
assert(await p.evaluate(()=>rzFerme()&&!JSON.stringify(PV.d.rz).includes('lire-moi')),'journal fermé, mot de passe jamais écrit');await shot(p,'ramz-1-page');
/* leçon : tout juste, puis la suivante s’ouvre */
assert(await p.locator('.rzp .acli:disabled').count()>0,'les leçons s’ouvrent une par une');await p.locator('.rzp .acli').first().click();await shot(p,'ramz-2-lecon');await p.locator('.rzp > .pvb').last().click();
let i=0;for(;i<30&&await p.locator('.rzfin').count()===0;i++){if(i===1)await shot(p,'ramz-3-question');await p.locator('.rzc button[data-r="1"]').first().click();if(i===1)await shot(p,'ramz-4-juste');await p.locator('.rzp > .pvb').last().click()}
assert(await p.textContent('.rzfin')==='100%'&&await p.evaluate(()=>PV.d.rz.c[0]===100),'leçon réussie, résultat gardé ('+i+' questions)');
await p.locator('.rzp > .pvb').last().click();await p.waitForSelector('.rzsw');assert(!await p.locator('.rzp .acli').nth(1).isDisabled(),'la leçon suivante est ouverte');
assert(await p.evaluate(()=>RZ.o.s.every(x=>rzMot(x)===x)&&RZ.o.w.every(([w])=>rzMot(w)===w)&&RZ.o.l.every(([,k])=>[...k].every(l=>RZ.by[l]))),'mots et phrases donnés tels quels à la police, chaque leçon a ses signes');
await p.evaluate(()=>rzCle());await shot(p,'ramz-8-cle');assert(await p.locator('.rzsep .rzs').count()===await p.evaluate(()=>RZ.o.k.length),'la clé montre aussi les traits');
await p.evaluate(()=>rzPhrase());await p.fill('.rzp input','x');await p.click('.rzp form .pvb');assert(await p.locator('.rzr .ko').count()>0,'phrase : les mots ratés sont montrés');
await p.evaluate(()=>document.querySelectorAll('#pv .acp').forEach(w=>w.remove()));
/* journal */
await p.evaluate(()=>PV.go('j'));await wait(300);assert(/^"?Ramz/.test(await ff('.jrta'))&&await ff('.jrta')===await ff('.jrmi'),'journal en signes, miroir identique');await shot(p,'ramz-5-journal');
assert(await p.inputValue('.jrta')===T&&await p.evaluate(()=>PV.d.jr[1].t)===T,'le texte gardé reste normal');
assert(await p.evaluate(()=>!hlSrc().some(x=>x.go==='jr')&&/مقفولة/.test(JSON.stringify(agLire({quoi:'journal'},{})))),'fermé : ni la recherche ni l’IA ne le lisent');
assert(await p.evaluate(()=>!document.querySelector('.jrta').dispatchEvent(new ClipboardEvent('copy',{bubbles:true,cancelable:true}))),'fermé : la copie est refusée');
await p.click('.jrta');await p.keyboard.press('Control+End');await p.keyboard.type(' zid');await wait(200);assert((await p.evaluate(()=>PV.d.jr[1].t))===T+' zid','écrire en signes fonctionne');
await appui();await p.fill('form.pvsp input','faux');await p.click('form.pvsp .pvb');await p.waitForFunction(()=>document.querySelector('form.pvsp .pvm2').textContent);assert(await p.evaluate(()=>rzFerme()),'mauvais mot de passe : reste fermé');
await p.fill('form.pvsp input','lire-moi');await p.click('form.pvsp .pvb');await p.waitForSelector('form.pvsp',{state:'detached'});assert(/^"?Main/.test(await ff('.jrta'))&&!await p.evaluate(()=>rzFerme()),'geste caché + mot de passe : lecture normale');await shot(p,'ramz-6-journal-lu');
await appui();assert(/^"?Ramz/.test(await ff('.jrta')),'même geste : referme');
await p.evaluate(()=>{PV.rzl=1;PV.go('h');PV.go('j')});assert(await p.evaluate(()=>rzFerme()),'sortir du journal le referme');
/* application entière */
await p.click('.rzb');await wait(300);assert(await p.evaluate(()=>document.documentElement.classList.contains('rz'))&&await p.textContent('.rzb')==='عادي','un bouton change toute l’application, et dit comment revenir');
for(const s of ['h','m','p','r','s','c','ac','g','x','cd']){await p.evaluate(s=>PV.go(s),s);await wait(250);const d=await deb();assert(d<=0,'section '+s+' : rien ne déborde ('+d+')');if(s==='h')assert(await p.isVisible('.rzb b')&&await p.evaluate(()=>{const a=document.querySelector('.rzb').getBoundingClientRect(),r=document.createRange();return [...document.querySelectorAll('.alhero h1,.alhero .alhi *')].every(e=>{r.selectNodeContents(e);return [...r.getClientRects()].every(b=>b.right<=a.left||b.left>=a.right||b.bottom<=a.top||b.top>=a.bottom)})}),'accueil : le bouton de retour est visible et libre');if('hmp'.includes(s))await shot(p,'ramz-7-'+s)}
assert(/^"?RamzU/.test(await ff('.pvn button span'))&&!/Ramz/.test(await ff('.rzb b'))&&!/Ramz/.test(await ff('#toast')),'menus en signes, bouton de retour lisible');
await p.evaluate(()=>PV.go('q'));await wait(500);assert(await p.evaluate(()=>[...document.querySelectorAll('.pvc *')].every(e=>!/Ramz/.test(getComputedStyle(e).fontFamily))),'Coran, adhkar et hadiths jamais en signes');
await p.evaluate(()=>{PV.go('h');pvAsk('نمسحو؟',()=>{})});assert(await p.evaluate(()=>!/Ramz/.test(getComputedStyle(document.querySelector('.pvs.rzn .pvb.r')).fontFamily)),'confirmation d’effacement lisible');await p.evaluate(()=>document.querySelector('.pvs.rzn').remove());
await p.evaluate(()=>alLock());await wait(200);assert(!await p.evaluate(()=>document.documentElement.classList.contains('rz')),'écran du code lisible');
await p.fill('#pv.lk input','code-ramz-1');await p.click('#pv.lk form .pvb');await p.waitForFunction(()=>PV.d&&document.documentElement.classList.contains('rz'),null,{timeout:20000});assert(await p.evaluate(()=>rzFerme()),'réouverture : choix gardé, journal fermé');
await p.click('.rzb');assert(!await p.evaluate(()=>document.documentElement.classList.contains('rz')),'retour à l’écriture normale en un geste');
await p.evaluate(()=>PV.go('s'));await wait(200);assert(await p.locator('.pvcard',{hasText:'اللغة السرية'}).locator('button').count()===3,'réglages');
await p.evaluate(()=>rzChange(()=>{}));await p.fill('form.pvsp input','code-ramz-1');await p.click('form.pvsp .pvb');await p.waitForFunction(()=>document.querySelectorAll('form.pvsp input').length===2);assert(true,'mot de passe oublié : le code d’Alfred permet de le changer');
assert(!p.errs.length,'aucune erreur');await br.close()})().catch(e=>{console.log('ERR',e.message);process.exit(1)});
