// القصر : les six animaux (chouette, chat, cheval, faucon, chien, écureuil).
const {chromium,assert,phone,A,wait,shot}=require('./outils.cjs');
const JOUR=()=>({v:1,at:new Date().toISOString(),une:{t:'خبر اليوم الأول فالجريدة',d:'',s:'هسبريس',q:new Date().toISOString(),l:'https://ex.ma/1',n:3,r:'ma'},s:[{k:'ma',a:[{t:'خبر من المغرب',d:'ملخص',s:'لكم',q:new Date().toISOString(),l:'https://ex.ma/2',n:2}]}]});
const heure=(p,h)=>p.evaluate(h=>{window.qsNuit=undefined;Date.prototype.getHours=function(){return h}},h);
(async()=>{const br=await chromium.launch();const p=await phone(br,{sess:false,motion:true,jarida:JOUR});await p.goto(A);await p.waitForSelector('.algb .pvb');await heure(p,14);
await p.evaluate(async()=>{await pvCreate('code-test-1',true);pvoOz().rd=today();alEnter(document.getElementById('pv'))});
/* ---- le chat ---- */
await p.waitForSelector('.jah .qsc');const geste=s=>p.evaluate(s=>document.querySelector(s).dataset.g||'',s),joue=()=>p.evaluate(()=>document.getAnimations().filter(a=>a.animationName&&a.playState==='running'&&a.effect.target.closest('.qs')).length);
await p.evaluate(()=>document.querySelector('.pvc').scrollTop=0);await wait(300);const loin=await p.evaluate(()=>{const r=document.querySelector('.qsc').getBoundingClientRect();return r.top>innerHeight});if(loin)assert(await joue()===0,'chat hors de l’écran : immobile');
await p.locator('.qsc').scrollIntoViewIfNeeded();await wait(400);assert(await joue()>0,'à l’écran, il respire');assert(await geste('.qsc')==='','il dort');
await p.evaluate(()=>{const b=document.querySelector('.pvc');b.scrollTop+=document.querySelector('.jah').getBoundingClientRect().top-260});await wait(500);await shot(p,'qasr-1-chat-dort');
assert(await p.evaluate(async()=>{const L=[...Object.keys(QS_P),'livres','pile'];return (await Promise.all(L.map(k=>new Promise(ok=>{const i=new Image();i.onload=()=>ok(1);i.onerror=()=>ok(0);i.src=qsSrc(k)})))).every(Boolean)}),'toutes les pièces du dessin existent');
const tape=async()=>{const r=await p.locator('.qsc').boundingBox();await p.touchscreen.tap(r.x+r.width*.6,r.y+r.height*.45)};
const V=[];for(let i=0;i<4;i++){await tape();V.push(await geste('.qsc'));if(!i){await wait(1300);await shot(p,'qasr-2-chat-reveille')}}
assert(new Set(V).size===4&&!V.includes(''),'quatre réveils différents : '+V);assert(!await p.locator('.jarida').count(),'toucher le chat n’ouvre pas le journal');
await p.waitForFunction(()=>!document.querySelector('.qsc').dataset.g,null,{timeout:9000});assert(true,'il se rendort');
await wait(900);assert(await p.evaluate(()=>{const o=c=>+getComputedStyle(document.querySelector('.qsc '+c)).opacity;return o('.qso')===1&&o('.qtc')===0&&o('.qpb')===0&&o('.qbr')===0}),'endormi : une seule tête, pas de patte en trop');
await p.evaluate(()=>document.querySelector('.qsc')._fait('baille',9000));await wait(1700);assert(await p.evaluate(()=>{const o=c=>+getComputedStyle(document.querySelector('.qsc '+c)).opacity;return o('.qso')===0&&o('.qtc')===1&&o('.qri')===1&&o('.qbr')===1&&o('.qpb')===0}),'il bâille, patte levée, sans double');await shot(p,'qasr-2b-chat-baille');
await heure(p,23);await tape();assert(await geste('.qsc')==='oeil','la nuit : un œil');await heure(p,14);
/* (l’encre du titre commence à 12 % de sa ligne) la queue ne cache ni le titre ni la date, et le journal s’ouvre toujours */
assert(await p.evaluate(()=>{const q=document.querySelector('.qsc .qqu').getBoundingClientRect();return [...document.querySelectorAll('.jaf .jamast,.jaf .jadt span')].every(e=>{const g=document.createRange();g.selectNodeContents(e);const r=g.getBoundingClientRect();return r.left>=q.right-6||r.right<=q.left||r.top+r.height*.12>=q.bottom||r.bottom<=q.top})}),'la queue ne cache pas le texte');
{const r=await p.locator('.jaf').boundingBox();await p.touchscreen.tap(r.x+30,r.y+16);await p.waitForSelector('.jarida')}await wait(300);assert(await joue()===0,'journal ouvert : le chat ne bouge plus');await p.evaluate(()=>alBack());
await p.evaluate(()=>{window._c=document.querySelector('.qsc');document.querySelector('.jah')._dr()});assert(await p.evaluate(()=>document.querySelector('.qsc')===_c&&document.querySelectorAll('.qsc').length===1),'une nouvelle édition garde le même chat');
/* ---- la chouette ---- */
await p.evaluate(()=>PV.go('ac'));await p.waitForSelector('.qsr .qsb');await wait(500);await shot(p,'qasr-3-chouette');
for(const w of [320,390]){await p.setViewportSize({width:w,height:844});assert(await p.evaluate(()=>{const W=innerWidth;return [...document.querySelectorAll('.qsr .qsl,.qsr .qsp,.qsr .qsb')].every(e=>{const r=e.getBoundingClientRect();return r.left>=0&&r.right<=W})&&document.querySelector('.qsl').getBoundingClientRect().left>document.querySelector('.qsp').getBoundingClientRect().right}),w+' px : tout tient')}
await p.click('.qsr .qsb');assert(await geste('.qsr .qsb')==='tour','touchée : elle tourne la tête');
await p.evaluate(()=>acLecon(acTout[0]));await p.waitForSelector('.acph .qsb.lit');await wait(700);await shot(p,'qasr-4-lecon');assert(await p.evaluate(()=>document.querySelector('.qsr .qsb').getAnimations({subtree:true}).every(a=>!a.animationName||a.playState==='paused')/* un court fondu de fin de geste ne compte pas */),'sous la leçon, celle du dessous est arrêtée');await p.evaluate(()=>alBack());
await p.evaluate(()=>acQuiz(acStd('45')));const rep=bon=>p.evaluate(b=>{const x=QREG.isoq.find(q=>bdx(q[0])===document.querySelector('.acp .gmqt').textContent);document.querySelectorAll('.acp .gmo')[b?x[2]:(x[2]+1)%x[1].length].click()},bon);
await rep(true);assert(await geste('.acph .qsb')==='content','bonne réponse : elle fête');await wait(250);await shot(p,'qasr-5-bravo');await p.evaluate(()=>document.querySelector('.acp .gmnx').click());await rep(false);assert(await geste('.acph .qsb')==='penche','mauvaise réponse : elle penche la tête');await p.evaluate(()=>alBack());
/* la question du jour, sur la page elle-même */
await p.evaluate(()=>{acEt().t='j';PV.rr()});await p.locator('.acd .gmo').first().click();assert(['content','penche'].includes(await geste('.qsr .qsb')),'question du jour : elle réagit');
/* ---- les quatre autres : là où ils vivent, chaque toucher donne un autre geste, et rien ne les cache ---- */
await p.evaluate(()=>{const D=PV.d;D.gm={L:[{k:'lol',n:'League of Legends',kind:'lol'}],c:{},fav:{}};D.jr=[{id:'b',d:today(),m:'😄',t:'نهار زوين'}];D.goals=[{id:'g',n:'سفر',target:5000,by:'',dep:[{d:today(),a:1500}]}]});
const va=async(k,o,s,n,img)=>{await p.evaluate(([k,o])=>{PV.go(k);if(o){Object.assign(PV,o);PV.rr()}},[k,o]);await p.locator(s).scrollIntoViewIfNeeded();await wait(700);await shot(p,img);const G=[];for(let i=0;i<n;i++){await p.locator(s).click();G.push(await geste(s))}assert(new Set(G).size===n&&!G.includes(''),s+' : '+G);assert(await joue()>0,s+' bouge à l’écran');assert(await p.evaluate(s=>{const r=document.querySelector(s).getBoundingClientRect();return r.left>=0&&r.right<=innerWidth},s),s+' tient dans l’écran')};
await va('c',null,'.qsg .qsd',3,'qasr-6-chien');await va('g',null,'.qsh .qsf',3,'qasr-7-faucon');await va('j',null,'.jrh .qsj',2,'qasr-8-cheval');await va('j',{jv:1},'.jrpg.tb>.qsj',3,'qasr-9-cheval-table');await va('m',{sub:'ap'},'.pvhero .qse',3,'qasr-10-ecureuil');await va('m',{sub:'ep'},'.qse.ep',3,'qasr-11-ecureuil-epargne');
/* l’argent mis de côté : il cache un gland, au moment de l’enregistrement seulement */
await p.evaluate(()=>{PV.rr()});assert(await geste('.qse.ep')==='','un redessin ne lance rien');await p.evaluate(()=>{pvGoalForm(PV.d.goals[0],()=>PV.rr());const I=document.querySelectorAll('#pv .pvs input');I[I.length-1].value='200';document.querySelector('#pv .pvs .pvf .pvb').click()});assert(await geste('.qse.ep')==='cache','mis de côté : il cache un gland');
/* le faucon vole une fois par build ouvert, sans gêner le doigt */
await p.evaluate(()=>PV.go('g'));await p.evaluate(()=>{PV.gv={k:'lol',ch:'Zed',cn:'Zed'};PV.rr()});assert(await p.evaluate(()=>{const v=document.querySelector('.qsw'),r=v.getBoundingClientRect();return r.height===innerHeight&&getComputedStyle(v).pointerEvents==='none'}),'il traverse tout l’écran');
await wait(700);await shot(p,'qasr-13-vol');await wait(1900);assert(!await p.locator('.qsw').count(),'puis il disparaît');await p.evaluate(()=>PV.rr());assert(!await p.locator('.qsw').count(),'même page redessinée : il ne revole pas');
/* ---- pas d’animal au Coran ---- */
await p.evaluate(()=>PV.go('q'));await wait(400);assert(!await p.locator('.qs').count(),'aucun animal dans la section Coran');
/* mauvais code à l’entrée : le chien aboie, puis s’en va */
await p.evaluate(()=>alGate(document.getElementById('pv')));await p.waitForSelector('.algb input');await p.fill('.algb input','mauvais');await p.press('.algb input','Enter');await p.waitForSelector('.qsv [data-g=aboie]',{timeout:20000});await wait(600);await shot(p,'qasr-12-mauvais-code');await wait(2600);assert(!await p.locator('.qsv').count(),'il repart tout seul');
assert(!p.errs.length,'aucune erreur '+p.errs);await br.close()})().catch(e=>{console.log('ERR',e);process.exit(1)});
