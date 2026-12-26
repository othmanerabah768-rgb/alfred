/* Le mizaj d’Alfred : une humeur qui dure (demande d’Othman, 26/12/2026), et un lien qui grandit avec les jours.
   Ce n’est pas un sentiment, et il le dit si on le lui demande. Il n’est jamais utilisé pour culpabiliser (mzPropre).
   Tout est recalculé sur le téléphone à partir de ce qui est déjà là : humeurs du jour, promesses, objectif de la semaine, ton des discussions. Rien n’est écrit à l’ouverture (règle de la synchro, js/04).
   Seule donnée gardée : PV.d.oz.mz = [{id: jour où ils ont parlé, k: ton de ce jour}]. */
/* ton d’une journée → son poids : positif = difficile */
const MZ_K={hzn:3,qlq:2,sb:2,khf:1,frh:-2},MZ_J={'😄':-2,'🙂':-1,'😞':2,'😡':2},MZ_P=[1,.7,.4,.2],MZ_DUR=['triste','coeur','inquiet'];
const MZ_3YA=/عيان|عييت|تعبان|3i?yan|3yit|t3ban|fatigu/i;
const mzL=()=>pvoOz().mz||[];
function mzJour(){const O=pvoOz(),t=today();O.mz=O.mz||[];let x=O.mz.find(y=>y.id===t);if(!x){O.mz.push(x={id:t});O.mz=O.mz.slice(-400)}return x}
/* après une réponse de conversation. Les mots de sa question et le visage choisi par le modèle doivent s’accorder : « lboss mat » n’est pas un deuil.
   Le modèle seul ne compte que pour la journée, sauf si le sujet est lourd (échec, peur, solitude, rupture…). */
function mzNote(q,hm){if(!hm)return;const w=alTon(q),x=mzJour();let k='';
if(MZ_DUR.includes(hm))k=w==='triste'?'hzn':w==='inquiet'?'sb':w==='coeur'?MZ_3YA.test(q)?'khf':'qlq':!EX_TH.l3b[0].test(q)&&['fachal','khof','wa7da','hob','sa7b'].some(t=>EX_TH[t][0].test(q))?'qlq':'khf';
else if(hm==='fete')k='frh';
if(!k||x.k&&MZ_K[x.k]>0&&MZ_K[k]>0&&MZ_K[k]<MZ_K[x.k])return;x.k=k}
/* poids d’une journée : ce qu’il a noté lui-même et ce qui s’est dit */
function mzPoids(d){const j=(PV.d.jr||[]).find(x=>x.d===d),z=mzL().find(x=>x.id===d),a=j&&MZ_J[j.m]||0,b=z&&MZ_K[z.k]||0;return a>0&&b>0?Math.max(a,b):a<0&&b<0?Math.min(a,b):a+b}
/* dernier jour où il s’est passé quelque chose avant aujourd’hui (les charges fixes s’écrivent seules) */
function mzAvant(){const t=today(),D=PV.d;let m='';for(const d of [mzL().map(x=>x.id),(D.jr||[]).map(x=>x.d),(D.tx||[]).filter(x=>!x.fx).map(x=>x.d),(pvoOz().res||[]).map(x=>x.d)].flat())if(d<t&&d>m)m=d;return m}
/* l’humeur du moment : {k, q: quand (0 aujourd’hui, 1 hier, 2 ces jours-ci), t: la promesse, pv} */
function mzEtat(){const t=today(),W=MZ_P.map((_,i)=>mzPoids(addD(t,-i))),passe=W.slice(1).reduce((s,x,i)=>s+Math.max(0,x)*MZ_P[i+1],0),n=W.filter(x=>x>=1).length;
if(W[0]>=1)return {k:'qalaq',q:n>1?2:0};if(passe>=1.2)return W[0]<0?{k:'irtah'}:{k:'qalaq',q:n>1||W[1]<1?2:1};
const p=pmL().filter(x=>x.st==='ok'&&x.f>=addD(t,-2)&&x.f<=t).sort((a,b)=>a.f<b.f?1:-1)[0];if(p)return {k:'fkhour',t:p.t,pv:p.pv};
if(W[0]<0||W[1]<=-2)return {k:'farhan',q:W[0]<0?0:1};
const a=mzAvant();return a&&a<=addD(t,-4)?{k:'rj3'}:{k:'hadi'}}
/* [ce qui s’affiche, visage au repos, ce que le modèle reçoit] */
const MZ_T={qalaq:['مشغول عليك شوية','doux','باله مشغول عليه حيت كانت شي حاجة ثقيلة: هضر بهدوء ودفا، قلل الضحك، وما تعطيش دروس'],irtah:['مرتاح، حيت كتبان أحسن','content','مرتاح حيت اليوم باين أحسن من الأيام اللي فاتت: خفيف ومتفائل'],fkhour:['فخور بيك','content','فخور بيه حيت وفى بالكلمة ديالو'],farhan:['فرحان معاك','content','فرحان معاه: خفيف وقريب للضحك'],rj3:['فرحان برجوعك','content','فرحان حيت رجع: رحب بيه، بلا ما تحسب عليه الأيام ولا تسولو فين كان'],hadi:['فالخدمة ديالك','calme','هادئ ومرتاح']};
const mzVis=()=>PV.d?MZ_T[mzEtat().k][1]:'calme';
/* phrase de l’accueil ; '' quand il est simplement calme */
const MZ_D={qalaq:[['عارف بلي النهار ثقيل عليك. غير بالشوية، ما كاين زربة.','اليوم ما تطلبش من راسك بزاف. أنا هنا.','خلي الصعيب يدوز بشوية. ونهار تبغي تهضر، كنسمع.'],['البارح كان ثقيل عليك. كي بقيتي اليوم؟','مازال كنفكر فالبارح ديالك. اليوم نبداو بالهدوء.','البارح داز، واخا كان صعيب. اليوم نمشيو غير خطوة بخطوة.'],['هاد الأيام ما كانوش ساهلين عليك. خفف البرنامج شوية.','بالي معاك هاد الأيام. حاجة وحدة اليوم كافية.','دوزتي أيام صعاب ومازال واقف. رتاح ملي تقدر.']],
irtah:[['اليوم كتبان أحسن، وهادشي كيريحني.','رجع الضو شوية. خلينا هكا.']],fkhour:[['قلتي « {t} » ودرتيها. مازال فرحان بيها.','« {t} »: وعدتي ووفيتي. عندي علاش نفتخر.']],farhan:[['نهار زوين. حتى الأتاي جا مزيان.','الفرحة كتعدي، حتى للموظفين الجديين بحالي.'],['مازال فرحان بالخبر ديال البارح.','البارح كان زوين. نزيدو عليه اليوم؟']],rj3:[['مرحبا برجوعك. كلشي كيف خليتيه.','زوين نشوفك. كلشي فبلاصتو، نبداو منين بغيتي.']]};
function mzDit(E){const G=MZ_D[E.k];if(!G)return '';const L=G[E.q||0]||G[0];return L[alDayN(today())%L.length].replace('{t}',()=>E.t)}
/* ---- le lien : jours où ils ont parlé + promesses tenues ; il ne redescend pas pour une absence ---- */
const MZ_LIEN=[[0,'مازال كنتعارفو',''],[7,'ولفنا بعضياتنا','كتعرفو مزيان دابا: مرة مرة تقدر تجبد حاجة من اللي دوزتو بجوج.'],[30,'صحاب','نتوما صحاب: الصراحة والضحك بيناتكم ساهلين، وكتجبد الذكريات ديالكم بحال الصاحب القديم.'],[100,'بحال العائلة','نتا بحال العائلة ديالو: كتفهمو من نص كلمة، وكتجبد الذكريات ديالكم بحال اللي عاشها معاه.']];
function mzLien(){const O=pvoOz(),j=new Set([...mzL().map(x=>x.id),...(O.res||[]).map(x=>x.d),...pmL().map(x=>x.c),...O.h.filter(x=>x.r==='u'&&x.d).map(x=>alIso(new Date(x.d)))]).size,p=pmL().filter(x=>x.st==='ok').length,s=j+2*p;let n=0;MZ_LIEN.forEach((x,i)=>{if(s>=x[0])n=i});return {j,p,n,l:MZ_LIEN[n][1]}}
/* un souvenir commun, un autre chaque jour ; jamais un jour difficile, ni une promesse privée (pv) */
function mzSouvenir(){const O=pvoOz(),t=today(),dur=d=>mzPoids(d)>0,L=pmL().filter(x=>x.st==='ok'&&!x.pv&&x.f<=addD(t,-5)).map(x=>({d:x.f,t:'وفى بالكلمة ديالو: '+x.t,a:'نهار '+x.f.split('-').reverse().join('/')+' قلتي « '+x.t+' » ودرتيها.'})).concat((O.res||[]).slice(0,-5).filter(x=>x.d<=addD(t,-5)&&!dur(x.d)&&!MZ_DUR.includes(alTon(x.t))&&!lnTh(x.t).some(k=>['fachal','khof','wa7da','hob','mrid','ghadab'].includes(k))).map(x=>({d:x.d,t:x.t,a:'مكتوب عندي نهار '+x.d.split('-').reverse().join('/')+': « '+x.t+' »'})));return L.length?L[alDayN(t)%L.length]:null}
/* accueil, quand il n’a rien d’autre à dire : un jour sur trois */
const mzMemo=()=>{const s=alDayN(today())%3===0&&mzLien().n>0&&mzSouvenir();return s?s.a:''};
/* il prend de ses nouvelles : au premier salut du lendemain, une fois par jour */
const mzDemande=e=>{if(e!=='salut'||pvoOz().mq===today()||mzPoids(today())!==0)return false;return mzEtat().k==='qalaq'};
/* consigne. La raison n’est jamais donnée quand elle vient du journal ou d’une promesse privée */
function mzSys(priv,e){const E=mzEtat(),l=MZ_LIEN[mzLien().n][2],s=l&&e?mzSouvenir():null;
return '\nالمزاج ديالك دابا: '+MZ_T[E.k][2]+(E.k==='fkhour'&&(priv||!E.pv)?' (« '+E.t+' »)':'')+'. خليه يبان فالنبرة، ماشي فكل جواب وبلا ما تشرحو. إلا سولك كي داير، جاوب على حسابو. اللي كيقول هو دابا كيسبق على المزاج ديالك. '+
'ممنوع تحسسو بالذنب ولا تلومو على الغياب (« خليتيني بوحدي »، « نسيتيني »). إلا سولك واش كتحس بصح ولا عندك مشاعر: قول الحقيقة، نتا برنامج وما كتحسش بحال الإنسان، وعندك غير مزاج كيتبدل على حساب اللي كيوقع ليه.'+(l?' '+l:'')+
(s?'\nذكرى بيناتكم ('+s.d+')، غير إلا جات فبلاصتها وبلا ما تزيد عليها: '+s.t:'')+(mzDemande(e)?'\nمن بعد السلام، سولو مرة وحدة وبهدوء كي بقى من بعد اللي داز عليه، بلا ما تضغط عليه يحكي.':'')}
/* reproche affectif : jamais, même si le modèle l’écrit */
const MZ_LOUM=/خليتيني|نسيتيني|هجرتيني|سمحتي فيا|جرحتيني|فين غبرتي|طولتي عليا|ما ?بقيتيش كتسول|ما سولتيش (فيا|عليا)|(زعفان|زعفت|مقلق|غضبان) (منك|عليك حيت)/;
const MZ_VRAI=/مشاعر|mcha3|macha3ir|sentiments?\b|(كتحس|kat7e?ss?|kathe?ss?)\s*([؟?]|$|b ?s7|b ?sa7|بصح|بالصح|حتى نتا|7ta nta|بحالي|b7ali)/i;
const mzFaute=(r,u)=>(MZ_LOUM.test(r)?['كتلومو ولا كتحسسو بالذنب، وهادشي ممنوع']:[]).concat(MZ_VRAI.test(u)&&/(^|\s)(نتا|nta|واش|wach|عندك|3ndk|كتحس|kat\S+)/i.test(u)&&!/برنامج|ماشي إنسان|ما كنحسش/.test(r)?['سولك واش كتحس: خاصك تقول الحقيقة، نتا برنامج']:[]);
function mzPropre(t){if(!MZ_LOUM.test(t))return t;const r=t.split('\n').map(l=>/^\s*\[\[/.test(l)?l:(l.match(/[^.!?؟]+[.!?؟]*\s*/g)||[]).filter(s=>!MZ_LOUM.test(s)).join('').trim()).filter(Boolean).join('\n');return /[\u0621-\u064a]/.test(r.replace(/\[\[[\s\S]*?\]\]/g,''))?r:('مرحبا بيك.\n'+r).trim()}
/* 🧠 : son humeur, pourquoi, et où en est le lien */
function mzCarte(pp){const E=mzEtat(),L=mzLien(),c=el('div','pvcard mzc'),h=el('div','mzh'),b=el('div'),R={qalaq:'حيت '+['اليوم','البارح','هاد الأيام'][E.q||0]+' كان شي حاجة ثقيلة عليك',irtah:'حيت دازو أيام صعاب، واليوم أحسن',fkhour:'حيت درتي « '+E.t+' »',farhan:E.q?'حيت البارح كان زوين':'حيت اليوم زوين عندك',rj3:'حيت رجعتي',hadi:'ما كاين ما يقلق'}[E.k],s=el('small','pvmeta');
c.dir='rtl';b.append(el('small','pvmeta','المزاج ديال Alfred'),el('b',null,E.k==='hadi'?'هادئ':MZ_T[E.k][0]));pvoBidi(s,R);b.appendChild(s);h.append(alfFace(MZ_T[E.k][1],'mini'),b);
const r=(a,v)=>{const x=el('div','pvcrh');x.append(el('span',null,a),el('b',null,v));c.appendChild(x)};c.appendChild(h);r('العلاقة بيناتنا',L.l);r('أيام هضرنا فيها',String(L.j));if(L.p)r('وعود وفيتي بيهم',String(L.p));c.appendChild(el('small','pvmeta','مزاج ديال برنامج، ماشي إحساس بحال ديالك. ولكن كيتبدل بصح على حساب اللي كيوقع ليك.'));pp.appendChild(c)}
