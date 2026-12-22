// Portraits des champions : une panne de Riot ne les fait plus disparaître, et ils restent sur le téléphone.
const fs=require('fs'),path=require('path'),{chromium,assert,phone,A,wait,shot}=require('./outils.cjs');
const PNG=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=','base64'),DD='https://ddragon.leagueoflegends.com',L=[['Ahri','Ahri','Mage'],['DrMundo','Dr. Mundo','Fighter'],['Yasuo','Yasuo','Fighter']].map(x=>[...x,DD+'/cdn/16.24.1/img/champion/'+x[0]+'.png']);
(async()=>{const br=await chromium.launch(),p=await phone(br,{sess:false,ai:()=>'مزيان'});let dd=0,wk=1;const W=[];
await p.route(DD+'/**',r=>dd?r.fulfill({contentType:'image/png',body:PNG}):r.abort());await p.route('https://wiki.leagueoflegends.com/**',r=>{W.push(decodeURIComponent(r.request().url()));return wk&&/FilePath/.test(r.request().url())?r.fulfill({contentType:'image/png',body:PNG}):r.abort()});
await p.goto(A);await p.waitForSelector('.algb .pvb.g');await p.evaluate(async L=>{await pvCreate('code-img-1',true);pvgAdd('League of Legends');const G=pvgD();G.lol={v:'16.24.1',d:today(),ch:L};alEnter(document.getElementById('pv'));PV.go('g');PV.gv={k:'league of legends'};PV.rr()},L);
const n=()=>p.evaluate(()=>[[...document.querySelectorAll('.pvgc img')].filter(i=>i.naturalWidth).length,document.querySelectorAll('.pvgc .pvgph').length]);
await p.waitForSelector('.pvgc');await p.evaluate(()=>document.querySelector('.pvgch').scrollIntoView());await wait(500);
assert(String(await n())==='3,0','Riot en panne : portraits du wiki '+await n());assert(W.some(u=>/Dr\._Mundo_OriginalSquare\.png/.test(u)),'nom du fichier du wiki');
wk=0;/* d’autres noms : le navigateur garde les premières images */await p.evaluate(()=>{pvgD().lol.ch=[['Annie','Annie'],['Ashe','Ashe'],['Garen','Garen']].map(([a,b])=>[a,b,'Mage','https://ddragon.leagueoflegends.com/cdn/16.24.1/img/champion/'+a+'.png']);PV.rr()});await wait(200);await p.evaluate(()=>document.querySelector('.pvgch').scrollIntoView());await wait(2300);assert(String(await n())==='0,3','tout en panne : initiales '+await n());await shot(p,'50-initiales');
dd=1;await p.evaluate(()=>dispatchEvent(new Event('online')));await wait(500);assert(String(await n())==='3,0','réseau revenu : portraits '+await n());
// service worker : le vrai code de sw.js, avec un faux cache
const M=new Map(),same=(a,b)=>a.split('?')[0]===b.split('?')[0];let net=1,hits=0,on={};
const c={match:async(k,o)=>{for(const [x,v] of M)if(o?same(x,k):x===k)return v},put:async(k,v)=>void M.set(k,v),delete:async k=>{for(const x of [...M.keys()])if(same(x,k))M.delete(x)}};
new Function('self','caches','fetch','Response','location',fs.readFileSync(path.join(__dirname,'../sw.js'),'utf8'))({addEventListener:(k,f)=>on[k]=f},{open:async()=>c},async()=>{hits++;if(!net)throw 0;return {ok:true,clone(){return this}}},{error:()=>'erreur'},{origin:'http://localhost'});
const ask=async u=>{let r;on.fetch({request:{url:u,method:'GET'},respondWith:x=>r=x});return r},I=v=>DD+'/cdn/'+v+'/img/champion/Ahri.png';
await ask(I('16.24.1'));net=0;assert((await ask(I('16.24.1'))).ok&&hits===1,'deuxième fois : depuis le téléphone, sans réseau');assert((await ask(I('16.25.1'))).ok,'nouveau patch sans réseau : ancienne image');net=1;await ask(I('16.25.1'));assert(M.size===1,'une seule image par champion');
assert(await ask(DD+'/api/versions.json')===undefined,'le reste passe normalement');assert(!p.errs.length,'aucune erreur');await br.close()})().catch(e=>{console.log('FAIL',e);process.exit(1)});
