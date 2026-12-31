/* سجل الألعاب : ses victoires et ses défaites dans tous les jeux d’Alfred. Tout est compté sur le téléphone, sans IA.
   Un jeu note sa partie finie par sjNote(clé de sa section, 'w'|'l'|'d', détails) ; le nom et l’icône viennent de AL_V et AL_GR, rien d’autre à déclarer.
   PV.d.sj = [{id,k,d,t,r, m:clé du deck, mn:son nom, o:adversaire, niv:0..2 (0..4 au sudoku), e:Elo, n:joueurs, c:« البطولة »…, ab:abandon}] ; un identifiant par partie, donc deux téléphones se réunissent sans perte (js/04).
   Les anciens compteurs (st:{w,l,d}) ne bougent plus : ce sont les parties d’avant le registre. Seules comptent les parties contre le téléphone. */
const sjL=()=>(PV.d&&PV.d.sj)||[];
const sjBase=k=>{const D=PV.d||{},G=k==='x'?D.chess:(D.pl&&D.pl[k])||D[k],s=(G&&G.st)||{};return{w:+s.w||0,l:+s.l||0,d:+s.d||0}};
function sjNote(k,r,o){const D=PV.d;if(!D||!'wld'.includes(r))return null;const x=Object.assign({id:pvId(),k,d:today(),t:Date.now(),r},o);for(const i in x)if(x[i]==null)delete x[i];(D.sj=D.sj||[]).push(x);pvSv();return x.id}
const sjPlus=(s,x)=>{s[x.r]++;return s},sjTot=k=>sjL().filter(x=>x.k===k).reduce(sjPlus,sjBase(k)),sjN=s=>s.w+s.l+s.d,sjPc=s=>Math.round(100*s.w/sjN(s));
const sjTxt=s=>'ربحتي '+s.w+' · خسرتي '+s.l+(s.d?' · تعادل '+s.d:''),sjHd=(k,vide)=>{const s=sjTot(k);return sjN(s)?sjTxt(s):vide};
const sjJeu=k=>{const a=AL_GR.flatMap(g=>g[1]).find(a=>a[0]===k);return{k,ic:a?a[1]:'🎮',n:a?a[2]:(AL_V[k]||[k])[0]}};
/* les jeux où il a au moins une partie, le plus joué d’abord */
const sjJeux=()=>[...new Set(['yg','mp','pc','x',...Object.keys((PV.d||{}).pl||{}),...sjL().map(x=>x.k)])].map(k=>Object.assign(sjJeu(k),{s:sjTot(k)})).filter(j=>sjN(j.s)).sort((a,b)=>sjN(b.s)-sjN(a.s));
const sjTri=k=>sjL().filter(x=>!k||x.k===k).sort((a,b)=>b.t-a.t);
/* série en cours : {r,n} ; un nul l’arrête */
function sjSerie(L){const r=L.length?L[0].r:'';let n=0;while(n<L.length&&L[n].r===r)n++;return{r,n}}
/* decks de يو غي يو. Le meilleur : au moins SJ_MIN duels, puis (victoires + 1) / (duels + 2), pour que 3 sur 3 ne batte pas 18 sur 20 */
const SJ_MIN=3,sjForce=s=>(s.w+1)/(sjN(s)+2);
/* un deck à lui garde sa ligne quand il change de nom */
const sjDk=x=>{const y=(((PV.d||{}).yg||{}).dk||[]).find(d=>d.id===x.m);return y?y.n:x.mn||x.m||''};
function sjDecks(){const M=new Map();for(const x of sjTri('yg')){const c=x.m||x.mn;if(!c)continue;if(!M.has(c))M.set(c,{c,n:sjDk(x),s:{w:0,l:0,d:0}});sjPlus(M.get(c).s,x)}
return[...M.values()].sort((a,b)=>(sjN(b.s)>=SJ_MIN)-(sjN(a.s)>=SJ_MIN)||sjForce(b.s)-sjForce(a.s)||sjN(b.s)-sjN(a.s))}
const sjBest=()=>{const b=sjDecks()[0];return b&&sjN(b.s)>=SJ_MIN&&b.s.w?b:null};
const sjFois=n=>alNb(n,'مرة وحدة','جوج مرات','مرات','مرة'),sjV=n=>alNb(n,'ربحة وحدة','جوج ربحات','ربحات','ربحة'),sjD=n=>alNb(n,'خسارة وحدة','جوج خسارات','خسارات','خسارة'),sjTr=n=>alNb(n,'طرح واحد','جوج طروحة','طروحة','طرح');
/* ---- ce qu’en dit Alfred : une série en cours d’abord, sinon une remarque vraie parmi celles qui s’appliquent, qui change à chaque partie. Jamais de reproche pour une défaite ---- */
function sjKlam(){const J=sjJeux(),T=sjTri(),n=J.reduce((a,j)=>a+sjN(j.s),0),me=pvoMe();if(!n)return['clin','الدفتر واجد والقلم مبري. لعب أول طرح، والباقي عليا.'];
if(T.length){const g=sjJeu(T[0].k),L=sjTri(g.k),z=sjSerie(L),b=sjBest();
if(z.n>=3&&z.r==='w')return['fier',sjV(z.n)+' متابعين ف'+sjF(g.n)+'. '+(g.k==='so'?'الورق':'التيليفون')+' بدا كيشك فراسو، سي '+me+'.'];
if(z.n>=3&&z.r==='l')return['coeur',sjD(z.n)+' متابعين ف'+sjF(g.n)+'. كتوقع حتى للكبار. '+(L[0].niv&&!L[0].c?'نقص المستوى شي طرح، ومن بعد رجع ليه.':g.k==='yg'&&b&&b.c!==L[0].m?'جرب ترجع لـ '+sjI(b.n)+'، هو اللي كيربح ليك.':'كاس ديال أتاي، ومن بعد نعاودو.')]}
const O=[],F=J.filter(j=>sjN(j.s)>=5).sort((a,b)=>sjForce(b.s)-sjForce(a.s)),b=sjBest();
if(b)O.push(['content',sjI(b.n)+' هو أحسن ديك عندك: ربحتي بيه '+b.s.w+' من '+sjN(b.s)+'. ما كنبدلوش فرس كيربح.']);
if(F.length>1&&F[0].s.w)O.push(['idee','أحسن لعبة عندك هي '+F[0].n+': كتربح '+sjPc(F[0].s)+'% من الطروحة. '+(sjPc(F[0].s)-sjPc(F[F.length-1].s)>15?F[F.length-1].n+' باقي كيعاند.':'والباقي ماشي بعيد عليها.')]);
for(const j of J){const L=sjTri(j.k).slice(0,5),v=L.length===5&&L[0].niv;if(L.length===5&&v!=null&&v<sjNv(j.k).length-1&&L.every(x=>x.niv===v)&&L.filter(x=>x.r==='w').length>=4)O.push(['clin','ربحتي '+L.filter(x=>x.r==='w').length+' من آخر 5 ف'+sjF(j.n)+' بالمستوى « '+sjNv(j.k)[v]+' ». واش نطلعو لـ « '+sjNv(j.k)[v+1]+' »؟'])}
const w=J.reduce((a,j)=>a+j.s.w,0);if(n>=10)O.push(w*2>=n?['fier','ربحتي '+w+' من '+n+'. حساب نقي، وأنا كنشهد عليه.']:['doux','لعبتي '+n+' وربحتي '+w+'. اللي كيلعب مع القاسحين هو اللي كيتعلم.']);
return O.length?O[n%O.length]:['calme',sjTr(n)+' فالدفتر. مازال بكري على الحكم، زيد لعب ونهضرو.']}
/* ف + « الشطرنج » = فالشطرنج ; un nom sans article  : « فـ يو غي يو » */
const sjF=n=>/^ال/.test(n)?n:'ـ '+n,sjI=s=>'\u2068'+s+'\u2069';
/* ---- la page ---- */
const sjBar=s=>{const b=el('span','sjb'),i=el('i'),d=el('u');b.setAttribute('aria-hidden','true');i.style.width=100*s.w/sjN(s)+'%';d.style.width=100*s.d/sjN(s)+'%';b.append(i,d);return b};
const sjRang=(j,o)=>{const x=alLigne(j.ic,j.n,sjTxt(j.s),Object.assign({s:j.k,fin:el('em','sjp',sjPc(j.s)+'%')},o));x.querySelector('.allt').append(sjBar(j.s));return x};
const sjQui=x=>(x.c?x.c+' · ':'')+(x.k==='yg'?(x.mn?sjI(sjDk(x)):'')+(x.o?' ضد '+sjI(x.o):''):x.o?'ضد '+sjI(x.o):x.e?'ضد Elo '+x.e:x.niv!=null?'المستوى: '+sjNv(x.k)[x.niv]:'ضد التيليفون')+(x.ab?' · استسلمتي':'');
/* noms des niveaux d’un jeu qui n’a pas les trois habituels : SJ_NV[clé] (sudoku) */
const SJ_NV={},sjNv=k=>SJ_NV[k]||PL_NV;
const SJ_R={w:['✅','ربحة'],l:['❌','خسارة'],d:['➖','تعادل']};
function sjListe(bd,L,nom){const a=el('div','alli');L.forEach(x=>{const r=alLigne(SJ_R[x.r][0],SJ_R[x.r][1]+(nom?' ف'+sjF(sjJeu(x.k).n):''),sjQui(x),{s:x.k,fin:el('small','pvmeta',alJour(x.d))});r.classList.add('sjr',x.r);a.append(r)});bd.append(a)}
const sjTuiles=(bd,L)=>{const t=el('div','pvtl');t.style.gridTemplateColumns='repeat('+L.length+',1fr)';L.forEach(([k,v])=>{const e=el('div','pvtile');e.append(el('span',null,k),el('b',null,String(v)));t.append(e)});bd.append(t)};
function sjPage(bd,re){const J=sjJeux(),K=sjKlam(),c=el('div','pvcard sjk'),t=el('p','pvp',K[1]);t.dir='rtl';c.append(alfFace(K[0],'mini'),t);bd.append(c);
if(!J.length){const a=el('div','alli');['yg','mp','pc','x'].map(sjJeu).forEach(j=>a.append(alLigne(j.ic,j.n,'مازال ما لعبتي حتى طرح',{s:j.k,fn:()=>PV.go(j.k)})));bd.append(a);return}
const T=J.reduce((a,j)=>({w:a.w+j.s.w,l:a.l+j.s.l,d:a.d+j.s.d}),{w:0,l:0,d:0});sjTuiles(bd,[['ربحتي',T.w],['خسرتي',T.l],['نسبة الربح',sjPc(T)+'%']]);
alTitre(bd,'كل لعبة');const a=el('div','alli');J.forEach(j=>a.append(sjRang(j,{fn:()=>sjFiche(j)})));bd.append(a);
const D=sjDecks(),b=sjBest();if(D.length){alTitre(bd,'ديكات يو غي يو',D.length>4?'شوف كلشي':'',D.length>4?()=>pvPanel('ديكات يو غي يو',p=>sjPiles(p,D,b)):null);sjPiles(bd,D.slice(0,4),b);if(!b)bd.append(el('p','pvmeta plno','أحسن ديك كيبان ملي تلعب '+SJ_MIN+' مبارزات بنفس الديك وتربح بيه.'))}
const L=sjTri();if(L.length){alTitre(bd,'آخر النتائج');sjListe(bd,L.slice(0,8),1)}
bd.append(el('p','pvmeta plno','كيتحسبو غير الطروحة ضد التيليفون، وسوليتير. اللعب مع صحابك فنفس التيليفون ما كيدخلش.'))}
function sjPiles(bd,D,b){const a=el('div','alli');D.forEach(d=>{const r=sjRang({k:'yg',ic:d===b||b&&d.c===b.c?'🏆':'🃏',n:sjI(d.n),s:d.s});if(b&&d.c===b.c)r.querySelector('b').after(el('small','sjo','أحسن ديك عندك'));a.append(r)});bd.append(a)}
function sjFiche(j){pvPanel(j.n,(p,cl)=>{const L=sjTri(j.k),z=sjSerie(L),B=sjBase(j.k),n=sjN(B);let m=0,c=0;[...L].reverse().forEach(x=>{c=x.r==='w'?c+1:0;m=Math.max(m,c)});
sjTuiles(p,[['ربحتي',j.s.w],['خسرتي',j.s.l],...(j.s.d?[['تعادل',j.s.d]]:[]),['نسبة الربح',sjPc(j.s)+'%']]);
if(m>1||z.n>1)p.append(el('p','pvp',(z.n>1?'دابا: '+(z.r==='w'?sjV(z.n):z.r==='l'?sjD(z.n):'تعادل '+sjFois(z.n))+' متابعين. ':'')+(m>1?'أحسن سلسلة: '+sjV(m)+'.':'')));
const N=sjNv(j.k).map((_,v)=>[v,L.filter(x=>x.niv===v).reduce(sjPlus,{w:0,l:0,d:0})]).filter(x=>sjN(x[1]));if(N.length){alTitre(p,'حسب المستوى');const a=el('div','alli');N.forEach(([v,s])=>a.append(sjRang({k:j.k,ic:j.ic,n:sjNv(j.k)[v],s})));p.append(a)}
if(L.length){alTitre(p,'آخر النتائج');sjListe(p,L.slice(0,15))}
if(n)p.append(el('p','pvmeta plno',sjTr(n)+' من قبل السجل محسوبين فالمجموع، بلا تفاصيل.'));
const b=el('button','pvb','لعب '+j.n);b.onclick=()=>{cl();PV.go(j.k)};p.append(b)})}
/* ce qu’Alfred lit quand Othman lui demande ses résultats (outil « lire », progres) */
const sjIA=()=>({jeux:sjJeux().map(j=>({nom:j.n,victoires:j.s.w,defaites:j.s.l,nuls:j.s.d})),decks_yugioh:sjDecks().slice(0,6).map(d=>({nom:d.n,victoires:d.s.w,defaites:d.s.l})),dernieres:sjTri().slice(0,6).map(x=>({jeu:sjJeu(x.k).n,resultat:{w:'victoire',l:'défaite',d:'nul'}[x.r],date:x.d}))});
AL_V.sj=['سجل الألعاب',(b,r)=>sjPage(b,r)];AL_HD.sj=()=>{const n=sjJeux().reduce((a,j)=>a+sjN(j.s),0);return n?sjTr(n)+' مسجل':'شحال ربحتي وشحال خسرتي'};
AL_GR.find(g=>g[0]==='وقت الراحة')[1].push(['sj','🏆','سجل الألعاب',()=>{const s=sjJeux().reduce((a,j)=>({w:a.w+j.s.w,l:a.l+j.s.l,d:a.d+j.s.d}),{w:0,l:0,d:0});return sjN(s)?sjTxt(s):'شحال ربحتي وخسرتي فكل لعبة'},'sijill score resultats victoires defaites stats نتائج ربح خسارة ربحت خسرت احصائيات إحصائيات سجل']);
