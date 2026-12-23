/* Coffre, خزنة الأرقام : numéros des proches, à retrouver sur n’importe quel téléphone (PV.d.tel : {id,n,t,no,m}).
   Ce sont les données d’autres personnes : comme les comptes, elles ne partent jamais vers une IA. */
const tlDe=id=>((PV.d&&PV.d.tel)||[]).find(x=>x.id===id);
/* chiffres arabes acceptés ; seuls +, chiffres, * et # servent à l’appel */
const tlNum=s=>String(s||'').replace(/[٠-٩]/g,c=>c.charCodeAt(0)-0x660).replace(/[۰-۹]/g,c=>c.charCodeAt(0)-0x6f0).replace(/[^\d+*#]/g,'').replace(/(?!^)\+/g,'');
const tlAppel=(x,c,t)=>{const a=el('a',c,t);a.href='tel:'+encodeURIComponent(tlNum(x.t)).replace('%2B','+');a.setAttribute('aria-label','عيط لـ '+x.n);return a};
function tlPage(bd,re){cfB(bd,'➕ زيد رقم',()=>tlForme(null,re));const L=(PV.d.tel||[]).slice().sort((a,b)=>a.n.localeCompare(b.n)),R=[];if(!L.length)bd.appendChild(alVide('📞','مازال ما كاين حتى رقم.'));
if(L.length>6){const i=el('input','tlq'),v=el('p','pvp','ما لقيت حتى واحد.');i.type='search';i.placeholder='قلب بالسمية ولا الرقم';i.setAttribute('aria-label',i.placeholder);i.dir='auto';v.dir='rtl';v.hidden=true;i.oninput=()=>{const q=i.value.trim().toLowerCase(),d=/\p{L}/u.test(q)?'':tlNum(q);let n=0;R.forEach(([r,x])=>{const ok=!q||(x.n+' '+(x.no||'')).toLowerCase().includes(q)||!!d&&tlNum(x.t).includes(d);r.hidden=!ok;n+=ok});v.hidden=!!n};bd.append(i,v)}
L.forEach(x=>{const r=el('div','pvcard pvtx cfl tll'),b=el('button'),l=el('div'),n=el('div','cfu',x.n),t=el('div','pvmeta cfu',x.t);n.dir='auto';t.dir='ltr';r.dir='rtl';l.append(n,t);b.append(el('span','almd cfu',([...x.n][0]||'?').toUpperCase()),l);b.onclick=()=>tlVoir(x.id,re);r.append(b,tlAppel(x,'pvi','📞'));bd.appendChild(r);R.push([r,x])});
cfP(bd,'إلا ضاع ليك التيليفون، كتلقى هاد الأرقام فـ Alfred فأي تيليفون آخر، إلا كنتي داخل للحساب ديال cloud. ما كيمشيو لحتى IA.')}
function tlVoir(id,re){const x=tlDe(id);if(!x)return;pvPanel('📞 الرقم',(p,close)=>{const t=el('p','cfu cft',x.n);t.dir='auto';p.appendChild(t);
const r=el('div','cfr'),s=el('span','cfu',x.t),c=el('button','pvi','📋');s.dir='ltr';c.setAttribute('aria-label','نسخ الرقم');c.onclick=()=>cfCopie(x.t,'الرقم تنسخ ✅');r.append(s,c);p.appendChild(r);
if(x.no){p.appendChild(el('label','pvl','ملاحظة')).dir='rtl';const n=el('p','pvp cfu',x.no);n.dir='auto';n.style.whiteSpace='pre-wrap';p.appendChild(n)}
const a=tlAppel(x,'pvb tla','📞 عيط');a.dir='rtl';p.appendChild(a);
cfB(p,'✏️ بدل',()=>tlForme(id,()=>{close();re()}),'g');cfB(p,'🗑 مسح',()=>pvAsk('نمسح هاد الرقم؟',()=>{PV.d.tel=PV.d.tel.filter(y=>y.id!==id);pvSv();close();re()}),'r')})}
function tlForme(id,re){const x=id?tlDe(id):null;if(id&&!x)return;pvSheet(x?'بدل الرقم':'رقم جديد',p=>{const I=(l,v,ph,ty)=>{const i=pvIn(p,l,v,ph,ty);i.previousSibling.dir='rtl';i.autocomplete='off';return i};
const n=I('السمية',x&&x.n,'مثلا: خويا'),t=I('الرقم',x&&x.t,'06…','tel'),no=I('ملاحظة (إلا بغيتي)',x&&x.no,'','area');n.dir=no.dir='auto';t.dir='ltr';no.rows=2;return ()=>({n:n.value.trim(),t:t.value.trim(),no:no.value.trim()})},
v=>{if(!v.n||tlNum(v.t).replace(/\D/g,'').length<2){info('خاص السمية ورقم صحيح.');return false}v.m=Date.now();const y=id&&tlDe(id);if(y)Object.assign(y,v);else(PV.d.tel=PV.d.tel||[]).push(Object.assign({id:pvId()},v));pvSv();toast('تخبات 🔐');re()})}
