/* Rituels : « نسدو النهار » le soir (humeur, deux questions, rappels restants, demain) et le bilan de la semaine.
   Tout se passe sur le téléphone, sans IA : les réponses vont dans le journal chiffré, les choses de demain dans les rappels. */
const alSoirJ=()=>new Date().getHours()<4?addD(today(),-1):today();/* après minuit, on ferme encore la veille */
const alSoirOn=()=>{const h=new Date().getHours();return (h>=18||h<4)&&((PV.d.rt||{}).soir!==alSoirJ())};
const AL_Q1=['شنو أحسن حاجة وقعات اليوم؟','شنو درتي اليوم وفخور بيه؟','شكون ولا شنو فرحك اليوم؟','شنو تعلمتي اليوم؟','شنو كانت أصعب لحظة، وكيفاش دوزتيها؟','على شنو كتقول «الحمد لله» اليوم؟','كون تعاود النهار، شنو تخليه كيف ما هو؟'];
const AL_Q2=['شنو باقي كيدور فراسك؟','شنو تبغي يكون حسن غدا؟','شي حاجة خاصك تخليها هنا وما تديهاش معاك للنعاس؟','كيفاش كانت الطاقة ديالك اليوم؟','شكون خاصك تهضر معاه قريب؟','شنو ضيع ليك الوقت اليوم؟','شنو درتي لراسك اليوم، غير ليك؟'];
const alDayN=d=>{const [y,m,j]=d.split('-').map(Number);return Math.round(Date.UTC(y,m-1,j)/864e5)};
/* feuille à étapes : chaque étape remplit la page, renvoie une fonction appelée avant de changer d’étape */
function alSteps(title,steps,done){const o=$('#pv'),w=el('div','pvs alst2'),p=el('div','pvsp'),D=PV.d;w.appendChild(p);p.dir='rtl';let i=0,leave=null;
const go=n=>{if(PV.d!==D)return;if(leave)leave();if(n>=steps.length){w.remove();done();return}i=n;p.innerHTML='';const h=el('div','alsth');h.append(alfFace(steps[i][1],'mini'),el('div',null));h.lastChild.append(el('small',null,title+' · '+(i+1)+'/'+steps.length),el('h2',null,steps[i][0]));p.appendChild(h);const b=el('div');p.appendChild(b);leave=steps[i][2](b)||null;
const f=el('div','pvf'),nx=el('button','pvb',i===steps.length-1?'سالينا':'زيد ›'),bk=el('button','pvb g',i?'‹ رجع':'من بعد');nx.onclick=()=>go(i+1);bk.onclick=()=>i?go(i-1):w.remove();f.append(nx,bk);p.appendChild(f);p.scrollTop=0};
o.appendChild(w);go(0);return w}
const alTa=(b,v,ph)=>{const t=el('textarea');t.rows=5;t.dir='auto';t.value=v||'';t.placeholder=ph;t.setAttribute('aria-label',ph);b.appendChild(t);return t};
function alSoir(re){const D=PV.d,j=alSoirJ(),dm=addD(j,1),n=alDayN(j),q1=AL_Q1[n%7],q2=AL_Q2[n%7],S={m:((D.jr||[]).find(x=>x.d===j)||{}).m||'',a:'',b:'',t:['','','']};
const spent=(D.tx||[]).filter(x=>x.t==='out'&&x.d===j).reduce((s,x)=>s+x.a,0);
alSteps('نسدو النهار',[
['كيف داز النهار، سي '+pvoMe()+'؟','calme',b=>{const w=el('div','almood');const dr=()=>{w.innerHTML='';pvMoods.forEach(x=>{const k=el('button',S.m===x?'on':'',x);k.setAttribute('aria-pressed',String(S.m===x));k.onclick=()=>{S.m=x;dr()};w.appendChild(k)})};dr();b.appendChild(w)}],
[q1,'rire',b=>{const t=alTa(b,S.a,'كتب على راحتك…');return ()=>S.a=t.value.trim()}],
[q2,'pense',b=>{const t=alTa(b,S.b,'ولا خليها خاوية');return ()=>S.b=t.value.trim()}],
['نرتبو غدا','calme',b=>{if(spent)b.appendChild(el('p','pvp','صرفتي اليوم '+pvMoney(spent)+'.'));
const box=el('div');b.appendChild(box);const dr=()=>{box.innerHTML='';const L=alRems().filter(r=>r.d<=j);if(L.length)box.appendChild(el('p','pvp','هادو مازالين من اليوم:'));L.forEach(r=>{const c=el('div','alrem'),t=el('span',null,r.n),ok=el('button','pvi','✅ سالا'),mv=el('button','pvi','غدا ›');t.dir='auto';ok.onclick=()=>{r.done=1;pvSv();dr()};mv.onclick=()=>{r.d=dm;pvSv();dr()};c.append(t,ok,mv);box.appendChild(c)})};dr();
b.appendChild(el('p','pvp','شنو أهم 3 حوايج ديال غدا؟ غادي نفكرك بيهم.'));const I=S.t.map((v,k)=>{const x=el('input');x.dir='auto';x.value=v;x.placeholder=['الأهم','ومن بعد','وإلا بقا الوقت'][k];x.setAttribute('aria-label',x.placeholder);b.appendChild(x);return x});return ()=>S.t=I.map(x=>x.value.trim())}]
],()=>{const tx=[S.a&&'🌙 '+q1+'\n'+S.a,S.b&&'🌙 '+q2+'\n'+S.b].filter(Boolean).join('\n\n');
if(tx||S.m){D.jr=D.jr||[];let e=D.jr.find(x=>x.d===j);if(!e)D.jr.push(e={d:j,m:S.m||'🙂',t:''});if(S.m)e.m=S.m;if(tx)e.t=(e.t?e.t+'\n\n':'')+tx}
D.rem=D.rem||[];S.t.filter(Boolean).forEach(x=>D.rem.push({id:pvId(),done:0,n:x,d:dm,h:'',no:''}));D.rt=Object.assign({},D.rt,{soir:j});pvSv();toast('تصبح على خير، سي '+pvoMe()+' 🌙');re();alReagit('coeur','تصبح على خير، سي '+pvoMe()+'. اللي بقا، كنعس عليه أنا.')})}
/* ---- semaine (lundi → dimanche) : proposée le dimanche, et encore le lundi ---- */
const alLundi=d=>addD(d,-((new Date(d+'T12:00').getDay()+6)%7));
function alSemK(){const g=new Date().getDay();return g===0?alLundi(today()):g===1?addD(today(),-7):null}
const alSemOn=()=>{const k=alSemK();return !!k&&(PV.d.rt||{}).sem!==k};
function alSemData(k){const D=PV.d,e=addD(k,6),I=(d,a,z)=>d>=a&&d<=z,out=(a,z)=>(D.tx||[]).filter(x=>x.t==='out'&&I(x.d,a,z)),cur=out(k,e),by={},R=(D.rem||[]).filter(r=>I(r.d,k,e)),S=L=>L.reduce((s,x)=>s+x.a,0);cur.forEach(x=>by[x.c]=(by[x.c]||0)+x.a);
return {k,e,out:S(cur),prev:S(out(addD(k,-7),addD(k,-1))),top:Object.entries(by).sort((a,b)=>b[1]-a[1])[0],done:R.filter(r=>r.done).length,all:R.length,moods:[0,1,2,3,4,5,6].map(i=>((D.jr||[]).find(x=>x.d===addD(k,i))||{}).m||'')}}
function alSem(re){const D=PV.d,k=alSemK()||alLundi(today()),W=alSemData(k),ob=obSem(k),old=D.rt&&D.rt.but&&D.rt.but.t;let but='';
const row=(b,a,v,c)=>{const r=el('div','pvrow');r.append(el('span',null,a),el('b',c||null,v));b.appendChild(r)};
alSteps('حصيلة السيمانة',[
['السيمانة ديالك','calme',b=>{const m=el('div','almood');W.moods.forEach((x,i)=>{const s=el('span',x?'':'no',x||'·');s.title=AL_JOUR[(i+1)%7];m.appendChild(s)});b.appendChild(m);const c=el('div','pvcard');row(c,'صرفتي',pvMoney(W.out),'pvc_out');
if(W.prev){const d=Math.round((W.out-W.prev)/W.prev*100);row(c,'مقارنة بالسيمانة اللي قبل',d===0?'بحال بحال':(d>0?'كثر بـ ':'قل بـ ')+Math.abs(d)+'%',d>0?'pvc_out':'pvc_in')}if(W.top)row(c,'أكبر مصروف',pvCn(W.top[0])+' '+pvMoney(W.top[1]));if(W.all)row(c,'التذكيرات اللي سالاو',W.done+' من '+W.all);row(c,'أيام كتبتي فيها',W.moods.filter(Boolean).length+' من 7');b.appendChild(c);
const n=W.moods.filter(x=>x==='😞'||x==='😡').length;b.appendChild(el('p','pvp',n>=3?'كانت سيمانة صعيبة. خفف على راسك شوية فالجاية، وهضر مع شي حد قريب ليك.':W.prev&&W.out>W.prev*1.3?'المصروف طلع هاد السيمانة. نشوفوه بهدوء، بلا لوم.':'سيمانة محترمة. نكملو.'))}],
['اللي لاحظت، سي '+pvoMe(),ob.m,b=>{const c=el('div','pvcard obc'),t=el('p');pvoBidi(t,ob.t);c.appendChild(t);if(ob.p){const s=el('small','pvmeta');pvoBidi(s,ob.p);c.appendChild(s)}b.appendChild(c)}],
['هدف واحد للسيمانة الجاية','pense',b=>{if(old)b.appendChild(el('p','pvp','الهدف اللي فات: «'+old+'»'));b.appendChild(el('p','pvp','حاجة وحدة صغيرة، تقدر تقول عليها «درتها».'));const i=el('input');i.dir='auto';i.value=but;i.placeholder='مثلا: 3 مرات رياضة';i.setAttribute('aria-label','هدف السيمانة');b.appendChild(i);return ()=>but=i.value.trim()}]
],()=>{D.rt=Object.assign({},D.rt,{sem:k,ob:ob.c,but:but?{t:but,d:addD(k,7)}:null});pvSv();toast(but?'اتفقنا. غادي نفكرك بيه 🎯':'سيمانة سعيدة 👋');re()})}
/* cartes de l’accueil */
function alRituels(bd,re){const D=PV.d,C=(ic,t,s,fn)=>{const b=el('button','pvcard alrit'),x=el('div');x.append(el('b',null,t),el('small',null,s));b.dir='rtl';b.append(el('span','alti',ic),x,el('i',null,'‹'));b.onclick=fn;bd.appendChild(b)};
if(alSemOn())C('📅','حصيلة السيمانة','دقيقة وحدة، وهدف للسيمانة الجاية',()=>alSem(re));
if(alSoirOn())C('🌙','نسدو النهار؟','جوج أسئلة، ونرتبو غدا',()=>alSoir(re));
const g=D.rt&&D.rt.but;if(g&&today()>=addD(g.d,-1)&&today()<=addD(g.d,6)){const c=el('div','pvcard albut');c.dir='rtl';const t=el('span',null,'🎯 هدف السيمانة: '+g.t);c.appendChild(t);const x=el('button','pvi',g.ok?'✅':'⭕');x.setAttribute('aria-label','درتها');x.onclick=()=>{g.ok=g.ok?0:1;pvSv();if(g.ok){confetti();toast('برافو عليك 👏')}re()};c.appendChild(x);if(g.ok)c.classList.add('ok');bd.appendChild(c)}}
