// القصر : la chouette de l’Académie et le chat du journal.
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
await heure(p,23);await tape();assert(await geste('.qsc')==='oeil','la nuit : un œil');await heure(p,14);
/* la queue ne cache ni le titre ni la date, et le journal s’ouvre toujours */
assert(await p.evaluate(()=>{const q=document.querySelector('.qsc .qqu').getBoundingClientRect();return [...document.querySelectorAll('.jaf .jamast,.jaf .jadt span')].every(e=>{const g=document.createRange();g.selectNodeContents(e);const r=g.getBoundingClientRect();return r.left>=q.right-6||r.right<=q.left||r.top>=q.bottom||r.bottom<=q.top})}),'la queue ne cache pas le texte');
{const r=await p.locator('.jaf').boundingBox();await p.touchscreen.tap(r.x+30,r.y+16);await p.waitForSelector('.jarida')}await wait(300);assert(await joue()===0,'journal ouvert : le chat ne bouge plus');await p.evaluate(()=>alBack());
await p.evaluate(()=>{window._c=document.querySelector('.qsc');document.querySelector('.jah')._dr()});assert(await p.evaluate(()=>document.querySelector('.qsc')===_c&&document.querySelectorAll('.qsc').length===1),'une nouvelle édition garde le même chat');
/* ---- la chouette ---- */
await p.evaluate(()=>PV.go('ac'));await p.waitForSelector('.qsr .qsb');await wait(500);await shot(p,'qasr-3-chouette');
for(const w of [320,390]){await p.setViewportSize({width:w,height:844});assert(await p.evaluate(()=>{const W=innerWidth;return [...document.querySelectorAll('.qsr .qsl,.qsr .qsp,.qsr .qsb')].every(e=>{const r=e.getBoundingClientRect();return r.left>=0&&r.right<=W})&&document.querySelector('.qsl').getBoundingClientRect().left>document.querySelector('.qsp').getBoundingClientRect().right}),w+' px : tout tient')}
await p.click('.qsr .qsb');assert(await geste('.qsr .qsb')==='tour','touchée : elle tourne la tête');
await p.evaluate(()=>acLecon(acTout[0]));await p.waitForSelector('.acph .qsb.lit');await wait(700);await shot(p,'qasr-4-lecon');assert(await p.evaluate(()=>document.querySelector('.qsr .qsb').getAnimations({subtree:true}).every(a=>a.playState==='paused')),'sous la leçon, celle du dessous est arrêtée');await p.evaluate(()=>alBack());
await p.evaluate(()=>acQuiz(acStd('45')));const rep=bon=>p.evaluate(b=>{const x=QREG.isoq.find(q=>bdx(q[0])===document.querySelector('.acp .gmqt').textContent);document.querySelectorAll('.acp .gmo')[b?x[2]:(x[2]+1)%x[1].length].click()},bon);
await rep(true);assert(await geste('.acph .qsb')==='content','bonne réponse : elle fête');await wait(250);await shot(p,'qasr-5-bravo');await p.evaluate(()=>document.querySelector('.acp .gmnx').click());await rep(false);assert(await geste('.acph .qsb')==='penche','mauvaise réponse : elle penche la tête');await p.evaluate(()=>alBack());
/* la question du jour, sur la page elle-même */
await p.evaluate(()=>{acEt().t='j';PV.rr()});await p.locator('.acd .gmo').first().click();assert(['content','penche'].includes(await geste('.qsr .qsb')),'question du jour : elle réagit');
/* ---- pas d’animal au Coran ---- */
await p.evaluate(()=>PV.go('q'));await wait(400);assert(!await p.locator('.qs').count(),'aucun animal dans la section Coran');
assert(!p.errs.length,'aucune erreur '+p.errs);await br.close()})().catch(e=>{console.log('ERR',e);process.exit(1)});
