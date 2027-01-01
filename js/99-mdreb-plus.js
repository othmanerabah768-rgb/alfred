/* المدرّب : marché approfondi (clause, paiement en plusieurs fois, échange, part sur la revente, dernier jour), événements à choix, et défis courts. Aucun écran ici.
   Tout est facultatif dans une carrière : ce qui manque vaut « rien », les carrières commencées avant continuent.
   M.dtc paiements à venir [{an,s,x,n}] ; M.sv suites d’un choix [{an,s,f,d}] ; M.evv {événement: année} ; S.dl dernier jour du marché ; p.cl clause d’un joueur de l’entraîneur ; p.sv [club, %] part sur la prochaine vente ; S.df défi en cours. */
/* ================= marché ================= */
const mdApres=(S,o)=>o.an<S.an||o.an===S.an&&o.s<=S.s;
/* clause de départ : tous les joueurs d’un club espagnol, quatre sur dix ailleurs ; toujours la même pour un joueur */
function mdClause(S,i){const p=S.J[i];if(!p||p.k<0||p.ln>=0||p.jn)return 0;if(p.k===S.me.c)return p.cl||0;const h=mdH('c'+p.n+p.b)%100;return S.C[p.k].p==='ESP'||h<40?Math.round(mdVal(S,p)*(1.7+h%10*.09)):0}
/* payer la clause : le club n’a rien à dire, le joueur si */
function mdClausePeut(S,i){const x=mdClause(S,i),E=mdEq(S,S.me.c);if(!x)return'ما عندوش الشرط الجزائي';if(!mdMarche(S.s))return'الميركاتو مسدود';if(E.length>=34)return'عندك 34 لاعب';if(x>S.C[S.me.c].bal)return'خاصك '+mdSous(x);return''}
const mdDette=S=>(S.me.dtc||[]).reduce((a,o)=>a+o.x,0);
/* ce que vaut un de nos joueurs pour le club vendeur : rien s’il est trop fort ou trop faible pour lui */
function mdCredit(S,i,j){const p=S.J[j],v=S.J[i];if(!p||!v||v.k<0||p.k!==S.me.c||p.ln>=0||p.jn)return 0;const d=p.r-S.C[v.k].s;return d<-7||d>8?0:Math.round(mdVal(S,p)*.85)}
function mdPaieDettes(S){const M=S.me;if(M.dtc&&M.dtc.length)M.dtc=M.dtc.filter(o=>{if(!mdApres(S,o))return true;mdFin(S,'شرا اللاعبين',-o.x);mdDis(S,'info','خلصتو دفعة ديال '+o.n+': '+mdSous(o.x)+'.',{});return false})}
/* un club riche lève la clause d’un de nos joueurs */
function mdClauseIA(S){const M=S.me;for(const i of mdEq(S,M.c).slice()){const p=S.J[i];if(!p.cl||p.ln>=0||mdEq(S,M.c).length<18||mdVal(S,p)*1.15<p.cl||mdR(S)>.14)continue;const C=S.C.map((_,k)=>k).filter(k=>k!==M.c&&S.C[k].s>p.r-5&&S.C[k].s>=S.C[M.c].s-2&&S.C[k].bal>p.cl);if(!C.length)continue;const k=C[mdE(S,C.length)],x=p.cl;mdVente(S,i,k,x);M.fin['بيع اللاعبين']=(M.fin['بيع اللاعبين']||0)+x;S.tr[0][6]=1;mdDis(S,'grave',mdCN(S.C[k])+' خلصو الشرط الجزائي ديال '+mdPN(p)+' ('+mdSous(x)+') ومشا. ما كان ما يدار.',{});return}}
/* ---- dernier jour : cinq heures, des affaires et des offres qui ne reviennent pas ---- */
const mdLimite=S=>!S.nat&&(S.s===5||S.s===49),mdDl=S=>S.dl&&S.dl.an===S.an&&S.dl.s===S.s?S.dl:null,MD_HE=['19:00','20:00','21:00','22:00','23:00'];
function mdDlHeure(S){const M=S.me,c=S.C[M.c];let d=mdDl(S);if(!d)d=S.dl={an:S.an,s:S.s,h:-1,of:[],vu:[]};if(d.h>=4){d.h=5;d.of=[];return d}d.h++;d.of=[];
const V=[];S.J.forEach((p,i)=>{if(!p||p.k<0||p.k===M.c||p.ln>=0||p.jn||p.r<c.s-3||p.r>c.s+5||d.vu.includes(i)||!mdMini(mdEq(S,p.k))||S.C[p.k].s>c.s+10)return;const x=mdPrix(S,i);if(x*.7<=Math.max(c.bal,0)*1.1)V.push([i,x])});mdMele(S,V);for(const[i,x]of V){if(d.of.length>1)break;if(mdVeut(S,i).non)continue;d.of.push({t:'b',i,x:Math.round(x*(.62+mdR(S)*.2)),p:x});d.vu.push(i)}
if(mdR(S)<.45){const P=S.J.map((_,i)=>i).filter(i=>!d.vu.includes(i)&&mdPretable(S,i));if(P.length){const i=P[mdE(S,P.length)];d.of.push({t:'p',i});d.vu.push(i)}}
if(mdR(S)<.6&&mdEq(S,M.c).length>18){const L=mdEq(S,M.c).filter(i=>S.J[i].ln<0&&!d.vu.includes(i)).sort((a,b)=>S.J[b].r-S.J[a].r).slice(0,16),i=L[mdE(S,L.length)];if(i!=null){const p=S.J[i],v=mdVal(S,p),C=S.C.map((_,k)=>k).filter(k=>k!==M.c&&S.C[k].s>p.r-6&&S.C[k].s<p.r+8&&S.C[k].bal>v*1.2);if(C.length){d.of.push({t:'v',i,k:C[mdE(S,C.length)],x:Math.round(v*(1.1+mdR(S)*.5))});d.vu.push(i)}}}return d}
/* ================= événements =================
   Un événement : si(S) rend ses données, ou rien s’il n’a pas lieu d’être ; t(S,d) ce qu’on lit ; c choix [texte, ce qu’on en sait d’avance, effet(S,d) qui rend la suite en une phrase]. Le même ne revient pas dans la saison. */
const mdU=S=>mdBud(S.C[S.me.c].s),mdMoral=(S,x)=>mdEq(S,S.me.c).forEach(i=>S.J[i].m=mdB(S.J[i].m+x,10,100)),mdArg=(S,x)=>mdFin(S,'الأحداث',Math.round(x)),mdCf=(S,x)=>{S.me.cf=mdB(S.me.cf+x,0,100)};
const mdPts=(S,n)=>{const k=S.me.c,K=S.K[S.C[k].l];K.t[k][6]-=n;K.pn=K.pn||{};K.pn[k]=(K.pn[k]||0)+n},mdSuite=(S,n,f,d)=>{(S.me.sv=S.me.sv||[]).push({an:S.an,s:S.s+n,f,d})};
const mdForts=(S,n)=>mdEq(S,S.me.c).filter(i=>S.J[i].ln<0&&!S.J[i].ij).sort((a,b)=>S.J[b].r-S.J[a].r).slice(0,n),mdNo=(S,L)=>L.map(i=>mdPN(S.J[i])).join('، ');
const mdEnCours=S=>S.s>8&&S.s<70;
const MD_EV={
malades:{si:S=>{const L=mdMele(S,mdForts(S,14)).slice(0,5);return L.length>4&&mdEnCours(S)?{L}:null},t:(S,d)=>'🤒 فيروس دخل للفرقة: '+mdNo(S,d.L)+' مراض.',c:[
['راحة ليهم كاملين','كيغيبو سيمانة، وكيرجعو صحاح',(S,d)=>{d.L.forEach(i=>{const p=S.J[i];if(p)p.ij=Math.max(p.ij,2)});return'رتاحو، وغادي يرجعو من هنا سيمانة.'}],
['يلعبو بالدوا','حاضرين، ولكن عيانين وممكن يتضربو',(S,d)=>{d.L.forEach(i=>{const p=S.J[i];if(p)p.f=Math.max(40,p.f-28)});if(mdR(S)<.4){const i=d.L[mdE(S,d.L.length)];S.J[i].ij=8;return mdPN(S.J[i])+' زاد عليه الحال: شهر بلا لعب.'}return'دازت على خير، ولكن اللياقة طاحت.'}],
['جيب طبيب خاص','كيرجعو نيشان، بالفلوس',S=>{mdArg(S,-mdU(S)*.07);return'الطبيب خدم خدمتو: كلشي حاضر.'}]]},
blessures:{si:S=>{const L=mdMele(S,mdForts(S,11)).slice(0,3);return L.length>2&&mdEnCours(S)?{L}:null},t:(S,d)=>'🚑 حصة تدريب خايبة: '+mdNo(S,d.L)+' تضربو فنهار واحد.',ar:(S,d)=>d.L.forEach(i=>S.J[i].ij=Math.max(S.J[i].ij,5+mdE(S,5))),c:[
['صيفطهم لعيادة كبيرة','كيرجعو فنص الوقت، غالية',(S,d)=>{mdArg(S,-mdU(S)*.1);d.L.forEach(i=>{const p=S.J[i];if(p)p.ij=Math.ceil(p.ij/2)});return'العلاج مزيان: نص الغياب تحيد.'}],
['رجعهم قبل الوقت','سيمانة وصافي، والخطر كبير',(S,d)=>{d.L.forEach(i=>{const p=S.J[i];if(p){p.ij=2;p.f=65}});mdSuite(S,4,'rechute',{L:d.L});return'غادي يرجعو من هنا سيمانة. تمنى ما يعاودوش يتضربو.'}],
['طلع جوج دراري من الأكاديمية','الغياب كامل، ولكن دراري جداد فابور',S=>{const c=S.C[S.me.c],L=[];for(let z=0;z<2&&mdEq(S,S.me.c).length<34;z++){const p=mdJeune(S,c.p,c.s,{x:4,a:18});p.ac=1;const i=mdAdd(S,p);mdVa(S,i,S.me.c);L.push(i)}return L.length?'طلعو: '+mdNo(S,L)+'.':'الفرقة عامرة، ما كاينش البلاصة.'}]]},
crise:{si:S=>mdEnCours(S)&&S.C[S.me.c].bal>0?{x:Math.round(mdU(S)*.35)}:null,t:(S,d)=>'💸 المستشهر الكبير فلس: النادي خسر '+mdSous(d.x)+'.',ar:(S,d)=>mdArg(S,-d.x),c:[
['نقص من الأجور 10%','كنوفرو، واللاعبين غادي يتقلقو',S=>{mdArg(S,mdMasse(S)*5);mdEq(S,S.me.c).forEach(i=>{const p=S.J[i];if(p.ln<0)p.w=Math.round(p.w*9)/10});mdMoral(S,-12);return'الأجور نقصات، والمعنويات طاحت.'}],
['قرض من البنك','الفلوس دابا، وكترجعها ب 25% زايدة',(S,d)=>{mdArg(S,d.x);(S.me.dtc=S.me.dtc||[]).push({an:S.an+1,s:2,x:Math.round(d.x*1.25),n:'القرض ديال البنك'});return'البنك عطاكم. الرد فالصيف: '+mdSous(d.x*1.25)+'.'}],
['صبر وما تدير والو','بلا فلوس، والإدارة كتحتارم الهدوء',S=>{mdCf(S,5);return'الإدارة عجبها الهدوء ديالك.'}]]},
points:{si:S=>S.s>14&&S.s<62?{}:null,t:()=>'⚖️ العصبة لقات غلط فالوراق ديال لاعب: النادي مهدد بنقص ديال 3 نقط.',c:[
['قبل العقوبة','ناقصين 3 نقط وسالات',S=>{mdPts(S,3);return'تنقصو 3 نقط من الترتيب.'}],
['دير الاستئناف','يا والو يا 5 نقط',S=>{if(mdR(S)<.5)return'ربحتو الاستئناف! حتى نقطة ما مشات.';mdPts(S,5);return'الاستئناف ترفض: ناقصين 5 نقط.'}],
['خلص غرامة كبيرة','حتى نقطة ما كتمشي، الفلوس آه',S=>{mdArg(S,-mdU(S)*.3);return'الغرامة تخلصات، والملف تسد.'}]]},
investisseur:{si:S=>S.s>0&&S.s<50&&S.me.obj&&S.me.obj.r>2?{x:Math.round(mdU(S)*.6)}:null,t:(S,d)=>'🤝 مستثمر بغا يحط '+mdSous(d.x)+' فالنادي، ولكن بغا نتيجة حسن من الهدف ديال دابا.',c:[
['قبل','الفلوس، والهدف كيطلع بجوج مراكز',(S,d)=>{const o=S.me.obj;mdArg(S,d.x);o.r=Math.max(1,o.r-2);o.x=o.r===1?'اللقب':'المستثمر بغا المركز '+o.r+' ولا فوق';return'الفلوس وصلات. الهدف الجديد: '+o.x+'.'}],
['شكرا، بلاش','والو كيتبدل',()=>'بقيتو على راحتكم.']]},
star:{si:S=>{const i=mdForts(S,1)[0],p=S.J[i];if(i==null||!mdMarche(S.s)||S.s<0)return null;const C=S.C.map((_,k)=>k).filter(k=>S.C[k].s>S.C[S.me.c].s+2&&S.C[k].s<p.r+9&&S.C[k].bal>mdVal(S,p)*1.3);return C.length?{i,k:C[mdE(S,C.length)],x:Math.round(mdVal(S,p)*1.35)}:null},t:(S,d)=>'🌟 '+mdPN(S.J[d.i])+' بغا يمشي ل'+mdCN(S.C[d.k])+'. كيعطيو '+mdSous(d.x)+'.',c:[
['زيد ليه فالأجر ويبقى','+30% فالأجر، وكيفرح',(S,d)=>{const p=S.J[d.i];p.w=Math.round(p.w*13)/10;p.m=mdB(p.m+15,10,100);p.ct=Math.max(p.ct,S.an+2);return mdPN(p)+' بقا، وفرحان.'}],
['بيعو','الفلوس، وخاصك تعوضو',(S,d)=>{const p=S.J[d.i];if(p.k!==S.me.c||mdEq(S,S.me.c).length<17)return'البيعة ما كملاتش.';mdVente(S,d.i,d.k,d.x);S.me.fin['بيع اللاعبين']=(S.me.fin['بيع اللاعبين']||0)+d.x;S.tr[0][6]=1;mdMoral(S,-3);return'تباع ب '+mdSous(d.x)+'.'}],
['ما غادي حتى لبلاصة','كيبقى، ولكن مقلق',(S,d)=>{const p=S.J[d.i];p.m=mdB(p.m-28,10,100);return mdPN(p)+' بقا بزز، والمعنويات ديالو طاحت.'}]]},
bagarre:{si:S=>{const L=mdMele(S,mdForts(S,13)).slice(0,2);return L.length>1&&S.s>4&&S.s<76?{L}:null},t:(S,d)=>'👊 '+mdPN(S.J[d.L[0]])+' و'+mdPN(S.J[d.L[1]])+' تضاربو فالتدريب.',c:[
['عاقبهم بجوج','ماتش برا لكل واحد، والكل كيحتارمك',(S,d)=>{d.L.forEach(i=>{S.J[i].su=(S.J[i].su||0)+1;S.J[i].m-=5});mdEq(S,S.me.c).forEach(i=>{if(!d.L.includes(i))S.J[i].m=mdB(S.J[i].m+3,10,100)});return'بجوج ما غاديش يلعبو الماتش الجاي. القانون على الكل.'}],
['صالح بيناتهم','ممكن تنجح وممكن تعاود',(S,d)=>{if(mdR(S)<.6){d.L.forEach(i=>S.J[i].m=mdB(S.J[i].m+5,10,100));return'تصالحو وكلاو مجموعين.'}mdMoral(S,-6);return'ما تصالحوش، والفرقة تقسمات على جوج.'}],
['وقف مع الأول','واحد كيفرح، الآخر بغا يمشي',(S,d)=>{S.J[d.L[0]].m=mdB(S.J[d.L[0]].m+12,10,100);S.J[d.L[1]].m=mdB(S.J[d.L[1]].m-25,10,100);return mdPN(S.J[d.L[1]])+' ما عجبوش الحال.'}]]},
billets:{si:S=>mdEnCours(S)?{}:null,t:()=>'🎟️ الجمهور كيشكي: التيكيات غاليين، وغادي يقاطعو.',c:[
['نقص الثمن','فلوس قل، والجمهور والإدارة فرحانين',S=>{mdArg(S,-mdU(S)*.06);mdCf(S,7);mdMoral(S,3);return'التيران غادي يعمر، والجو رجع.'}],
['خلي الثمن','نص الحالات كيقاطعو',S=>{if(mdR(S)<.5)return'الاحتجاج سالا بوحدو.';mdCf(S,-7);mdMoral(S,-5);mdArg(S,-mdU(S)*.05);return'المقاطعة دازت: التيران خاوي والجو خايب.'}]]},
stade:{si:S=>mdEnCours(S)?{}:null,t:()=>'🏟️ العاصفة هرسات جزء من التيران.',c:[
['صلحو دغيا','غالي، ولكن كنلعبو عادي',S=>{mdArg(S,-mdU(S)*.12);return'التيران رجع حسن من اللي كان.'}],
['صلحو بشوية','رخيص، واللاعبين كيتدربو فظروف خايبة',S=>{mdArg(S,-mdU(S)*.03);mdEq(S,S.me.c).forEach(i=>S.J[i].f=Math.max(50,S.J[i].f-12));mdMoral(S,-4);return'الأرضية خايبة، واللاعبين عياو.'}]]},
adjoint:{si:S=>S.me.cs.en>1&&S.s>0&&S.s<78?{}:null,t:()=>'📋 نادي كبير بغا المساعد ديالك.',c:[
['زيد ليه وخليه','بالفلوس',S=>{mdArg(S,-mdU(S)*.08);return'بقا معاك. ما كاين حسن من واحد كيعرفك.'}],
['خليه يمشي','التداريب والطب كينقصو بدرجة',S=>{S.me.cs.en--;return'مشا، والتداريب نقصات.'}]]},
pepite:{si:S=>mdEq(S,S.me.c).length<33&&S.C[S.me.c].bal>mdU(S)*.15&&S.s<70?{x:Math.round(mdU(S)*.12)}:null,t:(S,d)=>'💎 واحد الكشاف كيقسم باللي لقا جوهرة عندها 17 عام. بغا '+mdSous(d.x)+' اليوم، قبل ما يعرفو الأخرين.',c:[
['خلص وجيبو','نص الحالات جوهرة، نص الحالات والو',(S,d)=>{mdArg(S,-d.x);const c=S.C[S.me.c],ok=mdR(S)<.5,p=mdJeune(S,mdR(S)<.5?c.p:['SEN','CIV','BRA','NGA','MLI'][mdE(S,5)],c.s,{a:17,x:ok?9:-3});p.ac=1;mdVa(S,mdAdd(S,p),S.me.c);return ok?'💎 بصح جوهرة: '+mdPN(p)+'، وممكن يوصل بعيد.':mdPN(p)+' مزيان شوية، ولكن ماشي جوهرة.'}],
['ما كنشريش الحوت فالبحر','والو',S=>{if(mdR(S)<.3)return'من بعد شهر، الدري وقع مع نادي كبير. هي هاديك.';return'الكشاف مشا يقلب على واحد آخر.'}]]},
soiree:{si:S=>{const L=mdForts(S,11).filter(i=>S.an+1-S.J[i].b<30);return L.length&&mdEnCours(S)?{i:L[mdE(S,L.length)]}:null},t:(S,d)=>'🌙 التصاور فكل بلاصة: '+mdPN(S.J[d.i])+' كان ساهر ليلة قبل الماتش.',c:[
['برا الماتش الجاي','الفرقة كتشوف باللي القانون على الكل',(S,d)=>{S.J[d.i].su=(S.J[d.i].su||0)+1;S.J[d.i].m-=8;mdCf(S,3);return'غادي يتفرج من المدرجات.'}],
['غرامة','الفلوس للنادي، وهو مقلق شوية',(S,d)=>{mdArg(S,S.J[d.i].w*2);S.J[d.i].m-=6;return'خلص جوج سيمانات ديال الأجر.'}],
['هضر معاه بوحدكم','كيفرح، وممكن يعاودها',(S,d)=>{S.J[d.i].m=mdB(S.J[d.i].m+8,10,100);mdSuite(S,6,'encore',{i:d.i});return'وعدك ما يعاودهاش.'}]]},
tournee:{si:S=>S.s>18&&S.s<60?{x:Math.round(mdU(S)*.14)}:null,t:(S,d)=>'✈️ ماتش استعراضي فالخارج ب '+mdSous(d.x)+'، وسط السيمانة.',c:[
['نمشيو','الفلوس، ولكن اللاعبين كيعياو',(S,d)=>{mdArg(S,d.x);mdEq(S,S.me.c).forEach(i=>S.J[i].f=Math.max(45,S.J[i].f-14));return'الفلوس وصلات، واللاعبين رجعو عيانين.'}],
['نبقاو نتدربو','والو كيتبدل، والتعود على الخطة كيطلع',S=>{const k=mdCle(S.C[S.me.c].T);S.me.fam[k]=Math.min(100,(S.me.fam[k]||45)+8);return'سيمانة ديال الخدمة مزيانة.'}]]},
rumeur:{si:S=>S.me.cf>45&&mdEnCours(S)?{}:null,t:()=>'📰 الصحافة كتقول باللي نادي كبير كيقلب عليك.',c:[
['« أنا باقي هنا »','الإدارة واللاعبين كيتهناو',S=>{mdCf(S,7);mdMoral(S,3);return'الجمهور غنى السمية ديالك.'}],
['ما تجاوب والو','السمعة كتطلع، والإدارة كتشك',S=>{S.me.rep=mdB(S.me.rep+1,48,92);mdCf(S,-6);return'الهضرة زادت، والسمعة ديالك حتى هي.'}]]},
president:{si:S=>S.s>24&&S.s<64?{}:null,t:()=>'🏛️ رئيس جديد للنادي. سولك: شنو محتاج؟',c:[
['الفلوس','ميزانية زايدة، والصبر قل',S=>{mdArg(S,mdU(S)*.3);mdCf(S,-10);return'عطاك الميزانية، وباغي النتائج دابا.'}],
['الوقت','الثقة كتطلع',S=>{mdCf(S,16);return'قال ليك: خدم على خاطرك.'}]]},
parents:{si:S=>{const L=mdEq(S,S.me.c).filter(i=>S.J[i].ac&&S.an+1-S.J[i].b<21&&S.J[i].ln<0);return L.length?{i:L[mdE(S,L.length)]}:null},t:(S,d)=>'👨‍👦 الوالدين ديال '+mdPN(S.J[d.i])+' كيقولو نادي كبير واعدهم بكثر.',c:[
['عقد حسن','الأجر كيتضوبل، وكيبقى 4 سنين',(S,d)=>{const p=S.J[d.i];p.w=Math.round(p.w*20)/10;p.ct=S.an+4;p.m=mdB(p.m+12,10,100);return'وقع، والوالدين فرحانين.'}],
['التعويض والسلام','كيمشي، والنادي كيشد الفلوس',(S,d)=>{const p=S.J[d.i];if(p.k!==S.me.c)return'مشا ديجا.';const x=Math.round(mdVal(S,p)*.8);mdVa(S,d.i,-1);mdArg(S,x);return'مشا، وشديتو '+mdSous(x)+'.'}]]}};
/* suites d’un choix, plus tard */
const MD_SV={rechute:(S,d)=>{const L=d.L.filter(i=>S.J[i]&&S.J[i].k===S.me.c&&mdR(S)<.4);L.forEach(i=>S.J[i].ij=12);return L.length?'🩹 '+mdNo(S,L)+' رجع قبل الوقت وتضرب عاوتاني: شهر ونص.':''},encore:(S,d)=>{const p=S.J[d.i];if(!p||p.k!==S.me.c||mdR(S)>.45)return'';p.f=Math.max(45,p.f-25);mdCf(S,-4);return'🌙 '+mdPN(p)+' عاودها. الإدارة ما عجبهاش الحال.'}};
function mdEvt(S){const M=S.me;if(S.df||S.nat)return;if(M.sv&&M.sv.length)M.sv=M.sv.filter(o=>{if(!mdApres(S,o))return true;const x=MD_SV[o.f]&&MD_SV[o.f](S,o.d);if(x)mdDis(S,'grave',x,{});return false});
if(M.dt.length||S.s<1||S.s>76||mdR(S)>.28)return;M.evv=M.evv||{};const L=mdMele(S,Object.keys(MD_EV).filter(k=>M.evv[k]!==S.an&&!(M.evd||[]).includes(k)));for(const k of L.slice(0,5)){const d=MD_EV[k].si(S);if(!d)continue;M.evv[k]=S.an;M.evd=[k].concat(M.evd||[]).slice(0,6);if(MD_EV[k].ar)MD_EV[k].ar(S,d);M.dt.push({k:'ev',e:k,d});return}}
/* un joueur de l’événement a pu partir entre-temps */
const mdEvBon=(S,d)=>MD_EV[d.e]&&[].concat(d.d.L||[],d.d.i==null?[]:d.d.i).every(i=>S.J[i]&&S.J[i].k===S.me.c);
function mdEvRep(S,d,n){const M=S.me,x=mdEvBon(S,d)?MD_EV[d.e].c[n][2](S,d.d):'';M.dt=M.dt.filter(y=>y!==d);return x}
/* ================= défis =================
   Un défi commence au milieu d’une vraie saison, jouée par le téléphone jusque-là. suit(S,m) dit quel résultat notre club doit avoir fait avant (1, 0, -1 ou rien) pour arriver dans la situation voulue ; on rejoue le match jusqu’à l’obtenir.
   f [de, à] : part du classement attendu d’où peut venir le club. de(S) : quand commencer. ok(S) : 1 gagné, -1 perdu, 0 en cours ; pr(S) : où on en est. */
const mdRestes=S=>{const k=S.me.c,l=S.C[k].l;let n=0;for(const s in S.cal)for(const m of S.cal[s])if(m.c===l&&!m.g&&(m.a===k||m.b===k))n++;return n};
const mdRg=S=>mdClas(S,S.K[S.C[S.me.c].l]).indexOf(S.me.c)+1,mdSur=(S,l)=>{const L=MD_L[l];if(!L)return 1;return S.K[l].e.length-L.d-(L.po==='mar'?2:L.po==='bar'||L.po==='fra'?1:0)};
/* viser les points du r-ième des autres, plus d */
const mdVise=(S,m,r,d)=>{const k=S.me.c,l=S.C[k].l;if(m.c!==l)return null;const K=S.K[l],x=mdClas(S,K).filter(y=>y!==k)[r-1],e=K.t[k][6]-K.t[x][6]-d;return e<-1?1:e>1?-1:0};
const mdFiniL=S=>S.K[S.C[S.me.c].l].win!=null,mdEcart=(S,r)=>{const k=S.me.c,K=S.K[S.C[k].l],x=mdClas(S,K).filter(y=>y!==k)[r-1];return K.t[k][6]-K.t[x][6]};
const mdPtN=n=>n===1?'نقطة':n===2?'جوج نقط':n+(n<11?' نقط':' نقطة'),mdPt=n=>n>0?'زايدين '+mdPtN(n):n<0?'ناقصين '+mdPtN(-n):'نفس النقط',mdCtN=S=>Object.keys(MD_CT).find(q=>S.K[q]&&S.K[q].e.includes(S.me.c)),mdVivant=(S,q)=>{const K=S.K[q],k=S.me.c;return K&&K.e.includes(k)&&!(K.out&&K.out[k])&&(K.win==null||K.win===k)};
const mdLog=(S,l)=>S.df.log.filter(x=>!l||x.c===l);
const MD_DF=[
{k:'naqd',i:'🆘',n:'نقذ الفرقة',x:'باقي 5 دورات، والفرقة فمنطقة النزول. خرجها منها.',e:2,f:[.5,.95],de:S=>mdRestes(S)<=5,suit:(S,m)=>mdVise(S,m,mdSur(S,m.c),-3),ok:S=>mdFiniL(S)?S.K[S.C[S.me.c].l].cl.indexOf(S.me.c)+1<=mdSur(S,S.C[S.me.c].l)?1:-1:0,pr:S=>'المركز '+mdRg(S)+' · '+mdPt(mdEcart(S,mdSur(S,S.C[S.me.c].l)))+' على خط النجاة · باقي '+mdRestes(S)},
{k:'laqab',i:'🥇',n:'خطف اللقب',x:'باقي 6 دورات، واللول سابقكم بشوية. كون البطل.',e:3,f:[0,.28],de:S=>mdRestes(S)<=6,suit:(S,m)=>mdVise(S,m,1,-2),ok:S=>mdFiniL(S)?S.K[S.C[S.me.c].l].win===S.me.c?1:-1:0,pr:S=>'المركز '+mdRg(S)+' · '+mdPt(mdEcart(S,1))+' على '+(mdEcart(S,1)>0?'الثاني':'اللول')+' · باقي '+mdRestes(S)},
{k:'kas',i:'🏆',n:'حلم الكأس',x:'نادي ماشي من الكبار فنصف نهائي الكأس. جوج ماتشات وتهزها.',e:3,f:[.1,.5],de:S=>S.s>=70,suit:(S,m)=>m.c==='C_'+S.C[S.me.c].p?1:null,bon:S=>{const m=mdMoiMatch(S),k=S.me.c;return!!m&&m.c==='C_'+S.C[k].p&&S.C[m.a===k?m.b:m.a].s<S.C[k].s+6},ok:S=>{const q='C_'+S.C[S.me.c].p;return S.K[q].win===S.me.c?1:mdVivant(S,q)?0:-1},pr:S=>'الكأس: '+(S.K['C_'+S.C[S.me.c].p].rd>=S.K['C_'+S.C[S.me.c].p].T-1?'النهائي':'نصف النهائي')},
{k:'rajou3',i:'🔥',n:'الرجوع المستحيل',x:'خسرتو الذهاب بجوج أهداف فالكأس القارية. ماتش واحد فداركم باش تقلبوها.',e:3,f:[0,.5],ct:1,de:S=>S.s>=60,suit:(S,m)=>MD_CT[m.c]?m.lg===1?-2:1:null,bon:S=>{const m=mdMoiMatch(S);return m&&m.lg===2&&m.a===S.me.c&&m.ag[0]-m.ag[1]===-2},ok:S=>{const x=mdLog(S).find(x=>MD_CT[x.c]);return!x?0:x.q?1:-1},pr:()=>'خاصكم 3 أهداف فرق، ولا جوج والترجيح'},
{k:'sbitar',i:'🏥',n:'الفرقة فالسبيطار',x:'8 أساسيين مضروبين. جيب 9 نقط من 6 دورات.',e:2,f:[.1,.7],de:S=>S.s>=30,prep:S=>mdForts(S,8).forEach(i=>S.J[i].ij=7+mdE(S,8)),ok:S=>{const L=mdLog(S,S.C[S.me.c].l),p=L.reduce((a,x)=>a+x.p,0);return p>=9?1:L.length>=6||p+(6-L.length)*3<9?-1:0},pr:S=>{const L=mdLog(S,S.C[S.me.c].l);return L.reduce((a,x)=>a+x.p,0)+' / 9 نقط · باقي '+(6-L.length)+' دورات'}},
{k:'drari',i:'🎓',n:'غير الدراري',x:'ربح 4 ماتشات من 9، وفكل وحدة بدا ب 4 لاعبين تحت 21 عام ولا كثر.',e:2,f:[0,.8],de:S=>S.s>=3,prep:S=>{const c=S.C[S.me.c],n=mdEq(S,S.me.c).filter(i=>S.an+1-S.J[i].b<=21).length;for(let z=n;z<7&&mdEq(S,S.me.c).length<34;z++)mdVa(S,mdAdd(S,mdJeune(S,c.p,c.s,{a:19,x:7})),S.me.c)},ok:S=>{const L=mdLog(S),n=L.filter(x=>x.v>0&&x.j>=4).length;return n>=4?1:n+9-L.length<4?-1:0},pr:S=>{const L=mdLog(S);return L.filter(x=>x.v>0&&x.j>=4).length+' / 4 ربحات · باقي '+(9-L.length)+' ماتشات'}},
{k:'dyoun',i:'💸',n:'خرج من الديون',x:'النادي غارق فالكريدي. فآخر أكتوبر خاص الصندوق ما يبقاش ناقص، وتكون فوق خط النجاة.',e:2,f:[.15,.85],de:S=>S.s>=MD_S0,prep:S=>{S.C[S.me.c].bal=-Math.round(mdU(S)*.95)},ok:S=>S.s<23?0:S.C[S.me.c].bal>=0&&mdRg(S)<=mdSur(S,S.C[S.me.c].l)?1:-1,pr:S=>'الصندوق: '+mdSous(S.C[S.me.c].bal)+(S.s>1?' · المركز '+mdRg(S):'')},
{k:'to7t',i:'🧗',n:'من القاع',x:'وصل يناير والفرقة فقاع الترتيب. الميركاتو محلول: كمل الموسم فوق خط النجاة.',e:1,f:[.35,.9],de:S=>S.s>=42,suit:(S,m)=>mdVise(S,m,mdSur(S,m.c),-6),ok:S=>mdFiniL(S)?S.K[S.C[S.me.c].l].cl.indexOf(S.me.c)+1<=mdSur(S,S.C[S.me.c].l)?1:-1:0,pr:S=>'المركز '+mdRg(S)+' · '+mdPt(mdEcart(S,mdSur(S,S.C[S.me.c].l)))+' على خط النجاة · باقي '+mdRestes(S)},
{k:'tali3',i:'🚀',n:'الصعود',x:'الدرجة الثانية، باقي 7 دورات والصعود المباشر قريب. طلع!',e:1,f:[0,.35],h:1,de:S=>mdRestes(S)<=7,suit:(S,m)=>mdVise(S,m,MD_L[m.c]&&MD_L[m.c].up,-2),ok:S=>mdFiniL(S)?S.pro.up[S.C[S.me.c].l].includes(S.me.c)?1:mdVivant2(S)?0:-1:0,pr:S=>'المركز '+mdRg(S)+' · '+mdPt(mdEcart(S,MD_L[S.C[S.me.c].l].up))+' على الصعود · باقي '+mdRestes(S)},
{k:'bla',i:'🛡️',n:'ما كيخسرش',x:'7 دورات فالبطولة بلا خسارة.',e:3,f:[0,.15],de:S=>S.s>=24,ok:S=>{const L=mdLog(S,S.C[S.me.c].l);return L.some(x=>x.v<0)?-1:L.length>=7?1:0},pr:S=>mdLog(S,S.C[S.me.c].l).length+' / 7 بلا خسارة'},
{k:'na9is',i:'⚖️',n:'ناقصين 12 نقطة',x:'الموسم كيبدا ب 12 نقطة ناقصة. فنص الموسم خاصك تكون فوق خط النجاة.',e:2,f:[.4,.95],de:S=>S.s>=MD_S0,prep:S=>mdPts(S,12),ok:S=>S.s<42?0:mdRg(S)<=mdSur(S,S.C[S.me.c].l)?1:-1,pr:S=>String(S.K[S.C[S.me.c].l].t[S.me.c][6]).replace('-','−')+' نقط'+(S.s>1?' · المركز '+mdRg(S)+' · '+mdPt(mdEcart(S,mdSur(S,S.C[S.me.c].l)))+' على خط النجاة':'')},
{k:'tolatiya',i:'👑',n:'الثلاثية',x:'آخر الشهر: البطولة ما سالاتش، ونهائي الكأس ودوري الأبطال فالطريق. هز الثلاثة.',e:4,f:[0,.16],ct:2,de:S=>S.s>=76,suit:(S,m)=>MD_L[m.c]?mdVise(S,m,1,2):m.c==='LC'?null:1,bon:S=>mdVivant(S,'C_'+S.C[S.me.c].p)&&mdVivant(S,mdCtN(S)),ok:S=>{const k=S.me.c,Q=[S.C[k].l,'C_'+S.C[k].p,mdCtN(S)];return Q.some(q=>S.K[q].win!=null&&S.K[q].win!==k||S.K[q].out&&S.K[q].out[k])?-1:Q.every(q=>S.K[q].win===k)?1:0},pr:S=>{const k=S.me.c;return[S.C[k].l,'C_'+S.C[k].p,mdCtN(S)].map(q=>(S.K[q].win===k?'🏆 ':'⏳ ')+mdNomK(q)).join(' · ')}}];
/* barrage de montée encore à jouer */
const mdVivant2=S=>{const B=S.K['B_'+S.C[S.me.c].l];return!!(B&&!B.fini&&B.e.includes(S.me.c)&&S.s<=MD_SB[2])};
const mdDfDe=k=>MD_DF.find(d=>d.k===k);
/* clubs de donnees.json qui vont à ce défi, dans un championnat */
function mdDfClubs(D,d,l){if(!MD_L[l]||l==='EGY1'||!!MD_L[l].h!==!!d.h)return[];const L=D.clubs.map((c,i)=>[c,i]).filter(x=>x[0][3]===l).sort((a,b)=>b[0][4]-a[0][4]),n=L.length;return L.filter(([,i],r)=>r>=Math.floor(d.f[0]*n)&&r<Math.max(2,Math.round(d.f[1]*n))&&(!d.ct||Object.keys(MD_CT).some(q=>(d.ct===1||['UCL','CCL','ACL'].includes(q))&&D.comp[q].includes(i)))).map(x=>x[1])}
const mdDfLigues=(D,d)=>Object.keys(MD_L).filter(l=>mdDfClubs(D,d,l).length);
/* prépare la situation ; générateur, pour montrer l’avancement ; rend S */
function*mdDfNeuf(D,k,club,g,dif){const d=mdDfDe(k);let S;for(let z=0;z<8;z++){S=mdNeuf(D,club,g+z*7919,dif);const M=S.me,c=S.C[club];S.df={k,log:[],an:S.an};/* on ne joue que ce qui touche notre club : son pays et sa coupe continentale */for(const q in S.K)if(!(MD_L[q]?MD_L[q].p===c.p:q==='LC'?c.p==='ENG':q==='C_'+c.p||MD_CT[q]&&S.K[q].e.includes(club)))delete S.K[q];for(const s in S.cal)S.cal[s]=S.cal[s].filter(m=>S.K[m.c]);
while(!d.de(S)){const m=mdMoiMatch(S);let X=null;if(m){const v=d.suit?d.suit(S,m):null;for(let t=0;t<40;t++){c.aj=v==null?0:(v>0?1:v<0?-1:0)*Math.min(14,t*.9);X=mdVite(S,m);const A=mdMonCamp(S,X),B=mdAutre(X,A),e=A.g-B.g,q=m.ag?m.ag[m.a===club?0:1]-m.ag[m.a===club?1:0]:0,w=m.ko?Math.sign(e+q)||Math.sign(A.pen-B.pen):Math.sign(e);if(v==null||(v===-2?e===-2:w===v))break}c.aj=0;X.a.T0=X.b.T0=null}
mdCreneau(S,X);M.vire=0;M.av=0;M.dt=[];M.of=[];M.cf=60;if(S.s>MD_SF)break;yield S.s}
if(!d.bon||d.bon(S))break}
const M=S.me;c0(S);if(d.prep)d.prep(S);mdDis(S,'info',d.n+': '+d.x,{});return S;
function c0(S){S.in=[];S.df.log=[];M.mt=M.v=M.n=M.d=M.serie=M.inv=0;M.su=[];M.fin={};M.fam={};M.fam[mdCle(S.C[club].T)]=80;S.C[club].T.xi=null;if(S.C[club].bal<0)S.C[club].bal=mdBud(S.C[club].s)*.3;S.dl=null}}
/* après chaque créneau : X = notre match, ou rien. Rend 1, -1 ou 0 */
function mdDfVoit(S,X){const d=mdDfDe(S.df.k);if(S.df.fin)return S.df.fin;if(S.s>MD_SF)S.df.fin=d.ok(S)||-1;else S.df.fin=d.ok(S);return S.df.fin}
/* noté avant que le créneau passe, pendant que l’équipe de départ est connue */
function mdDfNote(S,X){if(X.m.c==='AM')return;const A=mdMonCamp(S,X),B=mdAutre(X,A),m=X.m,e=Math.sign(A.g-B.g),J=A.on.concat(A.so).filter(o=>o.en==null&&S.J[o.i]);S.df.log.push({c:m.c,v:e,p:e>0?3:e?0:1,j:J.filter(o=>S.an+1-S.J[o.i].b<=21).length,m})}
