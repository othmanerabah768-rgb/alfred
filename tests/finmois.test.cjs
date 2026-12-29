// Fin du mois : calcul, fourchette, gros achat à part, salaire absent, trop peu de données, dernier jour, solde négatif.
const {chromium,assert,phone,A,wait,shot}=require('./outils.cjs');
(async()=>{const br=await chromium.launch(),p=await phone(br,{sess:false});
await p.context().route(/manifest\.webmanifest\?h=/,r=>r.abort());await p.clock.install({time:new Date('2026-12-20T12:00:00')});await p.clock.resume();const at=t=>p.clock.setFixedTime(new Date(t));
await p.goto(A);await p.waitForSelector('.algb .pvb.g');await p.evaluate(async()=>{await pvCreate('code-fin-1',true);alEnter(document.getElementById('pv'))});await wait(200);
const met=o=>p.evaluate(o=>{while(document.querySelector('.pvs'))document.querySelector('.pvs').remove();Object.assign(PV.d,{start:0,tx:[],fx:[]},o);PV.bm='';PV.sub='ap';PV.go('m');const R=fmCalc();return Object.assign(R,{carte:(document.querySelector('.fmc')||{}).textContent||''})},o);
const J=(a,b,v)=>{const L=[];for(let d=a;d<=b;d++)L.push({id:'j'+d,t:'out',a:v,c:'🛒 Alimentation',n:'',d:'2026-12-'+String(d).padStart(2,'0')});return L};
let r=await met({});assert(!r.carte,'rien de noté : pas de carte');
r=await met({start:500,tx:J(18,20,50)});assert(!r.ok&&/سيمانة/.test(r.carte)&&!/≈/.test(r.carte),'trois jours : aucun chiffre');
// 1→20 déc : 100 par jour ; loyer (28) et salaire fixe (25) à venir ; internet (5) déjà passé
const fx=[{id:'k',t:'out',a:2500,c:'🏠 Logement',n:'الكرا',day:28,from:'2026-12'},{id:'s',t:'in',a:6000,c:'💼 Salaire',n:'',day:25,from:'2026-12'},{id:'n',t:'out',a:300,c:'🧾 Factures',n:'الأنترنيت',day:5,from:'2026-12'}];
r=await met({start:5000,tx:J(1,20,100),fx});
assert(r.bal===2700&&r.fout===2500&&r.fin1===6000&&r.left===11&&r.moy===100,'solde, fixes à venir (pas internet), 11 jours, 100 par jour');assert(r.e===5100&&r.bas===r.haut&&/إيقاع/.test(r.carte),'5100 à la fin ; dépenses toutes pareilles : pas de fourchette');assert(!r.sal,'salaire fixe à venir : compté');
await p.click('.fmc button');const t=await p.textContent('.fmd');assert(/الكرا \(نهار 28\)/.test(t)&&!/الأنترنيت/.test(t)&&/أيام باقية|يوم باقي/.test(t),'détail du calcul');
// un téléphone acheté une fois ne compte pas dans le rythme ; des courses de 600 qui reviennent, si
r=await met({start:9000,tx:[...J(1,20,100),{id:'t',t:'out',a:3000,c:'🎉 Loisirs',n:'تيليفون',d:'2026-12-10'}]});assert(r.gros.length===1&&r.moy===100&&r.bal===4000&&r.e===2900,'gros achat : retiré du solde, pas du rythme');
r=await met({start:9000,tx:[...J(1,20,10),...[2,9,16].map(d=>({id:'c'+d,t:'out',a:600,c:'🛒 Alimentation',n:'',d:'2026-12-'+String(d).padStart(2,'0')}))]});assert(!r.gros.length&&r.moy===100&&r.bas<r.e&&r.haut>r.e&&/بين/.test(r.carte),'courses répétées : comptées, avec une fourchette');
// salaire du mois pas encore noté ; opération future hors du mois ; mois d’avant dans les 30 jours
r=await met({start:1000,tx:[{id:'s',t:'in',a:5000,c:'💼 Salaire',n:'',d:'2026-11-28'},...J(1,20,200),{id:'f',t:'out',a:900,c:'💼 Autre',n:'',d:'2027-01-03'}]});assert(r.sal&&r.bal===2000,'salaire absent signalé, janvier pas compté');
assert(r.e<0||r.e===2000-r.moy*11,'calcul');r=await met({start:4100,tx:[{id:'s',t:'in',a:1,c:'💼 Salaire',n:'',d:'2026-11-28'},...J(1,20,200)]});assert(r.e<0,'fin négative');await p.click('.fmc button');assert(/ما تفوتش/.test(await p.textContent('.pvs'))&&/الخلصة/.test(await p.textContent('.pvs'))&&await p.locator('.fmc .pvc_out').count()===1,'alerte : dépense à ne pas dépasser, salaire non compté');
// l’agent reçoit la même estimation
assert(await p.evaluate(()=>agLire({quoi:'solde'},{refs:{}}).fin_du_mois_estimee.reste_environ===fmR(fmCalc().e)),'même chiffre pour Alfred');
await at('2026-12-31T12:00:00');r=await met({start:5000,tx:J(1,31,100)});assert(r.left===0&&r.e===1900&&/آخر نهار/.test(r.carte)&&!/≈/.test(r.carte),'dernier jour : le solde exact');
await at('2027-02-10T12:00:00');r=await met({start:5000,tx:J(1,31,100)});assert(!r.ok&&r.left===18,'février ; aucune dépense depuis 30 jours : aucun chiffre');
// captures : des données ordinaires
await at('2026-12-20T12:00:00');await met({start:2900,fx:fx.map(f=>f.id==='s'?Object.assign({},f,{day:1}):f),tx:[...J(1,20,0).map((x,i)=>Object.assign(x,{a:[35,120,60,20,210,45,80,30,95,150,25,70,40,180,55,65,30,110,50,90][i],c:['🛒 Alimentation','🚌 Transport','🎉 Loisirs'][i%3]})),{id:'t',t:'out',a:1900,c:'👕 Vêtements',n:'جاكيط',d:'2026-12-12'}]});await shot(p,'fin-1');await p.click('.fmc button');await wait(150);await shot(p,'fin-2');
assert(!p.errs.length,'aucune erreur '+p.errs);await br.close()})().catch(e=>{console.log('ERR',e);process.exit(1)});
