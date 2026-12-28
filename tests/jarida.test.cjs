// La جريدة : choix des nouvelles sans IA (tools/jarida.mjs), puis le journal sur l’accueil : plié, ouvert, pages tournées, hors ligne, fichier piégé.
const {chromium,assert,phone,A,wait,shot}=require('./outils.cjs');
const fs=require('fs');
(async()=>{const J=await import('../tools/jarida.mjs'),now=Date.parse('2026-12-25T16:00:00Z');let n=0;
const a=(s,o,t,d,h)=>({s,o,t,d:d||'',q:now-(h||2)*36e5,l:'https://ex.ma/'+(++n),c:[]});
/* ---- le choix ---- */
const L=[a('هسبريس','ma','زلزال بقوة 5 درجات يهز إقليم الحوز دون خسائر','سجل المعهد الوطني للجيوفيزياء هزة أرضية بلغت قوتها خمس درجات في إقليم الحوز صباح الجمعة.'),a('لكم','ma','هزة أرضية: زلزال بقوة 5 درجات يضرب إقليم الحوز'),a('العمق المغربي','ma','زلزال إقليم الحوز بقوة 5 درجات يوقظ السكان'),
a('هسبريس','ma','خبر محلي وحيد لم ينقله أي موقع آخر في البلاد'),
a('الجزيرة نت','mo','قمة باريس تتفق على وقف إطلاق النار في السودان'),a('فرانس 24','mo','السودان: قمة باريس تعلن اتفاق وقف إطلاق النار'),
a('المنتخب','sp','الوداد يفوز على الرجاء في ديربي البيضاء بهدفين'),a('هسبريس','sp','ديربي البيضاء: الوداد يهزم الرجاء بهدفين'),
a('MMAMAG','sp','بطل UFC توبوريا يدافع عن لقبه أمام غايتجي'),a('الجزيرة نت','mo','كارلسن يحرز لقب بطولة العالم في الشطرنج السريع'),
a('ترو جيمنج','ga','الإعلان عن موعد إصدار لعبة GTA 6 على بلايستيشن'),
a('هسبريس','ma','السجن لوزير سابق بتهمة الفساد وتبديد أموال عمومية'),a('لكم','ma','الحكم بالسجن على وزير سابق في ملف الفساد وتبديد أموال'),
a('هسبريس','ma','فنان مشهور متورط في فضيحة احتيال حسب مصادر مقربة'),a('لكم','ma','فضيحة احتيال: فنان مشهور متورط حسب مصادر مقربة'),
a('هبة بريس','ma','شكاية ضد فنان الراب المعروف بعد حفل موسيقي في الرباط'),{...a('هسبريس','ma','المغرب يقلب موازين التجارة الفلاحية مع الاتحاد الأوروبي بفائض كبير'),c:['الرأي']},{...a('لكم','ma','فائض كبير للمغرب في التجارة الفلاحية مع الاتحاد الأوروبي'),c:['الرأي']},a('الجزيرة نت','mo','رفض عربي لاتهامات رئيس الأرجنتين للفلسطينيين'),a('القدس العربي','mo','رفض عربي واسع لاتهامات رئيس الأرجنتين للفلسطينيين'),a('القدس العربي','mo','ليبيا: تحولات في موازين القوى واتساع الانقسام المؤسسي'),a('هسبريس','ma','طقس الجمعة: أمطار وثلوج بالأطلس'),a('لكم','ma','طقس الجمعة: أمطار وثلوج بالأطلس')];
const E=J.edition(L,now),T=JSON.stringify(E),k=x=>(E.s.find(s=>s.k===x)||{a:[]}).a;
assert(E.une.n===3&&/الحوز/.test(E.une.t)&&E.une.r==='ma','la une : le sujet le plus repris, compté par journal');assert((T.match(/الحوز/g)||[]).length<=2,'aucune répétition');assert(!/خبر محلي وحيد/.test(T),'un seul journal : pas assez pour le Maroc');assert(k('mo').filter(x=>/السودان/.test(x.t)).length===1&&k('mo').every(x=>x.n===2),'deux journaux, une seule nouvelle');
assert(k('sp').map(x=>x.k).join()==='foot,ufc,echecs','sport : '+k('sp').map(x=>x.k).join());assert(k('ga').length===1,'jeux : un journal spécialisé suffit');
assert(k('sc').length===1&&/وزير سابق/.test(k('sc')[0].t)&&!/مصادر مقربة/.test(T),'scandale : confirmé par deux journaux, rumeur refusée');assert(!/شكاية/.test(T),'une plainte contre un artiste, vue dans un seul journal : nulle part');assert(!/التجارة/.test(T)&&/الأرجنتين/.test(JSON.stringify(k('mo'))),'ni économie, ni politique étrangère en page scandales');assert(!/ليبيا/.test(T),'« موازين القوى » n’est pas le festival موازين');assert(!/طقس/.test(T),'pas de météo');assert(J.edition([],now)===null,'rien : pas d’édition');
const seul=J.edition(L.filter(x=>!(x.s==='لكم'&&/وزير سابق/.test(x.t))),now);assert(!seul.s.some(s=>s.k==='sc'),'scandale vu dans un seul journal : pas de page');
{const e=(s,o,t)=>({...a(s,o,t),e:1});let X=J.edition([...L.filter(x=>!/كارلسن/.test(x.t)),e('ChessBase','echecs','Sindarov wins the World Rapid Championship in Istanbul'),e('FIDE','echecs','Istanbul: Sindarov wins World Rapid Championship title'),e('HLTV','esport','Spirit bench zont1x'),a('كرانشي رول','an','الموسم الثاني من Firefly Wedding قادم في 2027'),e('Anime Corner','an','Firefly Wedding Season 2 Officially Announced for 2027'),e('BBC Sport','ufc','Topuria defends title against Gaethje'),e('Sherdog','ufc','Topuria defends his title, stops Gaethje')],now).s,an=X.find(s=>s.k==='an').a;X=X.find(s=>s.k==='sp').a;assert(an.length===1&&an[0].n===2&&an[0].s==='كرانشي رول','anime : le même sujet en arabe et en anglais, montré en arabe');
assert(X.map(x=>x.k).join()==='foot,ufc,echecs'&&X[2].n===2&&/^[ -~]+$/.test(X[2].t)&&/توبوريا/.test(X[1].t),'anglais : deux journaux exigés, l’arabe passe devant '+X.map(x=>x.k))}
/* une histoire garde sa signature quand d’autres journaux la reprennent ; les réserves sont à part */
{const F=['مجلس المدينة يصادق على ميزانية النقل','افتتاح مستشفى جهوي بمدينة الداخلة','حريق كبير بغابة إفران','إضراب أساتذة التعليم العالي','تدشين خط ترامواي جديد بفاس'].flatMap(t=>[a('هسبريس','ma',t),a('لكم','ma',t+' اليوم')]),y={...a('الصحيفة','ma','افتتاح مستشفى جهوي بمدينة الداخلة الجمعة'),q:now},s=L=>{const E=J.edition(L,now);return {...E.s.find(s=>s.k==='ma'),une:E.une}},A=s([...L,...F]),tous=[...A.a,...A.e],B=s([...L,...F,y]),m=S=>[S.une,...S.a,...(S.e||[])].find(x=>/مستشفى/.test(x.t));
assert(A.a.length===3&&A.e.length>=2&&tous.every(x=>x.i.length&&Date.parse(x.f)&&x.u),'trois nouvelles, le reste en réserve');assert(m(B).n===3&&m(B).i[0]===m(A).i[0]&&m(B).f===m(A).f,'même histoire d’une édition à l’autre')}
/* nouvelles mal rangées dans les vraies éditions des 26 et 27 décembre 2026 */
{const g=(s,o,t,d,c,l)=>({...a(s,o,t,d),c:c||[],...(l?{l}:{})}),R=(k,...L)=>assert(J.rubrique(L)===k,(k||'nulle part')+' : '+L[0].t.slice(0,60)+' → '+J.rubrique(L));
R('mo',g('الجزيرة نت','mo','الكاميرون.. 21 قتيلا وعشرات الجرحى في تدافع قبيل حفل لمغني راب فرنسي'),g('هسبريس','ma','تدافع بحفل موسيقي يودي بحياة 21 شخصا بالكاميرون'));
R('mo',g('الأناضول','mo','فتوح: تصريحات رئيس الأرجنتين تؤجج العداء ضد الفلسطينيين','','','https://www.aa.com.tr/ar/دولي/x/1'));
R('mo',g('الأناضول','mo','سوريا والأردن يبحثان تعزيز التعاون والتنسيق العسكري','','','https://www.aa.com.tr/ar/الدول-العربية/x/2'));
R('mo',g('فبراير','ma','حوادث اختراق المجال الأوروبي تجدد المخاوف من تداعيات الحرب الروسية الأوكرانية'));
R('mo',g('هسبريس','ma','إسرائيل تستهدف مسؤولا في "حزب الله"'));
R('ma',g('هسبريس','ma','لقجع يكشف حصيلة إدماج الأمازيغية','كشف فوزي لقجع، وزير الاقتصاد والمالية، عن حصيلة عمل الوزارة في الإدارة العمومية'));
R('mu',g('هسبريس','ma','نقابة تمنع جنات من الغناء في مصر','أصدرت الفنانة جنات بيانا للرد على اتهامها بإهانة المطرب المصري محمد منير',['فن وثقافة']));
R('foot',g('سكاي نيوز عربية','mo','رغم تحسن النتائج.. دي زيربي ينتقد الأداء الهجومي لتوتنهام','','','https://www.skynewsarabia.com/sport/1-x'));
R('foot',g('المنتخب','sp','باير ليفركوزن: لا مفر من إعارة إلياس بن صغير'));
R('autres',g('الشرق الأوسط','mo','أندرييفا تهزم سابالينكا وتظفر بنصف مليون دولار','',['رياضة عالمية']));
R('',g('الجزيرة نت','mo','ارتفاع كبير لأسهم شركات الذكاء الاصطناعي','','','https://www.aljazeera.net/ebusiness/2026/12/27/x'));
R('te',g('أراجيك','te','Google تضع حواجز أمام Gemini لمنعه من المساعدة في كسر التشفير','','','https://www.arageek.com/tech/x'));
R('ma',g('هسبريس','ma','الدعاية الرسمية تحبط السياحة المغربية','',['الذكاء الاصطناعي','السياحة']));
R('',{...g('Rolling Stone','mum','At Least 21 Killed in Deadly Stampede Ahead of Rapper’s Concert in Cameroon'),e:1},{...g('Billboard','mum','21 Killed in Stampede Before Concert in Cameroon'),e:1});
R('po',g('هسبريس','po','بنكيران يؤكد الالتزام بقرار عيد الأضحى .. وينتقد تعيين سفيرة في إسرائيل'))}
/* rien de la veille */
{const M=x=>Date.parse('2026-12-25T'+x+':00Z'),dec=(+new Intl.DateTimeFormat('en-GB',{timeZone:'Africa/Casablanca',hour:'2-digit',hourCycle:'h23'}).format(M('12:00')))-12,H=36e5,z=(j,h)=>Date.parse('2026-12-'+j+'T00:00Z')+(h-dec)*H,x=(s,t,q)=>({...a(s,'ma',t),q}),V=['هسبريس','لكم'],F=[...V.map(s=>x(s,'افتتاح مستشفى جهوي بمدينة الداخلة',z(24,14))),...V.map(s=>x(s,'حريق كبير بغابة إفران',z(24,20))),...V.map(s=>x(s,'إضراب أساتذة التعليم العالي',z(25,6))),x('الصحيفة','افتتاح مستشفى جهوي بمدينة الداخلة',z(25,6))],vu=h=>{const E=J.edition(F.filter(a=>a.q<=z(25,h)),z(25,h));return ['مستشفى','حريق','إضراب'].filter(w=>JSON.stringify(E||'').includes(w)).join()};
assert(vu(.5)==='مستشفى,حريق'&&vu(7)==='حريق,إضراب'&&vu(12)==='إضراب','fenêtre des éditions : '+[vu(.5),vu(7),vu(12)].join(' / '))}
const h=(x,y)=>J.heure(Date.parse('2026-12-25T'+x+':00Z'),y&&Date.parse(y+':00Z'));
{const o=(+new Intl.DateTimeFormat('en-GB',{timeZone:'Africa/Casablanca',hour:'2-digit',hourCycle:'h23'}).format(Date.parse('2026-12-25T12:00:00Z')))-12,z=H=>String(H-o).padStart(2,'0')+':07';assert(h(z(12),'2026-12-25T'+z(7))&&!h(z(13),'2026-12-25T'+z(12))&&h(z(21),'2026-12-25T'+z(17)),'cinq éditions par jour, une seule par créneau')}
const rss='<rss><channel><item><title><![CDATA[خبر &amp; <b>مهم</b> جدا اليوم &#8220;هنا&#8221;]]></title><link>https://ex.ma/a</link><description>&lt;p&gt;نص&lt;/p&gt;&lt;script&gt;x()&lt;/script&gt;</description><pubDate>Fri, 25 Dec 2026 10:00:00 GMT</pubDate></item><item><title>رابط خطير في هذا الخبر</title><link>javascript:alert(1)</link><pubDate>Fri, 25 Dec 2026 10:00:00 GMT</pubDate></item></channel></rss>',f=J.flux(rss,'x','ma');
assert(f.length===1&&f[0].t==='خبر & مهم جدا اليوم “هنا”'&&f[0].d==='نص','flux nettoyé, adresse dangereuse refusée '+JSON.stringify(f[0]));
assert(!J.autorise('User-agent: *\nDisallow: /feed','/feed')&&J.autorise('User-agent: x\nDisallow: /\n\nUser-agent: *\nDisallow: /wp-admin','/feed'),'robots.txt respecté');
/* ---- dans l’application ---- */
const it=(t,i,k)=>({t:t+' '+i,d:'ملخص قصير ديال الخبر كيشرح شنو وقع فجوج سطور باش يفهم القارئ القصة كاملة بلا ما يحل المصدر.',s:'هسبريس',q:'2026-12-25T10:00Z',l:'https://ex.ma/'+t.length+i,n:i+1,...(k?{k}:{})}),
vrai=process.env.JARIDA&&JSON.parse(fs.readFileSync(process.env.JARIDA,'utf8')),faux={v:1,at:new Date().toISOString(),une:{...it('عنوان الصفحة الأولى الكبير اللي هضرو عليه بزاف ديال الجرائد',4),r:'ma'},s:[
{k:'ma',a:[it('خبر من المغرب',1),it('خبر آخر من المغرب',2),it('خبر ثالث طويل من المغرب',3)]},{k:'sp',a:['foot','foot','foot','boxe','ufc','echecs','esport','autres'].map((k,i)=>it('خبر رياضي مهم بزاف',i,k))},{k:'mu',a:[it('أغنية جديدة',1,'mu'),{...it('Famous band returns with a new album after ten years',2,'mum'),d:'The band confirmed the news on Friday.'}]},{k:'sc',a:[it('فضيحة مؤكدة',2)]}]};
let sert=vrai||faux,lus=0;const br=await chromium.launch(),p=await phone(br,{sess:false,jarida:()=>{lus++;return sert}});p.setDefaultTimeout(15000);
await p.goto(A);await p.waitForSelector('.algb .pvb.g');await p.evaluate(async()=>{await pvCreate('code-jarida-1',true);const O=pvoOz();O.nw={d:today(),t:''};alEnter(document.getElementById('pv'))});await p.waitForSelector('.jaf');await wait(300);
assert((await p.textContent('.jaf h2'))===sert.une.t&&lus===1,'journal plié sur l’accueil, un seul téléchargement');await shot(p,'90-jarida-accueil');await p.$eval('.jaf',e=>e.scrollIntoView({block:'center'}));await shot(p,'91-jarida-pliee');
const N=()=>p.$$eval('.japg',x=>x.length),num=()=>p.textContent('.jabar span'),dep=()=>p.$$eval('.jain',L=>L.map((e,i)=>[i,e.scrollHeight-e.clientHeight,e.scrollWidth-e.clientWidth]).filter(x=>x[1]>1||x[2]>1));
await p.click('.jaf');await p.waitForSelector('.jarida .japg.vu');await wait(400);const nb=await N();assert(nb>=5&&await num()==='1 من '+nb,'ouvert : '+await num());await shot(p,'92-jarida-une');
assert(!(await dep()).length,'390 px : tout tient dans les pages '+JSON.stringify(await dep()));if(!vrai)assert(await p.$$eval('.japg:not(.une) .jaart',x=>x.length)===14,'aucune nouvelle perdue en route');
assert(await p.$$eval('.jarida :is(h1,h2)',L=>L.every(e=>getComputedStyle(e).color==='rgb(42, 30, 16)'&&/Amiri/.test(getComputedStyle(e).fontFamily))),'titres à l’encre brune, en Amiri');
if(!vrai)assert(await p.$eval('.jaen h2',e=>getComputedStyle(e).direction+getComputedStyle(e).textAlign)==='ltrleft'&&/بالإنجليزية/.test(await p.textContent('.jaen')),'nouvelle anglaise : de gauche à droite, signalée');
const glisse=async(x,y)=>{await p.mouse.move(x,400);await p.mouse.down();await p.mouse.move((x+y)/2,402,{steps:4});await p.mouse.move(y,404,{steps:4});await p.mouse.up();await wait(700)};
await glisse(60,330);assert(await num()==='2 من '+nb,'glisser vers la droite : page suivante');await glisse(330,60);assert(await num()==='1 من '+nb,'vers la gauche : page précédente');await glisse(100,125);assert(await num()==='1 من '+nb,'petit geste : la page revient');
if(process.env.SHOT){for(let i=2;i<=nb;i++){await p.click('.jabar div button:last-child');await wait(700);await shot(p,'93-jarida-page-'+i)}await p.evaluate(()=>document.querySelector('.jabar div button').click());await wait(700)}
await p.evaluate(()=>alBack());assert(!await p.$('.jarida')&&await p.$('.jaf'),'retour du téléphone : le journal se ferme');
await p.click('.jaf');await p.waitForSelector('.japg.vu');await wait(300);await p.click('.jasom button:nth-child(2)');await wait(700);assert((await num()).startsWith((await p.$eval('.jasom button:nth-child(2)>span:last-child',e=>e.textContent))+' '),'le sommaire mène à la page');
const l=await p.$eval('.japg .jaart',e=>[e.href,e.target,e.rel]);assert(/^https:/.test(l[0])&&l[1]==='_blank'&&/noopener noreferrer/.test(l[2]),'la nouvelle ouvre son journal');
await p.setViewportSize({width:320,height:568});await wait(500);assert(!(await dep()).filter(x=>x[2]>1).length,'320 px : rien ne dépasse en largeur');await shot(p,'94-jarida-320');
await p.click('.jabar>button');assert(!await p.$('.jarida'),'bouton fermer');await p.setViewportSize({width:390,height:844});
/* une édition sort pendant que l’app est ouverte */
if(!vrai){const T=t=>({...faux,at:new Date(Date.now()+t).toISOString(),une:{...faux.une,t:'نسخة رقم '+t}}),retour=()=>p.evaluate(async()=>{JA.lu=0;document.dispatchEvent(new Event('visibilitychange'));await new Promise(r=>setTimeout(r,400))});
sert=T(1000);await retour();assert(/1000/.test(await p.textContent('.jaf h2')),'retour dans l’app : la nouvelle édition est sur l’accueil');
await p.click('.jaf');await p.waitForSelector('.japg.vu');sert=T(2000);await retour();assert(/2000/.test(await p.textContent('.jaune h1')),'journal ouvert à la une : il change tout de suite');
await p.click('.jabar div button:last-child');await wait(700);sert=T(3000);await retour();assert(/2000/.test(await p.textContent('.jaune h1'))&&(await num()).startsWith('2 '),'en pleine lecture : rien ne bouge');await p.click('.jabar div button');await wait(800);assert(/3000/.test(await p.textContent('.jaune h1')),'retour à la une : nouvelle édition');await p.evaluate(()=>alBack())}
/* il lit le matin ; l’après-midi, le nouveau passe devant et se compte */
if(!vrai){const T0=Date.now()+1e4,iso=t=>new Date(t).toISOString(),I=(t,i,o)=>({...it(t,1),t,i:[i],f:iso(T0-36e5),l:'https://ex.ma/'+i,u:5,...o}),vieux=['a','b','c'].map(x=>I('خبر قديم '+x,x,{k:'foot'})),ma=I('خبر المغرب اللي ما تقراش','m1'),une={...I('عنوان الصباح','u1'),r:'ma'};
await p.evaluate(()=>{localStorage.removeItem('alf-jarida-lu');jaM=null});const ouvre=async()=>{await p.evaluate(async()=>{JA.lu=0;await jaLire();jaOuvre()});await p.waitForSelector('.jarida .japg.vu');await wait(300)},ferme=()=>p.evaluate(()=>alBack()),sport=()=>p.$$eval('.japg',L=>L.filter(x=>/^الرياضة/.test((x.querySelector('.jasec h1')||{}).textContent)).flatMap(x=>[...x.querySelectorAll('.jasec .janv,.jalu,.jaart h2')].map(e=>e.textContent)));
sert={v:1,at:iso(T0),une,s:[{k:'ma',a:[ma]},{k:'sp',a:vieux}]};await ouvre();assert(!await p.$('.jasec .janv')&&(await p.$$eval('.jasom .janv',x=>x.map(e=>e.textContent).join('')))==='','première lecture : aucun compte');
await p.click('.jasom button:nth-child(2)');await wait(2300);for(let i=await p.$$eval('.japg',x=>x.length)-3;i>0;i--){await p.click('.jabar div button:last-child');await wait(2300)}await ferme();
const lus=await p.evaluate(()=>Object.keys(jaLus()).sort().join());assert(!/m1/.test(lus)&&/a,b,c/.test(lus),'lu = regardé ; une page sautée reste non lue : '+lus);
const T1=T0+4*36e5;sert={v:1,at:iso(T1),une,s:[{k:'ma',a:[ma]},{k:'sp',a:[vieux[0],I('خبر جديد واحد','d',{k:'foot',f:iso(T1-6e4)}),vieux[1]],e:[vieux[2],I('احتياط قديم','z',{k:'foot'}),I('خبر جديد جوج','e',{k:'foot',f:iso(T1-6e4)})]}]};
await p.evaluate(async()=>{JA.lu=0;await jaLire()});await shot(p,'95-jarida-jdid-accueil');await p.evaluate(()=>localStorage.setItem('x','1'));await ouvre();let S=await sport();
assert(S.join('|')==='جوج جداد|خبر جديد واحد|خبر جديد جوج|قريتيهم من قبل|خبر قديم a','le nouveau d’abord, compté ; le lu après ; vieille réserve non montrée : '+S.join('|'));
const U=await p.evaluate(()=>[document.querySelector('.jaune h1').textContent,[...document.querySelectorAll('.jasom button')].map(b=>b.textContent).join('|')]);assert(U[0]==='خبر المغرب اللي ما تقراش'||U[0]==='عنوان الصباح','la une : '+U[0]);assert(/الرياضة.*جوج جداد/.test(U[1]),'sommaire : '+U[1]);await shot(p,'96-jarida-jdid-une');
const pg=await p.$$eval('.japg',L=>L.findIndex(x=>/^الرياضة/.test((x.querySelector('.jasec h1')||{}).textContent)));for(let i=0;i<pg;i++){await p.click('.jabar div button:last-child');await wait(650)}await wait(1700);await shot(p,'97-jarida-jdid-sport');assert((await sport()).join()===S.join(),'rien ne bouge pendant la lecture');await ferme();await ouvre();assert((await sport()).join()===S.join(),'même édition rouverte : même ordre');await ferme();await p.evaluate(()=>{localStorage.removeItem('alf-jarida-lu');jaM=null})}
/* fichier piégé, puis panne : la dernière bonne édition reste */
if(!vrai){sert={...faux,at:new Date(Date.now()+864e5).toISOString(),une:{...faux.une,t:'<img src=x onerror=window.PWN=1>'},s:[{k:'ma',a:[{...it('رابط خطير',1),l:'javascript:window.PWN=1'},it('خبر سليم',2)]},{k:'zz',a:[it('x',1)]}]};
await p.evaluate(async()=>{JA.lu=0;await jaLire();jaOuvre()});await p.waitForSelector('.japg.vu');await wait(300);assert(!await p.evaluate(()=>window.PWN||document.querySelector('.jarida img,.jarida a[href^=javascript]'))&&await N()===2,'fichier piégé : du texte, rien d’autre');await p.evaluate(()=>alBack());
sert={v:2};assert(await p.evaluate(async()=>{JA.lu=0;const a=JA.j.at;await jaLire();JA.j=null;return jaGarde().at===a}),'fichier illisible : la dernière édition reste')}
assert(!p.errs.length,'aucune erreur de page');
const q=await phone(br,{sess:false});await q.goto(A);await q.waitForSelector('.algb .pvb.g');await q.evaluate(async()=>{await pvCreate('code-jarida-2',true);const O=pvoOz();O.nw={d:today(),t:''};alEnter(document.getElementById('pv'))});await q.waitForSelector('.alqk');await wait(300);assert(!await q.$('.jaf'),'pas encore d’édition : rien sur l’accueil');
await br.close()})().catch(e=>{console.log('ERR',e);process.exit(1)});
