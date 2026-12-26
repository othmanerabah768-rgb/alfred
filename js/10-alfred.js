/* Alfred, l’assistant et l’ami : caractère, mémoire, discussion, et actions toujours confirmées par Othman.
   Vie privée : argent, rappels et journal ne partent vers l’IA que par l’outil « lire » (js/16), avec la permission d’Othman et chez Groq seulement.
   Pour les montrer simplement, l’IA écrit [[show: …]] et le téléphone dessine la réponse lui-même. */
const pvoOz=()=>{const D=PV.d;D.oz=D.oz||{};D.oz.h=D.oz.h||[];D.oz.mem=D.oz.mem||[];return D.oz};
const AL_JOUR=['الأحد','الإثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'];
/* priv : le message part chez Groq, les souvenirs tirés des données privées sont permis */
function pvoSys(priv){const O=pvoOz(),MEM=lnTri(O.mem.filter(x=>priv||!x.pv),(O.h.filter(x=>x.r==='u').slice(-1)[0]||{}).t||''),me=pvoMe(),D=PV.d,n=new Date(),jr=(D.jr||[]).find(x=>x.d===today()),L=((D.gm||{}).L||[]),gm=L.filter(g=>pvgSt(g)!=='done').map(g=>g.n),gd=L.filter(g=>pvgSt(g)==='done').map(g=>g.n);
return 'نتا Alfred، majordome ديال '+me+'، المساعد الشخصي والصاحب الوفي ديالو. كتهضر بالدارجة المغربية بحروف عربية. '+alCar()+
'كتهتم بصحتو والنعاس والماكلة والأهداف ديالو، وكتفكرو بحوايج قالهم ليك. فالخدمة (تسجيل، حساب، خطة، شرح) الدقة هي الأولى: الجواب الواضح قبل، والملاحظة الباردة من بعد إلا كانت بلاصتها. الأرقام، المايلات والمحتوى الديني بلا ضحك. '+
'أمثلة ديال الأسلوب والحكمة ديالك (ماتنقلهمش حرفيا): '+exChoix(O.h.filter(x=>x.r==='u'&&!x.pv)).slice(0,4).map(x=>'« '+x[0]+' » → « '+x[2].replace('{n}',()=>me)+' »').join(' · ')+'. '+
HD_TON+'إلا طلب التفاصيل طول شوية. ماتقدمش راسك وماتقولش «كمساعد ذكي». ماتعطيش تشخيص طبي ولا نصيحة استثمار، وفالحوايج الكبار نصحو يهضر مع شي حد قريب ولا مختص. '+
'كتعاونو يخطط لنهارو، يكتب رسائل، يفهم شي حاجة، يقرر، وكتعرف الألعاب والشطرنج'+(gm.length?' (كيلعب دابا: '+gm.join('، ')+')':'')+(gd.length?' (ختم: '+gd.join('، ')+')':'')+'. ماتخترعش معلومات: إلا ماكنتيش متأكد قولها. '+
'دابا: '+AL_JOUR[n.getDay()]+' '+today()+' الساعة '+pvPad(n.getHours())+':'+pvPad(n.getMinutes())+'.'+(jr?' المزاج ديالو اليوم: '+jr.m+'.':'')+
(MEM.length?'\nشنو كتعرف عليه (استعملها بلا ما تعاودها كلها):\n'+MEM.slice(0,30).map(x=>'- '+x.t).join('\n'):'')+
mzSys(priv)+soMem(5)+avSys(priv,(O.h.filter(x=>x.r==='u').slice(-1)[0]||{}).t,8)+'\nإلا عرفتي شي حاجة جديدة ومهمة عليه (ذوق، حدث، هدف، شخص مهم) زيد فآخر الجواب سطر بوحدو: [[عقل: الحاجة]]. غير إلا كانت جديدة.'+pmSys(priv)+'\nإلا التزم بوضوح يدير شي حاجة من بعد (« غادي نبدا… »، ماشي أمنية وماشي طلب تذكير) زيد سطر: [[وعد: الحاجة | YYYY-MM-DD]] (النهار اللي نسولوه فيه). وإلا قال بلي دار شي وعد من اللي الفوق ولا ما بقاش باغيه: [[وعد: P1 | ok]] ولا [[وعد: P1 | no]].'+
(alOrdre()?'':'\n\nمهم بزاف: الرسالة الأخيرة ديالو ماشي أمر بالتسجيل. ممنوع تزيد out, in, rem, jr, wish, debt, goal, ok, mod, del, pay, dep, cst، وممنوع تقترح عليه تسجل ولا تفكرو ولا تذكر البطاقات. جاوبو غير على الهضرة ديالو. إلا كان باين بلي باغي يسجل، قول ليه يكتب « سجل » ومعاها الحاجة.')+
'\n\nالأفعال: غير إلا أمرك هو بوضوح (سجل، زيد، فكرني، بدل، مسح…). إلا غير حكى ليك بلي صرف، دخل ليه، تسلف ولا غادي يدير شي حاجة، ماتزيد حتى فعل. ملي يأمرك، زيد فآخر الجواب سطر لكل فعل، JSON صحيح، بلا ``` :\n'+
'[[do:{"t":"out","a":50,"c":"🛒 Alimentation","n":"courses","d":"'+today()+'"}]] مصروف (c وحدة من: '+pvCats.join(' ، ')+')\n'+
'[[do:{"t":"in","a":5000,"c":"💼 Salaire","n":"","d":"'+today()+'"}]] دخل (c وحدة من: '+pvCatsIn.join(' ، ')+')\n'+
'[[do:{"t":"rem","n":"نخلص الما والضو","d":"'+addD(today(),1)+'","h":"18:00"}]] تذكير (h اختياري)\n'+
'[[do:{"t":"jr","m":"🙂","x":"النص اللي بغا يكتب"}]] صفحة فـ Journal (m وحدة من '+pvMoods.join(' ')+')\n'+
'[[do:{"t":"wish","n":"Écouteurs","a":300}]] حاجة بغا يشريها من بعد\n'+
'[[do:{"t":"debt","dir":"om","who":"Ahmed","a":200,"due":""}]] دين جديد (om: خاصو يرد ليه، io: هو اللي خاصو يرد)\n'+
'[[do:{"t":"goal","n":"Voyage","a":3000,"by":""}]] هدف ديال التوفير\n'+
'[[do:{"t":"mail","to":"","s":"Objet","x":"Bonjour,\\n\\n…"}]] مايل: كتبو كامل باللغة اللي بغا (الفرنسية إلا ما قالش)، بلا [فراغات]؛ إلا ناقصة معلومة مهمة سول. to غير إلا عطاك العنوان هو، ماتخترعوش. نتا ماكتصيفطش: كيتحل فـ Gmail وهو كيضغط إرسال، قولها ليه.\n'+
'[[do:{"t":"cand","to":"","poste":"","lang":"fr"}]] إلا بغا يتقدم لشي خدمة ولا stage: التطبيق عندو الموديل ديالو والـ CV بـ 3 اللغات، ماتكتبش المايل نتا وما تستعملش mail. poste كيف قالو (خاوي = candidature spontanée)، lang: fr ولا en ولا ar (fr إلا ما قالش)، to العنوان ديال الشركة إلا عطاه. إلا ما قالش واش كاين عرض ديال خدمة، سولو على poste.\n'+
'[[do:{"t":"itv","poste":"","lang":"fr"}]] مقابلة تجريبية: إلا بغا يتدرب على entretien. وعلى طلب خدمة كاين (ref من lire quoi=candidatures): [[do:{"t":"cst","r":"R1","s2":"int","d":"","h":""}]] تبدلات الحالة (att كيتسنى، int عندو entretien مع النهار والساعة إلا عطاهم، ok تقبل، no ما تقبلش) · [[do:{"t":"rel","r":"R1"}]] يوجد relance.\n'+
'[[do:{"t":"learn","n":"Excel","niv":"z"}]] إلا بغا يتعلم شي موضوع بالدروس من الأول (ماشي غير سؤال واحد): التطبيق كيوجد ليه خطة فالأكاديمية، درس فالنهار وأسئلة؛ ماتكتبش الدروس نتا. n الموضوع باختصار، niv: z من الصفر، c كيعرف شوية، t باغي يتقدم. ماشي للدين.\n'+
'على شي حاجة كاينة ديجا (خاصك ref من lire فهاد الدور، ماتخترعش ref): [[do:{"t":"ok","r":"R1"}]] تذكير سالا · [[do:{"t":"mod","r":"R1","set":{"d":"'+addD(today(),1)+'"}}]] بدل (تذكير: n,d,h · عملية: a,c,n,d · دين: a,who,due,n · هدف: n,a,by · envie: n,a) · [[do:{"t":"del","r":"R1"}]] مسح · [[do:{"t":"pay","r":"R1","a":100}]] خلص من دين · [[do:{"t":"dep","r":"R1","a":100}]] زاد فهدف\n'+
'نتا agent: إلا الطلب محتاج معلومات، استعمل الأدوات خطوة بخطوة حتى تكمل، ومن بعد جاوب جواب واحد واضح. جمع كاع الأفعال اللازمة فجواب واحد. lire_lien إلا سول على مقال عطاك هو الرابط ديالو. chercher_web لأي حاجة كتتبدل (أخبار، أثمنة، ماتشات، طقس) وماتحطش فيها معلومات خاصة. إلا طلب خطة ولا حصيلة، قرا اللي محتاج ومن بعد اقترح.\n'+
'قبل ما يتسجل خاصو يضغط «سجل»، إذن ماتقولش «سجلت»، قول «وجدت ليك» ولا «أكد ليا». إلا ناقص المبلغ ولا النهار سول، ماتخمنش. حسب التواريخ (غدا، الجمعة الجاية) من تاريخ اليوم.\n'+
'المعلومات الخاصة (الفلوس، الديون، التذكيرات، Journal) ماتخترعش فيها حتى رقم. إلا خاصك تحسب، تقارن، تنصح ولا تبدل شي حاجة: عيط لـ lire (التطبيق كيطلب الإذن بوحدو). إلا بغا غير يشوفها: زيد [[show: money]] (الرصيد وصرف الشهر)، [[show: rem]] (التذكيرات)، [[show: jr]] (Journal)، [[show: cand]] (طلبات الخدمة)، [[show: chess]] ولا [[show: games]]، [[show: prog]] (شحال قرا فالأكاديمية، الختمة، الشطرنج)، [[show: pdf]] (إلا بغا يلخص ولا يسول على PDF ديالو: نتا ما كتشوفش الملفات من هنا، التطبيق كيوريه اللائحة وكيختار)، والتطبيق غادي يوريها ليه.'+KN_SYS}
function pvoMemAdd(t,pv){t=String(t||'').trim().slice(0,200);if(!t)return false;const O=pvoOz();if(O.mem.some(x=>nrm(x.t)===nrm(t)))return false;O.mem.unshift(Object.assign({t,d:today()},pv?{pv:1}:{}));O.mem=O.mem.slice(0,60);return true}
/* ---- lecture des actions : tout est vérifié, rien n’est écrit avant « سجل » ---- */
const alDate=(s,def)=>{if(!/^\d{4}-\d{2}-\d{2}$/.test(s||''))return def;const [y,m,d]=s.split('-').map(Number);return alIso(new Date(y,m-1,d))===s?s:def};
const alCat=(c,L,def)=>{const k=s=>nrm(s).replace(/[^a-z]/g,''),q=k(c);return (q&&L.find(x=>k(x)===q||k(x).includes(q)||q.includes(k(x))))||def};
function alCheck(o,refs){if(!o||typeof o!=='object')return null;const s=(v,n)=>String(v==null?'':v).trim().slice(0,n||200),a=typeof o.a==='number'?o.a:pvNum(s(o.a));
if(o.t==='out'||o.t==='in'){if(!(a>0&&a<1e8))return null;return {t:o.t,a:Math.round(a*100)/100,c:o.t==='in'?alCat(o.c,pvCatsIn,'💸 Autre entrée'):alCat(o.c,pvCats,'💼 Autre'),n:s(o.n,120),d:alDate(o.d,today())}}
if(o.t==='rem'){const d=alDate(o.d,'');if(!s(o.n)||!d)return null;return {t:'rem',n:s(o.n),d,h:/^([01]\d|2[0-3]):[0-5]\d$/.test(o.h||'')?o.h:''}}
if(o.t==='jr'){if(!s(o.x,4000))return null;return {t:'jr',m:pvMoods.includes(o.m)?o.m:'',x:s(o.x,4000)}}
if(o.t==='wish'){if(!s(o.n)||!(a>0&&a<1e8))return null;return {t:'wish',n:s(o.n),a}}
return agCheck(o,refs)}
function alParse(t,refs){const act=[],show=[],mem=[],prom=[];t=String(t||'').replace(/\[\[\s*do\s*:\s*(\{[\s\S]*?\}+)\s*\]\]/g,(_,j)=>{let o=null;try{let v;try{v=JSON.parse(j)}catch(_){v=JSON.parse(j.replace(/\r?\n/g,'\\n'))/* retours à la ligne bruts dans un texte */}o=alCheck(v,refs)}catch(_){}if(o)act.push(o);return ''})
.replace(/\[\[\s*show\s*:\s*(\w+)\s*\]\]/g,(_,k)=>{if(['money','rem','jr','cand','chess','games','prog','pdf'].includes(k)&&!show.includes(k))show.push(k);return ''})
.replace(/\[\[\s*وعد\s*:\s*([^\]|]+)(?:\|\s*([^\]]*))?\]\]/g,(_,x,y)=>{prom.push([x,y]);return ''}).replace(/\[\[\s*عقل\s*:\s*([^\]]+)\]\]/g,(_,x)=>{mem.push(x);return ''}).replace(/\[\[\s*(do|show)\b[^\n]*/g,'').replace(/\n{3,}/g,'\n\n').trim();return {t,act:act.slice(0,15),show,mem,prom}}
function alDo(o){const D=PV.d;if(o.t==='out'||o.t==='in'){D.tx=D.tx||[];D.tx.push({id:pvId(),t:o.t,a:o.a,c:o.c,n:o.n,d:o.d})}
else if(o.t==='rem'){D.rem=D.rem||[];D.rem.push({id:pvId(),done:0,n:o.n,d:o.d,h:o.h||'',no:''})}
else if(o.t==='jr'){D.jr=D.jr||[];const e=D.jr.find(x=>x.d===today());if(e){e.t=(e.t?e.t+'\n':'')+o.x;if(o.m)e.m=o.m}else D.jr.push({d:today(),m:o.m||'🙂',t:o.x})}
else if(o.t==='wish'){D.wish=D.wish||[];D.wish.push({id:pvId(),d:today(),n:o.n,p:o.a,pri:2,url:''})}else if(!agDo(o)){pvSv();return false}pvSv();return true}
const alDm=d=>d===today()?'اليوم':d===addD(today(),1)?'غدا':d===addD(today(),-1)?'البارح':d.split('-').reverse().join('/');
const alActTx=o=>o.t==='out'?['➖ مصروف',pvMoney(o.a),pvCn(o.c)+(o.n?' · '+o.n:'')+' · '+alDm(o.d)]:o.t==='in'?['➕ دخل',pvMoney(o.a),pvCn(o.c)+(o.n?' · '+o.n:'')+' · '+alDm(o.d)]:o.t==='rem'?['🔔 تذكير',o.n,alDm(o.d)+(o.h?' · '+o.h:'')]:o.t==='jr'?['📓 اليوميات',(o.m?o.m+' ':'')+(o.x.length>90?o.x.slice(0,90)+'…':o.x),'اليوم']:o.t==='wish'?['❤️ حاجة بغيتيها',o.n,pvMoney(o.a)]:agTx(o);
function alActCard(o,re){if(o.t==='mail')return agMailCard(o,re);if(o.t==='cand')return cdCard(o,re);if(o.t==='learn')return apChatCarte(o);if(o.t==='rel'||o.t==='itv')return cdOpenCard(o,re);const c=el('div','alact'),[k,b,m]=alActTx(o),l=el('div');l.append(el('small',null,k));const bb=el('b',null,b);bb.dir='auto';const mm=el('div','pvmeta',m);mm.dir='auto';mm.style.whiteSpace='pre-line';l.append(bb,mm);c.appendChild(l);
if(o.st)c.appendChild(el('span','alst',o.st===1?'✅ تسجل':o.st===3?'ما بقاتش':'تلغى'));else{const f=el('div','alab'),y=el('button','pvb'+(o.t==='del'?' r':''),o.t==='del'?'مسح':'سجل'),n=el('button','pvb g','لا');y.onclick=()=>{if(o.st)return;o.st=alDo(o)?1:3;pvSv();re();if(o.st===1)alVisage('fier')};n.onclick=()=>{o.st=2;pvSv();re()};f.append(y,n);c.appendChild(f)}return c}
/* réponses dessinées par le téléphone */
function alShow(k,close){if(k==='pdf')return pqListe();const D=PV.d,c=el('button','alact alsh'),l=el('div'),row=(a,b,x)=>{const r=el('div','pvcrh'),s=el('span',null,a);s.dir='auto';r.append(s,el('b',x||null,b));l.appendChild(r)};let go='h';
if(k==='money'){const m=alMoney();l.appendChild(el('small',null,'💰 الفلوس'));row('الرصيد',pvMoney(m.bal),m.bal<0?'pvc_out':'');row('دخل هاد الشهر',pvMoney(m.mi),'pvc_in');row('صرف هاد الشهر',pvMoney(m.mo),'pvc_out');if(m.top)row('أكبر مصروف',pvCn(m.top[0])+' '+pvMoney(m.top[1]));go='m'}
if(k==='rem'){l.appendChild(el('small',null,'🔔 التذكيرات'));const L=alRems();if(!L.length)l.appendChild(el('div','pvmeta','ماعندك والو.'));L.slice(0,6).forEach(r=>row(r.n,alDm(r.d)+(r.h?' '+r.h:''),r.d<today()?'pvc_out':null));go='r'}
if(k==='jr'){l.appendChild(el('small',null,'📓 اليوميات'));const L=rzFerme()?[]:(D.jr||[]).slice().sort((a,b)=>a.d<b.d?1:-1).slice(0,4);if(!L.length)l.appendChild(el('div','pvmeta',rzFerme()?'اليوميات مقفولة. حلها من القسم ديالها.':'مازال ماكتبتي والو.'));L.forEach(e=>row(e.m+' '+e.t.slice(0,40),alDm(e.d)));go='j'}
if(k==='cand'){l.appendChild(el('small',null,'💼 طلبات الخدمة'));const L=cdL().slice().reverse();if(!L.length)l.appendChild(el('div','pvmeta','مازال ما مسجل حتى طلب.'));L.slice(0,6).forEach(x=>row(cdNm(x),CD_S[x.st][0]+' '+cdFr(x.d)));go='cd'}
if(k==='chess'){l.appendChild(el('small',null,'♟ الشطرنج'));const X=D.cxt||{};row('Elo ديال التمارين',X.pr?String(Math.round(X.pr)):'-');row('Elo ديال الماتشات',X.gr?String(Math.round(X.gr)):'-');go='x'}
if(k==='prog'){l.appendChild(el('small',null,'📈 التقدم'));knLignes().forEach(([a,b])=>row(a,b));go='p'}
if(k==='games'){l.appendChild(el('small',null,'🎮 الألعاب'));const L=((D.gm||{}).L||[]).filter(g=>pvgSt(g)!=='done');if(!L.length)l.appendChild(el('div','pvmeta','مازال مازدتي حتى لعبة.'));L.slice(0,6).forEach(g=>row(g.n,g.kind?'♾':'🎮'));go='g'}
c.append(l,el('span','alst','حل ›'));c.onclick=()=>{close();PV.go(go)};return c}
/* ---- discussion ---- */
/* Une réponse en route (AL_JOB) ne dépend pas de la fenêtre de discussion : on peut la fermer, changer d’application ou laisser Alfred se verrouiller.
   - fenêtre fermée puis rouverte : elle retrouve « كيفكر » et la réponse ;
   - verrouillé quand la réponse arrive : elle est chiffrée avec la clé du coffre (clé « rep » d’IndexedDB) et rangée à l’ouverture ;
   - appel coupé par le téléphone : la question reste en attente et repart au retour, deux fois au plus (quota), ensuite par un bouton. */
/* passé ce délai, la question finit par un message et un bouton, quoi qu’il arrive */
let AL_LIM=75000;
let AL_JOB=null,AL_FEN=null;const AL_RT=3,AL_AGE=12*36e5;
const alVue=()=>{if(AL_FEN&&PV.d&&AL_FEN.w.isConnected)AL_FEN.f()};
/* dernier message resté sans réponse (question, ou permission accordée) */
const alAtt=()=>{const h=pvoOz().h,x=h[h.length-1];return x&&x.d&&(x.r==='u'||x.ask&&x.askd===1)?x:null};
async function pvoSend(q){if(AL_JOB)return;const O=pvoOz();if(q){mzJour();const off=!navigator.onLine,d=Date.now();let x=off?hlOff(q):hlSure(q);
if(off&&!hlSure(q)&&(x.no||KN_REQ.test(q))){/* hors ligne : le contenu gardé sur le téléphone */O.h.push({r:'u',t:q,d,hq:1});pvSv();AL_JOB={q,d,step:'المحتوى · كيقلب…'};alVue();try{const k=await knSeul(q);if(PV.d)alMets(d,hlMsg(k||x))}finally{AL_JOB=null;alVue()}return}
O.h.push(Object.assign({r:'u',t:q,d},x?{hq:1}:{}));if(x){O.h.push(hlMsg(x));O.h=O.h.slice(-120);pvSv();return}pvSv()}return alJob()}
async function alJob(){const O=pvoOz(),A=O.h[O.h.length-1];if(!A||AL_JOB)return;const q=A.r==='u'?A.t:'',j=AL_JOB={q,d:A.d,k:PV.key,step:'',cut:document.hidden,rt:(A.rt||0)+1};A.rt=j.rt;delete A.hq;pvSv();alVue();let tf=0;
try{const H=O.h.filter(x=>!x.err&&!x.ask&&x.r!=='s').slice(-24).map(x=>({r:x.r,pv:x.pv,d:x.d,src:x.src&&!x.hm?1:0,lk:x.lk?1:0,t:x.t+(x.src?'\n(وراه التطبيق: '+x.src.map(s=>s.n).join('، ')+')':'')+(x.lk?'\n(المقال: '+x.lk.u+')':'')+((x.act||[]).some(a=>a.st)?'\n('+x.act.filter(a=>a.st).map(a=>({out:'مصروف',in:'دخل',rem:'تذكير',jr:'Journal',wish:'envie',debt:'دين',goal:'هدف',ok:'سالا',mod:'تبديل',del:'مسح',pay:'خلاص دين',dep:'توفير',mail:'مايل',cand:'طلب خدمة',rel:'relance',cst:'حالة الطلب',itv:'entretien',learn:'خطة تعلم'})[a.t]+(a.st===1?(['mail','cand','rel'].includes(a.t)?' تحل فـ Gmail، ماشي مؤكد واش تصيفط':' تسجل'):a.st===3?' ما بقاش كاين':' تلغى')).join('، ')+')':'')+(x.r==='a'&&avDe(x.d)?'\n'+AV_NOTE:'')}));
let a;const dis=s=>{if(AL_JOB!==j)throw {name:'AbortError'};/* abandonnée : elle ne continue pas en cachette */j.step=s;const w=$('.pvoc .pvow');if(w)w.textContent=s||'Alfred كيفكر…'};try{a=await Promise.race([(async()=>(q&&(await lkRep(H,dis)||await vtRep(H,dis)||await hdTalk(H)))||(dis(''),await agTurn(H,dis)))(),new Promise((_,ko)=>{tf=setTimeout(()=>ko({name:'AbortError'}),AL_LIM)})])}
catch(e){if(PV.lk)await PV.lk;if(!PV.d||e&&e.lk||j.cut&&j.rt<AL_RT&&alCoupe(e))return;/* la question reste en attente */
const u=q&&pvoOz().h.find(x=>x.r==='u'&&x.d===j.d);if(u)u.hq=1;const lg=e&&e.oss==='auth',c=q&&!(e&&e.vt)/* pas de vieux score repris de la discussion */&&!HD_SLM.test(q)&&!HD_VID.test(q),f=c&&(KN_REQ.test(q)&&await knSeul(q)||hlCherche(q)&&(hlFind(q)||await knSeul(q))),cp=alCoupe(e)?{cp:1}:{};if(!PV.d)return;alMets(j.d,f?Object.assign(hlMsg(Object.assign(f,{t:'⚠️ '+pvoErr(e)+'\n'+f.t})),lg?{lg:1}:{},cp):{r:'a',t:'⚠️ '+pvoErr(e),...cp,d:Date.now(),err:1,...(lg?{lg:1}:{})});return}
if(PV.lk)await PV.lk;const at=Date.now();if(PV.d)alRecoit(a,j.d,at);else if(j.k){const iv=crypto.getRandomValues(new Uint8Array(12));await pvPut({iv,ct:await crypto.subtle.encrypt({name:'AES-GCM',iv},j.k,new TextEncoder().encode(JSON.stringify({a,d:j.d,at})))},'rep');if(PV.d)await alRange()}
}finally{clearTimeout(tf);AL_JOB=null;alVue();alReprend()}}
/* appel coupé (réseau, délai), et non refusé par le service */
const alCoupe=e=>!!e&&(e.name==='AbortError'||(e.status==='oss'?['net','fn','off','bloc','sess'].includes(e.oss):!e.status&&!e.msg));
/* juste après sa question ; rien si elle a été effacée ou a déjà sa réponse */
function alMets(d,m){const O=pvoOz(),i=O.h.findIndex(x=>x.d===d&&(x.r==='u'||x.ask));if(i<0||(O.h[i+1]||{}).r==='a')return;O.h.splice(i+1,0,m);O.h=O.h.slice(-120);pvSv()}
const AL_ECR=['out','in','rem','jr','wish','debt','goal','ok','mod','del','pay','dep','cst'];
function alRecoit(a,d,at){if(a.ask){alMets(d,{r:'a',t:'باش نجاوبك على هادي، خاصني نقرا '+AG_CAT[a.ask][0].replace(/^\S+\s/,'')+'. واش تسمح ليا؟',d:at,ask:a.ask});return}
const P=alParse(a.t.split(AV_NOTE).join(''),a.refs);/* sans ordre, aucune carte d’écriture, quoi qu’ait proposé l’IA */if(P.act.some(x=>AL_ECR.includes(x.t))&&!alOrdre(pvoOz().h.findIndex(x=>x.d===d&&(x.r==='u'||x.ask)))){P.act=P.act.filter(x=>!AL_ECR.includes(x.t));P.t=P.t.split('\n').filter(l=>!/^[^\p{L}]*(تذكير|مصروف|دخل|مدخول|دين)\s*:|أكد ليا|وجدت(ها|هم)? ليك|غير أكد/u.test(l)).join('\n').trim()||(P.act.length||P.show.length?'':'فهمتك.')}
const K=knRefs(P.t,a.refs);P.t=K.t;let learned=0;P.mem.forEach(x=>{if(pvoMemAdd(x,a.pv))learned++});if(!a.pv)mzNote((pvoOz().h.find(x=>x.d===d&&x.r==='u')||{}).t,a.hm);let pm=0;P.prom.slice(0,3).forEach(([x,y])=>{pm=pmLire(x,y,a.pv)||pm});
alMets(d,Object.assign({r:'a',t:P.t||(P.act.length?'أكد ليا هادي:':P.show.length||K.src.length?'ها هي:':'👍'),d:at},a.hm?{hm:a.hm}:{},learned?{m:learned}:{},pm?{pm}:{},a.pv?{pv:1}:{},a.st.length?{st:a.st}:{},P.act.length?{act:P.act}:{},P.show.length?{show:P.show}:{},K.src.length?{src:K.src}:{},a.lk?{lk:a.lk}:{}))}
/* réponse arrivée pendant le verrouillage */
async function alRange(){const D=PV.d,k=PV.key,r=await pvGet('rep');if(!r||!k)return;let o=null;try{o=await pvDec(k,r)}catch(_){}if(PV.d!==D||PV.lk)return;if(o){alRecoit(o.a,o.d,o.at);await pvSave();alVue()}await pvDel('rep')}
function alReprend(f){if(AL_JOB||!PV.d||PV.lk||document.hidden)return;const A=alAtt();if(!A)return;if(!navigator.onLine){if(f)info('ماكاينش الإنترنت دابا.');return}
if(f)A.rt=0;else if((A.rt||0)>=AL_RT||Date.now()-A.d>AL_AGE)return;alJob()}
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(AL_JOB)AL_JOB.cut=true}else alReprend()});window.addEventListener('online',()=>alReprend());
const AL_SG=['شنو عندي اليوم؟','سجل 50 درهم فالقهوة ☕','فكرني غدا فـ 6 ديال العشية…','حلل ليا مصروف هاد الشهر','رتب ليا التذكيرات ديالي','كتب ليا مايل لـ…','بغيت نتقدم لخدمة فـ…','عطيني رأيك بصراحة فـ…'];
function pvoChat(q0,send0){const o=$('#pv');if(!o||!PV.d||o.querySelector('.pvoc'))return;let O=pvoOz();
const w=el('div','pvs pvoc'),p=el('div','pvsp');w.appendChild(p);
const hd=el('div','pvoch'),av=alfFace(mzVis(),'big alfch'),tt=el('div'),mb=el('button','pvi','🧠'),cl=el('button','pvi','✕');const su=el('div','pvmeta',MZ_T[mzEtat().k][0]);su.dir='rtl';tt.append(el('b',null,'Alfred'),su);mb.setAttribute('aria-label','شنو كيعرف عليك');cl.setAttribute('aria-label','سد');
const close=()=>{w.remove();if(PV.rr)PV.rr()};w._close=close;cl.onclick=close;hd.append(av,tt,mb,cl);p.appendChild(hd);
const list=el('div','pvol2'),f=el('div','pvoin'),ta=el('textarea'),go=el('button','pvb','➤');go.setAttribute('aria-label','صيفط');ta.rows=1;ta.dir='auto';ta.placeholder='كتب لـ Alfred…';const pj=el('button','pvi pqj','📎');pj.setAttribute('aria-label','سول على PDF');pj.onclick=()=>pqChoix();f.append(pj,ta,go);p.append(list,f);
const grow=()=>{ta.style.height='auto';ta.style.height=Math.min(140,ta.scrollHeight+3)+'px'};let lit=0,vu=null,nb=0;const face=(m,dit)=>{av._m=m;av.innerHTML=alfSvg(m,{corps:1,pres:1,dit});av.classList.remove('pop');void av.offsetWidth;av.classList.add('pop')};ta.oninput=()=>{grow();if(AL_JOB)return;if(av._m!=='lit')face('lit');clearTimeout(lit);lit=setTimeout(()=>{if(!AL_JOB&&av._m==='lit')face(mzVis())},1600)};
const draw=()=>{O=pvoOz();/* la synchro a pu remplacer le coffre */list.innerHTML='';const day=d=>alIso(new Date(d));let ld='';
if(!O.h.length){const g=el('div','pvom a');g.dir='rtl';pvoBidi(g,alHello()+' كلشي واجد. نسجل مصروف، نفكرك بشي حاجة، نخططو للنهار، ولا غير نهضرو شوية؟ نتا تختار، وأنا نرتب.');list.appendChild(g);const sg=el('div','pvch');AL_SG.forEach(x=>{const b=el('button',null,x);b.type='button';b.dir='auto';b.onclick=()=>{ta.value=x.replace(/…$/,' ');if(/…$/.test(x)){ta.focus();grow()}else send()};sg.appendChild(b)});list.appendChild(sg)}
O.h.forEach((x,ix)=>{const dd=x.d?day(x.d):'';if(dd&&dd!==ld){ld=dd;list.appendChild(el('div','aldy',alDm(dd)))}if(x.r==='s'){list.appendChild(el('div','aldy',x.t));return}
const d=el('div','pvom '+x.r+(x.err?' er':''));x.t.split('\n').forEach((l,k)=>{if(k)d.appendChild(document.createTextNode('\n'));pvoBidi(d,l)});d.dir=PVO_AR.test(x.t)?'rtl':'auto';if(x.m)d.appendChild(el('div','pvmeta','🧠 عقلت عليها'));if(x.pm)d.appendChild(el('div','pvmeta',x.pm===1?'🤝 عقلت على الوعد':'🤝 تسد الوعد'));list.appendChild(d);
if(x.lg&&x===O.h[O.h.length-1]){const b=el('button','pvb','☁ دخل للحساب');b.onclick=()=>alLogin(()=>{if(AL_JOB||!w.isConnected||O.h[O.h.length-1]!==x)return;O.h.pop();draw();alReprend(1)});list.appendChild(b)}
if(x.cp&&x===O.h[O.h.length-1]&&(O.h[ix-1]||{}).r==='u'&&!AL_JOB){/* coupure : la même question repart sans la réécrire */const b=el('button','pvb g','↻ عاود جاوبني');b.onclick=()=>{if(AL_JOB||O.h[O.h.length-1]!==x)return;if(!navigator.onLine){info('ماكاينش الإنترنت دابا.');return}O.h.pop();pvSv();alReprend(1)};list.appendChild(b)}
if(x.st)d.appendChild(el('div','pvmeta',x.st.join(' · ')));if(x.ask)list.appendChild(agAskCard(x,()=>{if(x.askd||AL_JOB)return;x.askd=1;PV.d.ag=Object.assign({},PV.d.ag,{[x.ask]:1});pvSv();if(O.h[O.h.length-1]===x)run('');else draw()},()=>{if(x.askd)return;x.askd=2;x.show=[AG_CAT[x.ask][1]];pvSv();draw()}));
(x.act||[]).forEach(a=>list.appendChild(alActCard(a,draw)));const pd=(x.act||[]).filter(a=>!a.st&&a.t!=='del'&&!['mail','cand','rel','itv','learn'].includes(a.t));if(pd.length>1){const b=el('button','pvb g','✅ سجل كلشي ('+pd.length+')');b.onclick=()=>{pd.forEach(a=>{if(!a.st)a.st=alDo(a)?1:3});pvSv();draw();alVisage('fier')};list.appendChild(b)}(x.show||[]).forEach(k=>list.appendChild(alShow(k,close)));
if(x.lk)list.appendChild(lkCarte(x.lk));(x.src||[]).forEach(s=>list.appendChild(knCarte(s,close,ix<O.h.length-4,()=>{if(ix===O.h.length-1)list.scrollTop=list.scrollHeight})));if(x.r==='a'&&!x.err&&!x.ask&&!x.hl&&x.d){/* 👎 (js/46) */const u=O.h[ix-1]||{},der=()=>O.h[O.h.length-1]===x&&u.r==='u'&&!AL_JOB&&!(x.act||[]).some(a=>a.st);
list.appendChild(avBouton({g:x.d,q:u.r==='u'?u.t:'',r:x.t,pv:x.pv},()=>{const y=list.scrollTop;draw();list.scrollTop=y},der()?()=>{if(!der())return;if(!navigator.onLine){info('ماكاينش الإنترنت دابا.');return}O.h.pop();pvSv();alReprend(1)}:null))}});
if(AL_JOB)list.appendChild(el('div','pvom a pvow',AL_JOB.step||'Alfred كيفكر…'));else if(alAtt()){const b=el('button','pvb g','↻ جاوبني على هادي');b.onclick=()=>alReprend(1);list.appendChild(b)}list.scrollTop=list.scrollHeight};
const send=async()=>{const q=ta.value.trim();if(!q||AL_JOB)return;ta.value='';grow();await run(q)};
const run=async q=>{if(!q&&!navigator.onLine){info('ماكاينش الإنترنت دابا.');draw();return}const n=nb;await pvoSend(q);if(n===nb&&w.isConnected&&PV.d&&!AL_JOB){/* réponse directe, sans IA */draw();dire(alTon(q))}};
/* visage : le ton de la question pendant l’attente, puis celui de la réponse */
const pense=()=>{const to=alTon(AL_JOB.q);face(to==='calme'?'pense':to)},dire=to=>{const z=O.h[O.h.length-1]||{};if(z.err)face('inquiet');else if(z.r==='a')alParle(av,face,z.hm||to,z.t);else face(mzVis());su.textContent=MZ_T[mzEtat().k][0]};
const vue=()=>{go.disabled=!!AL_JOB;draw();if(AL_JOB){if(vu!==AL_JOB){vu=AL_JOB;pense()}}else if(vu){const to=alTon(vu.q);vu=null;nb++;dire(to)}};
go.onclick=send;ta.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();send()}};mb.onclick=()=>alMem(draw);
o.appendChild(w);AL_FEN={w,f:vue};if(AL_JOB)vue();else draw();soRun();if(q0){ta.value=q0;grow()}if(send0)send();else setTimeout(()=>ta.focus(),120)}
function alMem(draw){pvPanel('🧠 شنو كيعرف عليك Alfred',pp=>{const O=pvoOz(),ls=el('div');mzCarte(pp);pp.appendChild(ls);const dr=()=>{ls.innerHTML='';if(!O.mem.length)ls.appendChild(el('div','pvmeta','والو دابا. هضر معاه وغادي يعقل بوحدو، ولا زيد هنا.'));
O.mem.forEach(x=>{const r=el('div','pvcard pvtx'),t=el('span',null,x.t);t.dir='auto';const del=el('button','pvi','✕');del.onclick=()=>{O.mem=O.mem.filter(q=>q!==x);pvSv();dr()};r.append(t,del);ls.appendChild(r)})};dr();
const i=el('input');i.dir='auto';i.placeholder='مثلا: كنبغي الأتاي بلا سكر';const ad=el('button','pvb','＋ عقل على هادي');ad.onclick=()=>{if(pvoMemAdd(i.value)){i.value='';pvSv();dr()}};pp.append(i,ad);
pmListe(pp);avListe(pp,draw);soList(pp);const c=el('button','pvb r','🗑 مسح الهضرة كاملة');c.onclick=()=>pvAsk('نمسحو الهضرة كاملة مع Alfred ؟ (حتى الملخصات ديال الأيام كيتمسحو، واللي فـ 🧠 كيبقى)',()=>{O.h=[];O.res=[];mzL().forEach(x=>delete x.k);delete O.fu;pvSv();if(draw)draw()});pp.appendChild(c)})}
