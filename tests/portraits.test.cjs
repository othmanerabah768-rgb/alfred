// Images de LoL et Wild Rift : elles viennent de l’application, même quand le réseau bloque Riot et le wiki.
const {chromium,assert,phone,A,wait,shot}=require('./outils.cjs');
const DD='https://ddragon.leagueoflegends.com',PNG=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=','base64');
const REP=`Patch و role
- Patch: آخر تحديث هو Patch 7.3g

Runes
- Keystone: Conqueror – يمدك ب-heal وdamage في المعارك الطويلة.
- Primary (Precision):
- Courage of the Colossus – يعطي درع
- Second Wind – يعوض الـ poke

Summoner spells
- Flash – ضروري للهرب، ماشي بحال Flashy
## Build
- Black Cleaver ومن بعد Death’s Dance`;
(async()=>{const br=await chromium.launch(),p=await phone(br,{sess:false,ai:()=>'مزيان'});const EXTN=[];let net=0;
await p.route(/leagueoflegends\.com/,r=>{EXTN.push(r.request().url());return net?r.fulfill({contentType:'image/png',body:PNG}):r.abort()});
await p.goto(A);await p.waitForSelector('.algb .pvb.g');
await p.evaluate(async([DD,REP])=>{await pvCreate('code-img-1',true);pvgAdd('Wild Rift');const G=pvgD(),t=today(),I=x=>DD+'/cdn/16.24.1/img/champion/'+x+'.png';G.lol={v:'16.24.1',d:t,ch:[['Aatrox','Aatrox','Fighter',I('Aatrox')],['MonkeyKing','Wukong','Fighter',I('MonkeyKing')],['Nouveau','Nouveau','Fighter',I('Nouveau')]]};G.wr={d:t,n:['Aatrox','Wukong','Norra','Nouveau',...PVG_WR0.slice(3,64)]};
alEnter(document.getElementById('pv'));PV.go('g');PV.gv={k:'wild rift'};PV.rr();window.REP=REP},[DD,REP]);
await p.waitForSelector('.pvgc');await p.evaluate(()=>document.querySelector('.pvgch').scrollIntoView());await p.waitForSelector('.pvgc .pvgph',{timeout:8000});await wait(400);
const et=n=>p.evaluate(n=>{const c=[...document.querySelectorAll('.pvgc')].find(b=>b.textContent.endsWith(n)),i=c.querySelector('img');return i?(i.naturalWidth>40?'image':'vide'):c.querySelector('.pvgph').textContent},n);
assert(await et('Aatrox')==='image'&&await et('Wukong')==='image'&&await et('Norra')==='image','réseau bloqué : portraits de l’application');assert(await et('Nouveau')==='N','champion inconnu : son initiale');await shot(p,'50-portraits');
assert(EXTN.filter(u=>/Nouveau/.test(u)).length>=2&&!EXTN.some(u=>/Aatrox/.test(u)),'réseau demandé seulement pour ce qui manque');
net=1;await p.evaluate(()=>dispatchEvent(new Event('online')));await wait(500);assert(await p.evaluate(()=>document.querySelectorAll('.pvgc .pvgph').length)===0,'réseau revenu : portrait chargé');net=0;
// une ancienne réponse, gardée avec des adresses du wiki ou sans aucune image
// la page d’un champion, avec la réponse déjà gardée sur le téléphone
await p.evaluate(()=>{pvgD().c['essai|4']={t:REP,d:today(),web:true};const d=document.createElement('div');d.id='bl';document.querySelector('.pvc').append(d);pvgBlock(d,'essai','Build','?',()=>{},{kind:'wr',n:'Wild Rift'})});await p.waitForFunction(()=>document.querySelectorAll('#bl img').length>=6,null,{timeout:5000});assert(true,'réponse déjà gardée : les icônes reviennent sans redemander à l’IA');
await p.evaluate(()=>pvgPks('wr'));const R=im=>p.evaluate(([im])=>{const c=document.createElement('div');c.append(pvoMd(REP,pvgIm(REP,im,'wr')));document.querySelector('.pvc').prepend(c);document.querySelector('.pvc').scrollTop=0;c.className='pvcard essai';return [...c.querySelectorAll('.pvol,.pvoh')].map(d=>({t:d.textContent,n:d.querySelectorAll('img').length,loc:[...d.querySelectorAll('img')].every(i=>i.src.startsWith('data:')),dir:d.dir,h:d.classList.contains('pvoh')}))},[im]);
for(const im of [undefined,{Conqueror:'https://wiki.leagueoflegends.com/x.png'}]){const L=await R(im),g=t=>L.find(x=>x.t.includes(t));
assert(['Conqueror','Precision','Courage of the Colossus','Second Wind','Flash –','Black Cleaver'].every(t=>g(t).n>0&&g(t).loc),(im?'adresses bloquées':'sans images')+' : icônes des runes, sorts et objets');
assert(g('Conqueror').n===1&&g('Flash –').n===1,'« heal » et « Flashy » ne prennent pas d’icône');assert(g('Death').n===2,'apostrophe typographique reconnue');
assert(L.every(x=>x.dir==='rtl')&&g('Runes').h&&g('Summoner spells').h&&!g('Primary').h,'titres reconnus, tout de droite à gauche')}
await wait(200);await shot(p,'51-build');assert(await p.evaluate(()=>[...document.querySelectorAll('.essai img')].every(i=>i.naturalWidth>20)),'images lisibles');
assert(await p.evaluate(async()=>(await (await caches.open('img-alfred')).keys()).length)===3,'gardées sur le téléphone');
assert(!p.errs.length,'aucune erreur');await br.close()})().catch(e=>{console.log('FAIL',e);process.exit(1)});
