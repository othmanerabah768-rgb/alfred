/* Petits outils communs, fenêtres, session cloud (Supabase). */
/* Heure juste même si l’horloge du téléphone est mauvaise (Maroc revenu à GMT le 20/09/2026 : horloge changée à la main, ou ancien fuseau +1 du navigateur).
   L’heure vient de l’en-tête Date de notre propre site ; l’écart est gardé pour les ouvertures sans connexion. Tout Alfred passe par new Date() et Date.now(), corrigés ici.
   Date.brut : horloge du téléphone, pour la session partagée avec OSS (qui, lui, n’est pas corrigé). */
const alHeure={dt:0,
fuseau(D,t){let z='';try{z=Intl.DateTimeFormat().resolvedOptions().timeZone}catch(_){}return /Casablanca|El_Aaiun/.test(z)&&t>=Date.UTC(2026,8,21)?new D(t).getTimezoneOffset()*6e4:0},
async lire(){const a=Date.brut();let r;try{r=await fetch('manifest.webmanifest?h='+a,{method:'HEAD',cache:'no-store'})}catch(_){return}const b=Date.brut(),s=Date.parse(r.headers.get('date')||'');if(!r.ok||!s||b-a>8000)return;
let d=s+500-(a+b)/2;if(Math.abs(d)<12e4)d=0;d+=alHeure.fuseau(alHeure.D,s);d=Math.round(d/1000)*1000;if(Math.abs(d-alHeure.dt)<6e4)return;alHeure.dt=d;try{localStorage.setItem('alf-dt',String(d))}catch(_){}
if(typeof PV!=='undefined'&&PV.d&&!$('.pvs')&&PV.rr){PV.rr();pvSv()}}};
(()=>{const D=alHeure.D=Date;try{alHeure.dt=+localStorage.getItem('alf-dt')||0}catch(_){}
class Heure extends D{constructor(...a){if(a.length)super(...a);else super(D.now()+alHeure.dt)}static now(){return D.now()+alHeure.dt}static [Symbol.hasInstance](x){return x instanceof D}}Heure.brut=()=>D.now();globalThis.Date=Heure;
alHeure.lire();document.addEventListener('visibilitychange',()=>{if(!document.hidden)alHeure.lire()})})();
<<<<<<< HEAD
const BUILD='3.8';
=======
const BUILD='3.8';
>>>>>>> origin/main
const $=s=>document.querySelector(s);
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const alIso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const today=()=>alIso(new Date());
const addD=(s,n)=>{const [y,m,d]=s.split('-').map(Number);return alIso(new Date(y,m-1,d+n))};
const nrm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const pvoMe=()=>(typeof PV!=='undefined'&&PV.d&&PV.d.me)||'Othman';
/* messages : dans #pv, au-dessus de tout le reste */
let _tt=0;
function toast(m,undo){let e=$('#toast');if(!e){e=el('div');e.id='toast';e.setAttribute('role','status');document.body.appendChild(e)}e.textContent='';const s=el('span',null,m);s.dir='auto';e.append(s);if(undo){const b=el('button',null,'رجعها');b.type='button';b.onclick=()=>{e.classList.remove('on');undo()};e.append(b)}e.classList.toggle('u',!!undo);e.classList.add('on');clearTimeout(_tt);_tt=setTimeout(()=>e.classList.remove('on'),undo?5000:2400)}
function alDlg(m,btns){const o=$('#pv')||document.body,w=el('div','pvs ald'),p=el('div','pvsp');w.setAttribute('role','dialog');String(m).split('\n').forEach(l=>{const d=el('p','pvp',l);d.dir='auto';p.appendChild(d)});const f=el('div','pvf');btns.forEach(([l,c,fn])=>{const b=el('button','pvb '+(c||''),l);b.onclick=()=>{w.remove();if(fn)fn()};f.appendChild(b)});p.appendChild(f);w.appendChild(p);o.appendChild(w);return w}
const info=m=>alDlg(m,[['OK','']]);
const ask=(m,ok,lab)=>alDlg(m,[[lab||'آه','',ok],['لا، بلاش','g']]);
function confetti(){if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;const w=el('div','alcf');for(let i=0;i<36;i++){const s=el('i');s.style.cssText='left:'+Math.random()*100+'%;background:'+['#d8b25c','#f3e3b8','#6fbf9a','#b4533c'][i%4]+';animation-delay:'+Math.random()*.4+'s;transform:rotate('+Math.random()*360+'deg)';w.appendChild(s)}document.body.appendChild(w);setTimeout(()=>w.remove(),2600)}
/* fichier de « dir » (coran, academie) : gardé sur le téléphone (cache « <dir>-alfred ») et refusé si son empreinte n’est pas h */
async function alLire(dir,n,h){const u=dir+'/'+n+'?'+h.slice(0,12),bon=async b=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',b))].map(x=>x.toString(16).padStart(2,'0')).join('')===h;
const c=await caches.open(dir+'-alfred').catch(()=>null),g=c&&await c.match(u);if(g){const b=await g.arrayBuffer();if(await bon(b))return b;await c.delete(u)}
for(const m of ['default','reload']){const r=await fetch(u,{cache:m});if(!r.ok)throw new Error('الإنترنت');const b=await r.arrayBuffer();if(!await bon(b))continue;
if(c){for(const k of await c.keys())if(new URL(k.url).pathname.endsWith('/'+dir+'/'+n))await c.delete(k);await c.put(u,new Response(b)).catch(()=>{})}return b}throw new Error('empreinte')}
/* ---- compte cloud : même projet et même session qu’OSS (même adresse web, donc même stockage du téléphone) ---- */
const SB={url:'https://gxemyngyizlpebfhfeil.supabase.co',key:'sb_publishable_Ht5r0tItJ92Y5fYVxDYJ9A_mob66cDr'};
const sess=()=>{try{return JSON.parse(localStorage.getItem('oss-sess')||'null')}catch(_){return null}};
const alSessSet=(j,em)=>localStorage.setItem('oss-sess',JSON.stringify({at:j.access_token,rt:j.refresh_token,exp:Date.brut()+j.expires_in*1000,em}));
let _tokP=null;
/* on ne déconnecte que si le serveur refuse vraiment la session, et que personne d’autre (OSS ouvert à côté) ne l’a renouvelée entre-temps */
async function sbTok(){const s=sess();if(!s)throw {code:'auth'};if(Date.brut()<s.exp-60000)return s.at;if(_tokP)return _tokP;
/* verrou : une seule fenêtre d’Alfred à la fois renouvelle la session */
/* une autre fenêtre gelée peut garder le verrou : après 8 s on passe sans lui */
const seul=f=>{if(!navigator.locks)return f();const ac=new AbortController(),t=setTimeout(()=>ac.abort(),8000);let pris=0;return navigator.locks.request('oss-tok',{signal:ac.signal},()=>{pris=1;clearTimeout(t);return f()}).catch(e=>{clearTimeout(t);if(!pris&&e&&e.name==='AbortError')return f();throw e})};
_tokP=seul(async()=>{const n=sess();if(!n)throw {code:'auth'};if(n.rt!==s.rt&&Date.brut()<n.exp-60000)return n.at;const r=await iaFetch(SB.url+'/auth/v1/token?grant_type=refresh_token',{_to:15000,method:'POST',headers:{apikey:SB.key,'Content-Type':'application/json'},body:JSON.stringify({refresh_token:s.rt})});
if(!r.ok){const c=sess();if(c&&c.rt!==s.rt&&Date.brut()<c.exp-60000)return c.at;if([400,401,403].includes(r.status)){if(c&&c.rt===s.rt)localStorage.removeItem('oss-sess');throw {code:'auth'}}throw {code:'net',txt:'السيرفر ما خدامش ('+r.status+')'}}
const j=await r.json();alSessSet(j,s.em);return j.access_token});try{return await _tokP}finally{_tokP=null}}
async function sbUid(){const t=await sbTok();return JSON.parse(atob(t.split('.')[1].replace(/-/g,'+').replace(/_/g,'/'))).sub}
async function sbFetch(path,opt){const tk=await sbTok(),r=await fetch(SB.url+'/rest/v1/'+path,Object.assign({},opt,{headers:Object.assign({apikey:SB.key,Authorization:'Bearer '+tk,'Content-Type':'application/json'},(opt&&opt.headers)||{})}));
if(!r.ok){const t=await r.text().catch(()=>'');throw {code:r.status,txt:t}}return r.json()}
async function sbLogin(em,pw){const r=await fetch(SB.url+'/auth/v1/token?grant_type=password',{method:'POST',headers:{apikey:SB.key,'Content-Type':'application/json'},body:JSON.stringify({email:em,password:pw})});
const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.error_description||j.msg||j.message||('خطأ '+r.status));alSessSet(j,em)}
