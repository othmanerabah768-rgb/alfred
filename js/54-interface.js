/* Interface (v3) : ce que toutes les sections partagent. Noms affichés, lignes qui glissent, pavé des montants, recherche, « كمل منين وقفتي ». */
/* ---- catégories : la valeur enregistrée reste celle d’avant (sauvegardes, IA), seul l’affichage est en darija ---- */
const PV_CN={'🛒 Alimentation':'🛒 الماكلة','🚌 Transport':'🚌 النقل','🏠 Logement':'🏠 السكن','🧾 Factures':'🧾 الفواتر','💊 Santé':'💊 الصحة','👕 Vêtements':'👕 الحوايج','📚 Études':'📚 القراية','🎉 Loisirs':'🎉 التسلية','💼 Autre':'💼 أخرى','💼 Salaire':'💼 الخلصة','🎁 Prime':'🎁 بريم','💸 Autre entrée':'💸 مدخول آخر'};
const pvCn=c=>PV_CN[c]||c||'',pvCnT=c=>pvCn(c).replace(/^\p{Extended_Pictographic}\uFE0F?\s*/u,''),pvCnI=c=>(pvCn(c).match(/^\p{Extended_Pictographic}/u)||['💼'])[0];
/* une date comme on la dit : اليوم، غدا، الأحد 27 دجنبر */
const alJour=d=>{const x=alDm(d);if(!x.includes('/'))return x;const t=today(),n=Math.round((new Date(d)-new Date(t))/864e5),y=d.slice(0,4)===t.slice(0,4)?'':' '+d.slice(0,4);return (Math.abs(n)<8?new Date(d).toLocaleDateString('ar-MA',{weekday:'long',timeZone:'UTC'})+' ':'')+(+d.slice(8))+' '+pvMn[+d.slice(5,7)-1]+y};
/* ---- titres et lignes ---- */
function alTitre(bd,t,act,fn){const h=el('h2','alh');h.append(el('span',null,t));if(act){const a=el(fn?'button':'small',null,act);if(fn)a.onclick=fn;h.append(a)}bd.appendChild(h);return h}
const AL_CHV='<svg class="chv" viewBox="0 0 24 24" aria-hidden="true"><path d="m15 5-7 7 7 7"/></svg>';
/* « Loyer · 2 100 درهم » : le point du milieu garde le sens de lecture de droite à gauche */
/* une ligne : icône, titre, détail, puis ce qu’il y a au bout (texte, chiffre ou flèche) */
const alRl=s=>String(s).replace(/ · /g,' \u200f· \u200f');
function alLigne(ic,t,s,o){o=o||{};const b=el(o.fn?'button':'div','allg'),x=el('span','allt'),n=el('b',null,alRl(t));x.append(n);if(s)x.append(el('small',o.sc||null,alRl(s)));if(o.s)b.dataset.s=o.s;b.append(el('span','almd',ic),x);if(o.fin)b.append(o.fin);if(o.fn){b.type='button';b.onclick=o.fn;if(!o.fin||o.chv)b.insertAdjacentHTML('beforeend',AL_CHV)}return b}
/* ---- glisser une ligne : vers la gauche = سالات, vers la droite = غدا. Le défilement vertical reste au navigateur (touch-action) ---- */
function alGlisse(c,gauche,droite){let x0=null,y0=0,dx=0,vu=0;const f=c.previousSibling;
c.addEventListener('pointerdown',e=>{if(e.button||e.target.closest('.pvi'))return;x0=e.clientX;y0=e.clientY;dx=0;vu=0});
c.addEventListener('pointermove',e=>{if(x0==null)return;dx=e.clientX-x0;if(!vu){if(Math.abs(dx)<8||Math.abs(dx)<Math.abs(e.clientY-y0))return;vu=1;f.classList.add('vu');c.style.transition='none';try{c.setPointerCapture(e.pointerId)}catch(_){}}c.style.transform='translateX('+dx+'px)';f.classList.toggle('g',dx>0)});
const fin=e=>{if(x0==null)return;x0=null;if(!vu)return;c.style.transition='transform .2s';if(e.type==='pointerup'&&Math.abs(dx)>90){c.style.transform='translateX('+(dx>0?110:-110)+'%)';const go=dx>0?droite:gauche;setTimeout(go,180)}else{c.style.transform='';setTimeout(()=>f.classList.remove('vu'),200)}setTimeout(()=>vu=0,60)};
c.addEventListener('pointerup',fin);c.addEventListener('pointercancel',fin);c.addEventListener('click',e=>{if(vu){e.stopPropagation();e.preventDefault()}},true)}
/* ---- rappels : la même ligne sur l’accueil et dans la section ---- */
function remFini(r,re){r.done=1;pvSv();re();toast('سالات ✅',()=>{r.done=0;pvSv();PV.rr()});alReagit(...(alRems().length?['fier','وحدة سالات. هكا كيتدار الشغل.']:['fete','كلشي سالا. برافو عليك.']))}
function remDemain(r,re){const d=r.d;r.d=addD(today(),1);pvSv();re();toast('تأجلات لغدا',()=>{r.d=d;pvSv();PV.rr()});alReagit('clin','أجلتها لغدا. ما غاديش ننسى.')}
function remLigne(r,re){const w=el('div','alro'),f=el('div','alfd'),c=el('div','alrem'),k=el('button','pvi',r.done?'✅':'⭕'),n=el('span','allt'),t=el('b',null,r.n),late=!r.done&&r.d<today();n.append(t,el('small',late?'pvc_out':null,alJour(r.d)+(r.h?' · '+r.h:'')+(late?' · فات الوقت':'')+(r.no?' · '+r.no:'')));
f.setAttribute('aria-hidden','true');f.append(el('span',null,'✅ سالات'),el('span',null,'⏭ غدا'));k.setAttribute('aria-label',(r.done?'رجع: ':'سالات: ')+r.n);k.onclick=()=>{if(r.done){r.done=0;pvSv();re()}else remFini(r,re)};
c.append(k,n);c.onclick=e=>{if(!e.target.closest('.pvi'))pvRemForm(r,re)};if(r.done){w.classList.add('fait');w.append(c)}else{w.append(f,c);alGlisse(c,()=>remFini(r,re),()=>remDemain(r,re))}return w}
/* ---- pavé des montants : le champ garde la valeur, le clavier du téléphone ne s’ouvre pas ---- */
function alPave(p,i){const g=el('div','alkp');g.dir='ltr';['1','2','3','4','5','6','7','8','9',',','0','⌫'].forEach(k=>{const b=el('button',null,k);b.type='button';if(k==='⌫')b.setAttribute('aria-label','مسح رقم');b.onclick=()=>{let v=i.value.replace('.',',');if(k==='⌫')v=v.slice(0,-1);else if(k===',')v=v.includes(',')?v:(v||'0')+',';else if(/,\d\d$/.test(v)||v.replace(/\D/g,'').length>8)return;else v=v==='0'?k:v+k;i.value=v;i.dispatchEvent(new Event('input'))};g.appendChild(b)});p.appendChild(g)}
/* ---- les sections, rangées par usage ---- */
const alNb=(n,un,deux,des,plus)=>n===1?un:n===2?deux:n+' '+(n<11?des:plus);
const AL_GR=[['حياتي',[
['r','🔔','التذكيرات',()=>{const R=alRems();return R.length?R[0].n+' · '+alJour(R[0].d)+(R[0].h?' · '+R[0].h:''):'ما كاين والو'},'rappel تذكير'],
['m','💰','الفلوس',D=>D.hm?'الرصيد مخبي':'الرصيد '+pvMoney(alMoney().bal),'argent budget مصروف ديون أهداف'],
['j','📓','اليوميات',D=>{const n=(D.jr||[]).length;return n?alNb(n,'صفحة وحدة','جوج صفحات','صفحات','صفحة'):'سطر واحد فالنهار كافي'},'journal مذكرات'],
['c','🔐','الخزنة',()=>'وراق، PDF، تصاور، حسابات، أرقام','coffre وثائق كلمة السر وراق بطاقة باسبور تأمين carte passeport assurance']]],
['ديني وعلمي',[
['q','📖','القرآن الكريم',D=>D.qr&&D.qr.p?'كمل من الصفحة '+qn(D.qr.p):'قراية، تفسير، أذكار، أحاديث','coran قرآن أذكار تسبيح حديث'],
['ac','🎓','الأكاديمية',D=>{const n=Object.keys((D.ac||{}).isor||{}).length;return n?'قريتي '+n+' من 341 درس':'دروس QHSE، لعبة، حاسبات'},'academie formation تعلم']]],
['الخدمة',[
['cd','💼','طلبات الخدمة',D=>{const L=(D.cand||[]).length,n=cdDue(today()).length;return n?'📨 '+alNb(n,'طلب واحد خاصو تفكير','جوج طلبات خاصهم تفكير','طلبات خاصهم تفكير','طلب خاصو تفكير'):L?alNb(L,'طلب واحد','جوج طلبات','طلبات','طلب'):'مايل مع CV، ومقابلة تجريبية'},'candidature cv entretien خدمة']]],
['وقت الراحة',[
['g','🎮','E-Sports',D=>{const n=pvgVus().length;return n?alNb(n,'لعبة وحدة','جوج لعبات','لعبات','لعبة')+' · دليل ونصائح':'نصائح وبيلدات'},'jeux games لعب ألعاب الألعاب esports e-sports سبورتس lol wild rift دليل نصائح']]],
['الألعاب',[
['x','♟','الشطرنج',()=>alElo()||'تدريب، لعب، دروس','echecs chess']]],
['Alfred',[
['qs','🐾','القصر',()=>{const n=drVus().length;return n?alNb(n,'حيوان واحد','جوج حيوانات','حيوانات','حيوان')+'، السميات والحركات':'كلهم مخبيين'},'animaux qasr حيوانات قط كلب بومة صقر عود سنجاب'],
['mem','🧠','شنو كيعقل عليك',D=>{const n=((D.oz||{}).mem||[]).length;return n?alNb(n,'معلومة وحدة','جوج معلومات','معلومات','معلومة'):'مازال ما كيعرف عليك والو'},'memoire ذاكرة'],
['s','⚙️','الإعدادات',()=>'الكود، النسخة، الذكاء','reglages parametres إعدادات']]]];
/* ---- « الألعاب » (les jeux d’Alfred) dans الأقسام : les jeux par genre, en petites cases, au lieu d’une ligne chacun. Un jeu nouveau s’ajoute à AL_JX, ou donne son genre en sixième place de sa ligne d’AL_GR ('k' | 't' | 'm' | 'h'). Ce qui n’a pas de genre (رحلة, سجل…) reste une ligne ---- */
const AL_JX=[['k','الكارطة',['rn','rm','un','so','yg']],['t','الطابلة',['x','da','pc','mp']],['m','المخ',['sd','km']],['h','الحركة والمغامرة',['wh','nq','bl','hy','zl']]];
const alGenre=a=>a[5]||(AL_JX.find(g=>g[2].includes(a[0]))||[])[0];
function alJeux(g,L,D){AL_JX.forEach(([k,t,O])=>{const M=L.filter(a=>alGenre(a)===k),i=a=>(O.indexOf(a[0])+99)%99;if(!M.length)return;g.append(el('h3','aljt',t));const b=el('div','aljx');M.sort((x,y)=>i(x)-i(y)).forEach(a=>{const c=el('button','altile aljc'),att=/تسناك/.test(a[3](D));c.type='button';c.dataset.s=a[0];c.append(el('span','almd',a[1]),el('b',null,a[2]));if(att){c.classList.add('att');c.append(el('small',null,'كيتسناك'))}c.onclick=()=>PV.go(a[0]);b.append(c)});g.append(b)})}
/* ---- كمل منين وقفتي : des cartes à faire défiler. Les propositions du jour (ورد, relance, درس) passent d’abord, puis ce qui est resté ouvert ---- */
function alSuite(bd,re){const D=PV.d,w=el('div','alsuite'),h=alTitre(bd,'كمل منين وقفتي');bd.appendChild(w);qrHome(w);adHome(w);cdHome(w,re);apHome(w);
const a=s=>!!w.querySelector('[data-s='+s+']'),C=(ic,t,s,k,pc,fn)=>{const b=el('button','alsu'),x=el('span','alpg'),i=el('i');b.type='button';b.dataset.s=k;const n=el('b',null,t),m=el('small',null,s);n.dir=m.dir='auto';b.append(el('span','almd',ic),n,m);if(pc!=null){i.style.width=Math.max(3,Math.min(100,pc))+'%';x.append(i);b.append(x)}b.onclick=fn||(()=>PV.go(k));w.appendChild(b)};
const q=D.qr||{},n=Object.keys((D.ac||{}).isor||{}).length,g=pvgVus().find(x=>pvgSt(x)==='cur'),e=alElo(),L=(D.cand||[]).filter(x=>x.st==='int');
if(L.length&&!a('cd'))C('🎤',cdNm(L[0]),'وجد راسك للمقابلة','cd');
if(q.p&&!a('q'))C('📖','القرآن الكريم','الصفحة '+qn(q.p)+' من ٦٠٤','q',q.p/6.04);
if(n&&!a('ac'))C('🎓','الأكاديمية',n+' من 341 درس','ac',n/3.41);
if(g)C('🎮',g.n,'كتلعبها دابا','g',null,()=>{PV.go('g');PV.gv={k:g.k};PV.rr()});
if(e||(D.cxt||{}).pr)C('♟','الشطرنج',e||'كمل التدريب','x');
if(!w.children.length){w.remove();h.remove()}}
/* ---- la barre de l’accueil : cherche partout, enregistre « صرفت 50 », ou passe la phrase à Alfred ---- */
function alCherche(re){const W=el('div','pvs'),p=el('div','pvsp alch'),lb=el('label','alchi'),i=el('input'),L=el('div','alli'),fin=()=>W.remove();lb.append(el('span',null,'🔎'),i);i.type='search';i.autocomplete='off';i.enterKeyHint='go';i.dir='auto';i.placeholder='مثلا: القرآن، صرفت 50 قهوة';i.setAttribute('aria-label','قلب ولا قول لـ Alfred');p.append(lb,L);W.appendChild(p);W.onclick=e=>{if(e.target===W)fin()};
const S=hlSrc().filter(x=>x.i!=='💬'),GO={jr:'j',rem:'r',cand:'cd',money:'m',games:'g',ta:'ta'},IC={'📌':'ta','🤝':'m','🎯':'m','❤️':'m','➕':'m','➖':'m','🔔':'r','📓':'j','💼':'cd','🎮':'g','🧠':'mem','📅':'mem'};let un=null;
const parle=t=>{fin();pvoChat(t,1)},note=o=>{fin();const D=PV.d,x={id:pvId(),t:o.t,a:o.a,c:o.c,n:o.n,d:o.d};D.tx=D.tx||[];D.tx.push(x);pvSv();re();toast('تسجلات: '+pvMoney(o.a),()=>{D.tx=D.tx.filter(y=>y!==x);pvSv();PV.rr()});alReagit(o.t==='in'?'fete':'fier',o.t==='in'?'مبروك! نخليوها ترتاح شوية قبل ما تخرج؟':'تسجلات. الحساب مضبوط، والباقي قرارك.')};
const dr=()=>{const t=i.value.trim(),n=hlN(t),o=t?hlTx(t):null;L.innerHTML='';un=null;const add=b=>{L.appendChild(b)};
if(o){un=()=>note(o);add(alLigne(o.t==='in'?'➕':'➖',(o.t==='in'?'سجل مدخول: ':'سجل مصروف: ')+pvMoney(o.a),pvCnT(o.c)+(o.n?' · '+o.n:'')+' · '+alJour(o.d),{s:'m',fn:un}))}
const SE=AL_GR.flatMap(g=>g[1]).filter(a=>!t||hlN(a[2]+' '+a[4]).includes(n));SE.slice(0,t?3:5).forEach(a=>add(alLigne(a[1],a[2],a[3](PV.d),{s:a[0],fn:()=>{fin();PV.go(a[0])}})));
if(t&&n.length>1)S.filter(x=>hlN(x.t).includes(n)).sort((a,b)=>a.d<b.d?1:-1).slice(0,6).forEach(x=>add(alLigne(x.i,x.t.replace(/[ \n\t]+/g,' ').slice(0,90),x.k+(x.d?' · '+alJour(x.d):''),{s:IC[x.i]||'al',fn:()=>{fin();if(/[🤝🎯❤]/u.test(x.i))PV.sub=x.i==='🤝'?'dt':'ep';PV.go(GO[x.go]||IC[x.i]||'h');const g=x.go==='games'&&pvgGame(pvgKey(x.t));if(g){PV.gv={k:g.k};PV.rr()}}})));
if(t)add(alLigne('💬','قولها لـ Alfred',t,{s:'al',fn:()=>parle(t)}));else add(alLigne('💬','هضر مع Alfred','سؤال، نصيحة، ولا غير هضرة',{s:'al',fn:()=>{fin();pvoChat()}}))};
i.oninput=dr;i.onkeydown=e=>{if(e.key!=='Enter')return;const t=i.value.trim();if(!t)return;e.preventDefault();un?un():parle(t)};dr();$('#pv').appendChild(W);i.focus()}
