// Échecs : « الافتتاحات ديالي », suite contre Stockfish, sorties de ligne dans ses parties.
const {chromium,assert,phone,A,wait,shot}=require('./outils.cjs');
const until=(p,f,t)=>p.waitForFunction(f,null,{timeout:t||20000}).then(()=>true,()=>false);
const btn=(p,re)=>p.evaluate(s=>{const b=[...document.querySelectorAll('.pvc button')].find(b=>new RegExp(s).test(b.textContent));if(!b)throw new Error('bouton absent '+s);b.click()},re);
const txt=p=>p.evaluate(()=>document.querySelector('.pvc').innerText.replace(/[\u2066\u2069\u200F\uFE0E]/g,''));
(async()=>{const br=await chromium.launch(),p=await phone(br,{sess:false});
await p.goto(A);await p.waitForSelector('.algb .pvb.g');await p.evaluate(async()=>{await pvCreate('code-neuf-1',true);alEnter&&alEnter()}).catch(()=>{});
if(!await p.$('.pvn')){await p.reload();await p.waitForSelector('#pv.lk form input');await p.fill('#pv.lk input','code-neuf-1');await p.click('#pv.lk form .pvb');await p.waitForSelector('.pvn')}
await p.evaluate(()=>{window.uci=u=>{const f=document.querySelector('.chb .chn').textContent==='1';for(const q of[u.slice(0,2),u.slice(2,4)]){const i=q.charCodeAt(0)-97+(8-+q[1])*8;document.querySelectorAll('.chb .chs')[f?63-i:i].click()}}});
await p.evaluate(()=>PV.go('x'));await btn(p,'افتتاحات$');await until(p,()=>!!document.querySelector('.cxbr'));
// plans : toutes les propositions donnent un répertoire cohérent
const pl=await p.evaluate(()=>{const o=[];for(const s in CXRP)for(const [n,pm,f] of CXRP[s]){cxrD()[s]={n,p:pm,f};const {L,R}=cxrPlan(s),me=CXR3[s][1],bad=[],M=new Map();
if(!CXBD.N.has(n))bad.push('nom');L.forEach(l=>{const U=l.id.replace(/^b-?1 /,'').split(' ');if(cxbSan(l.V).length!==l.V.length||(l.V.length%2===1)!==(me===1)||l.V.slice(0,U.length).join()!==U.join())bad.push(l.id);let S=cxNew();l.V.forEach((u,k)=>{if((k%2===0)===(me===1)){const q=cxKey(S);if(M.has(q)&&M.get(q)!==u)bad.push('deux réponses '+l.V.slice(0,k+1).join(' ')+' / '+M.get(q));M.set(q,u)}S=cxMake(S,cxParse(S,u))});
/* aucune réponse du répertoire n’est un mauvais coup */
let i=0;l.V.forEach((u,k)=>{if(i<0)return;const c=CXBD.L[i].ch.find(c=>c[0]===u);if(c&&(k%2===0)===(me===1)&&cxbPerte(i,c[1])>=7)bad.push('faible '+l.V.slice(0,k+1).join(' '));i=c?c[1]:-1})});
o.push({s,n,k:L.length,ids:new Set(L.map(l=>l.id)).size,p0:L[0].p.toFixed(2),som:L.reduce((a,l)=>a+l.p,0).toFixed(2),bad:bad.slice(0,3)});delete cxrD()[s]}return o});
if(process.env.DBG)console.log(pl.map(x=>JSON.stringify(x)).join('\n'));
assert(pl.length===14&&pl.every(x=>x.k>=8&&x.k===x.ids&&!x.bad.length),'répertoires cohérents : une réponse par position '+JSON.stringify(pl.filter(x=>x.k<8||x.k!==x.ids||x.bad.length)));
if(process.env.DBG)console.log(await p.evaluate(()=>{const o=[];for(const [s,j] of [['w',1],['e',0],['d',0]]){const [n,pm,f]=CXRP[s][j];cxrD()[s]={n,p:pm,f};cxrPlan(s).L.slice(0,9).forEach(l=>o.push(l.p.toFixed(2)+' '+l.n+' | '+cxbSan(l.V).join(' ')));delete cxrD()[s]}return o.join('\n')}));
// choisir
assert(/ختار وحدة بالأبيض/.test(await txt(p)),'carte vide expliquée');await btn(p,'بالأبيض');await wait(100);await shot(p,'50-choix');await btn(p,'الإيطالي');assert(/الإيطالي/.test(await txt(p))&&/0\/\d+/.test(await txt(p)),'ouverture choisie');await shot(p,'51-ma-page');
await p.evaluate(()=>alBack());assert(await p.evaluate(()=>PV.cxb.length)===1,'retour à la bibliothèque');
await btn(p,'بالأسود ضد e4');await btn(p,'كارو كان');await p.evaluate(()=>alBack());
// depuis la page d’une famille
await p.evaluate(()=>{PV.cxb=[{v:'h'},{v:'f',k:'Slav Defense'}];PV.rr()});await btn(p,'ديرو ديالي');assert(await p.evaluate(()=>cxrD().d.p)==='d2d4 d7d5 c2c4 c7c6','ouverture prise depuis sa page');await p.evaluate(()=>{PV.cxb=null;PV.rr()});await shot(p,'52-carte');
assert(await p.evaluate(()=>document.querySelectorAll('.cxbl').length)>=2&&/جميع الافتتاحات/.test(await txt(p)),'la bibliothèque entière reste là');
// séance du jour : une ligne nouvelle puis des problèmes
await p.evaluate(()=>{PV.cxs='train';PV.cxm={m:'day'};PV.go('x')});assert(await until(p,()=>/خط جديد/.test(document.querySelector('.pvc').textContent)),'ligne nouvelle dans la séance du jour');assert(await p.evaluate(()=>{const b=document.querySelector('[aria-label="الحركة الجاية"]');b.click();b.click();return document.querySelectorAll('.chb .chs').length===64&&!!document.querySelector('.chb .lm')}),'la ligne défile sur l’échiquier');await shot(p,'53-jour');
const q=await p.evaluate(()=>({q:cxTr().day.q.length,V:cxrLigne(cxTr().day.q[0].slice(2)).V}));assert(q.q===8,'la séance garde 8 exercices');await btn(p,'دابا من راسي');await wait(300);
const joue=async V=>{const w=V.length%2;await wait(700);for(let i=w?0:1;i<V.length;i+=2){await p.evaluate(u=>uci(u),V[i]);await wait(1050)}return until(p,()=>!!document.querySelector('.cxok'))};
assert(await joue(q.V),'ligne du jour rejouée');assert(await p.evaluate(()=>cxTr().day.i===1&&cxTr().day.ok===1&&cxbLn().length===1),'séance avancée, ligne gardée');await btn(p,'الموالي');assert(await until(p,()=>/لقا أحسن حركة|الخصم كيلعب/.test(document.querySelector('.pvc').textContent)),'problème ensuite');
assert(await p.evaluate(()=>{const k=cxbLn()[0];cxTr().ln[k].due=cxDay();cxDayMake(cxTr());return cxTr().day.q[0]==='r:'+k&&cxTr().day.q[1]==='r:'}),'révision due mise dans la séance du lendemain');
// séance d’avant, sans rien de choisi : pas de ligne
assert(await p.evaluate(()=>{const r=cxTr().rp;cxTr().rp={};cxDayMake(cxTr());const o=!cxTr().day.q.some(x=>x.startsWith('r:'));cxTr().rp=r;return o}),'sans choix, la séance reste comme avant');
// continuer contre Stockfish
await p.evaluate(()=>{PV.cxs='ouv';PV.cxm=null;PV.cxb=[{v:'h'},{v:'l',p:['e2e4','c7c6'],n:'Caro-Kann Defense'}];PV.go('x')});const V=await p.evaluate(()=>cxbSuite(['e2e4','c7c6'],-1));await btn(p,'كمل اللعبة');
assert(await p.evaluate(()=>PV.cxs==='play'&&PV.d.chess.me===-1&&!!PV.d.chess.ouv)&&/Caro-Kann/.test(await txt(p)),'la partie part de la variante');assert(await until(p,n=>PV.d.chess.mv.length>=11),'Stockfish répond');await wait(300);await shot(p,'54-contre-stockfish');
assert(/ما كتحسبش فـ Elo/.test(await txt(p))&&V.length===10,'hors Elo, dit clairement');await p.evaluate(()=>{PV.d.chess.arch=1;[...document.querySelectorAll('.pvc button')].find(b=>/جديدة/.test(b.textContent)).click()});await wait(200);await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(b=>/^لعبة جديدة$/.test(b.textContent));if(b)b.click()});await wait(200);assert(await p.evaluate(()=>!PV.d.chess.ouv),'nouvelle partie : compte de nouveau');
// sorties de ligne
const z=await p.evaluate(()=>{const s=(t,me)=>{const U=cxPgn(t).map(cxU);return cxrSortie(U,me)};return [s('e4 c6 d4 d5 e5 c5 dxc5',-1),s('e4 e5 Nf3 f6 Nxe5',-1),s('e4 e5 Nf3 Nc6 Bb5 a6',1),s('e4 e5 Qh5 Nc6 Bc4 Nf6 Qxf7#',-1),s('e4 c6 h4 h5 Rh3 d5',-1)]});
if(process.env.DBG)console.log(JSON.stringify(z));
assert(z[0].k==='rp'&&z[0].ok==='c8f5'&&z[1].k==='bad'&&z[1].u==='f7f6'&&z[2].k==='rp'&&z[2].ok==='f1c4'&&z[3].u==='g8f6'&&z[4].k==='adv','sorties reconnues '+JSON.stringify(z));
await p.evaluate(()=>{const g=(id,me,r,t)=>({id,e:id,me,r,n:'x',u:cxPgn(t).slice(0,16).map(cxU).join(' ')});cxOp().opg=[g(1,-1,'loss','e4 e5 Nf3 f6 Nxe5 fxe5 Qh5+'),g(2,-1,'loss','e4 e5 Nf3 f6 Nxe5 d6'),g(3,1,'win','e4 e5 Nf3 Nc6 Bb5 a6'),g(4,-1,'win','e4 c6 d4 d5 e5 c5')];PV.cxs='ouv';PV.cxb=[{v:'h'}];PV.go('x')});
await btn(p,'فين خرجتي');const t=await txt(p);assert(/×2/.test(t)&&/لعبتي ♟?f6/.test(t)&&/والافتتاح ديالك كيقول/.test(t),'sorties regroupées, la plus fréquente d’abord');await shot(p,'55-sorties');
await p.evaluate(()=>document.querySelector('.cxbr').click());assert(/والأحسن هي/.test(await txt(p))&&await p.evaluate(()=>PV.cxb[PV.cxb.length-1].p.length)===3,'position montrée sur l’échiquier');await shot(p,'56-sortie');
await p.evaluate(()=>{cxOp().opg=[];PV.cxb=[{v:'h'},{v:'dv'}];PV.rr()});assert(/جيب اللعبات/.test(await txt(p)),'sans parties : dit quoi faire');
// en haut de l’analyse d’une partie
await p.evaluate(()=>{const g={mode:'ai',me:-1,mv:cxPgn('e4 e5 Nf3 f6 Nxe5 fxe5'),res:'loss'};g.an={n:6,v:2,rows:{},ev:null,sf:0};PV.cxs='rev';PV.cxv=g;PV.go('x')});assert(await until(p,()=>/لعبتي/.test(document.querySelector('.pvc').textContent)),'l’analyse dit où il est sorti');
for(const v of [{v:'rp',s:'w'},{v:'rc',s:'d'},{v:'h'}])assert(await p.evaluate(v=>{PV.cxs='ouv';PV.cxv=null;PV.cxb=[{v:'h'},v];PV.rr();return document.querySelector('.pvc').scrollWidth<=innerWidth},v),'rien ne déborde : '+v.v);
assert(!p.errs.length,'aucune erreur de page');await br.close()})().catch(e=>{console.log('ERR',e);process.exit(1)});
