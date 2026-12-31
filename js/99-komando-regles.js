/* الكوموندو : les règles. Une escouade vue du dessus : on mène le premier soldat, les autres suivent sa trace (ou gardent leur place), on tire, on lance des grenades, on s’approche sans bruit. Aucun écran ici : tools/komando-mahamat.cjs et les essais le font tourner seul.
   Tout est d’ici (soldats, ennemi imaginaire, noms, lieux) : ne rien reprendre d’un jeu du commerce, aucun insigne réel.
   S (la mission en cours) est une donnée simple, qu’on garde telle quelle : kdGarde / kdReprend. 60 pas par seconde, cases de 16. */
const KD_T=16,KD_PM=10,KD_L=10,KD_N=100;
const kdHas=o=>{o.g=(o.g+0x6D2B79F5)|0;let t=Math.imul(o.g^o.g>>>15,1|o.g);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
/* cases : 0 sol, 1 sol marqué, 2 arbre, 3 roche, 4 mur, 5 eau (lent, on n’y tire pas), 6 barbelé, 7 sacs de sable, 8 sol qui retient, 9 glace, 10 lave, 11 pont, 12 route, 13 baril, 14 porte électrique, 15 rail, 16 dallage */
const KD_SOL=[0,0,1,1,1,0,1,1,0,0,1,0,0,1,0,0,0],KD_MUR=[0,0,1,1,1,0,0,0,0,0,0,0,0,1,0,0,0];
const KD_M=['غابة الواد','رمال العطش','القمم البيضا','المرجة','المدينة الخاوية','المرسى القديم','معسكر السلك','المناجم','جبل النار','القلعة الرمادية'];
/* ce que chaque lieu fait au joueur */
const KD_DG=['الواد كيثقل المشية، وفالما ما تقدرش تضرب.','الرملة المبلوعة كتشد الرجلين. إلا بقيتي فيها كتقاص.','الجليد كيزلق: حبس قبل ما توصل.','الضباب كيغطي البعيد، والغيس كيثقل المشية.','الألغام مدفونين. كيشعلو ملي كتقرب ليهم، والقنبلة كتفجرهم من بعيد.','البراميل الحمرين كيتفرقعو: ضربهم ملي يكون العدو حداهم.','الضو ديال البروج كيفضحك، والسلك كيتقطع غير بالقنبلة.','العربات كيدوزو فالسكة بلا ما يوقفو. سمع وعاد دوز.','الحجر الشاعل كيطيح من السما. بعد من الظل الحمر.','البيبان ديال الضو كيشعلو وكيطفاو. دوز ملي يطفاو.'];
/* ennemis : vie, vitesse, portée, rayon */
const KD_E={r:{hp:2,v:.62,p:112},g:{hp:2,v:.55,p:118},m:{hp:5,v:0,p:135},o:{hp:7,v:.95,p:105},t:{hp:5,v:0,p:120},A:{hp:3,v:.5,p:105},B:{hp:3,v:2.1,p:105},C:{hp:2,v:1.5,p:110},D:{hp:3,v:.8,p:115},E:{hp:2,v:0,p:200},F:{hp:1,v:1.75,p:95},G:{hp:3,v:.5,p:95},H:{hp:4,v:.9,p:90},I:{hp:5,v:.72,p:46},J:{hp:8,v:.36,p:120}};
const KD_EN={r:['العسكري','كيدور فطريقو. قرب ليه من اللور وضرب: كيطيح بلا حس.'],g:['رامي القنابل','الدويرة الحمرا هي فين غادي تطيح القنبلة. خرج منها.'],m:['الرشاش المثبت','كيرش من ورا الشكاير. قنبلة وحدة كتساليه.'],o:['القائد','كيهرب وكيعيط على صحابو. لحقو قبل ما يعيط.'],t:['برج الضو','إلا شدك الضو كيشعل الإنذار.'],
A:['صياد الشجر','مخبي حدا الشجر، كيبان غير ملي تقرب. ما تمشيش لاصق فالغابة.'],B:['مول الموتور','كيدور عليك وهو كيضرب. تخبع ورا شي حجرة وتسناه.'],C:['المتزحلق','لونو بحال الثلج وكيجري بالتعواج. ضربو ملي يوقف.'],D:['الغطاس','مغطوس فالما، كيطلع يضرب وكيرجع يغطس.'],E:['القناص','الخيط الحمر كيعني بلي شادك. تخبع قبل ما يضرب.'],F:['كلب الحراسة','كيشمك بلا ما يشوفك وكيجري بزاف. ضربة وحدة كافية.'],G:['مول الدرع','الرصاص ما كيدوزش من القدام. دور عليه، رمي قنبلة، ولا ضرب حتى يتهرس الدرع.'],H:['الحفار','كيمشي تحت الأرض وكيطلع بالديناميت. تبع التراب اللي كيتحرك.'],I:['مول اللهب','خطير غير من قريب. بعد عليه، والقرعة ديالو كتفرقع.'],J:['الثقيل','ملي كيبدا يدور الرشاش عندك نص ثانية باش تتخبع.']};
/* armes des caisses : une par lieu, pour le chef de l’escouade */
const KD_AR=[['قاذف القنابل','كيرمي قنبلة صغيرة بعيد',14,40],['الرشاش','رصاص بلا ما يوقف',130,5],['بندقية البعيد','كتوصل بعيد وكتقطع جوج',18,42],['قاذف اللهب','كيحرق كلشي من قريب',170,3],['الشوزن','سبعة الرصاصات فضربة',24,36],['الصاروخ التابع','كيتبع العدو حتى يوصلو',10,55],['القوس الساكت','كيقتل بلا حس، وكيدوز من الدرع',22,32],['الرصاص النطاط','كينقز فالحيوط',60,12],['مدفع الثلج','كيجمد العدو',34,24],['الصاعقة','كتنقز من واحد لواحد',26,28]];
/* missions */
const KD_G={t:['نقي البلاصة','طيح العدو كاملين'],f:['فجر المخازن','فجر المخازن بالقنابل'],a:['نقذ الأسرى','طلق الأسرى ووصلهم للعلم'],w:['جيب الوثائق','دخل بلا ما يشوفوك، هز الوثائق وخرج'],s:['شد البلاصة','بقا وسط الدويرة حتى يعمر الخط'],l:['ليلة بلا ضو','شعل الماكينات ديال الضو ومن بعد خرج'],q:['زرع وهرب','زرع القنابل ومن بعد هرب قبل ما يسالي الوقت'],k:['وصل الكاميو','مشي حدا الكاميو وحميه حتى يوصل'],o:['شد القواد','طيح القواد كاملين'],b:['الوحش الكبير','طيح الوحش ديال البلاصة']};
const KD_BO=[{nom:'الدبابة الخضرا',mv:'r',at:['ev','ob']},{nom:'الجرارة ديال الرمال',mv:'c',at:['ev','mi']},{nom:'المروحية البيضا',mv:'v',at:['ra','ob']},{nom:'مركب المرجة',mv:'v',at:['mi','sp']},{nom:'مدفع الساحة',mv:'f',at:['la','tr','ev']},{nom:'الرافعة الحديدية',mv:'f',at:['ob','sp','la']},{nom:'المشاي',mv:'r',at:['ro','tr','ev']},{nom:'الحفارة الكبيرة',mv:'t',at:['sp','ob']},{nom:'تنين الحديد',mv:'r',at:['fl','ob','ro']},{nom:'قلب القلعة',mv:'f',at:['la','sp','ro','tr']}];
/* améliorations : clé, nom, degrés, prix, ce que ça fait */
const KD_AM=[['v','الصحة',3,v=>[80,190,380][v],'قلب زايد لكل عسكري'],['g','القنابل',3,v=>[60,150,300][v],'2 ديال القنابل زايدين فالبداية'],['f','التصويبة',3,v=>[90,210,420][v],'صحابك كيضربو خف وبدقة'],['s','الخطوة الساكتة',2,v=>[120,300][v],'العدو كيعطل باش يعيق بيك'],['d','الفرملي',2,v=>[150,340][v],'القلوب كيرجعو بشوية ملي يكون الهدنة']];
const KD_NOM='يوسف حمزة ياسين أنس مهدي أيوب سفيان بلال زكرياء إلياس طارق رشيد كريم نبيل سمير عادل جمال فؤاد خالد حسن مراد هشام منير عزيز بدر رضا وليد أمين صلاح نورالدين عبدو ربيع لحسن موحا سعيد إدريس عمر مصطفى يحيى داود شعيب ميلود بوشعيب التهامي العربي الجيلالي زهير مروان أشرف إسماعيل'.split(' '),KD_GR=['مجند','عسكري','عريف','رقيب','مساعد','نقيب'];
const kdRang=mi=>mi>=30?5:mi>=18?4:mi>=10?3:mi>=5?2:mi>=2?1:0;
/* ---- terrain ---- */
const kdC=(S,x,y)=>{x=Math.floor(x/KD_T);y=Math.floor(y/KD_T);return x<0||y<0||x>=S.W||y>=S.H?3:S.G[y*S.W+x]};
const kdPorte=S=>S.t%260<130;/* portes électriques allumées */
const kdLibre=(S,x,y,r,de)=>{for(const [a,b] of[[-r,-r],[r,-r],[-r,r],[r,r]]){const c=kdC(S,x+a,y+b);if(KD_SOL[c]||c===14&&de!==14&&kdPorte(S))return false}return true};
function kdBouge(S,e,vx,vy,r){r=r||4;const de=kdC(S,e.x,e.y);let ok=0;if(vx&&kdLibre(S,e.x+vx,e.y,r,de)){e.x+=vx;ok=1}if(vy&&kdLibre(S,e.x,e.y+vy,r,de)){e.y+=vy;ok=1}
/* coin : on glisse vers le passage */
if(!ok&&(vx||vy)){const v=Math.hypot(vx,vy)*.7,h=Math.abs(vx)>Math.abs(vy);for(const s of[1,-1])for(const g of[4,8]){if(h?kdLibre(S,e.x+vx,e.y+s*g,r,de)&&kdLibre(S,e.x,e.y+s*v,r,de):kdLibre(S,e.x+s*g,e.y+vy,r,de)&&kdLibre(S,e.x+s*v,e.y,r,de)){if(h)e.y+=s*v;else e.x+=s*v;return 1}}}return ok}
/* rien entre deux points : m = 1 pour marcher, sinon pour voir et tirer */
function kdVoit(S,x0,y0,x1,y1,m){const d=Math.hypot(x1-x0,y1-y0),n=Math.ceil(d/6),T=m?KD_SOL:KD_MUR;for(let i=1;i<n;i++){const c=kdC(S,x0+(x1-x0)*i/n,y0+(y1-y0)*i/n);if(T[c]||m&&c===14)return false}return true}
/* distance de chaque case aux points donnés, en contournant */
function kdChamp(S,P,eau){const N=S.W*S.H,W=S.W,D=new Int32Array(N).fill(1e9),Q=[],q=new Uint8Array(N);for(const [x,y] of P){const i=Math.floor(y/KD_T)*W+Math.floor(x/KD_T);if(i>=0&&i<N){D[i]=0;Q.push(i);q[i]=1}}
const co=c=>KD_SOL[c]?0:c===5||c===8?eau?14:26:c===14?22:c===15?14:10;for(let h=0;h<Q.length;h++){const i=Q[h],x=i%W,d=D[i];q[i]=0;for(let k=0;k<8;k++){const a=[1,-1,0,0,1,1,-1,-1][k],b=[0,0,1,-1,1,-1,1,-1][k],j=i+a+b*W;if(x+a<0||x+a>=W||j<0||j>=N)continue;let c=co(S.G[j]);if(!c)continue;if(k>3){if(KD_SOL[S.G[i+a]]||KD_SOL[S.G[i+b*W]])continue;c*=1.41}const v=d+Math.round(c);if(v<D[j]){D[j]=v;if(!q[j]){q[j]=1;Q.push(j)}}}}return D}
/* direction qui descend le champ */
function kdPente(S,D,x,y){const W=S.W,cx=Math.floor(x/KD_T),cy=Math.floor(y/KD_T),i=cy*W+cx;let b=D[i],r=null;for(let k=0;k<8;k++){const a=[1,-1,0,0,1,1,-1,-1][k],c=[0,0,1,-1,1,-1,1,-1][k],j=i+a+c*W;if(cx+a<0||cx+a>=W||j<0||j>=D.length||D[j]>=b)continue;if(k>3&&(KD_SOL[S.G[i+a]]||KD_SOL[S.G[i+c*W]]))continue;b=D[j];r=[(cx+a+.5)*KD_T-x,(cy+c+.5)*KD_T-y]}if(!r)return null;const h=Math.hypot(r[0],r[1])||1;return[r[0]/h,r[1]/h]}
const kdAng=(a,b)=>{let d=(a-b)%(Math.PI*2);if(d>Math.PI)d-=Math.PI*2;if(d<-Math.PI)d+=Math.PI*2;return d};
const kdPose=(S,i,c)=>{S.G[i]=c;S.dg[i]=c};
/* ---- début ---- */
/* eq : [{n nom, mi missions finies}], am : améliorations ; aide : après trois échecs */
function kdPartie(n,eq,am,aide){const L=kdMission(n),S={n,t:0,g:(n*7919+(eq.length||0)*31+17)|0,W:L.W,H:L.H,dg:{},sq:[],tr:[],E:[],M:[],B:[],R:[],O:[],b:null,k:null,al:0,vu:0,co:0,ki:0,mt:[],ob:0,st:0,ar:-1,mu:0,gr:4+2*(am.g||0)+(aide?3:0),am,ph:0,tm:0,fin:'',ev:[],nx:0,px:0,py:0,ca:0};S.L=L;S.G=L.G.slice();
eq.slice(0,4).forEach((q,i)=>{const hm=5+(am.v||0)+(kdRang(q.mi)>2?1:0)+(kdRang(q.mi)>4?1:0)+(aide?2:0);S.sq.push({n:q.n,mi:q.mi,x:L.s[0],y:L.s[1],d:L.sd,hp:hm,hm,cd:i*9,an:0,iv:60,ki:0,bo:0})});
/* la file de départ : une trace derrière le premier */
S.tr=[[L.s[0],L.s[1]]];S.sq.forEach((q,i)=>{const a=L.sd+Math.PI+(i%2?.7:-.7),d=i?13:0;if(kdLibre(S,q.x+Math.cos(a)*d,q.y+Math.sin(a)*d,4)){q.x+=Math.cos(a)*d;q.y+=Math.sin(a)*d}});
for(const e of L.E)S.E.push(kdNe(S,e));for(const o of L.O)S.O.push(Object.assign({},o));if(L.bo!=null){const h=L.bo;S.b={m:h,x:L.bp[0],y:L.bp[1],hp:L.bh,hm:L.bh,d:Math.PI/2,t:0,a:0,ph:0,vx:0,vy:0,ca:0}}if(L.voie)S.k={i:0,x:L.voie[0][0],y:L.voie[0][1],d:0,hp:L.kh,hm:L.kh};S.but=L.E.length;S.tot=S.O.filter(o=>o.ob).length;return S}
const kdNe=(S,e)=>{const D=KD_E[e.k],hp=D.hp+(e.k==='r'||e.k==='g'?(S.n>50?1:0):S.n>60?Math.round(D.hp*.3):0)+(e.of?4+Math.round(S.n/12):0);return Object.assign({d:0,cd:40+Math.floor(kdHas(S)*50),e:0,v:0,ge:0,x0:e.x,y0:e.y,t:Math.floor(kdHas(S)*200),pi:0,iv:0},e,{hp,hm:hp,ca:'ADH'.includes(e.k)?1:0})};
function kdGarde(S){const o=Object.assign({},S);delete o.L;delete o.G;delete o.ch;o.ev=[];return o}
function kdReprend(o){const S=JSON.parse(JSON.stringify(o));S.L=kdMission(S.n);S.G=S.L.G.slice();for(const i in S.dg)S.G[i]=S.dg[i];S.ev=[];return S}
/* où aller maintenant */
function kdButs(S){const g=S.L.g,T=S.O.filter(o=>o.ob&&!o.ok).map(o=>[o.x,o.y]);if(g==='b')return S.b?[[S.b.x,S.b.y]]:[];if(g==='o')return S.E.filter(e=>e.of).map(e=>[e.x,e.y]);if(g==='t')return S.E.filter(e=>!e.rf).map(e=>[e.x,e.y]);if(g==='k')return[[S.k.x,S.k.y]];if(g==='s')return[[S.L.z[0],S.L.z[1]]];return T.length?T:[S.L.ex]}
/* ---- coups ---- */
const kdBruit=(S,x,y,r)=>{for(const e of S.E)if(e.e<2&&e.k!=='t'&&!e.ca&&Math.hypot(e.x-x,e.y-y)<r){if(e.e===0)S.ev.push(['quoi',e.x,e.y]);e.e=1;e.bx=x;e.by=y;e.bt=260}};
function kdAlerte(S,e){if(e.e===2)return;e.e=2;e.pe=0;S.ev.push(['alerte',e.x,e.y]);if(e.k!=='F')S.al++;if(S.L.g==='w'&&!S.vu&&!S.ob0){S.vu=1;S.rt=240;S.ev.push(['sirene',e.x,e.y])}for(const f of S.E)if(f!==e&&f.e<2&&!f.ca&&Math.hypot(f.x-e.x,f.y-e.y)<62){f.e=2;f.pe=0}}
function kdMeurt(S,e,muet){e.mort=1;S.ki++;S.ev.push([muet?'muet':'tombe',e.x,e.y,e.k,e.d]);if(!muet)kdBruit(S,e.x,e.y,50);const r=kdHas(S),T=(k,v)=>S.O.push({k,x:e.x+(kdHas(S)-.5)*8,y:e.y+(kdHas(S)-.5)*8,v,t0:S.t});if(e.of)T('d',12);else if(r<.52)T('d',2+Math.floor(kdHas(S)*3));else if(r<.60)T('h',2);else if(r<.70)T('g',2);if(e.k==='t')kdPose(S,Math.floor(e.y/KD_T)*S.W+Math.floor(e.x/KD_T),1);if(e.k==='I')kdBoum(S,e.x,e.y,24,3,0);}
function kdBlesse(S,e,d,o){o=o||{};if(e.mort||e.ca&&!o.boum)return false;
if(e.k==='G'&&!o.boum&&!o.perce&&!(e.ge>0)&&!e.nb&&o.a!=null&&Math.abs(kdAng(o.a+Math.PI,e.d))<1.05){S.ev.push(['tin',e.x,e.y]);e.bl=(e.bl||0)+d;if(e.bl>=6){e.nb=1;e.ge=50;S.ev.push(['craque',e.x,e.y])}if(e.e<2)kdAlerte(S,e);return false}
if(e.of&&o.boum)d=Math.min(d,4);e.hp-=d;e.iv=5;if(e.hp<=0)kdMeurt(S,e,o.muet);else if(e.e<2)kdAlerte(S,e);return true}
/* explosion : mi = 1 si elle vient de nous (elle ne blesse alors pas l’escouade) */
function kdBoum(S,x,y,r,d,mi){S.ev.push(['boum',x,y,r]);kdBruit(S,x,y,170);
for(const e of S.E)if(!e.mort&&Math.hypot(e.x-x,e.y-y)<r+5)kdBlesse(S,e,d,{boum:1});
if(S.b&&!S.b.ca&&Math.hypot(S.b.x-x,S.b.y-y)<r+14&&mi)kdFrappeB(S,d*1.6);
if(!mi){for(const q of[...S.sq])if(Math.hypot(q.x-x,q.y-y)<r)kdTouche(S,q,d>3?2:1);if(S.k&&Math.hypot(S.k.x-x,S.k.y-y)<r+8)S.k.hp-=2}
for(const o of S.O)if(!o.ok&&Math.hypot(o.x-x,o.y-y)<r+(o.k==='B'?13:4)){if(o.k==='B'&&mi){o.hp-=d>=4?2:1;S.ev.push(['craque',o.x,o.y]);if(o.hp<=0)kdCasseB(S,o)}else if(o.k==='M'&&!o.bo){o.bo=8}}
const T=KD_T,c0=Math.floor((x-r)/T),c1=Math.floor((x+r)/T),l0=Math.floor((y-r)/T),l1=Math.floor((y+r)/T);for(let l=Math.max(1,l0);l<=Math.min(S.H-2,l1);l++)for(let c=Math.max(1,c0);c<=Math.min(S.W-2,c1);c++){const i=l*S.W+c,g=S.G[i];if((g===6||g===7||g===13)&&Math.hypot((c+.5)*T-x,(l+.5)*T-y)<r+7){kdPose(S,i,g===13?1:S.L.G[i]===12?12:1);if(g===13)S.R.push({x:(c+.5)*T,y:(l+.5)*T,x1:(c+.5)*T,y1:(l+.5)*T,t:0,T:7,r:34,d:4,m:0,ba:1})}}}
function kdCasseB(S,o){o.ok=1;S.ev.push(['effondre',o.x,o.y]);for(const [a,b] of[[0,0],[-1,0],[0,-1],[-1,-1]]){const i=(Math.floor(o.y/KD_T)+b)*S.W+Math.floor(o.x/KD_T)+a;kdPose(S,i,1)}S.co+=6;if(o.ob)S.ob++}
function kdTouche(S,q,d,x,y){if(q.iv>0||S.fin||S.triche)return;q.hp-=d;q.iv=q===S.sq[0]?46:26;S.ev.push(['mal',q.x,q.y,q===S.sq[0]?1:0]);S.ca++;if(q.hp<=0){const i=S.sq.indexOf(q);if(i<0)return;S.sq.splice(i,1);S.mt.push({n:q.n,mi:q.mi});S.ev.push(['perdu',q.x,q.y,q.n,S.sq.length]);S.O.push({k:'T',x:q.x,y:q.y});if(!S.sq.length)S.fin='mort';else if(!i){S.sq[0].iv=100;S.tr=[[S.sq[0].x,S.sq[0].y]];S.st=0}}}
function kdFrappeB(S,d){const b=S.b;if(!b||b.ca||b.hp<=0)return;b.hp-=d;b.iv=4;if(b.hp<=0){b.fin=1;S.ev.push(['vaincu',b.x,b.y]);S.co+=30+S.L.m*5;S.B=[];for(const e of S.E)if(!e.mort)kdMeurt(S,e);S.b=null;kdFini(S)}}
/* cible : la plus proche qu’on voit, devant de préférence */
function kdVise(S,x,y,p,d,al){let b=null,s=1e9;for(const e of S.E){if(e.mort||e.ca||al&&e.e<2)continue;const h=Math.hypot(e.x-x,e.y-y);if(h>p||h>=s)continue;const v=h+(d==null?0:Math.abs(kdAng(Math.atan2(e.y-y,e.x-x),d))*16);if(v<s&&(e.k==='t'?kdVoitT(S,e,{x,y}):kdVoit(S,x,y,e.x,e.y))){s=v;b=e}}
if(S.b&&!S.b.ca){const h=Math.hypot(S.b.x-x,S.b.y-y)-12;if(h<p&&h<s+20&&(S.b.vol||KD_BO[S.b.m].mv==='v'||kdVoit(S,x,y,S.b.x,S.b.y)))b=S.b}return b}
const kdTir=(S,x,y,a,v,p,d,k,o)=>S.M.push(Object.assign({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t:Math.round(p/v),d,k,x0:x,y0:y},o));
const kdFeuE=(S,x,y,a,v,p,d,k)=>S.B.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t:Math.round(p/v),d:d||1,k:k||0,x0:x,y0:y});
/* grenade en cloche : R = {départ, arrivée, durée, rayon, dégâts, m nôtre} */
const kdLance=(S,x,y,x1,y1,T,r,d,m,k)=>S.R.push({x,y,x1,y1,x0:x,y0:y,t:0,T,r,d,m,k:k||0});
/* le chef tire */
function kdArme(S,q){const a0=q.d;let A=S.ar;if(A>=0&&S.mu<=0){A=S.ar=-1;S.ev.push(['vide',q.x,q.y])}
const p=A===2?230:A===3?58:A===4?88:A===5?170:A===0?120:A===9?105:128,c=kdVise(S,q.x,q.y,p,q.d);
/* au couteau, sans bruit, s’il n’a rien vu */
if(c&&c.k&&c.e<2&&Math.hypot(c.x-q.x,c.y-q.y)<19&&!'mtJ'.includes(c.k)){q.d=Math.atan2(c.y-q.y,c.x-q.x);q.cd=22;q.co=10;kdBlesse(S,c,c.of?6:20,{perce:1,muet:1});q.ki++;S.ev.push(['couteau',c.x,c.y]);return}
if(c)q.d=Math.atan2(c.y-q.y,c.x-q.x);const a=q.d,x=q.x+Math.cos(a)*7,y=q.y+Math.sin(a)*7,al=v=>(kdHas(S)-.5)*v;q.fe=5;
if(A<0){q.cd=14;kdTir(S,x,y,a+al(.05),4.6,p,1,0);S.ev.push(['tir',x,y])}
else{S.mu--;q.cd=KD_AR[A][3];const h=c?Math.min(p,Math.hypot(c.x-q.x,c.y-q.y)):Math.min(p,95);
if(A===0)kdLance(S,x,y,q.x+Math.cos(a)*h,q.y+Math.sin(a)*h,26,24,3,1,1);else if(A===1)kdTir(S,x,y,a+al(.16),5,p,1,0);else if(A===2)kdTir(S,x,y,a,9,p,6,2,{pc:2});else if(A===3)for(let i=0;i<2;i++)kdTir(S,x,y,a+al(.5),2.6,p*(.8+kdHas(S)*.3),.34,3,{pc:9});else if(A===4)for(let i=-3;i<4;i++)kdTir(S,x,y,a+i*.1,4.8,p,1.2,0);else if(A===5)kdTir(S,x,y,a,2.7,p*1.5,0,5,{ho:1});else if(A===6)kdTir(S,x,y,a,5,150,5,6,{pe:1,mu:1});else if(A===7)kdTir(S,x,y,a,4.2,300,2,7,{re:4});else if(A===8)for(const i of[-.16,0,.16])kdTir(S,x,y,a+i,3.8,p,.8,8);
else{let u=q,n=0;const F=[],Z=[[q.x,q.y]];let v=c;while(v&&n++<4){Z.push([v.x,v.y]);if(v.k){F.push(v);kdBlesse(S,v,3,{perce:1})}else kdFrappeB(S,4);u=v;v=S.E.find(e=>!e.mort&&!e.ca&&!F.includes(e)&&Math.hypot(e.x-u.x,e.y-u.y)<60)}if(!c)Z.push([q.x+Math.cos(a)*60,q.y+Math.sin(a)*60]);S.ev.push(['zap',x,y,Z])}
if(A!==9)S.ev.push([['lance','tir','loin','flamme','pompe','fusee','arc','tir','glace'][A],x,y])}
if(A!==6)kdBruit(S,q.x,q.y,A===3?60:100);if(a0!==q.d)q.vi=12}
/* ---- un pas ---- */
/* I : dx, dy (−1…1), f tirer, g grenade, s suivre / rester */
function kdPas(S,I){if(S.fin)return;S.t++;const L=S.L,q=S.sq[0];
if(I.s){S.st=S.st?0:1;S.ev.push([S.st?'reste':'suis',q.x,q.y]);if(!S.st)S.tr=[[q.x,q.y]]}
/* chef */
let h=Math.hypot(I.dx||0,I.dy||0),dx=h>1?I.dx/h:I.dx||0,dy=h>1?I.dy/h:I.dy||0;const ca=kdC(S,q.x,q.y),v=1.28*(ca===5?.5:ca===8?.52:1);
if(ca===9){S.px+=(dx*1.55-S.px)*.045;S.py+=(dy*1.55-S.py)*.045}else{S.px=dx*v;S.py=dy*v}const ax=q.x,ay=q.y;if(Math.abs(S.px)>.02||Math.abs(S.py)>.02)kdBouge(S,q,S.px,S.py);if(ca===9){if(q.x===ax)S.px=0;if(q.y===ay)S.py=0}
const av=Math.hypot(q.x-ax,q.y-ay);q.an=av>.1?q.an+av:0;if(h>.15&&!(q.vi>0))q.d=Math.atan2(dy,dx);if(q.vi>0)q.vi--;
const u=S.tr[S.tr.length-1];if(!u||Math.hypot(u[0]-q.x,u[1]-q.y)>=3){S.tr.push([q.x,q.y]);if(S.tr.length>90)S.tr.shift()}
for(const s of S.sq){if(s.cd>0)s.cd--;if(s.iv>0)s.iv--;if(s.fe>0)s.fe--;if(s.co>0)s.co--;
/* ce que fait le sol */
const c=kdC(S,s.x,s.y);if(c===8&&L.m===1){s.bo=(s.bo||0)+1;if(s.bo>170){s.bo=90;kdTouche(S,s,1);if(S.fin)return}}else s.bo=0;if(c===14&&kdPorte(S)&&S.t%260>8){kdTouche(S,s,1);if(S.fin)return}}
if(I.f&&q.cd<=0&&ca!==5)kdArme(S,q);
if(I.g&&S.gr>0&&!(q.lg>0)&&ca!==5){S.gr--;q.lg=26;let c=kdVise(S,q.x,q.y,112,q.d),B=null,s=130;for(const o of S.O)if(o.k==='B'&&!o.ok){const e=Math.hypot(o.x-q.x,o.y-q.y);if(e<s){s=e;B=o}}if(B&&(!c||L.g==='f'&&s<95))c=B;if(!c){/* un barbelé en face */for(let i=1;i<7&&!c;i++){const x=q.x+Math.cos(q.d)*i*12,y=q.y+Math.sin(q.d)*i*12;if(kdC(S,x,y)===6)c={x,y}}}const a=c?Math.atan2(c.y-q.y,c.x-q.x):q.d,d=c?Math.hypot(c.x-q.x,c.y-q.y):72;q.d=a;q.vi=10;kdLance(S,q.x,q.y,q.x+Math.cos(a)*d,q.y+Math.sin(a)*d,34,30,4,1);S.ev.push(['lance',q.x,q.y])}if(q.lg>0)q.lg--;
if(S.t%18===1||!S.ch)S.ch=kdChamp(S,[[q.x,q.y]]);
kdSuite(S,I);
/* le soignant */
if(S.am.d&&S.t%(S.am.d>1?420:720)===0&&!S.E.some(e=>e.e===2&&Math.hypot(e.x-q.x,e.y-q.y)<160))for(const s of S.sq)if(s.hp<s.hm)s.hp++;
for(const e of S.E)if(!e.mort){kdEnnemi(S,e);if(S.fin)return}if(S.b)kdBoss(S,S.b);if(S.fin)return;kdBalles(S);if(S.fin)return;kdObjets(S);kdLieu(S);if(S.fin)return;S.E=S.E.filter(e=>!e.mort);kdBut(S)}
/* les autres : ils suivent la trace, ou gardent leur place, et tirent quand on tire ou qu’on est vu */
function kdSuite(S,I){const q=S.sq[0],n=S.tr.length;for(let i=1;i<S.sq.length;i++){const s=S.sq[i];let g=0;if(!S.st){const p=S.tr[Math.max(0,n-1-i*5)],d=Math.hypot(p[0]-s.x,p[1]-s.y),c=kdC(S,s.x,s.y),v=(c===5||c===8?.7:1.38)*(d>40?1.18:1);if(d>2.5){let a,b;if(d<30||kdVoit(S,s.x,s.y,p[0],p[1],1)){a=(p[0]-s.x)/d;b=(p[1]-s.y)/d}else{const r=kdPente(S,S.ch,s.x,s.y);a=r?r[0]:(p[0]-s.x)/d;b=r?r[1]:(p[1]-s.y)/d}const w=Math.min(v,d);kdBouge(S,s,a*w,b*w,3.4);g=w;if(!(s.vi>0))s.d=Math.atan2(b,a);
/* perdu loin derrière : il rejoint le chef */if(d>210&&S.t%60===0||kdC(S,s.x,s.y)===2){s.x=p[0];s.y=p[1]}}}s.an=g>.3?s.an+g:0;if(s.vi>0)s.vi--;
if(s.cd<=0&&kdC(S,s.x,s.y)!==5){const c=kdVise(S,s.x,s.y,106,null,!(I.f&&!S.st));if(c&&(c.k?1:1)){const f=S.am.f||0,al=.26-f*.06-kdRang(s.mi)*.018;s.d=Math.atan2(c.y-s.y,c.x-s.x);s.vi=16;s.fe=5;s.cd=46-f*6-kdRang(s.mi)*2;kdTir(S,s.x+Math.cos(s.d)*7,s.y+Math.sin(s.d)*7,s.d+(kdHas(S)-.5)*al,4.6,112,.8,0);S.ev.push(['tir2',s.x,s.y]);kdBruit(S,s.x,s.y,90)}}}}
function kdBalles(S){const q=S.sq[0];
for(const b of S.M){b.t--;if(b.ho){const c=kdVise(S,b.x,b.y,120,Math.atan2(b.vy,b.vx));if(c){const a=Math.atan2(b.vy,b.vx),d=kdAng(Math.atan2(c.y-b.y,c.x-b.x),a),v=Math.hypot(b.vx,b.vy),n=a+Math.max(-.11,Math.min(.11,d));b.vx=Math.cos(n)*v;b.vy=Math.sin(n)*v}}
const pas=Math.hypot(b.vx,b.vy)>6?2:1;for(let k=0;k<pas&&!b.f;k++){b.x+=b.vx/pas;b.y+=b.vy/pas;const c=kdC(S,b.x,b.y);if(KD_MUR[c]||c===7&&Math.hypot(b.x-b.x0,b.y-b.y0)>26&&b.k!==3){if(c===13){const i=Math.floor(b.y/KD_T)*S.W+Math.floor(b.x/KD_T);kdPose(S,i,1);const X=(Math.floor(b.x/KD_T)+.5)*KD_T,Y=(Math.floor(b.y/KD_T)+.5)*KD_T;S.R.push({x:X,y:Y,x1:X,y1:Y,t:0,T:3,r:36,d:4,m:1,ba:1});b.f=1;break}
if(b.re>0){b.re--;const X=kdC(S,b.x-b.vx/pas,b.y),Y=kdC(S,b.x,b.y-b.vy/pas);b.x-=b.vx/pas;b.y-=b.vy/pas;if(!KD_MUR[X]&&X!==7)b.vx=-b.vx;else if(!KD_MUR[Y]&&Y!==7)b.vy=-b.vy;else{b.vx=-b.vx;b.vy=-b.vy}break}
/* une tour tient sur sa case */const e=S.E.find(e=>e.k==='t'&&!e.mort&&Math.abs(e.x-b.x)<10&&Math.abs(e.y-b.y)<10);if(e){kdBlesse(S,e,b.d,{perce:1});S.ev.push(['touche',b.x,b.y]);b.f=1;break}
b.f=1;if(b.k!==5)S.ev.push(['tac',b.x,b.y]);break}
for(const e of S.E){if(e.mort||e.ca||b.pt===e.id&&e.id||b.v&&b.v.includes(S.E.indexOf(e)))continue;if(Math.abs(e.x-b.x)<7.5&&Math.abs(e.y-b.y)<8.5){if(b.k===5){b.f=1;break}const o={a:Math.atan2(b.vy,b.vx),perce:b.pe||b.k===3,muet:b.mu&&e.e<2};if(b.k===8)e.ge=Math.max(e.ge,140);kdBlesse(S,e,b.d,o);if(b.k!==3)S.ev.push(['touche',b.x,b.y]);if(b.pc>0&&--b.pc>=0){if(b.pc)(b.v=b.v||[]).push(S.E.indexOf(e));else b.f=1}else b.f=1;if(b.f)break}}
if(!b.f&&S.b&&!S.b.ca&&Math.hypot(S.b.x-b.x,S.b.y-b.y)<17){b.f=1;if(b.k!==5){kdFrappeB(S,b.d);if(!S.b)return;S.ev.push(['touche',b.x,b.y])}}}
if(b.k===5&&(b.f||b.t<=0))kdBoum(S,b.x,b.y,32,7,1);if(S.fin)return}
S.M=S.M.filter(b=>!b.f&&b.t>0);
for(const b of S.B){b.t--;b.x+=b.vx;b.y+=b.vy;const c=kdC(S,b.x,b.y);if(b.k!==4&&(KD_MUR[c]||c===7&&Math.hypot(b.x-b.x0,b.y-b.y0)>26)){b.t=0;continue}
/* les suiveurs se couchent : une balle sur deux passe au-dessus */
for(const s of S.sq)if(Math.abs(s.x-b.x)<5&&Math.abs(s.y-b.y)<6.5){if(b.p===s.n)continue;if(s!==q&&(S.t+s.n)%2){b.p=s.n;continue}if(s.iv>0)break;kdTouche(S,s,b.d);b.t=0;break}if(S.fin)return;if(b.t&&S.k&&Math.abs(S.k.x-b.x)<11&&Math.abs(S.k.y-b.y)<11){S.k.hp-=.5;b.t=0;S.ev.push(['tac',b.x,b.y])}}S.B=S.B.filter(b=>b.t>0);
for(const r of S.R){r.t++;const k=r.t/r.T;r.x=r.x0==null?r.x1:r.x0+(r.x1-r.x0)*k;r.y=r.y0==null?r.y1:r.y0+(r.y1-r.y0)*k;if(r.t>=r.T){r.f=1;kdBoum(S,r.x1,r.y1,r.r,r.d,r.m);if(r.ba&&!r.f2)for(const s of[...S.sq])if(r.m&&Math.hypot(s.x-r.x1,s.y-r.y1)<r.r-10)kdTouche(S,s,1);if(S.fin)return}}S.R=S.R.filter(r=>!r.f)}
/* ---- ennemis ---- */
const kdProche=(S,e)=>{let b=S.sq[0],d=Math.hypot(b.x-e.x,b.y-e.y);for(let i=1;i<S.sq.length;i++){const s=S.sq[i],h=Math.hypot(s.x-e.x,s.y-e.y)+34;if(h<d){d=h;b=s}}if(S.k&&(S.L.g==='k')&&Math.hypot(S.k.x-e.x,S.k.y-e.y)<d-20)b=S.k;return b};
const kdVers=(S,e,x,y,v)=>{const d=Math.hypot(x-e.x,y-e.y)||1;v=Math.min(v,d);const ok=kdBouge(S,e,(x-e.x)/d*v,(y-e.y)/d*v);e.d=Math.atan2(y-e.y,x-e.x);e.an=(e.an||0)+v;return ok},kdSuit=(S,e,v)=>{const p=kdPente(S,S.ch,e.x,e.y);if(!p)return 0;const c=kdC(S,e.x,e.y);if(c===5||c===8)v*=.6;kdBouge(S,e,p[0]*v,p[1]*v);e.d=Math.atan2(p[1],p[0]);e.an=(e.an||0)+v;return 1};
function kdEnnemi(S,e){const D=KD_E[e.k],q0=S.sq[0],loin=Math.abs(e.x-q0.x)+Math.abs(e.y-q0.y);if(e.iv>0)e.iv--;if(e.ge>0){e.ge--;return}if(loin>520&&e.e<2&&!e.of)return;e.t++;if(e.cd>0)e.cd--;
const q=kdProche(S,e),dx=q.x-e.x,dy=q.y-e.y,d=Math.hypot(dx,dy),a=Math.atan2(dy,dx),dur=S.n/100;
if('ADH'.includes(e.k)&&(e.e<2||e.ca)){if(KD_IA[e.k](S,e,{q,d,a,dur,D}))return}
if(e.k==='t')return kdTour(S,e,{q,d,a,dur});
if(e.e<2){/* yeux : un cône devant, et tout près de tous côtés */
if((S.t+S.E.indexOf(e))%4===0){let vu=0;const p=(S.L.nu&&!S.lum?58:S.L.m===3?72:96)*(e.k==='E'?1.7:1);for(const s of S.sq){const h=Math.hypot(s.x-e.x,s.y-e.y);if(h<p&&(h<17||e.k==='F'&&h<62||Math.abs(kdAng(Math.atan2(s.y-e.y,s.x-e.x),e.d))<.85)&&kdVoit(S,e.x,e.y,s.x,s.y)){vu=h<45?7:4;break}}if(S.k&&d<100&&kdVoit(S,e.x,e.y,q.x,q.y))vu=5;if(vu){e.v+=vu/(1+.35*(S.am.s||0));if(e.v>26)return kdAlerte(S,e)}else if(e.v>0)e.v-=1}
if(e.v>7){e.d+=Math.max(-.06,Math.min(.06,kdAng(a,e.d)));return}
if(e.e===1){e.bt--;if(e.bt<=0){e.e=0;return}if(D.v&&Math.hypot(e.bx-e.x,e.by-e.y)>20&&e.bt>70){if(kdVoit(S,e.x,e.y,e.bx,e.by,1))kdVers(S,e,e.bx,e.by,.6);else if(!kdSuit(S,e,.6))e.bt=60}else e.d+=Math.sin(e.t*.05)*.05;return}
if(e.pa){const p=e.pi?e.pa:[e.x0,e.y0];if(e.at>0){e.at--;return}if(Math.hypot(p[0]-e.x,p[1]-e.y)<4){e.pi=1-e.pi;e.at=70}else if(!kdVers(S,e,p[0],p[1],.42)){e.pi=1-e.pi;e.at=30}}else if(e.t%170<30)e.d+=.055*(e.t%340<170?1:-1);else if(Math.hypot(e.x0-e.x,e.y0-e.y)>30&&D.v&&!e.rf)kdVers(S,e,e.x0,e.y0,.5);return}
const vo=d<D.p*1.35&&kdVoit(S,e.x,e.y,q.x,q.y);if(vo)e.pe=0;else if(!e.rf&&++e.pe>(e.of?900:620)){e.e=1;e.bx=e.x;e.by=e.y;e.bt=120;e.v=0;return}
(KD_IA[e.k]||KD_IA.r)(S,e,{q,d,a,vo,dur,D})}
const kdCad=(S,b,dur)=>Math.round((b-dur*22)*(.8+kdHas(S)*.5));
const KD_IA={
r(S,e,{q,d,a,vo,dur,D}){if(vo&&d<D.p){if(e.vi>0){e.d=a;if(--e.vi===0){kdFeuE(S,e.x+Math.cos(a)*7,e.y+Math.sin(a)*7,a+(kdHas(S)-.5)*(.22-dur*.1),1.75+dur*.5,170);e.fe=5;S.ev.push(['tirE',e.x,e.y]);e.cd=kdCad(S,92,dur)}return}if(e.cd<=0){e.vi=18;return}e.d=a;if(d>70)kdVers(S,e,q.x,q.y,D.v);else{const s=(e.t>>6)%2?1:-1;kdBouge(S,e,-Math.sin(a)*D.v*.7*s,Math.cos(a)*D.v*.7*s);e.an=(e.an||0)+.4}e.d=a}else{e.vi=0;kdSuit(S,e,D.v*1.15)}if(e.fe>0)e.fe--},
g(S,e,{q,d,a,vo,dur,D}){if(d<D.p&&d>34){e.d=a;if(e.cd<=0){const t=52,p=.5;kdLance(S,e.x,e.y,q.x+(kdHas(S)-.5)*22,q.y+(kdHas(S)-.5)*22,t,20,2,0);e.cd=kdCad(S,165,dur);S.ev.push(['lance',e.x,e.y])}else if(d<80&&vo)kdBouge(S,e,-Math.cos(a)*D.v,-Math.sin(a)*D.v)}else if(d<=34)kdBouge(S,e,-Math.cos(a)*D.v,-Math.sin(a)*D.v);else kdSuit(S,e,D.v)},
m(S,e,{d,a,vo,dur,D}){if(!vo||d>D.p){e.ra=0;return}e.d+=Math.max(-.035,Math.min(.035,kdAng(a,e.d)));if(e.ra>0){if(--e.ra%8===0){kdFeuE(S,e.x+Math.cos(e.d)*10,e.y+Math.sin(e.d)*10,e.d+(kdHas(S)-.5)*.16,2+dur*.4,170);S.ev.push(['tirE',e.x,e.y]);e.fe=4}}else if(e.cd<=0){e.ra=40;e.cd=kdCad(S,150,dur)}if(e.fe>0)e.fe--},
/* officier : il fuit, il appelle */
o(S,e,c){const {q,d,a,vo,dur,D}=c;if(e.cr==null)e.cr=150;if(--e.cr<=0){e.cr=520;if(S.E.length<34){S.ev.push(['appel',e.x,e.y]);kdRenfort(S,2)}}if(d<78&&(!e.co||e.co<170)){e.co=(e.co||0)+1;let b=null,s=-1e9;for(let k=0;k<8;k++){const u=k*Math.PI/4;if(!kdLibre(S,e.x+Math.cos(u)*14,e.y+Math.sin(u)*14,4))continue;const v=Math.hypot(e.x+Math.cos(u)*14-q.x,e.y+Math.sin(u)*14-q.y)+(k===e.dk?6:0);if(v>s){s=v;b=k}}if(b!=null){e.dk=b;kdBouge(S,e,Math.cos(b*Math.PI/4)*D.v,Math.sin(b*Math.PI/4)*D.v);e.an=(e.an||0)+D.v;e.d=b*Math.PI/4;if(e.cd<=0&&vo){e.d=a;kdFeuE(S,e.x,e.y,a+(kdHas(S)-.5)*.2,2+dur*.4,170);S.ev.push(['tirE',e.x,e.y]);e.cd=kdCad(S,80,dur)}return}}if(e.co>0&&e.t%3===0)e.co--;if(vo)KD_IA.r(S,e,c);else e.d=a},
/* 0 : caché contre les arbres */
A(S,e,{q,d,a,dur,vo}){if(e.ca){if(d<78&&kdVoit(S,e.x,e.y,q.x,q.y)){if(!e.so){e.so=1;e.vi=26;S.ev.push(['feuille',e.x,e.y])}if(--e.vi<=0){e.ca=0;e.e=2;e.pe=0;e.d=a;for(const i of[-.2,0,.2])kdFeuE(S,e.x,e.y,a+i,1.9+dur*.4,150);S.ev.push(['tirE',e.x,e.y]);e.cd=70}}return 1}if(e.e<2)return 0;if(vo&&d<112){e.d=a;if(e.cd<=0){for(const i of[-.17,0,.17])kdFeuE(S,e.x,e.y,a+i,1.8+dur*.4,150);S.ev.push(['tirE',e.x,e.y]);e.cd=kdCad(S,125,dur)}}else kdSuit(S,e,.6)},
/* 1 : tourne autour en tirant */
B(S,e,{q,d,a,vo,dur,D}){if(e.ca2==null)e.ca2=e.d;if(e.dm>0)e.dm--;else{const s=(e.t>>8)%2?1:-1;e.vz=d>95?a:a+s*1.45;e.dm=22}e.ca2+=Math.max(-.075,Math.min(.075,kdAng(e.vz,e.ca2)));e.d=e.ca2;const x=e.x,y=e.y;if(!kdBouge(S,e,Math.cos(e.d)*D.v,Math.sin(e.d)*D.v)||Math.hypot(e.x-x,e.y-y)<.5){e.ca2+=.5;e.vz=e.ca2;e.dm=14}e.an=(e.an||0)+2;if(!vo&&d>130&&kdPente(S,S.ch,e.x,e.y)){const p=kdPente(S,S.ch,e.x,e.y);e.vz=Math.atan2(p[1],p[0]);e.dm=6}if(vo&&e.cd<=0&&d<112){kdFeuE(S,e.x,e.y,a+(kdHas(S)-.5)*.3,1.9+dur*.4,150);S.ev.push(['tirE',e.x,e.y]);e.cd=kdCad(S,72,dur)}},
/* 2 : court en zigzag, puis s’arrête et tire deux fois */
C(S,e,{q,d,a,vo,dur,D}){e.ph=(e.ph||0)+1;const c=e.ph%150;if(c<80){e.gl=1;const s=c%40<20?.8:-.8;if(vo){if(!kdBouge(S,e,Math.cos((d>60?a:a+2)+s)*D.v,Math.sin((d>60?a:a+2)+s)*D.v))e.ph+=6;e.d=(d>60?a:a+2)+s}else kdSuit(S,e,D.v)}else{e.gl=0;e.d=a;if(vo&&(c===102||c===122)){kdFeuE(S,e.x,e.y,a+(kdHas(S)-.5)*.14,2.1+dur*.4,160);S.ev.push(['tirE',e.x,e.y])}}},
/* 3 : sous l’eau, sort, tire, replonge ailleurs */
D(S,e,{q,d,a,dur}){e.ph=(e.ph||0)+1;if(e.ca){if(d<112&&e.ph>90&&kdVoit(S,e.x,e.y,q.x,q.y)){e.ca=0;e.ph=0;e.e=2;e.pe=0;S.ev.push(['plouf',e.x,e.y])}else if(e.vx!=null){const h=Math.hypot(e.vx-e.x,e.vy-e.y);if(h>3){const x=e.x+(e.vx-e.x)/h*.9,y=e.y+(e.vy-e.y)/h*.9;if(kdC(S,x,y)===5){e.x=x;e.y=y}else e.vx=null}else e.vx=null}return 1}e.d=a;if(e.ph===26||e.ph===50||e.ph===74){kdFeuE(S,e.x,e.y,a+(kdHas(S)-.5)*.16,1.9+dur*.4,160);S.ev.push(['tirE',e.x,e.y])}if(e.ph>110){e.ca=1;e.ph=0;S.ev.push(['plouf',e.x,e.y]);for(let i=0;i<14;i++){const u=kdHas(S)*7,r=20+kdHas(S)*60,x=e.x+Math.cos(u)*r,y=e.y+Math.sin(u)*r;if(kdC(S,x,y)===5){e.vx=x;e.vy=y;break}}}return 1},
/* 4 : rayon rouge, puis un coup rapide */
E(S,e,{q,d,a,vo,dur}){if(!vo||d>205){e.la=0;return}if(e.cd>0){e.la=0;e.d=a;return}e.la=(e.la||0)+1;if(e.la<70-dur*14)e.d+=Math.max(-.045,Math.min(.045,kdAng(a,e.d)));if(e.la>92-dur*14){kdFeuE(S,e.x,e.y,e.d,5.5,230,2,1);S.ev.push(['loin',e.x,e.y]);e.la=0;e.cd=kdCad(S,120,dur)}},
/* 5 */
F(S,e,{q,d,a,vo,D}){if(d<11){if(e.cd<=0){if(q===S.k)q.hp-=.5;else kdTouche(S,q,1);S.ev.push(['mord',e.x,e.y]);e.cd=62;e.re=20}}if(e.re>0){e.re--;kdBouge(S,e,-Math.cos(a)*1.2,-Math.sin(a)*1.2,3);return}if(vo&&kdVoit(S,e.x,e.y,q.x,q.y,1))kdVers(S,e,q.x,q.y,D.v);else kdSuit(S,e,D.v)},
/* 6 : bouclier devant, il tourne lentement */
G(S,e,{q,d,a,vo,dur,D}){const t=kdAng(a,e.d);e.d+=Math.max(-.022,Math.min(.022,t));if(!vo){const p=kdPente(S,S.ch,e.x,e.y);if(p){kdBouge(S,e,p[0]*D.v,p[1]*D.v);e.an=(e.an||0)+D.v;e.d+=Math.max(-.05,Math.min(.05,kdAng(Math.atan2(p[1],p[0]),e.d)))}return}if(d>40){kdBouge(S,e,Math.cos(a)*D.v,Math.sin(a)*D.v);e.an=(e.an||0)+D.v}if(e.cd<=0&&Math.abs(t)<.3&&d<110){kdFeuE(S,e.x+Math.cos(a)*8,e.y+Math.sin(a)*8,a+(kdHas(S)-.5)*.2,1.8+dur*.4,150);S.ev.push(['tirE',e.x,e.y]);e.cd=kdCad(S,88,dur)}},
/* 7 : sous terre, puis dynamite */
H(S,e,{q,d,a,dur,D}){e.ph=(e.ph||0)+1;if(e.ca){if(d>210)return 1;if(d>62||e.ph<100||KD_SOL[kdC(S,e.x,e.y)]){if(d>50){/* il passe sous tout */e.x+=Math.cos(a)*D.v;e.y+=Math.sin(a)*D.v}if(e.t%9===0)S.ev.push(['terre',e.x,e.y]);if(e.ph>400&&d<=62&&KD_SOL[kdC(S,e.x,e.y)]){e.x+=Math.cos(a+1.6)*D.v;e.y+=Math.sin(a+1.6)*D.v}}else{e.ca=0;e.ph=0;e.e=2;e.pe=0;S.ev.push(['sort',e.x,e.y])}return 1}e.d=a;if(e.ph===30||e.ph===70&&S.n>74)kdLance(S,e.x,e.y,q.x,q.y,58,26,2,0,2);if(e.ph>125){e.ca=1;e.ph=0;S.ev.push(['terre',e.x,e.y])}return 1},
/* 8 */
I(S,e,{q,d,a,vo,dur,D}){if(e.ra>0){e.ra--;e.d+=Math.max(-.03,Math.min(.03,kdAng(a,e.d)));if(e.ra%4===0)kdFeuE(S,e.x+Math.cos(e.d)*8,e.y+Math.sin(e.d)*8,e.d+(kdHas(S)-.5)*.5,1.7,62,1,3);if(e.ra%16===0)S.ev.push(['flamme',e.x,e.y]);return}if(vo&&d<54&&e.cd<=0){e.ra=54;e.cd=120;return}e.d=a;if(d>34){if(vo&&kdVoit(S,e.x,e.y,q.x,q.y,1))kdVers(S,e,q.x,q.y,D.v+dur*.12);else kdSuit(S,e,D.v)}},
/* 9 */
J(S,e,{q,d,a,vo,dur,D}){if(e.ra>0){e.ra--;e.d+=Math.max(-.02,Math.min(.02,kdAng(a,e.d)));if(e.ra<80&&e.ra%6===0){kdFeuE(S,e.x+Math.cos(e.d)*10,e.y+Math.sin(e.d)*10,e.d+(kdHas(S)-.5)*.2,2.2,180);S.ev.push(['tirE',e.x,e.y]);e.fe=4}if(e.fe>0)e.fe--;return}if(vo&&d<125){e.d=a;if(e.cd<=0){e.ra=118;e.cd=230;S.ev.push(['tourne',e.x,e.y]);return}}if(!vo||d>60)kdSuit(S,e,D.v)}};
/* tour : son faisceau balaie ; pris dedans, l’alerte sonne et elle tire */
function kdTour(S,e,{q,d,a,dur}){if(e.e<2){e.d=e.a0+Math.sin((e.t+(e.x|0))*.011)*1.15;if(S.t%3===0)for(const s of S.sq){const h=Math.hypot(s.x-e.x,s.y-e.y);if(h<e.po&&Math.abs(kdAng(Math.atan2(s.y-e.y,s.x-e.x),e.d))<.24&&kdVoitT(S,e,s)){e.v+=4;if(e.v>24*(1+.35*(S.am.s||0))){kdAlerte(S,e);kdBruit(S,s.x,s.y,190);S.ev.push(['sirene',e.x,e.y]);return}break}}if(e.v>0&&S.t%6===0)e.v--;return}
const vo=d<e.po+20&&kdVoitT(S,e,q);if(vo){e.pe=0;e.d+=Math.max(-.05,Math.min(.05,kdAng(a,e.d)));if(e.cd<=0){kdFeuE(S,e.x,e.y+9,Math.atan2(q.y-e.y-9,q.x-e.x)+(kdHas(S)-.5)*.2,1.9+dur*.4,180,1,4);S.ev.push(['tirE',e.x,e.y]);e.cd=kdCad(S,88,dur)}}else if(++e.pe>300){e.e=0;e.v=0}}
/* du haut de la tour on voit par-dessus ce qui la touche */
const kdVoitT=(S,e,s)=>{const d=Math.hypot(s.x-e.x,s.y-e.y)||1;return d<20||kdVoit(S,e.x+(s.x-e.x)/d*18,e.y+(s.y-e.y)/d*18,s.x,s.y)};
/* renforts : hors de vue, mais pas loin en marchant */
function kdRenfort(S,n,t){const q=S.sq[0],C=[],D=S.ch||kdChamp(S,[[q.x,q.y]]);for(let i=0;i<D.length;i++)if(D[i]>130&&D[i]<250&&(S.G[i]===0||S.G[i]===1||S.G[i]===12||S.G[i]===16)){const x=(i%S.W+.5)*KD_T,y=(Math.floor(i/S.W)+.5)*KD_T;if(Math.abs(x-q.x)>125||Math.abs(y-q.y)>210||!kdVoit(S,x,y,q.x,q.y))C.push([x,y])}if(!C.length)return 0;for(let k=0;k<n;k++){const [x,y]=C[Math.floor(kdHas(S)*C.length)],p=S.L.W0,z=t&&(!k||!'GIJ'.includes(t))?t:(kdHas(S)<('GIJ'.includes(p)?.14:.3)?p:kdHas(S)<.2?'g':'r'),e=kdNe(S,{k:'ADHE'.includes(z)?'r':z,x,y,rf:1});e.e=2;e.pe=0;S.E.push(e)}return n}
/* ---- grand adversaire ---- */
function kdBoss(S,b){const B=KD_BO[b.m],q=S.sq[0],dx=q.x-b.x,dy=q.y-b.y,d=Math.hypot(dx,dy),a=Math.atan2(dy,dx),f=1-b.hp/b.hm,dur=S.n/100;b.t++;if(b.iv>0)b.iv--;const vol=B.mv==='v';
if(f>.5&&!b.ph){b.ph=1;S.ev.push(['phase',b.x,b.y])}const v=(b.ph?1.3:1);
if(b.t<50)return;
/* déplacement */
if(B.mv==='r'&&!b.fg){if(d>74||!kdVoit(S,b.x,b.y,q.x,q.y)){const p=kdPente(S,S.ch,b.x,b.y);if(p)kdBouge(S,b,p[0]*.42*v,p[1]*.42*v,6)}else if(b.t%400<120)kdBouge(S,b,-Math.sin(a)*.4,Math.cos(a)*.4,6)}
else if(vol){const u=b.t*.011*v,x=q.x+Math.cos(u)*78,y=q.y+Math.sin(u*1.3)*74-20;b.x+=Math.max(-1.1,Math.min(1.1,(x-b.x)*.03))*v;b.y+=Math.max(-1.1,Math.min(1.1,(y-b.y)*.03))*v}
else if(B.mv==='c'){if(b.ch>0){b.ch--;const x=b.x,y=b.y;kdBouge(S,b,b.vx,b.vy,7);if(Math.hypot(b.x-x,b.y-y)<1){b.ch=0;b.so=110;S.ev.push(['craque',b.x,b.y]);S.ev.push(['secoue',b.x,b.y])}}else if(b.so>0)b.so--;else if(b.pc>0){b.d=a;if(--b.pc===0){b.vx=Math.cos(a)*3*v;b.vy=Math.sin(a)*3*v;b.ch=70}}else if(b.t%260===0){b.pc=44;S.ev.push(['tourne',b.x,b.y])}else if(d>90){const p=kdPente(S,S.ch,b.x,b.y);if(p)kdBouge(S,b,p[0]*.45,p[1]*.45,6)}}
else if(B.mv==='t'){b.pt=(b.pt||0)+1;if(!b.ca&&b.pt>330){b.ca=1;b.pt=0;S.ev.push(['terre',b.x,b.y])}else if(b.ca){if(b.pt<110){if(d>6){b.x+=dx/d*1.15;b.y+=dy/d*1.15}if(b.pt%8===0)S.ev.push(['terre',b.x,b.y])}else if(b.pt>=150){if(!kdLibre(S,b.x,b.y,6)){const p=[...Array(16)].map((_,i)=>[b.x+Math.cos(i*.4)*(18+i*2),b.y+Math.sin(i*.4)*(18+i*2)]).find(p=>kdLibre(S,p[0],p[1],6));if(p)[b.x,b.y]=p}b.ca=0;b.pt=0;S.ev.push(['sort',b.x,b.y]);S.ev.push(['secoue',b.x,b.y]);for(const s of[...S.sq])if(Math.hypot(s.x-b.x,s.y-b.y)<24)kdTouche(S,s,2);for(let i=0;i<10;i++)kdFeuE(S,b.x,b.y,i*.628,1.4,150);if(S.fin)return}return}}
if(b.ca)return;if(!vol&&B.mv!=='c'||!b.ch)if(!b.la)b.d+=Math.max(-.05,Math.min(.05,kdAng(a,b.d)));
/* écrasé */
if(!vol)for(const s of[...S.sq])if(Math.hypot(s.x-b.x,s.y-b.y)<18){kdTouche(S,s,b.ch>0?2:1);if(S.fin)return;const u=Math.atan2(s.y-b.y,s.x-b.x);kdBouge(S,s,Math.cos(u)*5,Math.sin(u)*5)}
/* attaques, l’une après l’autre, avec un temps de repos */
if(b.so>0)return;b.at=(b.at||0)+1;const per=Math.round((190-dur*30)/v),k=B.at[Math.floor(b.t/per)%B.at.length],c=b.t%per;
const feu=(an,vi,p,t)=>kdFeuE(S,b.x+Math.cos(an)*15,b.y+Math.sin(an)*15,an,vi,p||210,1,t||(vol?4:0));
if(k==='ev'&&(c===20||c===54||b.ph&&c===88)){const n=b.ph?4:3;for(let i=-n;i<=n;i++)feu(a+i*.2+(c===54?.1:0),1.7+dur*.35);S.ev.push(['pompe',b.x,b.y])}
else if(k==='ra'&&c<90&&c%9===0){feu(a+Math.sin(c*.2)*.35,2.1+dur*.3);S.ev.push(['tirE',b.x,b.y])}
else if(k==='sp'&&c<110&&c%(b.ph?7:9)===0){for(const i of[0,Math.PI])feu(c*.13+i+b.t*.001,1.35);if(c%27===0)S.ev.push(['tirE',b.x,b.y])}
else if(k==='ob'&&c>10&&c%26===0&&c<(b.ph?120:92)){kdLance(S,b.x,b.y,q.x+S.px*26+(kdHas(S)-.5)*34,q.y+S.py*26+(kdHas(S)-.5)*34,62,25,2,0);S.ev.push(['lance',b.x,b.y])}
else if(k==='mi'&&(c===30||c===70)){if(S.O.filter(o=>o.k==='M').length<14)for(let i=0;i<2;i++){const x=b.x+(kdHas(S)-.5)*90,y=b.y+(kdHas(S)-.5)*90;if(kdLibre(S,x,y,4)&&Math.hypot(x-q.x,y-q.y)>34)S.O.push({k:'M',x,y})}}
else if(k==='ro'&&(c===20||c===46||c===72)){feu(a+(c-46)*.02,2.5,240,2);S.ev.push(['fusee',b.x,b.y])}
else if(k==='fl'&&c<92&&c>24&&c%4===0){feu(b.d+(kdHas(S)-.5)*.6,1.9,84,3);if(c%15===0)S.ev.push(['flamme',b.x,b.y])}
else if(k==='tr'&&c===30&&S.E.length<(b.ph?6:4)){kdRenfort(S,2);S.ev.push(['appel',b.x,b.y])}
else if(k==='la'){if(c===4){b.la=1;b.lt=0;b.d=a-.55*((b.t/per|0)%2?1:-1);b.ls=(b.t/per|0)%2?.0135:-.0135;S.ev.push(['tourne',b.x,b.y])}}
if(b.la){b.lt++;if(b.lt>50){b.d+=b.ls*v;if(b.lt%14===0)S.ev.push(['rayon',b.x,b.y]);for(const s of[...S.sq]){const X=s.x-b.x,Y=s.y-b.y,l=X*Math.cos(b.d)+Y*Math.sin(b.d),w=Math.abs(-X*Math.sin(b.d)+Y*Math.cos(b.d));if(l>0&&w<6&&l<240&&kdVoit(S,b.x+Math.cos(b.d)*18,b.y+Math.sin(b.d)*18,s.x,s.y)){kdTouche(S,s,1);if(S.fin)return}}}if(b.lt>140)b.la=0}}
/* ---- objets : k = d pièces, h soin, g grenades, a arme, M mine, B entrepôt, P prisonnier, W documents, L machine de lumière, C charge à poser, D dépôt de grenades, T tombe ---- */
function kdObjets(S){const q=S.sq[0];for(const o of S.O){if(o.ok&&o.k!=='P')continue;const d=Math.hypot(o.x-q.x,o.y-q.y);
if(o.k==='d'||o.k==='h'||o.k==='g'||o.k==='a'||o.k==='W'){if(d<13||o.k==='d'&&d<30&&(o.x+=(q.x-o.x)*.12,o.y+=(q.y-o.y)*.12,0)){if(o.k==='h'){if(S.sq.every(s=>s.hp>=s.hm))continue;for(const s of S.sq)s.hp=Math.min(s.hm,s.hp+o.v)}else if(o.k==='d')S.co+=o.v;else if(o.k==='g')S.gr=Math.min(12,S.gr+o.v);else if(o.k==='a'){S.ar=o.v;S.mu=KD_AR[o.v][2]}else S.ob++;o.ok=1;S.ev.push(['don',o.x,o.y,o.k])}}
else if(o.k==='M'){if(o.bo>0){if(--o.bo===0){o.ok=1;kdBoum(S,o.x,o.y,28,4,0);if(S.fin)return}}else{o.vu=d<56?1:0;for(const s of S.sq)if(Math.hypot(o.x-s.x,o.y-s.y)<9){o.bo=20;S.ev.push(['bip',o.x,o.y]);break}}}
else if(o.k==='D'){if(o.re>0)o.re--;else if(d<15&&S.gr<4){S.gr=Math.max(S.gr,5);o.re=600;S.ev.push(['don',o.x,o.y,'g'])}}
else if(o.k==='P'){if(o.ok===2)continue;if(!o.ok){if(d<14){o.ok=1;o.rg=S.O.filter(p=>p.k==='P'&&p.ok).length;S.ev.push(['libre',o.x,o.y]);S.ob++}}else{const i=S.sq.length+o.rg-1,p=Math.hypot(q.x-S.L.ex[0],q.y-S.L.ex[1])<46?S.L.ex:S.tr[Math.max(0,S.tr.length-1-(S.st?1:i)*5)],h=Math.hypot(p[0]-o.x,p[1]-o.y);if(h>3){let a=(p[0]-o.x)/h,b=(p[1]-o.y)/h;if(h>30&&!kdVoit(S,o.x,o.y,p[0],p[1],1)){const r=kdPente(S,S.ch,o.x,o.y);if(r)[a,b]=r}kdBouge(S,o,a*Math.min(h,1.4),b*Math.min(h,1.4),3.2);o.an=(o.an||0)+1;o.d=Math.atan2(b,a);if(h>220&&S.t%60===0){o.x=p[0];o.y=p[1]}}else o.an=0;if(Math.hypot(o.x-S.L.ex[0],o.y-S.L.ex[1])<30){o.ok=2;S.sv=(S.sv||0)+1;S.co+=8;S.ev.push(['sauve',o.x,o.y])}}}
else if(o.k==='L'||o.k==='C'){if(d<17){o.p=(o.p||0)+1;if(o.p%12===1)S.ev.push(['bip',o.x,o.y]);if(o.p>=80){o.ok=1;S.ob++;S.ev.push([o.k==='L'?'lumiere':'pose',o.x,o.y])}}else if(o.p>0)o.p--}
else if(o.k==='B'&&o.sp&&S.t%Math.round(560-S.n*2)===o.sp&&S.E.length<30&&d<230&&(o.nb||0)<5){o.nb=(o.nb||0)+1;for(const [a,b] of[[0,20],[0,-20],[20,0],[-20,0]])if(kdLibre(S,o.x+a,o.y+b,4)){const e=kdNe(S,{k:'r',x:o.x+a,y:o.y+b,rf:1});if(d<120){e.e=2;e.pe=0}else e.e=0;S.E.push(e);S.ev.push(['porte',o.x,o.y]);break}}}
S.O=S.O.filter(o=>!(o.ok&&'dhgaM'.includes(o.k))&&!(o.k==='d'&&S.t-o.t0>1500))}
/* ce que le lieu ajoute */
function kdLieu(S){const L=S.L,q=S.sq[0];if(L.m===8&&S.t%Math.round(250-S.n*.6)===0&&S.t>200){const x=q.x+(kdHas(S)-.5)*120,y=q.y+(kdHas(S)-.5)*130;if(!KD_SOL[kdC(S,x,y)])S.R.push({x,y,x1:x,y1:y,t:0,T:86,r:22,d:2,m:0,k:3})}
if(L.ra)for(const r of L.ra){const x=kdChariot(S,r);if(x==null)continue;for(const s of[...S.sq])if(Math.abs(s.x-(r.h?x:r.p))<12&&Math.abs(s.y-(r.h?r.p:x))<12){kdTouche(S,s,2);if(S.fin)return}for(const e of S.E)if(!e.mort&&!e.ca&&!e.of&&Math.abs(e.x-(r.h?x:r.p))<11&&Math.abs(e.y-(r.h?r.p:x))<11)kdMeurt(S,e)}
if(S.vu&&L.g==='w'){if(--S.rt<=0){S.rt=1500;if(S.E.length<30)kdRenfort(S,2+Math.floor(S.n/40))}}}
/* wagonnet : où il est maintenant (null : pas encore là) ; il s’entend une seconde avant */
const kdChariot=(S,r)=>{const T=r.T,c=(S.t+r.o)%T,v=2.6,l=r.b-r.a;return c*v>l?null:r.s>0?r.a+c*v:r.b-c*v};
/* ---- but ---- */
function kdFini(S){S.fin='ok';let e=1;if(!S.mt.length)e|=2;const m=S.L.m3;if(m==='s'?!S.vu:S.t<=S.L.tp*60)e|=4;S.es=e;S.co+=10+Math.floor(S.n/5);S.ev.push(['ok',S.sq[0].x,S.sq[0].y])}
function kdBut(S){const L=S.L,g=L.g,q=S.sq[0],fin=Math.hypot(q.x-L.ex[0],q.y-L.ex[1])<20;
if(g==='t'){if(!S.E.some(e=>!e.rf))kdFini(S)}else if(g==='o'){const k=S.E.filter(e=>e.of).length;S.ob=L.nb-k;if(!k)kdFini(S)}
else if(g==='f'){if(S.ob>=L.nb)kdFini(S)}
else if(g==='a'){if((S.sv||0)>=L.nb)kdFini(S)}
else if(g==='w'){if(S.ob>=1){if(!S.ob0){S.ob0=1;S.ev.push(['sors',L.ex[0],L.ex[1]])}if(fin)kdFini(S)}}
else if(g==='l'){if(S.ob>=L.nb){if(!S.lum){S.lum=1;S.ev.push(['sors',L.ex[0],L.ex[1]]);kdRenfort(S,3)}if(fin)kdFini(S)}}
else if(g==='q'){if(S.ob>=L.nb){if(!S.tm){S.tm=L.dl*60;S.ev.push(['sirene',q.x,q.y]);S.ev.push(['sors',L.ex[0],L.ex[1]]);kdRenfort(S,3)}if(fin)kdFini(S);else if(--S.tm<=0){S.fin='temps';S.ev.push(['mort',q.x,q.y])}}}
else if(g==='s'){const d=Math.hypot(q.x-L.z[0],q.y-L.z[1])<L.z[2];if(d)S.ob++;if(!S.vg)S.vg=1;if(d&&S.ob>60||S.vg>1){S.nx--;if(S.nx<=0&&S.ob<L.nb*60-240){S.vg++;S.nx=Math.round(420-S.n*.7);if(S.E.length<9+S.n/20)kdRenfort(S,2+Math.floor((S.n+S.vg*4)/48),S.vg%4===0?L.W0:0);/* tous les trois assauts, on nous envoie de quoi tenir */if(S.vg%3===0)S.O.push({k:S.vg%2?'h':'g',x:L.z[0]+(kdHas(S)-.5)*30,y:L.z[1]+(kdHas(S)-.5)*30,v:3,t0:S.t});S.ev.push(['vague',q.x,q.y,S.vg-1])}}if(S.ob>=L.nb*60)kdFini(S)}
else if(g==='k'){const k=S.k,V=L.voie,p=V[k.i+1];if(k.hp<=0){S.fin='camion';S.ev.push(['boum',k.x,k.y,40]);return}if(!p)return kdFini(S);const pres=Math.hypot(q.x-k.x,q.y-k.y)<95,gene=S.E.some(e=>e.e===2&&!e.ca&&Math.hypot(e.x-k.x,e.y-k.y)<112&&(kdVoit(S,e.x,e.y,k.x,k.y)||Math.hypot(e.x-k.x,e.y-k.y)<40));k.ar=pres?gene?2:0:1;if(!k.ar){const d=Math.hypot(p[0]-k.x,p[1]-k.y),v=.62;k.d+=Math.max(-.07,Math.min(.07,kdAng(Math.atan2(p[1]-k.y,p[0]-k.x),k.d)));if(d<=v){k.x=p[0];k.y=p[1];k.i++;if(k.i%14===0&&k.i<V.length-8&&S.E.length<14)kdRenfort(S,1+Math.floor(S.n/30))}else{k.x+=(p[0]-k.x)/d*v;k.y+=(p[1]-k.y)/d*v}}}}
