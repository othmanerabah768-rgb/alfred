// Faux Supabase + aides communes.
const {chromium}=require('playwright');
const assert=(c,m)=>{if(!c){console.log('FAIL',m);process.exitCode=1}else console.log('ok  ',m)};
const b64u=o=>Buffer.from(JSON.stringify(o)).toString('base64').replace(/=+$/,'').replace(/\+/g,'-').replace(/\//g,'_');
const TOK='eyJhbGciOiJIUzI1NiJ9.'+b64u({sub:'u1'})+'.sig';
const S={rows:{},obj:{}},EXT=[],GRQ=[];
async function sb(route){const q=route.request(),u=new URL(q.url()),m=q.method(),J=(s,b)=>route.fulfill({status:s,contentType:'application/json',body:JSON.stringify(b)});
 if(u.pathname.startsWith('/storage/')){const k=u.pathname.replace(/^\/storage\/v1\/object\/(authenticated\/)?/,'');if(m==='POST'){if(k.startsWith('list/')){const b=JSON.parse(q.postData()||'{}'),pre=k.slice(5)+'/'+b.prefix;return J(200,Object.keys(S.obj).filter(x=>x.startsWith(pre)).map(x=>({name:x.slice(pre.length),metadata:{size:S.obj[x].length}})))}if(S.obj[k])return J(400,{error:'Duplicate'});S.obj[k]=q.postDataBuffer();return J(200,{})}if(m==='DELETE'){delete S.obj[k];return J(200,{})}return S.obj[k]?route.fulfill({status:200,body:S.obj[k]}):J(400,{})}
 if(u.pathname.startsWith('/auth/'))return J(200,{access_token:TOK,refresh_token:'r',expires_in:3600});
 const t=u.pathname.split('/').pop(),ws=(u.searchParams.get('ws')||'').replace('eq.',''),sel=(u.searchParams.get('select')||'').split(','),mk=r=>Object.fromEntries(sel.map(k=>[k,r[k]]));
 if(t!=='ws_state')return J(200,[]);
 if(m==='GET')return J(200,Object.values(S.rows).filter(r=>!ws||r.ws===ws).map(mk));
 const b=q.postData()?JSON.parse(q.postData()):null;
 if(m==='POST'){S.rows[b.ws]=b;return J(201,[mk(b)])}
 if(m==='PATCH'){const r=S.rows[ws];if(!r||r.updated_at!==(u.searchParams.get('updated_at')||'').replace('eq.',''))return J(200,[]);Object.assign(r,b);return J(200,[mk(r)])}
 if(m==='DELETE'){delete S.rows[ws];return J(200,[])}}
/* ai(corps) -> texte de la réponse Gemini */
async function phone(br,o){o=o||{};const c=await br.newContext({serviceWorkers:'block',viewport:o.vp||{width:390,height:844},deviceScaleFactor:process.env.SHOT?2:1,hasTouch:true,isMobile:true,reducedMotion:o.motion?'no-preference':'reduce'});
 await c.route(/^https?:\/\/(?!localhost)/,r=>{const u=new URL(r.request().url());if(u.host.endsWith('supabase.co'))return o.offCloud?r.abort():sb(r);
  if(u.host==='generativelanguage.googleapis.com'&&o.ai){const b=JSON.parse(r.request().postData()||'{}');EXT.push(JSON.stringify(b));return r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({candidates:[{content:{parts:(x=>typeof x==='string'?[{text:x}]:x)(o.ai(b))}}]})})}
  if(u.host==='api.groq.com'&&o.groq){const b=JSON.parse(r.request().postData()||'{}');GRQ.push(b);const m=o.groq(b);return r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({choices:[{message:typeof m==='string'?{content:m}:m}]})})}
  return r.fulfill({status:404,body:'{}'})});
 /* le journal change tout seul cinq fois par jour : les tests ne lisent jamais le vrai */
 await c.route(/\/jarida\/jour\.json/,r=>o.jarida?r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(o.jarida())}):r.fulfill({status:404,body:''}));
 if(o.groq)await c.addInitScript(()=>localStorage.setItem('oss-ia',JSON.stringify({p:'gem',gemk:'k',groqk:'g',groqm:'llama-3.3-70b-versatile'})));
 await c.addInitScript(([t,s])=>{if(s&&!localStorage.getItem('oss-sess')&&!localStorage.getItem('nosess'))localStorage.setItem('oss-sess',JSON.stringify({at:t,rt:'r',exp:Date.now()+1e9,em:'t@t'}));if(!localStorage.getItem('oss-ia'))localStorage.setItem('oss-ia',JSON.stringify({p:'gem',gemk:'k'}))},[TOK,o.sess!==false]);
 const p=await c.newPage();p.errs=[];p.on('pageerror',e=>{p.errs.push(e.message);console.log('pageerror',e.message)});
 /* les sections arrivent juste après l’écran du code (alReste, js/13) : les essais les attendent, sauf o.vite */
 if(!o.vite)for(const k of ['goto','reload']){const f=p[k].bind(p);p[k]=async(...a)=>{const r=await f(...a);await p.evaluate(()=>typeof alReste==='function'?alReste():0);return r}}
 return p}
const A='http://localhost:8766/alfred/',H='http://localhost:8766/hse/index.html',wait=ms=>new Promise(r=>setTimeout(r,ms));
const shot=async(p,n)=>{if(process.env.SHOT)await p.screenshot({path:process.env.SHOT+'/'+n+'.png'})};
const code=async(p,v)=>{await p.waitForSelector('#pv.lk form input');await p.fill('#pv.lk input',v);await p.click('#pv.lk form .pvb');await p.waitForFunction(()=>PV.d&&document.querySelector('.pvn')||(document.querySelector('.pvm2')||{}).textContent&&!document.querySelector('#pv.lk form .pvb').disabled,null,{timeout:20000});return p.evaluate(()=>!!PV.d)};
module.exports={chromium,assert,S,EXT,GRQ,phone,A,H,wait,shot,code,TOK};
