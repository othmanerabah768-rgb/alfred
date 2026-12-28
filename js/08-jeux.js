/* ---------- Jeux ---------- */
const pvgD=()=>{const D=PV.d;D.gm=D.gm||{};const G=D.gm;G.L=G.L||[];G.c=G.c||{};G.fav=G.fav||{};G.qa=G.qa||{};return G};
const pvgKind=n=>/wild\s*rift|\bwr\b/i.test(n)?'wr':/league\s*of\s*legends|^\s*lol\b/i.test(n)?'lol':'';
const pvgKey=n=>nrm(n).replace(/[^a-z0-9\u0600-\u06ff]+/g,' ').trim();
const PVG_SUG=['League of Legends (PC)','Wild Rift'];
/* choix d’Othman (26/12/2026) : la section ne montre que LoL et Wild Rift. Les autres jeux gardent tout, derrière « ألعاب أخرى » (PV.gv.au), jusqu’à ce qu’il en ramène un (g.vu).
   Un jeu caché ne lance aucune recherche tout seul et Alfred n’en parle pas de lui-même ; ouvrir sa page, ou le nommer, marche comme avant. */
const pvgVis=g=>!!(g.kind||g.vu),pvgVus=()=>((PV.d.gm||{}).L||[]).filter(pvgVis),pvgRet=g=>pvgVis(g)?null:{au:1};
/* v249 : statut d'un jeu : 'cur' en cours, 'done' terminé (date + note ⭐), 'inf' sans fin (LoL, Wild Rift, jeux en ligne) */
const pvgSt=g=>g.st||(pvgInf(g)?'inf':'cur');
const PVG_ST=[['cur','🎮 كنلعب دابا'],['done','✅ ختمتها'],['inf','♾ ديما (ماكتختمش)']];
const pvgStars=n=>n?'⭐'.repeat(n):'';
function pvgFinish(g,re){let r=g.rate||0;pvSheet('✅ ختمتي '+g.n+' ؟',p=>{const d=pvIn(p,'نهار ختمتيها',g.fin||today(),'','date');p.appendChild(el('label','pvl','شحال عطيتيها ؟'));const box=el('div','pvch pvgst');p.appendChild(box);
  const dr=()=>{box.innerHTML='';for(let k=1;k<=5;k++){const b=el('button',k<=r?'on':'','⭐');b.type='button';b.onclick=()=>{r=r===k?0:k;dr()};box.appendChild(b)}};dr();
  const n=pvIn(p,'كلمة على اللعبة (اختياري)',g.note||'','مثلا: القصة واعرة، النهاية…');n.dir='auto';return ()=>({fin:d.value||today(),rate:r,note:n.value.trim()})},
 v=>{Object.assign(g,v,{st:'done'});pvSv();try{confetti()}catch(_){}toast('🏆 مبروك! '+g.n+' تختمات');re()})}
function pvgAdd(n){n=String(n||'').trim();if(!n)return null;const G=pvgD(),k=pvgKey(n);let g=G.L.find(x=>x.k===k);if(!g){g={k,n,kind:pvgKind(n),d:today()};G.L.unshift(g);pvSv()}return g}
/* v250 : précision : réponses basées sur la recherche web du jour, aucun nom inventé, doute marqué (؟) */
const PVG_EXACT='قواعد الدقة (مهمة بزاف): اعتمد غير على نتائج البحث ديال دابا والمصادر الرسمية ولا المعروفة (wiki، patch notes، مواقع ديال builds). ماتذكر حتى item ولا rune ولا skill ولا boss ولا بلاصة إلا كنتي متأكد بلي كاين فهاد اللعبة بالضبط. ماتخترعش أرقام. إلا كانت شي معلومة ماشي مؤكدة حط حداها (؟). ديما قول شمن patch ولا version. ';
/* k : LoL et Wild Rift seulement ; ailleurs, parler de « Q > E > W » donnait des titres Q, E, W dans Red Dead */
const pvgSys=k=>PVG_EXACT+'نتا Alfred، وكتعرف الألعاب بحال gamer محترف. دخل نيشان فالجواب: بلا تحية، بلا ما تقدم راسك، بلا سمية ديال حتى واحد، وبلا جملة كتعاود السؤال. كل نقطة تكون حاجة محددة نديرها: سمية الـ attack ولا skill ولا gadget ولا البلاصة، وشنو ندير معاها ومتى. ممنوع الكلام العام اللي كيصلح لأي لعبة (بحال «تفادى الضربات» ولا «وجد راسك مزيان»). جاوب بالدارجة المغربية بحروف عربية، وخلي الأسماء ديال اللعبة (items، runes، skills، بلايص، boss، quests) بالإنجليزية بحال فاللعبة. الكتابة: دارجة مغربية ساهلة، ماشي فصحى. كل عنوان بوحدو فسطر (## …)، وكل معلومة بوحدها فسطر قصير كيبدا بـ «- »، حتى لـ 12 كلمة، بلا جداول. غير الأسماء بالإنجليزية، والشرح كامل بالدارجة: ممنوع جمل إنجليزية بحال '+(k?'«take R at level 6»، كتب «خود R فـ level 6». الترتيب كيتكتب هاكا: Q > E > W، مرة وحدة بلا ما تعاودو':'«upgrade your weapon first»، كتب «طور السلاح هو الأول». العنوان كيكون جوج حتى لـ 5 كلمات كيقولو الموضوع (بحال: ## كيفاش تبدا)، عمرو ما يكون حرف بوحدو')+'. كون عملي ومباشر. ماتخترعش: إلا ماكنتيش متأكد من شي معلومة قول «ماشي متأكد». ماتحطش روابط.';
/* boutons de LoL et Wild Rift ; ceux des autres jeux dépendent du type de jeu : js/50-jeux-types.js */
const PVG_T={
 lol:[['📈','Meta','شنو هي الـ meta دابا (patch الحالي): أقوى champions فكل role، وشنو تبدل فآخر patch.'],['🌲','Jungle','نصائح jungle: clear، ganks، objectives (dragon، herald، baron، grubs)، tracking ديال jungler العدو.'],['🧠','Macro','نصائح macro باش نطلع فالرانك: wave management، rotations، vision، شنو ندير مور ما نربح lane.']],
 wr:[['📈','Meta','شنو هي الـ meta دابا فـ Wild Rift (patch الحالي): أقوى champions فكل role، وشنو تبدل.'],['🌲','Jungle','نصائح jungle فـ Wild Rift: clear، ganks، dragons، baron، herald.'],['🧠','Rank','نصائح باش نطلع فالرانك فـ Wild Rift: macro، vision، wave، teamfights، والأخطاء الكبار.']]};
const pvgGame=k=>pvgD().L.find(x=>x.k===k);
const pvgLbl=g=>g.kind==='lol'?'League of Legends (PC)':g.kind==='wr'?'League of Legends: Wild Rift (mobile)':g.n;
function pvgCachePut(key,v){const G=pvgD();G.c[key]=Object.assign({d:today()},v);const K=Object.keys(G.c);if(K.length>50)K.sort((a,b)=>(G.c[a].d||'')<(G.c[b].d||'')?-1:1).slice(0,K.length-50).forEach(k=>delete G.c[k]);pvSv()}
/* v247 : images. L'IA termine par [[icons: A | B]] (noms exacts des pages) et, hors LoL, [[wiki: xxx.fandom.com]].
   Les images viennent des wikis (pageimages = image principale de la page) : LoL PC = wiki LoL, Wild Rift = pages « WR: » du même wiki,
   autres jeux = wiki Fandom du jeu. Rien trouvé -> pas d'image (jamais une image au hasard). */
const pvgTagAsk=k=>k?'\nفآخر الجواب زيد سطر بوحدو بهاد الشكل: [[icons: Name 1 | Name 2 | …]] فيه الأسماء الإنجليزية الدقيقة (بحال فاللعبة) ديال كل rune و item و summoner spell اللي ذكرتي.':
 '\nفآخر الجواب زيد جوج سطور بوحدهم: [[wiki: الدومين ديال Fandom wiki ديال هاد اللعبة، مثلا ghostoftsushima.fandom.com]] و [[icons: Name 1 | Name 2 | …]] فيه حتى 6 ديال الأسماء الإنجليزية الدقيقة ديال pages فـ wiki (boss، شخصيات، بلايص، عتاد، skills) اللي ذكرتي.';
async function pvgWikiImg(base,titles,sz,icon){const out={},ex=new Set();Object.defineProperty(out,'_ex',{value:ex});Object.defineProperty(out,'_ok',{value:false,writable:true});titles=[...new Set(titles.map(t=>t.trim()).filter(t=>t&&t.length<70))].slice(0,45);if(!titles.length)return out;
 try{const r=await iaFetch(base+'api.php?action=query&prop=pageimages&piprop=thumbnail|name&pithumbsize='+sz+'&redirects=1&format=json&formatversion=2&origin=*&titles='+encodeURIComponent(titles.join('|')),{_to:6000});const q=(await r.json()).query||{};
  const back={};(q.normalized||[]).concat(q.redirects||[]).forEach(x=>{back[x.to]=back[x.from]||x.from});
  out._ok=!!(q.pages||[]).length;(q.pages||[]).forEach(p=>{const u=p.thumbnail&&p.thumbnail.source,from=back[p.title]||p.title;const k0=t=>pvgCk(String(t).replace(/^WR:/,'').replace(/ Enchant(ment)?$/i,''));if(!p.missing&&!p.invalid&&k0(p.title)===k0(from))ex.add(from);if(!u)return;
   /* v248 : icônes LoL/WR : seulement une vraie icône d'objet/rune et la bonne page (« Stasis » redirigeait vers « Invulnerability ») */
   if(icon){if(!/_(WR_)?(item|rune)\.(png|jpe?g|webp)$/i.test(p.pageimage||''))return;const k=t=>pvgCk(String(t).replace(/^WR:/,'').replace(/ Enchant(ment)?$/i,''));if(k(p.title)!==k(from))return}
   out[from]=u})}catch(_){}return out}
async function pvgPics(x,ctx){if(!ctx)return x;const t=String(x.t||'');let icons=[],wk='';
 const t2=t.replace(/\[\[\s*icons?\s*:\s*([^\]]*)\]\]/gi,(_,a)=>{icons=icons.concat(a.split('|'));return ''}).replace(/\[\[\s*wiki\s*:\s*([^\]]*)\]\]/gi,(_,a)=>{wk=a.trim();return ''}).trim();
 const y=Object.assign({},x,{t:t2});icons=icons.map(s=>s.trim().replace(/^["'“”]|["'“”]$/g,'')).filter(Boolean);if(!icons.length||!navigator.onLine)return y;
 if(ctx.kind){const pre=ctx.kind==='wr'?'WR:':'';let m=await pvgWikiImg(PVG_WIKI,icons.map(n=>pre+n),64,1);const im={},seen=new Set(),wok=m._ok;icons.forEach(n=>{if(m[pre+n])im[n]=m[pre+n];if(m._ex.has(pre+n))seen.add(n)});
  if(pre){const miss=icons.filter(n=>!im[n]&&!/enchant/i.test(n));if(miss.length){m=await pvgWikiImg(PVG_WIKI,miss.map(n=>pre+n+' Enchant'),64,1);miss.forEach(n=>{if(m[pre+n+' Enchant'])im[n]=m[pre+n+' Enchant'];if(m._ex.has(pre+n+' Enchant'))seen.add(n)})}}
  else{const miss=icons.filter(n=>!im[n]);if(miss.length){m=await pvgWikiImg(PVG_WIKI,miss,64,1);miss.forEach(n=>{if(m[n])im[n]=m[n];if(m._ex.has(n))seen.add(n)})}}
  const D=await pvgDdIcons();{const miss=icons.filter(n=>!im[n]);miss.forEach(n=>{const u=D[pvgCk(n)];if(u)im[n]=u})}
  /* v250 : contrôle des noms. LoL PC : chaque objet / rune / sort doit exister dans les données officielles Riot (patch actuel)
     ou sur le wiki ; Wild Rift : doit avoir sa page « WR: » (sinon c'est souvent un objet du PC). Seulement si la source a répondu. */
  const hasD=Object.keys(D).length>50;const bad=icons.filter(n=>!/adaptive|attack speed|ability haste|scaling|health|armor|magic res|tenacity|move(ment)? speed|shard/i.test(n)).filter(n=>pre?(wok&&!seen.has(n)):(hasD&&!D[pvgCk(n)]&&!(wok&&seen.has(n))));if(bad.length)y.bad=bad;
  if(Object.keys(im).length)y.im=im;return y}
 const doms=[];const d0=(wk.match(/[a-z0-9-]+\.fandom\.com/i)||[])[0];{const w0=(pvgD().L.find(x=>x.n===ctx.n)||{}).wk;if(w0)doms.push(w0)}if(d0)doms.push(d0.toLowerCase());const sl=nrm(ctx.n).replace(/\(.*?\)/g,'').replace(/[^a-z0-9]/g,'');if(sl)doms.push(sl+'.fandom.com');
 for(const d of [...new Set(doms)]){const m=await pvgWikiImg('https://'+d+'/',icons.slice(0,8),320);const gal=icons.filter(n=>m[n]).map(n=>[n,m[n]]);if(gal.length){y.gal=gal;y.wk=d;break}}
 return y}
/* secours sans wiki : icônes officielles Riot (Data Dragon) des objets, runes et sorts, par nom */
async function pvgDdIcons(){if(PV.ddi)return PV.ddi;const L=await pvgLol();if(!L||!L.v)return {};const v=L.v,B=PVO_DD+'/cdn/'+v,M={};
 const J=async u=>{try{return await gwJ(u,8000)}catch(_){return null}};const [it,ru,sp]=await Promise.all([J(B+'/data/en_US/item.json'),J(B+'/data/en_US/runesReforged.json'),J(B+'/data/en_US/summoner.json')]);
 if(it&&it.data)Object.entries(it.data).forEach(([id,x])=>{if(x.name)M[pvgCk(x.name)]=M[pvgCk(x.name)]||B+'/img/item/'+id+'.png'});
 (ru||[]).forEach(t=>{M[pvgCk(t.name)]=PVO_DD+'/cdn/img/'+t.icon;(t.slots||[]).forEach(sl=>(sl.runes||[]).forEach(r=>{M[pvgCk(r.name)]=PVO_DD+'/cdn/img/'+r.icon}))});
 if(sp&&sp.data)Object.values(sp.data).forEach(x=>{M[pvgCk(x.name)]=B+'/img/spell/'+x.id+'.png'});
 if(Object.keys(M).length)PV.ddi=M;return M}
function pvgGal(x){const w=el('div','pvggal');(x.gal||[]).forEach(([n,u])=>{const f=el('figure'),i=el('img');i.loading='lazy';i.alt=n;i.src=u;i.onerror=()=>f.remove();/* image grise de Fandom (300 × 171) : il refuse les autres sites */i.onload=()=>{if(i.naturalWidth===300&&i.naturalHeight===171&&/nocookie/.test(u))f.remove()};f.append(i,el('figcaption',null,n));w.appendChild(f)});
 if(x.wk){const s=el('div','pvmeta pvgwk','🖼 الصور من '+x.wk);w.appendChild(s)}return w}
/* bloc réponse (cache + 🔄) */
function pvgBlock(bd,key,title,ask,re,ctx,after){key+='|4';/* 4 : textes rangés */const G=pvgD(),c=G.c[key],card=el('div','pvcard pvgr');
 const hd=el('div','pvcrh');hd.append(el('b',null,title));const rf=el('button','pvi',c?'🔄':'⏳');rf.title='جدد';hd.appendChild(rf);card.appendChild(hd);
 const body=el('div');card.appendChild(body);bd.appendChild(card);
 const show=x=>{body.innerHTML='';/* les images d’Albion arrivent parfois après la réponse */if(/albion/i.test(ctx&&ctx.n||'')&&!AO_IM)aoNoms().then(()=>{if(AO_IM&&body.isConnected)show(x)});const tx=gwRange(x.t);const K=ctx&&ctx.sk&&BQ_K[ctx.kind+'|'+pvgCk(ctx.sk)],md=pvoMd(tx,pvgIm(tx,Object.assign(bqNoms(K),aoIm(ctx&&ctx.n),x.im),ctx&&ctx.kind),1);bqLettres(md,K);body.appendChild(md);if(x.bad&&x.bad.length){const w=el('div','pvgbad');w.dir='rtl';w.append('⚠️ هاد الأسماء ماتلقاوش فالمصادر الرسمية ديال '+(ctx&&ctx.kind==='wr'?'Wild Rift':'LoL')+' دابا، ممكن يكونو غالطين: ');x.bad.forEach((n,i)=>{if(i)w.append('، ');const b=document.createElement('bdi');b.dir='ltr';b.textContent=n;w.appendChild(b)});body.appendChild(w)}if(x.gal&&x.gal.length)body.appendChild(pvgGal(x));if(after)try{after(body,x)}catch(_){}body.appendChild(el('div','pvmeta pvgsrc',(x.web?'🌐 من الأنترنت':'⚠️ بلا مصدر من الأنترنت، ممكن تكون قديمة')+' · '+(x.pv?'Patch '+gwNom(x.pv)+' · ':'')+x.d.split('-').reverse().join('/')+(x.src&&x.src.length?' · '+x.src.join(', '):'')));const tt=(ctx&&(ctx.n||(ctx.ch!=='*'&&[].concat(ctx.ch||[]).filter(Boolean).join(' / ')))||'')+' '+title;body.appendChild(avBouton({s:'g',g:'c:'+key+'|'+x.d+'|'+x.t.length,q:tt.trim(),r:x.t},()=>{if(ici())show(x)},()=>load()))};
 const kind=ctx&&ctx.kind||'',F=PV.gf=PV.gf||{},W=PV.gl=PV.gl||{},ici=()=>card.isConnected&&PV.d,bon=()=>{const x=PV.d&&pvgD().c[key];return x&&!gwVieux(x,kind)?x:null},dit=(t,c)=>{body.innerHTML='';body.appendChild(el('div','pvmeta '+(c||''),t));if(c==='pvc_out'&&ctx&&ctx.url){const a=el('a','pvb g','🔗 شوف الـ build فـ U.GG');a.href=ctx.url;a.target='_blank';a.rel='noopener noreferrer';a.style.cssText='display:inline-block;margin-top:10px;text-decoration:none';body.appendChild(a)}};
 /* W : une seule recherche par réponse, même si la page est redessinée ; .t = texte prêt, .p = images prêtes */
 const lance=()=>{const w={say:null};w.t=(async()=>{const x=await gwCherche(pvgSys(kind)+avSys(0,title,4,{s:1}),await gwTete(kind,ctx&&ctx.ch,ctx&&ctx.n)+ask+(ctx?pvgTagAsk(kind):''),{say:t=>w.say&&w.say(t),rec:kind==='lol'||kind==='wr'||ctx&&ctx.rec});const pv=kind==='lol'?gwVer():'';w.x=Object.assign({},x,pv&&{pv});if(!PV.d)throw {msg:'تسد'};pvgCachePut(key,Object.assign({},w.x,{t:gwSans(x.t)}));delete F[key]})();
  w.p=w.t.then(()=>pvgPics(w.x,ctx)).then(y=>{if(PV.d&&(y.im||y.gal||y.bad))pvgCachePut(key,Object.assign({},y,{t:gwSans(y.t)}))});w.p.catch(()=>{}).finally(()=>{if(W[key]===w)delete W[key]});return w};
 let nb=0;
 const load=async()=>{if(!navigator.onLine){const x=bon();if(x)show(x);else dit('خاص الأنترنت باش نجيب ليك الجديد.');return}rf.disabled=true;rf.textContent='⏳';dit('Alfred كيقلب ليك على الجديد…','pvow');const at=body.firstChild,w=W[key]=W[key]||lance();w.say=t=>{at.textContent=t};
  try{await w.t;if(ici())show(pvgD().c[key]);rf.disabled=false;rf.textContent='🔄';await gwCap(w.p,20000);await gwCap(pvgPks(kind,ctx&&ctx.sk),8000);if(ici()&&!rf.disabled)show(pvgD().c[key])}
  catch(e){const m=pvoErr(e);/* coupure : ce n’est pas un vrai échec, on réessaie tout seul (2 fois, ou dès le retour du réseau) */if(alCoupe(e)&&e.status==='oss'){if(ici()){const x=bon();if(x)show(x);else{dit('⚠️ '+m,'pvc_out');if(nb++<2){body.appendChild(el('div','pvmeta','كنعاود بوحدي من هنا شوية…'));let fait=0;const re=()=>{if(fait)return;fait=1;removeEventListener('online',re);if(ici()&&!rf.disabled&&!bon())load()};setTimeout(re,GW_ENCORE*nb);addEventListener('online',re)}}}}
  else{F[key]={t:Date.now(),m};if(ici()){const x=bon();if(x)show(x);else dit('⚠️ '+m,'pvc_out')}}}
  finally{rf.disabled=false;rf.textContent='🔄'}};
 rf.onclick=()=>{nb=0;load()};
 /* réponse encore bonne : montrée ; périmée : jamais montrée, on cherche la nouvelle (après un échec, pas de nouvel essai tout seul pendant 10 min) */
 const va=()=>{if(!card.isConnected||!PV.d)return;const x=bon();if(x&&!W[key]){show(x);if(kind&&(!PVG_PKS['=pc']||ctx.sk&&!BQ_K[kind+'|'+pvgCk(ctx.sk)]))pvgPks(kind,ctx.sk).then(()=>{if(body.isConnected&&!rf.disabled&&bon())show(bon())})}else if(F[key]&&!W[key]&&Date.now()-F[key].t<GW_REPOS)dit('⚠️ '+F[key].m,'pvc_out');else load()};
 if(c&&kind==='lol'&&navigator.onLine){/* d’abord le vrai patch du jour, sinon on montrerait celui d’avant */const L=pvgD().lol;if(L&&L.d>=today())va();else{dit('كنشوف واش كاين patch جديد…','pvow');gwCap(pvgLol(),4000).then(va)}}else va();return card}
/* questions libres sur un jeu */
function pvgAsk(bd,qk,ctx,gx){const G=pvgD(),L=G.qa[qk]=G.qa[qk]||[];const card=el('div','pvcard');card.appendChild(el('div','pvl','💬 سول Alfred على هاد اللعبة'));
 const f=el('div','pvoin'),i=el('textarea'),go=el('button','pvb','➤');i.rows=1;i.dir='auto';i.placeholder='مثلا: '+(gx&&gx.q||'كيفاش نغلب هاد boss؟');f.append(i,go);card.appendChild(f);const ls=el('div');card.appendChild(ls);bd.appendChild(card);
 const dr=()=>{ls.innerHTML='';L.slice().reverse().forEach(x=>{const r=el('div','pvgqa');const q=el('div','pvgq',x.q);q.dir='auto';const del=el('button','pvi','✕');del.onclick=()=>{L.splice(L.indexOf(x),1);pvSv();dr()};const h=el('div','pvcrh');h.append(q,del);if(gwVieux(x,gx&&gx.kind||'')){const b=el('button','pvb g','🔄 جاوبني بالجديد');b.type='button';b.onclick=async()=>{b.disabled=true;b.textContent='⏳';if(await send(x.q)){const i=L.indexOf(x);if(i>=0)L.splice(i,1);pvSv();dr()}else{b.disabled=false;b.textContent='🔄 جاوبني بالجديد'}};r.append(h,b);ls.appendChild(r);return}const tx=gwRange(x.a);const K=gx&&gx.sk&&BQ_K[gx.kind+'|'+pvgCk(gx.sk)],md=pvoMd(tx,pvgIm(tx,Object.assign(bqNoms(K),x.im),gx&&gx.kind),1);bqLettres(md,K);r.append(h,md);if(x.bad&&x.bad.length){const w=el('div','pvgbad','⚠️ ماتلقاوش فالمصادر الرسمية: '+x.bad.join('، '));w.dir='rtl';r.appendChild(w)}if(x.gal&&x.gal.length)r.appendChild(pvgGal(x));if(x.d)r.appendChild(el('div','pvmeta pvgsrc',(x.web?'🌐 من الأنترنت':'⚠️ بلا مصدر من الأنترنت')+' · '+x.d.split('-').reverse().join('/')+(x.src&&x.src.length?' · '+x.src.join(', '):'')));r.appendChild(avBouton({s:'g',g:'q:'+qk+'|'+x.d+'|'+x.q+'|'+x.a.length,q:x.q,r:x.a},dr,async()=>{if(await send(x.q)){const i=L.indexOf(x);if(i>=0)L.splice(i,1);pvSv();dr()}}));ls.appendChild(r)})};dr();if(gx&&gx.kind&&L.length&&(!PVG_PKS['=pc']||gx.sk&&!BQ_K[gx.kind+'|'+pvgCk(gx.sk)]))pvgPks(gx.kind,gx.sk).then(()=>{if(ls.isConnected&&PV.d)dr()});
 const send=async q0=>{const q=q0||i.value.trim();if(!q)return;if(!navigator.onLine){info('ماكاينش الإنترنت دابا.');return}go.disabled=true;go.textContent='⏳';
  try{const x=await gwCherche(pvgSys(gx&&gx.kind)+avSys(0,ctx+' '+q,4,{s:1}),await gwTete(gx&&gx.kind||'',gx&&gx.ch,gx&&gx.n)+'اللعبة: '+ctx+'\nالسؤال: '+q+(gx?pvgTagAsk(gx.kind):''),{rec:!!gx&&(gx.kind==='lol'||gx.kind==='wr')}),z={q,a:gwSans(x.t),d:today(),web:x.web,src:x.src},pv=gx&&gx.kind==='lol'&&gwVer();if(pv)z.pv=pv;if(!PV.d)return;L.push(z);if(L.length>30)L.shift();pvSv();if(!q0)i.value='';dr();/* les images arrivent après le texte */pvgPics(x,gx).then(y=>{if(PV.d&&L.includes(z)&&(y.im||y.gal||y.bad)){Object.assign(z,{im:y.im,gal:y.gal,wk:y.wk,bad:y.bad});pvSv();if(ls.isConnected)dr()}}).catch(()=>{});return 1}catch(e){info(pvoErr(e))}finally{go.disabled=false;go.textContent='➤'}};
 go.onclick=()=>send();i.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();send()}}}
/* v247 : deux listes séparées, mises à jour toutes seules (tous les 3 jours) :
   LoL PC = Riot Data Dragon (version vérifiée chaque jour) ; Wild Rift = roster officiel WR du wiki League of Legends (Template:Champion roster/WR),
   sinon copie intégrée (144 champions, décembre 2026). Un champion qui apparaît dans une liste est marqué 🆕 pendant 3 semaines. */
const PVG_WIKI='https://wiki.leagueoflegends.com/en-us/';
const PVG_WR0="Aatrox,Ahri,Akali,Akshan,Alistar,Ambessa,Amumu,Annie,Ashe,Aurelion Sol,Aurora,Bard,Blitzcrank,Brand,Braum,Caitlyn,Camille,Cho'Gath,Corki,Darius,Diana,Dr. Mundo,Draven,Ekko,Evelynn,Ezreal,Fiddlesticks,Fiora,Fizz,Galio,Garen,Gnar,Gragas,Graves,Gwen,Hecarim,Heimerdinger,Hwei,Irelia,Janna,Jarvan IV,Jax,Jayce,Jhin,Jinx,K'Sante,Kai'Sa,Kalista,Karma,Kassadin,Katarina,Kayle,Kayn,Kennen,Kha'Zix,Kindred,Kog'Maw,Lee Sin,Leona,Lillia,Lissandra,Lucian,Lulu,Lux,Malphite,Maokai,Master Yi,Mel,Milio,Miss Fortune,Mordekaiser,Morgana,Nami,Nasus,Nautilus,Nidalee,Nilah,Nocturne,Norra,Nunu & Willump,Olaf,Orianna,Ornn,Pantheon,Poppy,Pyke,Rakan,Rammus,Rek'Sai,Rell,Renekton,Rengar,Riven,Rumble,Ryze,Samira,Senna,Seraphine,Sett,Shen,Shyvana,Singed,Sion,Sivir,Skarner,Smolder,Sona,Soraka,Swain,Sylas,Syndra,Taliyah,Talon,Teemo,Thresh,Tristana,Tryndamere,Twisted Fate,Twitch,Urgot,Varus,Vayne,Veigar,Vel'Koz,Vex,Vi,Viego,Viktor,Vladimir,Volibear,Warwick,Wukong,Xayah,Xin Zhao,Yasuo,Yone,Yunara,Yuumi,Zed,Zeri,Ziggs,Zilean,Zoe,Zyra".split(',');
const pvgCk=n=>nrm(n).replace(/[^a-z0-9]/g,'');
async function pvgLol(){const G=pvgD(),c=G.lol;if(c&&c.ch&&c.ch.length&&c.d>=today()&&c.ch[0].length>3)return c;if(!navigator.onLine&&c)return c;/* une seule demande à la fois */if(PV.gwl)return PV.gwl;const q=PV.gwl=pvgLol0(G,c);q.finally(()=>{PV.gwl=null});return q}
async function pvgLol0(G,c){
 try{const v=(await gwJ(PVO_DD+'/api/versions.json',6000))[0];PV.lolv=v;if(c&&c.v===v&&c.ch&&c.ch.length&&c.ch[0].length>3){c.d=today();pvSv();return c}const j=await gwJ(PVO_DD+'/cdn/'+v+'/data/en_US/champion.json',12000);PV.ddi=null;
  const ch=Object.values(j.data||{}).map(x=>[x.id,x.name,(x.tags||[]).join(','),PVO_DD+'/cdn/'+v+'/img/champion/'+x.id+'.png']).sort((a,b)=>a[1].localeCompare(b[1]));if(ch.length){G.lol={v,d:today(),ch};pvSv()}return G.lol}catch(_){return c&&c.ch&&c.ch[0].length>3?c:null}}
async function pvgWrNames(){const G=pvgD(),c=G.wr;if(c&&c.n&&c.n.length&&c.d>=addD(today(),-3))return c.n;if(!navigator.onLine)return (c&&c.n)||PVG_WR0;
 try{const r=await fetch(PVG_WIKI+'api.php?action=parse&page='+encodeURIComponent('Template:Champion roster/WR')+'&prop=links|text&format=json&formatversion=2&origin=*');const j=await r.json(),P=j.parse||{};
  let n=(P.links||[]).map(x=>String(x.title||x['*']||'')).filter(t=>/^WR:[^/#]+$/.test(t)).map(t=>t.slice(3));
  if(n.length<60){const h=typeof P.text==='string'?P.text:((P.text||{})['*']||'');n=[...h.matchAll(/title="WR:([^"/#]+)"/g)].map(m=>m[1].replace(/&#0?39;|&apos;/g,"'").replace(/&amp;/g,'&'))}
  n=[...new Set(n)];if(n.length>=60){G.wr={d:today(),n};pvSv();return n}}catch(_){}
 return (c&&c.n)||PVG_WR0}
function pvgSeen(kind,ch){const G=pvgD(),S=G.seen=G.seen||{},first=!S[kind];const m=S[kind]=S[kind]||{};let ch2=0;ch.forEach(x=>{if(!m[x[0]]){m[x[0]]=first?'0':today();ch2=1}});if(ch2)pvSv();
 const lim=addD(today(),-21);return x=>m[x[0]]&&m[x[0]]!=='0'&&m[x[0]]>=lim}
async function pvgChamps(kind){const L=await pvgLol();if(kind!=='wr')return L&&L.ch?Object.assign({},L,{isNew:pvgSeen('lol',L.ch)}):null;
 const by={};((L&&L.ch)||[]).forEach(x=>{by[pvgCk(x[1])]=x;by[pvgCk(x[0])]=by[pvgCk(x[0])]||x});
 const ch=(await pvgWrNames()).map(n=>{const x=by[pvgCk(n)];return x?[x[0],n,x[2],x[3]]:[n.replace(/[^A-Za-z0-9]/g,''),n,'',PVG_WIKI+'Special:FilePath/'+encodeURIComponent(n.replace(/ /g,'_')+'_OriginalSquare_WR.png')]}).sort((a,b)=>a[1].localeCompare(b[1]));
 return {ch,isNew:pvgSeen('wr',ch)}}
/* images gardées dans l’application (lol/*.json, faites par tools/images-lol.py) : elles marchent hors ligne, et sur un réseau qui bloque les sites de Riot et du wiki.
   Changer PVG_PK après avoir refait les fichiers. */
const PVG_PK='16.24.1-20261225',PVG_PKS={};
const pvgPack=n=>PVG_PKS[n]=PVG_PKS[n]||(async()=>{const u='lol/'+n+'.json',k=u+'?v='+PVG_PK;let c=null,r=null;try{c=await caches.open('img-alfred');r=await c.match(k)}catch(_){}
if(!r){r=await fetch(u);if(!r.ok)throw 0;if(c)try{await c.delete(u,{ignoreSearch:true});await c.put(k,r.clone())}catch(_){}}
const I=(await r.json()).i;return PVG_PKS['='+n]=I})().catch(()=>{delete PVG_PKS[n];return {}});
const pvgSrc=b=>'data:image/webp;base64,'+b;
/* icônes d’une réponse : les noms donnés par l’IA, plus ceux reconnus dans le texte (même une ancienne réponse gardée sans images) */
function pvgIm(t,im,kind){const W=kind==='wr'?PVG_PKS['=wr']:null,P=PVG_PKS['=pc'],o=Object.assign({},im),D=Object.assign({},P,W);if(!kind||!P&&!W)return im;
Object.keys(o).forEach(n=>{const x=D[pvgCk(n)];if(x)o[n]=pvgSrc(x[1])});const s=String(t||'').replace(/’/g,"'");
Object.values(D).forEach(([n,b])=>{const q=n.replace(/’/g,"'");if(q.length>3&&!o[n]){const i=s.indexOf(q);if(i>=0&&!/[A-Za-z]/.test((s[i-1]||' ')+(s[i+q.length]||' ')))o[t.substr(i,q.length)]=pvgSrc(b)}});return o}
const pvgPks=(kind,sk)=>kind?Promise.all([pvgPack('pc'),kind==='wr'?pvgPack('wr'):0,sk?bqKit(kind,sk).catch(()=>0):0]):Promise.resolve();
/* portrait d’un champion : l’application, puis Riot, puis le wiki ; sinon son initiale, et un nouvel essai au retour du réseau */
function pvgPic(im,u,n,kind){const w=PVG_WIKI+'Special:FilePath/'+encodeURIComponent(String(n).replace(/ /g,'_')+'_OriginalSquare'+(kind==='wr'?'_WR':'')+'.png');let i=0,ph=null,T=[];
const go=()=>{im.src=T[i]},id=(String(u).match(/champion\/(\w+)\.png/)||[])[1]||'';
im.onload=()=>{if(ph){ph.replaceWith(im);ph=null}};im.onerror=()=>{if(++i<T.length){go();return}if(!ph){ph=el('span','pvgph',String(n).slice(0,1));ph.setAttribute('aria-hidden','true');im.replaceWith(ph);addEventListener('online',()=>{if(ph&&ph.isConnected){im.loading='eager';i=0;go()}},{once:true})}};
const st=I=>{const x=I[pvgCk(id)]||I[pvgCk(n)];T=[x&&pvgSrc(x[1]),u,w].filter((x,i,a)=>x&&a.indexOf(x)===i);go()},I=PVG_PKS['=champions'];I?st(I):pvgPack('champions').then(st)}
const PVG_TAG={Fighter:'🗡 Fighter',Tank:'🛡 Tank',Mage:'🔮 Mage',Assassin:'🔪 Assassin',Marksman:'🏹 ADC',Support:'💚 Support'};
function pvgChampGrid(bd,g,re){const G=pvgD(),fav=G.fav[g.kind]=G.fav[g.kind]||[];const card=el('div','pvcard');card.appendChild(el('div','pvl','🧙 CHAMPIONS · اختار واحد باش تشوف build ديالو'));
 const s=el('input');s.placeholder='🔎 Ahri، Yasuo، Lee Sin…';s.value=PV.gq||'';card.appendChild(s);const tg=el('div','pvch');card.appendChild(tg);const grid=el('div','pvgch');card.appendChild(grid);bd.appendChild(card);
 let tag=PV.gt||''; const tags=[['','الكل'],['*','⭐'],['n','🆕'],...Object.entries(PVG_TAG)];const drT=()=>{tg.innerHTML='';tags.forEach(([k,l])=>{const b=el('button',k===tag?'on':'',l);b.type='button';b.onclick=()=>{tag=PV.gt=k;drT();drG()};tg.appendChild(b)})};
 let C=null;const drG=()=>{grid.innerHTML='';if(!C){grid.appendChild(el('div','pvmeta pvow','كنجيب لائحة champions…'));return}if(!C.ch){grid.appendChild(el('div','pvmeta','ماقدرتش نجيب اللائحة (الإنترنت؟). كتب سمية champion فالبحث وضغط Entrée.'));return}
  const q=nrm(s.value.trim());const L=C.ch.filter(x=>(!q||nrm(x[1]).includes(q)||nrm(x[0]).includes(q))&&(!tag||(tag==='*'?fav.includes(x[0]):tag==='n'?C.isNew(x):x[2].split(',').includes(tag))));
  if(!L.length)grid.appendChild(el('div','pvmeta',tag==='n'?'حتى champion جديد ف 3 سيمانات اللخرين.':tag==='*'?'مازال ماعندك حتى champion ⭐. حل champion وضغط ⭐.':'حتى champion بهاد السمية.'));
  L.forEach(x=>{const nw=C.isNew(x),b=el('button','pvgc'+(fav.includes(x[0])?' fav':'')+(nw?' nw':''));const im=el('img');im.loading='lazy';im.alt='';b.append(im,el('span',null,x[1]));pvgPic(im,x[3],x[1],g.kind);if(nw)b.appendChild(el('i','pvgnw','🆕'));b.onclick=()=>{PV.gv={k:g.k,ch:x[0],cn:x[1],img:x[3]};re()};grid.appendChild(b)});
  grid.appendChild(el('div','pvmeta pvgct',L.length+' champions'+(g.kind==='wr'?' فـ Wild Rift':' فـ LoL PC')))};
 s.oninput=()=>{PV.gq=s.value;drG()};s.onkeydown=e=>{if(e.key==='Enter'&&s.value.trim()&&(!C||!C.ch||!grid.querySelector('.pvgc'))){PV.gv={k:g.k,ch:s.value.trim(),cn:s.value.trim()};re()}};
 drT();drG();pvgChamps(g.kind).then(x=>{C=x||{};if(grid.isConnected)drG()})}
function pvgChampPage(bd,g,re){qsVol(g.k+'|'+PV.gv.ch);const v=PV.gv,G=pvgD(),fav=G.fav[g.kind]=G.fav[g.kind]||[],wr=g.kind==='wr';
 const top=el('div','pvgtop'),bk=el('button','pvi','‹ '+g.n);bk.onclick=()=>{PV.gv={k:g.k};re()};const st=el('button','pvi'+(fav.includes(v.ch)?' on':''),fav.includes(v.ch)?'⭐':'☆');st.title='Champion ديالي';
 st.onclick=()=>{const i=fav.indexOf(v.ch);if(i>=0)fav.splice(i,1);else fav.unshift(v.ch);pvSv();re()};top.append(bk,st);bd.appendChild(top);
 const hd=el('div','pvcard pvghero');const C=G.lol,src=v.img||(C&&C.v?PVO_DD+'/cdn/'+C.v+'/img/champion/'+v.ch+'.png':'');if(src){const im=el('img');im.alt='';hd.appendChild(im);pvgPic(im,src,v.cn||v.ch,g.kind)}
 const tx=el('div');tx.append(el('h2',null,v.cn),el('div','pvmeta',wr?'📱 Wild Rift':'🖥 League of Legends PC'));hd.appendChild(tx);bd.appendChild(hd);
 bqSorts(bd,g.kind,v.cn);
 if(!wr)gwCarte(bd,v.cn);
 const game=wr?'League of Legends: Wild Rift (la version mobile, items et runes de Wild Rift, PAS ceux du PC)':'League of Legends PC (Summoner\'s Rift)';
 pvgBlock(bd,g.kind+'|'+v.ch+'|build','🛠 Build و runes',
  'قلب على آخر المعلومات ('+(wr?'patch الحالي ديال Wild Rift':'patch الحالي ديال LoL')+') وعطيني guide كامل ديال '+v.cn+' فـ '+game+'. بهاد الترتيب:\n'+
  'كتب بهاد الشكل بالضبط، وعمر غير بلاصة النقط:\n## Patch و role\n- Patch … · role: …\n## Runes\n- **Keystone**: …\n- **الأولى**: … > … > …\n'+(wr?'':'- **الثانية**: … > …\n- **Shards**: … > … > …\n')+'## Summoner spells\n- … > …\n## Build\n- **البداية**: …\n- **Core**: … > … > …\n- **Boots**: …'+(wr?' + enchantment: …':'')+'\n- **ضد AD**: …\n- **ضد AP**: …\n- **ضد tanks**: …\n- **ضد heal**: …\n## Skill order\n- **طلع بالأول**: … > … > …\n- علاش: جملة وحدة\n## Combos\n- **باش تقتل**: … > … > …\n- **poke**: … > …\n## Power spikes\n- **level ولا item**: شنو كيتبدل فيك\n## Counters\n- **كيغلبو '+v.cn+'**: 3 champions، وعلاش فجملة\n- **'+v.cn+' كيغلبهم**: 3 champions، وعلاش فجملة\n## نصائح\n- 4 نصائح، كل وحدة فسطر\nإلا كان '+v.cn+' ماكاينش فـ '+(wr?'Wild Rift':'LoL PC')+' قولها من اللول.',re,{kind:g.kind,n:g.n,ch:[v.cn],sk:v.cn,/* sans IA, donc toujours là quand la recherche est épuisée */url:wr?'':'https://u.gg/lol/champions/'+({nunuwillump:'nunu',renataglasc:'renata'}[pvgCk(v.cn)]||pvgCk(v.cn))+'/build'});
 if(typeof pvgVs==='function')pvgVs(bd,g,v,re);
 pvgAsk(bd,g.kind+'|'+v.ch,v.cn+' — '+game,{kind:g.kind,n:g.n,ch:[v.cn],sk:v.cn})}
function pvgPage(bd,g,re){const top=el('div','pvgtop'),bk=el('button','pvi',pvgVis(g)?'‹ الألعاب':'‹ ألعاب أخرى');bk.onclick=()=>{PV.gv=pvgRet(g);re()};
 const del=el('button','pvi','🗑');del.title='مسح';del.onclick=()=>pvAsk('نحيدو '+g.n+' من اللائحة ديالك ؟',()=>{const G=pvgD();G.L=G.L.filter(x=>x!==g);Object.keys(G.c).forEach(k=>{if(k.startsWith(g.k+'|'))delete G.c[k]});delete G.qa[g.k];pvSv();PV.gv=pvgRet(g);re()});top.append(bk,del);bd.appendChild(top);
 bd.appendChild(el('h2','pvgh',(g.kind?'🏆 ':'🎮 ')+g.n));
 {const st=pvgSt(g),sc=el('div','pvch pvgst');PVG_ST.forEach(([k,l])=>{const b=el('button',k===st?'on':'',l);b.type='button';b.onclick=()=>{if(k==='done')pvgFinish(g,re);else{g.st=k;delete g.fin;pvSv();re()}};sc.appendChild(b)});bd.appendChild(sc);
  if(st==='done'){const c=el('div','pvcard pvgdone');c.append(el('b',null,'🏆 ختمتيها نهار '+String(g.fin||'').split('-').reverse().join('/')+(g.rate?' · '+pvgStars(g.rate):'')));if(g.note){const q=el('div','pvmeta',g.note);q.dir='auto';c.appendChild(q)}c.style.cursor='pointer';c.onclick=()=>pvgFinish(g,re);bd.appendChild(c)}}
 if(!g.kind){const b=el('button','pvb g pvgvu',g.vu?'🙈 خبيها مع ألعاب أخرى':'📌 رجعها للقائمة');b.type='button';b.dir='rtl';b.onclick=()=>{g.vu=g.vu?0:1;pvSv();toast(g.vu?'رجعات للقائمة ✅':'تخبات، وكلشي ديالها باقي');re()};bd.appendChild(b)}
 if(typeof pvgPlus==='function')pvgPlus(bd,g,re);
 if(g.kind){bqBoutons(bd,g,re);pvgChampGrid(bd,g,re)}
 else jlBloc(bd,g,re);
 pvgConseils(bd,g,re);
 pvgAsk(bd,g.k,pvgLbl(g),{kind:g.kind,n:g.n,q:g.kind?'':PVG_TY[pvgTy(g)||'autre'].q})}
function pvGames(bd,re){const G=pvgD(),v=PV.gv;
 if(v&&v.k){const g=pvgGame(v.k);if(g){if(v.ch&&g.kind)pvgChampPage(bd,g,re);else if(v.bq&&g.kind)bqPage(bd,g,re);else if(v.bq)jlPage(bd,g,re);else pvgPage(bd,g,re);return}PV.gv=null}
 if(v&&v.au){pvgAutres(bd,re);return}
 const go=n=>{const g=pvgAdd(n);if(g){PV.gv={k:g.k};PV.gq='';re()}},sug=PVG_SUG.filter(n=>!G.L.some(x=>x.kind===pvgKind(n)));
 if(sug.length){const card=el('div','pvcard'),sg=el('div','pvch');card.append(el('div','pvl','🎮 كل champion مع build ديالو'),sg);sug.forEach(n=>{const b=el('button',null,'＋ '+n);b.type='button';b.onclick=()=>go(n);sg.appendChild(b)});bd.appendChild(card)}
 qsVol('');if(G.L.some(pvgVis))qsPerche(bd);pvgListe(bd,G.L.filter(pvgVis),re);
 const n=G.L.filter(g=>!pvgVis(g)).length,w=el('div','alli pvgau');w.appendChild(alLigne('🎮','ألعاب أخرى',n?alNb(n,'لعبة وحدة','جوج لعبات','لعبات','لعبة')+' · كلشي ديالهم محفوظ':'زيد لعبة خرى',{fn:()=>{PV.gv={au:1};re()}}));bd.appendChild(w)}
/* les jeux cachés, et l’ajout d’un jeu */
function pvgAutres(bd,re){const top=el('div','pvgtop'),bk=el('button','pvi','‹ الألعاب'),L=pvgD().L.filter(g=>!pvgVis(g));bk.onclick=()=>{PV.gv=null;re()};top.appendChild(bk);bd.append(top,el('h2','pvgh','🎮 ألعاب أخرى'));
 if(L.length)bd.appendChild(el('div','pvmeta','مخبيين، وما كيقلب Alfred على والو ديالهم حتى تحل شي وحدة. باش ترجع وحدة للقائمة: حلها وورك على « رجعها للقائمة ».'));
 const card=el('div','pvcard');card.appendChild(el('div','pvl','＋ زيد لعبة'));const f=el('div','pvoin'),i=el('input'),ad=el('button','pvb','＋');i.dir='auto';i.placeholder='سمية اللعبة';f.append(i,ad);card.appendChild(f);
 const go=n=>{const g=pvgAdd(n);if(g){PV.gv={k:g.k};PV.gq='';re()}};ad.onclick=()=>go(i.value);i.onkeydown=e=>{if(e.key==='Enter')go(i.value)};bd.appendChild(card);if(typeof pvgNextAdd==='function')pvgNextAdd(f,i,re);
 pvgListe(bd,L,re)}
function pvgListe(bd,T,re){const G=pvgD();
 const grp=[['cur','🎮 كنلعب دابا'],['next','⏭ الألعاب الجاية'],['inf','♾ ألعاب ديما (ماكتختمش)'],['done','✅ الألعاب اللي ختمت']];
 grp.forEach(([sk,lb])=>{let L=T.filter(g=>pvgSt(g)===sk);if(!L.length)return;if(sk==='done')L=L.slice().sort((a,b)=>(b.fin||'')<(a.fin||'')?-1:1);if(sk==='next'&&typeof pvgHlSort==='function')L=pvgHlSort(L);
 bd.appendChild(el('label','pvl',lb+' · '+L.length+(sk==='next'&&typeof pvgHlSum==='function'?pvgHlSum(L):'')));const gr=el('div','pvgl');
 L.forEach(g=>{const b=el('button','pvcard pvgi');const n=Object.keys(G.c).filter(k=>k.startsWith(g.k+'|')||(g.kind&&k.startsWith(g.kind+'|'))).length+((G.qa[g.k]||[]).length);
  b.style.setProperty('--hu',[...g.n].reduce((a,c)=>(a*31+c.charCodeAt(0))%997,7)*137%360);b.dataset.i=g.n.slice(0,1).toUpperCase();const dn=sk==='done';if(dn)b.classList.add('dn');
  b.append(el('span','pvgie',dn?'🏆':g.kind==='lol'?'🖥':g.kind==='wr'?'📱':sk==='inf'?'♾':'🎮'),el('b',null,g.n),el('span','pvmeta',dn?String(g.fin||'').split('-').reverse().join('/')+(g.rate?' · '+pvgStars(g.rate):''):g.kind?'champions · builds · tips':(n?n+' جواب محفوظ':'tips · أسرار · مساعدة')));if(typeof pvgListX==='function')pvgListX(b,g,sk);b.onclick=()=>{PV.gv={k:g.k};PV.gq='';re()};gr.appendChild(b)});bd.appendChild(gr)})}
