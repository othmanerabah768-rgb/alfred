// Échecs : bibliothèque des ouvertures (toutes les variantes, recherche, apprentissage, exploration).
const {chromium,assert,phone,A,wait,shot}=require('./outils.cjs');
const until=(p,f,t)=>p.waitForFunction(f,null,{timeout:t||20000}).then(()=>true,()=>false);
const btn=(p,re)=>p.evaluate(s=>{const b=[...document.querySelectorAll('.pvc button')].find(b=>new RegExp(s).test(b.textContent));if(!b)throw new Error('bouton absent '+s);b.click()},re);
const txt=p=>p.evaluate(()=>document.querySelector('.pvc').innerText.replace(/[\u2066\u2069\uFE0E]/g,''));
(async()=>{const br=await chromium.launch(),p=await phone(br,{sess:false});
await p.goto(A);await p.waitForSelector('.algb .pvb.g');await p.evaluate(async()=>{await pvCreate('code-neuf-1',true);alEnter&&alEnter()}).catch(()=>{});
if(!await p.$('.pvn')){await p.reload();await p.waitForSelector('#pv.lk form input');await p.fill('#pv.lk input','code-neuf-1');await p.click('#pv.lk form .pvb');await p.waitForSelector('.pvn')}
await p.evaluate(()=>{window.uci=u=>{const f=document.querySelector('.chb .chn').textContent==='1';for(const q of[u.slice(0,2),u.slice(2,4)]){const i=q.charCodeAt(0)-97+(8-+q[1])*8;document.querySelectorAll('.chb .chs')[f?63-i:i].click()}}});
await p.evaluate(()=>PV.go('x'));await btn(p,'افتتاحات$');assert(await until(p,()=>!!document.querySelector('.cxbr')),'la section s’ouvre');
assert(await p.evaluate(()=>{const c=document.querySelector('.pvc>.chr');return c.scrollWidth-c.clientWidth})<2,'les cinq onglets tiennent');await shot(p,'40-bibliotheque');
// données : tout est légal, chaque position a sa note, chaque idée a son ouverture
const d=await p.evaluate(()=>{const L=CXBD.L,S=[cxNew()],bad=[];for(let i=1;i<L.length;i++){const m=cxParse(S[L[i].p],L[i].u);if(!m){bad.push(i);S.push(cxNew());continue}S.push(cxMake(S[L[i].p],m))}
let ch=0;L.forEach((x,i)=>{x.ch.forEach(c=>{if(!cxParse(S[i],c[0]))bad.push('e'+i);if(L[c[1]].i!==c[1])ch++});if(x.bm&&!cxParse(S[i],x.bm))bad.push('b'+i);if(!Number.isFinite(x.cp))bad.push('n'+i)});
return {n:L.length,noms:CXBD.N.size,lignes:[...CXBD.N.values()].reduce((a,x)=>a+x.length,0),bad:bad.slice(0,5),ch,idees:Object.keys(CXBI).filter(k=>!CXBD.N.has(k)&&!CXBD.F.some(f=>f.k===k)&&![...CXBD.N.keys()].some(n=>n.startsWith(k+',')||n.startsWith(k+':'))),fam:CXBD.F.length}});
assert(d.lignes===3865&&d.noms>3000&&!d.bad.length&&!d.ch,'les 3865 lignes de Lichess sont là, tous les coups sont légaux '+JSON.stringify(d));assert(!d.idees.length,'chaque idée correspond à une ouverture '+d.idees);
// toute ligne peut être rejouée : elle finit par un coup du joueur et garde les coups officiels
const q=await p.evaluate(()=>{const bad=[];let min=99,court=[];CXBD.N.forEach((a,n)=>{const U=cxbCoups(a[0]),mat=!CXBD.L[a[0]].bm;for(const me of mat?[U.length%2?1:-1]:[1,-1]){const V=cxbSuite(U,me);if(!mat)min=Math.min(min,V.length);if(V.length<9)court.push(n+me);if(cxbSan(V).length!==V.length||(V.length%2===1)!==(me===1)||V.length<U.length||V.slice(0,U.length).join()!==U.join())bad.push(n+me)}});return {bad:bad.slice(0,8),k:bad.length,min,nc:court.length,court:court.slice(0,12)}});
assert(q.k===0&&q.min>=9,'chaque variante se rejoue avec les deux camps '+JSON.stringify(q));
const e=await p.evaluate(()=>{const n=s=>CXBD.L[CXBD.N.get(s)[0]],w=x=>cxWp(x.cp),i=cxbVa(['e2e4','e7e5']);return {n:w(n('Sicilian Defense: Najdorf Variation')),b:w(n('Bongcloud Attack')),q:cxbVa(['d2d4','g8f6','c2c4'])===cxbVa(['c2c4','g8f6','d2d4']),t:cxbVa(['e2e4','e7e5','g1f3','b8c6'])>0,d:cxbTag(cxbPerte(cxbVa(['e2e4','e7e5']),n('Bongcloud Attack').i))}});
assert(e.n>45&&e.n<62&&e.b<42&&e.q&&e.t&&e.d,'notes raisonnables, transpositions réunies '+JSON.stringify(e));
// recherche
const ch=async t=>{await p.fill('.cxb input',t);return txt(p)};
assert(/Najdorf Variation/.test(await ch('najdorf')),'recherche en anglais');assert(/الدفاع الصقلي/.test(await ch('الصقلي')),'recherche en arabe');assert(/B90/.test(await ch('B90')),'recherche par code');assert(/ما لقيتش/.test(await ch('zzzz')),'rien trouvé : dit clairement');assert(/Réti/.test(await ch('reti')),'accents ignorés');
await ch('');await btn(p,'كيختارها الأسود');assert(await p.evaluate(()=>!/King's Pawn/.test(document.querySelector('.cxbl').textContent)&&/Sicilian/.test(document.querySelector('.cxbl').textContent)),'filtre par camp');
// famille -> variante
await btn(p,'Sicilian Defense');assert(/التفريعات \(\d{3}\)/.test(await txt(p)),'page de famille');await shot(p,'41-famille');await btn(p,'^Najdorf Variation');await wait(150);await p.evaluate(()=>[...document.querySelectorAll('.cxbr')].find(b=>/^Najdorf/.test(b.textContent)).scrollIntoView());await shot(p,'42-sous-variantes');
assert(await p.evaluate(()=>document.querySelectorAll('.cxbs .cxbr').length)>10,'sous-variantes dépliées');await p.evaluate(()=>document.querySelector('.cxbs .cxbr').click());
assert(/Najdorf/.test(await txt(p))&&/كنلعب بالأسود/.test(await txt(p)),'page de la variante');await p.evaluate(()=>{for(let i=0;i<10;i++)document.querySelector('[aria-label="الحركة الجاية"]').click()});await wait(100);await shot(p,'43-variante');await p.evaluate(()=>document.querySelector('.cxbm').scrollIntoView());await wait(200);await shot(p,'47-variante-bas');
// rejouer de tête, en noir
const V=await p.evaluate(()=>{const v=PV.cxb[PV.cxb.length-1];return cxbSuite(v.p,v.me)});await btn(p,'دابا من راسي');await wait(900);for(let i=1;i<V.length;i+=2){await p.evaluate(u=>uci(u),V[i]);await wait(1050)}
assert(await until(p,()=>!!document.querySelector('.cxok')),'variante rejouée');await wait(300);await shot(p,'44-variante-finie');
assert(await p.evaluate(()=>{const k=cxbLn();return k.length===1&&cxOp().ln[k[0]].iv===1&&/Najdorf/.test(cxOp().ln[k[0]].n)&&cxLnDue(cxOp()).length===0}),'gardée pour la révision, sans toucher au répertoire');
// bouton retour du téléphone
const n0=await p.evaluate(()=>PV.cxb.length);await p.evaluate(()=>alBack());assert(await p.evaluate(()=>PV.tab==='x'&&PV.cxb.length)===n0-1,'retour : écran précédent');await p.evaluate(()=>{while(PV.cxb&&PV.cxb.length>1)alBack()});assert(await p.evaluate(()=>PV.tab)==='x','la pile se vide sans quitter les échecs');
// révision due
await p.evaluate(()=>{const k=cxbLn()[0];cxOp().ln[k].due=cxDay();PV.rr()});assert(/راجع \(1\)/.test(await txt(p)),'révision proposée');await btn(p,'راجع');assert(/Najdorf/.test(await txt(p)),'révision ouverte');await p.evaluate(()=>alBack());
// explorer
await btn(p,'استكشف حركة');await p.evaluate(()=>{uci('e2e4');uci('e7e5');uci('e1e2')});assert(/Bongcloud/.test(await txt(p)),'jouer sur l’échiquier donne le nom');await p.evaluate(()=>{document.querySelector('[aria-label="الحركة لي قبل"]').click()});
await btn(p,'^زيد');await btn(p,'^زيد');const x=await txt(p);assert(/Bongcloud Attack\s*\?\? غلطة كبيرة/.test(x)&&/★ الأحسن/.test(x),'mauvais coup signalé, meilleur coup montré');await shot(p,'45-explorer');await p.evaluate(()=>document.querySelector('.cxbl').scrollIntoView());await wait(200);await shot(p,'46-coups');
await p.evaluate(()=>{uci('h2h4');uci('a7a5');uci('h1h3')});assert(/خرجتي من الافتتاحات/.test(await txt(p)),'hors des ouvertures : dit clairement');await btn(p,'شنو كيقول Stockfish');assert(await until(p,()=>/الأحسن: /.test(document.querySelector('.pvc').textContent)),'Stockfish répond hors de l’arbre');
await p.evaluate(()=>{const v=PV.cxb[PV.cxb.length-1];v.p=['e2e4','c7c5'];PV.rr()});await btn(p,'تعلم هاد الخط');assert(/Sicilian Defense/.test(await txt(p)),'apprendre depuis l’explorateur');
// depuis ses parties Chess.com
await p.evaluate(()=>{cxOp().opg=[{id:'a',e:1,me:1,n:'Kings Pawn Opening',r:'win',u:'e2e4 e7e5'},{id:'b',e:1,me:-1,n:'Caro Kann Defense',r:'loss',u:'e2e4 c7c6'}];PV.cxs='train';PV.cxm={m:'op'};PV.go('x')});await btn(p,'Caro Kann');assert(/كارو كان/.test(await txt(p)),'une ouverture de ses parties mène à sa famille');
await p.evaluate(()=>{PV.cxs='train';PV.cxm={m:'op'};PV.go('x')});await btn(p,'Kings Pawn');assert(/بيدق الملك/.test(await txt(p)),'nom sans apostrophe reconnu');
for(const v of [{v:'h'},{v:'f',k:"King's Gambit Accepted"},{v:'x',p:[]}])assert(await p.evaluate(v=>{PV.cxb=[{v:'h'},v];PV.rr();return document.querySelector('.pvc').scrollWidth<=innerWidth},v),'rien ne déborde : '+v.v);
assert(!p.errs.length,'aucune erreur de page');await br.close()})().catch(e=>{console.log('ERR',e);process.exit(1)});
