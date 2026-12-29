/* Coffre chiffré (AES-GCM, clé tirée du code), argent, dettes, épargne, envies, journal, documents, rappels.
   Repris de la salle privée d’OSS (v252). Base du téléphone : IndexedDB « alfred ». */
const PV={key:null,d:null,enc:1,salt:null,hash:null,t:0,fail:0,lock:0,mo:null,tab:'h'};
const pvIdb=()=>PV.dbp||(PV.dbp=new Promise((ok,ko)=>{const q=indexedDB.open('alfred',1);q.onupgradeneeded=()=>q.result.createObjectStore('k');q.onsuccess=()=>{const d=q.result;d.onversionchange=()=>{d.close();PV.dbp=null};ok(d)};q.onerror=()=>{PV.dbp=null;ko(q.error)}}));
const pvGet=async(k)=>{try{const d=await pvIdb();return await new Promise(ok=>{const q=d.transaction('k').objectStore('k').get(k||'r');q.onsuccess=()=>ok(q.result||null);q.onerror=()=>ok(null)})}catch(_){return null}};
const pvPut=async(r,k)=>{const d=await pvIdb();return new Promise((ok,ko)=>{const t=d.transaction('k','readwrite');t.objectStore('k').put(r,k||'r');t.oncomplete=ok;t.onerror=()=>ko(t.error)})};
const pvKeyOf=async(code,salt)=>{const km=await crypto.subtle.importKey('raw',new TextEncoder().encode(code),'PBKDF2',false,['deriveKey']);return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:200000,hash:'SHA-256'},km,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])};
const pvHashOf=async(code,salt)=>{const km=await crypto.subtle.importKey('raw',new TextEncoder().encode(code),'PBKDF2',false,['deriveBits']);return new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',salt,iterations:200000,hash:'SHA-256'},km,256))};
const pvEmpty=()=>({v:1});
/* rien de changé depuis le dernier enregistrement (PV.sj) : rien à écrire ni à envoyer. Sinon un téléphone laissé ouvert se croit plus récent que les autres */
const pvSu=()=>{PV.sj=JSON.stringify(PV.d);PV.sk=PV.key};
async function pvSave(){if(!PV.d)return;const js=JSON.stringify(PV.d),rk=PV.d.rk,key=PV.key,salt=PV.salt;if(PV.enc&&PV.sj===js&&PV.sk===key)return;const n=PV.sn=(PV.sn||0)+1;PV.sj=null;
if(PV.enc){const iv=crypto.getRandomValues(new Uint8Array(12)),ct=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,new TextEncoder().encode(js));await pvPut(Object.assign({enc:1,salt,iv,ct},rk&&rk.ct?{rk:{iv:rk.iv,ct:rk.ct}}:{}))}
else await pvPut({enc:0,salt:PV.salt,hash:PV.hash,js});if(PV.enc&&PV.sn===n&&PV.d){PV.sj=js;PV.sk=key}try{pvDirty()}catch(_){}}
const pvSv=()=>{clearTimeout(PV.t);PV.t=setTimeout(()=>pvSave().catch(()=>{}),250)};
async function pvCreate(code,enc){const salt=crypto.getRandomValues(new Uint8Array(16));PV.d=pvEmpty();PV.enc=enc?1:0;PV.salt=salt;if(enc)PV.key=await pvKeyOf(code,salt);else PV.hash=await pvHashOf(code,salt);await pvSave()}
async function pvUnlock0(code){const r=await pvGet();if(!r)return false;
if(r.enc){try{const k=await pvKeyOf(code,r.salt),pt=await crypto.subtle.decrypt({name:'AES-GCM',iv:r.iv},k,r.ct);PV.d=Object.assign(pvEmpty(),JSON.parse(new TextDecoder().decode(pt)));PV.key=k;PV.salt=r.salt;PV.enc=1;pvSu();return true}catch(e){return false}}
const h=await pvHashOf(code,r.salt);if(h.length!==r.hash.length||h.some((v,i)=>v!==r.hash[i]))return false;PV.d=Object.assign(pvEmpty(),JSON.parse(r.js));PV.salt=crypto.getRandomValues(new Uint8Array(16));PV.key=await pvKeyOf(code,PV.salt);PV.hash=null;PV.enc=1;await pvSave();return true}
const pvB64=u=>{let s='';const a=new Uint8Array(u);for(let i=0;i<a.length;i+=8192)s+=String.fromCharCode.apply(null,a.subarray(i,i+8192));return btoa(s)};
const pvUnB=s=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u};
const pvEsc=s=>String(s==null?'':s);
const pvCats=['🛒 Alimentation','🚌 Transport','🏠 Logement','🧾 Factures','💊 Santé','👕 Vêtements','📚 Études','🎉 Loisirs','💼 Autre'];
const pvGc=['🌱 Perso','💪 Santé','💰 Finances','📚 Études','💼 Carrière'];
const pvMoney=n=>{const s=(Math.round(n*100)/100).toLocaleString('fr-FR');return (n<0?'\u2066'+s+'\u2069':s)+' درهم'};
function pvDoor(o,mode,cb){const d=el('div','pvdr '+mode);d.append(el('i'),el('i'));o.appendChild(d);try{navigator.vibrate&&navigator.vibrate(mode==='op'?[18,40,30]:[25])}catch(_){}setTimeout(()=>{if(mode==='op')d.remove();if(cb)cb()},mode==='op'?950:600)}
function pvSheet(title,build,onSave,onDel){
const o=document.getElementById('pv');const w=el('div','pvs'),p=el('div','pvsp');w.appendChild(p);if(title)p.appendChild(el('h2',null,title));const get=build(p);
const f=el('div','pvf'),ok=el('button','pvb','سجل'),no=el('button','pvb g','بلاش');no.onclick=()=>w.remove();ok.onclick=()=>{if(onSave(get())!==false)w.remove()};f.append(ok,no);
if(onDel){const d=el('button','pvb r','🗑 مسح');d.onclick=()=>pvAsk('نمسحوها نهائيا؟',()=>{onDel();w.remove()});f.appendChild(d)}
p.appendChild(f);o.appendChild(w)}
function pvAsk(m,fn){const o=document.getElementById('pv'),w=el('div','pvs rzn'),p=el('div','pvsp');p.appendChild(el('p','pvp',m));const f=el('div','pvf'),y=el('button','pvb r','آه'),n=el('button','pvb g','لا');y.onclick=()=>{w.remove();fn()};n.onclick=()=>w.remove();f.append(y,n);p.appendChild(f);w.appendChild(p);o.appendChild(w)}
const pvIn=(p,l,v,ph,ty)=>{p.appendChild(el('label','pvl',l));const i=el(ty==='area'?'textarea':'input');if(ty==='area')i.rows=4;else i.type=ty||'text';if(ty==='num'){i.type='text';i.inputMode='decimal'}i.value=v==null?'':v;i.placeholder=ph||'';p.appendChild(i);return i};
const pvChips=(p,list,cur,cb)=>{const w=el('div','pvch');const dr=()=>{w.innerHTML='';list.forEach(x=>{const b=el('button',x===cur?'on':'',pvCn(x));b.setAttribute('aria-pressed',x===cur?'true':'false');b.type='button';b.onclick=()=>{cur=x;cb&&cb(x);dr()};w.appendChild(b)})};dr();p.appendChild(w);return ()=>cur};
const pvCatsIn=['💼 Salaire','🎁 Prime','💸 Autre entrée'];
const pvMn=['يناير','فبراير','مارس','أبريل','ماي','يونيو','يوليوز','غشت','شتنبر','أكتوبر','نونبر','دجنبر'];
const pvNum=v=>parseFloat(String(v).replace(/\s/g,'').replace(',','.'));
/* saisie d’une opération : le montant d’abord (pavé), puis une catégorie, le reste est facultatif */
function pvTxForm(type,tx,re){const D=PV.d;D.tx=D.tx||[];let ty=type,ch=null;
pvSheet('',p=>{p.classList.add('alsai');const sg=el('div','pvseg'),a=el('input','almt'),un=el('span','almu','درهم'),mt=el('div','almw'),box=el('div'),pied=el('div','alsp');a.type='text';a.inputMode='none';a.autocomplete='off';a.dir='ltr';a.placeholder='0';a.setAttribute('aria-label','شحال بالدرهم');a.value=tx?String(tx.a).replace('.',','):'';mt.append(a,un);const jaug=()=>{mt.style.setProperty('--n',Math.max(1,a.value.length))};a.oninput=jaug;jaug();
const dr=()=>{sg.querySelectorAll('button').forEach(b=>{const on=b.dataset.t===ty;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on?'true':'false')});const l=ty==='in'?pvCatsIn:pvCats;if(!l.includes(ch))ch=tx&&l.includes(tx.c)?tx.c:l[0];box.innerHTML='';const g=el('div','pvch alca');g.style.gridTemplateColumns='repeat('+Math.min(5,l.length)+',1fr)';l.forEach(c=>{const b=el('button',c===ch?'on':'');b.type='button';b.append(el('span',null,pvCnI(c)+' '),el('span',null,pvCnT(c)));b.setAttribute('aria-pressed',c===ch?'true':'false');b.onclick=()=>{ch=c;dr()};g.appendChild(b)});box.appendChild(g)};
if(tx)p.appendChild(el('h2',null,ty==='in'?'بدل المدخول':'بدل المصروف'));else{[['out','مصروف'],['in','مدخول']].forEach(([k,l])=>{const b=el('button',null,l);b.type='button';b.dataset.t=k;b.onclick=()=>{ty=k;dr()};sg.appendChild(b)});p.appendChild(sg)}
p.append(mt,box);dr();alPave(p,a);const n=el('input'),d=el('input');n.placeholder=ty==='in'?'ملاحظة (إلا بغيتي)':'ملاحظة: مرجان، الكرا…';n.value=tx&&tx.n||'';n.setAttribute('aria-label','ملاحظة');n.dir='auto';d.type='date';d.value=tx?tx.d:today();d.setAttribute('aria-label','التاريخ');pied.append(n,d);p.appendChild(pied);
return ()=>({a:pvNum(a.value),c:ch,n:n.value.trim(),d:d.value||today()})},
v=>{if(!(v.a>0)){info('كتب شحال هو الأول.');return false}if(tx){const old=Object.assign({},tx);Object.assign(tx,v);pvSv();re();toast('تبدلات',()=>{Object.assign(tx,old);pvSv();PV.rr()});return}
const x=Object.assign({id:Date.now()+Math.random(),t:ty},v);D.tx.push(x);pvSv();re();alReagit(ty==='in'?'fete':'fier',ty==='in'?'مبروك! نخليوها ترتاح شوية قبل ما تخرج؟':'تسجلات. الحساب مضبوط، والباقي قرارك.');toast('تسجلات: '+pvMoney(v.a),()=>{D.tx=D.tx.filter(y=>y!==x);pvSv();PV.rr()})},
tx?()=>{D.tx=D.tx.filter(x=>x!==tx);pvSv();re();toast('تمسحات',()=>{D.tx.push(tx);pvSv();PV.rr()})}:null)}
const pvMk=(y,m,k)=>{const d=new Date(y,m-1+k,1);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')};
function pvBud(bd,re){
const D=PV.d;D.tx=D.tx||[];D.lim=D.lim||{};if(D.start==null)D.start=0;pvFxApply();
const now=today().slice(0,7),mo=PV.bm||(PV.bm=now),S=(a,t)=>a.filter(x=>x.t===t).reduce((s,x)=>s+x.a,0),[y,m]=mo.split('-').map(Number),mn=pvMn[m-1];
const cur=D.tx.filter(x=>x.d.slice(0,7)===mo),mi=S(cur,'in'),mout=S(cur,'out'),bal=D.start+S(D.tx,'in')-S(D.tx,'out');
/* solde */
const hero=el('div','pvhero'),st=el('button','alst0','الرصيد ديال البداية: '+pvMoney(D.start)+' · بدل');hero.append(el('div','pvl','الرصيد دابا'),alGros(bal),st,qsEcureuil());
st.onclick=()=>pvSheet('الرصيد ديال البداية',p=>{p.appendChild(el('p','pvp','شحال كان عندك قبل ما تبدا تسجل؟ الرصيد كيتحسب من هاد الرقم.'));const a=pvIn(p,'شحال (درهم)',D.start,'0','num');return ()=>pvNum(a.value)},v=>{if(isNaN(v)){info('الرقم ماشي صحيح.');return false}D.start=v;pvSv();re()});bd.appendChild(hero);
fmCarte(bd);
/* six mois : toucher un mois l’ouvre, les flèches vont plus loin */
const fin=PV.bf&&PV.bf>=mo&&pvMk(...PV.bf.split('-').map(Number),-5)<=mo?PV.bf:mo>now?mo:pvMk(...now.split('-').map(Number),-5)<=mo?now:mo;PV.bf=fin;const [fy,fm]=fin.split('-').map(Number),ms=[5,4,3,2,1,0].map(k=>pvMk(fy,fm,-k)),vals=ms.map(k=>{const a=D.tx.filter(x=>x.d.slice(0,7)===k);return [S(a,'in'),S(a,'out')]}),mx=Math.max(1,...vals.flat());
const go=k=>{PV.bm=k;PV.bc='';re()},nav=el('div','pvmn'),pv_=el('button','pvi','‹'),nx=el('button','pvi','›');pv_.setAttribute('aria-label','الشهر اللي قبل');nx.setAttribute('aria-label','الشهر اللي بعد');pv_.onclick=()=>go(pvMk(y,m,-1));nx.onclick=()=>go(pvMk(y,m,1));nav.append(pv_,el('b',null,mn+' '+y),nx);
const ch=el('div','pvchart');ms.forEach((k,i)=>{const col=el('button','pvcol'+(k===mo?' on':'')),bs=el('div','pvbs'),b1=el('i','bi'),b2=el('i','bo'),l=pvMn[+k.slice(5)-1];b1.style.height=Math.max(vals[i][0]?3:0,vals[i][0]/mx*100)+'%';b2.style.height=Math.max(vals[i][1]?3:0,vals[i][1]/mx*100)+'%';bs.append(b1,b2);col.append(bs,el('span',null,l));col.setAttribute('aria-pressed',k===mo?'true':'false');col.setAttribute('aria-label',l+': المدخول '+pvMoney(vals[i][0])+'، المصروف '+pvMoney(vals[i][1]));col.onclick=()=>go(k);ch.appendChild(col)});bd.append(nav,ch);
const tl=el('div','pvtl alio2');[['المدخول',mi,'in'],['المصروف',mout,'out']].forEach(([l,v,c])=>{const t=el('div','pvtile '+c);t.append(el('span',null,l),el('b',null,pvMoney(v)));tl.appendChild(t)});bd.appendChild(tl);
bd.appendChild(el('div','pvmeta',!mi&&!mout?'والو فهاد الشهر. زيد مدخول ولا مصروف.':mi>0?(mout<=mi?'باقي ليك '+pvMoney(mi-mout)+' من مدخول الشهر ('+Math.round((1-mout/mi)*100)+'%).':'المصروف فات المدخول بـ '+pvMoney(mout-mi)+'.'):'ما كاين حتى مدخول هاد الشهر.'));
const f=el('div','pvf'),bi=el('button','pvb g','➕ مدخول'),bo=el('button','pvb','➖ مصروف');bi.onclick=()=>pvTxForm('in',null,re);bo.onclick=()=>pvTxForm('out',null,re);f.append(bo,bi);bd.appendChild(f);
/* catégories : la barre et les filtres ; une fois choisie, son plafond */
const by={};cur.filter(x=>x.t==='out').forEach(x=>by[x.c]=(by[x.c]||0)+x.a);const cats=Object.entries(by).sort((a,b)=>b[1]-a[1]);if(!by[PV.bc])PV.bc='';const F=PV.bc,cc=c=>{const i=pvCats.indexOf(c);return 'c'+(i<0?8:i)};
if(cats.length){alTitre(bd,'فين مشاو الفلوس');const pl=el('div','alpile');pl.setAttribute('aria-hidden','true');cats.forEach(([c,v])=>{const i=el('i',cc(c)+(F&&F!==c?' non':''));i.style.flex=v;pl.appendChild(i)});const fl=el('div','alfl');fl.dataset.x='bud';
const B=(c,l)=>{const b=el('button',(c?cc(c):'')+(F===c?' on':''),l),lim=D.lim[c];if(lim&&by[c]>lim)b.append(el('span',null,' ⚠️'));b.setAttribute('aria-pressed',F===c?'true':'false');b.onclick=()=>{PV.bc=c;re()};fl.appendChild(b)};B('','الكل');cats.forEach(([c,v])=>B(c,pvCn(c)+' '+pvMoney(v).replace(' درهم','')));bd.append(pl,fl);if(F)setTimeout(()=>{const o=fl.querySelector('.on');if(o&&fl.isConnected)o.scrollIntoView({block:'nearest',inline:'center'})},0);
if(F){const v=by[F],lim=D.lim[F]||0,over=lim&&v>lim,r=el('button','pvcr '+cc(F)),h=el('div','pvcrh'),bar=el('div','pvbar'),i=el('i');h.append(el('span',null,lim?'الحد ديال الشهر':Math.round(v/mout*100)+'% من المصروف'),el('b',over?'pvc_out':null,lim?pvMoney(v)+' من '+pvMoney(lim):'دير حد'));i.style.width=(lim?Math.min(100,v/lim*100):v/mout*100)+'%';if(over)i.className='ov';bar.appendChild(i);r.append(h,bar);r.onclick=()=>pvSheet('الحد ديال '+pvCnT(F),p=>{const a=pvIn(p,'أكثر حاجة فالشهر (درهم)، 0 باش تحيدو',lim||'','0','num');return ()=>pvNum(a.value)},x=>{if(isNaN(x)||x<0){info('الرقم ماشي صحيح.');return false}if(x>0)D.lim[F]=x;else delete D.lim[F];pvSv();re()});bd.appendChild(r)}}
/* opérations, un bloc par jour */
const vus=F?cur.filter(x=>x.c===F&&x.t==='out'):cur,days={};vus.forEach(x=>(days[x.d]=days[x.d]||[]).push(x));const ds=Object.keys(days).sort().reverse();if(!cats.length||!ds.length)alTitre(bd,'العمليات');
if(!ds.length)bd.appendChild(el('div','alnul','حتى عملية فهاد الشهر'));
ds.forEach(d=>{bd.appendChild(el('div','pvdy',alJour(d)));const gp=el('div','alli pvgrp');bd.appendChild(gp);days[d].slice().reverse().forEach(x=>{const nm=x.n||pvCnT(x.c),r=alLigne(pvCnI(x.c),nm,x.n?pvCnT(x.c):'',{fn:()=>pvTxForm(x.t,x,re),fin:el('em',x.t==='in'?'pvc_in':null,(x.t==='in'?'+ ':'')+pvMoney(x.a).replace(' درهم',''))});r.classList.add('pvtx',x.t==='in'?'cin':cc(x.c));gp.appendChild(r)})});
/* le reste du mois */
const fx=(D.fx||[]).length,ou=el('div','alli alou');ou.append(alLigne('🔁','مصاريف كل شهر',fx?alNb(fx,'وحدة كتسجل بوحدها','جوج كيتسجلو بوحدهم','كيتسجلو بوحدهم','كيتسجلو بوحدهم'):'الكرا، الأنترنيت… كيتسجلو بوحدهم',{s:'m',fn:()=>pvFxPanel(re)}));alTitre(bd,'أدوات');bd.appendChild(ou);pvBuyCard(bd,re,D);
if(cur.length){alTitre(bd,'حصيلة '+mn);pvBil(bd,re,1)}}
const pvId=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const pvPad=n=>String(n).padStart(2,'0');
function pvPanel(title,build){const o=document.getElementById('pv'),w=el('div','pvs'),p=el('div','pvsp');w.appendChild(p);p.appendChild(el('h2',null,title));const close=()=>w.remove();build(p,close);const b=el('button','pvb g','سد');b.onclick=close;p.appendChild(b);o.appendChild(w);return close}
/* ---- charges fixes ---- */
/* l’identifiant ne dépend que de la charge et du mois : deux téléphones qui l’ajoutent chacun de leur côté n’en font qu’une. Les doubles exacts d’avant (même charge, même mois) sont retirés */
function pvFxApply(){const D=PV.d;D.tx=D.tx||[];const t=today(),cm=t.slice(0,7);let ch=0;const vu={};D.tx.forEach(x=>{if(!x.fx)return;const k=[x.fx,x.d,x.t,x.a,x.c,x.n].join('|');if(!vu[k]||String(x.id)<String(vu[k].id))vu[k]=x});const N=D.tx.filter(x=>!x.fx||vu[[x.fx,x.d,x.t,x.a,x.c,x.n].join('|')]===x);if(N.length!==D.tx.length){D.tx=N;ch=1}if(!D.fx||!D.fx.length){if(ch)pvSv();return}D.fx.forEach(f=>{let [y,m]=(f.last?f.last:f.from).split('-').map(Number);if(f.last){m++;if(m>12){m=1;y++}}
for(let g=0;g<600;g++){const ym=y+'-'+pvPad(m);if(ym>cm)break;const d=ym+'-'+pvPad(Math.min(f.day,28));if(d>t)break;const id='fx-'+f.id+'-'+ym;if(!D.tx.some(x=>x.id===id))D.tx.push({id,t:f.t,a:f.a,c:f.c,n:f.n,d,fx:f.id});f.last=ym;ch=1;m++;if(m>12){m=1;y++}}});if(ch)pvSv()}
function pvFxForm(f,re){const D=PV.d;D.fx=D.fx||[];let ty=f?f.t:'out',cg;
pvSheet(f?'بدل المصروف ديال كل شهر':'🔁 مصروف جديد كل شهر',p=>{p.appendChild(el('label','pvl','النوع'));pvChips(p,['➖ مصروف','➕ مدخول'],ty==='in'?'➕ مدخول':'➖ مصروف',x=>{ty=x[0]==='➕'?'in':'out';draw()});const a=pvIn(p,'شحال (درهم)',f&&f.a,'0','num');p.appendChild(el('label','pvl','النوع'));const box=el('div');p.appendChild(box);const draw=()=>{box.innerHTML='';const l=ty==='in'?pvCatsIn:pvCats;cg=pvChips(box,l,f&&f.t===ty&&l.includes(f.c)?f.c:l[0])};draw();const n=pvIn(p,'ملاحظة',f&&f.n,'مثلا: الكرا، الأنترنيت…');const dy=pvIn(p,'النهار فالشهر (من 1 حتى 28)',f?f.day:1,'1','num');p.appendChild(el('p','pvp','كيتسجل بوحدو كل شهر، من هاد الشهر.'));return ()=>({t:ty,a:pvNum(a.value),c:cg(),n:n.value.trim(),day:Math.round(pvNum(dy.value))})},
v=>{if(!(v.a>0)||!(v.day>=1&&v.day<=28)){info('الرقم ولا النهار ماشي صحيح (النهار من 1 حتى 28).');return false}if(f)Object.assign(f,v);else D.fx.push(Object.assign({id:pvId(),from:today().slice(0,7)},v));pvSv();pvFxApply();re()},
f?()=>{D.fx=D.fx.filter(x=>x!==f);pvSv();re()}:null)}
function pvFxPanel(re){const D=PV.d;D.fx=D.fx||[];pvPanel('🔁 مصاريف كل شهر',(p,close)=>{const draw=()=>{[...p.querySelectorAll('.pvfx')].forEach(x=>x.remove());const anchor=p.querySelector('.pvb.g');D.fx.forEach(f=>{const r=el('div','pvcard pvtx pvfx');const l=el('div');l.append(el('div',null,pvCn(f.c)+(f.n?' · '+f.n:'')),el('div','pvmeta','نهار '+f.day+' من كل شهر'));r.append(l,el('b','pvc_'+f.t,(f.t==='in'?'+ ':'− ')+pvMoney(f.a)));r.onclick=()=>pvFxForm(f,()=>{re();close();pvFxPanel(re)});p.insertBefore(r,anchor)});if(!D.fx.length){const e=el('div','pvmeta pvfx','ما كاين حتى مصروف ثابت.');p.insertBefore(e,anchor)}};
const add=el('button','pvb','➕ زيد مصروف كل شهر');add.onclick=()=>pvFxForm(null,()=>{re();close();pvFxPanel(re)});p.appendChild(add);const ph=el('button','pvb g','x');ph.style.display='none';p.appendChild(ph);draw();ph.remove()})}
/* ---- dettes ---- */
const pvPaid=d=>(d.paid||[]).reduce((s,x)=>s+x.a,0);
function pvDebForm(db,re){const D=PV.d;
pvSheet(db?'بدل':'🤝 دين جديد',p=>{p.appendChild(el('label','pvl','النوع'));const dg=pvChips(p,['كيسالوني','كنسال ليهم'],db&&db.dir==='io'?'كنسال ليهم':'كيسالوني');const w=pvIn(p,'شكون',db&&db.who,'مثلا: أحمد');const a=pvIn(p,'المبلغ كامل (درهم)',db&&db.a,'0','num');const du=pvIn(p,'إمتى يرجعو (إلا بغيتي)',db&&db.due,'','date');const n=pvIn(p,'ملاحظة',db&&db.n);let rp=null;
if(db){p.appendChild(el('p','pvp','اللي ترجع: '+pvMoney(pvPaid(db))+' · باقي '+pvMoney(Math.max(0,db.a-pvPaid(db)))));rp=pvIn(p,'شحال ترجع دابا (درهم)','','0','num')}
return ()=>({dir:dg()==='كنسال ليهم'?'io':'om',who:w.value.trim(),a:pvNum(a.value),due:du.value,n:n.value.trim(),rp:rp?pvNum(rp.value):NaN})},
v=>{if(!v.who||!(v.a>0)){info('خاص السمية والمبلغ.');return false}const rp=v.rp;delete v.rp;if(db){Object.assign(db,v);if(rp>0)(db.paid=db.paid||[]).push({d:today(),a:rp})}else D.debts.push(Object.assign({id:pvId(),paid:[],d:today()},v));pvSv();re()},
db?()=>{D.debts=D.debts.filter(x=>x!==db);pvSv();re()}:null)}
function pvDet(bd,re){const D=PV.d;D.debts=D.debts||[];const t=today();
const rem=d=>Math.max(0,d.a-pvPaid(d)),act=D.debts.filter(d=>rem(d)>0),don=D.debts.filter(d=>rem(d)<=0);
const so=act.filter(d=>d.dir==='om').reduce((s,d)=>s+rem(d),0),si=act.filter(d=>d.dir==='io').reduce((s,d)=>s+rem(d),0);
const tl=el('div','pvtl');tl.style.gridTemplateColumns='1fr 1fr';[['كيسالوني',so,'in'],['كنسال ليهم',si,'out']].forEach(([l,v,c])=>{const x=el('div','pvtile');x.append(el('span',null,l),el('b','pvc_'+c,pvMoney(v)));tl.appendChild(x)});bd.appendChild(tl);
const ad=el('button','pvb','➕ دين جديد');ad.onclick=()=>pvDebForm(null,re);bd.appendChild(ad);
let bl;const row=d=>{const over=d.due&&d.due<t&&rem(d)>0,rr=el('span','alfin');rr.append(el('b','pvc_'+(d.dir==='om'?'in':'out'),pvMoney(rem(d))),el('small',null,'من '+pvMoney(d.a)));bl.appendChild(alLigne('🤝',d.who,(d.due?'الرجوع: '+alJour(d.due)+(over?' · فات الوقت':''):'بلا تاريخ')+(d.n?' · '+d.n:''),{s:'m',sc:over?'pvc_out':null,fin:rr,fn:()=>pvDebForm(d,re)}))};
if(!act.length)bd.appendChild(el('div','pvmeta','ما كاين حتى دين.'));act.sort((a,b)=>(a.due||'9')<(b.due||'9')?-1:1);[['om','كيسالوني'],['io','كنسال ليهم']].forEach(([k,l])=>{const L=act.filter(d=>d.dir===k);if(!L.length)return;alTitre(bd,l);bl=el('div','alli');L.forEach(row);bd.appendChild(bl)});
if(don.length){alTitre(bd,'تسالاو');bl=el('div','alli fait');don.forEach(row);bd.appendChild(bl)}}
/* ---- épargne ---- */
function pvGoalForm(g,re){const D=PV.d;
pvSheet(g?'بدل الهدف':'🎯 هدف جديد',p=>{const n=pvIn(p,'الهدف',g&&g.n,'مثلا: تيليفون جديد');const a=pvIn(p,'شحال خاصو (درهم)',g&&g.target,'0','num');const by=pvIn(p,'آخر أجل (إلا بغيتي)',g&&g.by,'','date');const dp=pvIn(p,g?'زيد دابا (ناقص إلا بغيتي تنقص)':'اللي مجموع دابا (درهم)','','0','num');return ()=>({n:n.value.trim(),target:pvNum(a.value),by:by.value,dp:pvNum(dp.value)})},
v=>{if(!v.n||!(v.target>0)){info('خاص السمية والمبلغ.');return false}const dp=v.dp;delete v.dp;let o=g;if(g)Object.assign(g,v);else{o=Object.assign({id:pvId(),dep:[]},v);D.goals.push(o)}if(dp&&!isNaN(dp))o.dep.push({d:today(),a:dp});pvSv();const sv=o.dep.reduce((s,x)=>s+x.a,0);if(sv>=o.target){try{confetti()}catch(_){}toast('وصلتي للهدف 🎉')}re();if(dp>0)qsCache()},
g?()=>{D.goals=D.goals.filter(x=>x!==g);pvSv();re()}:null)}
function pvEpa(bd,re){const D=PV.d;D.goals=D.goals||[];
const ad=el('button','pvb','➕ هدف جديد');ad.onclick=()=>pvGoalForm(null,re);bd.appendChild(qsEcureuil('ep'));bd.appendChild(ad);
if(!D.goals.length)bd.appendChild(el('div','pvmeta','زيد هدف: تيليفون، سفر، فلوس الطوارئ…'));
D.goals.forEach(g=>{const sv=g.dep.reduce((s,x)=>s+x.a,0),pc=Math.max(0,Math.min(100,sv/g.target*100)),left=Math.max(0,g.target-sv);const c=el('div','pvcard');c.style.cursor='pointer';const h=el('div','pvcrh');h.append(el('b',null,'🎯 '+g.n),el('b',pc>=100?'pvc_in':null,Math.round(pc)+' %'));const bar=el('div','pvbar'),i=el('i');i.style.width=pc+'%';bar.appendChild(i);
let tx=pvMoney(sv)+' / '+pvMoney(g.target);if(left>0&&g.by){const days=Math.round((new Date(g.by)-new Date(today()))/864e5);if(days<=0)tx+=' · فات الأجل، باقي '+pvMoney(left);else{const mo=Math.max(1,Math.ceil(days/30.4));tx+=' · '+pvMoney(left/mo)+' فالشهر، لمدة '+mo+' شهر'}}else if(left<=0)tx+=' · وصلتي ✅';
c.append(h,bar,el('div','pvmeta',tx));c.onclick=()=>pvGoalForm(g,re);bd.appendChild(c)})}
/* ---- journal : la section est dans js/28-journal.js ---- */
const pvMoods=['😄','🙂','😐','😞','😡'];
/* ---- coffre ---- */
async function pvDocKey(){const D=PV.d;if(!D.dk){D.dk=pvB64(crypto.getRandomValues(new Uint8Array(32)));pvSv();await pvSave()}return crypto.subtle.importKey('raw',pvUnB(D.dk),'AES-GCM',false,['encrypt','decrypt'])}
const pvDel=async k=>{const d=await pvIdb();return new Promise(ok=>{const t=d.transaction('k','readwrite');t.objectStore('k').delete(k);t.oncomplete=ok;t.onerror=ok})};
async function pvDocPrep(f){if(/^image\//.test(f.type)){const bm=await createImageBitmap(f),k=Math.min(1,1800/Math.max(bm.width,bm.height)),cv=document.createElement('canvas');cv.width=Math.round(bm.width*k);cv.height=Math.round(bm.height*k);cv.getContext('2d').drawImage(bm,0,0,cv.width,cv.height);const bl=await new Promise(ok=>cv.toBlob(ok,'image/jpeg',.82));return {buf:await bl.arrayBuffer(),type:'image/jpeg'}}
if(f.type==='application/pdf'){if(f.size>10*1048576)throw new Error('الـ PDF ثقيل (الحد 10 Mo).');return {buf:await f.arrayBuffer(),type:'application/pdf'}}throw new Error('هاد النوع ما كيتقبلش (غير تصويرة ولا PDF).')}
/* l’écran du coffre (PDF, photos, comptes) est dans js/36-coffre.js */
/* ---- Argent : hub ---- */
function pvMonthNav(bd,re){const mo=PV.bm||(PV.bm=today().slice(0,7)),[y,m]=mo.split('-').map(Number),nav=el('div','pvmn'),a=el('button','pvi','‹'),b=el('button','pvi','›');const sh=k=>{const d=new Date(y,m-1+k,1);PV.bm=d.getFullYear()+'-'+pvPad(d.getMonth()+1);re()};a.onclick=()=>sh(-1);b.onclick=()=>sh(1);nav.append(a,el('b',null,pvMn[m-1]+' '+y),b);bd.appendChild(nav);return mo}
function pvMon(bd,re){
/* 3 pages : le bilan est dans « Compte », les envies avec les objectifs */
const subs=[['ap','الحساب',pvBud],['dt','الديون',pvDet],['ep','الأهداف',(b,r)=>{alTitre(b,'التوفير');pvEpa(b,r);alTitre(b,'حوايج بغيتهم');pvEnv(b,r)}]];if(!subs.some(s=>s[0]===PV.sub))PV.sub='ap';
const sg=el('div','pvseg');subs.forEach(([k,l])=>{const b=el('button',k===PV.sub?'on':'',l);b.onclick=()=>{PV.sub=k;re()};sg.appendChild(b)});bd.appendChild(sg);
const c=el('div');bd.appendChild(c);subs.find(s=>s[0]===PV.sub)[2](c,re)}
/* fixes du mois dont le jour n’est pas encore arrivé */
const pvFxReste=D=>{const t=today(),cm=t.slice(0,7);return (D.fx||[]).filter(f=>f.last!==cm&&f.from<=cm&&f.day>+t.slice(8))};
function pvCanBuy(D){const t=today(),cm=t.slice(0,7),td=+t.slice(8),dim=new Date(+t.slice(0,4),+t.slice(5,7),0).getDate(),left=dim-td+1;
const S=(a,k)=>a.filter(x=>x.t===k).reduce((s,x)=>s+x.a,0),cur=D.tx.filter(x=>x.d.slice(0,7)===cm),mi=S(cur,'in'),mo=S(cur,'out'),bal=D.start+S(D.tx,'in')-S(D.tx,'out');
let pend=0;pvFxReste(D).forEach(f=>{pend+=f.t==='out'?f.a:-f.a});
const d30=new Date();d30.setDate(d30.getDate()-30);const k30=d30.getFullYear()+'-'+pvPad(d30.getMonth()+1)+'-'+pvPad(d30.getDate());const avg=D.tx.filter(x=>x.t==='out'&&x.d>=k30).reduce((s,x)=>s+x.a,0)/30;
return {bal,mi,net:mi-mo-pend,left,avg}}
function pvBuyCard(bd,re,D){const c=el('div','pvcard');c.appendChild(el('div','pvl','واش نشري؟'));const pr=pvIn(c,'','','ثمن الحاجة اللي بغيتي (درهم)','num');pr.parentNode.querySelector('label').remove();const out=el('div','pvmeta');out.style.cssText='font-size:14px;line-height:1.5;margin-top:6px';c.appendChild(out);
const wb=el('button','pvb g','❤️ زيدها للي بغيتهم');wb.style.display='none';c.appendChild(wb);
pr.oninput=()=>{const p=pvNum(pr.value);if(!(p>0)){out.textContent='';wb.style.display='none';return}wb.style.display='';const k=pvCanBuy(D),after=k.bal-p,mr=k.net-p;let t;
if(after<0)t='❌ الرصيد ما كافيش: خاص '+pvMoney(-after)+'.';
else if(k.mi>0&&mr<0)t='⚠️ ممكن، ولكن غادي تفوت مدخول الشهر بـ '+pvMoney(-mr)+'. الرصيد من بعد: '+pvMoney(after)+'.';
else t='✅ آه. الرصيد من بعد: '+pvMoney(after)+(k.mi>0?' · باقي تقريبا '+pvMoney(mr/k.left)+' فالنهار حتى لآخر الشهر.':'.');
if(k.avg>0)t+=' هادشي قد '+Math.round(p/k.avg)+' يوم من المصروف العادي ديالك.';out.textContent=t};
wb.onclick=()=>pvEnvForm(null,re,pvNum(pr.value));bd.appendChild(c)}
/* ---- Envies ---- */
function pvEnvForm(w,re,p0){const D=PV.d;pvSheet(w?'بدل':'❤️ حاجة بغيتيها',p=>{const n=pvIn(p,'شنو؟',w&&w.n,'مثلا: سماعات');const pr=pvIn(p,'الثمن تقريبا (درهم)',w?w.p:(p0||''),'0','num');p.appendChild(el('label','pvl','الأهمية'));const pg=pvChips(p,['⭐ شوية','⭐⭐ متوسطة','⭐⭐⭐ بزاف'],w?['⭐ شوية','⭐⭐ متوسطة','⭐⭐⭐ بزاف'][w.pri-1]:'⭐⭐ متوسطة');const u=pvIn(p,'الرابط (إلا بغيتي)',w&&w.url,'https://…');return ()=>({n:n.value.trim(),p:pvNum(pr.value),pri:pg().split('⭐').length-1,url:u.value.trim()})},
v=>{if(!v.n||!(v.p>0)){info('خاص السمية والثمن.');return false}if(w)Object.assign(w,v);else (D.wish=D.wish||[]).push(Object.assign({id:pvId(),d:today()},v));pvSv();re()},w?()=>{D.wish=D.wish.filter(x=>x!==w);pvSv();re()}:null)}
function pvEnv(bd,re){const D=PV.d;D.wish=D.wish||[];D.goals=D.goals||[];
const ad=el('button','pvb','➕ حاجة جديدة');ad.onclick=()=>pvEnvForm(null,re);bd.appendChild(ad);
const tot=D.wish.reduce((s,x)=>s+x.p,0);bd.appendChild(el('div','pvmeta','المجموع: '+pvMoney(tot)));
if(!D.wish.length)bd.appendChild(el('div','pvmeta','كتب هنا شنو بغيتي تشري. الأهم كيجي الأول.'));
D.wish.slice().sort((a,b)=>b.pri-a.pri||a.p-b.p).forEach(w=>{const c=el('div','pvcard'),h=el('div','pvcrh');h.append(el('b',null,'⭐'.repeat(w.pri)+' '+w.n),el('b',null,pvMoney(w.p)));c.appendChild(h);
if(w.url){const a=el('a','pvmeta','🔗 '+w.url.replace(/^https?:\/\//,'').slice(0,40));a.href=w.url;a.target='_blank';a.onclick=pvAway;a.rel='noopener noreferrer';a.style.color='var(--g2)';c.appendChild(a)}
const f=el('div','pvf');const g=el('button','pvb g','🎯 ردها هدف'),bo=el('button','pvb g','✅ شريتها'),ed=el('button','pvb g','✏️');ed.style.minWidth='60px';ed.style.flex='0 0 60px';
g.onclick=()=>pvAsk('نردو « '+w.n+' » هدف ديال التوفير؟',()=>{D.goals.push({id:pvId(),n:w.n,target:w.p,by:'',dep:[]});D.wish=D.wish.filter(x=>x!==w);pvSv();PV.sub='ep';toast('تصاوب الهدف 🎯');re()});
bo.onclick=()=>pvAsk('شريتيها؟ نزيدوها للمصروف ('+pvMoney(w.p)+')؟',()=>{D.tx.push({id:pvId(),t:'out',a:w.p,c:'💼 Autre',n:w.n,d:today()});D.wish=D.wish.filter(x=>x!==w);pvSv();toast('تزادت للمصروف ✅');re()});
ed.onclick=()=>pvEnvForm(w,re);f.append(g,bo,ed);c.appendChild(f);bd.appendChild(c)})}
/* ---- Bilan ---- */
function pvBil(bd,re,inBud){const D=PV.d;D.tx=D.tx||[];pvFxApply();const mo=inBud?PV.bm:pvMonthNav(bd,re),[y,m]=mo.split('-').map(Number);
const S=(a,k)=>a.filter(x=>x.t===k).reduce((s,x)=>s+x.a,0),cur=D.tx.filter(x=>x.d.slice(0,7)===mo),pm=new Date(y,m-2,1),pk=pm.getFullYear()+'-'+pvPad(pm.getMonth()+1),prev=D.tx.filter(x=>x.d.slice(0,7)===pk);
const mi=S(cur,'in'),mout=S(cur,'out'),net=mi-mout,pout=S(prev,'out');
if(!cur.length){bd.appendChild(el('div','pvmeta','حتى عملية هاد الشهر.'));return}
const t=today(),dim=new Date(y,m,0).getDate(),el_=mo===t.slice(0,7)?+t.slice(8):(mo<t.slice(0,7)?dim:0),outs=cur.filter(x=>x.t==='out'),days=new Set(outs.map(x=>x.d)),nospend=Math.max(0,el_-days.size);
const c=el('div','pvcard');const L=(a,b,cl)=>{const r=el('div','pvcrh');r.style.padding='5px 0';r.append(el('span',null,a),el('b',cl,b));c.appendChild(r)};
L('المدخول',pvMoney(mi),'pvc_in');L('المصروف',pvMoney(mout),'pvc_out');L(net>=0?'وفرتي':'ناقص',pvMoney(Math.abs(net)),net>=0?'pvc_in':'pvc_out');if(mi>0)L('نسبة التوفير',Math.round(net/mi*100)+' %');if(el_>0)L('المصروف فالنهار',pvMoney(mout/el_));L('أيام بلا مصروف',nospend+' / '+el_);bd.appendChild(c);
const I=el('div','pvcard');const add=x=>{const p=el('div',null,x);p.style.cssText='padding:5px 0;line-height:1.5';I.appendChild(p)};
add(net>=0?'🎉 هاد الشهر بقاو ليك '+pvMoney(net)+(mi>0?' ('+Math.round(net/mi*100)+'% من المدخول).':'.'):'⚠️ هاد الشهر المصروف فات المدخول بـ '+pvMoney(-net)+'.');
if(pout>0&&mout>0){const d=Math.round((mout-pout)/pout*100);add((d<=0?'📉 ':'📈 ')+'المصروف '+(d<=0?'نقص':'طلع')+' بـ '+Math.abs(d)+'% على '+pvMn[pm.getMonth()]+'.')}
const by={};outs.forEach(x=>by[x.c]=(by[x.c]||0)+x.a);const top=Object.entries(by).sort((a,b)=>b[1]-a[1]).slice(0,3);if(top.length)add('🏆 فين مشا أكثر: '+top.map(([k,v])=>pvCn(k)+' '+pvMoney(v)).join(' · '));
if(outs.length){const bg=outs.reduce((a,b)=>b.a>a.a?b:a);add('💸 أكبر مصروف: '+pvMoney(bg.a)+' ('+pvCn(bg.c)+(bg.n?'، '+bg.n:'')+') نهار '+bg.d.split('-').reverse().join('/')+'.')}
bd.appendChild(I)}
/* ---- Rappels ---- */
function pvRemCount(D){const t=today(),k=new Date();k.setDate(k.getDate()+3);const l=k.getFullYear()+'-'+pvPad(k.getMonth()+1)+'-'+pvPad(k.getDate());return (D.rem||[]).filter(r=>!r.done&&r.d<=t).length+(D.debts||[]).filter(d=>d.due&&d.due<=l&&d.a-pvPaid(d)>0).length}
function pvRemForm(r,re){const D=PV.d;pvSheet(r?'بدل':'🔔 تذكير جديد',p=>{const n=pvIn(p,'شنو؟',r&&r.n,'مثلا: خلص الفاتورة');const d=pvIn(p,'التاريخ',r?r.d:today(),'','date');const h=pvIn(p,'الساعة (إلا بغيتي)',r&&r.h,'','time');const no=pvIn(p,'ملاحظة',r&&r.no);return ()=>({n:n.value.trim(),d:d.value,h:h.value,no:no.value.trim()})},
v=>{if(!v.n||!v.d){info('خاص العنوان والتاريخ.');return false}if(r)Object.assign(r,v);else D.rem.push(Object.assign({id:pvId(),done:0},v));pvSv();re()},r?()=>{D.rem=D.rem.filter(x=>x!==r);pvSv();re()}:null)}
function pvRem(bd,re){const D=PV.d;D.rem=D.rem||[];D.debts=D.debts||[];const t=today();
const ad=el('button','pvb','➕ تذكير جديد');ad.onclick=()=>pvRemForm(null,re);bd.appendChild(ad);
bd.appendChild(el('p','pvp','جر السطر لليسر باش تسالي التذكير، ولليمن باش تأجلو لغدا.'));
const act=D.rem.filter(r=>!r.done).sort((a,b)=>(a.d+(a.h||''))<(b.d+(b.h||''))?-1:1),dn=D.rem.filter(r=>r.done).sort((a,b)=>a.d<b.d?1:-1).slice(0,8),bloc=(t,L)=>{if(!L.length)return;alTitre(bd,t);const b=el('div','alli');b.dataset.s='r';L.forEach(r=>b.appendChild(remLigne(r,re)));bd.appendChild(b)},w7=addD(t,7);
if(!act.length)bd.appendChild(alVide('🔔','ما كاين حتى تذكير.'));bloc('فات الوقت',act.filter(r=>r.d<t));bloc('اليوم',act.filter(r=>r.d===t));bloc('هاد السيمانة',act.filter(r=>r.d>t&&r.d<=w7));bloc('من بعد',act.filter(r=>r.d>w7));
const k=new Date();k.setDate(k.getDate()+7);const lim=k.getFullYear()+'-'+pvPad(k.getMonth()+1)+'-'+pvPad(k.getDate());const ds=D.debts.filter(d=>d.due&&d.due<=lim&&d.a-pvPaid(d)>0).sort((a,b)=>a.due<b.due?-1:1);
if(ds.length){alTitre(bd,'ديون قرب الأجل ديالهم');const b=el('div','alli');ds.forEach(d=>{const late=d.due<t;b.appendChild(alLigne('🤝',d.who,(d.dir==='om'?'خاصو يرد ليك':'خاصك ترد ليه')+' · '+alJour(d.due)+(late?' · فات الوقت':''),{s:'m',sc:late?'pvc_out':null,fin:el('em',null,pvMoney(d.a-pvPaid(d))),fn:()=>{PV.sub='dt';PV.go('m')}}))});bd.appendChild(b)}
bloc('سالاو',dn)
}
