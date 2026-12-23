/* Académie : langue, petites fenêtres et calculateurs (APSAD R4 et R7, DGPC, TF/TG). */
const acFr=()=>acUi.get('aclang')==='fr';
const LX=(a,f)=>acFr()?f:a;
/* mots latins isolés dans une phrase arabe : l’ordre reste lisible */
const bdx=s=>acFr()||s==null?s:String(s).replace(/[A-Za-zÀ-ÿŒœ0-9][A-Za-zÀ-ÿŒœ0-9²]*(?:[ \u00A0\u2060'’\-\/.,:%°+&]+[A-Za-zÀ-ÿŒœ0-9²]+)*/g,m=>'\u2066'+m+'\u2069');
/* leçon dans la langue choisie */
const eL=e=>{if(!acFr())return e;const f=FR[e.id];return f?Object.assign({},e,{t:f.t,s:f.s,ex:f.ex,n:f.n}):e};
const acPd=s=>{const [a,b,c]=s.split('-');return new Date(+a,+b-1,+c)};
/* fenêtre d’un calculateur : mêmes gestes qu’une <dialog>, dans une fenêtre d’Alfred */
function acDlg(){const w=el('div','pvs'),p=el('div','pvsp acdl');w.dataset.s='ac';w.appendChild(p);p.showModal=()=>{$('#pv').appendChild(w);p.open=true};p.close=()=>{w.remove();p.open=false};return p}
/* Alfred commente, en bas de l’écran */
let _acd=0;
function acDit(mood,t){const o=$('#pv');if(!o||!PV.d)return;let b=$('#pv .acdit');if(b)b.remove();b=el('div','acdit');const x=el('span',null,t);x.dir='auto';b.setAttribute('role','status');b.append(alfFace({cheer:'fete',worried:'inquiet',think:'pense'}[mood]||mood),x);o.appendChild(b);clearTimeout(_acd);_acd=setTimeout(()=>b.remove(),2800)}
/* bouton « application » d’une leçon : calculateur d’ici, sinon OSS */
const AC_OUT={dotcalc:()=>dotDlg(),dgdeg:()=>dgDegDlg(),dgdes:()=>dgDesDlg(),dgalm:()=>dgAlmDlg(),detcalc:()=>detCalcDlg(),isocalc:()=>isoCalc()};
const acOss1=()=>{pvAway();open('../hse/','_blank')};
const DK=[["Animalerie",1],["Archives",1],["Atelier mécanique",1],["Atelier électrique",1],["Auvent quai",1],["Bac de trempe à huile",1],["Banc d’essais moteur",.6],["Bandothèque",.3],["Bureaux",1],["Cabine de projection",1],["Cabine de peinture",1],["Cave à huile",.6],["Centres commerciaux",.6],["Centraux téléphoniques",.3],["Chambre froide",.6],["Chambre d’hôpital",.3],["Chambre d’hôtel",.6],["Chaufferie (gaz - fioul)",1],["Chemin de câbles",.6],["Couloirs de circulation",1],["Combles",.6],["Cuisine",1],["Emballages",1],["Entrepôt commun",.6],["Étuve",1],["Filmothèque",.6],["Gaine technique",.6],["Galerie de mine",1],["Groupe électrogène",.6],["Hangars d’avions",.3],["Imprimerie",.6],["Laboratoire (salle blanche)",.3],["Laverie",1],["Local batterie",1],["Local ordures",1],["Machinerie (escalier mécanique, ascenseur…)",1],["Menuiserie",.6],["Parking",1],["Poste de soudure",1],["Risques électriques",.6],["Salle informatique",.3],["Studio radio",1],["Supermarché",.6],["Textile (industrie)",1],["Transformateur",.6],["Vernissage",.6],["Vestiaire",1]];
const DTY=[['FU','Détecteur de fumée (ponctuel)'],['TV','Détecteur thermovélocimétrique'],['TS','Détecteur thermostatique'],['MF','Multiponctuel fumée (par point de prélèvement)']];
function detAmax(ty,S,h,i){const b=i<=20?0:i<=45?1:2;let A,D;
if(ty==='FU'){if(h>12)return null;if(S<=80){A=[80,80,80];D=[6.7,7.2,8]}else if(h<=6){A=[60,60,60];D=[5.8,7.2,9]}else{A=[80,100,120];D=[6.7,8,9.9]}}
else if(ty==='TV'){if(h>7)return null;if(S<=40){A=[40,40,40];D=[5.7,5.7,6.3]}else{A=[30,40,50];D=[4.4,5.7,7.1]}}
else if(ty==='TS'){if(h>4)return null;if(S<=40){A=[24,24,24];D=[4.6,4.6,4.6]}else{A=[18,24,30];D=[3.6,4.6,5.7]}}
else{if(h>=12)return null;if(S<=80){A=[25,25,25];D=[5,5,5]}else if(h<6){A=[30,30,30];D=[5.4,5.4,5.4]}else{A=[35,35,35];D=[5.9,5.9,5.9]}}
return {A:A[b],D:D[b]}}
function detVert(h,i){const r=i<=15?0:i<=30?1:2,T=[[[3,20],[20,30],[30,50]],[[7,25],[25,40],[40,60]],[[10,30],[30,50],[50,70]],[[15,35],[35,60],[60,80]]];if(h>12)return null;const k=h<=5?0:h<=7?1:h<=9?2:3;return T[k][r]}
function detCalcDlg(){const d=acDlg();d.dir=acFr()?'ltr':'rtl';
d.appendChild(el('h2',null,bdx(LX('🧮 حاسبة implantation ديال détecteurs (R7)','🧮 Calculateur d’implantation des détecteurs (R7)'))));const bd=el('div','fb');d.appendChild(bd);
bd.appendChild(el('div','pvmeta',bdx(LX('للتعلم والفهم: كيحسب عدد détecteurs ponctuels الأدنى من جداول R7 (§3.4.2). التصميم الفعلي خدمة installateur.','Pour apprendre et comprendre : calcule le nombre minimal de détecteurs ponctuels selon les tableaux de la R7 (§3.4.2). La conception réelle relève de l’installateur.'))));
let sv={};try{sv=JSON.parse(acUi.get('detc')||'{}')}catch(_){}
const st=Object.assign({ty:'FU',dk:'Bureaux',km:1,S:'',L:'',l:'',h:'3',i:'0'},sv);
const n=x=>parseFloat(String(x).replace(',','.'))||0;
const lab=t=>bd.appendChild(el('label',null,bdx(t)));
let kw,Si;
const sel=(opts,val,fn)=>{const s=el('select');opts.forEach(([v,t])=>{const o=el('option',null,bdx(t));o.value=v;s.appendChild(o)});s.value=val;s.onchange=()=>{fn(s.value);go()};bd.appendChild(s);return s};
const inp=(k,ph)=>{const i=el('input');i.type='text';i.inputMode='decimal';i.placeholder=ph;i.value=st[k];i.oninput=()=>{st[k]=i.value;if((k==='L'||k==='l')&&n(st.L)>0&&n(st.l)>0){st.S=String(Math.round(n(st.L)*n(st.l)*10)/10);Si.value=st.S}go()};bd.appendChild(i);return i};
lab(LX('نوع détecteur','Type de détecteur'));sel(DTY,st.ty,v=>st.ty=v);
lab(LX('الموقع (domaine protégé) ← كيحدد k','Domaine protégé (détermine k)'));sel(DK.map(a=>[a[0],a[0]+' — k = '+String(a[1]).replace('.',',')]).concat([['__','Autre : choisir k à la main']]),st.dk,v=>{st.dk=v;kw.hidden=v!=='__'});
kw=el('div');kw.hidden=st.dk!=='__';kw.appendChild(el('label',null,'k'));{const s=el('select');[[1,'k = 1'],[.6,'k = 0,6'],[.3,'k = 0,3']].forEach(([v,t])=>{const o=el('option',null,t);o.value=v;s.appendChild(o)});s.value=st.km;s.onchange=()=>{st.km=+s.value;go()};kw.appendChild(s)}bd.appendChild(kw);
lab(LX('الطول L (م) — اختياري، باش نعطيك توزيع','Longueur L (m) — facultatif, pour une disposition'));inp('L','12');
lab(LX('العرض l (م) — اختياري','Largeur l (m) — facultatif'));inp('l','8');
lab(LX('مساحة local S (م²)','Surface du local S (m²)'));Si=inp('S','96');
lab(LX('العلو h (م)','Hauteur h (m)'));inp('h','4');
lab(LX('ميلان السقف i (درجات، 0 = مستوي)','Inclinaison du plafond i (degrés, 0 = plat)'));inp('i','0');
const out=el('div','acnote');out.style.marginTop='12px';bd.appendChild(out);
const M=x=>String(x).replace('.',',');
function go(){try{acUi.set('detc',JSON.stringify(st))}catch(_){}out.innerHTML='';const S=n(st.S),h=n(st.h),i=n(st.i),k=st.dk==='__'?+st.km:(DK.find(a=>a[0]===st.dk)||[0,1])[1],L=n(st.L),l=n(st.l);
const line=(t,b)=>{const x=el('div',null,bdx(t));x.style.marginTop='6px';if(b)x.style.fontWeight='800';out.appendChild(x)};
if(S<=0||h<=0){out.textContent=LX('دخل المساحة والعلو.','Saisissez la surface et la hauteur.');return}
const a=detAmax(st.ty,S,h,i);if(!a){out.textContent=bdx(LX('العلو خارج الجدول ديال هاد النوع: خاص étude خاصة أو détecteur آخر (R7 §3.4).','Hauteur hors tableau pour ce type : étude spécifique ou autre type de détecteur (R7 §3.4).'));return}
const An=k*a.A,Na=Math.max(1,Math.ceil(S/An-1e-9));
line('Amax = '+a.A+' m² · k = '+M(k)+' → An = '+M(Math.round(An*10)/10)+' m² · D = '+M(a.D)+' m');
line(LX('الأدنى حسب المساحة: ','Minimum selon la surface : ')+Na+' détecteur(s)');
let N=Na;
if(L>0&&l>0){let best=null;for(let nx=1;nx<=60;nx++)for(let ny=1;ny<=60;ny++){const cx=L/nx,cy=l/ny;if(cx*cy>An+1e-9)continue;if(Math.sqrt((cx/2)**2+(cy/2)**2)>a.D+1e-9)continue;const c=nx*ny;if(!best||c<best.c)best={c,nx,ny,cx,cy}}
if(best){N=Math.max(Na,best.c);line(LX('توزيع شبكي مقترح (كيحترم Amax وD): ','Disposition en grille (respecte Amax et D) : ')+best.nx+' × '+best.ny+' = '+best.c+' détecteurs — '+LX('المسافة ','espacement ')+M(Math.round(best.cx*10)/10)+' m × '+M(Math.round(best.cy*10)/10)+' m');if(best.cx/2<.5||best.cy/2<.5)line(LX('⚠️ الحيط قريب: تأكد من ≥ 0,50 م.','⚠️ Murs proches : vérifiez ≥ 0,50 m.'))}}
line(LX('العدد الأدنى المقترح: ','Nombre minimal proposé : ')+N,1);
if(st.ty==='FU'||st.ty==='MF'){const v=detVert(h,i);if(v)line(LX('البعد العمودي a (fumée) تحت السقف: ','Distance verticale a (fumée) sous le plafond : ')+v[0]+'–'+v[1]+' cm (R7 §3.4.2.3.2)')}else line(LX('détecteurs de chaleur: مباشرة تحت السقف.','Détecteurs de chaleur : directement sous le plafond.'));
line(LX('الحيط: ≥ 0,50 م (إلا الممرات لي أقل من 1 م).','Murs : ≥ 0,50 m (sauf couloirs de moins de 1 m).'));
if(h<3&&(st.ty==='FU'||st.ty==='MF'))line(LX('⚠️ سقف أقل من 3 م: تدابير ضد alarmes الناتجة عن fumeurs.','⚠️ Plafond de moins de 3 m : mesures contre les alarmes dues aux fumeurs.'));
if(st.ty==='MF')line(LX('الشبكة الكاملة (réseau de prélèvement) ما تفوتش 400 م².','Le réseau de prélèvement ne doit pas dépasser 400 m².'));
line(LX('هادا الأدنى النظري ديال R7: installateur كيعدل حسب البيئة (Ae ≤ An).','Minimum théorique selon la R7 : l’installateur ajuste selon l’environnement (Ae ≤ An).'))}
go();const row=el('div','row'),cl=el('button','pvb',LX('سد','Fermer'));cl.onclick=()=>d.close();row.appendChild(cl);d.appendChild(row);if(!d.open)d.showModal()}
const DG_N=x=>parseFloat(String(x).replace(',','.'))||0,DG_M=x=>String(x).replace('.',',');
const DG_SRC=()=>LX('مبني على مشروع décret DGPC (غير مؤكد أنه ساري). للتعلم فقط.','D’après le projet de décret DGPC (entrée en vigueur non confirmée). À but pédagogique.');
function dgDlg(id,title,intro,fields,calc){const d=acDlg();d.dir=acFr()?'ltr':'rtl';
d.appendChild(el('h2',null,bdx(title)));const bd=el('div','fb');d.appendChild(bd);bd.appendChild(el('div','pvmeta',bdx(intro)));
let sv={};try{sv=JSON.parse(acUi.get('dgc_'+id)||'{}')}catch(_){}const st={};fields.forEach(f=>st[f.k]=sv[f.k]!=null?sv[f.k]:f.d);
const out=el('div','acnote');out.style.marginTop='12px';
fields.forEach(f=>{bd.appendChild(el('label',null,bdx(f.l)));let i;if(f.o){i=el('select');f.o.forEach(([v,t])=>{const o=el('option',null,bdx(t));o.value=v;i.appendChild(o)});i.value=st[f.k];i.onchange=()=>{st[f.k]=i.value;go()}}else{i=el('input');i.type='text';i.inputMode='decimal';i.placeholder=f.p||'';i.value=st[f.k];i.oninput=()=>{st[f.k]=i.value;go()}}bd.appendChild(i)});
bd.appendChild(out);
function go(){try{acUi.set('dgc_'+id,JSON.stringify(st))}catch(_){}out.innerHTML='';const line=(t,b)=>{const x=el('div',null,bdx(t));x.style.marginTop='6px';if(b)x.style.fontWeight='800';out.appendChild(x)};try{calc(st,line)}catch(e){line('—')}}
go();const row=el('div','row'),cl=el('button','pvb',LX('سد','Fermer'));cl.onclick=()=>d.close();row.appendChild(cl);d.appendChild(row);if(!d.open)d.showModal()}
function dgDegDlg(){dgDlg('deg',LX('🧮 حاسبة dégagements (DGPC § 5.8)','🧮 Calculateur de dégagements (DGPC § 5.8)'),LX('كيحسب عدد وعرض dégagements حسب عدد الأجراء. ','Calcule le nombre et la largeur des dégagements selon l’effectif. ')+DG_SRC(),
[{k:'N',l:LX('عدد الأجراء فـ local/niveau','Effectif du local / niveau'),d:'',p:'150'},{k:'ss',l:LX('واش sous-sol؟','Sous-sol ?'),d:'0',o:[['0',LX('لا','Non')],['1',LX('نعم','Oui')]]},{k:'pf',l:LX('العمق تحت الأرض (م) — إلا sous-sol','Profondeur (m) — si sous-sol'),d:'3',p:'3'}],
(st,line)=>{const N=DG_N(st.N);if(N<=0){line(LX('دخل عدد الأجراء.','Saisissez l’effectif.'));return}let E=N;
if(st.ss==='1'&&N>100){const dp=DG_N(st.pf),ex=Math.ceil(Math.max(0,dp-2)-1e-9);E=Math.ceil(N/100)*100*(1+0.1*ex);line(LX('الأجراء المحتسبين فـ sous-sol: ','Effectif retenu en sous-sol : ')+Math.round(E)+' ('+LX('تقريب للمئة + 10% لكل متر فوق 2 م','arrondi à la centaine + 10 % par mètre au-delà de 2 m')+')')}
let nb,w;if(E<=20){nb=1;w=.8}else if(E<=100){nb=1;w=1.5}else if(E<=300){nb=2;w=2}else if(E<=500){nb=2;w=2.5}else{const r=E-500;nb=2+Math.ceil(r/500-1e-9);w=2.5+.5*Math.ceil(r/100-1e-9)}
line(LX('العدد الأدنى ديال dégagements: ','Nombre minimal de dégagements : ')+nb,1);line(LX('العرض الأدنى المجموع: ','Largeur cumulée minimale : ')+DG_M(w)+' m',1);
line(LX('كل dégagement ≥ 0,80 م.','Chaque dégagement ≥ 0,80 m.'));
if(st.ss==='1')line(LX('الأدراج لي كتخدم sous-sol: العرض + 50% → ','Escaliers desservant le sous-sol : largeur +50 % → ')+DG_M(Math.round(w*1.5*100)/100)+' m');
line(LX('المصاعد والـ monte-charge ما كيتحسبوش. المسافة لأقرب escalier ≤ 40 م.','Les ascenseurs ne comptent pas. Distance à un escalier ≤ 40 m.'))})}
function dgDesDlg(){dgDlg('des',LX('🧮 حاسبة désenfumage (DGPC § 5.10)','🧮 Calculateur de désenfumage (DGPC § 5.10)'),LX('كيقول واش désenfumage ضروري وشحال السطح/الـ débit. ','Indique si le désenfumage est exigé et la surface ou le débit. ')+DG_SRC(),
[{k:'ty',l:LX('نوع المحل','Type de local'),d:'rdc',o:[['rdc',LX('RDC / étage','RDC / étage')],['ss','Sous-sol'],['av',LX('محل أعمى (aveugle)','Local aveugle')],['es',LX('درج','Escalier')]]},{k:'S',l:LX('المساحة (م²)','Surface (m²)'),d:'',p:'600'}],
(st,line)=>{const S=DG_N(st.S);if(st.ty!=='es'&&S<=0){line(LX('دخل المساحة.','Saisissez la surface.'));return}
const req=st.ty==='es'||st.ty==='av'||(st.ty==='rdc'&&S>300)||(st.ty==='ss'&&S>100);
line(req?LX('✅ désenfumage ضروري.','✅ Désenfumage exigé.'):LX('ℹ️ ماشي ضروري حسب هاد المعايير (RDC/étage ≤ 300 م²، sous-sol ≤ 100 م²).','ℹ️ Non exigé selon ces critères (RDC/étage ≤ 300 m², sous-sol ≤ 100 m²).'),1);
if(!req)return;
if(st.ty==='es'){line(LX('الأدراج: دائما. الفتحات خاصها تتحرك من الأرضية.','Escaliers : toujours. Ouvertures manœuvrables depuis le plancher.'));return}
const A=Math.max(1,Math.round(S)/100);line(LX('طبيعي: فتحات إخراج الدخان ≥ ','Naturel : sections d’évacuation des fumées ≥ ')+DG_M(Math.round(A*100)/100)+' m² ('+LX('وكذلك دخول الهواء','et autant pour l’amenée d’air')+') — '+LX('فالجزء العالي والسفلي','en partie haute et basse'),1);
const q=S/100;line(LX('ميكانيكي: debit ≥ ','Mécanique : débit ≥ ')+DG_M(Math.round(q*100)/100)+' m³/s ('+Math.round(q*3600)+' m³/h)',1)})}
function dgAlmDlg(){dgDlg('alm',LX('🧮 حاسبة نوع الإنذار (DGPC § 5.13.2)','🧮 Type d’alarme requis (DGPC § 5.13.2)'),LX('كيعطيك واش الإنذار الصوتي إلزامي وشنو النوع الأدنى. ','Indique si l’alarme sonore est obligatoire et le type minimal. ')+DG_SRC(),
[{k:'N',l:LX('عدد الأشخاص','Effectif'),d:'',p:'120'},{k:'fl',l:LX('مواد قابلة للالتهاب (خطيرة)؟','Matières inflammables ?'),d:'0',o:[['0',LX('لا','Non')],['1',LX('نعم','Oui')]]},{k:'tp',l:LX('بغيتي temporisation؟','Temporisation souhaitée ?'),d:'0',o:[['0',LX('لا','Non')],['1',LX('نعم','Oui')]]}],
(st,line)=>{const N=DG_N(st.N),fl=st.fl==='1';if(N<=0){line(LX('دخل عدد الأشخاص.','Saisissez l’effectif.'));return}
const req=N>50||fl;line(req?LX('✅ الإنذار الصوتي إلزامي.','✅ Alarme sonore obligatoire.'):LX('ℹ️ ماشي إلزامي (≤ 50 شخص وبلا مواد قابلة للالتهاب).','ℹ️ Non obligatoire (≤ 50 personnes, sans matières inflammables).'),1);if(!req)return;
const t3=N>700||(N>50&&fl);let ty=t3?'3':'4';if(st.tp==='1')ty='2a / 2b';
line(LX('النوع الأدنى: ','Type minimal : ')+(st.tp==='1'?'2a / 2b':'type '+ty),1);
line(LX('الإشارة مسموعة من كل نقطة، autonomie ≥ 5 دقائق.','Signal audible de tout point, autonomie ≥ 5 min.'));
line(LX('Essai ديال الإنذار: مرة فالأسبوع على الأقل (IT 248).','Essai de l’alarme : au moins une fois par semaine (IT 248).'))})}
function isoCalc(){
const d=acDlg();d.dir=acFr()?'ltr':'rtl';d.appendChild(el('h2',null,bdx(LX('🧮 حاسبة TF / TG','🧮 Calculateur TF / TG'))));const bd=el('div','fb');d.appendChild(bd);
const yr=today().slice(0,4),A=acOss.inc.filter(x=>x.typ==='Accident avec arrêt'&&(x.date||'').slice(0,4)===yr),mk=(l,v)=>{bd.appendChild(el('label',null,l));const i=el('input');i.type='text';i.inputMode='decimal';i.value=v;bd.appendChild(i);return i};
const h=mk(bdx(LX('الساعات المخدومة (الشركة كاملة، فالمدة)','Heures travaillées (toute l’entreprise, sur la période)')),(acUi.get('isoh')||'')),a=mk(bdx(LX('حوادث مع توقف (accidents avec arrêt)','Accidents avec arrêt')),String(A.length)),j=mk(bdx(LX('أيام التوقف (jours perdus)','Jours d’arrêt (jours perdus)')),String(A.reduce((s,x)=>s+(+x.jr||0),0)));
const out=el('div','acnote');bd.appendChild(out);bd.appendChild(el('div','pvmeta',bdx(LX('الحوادث والأيام كيتعمرو بوحدهم من قسم Incidents ديال OSS (هاد العام). الساعات كتدخلهم نتا.','Les accidents et jours sont préremplis depuis les Incidents d’OSS de cette année. Les heures, tu les saisis.'))));
const n=s=>parseFloat(String(s).replace(/\s/g,'').replace(',','.'))||0,f=x=>x.toFixed(2).replace('.',',');
const calc=()=>{const H=n(h.value),AA=n(a.value),JJ=n(j.value);acUi.set('isoh',h.value);out.innerHTML='';if(!H){out.textContent=acFr()?'Saisis les heures pour calculer TF et TG.':bdx('أدخل عدد الساعات باش يتحسبو TF و TG.');return}
out.append(el('div',null,bdx('TF = '+f(AA*1e6/H)+'  ('+LX('accidents × 1 000 000 ÷ الساعات','accidents × 1 000 000 ÷ heures')+')')),el('div',null,bdx('TG = '+f(JJ*1e3/H)+'  ('+LX('jours perdus × 1 000 ÷ الساعات','jours perdus × 1 000 ÷ heures')+')')))};
[h,a,j].forEach(i=>i.oninput=calc);calc();
const r=el('div','row'),x=el('button','pvb',LX('سد','Fermer'));x.onclick=()=>d.close();r.appendChild(x);d.appendChild(r);if(!d.open)d.showModal()}
function dotCalc(r,m6){const S=parseFloat(String(r.s).replace(',','.'))||0;if(S<=0)return {n:0,ag:'',why:''};
if(r.c==='D'||r.c==='F')return {n:0,spec:1};
const I=r.a==='I',lit=I?(m6?6:9):6,ag=r.c==='C'?lit+' kg poudre (BC '+LX('ولا','ou')+' ABC)':lit+' '+(I&&r.c==='B'?LX('l ماء مع additif','l eau avec additif'):LX('l ماء','l eau'));let n,why;
if(r.i&&S<=200){n=S<100?1:2;why=LX('زون معزول ≤ 200 m²','zone isolée ≤ 200 m²')}else{const u=I&&m6?150:200;n=Math.ceil(S/u);why=LX('واحد لكل '+u+' m²','1 par '+u+' m²')}
return {n,ag,why}}
function dotDlg(){
const d=acDlg();d.dir=acFr()?'ltr':'rtl';
let Z;try{Z=JSON.parse(acUi.get('dotz')||'[]')}catch(_){Z=[]}if(!Array.isArray(Z)||!Z.length)Z=[{n:'',s:'',a:'I',c:'A',i:0}];const M=acUi.get('dotm')==='6';let m6=M;
d.appendChild(el('h2',null,bdx(LX('🧮 حاسبة الدوطاسيون (APSAD R4)','🧮 Calculateur de dotation (APSAD R4)'))));const bd=el('div','fb');d.appendChild(bd);
bd.appendChild(el('div','pvmeta',bdx(LX('الزون = نفس النشاط، نفس classe de feu، أجزاء متصلة. الحساب كيتدار niveau par niveau. الحمايات التكميلية والتركيبات الخاصة كتزاد (شوف الدروس).','Une zone = même activité, même classe de feu, parties communicantes. Calcule niveau par niveau. Les protections complémentaires et installations particulières sont à ajouter (voir leçons).'))));
{const dt=el('details','dcl');dt.appendChild(el('summary',null,bdx(LX('ℹ️ فهم classes de feu','ℹ️ Comprendre les classes de feu'))));
[['A',LX('مواد صلبة: خشب، ورق، كرطون، ثياب، بلاستيك. كيتحسب بالمساحة (APSAD R4).','Solides : bois, papier, carton, tissus, plastiques. Calcul par la surface (APSAD R4).')],['B',LX('سوائل أو صلبة كتذوب: essence، fioul، solvants، زيوت، صباغة. كيتحسب بالمساحة.','Liquides ou solides liquéfiables : essence, fioul, solvants, huiles, peintures. Calcul par la surface.')],['C',LX('غازات: propane، butane، gaz naturel. كيتحسب بحال B (poudre BC ولا ABC)؛ قطع الغاز قبل ما تطفي.','Gaz : propane, butane, gaz naturel. Calcul comme B (poudre BC ou ABC) ; couper l’arrivée du gaz avant d’éteindre.')],['D',LX('معادن: aluminium، magnésium، sodium، limaille… poudre خاصة بالمعادن، الماء ممنوع.','Métaux : aluminium, magnésium, sodium, limaille… Poudre spéciale métaux, jamais d’eau.')],['F',LX('زيوت ودهون الطبخ (friteuses). extincteur خاص بالمكان.','Huiles et graisses de cuisson (friteuses). Extincteur spécifique au poste.')],['≠',LX('عدة classes فنفس البلاصة: كناخدو classe PRÉDOMINANTE (ديال أكبر charge calorifique). إلا كاينين جوج classes مهمين فأجزاء مختلفة، دير جوج زونات.','Plusieurs classes dans un même lieu : on retient la classe PRÉDOMINANTE (celle de la charge calorifique la plus importante). Si deux classes sont importantes dans des parties distinctes, crée deux zones.')],['+',LX('مخاطر خاصة (armoire électrique، chaufferie…): dotation complémentaire بوحدها، extincteur على أقل من 5 م من الخطر. فنفس الزون ونفس agent: كناخدو الأكبر، ماعدا الأخطار لي بعيدين ب10 م ولا أكثر.','Risques particuliers (armoire électrique, chaufferie…) : dotation complémentaire à part, un extincteur à moins de 5 m du danger. Dans une même zone, même agent : on prend la plus importante, sauf dangers éloignés de 10 m ou plus.')],['⚡',LX('حريق كهربائي: ماشي classe. قطع الكهرباء أولا؛ ما دام كاين التيار، ما تستعملش الماء (CO₂ ولا poudre).','Feu d’origine électrique : ce n’est pas une classe. Couper le courant d’abord ; tant qu’il y a tension, pas de jet d’eau (CO₂ ou poudre).')]].forEach(([k,v])=>{const p=el('div','dclr');p.append(el('b',null,k),el('span',null,bdx(v)));dt.appendChild(p)});
bd.appendChild(dt)}
const mw=el('label');mw.style.cssText='display:flex;gap:8px;align-items:center;margin-top:8px';const mc=el('input');mc.type='checkbox';mc.style.cssText='width:auto;flex:none;margin:0';mc.checked=m6;mc.onchange=()=>{m6=mc.checked;acUi.set('dotm',m6?'6':'9');calc()};mw.append(mc,document.createTextNode(bdx(LX('Industriel : extincteurs ديال 6 l لكل 150 m² (عوض 9 l لكل 200 m²)','Industriel : extincteurs 6 l par 150 m² (au lieu de 9 l par 200 m²)'))));bd.appendChild(mw);
const box=el('div');bd.appendChild(box);const out=el('div','acnote');out.style.marginTop='12px';bd.appendChild(out);
const calc=()=>{try{acUi.set('dotz',JSON.stringify(Z))}catch(_){}out.innerHTML='';let T=0,any=false;
Z.forEach(r=>{const c=dotCalc(r,m6);if(c.spec){if(!(parseFloat(String(r.s).replace(',','.'))>0))return;any=true;const l=el('div',null,bdx((r.n||LX('زون','Zone'))+' — '+r.s+' m² · classe '+r.c+LX(' ← ',' → ')+LX('appareil spécifique خاص يتحط فالمكان (ماكيتحسبش بالمساحة: كيتحدد مع étude de risque / المورد)','appareil spécifique à prévoir au poste (non calculable par la surface : à définir avec l’étude de risque / le fournisseur)')));l.style.marginTop='6px';out.appendChild(l);return}if(!c.n)return;any=true;T+=c.n;const l=el('div',null,bdx((r.n||LX('زون','Zone'))+' — '+r.s+' m² · '+(r.a==='I'?'industriel':'tertiaire')+' · classe '+r.c+LX(' ← ',' → ')+c.n+' × '+c.ag+' ('+c.why+')'+(parseFloat(String(r.s).replace(',','.'))<30?LX(' · أقل من 30 m² : danger localisé (§2.2.2.1) — زيد مساحتو على zone de base لي قريبة',' · < 30 m² : danger localisé (§2.2.2.1) → ajoute sa surface à la zone de base voisine'):'')));l.style.marginTop='6px';out.appendChild(l)});
if(!any){out.textContent=LX('دخل على الأقل زون واحد مع المساحة ديالو.','Entre au moins une zone avec sa surface.');return}
const tot=Math.max(2,T);out.appendChild(Object.assign(el('div',null,bdx(LX('المجموع الأدنى : '+tot+' unité(s) de base'+(T<2?' (الحد الأدنى 2 لكل installation)':''),'Total minimum : '+tot+' unité(s) de base'+(T<2?' (minimum de 2 par installation)':'')))),{style:'margin-top:10px;font-weight:800'}))};
const draw=()=>{box.innerHTML='';Z.forEach((r,k)=>{const c=el('div','acnote');c.style.marginTop='8px';
const mk=(ph,key,t)=>{const i=el('input');i.placeholder=ph;i.value=r[key]||'';if(t)i.inputMode=t;i.oninput=()=>{r[key]=i.value;calc()};return i};
const sl=(key,o)=>{const s=el('select');o.forEach(([v,l])=>{const p=el('option',null,bdx(l));p.value=v;s.appendChild(p)});s.value=r[key];s.onchange=()=>{r[key]=s.value;calc()};return s};
const ck=el('label');ck.style.cssText='display:flex;gap:6px;align-items:center;font-size:13px';const cb=el('input');cb.type='checkbox';cb.style.cssText='width:auto;flex:none;margin:0';cb.checked=!!r.i;cb.onchange=()=>{r.i=cb.checked?1:0;calc()};ck.append(cb,document.createTextNode(bdx(LX('محل معزول / بناية / niveau ≤ 200 m²','Local isolé / bâtiment / niveau ≤ 200 m²'))));
const x=el('button','pvb r acsm','✕');x.type='button';x.onclick=()=>{Z.splice(k,1);if(!Z.length)Z.push({n:'',s:'',a:'I',c:'A',i:0});draw();calc()};
const pl=el('div','pvmeta',bdx(LX('classe de feu PRÉDOMINANTE = ديال أكبر charge calorifique فالزون. جوج classes مهمين فأجزاء مختلفة؟ دير جوج زونات.','Classe de feu PRÉDOMINANTE = celle de la charge calorifique la plus importante de la zone. Deux classes importantes dans des parties différentes ? Fais deux zones.')));pl.style.margin='8px 0 0';c.append(mk(LX('اسم الزون','Nom de la zone'),'n'),mk(LX('المساحة (m²)','Surface (m²)'),'s','decimal'),sl('a',[['I',LX('نشاط industriel (إنتاج، تخزين، ورشات…)','Activité industrielle')],['T',LX('نشاط tertiaire (مكاتب…)','Activité tertiaire (bureaux…)')]]),pl,sl('c',[['A',LX('Prédominante A — صلبة (خشب، ورق، ثياب)','Prédominante A — solides (bois, papier, tissus)')],['B',LX('Prédominante B — سوائل (essence، solvants، زيوت)','Prédominante B — liquides (essence, solvants, huiles)')],['C',LX('Prédominante C — غاز (propane، butane…)','Prédominante C — gaz (propane, butane…)')],['D',LX('Prédominante D — معادن (étude spécifique)','Prédominante D — métaux (étude spécifique)')],['F',LX('Prédominante F — زيوت الطبخ (poste spécifique)','Prédominante F — huiles de cuisson (poste spécifique)')]]),ck,x);box.appendChild(c)})};
draw();calc();
const row=el('div','row'),ad=el('button','pvb g',LX('＋ زون','＋ Zone')),cl=el('button','pvb',LX('سد','Fermer'));
ad.onclick=()=>{Z.push({n:'',s:'',a:'I',c:'A',i:0});draw()};
cl.onclick=()=>d.close();row.append(ad,cl);d.appendChild(row);if(!d.open)d.showModal()}
