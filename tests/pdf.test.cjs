// PDF interrogé : texte par page, recherche, citations vérifiées, résumé par morceaux, pages photographiées, vie privée. Documents inventés, faits par Chromium.
const {chromium,assert,S,EXT,GRQ,phone,A,wait,shot,code}=require('./outils.cjs');
const FR='Le présent règlement décrit les règles applicables sur le site. Chaque responsable veille à leur respect et informe son équipe pendant la réunion mensuelle. ';
const page=(n,x)=>'<section><h2>Article '+n+'</h2><p>'+x+'</p>'+('<p>'+FR.repeat(6)+'</p>').repeat(3)+'</section>';
(async()=>{const br=await chromium.launch();let grq=()=>'{}',cloche=0;const p=await phone(br,{ai:()=>'مرحبا',groq:b=>grq(b)});
/* fabrique de PDF */
const mk=await(await br.newContext()).newPage();await mk.goto(A);const css='<style>@font-face{font-family:A;src:url('+A+'polices/texte-ar.woff2)}@page{size:A4;margin:18mm}section{break-after:page}section:last-child{break-after:auto}body{font:15px Liberation Sans,sans-serif}</style>';
const pdf=async(n,h)=>{await mk.setContent(css+h);await mk.evaluate(()=>document.fonts.ready.then(()=>Promise.all([...document.images].map(i=>i.decode()))));return {name:n,mimeType:'application/pdf',buffer:await mk.pdf({preferCSSPageSize:true})}};
const court=await pdf('Contrat test.pdf','<section><h1>Contrat de location</h1><p>Le loyer mensuel est fixé à 2 750 DH, payable avant le 5 de chaque mois.</p></section><section><h2>Résiliation</h2><p>Le locataire informe le bailleur deux mois avant son départ par lettre recommandée.</p></section><section dir="rtl" style="font-family:A"><p>يلتزم المكتري بصيانة المحل وإصلاح الأضرار البسيطة على نفقته الخاصة.</p></section>');
const X={9:'Le contrôle des extincteurs est réalisé tous les douze mois par un organisme agréé.',14:'Le port du casque est obligatoire dans la zone de stockage.'};
const long=await pdf('Reglement test.pdf',Array.from({length:16},(_,i)=>page(i+1,X[i+1]||'Dispositions générales numéro '+(i+1)+'.')).join(''));
await mk.setContent('<body style="margin:0;font:34px sans-serif"><div style="padding:60px">Facture 77 : total 480 DH</div>');const im=(await mk.screenshot({type:'jpeg'})).toString('base64');
const scan=await pdf('Scan test.pdf','<section><img style="width:100%" src="data:image/jpeg;base64,'+im+'"></section>');
await p.goto(A);await p.waitForSelector('.algb .pvb.g');await p.evaluate(()=>pvCreate('code-pdf-1',true));await p.evaluate(()=>{pvMain(document.getElementById('pv'));PV.go('c');PV.cv='pdf';PV.rr()});
const fini=()=>p.waitForFunction(()=>!PQ.job&&!document.querySelector('.pqw'),null,{timeout:30000}),dem=async q=>{await p.fill('.pqc textarea',q);await p.click('.pqc .pvoin .pvb');await fini()},txt=()=>p.innerText('.pqc .pvol2');
const [fc]=await Promise.all([p.waitForEvent('filechooser'),p.click('.pvc>.pvb')]);await fc.setFiles([court,long,scan]);await p.waitForFunction(()=>document.querySelectorAll('.cfl').length===3);if(process.env.SHOT)await wait(2600);
/* permission d’abord */
await p.click('.cfl:has-text("Contrat")');await p.click('.pvs .pvb:has-text("لخصو")');await p.waitForSelector('.agask');assert(!GRQ.length&&await p.isDisabled('.pqc .pvoin .pvb'),'rien n’est envoyé avant la permission');await shot(p,'1-permission');await p.click('.agask .pvb');
assert(await p.evaluate(async()=>{const R=await pqReprend(PV.d.docs[0].id,await pvDocKey());return R.p.length===3&&/2 750 DH/.test(R.p[0])&&/يلتزم المكتري بصيانة المحل/.test(R.p[2])}),'texte page par page, arabe compris');await wait(200);await shot(p,'2-debut');
/* résumé court */
grq=()=>JSON.stringify({suj:'عقد كراء ديال محل، فيه الثمن وشروط الخروج.',pts:[{t:'الكراء هو 2 750 DH فالشهر.',p:[1]},{t:'خاص تعلم مول المحل شهرين قبل ما تخرج.',p:[2]},{t:'صفحة ما كايناش',p:[88]}],att:[{t:'الخلاص قبل نهار 5 فكل شهر.',p:1}]});
await p.click('.pvb:has-text("لخص ليا الملف")');await fini();assert(GRQ.length===1&&(await p.$$('.pqr .pqs button')).length===3,'résumé : une page inexistante est retirée');await p.evaluate(()=>{document.querySelector('.pqc .pvol2').scrollTop=0});await wait(200);await shot(p,'3-khulasa');
/* réponse prouvée, page corrigée, réponse sans preuve */
grq=()=>JSON.stringify({ok:true,r:'خاصك تعلم مول المحل **شهرين** قبل، برسالة recommandée. [[do:{"t":"out"}]]',src:[{p:1,q:'informe le bailleur deux mois avant son départ'}]});
await dem('شحال خاصني نعلم مول المحل قبل ما نخرج؟');assert(/صفحة 2/.test(await p.locator('.pqc .pqs').last().innerText()),'page fausse corrigée par la citation');assert(!/\[\[/.test(await txt())&&(await p.evaluate(()=>(PV.d.tx||[]).length))===0,'aucune action possible depuis un PDF');await wait(200);await shot(p,'4-jawab');
await p.locator('.pqc .pqs button').last().click();await p.waitForFunction(()=>/الأصفر/.test(document.querySelector('.pvs:last-child').textContent),null,{timeout:15000});assert(await p.evaluate(()=>{const c=document.querySelector('.pqv canvas'),d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let n=0;for(let i=0;i<d.length;i+=4)if(d[i]>240&&d[i+1]>210&&d[i+2]<130)n++;return n>300}),'phrase surlignée dans la page');await shot(p,'5-safha');await p.evaluate(()=>alBack());assert(await p.$('.pqc'),'retour à la discussion du PDF');
grq=()=>JSON.stringify({ok:true,r:'العربون هو 9 000 DH.',src:[{p:1,q:'le dépôt de garantie est fixé à neuf mille dirhams'}]});await dem('شحال العربون؟');assert(/ما قدرتش نتأكد/.test(await txt()),'citation inventée : signalée');
await p.click('.pqc .pvoch .pvi');
/* long fichier : mots cherchés dans sa langue, seulement les pages utiles */
await p.evaluate(()=>pqEcran(PV.d.docs[1].id));await p.waitForSelector('.pqc .pvb:has-text("لخص ليا الملف")');let n0=GRQ.length;
grq=b=>/recherche par mots/.test(b.messages[0].content)?JSON.stringify({mots:['extincteurs','contrôle','organisme agréé'],tout:false}):JSON.stringify({ok:true,r:'كل 12 شهر، من عند organisme agréé.',src:[{p:9,q:X[9]}]});
await dem('فوقاش كيتراقبو الطفايات؟');const E=GRQ.slice(n0),u=E[1].messages[1].content;assert(E.length===2&&/PAGE 9 /.test(u)&&(u.match(/=== PAGE/g)||[]).length<12&&/صفحة 9/.test(await p.locator('.pqc .pqs').last().innerText()),'recherche : la bonne page est envoyée, pas tout le fichier');
n0=GRQ.length;grq=()=>JSON.stringify({ok:false,mots:[]});await dem('شنو كاين فالصفحة 14؟');assert(/PAGE 14 /.test(GRQ[n0].messages[1].content)&&/ما لقيتش/.test(await txt()),'page demandée ; réponse absente dite telle quelle');
/* résumé long : coupé en morceaux, repris là où il s’est arrêté */
let t0=0;grq=b=>{const P=[...b.messages[1].content.matchAll(/PAGE (\d+)/g)].map(m=>+m[1]);if(t0++===2)return 'pas du json';return JSON.stringify({suj:'القانون الداخلي',pts:[{t:'قاعدة ديال الصفحة '+P[0],p:[P[0]]}],att:[]})};
const nb=await p.evaluate(()=>pqMorceaux(PQ.vue&&{p:Array(16).fill('mot '.repeat(1200))}).length);assert(nb>3,'découpage');
await p.click('.pvb:has-text("لخص ليا الملف")');await wait(200);const conf=await p.$('.ald .pvb');if(conf)await conf.click();await fini();
assert(await p.evaluate(async()=>{const R=await pqReprend(PV.d.docs[1].id,await pvDocKey()),V=new Set(Object.values(R.s).flatMap(s=>{const L=[];for(let i=s.de;i<=s.a;i++)L.push(i);return L}));return !!R.sum&&V.size===16}),'résumé long : les 16 pages sont couvertes, un raté est refait');
/* quota : le modèle bloqué est sauté, puis on attend */
assert(await p.evaluate(async()=>{const old=iaUp,vus=[];iaUp=async(a,b,i)=>{const m=JSON.parse(i.body).model;vus.push(m);return vus.length<4?new Response(JSON.stringify({error:{message:'Rate limit, try again in 1s'}}),{status:429}):new Response(JSON.stringify({choices:[{message:{content:'{"a":1}'}}]}))};let dit=0;try{const j=await pqIA([],{mods:PQ_M,txt:'',say:s=>{if(/الكوطا/.test(s))dit++},bon:()=>true});return j.a===1&&new Set(vus.slice(0,3)).size===3&&dit>0}finally{iaUp=old;PQ.f={}}}),'quota de la minute : autre modèle, puis attente annoncée');
await p.click('.pqc .pvoch .pvi');
/* page photographiée */
await p.evaluate(()=>pqEcran(PV.d.docs[2].id));await p.waitForSelector('.pqc .pvb:has-text("قرا الصفحات")');n0=GRQ.length;await shot(p,'6-scan');grq=b=>Array.isArray(b.messages[0].content)?JSON.stringify({t:'Facture 77 : total 480 DH'}):JSON.stringify({ok:true,r:'المجموع 480 DH.',src:[{p:1,q:'Facture 77 : total 480 DH'}]});
await p.click('.pqc .pvb:has-text("قرا الصفحات")');await fini();assert(GRQ[n0].messages[0].content[1].image_url.url.startsWith('data:image/jpeg')&&/qwen/.test(GRQ[n0].model),'page photographiée recopiée par le modèle de vision');await dem('شحال المجموع؟');assert(/صفحة 1/.test(await p.locator('.pqc .pqs').last().innerText()),'puis interrogée');
await p.click('.pqc .pvoch .pvi');
/* verrou pendant la réponse : elle est gardée, rien en clair */
await p.evaluate(()=>pqEcran(PV.d.docs[0].id));await p.waitForSelector('.pqr');await p.evaluate(()=>{const o=iaUp;iaUp=async(...a)=>{await new Promise(z=>setTimeout(z,900));return o(...a)}});grq=()=>JSON.stringify({ok:true,r:'REPONSETARDIVE',src:[]});
await p.fill('.pqc textarea','سؤال');await p.click('.pqc .pvoin .pvb');await wait(150);await p.evaluate(()=>alLock());await p.waitForFunction(()=>!PQ.job,null,{timeout:9000});await wait(300);assert(!/REPONSE|loyer/.test(await p.evaluate(()=>document.body.innerHTML))&&await p.evaluate(()=>!PQ.doc&&!PQ.vue),'verrouillé : plus rien en mémoire ni à l’écran');
assert(!/loyer|REPONSE/.test(await p.evaluate(async()=>{const d=await pvIdb(),L=await new Promise(ok=>{const q=d.transaction('k').objectStore('k').getAll();q.onsuccess=()=>ok(q.result)});return L.map(r=>r&&r.ct?new TextDecoder('latin1').decode(r.ct):JSON.stringify(r)).join('')})),'texte et réponses chiffrés sur le téléphone');
await code(p,'code-pdf-1');await p.evaluate(()=>pqEcran(PV.d.docs[0].id));await p.waitForSelector('.pqr');assert(/REPONSETARDIVE/.test(await txt()),'réponse arrivée pendant le verrouillage : gardée');await p.click('.pqc .pvoch .pvi');
/* depuis la discussion */
await p.evaluate(()=>pvoChat());n0=GRQ.length;await p.fill('.pvoc textarea','لخص ليا واحد الـ PDF');await p.click('.pvoin .pvb');await p.waitForSelector('.pvoc .pqx .cfl');assert(GRQ.length===n0&&!EXT.length,'« لخص ليا PDF » : la liste, sans IA');await wait(200);await shot(p,'7-dardacha');await p.click('.pqj');await p.waitForSelector('.pvs .pqx');await p.evaluate(()=>alBack());
await p.click('.pvoc .pqx .cfl');await p.waitForSelector('.pqc');await p.evaluate(()=>{alBack();alBack()});assert(!EXT.length,'rien chez Gemini');
/* suppression */
const id=await p.evaluate(()=>PV.d.docs[0].id);await p.evaluate(()=>{PV.go('c');PV.cv='pdf';PV.rr()});await p.click('.cfl:has-text("Contrat")');await p.click('.pvs .pvb:has-text("مسح")');await p.locator('.pvs').last().locator('.pvb:has-text("Oui")').click();await p.waitForFunction(()=>document.querySelectorAll('.cfl').length===2);assert(await p.evaluate(async id=>!(await pvGet('pq:'+id)),id),'fichier supprimé : son texte aussi');
await p.setViewportSize({width:320,height:640});await p.evaluate(()=>pqEcran(PV.d.docs[0].id));await p.waitForSelector('.pqr');assert(await p.evaluate(()=>{const b=document.querySelector('.pqc .pvol2');return b.scrollWidth<=b.clientWidth}),'320 px : rien ne dépasse');await shot(p,'8-320');
assert(!p.errs.length,'aucune erreur de page');await br.close()})().catch(e=>{console.log('ERR',e);process.exit(1)});
