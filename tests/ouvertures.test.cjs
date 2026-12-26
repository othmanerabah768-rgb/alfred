// Échecs : entraîneur d’ouvertures (lignes, révisions, parties Chess.com simulées, erreurs -> exercices).
const {chromium,assert,phone,A,wait,shot}=require('./outils.cjs');
const pg=(t,eco)=>'[Event "Live Chess"]\n[ECOUrl "https://www.chess.com/openings/'+eco+'"]\n\n'+t+' 1-0\n';
const G=(i,w,t,eco,me,op)=>({uuid:'g'+i,url:'u'+i,pgn:pg(t,eco),rules:'chess',rated:true,time_class:'rapid',end_time:1797800000+i*1000,[w?'white':'black']:{username:'Joueur1',rating:1100,result:me},[w?'black':'white']:{username:'Adv',rating:1100,result:op}});
const DAM='1. e4 e5 2. Nf3 f6 3. Nxe5 fxe5 4. Qh5+ Ke7 5. Qxe5+ Kf7 6. Bc4+ d5 7. Bxd5+ Kg6 8. h4 h5',ITA='1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 4. c3 Nf6 5. d3 d6 6. O-O O-O';
const VIE='1. e4 e5 2. Nc3 Nf6 3. Bc4 Nc6 4. d3 Bb4 5. Nf3 d6 6. O-O O-O';
const GAMES=[G(5,true,VIE,'Vienna-Game-Falkbeer-Stanley-Variation','win','resigned'),G(1,false,DAM,'Damiano-Defense-3.Nxe5','resigned','win'),G(2,false,DAM,'Damiano-Defense-3.Nxe5','checkmated','win'),G(3,true,ITA,'Italian-Game-Giuoco-Pianissimo-Variation','win','resigned'),G(4,true,ITA,'Italian-Game-Giuoco-Pianissimo-Variation','agreed','agreed')];
const until=(p,f,t)=>p.waitForFunction(f,null,{timeout:t||20000}).then(()=>true,()=>false);
const btn=(p,re)=>p.evaluate(s=>{const b=[...document.querySelectorAll('.pvc button')].find(b=>new RegExp(s).test(b.textContent));b.click()},re);
(async()=>{const br=await chromium.launch(),p=await phone(br,{sess:false});
await p.context().route('https://api.chess.com/**',r=>{const u=r.request().url();r.fulfill({status:200,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify(u.endsWith('/archives')?{archives:['https://api.chess.com/pub/player/joueur1/games/2026/12']}:{games:GAMES})})});
await p.goto(A);await p.waitForSelector('.algb .pvb.g');await p.evaluate(async()=>{await pvCreate('code-neuf-1',true);alEnter&&alEnter()}).catch(()=>{});
if(!await p.$('.pvn')){await p.reload();await p.waitForSelector('#pv.lk form input');await p.fill('#pv.lk input','code-neuf-1');await p.click('#pv.lk form .pvb');await p.waitForSelector('.pvn')}
await p.evaluate(()=>{window.uci=u=>{const f=document.querySelector('.chb .chn').textContent==='1';for(const q of[u.slice(0,2),u.slice(2,4)]){const i=q.charCodeAt(0)-97+(8-+q[1])*8;document.querySelectorAll('.chb .chs')[f?63-i:i].click()}}});
const L=await p.evaluate(()=>CXOL.map(l=>{let s=cxNew(),n=0;l.mv.forEach(u=>{const m=cxParse(s,u);if(m){n++;s=cxMake(s,m)}});return {id:l.id,ok:n===l.mv.length&&n>=8&&(n%2===1)===(l.me===1)}}));
assert(L.length===21&&L.every(l=>l.ok),'toutes les lignes sont légales et finissent par un coup du joueur '+L.filter(l=>!l.ok).map(l=>l.id));
await p.evaluate(()=>PV.go('x'));await btn(p,'مدرب الافتتاحات');assert(await p.evaluate(()=>/جيب اللعبات/.test(document.querySelector('.pvc').textContent)&&/الخط الجاي: الإيطالي/.test(document.querySelector('.pvc').textContent)),'sans parties : première ligne proposée');
// import, noms et résultats
await p.evaluate(()=>cxCcSync('Joueur1'));await p.evaluate(()=>PV.go('x'));
const st=await p.evaluate(()=>{const X=cxOp();return {n:X.opg.length,w:cxOpStats(X,1),b:cxOpStats(X,-1),nx:cxLnNext(X).id}});
assert(st.n===5&&st.w[0].n==='Italian Game'&&st.w[0].s===1.5&&st.b[0].n==='Damiano Defense'&&st.b[0].s===0&&st.nx==='it','ouvertures reconnues, ligne la plus utile proposée '+JSON.stringify(st));
// choisies par lui / jouées contre lui
const by=await p.evaluate(()=>['Caro Kann Defense','Nimzowitsch Defense','Kings Indian Defense','Indian Game','Englund Gambit','Albin Countergambit','Scotch Game','Reti Opening','Ruy Lopez Opening','Queens Pawn Opening','Queens Gambit','Kings Indian Attack','London System'].map(cxOpBy).join());
assert(by==='-1,-1,-1,-1,-1,-1,1,1,1,1,1,1,1','camp qui choisit l’ouverture '+by);
const ls=await p.evaluate(()=>{const X=cxOp(),old=X.opg,g=(me,n,k,w=0)=>Array.from({length:k},(_,i)=>({id:n+me+i,e:1,me,n,r:i<w?'win':'loss',u:'e2e4 e7e5'}));X.opg=[...g(1,'Caro Kann Defense',3,1),...g(1,'Queens Pawn Opening',1),...g(1,'Ruy Lopez Opening',1),...g(-1,'Scotch Game',2),...g(-1,'Nimzowitsch Defense',1),...g(-1,'Reti Opening',1),...g(-1,'Caro Kann Defense',11)];PV.cxm={m:'op'};PV.go('x');
window._opg=old;return [...document.querySelectorAll('.cxoh,.cxor')].map(e=>e.className==='cxoh'?'# '+e.textContent:e.querySelector('span').textContent.replace(/[^A-Za-z ]/g,'').trim()+' | '+e.querySelector('small').textContent)});
assert(JSON.stringify(ls)===JSON.stringify(['# اللي كتختارها نتا','Queens Pawn Opening | لعبة وحدة','Ruy Lopez Opening | لعبة وحدة','Caro Kann Defense | 11 لعبة','Nimzowitsch Defense | لعبة وحدة','# اللي كيلعبوها ضدك','Caro Kann Defense | 3 لعبات','Scotch Game | جوج لعبات','Reti Opening | لعبة وحدة']),'liste en deux parties, nombres bien accordés '+JSON.stringify(ls));
await p.evaluate(()=>document.querySelector('.cxoh').parentNode.scrollIntoView());await wait(300);await shot(p,'29-ouvertures-deux-listes');
await p.evaluate(()=>{cxOp().opg=window._opg;PV.cxm={m:'op'};PV.go('x')});
// analyse
await btn(p,'شوف فين كنغلط');assert(await until(p,()=>cxTr().my.some(m=>m.op),60000),'erreurs d’ouverture trouvées');await wait(400);await shot(p,'30-ouvertures');
const my=await p.evaluate(()=>cxTr().my.map(m=>[m.pm,m.op,m.k,m.ok]));assert(my.some(m=>m[0]==='f7f6'&&m[1]==='Damiano Defense'&&m[2]===2)&&my.every(m=>m[1]==='Damiano Defense'),'2…f6 joué deux fois devient un exercice, l’italienne et la viennoise non '+JSON.stringify(my));
await btn(p,'صحح أغلاط الافتتاح');assert(await until(p,()=>/كانت غلطة/.test(document.querySelector('.pvc').textContent)),'exercice d’ouverture ouvert');
const n0=my.length;const u=await p.evaluate(()=>{const m=cxDue(1)[0];return m.ok[0]});await p.evaluate(u=>uci(u),u);assert(await until(p,()=>!!document.querySelector('.cxok'))&&await p.evaluate(()=>cxDue(1).length)===n0-1,'bonne réponse : l’exercice reviendra plus tard');
// apprendre une ligne, blancs puis noirs
const play=async id=>{const mv=await p.evaluate(id=>CXOL.find(l=>l.id===id).mv,id),w=mv.length%2;await wait(800);for(let i=w?0:1;i<mv.length;i+=2){await p.evaluate(u=>uci(u),mv[i]);await wait(1050)}return until(p,()=>!!document.querySelector('.cxok'))};
await p.evaluate(()=>{PV.cxm={m:'ln',id:'it'};PV.go('x')});for(let i=0;i<5;i++)await btn(p,'^▶$');await shot(p,'31-ligne');await btn(p,'دابا من راسي');
assert(await play('it'),'ligne blanche rejouée de tête');assert(await p.evaluate(()=>{const t=cxTr().ln.it;return t.iv===1&&t.due===cxDay(3)}),'révision dans 3 jours');await wait(300);await shot(p,'32-ligne-finie');
await p.evaluate(()=>{PV.cxm={m:'ln',id:'bh'};PV.go('x')});await btn(p,'دابا من راسي');await wait(800);await p.evaluate(()=>uci('d7d5'));assert(await until(p,()=>/ماشي ديال هاد الخط/.test((document.querySelector('.cxsub')||{}).textContent)),'autre coup : refusé sans faux jugement');
assert(await play('bh'),'ligne noire terminée');assert(await p.evaluate(()=>cxTr().ln.bh.iv===0&&cxTr().ln.bh.due===cxDay(1)),'ligne ratée : revient demain');
await p.evaluate(()=>{cxTr().ln.it.due=cxDay();PV.cxm={m:'op'};PV.go('x')});assert(await p.evaluate(()=>/وقت المراجعة: الإيطالي/.test(document.querySelector('.pvc').textContent)),'révision due proposée en premier');
await btn(p,'كاع الخطوط');assert(await p.evaluate(()=>document.querySelector('.pvc').scrollWidth<=innerWidth),'rien ne déborde');
// analyse de partie : une ouverture saine n’est pas signalée, la vraie gaffe oui
const an=await p.evaluate(async()=>{const g=t=>({mode:'ai',mv:cxPgn(t)}),A=await cxAnaGame(g('1. e4 e5 2. Nf3 Nc6 3. Bc4 Nf6 4. d3 Be7 5. O-O O-O 6. Re1 d6 7. c3'),i=>i%2===0,()=>{},()=>true),B=await cxAnaGame(g('1. e4 e5 2. Qh5 Nc6 3. Bc4 Nf6 4. Qxf7#'),i=>i%2===1,()=>{},()=>true);return {a:Object.values(A.rows).filter(r=>['err','blu'].includes(r.cls)).length,b:B.rows[5].cls,sf:A.sf&&B.sf}});
assert(an.sf&&an.a===0&&an.b==='blu','analyse : pas de fausse erreur dans l’ouverture, vraie gaffe signalée '+JSON.stringify(an));
assert(!p.errs.length,'aucune erreur de page');await br.close()})().catch(e=>{console.log('ERR',e);process.exit(1)});
