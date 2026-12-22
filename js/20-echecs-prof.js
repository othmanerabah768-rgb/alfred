/* Échecs : Alfred professeur (« علاش؟ »). */
/* Stockfish calcule, l'IA explique seulement. On lui donne la position et des lignes calculées sur le téléphone (rien de personnel) ;
   sa réponse est relue : un coup, une case ou un mat absent de ces lignes => on lui redemande une fois, puis on montre l'explication locale.
   Sans clé IA ou sans internet, l'explication locale suffit. */
const CXPV=[0,1,3,3,5,9,0],CXPL=['','','N','B','R','Q','K'],CXPT=/[♞♝♜♛♚]\uFE0E?/g;
const cxpL=t=>t.replace(CXPT,g=>CXPL[CXG.indexOf(g[0])]),cxpG=t=>t.replace(/[NBRQK]/g,x=>CXG[CXPL.indexOf(x)]+'\uFE0E');
const cxpStrip=t=>t.replace(/[+#!?]+$/,'').replace(/-+$/,'');
const cxpEval=w=>w>=88?'رابح بوضوح':w>=65?'أحسن من الخصم':w>=38?'متعادل تقريبا':w>=14?'أضعف من الخصم':'خاسر';
const cxpGain=d=>d>=9?'ملكة ولا كثر':d>=5?'طور ولا ما يعادلو':d>=3?'قطعة':d===2?'جوج بيونات':'بيون';
/* une ligne du moteur depuis s ; me = camp d'Othman. On ne s'arrête pas au milieu d'une série de prises. */
function cxpLine(s,pv,cp,me){const h=[s],mv=[],san=[],nt=[],bal=x=>x.b.reduce((a,p)=>a+Math.sign(p)*CXPV[Math.abs(p)],0)*me;
for(let i=0;i<pv.length&&i<14;i++){const c=h[i],m=cxParse(c,pv[i]);if(!m)break;const cap=c.b[m.t]||(Math.abs(c.b[m.f])===1&&(m.f&7)!==(m.t&7)?-c.t:0);if(i>=6&&!cap&&!cxIn(c))break;
const n=cxMake(c,m),x=cxpL(cxSan(c,m));h.push(n);mv.push(m);san.push(x);nt.push((c.t===me?'نتا ':'الخصم ')+x+(cap?' (كياخد '+CXP[Math.abs(cap)]+')':'')+(/#$/.test(x)?' (مات)':/\+$/.test(x)?' (شاه)':''))}
const e=h[h.length-1],mt=/#$/.test(san[san.length-1]||'')?(e.t===me?-1:1):0,far=!mt&&Math.abs(cp)>80000?Math.sign(cp)*s.t*me:0;
return {h,mv,san,nt,mt,far,d:bal(e)-bal(s),w:cxWp(cp*s.t*me)}}
/* ce que la pièce jouée attaque à l'arrivée (fourchettes) */
function cxpHits(n,q){const u=Object.assign({},n,{t:-n.t,ep:-1}),v=CXV[Math.abs(n.b[q])];return cxGen(u).filter(m=>m.f===q&&n.b[m.t]&&!m.p).filter(m=>{const a=Math.abs(n.b[m.t]);return a===6||CXV[a]>v+50||(a>1&&!cxAtt(n,m.t,n.t))}).map(m=>'ال'+CXP[Math.abs(n.b[m.t])]+' فـ '+cxSq(m.t))}
/* faits vérifiés : o={s,pm,bm} (coups uci ; pm vide s'il n'a pas joué de mauvais coup) */
async function cxpFacts(o){const s=o.s,me=s.t,f=cxToFen(s),top=await cxGo(f,{d:14,mt:1800,mp:3}),one=async u=>top.find(x=>x.pv[0]===u)||(await cxGo(f,{d:14,mt:1500,sm:u}))[0];
const b=await one(o.bm);if(!b)throw new Error('vide');
/* la punition se cherche depuis la position d'après, avec un deuxième bon coup de l'adversaire s'il existe */
let P=null,P2=null;const pm=o.pm&&o.pm!==o.bm&&cxParse(s,o.pm);if(pm){const n=cxMake(s,pm),mk=x=>cxpLine(s,[o.pm,...x.pv],-x.cp,me);if(cxLegal(n).length){const r=await cxGo(cxToFen(n),{d:16,mt:2500,mp:2});if(!r.length)throw new Error('vide');P=mk(r[0]);if(r[1]&&cxWp(r[0].cp)-cxWp(r[1].cp)<8)P2=mk(r[1])}else P=cxpLine(s,[o.pm],0,me)}
const F={s,me,B:cxpLine(s,b.pv,b.cp,me),P,P2,alt:top.filter(x=>x.pv[0]!==o.bm&&x.pv[0]!==o.pm&&cxWp(b.cp)-cxWp(x.cp)<6).slice(0,2).map(x=>cxpLine(s,x.pv,x.cp,me)),q:[],no:[]};
F.hb=cxpHits(F.B.h[1],F.B.mv[0].t);F.hp=F.P&&F.P.mv[1]?cxpHits(F.P.h[2],F.P.mv[1].t):[];return F}
const cxpLines=F=>[F.B,F.P,F.P2,...F.alt,...F.q].filter(Boolean);
const cxpOut=l=>l.mt===1||l.far===1?'نتا كتدير مات':l.mt===-1||l.far===-1?'الخصم كيدير مات':(l.d>0?'كتربح '+cxpGain(l.d):l.d<0?'كتخسر '+cxpGain(-l.d):'القطع متساويين كيف كانو')+'، والموقف ديالك كيولي '+cxpEval(l.w)+' (الحظوظ ديالك تقريبا '+Math.round(l.w)+'%)';
/* texte envoyé à l'IA */
function cxpTxt(F){const P={1:[],'-1':[]};F.s.b.forEach((p,i)=>{if(p)P[Math.sign(p)].push(CXP[Math.abs(p)]+' '+cxSq(i))});const L=(n,l)=>n+': '+l.nt.join('، ')+'. النتيجة: '+cxpOut(l)+'.';
return ['الطالب كيلعب بـ'+(F.me===1?'الأبيض':'الأسود')+' والدور ديالو.','قطع الطالب: '+P[F.me].join('، '),'قطع الخصم: '+P[-F.me].join('، '),F.P?L('الحركة الغالطة لي لعب الطالب',F.P):'الطالب ما لعبش حركة غالطة: بغا غير يفهم الفكرة.',
F.P2?L('رد آخر قوي ديال الخصم على نفس الغلطة',F.P2):'',F.hp.length?'الرد ديال الخصم '+F.P.san[1]+' كيهاجم: '+F.hp.join('، '):'',L('الحركة الصحيحة',F.B),F.hb.length?'الحركة الصحيحة '+F.B.san[0]+' كتهاجم: '+F.hb.join('، '):'',...F.alt.map(l=>L('حركة أخرى مزيانة',l)),
...F.q.map(l=>L('جواب Stockfish على '+(l.pre?'السؤال، من بعد '+l.pre:'السؤال'),l)),F.no.length?'حركات ماشي ممكنة فهاد الموقف: '+F.no.join('، '):''].filter(Boolean).join('\n')}
const cxpSys=()=>'نتا Alfred، أستاذ شطرنج صبور كيشرح لطالب مستواه تقريبا '+cxTr().pr+' Elo. الحساب دارو Stockfish وعطاه ليك فـ «المعطيات». الخدمة ديالك هي تشرح داك الحساب، ماشي تحسب من راسك.\n'+
'القواعد:\n1) ذكر غير الحركات والمربعات لي مكتوبين فالمعطيات، بنفس الكتابة (Nf3، Qxe5، O-O). ممنوع تزيد حركة ولا خط من عندك، وإلا ماكانش الجواب فالمعطيات قول بلي خاص يسول على حركة محددة باش Stockfish يحسبها.\n2) ما تقولش مات إلا إلا كان مكتوب فالمعطيات.\n'+
'3) جاوب بالدارجة المغربية بالحروف العربية، من 2 حتى 5 جمل قصار، هضر معاه بـ «نتا»، بلا عناوين وبلا لوائح.\n4) الأسماء: بيون، حصان، فيل، طور، ملكة، ملك.\n5) فالشرح الأول: شنو كان الخطر (إلا غلط)، من بعد شنو الفكرة ديال الحركة الصحيحة، من بعد نصيحة وحدة قصيرة يقدر يستعملها فلعبة أخرى.\n6) إلا كان السؤال ماشي على الشطرنج، قول ليه يسولك فالهضرة العادية.'+PVO_LANG;
/* relecture : liste de ce que l'IA a inventé (vide = réponse acceptée) */
function cxpCheck(t,F){const ok=new Set(F.no.map(cxpStrip)),sq=new Set(F.no.map(x=>x.slice(-2))),St=[],bad=[];
F.s.b.forEach((p,i)=>{if(p)sq.add(cxSq(i))});[F.hb,F.hp].forEach(L=>L.forEach(x=>sq.add(x.slice(-2))));let mate=false;
cxpLines(F).forEach(l=>{St.push(...l.h);if(l.mt||l.far)mate=true;l.mv.forEach((m,i)=>{const a=cxpStrip(l.san[i]),k=/^[NBRQK]/.test(a)?a[0]:'',d=cxSq(m.t),r=m.p?'='+CXPL[m.p]:'';[a,a.replace('x',''),cxU(m),cxSq(m.f)+'-'+d].forEach(x=>ok.add(x));if(k){ok.add(k+d);ok.add(k+'x'+d)}else if(r)ok.add(d+r);sq.add(d);sq.add(cxSq(m.f))})});
const x=cxpL(t).replace(/0-0(-0)?/g,(_,b)=>b?'O-O-O':'O-O');
(x.match(/[A-Za-z0-9][A-Za-z0-9=+#\-]*/g)||[]).forEach(w=>{w=cxpStrip(w);if(/^O-O/.test(w)){if(!ok.has(w))bad.push(w);return}if(!/[a-h][1-8]/i.test(w)||ok.has(w)||sq.has(w))return;if(/^[a-h][1-8](-[a-h][1-8])+$/.test(w)&&w.split('-').every(y=>sq.has(y)))return;bad.push(w)});
/* « الحصان فـ e5 » : cette pièce doit vraiment passer par cette case */
x.replace(/(حصان|فيل|طور|ملكة|ملك|بيون|بيدق)(?:\s+(?:ديالك|ديالو|ديال الخصم|الأبيض|الأسود|لي|اللي))*\s+فـ?\s*([a-h][1-8])/g,(z,p,q)=>{const k=p==='بيدق'?1:CXP.indexOf(p),i=q.charCodeAt(0)-97+(8-+q[1])*8;if(!St.some(s=>Math.abs(s.b[i])===k))bad.push(z);return z});
if(!mate&&/(^|[\s«(])(ال|ب|بال)?مات(?=[\s.،!؟»)]|$)/.test(x))bad.push('مات');return [...new Set(bad)]}
/* idée simple du bon coup quand il ne gagne rien tout de suite */
function cxpIdea(F){const no=l=>l&&(l.mt===-1||l.far===-1);if(no(F.P)&&!no(F.B))return 'كتحبس المات لي كان جاي'+(F.hb.length?'، وكتهاجم '+F.hb[0]:'')+'.';const s=F.s,m=F.B.mv[0],n=F.B.h[1],a=Math.abs(s.b[m.f]);if(s.b[m.t])return 'كتاخد '+CXP[Math.abs(s.b[m.t])]+'.';if(a===6&&Math.abs(m.t-m.f)===2)return 'التبييت كيحمي الملك وكيخرج الطور.';
if(cxIn(s))return 'كتخرج الملك من الشاه.';const d=[];for(let i=0;i<64;i++){const p=s.b[i];if(p*s.t>0&&Math.abs(p)!==6&&i!==m.f&&cxAtt(s,i,-s.t)&&!cxAtt(s,i,s.t)&&cxAtt(n,i,s.t))d.push('ال'+CXP[Math.abs(p)]+' فـ '+cxSq(i))}
if(d.length)return 'كتحمي '+d.join(' و ')+' لي كان مهاجم بلا حماية.';if(F.hb.length)return 'كتهاجم '+F.hb[0]+'.';return (a===2||a===3)&&(m.f>>3)===(s.t===1?7:0)?'كتخرج قطعة للعب.':'كتحسن الموقع ديالك.'}
/* explication sans IA */
function cxpLocal(F){const o=[],B=F.B,P=F.P,x=t=>cxI(cxpG(t));
if(P)o.push('🔴 بعد '+x(P.san[0])+(P.san[1]?' الرد القوي ديال الخصم هو '+x(P.san[1])+(F.hp.length>1?' لي كيهاجم '+F.hp.join(' و '):''):'')+'. '+cxpOut(P)+'.');
o.push('🟢 الفكرة ديال '+x(B.san[0])+': '+(F.hb.length>1?'كتهاجم '+F.hb.join(' و ')+' فدقة وحدة. ':/\+$/.test(B.san[0])?'شاه كيجبر الخصم يرد. ':cxpIdea(F)+' ')+cxpOut(B)+'.');return o.join('\n')}
const cxpLocalQ=l=>'♟ '+(l.pre?'من بعد '+cxI(cxpG(l.pre))+'، ':'')+cxI(cxpG(l.san[0]))+': '+(l.san[1]?'الرد القوي هو '+cxI(cxpG(l.san[1]))+'. ':'')+cxpOut(l)+'.';
/* coups cités dans une question : Nf3, nf3, Cf3 (français), 0-0, « الحصان لـ f3 » */
function cxpAsk(q){const A={'حصان':'N','فيل':'B','طور':'R','ملكة':'Q','ملك':'K','بيون':'','بيدق':''};let t=cxpL(q).replace(/0-0(-0)?/g,(_,b)=>b?'O-O-O':'O-O').replace(/(حصان|فيل|طور|ملكة|ملك|بيون|بيدق)[^A-Za-z0-9.،؟?\n]{0,14}(?=[a-h][1-8])/g,(_,p)=>' '+A[p]);
return [...new Set(t.match(/O-O(?:-O)?|\b[KQRBNCFTDkqrnctd]?[a-h]?[1-8]?x?[a-h][1-8](?:=?[QRBNDTFC])?/g)||[])].slice(0,2)}
function cxpFind(s,t){const fr={C:'N',F:'B',T:'R',D:'Q'},u=t[0].toUpperCase()+t.slice(1),L=[t,u];if(fr[u[0]])L.push(fr[u[0]]+u.slice(1));if(u[0]==='R')L.push('K'+u.slice(1));for(const x of L){const m=cxSanIn(s,x);if(m)return m}
return /^[a-h][1-8][a-h][1-8]/.test(t)?cxParse(s,t.slice(0,4))||cxParse(s,t.slice(0,4)+'q'):null}
async function cxpAdd(F,q){const S=[[F.s,'']];[F.P,F.B].forEach(l=>l&&l.h.slice(1).forEach((h,i)=>S.push([h,l.san.slice(0,i+1).join(' ')])));let L=[];
for(const t of cxpAsk(q)){let hit=null;for(const [s,pre] of S){const m=cxpFind(s,t);if(m){hit=[s,pre,m];break}}
if(!hit){/* « الحصان فـ e5 » parle d'une pièce déjà là, pas d'un coup */
const k=CXPL.indexOf(t[0]),z=t.slice(-2),i=z.charCodeAt(0)-97+(8-+z[1])*8;if(!/^[a-h][1-8]$/.test(t)&&!F.no.includes(t)&&!(k>1&&S.some(([s])=>Math.abs(s.b[i])===k)))F.no.push(t);continue}
/* une case seule (« علاش e5 ضعيفة؟ ») n'est un coup que si un pion peut y aller depuis la position */
if(/^[a-h][1-8]$/.test(t)&&hit[1])continue;const r=(await cxGo(cxToFen(hit[0]),{d:14,mt:1500,sm:cxU(hit[2])}))[0];if(r){const l=cxpLine(hit[0],r.pv,r.cp,F.me);l.pre=hit[1];L.push(l)}}
F.q=L.concat(F.q).slice(0,4);return L}
/* H : échanges déjà acceptés [[question,réponse]…] */
async function cxpSay(F,H,q){const u='المعطيات:\n'+cxpTxt(F)+(H.length?'\n\nالهضرة من قبل:\n'+H.slice(-4).map(([a,b])=>'الطالب: '+(a||'علاش؟')+'\nنتا: '+cxpL(b).replace(/[\u2066\u2069]/g,'')).join('\n'):'')+'\n\nسؤال الطالب: '+(q||(F.P?'علاش هاد الحركة غالطة، وشنو الفكرة ديال الصحيحة؟':'شنو الفكرة ديال هاد الحركة؟'));let bad=[];
for(let i=0;i<2;i++){const t=(await pvoAI(cxpSys(),u+(bad.length?'\n\nالجواب لي عطيتي ترفض حيت فيه حوايج ماكاينينش فالمعطيات: '+bad.join('، ')+'. عاود كتب الجواب بلا بيهم.':''))).t;bad=cxpCheck(t,F);if(!bad.length)return t}return null}
/* coups en symboles, isolés dans le texte arabe */
const cxpShow=t=>cxpL(t).replace(/O-O(?:-O)?|\b[NBRQK][a-h]?[1-8]?x?[a-h][1-8][+#]?|\b(?:[a-h]x)?[a-h][1-8](?:=[QRBN])?[+#]?/g,m=>cxI(cxpG(m)));
/* bouton + carte. o={s,pm,bm} */
function cxProf(host,o){const b=el('button','pvb g cxwh',o.pm&&o.pm!==o.bm?'🎓 علاش؟':'🎓 شنو الفكرة؟');b.type='button';host.appendChild(b);
b.onclick=async()=>{const c=el('div','pvcard cxt cxpf'),hd=el('div','cxpfh'),av=alfFace('pense','pvoav'),tt=el('b',null,'الأستاذ Alfred'),ls=el('div','cxpfl'),ln=el('div'),ak=el('div');c.dir='rtl';hd.append(av,tt);c.append(hd,ls,ln,ak);b.replaceWith(c);
const D=PV.d,on=()=>c.isConnected&&PV.d===D,face=m=>{av.innerHTML=alfSvg(m)},H=[];
const wait=t=>{const d=el('div','pvmeta pvow',t);ls.appendChild(d);face('pense');return d};
const put=(t,n)=>{const d=pvoMd(t);d.classList.add('cxpfa');ls.appendChild(d);if(n)ls.appendChild(el('div','pvmeta',n));face('calme')};
let F;const w=wait('⏳ Stockfish كيحسب…');try{F=await cxpFacts(o)}catch(_){if(!on())return;w.remove();const m=o.pm&&cxParse(o.s,o.pm),k=cxParse(o.s,o.bm);put(m?cxWhy(o.s,m,{bm:k,bs:0,ps:null},false,99):'الحركة الصحيحة: '+cxI(cxSan(o.s,k)),'Stockfish ماتحملش دابا، على هادشي الشرح قصير.');return}
if(!on())return;
const no=e=>!iaProv()?'هادا شرح Stockfish. زيد مفتاح IA فـ Réglages باش Alfred يشرح ليك كثر.':!navigator.onLine?'هادا شرح Stockfish حيت ماكاينش الإنترنت.':e?'هادا شرح Stockfish. '+pvoErr(e):'هادا شرح Stockfish: جواب الـ IA كانت فيه حركات ماشي محسوبة وماقبلتوش.';
/* L : lignes calculées pour la question ; null = première explication */
const say=async(q,w,L)=>{let t=null,er=null;if(iaProv()&&navigator.onLine){w.textContent='⏳ Alfred كيشرح…';try{t=await cxpSay(F,H,q)}catch(e){er=e}}if(!on())return;w.remove();
if(t){H.push([q,t]);put(cxpShow(t));return}
const l=L===null?cxpLocal(F):L.map(cxpLocalQ).join('\n');put(l||'هاد السؤال ما قدرتش نجاوب عليه دابا. سولني على حركة محددة، مثلا: «وإلا لعبت '+cxI(cxpG(F.B.san[0]))+'؟».',no(er))};
await say('',w,null);if(!on())return;
/* les deux lignes, jouables sur un petit échiquier */
const bd=el('div'),show=l=>{let k=1;const dr=()=>{bd.innerHTML='';const r=el('div','chr cxctl');bd.append(cxBoard(l.h[k],{flip:F.me===-1,lm:k?l.mv[k-1]:null,ck:cxIn(l.h[k])?l.h[k].b.indexOf(6*l.h[k].t):-1}),el('div','chst',k?cxI(cxpG(l.san[k-1])):'الموقف'),r);[['◀',-1],['▶',1]].forEach(([x,d])=>{const y=el('button','chc big',x);y.type='button';y.disabled=k+d<0||k+d>=l.h.length;y.onclick=()=>{k+=d;dr()};r.appendChild(y)})};dr();bd.scrollIntoView({block:'nearest'})};
const row=el('div','chr');[[F.P,'🔴 شوف الخطر'],[F.B,'🟢 شوف الصحيحة']].forEach(([l,t])=>{if(!l)return;const y=el('button','pvb g',t);y.type='button';y.onclick=()=>show(l);row.appendChild(y)});ln.append(row,bd);
/* questions */
const f=el('div','pvoin'),i=el('input'),go=el('button','pvb','➤'),sg=el('div','chr');i.dir='auto';i.placeholder='سول: وإلا لعبت…؟';go.type='button';go.setAttribute('aria-label','سول');let busy=false;
const ask=async q=>{q=q.trim().slice(0,300);if(!q||busy)return;busy=true;go.disabled=true;i.value='';const u=el('div','pvom u',q);u.dir='auto';ls.appendChild(u);const w=wait('⏳ Stockfish كيحسب…');let L=[];try{L=await cxpAdd(F,q)}catch(_){}if(on())await say(q,w,L);busy=false;go.disabled=false};
go.onclick=()=>ask(i.value);i.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();ask(i.value)}};f.append(i,go);
if(iaProv())['كيفاش نشوفها المرة الجاية؟','شنو الخطة من بعد؟'].forEach(t=>{const y=el('button','chc',t);y.type='button';y.onclick=()=>ask(t);sg.appendChild(y)});ak.append(sg,f)};return b}
