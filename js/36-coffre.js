/* Coffre : cinq خزنات (numéros de téléphone : js/38, dates de fin des papiers : js/65). PDF et photos (PV.d.docs, fichiers chiffrés « doc:<id> ») et comptes avec mot de passe (PV.d.mdp).
   Vie privée : les comptes ne sont lus que par cet écran. Rien ici ne part vers l’IA (ni pvoSys, ni l’outil « lire »), sauf un PDF qu’Othman choisit d’interroger (js/46-pdf.js, Groq seulement).
   Une synchro peut remplacer PV.d pendant qu’une fenêtre est ouverte : on retrouve toujours la ligne par son id au moment d’écrire. */
const CF_T='application/pdf',CF_V={pdf:['📄','خزنة PDF','عقود، شواهد، فواتير…'],img:['🖼','خزنة التصاور','لاكارط، الباسبور، تصاور خاصة…'],cpt:['🔑','خزنة الحسابات','Facebook، Riot، Gmail… مع كلمة السر'],tel:['📞','خزنة الأرقام','نمرات الناس اللي تقدر تحتاجهم'],wr:['🪪','تواريخ الوراق','فوقاش كتسالي البطاقة، الباسبور، التأمين…']};
const cfDocs=k=>((PV.d&&PV.d.docs)||[]).filter(m=>(m.type===CF_T)===(k==='pdf')),cfN=k=>k==='cpt'?(PV.d.mdp||[]).length:k==='tel'?(PV.d.tel||[]).length:k==='wr'?(PV.d.wr||[]).length:cfDocs(k).length;
const cfP=(p,t,c)=>{const e=el('p','pvp '+(c||''),t);e.dir='rtl';p.appendChild(e);return e};
const cfB=(p,l,f,c)=>{const b=el('button','pvb '+(c||''),l);b.dir='rtl';b.onclick=f;p.appendChild(b);return b};
function cfPage(bd,re){const k=CF_V[PV.cv]?PV.cv:null,go=v=>{PV.cv=v;re();bd.scrollTop=0};
if(!k){qsGarde(bd);Object.entries(CF_V).forEach(([v,[ic,t,s]])=>{const b=el('button','pvcard cfv'),x=el('div');b.dir='rtl';b.dataset.v=v;x.append(el('b',null,t),el('small',null,s));b.append(el('span','almd',ic),x,el('em',null,String(cfN(v))));b.onclick=()=>go(v);bd.appendChild(b)});
cfP(bd,'كلشي هنا مشفر بالكود ديالك. إلا كنتي داخل للحساب، كتبقى نسخة مشفرة فالـ cloud، وما كتقراش بلا الكود.');return}
const h=el('div','cfh',CF_V[k][1]);h.dir='rtl';bd.appendChild(h);/* retour : la flèche du haut (alBack) */
(k==='cpt'?cfComptes:k==='tel'?tlPage/* js/38 */:k==='wr'?wrPage/* js/65 */:cfFichiers)(bd,re,k)}
/* ---- PDF et photos ---- */
async function cfAjoute(f,pr,n){const key=await pvDocKey(),id=pvId(),iv=crypto.getRandomValues(new Uint8Array(12)),ct=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,pr.buf);await pvPut({iv,ct,type:pr.type},'doc:'+id);
if(!PV.d){await pvDel('doc:'+id);throw new Error('Alfred تسد. حلو وعاود.')}(PV.d.docs=PV.d.docs||[]).push({id,n,type:pr.type,size:pr.buf.byteLength,d:today()});await pvSave()}
const cfNom=f=>f.name.replace(/\.[^.]+$/,'')||'بلا سمية';
function cfChoisir(k,re){const fi=el('input');fi.type='file';fi.multiple=true;fi.accept=k==='pdf'?CF_T:'image/*';fi.onchange=async()=>{const L=[...fi.files];if(!L.length)return;if(!PV.d){info('Alfred تسد. حلو وعاود زيد الملف.');return}
if(L.length===1){try{const f=L[0],pr=await pvDocPrep(f);if(!PV.d)return;pvSheet('السمية',p=>{const n=pvIn(p,'السمية',cfNom(f),k==='pdf'?'مثلا: عقد الخدمة':'مثلا: la carte');n.dir='auto';return ()=>n.value.trim()},n=>{if(!n){info('كتب شي سمية.');return false}cfAjoute(f,pr,n).then(()=>{toast('تخبات 🔐');re()},e=>info('ما تزادش: '+(e&&e.message||e)))})}catch(e){info('ما قدرتش نقراه: '+(e&&e.message||e))}return}
let ok=0;const ko=[];toast('كنخبي '+L.length+'…');for(const f of L){if(!PV.d){ko.push(cfNom(f));continue}try{await cfAjoute(f,await pvDocPrep(f),cfNom(f));ok++}catch(_){ko.push(cfNom(f))}}
if(PV.d)re();if(ko.length)info('تخباو '+ok+'. ما تزادوش: '+ko.join('، '));else toast('تخباو '+ok+' 🔐')};pvAway();fi.click()}
/* fichier déchiffré, du téléphone ou du cloud */
async function cfLit(m){const x=await pvGet('doc:'+m.id)||await pvDocDown(m).catch(()=>null);if(!x)throw new Error('ما لقيتوش، لا فالتيليفون لا فالـ cloud.');return new Blob([await crypto.subtle.decrypt({name:'AES-GCM',iv:x.iv},await pvDocKey(),x.ct)],{type:m.type})}
function cfFichiers(bd,re,k){const L=cfDocs(k).slice().reverse(),img=k==='img';cfB(bd,img?'➕ زيد تصاور':'➕ زيد PDF',()=>cfChoisir(k,re));
if(!L.length){bd.appendChild(alVide(CF_V[k][0],img?'مازال ما كاينة حتى تصويرة.':'مازال ما كاين حتى PDF.'))}
else if(img){const g=el('div','cfg');bd.appendChild(g);const T=PV.th=PV.th||{};let q=Promise.resolve();
/* miniatures : déchiffrées une par une, seulement quand elles arrivent à l’écran */
const mini=(m,b)=>{q=q.then(async()=>{if(!b.isConnected||!PV.d||PV.th!==T)return;try{const bm=await createImageBitmap(await cfLit(m),{resizeWidth:240}),c=el('canvas');c.width=bm.width;c.height=bm.height;c.getContext('2d').drawImage(bm,0,0);bm.close();T[m.id]=c;if(b.isConnected)b.querySelector('i').replaceChildren(c)}catch(_){b.classList.add('ko')}})};
const io=new IntersectionObserver(E=>E.forEach(e=>{if(e.isIntersecting){io.unobserve(e.target);mini(e.target._m,e.target)}}),{root:bd,rootMargin:'200px'});
L.forEach(m=>{const b=el('button','cfi'),i=el('i','almd','🖼'),n=el('span','cfu',m.n);n.dir='auto';b._m=m;b.append(i,n);b.onclick=()=>cfOuvre(m,re);g.appendChild(b);if(T[m.id])i.replaceChildren(T[m.id]);else io.observe(b)})}
else L.forEach(m=>{const r=el('button','pvcard pvtx cfl'),l=el('div'),n=el('div','cfu',m.n);n.dir='auto';r.dir='rtl';l.append(n,el('div','pvmeta',m.d.split('-').reverse().join('/')+' · \u2066'+(m.size>1048576?(m.size/1048576).toFixed(1)+' Mo':Math.max(1,Math.round(m.size/1024))+' Ko')+'\u2069'));r.append(el('span','almd','📄'),l);r.onclick=()=>cfOuvre(m,re);bd.appendChild(r)});
cfP(bd,img?'التصاور كيتصغرو (1800 بيكسل) باش ما يثقلوش. إلا محتاج الأصلية بالجودة كاملة، ما تمسحهاش من التيليفون.':'حتى \u206610 Mo\u2069 لكل PDF.')}
async function cfOuvre(m,re){let bl;try{if(!await pvGet('doc:'+m.id))toast('☁ كنجيبو من الـ cloud…');bl=await cfLit(m)}catch(e){info('ما قدرتش نحلو: '+(e&&e.message||e));return}if(!PV.d)return;
if(PV.url)URL.revokeObjectURL(PV.url);PV.url=URL.createObjectURL(bl);const pdf=m.type===CF_T,id=m.id,moi=()=>((PV.d&&PV.d.docs)||[]).find(x=>x.id===id);
pvPanel(pdf?'📄 PDF':'🖼 تصويرة',(p,close)=>{const n=el('p','pvp cfu',m.n);n.dir='auto';p.appendChild(n);
if(pdf){cfB(p,'🎩 لخصو ولا سول عليه',()=>{close();pqEcran(id)});cfB(p,'حل الـ PDF',()=>{pvAway();window.open(PV.url,'_blank')},'g')}else{const im=el('img','cfim');im.alt=m.n;im.src=PV.url;p.appendChild(im)}
cfB(p,'📤 صيفط / حفظ فالتيليفون',async()=>{const fn=(m.n.replace(/[^\p{L}\p{N}_\- ]+/gu,'').trim()||'document')+(pdf?'.pdf':'.jpg'),f=new File([bl],fn,{type:m.type});pvAway();if(navigator.canShare&&navigator.canShare({files:[f]})){try{await navigator.share({files:[f],title:fn});return}catch(e){if(e&&e.name==='AbortError')return}}const a=el('a');a.href=PV.url;a.download=fn;document.body.appendChild(a);a.click();a.remove()},'g');
cfB(p,'✏️ بدل السمية',()=>pvSheet('السمية',q=>{const i=pvIn(q,'السمية',m.n);i.dir='auto';return ()=>i.value.trim()},v=>{if(!v)return false;const x=moi();if(x)x.n=v;pvSv();close();re()}),'g');
cfB(p,'🗑 مسح',()=>pvAsk('نمسحو نهائيا؟',async()=>{PV.d.docs=PV.d.docs.filter(x=>x.id!==id);if(PV.th)delete PV.th[id];await pvSave();await pvDel('doc:'+id);await pvDel('pq:'+id);pvDocCloudDel(id);close();re()}),'r')})}
/* ---- comptes ---- */
const CF_NOMS=['Facebook','Gmail','Riot'],cfCpt=id=>((PV.d&&PV.d.mdp)||[]).find(x=>x.id===id);
const cfOeil=(b,on)=>{b.textContent=on?'🙈':'👁';b.setAttribute('aria-label',on?'خبي كلمة السر':'بين كلمة السر');b.setAttribute('aria-pressed',String(on))};
const cfCopie=(v,t)=>navigator.clipboard.writeText(v).then(()=>toast(t),()=>info('ما قدرتش ننسخ.'));
function cfComptes(bd,re){cfB(bd,'➕ زيد حساب',()=>cfForme(null,re));const L=(PV.d.mdp||[]).slice().sort((a,b)=>a.n.localeCompare(b.n));if(!L.length)bd.appendChild(alVide('🔑','مازال ما كاين حتى حساب.'));
L.forEach(x=>{const r=el('button','pvcard pvtx cfl'),l=el('div'),n=el('div','cfu',x.n),u=el('div','pvmeta cfu',x.u||'—');n.dir=u.dir='auto';r.dir='rtl';l.append(n,u);const ic=el('span','almd cfu',([...x.n][0]||'?').toUpperCase());r.append(ic,l);r.onclick=()=>cfVoir(x.id,re);bd.appendChild(r);imLogo(ic,x.n)/* js/37 */});
cfP(bd,'كلمات السر ما كيمشيو لحتى IA. زيدهم غير من هنا، وما تكتبهمش فالدردشة مع Alfred.')}
function cfVoir(id,re){const x=cfCpt(id);if(!x)return;pvPanel('🔑 الحساب',(p,close)=>{const t=el('p','cfu cft',x.n);t.dir='auto';p.appendChild(t);
const row=(l,v,cl)=>{p.appendChild(el('label','pvl',l)).dir='rtl';const r=el('div','cfr'),s=el('span','cfu '+(cl||''),v);s.dir='ltr';r.appendChild(s);p.appendChild(r);return [r,s]},cp=(r,l,f)=>{const b=el('button','pvi','📋');b.setAttribute('aria-label',l);b.onclick=f;r.appendChild(b)};
if(x.u){const [r]=row('الإيميل ولا اسم المستخدم',x.u);cp(r,'نسخ اسم المستخدم',()=>cfCopie(x.u,'تنسخ ✅'))}
{const H='••••••••••',[r,s]=row('كلمة السر',H,'cfmdp'),e=el('button','pvi');let on=false;cfOeil(e,on);e.onclick=()=>{on=!on;s.textContent=on?x.p:H;cfOeil(e,on)};r.appendChild(e);cp(r,'نسخ كلمة السر',()=>cfCopie(x.p,'كلمة السر تنسخات ✅'))}
if(x.no){p.appendChild(el('label','pvl','ملاحظة')).dir='rtl';const n=el('p','pvp cfu',x.no);n.dir='auto';n.style.whiteSpace='pre-wrap';p.appendChild(n)}
cfB(p,'✏️ بدل',()=>cfForme(id,()=>{close();re()}),'g');cfB(p,'🗑 مسح',()=>pvAsk('نمسح هاد الحساب من الخزنة؟',()=>{PV.d.mdp=PV.d.mdp.filter(y=>y.id!==id);pvSv();close();re()}),'r')})}
function cfForme(id,re){const x=id?cfCpt(id):null;if(id&&!x)return;pvSheet(x?'بدل الحساب':'حساب جديد',p=>{const I=(l,v,ph,ty)=>{const i=pvIn(p,l,v,ph,ty);i.previousSibling.dir='rtl';i.autocomplete='off';i.autocapitalize='off';i.spellcheck=false;return i};
const n=I('السمية',x&&x.n,'Facebook');n.dir='auto';if(!x){const c=el('div','pvch');CF_NOMS.forEach(t=>{const b=el('button',null,t);b.type='button';b.onclick=()=>{n.value=t;u.focus()};c.appendChild(b)});p.appendChild(c)}
const u=I('الإيميل ولا اسم المستخدم',x&&x.u,''),w=I('كلمة السر',x&&x.p,'','password');u.dir=w.dir='ltr';const r=el('div','cfr'),e=el('button','pvi');e.type='button';w.replaceWith(r);r.append(w,e);cfOeil(e,false);e.onclick=()=>{const on=w.type==='password';w.type=on?'text':'password';cfOeil(e,on)};
const no=I('ملاحظة (إلا بغيتي)',x&&x.no,'','area');no.rows=2;no.dir='auto';return ()=>({n:n.value.trim(),u:u.value.trim(),p:w.value,no:no.value.trim()})},
v=>{if(!v.n||!v.p){info('خاص السمية وكلمة السر.');return false}v.m=Date.now();const y=id&&cfCpt(id);if(y)Object.assign(y,v);else(PV.d.mdp=PV.d.mdp||[]).push(Object.assign({id:pvId()},v));pvSv();toast('تخبات 🔐');re()})}
