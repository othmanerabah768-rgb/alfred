/* Petits outils communs, fenêtres, session cloud (Supabase). */
const BUILD='2.4';
const $=s=>document.querySelector(s);
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const alIso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const today=()=>alIso(new Date());
const addD=(s,n)=>{const [y,m,d]=s.split('-').map(Number);return alIso(new Date(y,m-1,d+n))};
const nrm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const pvoMe=()=>(typeof PV!=='undefined'&&PV.d&&PV.d.me)||'Othman';
/* messages : dans #pv, au-dessus de tout le reste */
let _tt=0;
function toast(m){let e=$('#toast');if(!e){e=el('div');e.id='toast';e.setAttribute('role','status');document.body.appendChild(e)}e.textContent=m;e.dir='auto';e.classList.add('on');clearTimeout(_tt);_tt=setTimeout(()=>e.classList.remove('on'),2400)}
function alDlg(m,btns){const o=$('#pv')||document.body,w=el('div','pvs ald'),p=el('div','pvsp');w.setAttribute('role','dialog');String(m).split('\n').forEach(l=>{const d=el('p','pvp',l);d.dir='auto';p.appendChild(d)});const f=el('div','pvf');btns.forEach(([l,c,fn])=>{const b=el('button','pvb '+(c||''),l);b.onclick=()=>{w.remove();if(fn)fn()};f.appendChild(b)});p.appendChild(f);w.appendChild(p);o.appendChild(w);return w}
const info=m=>alDlg(m,[['OK','']]);
const ask=(m,ok,lab)=>alDlg(m,[[lab||'Oui','',ok],['Annuler','g']]);
function confetti(){if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;const w=el('div','alcf');for(let i=0;i<36;i++){const s=el('i');s.style.cssText='left:'+Math.random()*100+'%;background:'+['#d8b25c','#f3e3b8','#6fbf9a','#b4533c'][i%4]+';animation-delay:'+Math.random()*.4+'s;transform:rotate('+Math.random()*360+'deg)';w.appendChild(s)}document.body.appendChild(w);setTimeout(()=>w.remove(),2600)}
/* ---- compte cloud : même projet et même session qu’OSS (même adresse web, donc même stockage du téléphone) ---- */
const SB={url:'https://gxemyngyizlpebfhfeil.supabase.co',key:'sb_publishable_Ht5r0tItJ92Y5fYVxDYJ9A_mob66cDr'};
const sess=()=>{try{return JSON.parse(localStorage.getItem('oss-sess')||'null')}catch(_){return null}};
const alSessSet=(j,em)=>localStorage.setItem('oss-sess',JSON.stringify({at:j.access_token,rt:j.refresh_token,exp:Date.now()+j.expires_in*1000,em}));
let _tokP=null;
/* on ne déconnecte que si le serveur refuse vraiment la session, et que personne d’autre (OSS ouvert à côté) ne l’a renouvelée entre-temps */
async function sbTok(){const s=sess();if(!s)throw {code:'auth'};if(Date.now()<s.exp-60000)return s.at;if(_tokP)return _tokP;
/* verrou : une seule fenêtre d’Alfred à la fois renouvelle la session */
const seul=f=>navigator.locks?navigator.locks.request('oss-tok',f):f();
_tokP=seul(async()=>{const n=sess();if(!n)throw {code:'auth'};if(n.rt!==s.rt&&Date.now()<n.exp-60000)return n.at;const r=await fetch(SB.url+'/auth/v1/token?grant_type=refresh_token',{method:'POST',headers:{apikey:SB.key,'Content-Type':'application/json'},body:JSON.stringify({refresh_token:s.rt})});
if(!r.ok){const c=sess();if(c&&c.rt!==s.rt&&Date.now()<c.exp-60000)return c.at;if([400,401,403].includes(r.status)){if(c&&c.rt===s.rt)localStorage.removeItem('oss-sess');throw {code:'auth'}}throw {code:'net',txt:'Serveur indisponible ('+r.status+')'}}
const j=await r.json();alSessSet(j,s.em);return j.access_token});try{return await _tokP}finally{_tokP=null}}
async function sbUid(){const t=await sbTok();return JSON.parse(atob(t.split('.')[1].replace(/-/g,'+').replace(/_/g,'/'))).sub}
async function sbFetch(path,opt){const tk=await sbTok(),r=await fetch(SB.url+'/rest/v1/'+path,Object.assign({},opt,{headers:Object.assign({apikey:SB.key,Authorization:'Bearer '+tk,'Content-Type':'application/json'},(opt&&opt.headers)||{})}));
if(!r.ok){const t=await r.text().catch(()=>'');throw {code:r.status,txt:t}}return r.json()}
async function sbLogin(em,pw){const r=await fetch(SB.url+'/auth/v1/token?grant_type=password',{method:'POST',headers:{apikey:SB.key,'Content-Type':'application/json'},body:JSON.stringify({email:em,password:pw})});
const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.error_description||j.msg||j.message||('Erreur '+r.status));alSessSet(j,em)}
