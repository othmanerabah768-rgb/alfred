// « كيفكر » finit toujours : réponse commencée puis coupée, verrou de session gardé par une fenêtre gelée, IA muette. Et aucun gros fichier ouvert pendant l’attente.
const {chromium,assert,phone,A,TOK}=require('./outils.cjs'),http=require('http');
(async()=>{const cors={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*'};let mode='corps',N=0;const REP={candidates:[{content:{parts:[{text:'{"m":"x","k":"hdra","h":"calme","r":"خود نفس، ونبداو بحاجة وحدة.","mem":"","w":"","c":""}'}]}}]};
const srv=http.createServer((q,r)=>{if(q.method==='OPTIONS'){r.writeHead(200,cors);return r.end()}if(/token/.test(q.url)){r.writeHead(200,{...cors,'content-type':'application/json'});return r.end(JSON.stringify({access_token:TOK,refresh_token:'r2',expires_in:3600}))}
 if(!/functions/.test(q.url)){r.writeHead(200,cors);return r.end('{}')}N++;if(mode==='muet')return;r.writeHead(200,{...cors,'content-type':'application/json'});if(mode==='corps')return r.write('{"candidates":[');r.end(JSON.stringify(REP))});
await new Promise(z=>srv.listen(0,z));const port=srv.address().port,br=await chromium.launch(),p=await phone(br,{});p.setDefaultTimeout(20000);const lus=[];p.on('request',r=>{if(/\/(academie|coran)\//.test(r.url()))lus.push(r.url())});
await p.addInitScript(()=>localStorage.setItem('oss-ia',JSON.stringify({p:'gem',srv:1,gems:1})));await p.goto(A);await p.waitForSelector('.algb .pvb.g');
await p.evaluate(async u=>{await pvCreate('code-att-12',true);alEnter(document.getElementById('pv'));SB.url=u},'http://127.0.0.1:'+port);await p.context().unroute(/^https?:\/\/(?!localhost)/);await p.context().route(/^https:\/\//,r=>r.abort());await p.click('.alnav');
const ask=async q=>{const t=Date.now();N=0;lus.length=0;await p.evaluate(()=>{PV.d.oz.h=[];iaSrv.ko=0;iaSrv.er=null});await p.fill('.pvoc textarea',q);await p.click('.pvoc .pvoin .pvb');await p.waitForFunction(()=>!AL_JOB&&PV.d.oz.h.length>1);return Object.assign(await p.evaluate(()=>PV.d.oz.h[PV.d.oz.h.length-1]),{s:Date.now()-t})};
// 1. en-têtes reçus, corps jamais fini
assert(await p.evaluate(u=>iaFetch(u+'/functions/v1/ia',{method:'POST',body:'{}',_to:500}).then(()=>'ok',e=>e.name),'http://127.0.0.1:'+port)==='AbortError','le délai couvre le corps de la réponse');
await p.evaluate(()=>{HD_TO=400;AL_LIM=2500});let m=await ask('عييت بزاف من الخدمة وما عندي حتى فلوس');assert(m.err&&m.cp&&m.s<6000,'réponse coupée au milieu : message et bouton ('+m.s+' ms)');assert(N>1,'l’autre modèle a été essayé');
// 2. rien ne répond
mode='muet';m=await ask('عييت بزاف من الخدمة');assert(m.err&&m.cp&&m.s<6000,'IA muette : la question finit quand même');const n=N;await p.waitForTimeout(1500);assert(!await p.locator('.pvoc .pvow').count()&&N<=n+1&&!await p.evaluate(()=>document.querySelector('.pvoc .pvoin .pvb').disabled),'on peut écrire de nouveau');
// 3. verrou jamais rendu
mode='ok';await p.evaluate(()=>{HD_TO=15000;AL_LIM=75000;navigator.locks.request('oss-tok',()=>new Promise(()=>{}));localStorage.setItem('oss-sess',JSON.stringify({at:'x',rt:'r',exp:0}))});m=await ask('عييت بزاف من الخدمة وما عندي حتى فلوس');assert(!m.err&&/نفس/.test(m.t)&&m.s<14000,'verrou gardé par une autre fenêtre : réponse quand même ('+m.s+' ms)');
// 4. message ordinaire : rapide, sans gros fichier
await p.evaluate(()=>localStorage.setItem('oss-sess',JSON.stringify({at:'x',rt:'r',exp:Date.now()+1e9})));m=await ask('عييت بزاف من الخدمة وما عندي حتى فلوس');assert(!m.err&&!lus.length&&m.s<1500,'aucun gros fichier ouvert avant de répondre ('+m.s+' ms) '+lus.join(' '));
assert(!p.errs.length,'aucune erreur de page');await br.close();srv.close();srv.closeAllConnections()})().catch(e=>{console.log('ERR',e);process.exit(1)});
