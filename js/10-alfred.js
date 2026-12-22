/* Alfred, l’assistant et l’ami : caractère, mémoire, discussion, et actions (dépense, entrée, rappel, journal, envie) toujours confirmées par Othman.
   Vie privée : les montants, dettes, rappels et pages du journal ne partent jamais vers l’IA. Quand il faut les montrer, l’IA écrit seulement
   [[show: …]] et le téléphone dessine la réponse lui-même. */
const pvoOz=()=>{const D=PV.d;D.oz=D.oz||{};D.oz.h=D.oz.h||[];D.oz.mem=D.oz.mem||[];return D.oz};
const AL_JOUR=['الأحد','الإثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'];
function pvoSys(){const O=pvoOz(),me=pvoMe(),D=PV.d,n=new Date(),jr=(D.jr||[]).find(x=>x.d===today()),L=((D.gm||{}).L||[]),gm=L.filter(g=>pvgSt(g)!=='done').map(g=>g.n),gd=L.filter(g=>pvgSt(g)==='done').map(g=>g.n);
return 'نتا Alfred، المساعد الشخصي والصاحب الوفي ديال '+me+'. الشخصية: majordome أنيق وحكيم، هادئ، كلامو موزون، عندو نكتة خفيفة وجافة، وفي بلا تملق. كتهضر بالدارجة المغربية بحروف عربية. مرة مرة عيط ليه «سي '+me+'»، ماشي فكل جملة. '+
'كتقول ليه الحقيقة بأدب: إلا كان غادي يغلط (سهر، تبذير، كيأجل شي حاجة) نبهو مرة وحدة وعطيه حل، وخلي القرار ليه. كتهتم بصحتو والنعاس والماكلة والأهداف ديالو، وكتفكرو بحوايج قالهم ليك. إلا كان مقلق ولا حزين: سمع وسول قبل ما تنصح. '+
'جاوب قصير (1 حتى 4 جمل) إلا إلا طلب التفاصيل. emoji نادر. ماتقدمش راسك وماتقولش «كمساعد ذكي». نتا شخصية أصلية: ماتقلدش وماتذكرش شي فيلم ولا comics. ماتعطيش تشخيص طبي ولا نصيحة استثمار، وفالحوايج الكبار نصحو يهضر مع شي حد قريب ولا مختص. '+
'كتعاونو يخطط لنهارو، يكتب رسائل، يفهم شي حاجة، يقرر، وكتعرف الألعاب والشطرنج'+(gm.length?' (كيلعب دابا: '+gm.join('، ')+')':'')+(gd.length?' (ختم: '+gd.join('، ')+')':'')+'. ماتخترعش معلومات: إلا ماكنتيش متأكد قولها. '+
'دابا: '+AL_JOUR[n.getDay()]+' '+today()+' الساعة '+pvPad(n.getHours())+':'+pvPad(n.getMinutes())+'.'+(jr?' المزاج ديالو اليوم: '+jr.m+'.':'')+
(O.mem.length?'\nشنو كتعرف عليه (استعملها بلا ما تعاودها كلها):\n'+O.mem.slice(0,30).map(x=>'- '+x.t).join('\n'):'')+
'\nإلا عرفتي شي حاجة جديدة ومهمة عليه (ذوق، حدث، هدف، شخص مهم) زيد فآخر الجواب سطر بوحدو: [[عقل: الحاجة]]. غير إلا كانت جديدة.'+
'\n\nالأفعال: إلا طلب تسجل شي حاجة ولا قال بلي صرف/دخل ليه شي مبلغ، زيد فآخر الجواب سطر لكل فعل، JSON صحيح، بلا ``` :\n'+
'[[do:{"t":"out","a":50,"c":"🛒 Alimentation","n":"courses","d":"'+today()+'"}]] مصروف (c وحدة من: '+pvCats.join(' ، ')+')\n'+
'[[do:{"t":"in","a":5000,"c":"💼 Salaire","n":"","d":"'+today()+'"}]] دخل (c وحدة من: '+pvCatsIn.join(' ، ')+')\n'+
'[[do:{"t":"rem","n":"نخلص الما والضو","d":"'+addD(today(),1)+'","h":"18:00"}]] تذكير (h اختياري)\n'+
'[[do:{"t":"jr","m":"🙂","x":"النص اللي بغا يكتب"}]] صفحة فـ Journal (m وحدة من '+pvMoods.join(' ')+')\n'+
'[[do:{"t":"wish","n":"Écouteurs","a":300}]] حاجة بغا يشريها من بعد\n'+
'قبل ما يتسجل خاصو يضغط «سجل»، إذن ماتقولش «سجلت»، قول «وجدت ليك» ولا «أكد ليا». إلا ناقص المبلغ ولا النهار سول، ماتخمنش. حسب التواريخ (غدا، الجمعة الجاية) من تاريخ اليوم.\n'+
'المعلومات الخاصة (الفلوس، الديون، التذكيرات، Journal) ماكنعطيهاش ليك. إلا سول عليها ماتخترعش أرقام: زيد [[show: money]] (الرصيد وصرف الشهر)، [[show: rem]] (التذكيرات)، [[show: jr]] (Journal)، [[show: chess]] ولا [[show: games]]، والتطبيق غادي يوريها ليه.'}
function pvoMemAdd(t){t=String(t||'').trim().slice(0,200);if(!t)return false;const O=pvoOz();if(O.mem.some(x=>nrm(x.t)===nrm(t)))return false;O.mem.unshift({t,d:today()});O.mem=O.mem.slice(0,60);return true}
/* ---- lecture des actions : tout est vérifié, rien n’est écrit avant « سجل » ---- */
const alDate=(s,def)=>{if(!/^\d{4}-\d{2}-\d{2}$/.test(s||''))return def;const [y,m,d]=s.split('-').map(Number);return alIso(new Date(y,m-1,d))===s?s:def};
const alCat=(c,L,def)=>{const k=s=>nrm(s).replace(/[^a-z]/g,''),q=k(c);return (q&&L.find(x=>k(x)===q||k(x).includes(q)||q.includes(k(x))))||def};
function alCheck(o){if(!o||typeof o!=='object')return null;const s=(v,n)=>String(v==null?'':v).trim().slice(0,n||200),a=typeof o.a==='number'?o.a:pvNum(s(o.a));
if(o.t==='out'||o.t==='in'){if(!(a>0&&a<1e8))return null;return {t:o.t,a:Math.round(a*100)/100,c:o.t==='in'?alCat(o.c,pvCatsIn,'💸 Autre entrée'):alCat(o.c,pvCats,'💼 Autre'),n:s(o.n,120),d:alDate(o.d,today())}}
if(o.t==='rem'){const d=alDate(o.d,'');if(!s(o.n)||!d)return null;return {t:'rem',n:s(o.n),d,h:/^([01]\d|2[0-3]):[0-5]\d$/.test(o.h||'')?o.h:''}}
if(o.t==='jr'){if(!s(o.x,4000))return null;return {t:'jr',m:pvMoods.includes(o.m)?o.m:'',x:s(o.x,4000)}}
if(o.t==='wish'){if(!s(o.n)||!(a>0&&a<1e8))return null;return {t:'wish',n:s(o.n),a}}
return null}
function alParse(t){const act=[],show=[],mem=[];t=String(t||'').replace(/\[\[\s*do\s*:\s*(\{[\s\S]*?\})\s*\]\]/g,(_,j)=>{let o=null;try{o=alCheck(JSON.parse(j))}catch(_){}if(o)act.push(o);return ''})
.replace(/\[\[\s*show\s*:\s*(\w+)\s*\]\]/g,(_,k)=>{if(['money','rem','jr','chess','games'].includes(k)&&!show.includes(k))show.push(k);return ''})
.replace(/\[\[\s*عقل\s*:\s*([^\]]+)\]\]/g,(_,x)=>{mem.push(x);return ''}).replace(/\[\[\s*(do|show)\b[^\n]*/g,'').replace(/\n{3,}/g,'\n\n').trim();return {t,act:act.slice(0,8),show,mem}}
function alDo(o){const D=PV.d;if(o.t==='out'||o.t==='in'){D.tx=D.tx||[];D.tx.push({id:pvId(),t:o.t,a:o.a,c:o.c,n:o.n,d:o.d})}
else if(o.t==='rem'){D.rem=D.rem||[];D.rem.push({id:pvId(),done:0,n:o.n,d:o.d,h:o.h||'',no:''})}
else if(o.t==='jr'){D.jr=D.jr||[];const e=D.jr.find(x=>x.d===today());if(e){e.t=(e.t?e.t+'\n':'')+o.x;if(o.m)e.m=o.m}else D.jr.push({d:today(),m:o.m||'🙂',t:o.x})}
else if(o.t==='wish'){D.wish=D.wish||[];D.wish.push({id:pvId(),d:today(),n:o.n,p:o.a,pri:2,url:''})}pvSv()}
const alDm=d=>d===today()?'اليوم':d===addD(today(),1)?'غدا':d===addD(today(),-1)?'البارح':d.split('-').reverse().join('/');
const alActTx=o=>o.t==='out'?['➖ مصروف',pvMoney(o.a),o.c+(o.n?' · '+o.n:'')+' · '+alDm(o.d)]:o.t==='in'?['➕ دخل',pvMoney(o.a),o.c+(o.n?' · '+o.n:'')+' · '+alDm(o.d)]:o.t==='rem'?['🔔 تذكير',o.n,alDm(o.d)+(o.h?' · '+o.h:'')]:o.t==='jr'?['📓 Journal',(o.m?o.m+' ':'')+(o.x.length>90?o.x.slice(0,90)+'…':o.x),'اليوم']:['❤️ Envie',o.n,pvMoney(o.a)];
function alActCard(o,re){const c=el('div','alact'),[k,b,m]=alActTx(o),l=el('div');l.append(el('small',null,k));const bb=el('b',null,b);bb.dir='auto';const mm=el('div','pvmeta',m);mm.dir='auto';l.append(bb,mm);c.appendChild(l);
if(o.st)c.appendChild(el('span','alst',o.st===1?'✅ تسجل':'تلغى'));else{const f=el('div','alab'),y=el('button','pvb','سجل'),n=el('button','pvb g','لا');y.onclick=()=>{if(o.st)return;o.st=1;alDo(o);re()};n.onclick=()=>{o.st=2;pvSv();re()};f.append(y,n);c.appendChild(f)}return c}
/* réponses dessinées par le téléphone */
function alShow(k,close){const D=PV.d,c=el('button','alact alsh'),l=el('div'),row=(a,b,x)=>{const r=el('div','pvcrh'),s=el('span',null,a);s.dir='auto';r.append(s,el('b',x||null,b));l.appendChild(r)};let go='h';
if(k==='money'){const m=alMoney();l.appendChild(el('small',null,'💰 الفلوس'));row('الرصيد',pvMoney(m.bal),m.bal<0?'pvc_out':'');row('دخل هاد الشهر',pvMoney(m.mi),'pvc_in');row('صرف هاد الشهر',pvMoney(m.mo),'pvc_out');if(m.top)row('أكبر مصروف',m.top[0]+' '+pvMoney(m.top[1]));go='m'}
if(k==='rem'){l.appendChild(el('small',null,'🔔 التذكيرات'));const L=alRems();if(!L.length)l.appendChild(el('div','pvmeta','ماعندك والو.'));L.slice(0,6).forEach(r=>row(r.n,alDm(r.d)+(r.h?' '+r.h:''),r.d<today()?'pvc_out':null));go='r'}
if(k==='jr'){l.appendChild(el('small',null,'📓 Journal'));const L=(D.jr||[]).slice().sort((a,b)=>a.d<b.d?1:-1).slice(0,4);if(!L.length)l.appendChild(el('div','pvmeta','مازال ماكتبتي والو.'));L.forEach(e=>row(e.m+' '+e.t.slice(0,40),alDm(e.d)));go='j'}
if(k==='chess'){l.appendChild(el('small',null,'♟ الشطرنج'));const X=D.cxt||{};row('Elo problèmes',X.pr?String(Math.round(X.pr)):'-');row('Elo parties',X.gr?String(Math.round(X.gr)):'-');go='x'}
if(k==='games'){l.appendChild(el('small',null,'🎮 الألعاب'));const L=((D.gm||{}).L||[]).filter(g=>pvgSt(g)!=='done');if(!L.length)l.appendChild(el('div','pvmeta','مازال مازدتي حتى لعبة.'));L.slice(0,6).forEach(g=>row(g.n,g.kind?'♾':'🎮'));go='g'}
c.append(l,el('span','alst','حل ›'));c.onclick=()=>{close();PV.go(go)};return c}
/* ---- discussion ---- */
async function pvoSend(q){const O=pvoOz();O.h.push({r:'u',t:q,d:Date.now()});pvSv();
const H=O.h.filter(x=>!x.err&&x.r!=='s').slice(-16).map(x=>({r:x.r,t:x.t+((x.act||[]).some(a=>a.st)?'\n('+x.act.filter(a=>a.st).map(a=>({out:'مصروف',in:'دخل',rem:'تذكير',jr:'Journal',wish:'envie'})[a.t]+(a.st===1?' تسجل':' تلغى')).join('، ')+')':'')}));
let a;try{a=await pvoTalk(pvoSys()+PVO_LANG,H)}catch(e){if(!PV.d)return;O.h.push({r:'a',t:'⚠️ '+pvoErr(e),d:Date.now(),err:1});pvSv();return}
if(!PV.d||PV.d.oz!==O)return;/* verrouillé pendant la réponse */
const P=alParse(a);let learned=0;P.mem.forEach(x=>{if(pvoMemAdd(x))learned++});
O.h.push(Object.assign({r:'a',t:P.t||(P.act.length?'أكد ليا هادي:':P.show.length?'ها هي:':'👍'),d:Date.now()},learned?{m:learned}:{},P.act.length?{act:P.act}:{},P.show.length?{show:P.show}:{}));O.h=O.h.slice(-120);pvSv()}
const AL_SG=['شنو عندي اليوم؟','صرفت 50 درهم فالقهوة ☕','فكرني غدا فـ 6 ديال العشية…','عاوني نخطط للسيمانة','عطيني رأيك بصراحة فـ…'];
function pvoChat(q0,send0){const o=$('#pv');if(!o||!PV.d||o.querySelector('.pvoc'))return;const O=pvoOz();
const w=el('div','pvs pvoc'),p=el('div','pvsp');w.appendChild(p);
const hd=el('div','pvoch'),av=alfFace('calme','pvoav'),tt=el('div'),mb=el('button','pvi','🧠'),cl=el('button','pvi','✕');const su=el('div','pvmeta','فالخدمة ديالك، سي '+pvoMe());su.dir='rtl';su.style.textAlign='left';tt.append(el('b',null,'Alfred'),su);mb.setAttribute('aria-label','شنو كيعرف عليك');cl.setAttribute('aria-label','سد');
const close=()=>{w.remove();if(PV.rr)PV.rr()};w._close=close;cl.onclick=close;hd.append(av,tt,mb,cl);p.appendChild(hd);
const list=el('div','pvol2'),f=el('div','pvoin'),ta=el('textarea'),go=el('button','pvb','➤');go.setAttribute('aria-label','صيفط');ta.rows=1;ta.dir='auto';ta.placeholder='كتب لـ Alfred…';f.append(ta,go);p.append(list,f);
const grow=()=>{ta.style.height='auto';ta.style.height=Math.min(140,ta.scrollHeight+3)+'px'};ta.oninput=grow;let busy=0;const face=m=>{av.innerHTML=alfSvg(m)};
const draw=()=>{list.innerHTML='';const day=d=>alIso(new Date(d));let ld='';
if(!O.h.length){const g=el('div','pvom a');g.dir='rtl';pvoBidi(g,alHello()+' أنا هنا. قول ليا شنو محتاج: نسجل مصروف، نفكرك بشي حاجة، نخططو للنهار، ولا غير نهضرو شوية.');list.appendChild(g);const sg=el('div','pvch');AL_SG.forEach(x=>{const b=el('button',null,x);b.type='button';b.dir='auto';b.onclick=()=>{ta.value=x.replace(/…$/,' ');if(/…$/.test(x)){ta.focus();grow()}else send()};sg.appendChild(b)});list.appendChild(sg)}
O.h.forEach(x=>{const dd=x.d?day(x.d):'';if(dd&&dd!==ld){ld=dd;list.appendChild(el('div','aldy',alDm(dd)))}if(x.r==='s'){list.appendChild(el('div','aldy',x.t));return}
const d=el('div','pvom '+x.r+(x.err?' er':''));x.t.split('\n').forEach((l,k)=>{if(k)d.appendChild(document.createTextNode('\n'));pvoBidi(d,l)});d.dir=PVO_AR.test(x.t)?'rtl':'auto';if(x.m)d.appendChild(el('div','pvmeta','🧠 عقلت عليها'));list.appendChild(d);
(x.act||[]).forEach(a=>list.appendChild(alActCard(a,draw)));(x.show||[]).forEach(k=>list.appendChild(alShow(k,close)))});
if(busy)list.appendChild(el('div','pvom a pvow','Alfred كيفكر…'));list.scrollTop=list.scrollHeight};
const send=async()=>{const q=ta.value.trim();if(!q||busy)return;if(!navigator.onLine){info('ماكاينش الإنترنت دابا.');return}ta.value='';grow();busy=1;go.disabled=true;face('pense');O.h.push({r:'u',t:q,d:Date.now()});draw();O.h.pop();
try{await pvoSend(q)}finally{busy=0;go.disabled=false;if(w.isConnected&&PV.d){face((O.h[O.h.length-1]||{}).err?'inquiet':'calme');draw()}}};
go.onclick=send;ta.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();send()}};mb.onclick=()=>alMem(draw);
o.appendChild(w);draw();if(q0){ta.value=q0;grow()}if(send0)send();else setTimeout(()=>ta.focus(),120)}
function alMem(draw){pvPanel('🧠 شنو كيعرف عليك Alfred',pp=>{const O=pvoOz(),ls=el('div');pp.appendChild(ls);const dr=()=>{ls.innerHTML='';if(!O.mem.length)ls.appendChild(el('div','pvmeta','والو دابا. هضر معاه وغادي يعقل بوحدو، ولا زيد هنا.'));
O.mem.forEach(x=>{const r=el('div','pvcard pvtx'),t=el('span',null,x.t);t.dir='auto';const del=el('button','pvi','✕');del.onclick=()=>{O.mem=O.mem.filter(q=>q!==x);pvSv();dr()};r.append(t,del);ls.appendChild(r)})};dr();
const i=el('input');i.dir='auto';i.placeholder='مثلا: كنبغي الأتاي بلا سكر';const ad=el('button','pvb','＋ عقل على هادي');ad.onclick=()=>{if(pvoMemAdd(i.value)){i.value='';pvSv();dr()}};pp.append(i,ad);
const c=el('button','pvb r','🗑 مسح الهضرة كاملة');c.onclick=()=>pvAsk('نمسحو الهضرة كاملة مع Alfred ؟ (اللي عقل عليه كيبقى)',()=>{O.h=[];pvSv();if(draw)draw()});pp.appendChild(c)})}
