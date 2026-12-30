/* يو غي يو : refaire un combo à la main (demande d’Othman, 30/12/2026). Le duel de js/68 s’ouvre avec la main du combo, l’autre ne fait rien, et chaque geste est comparé au combo.
   - Le jugement vient du moteur (classe Entraine de yugioh/moteur.js) : un autre ordre ou une autre carte est accepté s’il mène aux mêmes cartes à la fin, sinon on dit lesquelles manqueraient.
   - Un geste refusé n’est pas joué : il recommence au même endroit. Rien ne compte dans les victoires et les défaites.
   - Étoiles gardées dans PV.d.yg.en {clé du deck|empreinte|n° du combo : étoiles}. */
const ygTadOk=d=>{const k=ygGk(d),x=k&&(YG.cb||{})[k];return x&&YG.v.dk.some(y=>y.k===k)?x:null},ygTadCle=(d,i)=>{const x=ygTadOk(d);return x?ygGk(d)+'|'+x.h+'|'+i:''},ygTadEt=(d,i)=>((ygD().en||{})[ygTadCle(d,i)]||0),ygEtoiles=n=>'⭐'.repeat(n)+'☆'.repeat(3-n);
function ygTadLance(d,i){const x=ygTadOk(d),l=x&&x.L[i],v=YG.v.dk.find(y=>y.k===ygGk(d));if(!l||!l.j)return;ygJoue({o:{moi:{m:v.m,e:v.e}},log:null,a:v.n,b:'',tr:{d,i,l,n:x.L.length,o:{deck:{m:v.m,e:v.e},d:l.d,g:l.g,x:l.x,j:l.j}}})}
/* une réponse en mots ; t = type de la question. {123} = carte */
function ygTadDit(b,t){const n=c=>c?'{'+c+'}':'أي ورقة من يدك';if(t===11){if(b.a>5)return'ساليتي الدور قبل ما يكمل الـ combo';if(b.a===2)return'بدل الوضعية ديال '+n(b.c);return ygGeste({k:['n','s','','t','t','e'][b.a],c:b.c,l:b.l,r:[]})[0]}
if(b.rien)return t===16?'ورك على « لا، كمل »':t===26&&YG.S.q.can_finish?'ورك على « صافي، كمل »':'ورك على « رجع »';if(t===16)return'فعل '+n(b.c);if(t===12||t===13)return'جاوب بـ « '+(b.v?'آه':'لا')+' »';if(t===14)return'ختار: '+(ygI(ygDit(b.d))||'الاختيار الآخر');if(t===143)return'ختار '+b.n;if(t===142)return'ختار '+n(b.r);
if(t===141)return'ختار '+ygI(Object.keys(YG_AT).filter(k=>b.r&k).map(k=>YG_AT[k]).join(' / '));if(t===140)return'ختار '+ygI(ygRa(b.r));return b.L?'ختار '+b.L.map(n).join(' و '):'كمل'}
/* l’écran du duel devient celui de l’entraînement ; R = ce que js/68 prête */
function ygTad(S,R){const {tr}=S.X,w=S.w,K={faux:0,aide:0};w.classList.add('tad');const h=el('div','ygtb'),x=el('div','ygtx1'),t=el('b'),pr=el('div','ygtp'),bu=el('div','ygtg'),me=R.menu;h.append(x,bu,me);x.append(t,pr);
bu.append(el('small',null,'وصل لـ'));tr.l.t.m.filter(Boolean).slice(0,3).forEach(c=>{const b=el('button','ygb');b.type='button';b.setAttribute('aria-label',ygNm(Math.abs(c)));b.append(ygVue(Math.abs(c),'pt'));b.onclick=()=>R.fiche(Math.abs(c));bu.append(b)});if(bu.children.length<2)bu.innerHTML='';
const di=el('div','ygtd'),ai=el('button','pvb g ygta','💡 وريني');di.setAttribute('aria-live','polite');ai.type='button';R.tete.replaceWith(h);R.boutons.remove();h.after(di);
const dit=(s,c)=>{di.innerHTML='';di.className='ygtd'+(c?' '+c:'');di.append(ygRiche('p','',s),ai);ai.hidden=c==='on'};
const montre=()=>{const b=K.bon;if(!b||!S.q)return;dit('💡 '+ygTadDit(b,S.q.type),'on');if(S.q.type===11){const z=R.zone(b);if(z){z.classList.add('vise');z.scrollIntoView&&z.scrollIntoView({block:'nearest',inline:'nearest'})}}else if(b.L){const r=b.L.map(c=>c||tr.o.x);w.querySelectorAll('.ygq .ygsi .ygc').forEach(e=>{const k=r.indexOf(+e.dataset.c);if(k>=0){r.splice(k,1);e.closest('.ygsi').classList.add('bon')}})}};
ai.onclick=()=>{if(!S.q)return;if(!K.vu){K.vu=1;K.aide++}montre()};
const faute=f=>{K.faux++;const o=el('div','pvs ygsf'),p=el('div','pvsp ygtf');p.append(el('h2',null,'❌ ماشي هادي'));
const c=f.f.c||f.f.L&&f.f.L.find(Boolean);const a=el('div','ygsh');if(c)a.append(ygMini(c,'','moy'));a.append(ygRiche('p','','درتي: '+ygTadDit(f.f,f.t)));p.append(a);
p.append(el('p','pvp',f.tard?'هاد الخطوة كاينة فالـ combo، ولكن مازال ما وصلات. إلا درتيها دابا ما غاديش يبقى عندك فاللخر:':'مسموحة فالقوانين، ولكن من بعدها الـ combo ما كيكملش. ما غاديش يبقى عندك فاللخر:'));
const z=el('div','ygre2'),V=new Map();f.manque.forEach(i=>V.set(i,(V.get(i)||0)+1));V.forEach((k,i)=>z.append(ygMini(i,k>1?'×'+k:'')));p.append(z);
const b=el('button','pvb','عاود جرب'),v=el('button','pvb g','💡 وريني الصحيحة'),q=el('div','pvf');b.onclick=()=>o.remove();v.onclick=()=>{o.remove();ai.onclick()};q.append(b,v);p.append(q);o.onclick=e=>{if(e.target===o)o.remove()};o._close=()=>o.remove();o.append(p);$('#pv').append(o)};
return{
/* à chaque question */
pose(m){K.bon=m.bon;const [n,N]=m.pas,mm=n!==K.n||S.q.type!==K.t||m.L.length;K.n=n;K.t=S.q.type;t.textContent='الحركة '+n+' من '+N;pr.style.setProperty('--p',(n-1)/N*100+'%');if(mm&&!m.faux)K.vu=0;if(m.faux){dit('عاود من نفس البلاصة.','non');faute(m.faux)}else dit(S.q.type===11?(n===1?'هادو أوراقك. بدا الـ combo: اللي مضوي تقدر تلعب بيه.':'مزيان. شنو الخطوة الجاية؟'):'جاوب باش تكمل الخطوة.')},
fin(ok){if(!ok)return R.panne('combo');pr.style.setProperty('--p','100%');const n=K.faux+K.aide,e=n?n<3?2:1:3,G=ygD(),k=ygTadCle(tr.d,tr.i),E=G.en=G.en||{};for(const x of Object.keys(E)){const [a,h]=x.split('|');if(!YG.cb[a]||YG.cb[a].h!==h)delete E[x]}const rec=e>(E[k]||0);if(k&&rec){E[k]=e;pvSv()}R.ferme();
const c=el('div','ygfin ok'),z=el('div','ygre2'),f=el('div','pvf'),B=(l,g,fn)=>{const b=el('button','pvb'+(g?' g':''),l);b.onclick=fn;f.append(b)};tr.l.t.m.concat(tr.l.t.s).filter(Boolean).slice(0,6).forEach(i=>z.append(ygMini(i)));
c.append(el('b',null,'كملتي الـ combo'),el('div','ygte',ygEtoiles(e)),el('p',null,n?[K.faux?K.faux>1?K.faux+' غلطات':'غلطة وحدة':'',K.aide?K.aide>1?K.aide+' مساعدات':'مساعدة وحدة':''].filter(Boolean).join(' · ')+(e<3?'. عاودو بلا غلط باش تاخد 3 نجوم.':''):'بلا حتى غلطة وبلا مساعدة!'),z);
B('عاودو',0,()=>{w.remove();ygTadLance(tr.d,tr.i)});if(tr.i+1<tr.n)B('الـ combo الجاي',1,()=>{w.remove();ygTadLance(tr.d,tr.i+1)});B('خرج',1,R.sort);c.append(f);w.append(c);if(e===3)confetti()},
menu(){pvPanel('التدريب',(p,cl)=>{p.append(el('div','pvl','السرعة'));R.vitesse(p);const a=el('button','pvb','عاود من الأول'),b=el('button','pvb g','خرج');a.onclick=()=>{cl();R.ferme();w.remove();ygTadLance(tr.d,tr.i)};b.onclick=()=>{cl();R.sort()};p.append(a,b)})}}}
/* bouton dans chaque combo (js/69) */
function ygTadBouton(d,i,l){if(!d||!l.j||!ygTadOk(d))return null;const b=el('button','pvb yggu','🎯 تدرب عليه بيدك');b.type='button';b.onclick=()=>ygTadLance(d,i);return b}
