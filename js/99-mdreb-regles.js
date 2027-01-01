/* المدرّب : règles du jeu d’entraîneur (le monde, le calendrier, les compétitions, le match, le marché). Aucun écran ici ; tourne aussi dans node (tests, tools/mdreb.cjs).
   Clubs, joueurs et compétitions sont réels et viennent de mdreb/donnees.json (tools/mdreb-donnees.py) ; les notes sont calculées par nous. Ce qui se passe dans une carrière est inventé.
   Une carrière S porte tout son monde : changer donnees.json ne touche jamais une carrière commencée.
   S = {v, an saison qui commence l’été an, s prochain créneau, g hasard, C clubs, J joueurs (null = place libre), K compétitions, cal {créneau: matchs}, me entraîneur, in messages, ht palmarès}
   Créneaux : 2t = mercredi de la semaine t, 2t+1 = samedi ; de MD_S0 (préparation) à MD_SF.
   Joueur : {n nom, a nom arabe, c pays, P postes, b naissance, r note, q plafond, k club (-1 libre), no, ct fin de contrat, w salaire k€/semaine, f fraîcheur, m moral, x forme, ij créneaux d’absence, su matchs de suspension, st:[matchs, buts, passes, jaunes, rouges, somme des notes], ln club qui l’a prêté (-1), li à vendre, gb buts par match}. L’argent est en milliers d’euros. */
const MD_S0=-6,MD_SF=83,mdMi=t=>2*t,mdSa=t=>2*t+1;
const mdR=S=>{let t=S.g=(S.g+0x6D2B79F5)|0;t=Math.imul(t^t>>>15,1|t);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296},mdE=(S,n)=>Math.floor(mdR(S)*n),mdG=S=>(mdR(S)+mdR(S)+mdR(S)+mdR(S)-2)*1.73,mdB=(x,a,b)=>x<a?a:x>b?b:x;
const mdMele=(S,L)=>{for(let i=L.length;i>1;){const j=mdE(S,i--);[L[i],L[j]]=[L[j],L[i]]}return L};
/* ---- championnats : n nom, p pays, h étage au-dessus, b étage au-dessous (réserve MD_RS si on ne le joue pas), up montées directes, d descentes directes, po barrage, q places continentales [clé, nombre]… dans l’ordre du classement */
const MD_L={MAR1:{n:'البطولة الاحترافية',p:'MAR',b:'MAR2',d:2,po:'mar',q:[['CCL',2],['CCC',2]]},MAR2:{n:'البطولة الاحترافية 2',p:'MAR',h:'MAR1',b:'MAR3',up:2,d:2},
ENG1:{n:'الدوري الإنجليزي الممتاز',p:'ENG',b:'ENG2',d:3,q:[['UCL',5],['UEL',2],['UECL',1]]},ENG2:{n:'التشامبيونشيب',p:'ENG',h:'ENG1',b:'ENG3',up:2,d:3,po:'huit'},
ESP1:{n:'الدوري الإسباني',p:'ESP',b:'ESP2',d:3,q:[['UCL',5],['UEL',2],['UECL',1]]},ESP2:{n:'الدرجة الثانية الإسبانية',p:'ESP',h:'ESP1',b:'ESP3',up:2,d:4,po:'quatre'},
ITA1:{n:'الدوري الإيطالي',p:'ITA',b:'ITA2',d:3,q:[['UCL',4],['UEL',2],['UECL',1]]},ITA2:{n:'الدرجة الثانية الإيطالية',p:'ITA',h:'ITA1',b:'ITA3',up:2,d:3,po:'huit'},
GER1:{n:'الدوري الألماني',p:'GER',b:'GER2',d:2,po:'bar',q:[['UCL',4],['UEL',2],['UECL',1]]},GER2:{n:'الدرجة الثانية الألمانية',p:'GER',h:'GER1',b:'GER3',up:2,d:3},
FRA1:{n:'الدوري الفرنسي',p:'FRA',b:'FRA2',d:2,po:'fra',q:[['UCL',4],['UEL',1],['UECL',1]]},FRA2:{n:'الدرجة الثانية الفرنسية',p:'FRA',h:'FRA1',b:'FRA3',up:2,d:3},
POR1:{n:'الدوري البرتغالي',p:'POR',b:'POR2',d:2,q:[['UCL',2],['UEL',2],['UECL',1]]},NED1:{n:'الدوري الهولندي',p:'NED',b:'NED2',d:2,q:[['UCL',2],['UEL',1],['UECL',2]]},
BEL1:{n:'الدوري البلجيكي',p:'BEL',b:'BEL2',d:2,q:[['UCL',1],['UEL',2],['UECL',2]]},TUR1:{n:'الدوري التركي',p:'TUR',b:'TUR2',d:3,q:[['UCL',2],['UEL',1],['UECL',1]]},
KSA1:{n:'الدوري السعودي',p:'KSA',b:'KSA2',d:3,q:[['ACL',5]]},EGY1:{n:'الدوري المصري',p:'EGY',b:'EGY2',d:4,coupe6:1,q:[['CCL',2],['CCC',1]]},
TUN1:{n:'الدوري التونسي',p:'TUN',b:'TUN2',d:3,q:[['CCL',2],['CCC',1]]},ALG1:{n:'الدوري الجزائري',p:'ALG',b:'ALG2',d:3,q:[['CCL',2],['CCC',2]]}};
/* coupes nationales : nom, et créneaux ; toutes à élimination directe sur un match */
const MD_CP={MAR:'كأس العرش',ENG:'كأس الاتحاد الإنجليزي',ESP:'كأس ملك إسبانيا',ITA:'كأس إيطاليا',GER:'كأس ألمانيا',FRA:'كأس فرنسا',POR:'كأس البرتغال',NED:'كأس هولندا',BEL:'كأس بلجيكا',TUR:'كأس تركيا',KSA:'كأس خادم الحرمين الشريفين',EGY:'كأس مصر',TUN:'كأس تونس',ALG:'كأس الجزائر'};
const MD_SC=[7,11,16,20,28,35].map(mdMi).concat(mdSa(40)),MD_SL=[8,19,21,25,31,38].map(mdMi);
/* coupes continentales : m matchs de la première phase, gr nombre de groupes, sl créneaux de la phase, ko tours [nom, deux manches ?, créneaux] */
const MD_LP=[5,6,9,10,13,15,23,24].map(mdMi),MD_KE=[['الملحق',[26,27]],['دور 16',[29,30]],['ربع النهائي',[33,34]],['نصف النهائي',[36,37]],['النهائي',0]];
const MD_CT={UCL:{n:'دوري أبطال أوروبا',z:'E',N:36,m:8,gr:1,ko:MD_KE},UEL:{n:'الدوري الأوروبي',z:'E',N:36,m:8,gr:1,ko:MD_KE},UECL:{n:'دوري المؤتمر الأوروبي',z:'E',N:36,m:6,gr:1,ko:MD_KE},
CCL:{n:'دوري أبطال إفريقيا',z:'A',N:16,m:6,gr:4,ko:[['ربع النهائي',[29,30]],['نصف النهائي',[33,34]],['النهائي',[36,37]]]},CCC:{n:'كأس الكونفدرالية الإفريقية',z:'A',N:16,m:6,gr:4,ko:[['ربع النهائي',[29,30]],['نصف النهائي',[33,34]],['النهائي',[36,37]]]},
ACL:{n:'دوري أبطال آسيا للنخبة',z:'S',N:32,m:8,gr:2,ko:[['دور 16',[29,30]],['ربع النهائي',[33]],['نصف النهائي',[36]],['النهائي',[37]]]}};
const MD_AF=['MAR','EGY','TUN','ALG','SDN','TAN','ANG','RSA','MTN','GUI','CMR','COD','LBY','MLI','MOZ','TOG','ZAM'],MD_AO=['UAE','QAT','IRN','UZB','IRQ','JOR','KSA'],MD_AE=['JPN','KOR','THA','CHN','AUS','MAS','VIE'];
const mdZone=p=>MD_AF.includes(p)?'A':MD_AO.includes(p)?'So':MD_AE.includes(p)?'Sa':'E';
const mdNomK=k=>k==='IC'?'كأس القارات للأندية':k.startsWith('S_')?MD_SU[k.slice(2)]:MD_NT[k]?MD_NT[k].n:k==='QL'?'تصفيات المنتخبات':MD_L[k]?MD_L[k].n:MD_CT[k]?MD_CT[k].n:k==='LC'?'كأس الرابطة الإنجليزية':k.startsWith('C_')?MD_CP[k.slice(2)]:k.startsWith('B_')?'ملحق '+MD_L[k.slice(2)].n:k==='AM'?'ماتش ودي':k;
/* ---- postes, dispositifs ---- */
const MD_PO={G:'حارس',DC:'مدافع وسط',DD:'ظهير يمن',DG:'ظهير يسر',MD:'ارتكاز',MC:'وسط ميدان',MO:'صانع ألعاب',AD:'جناح يمن',AG:'جناح يسر',BU:'مهاجم'},MD_PC={G:'ح',DC:'د.و',DD:'د.ي',DG:'د.س',MD:'رت',MC:'وس',MO:'ص.ل',AD:'ج.ي',AG:'ج.س',BU:'مه'};
/* [poste, x de gauche à droite, y de son but vers l’autre] */
const mdF=s=>s.split(' ').map(q=>{const[p,x,y]=q.split(',');return[p,+x,+y]});
const MD_F={'4-3-3':mdF('G,50,4 DG,13,25 DC,37,18 DC,63,18 DD,87,25 MD,50,37 MC,30,50 MC,70,50 AG,17,74 BU,50,82 AD,83,74'),'4-2-3-1':mdF('G,50,4 DG,13,25 DC,37,18 DC,63,18 DD,87,25 MD,36,39 MC,64,41 AG,17,66 MO,50,64 AD,83,66 BU,50,83'),
'4-4-2':mdF('G,50,4 DG,13,25 DC,37,18 DC,63,18 DD,87,25 AG,14,54 MC,38,46 MC,62,46 AD,86,54 BU,38,80 BU,62,80'),'4-1-4-1':mdF('G,50,4 DG,13,25 DC,37,18 DC,63,18 DD,87,25 MD,50,36 AG,14,60 MC,37,54 MC,63,54 AD,86,60 BU,50,82'),
'4-3-1-2':mdF('G,50,4 DG,13,26 DC,37,18 DC,63,18 DD,87,26 MD,50,37 MC,28,48 MC,72,48 MO,50,64 BU,37,81 BU,63,81'),'4-5-1':mdF('G,50,4 DG,13,24 DC,37,18 DC,63,18 DD,87,24 AG,13,52 MC,32,45 MD,50,36 MC,68,45 AD,87,52 BU,50,79'),
'3-5-2':mdF('G,50,4 DC,27,19 DC,50,16 DC,73,19 DG,10,46 MC,33,47 MD,50,36 MC,67,47 DD,90,46 BU,38,80 BU,62,80'),'3-4-3':mdF('G,50,4 DC,27,19 DC,50,16 DC,73,19 DG,11,46 MC,38,44 MC,62,44 DD,89,46 AG,20,73 BU,50,82 AD,80,73'),
'5-3-2':mdF('G,50,4 DG,10,28 DC,29,18 DC,50,15 DC,71,18 DD,90,28 MC,29,47 MD,50,39 MC,71,47 BU,38,79 BU,62,79'),'5-4-1':mdF('G,50,4 DG,10,27 DC,29,18 DC,50,15 DC,71,18 DD,90,27 AG,16,52 MC,39,44 MC,61,44 AD,84,52 BU,50,78')};
/* points perdus hors de son poste */
const MD_HP={};('DG-DD5 DC-DG6 DC-DD6 DG-AG7 DD-AD7 MD-MC2 MD-DC5 MC-MO3 MO-AG4 MO-AD4 AG-AD2 AG-BU5 AD-BU5 MO-BU5 MC-AG7 MC-AD7 MC-DG9 MC-DD9 MD-DG8 MD-DD8 MD-MO6').split(' ').forEach(s=>{const m=/(\w+)-(\D+)(\d)/.exec(s);MD_HP[m[1]+m[2]]=MD_HP[m[2]+m[1]]=+m[3]});
const mdHors=(P,s)=>{let b=99;for(let i=0;i<P.length;i++){const v=P[i]===s?(i?1:0):(P[i]==='G'||s==='G')?45:(MD_HP[P[i]+s]||14)+(i?1:0);if(v<b)b=v}return b};
/* part de chaque poste dans [attaque, milieu, défense] */
const MD_W={G:[0,0,0],DC:[.05,.12,1],DG:[.34,.3,.7],DD:[.34,.3,.7],MD:[.1,.9,.55],MC:[.35,1,.3],MO:[.85,.6,.05],AG:[.95,.35,.12],AD:[.95,.35,.12],BU:[1.15,.1,0]};
/* ---- qualités : tirées de la note, du poste et du joueur ; jamais enregistrées ---- */
const MD_Q=['السرعة','التقنية','التمرير','التسديد','الدفاع','البدن','الذهن'],MD_QG=['ردة الفعل','اللقف','اللعب بالرجل','الخروج','التمركز','البدن','الذهن'];
const MD_OF={DC:[-5,-8,-5,-22,5,5,1],DG:[5,-1,1,-14,1,1,-1],DD:[5,-1,1,-14,1,1,-1],MD:[-4,-1,3,-10,4,4,3],MC:[-1,3,5,-4,-5,0,3],MO:[2,6,5,1,-16,-5,1],AG:[7,5,0,1,-18,-5,-2],AD:[7,5,0,1,-18,-5,-2],BU:[2,1,-7,6,-25,3,0],G:[2,2,-9,-2,2,-3,1]};
const mdH=s=>{let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return h>>>0};
function mdQual(p){const h=mdH(p.n+p.b),o=MD_OF[p.P[0]],a=2027-p.b;return o.map((d,i)=>Math.round(mdB(p.r+d+((h>>>(i*4))&15)-7.5+(i===0&&p.P[0]!=='G'&&a>30?(30-a)*.9:0)+(i===3&&p.gb?mdB((p.gb-(p.P[0]==='BU'?.36:.2))*14,-4,6):0),12,99)))}
/* ---- argent ---- */
const mdAge=(S,p)=>Math.floor(S.an+1-p.b+(S.s<40?-.4:.1));
const mdVal=(S,p)=>{const a=S.an+1-p.b,f=a<21?1.35:a<24?1.25:a<28?1.1:a<30?.85:a<32?.55:a<34?.28:.1,q=a<25?1+Math.max(0,p.q-p.r)*.07:1;return Math.round(250*Math.exp((p.r-60)*.213)*f*q*(p.P[0]==='G'?.7:1))};
const mdSal=r=>Math.round(10*Math.exp((r-50)*.15))/10,mdBud=s=>Math.round(10000*Math.exp((s-70)*.155));
/* ---- effectifs ---- */
const mdEq=(S,k)=>{const E=S._eq||mdIdx(S);return E[k]||(E[k]=[])};
/* index club -> joueurs, refait au chargement ; jamais enregistré */
function mdIdx(S){const E=S.C.map(()=>[]);S.J.forEach((p,i)=>{if(p&&p.k>=0)E[p.k].push(i)});Object.defineProperty(S,'_eq',{value:E,enumerable:false,writable:true,configurable:true});return E}
function mdVa(S,i,k){const p=S.J[i];if(p.k>=0){const E=mdEq(S,p.k),x=E.indexOf(i);if(x>=0)E.splice(x,1);const T=S.C[p.k].T;if(T&&T.xi)T.xi=T.xi.map(y=>y===i?-1:y)}p.k=k;p.li=0;if(k>=0){const E=mdEq(S,k);E.push(i);const pris=new Set(E.map(j=>j!==i&&S.J[j].no));if(!p.no||pris.has(p.no)){p.no=0;for(let n=2;n<99;n++)if(!pris.has(n)){p.no=n;break}}}}
const mdMoy=(S,k)=>{const L=mdEq(S,k).map(i=>S.J[i].r).sort((a,b)=>b-a).slice(0,14);return L.length?L.reduce((a,b)=>a+b,0)/L.length:50};
/* ---- jeunes inventés : prénom d’un joueur, nom d’un autre, du même pays ---- */
function mdNoms(S){const M={};S.J.forEach(p=>{if(!p)return;const a=p.n.split(' ');if(a.length<2||a[0].length<3)return;const m=M[p.c]=M[p.c]||[[],[]],b=p.a?p.a.split(' '):[];m[0].push([a[0],b.length===a.length?b[0]:'']);m[1].push([a.slice(1).join(' '),b.length===a.length?b.slice(1).join(' '):''])});Object.defineProperty(S,'_no',{value:M,enumerable:false,writable:true,configurable:true});return M}
const MD_NJ=['G','DC','DC','DC','DG','DD','MD','MC','MC','MO','AG','AD','BU','BU'];
function mdJeune(S,c,s,o){o=o||{};const M=S._no||mdNoms(S),m=M[c]&&M[c][0].length>7?M[c]:M.ENG,f=m[0][mdE(S,m[0].length)],n=m[1][mdE(S,m[1].length)],a=o.a||16+mdE(S,3),P=[o.P||MD_NJ[mdE(S,MD_NJ.length)]];
const r=mdB(s-17+(a-16)*2.4+mdG(S)*2.6+(o.x||0),34,80);let q=r+(27-a)*(.85+.45*mdG(S))+(o.x||0)-Math.max(0,s-79)*.45+Math.max(0,66-s)*.12;if(mdR(S)<.03)q+=8;if(P[0]==='AG'||P[0]==='AD')if(mdR(S)<.4)P.push(P[0]==='AG'?'AD':'AG');
return{n:f[0]+' '+n[0],a:f[1]&&n[1]?f[1]+' '+n[1]:0,c,P,b:S.an+1-a,r,q:mdB(q,r,95),k:-1,no:0,ct:S.an+3+mdE(S,2),w:Math.max(.3,mdSal(r)*.6),f:95,m:65,x:6.5,ij:0,su:0,st:[0,0,0,0,0,0],ln:-1,li:0,gb:0,jn:1}}
const mdAdd=(S,p)=>{let i=S.J.indexOf(null,S._lb||0);if(i<0){i=S.J.length;S.J.push(p)}else S.J[i]=p;return i};
/* ---- une carrière neuve : D = donnees.json, k = club choisi, dif 0..2 ---- */
function mdNeuf(D,k,g,dif){const S={v:1,g:g|0,an:D.an,s:MD_S0,dn:D.date,dif,C:[],J:[],K:{},cal:{},in:[],ht:[],ev:{}};
D.clubs.forEach(c=>{S.C.push({n:c[0],a:c[1],p:c[2],l:c[3],s:c[4],st:c[5],cap:c[6]||Math.round(900*Math.exp((c[4]-50)*.09)),c1:c[7],c2:c[8],c3:c[9],bal:mdBud(c[4]),T:null})});
D.clubs.forEach((c,x)=>c[10].forEach(j=>{const b=j[4]||D.an+1-22-mdE(S,10),a=D.an+1-b,P=j[3].split('/'),r=j[5];const q=a<25?mdB(r+(25-a)*(.7+.5*mdG(S))+(a<20&&r>70?2:0),r,95):r;
S.J.push({n:j[0],a:j[1]||0,c:j[2],P,b,r,q,k:x,no:j[6],ct:D.an+1+(a<30?1+mdE(S,4):mdE(S,3)),w:mdSal(r),f:96,m:62+mdE(S,16),x:6.6,ij:0,su:0,st:[0,0,0,0,0,0],ln:j[7]>=0&&j[7]!==x?j[7]:-1,li:0,gb:j[8]?j[8]/100:0})}));
mdIdx(S);mdNoms(S);S.C.forEach((c,x)=>{const pris=new Set(mdEq(S,x).map(i=>S.J[i].no));mdEq(S,x).forEach(i=>{const p=S.J[i];for(let n=2;!p.no;n++)if(!pris.has(n)){p.no=n;pris.add(n)}});mdComplete(S,x,22)});
S.C.forEach((c,x)=>c.T=mdTact(S,x));S.q={};for(const q in MD_CT)S.q[q]=D.comp[q].slice();mdSaison(S);
S.me={c:k,rep:S.C[k].s,cf:60,av:0,mt:0,v:0,n:0,d:0,sc:[],hc:[],su:[],fin:{},w0:0,cs:{ac:2,en:2,st:0,sc:1},en:'eq',fam:{},obj:null,of:[],dt:[],ok:{},serie:0,inv:0};mdArrive(S,k);return S}
/* un effectif trop court est complété par des jeunes du club */
function mdComplete(S,x,n){const c=S.C[x],q={G:3,DC:4,DG:2,DD:2,MD:2,MC:4,MO:1,AG:2,AD:2,BU:3},E=mdEq(S,x),v={};E.forEach(i=>{const p=S.J[i].P[0];v[p]=(v[p]||0)+1});const vide=E.length<11;
if(!(v.G>1)){for(let i=v.G||0;i<2;i++)mdVa(S,mdAdd(S,mdJeune(S,c.p,c.s,{P:'G',a:vide?22+mdE(S,8):18+i*4,x:vide?4:2})),x);v.G=2}
while(mdEq(S,x).length<n){const P=Object.keys(q).sort((a,b)=>(v[a]||0)/q[a]-(v[b]||0)/q[b])[0];v[P]=(v[P]||0)+1;const a=vide?19+mdE(S,13):17+mdE(S,4),p=mdJeune(S,c.p,c.s,{P,a:Math.min(a,24)});if(vide){p.b=S.an+1-a;p.r=mdB(c.s-1.5+mdG(S)*2.6-(a<22?3:0),36,90);p.q=Math.max(p.r,p.q);p.w=mdSal(p.r)}mdVa(S,mdAdd(S,p),x)}}
/* prise en main d’un club */
function mdArrive(S,k){const M=S.me,c=S.C[k];M.c=k;M.dtc=[];M.sv=[];M.cf=60;M.av=0;M.mt=0;M.fam={};M.cs={ac:mdB(Math.round((c.s-52)/9),1,4),en:mdB(Math.round((c.s-52)/9),1,4),st:0,sc:mdB(Math.round((c.s-55)/9),1,4)};M.fin={};const w=mdEq(S,k).reduce((a,i)=>a+S.J[i].w,0);M.w0=w;M.s0=c.s;M.of=[];M.dt=[];M.jv=null;M.su=[];M.serie=0;M.pl=[];M.gh=0;M.wc=Math.round(w*1.12+3);c.T=mdTact(S,k);M.fam[mdCle(c.T)]=55;M.px=null;for(const x in M.tf||{})M.tf[x].w=mdTfW(S,M.tf[x].q);if(S.rv)S.rv.forEach(x=>{if(x.k===k){x.k=-1;x.r=mdB(x.r-15,-100,100)}});M.rk=null;mdObjectif(S)}
const mdCle=T=>T.f+T.st;
/* rang attendu dans son championnat, d’après la force */
const mdAttendu=(S,k)=>{const l=S.C[k].l;return S.K[l]?[...S.K[l].e].sort((a,b)=>S.C[b].s-S.C[a].s).indexOf(k)+1:0};
function mdObjectif(S){const M=S.me,k=M.c,l=S.C[k].l,n=S.K[l].e.length,e=mdAttendu(S,k),L=MD_L[l],q=(L.q||[]).reduce((a,x)=>a+x[1],0),s=[...S.K[l].e].map(x=>S.C[x].s).sort((a,b)=>b-a);
/* ce que la direction demande : une place, un peu en dessous du rang attendu */
const r=e===1&&s[0]-s[1]>.8?1:e<=3?Math.max(2,Math.min(4,e+1-(S.dif>1?1:0))):Math.min(n-(L.d||2)-(L.po==='bar'||L.po==='fra'||L.po==='mar'?L.po==='mar'?2:1:0),e+(e<8?1:2)-(S.dif>1?1:0));M.obj={r,x:r===1?'اللقب':r<=4&&!L.h?'من الأوائل: المركز '+r+' ولا فوق':r<=q?'مشاركة قارية: المركز '+r+' ولا فوق':L.h&&r<=6?'القتال على الصعود: المركز '+r+' ولا فوق':r<=Math.ceil(n*.65)?'وسط الترتيب: المركز '+r+' ولا فوق':'البقاء: المركز '+r+' ولا فوق'}}
/* ================= saison ================= */
const mdTab=E=>Object.fromEntries(E.map(k=>[k,[0,0,0,0,0,0,0,'']]));/* joués, gagnés, nuls, perdus, pour, contre, points, forme */
const mdClas=(S,K,E)=>[...(E||K.e)].sort((a,b)=>{const x=K.t[a],y=K.t[b];return y[6]-x[6]||(y[4]-y[5])-(x[4]-x[5])||y[4]-x[4]||S.C[b].s-S.C[a].s});
const mdMatch=(S,s,m)=>{(S.cal[s]=S.cal[s]||[]).push(m);return m};
/* toutes les rencontres : méthode du cercle ; rend les journées */
function mdRonde(L){const n=L.length,a=[...L],J=[];for(let r=0;r<n-1;r++){const d=[];for(let i=0;i<n/2;i++){const x=a[i],y=a[n-1-i];d.push((r+i)%2?[x,y]:[y,x])}J.push(d);a.splice(1,0,a.pop())}return J}
const MD_SS=[...Array(40).keys()].filter(t=>t!==8&&t!==31),MD_SX=[1,2,3,4,12,14,17,18],MD_SR=[20,21,19,3,22,13,26,36,39,38];
function mdDates(n){let L=MD_SS.map(mdSa);if(n>38)L=L.concat(MD_SX.slice(0,n-38).map(mdMi)).sort((a,b)=>a-b);else for(const t of MD_SR){if(L.length<=n)break;L=L.filter(x=>x!==mdSa(t))}while(L.length>n)L.pop();return L}
function mdSaison(S){const V=mdVainq(S);S.cal={};S.K={};S.pro={};
for(const l in MD_L){const L=MD_L[l],E=[];S.C.forEach((c,i)=>{if(c.l===l)E.push(i)});mdMele(S,E);const K=S.K[l]={e:E,t:mdTab(E),fin:0},J=mdRonde(E);let R=J;if(!L.coupe6)R=J.concat(J.map(d=>d.map(([a,b])=>[b,a])));K.nj=R.length;const D=mdDates(L.coupe6?R.length+10:R.length);if(L.coupe6)K.d2=D.slice(R.length);R.forEach((d,r)=>d.forEach(([a,b])=>mdMatch(S,D[r],{c:l,r:r+1,a,b})))}
for(const p in MD_CP)mdCoupe(S,'C_'+p,S.C.map((c,i)=>c.p===p&&c.l?i:-1).filter(i=>i>=0),MD_SC);
mdCoupe(S,'LC',S.K.ENG1.e.concat(S.K.ENG2.e),MD_SL);
for(const q in MD_CT)mdCont(S,q,S.q[q]);if(V)mdSuper(S,V)}
/* coupe à élimination : les plus forts sont exemptés pour tomber sur une puissance de deux */
function mdCoupe(S,k,E,sl){let n=2;while(n<E.length)n*=2;const T=Math.log2(n),D=sl.slice(sl.length-T),F=[...E].sort((a,b)=>S.C[b].s-S.C[a].s),ex=F.slice(0,n-E.length);S.K[k]={e:E,ko:1,T,D,rd:0,ex,q:F.slice(n-E.length),out:{}};mdTour(S,k)}
const mdNT=n=>n===2?'النهائي':n===4?'نصف النهائي':n===8?'ربع النهائي':n===16?'دور 16':n===32?'دور 32':'دور 64';
function mdTour(S,k){const K=S.K[k];if(K.rd>=K.T)return;const L=mdMele(S,[...K.q]);K.nom=mdNT(L.length+K.ex.length*(K.rd?0:1)+(K.rd?0:0));if(!K.rd)K.nom=mdNT(2**K.T);K.att=L.length/2;K.v=[];for(let i=0;i<L.length;i+=2){let[a,b]=[L[i],L[i+1]];/* le petit reçoit */if(S.C[a].s>S.C[b].s&&S.C[a].l!==S.C[b].l)[a,b]=[b,a];mdMatch(S,K.D[K.rd],{c:k,r:K.nom,a,b,ko:1,nt:L.length===2&&K.rd===K.T-1?1:0})}}
/* phase de ligue ou groupes ; on évite les clubs du même pays */
function mdCont(S,q,E){const T=MD_CT[q],K=S.K[q]={e:E,t:mdTab(E),ct:1,ph:0,g:[],out:{}};
if(T.gr===1)K.g=[E];else if(q==='ACL')K.g=[E.filter(i=>mdZone(S.C[i].p)==='So'),E.filter(i=>mdZone(S.C[i].p)!=='So')];else{const F=[...E].sort((a,b)=>S.C[b].s-S.C[a].s);let b=null,bn=99;for(let t=0;t<40&&bn;t++){const G=[[],[],[],[]];for(let i=0;i<4;i++)mdMele(S,F.slice(i*4,i*4+4)).forEach((x,j)=>G[j].push(x));const n=G.reduce((a,g)=>a+4-new Set(g.map(x=>S.C[x].p)).size,0);if(n<bn){bn=n;b=G}}K.g=b}
K.g.forEach(g=>{let R;if(T.gr===4){const J=mdRonde(g);R=J.concat(J.map(d=>d.map(([a,b])=>[b,a])))}else{let bn=1e9;for(let t=0;t<30&&bn;t++){const J=mdMele(S,mdRonde(mdMele(S,[...g]))).slice(0,T.m),n=J.flat().filter(([a,b])=>S.C[a].p===S.C[b].p).length;if(n<bn){bn=n;R=J}}/* autant à domicile que dehors */const h={};R=R.map(d=>d.map(([a,b])=>{const x=(h[a]||0)>(h[b]||0)||(h[a]||0)===(h[b]||0)&&mdR(S)<.5;if(x)[a,b]=[b,a];h[a]=(h[a]||0)+1;h[b]=(h[b]||0)-1;return[a,b]}))}
R.forEach((d,r)=>d.forEach(([a,b])=>mdMatch(S,MD_LP[r],{c:q,r:r+1,a,b})))})}
/* tour à élimination d’une coupe continentale ; P = paires [mieux classé, l’autre] */
function mdKo(S,q,P){const K=S.K[q],R=MD_CT[q].ko[K.kr];K.P=P.map(p=>({a:p[0],b:p[1]}));K.nom=R[0];const D=R[1]?R[1].map(mdMi):[mdSa(41)];K.fk=D[D.length-1];if(D.length===2)K.P.forEach((p,i)=>{mdMatch(S,D[0],{c:q,r:K.nom,a:p.b,b:p.a,tie:i,lg:1});mdMatch(S,D[1],{c:q,r:K.nom,a:p.a,b:p.b,tie:i,lg:2,ko:1})});else K.P.forEach((p,i)=>mdMatch(S,D[0],{c:q,r:K.nom,a:p.a,b:p.b,tie:i,ko:1,nt:1}))}
function mdContSuite(S,q){const K=S.K[q],T=MD_CT[q];
if(!K.ph){K.ph=1;K.kr=0;const C=K.g.map(g=>mdClas(S,K,g));K.cl=C;const dehors=(L,x)=>L.forEach(k=>K.out[k]=x);
if(T.gr===1){const c=C[0];dehors(c.slice(24),'دور الدوري');K.tete=c.slice(0,8);mdKo(S,q,[0,1,2,3,4,5,6,7].map(i=>[c[8+i],c[23-i]]))}
else if(T.gr===4){dehors(C.flatMap(g=>g.slice(2)),'دور المجموعات');const f=mdMele(S,[[0,1],[1,0],[2,3],[3,2]]);mdKo(S,q,f.map(([i,j])=>[C[i][0],C[j][1]]))}
else{dehors(C.flatMap(g=>g.slice(8)),'دور الدوري');mdKo(S,q,C.flatMap(c=>[[0,7],[3,4],[1,6],[2,5]].map(([i,j])=>[c[i],c[j]])))}return}
const V=K.P.map(p=>p.v);K.P.forEach(p=>K.out[p.v===p.a?p.b:p.a]=K.nom);K.kr++;
if(K.kr>=T.ko.length){K.win=V[0];K.fina=K.P[0].v===K.P[0].a?K.P[0].b:K.P[0].a;return}
if(T.gr===1&&K.kr===1){const t=K.tete;mdKo(S,q,[0,1,2,3,4,5,6,7].map(i=>[t[i],V[7-i]]));/* ordre du tableau : 1 contre 8, 4 contre 5… */K.or=[0,7,3,4,1,6,2,5];return}
const L=K.or?K.or.map(i=>V[i]):V;K.or=null;const P=[];for(let i=0;i<L.length;i+=2)P.push([L[i],L[i+1]]);mdKo(S,q,P)}
/* ---- fin de championnat : descentes, montées, barrages ---- */
const mdB2=c=>/\b(B|II)$|Fortuna$/.test(c.n)&&c.l==='ESP2'||/^(Real Sociedad B|Celta Fortuna)/.test(c.n);/* une équipe réserve ne monte pas */
function mdBarrages(S){const P=S.pro={up:{},dn:{}};
for(const l in MD_L){const L=MD_L[l],K=S.K[l];if(!K)continue;const c=K.cl||(K.cl=mdClas(S,K)),n=c.length;P.dn[l]=c.slice(n-L.d);if(L.h){const m=c.filter(k=>!mdB2(S.C[k]));P.up[l]=m.slice(0,L.up);
const B=S.K['B_'+l]={b:1,rd:0,e:[]},H=S.K[L.h].cl||(S.K[L.h].cl=mdClas(S,S.K[L.h])),hn=H.length,q=m.slice(2,8);
if(L.po==='huit'){B.F=[q[0],q[1]];B.m=[[q[2],q[5]],[q[3],q[4]]];B.t='huit'}else if(L.po==='quatre'){B.m=[[q[0],q[3]],[q[1],q[2]]];B.t='quatre';B.rd=1}
else if(MD_L[L.h].po==='bar'){B.m=[[H[hn-3],q[0]]];B.t='bar';B.rd=1}else if(MD_L[L.h].po==='fra'){B.F=[q[0],H[hn-3]];B.m=[[q[1],q[2]]];B.t='fra'}
else if(MD_L[L.h].po==='mar'){B.m=[[H[hn-4],q[1]],[H[hn-3],q[0]]];B.t='mar';B.rd=2}
B.e=[...new Set(B.m.flat().concat(B.F||[]))];mdBar(S,'B_'+l)}}}
const MD_SB=[mdMi(40),mdMi(41),mdSa(41)];
function mdBar(S,k){const B=S.K[k];B.v=[];B.att=B.m.length;B.nom=B.t==='mar'||B.t==='bar'?'ملحق الصعود والبقاء':B.m.length===1&&(B.t==='huit'||B.t==='quatre')?'نهائي الملحق':'ملحق الصعود';B.m.forEach(([a,b],i)=>mdMatch(S,MD_SB[B.rd],{c:k,r:B.nom,a,b,ko:1,nt:B.nom==='نهائي الملحق'?1:0,tie:i}))}
function mdBarSuite(S,k){const B=S.K[k],l=k.slice(2),L=MD_L[l],P=S.pro,V=B.v;B.rd++;
if(B.t==='huit'&&B.F){B.m=[[B.F[0],V[1]],[B.F[1],V[0]]];B.F=null;return mdBar(S,k)}
if((B.t==='huit'||B.t==='quatre')&&V.length===2){B.m=[[V[0],V[1]]];return mdBar(S,k)}
if(B.t==='fra'&&B.F){B.m=B.F.length===2?[[B.F[0],V[0]]]:[[B.F[0],V[0]]];B.F=B.F.length===2?[B.F[1]]:null;return mdBar(S,k)}
B.fini=1;if(B.t==='huit'||B.t==='quatre'){P.up[l].push(V[0]);return}
B.m.forEach(([h,b],i)=>{if(V[i]!==h){P.up[l].push(V[i]);P.dn[L.h].push(h)}})}
/* ================= équipe ================= */
const mdNote=(S,p,s)=>p.r-mdHors(p.P,s)-Math.max(0,92-p.f)*.17+(p.m-60)*.04+(p.x-6.6)*.8;
const mdLibre=(p,cp)=>!p.ij&&!(p.su&&cp);
/* onze : la meilleure paire joueur-poste d’abord ; cp = match officiel */
function mdOnze(S,k,f,cp,garde){const F=MD_F[f],E=mdEq(S,k).filter(i=>mdLibre(S.J[i],cp)),xi=Array(11).fill(-1),pris=new Set();if(garde)garde.forEach((i,s)=>{if(i>=0&&E.includes(i)&&!pris.has(i)){xi[s]=i;pris.add(i)}});
const N=E.map(i=>F.map(s=>mdNote(S,S.J[i],s[0])));for(let t=xi.filter(i=>i<0).length;t--;){let b=-1e9,bi=-1,bs=-1;for(let e=0;e<E.length;e++){if(pris.has(E[e]))continue;const n=N[e];for(let s=0;s<11;s++)if(xi[s]<0&&n[s]>b){b=n[s];bi=e;bs=s}}if(bi<0)break;xi[bs]=E[bi];pris.add(E[bi])}return xi}
function mdBanc(S,k,xi,cp){const E=mdEq(S,k).filter(i=>!xi.includes(i)&&mdLibre(S.J[i],cp)).sort((a,b)=>S.J[b].r-S.J[a].r),g=E.find(i=>S.J[i].P[0]==='G'),B=g==null?[]:[g];for(const i of E){if(B.length>8)break;if(S.J[i].P[0]!=='G')B.push(i)}return B}
const MD_FK=Object.keys(MD_F);
/* tactique d’un club du téléphone : le dispositif qui lui va le mieux, puis un caractère à lui */
function mdTact(S,k){let b=-1,f='4-3-3';for(const x of['4-3-3','4-2-3-1','4-4-2','3-5-2','4-1-4-1','3-4-3']){const o=mdOnze(S,k,x,0),n=o.reduce((a,i,s)=>a+(i<0?30:mdNote(S,S.J[i],MD_F[x][s][0])),0)+mdE(S,12);if(n>b){b=n;f=x}}return{f,me:0,pr:mdE(S,3),li:mdE(S,3),st:'pdcw'[mdE(S,4)],xi:null}}
/* ================= match =================
   X = {a,b : camps, mn minute, ev événements, fin}. Un camp : {k club, T tactique, on:[{i joueur, s place, f fraîcheur, n note, j jaune, y buts}], bc banc, sb changements restants, g buts, t tirs, tc cadrés, po possession, xg, h domicile} */
function mdCamp(S,k,T,cp,h){T={...T};const xi=mdOnze(S,k,T.f,cp,T.xi),bc=T.bc?T.bc.filter(i=>S.J[i]&&S.J[i].k===k&&mdLibre(S.J[i],cp)&&!xi.includes(i)):[];for(const i of mdBanc(S,k,xi,cp))if(bc.length<9&&!bc.includes(i))bc.push(i);
return{k,T,on:xi.map((i,s)=>i<0?null:{i,s,f:S.J[i].f,n:6.4,j:0,y:0,d:0}).filter(x=>x),bc,so:[],sb:5,g:0,t:0,tc:0,po:0,xg:0,co:0,fa:0,h,mo:0,pen:0,ho:0}}
const mdJ=(S,o)=>S.J[o.i];
function mdForce(S,A){const F=MD_F[A.T.f];let a=0,wa=0,m=0,wm=0,d=0,wd=0,g=40,la=0,ln=0;for(const o of A.on){const p=S.J[o.i],s=F[o.s][0],f=p.f;p.f=o.f;let n=mdNote(S,p,s)+(o.j?-.5:0);p.f=f;if(s==='G'){g=n+(A.gb||0);continue}let w=MD_W[s];if(A.T.ro){const R=mdRole(A.T,o.i,s);if(R){w=w.map((x,i)=>Math.max(0,x+R.w[i]));n+=mdRoleQ(p,R)}}if(o.mq)n-=o.mq;if(o.mr)w=[w[0]*.5,w[1]*.55,w[2]];a+=w[0]*n;wa+=w[0];m+=w[1]*n;wm+=w[1];d+=w[2]*n;wd+=w[2];if(s==='AG'||s==='AD'||s==='DG'||s==='DD'){la+=n;ln++}}
const L=(v,w,c)=>v/Math.max(.5,w)+9*Math.log(Math.max(.4,w)/c),T=A.T,fam=(A.fam-100)*.03,aj=(S.C[A.k].aj||0)+(A.bt||0);A.fl=ln?la/ln:50;
A.A=L(a,wa,4.1)-5.5+T.me*2.2+fam+A.mo+aj;A.M=L(m,wm,4.9)+[-1.5,0,1.8][T.pr]+[-1.5,0,1][T.li]+({p:1,d:-1,c:-1.4,w:0})[T.st]+(T.cn==='c'?.35:0)+fam+A.mo+aj;A.D=L(d,wd,4.6)-T.me*2+[1.5,0,-.4][T.li]-(T.cn==='t'?.7:0)+fam+A.mo+aj;A.G=g}
/* effet du plan de jeu contre celui d’en face, en points d’attaque ; q = qualité des occasions, n = leur nombre */
function mdPlan(A,B){const T=A.T,U=B.T,bas=U.li===0||U.me<0,haut=U.me>0||U.li===2;let a=0,q=1,n=1;if(T.st==='p'){n*=.94;q*=1.07;if(U.pr===2)a-=3;else if(U.pr===0)a+=2;if(U.li===0)a-=1}else if(T.st==='d'){n*=1.05;q*=.97;if(U.pr===2)a+=4.5;if(bas)a-=2}else if(T.st==='c'){if(haut){a+=4.5;q*=1.1}else if(bas)a-=3;else a+=.6}else{a+=mdB((A.fl-B.fl)*.16,-2.5,2.5);if(/^(3-|4-3-1-2)/.test(U.f))a+=2.4;if(U.li===0)a+=2.4;else if(U.li===2)a-=1}return{a,q,n}}
/* les mots du jeu : listes de choix pour l’écran */
const MD_T={me:[[-2,'دفاع كامل'],[-1,'حذر'],[0,'متوازن'],[1,'هجومي'],[2,'كلشي للقدام']],pr:[[0,'خفيف'],[1,'عادي'],[2,'قوي']],li:[[0,'لور'],[1,'وسط'],[2,'عالي']],st:[['p','الاستحواذ'],['d','الكورة الطويلة'],['c','المرتدات'],['w','الأجنحة']]};
function mdDebut(S,m,Ta,Tb){const cp=m.c!=='AM',X={m,a:mdCamp(S,m.a,Ta||S.C[m.a].T,cp,!m.nt),b:mdCamp(S,m.b,Tb||S.C[m.b].T,cp,0),mn:0,ev:[],fin:0};X.a.fam=X.b.fam=92;mdChaud(S,X);return X}
const mdAutre=(X,A)=>A===X.a?X.b:X.a;
function mdPick(S,A,w){let t=0;const W=A.on.map(o=>{const v=w(o,MD_F[A.T.f][o.s][0],S.J[o.i]);t+=v;return v});let r=mdR(S)*t;for(let i=0;i<W.length;i++)if((r-=W[i])<0)return A.on[i];return A.on[A.on.length-1]}
const MD_TW={G:0,DC:.35,DG:.3,DD:.3,MD:.4,MC:.9,MO:1.7,AG:1.9,AD:1.9,BU:2.6},MD_AW={G:.03,DC:.25,DG:1,DD:1,MD:.6,MC:1.3,MO:2.1,AG:1.9,AD:1.9,BU:1};
/* une minute ; rend les événements de cette minute : {k type, c camp 'a'|'b', i joueur, j passeur ou gardien, mn} */
function mdMinute(S,X){if(X.fin)return[];const E=[],mn=++X.mn,ko=X.pr;for(const A of[X.a,X.b]){const p=[.88,1,1.24][A.T.pr]*(A.T.me>1?1.08:1)*(A.ff||1);for(const o of A.on){const s=MD_F[A.T.f][o.s][0],R=A.T.ro&&mdRole(A.T,o.i,s);o.f=Math.max(20,o.f-(s==='G'?.05:.27)*p*(R&&R.f||1))};if(!A.hu)mdBancIA(S,X,A,E)}
if(mn%5===1||E.length||X.maj){if(X.a.T.mk!=null||X.b.T.mk!=null)mdMarque(S,X);mdForce(S,X.a);mdForce(S,X.b);X.maj=0;const a=X.a,b=X.b;a.pl=mdPlan(a,b);b.pl=mdPlan(b,a);if(a.h){a.dh=1}}
const a=X.a,b=X.b,h=a.h?1:0,pa=1/(1+Math.exp(-(a.M-b.M+h*1.6)/12));X.pp=pa;a.po+=pa;b.po+=1-pa;
const A=mdR(S)<pa?a:b,B=A===a?b:a,c=A===a?'a':'b',dif=A.A+A.pl.a+(A===a?h*1.9:-h*.6)-B.D;X.qui=c;
/* tir */
if(mdR(S)<mdB(.268*A.pl.n*Math.exp(dif/36),.03,.7)){A.t++;const cn=mdR(S)<(A.T.cn?MD_CN[A.T.cn].p:.1)&&A.on.length>1,o=mdPick(S,A,(o,s,p)=>cn?(s==='DC'?2.2:s==='BU'?1.6:s==='G'?0:.6):mdTw(A,o,s)*Math.exp((p.r-70)/30)),p=mdJ(S,o);let pa2=mdR(S)<.74?mdPick(S,A,(x,s,q)=>x===o?0:mdAw(A,x,s)*Math.exp((q.r-70)/20)):null;
const br=mdR(S),q0=br<.62?.045:br<.9?.125:.32,tir=mdQual(p)[3],xg=mdB(q0*A.pl.q*(cn&&(A.T.cn||A.cq)?mdCnQ(S,A):1)*Math.exp(dif/54),.01,.85),but=mdB(xg*Math.exp((tir-B.G-(MD_F[A.T.f][o.s][0]==='BU'?5:1))/58),.008,.9);A.xg+=xg;const r=mdR(S);
if(r<but){A.g++;A.tc++;o.y++;o.n+=1.05;if(pa2){pa2.n+=.6;pa2.d++}B.on.forEach(z=>{if(MD_F[B.T.f][z.s][0]==='G')z.n-=.3;else if(z.s<5)z.n-=.12});E.push({k:'but',c,i:o.i,j:pa2?pa2.i:-1,cn,q:br<.62?0:br<.9?1:2})}
else if(r<but+.3){A.tc++;const g=B.on.find(z=>MD_F[B.T.f][z.s][0]==='G');if(g)g.n+=.16+xg*.8;o.n+=.07;E.push({k:'arret',c,i:o.i,j:g?g.i:-1,cn,q:br<.62?0:br<.9?1:2});if(mdR(S)<.45){A.co++;E.push({k:'corner',c})}}
else{o.n-=.05;E.push({k:mdR(S)<.09?'poteau':'rate',c,i:o.i,j:-1,cn,q:br<.62?0:br<.9?1:2})}}
/* penalty */
if(mdR(S)<.0026*Math.exp(dif/54)){const o=mdTireur(S,A),p=mdJ(S,o);A.t++;A.xg+=.77;if(mdR(S)<mdB(.77+(mdQual(p)[3]-B.G)*.004,.55,.92)){A.g++;A.tc++;o.y++;o.n+=.7;E.push({k:'pen',c,i:o.i,j:-1})}else{o.n-=.8;E.push({k:'penr',c,i:o.i,j:-1})}}
/* fautes, cartons */
if(mdR(S)<.24){const D=mdR(S)<.5+.04*(X.b.T.pr-X.a.T.pr)?a:b,cd=D===a?'a':'b';D.fa++;if(mdR(S)<.055)mdFranc(S,X,mdAutre(X,D),E);if(mdR(S)<.17+.03*D.T.pr+.02*(X.db||0)){const o=mdPick(S,D,(x,s)=>s==='G'?.1:MD_W[s][2]+.35);if(o.j||mdR(S)<.022){D.on.splice(D.on.indexOf(o),1);D.so.push(o);o.ex=1;o.n-=1.4;X.maj=1;E.push({k:'rouge',c:cd,i:o.i,j2:o.j?1:0});if(D.hu)X.stop=1}else{o.j=1;o.n-=.15;E.push({k:'jaune',c:cd,i:o.i})}}}
/* blessure */
for(const D of[a,b])if(mdR(S)<.0016){const o=mdPick(S,D,(x,s,p)=>1+Math.max(0,75-x.f)*.06+Math.max(0,S.an+1-p.b-30)*.08);o.bl=1;E.push({k:'bless',c:D===a?'a':'b',i:o.i});if(D.hu)X.stop=1;else mdChange(S,X,D,o,mdRempl(S,D,o),E)}
/* note de fond : dominer rapporte un peu */
if(mn%15===0)for(const D of[a,b]){const O=mdAutre(X,D),v=(D.A-O.D+D.D-O.A)*.006+(D.g-O.g)*.05;for(const o of D.on)o.n+=v+mdG(S)*.09+(S.J[o.i].r-D.moy||0)*.004}
for(const e of E){e.mn=mn;X.ev.push(e)}
const lim=ko?120:90;if(mn===45)X.mt=1;else X.mt=0;if(mn>=lim){if(X.m.ko&&mdEgal(X)){if(!ko){X.pr=1;for(const A of[a,b])A.sb++}else mdPens(S,X)}else X.fin=1}return E}
/* égalité au bout du compte, première manche comprise */
const mdEgal=X=>{const g=X.m.ag||[0,0];return X.a.g+g[0]===X.b.g+g[1]};
function mdPens(S,X){let a=0,b=0,n=0;const t=(A,B)=>mdR(S)<mdB(.75+(A.A-B.G)*.004,.55,.9);X.tb=[[],[]];for(;;){n++;const x=t(X.a,X.b),y=t(X.b,X.a);X.tb[0].push(x);X.tb[1].push(y);a+=x;b+=y;if(n>=5&&a!==b)break}X.a.pen=a;X.b.pen=b;X.fin=1;X.ev.push({k:'tab',c:a>b?'a':'b',mn:120})}
const mdTireur=(S,A)=>{const p=A.T.tp!=null&&A.on.find(o=>o.i===A.T.tp);return p||A.on.reduce((b,o)=>{const v=mdQual(S.J[o.i])[3];return v>b[0]?[v,o]:b},[-1,A.on[0]])[1]};
/* ---- changements ---- */
function mdRempl(S,A,o){const s=MD_F[A.T.f][o.s][0];let b=null,bn=-1e9;for(const i of A.bc){const n=mdNote(S,S.J[i],s);if(n>bn){bn=n;b=i}}return b}
function mdChange(S,X,A,o,i,E){const c=A===X.a?'a':'b',x=A.on.indexOf(o);if(x<0)return false;X.maj=1;if(i==null||A.sb<1){if(o.bl){A.on.splice(x,1);A.so.push(o);if(E)E.push({k:'dehors',c,i:o.i})}return false}
A.sb--;A.bc=A.bc.filter(y=>y!==i);A.so.push(o);A.on[x]={i,s:o.s,f:S.J[i].f,n:6.3,j:0,y:0,d:0,en:X.mn};const e={k:'chg',c,i,j:o.i,mn:X.mn};if(E)E.push(e);else X.ev.push(e);return true}
/* le banc du téléphone : changements, et mentalité selon le score */
function mdBancIA(S,X,A,E){const B=mdAutre(X,A),mn=X.mn;if(mn%5)return;const d=A.g-B.g+((X.m.ag&&(A===X.a?X.m.ag[0]-X.m.ag[1]:X.m.ag[1]-X.m.ag[0]))||0);
if(mn>=55){let me=A.me0||0;if(d<0)me=mn>75?2:1;else if(d>0&&mn>70)me=d>1?0:-1;if(me!==A.T.me){A.T.me=me;X.maj=1}}
if(mn===45&&d<0&&mdR(S)<.6){A.mo=.6;X.maj=1}if([60,65,70,75,80,100].includes(mn)&&A.sb>0){let o=null,v=1e9;for(const x of A.on){const s=MD_F[A.T.f][x.s][0];if(s==='G')continue;const n=x.f+x.n*4+(x.j?-8:0);if(n<v){v=n;o=x}}const i=o&&mdRempl(S,A,o);if(i!=null){const s=MD_F[A.T.f][o.s][0],p=S.J[o.i],f=p.f;p.f=o.f;const av=mdNote(S,p,s);p.f=f;if(mdNote(S,S.J[i],s)>av-2.5)mdChange(S,X,A,o,i,E)}}}
/* plan d’avant-match d’un club du téléphone. Au niveau fort, il prépare la réponse à ce que l’entraîneur joue d’habitude (M.su : ses derniers plans, publics) */
function mdPrepare(S,k,o,h){const T=S.C[k].T,d=S.C[k].s-S.C[o].s+(h?2:-1);T.me=d<-7?-1:d>7?1:0;T.xi=null;const M=S.me;/* au niveau fort, on ne sait jamais tout à fait comment l’autre va jouer : une fois sur trois il change son plan */if(M&&o===M.c&&S.dif>1&&mdR(S)<.34){T.st='pdcw'[mdE(S,4)];T.pr=mdE(S,3);T.li=mdE(S,3)}if(M&&o===M.c&&S.dif&&M.su.length>2){const n={};M.su.forEach(x=>n[x]=(n[x]||0)+1);const[x,v]=Object.entries(n).sort((a,b)=>b[1]-a[1])[0];if(v>=Math.max(3,M.su.length*(S.dif>1?.4:.6))&&(S.dif>1?mdR(S)<.8:mdR(S)<.5)){const[st,pr,li]=x.split('');if(st==='p')T.pr=2;else if(st==='d'){T.pr=0;T.li=0}else if(st==='c'){T.li=0;T.me=Math.min(0,T.me)}else T.li=1;if(li==='2')T.st='c';else if(pr==='2')T.st='d'}}return T}
/* tout un match sans écran */
function mdVite(S,m){const X=mdDebut(S,m,mdPrepare(S,m.a,m.b,!m.nt),mdPrepare(S,m.b,m.a,0));X.a.me0=X.a.T.me;X.b.me0=X.b.T.me;while(!X.fin)mdMinute(S,X);return X}
/* ================= après un match ================= */
function mdNoteMatch(S,X){const m=X.m,am=m.c==='AM',s=S.s;for(const A of[X.a,X.b]){const B=mdAutre(X,A),v=A.g>B.g?1:A.g<B.g?-1:0,J=A.on.concat(A.so);for(const o of J){const p=S.J[o.i],mn=(o.en!=null?X.mn-o.en:X.mn);if(!p)continue;p.f=o.f;const n=mdB(o.n+v*.25,3,10);if(!am){p.st[0]++;p.st[1]+=o.y;p.st[2]+=o.d;p.st[5]+=n;p.x=p.x*.7+n*.3;p.m=mdB(p.m+v*2+(n-6.6)*1.4,15,100);if(o.j){p.st[3]++;if(MD_L[m.c]&&p.st[3]%5===0)p.su=1}if(o.ex){p.st[4]++;p.su=(p.su||0)+(o.j?1:2)}}
if(o.bl){const r=mdR(S);p.ij=Math.max(1,Math.round((r<.5?1+r*5:r<.85?4+r*8:14+mdR(S)*32)*(A.k===(S.me&&S.me.c)?1.05-.08*S.me.cs.en-.035*mdTq(S,'ph'):1)));p.f=70}}
/* une suspension se purge au match suivant */
if(!am){const jo=new Set(J.map(o=>o.i));for(const i of mdEq(S,A.k)){const p=S.J[i];if(p.su&&!jo.has(i))p.su--}}}
m.g=[X.a.g,X.b.g];if(X.a.pen||X.b.pen)m.p=[X.a.pen,X.b.pen];else if(X.mn>90)m.x=1;if(am)return;
const K=S.K[m.c];if(K&&K.t&&!m.ko&&!m.lg){const f=(k,a,b)=>{const t=K.t[k];t[0]++;t[4]+=a;t[5]+=b;if(a>b){t[1]++;t[6]+=3;t[7]+='w'}else if(a<b){t[3]++;t[7]+='l'}else{t[2]++;t[6]++;t[7]+='d'}t[7]=t[7].slice(-5)};f(m.a,X.a.g,X.b.g);f(m.b,X.b.g,X.a.g)}
if(m.lg===1){const r=S.cal[K.fk].find(y=>y.c===m.c&&y.tie===m.tie&&y.lg===2);r.ag=[m.g[1],m.g[0]]}
if(m.ko){const ag=m.ag||[0,0],a=X.a.g+ag[0],b=X.b.g+ag[1],v=a>b||a===b&&X.a.pen>X.b.pen?m.a:m.b;m.v=v;if(K.P)K.P[m.tie].v=v;else if(K.b)K.v[m.tie]=v;else K.v.push(v);const p=v===m.a?m.b:m.a;if(K.out)K.out[p]=m.r}}
/* ================= le temps ================= */
const mdMoiMatch=S=>{const L=S.cal[S.s]||[];return L.find(m=>(m.a===S.me.c||m.b===S.me.c)&&!m.g)};
const mdMarche=s=>s<=5||s>=42&&s<=49;
const mdDate=(S,s)=>{if(S.nat)return new Date(Date.UTC(S.d0[0],S.d0[1],S.d0[2]+s));const d=new Date(Date.UTC(S.an,7,10));d.setUTCDate(d.getUTCDate()+(10-d.getUTCDay())%7+Math.floor(s/2)*7+(s&1?3:0));return d};
/* joue le créneau S.s ; X = match du joueur, déjà terminé (ou rien) ; puis avance */
function mdCreneau(S,X){const I=mdPas(S,X);let r;do r=I.next();while(!r.done);return r.value}
/* le même créneau en petits morceaux : l’écran rend la main entre deux, le téléphone ne se fige pas */
function*mdPas(S,X){if(S.nat)return yield*mdNatPas(S,X);if(S.df&&X)mdDfNote(S,X);const L=S.cal[S.s]||[];for(const m of L){if(m.g)continue;mdNoteMatch(S,X&&X.m===m?X:mdVite(S,m));yield}
/* tours suivants */
for(const k in S.K){const K=S.K[k];if(K.ko&&K.rd<K.T&&K.D[K.rd]===S.s){K.rd++;K.q=K.v.concat(K.rd===1?K.ex:[]);if(K.rd>=K.T){K.win=K.q[0];K.fina=L.filter(m=>m.c===k).map(m=>m.a===K.win?m.b:m.a)[0]}else mdTour(S,k)}
else if(K.ct){if(!K.ph&&S.s===MD_LP[MD_CT[k].m-1]||K.ph&&K.win==null&&S.s===K.fk)mdContSuite(S,k)}else if(K.b&&!K.fini&&S.s===MD_SB[B0(K)])mdBarSuite(S,k)}
if(S.K.EGY1&&!S.K.EGY1.g2&&S.s===S.K.EGY1.d2[0]-1)mdEgypte(S);
if(S.s===mdSa(39)){for(const l in MD_L){const K=S.K[l];if(!K)continue;K.cl=mdClasF(S,l);K.win=K.cl[0];K.fina=K.cl[1]}mdBarrages(S)}
if(S.df)for(const x of S.df.log)if(x.m){x.q=x.m.v===S.me.c?1:0;delete x.m}if(X&&X.m.c!=='AM'){mdBilan(S,X);if(!S.df)mdZid(S,X)}if(S.df){S.me.vire=0;S.me.av=0}mdRepos(S);yield;if(S.s&1)yield*mdSemaine(S);S.s++;return S.s>MD_SF}
const B0=K=>K.rd;
/* championnat d’Égypte : après un tour simple, les six premiers jouent le titre, les autres le maintien, points gardés */
function mdEgypte(S){const K=S.K.EGY1,c=mdClas(S,K),h=c.slice(0,6),b=c.slice(6);K.g2=[h,b];const A=mdRonde(h),R=A.concat(A.map(d=>d.map(([x,y])=>[y,x]))),Q=mdRonde(b);K.d2.forEach((s,r)=>{(R[r]||[]).concat(Q[r]||[]).forEach(([x,y])=>mdMatch(S,s,{c:'EGY1',r:K.nj+r+1,a:x,b:y}))})}
const mdClasF=(S,l)=>{const K=S.K[l];return K.g2?mdClas(S,K,K.g2[0]).concat(mdClas(S,K,K.g2[1])):mdClas(S,K)};
/* entre deux créneaux : trois ou quatre jours */
function mdRepos(S){const j=S.s&1?4:3,M=S.me;for(const p of S.J){if(!p)continue;const moi=p.k===M.c;p.f=Math.min(100,p.f+j*(3.6-Math.max(0,S.an+1-p.b-30)*.11)*(moi&&M.en==='re'?1.3:moi&&M.en==='ph'?.9:1));if(p.ij)p.ij--;p.m+=(62-p.m)*.03}}
/* ---- la semaine : argent, entraînement, marché, progrès ---- */
const mdFin=(S,k,v)=>{const M=S.me;S.C[M.c].bal+=v;M.fin[k]=(M.fin[k]||0)+v};
function*mdSemaine(S){const M=S.me,c=S.C[M.c],t=S.s>>1;const w=mdEq(S,M.c).reduce((a,i)=>a+S.J[i].w,0);mdFin(S,'الأجور',-w);if(M.tf&&mdTfM(S))mdFin(S,'الطاقم',-mdTfM(S));mdFin(S,'التلفزة والمستشهرين',M.w0*.98);if(((t%4)+4)%4===0)mdProgres(S);
const T=c.T,k=mdCle(T);for(const x in M.fam)if(x!==k)M.fam[x]=Math.max(0,M.fam[x]-.8);M.fam[k]=Math.min(100,(M.fam[k]==null?45:M.fam[k])+(M.en==='ta'?6:3)+mdTq(S,'ad')*.5+mdSk(S,'ta'));
yield;mdPaieDettes(S);if(mdMarche(S.s)){yield*mdMercato(S);mdClauseIA(S)}mdVie(S);mdEvt(S);if(t===30)mdPromo(S);
if(S.s===41)S.ev={};/* offres devenues vieilles */M.of=M.of.filter(o=>o.f>=S.s&&S.J[o.i]&&S.J[o.i].k===M.c)}
/* progrès de tout le monde, une fois par mois */
function mdProgres(S){const M=S.me;S.J.forEach(p=>{if(!p)return;const a=S.an+1-p.b+S.s/90-.4,moi=p.k===M.c,jeu=Math.min(1,p.st[0]/Math.max(6,(S.s+6)*.32));if(a<27){const e=p.q-p.r;p.r+=Math.max(0,e)*(a<20?.045:a<23?.055:.05)*(.45+.75*jeu)*(moi?.82+.1*M.cs.en+(a<23?.07*mdSk(S,'dr'):0)+(p.tr?.18:0):1.08)+mdG(S)*.08}
else if(a>30.5){const g=p.P[0]==='G'?3.5:0;p.r-=Math.max(0,a-30-g)*.042*(moi?1.08-.05*M.cs.en:1)*(jeu>.6?.8:1)}else p.r+=mdG(S)*.1+(p.x-6.75)*.05;p.r=Math.round(mdB(p.r,30,95)*100)/100;if(p.r>p.q)p.q=p.r})}
/* message pour l’entraîneur */
const mdDis=(S,k,x,o)=>{S.in.unshift({id:(S.nm=(S.nm||0)+1),s:S.s,an:S.an,k,x,...o});if(S.in.length>70)S.in.length=70};
const MD_LG={ar:0},mdPN=p=>MD_LG.ar&&p.a||p.n,mdCN=c=>c.a||c.n;
/* ---- marché ---- */
const mdMini=E=>E.length>23;
function mdVente(S,i,k,prix){const p=S.J[i],v=p.k;if(v>=0){S.C[v].bal+=prix;/* part promise à l’ancien club */if(p.sv&&p.sv[0]!==v&&prix>0){const a=p.sv[0],x=Math.round(prix*p.sv[1]/100);S.C[v].bal-=x;S.C[a].bal+=x;const M=S.me;if(M&&x)if(a===M.c){M.fin['نسبة من البيع']=(M.fin['نسبة من البيع']||0)+x;mdDis(S,'info',mdPN(p)+' تباع ل'+mdCN(S.C[k])+': النسبة ديالكم '+mdSous(x)+'.',{})}else if(v===M.c)M.fin['نسبة من البيع']=(M.fin['نسبة من البيع']||0)-x}}p.sv=0;p.cl=0;S.C[k].bal-=prix;p.ln=-1;p.ac=0;mdVa(S,i,k);p.w=mdSal(p.r);p.ct=S.an+2+mdE(S,4);p.m=70;(S.tr=S.tr||[]).unshift([S.an,S.s,mdPN(p),v,k,prix]);if(S.tr.length>120)S.tr.length=120}
/* ce que le club demande pour un joueur */
function mdPrix(S,i){const p=S.J[i],c=S.C[p.k],v=mdVal(S,p),rg=mdEq(S,p.k).filter(j=>S.J[j].r>p.r).length;return Math.round(v*(p.li?.9:rg<4?1.75:rg<11?1.4:1.1)*(p.ct<=S.an+1?.7:1)*(1+Math.max(0,c.s-70)*.008))}
function*mdMercato(S){const M=S.me,n=S.s<0?52:S.s===5?60:S.s<10?40:S.s===49?50:26,V=[];S.J.forEach((p,i)=>{if(p&&p.ln<0&&!p.jn)V.push(i)});
for(let z=0;z<n;z++){const k=mdE(S,S.C.length),c=S.C[k];if(k===M.c||!c.l&&mdR(S)<.5)continue;const E=mdEq(S,k);if(E.length>29){/* trop de monde : liste de vente */const o=E.filter(i=>S.J[i].ln<0).sort((a,b)=>S.J[a].r-S.J[b].r)[mdE(S,5)];if(o!=null)S.J[o].li=1;continue}
/* poste le plus faible du onze */
const xi=mdOnze(S,k,c.T.f,0),F=MD_F[c.T.f];let f=0,fv=1e9;xi.forEach((i,s)=>{const v=(i<0?20:S.J[i].r-mdHors(S.J[i].P,F[s][0]))+mdE(S,6);if(v<fv){fv=v;f=s}});const po=F[f][0];let b=-1,bs=0;
for(let t=0;t<90;t++){const i=V[mdE(S,V.length)],p=S.J[i];if(!p||p.k===k||p.k===M.c||mdHors(p.P,po)>1)continue;if(p.k>=0&&(S.C[p.k].s>c.s+3&&!p.li||!mdMini(mdEq(S,p.k))))continue;if(p.r<fv+.5||p.r>c.s+9)continue;const x=p.k<0?0:mdPrix(S,i);if(x>c.bal*.6)continue;const sc=p.r+(p.q-p.r)*.35-Math.max(0,S.an+1-p.b-29)*1.1-x/Math.max(1,c.bal)*4;if(sc>bs){bs=sc;b=i}}
if(b>=0)mdVente(S,b,k,S.J[b].k<0?0:mdPrix(S,b));if(z%6===5)yield}
/* offres pour les joueurs de l’entraîneur */
const E=mdEq(S,M.c).filter(i=>S.J[i].ln<0),of=S.J&&E.length>17?(mdR(S)<.42?1:0)+(E.some(i=>S.J[i].li)?1:0):0;for(let z=0;z<of;z++){const L=E.filter(i=>S.J[i].li),i=z||L.length&&mdR(S)<.6?L[mdE(S,L.length)]:E[mdE(S,E.length)];if(i==null||M.of.some(o=>o.i===i))continue;const p=S.J[i],v=mdVal(S,p),C=S.C.map((c,k)=>k).filter(k=>k!==M.c&&S.C[k].s>p.r-7&&S.C[k].s<p.r+7&&S.C[k].bal>v*.8);if(!C.length)continue;const k=C[mdE(S,C.length)],x=Math.round(v*(p.li?.75+mdR(S)*.35:.9+mdR(S)*.75));const o={id:(S.nm=(S.nm||0)+1),i,k,x,f:S.s+4,mx:Math.round(x*(1.05+mdR(S)*.25))};M.of.push(o);mdDis(S,'offre',mdCN(S.C[k])+' بغاو '+mdPN(p)+' ب '+mdSous(x)+'.',{of:o.id})}}
/* sommes en toutes lettres courtes */
const mdSous=x=>{const a=Math.abs(x),s=x<0?'−':'';return a>=1e6?s+(a/1e6).toFixed(2)+'\u00a0مليار\u00a0€':a>=1000?s+(a/1000).toFixed(a<10000?1:0).replace(/\.0$/,'')+'\u00a0مليون\u00a0€':s+Math.round(a)+'\u00a0ألف\u00a0€'};
/* offre de l’entraîneur : rend {r:'oui'|'non'|'contre', x prix demandé, t raison}. Le club accepte un peu moins que ce qu’il demande, mais jamais au hasard ; après trois offres refusées il ferme la porte jusqu’à la fenêtre suivante (S.ev) */
function mdPeut(S,i){const p=S.J[i],E=mdEq(S,S.me.c);if(p.jn&&p.k>=0)return'باقي ولد الأكاديمية هاد العام';if(E.length>=34)return'عندك 34 لاعب، بيع ولا سرح شي واحد هو اللول';if(p.k<0)return'';if(!mdMarche(S.s))return'الميركاتو مسدود. اللاعبين الأحرار بوحدهم كيقدرو يوقعو دابا';if(p.ln>=0)return'اللاعب غير معار عندهم';if(!mdMini(mdEq(S,p.k))&&!p.li)return'ما بقاوش عندهم لاعبين بزاف، ما كيبيعوش';if((S.ev[i]||0)>2)return'سدو الباب: رفضو 3 عروض ديالك. عاود فالميركاتو الجاي';return''}
/* o : pa payer 40 % maintenant et le reste en deux fois, sv part sur la revente en %, tr un de nos joueurs dans l’échange */
function mdOffre(S,i,x,o){o=o||{};const p=S.J[i],c=S.C[S.me.c],t=mdPeut(S,i);if(t)return{r:'non',t};if(p.k<0)return{r:'oui',x:0};if((o.pa?x*.4:x)>Math.max(0,c.bal))return{r:'non',t:'ما عندكش هاد الفلوس'};if(o.pa&&mdDette(S)+x*.6>mdBud(c.s)*.8)return{r:'non',t:'الكريدي ديالك كبر بزاف، ما كيقبلوش التقسيط'};const cr=o.tr!=null?mdCredit(S,i,o.tr):0;if(o.tr!=null&&!cr)return{r:'non',t:'ما بغاوش '+mdPN(S.J[o.tr])};
const d=mdPrixM(S,i),m=Math.round(d*(.86+(mdH(p.n+S.an+(S.s>20))%100)*.0014)),f=(1+(o.sv||0)*.006)*(o.pa?.95:1),v=x*f+Math.min(cr,d*.8);if(v>=m)return{r:'oui',x};S.ev[i]=(S.ev[i]||0)+1;return v<d*.6?{r:'non',t:'العرض بعيد بزاف على اللي بغاو'}:{r:'contre',x:Math.ceil((Math.max(m,(d+v)/2)-Math.min(cr,d*.8))/f),t:'بغاو كثر شوية'}}
/* ce que le joueur veut : salaire, ou refus */
function mdVeut(S,i){const p=S.J[i],c=S.C[S.me.c],d=p.r-c.s,a=S.an+1-p.b,sa=mdSal(p.r)*(1.05+Math.max(0,d)*.06+(p.k>=0?Math.max(0,S.C[p.k].s-c.s)*.045:-.12));if(d>6.5&&!(a>33&&d<8.5))return{non:'كيشوف راسو كبر من هاد النادي'};if(p.k>=0&&S.C[p.k].s-c.s>10)return{non:'ما بغاش يهبط من '+mdCN(S.C[p.k])};return{w:Math.round(sa*10)/10}}
const mdMasse=S=>mdEq(S,S.me.c).reduce((a,i)=>a+S.J[i].w,0);
function mdAchete(S,i,x,w,an,o){o=o||{};const p=S.J[i],M=S.me,v=p.k,j=o.tr;mdVente(S,i,M.c,x);if(!S.df&&x)mdRec(S,mdMu(S,M.c),'ac',x,mdPN(p)+': '+mdSous(x));p.w=w;p.ct=S.an+an;let y=x;if(o.pa&&x){const r=Math.round(x*.3);y=x-2*r;S.C[M.c].bal+=2*r;(M.dtc=M.dtc||[]).push(...(S.s<20?[[S.an,43],[S.an+1,2]]:[[S.an+1,2],[S.an+1,43]]).map(([an,s])=>({an,s,x:r,n:mdPN(p)})))}if(o.sv)p.sv=[v,o.sv];if(j!=null&&S.J[j]&&S.J[j].k===M.c){const q=S.J[j];mdVa(S,j,v);q.w=mdSal(q.r);q.ct=S.an+3;q.m=70;q.cl=q.sv=0;q.li=0;S.tr.unshift([S.an,S.s,mdPN(q),M.c,v,0])}M.fin['شرا اللاعبين']=(M.fin['شرا اللاعبين']||0)-y;return v}
function mdAccepte(S,o,x,sv){const p=S.J[o.i],M=S.me;if(!p||p.k!==M.c||mdEq(S,M.c).length<17)return false;mdVente(S,o.i,o.k,x);if(!S.df)mdRec(S,mdMu(S,M.c),'ve',x,mdPN(p)+': '+mdSous(x));M.fin['بيع اللاعبين']=(M.fin['بيع اللاعبين']||0)+x;S.tr[0][6]=1;if(sv)p.sv=[M.c,sv];M.of=M.of.filter(y=>y!==o);return true}
/* prêt : k = club qui reçoit */
function mdPrete(S,i,k){const p=S.J[i],o=p.k;mdVa(S,i,k);p.ln=o}
/* ---- les choix de l’entraîneur hors marché ---- */
/* contrat : ce que le joueur demande pour rester, ou refus */
function mdReste(S,i){const p=S.J[i],c=S.C[S.me.c],d=p.r-c.s;if(p.ln>=0)return{non:'معار عندك، ماشي ديالك'};if(p.m<32)return{non:'ماشي فرحان، ما بغاش يهضر على العقد دابا'};if(d>8)return{non:'بغا يمشي لنادي كبر'};return{w:Math.round(Math.max(p.w*(p.r<c.s-6?.85:1),mdSal(p.r)*(1.02+Math.max(0,d)*.05+(p.m<50?.12:0)))*10)/10}}
const mdRompre=(S,i)=>{const p=S.J[i];return Math.round(p.w*26*Math.max(.5,p.ct-S.an-(S.s>40?.8:.2)))};
function mdLibere(S,i){const x=mdRompre(S,i);mdFin(S,'تسريح اللاعبين',-x);S.J[i].ln=-1;mdVa(S,i,-1);mdEq(S,S.me.c).forEach(j=>S.J[j].m-=1)}
/* prêts : k rend les clubs où le joueur jouerait ; mdPretable, un jeune qu’un club plus fort laisse partir */
const mdPourPret=(S,i)=>{const p=S.J[i];return S.C.map((c,k)=>k).filter(k=>k!==S.me.c&&S.C[k].l&&Math.abs(S.C[k].s-p.r)<2.5&&mdEq(S,k).length<30).sort((a,b)=>mdH(p.n+a)-mdH(p.n+b)).slice(0,4)};
const mdPretable=(S,i)=>{const p=S.J[i],M=S.me,c=S.C[M.c];if(!p||p.k<0||p.k===M.c||p.ln>=0||p.jn||S.an+1-p.b>23||S.C[p.k].s<c.s+1.5||p.r>c.s+4||p.r<c.s-9||!mdMini(mdEq(S,p.k)))return false;return mdEq(S,p.k).filter(j=>S.J[j].r>p.r).length>14};
const mdMesPrets=S=>mdEq(S,S.me.c).filter(i=>S.J[i].ln>=0).length;
/* une compétence du club : n niveau, jusqu’à 5 ; le stade grandit de 12 % à chaque fois */
const MD_CS={ac:['الأكاديمية','دراري أحسن كل مارس'],en:['التداريب والطب','اللاعبين كيتطورو وكيبراو دغيا'],sc:['الكشافة','كتشوف شحال ممكن يوصل كل لاعب'],st:['التيران','جمهور كثر = فلوس كثر']};
const mdCout=(S,x)=>Math.round(mdBud(S.C[S.me.c].s)*(x==='st'?.4:.16)*(1+S.me.cs[x]*.45)/10)*10;
function mdMonte(S,x){const M=S.me,p=mdCout(S,x),c=S.C[M.c];if(M.cs[x]>=5||c.bal<p)return false;mdFin(S,'تطوير النادي',-p);M.cs[x]++;if(x==='st')c.cap=Math.round(c.cap*1.12);return true}
/* jusqu’où un joueur peut aller, vu par nos recruteurs (ou notre encadrement) : une fourchette, d’autant plus étroite que le niveau est haut */
function mdPlafond(S,i){const p=S.J[i],n=p.k===S.me.c?S.me.cs.en+1:S.me.cs.sc,l=(5-Math.min(5,n))*2.2,d=((mdH(p.n+p.b)%100)/100-.5)*l;return[Math.round(mdB(p.q+d-l/2,p.r,95)),Math.round(mdB(p.q+d+l/2,p.r,95))]}
/* signature d’un jeune de l’académie */
function mdSigne(S,n){const M=S.me,p=M.jv&&M.jv[n];if(!p||mdEq(S,M.c).length>=34)return false;p.ac=1;const i=mdAdd(S,p);mdVa(S,i,M.c);M.jv.splice(n,1);return true}
/* match amical, avant la saison */
const mdAmi=S=>{const c=S.C[S.me.c],L=S.C.map((x,k)=>k).filter(k=>k!==S.me.c&&Math.abs(S.C[k].s-c.s)<9&&S.C[k].l);return mdMele(S,L).slice(0,5).sort((a,b)=>S.C[b].s-S.C[a].s)};
/* ---- le match de l’entraîneur ---- hu : c’est lui qui décide des changements */
const mdMonCamp=(S,X)=>X.a.k===S.me.c?X.a:X.b;
function mdMonMatch(S,m){const M=S.me,T=S.C[M.c].T,a=m.a===M.c,U=mdPrepare(S,a?m.b:m.a,M.c,!a&&!m.nt),X=mdDebut(S,m,a?T:U,a?U:T),A=a?X.a:X.b,B=a?X.b:X.a;A.hu=1;A.me0=T.me;A.T0={...T};B.me0=B.T.me;const f=M.fam[mdCle(T)];A.fam=f==null?45:f;X.ec=0;mdCoupEnvoi(S,X,A,B);return X}
/* autre dispositif en plein match : chacun prend la place qui lui va */
function mdRefait(S,X,A,f){A.T.f=f;const F=MD_F[f],L=A.on.slice(),pl=new Set(F.map((_,i)=>i));const N=[];for(const o of L)F.forEach((q,s)=>N.push([mdNote(S,S.J[o.i],q[0]),o,s]));N.sort((a,b)=>b[0]-a[0]);const vu=new Set();for(const[,o,s]of N)if(!vu.has(o)&&pl.has(s)){o.s=s;vu.add(o);pl.delete(s)}X.maj=1}
/* le laisser finir tout seul */
function mdFinir(S,X){const A=mdMonCamp(S,X);A.hu=0;X.stop=0;for(const o of A.on.filter(o=>o.bl))mdChange(S,X,A,o,mdRempl(S,A,o));while(!X.fin)mdMinute(S,X);A.hu=1}
/* mots de la mi-temps : ce qui marche dépend du score et de la force de l’autre ; crier trop souvent ne marche plus */
const MD_CA=[['b','برافو عليكم، زيدو هكا'],['p','نقدرو ديرو كثر من هادشي'],['g','غوت: هادشي ما كيسواش!'],['h','بالهدنة، الهدف جاي'],['f','ركزو، ما تعطيوهم والو']];
function mdCause(S,X,k){const M=S.me,A=mdMonCamp(S,X),B=mdAutre(X,A),d=A.g-B.g,e=S.C[M.c].s-S.C[B.k].s,v=d-(e>4?.6:e<-4?-.6:0);let x=0,t='';if(k==='b')x=v>.4?.7:v<0?-.8:.1;else if(k==='p')x=v<=0?e<-6?-.2:.8:d>1?-.3:.3;else if(k==='g'){M.gh=(M.gh||0)+1;x=v<0?mdR(S)<.72-.09*M.gh?1.5:-1:-1.1}else if(k==='h')x=d<0&&e<=0?.8:.2;else x=d===1||d===0&&e<0?.8:d>1?.3:-.1;if(k!=='g')M.gh=Math.max(0,(M.gh||0)-.3);if(x>0)x+=.1*mdSk(S,'hd');A.mo=x;X.maj=1;t=x>.5?'اللاعبين دخلو متحمسين':x>0?'اللاعبين سمعو ليك':x>-.5?'ما تبدل والو':'اللاعبين طاحو ليهم المعنويات';return{x,t}}
/* conseil de l’adjoint contre un plan */
const mdConseil=U=>U.pr===2?'كيضغطو بزاف: الكورة الطويلة كتفوت الضغط ديالهم.':U.me>0||U.li===2?'الدفاع ديالهم طالع: المرتدات تقدر تقتلهم.':/^(3-|4-3-1-2)/.test(U.f)?'ما عندهمش العرض: لعب على الأجنحة.':U.pr===0?'كيخليوك تلعب: الاستحواذ مزيان ضدهم.':U.li===0?'لاصقين اللور: الأجنحة حسن من المرتدات.':U.st==='c'?'كيتسناو المرتدات: ما تطلعش الدفاع بزاف.':'فرقة متوازنة، ما عندهمش نقطة ضعف باينة.';
/* ---- jeunes de l’académie, chaque mois de mars ---- */
function mdPromo(S){const M=S.me,c=S.C[M.c],n=3+mdE(S,3)+(M.cs.ac>3?1:0);M.jv=[];for(let z=0;z<n;z++){const p=mdJeune(S,mdR(S)<.9?c.p:['SEN','CIV','FRA','NGA','BRA','MLI'][mdE(S,6)],c.s,{x:(M.cs.ac-3)*1.5,a:16+mdE(S,2)});M.jv.push(p)}mdDis(S,'jeunes','الأكاديمية وجدات '+n+' ديال الدراري جداد. شوفهم فـ « النادي » وقرر شكون يوقع.',{})}
/* ---- la vie du groupe : contrats, mécontents, presse ---- */
function mdVie(S){const M=S.me,E=mdEq(S,M.c),t=S.s>>1;if(t===18||t===28)E.filter(i=>S.J[i].ct===S.an+1&&S.J[i].ln<0&&S.J[i].r>S.C[M.c].s-6).slice(0,6).forEach(i=>mdDis(S,'contrat','العقد ديال '+mdPN(S.J[i])+' كيسالي هاد الصيف.',{j:i}));
if(t>8&&t<38&&!M.dt.length&&mdR(S)<.2){const L=E.filter(i=>{const p=S.J[i];return p.r>S.C[M.c].s-1&&p.st[0]<t*.35&&!p.ij&&p.ln<0});if(L.length){const i=L[mdE(S,L.length)];M.dt.push({k:'banc',i});return}}
if(t>4&&t<39&&!M.dt.length&&mdR(S)<.2){const x=mdE(S,4);if(x===0){const L=E.filter(i=>S.J[i].x>7.15);if(L.length)M.dt.push({k:'forme',i:L[mdE(S,L.length)]})}else if(x===1&&M.serie<=-2)M.dt.push({k:'crise'});else if(x===2){const L=E.filter(i=>S.an+1-S.J[i].b<21&&S.J[i].q-S.J[i].r>5);if(L.length)M.dt.push({k:'jeune',i:L[mdE(S,L.length)]})}else if(M.serie>=3)M.dt.push({k:'euph'})}}
/* ce que l’on répond à une situation : [phrase, réponses [texte, effet]] */
const MD_DT={banc:p=>[p+' دخل عندك للبيرو: « بغيت نلعب كثر ».',[['وعد ليه بالدقايق','وعد',8,0],['قول ليه الحقيقة: خاصو يخدم كثر','حق',-4,1],['قول ليه الباب محلول إلا بغا يمشي','باب',-14,0]]],forme:p=>['الصحافة كتهضر غير على '+p+'. شنو تقول ليهم؟',[['شكرو قدام الناس','شكر',8,0],['الفرقة كاملة هي اللي كتلعب','فرقة',0,2],['مازال ما دار والو','ما زال',-8,1]]],crise:()=>['النتائج خايبة والجمهور كيصفر. كيفاش غادي تهضر مع الفرقة؟',[['هدنهم: النتائج غادي تجي','هدن',0,4],['غوت عليهم','غوت',0,-3],['تحمل المسؤولية بوحدك','مسؤول',0,6]]],jeune:p=>['المساعد ديالك كيقول '+p+' خاصو الثقة. شنو ندير؟',[['زيد ليه تدريب خاص','خاص',6,0],['خليه بشوية عليه','صبر',2,0]]],euph:()=>['الفرقة رابحة ورا رابحة، وبدا كيبان الكبر. شنو تدير؟',[['رد رجليهم للأرض','أرض',0,1],['خليهم يفرحو','فرح',0,4]]]};
function mdRepond(S,d,n){if(d.k==='ev')return mdEvRep(S,d,n);const M=S.me,x=MD_DT[d.k]('')[1][n],p=d.i!=null?S.J[d.i]:null;if(p)p.m=mdB(p.m+x[2],10,100);const u=d.k==='crise'&&x[1]==='غوت'&&mdR(S)<.45?7:x[3];mdEq(S,M.c).forEach(i=>S.J[i].m=mdB(S.J[i].m+u,10,100));if(x[1]==='باب'&&p)p.li=1;if(x[1]==='خاص'&&p)p.tr=1;if(x[1]==='مسؤول')M.cf=Math.max(5,M.cf-3);M.dt=M.dt.filter(y=>y!==d)}
/* ---- confiance de la direction ---- */
function mdBilan(S,X){const M=S.me,m=X.m,moi=X.a.k===M.c?X.a:X.b,lui=mdAutre(X,moi),v=m.v!=null&&!m.lg?(m.v===M.c?1:-1):Math.sign(moi.g-lui.g),d=S.C[M.c].s-S.C[lui.k].s+(moi.h?3:-3),att=1/(1+Math.exp(-d/6));M.mt++;M[v>0?'v':v<0?'d':'n']++;M.serie=v>0?Math.max(1,M.serie+1):v<0?Math.min(-1,M.serie-1):0;M.inv=v<0?0:(M.inv||0)+1;
const dc=((v+1)/2-att)*(S.dif>1?8:6)+(moi.g-lui.g>2?1:lui.g-moi.g>2?-2:0);M.cf=mdB(M.cf+(dc<0?dc*(1-.07*mdSk(S,'sm')):dc),0,100);const T=moi.T0||S.C[M.c].T;M.su.unshift(T.st+T.pr+T.li);M.su.length=Math.min(M.su.length,7);
if(moi.h&&m.c!=='AM'){const c=S.C[M.c],pl=mdB(.55+(M.cf-50)*.004+(S.C[lui.k].s-c.s)*.012+(MD_CT[m.c]?.12:0),.25,1),n=Math.round(c.cap*pl);m.sp=n;mdFin(S,'التيكيات',Math.round(n*.007*Math.exp((c.s-70)*.05)))}
if(MD_CT[m.c]&&v>=0)mdFin(S,'المكافآت',v?({UCL:2100,UEL:450,UECL:400,ACL:500,CCL:120,CCC:60})[m.c]:({UCL:700,UEL:150,UECL:133,ACL:200,CCL:40,CCC:20})[m.c]);
if(M.cf<(S.dif>1?17:12)&&M.mt>7&&S.s<78){if(!M.av){M.av=M.mt;M.cf+=8;mdDis(S,'grave','الإدارة قلقة بزاف. النتائج خاصها تتصلح فالماتشات الجاية، ولا غادي يبدلوك.',{})}else if(M.mt-M.av>=4)M.vire=1}else if(M.cf>38)M.av=0}
/* clubs qui veulent l’entraîneur : à peu près de son niveau */
function mdBoulots(S,n){const M=S.me,L=[];S.C.forEach((c,k)=>{if(S.K[c.l]&&k!==M.c&&c.s<M.rep+2.5&&c.s>M.rep-9)L.push(k)});return mdMele(S,L).slice(0,n).sort((a,b)=>S.C[b].s-S.C[a].s)}
/* ================= fin de saison ================= */
const mdTopB=(S,l)=>{const E=new Set(S.K[l].e);let b=null;S.J.forEach((p,i)=>{if(p&&E.has(p.k)&&(!b||p.st[1]>b[1]))b=[i,p.st[1]]});return b};
/* bilan de la saison, avant de tout tourner ; rend ce que l’écran raconte */
function mdBilanS(S){const M=S.me,k=M.c,c=S.C[k],l=c.l,K=S.K[l],rg=K.cl.indexOf(k)+1,H={an:S.an,ch:{},moi:{k:mdCN(c),l:mdNomK(l),rg,n:K.cl.length,tr:[],cp:[]}};for(const q in S.K){const Q=S.K[q];if(Q.win!=null&&!q.startsWith('B_')){H.ch[q]=mdCN(S.C[Q.win]);if(Q.win===k)H.moi.tr.push(q);else if(Q.out&&Q.out[k])H.moi.cp.push([q,Q.out[k]])}}
const tb=mdTopB(S,l);H.bu=tb&&[mdPN(S.J[tb[0]]),mdCN(S.C[S.J[tb[0]].k]),tb[1]];const E=mdEq(S,k).map(i=>S.J[i]).filter(p=>p.st[0]>9).sort((a,b)=>b.st[5]/b.st[0]-a.st[5]/a.st[0])[0];H.jo=E&&[mdPN(E),(E.st[5]/E.st[0]).toFixed(2)];
let bb=null;S.J.forEach(p=>{if(p&&p.k>=0&&p.st[0]>19){const v=p.r*.9+(p.st[5]/p.st[0])*7+p.st[1]*.22+p.st[2]*.12;if(!bb||v>bb[0])bb=[v,p]}});H.bo=bb&&[mdPN(bb[1]),mdCN(S.C[bb[1].k])];
const ok=rg<=M.obj.r;H.moi.ob=M.obj.x;H.moi.sf=H.moi.tr.length&&mdAttendu(S,k)>K.cl.length/2?1:0;H.moi.ok=ok;const up=S.pro.up[l]&&S.pro.up[l].includes(k),dn=S.pro.dn[l]&&S.pro.dn[l].includes(k);H.moi.up=up?1:dn?-1:0;const e=mdAttendu(S,k);M.rep=mdB(M.rep+mdB((e-rg)*.35,-2.5,2.5)+H.moi.tr.reduce((a,q)=>a+(MD_L[q]?1.8:MD_CT[q]?2.5:mdPetit(q)?.4:1),0)+(up?1.2:0)-(dn?1.5:0),48,92);M.cf=mdB(M.cf+(ok?14:-16)+H.moi.tr.reduce((a,q)=>a+(mdPetit(q)?3:8),0)+(up?20:0)-(dn?18:0),0,100);if(!ok&&(M.cf<(S.dif>1?30:22)))M.vire=1;
/* primes de classement */mdFin(S,'المكافآت',Math.round(mdBud(c.s)*.5*(1-(rg-1)/K.cl.length)*(1+H.moi.tr.reduce((a,q)=>a+(mdPetit(q)?.08:.3),0))));S.ht.unshift(H);mdZidBilan(S,H);return H}
/* places continentales de la saison suivante */
function mdQualif(S){const Q={},pris=new Set(),N={};for(const q in MD_CT){Q[q]=[];N[q]=MD_CT[q].N}const met=(q,k)=>{if(k==null||pris.has(k)||Q[q].length>=N[q])return false;pris.add(k);Q[q].push(k);return true};met('UCL',S.K.UCL.win);met('UCL',S.K.UEL.win);met('UEL',S.K.UECL.win);met('CCL',S.K.CCL.win);met('CCL',S.K.CCC.win);met('ACL',S.K.ACL.win);
for(const l in MD_L){const L=MD_L[l];if(!L.q)continue;const c=S.K[l].cl,cw=S.K['C_'+L.p].win;let i=0;L.q.forEach(([q,n],x)=>{let r=n;if(x===1&&cw!=null&&S.C[cw].l&&met(q,cw))r--;while(r>0&&i<c.length)if(met(q,c[i++]))r--})}
/* le reste vient des clubs des autres pays, au sort selon leur force */
const X=S.C.map((c,k)=>k).filter(k=>!S.C[k].l&&!pris.has(k)),tire=(q,z,n)=>{while(n-->0){let P=X.filter(k=>!pris.has(k)&&mdZone(S.C[k].p)===z);if(!P.length)P=S.C.map((c,k)=>k).filter(k=>!pris.has(k)&&mdZone(S.C[k].p)===z&&S.K[S.C[k].l]).sort((a,b)=>S.C[b].s-S.C[a].s).slice(0,12);if(!P.length)return;P.sort((a,b)=>(S.C[b].s+mdG(S)*2)-(S.C[a].s+mdG(S)*2));met(q,P[0])||pris.add(P[0])}};
for(const q of['UCL','UEL','UECL'])tire(q,'E',36-Q[q].length);tire('CCL','A',16-Q.CCL.length);tire('CCC','A',16-Q.CCC.length);tire('ACL','So',16-Q.ACL.filter(k=>mdZone(S.C[k].p)==='So').length);tire('ACL','Sa',16-Q.ACL.filter(k=>mdZone(S.C[k].p)==='Sa').length);S.q=Q}
function mdNouvelle(S){const M=S.me,P=S.pro;mdQualif(S);
/* montées et descentes */
for(const l in MD_L){const L=MD_L[l];if(L.h){P.up[l].forEach(k=>S.C[k].l=L.h);P.dn[L.h].forEach(k=>S.C[k].l=l)}if(!MD_L[L.b]&&L.b){const D=P.dn[l],R=S.C.map((c,k)=>k).filter(k=>S.C[k].l===L.b).sort((a,b)=>(S.C[b].s+mdG(S)*2)-(S.C[a].s+mdG(S)*2)).slice(0,D.length);D.slice(0,R.length).forEach(k=>S.C[k].l=L.b);R.forEach(k=>S.C[k].l=l)}}
/* prêts finis, retraites, contrats */
S.an++;S.J.forEach((p,i)=>{if(!p)return;if(p.k<0){const a=S.an+1-p.b;if(a>33||p.r<52||mdR(S)<.5){S.J[i]=null;return}}if(p.ln>=0){mdVa(S,i,p.ln);p.ln=-1}});
S.J.forEach((p,i)=>{if(!p)return;const a=S.an+1-p.b,g=p.P[0]==='G'?3:0,moi=p.k===M.c;p.jn=0;p.su=0;p.f=94;p.x=6.6;p.tr=0;if(a>34+g&&mdR(S)<.3+(a-34-g)*.22||a>42){if(moi)mdDis(S,'info',mdPN(p)+' علق الصباط وعتزل.',{});if(p.k>=0)mdVa(S,i,-1);S.J[i]=null;return}
p.st=[0,0,0,0,0,0];if(p.k>=0&&p.ct<=S.an){if(moi){mdDis(S,'info',mdPN(p)+' سالا ليه العقد ومشا.',{});mdVa(S,i,-1)}else{const d=p.r-S.C[p.k].s;if(d>-9&&mdR(S)<.82){p.ct=S.an+1+mdE(S,4);p.w=mdSal(p.r)}else mdVa(S,i,-1)}}});
Object.defineProperty(S,'_no',{value:S._no||mdNoms(S),enumerable:false,writable:true,configurable:true});
/* force d’un club : son passé, puis ce que vaut son effectif ; budget neuf ; relève */
/* effectif trop long : les moins bons partent libres */
S.C.forEach((c,k)=>{if(k!==M.c)mdEq(S,k).slice().sort((a,b)=>S.J[b].r+(S.J[b].q-S.J[b].r)*.4-S.J[a].r-(S.J[a].q-S.J[a].r)*.4).slice(29).forEach(i=>{if(S.J[i].P[0]!=='G')mdVa(S,i,-1)});const m=mdMoy(S,k);c.s=mdB(c.s*.82+(m+1)*.18,44,91);if(k!==M.c)c.bal=Math.round(c.bal*.3+mdBud(c.s)*(MD_L[c.l]&&MD_L[c.l].h?.8:1));if(k!==M.c){const n=1+mdE(S,3);for(let z=0;z<n&&mdEq(S,k).length<29;z++)mdVa(S,mdAdd(S,mdJeune(S,mdR(S)<.75?c.p:['BRA','ARG','FRA','SEN','CIV','NGA','ESP','POR'][mdE(S,8)],c.s,{x:mdR(S)<.12?6:0})),k)}mdComplete(S,k,k===M.c?16:22)});
/* la relève doit remplacer les vieux au plus haut niveau aussi : le plafond monte avec le club */
S.C.forEach((c,k)=>{if(k!==M.c)c.T=mdTact(S,k)});S.s=MD_S0;S.ev={};S.tr=(S.tr||[]).slice(0,40);mdSaison(S);
const c=S.C[M.c];M.mt=0;M.av=0;M.serie=0;M.of=[];M.dt=[];M.jv=null;M.fin={};const w=mdMasse(S);if(!S.K[c.l]){M.vire=2;mdNatSaison(S);return}M.w0=Math.max(w*.9,M.w0*Math.exp(((MD_L[c.l].h?-1:1)*0+c.s-(M.s0||c.s))*.08));M.s0=c.s;M.wc=Math.round(M.w0*1.2+3);c.bal=Math.max(0,c.bal)*.4+mdBud(c.s)*(.45+M.cf/140);M.cf=mdB(M.cf*.6+26,45,80);mdObjectif(S);mdNatSaison(S);mdRvBouge(S);M.rk=null;mdRvSaison(S)}
/* ================= exploits ================= */
const MD_OK=[['v1','أول ربحة','ربح أول ماتش',S=>S.me.v>0],['v50','50 ربحة','ربح 50 ماتش',S=>S.me.v>=50],['v200','200 ربحة','ربح 200 ماتش',S=>S.me.v>=200],['s5','خمسة متابعين','ربح 5 ماتشات متابعين',S=>S.me.serie>=5],['s10','عشرة متابعين','ربح 10 ماتشات متابعين',S=>S.me.serie>=10],['i15','ما كيخسرش','15 ماتش بلا خسارة',S=>S.me.inv>=15],['i30','الحيط','30 ماتش بلا خسارة',S=>S.me.inv>=30],
['g5','الخمسة','ربح ماتش بفارق 5 أهداف',(S,X)=>X&&X.d>=5],['rt','الرجوع','ربح ماتش كنتي خاسر فيه بجوج',(S,X)=>X&&X.rt],['gr','صيد كبير','ربح نادي أقوى منك ب 8 نقط',(S,X)=>X&&X.d>0&&X.f>=8],['pn','الأعصاب','ربح بضربات الترجيح',(S,X)=>X&&X.pn],
['ch','بطل البلاد','ربح بطولة من الدرجة الأولى',S=>mdA(S,q=>MD_L[q]&&!MD_L[q].h)],['ch3','ثلاثة ألقاب','ربح البطولة 3 مرات',S=>mdNb(S,q=>MD_L[q]&&!MD_L[q].h)>=3],['cp','كاس البلاد','ربح كأس وطنية',S=>mdA(S,q=>q.startsWith('C_'))],['db','الثنائية','البطولة والكأس فموسم واحد',S=>S.ht.some(h=>h.moi.tr.some(q=>MD_L[q]&&!MD_L[q].h)&&h.moi.tr.some(q=>q.startsWith('C_')))],['tb','الثلاثية','البطولة والكأس ودوري الأبطال فموسم واحد',S=>S.ht.some(h=>h.moi.tr.some(q=>MD_L[q]&&!MD_L[q].h)&&h.moi.tr.some(q=>q.startsWith('C_'))&&h.moi.tr.some(q=>['UCL','CCL','ACL'].includes(q)))],
['ucl','ملك أوروبا','ربح دوري أبطال أوروبا',S=>mdA(S,q=>q==='UCL')],['ccl','ملك إفريقيا','ربح دوري أبطال إفريقيا',S=>mdA(S,q=>q==='CCL')],['acl','ملك آسيا','ربح دوري أبطال آسيا للنخبة',S=>mdA(S,q=>q==='ACL')],['ct','كاس قارية','ربح أي كأس قارية',S=>mdA(S,q=>MD_CT[q])],
['mar','بطل المغرب','ربح البطولة الاحترافية',S=>mdA(S,q=>q==='MAR1')],['big','الكبار الخمسة','ربح بطولة فإنجلترا، إسبانيا، إيطاليا، ألمانيا ولا فرنسا',S=>mdA(S,q=>['ENG1','ESP1','ITA1','GER1','FRA1'].includes(q))],['p2','جوج بلدان','ربح البطولة فجوج بلدان',S=>new Set(S.ht.flatMap(h=>h.moi.tr.filter(q=>MD_L[q]&&!MD_L[q].h))).size>=2],
['up','الصعود','طلع بنادي من الدرجة الثانية',S=>S.ht.some(h=>h.moi.up>0)],['sf','من تحت للفوق','ربح لقب مع نادي كان متوقع ليه النص التحتي',S=>S.ht.some(h=>h.moi.sf)],['sv','المنقذ','حقق الهدف مع نادي كيلعب على البقاء',S=>S.ht.some(h=>h.moi.ok&&/البقاء/.test(h.moi.ob))],
['ja','ولد الدار','لاعب من الأكاديمية ديالك وصل ل 75',S=>mdEq(S,S.me.c).some(i=>S.J[i].ac&&S.J[i].r>=75)],['bu','الهداف','لاعب ديالك سجل 25 هدف فموسم',S=>mdEq(S,S.me.c).some(i=>S.J[i].st[1]>=25)],['ve','البياع','بيع لاعب ب 50 مليون € ولا كثر',S=>(S.tr||[]).some(t=>t[5]>=50000&&t[6])],['x5','خمس مواسم','كمل 5 مواسم',S=>S.ht.length>=5],['x10','عشر مواسم','كمل 10 مواسم',S=>S.ht.length>=10],['x20','العمر كامل','كمل 20 موسم',S=>S.ht.length>=20],['nc','سيد القارة','ربح كأس إفريقيا ولا أوروبا مع منتخب',S=>!!S.nt&&S.nt.h.some(h=>h.l===6&&h.k!=='CDM')],['nw','بطل العالم','ربح كأس العالم مع منتخب',S=>!!S.nt&&S.nt.h.some(h=>h.l===6&&h.k==='CDM')],['dv','ملك الديربي','ربح 5 ديال الديربيات',S=>(S.me.dbv||0)>=5],['su','السوبر','ربح كأس سوبر',S=>mdA(S,q=>q.startsWith('S_'))],['cw','بطل العالم للأندية','ربح كأس العالم للأندية',S=>mdA(S,q=>q==='CWC')],['lg','باني الأساطير','3 ديال اللاعبين ولاو أساطير معاك',S=>Object.values(S.mu||{}).reduce((a,m)=>a+Object.values(m.p).filter(p=>p[7]).length,0)>=3],['sk','المعلم','كمل 3 درجات فشي مهارة',S=>Object.values(S.me.sk||{}).some(x=>x>2)]];
const mdA=(S,f)=>S.ht.some(h=>h.moi.tr.some(f)),mdNb=(S,f)=>S.ht.reduce((a,h)=>a+h.moi.tr.filter(f).length,0);
function mdExploits(S,X){const N=[];for(const[k,n,,f]of MD_OK)if(!S.me.ok[k]&&f(S,X)){S.me.ok[k]=S.an;N.push(n)}return N}
