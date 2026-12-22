// Statistiques Chess.com : relevé, évolution, limite de requêtes, analyse.
const {chromium,assert,phone,A,wait,shot}=require('./outils.cjs');
(async()=>{const br=await chromium.launch();let gem=()=>'- مزيان';const p=await phone(br,{sess:false,ai:b=>gem(b)}),U=[];p.setDefaultTimeout(8000);let code=200,rap=812,w=60;
await p.context().route('https://api.chess.com/**',r=>{const u=r.request().url();U.push(u);r.fulfill({status:code,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify(u.endsWith('/stats')?{chess_rapid:{last:{rating:rap},best:{rating:850},record:{win:w,loss:50,draw:10}},chess_blitz:{last:{rating:640},record:{win:5,loss:9,draw:0}},chess_bullet:{},tactics:{highest:{rating:1400}},puzzle_rush:{}}:u.endsWith('/archives')?{archives:[]}:{games:[]})})});
await p.goto(A);await p.waitForSelector('.algb .pvb.g');await p.evaluate(async()=>{await pvCreate('code-cc-1',true);alEnter(document.getElementById('pv'));PV.d.cxc={u:'Joueur1',at:Date.now(),g:[]};PV.go('x')});
const rev=()=>p.evaluate(()=>{window.bx=document.querySelector('.pvc');bx.innerHTML='';const re=()=>{bx.innerHTML='';pvCxRev(bx,re,PV.d)};re()});
code=403;await rev();await p.waitForSelector('text=حبس الطلبات');await rev();await wait(200);assert(U.length===1,'refus de Chess.com : pas de nouvel essai immédiat');
code=200;await p.evaluate(()=>{delete PV.d.cxc.sf});await rev();await p.waitForSelector('.ccst >> text=812');const t=await p.textContent('.ccst');assert(/max 850/.test(t)&&/50% · 120/.test(t)&&/640/.test(t)&&/1400/.test(t)&&!/Bullet/.test(t),'Elo, meilleur et bilan par cadence');
const n=U.length;await rev();await wait(200);assert(U.length===n,'pas de requête avant 12 h');
await p.evaluate(()=>{const C=PV.d.cxc;C.s[0].d=addD(today(),-8);C.sa=0});rap=836;w=67;await rev();await p.waitForSelector('.ccst .acdf');assert(/\+24/.test(await p.textContent('.acdf'))&&/7 لعبة، ربحتي 7/.test(await p.textContent('.acdf')),'évolution sur la semaine');assert(await p.evaluate(()=>PV.d.cxc.s.length===2),'historique gardé');
await p.click('text=حلل ليا المستوى');await p.waitForSelector('.actip');await shot(p,'98-chesscom');assert(await p.evaluate(()=>/rapid 836/.test(hdLike().join())),'niveau connu dans la conversation');
rap=840;await p.evaluate(()=>cxCcSync('Joueur1'));assert(await p.evaluate(()=>PV.d.cxc.s.length===2&&PV.d.cxc.s[1].m.rapid.r===840),'mis à jour avec les parties, un relevé par jour');
assert(!p.errs.length,'aucune erreur de page');await br.close()})().catch(e=>{console.log('ERR',e);process.exit(1)});
