/* Albion Online : boutons de conseils par activité (Tracking, Mists…), un build par rôle (demande d’Othman), et l’image de chaque arme ou sort nommé dans une réponse.
   Les listes d’armes et les tenues des gagnants ont été retirées à sa demande le 31/12/2026 ; le guide du jeu est dans js/51.
   albion/objets.json et albion/sorts.json : noms officiels (tools/albion-data.py) ; images : petites copies dans albion/images-*.json (tools/albion-images.py). Fichiers refaits : changer AO_PK. */
const AO_PK='20261226-12451',AO_PI='48e060c4',AO={},AO_IMG='https://render.albiononline.com/v1/';
const aoEst=g=>!!g&&/\balbion\b/.test(g.k);
const aoLit=n=>AO[n]=AO[n]||(async()=>{const u='albion/'+n+'.json',k=u+'?v='+(/^images/.test(n)?AO_PI:AO_PK);let c=null,r=null;try{c=await caches.open('img-alfred');r=await c.match(k)}catch(_){}
 if(!r){r=await fetch(u);if(!r.ok)throw {status:r.status};if(c)try{await c.delete(u,{ignoreSearch:true});await c.put(k,r.clone())}catch(_){}}return r.json()})().catch(e=>{delete AO[n];throw e});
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
const aoPix=g=>aoLit(g==='item'?'images-objets':'images-sorts').catch(()=>({})),aoUrl=(P,g,i)=>P[i]?'data:image/webp;base64,'+P[i]:AO_IMG+g+'/'+encodeURIComponent(i)+'.png?size=96';
/* noms -> images, dans les réponses de l’IA sur Albion ; prêt quand les fichiers sont lus */
let AO_IM=null;const aoIm=n=>/albion/i.test(n||'')&&AO_IM||null;
const aoNoms=()=>Promise.all([aoLit('objets'),aoLit('sorts'),aoPix('item'),aoPix('spell')]).then(([D,S,I,J])=>{if(AO_IM)return;const m={};Object.entries(S).forEach(([k,s])=>{m[s.n]=aoUrl(J,'spell',k)});Object.values(D.o).forEach(o=>{m[o.n]=aoUrl(I,'item',o.t)});AO_IM=m}).catch(()=>{});
