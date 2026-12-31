// النتائج : réponses de Lichess fabriquées ici, à la forme des vraies (relevées le 31/12/2026).
const {chromium,assert,phone,A,wait,shot}=require('./outils.cjs');
const H=36e5,N=Date.now(),J=(id,n,r,s)=>({tour:{id,n,name:n,tier:s||4,info:{location:'Istanbul'}},round:{id:'r'+id,name:'Round 4',...r}});
let st='*',casse=0,mil=0;
const TOP={active:[J('a','Tournoi à venir | Open',{startsAt:N+30*H}),J('b','Grand tournoi en direct',{startsAt:N-H,ongoing:true}),J('p','Petit open',{ongoing:true},3)],upcoming:[],past:{currentPageResults:[J('c','Tournoi fini hier',{finished:true,finishedAt:N-20*H},5),J('d','Vieux tournoi',{finished:true,finishedAt:N-200*H},5)]}};
const P=(n,rating)=>({name:n,rating}),G=()=>[{status:'1-0',players:[P('Carlsen, Magnus',2867),P('Gurel, Ediz',2599)]},{status:st,players:[P('Faible, Un',1700),P('<i>Faible</i>, Deux',1650)]},...Array.from({length:14},(_,i)=>({status:'½-½',players:[P('Joueur, A'+i,2400-i),P('Joueur, B'+i,2300)]}))];
(async()=>{const br=await chromium.launch(),p=await phone(br,{sess:false}),d=(f,x)=>p.evaluate(f,x),Q=[];
await p.context().route(/https:\/\/lichess\.org/,r=>{const u=new URL(r.request().url()).pathname;Q.push(u);if(casse)return r.abort();const J=b=>r.fulfill({status:200,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify(b)});return u.endsWith('/top')?J(TOP):u.endsWith('/players')?J(Array.from({length:30},(_,i)=>({name:'Nom, P'+i,rank:i+1,played:4,score:i?3.5:4}))):J({round:{id:'rb',name:'Round 4',ongoing:true},games:G()})});
await p.goto(A);await p.waitForSelector('.algb .pvb.g');await d(async()=>{await pvCreate('code-nat-1',true);alEnter(document.getElementById('pv'))});await wait(300);
assert(!Q.length,'rien n’est demandé avant d’ouvrir la section');
await d(()=>PV.go('p'));await p.click('.altile:has-text("النتائج")');await p.waitForSelector('.nt .pvb');await p.click('.pvseg button:has-text("الشطرنج")');await p.waitForSelector('.nt .allg');
const T=await p.locator('.nt .allg b').allTextContents();assert(T.length===3&&/direct/.test(T[0])&&/venir/.test(T[1])&&/hier/.test(T[2]),'grands tournois seulement : en direct, à venir, fini récemment');await shot(p,'nt-liste');
await p.click('.nt .allg:has-text("direct")');await p.waitForSelector('.ntm');assert(await p.locator('.ntm').count()===12&&/Un Faible/.test(await p.locator('.ntm').first().textContent())&&await p.locator('.ntm').first().locator('.ntd').count()===1,'partie en cours d’abord');
assert(/Magnus Carlsen/.test(await p.locator('.ntm').nth(1).textContent())&&await p.locator('.ntm bdi i').count()===0,'puis les plus fortes, noms affichés comme du texte');await shot(p,'nt-parties');
await p.click('text=كاع المباريات (16)');assert(await p.locator('.ntm').count()===16,'toutes les parties');
/* la page se relit seule */
st='0-1';const n=Q.length;await d(()=>{const f=ntRelit;ntRelit=(B,v,ms,g)=>f(B,v,50,g)});await p.click('.nt .pvseg button:has-text("المباريات")');await p.waitForFunction(()=>!document.querySelector('.ntd'));await wait(250);assert(Q.length>n+2&&await p.locator('.ntm').count()===16,'relecture seule, liste entière gardée');
casse=1;await wait(200);assert(await p.locator('.ntm').count()===16,'réseau coupé : les derniers résultats restent');casse=0;
await d(()=>PV.go('h'));await wait(150);const m=Q.length;await wait(250);assert(Q.length===m,'section quittée : plus aucune demande');
await d(()=>PV.go('nt'));await p.waitForSelector('.nt .allg');assert(await p.locator('.ntm').count()===0,'rouvert plus tard : la liste');await p.click('.nt .allg:has-text("direct")');await p.waitForSelector('.nt .pvseg');await p.click('.nt .pvseg button:has-text("الترتيب")');await p.waitForSelector('.ntt');assert(await p.locator('.ntt tr').count()===31&&/3½/.test(await p.textContent('.ntt')),'classement');await shot(p,'nt-classement');
for(const x of [320,390]){await p.setViewportSize({width:x,height:800});assert(await d(()=>{const w=document.querySelector('.pvc');return w.scrollWidth<=w.clientWidth}),x+' px : rien ne dépasse')}
assert(await d(()=>alBack())&&await p.locator('.nt .allg').count()===3,'bouton retour : la liste');await p.click('.nt .allg:has-text("direct")');await p.click('text=كاع الدورات');await p.waitForSelector('.nt .allg');casse=1;await d(()=>{NT.C=null;PV.rr()});await p.waitForSelector('text=ما قدرتش نجيب النتائج');casse=0;await p.click('text=عاود جرب');await p.waitForSelector('.nt .allg');assert(true,'panne dite, puis nouvel essai');
assert(!p.errs.length,'aucune erreur');await br.close()})();
