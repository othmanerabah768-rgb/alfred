/* Jeux, suite : counters et matchups (LoL / Wild Rift), patch des champions ⭐, où j'en suis (conseils sans spoilers),
   jeux à venir avec la durée pour les finir (HowLongToBeat, via la recherche web de l'IA). */
PVG_ST.splice(1,0,['next','⏭ نلعبها من بعد']);
const PVG_ROLES=[['','أي role'],['Top','Top'],['Jungle','Jungle'],['Mid','Mid'],['ADC','ADC / Dragon'],['Support','Support']];
const pvgGameTxt=k=>k==='wr'?'League of Legends: Wild Rift (la version mobile : items, runes et champions de Wild Rift, PAS ceux du PC)':'League of Legends PC (Summoner\'s Rift)';

/* noms des champions d'une liste (ids ⭐ -> noms) et liste de choix pour la saisie */
function pvgNames(kind){const G=pvgD(),M={};if(kind==='wr')PVG_WR0.forEach(n=>{M[n.replace(/[^A-Za-z0-9]/g,'')]=n});((G.lol&&G.lol.ch)||[]).forEach(x=>{M[x[0]]=x[1]});return M}
const pvgFavN=kind=>{const G=pvgD(),M=pvgNames(kind);return (G.fav[kind]||[]).map(id=>M[id]||id)};
function pvgChampIn(p,ph,kind,val){const i=el('input');i.placeholder=ph;i.value=val||'';i.autocomplete='off';const id='pvgdl-'+kind;i.setAttribute('list',id);
 if(!document.getElementById(id)){const dl=document.createElement('datalist');dl.id=id;document.body.appendChild(dl);pvgChamps(kind).then(C=>{(C&&C.ch||[]).forEach(x=>{const o=document.createElement('option');o.value=x[1];dl.appendChild(o)})})}
 p.appendChild(i);return i}
/* nom tapé -> champion connu (« lee sin », « leesin », « Kaisa ») ; sinon le texte tel quel */
async function pvgFind(kind,n){n=String(n||'').trim();if(!n)return null;const C=await pvgChamps(kind),k=pvgCk(n);const x=(C&&C.ch||[]).find(x=>pvgCk(x[1])===k||pvgCk(x[0])===k)||(C&&C.ch||[]).find(x=>k.length>2&&pvgCk(x[1]).startsWith(k));
 return x?{id:x[0],n:x[1],img:x[3]}:{id:n.replace(/[^A-Za-z0-9]/g,''),n,img:''}}
/* boutons « shof X » pour les champions cités dans une réponse */
function pvgChips(body,kind,txt,go,skip){pvgChamps(kind).then(C=>{if(!C||!C.ch||!body.isConnected)return;const t=String(txt||'');const seen=new Set(skip||[]);/* skip : l'adversaire lui-même */
 const F=C.ch.filter(x=>{if(seen.has(pvgCk(x[1]))||seen.has(pvgCk(x[0])))return false;const re=new RegExp('(^|[^A-Za-z])'+x[1].replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?![A-Za-z])');return re.test(t)}).map(x=>[t.search(x[1]),x]).sort((a,b)=>a[0]-b[0]).slice(0,5).map(a=>a[1]);
 if(!F.length)return;const w=el('div','pvch pvgcc');F.forEach(x=>{const b=el('button',null,'');b.type='button';const im=el('img');im.alt='';b.append(im,el('span',null,x[1]));pvgPic(im,x[3],x[1],'');b.onclick=()=>go(x);w.appendChild(b)});body.appendChild(w)})}

/* ---------- 1. counter : l'adversaire de ma lane -> qui prendre + build ---------- */
function pvgCounter(bd,g,re){const v=PV.gv||{},cs=v.vs||null,card=el('div','pvcard pvgcnt');card.appendChild(el('div','pvl','⚔️ COUNTER · شكون قدامك فـ lane؟'));
 const f=el('div','pvoin');const i=pvgChampIn(f,'سمية champion ديال العدو، بحال Yasuo',g.kind,cs&&cs.e);const go=el('button','pvb','🔎');f.appendChild(go);card.appendChild(f);
 let role=cs&&cs.r||'';const rc=el('div','pvch');const drR=()=>{rc.innerHTML='';PVG_ROLES.forEach(([k,l])=>{const b=el('button',k===role?'on':'',l);b.type='button';b.onclick=()=>{role=k;drR();if(cs&&cs.e){PV.gv=Object.assign({},PV.gv,{vs:{e:cs.e,r:role}});re()}};rc.appendChild(b)})};drR();card.appendChild(rc);
 if(cs)card.appendChild(Object.assign(el('button','pvi pvgx','✕ مسح'),{onclick:()=>{delete PV.gv.vs;re()}}));
 bd.appendChild(card);
 const run=async()=>{const x=await pvgFind(g.kind,i.value);if(!x)return;PV.gv=Object.assign({},PV.gv,{vs:{e:x.n,r:role}});re()};go.onclick=run;i.onkeydown=e=>{if(e.key==='Enter')run()};
 if(!cs)return;qsVol(g.k+'|contre|'+cs.e);const fav=pvgFavN(g.kind),wr=g.kind==='wr',rl=cs.r?' فـ '+cs.r:'';
 pvgBlock(bd,g.kind+'|counter|'+pvgCk(cs.e)+'|'+(cs.r||'*'),'⚔️ ضد '+cs.e+rl,
  'قلب على آخر المعلومات (patch الحالي ديال '+(wr?'Wild Rift':'LoL PC')+'، مواقع counters و matchups). اللعبة: '+pvgGameTxt(g.kind)+'.\nالعدو اللي قدامي فـ lane'+rl+': '+cs.e+'.\n'+
  '## أحسن 4 counters: مرتبين من الأقوى، لكل واحد علاش كيغلب '+cs.e+' فجملة ولا جوج (win rate تقريبي إلا كان معروف، مع (؟) إلا ماشي مؤكد). غير champions اللي كاينين فـ '+(wr?'Wild Rift':'LoL PC')+(cs.r?' وكيتلعبو فـ '+cs.r:'')+'.\n'+
  (fav.length?'## الـ champions ⭐ ديالي ('+fav.join(', ')+'): شكون فيهم مزيان ضد '+cs.e+' وشكون لا، بجملة على كل واحد.\n':'')+
  '## Build ضد '+cs.e+' للـ counter الأول: '+(wr?'runes (keystone + 3)، summoner spells، items بالترتيب، boots + enchantment':'runes (keystone + primary + secondary + shards)، summoner spells، starting items، items بالترتيب، boots')+'، وشنو كتبدل على build العادي باش تواجه '+cs.e+'.\n'+
  '## كيفاش تلعب ضد '+cs.e+': levels 1-3، power spikes ديالو، الـ skills اللي خاصك تتفادى، ومتى تـ trade.',re,{kind:g.kind,n:g.n,ch:[cs.e]},
  (body,x)=>pvgChips(body,g.kind,x.t,c=>{PV.gv={k:g.k,ch:c[0],cn:c[1],img:c[3],vs:cs.e};PV.gq='';re()},[pvgCk(cs.e)]))}

/* matchup depuis la page d'un champion : mon champion contre X -> build adapté */
function pvgVs(bd,g,v,re){const card=el('div','pvcard pvgcnt');card.appendChild(el('div','pvl','🆚 ضد شكون غادي تلعب بـ '+v.cn+'؟'));
 const f=el('div','pvoin');const i=pvgChampIn(f,'champion ديال العدو فـ lane…',g.kind,v.vs);const go=el('button','pvb','🔎');f.appendChild(go);card.appendChild(f);
 if(v.vs)card.appendChild(Object.assign(el('button','pvi pvgx','✕ مسح'),{onclick:()=>{delete PV.gv.vs;re()}}));bd.appendChild(card);
 const run=async()=>{const x=await pvgFind(g.kind,i.value);if(!x)return;PV.gv=Object.assign({},PV.gv,{vs:x.n});re()};go.onclick=run;i.onkeydown=e=>{if(e.key==='Enter')run()};
 if(!v.vs)return;const wr=g.kind==='wr';
 pvgBlock(bd,g.kind+'|'+v.ch+'|vs|'+pvgCk(v.vs),'🆚 '+v.cn+' ضد '+v.vs,
  'قلب على آخر المعلومات (patch الحالي، مواقع matchups). اللعبة: '+pvgGameTxt(g.kind)+'.\nأنا كنلعب '+v.cn+' والعدو فـ lane هو '+v.vs+'.\n'+
  '## شكون عندو الأفضلية فهاد matchup وعلاش (win rate تقريبي إلا كان معروف، (؟) إلا ماشي مؤكد).\n## Runes و summoner spells ضد '+v.vs+'.\n'+
  '## Build مبدل ضد '+v.vs+': '+(wr?'items بالترتيب، boots + enchantment':'starting items، items بالترتيب، boots')+'، وقول شنو تبدل على build العادي ديال '+v.cn+' وعلاش.\n'+
  '## Levels 1-6: كيفاش تبدا، متى تـ trade ومتى تبعد.\n## Power spikes ديال '+v.vs+' والـ skills اللي خاصك تتفادى.\n## 3 نصائح باش تربح هاد lane.\nإلا كان شي واحد فيهم ماكاينش فـ '+(wr?'Wild Rift':'LoL PC')+' قولها من اللول.',re,{kind:g.kind,n:g.n,ch:[v.cn,v.vs]})}

/* ---------- 3. patch : mes champions ⭐ buff / nerf ---------- */
const pvgPatchV=v=>String(v||'').split('.').slice(0,2).join('.');
/* LoL : version de Data Dragon ; Wild Rift : pas de version publique -> par semaine (lundi) */
const pvgWeek=()=>{const d=new Date(today()+'T12:00:00'),w=(d.getDay()+6)%7;return addD(today(),-w)};
function pvgPatchNew(kind){const G=pvgD(),P=G.pt=G.pt||{};if(kind!=='lol'||!(G.fav.lol||[]).length||!G.lol||!G.lol.v)return false;const cur=pvgPatchV(G.lol.v);return !!P.lol&&P.lol!==cur}
function pvgPatch(bd,g,re){const G=pvgD(),P=G.pt=G.pt||{},fav=pvgFavN(g.kind),wr=g.kind==='wr';
 const card=el('div','pvcard pvgpt');bd.appendChild(card);
 if(!fav.length){card.append(el('div','pvl','🩹 PATCH'),el('div','pvmeta','حط ⭐ على الـ champions ديالك (حل champion وضغط ☆) و Alfred يقولك فكل patch واش تزادو (buff) ولا تنقصو (nerf).'));return}
 const cur=wr?'':pvgPatchV(G.lol&&G.lol.v),isNew=!wr&&cur&&P.lol&&P.lol!==cur,open=PV.gv.pt||isNew;
 const hd=el('div','pvcrh');hd.append(el('b',null,isNew?'🆕 Patch '+gwNom(cur)+' خرج!':'🩹 Patch'+(cur?' '+gwNom(cur):' جديد')),el('span','pvmeta','⭐ '+fav.slice(0,6).join('، ')+(fav.length>6?'…':'')));card.appendChild(hd);
 if(!wr&&cur&&!P.lol){P.lol=cur;pvSv()}
 if(!wr&&!cur)pvgLol().then(L=>{if(L&&L.v&&card.isConnected&&PV.gv&&PV.gv.k===g.k&&!PV.gv.ch)re()});
 if(!open){const b=el('button','pvb g','🔎 واش ⭐ ديالي تزادو ولا تنقصو؟');b.onclick=()=>{PV.gv.pt=1;re()};card.appendChild(b);return}
 if(!wr&&cur){P.lol=cur;pvSv()}
 const key=g.kind+'|patch|'+(cur||pvgWeek())+'|'+fav.map(pvgCk).sort().join(',');
 pvgBlock(bd,key,'🩹 '+(cur?'Patch '+gwNom(cur):'آخر patch ديال Wild Rift')+' · الـ champions ⭐ ديالك',
  'قلب على patch notes الرسمية ديال '+(cur?'patch '+gwNom(cur)+' ديال League of Legends PC':'آخر patch ديال League of Legends: Wild Rift (قول الرقم ديالو والتاريخ)')+'.\nالـ champions ديالي: '+fav.join(', ')+'.\n'+
  '## الملخص: سطر لكل champion ديالي بهاد الشكل: 🟢 buff / 🔴 nerf / 🟡 تعديل / ⚪ ماتبدل والو — وكلمة على الأثر (واش مزال قوي).\n'+
  '## التفاصيل: غير للـ champions اللي تبدلو، شنو تبدل بالضبط (الأرقام قبل ← بعد بحال فـ patch notes).\n'+
  '## Items و runes اللي تبدلو وكيأثرو على هاد champions (إلا كاينين).\nإلا شي champion ماتذكرش فـ patch notes، قول ⚪ ماتبدل والو. ماتخترعش تغييرات.',re,{kind:g.kind,n:g.n,ch:fav})}

/* ---------- 2. où j'en suis : conseils pour la partie actuelle, sans spoilers ---------- */
/* jeu avec guide (js/51) : seulement pour un endroit précis ; sinon c’est ici qu’il dit son étape */
function pvgProg(bd,g,re){const D=dlDe(g),inf=pvgInf(g),card=el('div','pvcard pvgpr');card.appendChild(el('div','pvl',D?'🎯 حابس فشي بلاصة بالضبط؟ كتبها':'📍 نصائح على حسب المرحلة: فين وصلتي؟'));
 const f=el('div','pvoin'),i=el('input'),go=el('button','pvb','✓');i.dir='auto';i.value=g.pr||'';i.placeholder=inf?'مثلا: level 20، Division 5، مازال جديد…':D?'مثلا: سمية المهمة ولا الـ boss':'مثلا: Act 2، مور boss الأول…';f.append(i,go);card.appendChild(f);
 if(g.pr&&!inf)card.appendChild(el('div','pvmeta','🛡 النصائح غير على هاد الجزء، بلا ما نحرق ليك القصة · '+String(g.prd||'').split('-').reverse().join('/')));
 bd.appendChild(card);
 const sv=()=>{const t=i.value.trim();if(t===(g.pr||''))return;if(t){g.pr=t;g.prd=today()}else{delete g.pr;delete g.prd}pvSv();re()};go.onclick=sv;i.onkeydown=e=>{if(e.key==='Enter')sv()};
 if(!g.pr)return;
 if(inf){pvgBlock(bd,g.k+'|prog3|'+pvgKey(g.pr),'📍 '+g.pr,'اللعبة: '+pvgLbl(g)+'.\n'+pvgNat(g)+'أنا واصل لـ: «'+g.pr+'».\nعطيني نصائح لهاد المرحلة بالضبط، ماشي نصائح عامة.\n## دابا: شنو ندير بالأولوية فهاد المرحلة، بالترتيب.\n## كيفاش نلعب: شنو خاصني نتقن باش ندوز للمرحلة الجاية.\n## الأخطاء: شنو كيحبس اللاعبين هنا.\n## اللي جاي: شنو نوجد من دابا.',re,{kind:'',n:g.n,rec:'year'});return}
 pvgBlock(bd,g.k+'|prog2|'+pvgKey(g.pr),'📍 '+g.pr,
  'اللعبة: '+pvgLbl(g)+'.\nأنا وصلت لـ: «'+g.pr+'».\nعطيني نصائح لهاد الجزء بالضبط. قاعدة مهمة بزاف: بلا spoilers. ماتقولش شنو غادي يوقع فالقصة من بعد، وماتذكرش شخصيات ولا أحداث ولا boss ولا بلايص اللي مازال ماوصلتلهمش، ولا شكون غادي يموت ولا يخون. هضر غير على gameplay.\n'+
  '## دابا: كيفاش ندوز هاد البلاصة بالضبط، خطوة بخطوة. إلا كانت قتالة مع boss: كل phase بوحدها، سميات الـ attacks ديالو، باش نرد على كل وحدة (gadget، skill، الزر)، ومتى نضرب.\n## طور دابا: غير skills، gadgets، upgrades اللي كيعاونو فهاد البلاصة، وعلاش.\n## ماتفوتش: side quests و collectibles اللي كيتفاتو (missable) من هنا.\n## اللي جاي: نصيحة gameplay للمرحلة الجاية بلا ما تقول شنو فيها.\nأول عنوان هو المهم: 6 حتى لـ 10 نقط. العنوان اللي ما عندو معنى هنا (مثلا أنا فآخر قتالة) ما تكتبوش كاع. قلب على walkthrough ديال هاد القتالة ولا المهمة بالسمية ديالها.\nإلا ما فهمتيش فين وصل بالضبط، قول ليا شنو تكتب باش تفهم.',re,{kind:'',n:g.n})}

/* ---------- 4. jeux à venir + combien de temps pour les finir ---------- */
const pvgH=h=>!h?'':(h<10?Math.round(h*2)/2:Math.round(h))+' ساعة';
function pvgHlTxt(g){const h=g.hl;if(!h)return '';if(!h.main)return h.d?'⏱ ماعرفتش شحال':'';return '⏱ القصة: '+pvgH(h.main)+(h.all?' · كلشي: '+pvgH(h.all):'')}
const pvgHlSort=L=>L.slice().sort((a,b)=>((a.hl&&a.hl.main)||1e4)-((b.hl&&b.hl.main)||1e4));
const pvgHlSum=L=>{const s=L.reduce((t,g)=>t+((g.hl&&g.hl.main)||0),0);return s?' · ⏱ ~'+Math.round(s)+' ساعة':''};
/* durée : l'IA cherche sur HowLongToBeat et répond en JSON ; gardée 60 jours */
async function pvgHl(g){if(pvgInf(g))return null;if(g.hl&&g.hl.d>=addD(today(),-60))return g.hl;if(!navigator.onLine)return g.hl||null;
 const W=PV.ghl=PV.ghl||{};if(W[g.k])return W[g.k];
 W[g.k]=(async()=>{try{const x=await gwCherche('Tu cherches la durée d’un jeu vidéo sur HowLongToBeat (howlongtobeat.com). Réponds UNIQUEMENT par une ligne JSON, sans texte autour.',
   'Jeu : «'+g.n+'». Donne les heures HowLongToBeat : {"n":"nom exact du jeu","main":heures Main Story,"extra":heures Main + Extras,"all":heures Completionist}. Nombres seulement (ex. 24.5). Si tu ne trouves pas le jeu : {"main":0}.',{court:1});
   const m=String(x.t||'').match(/\{[\s\S]*\}/);let j={};try{j=JSON.parse(m?m[0]:'{}')}catch(_){}const n=v=>{v=parseFloat(v);return v>0&&v<2000?v:0};
   const g2=pvgGame(g.k)||g;g2.hl={main:n(j.main),extra:n(j.extra),all:n(j.all),n:typeof j.n==='string'?j.n.slice(0,80):'',d:today(),web:!!x.web};pvSv();return g2.hl}catch(e){return null}finally{delete W[g.k]}})();
 return W[g.k]}
function pvgHlCard(bd,g){if(g.kind)return;const st=pvgSt(g);if(st!=='next'&&st!=='cur'||st==='cur'&&g.hl&&!g.hl.main)return;const c=el('div','pvcard pvghl');const t=el('div',null,pvgHlTxt(g)||'⏱ كنقلب شحال كتاخد باش تختم…');c.appendChild(t);
 const note=el('div','pvmeta',g.hl&&g.hl.main?'HowLongToBeat'+(g.hl.extra?' · القصة + extras: '+pvgH(g.hl.extra):'')+(g.hl.web?'':' · (؟) ماشي من الأنترنت'):'');c.appendChild(note);bd.appendChild(c);
 if(!g.hl||g.hl.d<addD(today(),-60))pvgHl(g).then(h=>{if(!c.isConnected)return;t.textContent=h?pvgHlTxt(g)||'⏱ ماعرفتش شحال':'⏱ ماقدرتش نعرف دابا';if(h&&h.main)note.textContent='HowLongToBeat'+(h.extra?' · القصة + extras: '+pvgH(h.extra):'')})}
/* liste : durée sous chaque jeu à venir / en cours ; recherche des durées manquantes (3 à la fois) */
function pvgListX(b,g,sk){if(pvgInf(g)||(sk!=='next'&&sk!=='cur'))return;const t=g.hl&&g.hl.main?pvgHlTxt(g):'',m=b.querySelector('.pvmeta');if(t&&m)m.textContent=t+(sk==='next'?'':' · '+m.textContent);
 if(!g.hl&&pvgVis(g)&&navigator.onLine){const Q=PV.ghq=PV.ghq||new Set();if(Q.size<3&&!Q.has(g.k)){Q.add(g.k);/* une à la fois : ne pas prendre le quota de la page ouverte */(PV.ghf=(PV.ghf||Promise.resolve()).then(()=>PV.d&&pvgHl(g))).then(h=>{if(h&&h.main&&PV.tab==='g'&&!PV.gv&&document.querySelector('#pv .pvgl'))PV.rr()})}}}
/* bouton « plus tard » à côté de ＋ dans la carte d'ajout */
function pvgNextAdd(f,i,re){const b=el('button','pvb g','⏭');b.title='نلعبها من بعد';b.setAttribute('aria-label','زيدها للألعاب الجاية');
 b.onclick=()=>{const g=pvgAdd(i.value);if(!g)return;if(!g.kind){g.st='next';pvSv()}toast('⏭ '+g.n+' تزادت للألعاب الجاية');i.value='';re()};f.appendChild(b)}

/* crochet de la page d'un jeu */
function pvgPlus(bd,g,re){if(g.kind){pvgPatch(bd,g,re);pvgCounter(bd,g,re);return}
 /* foot, MOBA… : pas de durée ; leur étape est dans le guide, sinon il l’écrit */if(pvgInf(g)){if(!dlDe(g))pvgProg(bd,g,re);return}if(pvgSt(g)==='cur')pvgProg(bd,g,re);pvgHlCard(bd,g)}
/* liste : badge quand un nouveau patch touche mes ⭐ */
pvgListX=(function(old){return function(b,g,sk){old(b,g,sk);if(g.kind==='lol'&&pvgPatchNew('lol'))b.appendChild(el('span','pvgpb','🩹 patch جديد'))}})(pvgListX);
