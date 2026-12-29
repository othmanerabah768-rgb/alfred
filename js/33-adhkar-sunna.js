/* الأذكار، السبحة والسنة النبوية : trois autres endroits de la section القرآن (le cinquième, الفرائض, est dans js/64).
   RÈGLE : aucun texte religieux n’est écrit ici, ni par une IA. حصن المسلم vient de coran/adhkar.json (tools/adhkar.py) ; les hadiths, tels quels, de coran/sunna.json et coran/charh.json (tools/sunna.py, HadeethEnc.com).
   PV.qm : endroit (q, a, t, s, f) ; PV.ad : chapitre ouvert ; PV.sc : catégorie ; PV.sh : hadith ouvert.
   q.dk={d:jour,c:{chapitre:{texte:nombre}}} ; q.dm=1 dès qu’il utilise الصباح ou المساء ; q.tb={d:jour,k:{texte:nombre},i:choisi,b:but,n:tour en cours,s:étape après la prière} ; q.sn=[{id,h:hadith}] */
const adTout=()=>qrUne('ad',async()=>{const [a]=await Promise.all([qrJson('adhkar.json'),qrTexte()]);QR.ad=a;QR.ae={};a.forEach(c=>c.d.forEach(e=>QR.ae[e.i]=e))});
const snTout=()=>qrUne('sn',async()=>{const [s]=await Promise.all([qrJson('sunna.json'),qrNaskh()]);s.par={};s.c.forEach(c=>s.par[c[0]]=c);s.rg={};s.h.forEach((h,i)=>s.rg[h[0]]=i);QR.sn=s});
const snPlus=()=>qrUne('sx',async()=>{QR.sx=await qrJson('charh.json')});
const DI_S=d=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.700" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+d+'</svg>';
const DI_IC={q:DI_S('<path d="M12 6.500C10 4.800 7 4.500 3.500 5v13c3.500-.5 6.500-.2 8.500 1.500 2-1.700 5-2 8.500-1.500V5c-3.500-.5-6.500-.2-8.500 1.500zM12 6.500v13"/>'),
a:DI_S('<path d="M11 20.500l-4-1.500-3-5V9.500a1.300 1.300 0 0 1 2.600 0V13l1.900 2M8 15V6a1.500 1.500 0 0 1 3 0v14.500M13 20.500l4-1.500 3-5V9.500a1.300 1.300 0 0 0-2.600 0V13l-1.900 2M16 15V6a1.500 1.500 0 0 0-3 0v14.500"/>'),
t:DI_S([[12,4],[16.6,5.4],[19,9.200],[18,13.600],[14.500,16],[9.500,16],[6,13.600],[5,9.200],[7.400,5.400]].map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="1.700"/>').join('')+'<path d="M12 16.500v3M10.500 21.500L12 19.500l1.500 2"/>'),
s:DI_S('<path d="M12 2.500v2M12 4.500c4 2.200 5.500 4 5.500 6.500h-11c0-2.500 1.500-4.300 5.500-6.500zM5 11h14v9.500H5zM10 20.500V17a2 2 0 0 1 4 0v3.500M2.500 9.500v11h19v-11"/>'),
29:DI_S('<path d="M12 3v5M8.500 6L12 3l3.500 3M5 11l1.500 1.300M19 11l-1.500 1.300M2.500 17H6M18 17h3.500M8 17a4 4 0 0 1 8 0M4 21h16"/>'),30:DI_S('<path d="M12 8V3M8.500 5L12 8l3.500-3M5 11l1.500 1.300M19 11l-1.500 1.300M2.500 17H6M18 17h3.500M8 17a4 4 0 0 1 8 0M4 21h16"/>'),
31:DI_S('<path d="M20 14.500A8.500 8.500 0 0 1 9.500 4 8.500 8.500 0 1 0 20 14.500zM16 4h4l-4 4h4"/>')};DI_IC[27]=DI_IC.s;
const DI_L=[['q','القرآن'],['a','الأذكار'],['t','السبحة'],['s','السنة']];
function diPage(bd,re){if(PV.qh||PV.qp)return qrPage(bd,re);const m=PV.qm||'q',n=el('div','dinav');n.dir='rtl';n.setAttribute('role','tablist');
DI_L.forEach(([k,l])=>{const b=el('button',k===m?'on':'');b.type='button';b.setAttribute('role','tab');b.setAttribute('aria-selected',k===m);b.innerHTML=DI_IC[k];b.appendChild(el('span',null,l));b.onclick=()=>{const w=k===m;PV.qm=k;PV.ad=PV.sc=PV.sh=PV.sq=PV.fq=PV.fb=PV.fk=null;if(!w||k!=='q')PV.rr();diHaut()};n.appendChild(b)});
if(!PV.ad&&PV.sh==null&&!PV.sc&&!PV.fq)bd.appendChild(n);if(m==='q')return qrPage(bd,re);
const f=m==='f'?fqTout:m==='s'?snTout:adTout;if(m==='f'?!QR.fq:m==='s'?!QR.sn:!QR.ad||!QR.t){const w=alVide('📖','كنوجد ليك '+(m==='f'?'الفرائض':m==='s'?'الأحاديث':'الأذكار')+'…');w.dir='rtl';bd.appendChild(w);
f().then(()=>{if(PV.d&&PV.tab==='q'&&w.isConnected&&PV.rr)PV.rr()}).catch(e=>{if(!w.isConnected)return;w.lastChild.textContent=/empreinte/.test(e.message)?'الملف وصل ناقص ولا مبدل، وما بغيتش نوريه ليك حتى يكون صحيح. عاود من بعد.':'المرة الأولى خاصها الإنترنت باش يتحملو النصوص. من بعد كيخدمو بلا إنترنت.';const b=el('button','pvb','عاود');b.onclick=re;w.appendChild(b)});return}
const p=el('div','di');p.dir='rtl';p.lang='ar';bd.appendChild(p);(m==='a'?adPage:m==='t'?tbPage:m==='f'?fqPage:snPage)(p,re)}
const diHaut=()=>{const b=$('#pv .pvc');if(b)b.scrollTop=0};
/* retour : du plus profond vers l’accueil de l’endroit */
function diRetour(){if(fqRetour())return true;if(PV.sh!=null){PV.sh=null;PV.rr();const y=PV.sy;PV.sy=0;const b=$('#pv .pvc');if(b)b.scrollTop=y||0;return true}if(PV.sc){const c=QR.sn&&QR.sn.par[PV.sc];PV.sc=c&&c[1]||null;PV.rr();diHaut();return true}if(PV.ad){PV.ad=null;PV.rr();diHaut();return true}return false}
const diVib=m=>{try{navigator.vibrate&&navigator.vibrate(m)}catch(_){}};
let _di=0;const diSv=()=>{clearTimeout(_di);_di=setTimeout(()=>{if(PV.d)pvSv()},900)};/* un appui par seconde ne doit pas tout rechiffrer à chaque fois */
document.addEventListener('visibilitychange',()=>{if(document.hidden&&_di&&PV.d){clearTimeout(_di);_di=0;pvSv()}});
/* ---------- texte d’un dhikr : phrases du livre, versets pris dans la mushaf vérifiée ---------- */
function adTexte(e){const d=el('div','ditx');e.x.forEach(x=>{if(typeof x==='string'){x.split('\n').forEach(l=>d.appendChild(qrCite(l,'qrx')));return}
const [a,z,k]=x,r=qrRef(a),R=z-a>11;if(R){const b=el('button','pvb g','📖 حل سورة '+r.n+' فالمصحف');b.type='button';b.onclick=()=>{qrVa(qrPg(a),a)};d.append(el('p','qrx','سورة '+r.n+' كاملة ('+qn(z-a+1)+' آية)'),b);return}
const p=el('p','qrm dive');if(r.a===1&&r.s!==1&&r.s!==9)d.appendChild(el('div','qrm diba',QR.t.basmala[r.s]||QR.t.ayat[0]));for(let i=a;i<=z;i++)p.append(i===a&&k?QR.t.ayat[i].split(' ').filter(m=>m!=='۞').slice(k).join(' '):QR.t.ayat[i],el('span','qno',' \u06dd'+qn(qrRef(i).a)),' ');d.append(p,el('small','qrsr',qrDit(a)+(z>a?' - '+qn(qrRef(z).a):'')))});return d}
/* ---------- الأذكار ---------- */
const adJour=()=>{const q=qrD(),t=today();if(!q.dk||q.dk.d!==t)q.dk={d:t,c:{}};return q.dk};
const adVu=(c,e)=>Math.min(e.n,(adJour().c[c]||{})[e.i]||0),adReste=c=>{const C=QR.ad.find(x=>x.i===c);return C?C.d.filter(e=>adVu(c,e)<e.n).length:0};
const AD_G=[[29,'الصباح'],[30,'المساء'],[27,'من بعد الصلاة'],[31,'النوم']];
const adVa=c=>{PV.qm='a';PV.ad=c;PV.rr();diHaut()};
function adPage(p,re){if(PV.ad)return adChap(p,re);const g=el('div','adg');qrTitre('الأذكار','حصن المسلم');
AD_G.forEach(([c,l])=>{const C=QR.ad.find(x=>x.i===c),N=C.d.length,r=adReste(c),b=el('button','adt t'+c),x=el('div');b.type='button';b.innerHTML=DI_IC[c];x.append(el('b',null,l),el('small',null,r?r<N?'بقاو '+qn(r)+' من '+qn(N):qn(N)+' ذكر':'كملتيهم ✓'));b.appendChild(x);if(!r)b.classList.add('ok');b.onclick=()=>adVa(c);g.appendChild(b)});p.appendChild(g);
const s=el('input'),out=el('div');s.type='search';s.placeholder='قلب: السفر، الهم، المطر…';s.setAttribute('aria-label','قلب فالأذكار');s.value=PV.aq||'';s.enterKeyHint='search';p.append(s,out);
const dr=()=>{out.innerHTML='';const v=qrN(s.value),L=QR.ad.filter(c=>!v||qrN(c.t).includes(v)||c.d.some(e=>e.x.some(x=>typeof x==='string'&&qrN(x).includes(v))));if(!L.length)out.appendChild(el('p','pvmeta','ما لقيت والو. جرب كلمة وحدة.'));
L.forEach(c=>{const b=el('button','qrli adl'),e=el('span','qret'),x=el('span','qrlx');b.type='button';e.innerHTML=QR_ET;e.appendChild(el('i',null,qn(QR.ad.indexOf(c)+1)));x.appendChild(el('b','qrx',c.t));b.append(e,x);if(c.d.length>1)b.appendChild(el('em',null,qn(c.d.length)));b.onclick=()=>adVa(c.i);out.appendChild(b)})};
let tm=0;s.oninput=()=>{PV.aq=s.value;clearTimeout(tm);tm=setTimeout(dr,180)};dr();diSrc(p)}
function adChap(p,re){const c=PV.ad,C=QR.ad.find(x=>x.i===c);if(!C){PV.ad=null;return adPage(p,re)}qrTitre('الأذكار','حصن المسلم');
const h=el('div','adh'),ba=el('i'),nb=el('small');h.append(el('b','qrx',C.t),el('em'),nb);h.children[1].appendChild(ba);p.appendChild(h);const suit=C.d.some(e=>e.n>1)||C.d.length>3;
const et=()=>{const T=C.d.reduce((s,e)=>s+e.n,0),v=C.d.reduce((s,e)=>s+adVu(c,e),0),r=adReste(c);ba.style.width=v/T*100+'%';nb.textContent=r?r===C.d.length?qn(r)+(r===1?' ذكر':r>10||r===2?' ذكر':' أذكار'):'بقاو '+qn(r)+' من '+qn(C.d.length):'كملتيهم، الله يتقبل';fin.hidden=!!r};
const fin=el('div','adf'),za=el('button','pvb g','عاود من الأول');fin.append(el('b',null,'كملتي، الله يتقبل منك'),za);za.type='button';za.onclick=()=>{adJour().c[c]={};diSv();PV.rr();diHaut()};h.children[1].hidden=nb.hidden=!suit;
C.d.forEach(e=>{const k=el('div','adc');k.dataset.i=e.i;k.appendChild(adTexte(e));if(e.f)k.appendChild(el('p','qrx adfa',e.f));
const b=el('button','adn'),n=el('b'),l=el('small'),dit=()=>{const v=adVu(c,e),ok=v>=e.n;k.classList.toggle('ok',ok);b.style.setProperty('--p',v/e.n*360+'deg');n.textContent=ok?'✓':e.n>1?qn(e.n-v):'✓';b.classList.toggle('un',e.n===1&&!ok);l.textContent=ok?'تقال':e.n>1?'بقاو من '+qn(e.n):'قريتو';b.setAttribute('aria-label',ok?'تقال':'عد مرة، بقاو '+(e.n-v))};
b.type='button';b.append(n,l);b.onclick=()=>{const o=adJour().c,m=o[c]=o[c]||{},v=adVu(c,e);if(v>=e.n)return;m[e.i]=v+1;if(c===29||c===30)qrD().dm=1;diSv();if(!adReste(c))m.f=1;diVib(v+1>=e.n?[25,40,25]:12);dit();et();
if(v+1>=e.n){const s=[...p.querySelectorAll('.adc')].find(x=>!x.classList.contains('ok')&&x.compareDocumentPosition(k)&2);const y=s||(!fin.hidden&&fin);if(y)setTimeout(()=>{if(y.isConnected)y.scrollIntoView({block:s?'start':'center',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})},260)}};
const so=el('details'),su=el('summary',null,'المصدر');so.append(su,el('p','qrx adso',e.s));const f=el('div','adb');f.append(so,b);k.appendChild(f);dit();p.appendChild(k)});p.appendChild(fin);et()}
/* accueil d’Alfred : seulement s’il a déjà utilisé أذكار الصباح ou المساء, à leur heure, et s’il en reste */
function adHome(bd){const q=PV.d.qr;if(!q||!q.dm)return;const h=new Date().getHours(),c=h>=4&&h<12?29:h>=15&&h<22?30:0;if(!c)return;const D=q.dk&&q.dk.d===today()?q.dk.c[c]||{}:{};if(D.f)return;
const b=el('button','pvcard alrit'),x=el('div'),i=el('span','alti');b.type='button';b.dir='rtl';b.dataset.s='q';i.innerHTML=DI_IC[c];x.append(el('b',null,c===29?'أذكار الصباح':'أذكار المساء'),el('small',null,Object.keys(D).length?'كمل اللي بقا':'حصن المسلم'));b.append(i,x,el('i',null,'‹'));b.onclick=()=>{PV.go('q');adVa(c)};bd.appendChild(b)}
/* ---------- السبحة ---------- */
const TB_I=[86,319,320,111,109,83,114,115],TB_P=[[86,33],[319,33],[320,33],[321,1]];/* les phrases et la suite « après la prière » sont celles de حصن المسلم */
const tbD=()=>{const q=qrD(),t=today(),b=q.tb=q.tb||{i:86,b:33,n:0};if(b.d!==t){b.d=t;b.k={}}return b};
function tbPage(p,re){const b=tbD(),S=b.s!=null,e=()=>QR.ae[S?TB_P[b.s][0]:b.i]||QR.ae[86],but=()=>S?TB_P[b.s][1]:b.b;qrTitre('السبحة','ورك فين ما بغيتي فالدائرة');
const sg=el('div','pvseg');[[0,'ذكر واحد'],[1,'من بعد الصلاة']].forEach(([k,l])=>{const x=el('button',S===!!k?'on':'',l);x.type='button';x.onclick=()=>{b.s=k?0:null;b.n=0;diSv();PV.rr()};sg.appendChild(x)});p.appendChild(sg);
if(S){const o=el('div','tbs');TB_P.forEach(([i,n],k)=>{const x=el('span',k<b.s?'ok':k===b.s?'on':'');x.append(el('b','qrx',QR.ae[i].x[0].split('،')[0]),el('small',null,k<b.s?'✓':qn(n)));o.appendChild(x)});p.appendChild(o)}
else{const o=el('div','tbc');TB_I.forEach(i=>{const x=el('button','qrx'+(i===b.i?' on':''),QR.ae[i].x[0]);x.type='button';x.onclick=()=>{if(i===b.i)return;b.i=i;b.n=0;diSv();PV.rr()};o.appendChild(x)});p.appendChild(o);requestAnimationFrame(()=>{const x=o.querySelector('.on');if(x&&x.offsetLeft)o.scrollLeft+=x.getBoundingClientRect().left-o.getBoundingClientRect().left-(o.clientWidth-x.offsetWidth)/2})}
const t=el('button','tbr'),n=el('b'),s=el('small'),tx=el('div','qrx tbx'+(e().x[0].length>60?' lg':''),e().x[0]),tot=el('div','tbt');t.type='button';t.append(el('span','tbp'),n,s);
const dit=()=>{const B=but();t.style.setProperty('--p',(B?Math.min(1,b.n/B):0)*360+'deg');n.textContent=qn(b.n);s.textContent=B?'من '+qn(B):'بلا حد';t.setAttribute('aria-label','سبح، '+b.n+(B?' من '+B:''));const T=Object.values(b.k).reduce((x,y)=>x+y,0);tot.textContent=T?'اليوم: '+qn(b.k[e().i]||0)+' من هاد الذكر · '+qn(T)+' فالمجموع':'باقي ما بديتي اليوم'};
t.onclick=()=>{const B=but(),i=e().i;if(B&&b.n>=B){b.n=0}b.n++;b.k[i]=(b.k[i]||0)+1;diSv();t.classList.remove('bt');void t.offsetWidth;t.classList.add('bt');
if(B&&b.n>=B){diVib([40,60,40]);if(S){if(b.s<3){b.s++;b.n=0;PV.rr();return}b.s=0;b.n=0;PV.rr();toast('كملتي التسبيح، الله يتقبل');return}}else diVib(12);dit()};
p.append(tx,t,tot);const o=el('div','pvch tbo');if(!S)[[33,'33'],[100,'100'],[0,'بلا حد']].forEach(([k,l])=>{const x=el('button',b.b===k?'on':'',k?qn(l):l);x.type='button';x.onclick=()=>{b.b=k;b.n=0;diSv();[...o.children].forEach(y=>y.classList.toggle('on',y===x));dit()};o.appendChild(x)});
const z=el('button',null,'↺ من الصفر');z.type='button';z.onclick=()=>{b.n=0;if(S&&b.s){b.s=0;PV.rr()}diSv();dit()};o.appendChild(z);p.appendChild(o);dit();const src=el('details','tbd');src.append(el('summary',null,'المصدر'),el('p','qrx adso',e().s));p.appendChild(src)}
/* ---------- السنة النبوية ---------- */
const snAjoute=(out,L,fn)=>{let k=0;const plus=()=>{L.slice(k,k+30).forEach(i=>out.appendChild(snLigne(i)));k+=30;if(k<L.length){const b=el('button','pvb g','زيد وريني ('+qn(L.length-k)+')');b.type='button';b.onclick=()=>{b.remove();plus()};out.appendChild(b)}};plus()};
const snVa=i=>{const b=$('#pv .pvc');if(PV.sh==null)PV.sy=b?b.scrollTop:0;PV.sh=i;PV.rr();diHaut()};
const snDeg=g=>/ضعيف/.test(g)?'fa':/صحيح|صحيحة|صححه/.test(g)&&g.length<40?'sa':'ha';
function snLigne(i){const h=QR.sn.h[i],g=QR.sn.g[h[3]],b=el('button','qrre snl');b.type='button';b.append(el('span','qrx',h[1]),el('small',null,h[4].split('\n')[0]));const d=el('em',snDeg(g),g.length>22?g.slice(0,20)+'…':g);b.lastChild.prepend(d);b.onclick=()=>snVa(i);return b}
/* hadith du jour : court, « صحيح », dans « الفضائل والآداب » ; le même toute la journée */
const snJourL=()=>QR.snj||(QR.snj=QR.sn.par[5][3].filter(i=>QR.sn.g[QR.sn.h[i][3]]==='صحيح'&&QR.sn.h[i][2].length<280));
const snJour=()=>{const L=snJourL(),d=Math.floor(Date.parse(today())/864e5);let p=211;const g=(a,b)=>b?g(b,a%b):a;while(g(p,L.length)>1)p++;return L[d*p%L.length]};
function snPage(p,re){const S=QR.sn;if(PV.sh!=null&&S.h[PV.sh])return snFiche(p,PV.sh);if(PV.sc)return snCat(p,PV.sc);qrTitre('السنة النبوية','HadeethEnc.com · '+qn(S.h.length)+' حديث');
const i=snJour(),h=S.h[i],c=el('div','snj');c.append(el('small',null,'حديث اليوم'),el('p','qrx',h[2]),el('span',null,h[4]+' · '+S.g[h[3]]));const o=el('div','snjb'),a=el('button','pvb','الشرح والفوائد'),z=el('button','pvb g','حديث آخر');a.type=z.type='button';a.onclick=()=>snVa(i);z.onclick=()=>{const L=snJourL();snVa(L[Math.floor(Math.random()*L.length)])};o.append(a,z);c.appendChild(o);p.appendChild(c);
const s=el('input'),out=el('div');s.type='search';s.placeholder='قلب: الصدقة، الوالدين، الصيام…';s.setAttribute('aria-label','قلب فالأحاديث');s.value=PV.sq||'';s.enterKeyHint='search';p.append(s,out);
const dr=()=>{out.innerHTML='';const v=qrN(s.value);if(v.length>1){QR.si=QR.si||S.h.map(x=>qrN(x[1]+' '+x[2]));const L=[];QR.si.forEach((t,k)=>{if(t.includes(v))L.push(k)});out.appendChild(el('p','pvmeta',L.length?qn(L.length)+' حديث فيها « '+s.value.trim()+' »':'ما لقيت والو. جرب كلمة وحدة، بلا تشكيل.'));snAjoute(out,L);return}
const F=(qrD().sn||[]).filter(x=>S.rg[x.h]!=null);if(F.length){const b=snDossier('المفضلة ديالي',F.length,()=>{PV.sc='f';PV.rr();diHaut()});b.classList.add('fav');out.appendChild(b)}S.c.filter(x=>!x[1]).forEach(x=>out.appendChild(snDossier(x[2],x[3].length,()=>{PV.sc=x[0];PV.rr();diHaut()})))};
let tm=0;s.oninput=()=>{PV.sq=s.value;clearTimeout(tm);tm=setTimeout(dr,250)};dr();diSrc(p)}
function snDossier(t,n,fn){const b=el('button','qrli adl'),x=el('span','qrlx');b.type='button';x.appendChild(el('b','qrx',t));b.append(x,el('em',null,qn(n)));b.onclick=fn;return b}
function snCat(p,k){const S=QR.sn,f=k==='f',c=f?[0,0,'المفضلة ديالي',(qrD().sn||[]).map(x=>S.rg[x.h]).filter(x=>x!=null).reverse()]:S.par[k];qrTitre('السنة النبوية','HadeethEnc.com');const h=el('div','adh fx'),ch=[];for(let q=c[1];q;q=S.par[q][1])ch.unshift(S.par[q][2]);if(ch.length)h.appendChild(el('small',null,ch.join(' ‹ ')));h.append(el('b','qrx',c[2]),el('small',null,qn(c[3].length)+' حديث'));p.appendChild(h);
const U=f?[]:S.c.filter(x=>x[1]===k&&x[3].length);U.forEach(x=>p.appendChild(snDossier(x[2],x[3].length,()=>{PV.sc=x[0];PV.rr();diHaut()})));
/* sous les sous-parties : les hadiths qui ne sont dans aucune d’elles */
const D=new Set(U.flatMap(x=>x[3])),L=c[3].filter(i=>!D.has(i));if(U.length&&L.length)p.appendChild(el('div','pvl','أحاديث أخرى'));const out=el('div');p.appendChild(out);snAjoute(out,L)}
/* le texte est montré tel quel, ligne par ligne */
const snTx=(t,c)=>String(t).split('\n').filter(l=>l.trim()).map(l=>el('p',c||'qrx',l.trim()));
function snFiche(p,i){const S=QR.sn,h=S.h[i],g=S.g[h[3]],q=qrD();qrTitre('السنة النبوية','HadeethEnc.com');const c=el('div','snf');c.append(...snTx(h[2],'qrx snt'));const m=el('div','snm');m.append(...snTx(g).map(x=>(x.className=snDeg(g),x)),...snTx(h[4]).map(x=>(x.className='',x)));c.appendChild(m);p.appendChild(c);
const o=el('div','snjb'),f=el('button','pvb g'),sh=el('button','pvb g','📤 صيفطو'),est=()=>(q.sn||[]).some(x=>x.h===h[0]),dr=()=>{f.textContent=est()?'❤ حيدو من المفضلة':'❤ زيدو للمفضلة'};f.type=sh.type='button';dr();f.onclick=()=>{q.sn=q.sn||[];if(est())q.sn=q.sn.filter(x=>x.h!==h[0]);else q.sn.push({id:'s'+h[0],h:h[0]});pvSv();dr()};
sh.onclick=async()=>{const t=h[2].trim()+'\n\n'+h[4].trim()+' · '+g+'\n'+snLien(h[0]);try{if(navigator.share)await navigator.share({text:t});else{await navigator.clipboard.writeText(t);toast('تنسخ')}}catch(e){if(e&&e.name!=='AbortError')toast('ما قدرتش نصيفطو')}};o.append(f,sh);p.appendChild(o);
const x=el('div','snx');p.appendChild(x);const pl=()=>{if(!x.isConnected)return;x.innerHTML='';const [a,b,d]=QR.sx[i],mots=b.replace(/[.\s…]/g,'')?b:'';x.append(el('div','pvl qrt','الشرح'),...snTx(a));
if(mots){x.appendChild(el('div','pvl qrt','معاني الكلمات'));mots.split('\n').filter(l=>l.trim()).forEach(l=>{const k=l.indexOf(':'),y=el('p','qrx');if(k>0&&k<60)y.append(el('b',null,l.slice(0,k).trim()),l.slice(k));else y.textContent=l.trim();x.appendChild(y)})}
if(d.trim()){const u=el('ul');d.split('\n').filter(l=>l.trim()).forEach(l=>u.appendChild(el('li','qrx',l.trim())));x.append(el('div','pvl qrt','من فوائد الحديث'),u)}
const s=el('p','qrsr','النص والشرح كما هوما فموسوعة الأحاديث النبوية HadeethEnc.com، الإصدار '+S.v+'. '),l=el('a',null,'شوفو فالموقع');l.href=snLien(h[0]);l.target='_blank';l.rel='noopener';s.appendChild(l);x.appendChild(s)};
if(QR.sx)pl();else{const w=el('p','pvmeta','كنجيب الشرح… المرة الأولى خاصها الإنترنت (2 Mo تقريبا)');x.appendChild(w);const va=()=>snPlus().then(pl).catch(()=>{if(!w.isConnected)return;w.textContent='ما قدرتش نجيب الشرح. عاود ملي يكون الإنترنت.';const b=el('button','pvb g','عاود');b.type='button';b.onclick=()=>{b.remove();w.textContent='كنجيب الشرح…';va()};x.appendChild(b)});va()}}
const snLien=id=>'https://hadeethenc.com/ar/browse/hadith/'+id;
const diSrc=p=>{const b=el('button','qrso','المصادر');b.type='button';b.onclick=qrSources;p.appendChild(b)};
const DI_SRC=[['الأذكار والسبحة','« حصن المسلم من أذكار الكتاب والسنة »، سعيد بن علي بن وهف القحطاني، 134 باب. النص من نسخة تطبيق حصن المسلم المفتوح (muslimpack)، تقارن حرف بحرف مع نسخ أخرى من الكتاب، وفين زادت النسخة شي حاجة خدينا نص الكتاب. الآيات كيتقراو من المصحف نيت. المصدر ديال كل ذكر مكتوب تحتو كيف فالكتاب، والمراجع ما تقارنوش كاملين مع نسخة ثانية.'],['الأحاديث','« موسوعة الأحاديث النبوية »، HadeethEnc.com، الإصدار v1.8.0 (2026-10-14). النص، الشرح، المعاني، الفوائد والدرجة كما نشرهم الموقع، بلا تبديل.']];
