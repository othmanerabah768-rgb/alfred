/* League of Legends et Wild Rift : boutique (objets), runes, et sorts de chaque champion, avec leurs images.
   PC : Data Dragon de Riot à la version du jour (arabe et anglais) ; la copie lol/boutique-pc.json et lol/c/*.json sert quand elle a cette version, ou sans réseau.
   Wild Rift : pas de source officielle ouverte ; textes du wiki LoL gardés dans l’application (il refuse les navigateurs), avec la date de la source toujours écrite.
   Rien ne vient de l’IA, sauf la traduction en darija demandée par un bouton. Fichiers refaits par tools/boutique-lol.py ; changer alors BQ_PK. */
const BQ_PK='16.24.1-20261213',BQ={},BQ_K={};
/* fichier gardé dans l’application, lu une fois puis conservé sur le téléphone */
const bqLit=async n=>{const u='lol/'+n+'.json',k=u+'?v='+BQ_PK;let c=null,r=null;try{c=await caches.open('img-alfred');r=await c.match(k)}catch(_){}
if(!r){r=await fetch(u);if(!r.ok)throw {status:r.status};if(c)try{await c.delete(u,{ignoreSearch:true});await c.put(k,r.clone())}catch(_){}}return r.json()};
/* une seule demande à la fois ; un échec n’est pas retenu */
const bqUne=(k,f)=>BQ[k]=BQ[k]||f().catch(e=>{delete BQ[k];throw e});
/* textes de Riot : balises -> lignes simples */
const bqTxt=h=>{const t=el('textarea');t.innerHTML=String(h||'').replace(/<br\s*\/?>|<hr>|<\/li>/gi,'\n').replace(/<li>/gi,'• ').replace(/<[^>]*>/g,'');return t.value.split('\n').map(x=>x.replace(/\s+/g,' ').trim()).filter(Boolean).join('\n')};
/* description d’un objet : statistiques et noms d’effets en anglais (comme dans le jeu), explication en arabe */
function bqDesc(en,ar){const st=(String(en).match(/<stats>([\s\S]*?)<\/stats>/)||[])[1]||'',corps=h=>String(h||'').replace(/<stats>[\s\S]*?<\/stats>/,'').replace(/<\/?mainText>/g,''),
cut=h=>{const T=corps(h).split(/(?:^|<br>)\s*<(passive|active)>([\s\S]*?)<\/\1>\s*(?=<br>)/),L=[];if(bqTxt(T[0]))L.push({k:'',n:'',t:bqTxt(T[0])});for(let i=1;i<T.length;i+=3)L.push({k:T[i][0],n:bqTxt(T[i+1]),t:bqTxt(T[i+2])});return L},E=cut(en),A=cut(ar);
return {s:bqTxt(st).split('\n').filter(Boolean),e:(A.length?A:E).map((x,i)=>A.length===E.length?Object.assign({},x,{n:E[i].n}):x)}}
/* Data Dragon -> liste ; ids à plus de 4 chiffres : copies d’autres modes */
function bqPc(R){const P={},vu={};Object.keys(R.ien).sort((a,b)=>a-b).forEach(id=>{const x=R.ien[id],n=bqTxt(x.name);if(!n||vu[n]||x.inStore===false&&!x.requiredChampion)return;vu[n]=id;P[id]=x});
const items=Object.entries(P).map(([id,x])=>{const T=x.tags||[],a=R.iar[id]||x,g=x.gold.total,fin=!(x.into||[]).some(i=>P[i]),de=T.includes('Boots')?'b':T.includes('Consumable')||T.includes('Trinket')||T.includes('GoldPer')||T.includes('Jungle')||fin&&g<=500?'d':fin?'c':'p';
return Object.assign({id,n:bqTxt(x.name),g,de,f:(x.from||[]).filter(i=>R.ien[i]).map(i=>bqTxt(R.ien[i].name)),u:R.v&&PVO_DD+'/cdn/'+R.v+'/img/item/'+id+'.png',
m:[T.includes('Damage')&&'ad',T.includes('SpellDamage')&&'ap',T.includes('CriticalStrike')&&'cr',T.includes('AttackSpeed')&&'as',(T.includes('Armor')||T.includes('SpellBlock')||T.includes('MagicResist'))&&'tk',/heal|shield|allies/i.test(x.description)&&(T.includes('ManaRegen')||T.includes('Aura'))&&'sp'].filter(Boolean)},bqDesc(x.description,a.description))});
const runes=[];R.ren.forEach((t,i)=>t.slots.forEach((s,j)=>s.runes.forEach((r,k)=>{const a=(((R.rar[i]||{}).slots||[])[j]||{runes:[]}).runes[k];runes.push({n:r.name,p:t.name,r:j?'':'Keystone',t:bqTxt(String((a&&a.id===r.id?a:r).longDesc).replace(/<i>[\s\S]*?<\/i>/g,'')),u:PVO_DD+'/cdn/img/'+r.icon})})));
return {kind:'lol',v:R.v,items,runes}}
const bqWr=R=>({kind:'wr',d:R.d,items:R.items.map(x=>Object.assign({},x,{de:x.y.includes('Boots')?'b':!x.g||x.y.includes('Trinket')||x.g<=500&&x.m.includes('support')&&!x.f.length?'d':x.t>=3?'c':'p',
m:[x.s.some(s=>/ AD$/.test(s))&&'ad',x.s.some(s=>/ AP$/.test(s))&&'ap',x.s.some(s=>/Critical/.test(s))&&'cr',x.s.some(s=>/Attack Speed/.test(s))&&'as',x.m.includes('defense')&&'tk',x.m.includes('support')&&'sp'].filter(Boolean)})),runes:R.runes.map(r=>Object.assign({},r,{r:r.r===r.p?'':r.r}))});
/* PV.lolv : dernière version vue, même si la suite du chargement a échoué. Boutique d’un jeu. PC : si Riot a une version plus récente que la copie et qu’elle ne répond pas, erreur (jamais l’ancienne) */
const bqVer=async()=>{await gwCap(pvgLol(),5000);return PV.lolv||((PV.d&&pvgD().lol)||{}).v||''};
const bqDonnees=async kind=>{if(kind==='wr')return bqUne('wr',async()=>bqWr(await bqLit('boutique-wr')));const v=await bqVer();return bqUne('pc'+v,async()=>{let R=null;try{R=await bqLit('boutique-pc')}catch(_){}
if(R&&(!v||R.v===v))return bqPc(R);const J=f=>gwJ(PVO_DD+'/cdn/'+v+'/data/'+f+'.json',20000),[e,a,re,ra]=await Promise.all([J('en_US/item'),J('ar_AE/item'),J('en_US/runesReforged'),J('ar_AE/runesReforged')]),ien={};
Object.entries(e.data).forEach(([i,x])=>{if(x.maps['11']&&x.gold.purchasable)ien[i]=x});return bqPc({v,ien,iar:a.data,ren:re,rar:ra})})};
/* ligne de source : de droite à gauche, morceaux latins isolés */
const bqSource=t=>{const d=el('div','pvmeta pvgsrc');d.dir='rtl';pvoBidi(d,t);return d};
/* image : l’application d’abord, puis Riot, sinon l’initiale */
function bqImg(n,u,kind,b64){const im=el('img'),k=pvgCk(n),W=kind==='wr'?PVG_PKS['=wr']:null,P=PVG_PKS['=pc'],x=W&&W[k]||P&&P[k],T=[b64&&pvgSrc(b64),!b64&&x&&pvgSrc(x[1]),u].filter(Boolean);let i=0;im.alt='';im.loading='lazy';
const rien=()=>{const s=el('span','bqph',n.slice(0,1));s.setAttribute('aria-hidden','true');im.replaceWith(s)};im.onerror=()=>{if(++i<T.length)im.src=T[i];else rien()};if(T.length)im.src=T[0];else setTimeout(rien);return im}

/* ---------- sorts d’un champion ---------- */
const BQ_L=['P','Q','W','E','R'];
/* -> {src:'pc'|'wr', v, L:[{k,l,n,t,cd,im,u}]} ; Wild Rift sans fiche : sorts du PC, et c’est écrit */
const bqKit=(kind,n)=>{const c=kind+'|'+pvgCk(n);if(BQ_K[c])return Promise.resolve(BQ_K[c]);return bqUne('k'+c,async()=>{let F=null;try{F=await bqLit('c/'+pvgCk(n))}catch(_){}
if(kind==='wr'&&F&&F.wr)return BQ_K[c]={src:'wr',L:F.wr.map(x=>({k:x.k==='I'?'P':BQ_L[+x.k],l:x.k==='I'?'Passive':x.k==='4'?'Ultimate · R':x.k+' · '+BQ_L[+x.k],n:x.n,t:x.t.replace(/^(Innate|Active): /,''),im:x.im}))};
const v=await bqVer();let pc=F&&F.pc,sur=!v||pc&&F.v===v;if(!sur){const id=F&&F.id||((((PV.d&&pvgD().lol)||{}).ch||[]).find(x=>pvgCk(x[1])===pvgCk(n))||[])[0];if(id)try{pc=(await Promise.all(['en_US','ar_AE'].map(l=>gwJ(PVO_DD+'/cdn/'+v+'/data/'+l+'/champion/'+id+'.json',12000)))).map(j=>j.data[id]);sur=true}catch(_){}}
if(!pc)throw {status:0};const [e,a]=pc,I=F&&F.im||{},B=PVO_DD+'/cdn/'+(v||F.v)+'/img/',K={src:'pc',v:sur?v||F.v:'',L:[e.passive,...e.spells].map((x,i)=>{const y=i?a.spells[i-1]:a.passive,f=x.image.full,d=i&&sur&&String(x.cooldownBurn||'');return {k:BQ_L[i],l:i?BQ_L[i]:'Passive',n:x.name,t:bqTxt(y.description),cd:d&&d!=='0'?d:'',im:I[f],u:B+(i?'spell/':'passive/')+f}})};
if(sur)BQ_K[c]=K;else delete BQ['k'+c];return K})};
const bqSrc=s=>s.im?pvgSrc(s.im):s.u;
/* noms des sorts -> images, pour les réponses de l’IA (pvgIm) */
const bqNoms=K=>{const o={};if(K)K.L.forEach(s=>{if(s.n.length>2)o[s.n]=bqSrc(s)});return o};
/* « Q > E > W » : l’image du sort devant chaque lettre, seulement dans une suite */
function bqLettres(root,K){if(!K)return;const M={};K.L.forEach(s=>{M[s.k]=M[s.k]||s});root.querySelectorAll('.pvol').forEach(d=>{if(!/[>→]/.test(d.textContent))return;const w=document.createTreeWalker(d,NodeFilter.SHOW_TEXT),T=[];while(w.nextNode())T.push(w.currentNode);
T.forEach(n=>{const s=n.nodeValue,re=/(^|[\s>→+(])([QWER])(?=$|[\s>→+),.])/g;if(!re.test(s))return;const f=document.createDocumentFragment();let i=0;s.replace(re,(m,a,b,o)=>{const x=M[b];if(!x)return m;const p=o+a.length,g=el('img','pvoic');g.alt='';g.src=bqSrc(x);g.onerror=()=>g.remove();f.append(s.slice(i,p),g);i=p;return m});f.append(s.slice(i));n.replaceWith(f)})})}
function bqSorts(bd,kind,n){const c=el('div','pvcard bqk');c.appendChild(el('div','pvl','✨ Passive و السكيلات'));const at=el('div','pvmeta pvow','كنجيب السكيلات…');c.appendChild(at);bd.appendChild(c);
bqKit(kind,n).then(K=>{if(!c.isConnected)return;at.remove();const wr=kind==='wr',row=el('div','bqks'),det=el('div','bqkd');c.append(row,det);let cur=0;
const tr=wr&&K.src==='wr'?bqTrad(n,K):null,dr=()=>{[...row.children].forEach((b,i)=>{b.classList.toggle('on',i===cur);b.setAttribute('aria-pressed',i===cur)});const s=K.L[cur];det.innerHTML='';const h=el('div','bqkn');h.dir='ltr';h.append(el('b',null,s.n),el('span','bqkl',s.l));det.appendChild(h);
if(s.cd){const m=el('div','pvmeta','⏱ '+s.cd+'s');m.dir='ltr';det.appendChild(m)}const t=tr&&tr.t&&tr.t[cur]||s.t;t.split('\n').forEach(l=>{const p=el('p','bqp');pvoDir(p,l);pvoBidi(p,l);det.appendChild(p)})};
K.L.forEach((s,i)=>{const b=el('button','bqs');b.type='button';b.setAttribute('aria-label',s.n);b.append(bqImg(s.n,s.u,kind,s.im),el('i',null,s.k==='P'?'P':s.k==='R'?'R':wr?s.l[0]:s.k));b.onclick=()=>{cur=i;dr()};row.appendChild(b)});dr();
if(tr&&!tr.t){const b=el('button','pvb g','🗣 شرح ليا السكيلات بالدارجة');b.type='button';b.onclick=async()=>{b.disabled=true;b.textContent='⏳';try{await tr.go();b.remove();dr()}catch(e){b.disabled=false;b.textContent='🗣 شرح ليا السكيلات بالدارجة';info(pvoErr(e))}};c.appendChild(b)}
c.appendChild(bqSource(K.src==='wr'?'المصدر: LoL Wiki (CC BY-SA). بلا أرقام، حيت كيتبدلو مع كل patch':(wr?'⚠️ هاد champion مازال ما عندوش السكيلات ديال Wild Rift فالمصدر. هادو ديال LoL PC، يقدر يكون فيهم فرق. ':'')+'المصدر: Riot'+(K.v?'، Patch '+gwNom(K.v):'، ما قدرتش نتأكد من آخر patch')))}).catch(()=>{if(c.isConnected){at.className='pvmeta';at.textContent='ماقدرتش نجيب السكيلات دابا. عاود حل الصفحة ملي ترجع الأنترنت.'}})}
/* traduction en darija d’un texte vérifié : l’IA ne fait que traduire, et le résultat est gardé */
function bqTrad(n,K){const G=pvgD(),R=G.tr=G.tr||{},k=pvgCk(n),h=K.L.reduce((a,s)=>[...s.t].reduce((x,c)=>(x*31+c.charCodeAt(0))>>>0,a),7),o={t:R[k]&&R[k].h===h?R[k].t:null};
o.go=async()=>{const x=await pvoAI('كتترجم شرح سكيلات ديال Wild Rift للدارجة المغربية بالحروف العربية. ترجم غير اللي مكتوب: ماتزيد والو، ماتنقص والو، ماتعطي حتى رقم ما كاينش. خلي أسماء السكيلات و champions وكلمات اللعبة (stun، slow، dash، shield، physical damage، magic damage…) بالإنجليزية. جاوب غير بـ JSON array ديال strings، بنفس العدد ونفس الترتيب.',JSON.stringify(K.L.map(s=>s.n+': '+s.t)),{}),m=String(x.t).match(/\[[\s\S]*\]/);let L=null;try{L=JSON.parse(m[0])}catch(_){}
if(!Array.isArray(L)||L.length!==K.L.length||!L.every((t,i)=>typeof t==='string'&&PVO_AR.test(t)&&(t.match(/\d+/g)||[]).every(d=>K.L[i].t.includes(d))))throw {msg:'الترجمة ما خرجاتش مزيانة. عاود من هنا شوية.'};if(!PV.d)throw {msg:'تسد'};
const G=pvgD(),R=G.tr=G.tr||{};o.t=L.map((t,i)=>t.startsWith(K.L[i].n+':')?t.slice(K.L[i].n.length+1).trim():t);R[k]={h,t:o.t,d:today()};const C=Object.keys(R);if(C.length>30)C.sort((a,b)=>R[a].d<R[b].d?-1:1).slice(0,C.length-30).forEach(x=>delete R[x]);pvSv()};return o}

/* ---------- boutique et runes ---------- */
function bqBoutons(bd,g,re){const w=el('div','bqbt');[['items','🛒','المتجر','كل items و شنو كيديرو'],['runes','🔮','Runes','كل rune و شنو كتدير']].forEach(([k,i,l,s])=>{const b=el('button','pvcard');b.type='button';b.append(el('span','bqbi',i),el('b',null,l),el('span','pvmeta',s));b.onclick=()=>{PV.gv={k:g.k,bq:k};re()};w.appendChild(b)});bd.appendChild(w)}
const BQ_D=[['c','⚔️ الكاملين'],['b','👢 Boots'],['p','🧩 القطع'],['d','🌱 البداية و wards']],BQ_M=[['','الكل'],['ad','AD'],['ap','AP'],['cr','Crit'],['as','Attack speed'],['tk','Tank'],['sp','Support']];
const bqNote=D=>D.kind==='wr'?'المصدر: LoL Wiki (CC BY-SA)، آخر تحديث '+D.d.split('-').reverse().join('/')+'. ما كاينش مصدر رسمي مفتوح ديال Wild Rift: إلا خرج patch من بعد هاد التاريخ، يقدرو شي أرقام يكونو تبدلو':'المصدر: Riot، Patch '+gwNom(D.v);
function bqPage(bd,g,re){const it=PV.gv.bq==='items',top=el('div','pvgtop'),bk=el('button','pvi','‹ '+g.n);bk.onclick=()=>{PV.gv={k:g.k};re()};top.appendChild(bk);bd.append(top,el('h2','pvgh',it?'🛒 المتجر':'🔮 Runes'));
const c=el('div','pvcard'),s=el('input'),tg=el('div','pvch'),box=el('div','bqbx');s.placeholder=it?'🔎 Infinity Edge، Zhonya…':'🔎 Conqueror، Electrocute…';s.setAttribute('aria-label','Rechercher');c.appendChild(s);if(it)c.appendChild(tg);c.appendChild(box);bd.appendChild(c);let D=null,m='';
const tags=()=>{tg.innerHTML='';BQ_M.forEach(([k,l])=>{const b=el('button',k===m?'on':'',l);b.type='button';b.onclick=()=>{m=k;tags();dr()};tg.appendChild(b)})};
const dr=()=>{box.innerHTML='';const q=pvgCk(s.value),ok=x=>!q||pvgCk(x.n).includes(q),grp=(l,L)=>{if(!L.length)return;const h=el('div','pvl bqg'),t=el('bdi',null,l);h.dir=PVO_AR.test(l)?'rtl':'ltr';h.append(t,' · '+L.length);box.appendChild(h);const w=el('div','bqgr');L.forEach(x=>{const b=el('button','bqi');b.type='button';b.append(bqImg(x.n,x.u,g.kind),el('span',null,x.n));if(x.g)b.appendChild(el('small',null,x.g+' g'));b.onclick=()=>bqFiche(x,D);w.appendChild(b)});box.appendChild(w)};
if(it)BQ_D.forEach(([k,l])=>grp(l,D.items.filter(x=>x.de===k&&ok(x)&&(!m||x.m.includes(m))).sort((a,b)=>a.n.localeCompare(b.n))));else{const P=[];D.runes.forEach(r=>{const l=r.p==='Keystone'||r.r==='Keystone'?r.p==='Keystone'?'Keystone':r.p+' · Keystone':r.p;let x=P.find(y=>y[0]===l);if(!x)P.push(x=[l,[]]);if(ok(r))x[1].push(r)});P.forEach(([l,L])=>grp(l,L))}
if(!box.children.length)box.appendChild(el('div','pvmeta','ما لقيت والو بهاد السمية.'));box.appendChild(bqSource(bqNote(D)))};s.oninput=()=>{if(D)dr()};
const va=()=>{box.innerHTML='';box.appendChild(el('div','pvmeta pvow','كنجيب اللائحة…'));Promise.all([bqDonnees(g.kind),gwCap(pvgPks(g.kind),15000)]).then(([x])=>{if(!box.isConnected)return;D=x;if(it)tags();dr()}).catch(()=>{if(!box.isConnected)return;box.innerHTML='';box.appendChild(el('div','pvmeta','ماقدرتش نجيب المعلومات ديال آخر patch دابا، وما بغيتش نوريك القديمة.'));const b=el('button','pvb g','🔄 عاود');b.type='button';b.onclick=va;box.appendChild(b)})};va()}
function bqFiche(x,D){document.querySelectorAll('#pv .bqf').forEach(w=>w.remove());const o=document.getElementById('pv'),w=el('div','pvs bqf'),p=el('div','pvsp'),rune=!x.de,kind=D.kind;w.appendChild(p);w.onclick=e=>{if(e.target===w)w.remove()};
const h=el('div','bqfh');h.dir='ltr';const t=el('div');t.append(el('h2',null,x.n),el('div','pvmeta',rune?x.p+(x.r?' · '+x.r:''):x.g?x.g+' gold':''));h.append(bqImg(x.n,x.u,kind),t);p.appendChild(h);
if(x.s&&x.s.length){const s=el('div','bqst');s.dir='ltr';x.s.forEach(y=>s.appendChild(el('span',null,y)));p.appendChild(s)}
if(x.d){const d=el('p','bqda');d.dir='rtl';pvoBidi(d,x.d);p.appendChild(d)}
const bloc=e=>{const b=el('div','bqef');if(e.n||e.k){const n=el('div','bqkn');n.dir='ltr';n.append(el('b',null,e.n||(e.k==='a'?'Active':'Passive')));if(e.n&&e.k)n.appendChild(el('span','bqkl',e.k==='a'?'Active':'Passive'));if(e.cd)n.appendChild(el('span','bqkl','⏱ '+e.cd+'s'));b.appendChild(n)}String(e.t||'').split('\n').filter(Boolean).forEach(l=>{const q=el('p','bqp');pvoDir(q,l);pvoBidi(q,l);b.appendChild(q)});p.appendChild(b)};
if(rune)bloc({n:'',k:'',t:(x.t||'')+(x.cd?'\nCooldown: '+x.cd+' s':'')});else x.e.forEach(bloc);
if(!rune){const lien=(l,L)=>{L=L.map(n=>D.items.find(y=>y.n===n)).filter(Boolean);if(!L.length)return;p.appendChild(el('div','pvl',l));const r=el('div','bqgr');L.forEach(y=>{const b=el('button','bqi');b.type='button';b.append(bqImg(y.n,y.u,kind),el('span',null,y.n),el('small',null,y.g+' g'));b.onclick=()=>bqFiche(y,D);r.appendChild(b)});p.appendChild(r)};lien('🔧 كيتصاوب من',x.f);lien('⬆️ كيولي',D.items.filter(y=>y.f.includes(x.n)).map(y=>y.n))}
p.appendChild(bqSource(bqNote(D)));const f=el('div','pvf'),k=el('button','pvb g','سد');k.type='button';k.onclick=()=>w.remove();f.appendChild(k);p.appendChild(f);o.appendChild(w)}
