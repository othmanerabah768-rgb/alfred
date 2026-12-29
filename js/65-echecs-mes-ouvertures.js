/* Échecs : « الافتتاحات ديالي », suite de la bibliothèque (js/64).
   1) Un petit répertoire (X.rp) : w = avec les blancs, e = noirs contre 1.e4, d = noirs contre 1.d4 et le reste. Le plan (cxrPlan) suit l’arbre :
      une seule réponse à moi par position, et les coups de l’adversaire du plus joué au plus rare. Une ligne nouvelle par jour dans « تدريب اليوم ».
   2) Continuer la partie contre Stockfish depuis la fin d’une variante (G.ouv : ne compte pas dans l’Elo).
   3) « فين خرجتي على الخط » : ses parties Chess.com (X.opg, 16 demi-coups) comparées au répertoire puis à l’arbre. */
const CXR3={w:['⚪ بالأبيض',1],e:['⚫ بالأسود ضد e4',-1],d:['⚫ بالأسود ضد d4 والباقي',-1]};
/* propositions : [nom, coups, coups préférés (systèmes : les mêmes coups contre presque tout), pourquoi] */
const CXRP={
w:[['Italian Game','e2e4 e7e5 g1f3 b8c6 f1c4','','ساهل يتفهم: القطع كيخرجو بالزربة وf7 تحت الضغط.'],
["Queen's Pawn Game: Accelerated London System",'d2d4 d7d5 c1f4','c1f4 e2e3 g1f3 c2c3 f1d3 b1d2 e1g1','لندن: تقريبا نفس الحركات ضد كلشي، أقل حاجة تتحفظ.'],
['Scotch Game','e2e4 e7e5 g1f3 b8c6 d2d4','','كيحل المركز بكري واللعب كيولي نشيط.'],
['Vienna Game','e2e4 e7e5 b1c3','','هجومي وفيه أفخاخ، والخصم غالبا ما حافظوش.'],
["Queen's Gambit",'d2d4 d7d5 c2c4','','كلاسيكي وقوي، ولكن فيه تفريعات كثر.']],
e:[['Caro-Kann Defense','e2e4 c7c6','','صلب، والفيل كيخرج. الخطة واضحة.'],
["King's Pawn Game",'e2e4 e7e5','','الرد الكلاسيكي: كيعلمك المركز والتطوير.'],
['French Defense','e2e4 e7e6','','صلب وكيضرب المركز بـ c5، ولكن الفيل c8 كيتعطل.'],
['Scandinavian Defense','e2e4 d7d5','','كتجبر الخصم يلعب اللعب ديالك من أول حركة.'],
['Sicilian Defense','e2e4 c7c5','','كيلعب للربح، ولكن فيه أكثر حاجة تتحفظ.']],
d:[['Slav Defense','d2d4 d7d5 c2c4 c7c6','d7d5 c7c6 g8f6','صلب وبحال كارو كان: نفس البنية ديال البيادق.'],
["Queen's Gambit Declined",'d2d4 d7d5 c2c4 e7e6','d7d5 e7e6 g8f6 f8e7 e8g8','كلاسيكي: المركز محمي والتبييت بكري.'],
["King's Indian Defense",'d2d4 g8f6 c2c4 g7g6 b1c3','g8f6 g7g6 f8g7 d7d6 e8g8','تقريبا نفس الحركات ديما، ومن بعد هجوم على الملك.'],
['Dutch Defense','d2d4 f7f5','','كيخرج الخصم من اللي حافظ، ولكن الملك كيتعرى شوية.']]};
const cxrD=()=>{const X=cxOp();return X.rp=X.rp||{}},cxrSlot=(me,U)=>me===1?'w':U[0]==='e2e4'?'e':'d';
const cxrUn=()=>Object.keys(CXR3).some(k=>cxrD()[k]);
/* lignes du répertoire, la plus probable d’abord : [{id,V,n,p}] ; R : position -> mon coup */
const CXRC={};
function cxrPlan(s){const r=cxrD()[s];if(!r)return {L:[],R:new Map()};const cl=s+'|'+r.p+'|'+(r.f||'');if(CXRC[cl])return CXRC[cl];
const me=CXR3[s][1],P=r.p.split(' '),f=r.f?r.f.split(' '):null,L=[],R=new Map(),K=new Map(),vu=new Set(),Q=[[P,1]],mien=k=>(k%2===0)===(me===1),T=CXBD.L;
while(Q.length&&L.length<40){Q.sort((a,b)=>b[1]-a[1]);const [U,p]=Q.shift();let V=cxbSuite(U,me,f,R),S=cxNew();
/* une fin de ligne calculée peut retomber sur une position déjà vue : on y garde la même réponse et la ligne s’arrête là */
for(let k=0;k<V.length;k++){if(mien(k)){const c=cxKey(S),d=K.get(c);if(d&&d!==V[k]){V=V.slice(0,k).concat(d);break}K.set(c,V[k])}S=cxMake(S,cxParse(S,V[k]))}
const cle=V.join(' ');if(vu.has(cle))continue;vu.add(cle);
let nom='';for(let k=1;k<=U.length;k++){const j=cxbVa(U.slice(0,k));if(j>=0&&T[j].nom)nom=T[j].nom}
L.push({id:cxbId(me,U),V,n:nom||r.n,p});
/* autres réponses de l’adversaire en chemin ; avant la fin de la partie commune, seulement sur la première ligne */
let i=0,q=p;const un=L.length===1;for(let k=0;k<V.length&&i>=0;k++){const x=T[i],c=x.ch.find(c=>c[0]===V[k]);if(mien(k)){if(!R.has(i))R.set(i,V[k])}
else if(k||s!=='e'){/* premier coup blanc : e4 a sa propre ouverture */const O=k?x.ch:x.ch.filter(o=>o[0]!=='e2e4'),w=1/(k?Math.max(1,x.n):O.reduce((a,o)=>a+o[2],0));
if(k>=U.length||un)O.forEach(o=>{const z=q*o[2]*w;if(o[0]!==V[k]&&z>=.01&&o[2]>=100&&k<14)Q.push([V.slice(0,k).concat(o[0]),z])});if(k>=U.length||un)q*=c?c[2]*w:0}
if(un&&k===U.length-1)L[0].p=q;i=c?c[1]:-1}}
return CXRC[cl]={L,R}}
/* ligne nouvelle du jour : dans l’ouverture la moins avancée */
const cxrFait=s=>{const X=cxOp();return cxrPlan(s).L.filter(l=>X.ln[l.id]).length};
function cxrNouvelle(){const X=cxOp(),A=Object.keys(CXR3).filter(k=>cxrD()[k]).map(k=>({k,n:cxrFait(k),l:cxrPlan(k).L.find(l=>!X.ln[l.id])})).filter(a=>a.l).sort((a,b)=>a.n-b.n);return A.length?A[0].l:null}
const cxrLigne=id=>{for(const s of Object.keys(CXR3)){const l=cxrPlan(s).L.find(l=>l.id===id);if(l)return l}return null};
function cxrMet(s,n,p,f){cxrD()[s]={n,p,f:f||''};const X=cxTr();if(X.day&&X.day.d===cxDay()&&!X.day.end&&!X.day.q.some(q=>q.startsWith('r:')))X.day.q.push('r:');pvSv()}
/* ---- écrans ---- */
function cxrCarte(w,re){const c=el('div','pvcard cxbl');w.appendChild(c);c.appendChild(el('div','chst','⭐ الافتتاحات ديالي'));
Object.keys(CXR3).forEach(s=>{const r=cxrD()[s];if(!r){cxbRow(c,CXR3[s][0],'ختار افتتاح','➕',()=>cxbGo({v:'rc',s},re));return}
const L=cxrPlan(s).L,k=cxbFam(r.n);cxbRow(c,CXR3[s][0],cxbAr(k)||r.n,cxI(cxrFait(s)+'/'+L.length),()=>cxbGo({v:'rp',s},re))});
cxbRow(c,'🔍 فين خرجتي على الخط','اللعبات ديالك من Chess.com','‹',()=>cxbGo({v:'dv'},re));
if(!cxrUn())c.appendChild(el('div','chml','ختار وحدة بالأبيض وجوج بالأسود: كل نهار خط جديد منهم كيدخل فـ « تدريب اليوم ». جميع التفريعات كيبقاو لتحت.'))}
function cxrChoix(w,re,v){w.append(el('h3','chh',CXR3[v.s][0]),el('div','chml','هادو مزيانين للتعلم. وإلا بغيتي واحد آخر: قلب عليه فاللائحة وورك على « ⭐ » فالصفحة ديالو.'));const c=el('div','pvcard cxbl');w.appendChild(c);
CXRP[v.s].forEach(([n,p,f,q])=>cxbRow(c,cxbAr(cxbFam(n))&&n.indexOf('London')<0?cxbAr(cxbFam(n)):n.indexOf('London')<0?n:'لندن','\u200F'+q,cxrD()[v.s]&&cxrD()[v.s].p===p?'✅':'',()=>{cxrMet(v.s,n,p,f);const S=cxbP();S.pop();if(S[S.length-1].v==='rp')S.pop();cxbGo({v:'rp',s:v.s},re)}))}
/* bouton « ⭐ » d’une page de la bibliothèque */
function cxrBouton(to,re,me,nom,U){if(!U.length||(me===1?false:U.length<2))return;const s=cxrSlot(me,U),r=cxrD()[s],p=U.join(' ');if(r&&r.p===p){to.appendChild(el('div','chml','⭐ هادا من الافتتاحات ديالك'));return}
const b=el('button','pvb g','⭐ ديرو ديالي '+CXR3[s][0].slice(2));b.type='button';const f=(CXRP[s].find(x=>x[1]===p)||[])[2],ok=()=>{cxrMet(s,nom,p,f);cxbGo({v:'rp',s},re)};
b.onclick=()=>r?ask('نبدلو '+(cxbAr(cxbFam(r.n))||r.n)+' بهادا؟ اللي تعلمتي كيبقى محفوظ.',ok,'آه، بدلو'):ok();to.appendChild(b)}
function cxrPage(w,re,v){const r=cxrD()[v.s];if(!r){cxbP().pop();cxbP().push({v:'rc',s:v.s});re();return}const X=cxOp(),L=cxrPlan(v.s).L,n=cxrFait(v.s),nx=L.find(l=>!X.ln[l.id]),c=el('div','pvcard'),en=el('div','cxben',r.n);en.dir='ltr';
c.append(el('div','cxoh',CXR3[v.s][0]));if(cxbAr(cxbFam(r.n)))c.appendChild(el('h3','chh',cxbAr(cxbFam(r.n))));c.append(en,el('div','chml','تعلمتي '+cxI(n+'/'+L.length)+' ديال الخطوط'));const id=cxbIdee(r.n);if(id)c.appendChild(el('div','chp','💡 \u200F'+id));
if(nx){const b=el('button','pvb cxgo','▶ الخط الجاي');b.onclick=()=>cxrVa(nx,re);c.appendChild(b)}else c.appendChild(el('div','chp','🎉 كملتي كاع الخطوط. المراجعة كترجع فوقتها.'));
const g=el('button','pvb g','🔄 بدل هاد الافتتاح');g.onclick=()=>cxbGo({v:'rc',s:v.s},re);c.appendChild(g);w.append(c,el('div','chml','مرتبين من اللي غادي يطيح ليك بزاف للقليل. عندك جواب واحد فكل موقف، باش ما تخلطش. النسبة = شحال كيوصلو ليها الناس فـ Lichess.'));
cxbListe(w,L,20,(to,l)=>{const t=X.ln[l.id];cxbRow(to,l.n,cxbTexte(l.V),t?t.iv>=4?'🏆':'✅':cxI(l.p>=.995?'100%':l.p<.01?'<1%':Math.round(l.p*100)+'%'),()=>cxrVa(l,re),true)})}
const cxrVa=(l,re)=>cxbGo({v:'l',p:l.id.replace(/^b-?1 /,'').split(' '),n:l.n,me:l.id[1]==='-'?-1:1,V:l.V},re);
/* ---- une ligne dans « تدريب اليوم » : id vide = nouvelle. fait(ok) au premier résultat, fin() à la fin ; faux = rien à montrer ---- */
async function cxrJour(host,ft,id,note,fait,fin){try{await cxbCharge()}catch(_){return false}const X=cxOp();let l=null;
if(id)l=cxrLigne(id)||(X.ln[id]?{id,V:X.ln[id].v||cxbSuite(id.replace(/^b-?1 /,'').split(' '),id[1]==='-'?-1:1),n:X.ln[id].n}:null);else l=cxrNouvelle();if(!l||!host.isConnected)return false;note(l.id);
const me=l.id[1]==='-'?-1:1,en=el('div','cxben',l.n),h=el('div');en.dir='ltr';host.innerHTML='';
const quiz=()=>{ft.innerHTML='';host.innerHTML='';host.append(en,h);h.innerHTML='';cxbJeu(h,l.id,l.V,l.n,fait,()=>{const c=el('div','pvcard'),t=X.ln[l.id],i=cxbIdee(l.n);if(i)c.appendChild(el('div','chp','💡 \u200F'+i));c.appendChild(el('div','chml',cxbQuand(t)));ft.innerHTML='';fin();ft.appendChild(c)})};
if(X.ln[l.id]){quiz();return true}
host.append(el('div','chst','⭐ خط جديد: '+cxCol(me)),en,h);const tx=el('div','chml');cxbPas(h,l.V,me,0,k=>{tx.textContent=k?cxbTexte(l.V.slice(0,k)):'ورك على ▶ وشوف الحركات وحدة بوحدة'}).dr();h.appendChild(tx);const i=cxbIdee(l.n);if(i)h.appendChild(el('div','chp','💡 \u200F'+i));
const b=el('button','pvb cxgo','🧠 دابا من راسي');b.onclick=quiz;ft.innerHTML='';ft.appendChild(b);return true}
/* ---- continuer contre Stockfish ---- */
function cxrJoue(U,me,nom,re){const D=PV.d,G=D.chess||{},mv=[];let s=cxNew();for(const u of U){const m=cxParse(s,u);if(!m)break;mv.push({f:m.f,t:m.t,p:m.p});s=cxMake(s,m)}
const ok=()=>{if(G.mv&&G.mv.length>=8&&!G.arch){const A=D.cxg=D.cxg||[];A.unshift({d:today(),mode:G.mode,lvl:G.lvl,elo:G.elo,an:G.an,me:G.me,mv:G.mv.slice(),res:'abd'});A.length=Math.min(A.length,12)}
const e=CXLV[G.lvl]||Math.max(500,Math.round(cxTr().gr/50)*50);D.chess={mode:'ai',lvl:G.lvl||0,me,mv,st:G.st||{w:0,l:0,d:0},th:G.th||'vert',elo:e,ouv:nom||'افتتاح'};pvSv();PV.cxs='play';PV.cxm=null;re()};
G.mv&&G.mv.length&&!G.arch?ask('عندك لعبة ما كملاتش. نخليوها ونبداو من هاد الافتتاح؟',ok,'آه، بدا'):ok()}
function cxrStock(to,U,me,nom,re){let s=cxNew();for(const u of U){const m=cxParse(s,u);if(!m)return;s=cxMake(s,m)}if(!cxLegal(s).length)return;const b=el('button','pvb g','♟ كمل اللعبة ضد Stockfish');b.type='button';b.onclick=()=>cxrJoue(U,me,nom,re);to.appendChild(b)}
/* ---- où il est sorti de la ligne ---- */
/* U : coups de la partie ; renvoie {k,i,u,ok} : rp = pas le coup de mon répertoire, bad = coup connu mais faible, out = coup inconnu, adv = l’adversaire est sorti, fin = tout est connu */
function cxrSortie(U,me){const s=cxrSlot(me,U),P=cxrD()[s]?cxrPlan(s):null,R=P&&P.R,T=CXBD.L;let i=0,n=0;
for(let k=0;k<U.length;k++){const x=T[i],c=x.ch.find(c=>c[0]===U[k]);if((k%2===0)===(me===1)){n++;const r=R&&n>1?R.get(i):null,f=P?(cxrD()[s].f||'').split(' '):null;
if(r&&r!==U[k])return {k:'rp',i:k,u:U[k],ok:r,d:c?cxbPerte(i,c[1]):null};
const d=c?cxbPerte(i,c[1]):0;if(!c||d>=5)return {k:c?'bad':'out',i:k,u:U[k],ok:cxbCoup(i,me,f)||x.bm,d:c?d:null}}
else if(!c)return {k:'adv',i:k,u:U[k],ok:''};i=c[1]}return {k:'fin',i:U.length}}
const cxrSan=(U,u)=>{let s=cxNew();for(const x of U)s=cxMake(s,cxParse(s,x));const m=u&&cxParse(s,u);return m?cxI(cxSan(s,m)):''};
function cxrTxt(z,U){const n=(z.i>>1)+1,A=U.slice(0,z.i),a=cxrSan(A,z.u),b=cxrSan(A,z.ok);
return z.k==='fin'?'✅ بقيتي على المعروف حتى للحركة '+Math.ceil(U.length/2)+'.':z.k==='adv'?'الخصم هو اللي خرج الأول، فالحركة '+n+': '+a+'.':'الحركة '+n+': لعبتي '+a+'، '+(z.k==='rp'?'والافتتاح ديالك كيقول ':z.k==='bad'?'والأحسن هي ':'والمعروفة هي ')+b+(z.k!=='bad'&&z.d!=null&&z.d<3?'. حتى حركتك مزيانة، ولكن ماشي ديال الخط':'')+'.'}
const cxrVoir=(z,U,me,re)=>cxbGo({v:'x',p:U.slice(0,z.k==='fin'?U.length:z.i),r:z.k==='fin'?[]:U.slice(z.i),me,note:cxrTxt(z,U)},re);
function cxrDev(w,re){const X=cxOp(),G=X.opg.filter(g=>g.u);w.append(el('h3','chh','🔍 فين خرجتي على الخط'));
if(!G.length){const b=el('button','pvb cxgo','♟ جيب اللعبات');b.onclick=()=>{PV.cxm=null;PV.cxv=null;PV.cxb=null;PV.cxs='rev';re()};w.append(el('div','chp','جيب اللعبات ديالك من Chess.com، ومن بعد نوريك فكل وحدة أول حركة خرجتي فيها على المعروف.'),b);return}
const M=new Map(),N={adv:0,fin:0};G.forEach(g=>{const U=g.u.split(' '),z=cxrSortie(U,g.me);if(z.k==='adv'||z.k==='fin'){N[z.k]++;return}const A=U.slice(0,z.i),j=cxbVa(A),k=g.me+'|'+j+'|'+z.u,a=M.get(k)||{z,U,me:g.me,n:0,s:0,e:0,nom:''};a.n++;a.s+=g.r==='win'?1:g.r==='draw'?.5:0;a.e=Math.max(a.e,g.e||0);
if(!a.nom)for(let q=A.length;q>=0&&!a.nom;q--){const y=cxbVa(U.slice(0,q));if(y>0)a.nom=CXBD.L[y].nom}M.set(k,a)});
const L=[...M.values()].sort((a,b)=>b.n-a.n||b.e-a.e);w.appendChild(el('div','chml','فآخر '+cxNb(G.length)+(N.fin||N.adv?'. فـ '+cxNb(N.fin+N.adv)+' بقيتي على المعروف ولا الخصم خرج قبل منك.':'.')+' كنشوف غير أول 8 حركات.'));
if(!L.length){w.appendChild(el('div','chp','🎉 ما خرجتي على الخط فحتى لعبة.'));return}
cxbListe(w,L,15,(to,a)=>{const b=cxbRow(to,(a.me===1?'⚪ ':'⚫ ')+(a.nom?cxI(a.nom):'البداية'),'\u200F'+cxrTxt(a.z,a.U),a.n>1?cxI('×'+a.n):'',()=>cxrVoir(a.z,a.U,a.me,re));b.querySelector('small').dir='rtl';const p=Math.round(a.s/a.n*100),g=a.z.d!=null?cxbTag(a.z.d):null;b.firstChild.appendChild(el('u',g?g[1]:'o',(g?g[0]+' · ':'')+'ربحتي '+cxI(p+'%')))})}
/* la même chose en haut de l’analyse d’une partie */
cxReview=(old=>function(box,g,back){old.apply(this,arguments);const w=box.lastElementChild;if(!w||!g.mv||g.mv.length<4||g.mode!=='ai'||g.ouv)return;
cxbCharge().then(()=>{if(!w.isConnected||!PV.d)return;const U=g.mv.slice(0,16).map(cxU),z=cxrSortie(U,g.me),c=el('div','pvcard cxt');c.dir='rtl';c.append(el('div','chst','📖 الافتتاح'),el('div','chp','\u200F'+cxrTxt(z,U)));
const b=el('button','pvb g','🗺 شوفها فالرقعة');b.type='button';b.onclick=()=>{PV.cxs='ouv';PV.cxv=null;PV.cxb=[{v:'h'}];cxrVoir(z,U,g.me,()=>PV.rr())};c.appendChild(b);const s=w.querySelector('.chacc');if(s)s.parentNode.after(c);else w.appendChild(c)},()=>{})})(cxReview);
