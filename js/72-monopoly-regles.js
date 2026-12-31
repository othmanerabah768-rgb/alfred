/* مونوبولي (demande d’Othman, 30/12/2026) : les règles seules, sans écran (js/73). Aucune IA générative : tout est calculé ici et vérifié par tests/plateau-regles.test.cjs.
   Règles classiques (40 cases, 1500 au départ, 200 au passage, 32 maisons, 12 hôtels, enchères, prison, hypothèque + 10 %, faillite), montants de l’édition américaine actuelle (impôt 200, luxe 100). Pas de règle maison : rien au parking, pas de double salaire sur la case départ.
   Plateau, noms, dessins et textes des cartes sont d’ici (villes du Maroc) : rien n’est repris du jeu de Hasbro. */
/* rues : [nom, prix, groupe, loyers nu/1/2/3/4/hôtel, prix d’une maison] */
const MPR=(n,p,g,l)=>({t:'r',n,p,g,l,b:[50,50,100,100,150,150,200,200][g]}),MPG=n=>({t:'g',n,p:200,g:8}),MPS=(n,i)=>({t:'s',n,p:150,g:9,i}),MPX=(t,n,i,m)=>({t,n,i,m});
const MP_C=[MPX('go','الانطلاق','🏁'),MPR('زاكورة',60,0,[2,10,30,90,160,250]),MPX('co','الصندوق','🎁'),MPR('ميدلت',60,0,[4,20,60,180,320,450]),MPX('tx','الضريبة','🧾',200),MPG('محطة فاس'),MPR('تازة',100,1,[6,30,90,270,400,550]),MPX('ca','الحظ','❓'),MPR('بركان',100,1,[6,30,90,270,400,550]),MPR('الناظور',120,1,[8,40,100,300,450,600]),
MPX('pr','الحبس','🔒'),MPR('سطات',140,2,[10,50,150,450,625,750]),MPS('الضو','⚡'),MPR('خريبكة',140,2,[10,50,150,450,625,750]),MPR('بني ملال',160,2,[12,60,180,500,700,900]),MPG('محطة مراكش'),MPR('الجديدة',180,3,[14,70,200,550,750,950]),MPX('co','الصندوق','🎁'),MPR('آسفي',180,3,[14,70,200,550,750,950]),MPR('الصويرة',200,3,[16,80,220,600,800,1000]),
MPX('pk','استراحة','🌴'),MPR('وجدة',220,4,[18,90,250,700,875,1050]),MPX('ca','الحظ','❓'),MPR('تطوان',220,4,[18,90,250,700,875,1050]),MPR('مكناس',240,4,[20,100,300,750,925,1100]),MPG('محطة طنجة'),MPR('القنيطرة',260,5,[22,110,330,800,975,1150]),MPR('فاس',260,5,[22,110,330,800,975,1150]),MPS('الما','💧'),MPR('أكادير',280,5,[24,120,360,850,1025,1200]),
MPX('al','سير للحبس','👮'),MPR('طنجة',300,6,[26,130,390,900,1100,1275]),MPR('مراكش',300,6,[26,130,390,900,1100,1275]),MPX('co','الصندوق','🎁'),MPR('الرباط',320,6,[28,150,450,1000,1200,1400]),MPG('محطة كازا'),MPX('ca','الحظ','❓'),MPR('عين الذياب',350,7,[35,175,500,1100,1300,1500]),MPX('tx','ضريبة الرفاهية','💎',100),MPR('أنفا',400,7,[50,200,600,1400,1700,2000])];
const MP_GR=Array.from({length:10},(_,g)=>MP_C.map((c,i)=>c.g===g?i:-1).filter(i=>i>=0));
/* cartes : v = va à la case, r = recule, g/s = gare ou service le plus proche, + = argent, x = réparations [maison, hôtel], a = chaque joueur, l = sortie de prison, p = prison */
const MP_CA=[['طريق مفتوحة حتى للانطلاق. شد 200.',{v:0}],['عرس فمكناس. سير تما.',{v:24}],['خدمة تسناك فسطات. سير تما.',{v:11}],['الضو ولا الما: سير للأقرب ليك. إلا كان ديال شي حد، ترمي الزهر وتخلص 10 مرات اللي خرج.',{s:1}],['سير لأقرب محطة. إلا كانت ديال شي حد، خلص الكرا جوج مرات.',{g:1}],['فاتك التران. سير لأقرب محطة، وإلا كانت ديال شي حد خلص الكرا جوج مرات.',{g:1}],['أرباح من البنك: 50.',{'+':50}],['كفالة: خرج من الحبس فابور. خليها عندك حتى تحتاجها.',{l:1}],['نسيتي التيليفون فالقهوة. رجع 3 خانات.',{r:3}],['دازت عليك دورية. سير للحبس نيشان، بلا ما تشد 200.',{p:1}],['الشتا خسرات السطوحة. خلص 25 على كل دار و100 على كل أوطيل.',{x:[25,100]}],['غرامة ديال السرعة: 15.',{'+':-15}],['سافر لمحطة فاس.',{v:5}],['عشا على البحر. سير لأنفا.',{v:39}],['ختاروك رئيس الجمعية. عطي 50 لكل لاعب.',{a:-50}],['الاستثمار ديالك عطا النتيجة: شد 150.',{'+':150}]];
const MP_CO=[['رجع للانطلاق وشد 200.',{v:0}],['البنك غلط فالحساب لصالحك: 200.',{'+':200}],['طبيب السنان: خلص 50.',{'+':-50}],['بعتي الزيتون ديال هاد العام: 50.',{'+':50}],['ورقة ديال العفو: خرج من الحبس فابور. خليها عندك حتى تحتاجها.',{l:1}],['سير للحبس نيشان، بلا ما تشد 200.',{p:1}],['التوفير ديال العيد: شد 100.',{'+':100}],['رجعو ليك من الضريبة 20.',{'+':20}],['عيد ميلادك: كل لاعب يعطيك 10.',{a:10}],['التأمين خلصك: 100.',{'+':100}],['مصاريف الكلينيك: خلص 100.',{'+':-100}],['واجبات المدرسة: خلص 50.',{'+':-50}],['عطيتي استشارة وخلصوك 25.',{'+':25}],['تصليح الزنقة: خلص 40 على كل دار و115 على كل أوطيل.',{x:[40,115]}],['ربحتي الرتبة الثانية فمسابقة الحلوى: 10.',{'+':10}],['ورثتي 100.',{'+':100}]];
let mpAl=n=>{const a=new Uint32Array(1),m=4294967296-4294967296%n;do crypto.getRandomValues(a);while(a[0]>=m);return a[0]%n},mpDes=()=>[mpAl(6)+1,mpAl(6)+1];
const mpMel=n=>{const L=Array.from({length:n},(_,i)=>i);for(let i=n;i>1;){const k=mpAl(i--);[L[i],L[k]]=[L[k],L[i]]}return L};
/* S.a[case] = {o:propriétaire, m:hypothéquée, h:0-4 maisons, 5 hôtel} ; S.f = ce qui reste à régler, dans l’ordre ; S.ph = ce qu’on attend, de S.qui */
const mpNeuf=(js,q)=>({j:js.map(x=>({c:1500,p:0,pr:0,cl:[],x:0,...x})),a:{},q:q||0,qui:q||0,ph:'lance',f:[],de:[0,0],db:0,rj:0,ca:mpMel(16),co:mpMel(16),ma:32,ho:12,n:1,ref:{},ev:[]});
const mpViv=S=>S.j.map((x,i)=>i).filter(i=>!S.j[i].x),mpA=(S,c)=>S.a[c]||{},mpDe=(S,p)=>Object.keys(S.a).map(Number).filter(c=>S.a[c].o===p);
const mpTout=(S,p,g)=>MP_GR[g].every(c=>mpA(S,c).o===p),mpBati=(S,g)=>g<8&&MP_GR[g].some(c=>mpA(S,c).h>0);
const mpHyp=c=>MP_C[c].p/2,mpInt=c=>Math.ceil(mpHyp(c)/10),mpLever=c=>mpHyp(c)+mpInt(c);
function mpLoyer(S,c,o){const C=MP_C[c],A=mpA(S,c);o=o||{};if(A.o==null||A.m)return 0;const n=MP_GR[C.g].filter(x=>mpA(S,x).o===A.o).length;if(C.t==='g')return 25*2**(n-1)*(o.g?2:1);if(C.t==='s')return(o.de||S.de[0]+S.de[1])*(o.s||n===2?10:4);return A.h?C.l[A.h]:C.l[0]*(mpTout(S,A.o,C.g)?2:1)}
/* ce qu’il peut encore réunir, et sa fortune (fin au temps : argent, biens au prix marqué, moitié si hypothéqués, constructions au prix payé) */
const mpLiq=(S,p)=>mpDe(S,p).reduce((s,c)=>s+(S.a[c].m?0:mpHyp(c))+(S.a[c].h||0)*(MP_C[c].b||0)/2,0),mpFort=(S,p)=>S.j[p].c+mpDe(S,p).reduce((s,c)=>s+(S.a[c].m?mpHyp(c):MP_C[c].p)+(S.a[c].h||0)*(MP_C[c].b||0),0);
/* ---- construire, vendre, hypothéquer : null si permis, sinon la raison ---- */
function mpNonBatir(S,p,c){const C=MP_C[c],A=mpA(S,c);if(C.t!=='r'||A.o!==p)return'ماشي ديالك';const G=MP_GR[C.g];if(!mpTout(S,p,C.g))return'خاصك اللون كامل';if(G.some(x=>S.a[x].m))return'كاين رهن فهاد اللون';if(A.h>4)return'فيها أوطيل';if(G.some(x=>S.a[x].h<A.h))return'بني بالتساوي: زيد فالأخرين هو اللول';if(A.h<4?!S.ma:!S.ho)return A.h<4?'الديور سالاو فالبنك':'الأوطيلات سالاو فالبنك';if(S.j[p].c<C.b)return'الفلوس ما كافيينش';return null}
function mpNonVendre(S,p,c){const C=MP_C[c],A=mpA(S,c);if(A.o!==p||!A.h)return'ما فيها والو';if(MP_GR[C.g].some(x=>S.a[x].h>A.h))return'بيع بالتساوي: بدا باللي فيها كثر';if(A.h>4&&S.ma<4)return'البنك ما عندو 4 ديور: بيع البني ديال اللون كامل';return null}
const mpNonHyp=(S,p,c)=>{const A=mpA(S,c);return A.o!==p?'ماشي ديالك':A.m?'مرهونة':mpBati(S,MP_C[c].g)?'بيع البني ديال هاد اللون هو اللول':null};
const mpNonLever=(S,p,c)=>{const A=mpA(S,c);return A.o!==p||!A.m?'ماشي مرهونة':S.j[p].c<mpLever(c)?'الفلوس ما كافيينش':null};
function mpMaison(S,c,h){const A=S.a[c],a=A.h||0;if(a<5)S.ma+=a;else S.ho++;if(h<5)S.ma-=h;else S.ho--;A.h=h}
/* ---- bâtiments qui manquent : si plusieurs joueurs en veulent plus que la banque n’en a, chacun est vendu aux enchères (k : 'd' maison, 'h' hôtel).
   Celui qui demande a offert le prix marqué ; un autre doit monter, jamais sous le prix marqué de ce qu’il construirait. ---- */
const mpSites=(S,p,k)=>mpDe(S,p).filter(c=>(S.a[c].h===4?'h':'d')===k&&!mpNonBatir(S,p,c)),mpMin=(S,p,k)=>Math.min(...mpSites(S,p,k).map(c=>MP_C[c].b));
/* combien il en voudrait : le téléphone garde sa réserve, une personne est toujours invitée si elle peut (sauf si elle vient de refuser ce tour-ci) */
function mpEnvie(S,p,k,max){const J=S.j[p];if(J.t==='h'&&S.non&&S.non.n===S.n&&S.non.l.includes(p))return 0;const T=JSON.parse(JSON.stringify({...S,ev:[]})),R=J.t==='h'?0:mpReserve(S,p);let n=0;while(n<max){const L=mpSites(T,p,k).filter(c=>T.j[p].c-MP_C[c].b>=R);if(!L.length)break;const c=L[0];T.j[p].c-=MP_C[c].b;mpMaison(T,c,T.a[c].h+1);n++}return n}
/* ---- échange : {de,a,d:{c,p,l},v:{c,p,l}} (argent, cases, cartes de prison) ; null si permis ---- */
function mpNonEch(S,E){if(E.de===E.a||S.j[E.de].x||S.j[E.a].x)return'لا';let n=0;for(const [p,X] of [[E.de,E.d],[E.a,E.v]]){if(!(X.c>=0)||X.c%1||X.c>S.j[p].c)return'الفلوس ما كافيينش';if((X.l||0)>S.j[p].cl.length)return'ما عندوش الورقة';for(const c of X.p){if(mpA(S,c).o!==p)return'ماشي ديالو';if(mpBati(S,MP_C[c].g))return'اللون فيه البني: خاصو يتباع قبل'}n+=X.p.length+(X.l||0)}return n?null:'خاص شي ملك فالتبادل'}
function mpEchange(S,E,sans){for(const [p,q,X] of [[E.de,E.a,E.d],[E.a,E.de,E.v]]){S.j[p].c-=X.c;S.j[q].c+=X.c;X.p.forEach(c=>{S.a[c].o=q});for(let k=X.l||0;k--;)S.j[q].cl.push(S.j[p].cl.shift())}
if(!sans){const H=[];[[E.a,E.d],[E.de,E.v]].forEach(([q,X])=>X.p.forEach(c=>{if(S.a[c].m)H.push({t:'hypo',de:q,c})}));S.f.unshift(...H)}}
/* ---- déroulement ---- */
const mpDit=(S,k,o)=>{S.ev.push({k,...o})};
function mpTour(S){S.f=[];do S.q=(S.q+1)%S.j.length;while(S.j[S.q].x);S.qui=S.q;S.db=0;S.rj=0;S.n++;S.ph=S.j[S.q].pr?'prison':'lance';mpDit(S,'tour',{j:S.q})}
function mpPrison(S,p){S.j[p].p=10;S.j[p].pr=1;S.rj=0;mpDit(S,'prison',{j:p})}
function mpVers(S,p,c,sens){const J=S.j[p],a=J.p;J.p=c;mpDit(S,'va',{j:p,a,b:c,r:sens<0?1:0});if(sens>=0&&c<a){J.c+=200;mpDit(S,'salaire',{j:p})}}
function mpArrive(S,p,o){const c=S.j[p].p,C=MP_C[c],A=mpA(S,c);o=o||{};if(C.p){if(A.o==null)return S.f.unshift({t:'achat',de:p,c});if(A.o===p)return;if(A.m)return mpDit(S,'hyp0',{j:p,c});let de=0;if(C.t==='s'&&o.s){const d=mpDes();de=d[0]+d[1];mpDit(S,'de',{j:p,d,s:1})}return S.f.unshift({t:'dette',de:p,a:A.o,m:mpLoyer(S,c,{...o,de}),r:'كرا '+C.n})}
if(C.t==='tx')S.f.unshift({t:'dette',de:p,m:C.m,r:C.n});else if(C.t==='al')mpPrison(S,p);else if(C.t==='ca'||C.t==='co')mpCarte(S,p,C.t)}
function mpCarte(S,p,t){const i=S[t].shift(),[tx,e]=(t==='ca'?MP_CA:MP_CO)[i],J=S.j[p];mpDit(S,'carte',{j:p,t,tx});if(e.l){J.cl.push(t);return}S[t].push(i);const D=(de,a,m)=>({t:'dette',de,a,m,r:t==='ca'?'ورقة الحظ':'ورقة الصندوق'});
if(e.p)return mpPrison(S,p);if(e.v!=null){mpVers(S,p,e.v,1);return S.f.unshift({t:'arrive',de:p})}if(e.r){mpVers(S,p,(J.p+40-e.r)%40,-1);return S.f.unshift({t:'arrive',de:p})}
if(e.g||e.s){let c=J.p;do c=(c+1)%40;while(MP_C[c].t!==(e.g?'g':'s'));mpVers(S,p,c,1);return S.f.unshift({t:'arrive',de:p,o:e.g?{g:1}:{s:1}})}
if(e['+']>0){J.c+=e['+'];return mpDit(S,'gain',{j:p,m:e['+']})}if(e['+']<0)return S.f.unshift(D(p,null,-e['+']));
if(e.x){let m=0;mpDe(S,p).forEach(c=>{const h=S.a[c].h||0;m+=h>4?e.x[1]:h*e.x[0]});if(m)S.f.unshift(D(p,null,m));return}
S.f.unshift(...mpViv(S).filter(i=>i!==p).map(i=>e.a>0?D(i,p,e.a):D(p,i,-e.a)))}
/* faillite : au profit d’un joueur (cr) ou de la banque */
function mpFaillite(S,p,cr){const J=S.j[p],L=mpDe(S,p);L.forEach(c=>{if(S.a[c].h){J.c+=S.a[c].h*MP_C[c].b/2;mpMaison(S,c,0)}});J.x=S.j.filter(x=>x.x).length+1;S.f=S.f.filter(t=>t.de!==p&&t.a!==p);mpDit(S,'faillite',{j:p,a:cr});
if(cr!=null){S.j[cr].c+=J.c;S.j[cr].cl.push(...J.cl);L.forEach(c=>{S.a[c].o=cr});S.f.unshift(...L.filter(c=>S.a[c].m).map(c=>({t:'hypo',de:cr,c})))}
else{J.cl.forEach(t=>S[t].push(t==='ca'?7:4));L.forEach(c=>{delete S.a[c]});S.f.unshift(...L.map(c=>({t:'enc',c})))}J.c=0;J.cl=[]}
/* règle tout ce qui se règle seul, puis s’arrête là où quelqu’un doit choisir */
function mpSuite(S){for(;;){const V=mpViv(S);if(V.length<2){S.ph='gagne';S.qui=V[0];S.f=[];return}const t=S.f[0];
if(!t){if(S.j[S.q].x)return mpTour(S);S.qui=S.q;S.ph=S.ret||'fin';S.ret=null;return}
if(t.de!=null&&S.j[t.de].x){S.f.shift();continue}
if(t.t==='dette'){if(S.j[t.de].c>=t.m){S.f.shift();S.j[t.de].c-=t.m;if(t.a!=null)S.j[t.a].c+=t.m;mpDit(S,'paie',{j:t.de,a:t.a,m:t.m,r:t.r});continue}S.ph='dette';S.qui=t.de;return}
if(t.t==='avance'){S.f.shift();const J=S.j[t.de];mpVers(S,t.de,(J.p+t.n)%40,1);S.f.unshift({t:'arrive',de:t.de});continue}
if(t.t==='arrive'){S.f.shift();mpArrive(S,t.de,t.o);continue}
if(t.t==='enc'){if(!t.l){const o=[];for(let i=0,q=S.q;i<S.j.length;i++,q=(q+1)%S.j.length)if(!S.j[q].x)o.push(q);t.l=o;t.i=0;t.b=0;t.g=null}
if(!t.l.length||t.l.length===1&&t.g===t.l[0]){S.f.shift();if(t.g!=null){S.j[t.g].c-=t.b;S.a[t.c]={o:t.g,h:0};mpDit(S,'adjuge',{j:t.g,c:t.c,m:t.b})}else mpDit(S,'sans',{c:t.c});continue}
t.i%=t.l.length;S.ph='enchere';S.qui=t.l[t.i];return}
if(t.t==='encb'){if(t.l.length===1&&t.g===t.l[0]){S.f.shift();const g=t.g,L=mpSites(S,g,t.k);S.j[g].c-=t.b;mpDit(S,'adjb',{j:g,h:t.k,m:t.b});const c=g===t.p?t.c:L.length===1?L[0]:null;if(c==null)S.f.unshift({t:'place',de:g,k:t.k,L});else mpPlace(S,g,c);continue}t.i%=t.l.length;S.ph='encb';S.qui=t.l[t.i];return}
S.ph=t.t;S.qui=t.de;return}}
const mpPlace=(S,p,c)=>{mpMaison(S,c,S.a[c].h+1);mpDit(S,'batir',{j:p,c,h:S.a[c].h})};
/* une action de S.qui (ou de a.p, qui gère ses biens avant un lancer). false = refusée */
function mpJoue(S,a){const p=a.p!=null?a.p:S.qui,J=S.j[p],t=S.f[0],calme=['lance','prison','fin'].includes(S.ph),gere=J&&!J.x&&(calme||S.ph==='dette'&&p===S.qui);if(!J||J.x)return false;
switch(a.t){
case'batir':if(!calme||mpNonBatir(S,p,a.c))return false;{const k=S.a[a.c].h===4?'h':'d',N=k==='h'?S.ho:S.ma,V=[];let n=1;if(N<12)for(let i=1;i<S.j.length;i++){const q=(p+i)%S.j.length;if(S.j[q].x)continue;const e=mpEnvie(S,q,k,N);if(e){V.push(q);n+=e}}if(V.length&&n>N){S.ret=S.ph;S.f=[{t:'encb',k,c:a.c,p,b:MP_C[a.c].b,g:p,l:[...V,p],i:0}];mpDit(S,'encb',{j:p,h:k});mpSuite(S);return true}}J.c-=MP_C[a.c].b;mpMaison(S,a.c,S.a[a.c].h+1);mpDit(S,'batir',{j:p,c:a.c,h:S.a[a.c].h});return true;
case'vendre':if(!gere||mpNonVendre(S,p,a.c))return false;J.c+=MP_C[a.c].b/2;mpMaison(S,a.c,S.a[a.c].h-1);mpDit(S,'vendre',{j:p,c:a.c});return true;
case'raser':{const g=MP_C[a.c].g;if(!gere||mpA(S,a.c).o!==p||!mpBati(S,g))return false;let m=0;MP_GR[g].forEach(c=>{m+=S.a[c].h*MP_C[c].b/2;mpMaison(S,c,0)});J.c+=m;mpDit(S,'vendre',{j:p,c:a.c});return true}
case'hyp':if(!gere||mpNonHyp(S,p,a.c))return false;S.a[a.c].m=1;J.c+=mpHyp(a.c);mpDit(S,'hyp',{j:p,c:a.c});return true;
case'lever':if(!calme||mpNonLever(S,p,a.c))return false;S.a[a.c].m=0;J.c-=mpLever(a.c);mpDit(S,'lever',{j:p,c:a.c});return true;
case'propose':if(!calme||a.e.de!==p||mpNonEch(S,a.e))return false;S.ech=a.e;S.ret=S.ph;S.ph='echange';S.qui=a.e.a;return true}
if(p!==S.qui)return false;
switch(S.ph+':'+a.t){
case'echange:oui':{const E=S.ech;S.ech=null;mpEchange(S,E);mpDit(S,'echange',{j:E.de,a:E.a,e:E});break}
case'echange:non':mpDit(S,'refus',{j:S.ech.a,a:S.ech.de});S.ech=null;break;
case'lance:lance':{const d=S.de=mpDes();mpDit(S,'de',{j:p,d});S.rj=0;if(d[0]===d[1]){if(++S.db===3){mpDit(S,'trois',{j:p});mpPrison(S,p);break}S.rj=1}S.f=[{t:'avance',de:p,n:d[0]+d[1]}];break}
case'prison:payer':if(J.pr>2||J.c<50)return false;J.c-=50;J.pr=0;S.ph='lance';mpDit(S,'libre',{j:p,m:50});return true;
case'prison:carte':if(!J.cl.length)return false;{const x=J.cl.shift();S[x].push(x==='ca'?7:4)}J.pr=0;S.ph='lance';mpDit(S,'libre',{j:p});return true;
case'prison:lance':{const d=S.de=mpDes(),n=d[0]+d[1];mpDit(S,'de',{j:p,d});S.rj=0;if(d[0]===d[1]){J.pr=0;mpDit(S,'libre',{j:p});S.f=[{t:'avance',de:p,n}]}else if(J.pr>2){J.pr=0;S.f=[{t:'dette',de:p,m:50,r:'غرامة الحبس'},{t:'avance',de:p,n}]}else{J.pr++;mpDit(S,'reste',{j:p})}break}
case'achat:achete':if(J.c<MP_C[t.c].p)return false;J.c-=MP_C[t.c].p;S.a[t.c]={o:p,h:0};S.f.shift();mpDit(S,'achete',{j:p,c:t.c});break;
case'achat:refuse':S.f[0]={t:'enc',c:t.c};mpDit(S,'enc',{j:p,c:t.c});break;
case'enchere:mise':if(!(a.m>t.b)||a.m%1||a.m>J.c)return false;t.b=a.m;t.g=p;t.i++;mpDit(S,'mise',{j:p,m:a.m});break;
case'enchere:passe':t.l.splice(t.i,1);mpDit(S,'passe',{j:p});break;
case'encb:mise':if(!(a.m>t.b)||a.m%1||a.m>J.c||a.m<mpMin(S,p,t.k))return false;t.b=a.m;t.g=p;t.i++;mpDit(S,'mise',{j:p,m:a.m});break;
case'encb:passe':t.l.splice(t.i,1);if(!S.non||S.non.n!==S.n)S.non={n:S.n,l:[]};S.non.l.push(p);mpDit(S,'passe',{j:p});break;
case'place:place':if(!t.L.includes(a.c))return false;S.f.shift();mpPlace(S,p,a.c);break;
case'hypo:garde':S.f[0]={t:'dette',de:p,m:mpInt(t.c),r:'10% ديال رهن '+MP_C[t.c].n};break;
case'hypo:leve':if(J.c<mpLever(t.c))return false;S.f.shift();S.a[t.c].m=0;J.c-=mpLever(t.c);mpDit(S,'lever',{j:p,c:t.c});break;
case'dette:payer':if(J.c<t.m)return false;break;
case'dette:faillite':if(J.c+mpLiq(S,p)>=t.m)return false;mpFaillite(S,p,t.a);break;
case'fin:fin':if(S.rj){S.rj=0;S.ph='lance';return true}mpTour(S);return true;
default:return false}
mpSuite(S);return true}
/* fin au temps : la plus grande fortune gagne */
/* partie de الرحلة : S.max tours, puis on compte. true = c’est fini */
function mpLimite(S){if(!S.max||S.n<=S.max||S.f.length||!['lance','prison'].includes(S.ph))return false;mpCompte(S);return true}
function mpCompte(S){const V=mpViv(S);S.ph='gagne';S.cpt=1;S.f=[];S.ech=null;S.qui=V.sort((a,b)=>mpFort(S,b)-mpFort(S,a))[0]}

/* ---- l’adversaire : valeur d’une situation pour le joueur p, en argent ---- */
/* niveaux : 0 joue bien mais accepte des échanges trop bons pour l’autre ; 1 s’en méfie ; 2 pèse mieux les couleurs, hypothèque pour bâtir, et essaie chaque échange (mpSonde) avant de dire oui */
/* s : sa façon de jouer (الرحلة, js/99-rihla.js) : g = {groupe:goût} (8 gares, 9 services), rs = réserve d’argent qu’il garde (× l’ordinaire), en = jusqu’où il monte aux enchères, bg = gain qui lui suffit pour proposer un échange, ec = ce qu’il laisse passer quand on lui en propose un, ba = argent qu’il garde en achetant */
function mpVal(S,p){const f=S.j[p].v===2,y=S.j[p].s;let v=S.j[p].c+S.j[p].cl.length*30;if(y&&y.g){const T=mpVal0(S,p,f);return v+T.reduce((s,x,g)=>s+x*(x>0&&y.g[g]||1),0)}return v+mpVal0(S,p,f).reduce((s,x)=>s+x,0)}
function mpVal0(S,p,f){const T=[];for(let g=0;g<10;g++){const G=MP_GR[g],L=G.filter(c=>mpA(S,c).o===p);let v=0;T[g]=0;if(!L.length)continue;if(g===8)v+=[0,200,460,780,1150][L.length];else if(g===9)v+=[0,140,330][L.length];else{const plein=L.length===G.length;L.forEach(c=>{const C=MP_C[c];v+=C.p*(1+(f?.3:.15)*(L.length-1))+(S.a[c].h||0)*C.b;if(plein)v+=C.l[3]*.5})}L.forEach(c=>{if(S.a[c].m)v-=mpLever(c)});T[g]=v}return T}
/* gain de p, et ce que cela donne au mieux servi des autres */
const mpSi=(S,fait)=>{const T={...S,j:S.j.map(x=>({...x,cl:x.cl.slice()})),a:{},f:S.f.map(t=>({...t})),de:S.de.slice(),ev:[]};for(const c in S.a)T.a[c]={...S.a[c]};fait(T);return T};
function mpPrix(S,p,c){const g=mpVal(mpSi(S,T=>{T.a[c]={o:p,h:0}}),p)-mpVal(S,p);let m=0;mpViv(S).forEach(i=>{if(i!==p)m=Math.max(m,mpVal(mpSi(S,T=>{T.a[c]={o:i,h:0}}),i)-mpVal(S,i)-MP_C[c].p*1.3)});return Math.round(g+Math.max(0,m)*.4)}
/* loyers qui l’attendent au prochain lancer : [moyenne, pire] */
function mpDanger(S,p){let e=0,m=0;const a=S.j[p].p;for(let n=2;n<13;n++){const c=(a+n)%40,o=mpA(S,c).o,r=MP_C[c].t==='tx'?MP_C[c].m:o!=null&&o!==p?mpLoyer(S,c,{de:n}):0;e+=r*(6-Math.abs(7-n))/36;m=Math.max(m,r)}return[e,m]}
const mpReserve=(S,p)=>{const v=S.j[p].v,y=S.j[p].s,[e,m]=mpDanger(S,p);return Math.round((v===2?60+e+m*.45:v===1?40+e+m*.35:150)*(y&&y.rs!=null?y.rs:1))};
/* ce qu’un échange lui rapporte, une fois compté ce qu’il donne à l’autre : accepté à partir de 0 */
function mpGain(S,E){const v=S.j[E.a].v,T=mpSi(S,T=>mpEchange(T,E,1)),me=mpVal(T,E.a)-mpVal(S,E.a),lui=mpVal(T,E.de)-mpVal(S,E.de),h=E.d.p.reduce((s,c)=>s+(mpA(S,c).m?mpInt(c):0),0);if(T.j[E.a].c<h)return -1e9;return me-h-15+((S.j[E.a].s||{}).ec||0)-Math.max(0,lui)*[.2,.4,.4][v]}
const mpAccepte=(S,E)=>mpGain(S,E)>=0;
const mpMel2=L=>{L=L.slice();for(let i=L.length;i>1;){const k=Math.random()*i--|0;[L[i],L[k]]=[L[k],L[i]]}return L};
/* force d’un joueur en cours de route : sa fortune et les loyers qu’il touche */
const mpRente=(S,p)=>(mpFort(S,p)+mpDe(S,p).reduce((s,c)=>s+mpLoyer(S,c,{de:7}),0)*2.5)**2;
/* que vaut chaque situation de L pour p ? La partie est continuée n fois au hasard (dés neufs, cartes remélangées : il ne connaît pas la suite), tous jouant vite et sans échange. Rend ses chances de gagner */
function mpSonde(L,p,n,ms){const V=L.map(()=>0),t=Date.now();let k=0;for(;k<n&&(k<8||Date.now()-t<ms);k++)L.forEach((S,i)=>{const T=mpSi(S,()=>{});T.j.forEach(x=>{x.v=1;x.t='b'});T.ca=mpMel2(S.ca);T.co=mpMel2(S.co);T.ref={};const fin=T.n+mpViv(S).length*35;while(T.ph!=='gagne'&&(T.n<=fin||T.f.length)){T.prop=T.n;T.ev.length=0;if(!mpJoue(T,mpIA(T)))break}
if(T.ph==='gagne')V[i]+=T.qui===p?1:0;else{const F=mpViv(T);V[i]+=F.includes(p)?mpRente(T,p)/F.reduce((a,q)=>a+mpRente(T,q),0):0}});return V.map(x=>x/k)}
/* cherche un échange qui complète une couleur : ce qu’il donne, plus l’argent qu’il faut */
function mpPropose(S,p){const J=S.j[p];let b=null,bg=(J.s||{}).bg||40;const Q=[];for(let g=0;g<8;g++){const M=MP_GR[g].filter(c=>mpA(S,c).o!==p);if(M.length!==1||MP_GR[g].length===M.length)continue;const c=M[0],o=mpA(S,c).o;if(o==null)continue;
const X=[[],...mpDe(S,p).filter(x=>MP_C[x].g!==g&&!mpBati(S,MP_C[x].g)&&!(MP_C[x].g<8&&mpTout(S,p,MP_C[x].g))).map(x=>[x])];
for(const P of X)for(const s of [-200,-100,0,50,100,200,300,450,600,800]){if(s>J.c-60||-s>S.j[o].c)continue;const E={de:p,a:o,d:{c:Math.max(0,s),p:P,l:0},v:{c:Math.max(0,-s),p:[c],l:0}};if(S.ref[mpCleE(E)]>S.n-S.j.length*8||mpNonEch(S,E))continue;const T=mpSi(S,T=>mpEchange(T,E,1)),me=mpVal(T,p)-mpVal(S,p);if(me<=bg)continue;const F=S.j[o].t==='h'?{...S,j:S.j.map((x,i)=>i===o?{...x,v:1}:x)}:S;if(!mpAccepte(F,E))continue;if(J.v===2)Q.push([me,E]);else{b=E;bg=me}}}
if(!Q.length)return b;/* fort : les trois meilleures offres sont essayées, et il ne propose que si ses chances montent vraiment */const V=[];for(const [,E] of Q.sort((x,y)=>y[0]-x[0]))if(V.length<3&&!V.some(x=>x.a===E.a&&x.v.p[0]===E.v.p[0]&&x.d.p[0]===E.d.p[0]))V.push(E);const A=mpSonde([S,...V.map(E=>mpSi(S,T=>mpEchange(T,E,1)))],p,30,900),i=A.indexOf(Math.max(...A.slice(1)),1);return A[i]>A[0]+.04?V[i-1]:null}
const mpCleE=E=>[E.de,E.a,E.d.p.join('.'),E.v.p.join('.')].join('/');
/* d’abord ce qui rapporte le moins, jamais une couleur complète tant qu’il reste autre chose */
function mpTrouve(S,p){const L=mpDe(S,p),h=L.filter(c=>!mpNonHyp(S,p,c)).sort((a,b)=>(mpTout(S,p,MP_C[a].g)?1e3:0)+MP_C[a].p-(mpTout(S,p,MP_C[b].g)?1e3:0)-MP_C[b].p);if(h.length&&!mpTout(S,p,MP_C[h[0]].g))return{t:'hyp',c:h[0]};const B=L.filter(c=>S.a[c].h);const v=B.filter(c=>!mpNonVendre(S,p,c)).sort((a,b)=>MP_C[a].l[S.a[a].h]-MP_C[b].l[S.a[b].h]);if(v.length)return{t:'vendre',c:v[0]};if(B.length)return{t:'raser',c:B[0]};return h.length?{t:'hyp',c:h[0]}:null}
/* ce qu’il fait de ses biens avant de lancer ; null = rien */
function mpGere(S,p){const J=S.j[p],R=mpReserve(S,p),L=mpDe(S,p),n=c=>{const h=S.a[c].h,C=MP_C[c];return(C.l[h+1]-C.l[h])/C.b*(h<3?1:.6)},B=L.filter(c=>!mpNonBatir(S,p,c)&&J.c-MP_C[c].b>=R).sort((a,b)=>n(b)-n(a));if(B.length)return{t:'batir',c:B[0]};
/* fort : hypothéquer ce qui rapporte peu pour monter vite à trois maisons */
if(J.v===2){const X={...S,j:S.j.map((x,i)=>i===p?{...x,c:1e5}:x)},N=L.filter(c=>!mpNonBatir(X,p,c)).sort((a,b)=>n(b)-n(a))[0];if(N!=null&&S.a[N].h<3){const H=L.filter(c=>!mpNonHyp(S,p,c)&&!(MP_C[c].g<8&&mpTout(S,p,MP_C[c].g))),x=c=>mpLoyer(S,c,{de:7})/mpHyp(c);if(H.length&&J.c+H.reduce((s,c)=>s+mpHyp(c),0)-MP_C[N].b>=R)return{t:'hyp',c:H.sort((a,b)=>x(a)-x(b))[0]}}}
const M=L.filter(c=>S.a[c].m&&J.c-mpLever(c)>=R+(mpTout(S,p,MP_C[c].g)?0:250)).sort((a,b)=>mpTout(S,p,MP_C[b].g)-mpTout(S,p,MP_C[a].g));if(M.length)return{t:'lever',c:M[0]};
if(S.prop!==S.n){S.prop=S.n;const E=mpPropose(S,p);if(E){S.ref[mpCleE(E)]=S.n;return{t:'propose',e:E}}}return null}
function mpIA(S){const p=S.qui,J=S.j[p],t=S.f[0],v=J.v;switch(S.ph){
case'lance':return mpGere(S,p)||{t:'lance'};case'fin':return mpGere(S,p)||{t:'fin'};
case'prison':{const G=mpGere(S,p);if(G)return G;const libre=MP_C.filter((c,i)=>c.p&&!S.a[i]).length,[,m]=mpDanger(S,p),veut=libre>5||m<150;if(J.pr<3&&veut){if(J.cl.length)return{t:'carte'};if(J.c>50+mpReserve(S,p))return{t:'payer'}}return{t:'lance'}}
case'achat':{const C=MP_C[t.c];if(J.c<C.p)return{t:'refuse'};const y=J.s;if(y&&(y.ba>400||y.g&&(y.g[C.g]||1)<.7))return{t:y.ba>400?J.c-C.p>=y.ba?'achete':'refuse':mpPrix(S,p,t.c)>C.p*1.7?'achete':'refuse'};return{t:J.c-C.p>=(J.s&&J.s.ba!=null?J.s.ba:v?Math.min(60,mpReserve(S,p)):100)||mpPrix(S,p,t.c)>C.p*1.7?'achete':'refuse'}}
case'enchere':{const mx=Math.min(J.c-(v?20:80),Math.round(mpPrix(S,p,t.c)*(J.s&&J.s.en||[.85,1,.85][v])));const pas=t.b<100?10:20,m=t.b?t.b+pas:10;return m<=mx?{t:'mise',m}:{t:'passe'}}
case'encb':{const k=t.k,L=p===t.p?[t.c]:mpSites(S,p,k),v1=Math.max(...L.map(c=>{const C=MP_C[c],h=S.a[c].h;return C.b+(C.l[h+1]-C.l[h])*.25})),m=Math.max(t.b+10,mpMin(S,p,k));return m<=Math.min(J.c-mpReserve(S,p),v1)?{t:'mise',m}:{t:'passe'}}
case'place':return{t:'place',c:t.L.slice().sort((a,b)=>(MP_C[b].l[S.a[b].h+1]-MP_C[b].l[S.a[b].h])-(MP_C[a].l[S.a[a].h+1]-MP_C[a].l[S.a[a].h]))[0]};
case'hypo':return{t:J.c-mpLever(t.c)>mpReserve(S,p)?'leve':'garde'};case'echange':{const g=mpGain(S,S.ech);if(v<2||g<-600)return{t:g>=0?'oui':'non'};const C={...S,ph:S.ret||'lance',qui:S.q,ech:null,ret:null},A=mpSonde([C,mpSi(C,T=>mpEchange(T,S.ech,1))],p,60,900);return{t:A[1]>A[0]+.02?'oui':'non'}};
case'dette':if(J.c>=t.m)return{t:'payer'};return J.c+mpLiq(S,p)<t.m?{t:'faillite'}:mpTrouve(S,p)}}
/* le même fichier sert de travailleur (plPense, js/71) : l’écran reste fluide pendant qu’il réfléchit */
if(typeof document==='undefined'&&typeof WorkerGlobalScope!=='undefined')onmessage=e=>{const{id,S}=e.data;postMessage({id,r:mpIA(S),m:{prop:S.prop,ref:S.ref}})};
