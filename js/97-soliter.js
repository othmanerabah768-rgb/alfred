/* سوليتير : la page et la table de jeu. Règles, conseil et chercheur dans js/95, donnes dans js/96, cartes dessinées dans js/86 ; fenêtre et fin de partie viennent de js/71, le registre de js/74.
   Réglages : PV.d.pl.so = {niv, dr 1|3, i:{'dr-niv': prochaine donne}, top:{'dr-niv':{t secondes, c coups, n parties gagnées}}}. i avance dès qu’une donne est servie : aucune ne revient.
   Partie en cours : localStorage alf-so = {dr, niv, i, M: coups joués, t}. La table se refait en rejouant M, donc « رجع » va jusqu’au début. */
const soG=()=>{const D=plD();D.so=D.so||{};const G=D.so;if(G.niv==null)G.niv=1;G.dr=G.dr||1;G.i=G.i||{};G.top=G.top||{};return G},soK=S=>S.dr+'-'+S.niv;
/* ici tout repose sur rouge et noir : les mêmes cartes que رامي, en deux couleurs au lieu de quatre */
const SO_MEM=[],soDessin=c=>SO_MEM[c]=SO_MEM[c]||rmDessin(c).split(RM_CO[2]).join(RM_CO[1]).split(RM_CO[3]).join(RM_CO[0]);
const soN=n=>n.toLocaleString('en-US'),soHr=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0'),soCp=n=>alNb(n,'حركة وحدة','جوج حركات','حركات','حركة');
const soTable=(S,n)=>{const L=soListe(S.dr,S.niv),X=soNeuf(L[S.i%L.length],S.dr,Math.floor(S.i/L.length));S.M.slice(0,n).forEach(m=>soJoue(X,m));return X};
const SO_REG=['52 كارطة بلا جوكر. الهدف: تجمع كل لون فبلاصتو الفوق، من لاص حتى للملك.','الطبلة فيها 7 ديال الصفوف: الأول فيه ورقة وحدة والسابع فيه 7. غير الورقة اللخرة ديال كل صف كتبان. الباقي، 24 ورقة، هو المخزون.',
'فالصفوف كتحط الورقة فوق ورقة كبر منها بواحد وبلون مخالف: الحمر فوق الكحل، والكحل فوق الحمر. مثال: 6 حمرا فوق 7 كحلة.','الترتيب من الصغير للكبير: لاص، 2 حتى 10، الولد (J)، البنت (Q)، الملك (K). لاص هو الأصغر.','تقدر تهز بزاف ديال الوراق متابعين دقة وحدة، كاملين ولا غير شي جزء من التحت.','ملي كتحيد الوراق اللي كيبانو من شي صف، الورقة اللي مخبية تحتهم كتتقلب.','الصف الخاوي ما كيدخل ليه غير الملك، بوحدو ولا مع الوراق اللي فوقو.',
'الفوق: كل لون كيبدا بلاص، ومن بعد 2، 3… حتى للملك.','الورقة الفوقانية ديال شي لون تقدر ترجعها للصفوف إلا احتجتيها.','المخزون: كتقلب ورقة بورقة ولا 3 بـ 3، على حساب اللي ختاريتي. غير الورقة الفوقانية هي اللي كتتلعب.','ملي كيسالي المخزون، كترجعو بنفس الترتيب بلا تخلاط، وشحال ما بغيتي ديال المرات.','ربحتي ملي 52 كارطة كاملين يطلعو الفوق.',
'القوانين كتختلف شوية من بلاصة لبلاصة: كاين اللي كيحسب شحال من مرة كترجع المخزون، وكاين اللي كيخليك تهز غير الصف كامل. هنا ختارينا القانون اللي كيتلعب بيه بزاف ديال الناس.','كل توزيعة هنا ممكن تتربح: البرنامج ربحها قبل ما تجي عندك. ولكن إلا لعبتي حركة خايبة، تقدر تسد عليك الطريق.'];
const SO_MAN=['تيكي على الورقة: كتمشي بوحدها لبلاصة مناسبة.','ولا جرها بصبعك للبلاصة اللي بغيتي.','تيكي على المخزون باش تقلب.','« رجع » كترجع حركة، وتقدر ترجع حتى للول.','« عاوني » كتوريك حركة مزيانة من الوراق اللي كيبانو برك.','« واش باقي كتربح؟ » كتشوف حتى الوراق المخبيين باش تجاوبك، ولكن ما كتقولش ليك فين كاينين.'];
function soPage(bd,re){const G=soG(),k=soK(G),n=soListe(G.dr,G.niv).length,i=G.i[k]||0,B=G.top[k];plEnCours(bd,'alf-so',S=>PL_NV[S.niv]+' · التوزيعة '+soN(S.i+1)+' · '+soCp(S.M.length),S=>soJeu(S),re);
const ev=el('div','rnev rmev');[0,25,37,49,13].forEach(c=>{const d=el('div','rnc');d.innerHTML=soDessin(c);ev.append(d)});ev.setAttribute('aria-hidden','true');bd.append(ev);
plSeg(bd,'المستوى',PL_NV.map((l,i)=>[i,l]),G.niv,k=>G.niv=k,re);plSeg(bd,'المخزون',[[1,'ورقة بورقة'],[3,'3 بـ 3 (أصعب)']],G.dr,k=>G.dr=k,re);
bd.append(el('p','pvmeta plno',i<n?'غادي تلعب التوزيعة '+soN(i+1)+' من '+soN(n)+' فهاد المستوى. حتى وحدة ما كتتعاود، وكلهم ممكن يتربحو.':'كملتي '+soN(n)+' توزيعة ديال هاد المستوى! دابا كيرجعو بألوان مبدلة.'),plBtn('📖 القوانين','g',()=>plRegles('قوانين سوليتير',SO_REG)),plBtn('🂡 بدا اللعب','yggo',()=>soJeu(soDebut(G))));
if(B)bd.append(el('div','pvmeta ygst','هاد المستوى: ربحتي '+soN(B.n)+' · أحسن وقت '+soHr(B.t)+' · أقل حركات '+B.c));plStat(bd,G,'so')}
function soDebut(G){const k=soK(G),i=G.i[k]||0;G.i[k]=i+1;pvSv();return{dr:G.dr,niv:G.niv,i,M:[],t:0}}
function soJeu(S){const G=soG(),X=plTable('plso','سوليتير',()=>menu()),w=X.w,ok=()=>w.isConnected;w._S=S;let T=soTable(S),occupe=0,fini=0,tz=0;
const inf=el('div','soin'),ta=el('div','sota'),ms=el('div','plms'),bt=el('div','plbt');ms.setAttribute('aria-live','polite');w.append(inf,ta,ms,bt);
const dit=t=>{ms.textContent=t||''},garde=()=>{if(!fini)plGarde('alf-so',S)};
const i1=el('span'),i2=el('span'),i3=el('span');inf.append(i1,i2,i3);const infos=()=>{i1.textContent=PL_NV[S.niv]+' · '+soN(S.i+1);i2.textContent=soCp(S.M.length);i3.textContent=soHr(S.t)};
/* emplacements vides, puis les 52 cartes ; le bouton du talon reste au-dessus */
const place=(c,h)=>{const d=el('div','sovi'+(c?' '+c:''));if(h)d.innerHTML=h;ta.append(d);return d},VT=Array.from({length:7},()=>place()),VB=[0,1,2,3].map(f=>place('','<svg viewBox="0 0 100 154" aria-hidden="true">'+rmSg(f,50,77,2.6)+'</svg>'));
const ps=el('button','sops');ps.type='button';ps.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 5v5h-5M19.4 10A8 8 0 1 0 19 16"/></svg>';ps.onclick=()=>joue(SO_PIOCHE);ta.append(ps);
const C=Array.from({length:52},(_,c)=>{const d=el('div','rnc');d._c=c;d.setAttribute('role','button');d.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();tape(c)}};ta.append(d);return d});
let cw=50,ch=77,pasX=54,yT=85,H=400;
const mesure=()=>{const W=ta.clientWidth;H=ta.clientHeight;cw=Math.floor(Math.min((W-24)/7,H/5.4,110));ch=cw*1.54;pasX=Math.min(cw*1.16,(W-cw)/6);yT=ch+10;w.style.setProperty('--cw',cw+'px')};
const x0=()=>(ta.clientWidth-pasX*6-cw)/2,colX=i=>x0()+i*pasX;
/* où va chaque carte : {x,y,z,v visible} */
function plan(){const O=[];T.P.forEach((c,i)=>O[c]={x:colX(0),y:0,z:i,v:0,s:i<T.P.length-2});const n=T.W.length,m=Math.min(S.dr===3?3:1,n);T.W.forEach((c,i)=>{const k=Math.max(0,i-(n-m));O[c]={x:colX(1)+k*cw*.42,y:0,z:i,v:1,s:i<n-m-1}});
for(let f=0;f<4;f++)for(let r=0;r<T.F[f];r++)O[f*13+r]={x:colX(3+f),y:0,z:r,v:1,s:r<T.F[f]-2};
T.T.forEach((t,i)=>{const h=t.length-T.U[i];let a=ch*.13,b=ch*.35;const tot=h*a+Math.max(0,T.U[i]-1)*b,q=Math.min(1,(H-yT-ch-2)/(tot||1));a*=q;b*=q;let y=yT;t.forEach((c,j)=>{O[c]={x:colX(i),y,z:j,v:j>=h};y+=j<h?a:b})});return O}
const met=(d,x,y)=>{d._x=x;d._y=y;d.style.transform='translate('+x+'px,'+y+'px)'};
function dessine(){const O=plan();VT.forEach((d,i)=>met(d,colX(i),yT));VB.forEach((d,f)=>met(d,colX(3+f),0));met(ps,colX(0),0);ps.classList.toggle('vide',!T.P.length);ps.disabled=!T.P.length&&!T.W.length;ps.setAttribute('aria-label',T.P.length?'قلب من المخزون، بقاو '+T.P.length:'رجع المخزون');
const B=[];O.forEach((p,c)=>{const d=C[c],b=d._x!==p.x||d._y!==p.y;if(d._v!==p.v){d._v=p.v;d.innerHTML=p.v?soDessin(c):RN_DOS}d.classList.remove('montre');d.classList.toggle('sous',!!p.s);d.style.zIndex=p.z+(b?100:0);if(b){met(d,p.x,p.y);B.push([d,p.z])}
const s=p.v&&source(c);d.tabIndex=s&&s.de<8?0:-1;d.setAttribute('aria-hidden',!p.v);d.setAttribute('aria-label',p.v?rmNom(c):'')});setTimeout(()=>B.forEach(([d,z])=>{if(+d.style.zIndex===z+100)d.style.zIndex=z}),260);infos();boutons()}
/* d’où part cette carte, avec celles posées dessus */
function source(c){if(T.W[T.W.length-1]===c)return{de:7,n:1};if(T.F[soF(c)]===soR(c)+1)return{de:8+soF(c),n:1};for(let i=0;i<7;i++){const j=T.T[i].indexOf(c);if(j>=0){const n=T.T[i].length-j;return n<=T.U[i]?{de:i,n}:null}}return null}
const boutons=()=>{bt.innerHTML='';if(fini)return;const r=plBtn('🔄 رجع','g',retour);r.disabled=!S.M.length;bt.append(r);if(soFinir(T))bt.append(plBtn('كملها بوحدها','',termine));else{bt.append(plBtn('💡 عاوني','g',aide));if(S.M.length&&soConseil(T)==null)bt.append(plBtn('واش باقي كتربح؟','',verifie))}};
const etat=()=>{if(soFinir(T))dit('كلشي باين دابا. الطريق مفتوحة!');else if(soConseil(T)==null)dit('ما بانت ليا حتى حركة كتفتح شي حاجة جديدة. رجع شوية، ولا سول واش باقي كتربح.');else dit(S.M.length?'':'كل التوزيعات هنا ممكن تتربح')};
function joue(m){if(occupe||fini||!soJoue(T,m))return false;S.M.push(m);garde();dessine();if(soGagne(T))fin();else etat();return true}
function retour(){if(occupe||fini||!S.M.length)return;S.M.pop();T=soTable(S);garde();dessine();etat()}
/* toucher : la base d’abord, puis une pile, puis une place vide si ça sert */
function ou(s){const c=soCarte(T,s.de,s.n),O=[];if(s.n===1&&s.de<8)O.push(8+soF(c));for(const v of [0,1])for(let a=0;a<7;a++)if(!T.T[a].length===!!v&&!(v&&s.de<7&&s.n===T.T[s.de].length))O.push(a);return O.find(a=>soPeut(T,soM(s.de,a,s.n)))}
function tape(c){const s=source(c);if(!s||s.de>7||occupe||fini)return;const a=ou(s);if(a!=null){joue(soM(s.de,a,s.n));return}dit(rmNom(c)+' ما عندها فين تمشي دابا');groupe(s).forEach(d=>{d.classList.remove('non');void d.offsetWidth;d.classList.add('non')})}
const groupe=s=>s.de<7?T.T[s.de].slice(-s.n).map(c=>C[c]):[C[soCarte(T,s.de,1)]];
/* glisser : le groupe suit le doigt ; il tombe sur la place permise la plus proche */
let P=null;ta.addEventListener('pointerdown',e=>{const d=e.target.closest('.rnc');if(!d||P||occupe||fini)return;const s=source(d._c);if(!s)return;P={id:e.pointerId,x:e.clientX,y:e.clientY,s,c:d._c,L:groupe(s),va:0};try{ta.setPointerCapture(e.pointerId)}catch(_){}});
ta.addEventListener('pointermove',e=>{if(!P||P.id!==e.pointerId)return;const dx=e.clientX-P.x,dy=e.clientY-P.y;if(!P.va&&Math.hypot(dx,dy)<8)return;P.va=1;P.L.forEach((d,i)=>{d.classList.add('tire');d.style.zIndex=300+i;d.style.transform='translate('+(d._x+dx)+'px,'+(d._y+dy)+'px)'})});
const lache=e=>{if(!P||P.id!==e.pointerId)return;const p=P;P=null;if(!p.va){if(e.type==='pointerup')tape(p.c);return}p.L.forEach(d=>d.classList.remove('tire'));const X=p.L[0]._x+e.clientX-p.x,Y=p.L[0]._y+e.clientY-p.y;let best=null,bd=cw*.95;
if(e.type==='pointerup')for(let a=0;a<12;a++){if(a===7||!soPeut(T,soM(p.s.de,a,p.s.n)))continue;const t=T.T[a],q=a>7?VB[a-8]:t.length?C[t[t.length-1]]:VT[a],dy=Math.max(0,Math.abs(Y-q._y)-ch*.8),D=Math.hypot(X-q._x,dy);if(D<bd){bd=D;best=a}}
p.L.forEach(d=>{d._x=null});if(best==null||!joue(soM(p.s.de,best,p.s.n)))dessine()};ta.addEventListener('pointerup',lache);ta.addEventListener('pointercancel',lache);
const phrase=m=>{if(m===SO_PIOCHE)return T.P.length?'قلب من المخزون':'رجع المخزون وعاود دور عليه';const {de,a,n}=soLit(m),c=soCarte(T,de,n),t=T.T[a];return a>7?'طلع '+rmNom(c)+' الفوق':t.length?'حط '+rmNom(c)+' فوق '+rmNom(t[t.length-1]):'حط '+rmNom(c)+' فالصف الخاوي'};
function aide(){if(occupe||fini)return;const m=soConseil(T);C.forEach(d=>d.classList.remove('montre'));ps.classList.remove('montre');if(m==null)return etat();dit(phrase(m));let L=[ps];if(m!==SO_PIOCHE){const {de,a,n}=soLit(m),t=T.T[a];L=groupe({de,n}).concat(a>7?[]:t.length?[C[t[t.length-1]]]:[])}L.forEach(d=>d.classList.add('montre'));setTimeout(()=>L.forEach(d=>d.classList.remove('montre')),2600)}
/* le chercheur, par petites tranches ; vrai = une solution existe, faux = rien trouvé dans ce temps */
async function cherche(X,ms){const K=soCherche(X),t=Date.now();let r=0;while(!r&&Date.now()-t<ms){const s=Date.now();while(!r&&Date.now()-s<12)r=K.pas(300);await new Promise(z=>setTimeout(z,0));if(!ok())return false}return r===1}
async function verifie(){if(occupe||fini)return;occupe=1;bt.innerHTML='';dit('كنقلب على طريق…');const r=await cherche(T,5000);if(!ok())return;occupe=0;boutons();if(r)return dit('آه، باقي كتربح من هنا.');
if(!S.M.length)return dit('هاد التوزيعة تربحات من قبل، غير دابا ما لقيتش الطريق بالزربة.');dit('ما لقيتش طريق من هنا (ماشي مؤكد 100%).');bt.innerHTML='';bt.append(plBtn('رجعني فين كانت باقي كتربح','',recule),plBtn('خليني نكمل','g',()=>{boutons();etat()}))}
/* de plus en plus loin en arrière, puis on resserre ; le début est toujours gagnable */
async function recule(){if(occupe||fini)return;occupe=1;bt.innerHTML='';dit('كنرجع شوية بشوية…');let non=S.M.length,oui=0;for(let p=2;non-p>0;p*=2)if(await cherche(soTable(S,non-p),900)){oui=non-p;break}else{non-=p;if(!ok())return}
while(non-oui>1&&ok()){const m=(non+oui)>>1;if(await cherche(soTable(S,m),700))oui=m;else non=m}if(!ok())return;occupe=0;const n=S.M.length-oui;S.M.length=oui;T=soTable(S);garde();dessine();dit(oui?'رجعنا '+soCp(n)+'. من هنا باقي كتربح.':'رجعنا للول ديال التوزيعة.')}
async function termine(){if(occupe||fini)return;const L=soFinir(T);if(!L)return;occupe=1;bt.innerHTML='';dit('');for(const m of L){if(!ok())return;soJoue(T,m);S.M.push(m);dessine();bt.innerHTML='';await plMs(m===SO_PIOCHE?45:85)}occupe=0;if(ok())fin()}
function fin(){fini=1;clearInterval(tz);dit('');bt.innerHTML='';localStorage.removeItem('alf-so');const k=soK(S),t=Math.round(S.t),c=S.M.length,B=G.top[k],rt=!B||t<B.t,rc=!B||c<B.c;G.top[k]={t:rt?t:B.t,c:rc?c:B.c,n:(B?B.n:0)+1};sjNote('so','w',{niv:S.niv,c:'التوزيعة '+(S.i+1)+(S.dr===3?' (3 بـ 3)':'')});
setTimeout(()=>{if(ok())plFin(w,true,'ربحتي! 🏆',['الوقت '+soHr(t)+' · '+soCp(c),...(B?[rt&&rc?'أحسن وقت وأقل حركات ديالك!':rt?'أحسن وقت ديالك!':rc?'أقل حركات عندك!':'أحسن وقت '+soHr(B.t)+' · أقل حركات '+B.c]:[])],[plBtn('التوزيعة الجاية','',()=>{w.remove();soJeu(soDebut(soG()))}),plBtn('خرج','g',()=>w._sort())])},matchMedia('(prefers-reduced-motion: reduce)').matches?30:450)}
function menu(){pvPanel('سوليتير',(p,cl)=>{p.append(plBtn('📖 القوانين','g',()=>{cl();plRegles('قوانين سوليتير',SO_REG)}),plBtn('🎮 كيفاش نتحكم','g',()=>{cl();plRegles('كيفاش تتحكم',SO_MAN)}));if(!fini&&!occupe){p.append(plBtn('🔎 واش باقي كتربح؟','g',()=>{cl();verifie()}));if(S.M.length)p.append(plBtn('🔁 عاود نفس التوزيعة من اللول','g',()=>ask('نرجعو للول ديال هاد التوزيعة؟',()=>{cl();S.M=[];S.t=0;T=soTable(S);garde();dessine();etat()})))}
p.append(plBtn('خرج وكمل من بعد','g',()=>{cl();garde();w._sort()}));if(!fini&&!occupe)p.append(plBtn('🏳 '+(S.M.length?'استسلم':'خلي هاد التوزيعة'),'r',()=>ask(S.M.length?'تستسلم؟ الطرح كيتمسح وكيتحسب خسارة.':'نخليو هاد التوزيعة؟ ما كتتحسبش.',()=>{cl();fini=1;if(S.M.length)sjNote('so','l',{niv:S.niv,c:'التوزيعة '+(S.i+1),ab:1});localStorage.removeItem('alf-so');w._sort()})))})}
const haut=()=>{const L=document.querySelectorAll('#pv .pvs');return L[L.length-1]===w&&!document.hidden};
/* l’heure ne tourne que devant la table */
tz=setInterval(()=>{if(!ok()){clearInterval(tz);removeEventListener('resize',taille);return}if(!haut()||!S.M.length||fini)return;S.t++;i3.textContent=soHr(S.t);if(S.t%10===0)garde()},1000);
const taille=()=>{if(!ok())return;mesure();ta.classList.add('fixe');dessine();void ta.offsetWidth;ta.classList.remove('fixe')};addEventListener('resize',taille);taille();garde();etat()}
SO_REG.push(...SO_MAN);
AL_V.so=['سوليتير',(b,r)=>soPage(b,r)];AL_HD.so=()=>sjHd('so','بوحدك مع الكارطة، وكل توزيعة ممكن تتربح');
AL_GR.find(g=>g[0]==='وقت الراحة')[1].push(['so','🂡','سوليتير',()=>plLit('alf-so')?'طرح كيتسناك':'الكارطة بوحدك، بلا تكرار','solitaire soliter klondike patience carta karta cartes سوليتار سولتير سوليتر الكارطة كارطة بوحدي ورق']);
