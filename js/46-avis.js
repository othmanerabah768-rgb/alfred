/* 👎 sous une réponse : Othman dit ce qui n’allait pas, Alfred le retient et ne refait pas la même erreur (demande d’Othman, 24/12/2026).
   PV.d.oz.av = [{id, k: raisons (clés de AV_K), x: ce qu’il a écrit, q: sa question, r: début de la réponse, d, g: réponse visée, s: 'g' pour la section Jeux, pv}].
   Une remarque sur une réponse tirée de données privées (pv) n’est jamais montrée à Gemini : seule sa raison générale compte. Visible et effaçable dans 🧠. */
const AV_MAX=60;
/* raison : [sur le bouton, règle donnée au modèle] */
const AV_K={long:['طويل بزاف','جاوب قصير ونيشان، وحيد أي كلام زايد'],cote:['ماجاوبش على السؤال','جاوب على السؤال ديالو بالضبط هو الأول'],faux:['معلومة غالطة ولا قديمة','ماتعطي حتى معلومة ماشي متأكد منها ولا قديمة، وإلا ما متأكدش قولها'],flou:['ما مفهومش ولا مخربق','كتب بكلمات ساهلين وجمل مرتبة، كل فكرة بوحدها'],plus:['زاد حاجة ما سولتش عليها','ماتزيد حتى حاجة ما سولش عليها'],ton:['الأسلوب ما عجبنيش','هضر بطريقة عادية ومحترمة، والضحك غير فبلاصتو']};
const AV_NOTE='(هاد الجواب ما عجبوش)';
const avL=()=>pvoOz().av||[],avDe=g=>avL().find(x=>x.g===g);
const avNet=(t,n)=>String(t||'').replace(/\[\[|\]\]/g,'').replace(/\s+/g,' ').trim().slice(0,n);
/* consigne : une ligne par raison donnée, puis les remarques écrites, celles du même sujet d’abord. o.s : section Jeux ; o.sujet : seulement celles du même sujet */
function avSys(priv,u,n,o){o=o||{};const W=knMots(u||'').map(knRe),sur=x=>{const k=knN(x.q+' '+x.x);return W.some(r=>r.test(k))},voit=x=>priv||!x.pv,L=avL().filter(x=>o.s?x.s:!x.s||voit(x)&&sur(x));if(!L.length)return '';
const K=Object.keys(AV_K).map(k=>[k,L.filter(x=>x.k.includes(k)).length]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]);
const T=L.filter(voit).map((x,i)=>[x,sur(x),i]).filter(([x,s])=>s||x.x&&!o.sujet).sort((a,b)=>b[1]-a[1]||b[2]-a[2]).slice(0,n).map(([x])=>'- '+(x.q?'سولك « '+avNet(x.q,80)+' » و':'')+'جاوبتي « '+avNet(x.r,90)+' ». قال ليك: '+x.k.map(k=>AV_K[k][0]).concat(x.x?'« '+x.x+' »':[]).join('، '));
return K.length||T.length?'\nملاحظات ديالو على أجوبة ديالك ما عجبوهش. تبعهم فكل جواب بلا ما تجبدهم، وماتعاودش نفس الغلط (إلا تعارضو، اللي الفوق هي الأخيرة):'+(K.length?'\n'+K.map(([k,c])=>'- '+AV_K[k][1]+(c>1?' (قالها '+c+' مرات)':'')).join('\n'):'')+(T.length?'\n'+T.join('\n'):''):''}
/* relecture sur le téléphone (hdFaute) : même réponse qu’une réponse refusée, ou encore trop longue */
function avFaute(r,u){const F=[],L=avL().filter(x=>!x.s),W=t=>new Set(nrm(t).split(/[^\p{L}\d]+/u).filter(w=>w.length>1)),R=W(r);
if(r.length>200&&u.length<120&&L.some(x=>x.k.includes('long')&&x.d>=addD(today(),-60)))F.push('طويل، وهو ديجا قال ليك تقصر');
if(R.size>3&&L.some(x=>{const B=W(x.r);return [...R].filter(w=>B.has(w)).length/Math.max(R.size,B.size)>.7}))F.push('هادا هو الجواب اللي قال ليك ما عجبوش');return F}
/* o : {g, q, r, s, pv}. re : après un changement ; redo : refaire la réponse */
function avOuvre(o,re,redo){pvPanel('👎 شنو ما عجبكش؟',(p,close)=>{const e=avDe(o.g),K=new Set(e?e.k:[]),c=el('div','pvmeta avx'),ch=el('div','pvch'),t=el('textarea'),f=el('div','avf');p.dir='rtl';p.parentNode.classList.add('avp');
pvoBidi(c,'« '+avNet(o.r,110)+(o.r.length>110?'…':'')+' »');Object.entries(AV_K).forEach(([k,[l]])=>{const b=el('button',K.has(k)?'on':'',l);b.type='button';b.setAttribute('aria-pressed',String(K.has(k)));b.onclick=()=>{K.has(k)?K.delete(k):K.add(k);b.className=K.has(k)?'on':'';b.setAttribute('aria-pressed',String(K.has(k)))};ch.appendChild(b)});
t.rows=3;t.dir='auto';t.maxLength=300;t.placeholder='ولا قول ليا بكلامك: شنو كان خاصني نقول؟';t.value=e?e.x:'';
const sv=()=>{const x=avNet(t.value,300);if(!K.size&&!x){info('ختار سبب ولا كتب ليا علاش، باش نعرف شنو نصلح.');return false}
const O=pvoOz(),n={id:e?e.id:pvId(),k:[...K],x,q:avNet(o.q,160),r:avNet(o.r,300),d:today(),g:o.g};if(o.s)n.s=o.s;if(o.pv)n.pv=1;O.av=avL().filter(y=>y.g!==o.g).concat(n).slice(-AV_MAX);pvSv();close();re();return true};
const B=(l,g,fn)=>{const b=el('button','pvb'+g,l);b.type='button';b.onclick=fn;f.appendChild(b)};
if(redo)B('عقل عليها وعاود جاوب','',()=>{if(sv())redo()});B('عقل عليها',redo?' g':'',()=>{if(sv())toast('صافي، عقلت عليها.')});
if(e)B('🗑 حيد الملاحظة',' g',()=>{pvoOz().av=avL().filter(y=>y.g!==o.g);pvSv();close();re()});p.append(c,ch,t,f)})}
function avBouton(o,re,redo){const v=!!avDe(o.g),b=el('button','avb'+(v?' on':''),v?'👎 عقلت عليها':'👎');b.type='button';b.dir='rtl';b.setAttribute('aria-label',v?'بدل الملاحظة ديالك':'هاد الجواب ما عجبنيش');b.onclick=()=>avOuvre(o,re,redo);return b}
/* 🧠 */
function avListe(pp,re){if(!avL().length)return;const l=el('label','pvl','👎 أجوبة ما عجبوكش'),w=el('div');l.dir='rtl';pp.append(l,w);const dr=()=>{w.innerHTML='';avL().slice().reverse().forEach(x=>{const r=el('div','pvcard pvtx'),b=el('div'),t=el('span'),s=el('small','pvmeta'),del=el('button','pvi','✕');b.style.flex='1';b.dir='rtl';s.style.display='block';pvoBidi(t,x.k.map(k=>AV_K[k][0]).concat(x.x||[]).join(' · '));pvoBidi(s,alDm(x.d)+(x.q?' · « '+avNet(x.q,60)+' »':''));del.setAttribute('aria-label','مسح');del.onclick=()=>{pvoOz().av=avL().filter(y=>y.id!==x.id);pvSv();dr();if(re)re()};b.append(t,s);r.append(b,del);w.appendChild(r)})};dr()}
