// النتائج, football : réponses fabriquées ici, à la forme des vraies de Bzzoiro (relevées le 31/12/2026). La forme de « live » est supposée la même que celle d’un match.
const {chromium,assert,phone,A,wait,shot,S}=require('./outils.cjs');
const N=Date.now(),MN=6e4,H=36e5,iso=t=>new Date(t).toISOString().slice(0,19)+'+00:00';
/* heures prises autour de midi, heure du téléphone, pour que l’essai passe à toute heure */
const midi=(()=>{const d=new Date();d.setHours(12,0,0,0);return +d})();
let id=100;const E=(l,h,hn,a,an,q,o)=>({id:id++,league_id:l,home_team_id:h,home_team:hn,away_team_id:a,away_team:an,event_date:iso(q),status:'notstarted',stage:'regular-season',home_score:null,away_score:null,penalty_shootout:null,current_minute:null,period:'',...o});
const fini=(h,a,o)=>({status:'finished',home_score:h,away_score:a,current_minute:94,period:'FT',...o});
const viv=E(53,2067,'Raja Club Athletic',2065,'Kawkab',N-20*MN,{status:'inprogress',home_score:0,away_score:0,current_minute:20,period:'1T'});
const JOUR=[E(1,20,'Everton',7,'Sunderland',midi),E(1,20,'Everton',18,'Arsenal',midi,fini(1,2)),E(53,99999,'<b>Club inconnu</b>',2072,'Zemamra',midi,fini(0,0)),E(7,1,'Liverpool',70,'Lazio',midi,fini(1,1,{period:'PEN',penalty_shootout:{home:3,away:4}})),E(7,5555,'X',5556,'Y',midi,{stage:'league-stage'}),E(7,5555,'Quart X',5556,'Quart Y',midi,{stage:'quarterfinals'}),E(29,5557,'Tour A',5558,'Tour B',midi,{stage:'qualification-round-1'}),E(29,594,'RS Berkane',5558,'Tour C',midi,{stage:'qualification-round-1',status:'postponed'}),E(999,18,'Arsenal',1,'Autre ligue',midi),viv];
const R=(p,i,n,w,d,l,gf,ga,x)=>({position:p,team_id:i,team_name:n,played:w+d+l,won:w,drawn:d,lost:l,gd:gf-ga,pts:3*w+d,live:false,...x});
let saison=1962,wyd={};
const ST=()=>({league_id:53,season:{id:saison},grouped:false,zones:[{key:'cl',type:'qualification',from:1,to:2},{key:'rel',type:'relegation',from:4,to:4}],standings:[R(1,2064,'Wydad',6,4,2,17,9,wyd),R(2,2065,'Kawkab',6,3,2,11,8),R(3,586,'FAR',6,2,3,14,7),R(4,2067,'Raja',4,4,3,14,13)]});
const GR={league_id:29,season:{id:1},grouped:true,zones:{'Group A':[{key:'playoff',type:'playoff',from:1,to:2}]},groups:{'Group A':[R(1,591,'EST',3,0,0,10,4)],'Group B':[R(1,594,'RSB',2,1,0,5,1)]}};
(async()=>{const br=await chromium.launch(),p=await phone(br),d=(f,x)=>p.evaluate(f,x),Q=[];let mode='ok',live=[viv];
await p.context().route(/https:\/\/sports\.bzzoiro\.com/,r=>{const q=r.request(),u=new URL(q.url()),k=u.pathname.replace('/api/v2/',''),h={'access-control-allow-origin':'*','access-control-allow-headers':'Authorization'};if(q.method()==='OPTIONS')return r.fulfill({status:200,headers:h});Q.push(k+u.search);const J=(b,s)=>r.fulfill({status:s||200,contentType:'application/json',headers:h,body:JSON.stringify(b)});
if(mode==='coupe')return r.abort();if(mode==='quota')return J({},429);if(q.headers().authorization!=='Token bonne-cle')return J({error:'authentication required'},401);
if(k==='events/live/')return J({count:live.length,events:live});if(k==='leagues/29/standings/')return J(GR);if(k.endsWith('/standings/'))return J(ST());
const o=+(u.searchParams.get('offset')||0);return J({count:JOUR.length,results:JOUR.slice(o,o+6)})});
await p.goto(A);await p.waitForSelector('.algb .pvb.g');await d(async()=>{await pvCreate('code-kora-1',true);alEnter(document.getElementById('pv'))});await wait(300);
await d(()=>PV.go('nt'));assert(!Q.length&&await p.locator('text=حط الساروت').count()===1,'sans clé : il la demande, sans rien appeler');
const met=async k=>{await p.click('.nt button:has-text("حط الساروت")');await p.waitForSelector('.pvsp input[type=password]');await p.fill('.pvsp input[type=password]',k);await p.click('.pvsp .pvf .pvb:not(.g):not(.r)')};
await met('fausse');await p.waitForSelector('text=ما قبلش هاد الساروت');assert(await d(()=>!PV.d.bz),'mauvaise clé : pas gardée');
for(let i=0;i<3&&await p.locator('.pvsp').count();i++){await d(()=>document.querySelector('.pvsp').parentNode.remove())}await d(()=>PV.go('nt'));
await met('Token bonne-cle');await p.waitForSelector('.bzm');assert(await d(()=>PV.d.bz.k==='bonne-cle'),'« Token » recopié avec la clé : retiré');
assert(!Object.values(S.rows).some(x=>JSON.stringify(x).includes('bonne-cle')),'la clé ne part que chiffrée');
const T=await p.textContent('.nt');assert(/الرجاء/.test(T)&&/أرسنال/.test(T)&&/Quart X/.test(T)&&/نهضة بركان/.test(T),'ses équipes, البطولة, les quarts');assert(!/سندرلاند|Tour A|Autre ligue|league-stage/.test(T)&&await p.locator('.bzm').count()===6,'le reste est laissé');
assert(Q.some(x=>/offset=6/.test(x)),'journée en plusieurs pages');assert((await p.locator('.nt .alh').first().textContent()).startsWith('دابا')&&/20'/.test(await p.locator('.bzm.v').textContent()),'en direct d’abord, avec la minute');
assert(await p.locator('.bzm b b').count()===0&&/<b>Club inconnu/.test(T),'nom affiché comme du texte');assert(/3\)/.test(T)&&/ضربات الترجيح/.test(T)&&/تأجل/.test(T),'tirs au but, match reporté');await shot(p,'ko-jour');
/* direct */
await d(()=>{const f=ntRelit;ntRelit=(B,v,ms,g)=>f(B,v,Math.min(ms,60),g)});live=[{...viv,home_score:1,current_minute:33}];await d(()=>{BZ.J={};PV.rr()});await p.waitForFunction(()=>/33'/.test((document.querySelector('.bzm.v')||{}).textContent||''));assert(await p.locator('.bzm.v b').first().textContent()==='1','but : le score change seul');
const n=Q.length;await wait(400);assert(Q.slice(n).length&&Q.slice(n).every(x=>x==='events/live/'),'pendant le match : seulement la petite liste');
mode='coupe';await wait(200);assert(await p.locator('.bzm').count()===6,'réseau coupé : le dernier score reste');mode='ok';
Object.assign(viv,fini(2,0));live=[];await p.waitForFunction(()=>!document.querySelector('.bzm.v'));assert(/2/.test(await p.locator('.bzm:has-text("الرجاء")').textContent())&&/سالا/.test(await p.locator('.bzm:has-text("الرجاء")').textContent()),'match fini : journée relue');
const m=Q.length;await d(()=>PV.go('h'));await wait(250);assert(Q.length===m,'section quittée : plus rien');
/* classement */
await d(()=>PV.go('nt'));await p.click('.pvseg button:has-text("الترتيب")');await p.waitForSelector('.bzc td');const L=()=>p.locator('.bzc tr td:nth-child(2)').allTextContents();
assert((await L()).join()==='الكوكب المراكشي,الجيش الملكي,الوداد,الرجاء'&&/19\*/.test(await p.textContent('.bzc'))&&/بقرار الجامعة/.test(await p.textContent('.nt')),'Wydad : 19 points, rang refait, raison dite');await shot(p,'ko-tableau');
wyd={pts:19};await d(()=>{BZ.S={};PV.rr()});await wait(300);assert((await L())[0]==='الوداد'&&!/\*/.test(await p.textContent('.bzc')),'source déjà corrigée : rien n’est enlevé deux fois');
await p.click('.bzl button:has-text("أبطال إفريقيا")');await p.waitForSelector('text=المجموعة B');assert(await p.locator('.bzc').count()===2,'groupes');
for(const x of [320,390]){await p.setViewportSize({width:x,height:800});for(const o of ['m','c']){await d(o=>{PV.ntf=o;PV.rr()},o);await wait(200);assert(await d(()=>{const w=document.querySelector('.pvc');return w.scrollWidth<=w.clientWidth}),x+' px '+o+' : rien ne dépasse')}}
mode='quota';await d(()=>{BZ.J={};PV.ntf='m';PV.rr()});await p.waitForSelector('text=الطلبات ديال اليوم تسالاو');assert(true,'quota dit');mode='ok';
await d(()=>{PV.d.bz.k='perimee';BZ.J={};PV.rr()});await p.waitForSelector('text=ما بقاش مقبول');assert(true,'clé périmée dite');
assert(!p.errs.length,'aucune erreur');await br.close()})();
