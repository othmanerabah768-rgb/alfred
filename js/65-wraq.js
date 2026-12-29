/* Coffre, الوراق : date de fin des papiers (PV.d.wr : {id,n,f,no,m}, f = AAAA-MM-JJ). L’accueil montre ceux qui finissent dans WR_J jours ou moins, et ceux déjà finis.
   Aucune notification. Comme les comptes et les numéros, rien ne part vers une IA. */
const WR_J=30,WR_NOMS=['البطاقة الوطنية','الباسبور','التأمين','رخصة السياقة'];
const wrDe=id=>((PV.d&&PV.d.wr)||[]).find(x=>x.id===id),wrN=f=>Math.round((new Date(f)-new Date(today()))/864e5);
const wrL=()=>((PV.d&&PV.d.wr)||[]).slice().sort((a,b)=>a.f<b.f?-1:a.f>b.f?1:0),wrProche=()=>wrL().filter(x=>wrN(x.f)<=WR_J);
const wrDate=f=>+f.slice(8)+' '+pvMn[+f.slice(5,7)-1]+' '+f.slice(0,4);
const wrJours=n=>alNb(n,'يوم واحد','يومين','أيام','يوم');
const wrDit=f=>{const n=wrN(f),d=wrDate(f);return n===0?'كتسالي اليوم · '+d:n===1?'كتسالي غدا · '+d:n>60?'صالحة حتى '+d:n>1?'باقي '+wrJours(n)+' · '+d:n>=-60?'سالات هادي '+wrJours(-n)+' · '+d:'سالات نهار '+d};
const wrLigne=(x,re)=>alLigne('🪪',x.n,wrDit(x.f),{s:'c',sc:wrN(x.f)<0?'pvc_out':null,fn:()=>wrVoir(x.id,re)});
function wrBloc(bd,L,re){const b=el('div','alli wrl');b.dataset.s='c';L.forEach(x=>b.appendChild(wrLigne(x,re)));bd.appendChild(b)}
/* accueil : rien du tout tant qu’aucun papier n’est proche */
function wrHome(bd,re){const L=wrProche();if(!L.length)return;alTitre(bd,'وراق خاصهم يتجددو').dataset.s='c';wrBloc(bd,L,re)}
function wrPage(bd,re){cfB(bd,'➕ زيد ورقة',()=>wrForme(null,re));const L=wrL();if(L.length)wrBloc(bd,L,re);else bd.appendChild(alVide('🪪','مازال ما كاينة حتى ورقة.'));
cfP(bd,'ملي كيبقى شهر ولا قل، الورقة كتبان ليك فالصفحة الأولى حتى تجددها. بلا إشعارات، وما كيمشي والو لـ IA.')}
function wrVoir(id,re){const x=wrDe(id);if(!x)return;pvPanel('🪪 الورقة',(p,close)=>{const t=el('p','cfu cft',x.n);t.dir='auto';p.appendChild(t);cfP(p,wrDit(x.f));
if(x.no){p.appendChild(el('label','pvl','ملاحظة')).dir='rtl';const n=el('p','pvp cfu',x.no);n.dir='auto';n.style.whiteSpace='pre-wrap';p.appendChild(n)}
const fin=()=>{close();re()};
cfB(p,'🔄 جددتها',()=>pvSheet('التاريخ الجديد',q=>{const i=pvIn(q,'فوقاش كتسالي الورقة الجديدة؟','','','date');return ()=>i.value},v=>{if(!wrBon(v)||wrN(v)<=0){info('خاص تاريخ من بعد اليوم.');return false}const y=wrDe(id);if(y){y.f=v;y.m=Date.now();pvSv();toast('تجددات ✅')}fin()}));
cfB(p,'✏️ بدل',()=>wrForme(id,fin),'g');cfB(p,'🗑 مسح',()=>pvAsk('نمسح هاد الورقة؟',()=>{PV.d.wr=PV.d.wr.filter(y=>y.id!==id);pvSv();fin()}),'r')})}
const wrBon=f=>/^20\d\d-\d\d-\d\d$/.test(f);
function wrForme(id,re){const x=id?wrDe(id):null;if(id&&!x)return;pvSheet(x?'بدل الورقة':'ورقة جديدة',p=>{const n=pvIn(p,'السمية',x&&x.n,'مثلا: الباسبور');n.dir='auto';n.autocomplete='off';
if(!x){const c=el('div','pvch');WR_NOMS.forEach(t=>{const b=el('button',null,t);b.type='button';b.onclick=()=>{n.value=t};c.appendChild(b)});p.appendChild(c)}
const f=pvIn(p,'فوقاش كتسالي؟',x&&x.f,'','date'),no=pvIn(p,'ملاحظة (إلا بغيتي)',x&&x.no,'','area');no.rows=2;no.dir='auto';return ()=>({n:n.value.trim(),f:f.value,no:no.value.trim()})},
v=>{if(!v.n||!wrBon(v.f)){info('خاص السمية وتاريخ صحيح.');return false}v.m=Date.now();const y=id&&wrDe(id);if(y)Object.assign(y,v);else(PV.d.wr=PV.d.wr||[]).push(Object.assign({id:pvId()},v));pvSv();toast('تخبات 🔐');re()})}
