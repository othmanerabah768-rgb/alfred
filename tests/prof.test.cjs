// Échecs : Alfred professeur (« علاش؟ ») : faits de Stockfish, réponse de l’IA relue, questions, secours sans IA.
const {chromium,assert,phone,A,wait,shot,EXT}=require('./outils.cjs');
const until=(p,f,a,t)=>p.waitForFunction(f,a,{timeout:t||40000}).then(()=>true,()=>false);
const btn=(p,s)=>p.evaluate(s=>[...document.querySelectorAll('.pvc button')].find(b=>new RegExp(s).test(b.textContent)).click(),s);
const BON='ملي لعبتي Nf6 نسيتي بلي الملكة فـ h5 والفيل فـ c4 بجوج كيشوفو f7: الخصم كيلعب Qxf7# ومات.\nالحركة الصحيحة g6 كتسد الطريق وكتهاجم الملكة.\nقبل ما تخرج قطعة، شوف الشاهات ديال الخصم.';
let ai=()=>BON;const last=()=>JSON.parse(EXT[EXT.length-1]),usr=b=>b.contents[0].parts[0].text;
const open=async(br,o)=>{const p=await phone(br,{sess:false,...o});await p.goto(A);await p.waitForSelector('.algb .pvb.g');await p.evaluate(()=>pvCreate('code-neuf-1',true)).catch(()=>{});
if(!await p.$('.pvn')){await p.reload();await p.waitForSelector('#pv.lk form input');await p.fill('#pv.lk input','code-neuf-1');await p.click('#pv.lk form .pvb');await p.waitForSelector('.pvn')}
await p.evaluate(()=>{window.uci=u=>{const f=document.querySelector('.chb .chn').textContent==='1';for(const q of[u.slice(0,2),u.slice(2,4)]){const i=q.charCodeAt(0)-97+(8-+q[1])*8;document.querySelectorAll('.chb .chs')[f?63-i:i].click()}};
let s=cxNew();cxPgn('1. e4 e5 2. Qh5 Nc6 3. Bc4').forEach(m=>s=cxMake(s,m));window.POS=s;let k=cxNew();cxPgn('1. e4 e5 2. Nf3').forEach(m=>k=cxMake(k,m));window.DAM=k;
PV.d.tx=[{id:'t',t:'out',a:98765,c:'SECRETCAT',n:'SECRETNOTE',d:today()}];cxTr().my=[{f:cxToFen(s),ok:['g7g6','d8e7'],pm:'g8f6',due:cxDay(),iv:0,d:cxDay()}];PV.cxs='train';PV.cxm={m:'my'};PV.go('x')});await wait(300);return p};
const ans=p=>p.evaluate(()=>{const L=[...document.querySelectorAll('.cxpfa')];return L.length?L[L.length-1].textContent.replace(/[\u2066\u2069\uFE0E]/g,''):''});
const n=p=>p.evaluate(()=>document.querySelectorAll('.cxpfa').length);
(async()=>{const br=await chromium.launch();let p=await open(br,{ai:b=>ai(b)});
// relecture : rien d’inventé ne passe
const ck=await p.evaluate(async BON=>{const F=await cxpFacts({s:POS,pm:'g8f6',bm:'g7g6'}),G=await cxpFacts({s:DAM,pm:'f7f6',bm:'b8c6'}),c=t=>cxpCheck(t,F).length;return {san:F.P.san,mt:F.P.mt,g:[G.P.w,G.B.w,cxpCheck('هنا كاين مات.',G).length,cxpCheck('Nc6 كتحمي البيون فـ e5.',G).length,cxpLocal(G)],bon:cxpCheck(BON,F),
faux:['لعب Rxh2 دابا','شوف Nxa3','عندك O-O-O','جرب Cf6','الحصان فـ h5 قوي','لعب ♞xb3','من h7h5'].map(c),
juste:['كياخد بـ ♛xf7','المربع f7 ضعيف','هاد الحركة ماتلعبهاش، الكلمات بزاف','الملكة ديال الخصم فـ h5'].map(c),mot:cxpAsk('وإلا لعبت الحصان لـ f6 ولا Cc6؟'),txt:cxpTxt(F)}},BON);
assert(ck.san.join()==='Nf6,Qxf7#'&&ck.mt===-1,'Stockfish trouve la punition '+ck.san);assert(ck.g[0]<ck.g[1]&&ck.g[2]===1&&ck.g[3]===0&&/كتحمي البيون فـ e5/.test(ck.g[4]),'position sans mat : « مات » refusé, idée locale juste '+JSON.stringify(ck.g));
assert(!ck.bon.length,'bonne explication acceptée '+ck.bon);assert(ck.faux.every(x=>x>0),'coup, case, pièce ou mat inventé : refusé '+ck.faux);assert(ck.juste.every(x=>x===0),'phrases justes : acceptées '+ck.juste);
assert(ck.mot.join()==='Nf6,Cc6','coups reconnus dans une question '+ck.mot);if(process.env.SHOT)console.log(ck.txt);
// exercice : mauvais coup, puis bonne réponse, puis « علاش؟ »
await p.evaluate(()=>uci('a7a6'));await wait(3500);await p.evaluate(()=>uci('g7g6'));assert(await until(p,()=>!!document.querySelector('.cxwh')),'bouton à la fin de l’exercice');
assert(await p.evaluate(()=>/علاش/.test(document.querySelector('.cxwh').textContent)),'« علاش؟ » après une erreur');
ai=()=>'كان خاصك تلعب Rxh2 وتدير مات.';let e0=EXT.length;await btn(p,'علاش');assert(await until(p,()=>document.querySelector('.cxpfa')),'réponse affichée');
let t=await ans(p);assert(EXT.length-e0===2&&/ترفض/.test(usr(last()))&&/Rxh2/.test(usr(last())),'réponse inventée : une seule nouvelle demande, avec la raison');assert(!/h2/.test(t)&&/بعد a6 الرد القوي ديال الخصم هو ♛xf7#/.test(t)&&/الفكرة ديال g6: كتحبس المات/.test(t)&&await p.evaluate(()=>/ماقبلتوش/.test(document.querySelector('.cxpf').textContent)),'toujours inventée : explication de Stockfish à la place '+t);
// revue d’une partie
ai=()=>BON;await p.evaluate(()=>{const mv=cxPgn('1. e4 e5 2. Qh5 Nc6 3. Bc4 Nf6 4. Qxf7#');PV.cxs='rev';PV.cxm=null;PV.cxv={mode:'ai',me:-1,mv,d:today(),res:'loss'};PV.go('x')});
assert(await until(p,()=>[...document.querySelectorAll('.pvc button')].some(b=>/^الحركة 3 /.test(b.textContent)),null,90000),'partie analysée');await btn(p,'^الحركة 3 ');await btn(p,'علاش');assert(await until(p,()=>document.querySelector('.cxpfa')),'explication dans l’analyse');
t=await ans(p);assert(/♛xf7#/.test(t)&&/الحركة الصحيحة g6/.test(t),'explication de l’IA affichée, coups en symboles');await wait(300);await p.evaluate(()=>document.querySelector('.cxpf').scrollIntoView());await shot(p,'40-prof');
await btn(p,'شوف الخطر');await p.evaluate(()=>[...document.querySelectorAll('.cxpf button')].find(b=>b.textContent==='▶').click());assert(await p.evaluate(()=>/♛\uFE0Exf7#/.test([...document.querySelectorAll('.cxpf .chst')].pop().textContent)),'la ligne se rejoue sur l’échiquier');
// question avec un coup : calculé avant de répondre
const ask=async q=>{const k=await n(p);await p.fill('.cxpf input',q);await p.click('.cxpf .pvoin .pvb');assert(await until(p,k=>document.querySelectorAll('.cxpfa').length>k,k),'réponse à : '+q)};
ai=b=>/Stockfish على السؤال: نتا Qf6/.test(usr(b))?'حتى Qf6 كتحمي f7.':'ماعرفتش';await ask('wila l3bt Df6 ?');assert(/حتى ♛f6/.test(await ans(p)),'le coup demandé est calculé par Stockfish avant la réponse');await shot(p,'41-prof-question');
ai=()=>'هاديك Qa4 ماشي ممكنة دابا.';await ask('w Qa4 ?');assert(/♛a4/.test(await ans(p))&&/ماشي ممكنة فهاد الموقف: Qa4/.test(usr(last())),'coup impossible signalé à l’IA');
ai=()=>'جرب Bxh3.';await ask('w ila d5 ?');assert(/d5: الرد القوي/.test(await ans(p)),'question : secours calculé par Stockfish '+await ans(p));
assert(!/98765|SECRET|Joueur/.test(EXT.join('')),'aucune donnée personnelle envoyée');assert(await p.evaluate(()=>document.querySelector('.pvc').scrollWidth<=innerWidth),'rien ne déborde');assert(!p.errs.length,'aucune erreur de page');
// sans clé IA
p=await open(br);e0=EXT.length;await p.evaluate(()=>{localStorage.setItem('oss-ia','{"p":"gem"}');uci('g7g6')});await until(p,()=>!!document.querySelector('.cxwh'));await btn(p,'علاش');assert(await until(p,()=>document.querySelector('.cxpfa')),'sans clé : réponse quand même');
t=await ans(p);assert(/بعد ♞f6 الرد القوي ديال الخصم هو ♛xf7#/.test(t)&&EXT.length===e0,'sans clé : son ancienne erreur expliquée par Stockfish '+t);await shot(p,'42-prof-sans-ia');assert(!p.errs.length,'aucune erreur de page (sans clé)');await br.close()})().catch(e=>{console.log('ERR',e);process.exit(1)});
