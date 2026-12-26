/* Albion Online : chaque arme, armure et cape avec ses sorts (Q, W, E, passifs), et ce que portent les gagnants des combats.
   albion/objets.json et albion/sorts.json : fichiers du jeu, texte arabe officiel (tools/albion-data.py). albion/builds.json : flux officiel des combats, serveur Europe, sans aucun nom (tools/albion-builds.cjs).
   Le flux ne dit pas quels sorts sont choisis, ni si c’est du tracking ou des Mists : ces builds-là viennent d’une recherche web, à la demande, un seul bouton à la fois.
   Images : petites copies du service officiel dans albion/images-*.json (tools/albion-images.py), car il ne répond pas sur tous les téléphones ; il ne sert que pour une image manquante. Fichiers refaits : changer AO_PK. */
const AO_PK='20261226-12451',AO_PI='48e060c4',AO={},AO_IMG='https://render.albiononline.com/v1/';
const aoEst=g=>!!g&&/\balbion\b/.test(g.k);
const aoLit=n=>AO[n]=AO[n]||(async()=>{const u='albion/'+n+'.json',k=u+'?v='+(/^images/.test(n)?AO_PI:AO_PK);let c=null,r=null;try{c=await caches.open('img-alfred');r=await c.match(k)}catch(_){}
 if(!r){r=await fetch(u);if(!r.ok)throw {status:r.status};if(c)try{await c.delete(u,{ignoreSearch:true});await c.put(k,r.clone())}catch(_){}}return r.json()})().catch(e=>{delete AO[n];throw e});
/* familles : [icône, titre, {catégorie : nom}] */
const AO_F={
 arme:['⚔️','السلاح',{bow:'Bow',crossbow:'Crossbow',cursestaff:'Cursed Staff',firestaff:'Fire Staff',froststaff:'Frost Staff',arcanestaff:'Arcane Staff',holystaff:'Holy Staff',naturestaff:'Nature Staff',dagger:'Dagger',spear:'Spear',axe:'Axe',sword:'Sword',quarterstaff:'Quarterstaff',hammer:'Hammer',mace:'Mace',knuckles:'War Gloves',shapeshifterstaff:'Shapeshifter'}],
 tete:['👤','Head',{cloth_helmet:'Cloth',leather_helmet:'Leather',plate_helmet:'Plate'}],
 corps:['🛡','Armor',{cloth_armor:'Cloth',leather_armor:'Leather',plate_armor:'Plate'}],
 pieds:['👕','Shoes',{cloth_shoes:'Cloth',leather_shoes:'Leather',plate_shoes:'Plate'}],
 main2:['📖','Off-hand',{offhand:'Off-hand'}],cape:['🧙','Capes',{cape:'Capes'}]};
/* activités : [icône, nom, demande] ; celles du jeu entier (aoT) et celles d’une arme */
const AO_A=[
 ['🎯','Tracking','Tracking (الصيادة ديال الوحوش بـ Tracking toolkit): كيفاش ندير build ديالها، solo وفي group، وشنو نتبع على حسب tier'],
 ['⚔️','PvP solo','solo PvP فـ open world (black zone)، 1 ضد 1'],
 ['🌙','Mists','The Mists، solo و duo'],
 ['🔥','Corrupted Dungeon','Corrupted Dungeons (1 ضد 1)'],
 ['🔪','Gank','ganking و small scale، ومعاهم كيفاش نهرب'],
 ['👥','ZvZ','ZvZ والقتالات الكبار، والدور ديالها فيهم'],
 ['🏠','PvE','PvE: dungeons و fame farming، solo وفي group']];
/* en groupe, un build pour chaque rôle, pas seulement le premier que la recherche trouve (demande d’Othman) ; en solo, plusieurs façons de jouer */
const AO_R=['Tank','Healer','DPS قريب (melee)','DPS بعيد (ranged)','Support'],AO_SOLO=['PvP solo','Corrupted Dungeon'],AO_RS=['DPS قريب (melee)','DPS بعيد (ranged)','Bruiser (كيضرب وكيصبر)'];
const aoRoles=l=>{const solo=AO_SOLO.includes(l),R=solo?AO_RS:AO_R;return 'بغيت build كامل لكل '+(solo?'طريقة ديال اللعب':'role')+'، بلا ما تنسى حتى واحد: '+R.join('، ')+(l==='ZvZ'?'':solo?'':'، ومعاهم build واحد Solo إلا كان كيصلح')+'. ماتوقفش عند واحد، وكل واحد بسلاح مختلف.\nلكل واحد عنوان ## بالسمية ديالو، ومن بعد غير هاد 4 سطور قصار:\n- **السلاح**: السمية، Q، W، E، passive (وoff-hand إلا كان السلاح بيد وحدة)\n- **اللبسة**: head، armor، shoes، وسكيل واحد لكل وحدة\n- **الباقي**: cape، potion، food\n- **كيفاش تلعب**: جملة وحدة\nإلا ما لقيتيش build مؤكد لشي واحد، خلي العنوان ديالو وقول «ما لقيتش مصدر جديد»، وماتخترعش.'};
const AO_T=()=>[PVG_DEB,...AO_A.map(([i,l,q])=>[i,l,'أحسن builds ديال دابا لـ '+q+'. '+aoRoles(l),'roles']),['💰','Silver','أحسن الطرق دابا باش نربح silver، على حسب الـ level ديالي وبلا خطر كبير، وشنو نتفادى.'],['📦','Gathering','كيفاش ندير gathering: الـ build، البلايص، وكيفاش ما نموتش فالطريق.']];
/* l’image arrive après la page : la liste s’affiche tout de suite ; genre : 'item' ou 'spell' */
const aoPix=g=>aoLit(g==='item'?'images-objets':'images-sorts').catch(()=>({})),aoUrl=(P,g,i)=>P[i]?'data:image/webp;base64,'+P[i]:AO_IMG+g+'/'+encodeURIComponent(i)+'.png?size=96';
const aoImg=(n,g,i,cl)=>{if(!i)return jlImg({n},cl);const im=jlImg({n,u:'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7'},cl);aoPix(g).then(P=>{im.src=aoUrl(P,g,i)});return im};
const aoSrc=d=>bqSource('المصدر: ملفات اللعبة، تحديث '+jlJour(d)+'. أرقام الـ damage هي الأساس: كيطلعو مع Item Power ديالك');
/* noms -> images, dans les réponses de l’IA sur Albion ; prêt quand les fichiers sont lus */
let AO_IM=null;const aoIm=n=>/albion/i.test(n||'')&&AO_IM||null;
const aoNoms=()=>Promise.all([aoLit('objets'),aoLit('sorts'),aoPix('item'),aoPix('spell')]).then(([D,S,I,J])=>{if(AO_IM)return;const m={};Object.entries(S).forEach(([k,s])=>{m[s.n]=aoUrl(J,'spell',k)});Object.values(D.o).forEach(o=>{m[o.n]=aoUrl(I,'item',o.t)});AO_IM=m}).catch(()=>{});
/* page du jeu */
jlBloc=(old=>(bd,g,re)=>{if(!aoEst(g))return old(bd,g,re);const z=el('div','jlb');bd.appendChild(z);z.append(el('label','pvl','⚔️ السلاح والعتاد: السكيلات والـ builds'));const w=el('div','jlgr');z.appendChild(w);
 aoNoms();aoLit('objets').then(D=>{if(!w.isConnected)return;Object.entries(AO_F).forEach(([k,[i,l,C]])=>{const nb=Object.values(D.o).filter(o=>C[o.c]).length,b=el('button','pvcard'),n=el('bdi',null,l);b.type='button';b.append(el('span','bqbi',i),el('b'),el('span','pvmeta',nb+''));b.children[1].appendChild(n);b.onclick=()=>{PV.gv={k:g.k,bq:'ao:'+k};re()};w.appendChild(b)})}).catch(()=>{if(w.isConnected)w.replaceWith(el('div','pvcard pvmeta','ماقدرتش نجيب المعطيات دابا. عاود من بعد.'))})})(jlBloc);
jlPage=(old=>(bd,g,re)=>{const b=String(PV.gv.bq);if(!aoEst(g)||!b.startsWith('ao:'))return old(bd,g,re);const [,f,u]=b.split(':');return u?aoObjet(bd,g,re,f,u):aoListe(bd,g,re,f)})(jlPage);
function aoTete(bd,re,l,vers,titre){const top=el('div','pvgtop'),bk=el('button','pvi','‹ '+l);bk.type='button';bk.onclick=()=>{PV.gv=vers;re()};top.appendChild(bk);const h=el('h2','pvgh');h.append(titre[0]+' ',el('bdi',null,titre[1]));bd.append(top,h)}
function aoRate(box,va){box.innerHTML='';box.appendChild(el('div','pvmeta','ماقدرتش نجيب المعطيات دابا.'));const b=el('button','pvb g','🔄 عاود');b.type='button';b.onclick=va;box.appendChild(b)}
function aoListe(bd,g,re,f){const F=AO_F[f]||AO_F.arme;aoTete(bd,re,g.n,{k:g.k},[F[0],F[1]]);
 const c=el('div','pvcard'),s=el('input'),sc=el('div','pvch jlsc'),box=el('div','bqbx');s.placeholder='🔎 قلب بالسمية';s.setAttribute('aria-label','قلب بالسمية');c.append(s,sc,box);bd.appendChild(c);let D=null,cat=(PV.aoc||{})[f]||'';
 const dr=()=>{box.innerHTML='';const q=pvgCk(s.value);let n=0;Object.entries(F[2]).forEach(([k,l])=>{if(cat&&!q&&k!==cat)return;const L=Object.entries(D.o).filter(([,o])=>o.c===k&&(!q||pvgCk(o.n).includes(q)||(o.a||'').includes(s.value.trim())));if(!L.length)return;n+=L.length;const t=el('div','pvl bqg',l+' · '+L.length);t.dir='ltr';box.appendChild(t);const w=el('div','bqgr jlg');
   L.forEach(([u,o])=>{const b=el('button','bqi jli aoi');b.type='button';b.append(aoImg(o.n,'item',o.t),el('span',null,o.n));b.onclick=()=>{PV.gv={k:g.k,bq:'ao:'+f+':'+u};re()};w.appendChild(b)});box.appendChild(w)});
  if(!n)box.appendChild(el('div','pvmeta','ما لقيت والو بهاد السمية.'))};s.oninput=()=>{if(D)dr()};
 const va=()=>{box.innerHTML='';box.appendChild(el('div','pvmeta pvow','كنجيب اللائحة…'));aoLit('objets').then(x=>{if(!box.isConnected)return;D=x;if(Object.keys(F[2]).length>1)pvChips(sc,['الكل',...Object.values(F[2])],F[2][cat]||'الكل',l=>{cat=Object.keys(F[2]).find(k=>F[2][k]===l)||'';(PV.aoc=PV.aoc||{})[f]=cat;dr()});dr()}).catch(()=>{if(box.isConnected)aoRate(box,va)})};va()}
/* une pièce : sorts, tenues des gagnants, puis builds par activité */
function aoObjet(bd,g,re,f,u){const F=AO_F[f]||AO_F.arme;const z=el('div');bd.appendChild(z);const va=()=>{z.innerHTML='';z.appendChild(el('div','pvcard pvmeta pvow','كنجيب المعطيات…'));
 aoNoms();Promise.all([aoLit('objets'),aoLit('sorts')]).then(([D,S])=>{if(!z.isConnected||!PV.d)return;z.innerHTML='';const o=D.o[u];if(!o){PV.gv={k:g.k};re();return}
  aoTete(z,re,F[1],{k:g.k,bq:'ao:'+f},[F[0],o.n]);const c=el('div','pvcard aot'),h=el('div','bqfh'),t=el('div');h.dir='ltr';t.append(el('b',null,o.n));if(o.a){const a=el('div','pvmeta',o.a);a.dir='rtl';t.appendChild(a)}t.appendChild(el('div','pvmeta',(F[2][o.c]||'')+(f==='arme'?' · '+(o[2]?'Two-handed':'One-handed'):'')));h.append(aoImg(o.n,'item',o.t),t);c.appendChild(h);z.appendChild(c);
  if(o.s)aoSorts(z,o,S,D.d,f);if(f==='arme'){aoPorte(z,g,re,u,D);aoActs(z,g,o,S)}}).catch(()=>{if(z.isConnected)aoRate(z,va)})};va()}
const AO_L={Q:'Q',W:'W',E:'E',P:'Passive'};
function aoSorts(z,o,S,d,f){const c=el('div','pvcard aos');c.appendChild(el('div','pvl','✨ السكيلات: ورك على وحدة باش تشوف شنو كدير'));z.appendChild(c);const det=el('div','bqkd');let cur='',en=false;const T=[];
 const dr=()=>{T.forEach(([k,b])=>{b.classList.toggle('on',k===cur);b.setAttribute('aria-pressed',k===cur)});const s=S[cur],l=Object.keys(AO_L).find(k=>(o.s[k]||[]).includes(cur));det.innerHTML='';const h=el('div','bqkn');h.dir='ltr';h.append(aoImg(s.n,'spell',cur,'aok'),el('b',null,s.n),el('span','bqkl',f==='arme'||l==='P'?AO_L[l]:'Active'));det.appendChild(h);if(s.a&&!en){const a=el('div','pvmeta',s.a);a.dir='rtl';det.appendChild(a)}
  const M=[s.c&&'⏱ '+s.c+'s',s.e&&'⚡ '+s.e+' energy',s.r&&'🎯 '+s.r+'m'].filter(Boolean);if(M.length){const m=el('div','pvmeta',M.join(' · '));m.dir='ltr';det.appendChild(m)}
  const t=en?s.d:s.t||s.d;(t||'هاد السكيل ما عندوش شرح فملفات اللعبة.').split('\n').forEach(x=>{if(!x.trim())return;const p=el('p','bqp');pvoDir(p,x);pvoBidi(p,x);det.appendChild(p)});if(t&&t.includes('…'))det.appendChild(el('div','pvmeta','« … » : رقم ما قدرتش نقراه من الملفات.'));
  if(s.t&&s.d){const b=el('button','pvi',en?'🌐 بالعربية':'🌐 English');b.type='button';b.onclick=()=>{en=!en;dr()};det.appendChild(b)}};
 Object.keys(AO_L).forEach(k=>{const L=(o.s[k]||[]).filter(x=>S[x]);if(!L.length)return;const r=el('div','aor'),w=el('div','aow');r.append(el('span','aol',f==='arme'||k==='P'?AO_L[k]:'Active'),w);L.forEach(x=>{const b=el('button','bqs');b.type='button';b.setAttribute('aria-label',S[x].n);b.append(aoImg(S[x].n,'spell',x));b.onclick=()=>{cur=x;dr()};T.push([x,b]);w.appendChild(b)});c.appendChild(r)});
 if(!T.length){c.remove();return}c.append(det,aoSrc(d));cur=((o.s.E||[]).filter(x=>S[x])[0])||T[0][0];dr()}
/* tenues des gagnants */
const AO_G=[['s','👤 بوحدو'],['p','👥 2-5 لاعبين'],['g','⚔️ group كبير']],AO_S=['Off-hand','Head','Armor','Shoes','Cape','Potion','Food'],AO_SF=['main2','tete','corps','pieds','cape'];
function aoPorte(z,g,re,u,D){const c=el('div','pvcard aop');c.appendChild(el('div','pvl','🏆 شنو لابسين اللي ربحو القتالات بهاد السلاح'));z.appendChild(c);const box=el('div');c.appendChild(box);
 aoLit('builds').then(B=>{if(!box.isConnected)return;/* « دابا » seulement si c’est vrai */if(B.d1<addD(today(),-21)){box.appendChild(el('div','pvmeta','المعطيات ديال القتالات قدامت (آخر وحدة '+jlJour(B.d1)+')، ما نعرضهمش حتى يتجددو.'));return}
  const W=B.w[u]||{},G=AO_G.filter(([k])=>W[k]);if(!G.length){box.appendChild(el('div','pvmeta','ما كاينش بزاف ديال القتالات بهاد السلاح دابا، ما نقدرش نقول شنو الأحسن.'));return}
  const w=el('div');const piece=(i,id,pc)=>{const o=D.o[id],n=o?o.n:id.replace(/_/g,' ').toLowerCase(),b=el(o&&AO_SF[i]?'button':'div','bqi aox');if(o&&AO_SF[i]){b.type='button';b.onclick=()=>{PV.gv={k:g.k,bq:'ao:'+AO_SF[i]+':'+id};re()}}b.append(o?aoImg(n,'item',o.t):aoImg(n),el('span',null,n),el('i',null,pc?pc+'%':AO_S[i]));return b};
  const dr=k=>{w.innerHTML='';const x=W[k];w.appendChild(bqSource(x.n+' ربحة بهاد السلاح'));x.B.forEach(([n,P],i)=>{const t=el('div','pvl aon','Build '+(i+1)+' · '+n+'×');t.dir='ltr';const r=el('div','aob');P.forEach((id,j)=>{if(id)r.appendChild(piece(j,id))});w.append(t,r)});
   const t=el('div','pvl','📊 أكثر حاجة ملبوسة فكل بلاصة');w.appendChild(t);x.T.forEach((L,i)=>{if(!L.length)return;const l=el('div','aor'),q=el('div','aob');l.append(el('span','aol',AO_S[i]),q);L.forEach(([id,pc])=>q.appendChild(piece(i,id,pc)));w.appendChild(l)})};
  if(G.length>1)pvChips(box,G.map(x=>x[1]),G[0][1],l=>dr(G.find(x=>x[1]===l)[0]));else box.appendChild(el('div','pvmeta',G[0][1]));box.appendChild(w);dr(G[0][0]);
  c.appendChild(bqSource('المصدر: القتالات الرسمية ديال Albion، سيرفر Europe، من '+jlJour(B.d0)+' حتى '+jlJour(B.d1)+'. اللعبة ما كتعطيش أشمن سكيلات اختارو'))}).catch(()=>{if(box.isConnected)box.appendChild(el('div','pvmeta','ماقدرتش نجيب القتالات دابا.'))})}
/* builds par activité : une recherche par bouton, avec les vrais sorts de l’arme */
function aoActs(z,g,o,S){const c=el('div'),r=el('div','pvch');z.appendChild(c);c.append(el('div','pvl','🛠 Build على حسب شنو باغي دير'),r);const box=el('div');c.appendChild(box);let on='';const so=Object.keys(AO_L).map(k=>AO_L[k]+': '+(o.s[k]||[]).filter(x=>S[x]).map(x=>S[x].n).join(' / ')).join('؛ ');
 AO_A.forEach(([i,l,q])=>{const b=el('button',null,i+' '+l);b.type='button';b.onclick=()=>{if(on===l)return;on=l;[...r.children].forEach(x=>x.classList.toggle('on',x===b));box.innerHTML='';
  pvgBlock(box,'ao|'+pvgCk(o.n)+'|'+l,i+' '+o.n+' · '+l,'اللعبة: Albion Online. السلاح: '+o.n+'. بغيت build ديال '+q+'.\nالسكيلات اللي كاينين بصح فهاد السلاح، ختار غير منهم: '+so+'.\nعطيني: السكيلات (Q، W، E، passive) وعلاش، head، armor، shoes'+(o[2]?'':'، off-hand')+'، cape، potion، food، وكيفاش نلعب بيه بـ 3 نقط. إلا كان هاد السلاح ما كيصلحش لهاد الحاجة، قولها فالأول وعطيني أحسن بديل.',null,{n:'Albion Online',rec:'year'})};r.appendChild(b)})}
