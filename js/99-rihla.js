/* الرحلة (demande d’Othman, 31/12/2026) : l’écran. La carte des douze villes, les adversaires, les tampons, et ce qui se dit en fin de partie. Données : js/99-rihla-khoussoum.js ; préparer et juger une partie : js/99-rihla-partie.js.
   Les parties se jouent dans l’écran de chaque jeu, avec sa sauvegarde (alf-rn…) : S.rh y dit la ville. plFin et plScore (js/71) appellent rhFin et rhNote.
   Dans le coffre : PV.d.pl.rh[jeu] = {t: رحلة affichée, a et b (première, deuxième) : {e:{ville:1 tampon | 2 tampon doré}, f:{ville:défaites}, s:{ville:1 passée sans gagner}}}. */
const RH_J=['rn','rm','un','da','pc','mp'],RH_PASSE=4,rhNom=k=>sjJeu(k).n;
const rhG=k=>{const D=plD(),R=D.rh=D.rh||{},G=R[k]=R[k]||{};for(const t of ['a','b']){const T=G[t]=G[t]||{};T.e=T.e||{};T.f=T.f||{};T.s=T.s||{}}G.t=G.t||0;return G};
const rhT=(k,t)=>rhG(k)[t?'b':'a'],rhOuv=(T,i)=>!i||!!(T.e[i]||T.s[i]||T.e[i-1]||T.s[i-1]),rhNb=T=>Object.keys(T.e).length;
/* la ville où il en est ; tout gagné : -1 */
const rhSuiv=T=>{const L=RH_V.map((_,i)=>i);let i=L.find(i=>!T.e[i]&&!T.s[i]);if(i==null)i=L.find(i=>!T.e[i]);return i==null?-1:i};
const rhXatm=n=>alNb(n,'خاتم واحد','جوج خواتم','خواتم','خاتم');
/* ---- les portraits : dessinés ici à partir de l’âge et d’un numéro, sans image ---- */
const RH_PE=['#f2c9a0','#e3b083','#c98f62','#a9713f'],RH_CO=['#2f6f5e','#b4533c','#3a62c9','#8a5a9c','#c08a2c','#4a5a68','#a23b57','#5b7a2e'],RH_CH=['#2a1c14','#4a2f1d','#6b4526'];
function rhTete(k,i){const x=RH_A[k][i],q=RH_J.indexOf(k),n=q*5+i*7,peau=RH_PE[(q*3+i*5)%4],ha=RH_CO[(q*3+i)%8],ch=x.a>1?'#d9d5cc':RH_CH[n%3],f=(p,c,o)=>'<path d="'+p+'" fill="'+c+'"'+(o||'')+'/>',tr=(p,c,w)=>'<path d="'+p+'" fill="none" stroke="'+c+'" stroke-width="'+(w||2.5)+'" stroke-linecap="round" stroke-linejoin="round"/>';
let s='<svg viewBox="0 0 100 100" aria-hidden="true"><rect width="100" height="100" fill="'+['#e9d9b4','#cfe0d2','#d8d3ea','#efd0bd','#cddfee'][(i+q)%5]+'"/>';const foul=x.f&&(x.a>0?i%4!==3:0),long=x.f&&!foul;
if(long)s+=f('M24 46C20 14 80 14 76 46L80 82H20z',ch);if(foul)s+=f('M22 48C20 12 80 12 78 48L84 88H16z',RH_CO[(q+i*3+2)%8]);
s+=f('M8 100C10 78 32 74 50 74S90 78 92 100z',ha)+(x.a?tr('M50 76V100',x.a>1?'#f3e3b8':'#0003',3):f('M40 74L50 86 60 74z','#fff8'));
s+=f('M42 62H58V76Q50 84 42 76z',peau)+(x.f&&foul?'':'<circle cx="27" cy="48" r="5" fill="'+peau+'"/><circle cx="73" cy="48" r="5" fill="'+peau+'"/>')+'<ellipse cx="50" cy="46" rx="22.500" ry="26" fill="'+peau+'"/>';
/* barbe et moustache */
if(!x.f){const b=x.a>1?1+(n%2):x.a?n%4:n%5===0?3:0;if(b===1)s+=f('M27.500 46C28 82 72 82 72.500 46C68 58 62 57 50 57S32 58 27.500 46z',ch);if(b===2)s+=f('M36 60C40 80 60 80 64 60C58 64 42 64 36 60z',ch);if(b)s+=f('M37 58Q50 49 63 58Q56 61 50 58.500 44 61 37 58z',ch)}
s+=tr(x.f||x.a<2?'M42 63Q50 69 58 63':'M44 64Q50 67 56 64',x.f?'#a8323e':'#7a3b2c',2.6)+tr('M50 46V54',"#0003",2.5);
s+='<circle cx="41" cy="45" r="2.800" fill="#1d1512"/><circle cx="59" cy="45" r="2.800" fill="#1d1512"/>'+tr('M36 38.500Q41 '+(35+n%3)+' 45.500 38.500M54.500 38.500Q59 '+(35+n%3)+' 64 38.500',x.a>1?'#a9a499':ch,2.6);
if(x.f)s+=tr('M37.500 43.500L35 42M62.500 43.500L65 42','#1d1512',1.8);
/* tête couverte ou cheveux */
if(foul)s+=f('M26 45C26 17 74 17 74 45C68 30 60 27 50 27S32 30 26 45z',RH_CO[(q+i*3+2)%8])+tr('M27 42C33 28 42 26 50 26S67 28 73 42','#fff5',2);
else if(x.f)s+=f('M26 46C24 14 76 14 74 46C70 32 58 28 44 30C34 32 29 36 26 46z',ch);
else{const c=i===RH_N-1?1:x.a>1?[1,3,2,4][(i+q)%4]:x.a?[0,1,5,2,6][(i*2+q)%5]:[5,0,6][(i+q)%3];
if(c===1)s+=f('M30 30L34 7H66L70 30Q50 35 30 30z','#a8262b')+tr('M50 8Q70 8 72 22','#1d1512',2)+'<path d="M69 20h6l1 9h-8z" fill="#1d1512"/>';
if(c===2)s+=f('M28 32C28 10 72 10 72 32Q50 26 28 32z','#fbf6e8')+tr('M30 28Q50 21 70 28','#c9a24e',2);
if(c===3)s+=f('M24 34C20 8 80 8 76 34Q50 24 24 34z','#f3e6c0')+tr('M26 28Q50 8 75 24M25 33Q52 14 76 31M32 16Q54 12 70 18','#c9a24e',1.8);
if(c===4)s+=f('M10 34Q50 20 90 34Q50 42 10 34z','#d9b05a')+f('M32 31C32 6 68 6 68 31Q50 26 32 31z','#e8c46f')+tr('M32 28Q50 23 68 28','#a8262b',3);
if(c===5)s+=f('M27 32C27 10 73 10 73 32Q50 25 27 32z',ha)+f('M27 31Q8 31 12 36 30 37 40 30z',ha)+tr('M50 12V26','#0003',1.6);
if(c===0)s+=f('M27 42C24 14 76 12 73 42C70 32 64 29 56 30C46 31 34 28 27 42z',ch);
if(c===6)s+=[[30,31],[35,22],[44,17],[54,17],[64,22],[70,31]].map(p=>'<circle cx="'+p[0]+'" cy="'+p[1]+'" r="8" fill="'+ch+'"/>').join('')}
if((q*7+i*5)%9===2)s+='<g fill="#fff3" stroke="#1d1512" stroke-width="2"><circle cx="41" cy="45" r="7.500"/><circle cx="59" cy="45" r="7.500"/><path d="M48.500 45h3" /></g>';
return s+'</svg>'}
const rhPort=(k,i,c)=>{const d=el('span','rhpo'+(c?' '+c:'')+(i===RH_N-1?' roi':''));d.innerHTML=rhTete(k,i);return d};
const rhEt=c=>'<svg class="rhet'+(c?' '+c:'')+'" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.500l2.900 6.200 6.800.8-5 4.600 1.400 6.700L12 17.400l-6.100 3.400 1.400-6.700-5-4.600 6.800-.8z"/></svg>';
/* le tampon d’une ville gagnée, comme sur un passeport */
const rhTampon=(i,or)=>{const d=el('span','rhta'+(or?' or':''));d.innerHTML='<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46"/><circle cx="50" cy="50" r="38"/></svg>'+rhEt();d.append(el('b',null,RH_V[i][0]));return d};
/* ---- lancer ---- */
const rhJeux={rn:S=>rnJeu(S),un:S=>unJeu(S),rm:S=>rmJeu(S),da:S=>daJeu(S),pc:S=>pcJeu(S),mp:S=>mpJeu(S)};
/* l’en-tête de la partie dit la ville */
function rhTitre(){const L=document.querySelectorAll('#pv .plj'),w=L[L.length-1],S=w&&w._S;if(!S||!S.rh)return;const t=w.querySelector('.plh b');if(!S.max)t.textContent=rhNom(S.rh.k)+' · '+RH_V[S.rh.i][0];t.before(rhPort(S.rh.k,S.rh.i,'mini'))}
function rhJoue(k,i,t){const go=()=>{rhJeux[k](rhNeuf(k,i,t));rhTitre()};if(plLit('alf-'+k))ask('عندك طرح ما سالاش فهاد اللعبة. إلا بديتي هادا، غادي يتمسح.',go);else go()}
/* ---- la fin ---- */
function rhNote(S){const {k,i,t}=S.rh,r=rhDefi(S),T=rhT(k,t);if(r.w){r.neuf=!T.e[i];T.e[i]=Math.max(T.e[i]||0,r.or?2:1)}else T.f[i]=(T.f[i]||0)+1;S.rh.r=r;pvSv()}
const RH_OK=['صافي، ربحتيني. الطريق مفتوحة ليك.','مزيان عليك! هاد الطرح غادي نعقل عليه.','ما كنتش كنتسناها منك. برافو.','يد زوينة! سلم على اللي جاي من بعدي.'],RH_KO=['هاد المرة ليا. رجع ملي توجد.','قريب! زيد شوية ديال التركيز.','جلس، شرب أتاي، وعاود.','ما كاين مشكل. حتى أنا خسرت بزاف قبل ما نتعلم.'];
function rhFin(w,S,t,s){const {k,i,r}=S.rh,x=RH_A[k][i],T=rhT(k,S.rh.t),d=el('div','rhfi'),B=[],va=f=>()=>{localStorage.removeItem('alf-'+k);w._sort();f&&f()},page=()=>{PV.rhk=k;rhG(k).t=S.rh.t;if(PV.tab!=='rh'){PV.go('rh');PV.rhde=k}else PV.rr()},
rejoue=()=>plBtn(x.f?'عاود معاها':'عاود معاه','',()=>{localStorage.removeItem('alf-'+k);w.remove();rhJoue(k,i,S.rh.t)}),q=s=>el('p','rhdi','« '+s+' »');localStorage.removeItem('alf-'+k);
d.append(rhPort(k,i,'gros'));
if(r&&r.w){d.append(rhTampon(i,r.or));const f=i===RH_N-1,s2=[(r.neuf?'خديتي الخاتم ديال '+RH_V[i][0]:'ربحتي عاوتاني ف'+(/^ال/.test(RH_V[i][0])?RH_V[i][0]:' '+RH_V[i][0]))+(r.or?'، وبالذهب: درتي التحدي!':'.')];if(!r.or)s2.push('باقي التحدي باش يولي الخاتم ذهبي: '+rhDefiT(k,i)+'.');d.append(q(f?'السمية ديالي كانت فوق الجميع. من اليوم، السمية ديالك.':RH_OK[(i+S.rh.t)%4]));
const n=rhSuiv(T);if(!f&&rhOuv(T,i+1))B.push(plBtn('المدينة الجاية: '+RH_V[i+1][0],'',va(()=>{page();rhFiche(k,i+1,S.rh.t)})));else if(f&&!S.rh.t)B.push(plBtn('شوف الرحلة الثانية','',va(()=>{page();rhG(k).t=1;PV.rr()})));B.push(plBtn('الخريطة','g',va(page)));
return{t:f?'نتا بطل المغرب ف'+sjF(rhNom(k))+'! 🏆':'ربحتي '+x.n+'!',s:n<0&&f?[...s2,'كملتي المدن كاملين.']:s2,B,deco:d}}
const nul=!r;if(!nul)d.append(q(RH_KO[(i+(T.f[i]||0))%4]));B.push(rejoue());const passe=!nul&&T.f[i]>=RH_PASSE&&i<RH_N-1&&!T.e[i]&&!T.s[i];
if(passe)B.push(plBtn('دوز للمدينة الجاية','g',va(()=>{T.s[i]=1;pvSv();page();rhFiche(k,i+1,S.rh.t)})));B.push(plBtn('الخريطة','g',va(page)));
return{t:nul?'تعادل: لا خاتم لا خسارة':x.n+(x.f?' ربحات':' ربح'),s:[...(nul?s:['💡 '+x.c]),...(passe?['تقدر تدوز بلا خاتم، وترجع '+(x.f?'ليها':'ليه')+' من بعد.']:[])],B,deco:d}}
/* ---- ce qu’on sait d’une ville avant d’y jouer ---- */
const rhDefiT=(k,i)=>{const [d,n]=RH_A[k][i].k;return RH_K[k][d][0](n)};
function rhRegl(k,i){const x=RH_A[k][i],o=x.o||{},n=2+(x.co||[]).length+(x.am!=null?1:0),L=[];if(x.am!=null)L.push('جوج ضد جوج');else if(n>2)L.push(n+' لاعبين');
if(k==='rn'){L.push('اللي وصل '+o.but);if(o.ch2)L.push('بخمسة وبعشرة كاينين')}if(k==='un')L.push('اللي وصل '+o.but);if(k==='rm'){L.push('التهبيطة '+(o.seuil||71),'اللي وصل '+o.but+' كيخرج');if(o.ta)L.push('الطلاج حر')}if(k==='da')L.push(o.nf?'النفخ شاعل':'النفخ طافي');if(k==='pc')L.push(o.rg==='e'?'القانون الإسباني':'القانون المغربي');if(k==='mp')L.push(o.max+' دورة، ومن بعد الحساب');return L}
/* le portrait, ce qu’il dit, sa façon de jouer, la table, le défi et le bouton */
function rhDevant(p,k,i,t,fin){const x=RH_A[k][i],T=rhT(k,t),h=el('div','rhha'),n=el('div'),e=T.e[i];n.append(el('small',null,'المحطة '+(i+1)+' · '+RH_V[i][0]),el('b',null,x.n));if(i===RH_N-1)n.append(el('small','rhbo',x.f?'بطلة المغرب':'بطل المغرب'));h.append(rhPort(k,i,'gros'),n);if(e)h.append(rhTampon(i,e>1));
const g=el('div','rhrg');rhRegl(k,i).forEach(s=>g.append(el('span',null,s)));const d=el('p','rhde');d.innerHTML=rhEt(e>1?'on':'');d.append(el('span',null,(e>1?'التحدي تدار: ':'باش يكون الخاتم ذهبي: ')+rhDefiT(k,i)));
p.append(h,el('p','rhdi','« '+x.d+' »'),el('p','rhst',t?rhT2(x):x.t),g,d);if(T.f[i]&&!e)p.append(el('p','pvmeta','💡 '+x.c));p.append(plBtn((e?'عاود':'⚔ لعب')+(x.f?' معاها':' معاه'),'yggo',()=>{if(fin)fin();rhJoue(k,i,t)}))}
/* à la deuxième رحلة, les faiblesses écrites dans t ne sont plus vraies */
const rhT2=x=>'هاد المرة ما بقاش كيغلط بحال اللول، وكيفكر كثر. '+(x.f?'وجد راسك ليها.':'وجد راسك ليه.');
function rhFiche(k,i,t){pvPanel('الرحلة · '+rhNom(k),(p,cl)=>rhDevant(p,k,i,t,cl))}
/* la carte d’un jeu qui mène à sa رحلة */
function rhCarte(bd,k){const G=rhG(k),T=rhT(k,G.t),n=rhSuiv(T),i=n<0?RH_N-1:n,x=RH_A[k][i],b=el('button','rhca'),a=el('span','allt');b.type='button';a.append(el('small',null,'🧭 الرحلة'+(G.t?' الثانية':'')+' · '+rhNb(T)+' من '+RH_N),el('b',null,n<0?'بطل المغرب 🏆':RH_V[i][0]+': '+x.n),el('small','rhcs',n<0?'كملتي المدن كاملين':G.t?rhT2(x):x.t));b.append(rhPort(k,i),a);b.insertAdjacentHTML('beforeend',AL_CHV);b.onclick=()=>{PV.rhk=k;PV.go('rh');PV.rhde=k};bd.append(b)}
/* ---- la carte du voyage : mer, terre et route ; aucune frontière n’est tracée ---- */
function rhPlan(k,t,T,cur){const w=el('div','rhpl'),P=RH_V.map(v=>[v[1],v[2]]);w.dir='ltr';let r='M'+P[0];for(let i=1;i<RH_N;i++){const [a,b]=P[i-1],[c,d]=P[i],s=i%2?9:-9,L=Math.hypot(c-a,d-b);r+='Q'+((a+c)/2-(d-b)/L*s).toFixed(1)+' '+((b+d)/2+(c-a)/L*s).toFixed(1)+' '+c+' '+d}
const fait=cur<0?RH_N-1:cur;w.innerHTML='<svg viewBox="0 0 340 330" aria-hidden="true"><rect width="340" height="330" fill="#1d4a57"/><path d="M28 330L34 302 30 270 22 250 34 222 40 200 58 172 66 150 96 116 110 96 134 52 146 24 168 16 190 28 200 48 222 62 262 74 300 72 340 64V330z" fill="#c9a86c"/><path d="M34 302L30 270 22 250 34 222 40 200 58 172 66 150 96 116 110 96 134 52 146 24 168 16 190 28 200 48 222 62 262 74 300 72 340 64" fill="none" stroke="#f3e3b8" stroke-width="3" opacity=".7"/><path d="M96 300l22-34 14 18 24-40 20 26 22-34 26 30 24-40 20 22 26-34 20 20M150 316l20-26 18 20 26-34 22 24" fill="none" stroke="#8a6a3a" stroke-width="3" stroke-linejoin="round" opacity=".45"/><path d="M8 60q6-6 12 0t12 0M50 40q6-6 12 0t12 0M10 130q6-6 12 0t12 0M250 34q6-6 12 0t12 0" fill="none" stroke="#fff" stroke-width="2" opacity=".25"/><path d="'+r+'" fill="none" stroke="#5b3b1c" stroke-width="3" stroke-dasharray="2 7" stroke-linecap="round"/><path class="rhro" pathLength="100" d="'+r.split('Q').slice(0,fait+1).join('Q')+'" fill="none" stroke="#7c1f1a" stroke-width="4" stroke-linecap="round"/></svg>';
RH_V.forEach((v,i)=>{const e=T.e[i],ou=rhOuv(T,i),b=el('button','rhno'+(e?' ok':'')+(e>1?' or':'')+(i===cur?' ici':'')+(ou?'':' non')+' '+v[3]);b.type='button';b.style.left=v[1]/3.4+'%';b.style.top=v[2]/3.3+'%';const c=el('span','rhro2');if(i===cur)c.append(rhPort(k,i));else if(e)c.innerHTML=rhEt();else c.textContent=i+1;b.append(c,el('em',null,v[0]));b.setAttribute('aria-label',v[0]+'، '+(e?'خديتي الخاتم'+(e>1?' الذهبي':''):ou?RH_A[k][i].n:'مازال مسدودة'));b.onclick=()=>ou?rhFiche(k,i,t):toast('خاصك توصل ل'+(/^ال/.test(RH_V[i-1][0])?'ل'+RH_V[i-1][0].slice(2):' '+RH_V[i-1][0])+' وتربح فيها قبل');w.append(b)});return w}
function rhPage(bd,re){const k=RH_J.includes(PV.rhk)?PV.rhk:PV.rhk=RH_J.slice().sort((a,b)=>rhNb(rhT(b,0))-rhNb(rhT(a,0)))[0],G=rhG(k);if(G.t&&!G.a.e[RH_N-1])G.t=0;const t=G.t,T=rhT(k,t),cur=rhSuiv(T),e=plLit('alf-'+k);
const J=el('div','rhjx');RH_J.forEach(j=>{const x=sjJeu(j),A=rhG(j),b=el('button',j===k?'on':'');b.type='button';b.dataset.s=j;b.setAttribute('aria-pressed',j===k);b.append(el('span','almd',x.ic),el('b',null,x.n),el('small',null,rhNb(rhT(j,A.t))+' / '+RH_N+(A.a.e[RH_N-1]?' 🏆':'')));b.onclick=()=>{PV.rhk=j;re()};J.append(b)});bd.append(J);
if(G.a.e[RH_N-1])plSeg(bd,'شمن رحلة',[[0,'اللولة'],[1,'الثانية، أصعب']],t,x=>G.t=x,re);
if(e&&e.S.rh)plEnCours(bd,'alf-'+k,S=>'ضد '+S.j[1].n,S=>rhJeux[k](S),re);
bd.append(rhPlan(k,t,T,cur));const or=Object.values(T.e).filter(x=>x>1).length;bd.append(el('p','pvmeta rhco',rhNb(T)?rhXatm(rhNb(T))+(or?'، منهم '+or+' بالذهب':''):'من أكادير حتى للدار البيضاء، وفكل مدينة واحد كيتسناك.'));
if(cur>=0){const c=el('div','pvcard rhcu');rhDevant(c,k,cur,t);bd.append(c)}else bd.append(el('p','pvp rhco',t?'كملتي الرحلة الثانية: ما بقا ليك حتى خصم فالمغرب. 🏆':'كملتي المدن كاملين! الرحلة الثانية كتسناك: نفس الناس، ولكن بلا أغلاط.'));
alTitre(bd,'المدن');const L=el('div','alli');RH_V.forEach((v,i)=>{const x=RH_A[k][i],ou=rhOuv(T,i),r=alLigne('🔒',ou?v[0]+': '+x.n:v[0],ou?t?'':x.t:'مازال ما وصلتيش ليها',{s:k,fn:ou?()=>rhFiche(k,i,t):null});if(ou)r.querySelector('.almd').replaceWith(rhPort(k,i));if(T.e[i])r.insertAdjacentHTML('beforeend',rhEt(T.e[i]>1?'on':'ok'));else if(T.s[i])r.append(el('small','pvmeta','بلا خاتم'));L.append(r)});bd.append(L)}
AL_V.rh=['رحلة الخصوم',(b,r)=>rhPage(b,r)];AL_HD.rh=()=>'12 مدينة حتى لبطل المغرب';
AL_GR.find(g=>g[0]==='وقت الراحة')[1].push(['rh','🧭','رحلة الخصوم',()=>{const n=RH_J.reduce((a,k)=>a+rhNb(rhT(k,0))+rhNb(rhT(k,1)),0);return n?rhXatm(n)+' حتى لدابا':'من مدينة لمدينة، فالكارطة والطابلة'},'rihla voyage villes champion بطل المغرب مدن خصوم رحلة خاتم ختم']);
