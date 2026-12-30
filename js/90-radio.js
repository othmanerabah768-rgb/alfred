/* الراديو : radios en direct. La liste vient de l’annuaire ouvert Radio Browser (domaine public), demandée par le téléphone ; rien n’est écrit en dur, sauf les serveurs.
   Seules les radios en https sont montrées : la page est en https, un flux http y est bloqué.
   Le son (RD.a) ne dépend pas de la page affichée : il continue dans toutes les sections, et quand Alfred se verrouille. Favoris : PV.d.rd = [{id,n,u:[adresses],b}].
   Dans l’application Android, Radio.java garde le téléphone éveillé pendant l’écoute (APK 1.2 et après). */
const RD_SV=['https://de1.api.radio-browser.info','https://fi1.api.radio-browser.info','https://all.api.radio-browser.info'];
const RD_L=[['ma','المغرب','countrycode=MA'],['qr','القرآن','tag=quran'],['fv','المفضلة','']];
const RD={s:null,e:'',a:null,n:0,k:0,r:0,tr:[],L:{}};
const rdFv=()=>(PV.d&&PV.d.rd)||[],rdEstFv=s=>rdFv().some(x=>x.id===s.id||x.u.some(u=>s.u.includes(u)));
const rdJoue=()=>RD.e==='joue'||RD.e==='charge';
/* ---- l’annuaire ---- */
const rdNom=n=>String(n||'').replace(/\s+/g,' ').trim().slice(0,80);
const rdCle=n=>rdNom(n).toLowerCase().replace(/\b(\d+\s*k(bps)?|mp3|aac\+?|hd|live|radio|fm|maroc|morocco)\b|[^\p{L}\p{N}]/gu,'')||rdNom(n).toLowerCase();
/* une radio inscrite plusieurs fois : une seule ligne. La qualité la plus légère à partir de 48 kbps d’abord (il écoute en 4G), les autres adresses servent de secours */
const rdPoids=b=>b>=48?b:b?900-b:500;
/* l’adresse d’origine d’abord : « url_resolved » garde souvent un jeton (zeno.fm…) périmé depuis. Elle reste en secours, et sert seule quand l’origine est une liste de lecture */
const rdAdr=x=>[...new Set([/\.(m3u|pls|asx|xspf)(\?|$)/i.test(x.url||'')?'':x.url,x.url_resolved].filter(u=>/^https:\/\//.test(u||'')))];
function rdTri(L){const M=new Map();for(const x of Array.isArray(L)?L:[]){const n=rdNom(x&&x.name);if(!n||x.lastcheckok===0||!rdAdr(x).length)continue;const c=rdCle(n),A=rdAdr(x),k=c+'|'+(x.countrycode||''),b=x.bitrate>0&&x.bitrate<400?x.bitrate:0,o=M.get(k)||{id:x.stationuuid,n,u:[],b:0,v:rdNom(x.state),p:x.countrycode||'',w:[]};M.set(k,o);for(const u of A)if(!o.w.some(y=>y[0]===u))o.w.push([u,b])}
return [...M.values()].map(({w,...o})=>{w.sort((a,b)=>rdPoids(a[1])-rdPoids(b[1]));o.u=w.slice(0,5).map(y=>y[0]);o.b=w[0][1];return o})}
const rdCherche=q=>rdDemande('search?'+q+'&hidebroken=true&order=clickcount&reverse=true&limit=120');
async function rdDemande(q){let er;for(const s of RD_SV){const c=new AbortController(),t=setTimeout(()=>c.abort(),9000);try{const r=await fetch(s+'/json/stations/'+q,{signal:c.signal});if(!r.ok)throw new Error(r.status);return rdTri(await r.json())}catch(e){er=e}finally{clearTimeout(t)}}throw er}
/* la dernière liste reçue s’ouvre tout de suite, puis elle est refaite une fois par jour */
const rdLit=k=>{try{return JSON.parse(localStorage.getItem('alf-rd2-'+k))}catch(_){return null}};
async function rdListe(k){const g=RD.L[k]||rdLit(k);if(g&&g.L.length&&g.d===today())return g.L;try{const L=await rdCherche(RD_L.find(x=>x[0]===k)[2]);if(L.length){RD.L[k]={d:today(),L};try{localStorage.setItem('alf-rd2-'+k,JSON.stringify(RD.L[k]))}catch(_){}}return L}catch(e){if(g&&g.L.length)return g.L;throw e}}
/* ---- le son ---- */
const rdApp=n=>{const A=window.AlfredAndroid;try{if(A&&A.radio)A.radio(n||'')}catch(_){}};
function rdEtat(e){if(RD.e===e)return;RD.e=e;const m=navigator.mediaSession;if(m)try{m.playbackState=rdJoue()?'playing':RD.s?'paused':'none'}catch(_){}rdVoir()}
function rdAudio(){if(RD.a)return RD.a;const a=RD.a=new Audio();a.preload='none';
a.addEventListener('playing',()=>{if(!RD.s)return;clearTimeout(RD.t);clearTimeout(RD.tp);RD.r=0;RD.vu=1;RD.tr=[];rdEtat('joue')});
a.addEventListener('waiting',()=>{if(RD.e==='joue'){rdEtat('charge');rdGarde()}});
a.addEventListener('error',()=>{if(rdJoue()&&a.getAttribute('src'))rdSuite('e'+((a.error||{}).code||''))});a.addEventListener('ended',()=>{if(rdJoue())rdSuite('f')});
/* pause venue du téléphone (appel, autre application) : il peut reprendre seul ; sinon tout s’arrête après 10 minutes */
a.addEventListener('pause',()=>{if(!rdJoue()||!a.paused||!a.getAttribute('src')||a.ended||a.error)return;clearTimeout(RD.t);rdEtat('pause');clearTimeout(RD.tp);RD.tp=setTimeout(()=>{if(RD.e==='pause')rdStop()},6e5)});
const m=navigator.mediaSession;if(m)for(const [k,f] of [['play',()=>RD.s&&rdMet(RD.s)],['pause',()=>rdStop(1)],['stop',()=>rdStop()]])try{m.setActionHandler(k,f)}catch(_){}
return a}
const rdGarde=()=>{clearTimeout(RD.t);RD.t=setTimeout(()=>{if(RD.e==='charge')rdSuite('d'+RD.a.networkState+RD.a.readyState)},10000)};
/* une adresse ne répond pas : la suivante ; toutes essayées : les adresses du jour (un favori vieillit), une fois ; puis il le dit, avec une trace courte (RD.tr : hôte et cause, e = erreur du lecteur, d = délai, f = fin) */
async function rdSuite(c){clearTimeout(RD.t);const s=RD.s,n=RD.n;if(!s)return;let h='';try{h=new URL(s.u[RD.k]).hostname.split('.').slice(0,-1).slice(-3).join('.')}catch(_){}
if(RD.tr.length<4)RD.tr.push(h+' '+c);rdEtat('charge');rdBarre();const w=RD.vu;RD.vu=0;
if(w){/* elle jouait : même adresse */RD.r=0;RD.t=setTimeout(()=>{if(RD.n===n)rdLance()},1500);return}
if(++RD.r<s.u.length){RD.k=(RD.k+1)%s.u.length;return rdLance()}
if(!RD.f&&rdId(s)){RD.f=1;let L=[];try{L=await rdDemande('byuuid/'+s.id)}catch(_){}if(RD.n!==n)return;const N=L[0]?L[0].u.filter(u=>!s.u.includes(u)):[];if(N.length){RD.s={...s,u:[...N,...s.u].slice(0,5)};const f=rdFv().find(x=>x.id===s.id);if(f){f.u=RD.s.u;pvSv()}RD.k=0;RD.r=RD.s.u.length-N.length;return rdLance()}}
rdCoupe();rdApp('');rdEtat('panne')}
const rdId=s=>/^[0-9a-f-]{36}$/.test(s.id||'');
function rdLance(){const a=rdAudio(),n=RD.n,s=RD.s;a.src=s.u[RD.k%s.u.length];rdGarde();const p=a.play();if(p)p.catch(e=>{if(RD.n===n&&e.name==='NotAllowedError'){clearTimeout(RD.t);rdEtat('pause')}})}
function rdCoupe(){clearTimeout(RD.t);clearTimeout(RD.tp);const a=RD.a;if(a){a.pause();a.removeAttribute('src');a.load()}}
function rdMet(s){RD.n++;RD.e='';rdCoupe();RD.s=s;RD.k=RD.r=RD.f=RD.vu=0;RD.tr=[];rdEtat('charge');rdApp(s.n);const m=navigator.mediaSession;if(m&&window.MediaMetadata)m.metadata=new MediaMetadata({title:s.n,artist:'Alfred',artwork:[{src:'icon-v2-192.png',sizes:'192x192',type:'image/png'}]});rdLance();
/* l’annuaire demande qu’on compte les écoutes : c’est ce qui classe les radios */
if(rdId(s))fetch(RD_SV[0]+'/json/url/'+s.id).catch(()=>{})}
/* direct : une pause coupe le flux (sinon il continue à consommer la connexion) ; garde=1 laisse la radio dans la barre */
function rdStop(garde){RD.n++;RD.e='';rdCoupe();if(!garde)RD.s=null;rdApp('');RD.e='-';rdEtat(garde?'pause':'')}
/* ---- l’écran ---- */
const RD_T={joue:'مباشر',charge:'كنشد الإذاعة…',pause:'واقفة',panne:'ما جاوباتش. جرب إذاعة أخرى'};
const rdMo=b=>b?' · تقريبا '+Math.round(b*.45)+' Mo فالساعة':'';
const rdOnde=()=>{const o=el('span','rdo');o.setAttribute('aria-hidden','true');for(let i=0;i<4;i++)o.append(el('i'));return o};
function rdFvBtn(s,re){const f=rdEstFv(s),b=el('button','pvi rdf'+(f?' on':''),f?'★':'☆');b.type='button';b.setAttribute('aria-label',(f?'حيد من المفضلة: ':'زيد للمفضلة: ')+s.n);b.setAttribute('aria-pressed',f);
b.onclick=e=>{e.stopPropagation();const D=PV.d,av=rdFv().slice();if(f)D.rd=av.filter(x=>x.id!==s.id&&!x.u.some(u=>s.u.includes(u)));else D.rd=[...av,{id:s.id||pvId(),n:s.n,u:s.u,b:s.b||0}];pvSv();re();toast(f?'تحيدات من المفضلة':'تزادت للمفضلة',()=>{PV.d.rd=av;pvSv();PV.rr()})};return b}
/* la barre au-dessus du menu : la même dans toutes les sections */
function rdBarre(){const o=$('#pv'),nav=o&&o.querySelector('.pvn');let b=o&&o.querySelector('.rdb');const on=!!(PV.d&&nav&&RD.s);if(o)o.classList.toggle('rdon',on);if(!on){if(b)b.remove();return}
if(!b){b=el('div','rdb');b.dataset.s='rd';b.setAttribute('role','group');b.setAttribute('aria-label','الراديو');o.insertBefore(b,nav)}b.innerHTML='';b.classList.toggle('joue',RD.e==='joue');
const t=el('button','rdn'),x=el('span'),n=el('b',null,RD.s.n),i=el('small',null,(RD.e==='charge'&&RD.tr.length?'مازال كنحاول…':RD_T[RD.e]||'')+(RD.e==='panne'&&RD.tr.length?' ['+RD.tr.join(' · ')+']':''));i.setAttribute('role','status');n.dir='auto';t.type='button';x.append(n,i);t.append(rdOnde(),x);t.onclick=()=>PV.go('rd');
const p=el('button','rdp'),j=rdJoue();p.type='button';p.setAttribute('aria-label',j?'وقف الراديو':'شغل الراديو');p.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true">'+(j?'<rect x="6" y="6" width="12" height="12" rx="2"/>':'<path d="M8 5.500v13l11-6.500z"/>')+'</svg>';p.onclick=()=>j?rdStop(1):rdMet(RD.s);
const c=el('button','pvi','✕');c.type='button';c.setAttribute('aria-label','سد الراديو');c.onclick=()=>rdStop();b.append(t,p,c)}
function rdVoir(){rdBarre();document.querySelectorAll('#pv .rdl').forEach(r=>{const m=!!RD.s&&r._s.id===RD.s.id;r.classList.toggle('on',m);r.classList.toggle('joue',m&&RD.e==='joue');r.querySelector('button').setAttribute('aria-pressed',m&&rdJoue())})}
function rdLigne(s,re,pays){const r=el('div','rdl'),x=alLigne('📻',s.n,[pays&&s.p,s.v].filter(Boolean).join(' · ')+rdMo(s.b),{s:'rd',fin:rdOnde(),fn:()=>RD.s&&RD.s.id===s.id&&rdJoue()?rdStop(1):rdMet(s)});r._s=s;const sm=x.querySelector('small'),b=x.querySelector('b');b.dir='rtl';b.innerHTML='';const bi=el('bdi',null,s.n);b.append(bi);if(sm)sm.textContent=sm.textContent.replace(/^[\s·\u200f]+/,'');r.append(x,rdFvBtn(s,re));return r}
function rdPage(bd,re){const k=PV.rdk||(rdFv().length?'fv':'ma');const lb=el('label','alchi'),i=el('input'),sg=el('div','pvseg rdsg'),B=el('div');lb.append(el('span',null,'🔎'),i);i.type='search';i.autocomplete='off';i.enterKeyHint='search';i.dir='auto';i.placeholder='سمية إذاعة من أي بلاد';i.setAttribute('aria-label','قلب على إذاعة');i.value=PV.rdq||'';
RD_L.forEach(([c,n])=>{const b=el('button',!PV.rdq&&c===k?'on':'',n);b.type='button';b.setAttribute('aria-pressed',!PV.rdq&&c===k);b.onclick=()=>{PV.rdk=c;PV.rdq='';re()};sg.append(b)});
bd.append(lb,sg,B);const n=RD.v=(RD.v||0)+1,ok=()=>RD.v===n&&B.isConnected;
const dit=(t,f)=>{B.innerHTML='';const c=el('div','pvcard'),p=el('p','pvp',t);p.dir='rtl';c.append(p);if(f){const b=el('button','pvb','عاود جرب');b.onclick=f;c.append(b)}B.append(c)};
const met=(L,p)=>{B.innerHTML='';const a=el('div','alli');L.forEach(s=>a.append(rdLigne(s,re,p)));B.append(a,el('p','pvmeta plno','اللائحة من Radio Browser، دليل مفتوح. الراديو خاصو الإنترنت: 128 kbps كتاكل تقريبا 58 Mo فالساعة.'));rdVoir()};
const va=async(f,vide,p)=>{dit('كنجيب الإذاعات…');try{const L=await f();if(!ok())return;L.length?met(L,p):dit(vide)}catch(_){if(ok())dit('ما قدرتش نجيب اللائحة. شوف الإنترنت.',()=>va(f,vide,p))}};
const cherche=()=>{const q=PV.rdq;va(()=>rdCherche('name='+encodeURIComponent(q)),'ما لقيت حتى إذاعة بهاد السمية.',1)};
let t;i.oninput=()=>{clearTimeout(t);t=setTimeout(()=>{if(!B.isConnected)return;const q=i.value.trim();if(q===(PV.rdq||''))return;PV.rdq=q;[...sg.children].forEach((b,j)=>{const on=!q&&RD_L[j][0]===k;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});RD.v=n;q.length>1?cherche():liste()},600)};
const liste=()=>k==='fv'?rdFv().length?met(rdFv()):dit('مازال ما عندك حتى مفضلة. ورك على ☆ حدا الإذاعة اللي كتعجبك.'):va(()=>rdListe(k),'ما كاين حتى إذاعة دابا.');
(PV.rdq||'').length>1?cherche():liste()}
AL_V.rd=['الراديو',(b,r)=>rdPage(b,r)];AL_HD.rd=()=>'إذاعات مباشرة من المغرب والعالم';
AL_GR.find(g=>g[0]==='وقت الراحة')[1].push(['rd','📻','الراديو',()=>RD.s&&rdJoue()?RD.s.n:rdFv().length?alNb(rdFv().length,'مفضلة وحدة','جوج مفضلات','مفضلات','مفضلة'):'إذاعات المغرب، القرآن، والعالم','radio fm إذاعة اذاعة راديو musique موسيقى']);
