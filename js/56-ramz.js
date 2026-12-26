/* اللغة السرية : l’alphabet d’Othman. L’écriture (police), la règle et les leçons sont dans ramz/ramz.bin, chiffré (AES-GCM) avec un code d’activation
   qui n’est PAS dans ce dépôt : ne jamais les y mettre en clair, ni les décrire ici. Une fois activé, le code reste dans le coffre (PV.d.rz.k), donc sur tous ses appareils.
   Seul l’affichage change : les textes restent des textes normaux dans les données.
   PV.d.rz = {k:code, p:{s,h} mot de passe de lecture, j:0 = journal en écriture normale, c:{leçon:meilleur %}, f:{signe:erreurs}}.
   PV.rzl = 1 : journal lisible jusqu’à ce qu’on en sorte. */
const RZ={ok:0,o:null,by:{},p:null,n:0,u:0};
const rzD=()=>PV.d&&PV.d.rz&&PV.d.rz.k?PV.d.rz:null;
const rzJr=()=>{const z=rzD();return !!(z&&z.p&&z.j!==0)};
/* journal fermé : ni montré, ni cherché, ni lu par l’IA */
const rzFerme=()=>rzJr()&&!PV.rzl;
/* le mode « application entière » a existé en 3.4 : on oublie le réglage laissé sur l’appareil */
try{localStorage.removeItem('alf-rz')}catch(_){}
const rzNet=c=>String(c||'').toUpperCase().replace(/[^A-Z0-9]/g,'');
async function rzLit(code){const r=await fetch('ramz/ramz.bin');if(!r.ok)throw {net:1};const b=new Uint8Array(await r.arrayBuffer());
const k=await crypto.subtle.importKey('raw',await crypto.subtle.digest('SHA-256',new TextEncoder().encode('alfred-ramz:'+rzNet(code))),'AES-GCM',false,['decrypt']);
let t;try{t=await crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(0,12)},k,b.slice(12))}catch(_){throw {code:1}}
const o=JSON.parse(new TextDecoder().decode(t)),f=pvUnB(o.f);
document.fonts.add(await new FontFace('Ramz',f).load());
RZ.o=o;RZ.by={};o.z.forEach(([l,i,c,tr])=>(RZ.by[l]=RZ.by[l]||[]).push({l,i,c,tr}));RZ.ok=1}
/* à l’ouverture du coffre, ou quand un autre appareil vient de l’activer */
function rzOuvre(){const z=rzD();if(!z||RZ.ok||RZ.p)return;RZ.p=rzLit(z.k).then(()=>{if(PV.rr)PV.rr()},()=>{}).finally(()=>{RZ.p=null})}
/* ---- mot de passe de lecture ---- */
async function rzHache(v,s){const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(v),'PBKDF2',false,['deriveBits']);return pvB64(new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',salt:pvUnB(s),iterations:200000,hash:'SHA-256'},k,256)))}
async function rzBon(v){const z=rzD();return !!(z&&z.p&&v)&&await rzHache(v,z.p.s)===z.p.h}
async function rzMaitre(v){await pvSave();const l=await pvGet();try{await pvDec(await pvKeyOf(v,l.salt),l);return true}catch(_){return false}}
/* petite fenêtre : champs mot de passe, contrôle, puis suite. essai(valeurs) rend '' ou le message d’erreur */
function rzDemande(titre,champs,essai,suite,note){const w=el('div','pvs rzn'),p=el('form','pvsp'),m=el('div','pvm2'),f=el('div','pvf'),ok=el('button','pvb','واخا'),no=el('button','pvb g','بلاش');m.setAttribute('role','alert');no.type='button';no.onclick=()=>w.remove();
p.append(el('h2',null,titre));if(note)p.append(el('p','pvp',note));const I=champs.map(l=>{const i=pvIn(p,l,'','','password');i.setAttribute('aria-label',l);i.autocomplete='off';return i});f.append(ok,no);p.append(m,f);w.appendChild(p);
p.onsubmit=async e=>{e.preventDefault();if(ok.disabled)return;ok.disabled=true;let r;try{r=await essai(I.map(i=>i.value))}catch(_){r='وقع مشكل. عاود.'}ok.disabled=false;if(!w.isConnected||!PV.d)return;if(r){m.textContent=r;I[0].value='';I[0].focus();return}w.remove();suite()};$('#pv').appendChild(w);I[0].focus()}
async function rzEssai(v){if(Date.now()<RZ.u)return 'عاود من هنا '+Math.ceil((RZ.u-Date.now())/1000)+' ثانية.';if(await rzBon(v)){RZ.n=0;return ''}if(++RZ.n>=5)RZ.u=Date.now()+30000*Math.pow(2,Math.min(RZ.n-5,8));return 'ماشي هي هادي.'}
function rzNouveau(suite){rzDemande('كلمة السر ديال القراية',['كلمة السر (4 ولا كثر)','عاود كلمة السر'],async([a,b])=>{if(a.length<4)return 'قصيرة: 4 ديال الحروف على الأقل.';if(a!==b)return 'ماشي بحال بحال.';const s=pvB64(crypto.getRandomValues(new Uint8Array(16))),h=await rzHache(a,s),z=rzD();if(!z)return 'وقع مشكل. عاود.';z.p={s,h};pvSv();return ''},suite,'بلا بيها اليوميات كتبقى رموز. إلا نسيتيها، كتقدر تبدلها بالكود ديال Alfred.')}
const rzChange=suite=>rzDemande('بدل كلمة السر',['كلمة السر ديال دابا، ولا الكود ديال Alfred'],async([v])=>{if(Date.now()>=RZ.u&&v&&await rzMaitre(v)){RZ.n=0;return ''}return rzEssai(v)},()=>rzNouveau(suite));
/* ---- journal : la classe du carnet, et le geste caché pour lire ---- */
const rzCarnet=()=>rzFerme()?RZ.ok?' rz':' rz rzx':'';
function rzRuban(bk,re){if(!rzJr())return;rzOuvre();const non=e=>{if(rzFerme())e.preventDefault()};['copy','cut','dragstart'].forEach(k=>bk.addEventListener(k,non));
const b=el('span','jrcl');let t=0;b.setAttribute('aria-hidden','true');const stop=()=>clearTimeout(t);b.addEventListener('contextmenu',e=>e.preventDefault());
b.addEventListener('pointerdown',()=>{stop();t=setTimeout(()=>{if(!PV.d)return;if(PV.rzl){PV.rzl=0;re();return}rzDemande('كلمة السر',['كلمة السر'],([v])=>rzEssai(v),()=>{PV.rzl=1;re()})},700)});['pointerup','pointercancel','pointerleave'].forEach(k=>b.addEventListener(k,stop));bk.appendChild(b)}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&PV.rzl){PV.rzl=0;if(PV.d&&PV.tab==='j'&&PV.rr)PV.rr()}});
/* ---- réglages ---- */
function rzRegle(card,B,note,re){if(!rzD())return;const z=rzD(),c=card('🔤 اللغة السرية');note(c,RZ.ok?'الدروس والتمارين فالأكاديمية.':'ماقدرتش نحل ملف الرموز. خاصو الإنترنت مرة وحدة.');if(!RZ.ok){B(c,'عاود',()=>{rzOuvre();setTimeout(re,800)});return}
if(z.p){B(c,'🔑 بدل كلمة السر ديال اليوميات',()=>rzChange(re));B(c,z.j===0?'رجع اليوميات للرموز':'اليوميات بالكتابة العادية',()=>{if(z.j===0){delete z.j;pvSv();re();return}rzDemande('كلمة السر',['كلمة السر'],([v])=>rzEssai(v),()=>{rzD().j=0;pvSv();re()})})}}
/* ================= الأكاديمية ================= */
const rzS=(c,k)=>{const s=el('i','rzs'+(k?' '+k:''),c);s.dir='ltr';return s};
const rzAu=L=>L[Math.random()*L.length|0],rzMel=L=>L.map(x=>[Math.random(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
const rzCoupe=t=>nrm(t).match(/ch|gh|kh|ou|[a-z0-9]|[^a-z0-9]+/g)||[];
/* la police compose les signes : on lui donne le texte tel quel */
const rzMot=nrm;
/* sortes de signes : p ponctuation, n nombre, a lettre propre à l’arabe, l lettre latine */
const rzSorte=l=>/[:,\/.?!،"]/.test(l)?'p':/^(n\d|[0124568])$/.test(l)?'n':/^[\u0600-\u06ff]$/.test(l)?'a':'l',rzNom=l=>/^n\d$/.test(l)?l[1]:l;
const rzOk=70,rzC=()=>{const z=rzD();return z.c||(z.c={})},rzF=()=>{const z=rzD();return z.f||(z.f={})};
const rzLibre=i=>i===0||(rzC()[i-1]||0)>=rzOk;
const rzSu=n=>new Set(RZ.o.l.slice(0,n).flatMap(l=>l[1]));
const rzLisible=S=>RZ.o.w.filter(([w])=>rzCoupe(w).every(x=>S.has(x)));
/* carte dans « اليوم » */
function rzCarte(p){const c=el('section','pvcard rzca rzn'),z=rzD();c.dir='rtl';c.append(el('div','aph','اللغة السرية'));if(z&&RZ.ok){const n=RZ.o.l.filter((_,i)=>(rzC()[i]||0)>=rzOk).length;c.append(el('p','pvp',n+' من '+RZ.o.l.length+' دروس'),acBar(n/RZ.o.l.length))}else c.append(el('p','pvp','تعلم تكتب وتقرا بالرموز ديالك.'));
c.append(acB(z?'كمل التعلم':'بدا',()=>rzPage(),z?'':'g'));p.appendChild(c)}
const rzFen=(k,t,back)=>{const b=acPage(k,t,back),d=el('div','rzp rzn');d.dir='rtl';d.lang='ar';b.appendChild(d);b.scrollTop=0;return d};
function rzPage(){const b=rzFen('rz','اللغة السرية'),z=rzD();
if(!z||!RZ.ok){const f=el('form'),m=el('div','pvm2'),g=el('button','pvb',z?'عاود':'فعل');m.setAttribute('role','alert');let i=null;if(!z){f.append(el('p','pvp','دخل كود التفعيل مرة وحدة. من بعد كيتحفظ مشفر مع حوايجك.'));i=el('input');i.id='rzcode';i.dir='ltr';i.autocomplete='off';i.autocapitalize='characters';i.spellcheck=false;i.placeholder='XXXXX-XXXXX-XXXXX-XXXXX';i.setAttribute('aria-label','كود التفعيل');f.append(i)}else f.append(el('p','pvp','ملف الرموز ما تحلش.'));f.append(m,g);b.append(f);
f.onsubmit=async e=>{e.preventDefault();if(g.disabled)return;g.disabled=true;m.textContent='';const D0=PV.d,k=z?z.k:rzNet(i.value);try{await rzLit(k)}catch(x){g.disabled=false;m.textContent=x&&x.code?'الكود ماشي صحيح.':'ماقدرتش نجيب ملف الرموز. شوف الإنترنت.';return}
if(PV.d!==D0)return;if(!z){PV.d.rz=Object.assign({},PV.d.rz,{k});pvSv()}if(PV.d.rz.p)rzPage();else rzNouveau(()=>{rzPage();toast('اليوميات ولات رموز ✅')})};return}
if(!z.p){b.append(el('p','pvp','بقات كلمة السر باش اليوميات تولي رموز.'),acB('ختار كلمة السر',()=>rzNouveau(rzPage),''))}
b.append(el('div','lsec','الدروس'));const L=el('div','pvcard acls');RZ.o.l.forEach(([t,k],i)=>{const o=rzLibre(i),s=rzC()[i]||0,x=el('button','acli'+(s>=rzOk?' lu':'')),n=el('span');x.type='button';x.disabled=!o;n.append(el('b',null,t),el('small',null,s?'أحسن نتيجة '+s+'%':o?'واجد':'كمل الدرس اللي قبل'));x.append(el('i',null,i+1),n,el('em',null,s>=rzOk?'✓':o?'‹':''));x.onclick=()=>rzLecon(i);L.append(x)});b.append(L);
b.append(el('div','lsec','التمرين'),acB('تمرين مخلط',()=>rzLibreEx(),''),acB('قرا جملة كاملة',()=>rzPhrase()),acB('المفتاح',()=>rzCle()))}
const rzTuile=s=>{const d=el('div');d.append(rzS(s.c),el('b',null,rzNom(s.l)),el('small',null,RZ.o.m[s.i]||s.i));return d};
const rzGrille=L=>{const g=el('div','rzg');g.append(...L.map(rzTuile));return g};
const rzRegles=b=>RZ.o.r.forEach(t=>b.append(el('p','pvp',t)));
function rzCle(){const b=rzFen('rzk','المفتاح');rzRegles(b);b.append(rzGrille(RZ.o.z.map(([l,i,c])=>({l,i,c}))));const s=el('div','rzsep');RZ.o.k.forEach(([c,t])=>s.append(rzS(c),el('small',null,t)));b.append(s)}
function rzLecon(i){const [t,k,x]=RZ.o.l[i],b=rzFen('rzl','الدرس '+(i+1)+' من '+RZ.o.l.length);b.append(el('h2',null,t),el('p','pvp',x));if(k.length)b.append(rzGrille(k.flatMap(l=>RZ.by[l])));else{const g=el('div','rzg ar');RZ.o.ar.slice(0,6).forEach(w=>{const d=el('div'),s=rzS(w);s.dir='rtl';d.append(s,el('b',null,w));g.append(d)});b.append(g)}
b.append(acB('بدا التمرين',()=>rzJeu(rzQuestions(k,rzSu(i+1),i),p=>{const c=rzC();if(p>(c[i]||0)){c[i]=p;pvSv()}},()=>rzLecon(i),p=>p>=rzOk&&RZ.o.l[i+1]?()=>rzLecon(i+1):null),''))}
/* ---- réponse écrite : la darija n’a pas une seule orthographe. Même mot si les consonnes sont les mêmes : a et e ne comptent pas (kteb, ktab), ni les doublées ;
   i = y, o = u = ou = w, sh = ch, 5 = kh, q = 9. Les lettres arabes sont ramenées aux mêmes sons. 3, 7, 9, h, k… restent distincts : c’est ce qu’on apprend à lire. ---- */
const RZ_AR={ا:'',أ:'',إ:'',آ:'',ى:'',ة:'',ء:'',ب:'b',ت:'t',ث:'t',ج:'j',ح:'7',خ:'K',د:'d',ذ:'d',ر:'r',ز:'z',س:'s',ش:'C',ص:'s',ض:'d',ط:'t',ظ:'d',ع:'3',غ:'G',ف:'f',ق:'9',ك:'k',گ:'g',ڭ:'g',ل:'l',م:'m',ن:'n',ه:'h',و:'u',ؤ:'u',ي:'i',ئ:'i',پ:'p',ڤ:'v'},rzAr=t=>/[\u0621-\u06ff]/.test(t);
const rzCleMot=t=>nrm(t).replace(/[\u0640\u064b-\u065f\u0670]/g,'').replace(/ch|sh/g,'C').replace(/kh|5/g,'K').replace(/gh/g,'G').replace(/[\u0621-\u06ff]/g,c=>RZ_AR[c]||'').replace(/[^a-z0-9CKG]|[ae2]/g,'').replace(/q/g,'9').replace(/c/g,'k').replace(/6/g,'t').replace(/[ouw]+/g,'u').replace(/[iy]+/g,'i').replace(/([^\d])\1+/g,'$1');
/* l’arabe n’écrit pas les voyelles courtes : on les oublie des deux côtés */
const rzMeme=(x,w)=>{const a=rzCleMot(x),b=rzCleMot(w),c=t=>t.replace(/[ui]/g,'').replace(/([^\d])\1+/g,'$1');return a===b||rzAr(x)&&!!c(b)&&c(a)===c(b)};
/* mot écrit en arabe comme dans la leçon ; گ s’écrit aussi ق ou ك */
const rzNu=t=>nrm(t).replace(/[\u0640\u064b-\u065f\u0670\s]/g,'').replace(/ى/g,'ي').replace(/ة/g,'ه'),rzJuste=(v,q)=>{const x=v.trim();if(!x)return false;if(rzMeme(x,q.r))return true;const g=t=>/[گڭ]/.test(q.a||'')?t.replace(/[گڭق]/g,'ك'):t;return !!q.a&&g(rzNu(x))===g(rzNu(q.a))};
/* phrase : [mot juste ?], en alignant les mots pour qu’un oubli ne décale pas la suite ; les espaces ne comptent pas si tout le reste est juste */
function rzPhraseOk(v,s){const A=v.trim().split(/\s+/),W=s.split(' ');if(rzMeme(v,s))return W.map(()=>true);const n=A.length,m=W.length,T=Array.from({length:n+1},()=>Array(m+1).fill(0)),eq=(i,j)=>rzMeme(A[i],W[j]);
for(let i=n-1;i>=0;i--)for(let j=m-1;j>=0;j--)T[i][j]=eq(i,j)?1+T[i+1][j+1]:Math.max(T[i+1][j],T[i][j+1]);
const o=W.map(()=>false);let i=0,j=0;while(i<n&&j<m){if(eq(i,j)){o[j]=true;i++;j++}else if(T[i+1][j]>=T[i][j+1])i++;else j++}return o}
/* ---- questions : {a: le mot en arabe, s: ce qu’on montre, q, r: bonne réponse, c: choix, d: explication, g: signe travaillé, e: 1 = à écrire} ---- */
const rzAutres=(r,T,n,x)=>{const o=new Set([r]);if(x&&x!==r)o.add(x);const L=rzMel(T);while(o.size<n&&L.length)o.add(L.pop());return rzMel([...o])};
const rzLettres=l=>Object.keys(RZ.by).filter(x=>x.length<4&&rzSorte(x)===rzSorte(l));
const rzDit=g=>'« '+(RZ.o.m[g.i]||g.i)+' » هي '+rzNom(g.l);
const rzQa=g=>({s:g.c,q:{n:'شنو هو الرقم؟',p:'شنو هي العلامة؟'}[rzSorte(g.l)]||'شنو هو الحرف؟',r:rzNom(g.l),c:rzAutres(rzNom(g.l),rzLettres(g.l).map(rzNom),4,rzNom(g.tr)),d:rzDit(g),g});
const rzQb=g=>{const o=rzMel(rzLettres(g.l).filter(l=>l!==g.l)).slice(0,3).map(l=>rzAu(RZ.by[l]).c);return {t:rzNom(g.l),q:'شنو هو الرمز ديالو؟',r:g.c,c:rzMel([g.c,...o]),si:1,d:rzDit(g),g}};
const rzQm=([w,a],e)=>e?{s:rzMot(w),q:'كتب الكلمة بالحروف العادية',r:w,a,e:1,d:w+' : '+a}:{s:rzMot(w),q:'شنو هي الكلمة؟',r:w,c:rzAutres(w,RZ.o.w.map(x=>x[0]).sort((x,y)=>Math.abs(x.length-w.length)-Math.abs(y.length-w.length)).slice(0,9).filter(x=>x!==w),4),d:w+' : '+a};
const rzQar=w=>({s:w,ar:1,q:'شنو هي الكلمة؟',r:w,c:rzAutres(w,RZ.o.ar,4),d:w});
const rzNb=()=>String(Math.round(10**(1+Math.random()*4))),rzQn=()=>{const n=rzNb();return {s:rzMot(n),q:'شنو هو الرقم؟',r:n,c:rzAutres(n,[rzNb(),rzNb(),rzNb(),rzNb(),rzNb()],4),d:n}};
function rzQuestions(k,S,i){if(!k.length)return rzMel(RZ.o.ar).slice(0,10).map(rzQar);const G=k.flatMap(l=>RZ.by[l]),so=rzSorte(k[0]),W=so==='n'?[1,2,3,4].map(rzQn):so==='a'?rzMel(RZ.o.ar.filter(w=>k.some(l=>w.includes(l)))).slice(0,6).map(rzQar):rzMel(rzLisible(S).filter(([w])=>rzCoupe(w).some(x=>k.includes(x)))).slice(0,5).map((w,n)=>rzQm(w,i>2&&n>2));
return [...rzMel(G).map(rzQa),...rzMel(G).slice(0,3).map(rzQb),...W]}
function rzLibreEx(){let n=1;while(n<RZ.o.l.length&&rzLibre(n))n++;const S=rzSu(n),F=rzF(),G=[...S].flatMap(l=>RZ.by[l]),sac=G.flatMap(g=>Array(1+3*(F[g.i]||0)).fill(g)),pris=new Set();while(pris.size<Math.min(8,G.length))pris.add(rzAu(sac));
const P=[...pris],W=rzMel(rzLisible(S)).slice(0,5);rzJeu(rzMel([...P.map((g,j)=>j%3===2?rzQb(g):rzQa(g)),...W.map((w,j)=>rzQm(w,j>2&&n>3))]),()=>{},rzLibreEx)}
/* joue une série ; fini(%) enregistre, encore() recommence, apres(%) = bouton « الدرس الجاي » */
function rzJeu(Q,fini,encore,apres){let n=0,bon=0;const F=rzF();
const suite=()=>{const b=rzFen('rzq','التمرين');if(n>=Q.length){const p=Math.round(bon/Q.length*100);fini(p);pvSv();const nx=apres&&apres(p);if(p>=rzOk)confetti();b.append(el('div','rzfin',p+'%'),el('p','pvp',bon+' من '+Q.length+(p>=rzOk?'. مزيان.':'. خاصك '+rzOk+'% باش تدوز. عاود، الأغلاط كيرجعو ليك.')));if(nx)b.append(acB('الدرس الجاي',()=>{fer();nx()},''));b.append(acB('عاود',()=>{fer();encore()},nx?'g':''),acB('سد',fer));return}
const q=Q[n],h=el('div','rzh'),m=el('p','rzr'),z=el('div','rzc'+(q.c&&q.r.length>3?' mots':''));m.setAttribute('role','status');h.append(q.t?el('b',null,q.t):rzS(q.s,q.r.length>2?'mot':''));if(q.ar)h.firstChild.dir='rtl';b.append(acBar(n/Q.length),el('p','pvp',q.q),h,z,m);
const juge=(ok,x)=>{if(ok)bon++;if(q.g){F[q.g.i]=ok?Math.max(0,(F[q.g.i]||0)-1):(F[q.g.i]||0)+1}m.className='rzr '+(ok?'ok':'ko');m.textContent=(ok?'صحيح. ':'لا. ')+q.d;n++;b.append(acB(n<Q.length?'اللي من بعد':'شوف النتيجة',suite,''));const e=b.lastChild;e.scrollIntoView({block:'nearest'});e.focus({preventScroll:true})};
if(q.e){const f=el('form'),i=el('input'),g=el('button','pvb','تأكد');i.dir='auto';i.placeholder='بالعربية ولا باللاتينية';i.autocomplete='off';i.autocapitalize='off';i.spellcheck=false;i.setAttribute('aria-label',q.q);f.append(i,g);z.append(f);f.onsubmit=e=>{e.preventDefault();if(g.disabled||!i.value.trim())return;g.disabled=i.readOnly=true;juge(rzJuste(i.value,q))};i.focus()}
else q.c.forEach(c=>{const x=el('button',q.si?'rzs':null,c);x.type='button';x.dir=q.ar?'rtl':'ltr';x.dataset.r=c===q.r?1:0;x.onclick=()=>{z.querySelectorAll('button').forEach(y=>{y.disabled=true;if(y.dataset.r==='1')y.classList.add('ok')});if(c!==q.r)x.classList.add('ko');juge(c===q.r)};z.append(x)})};
const fer=()=>{const w=$('#pv .acp[data-p="rzq"]');if(w)w.remove();document.querySelectorAll('#pv .acp[data-p="rzl"]').forEach(x=>x.remove());rzPage()};suite()}
function rzPhrase(){const b=rzFen('rzf','قرا جملة'),s=rzAu(RZ.o.s),f=el('form'),t=el('input'),g=el('button','pvb','تأكد'),r=el('p','rzr');t.dir='auto';t.autocomplete='off';t.autocapitalize='off';t.spellcheck=false;t.setAttribute('aria-label','الجملة بالحروف العادية');t.placeholder='كتب شنو قريتي';r.setAttribute('role','status');r.dir='ltr';const h=el('div','rzh');h.append(rzS(rzMot(s),'phrase'));f.append(t,g);b.append(el('p','pvp','قرا الرموز وكتب الجملة.'),h,f,r);
f.onsubmit=e=>{e.preventDefault();if(g.disabled||!t.value.trim())return;g.disabled=true;const A=rzPhraseOk(t.value,s);s.split(' ').forEach((w,i)=>r.append(el('span',A[i]?'ok':'ko',w),' '));b.append(acB('جملة أخرى',rzPhrase,''))}}
