/* Échecs : entraîneur d’ouvertures.
   1) Un petit répertoire cohérent (CXOL) à apprendre ligne par ligne : on regarde, puis on rejoue de tête ; révisions espacées (X.ln).
      La prochaine ligne proposée est celle qui ressemble le plus aux parties Chess.com du joueur.
   2) Ses ouvertures (X.opg : 8 premiers coups des parties Chess.com) : résultats par ouverture, puis Stockfish cherche les coups qui perdent
      du terrain ; ils rejoignent « الأغلاط ديالي » (X.my, champ op = nom de l’ouverture). */
/* [id, couleur, nom, coups, idée] — chaque ligne finit par un coup du joueur */
const CXOL=[
['it',1,'الإيطالي','e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d3 d6 O-O O-O Re1 a6 Bb3','الفيل كيشوف f7. دير c3 و d3، بيّت، ومن بعد وجد d4 ملي يكون كلشي محمي.'],
['tk',1,'الإيطالي ضد جوج أحصنة','e4 e5 Nf3 Nc6 Bc4 Nf6 d3 Be7 O-O O-O Re1 d6 c3','d3 كتحمي e4 بهدوء. ما تزربش: كمل التطوير ومن بعد لعب فالمركز.'],
['ph',1,'ضد فيليدور','e4 e5 Nf3 d6 d4 exd4 Nxd4 Nf6 Nc3 Be7 Be2 O-O O-O','الخصم لعب d6 وسد على الفيل ديالو: خود المركز بـ d4.'],
['pe',1,'ضد بيتروف','e4 e5 Nf3 Nf6 Nxe5 d6 Nf3 Nxe4 d4 d5 Bd3 Be7 O-O','من بعد Nxe5 رجع الحصان لـ f3. بيّت بكري وهاجم الحصان لي فـ e4.'],
['si',1,'ضد الصقلي (c3)','e4 c5 c3 d5 exd5 Qxd5 d4 Nf6 Nf3 e6 Be2 Nc6 O-O','c3 كتوجد d4. هكا كتهرب من النظريات الطويلة ديال الصقلي.'],
['s2',1,'ضد الصقلي (c3 و Nf6)','e4 c5 c3 Nf6 e5 Nd5 d4 cxd4 Nf3 Nc6 cxd4 d6 Bc4','e5 كتطرد الحصان، ومن بعد الفيل كيهاجمو فـ d5.'],
['fr',1,'ضد الفرنسي','e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Qb6 a3','سد المركز بـ e5 وحمي d4 بـ c3. البلاصة ديالك فجهة الملك.'],
['ca',1,'ضد كارو كان','e4 c6 d4 d5 e5 Bf5 Nf3 e6 Be2 c5 Be3','خود المساحة بـ e5، طور بهدوء، وحمي d4.'],
['sd',1,'ضد الاسكندنافي','e4 d5 exd5 Qxd5 Nc3 Qa5 d4 Nf6 Nf3 c6 Bc4 Bf5 O-O','الملكة ديالو خرجات بكري: ربح الوقت بـ Nc3 وطور بالزربة.'],
['pi',1,'ضد بيرك','e4 d6 d4 Nf6 Nc3 g6 Nf3 Bg7 Be2 O-O O-O','خود المركز كامل، طور، وبيّت. ما تحتاجش تهاجم بالزربة.'],
['lo',1,'لندن (d4)','d4 d5 Bf4 Nf6 e3 c5 c3 Nc6 Nd2 e6 Ngf3 Bd6 Bg3','نفس البنية ديما: d4 و e3 و c3، والفيل برا قبل e3.'],
['qg',1,'غامبي الملكة (d4)','d4 d5 c4 e6 Nc3 Nf6 Bg5 Be7 e3 O-O Nf3','c4 كتضغط على d5. الفيل كيخرج لـ g5 قبل e3.'],
['bi',-1,'ضد الإيطالي','e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d3 d6 O-O O-O','طور بحالو بحالك: حصان، فيل، d6، وبيّت.'],
['bf',-1,'ضد Ng5 (هجوم على f7)','e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Na5 Bb5+ c6 dxc6 bxc6','d5 ضرورية. من بعد exd5 لعب Na5، ماشي Nxd5: كتخسر بيدق ولكن كتربح الوقت.'],
['bs',-1,'ضد الإسباني','e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 d6 c3 O-O','a6 و b5 كيبعدو الفيل، ومن بعد حمي e5 بـ d6 وبيّت.'],
['bc',-1,'ضد الاسكتلندي','e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Nf6 Nxc6 bxc6 Bd3 d5 exd5 cxd5','خود فـ d4 وهاجم e4 بـ Nf6. من بعد d5 كتحل ليك اللعب.'],
['bh',-1,'ضد مات الراعي','e4 e5 Qh5 Nc6 Bc4 g6 Qf3 Nf6 Ne2 Bg7','حمي e5 الأول، من بعد g6 كتطرد الملكة، و Nf6 كتسد على f7.'],
['bk',-1,'ضد غامبي الملك','e4 e5 f4 exf4 Nf3 d5 exd5 Nf6','خود البيدق، ومن بعد d5 باش تحل المركز وتطور بالزربة.'],
['bq',-1,'ضد غامبي الملكة','d4 d5 c4 e6 Nc3 Nf6 Bg5 Be7 e3 O-O Nf3 h6 Bh4 b6','حمي d5 بـ e6، بيّت، ومن بعد خرج الفيل من b7.'],
['bl',-1,'ضد لندن','d4 d5 Bf4 Nf6 e3 c5 c3 Nc6 Nd2 e6 Ngf3 Bd6 Bg3 O-O','c5 كتضرب المركز بكري. حط الفيل فـ d6 قدام الفيل ديالو.'],
['be',-1,'ضد c4','c4 e5 Nc3 Nf6 Nf3 Nc6 g3 d5 cxd5 Nxd5','لعب e5 وخود المركز، من بعد d5.']
].map(l=>({id:l[0],me:l[1],n:l[2],i:l[4],mv:cxPgn(l[3]).map(cxU)}));
const cxOp=()=>{const X=cxTr();X.ln=X.ln||{};X.opg=X.opg||[];return X};
const cxLnDue=X=>CXOL.filter(l=>X.ln[l.id]&&X.ln[l.id].due<=cxDay());
const cxCol=m=>m===1?'⚪ أبيض':'⚫ أسود';
/* nom court depuis l’adresse ECO de Chess.com : « Italian-Game-Giuoco-Piano-4.c3 » -> « Italian Game » */
function cxEco(p){const m=/\[ECOUrl "[^"]*\/openings\/([^"]+)"/.exec(p);if(!m)return '';let t=m[1];try{t=decodeURIComponent(t)}catch(_){}t=t.replace(/-?\d+\..*$/,'').replace(/-/g,' ').trim();
const k=/^.*?\b(Game|Defense|Opening|Gambit|System|Attack)\b/.exec(t);return (k?k[0]:t).slice(0,40)}
/* appelé par cxCcSync avec les parties brutes déjà téléchargées */
function cxOpKeep(L,lo){const X=cxOp(),have=new Set(X.opg.map(g=>g.id));for(const g of L.slice(-120)){const id=g.uuid||g.url;if(have.has(id))continue;const mv=cxPgn(g.pgn);if(!mv||mv.length<8)continue;const w=g.white.username.toLowerCase()===lo;
X.opg.push({id,e:g.end_time,me:w?1:-1,r:CXCR[(w?g.white:g.black).result]||'loss',n:cxEco(g.pgn),u:mv.slice(0,16).map(cxU).join(' ')})}X.opg=X.opg.sort((a,b)=>b.e-a.e).slice(0,120)}
/* prochaine ligne : la plus proche de ses parties (coups communs), parmi celles jamais apprises */
function cxLnNext(X){const L=CXOL.filter(l=>!X.ln[l.id]);let b=null,bs=-1;L.forEach(l=>{let s=0;X.opg.forEach(g=>{if(g.me!==l.me)return;const u=g.u.split(' ');let k=0;while(k<u.length&&k<l.mv.length&&u[k]===l.mv[k])k++;if(k>2)s+=k*k});if(s>bs){bs=s;b=l}});return b}
/* camp qui choisit l’ouverture, d’après son nom : une défense est aux noirs, le reste aux blancs, sauf ces gambits et « Indian Game » (1.d4 Nf6), joués par les noirs */
const cxOpBy=n=>/\bDefense\b|Counter ?gambit|^Indian Game|^(Englund|Benko|Budapest|Latvian|Elephant|Blumenfeld|Duras) Gambit/i.test(n)?-1:1;
/* by : 1 = ouvertures choisies par les blancs, -1 = par les noirs, absent = toutes */
function cxOpStats(X,me,by){const M={};X.opg.filter(g=>g.me===me&&g.n&&(!by||cxOpBy(g.n)===by)).forEach(g=>{const a=M[g.n]=M[g.n]||{n:g.n,k:0,s:0};a.k++;a.s+=g.r==='win'?1:g.r==='draw'?.5:0});return Object.values(M).sort((a,b)=>b.k-a.k).slice(0,3)}
/* coups du répertoire dans une position : jamais comptés comme erreurs */
let CXBK=null;function cxBook(f){const k=x=>x.split(' ').slice(0,3).join(' ');if(!CXBK){CXBK=new Map();CXOL.forEach(l=>{let s=cxNew();l.mv.forEach(u=>{const q=k(cxToFen(s));if(!CXBK.has(q))CXBK.set(q,new Set());CXBK.get(q).add(u);s=cxMake(s,cxParse(s,u))})})}return CXBK.get(k(f))||new Set()}
/* cherche ses erreurs d’ouverture dans les parties pas encore lues ; renvoie {n:nouveaux exercices, g:parties lues} */
async function cxOpScan(say,alive){const X=cxOp(),G=X.opg.filter(g=>!g.z).slice(0,30),P=new Map();
for(const g of G){let s=cxNew();g.u.split(' ').forEach((u,i)=>{const m=cxParse(s,u);if(!m)return;if(i>1&&s.t===g.me){const f=cxToFen({...s,hm:0}),k=f+'|'+u,a=P.get(k)||{s,f,u,n:0,op:g.n};a.n++;P.set(k,a)}s=cxMake(s,m)})}
const L=[...P.values()].sort((a,b)=>b.n-a.n),E=new Map(),bad=[];
for(let i=0;i<L.length;i++){if(!alive())return null;const q=L[i];say(Math.round(i/L.length*100));if(i%25===0)pvIdleReset();let r=E.get(q.f);if(!r){r=await cxGo(q.f,{d:12,mt:300,mp:3});if(!r.length)continue;E.set(q.f,r)}
/* même position et même profondeur pour les deux coups, sinon la note varie toute seule ; un doute est revérifié plus profond. Le temps est large exprès : sur un téléphone lent, c’est la profondeur qui doit décider, pas la montre */
const loss=async(d,mt)=>{const a=(await cxGo(q.f,{d,mt}))[0],b=(await cxGo(q.f,{d,mt,sm:q.u}))[0];return a&&b?{w:cxWp(a.cp),dw:cxWp(a.cp)-cxWp(b.cp)}:null};
if(cxBook(q.f).has(q.u)||r.some(x=>x.pv[0]===q.u&&cxWp(r[0].cp)-cxWp(x.cp)<7))continue;
let v=await loss(12,1500);if(!v||v.dw<5||v.w<25)continue;v=await loss(15,6000);if(!v||v.dw<7)continue;const w=cxWp(r[0].cp);
bad.push({q,dw:v.dw,ok:r.filter(x=>x.pv[0]!==q.u&&w-cxWp(x.cp)<=3).map(x=>x.pv[0])})}
if(!alive())return null;let n=0;bad.sort((a,b)=>b.dw*b.q.n-a.dw*a.q.n).slice(0,12).forEach(b=>{const o=X.my.find(m=>m.f.split(' ').slice(0,4).join()===b.q.f.split(' ').slice(0,4).join());if(o){o.op=o.op||b.q.op||'?';o.k=(o.k||0)+b.q.n;return}
X.my.unshift({f:b.q.f,ok:b.ok,pm:b.q.u,due:cxDay(),iv:0,d:cxDay(),op:b.q.op||'?',k:b.q.n});n++});X.my=X.my.slice(0,90);G.forEach(g=>g.z=1);pvSv();return {n,g:G.length}}
/* ---- écrans ---- */
function cxOpHome(w,re){const X=cxOp(),due=cxLnDue(X),nx=cxLnNext(X),go=m=>()=>{PV.cxm=m;re()},kn=CXOL.filter(l=>X.ln[l.id]).length;
const row=(l,v,f,to)=>{const a=el('button','pvcard chlr');a.type='button';a.append(el('span',null,l),el('em',null,v+' ‹'));a.onclick=f;(to||w).appendChild(a)};
w.appendChild(el('h3','chh','📖 مدرب الافتتاحات'));
const c=el('div','pvcard');w.appendChild(c);
if(due.length){c.appendChild(el('div','chp','🔁 وقت المراجعة: '+due[0].n+(due.length>1?' و '+(due.length-1)+' خطوط خرين':'')));const b=el('button','pvb cxgo','▶ راجع من راسك');b.onclick=go({m:'ln',id:due[0].id,go:1});c.appendChild(b)}
else if(nx){c.append(el('div','chp','الخط الجاي: '+nx.n+' · '+cxCol(nx.me)),el('div','chml',nx.i));const b=el('button','pvb cxgo','▶ تعلم هاد الخط');b.onclick=go({m:'ln',id:nx.id});c.appendChild(b)}
else c.appendChild(el('div','chp','🎉 تعلمتي كاع الخطوط. المراجعة كترجع فوقتها.'));
c.appendChild(el('div','chml','تعلمتي '+kn+' من '+CXOL.length+' خط'));
/* ses parties */
const g=el('div','pvcard');w.appendChild(g);g.appendChild(el('div','chst','♟ الافتتاحات فاللعبات ديالك'));
if(!X.opg.length){g.appendChild(el('div','chml','جيب اللعبات ديالك من Chess.com باش نشوف شنو كتلعب وفين كتغلط.'));const b=el('button','pvb','♟ جيب اللعبات');b.onclick=()=>{PV.cxm=null;PV.cxv=null;PV.cxs='rev';re()};g.appendChild(b)}
else{[['اللي كتختارها نتا',1],['اللي كيلعبوها ضدك',-1]].forEach(([t,k])=>{const L=[1,-1].flatMap(me=>cxOpStats(X,me,me*k).map(a=>[me,a]));if(!L.length)return;g.appendChild(el('div','cxoh',t));L.forEach(([me,a])=>{const r=el('button','cxor'),p=Math.round(a.s/a.k*100);r.append(el('span',null,(me===1?'⚪ ':'⚫ ')+cxI(a.n)),el('b',p<45?'lo':p>55?'hi':'',p+'%'),el('small',null,cxNb(a.k)));r.type='button';r.onclick=()=>cxbOuvre(a.n,re);g.appendChild(r)})});g.appendChild(el('div','chml','⚪ ⚫ = اللون باش لعبتي نتا. النسبة = النقط لي ربحتي (التعادل كيتحسب نص).'));
const td=X.opg.filter(x=>!x.z).length,bd=cxDue().filter(m=>m.op);
if(bd.length){const b=el('button','pvb cxgo','🎯 صحح أغلاط الافتتاح ('+bd.length+')');b.onclick=go({m:'my',op:1});g.appendChild(b)}
if(td){const b=el('button','pvb'+(bd.length?' g':''),'🔍 شوف فين كنغلط فـ '+cxNb(Math.min(30,td)));b.onclick=async()=>{b.disabled=true;try{const r=await cxOpScan(p=>{b.textContent='⏳ Stockfish كيقرا الافتتاحات… '+p+'%'},()=>b.isConnected&&!!PV.d);if(r&&b.isConnected){re();toast(r.n?r.n+' أغلاط ولاو تمارين 🎯':'مزيان، ما لقيتش أغلاط كبار جداد')}}catch(_){if(b.isConnected){b.disabled=false;b.textContent='المحرك ما تحملش. تأكد من الإنترنت وعاود.'}}};g.appendChild(b)}
else if(!bd.length)g.appendChild(el('div','chml',X.my.some(m=>m.op&&m.iv<4)?'الأغلاط ديالك غادي يرجعو فالوقت ديالهم.':'ما كاين حتى غلطة كبيرة فالافتتاح دابا.'))}
if(PV.cxola){CXOL.forEach(l=>{const t=X.ln[l.id];row((t?t.iv>=4?'🏆 ':'✅ ':'▫️ ')+l.n,l.me===1?'⚪':'⚫',go({m:'ln',id:l.id}))})}else row('📖 كاع الخطوط',kn+'/'+CXOL.length,()=>{PV.cxola=1;re()});row('📚 جميع الافتتاحات والتفريعات','',()=>{PV.cxs='ouv';PV.cxm=null;PV.cxb=null;re()})}
function cxLnPlay(w,re,l,direct){const X=cxOp(),go=m=>()=>{PV.cxm=m;re()},host=el('div'),ft=el('div');w.append(el('h3','chh',l.n+' · '+cxCol(l.me)),host,ft);
const quiz=()=>{ft.innerHTML='';const s=cxNew();cxSolve(host,l.me===1?{s,sol:l.mv,book:1}:{s,pre:l.mv[0],sol:l.mv.slice(1),book:1},ok=>{const t=X.ln[l.id]=X.ln[l.id]||{iv:0,due:cxDay()};const early=t.due>cxDay();if(!ok||!early)cxMyDone(t,ok)},
()=>{const t=X.ln[l.id],c=el('div','pvcard'),n=cxLnDue(X)[0]||cxLnNext(X);c.append(el('div','chp','💡 '+l.i),el('div','chml',t.iv>=4?'🏆 هاد الخط صافي محفوظ.':'📅 المراجعة الجاية: '+(t.iv?cxI(t.due.slice(8)+'/'+t.due.slice(5,7)):'غدا')));
const b=el('button','pvb cxgo',n&&n!==l?'الموالي: '+n.n+' ◀':'→ الافتتاحات');b.onclick=n&&n!==l?go({m:'ln',id:n.id,go:X.ln[n.id]?1:0}):go({m:'op'});const a=el('button','pvb g','🔁 عاودو');a.onclick=quiz;ft.innerHTML='';ft.append(b,a,c)})};
if(direct){quiz();return}
/* leçon : les coups défilent, puis on rejoue de tête */
let k=0;const H=[cxNew()],M=l.mv.map(u=>{const m=cxParse(H[H.length-1],u);H.push(cxMake(H[H.length-1],m));return m}),bh=el('div','chbw'),tx=el('div','chml'),ct=el('div','chr cxctl');host.append(bh,ct,tx,el('div','chp','💡 '+l.i));
const dr=()=>{bh.innerHTML='';bh.appendChild(cxBoard(H[k],{flip:l.me===-1,lm:k?M[k-1]:null}));tx.textContent=k?cxI(((k+1)/2|0)+(k%2?'. ':'… ')+cxSan(H[k-1],M[k-1]))+(H[k-1].t===l.me?' · الحركة ديالك':' · الخصم'):'برك على ▶ وشوف الحركات وحدة بوحدة'};
[['◀',()=>{k=Math.max(0,k-1)}],['▶',()=>{k=Math.min(M.length,k+1)}]].forEach(([t,f])=>{const b=el('button','chc big',t);b.type='button';b.onclick=()=>{f();dr()};ct.appendChild(b)});ct.style.direction='ltr';
const b=el('button','pvb cxgo','🧠 دابا من راسي');b.onclick=quiz;ft.appendChild(b);dr()}
{const _t=pvCxTrain;pvCxTrain=function(box,re){const M=PV.cxm;if(!M||(M.m!=='op'&&M.m!=='ln'))return _t.apply(this,arguments);
const w=el('div','pvch cxt th-'+((PV.d.chess||{}).th||'vert')),bk=el('button','pvb g','→ الرجوع');w.dir='rtl';box.appendChild(w);bk.onclick=()=>{PV.cxm=M.m==='ln'?{m:'op'}:null;re()};w.appendChild(bk);
const l=M.m==='ln'&&CXOL.find(x=>x.id===M.id);if(l)cxLnPlay(w,re,l,M.go);else cxOpHome(w,re)}}
