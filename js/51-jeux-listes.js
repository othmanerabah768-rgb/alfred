/* Listes d’un jeu (armes, armures, boss, personnages, voitures, cartes…) avec image et explication, selon son type (js/50). LoL et Wild Rift : js/49.
   Source : le wiki Fandom du jeu, lu en direct (textes CC BY-SA), jamais l’IA ; elle traduit seulement, sur un bouton. Rien n’est affiché sans source.
   Chiffres : cases du wiki (jlFiche), avec la date de la page ; un tableau par niveau donne son dernier niveau.
   Images : Fandom refuse de les servir aux autres sites (il renvoie une image grise). Celles de JL_IM sont donc dans jeux/<wiki>.json, faites par `node tools/images-jeu.cjs "Nom du jeu"` ; sinon l’initiale, et le lien vers la page.
   eFootball n’a pas de wiki à jour : JL_EF, recopié à la main de guides datés (JL_EFS). À revoir à chaque grande version, avec sa date. */
/* icône, titre, catégories possibles du wiki (la première qui existe gagne), 1 = peut raconter l’histoire */
const JL_C={
 pers:['👤','الشخصيات',['Playable Characters','Characters','Character','Heroes','Main Characters'],1],heros:['👤','Heroes',['Heroes','Playable Characters','Characters','Operators','Agents','Legends','Brawlers','Classes']],
 boss:['👁','Bosses',['Bosses','Boss','Boss Enemies','Main Bosses','Duel opponents'],1],enn:['👁','الأعداء',['Enemies','Enemy','Monsters','Creatures','Hostile Mobs','Mobs']],
 arme:['⚔️','السلاح',['Weapons','Weapon','Guns','Firearms','Primary Weapons']],arm:['🛡','Armor والحوايج',['Armor','Armors','Armour','Armor Sets','Outfits','Clothing','Suits']],
 comp:['🔮','Skills والقدرات',['Skills','Abilities','Techniques','Ability','Skill','Spells','Magic','Talents','Perks','Special Abilities']],gad:['🧩','Gadgets',['Gadgets','Ghost Weapons','Tools','Equipment','Throwables','Attachments']],
 item:['📦','Items',['Items','Item','Consumables','Key Items','Objects','Materials']],charm:['🔗','Charms و accessories',['Charms','Accessories','Talismans','Rings','Amulets','Relics','Artifacts']],
 quete:['🗺','المهمات',['Main Quests','Quests','Missions','Story Missions','Main Missions','Side Quests','Tales','Mythic Tales','Gameplay'],1],lieu:['📍','البلايص',['Locations','Maps','Areas','Regions','Levels','Stages','Worlds']],
 auto:['🔑','الطوموبيلات',['Vehicles','Cars','Karts','Land Vehicles','Characters']],piste:['🏁','Circuits',['Tracks','Race Tracks','Circuits','Courses','Locations','Race Courses']],
 combo:['⚔️','الحركات',['Moves','Techniques','Special Moves','Fatalities','Abilities']],stage:['📍','Stages',['Stages','Arenas','Locations','Maps']],
 carte:['📖','الكارطات',['Cards','Troop Cards','Legendary Cards','Jokers','Decks']],bati:['🏠','البني',['Buildings','Structures','Wonders','Facilities']],def:['🛡','الدفاع',['Defenses','Defensive Buildings','Defences','Turrets']],piege:['⚠️','الفخاخ',['Traps']],sort:['🔮','Spells',['Spells','Magic','Abilities']],equip:['⚔️','Hero Equipment',['Hero Equipment','Hero Gear']],anim:['🏹','الحيوانات',['Animals','Wildlife','Fauna']],mont:['❤️','الخيول و mounts',['Mounts','Horses','Horse Breeds']],pet:['❤️','Pets',['Pets','Companions']],siege:['🛠','Siege Machines',['Siege Machines']],troupe:['👥','Units',['Units','Troops','Civilizations','Factions','Towers']],
 bloc:['🧩','Blocks و materials',['Blocks','Materials','Resources','Ores']],outil:['🛠','الأدوات',['Tools','Equipment','Items']],mange:['🎁','الماكلة',['Food','Foods','Crops','Fish']],
 pouv:['🔥','Power-ups',['Power-ups','Power-Ups','Powers','Abilities','Items']],niv:['📍','Niveaux',['Levels','Worlds','Stages','Chapters','Test Chambers']],
 joueur:['👥','اللاعبين',['Players','Characters','Teams','Superstars']],style:['🧠','PlayStyles',['PlayStyles','Playstyles','Skill Moves','Traits','Badges']]};
const JL_T={aventure:['arme','arm','gad','charm','comp','boss','enn','pers','quete'],rpg:['arme','arm','charm','comp','boss','pers','item','enn','quete'],monde:['arme','pers','quete','arm','auto','mont','anim','item','lieu'],
 foot:['style','joueur'],sport:['joueur','style','auto','stage'],course:['auto','piste','item','pers'],combat:['pers','combo','stage','item'],tir:['arme','heros','gad','comp','lieu','auto','enn'],br:['arme','heros','item','gad','lieu','auto'],
 moba:['heros','item','comp','lieu'],strat:['troupe','heros','sort','def','bati','piege','equip','pet','siege','item'],cartes:['carte','heros','lieu','item'],survie:['enn','outil','arme','arm','bloc','mange','boss','bati'],horreur:['arme','enn','boss','pers','item','lieu'],
 plat:['pouv','pers','boss','enn','niv'],puzzle:['niv','item','pers','pouv'],simu:['pers','mange','outil','bati','auto','item'],gacha:['pers','arme','charm','boss','comp','item'],party:['pers','item','lieu','gad'],autre:['pers','arme','item','comp','enn','boss','lieu','auto']};

/* ---------- eFootball ---------- */
/* wikis dont les images sont dans l’application -> date du fichier */
const JL_IM={'ghostfranchise.fandom.com':'20261225','clashofclans.fandom.com':'20261225b','reddead.fandom.com':'20261225c','clashroyale.fandom.com':'20261225c','gta.fandom.com':'20261225c'};
const JL_EFS=[['Operation Sports','https://www.operationsports.com/all-playing-styles-in-efootball-2027-explained/'],['FIFPlay','https://www.fifplay.com/efootball-2027-player-skills/'],['GamingonPhone','https://gamingonphone.com/guides/efootball-defensive-playing-styles-guide/']],JL_EFD='08/2026';
const JL_EF=[
 {k:'att',i:'⚔️',l:'Playing styles · الهجوم',G:{'':[
  ['Goal Poacher','CF','كيبقى لاصق فآخر مدافع وكيجري مور الظهر ديالهم. مزيان مع through balls.'],
  ['Fox in the Box','CF','كيبقى وسط الـ surface وكيتسنى الكورة: crosses والكورات اللي كيرجعو.'],
  ['Target Man','CF','كيوقف قدام المدافعين، كيحمي الكورة وكيوزعها على صحابو.'],
  ['Dummy Runner','CF SS AMF','كيجري باش يجر المدافعين معاه ويخوي البلاصة لصحابو.'],
  ['Deep-lying Forward','CF SS','كينزل اللور باش ياخد الكورة ويشارك فبناء الهجمة.'],
  ['Creative Playmaker','SS LWF RWF AMF LMF RMF','كيقلب على الفراغات وكيصاوب الفرص بالباصة الأخيرة.'],
  ['Classic No. 10','SS AMF','صانع لعب كلاسيكي: كيجري قليل وكينظم الهجمة بالباصات.'],
  ['Hole Player','SS AMF LMF RMF CMF','كيدخل من اللور للـ surface ملي كتبدا الهجمة.'],
  ['Prolific Winger','LWF RWF','جناح كيبقى فالطرف، وكيدخل ملي كتبان ليه الفرصة.'],
  ['Roaming Flank','LWF RWF LMF RMF','كيبدا من الطرف وكيدخل للوسط باش ياخد الكورة أو يشوط.'],
  ['Cross Specialist','LWF RWF LMF RMF','كيبقى حدا الخط وكيرسل crosses.'],
  ['Box-to-Box','LMF RMF CMF DMF','كيجري التيران كامل: كيهاجم وكيدافع.'],
  ['Orchestrator','CMF DMF','كيبقى اللور شوية وكيبدا الهجمات من تما.'],
  ['Anchor Man','DMF','كيبقى قدام الدفاع وكيحميه.'],
  ['Build Up','CB','مدافع كيعاون فإخراج الكورة من اللور.'],
  ['Extra Frontman','CB','مدافع كيطلع يهاجم مرة مرة.'],
  ['Attacking Full-back','LB RB','ظهير كيطلع مع الهجمة من الطرف.'],
  ['Defensive Full-back','LB RB','ظهير كيبقى فبلاصتو وكيركز على الدفاع.'],
  ['Full-back Finisher','LB RB','ظهير كيدخل للوسط ويقرب من الـ surface. رد البال: كيخلي الفراغ موراه.']]}},
 {k:'def',i:'🛡',l:'Playing styles · الدفاع',G:{'':[
  ['Front Line Pressure','CF SS LWF RWF','كيضغط على الحارس والمدافعين من القدام باش يغلطو.'],
  ['Front Line Poacher','CF SS LWF RWF','ما كيجريش مور الكورة: كيوقف فطريق الباصات باش يقطعهم.'],
  ['Attack Outlet','CF SS LWF RWF AMF','كيبقى القدام وما كيرجعش يدافع بزاف، باش يكون واجد للـ counter.'],
  ['All-action Defender','AMF LMF RMF CMF DMF','كيرجع يدافع بالجهد ملي كيهاجم الخصم.'],
  ['Pass Disruptor','AMF LMF RMF CMF DMF','كيسد طرق الباصات فالوسط.'],
  ['Box-to-Box','LMF RMF CMF DMF','كيجري التيران كامل: كيهاجم وكيدافع.'],
  ['Anchor Man','DMF','كيبقى قدام الدفاع وكيحميه.'],
  ['The Destroyer','CMF DMF LB RB CB','كيمشي نيشان لمول الكورة وكيضغط عليه بالجسم باش يحيدها ليه.'],
  ['Covering Role','CMF DMF LB RB CB','كيغطي البلاصة اللي خلاها صاحبو ملي كيخرج يقطع الكورة.'],
  ['High Line Master','LB RB CB','كينظم خط الدفاع ملي كتلعب بخط عالي.'],
  ['Attacking GK','GK','حارس كيخرج باش يضيق الزاوية وياخد الكورات اللي مور الدفاع.'],
  ['Defensive GK','GK','حارس كيبقى حدا الكاج وما كيخرجش بزاف.'],
  ['Sweeper GK','GK','حارس كيوقف عالي وكيغطي مساحة كبيرة مور الدفاع. مزيان مع الخط العالي.']]}},
 {k:'team',i:'📋',l:'Team playstyles',G:{'':[
  ['Possession Game','','باصات قصار وصبر، والفرقة قريبة من بعضها. خاصو لاعبين مزيانين فالباصات فالوسط.','M10 38L20 28L30 38M20 28L12 16L28 16'],
  ['Quick Counter','','ضغط عالي باش ترجع الكورة، وهجمة ديك الساعة. خاصو لاعبين سراع وعندهم stamina.','M12 26L12 8M20 30L20 6M28 26L28 8'],
  ['Long Ball Counter','','الفرقة كتدافع اللور، وملي كتقطع الكورة كترسلها طويلة للفراغ. خاصو مهاجم سريع ولاعب كيباصي طويل مزيان.','M20 44C6 34 8 16 20 7'],
  ['Long Ball','','باصات طوال نيشان للمهاجم بلا ما تبني الهجمة. خاصو مهاجم طويل وقوي فالراس.','M20 42L20 8'],
  ['Out Wide','','اللعب من الجناب: cross أو دخول للوسط. خاصو أجنحة سراع و full-backs كيطلعو.','M6 36L6 12L16 8M34 36L34 12L24 8'],
  ['Overload','','جديد من v6.0: اللاعبين كيتجمعو فالجهة اللي فيها الكورة. باصات قصار وضغط عالي، وكيعيي (stamina).','M6 14L14 20L6 28L14 34M22 24L16 24']]}},
 {k:'skill',i:'🔮',l:'Player skills',G:{'🎯 التسديد':[
  ['Long-range Curler','','تسديدات مقوسين من بعيد بدقة كبر.'],['Long-range Shooting','','تسديد أحسن من برا الـ surface.'],['Chip Shot Control','','الكورة من فوق الحارس (chip) بدقة، حتى بالسرعة.'],['Knuckle Shot','','تسديدة قوية كتبدل الاتجاه فالهوا.'],['Dipping Shot','','تسديدة كتطلع ومن بعد كتهبط دغيا.'],['Rising Shot','','تسديدة قوية كتطلع لفوق.'],['Acrobatic Finishing','','كيشوط واخا ما يكونش متوازن.'],['First-time Shot','','تسديد أحسن من اللمسة الأولى.'],['Heel Trick','','باصات وتسديدات بالكعب.'],['Penalty Specialist','','penalties بدقة كبر.'],['Heading','','راس أدق، وكينزل الكورة للأرض.']],
 '📤 الباصات':[['One-touch Pass','','باصات أحسن من اللمسة الأولى.'],['Through Passing','','through balls أدق.'],['Weighted Pass','','باصات عالية فيها backspin، كيحبسو فالبلاصة.'],['Low Lofted Pass','','باصات طوال وقراب للأرض.'],['Pinpoint Crossing','','crosses أدق ومقوسين.'],['Outside Curler','','باصات وتسديدات بالوجه البراني ديال الرجل.'],['Rabona','','باصات، crosses وتسديدات بـ rabona.'],['No Look Pass','','باصة وهو كيشوف جهة أخرى: صعيب على الخصم يقراها.']],
 '🎮 المراوغة':[['Scissors Feint','','scissors أسرع.'],['Double Touch','','double touch أسرع باش تدوز على المدافع.'],['Flip Flap','','كيولي يقدر يدير flip flap (elastico).'],['Marseille Turn','','دورة على راسو وهو حاضي الكورة.'],['Sombrero','','كيرفع الكورة من فوق الخصم.'],['Chop Turn','','كيبدل الاتجاه دغيا وهو كيجري.'],['Cut Behind & Turn','','كيجر الكورة مور رجلو وكيدور.'],['Sole Control','','تحكم بالقاع ديال الرجل: feints ودورات أسرع وأدق.']],
 '🛡 الدفاع':[['Man Marking','','كيلصق فاللاعب اللي كيحضيه وصعيب يدوز عليه.'],['Track Back','','ضغط أقوى باش يرجع الكورة.'],['Interception','','كيقطع الباصات مزيان.'],['Blocker','','كيبلوكي الباصات والتسديدات مزيان.'],['Aerial Superiority','','كيربح الكورات العالية.'],['Sliding Tackle','','tackle أسرع وأدق.'],['Acrobatic Clearance','','كيبعد الكورة واخا ما يكونش متوازن.']],
 '🧠 العقلية':[['Gamesmanship','','كيجيب foul بسهولة ملي كتكون عندو الكورة.'],['Captaincy','','كينقص العيا على الفرقة كاملة.'],['Super-sub','','كيولي أحسن إلا دخل بديل فالشوط الثاني.'],['Fighting Spirit','','كيبقى دقيق واخا الضغط والعيا.'],['Long Throw','','touche بعيدة.']],
 '🔒 الحراس':[['GK Low Punt','','كيخرج الكورة بالرجل، واطية ودقيقة.'],['GK High Punt','','كيخرج الكورة بالرجل، عالية وبعيدة.'],['GK Long Throw','','كيرمي الكورة بالإيد بعيد.'],['GK Penalty Saver','','أحسن فالـ penalties.']],
 '🔥 Show Time':[['Acceleration Burst','','انطلاقة قوية بالكورة.'],['Momentum Dribbling','','الكورة لاصقة فرجلو، والحركات كيتبعو دغيا.'],['Magnetic Feet','','كيحافظ على الكورة وسط الزحام.'],['Blitz Curler','','تسديدات مقوسين أقوى وأدق.'],['Low Screamer','','تسديدة قوية وواطية.'],['Bullet Header','','راس أقوى وأدق.'],['Phenomenal Finishing','','تسديد أحسن بكل الأنواع، حتى فالوضعيات الصعاب.'],['Willpower','','كل ما شاط أكثر، كل ما تحسن التسديد ديالو.'],['Phenomenal Pass','','كل الباصات أدق وأسرع.'],['Visionary Pass','','اللي وصلاتو الباصة كيتحكم فيها مزيان.'],['Game-changing Pass','','باصات أحسن فالشوط الثاني إلا كنتي خاسر.'],['Edged Crossing','','crosses أدق، كيهبطو دغيا.'],['Attack Trigger','','ملي كتكون عندو الكورة، صحابو كيتحركو أحسن فالهجوم.'],['Aerial Fort','','أقوى بزاف فالكورات العالية.'],['Fortress','','كيدافع أقوى إلا كنتي رابح فالبدية ديال الشوط الثاني.'],['Long Reach Tackle','','كيقطع الكورة من بعيد.'],['GK Directing Defence','','الحارس كيقوي الدفاع ديال صحابو.'],['GK Spirit Roar','','الحارس كيزيد القوة الجسدية للمدافعين.']]}}];
/* place des postes sur le terrain dessiné (40 × 52, attaque en haut) */
const JL_POS={GK:[20,47],CB:[20,39],LB:[7,37],RB:[33,37],DMF:[20,32],CMF:[20,25],LMF:[7,24],RMF:[33,24],AMF:[20,18],LWF:[7,11],RWF:[33,11],SS:[20,12],CF:[20,6]};
const jlTerrain=(ps,tr)=>{const s=el('span','jlter');s.setAttribute('aria-hidden','true');const L=(ps||'').split(' ').filter(Boolean);
 s.innerHTML='<svg viewBox="0 0 40 52"><g class="l"><rect x="1" y="1" width="38" height="50" rx="2"/><path d="M1 26H39M11 1V8H29V1M11 51V44H29V51"/><circle cx="20" cy="26" r="5"/></g>'+L.map(p=>'<circle class="p" cx="'+JL_POS[p][0]+'" cy="'+JL_POS[p][1]+'" r="3.4"/>').join('')+(tr?'<path class="t" d="'+tr+'"/>':'')+'</svg>';return s};
const jlEf=g=>pvgTy(g)==='foot'&&/e ?football|\bpes\b/.test(g.k);

/* ---------- wiki Fandom ---------- */
/* jeux dont l’adresse ne se devine pas du nom tapé (« Clash royal » sans e, « GTA 5 ») : nom -> wiki */
const JL_WK=[[/\bclash ?royale?\b/,'clashroyale.fandom.com','Clash Royale Wiki'],[/\bgta\b|grand theft auto/,'gta.fandom.com','GTA Wiki']];
/* wikis rangés autrement que les autres : leurs propres listes, chacune faite de plusieurs catégories. s : sous-pages voulues (« Knight/Evolution ») */
const JL_V={'clashroyale.fandom.com':[
 {k:'troupe',i:'👥',l:'Troops',c:'Troops',C:['Troop Cards']},{k:'sort',i:'🔮',l:'Spells',c:'Spells',C:['Spell Cards']},{k:'bati',i:'🏠',l:'Buildings',c:'Buildings',C:['Building Cards']},
 {k:'evo',i:'🔥',l:'Evolutions',c:'Evolutions',C:['1-Cycles Evolutions','2-Cycles Evolutions'],s:'/Evolution'},{k:'heros',i:'⚔️',l:'Heroes',c:'Heroes',C:['Heroes with 2-Elixir Abilities','Heroes with 3-Elixir Abilities'],s:'/Hero'},
 {k:'champ',i:'🏆',l:'Champions',c:'Champions',C:['Champion Cards']},{k:'tour',i:'🛡',l:'Tower Troops',c:'Tower Troops',C:['Tower Troop Cards']},{k:'leg',i:'✨',l:'Legendary',c:'Legendary',C:['Legendary Cards']}]};
/* cartes retirées du jeu : jamais montrées */
const JL_VN={'clashroyale.fandom.com':'Removed Cards'};
const jlNm=n=>n.replace(/\/(Evolution|Hero)$/,' · $1');
const jlApi=async(h,q)=>{const r=await gwJ('https://'+h+'/api.php?format=json&formatversion=2&origin=*&'+q,15000);if(r&&r.error)throw {status:404,msg:r.error.info};return r};
/* adresse -> {h,n} si c’est bien un wiki vivant */
async function jlVoir(h){const q=(await jlApi(h,'action=query&meta=siteinfo&siprop=general|statistics')).query,b=new URL(q.general.base).host;if(!/^[a-z0-9-]+\.fandom\.com$/.test(b)||b==='community.fandom.com'||b==='www.fandom.com'||q.statistics.articles<20)throw {status:404};return {h:b,n:q.general.sitename}}
/* adresses possibles d’après le nom : entier, sans sous-titre, sans numéro. Jamais un mot seul pris dans un nom plus long */
function jlAdr(n){const s=x=>x.replace(/[^a-z0-9]/g,''),b=nrm(n).replace(/[’']/g,'').replace(/\(.*?\)/g,' ').replace(/[^\x00-\x7f]/g,' ').trim(),A=[b,b.split(/\s*[:–—]\s*|\s-\s/)[0]],num=/\s+(\d+|ii|iii|iv|v|vi|vii|viii|ix|x|mobile|online|remake|remastered)$/;
 A.slice().forEach(x=>{let y=x;while(num.test(y)){y=y.replace(num,'');A.push(y)}});const W=b.split(/\s+/);if(W.length>3)A.push(W.slice(0,-1).join(' '));A.slice().forEach(x=>{if(/^the /.test(x))A.push(x.slice(4))});return [...new Set([...A.map(s),...A.filter(x=>/\s/.test(x)).map(x=>x.replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,''))].filter(x=>x.length>2))].slice(0,9).map(x=>x+'.fandom.com')}
async function jlWiki(g){const fx=JL_WK.find(x=>x[0].test(g.k));if(fx){const w={h:fx[1],n:fx[2]};if(g.wk!==w.h)jlGarde(g,w);return w}if(g.wk)return {h:g.wk,n:g.wkn||g.wk};const T=[...new Set([...jlAdr(g.n),...(g.no?jlAdr(g.no):[])])],c=Object.entries(pvgD().c).filter(([k,x])=>k.startsWith(g.k+'|')&&x.wk).map(([,x])=>x.wk);
 const R=await Promise.all([...new Set([...T,...c])].map(h=>jlVoir(h).catch(e=>e&&e.status===404||e===404||e===410?null:{ko:1}))),w=R.find(x=>x&&x.h);if(w){jlGarde(g,w);return w}if(!navigator.onLine)throw {status:0};
 /* nom mal écrit : le titre officiel, demandé une seule fois (js/37) */if(g.no==null&&!g.kind){const o=await imOfficiel(g);if(o&&pvgKey(o)!==g.k)return jlWiki(Object.assign({},g,{no:o}))}return null}
function jlGarde(g,w){const x=PV.d&&pvgGame(g.k);if(!x)return;x.wk=w.h;x.wkn=w.n;pvSv()}
/* Elden Ring -> « Weapons in Elden Ring », « Elden Ring Weapons », « Weapons (Elden Ring) », « Weapons » : d’abord celle du jeu, car un wiki couvre souvent toute une série */
const jlTitre=n=>n.trim().replace(/\s+/g,' ').split(' ').map((m,i)=>/^(gta|nba|nhl|nfl|nfs|ufc|wwe|f1)$/i.test(m)||i&&/^[ivx]+$/i.test(m)?m.toUpperCase():i&&/^(of|the|in|and|to|a|for)$/i.test(m)?m.toLowerCase():/[A-Z]/.test(m)?m:m.charAt(0).toUpperCase()+m.slice(1)).join(' ');
/* autres façons d’écrire le nom dans les catégories : « Red Dead Redemption 2 » -> « … II », « Redemption 2 », « Redemption II » ; « Grand Theft Auto V » -> « GTA V » */
function jlNoms(n){const N=jlTitre(n.replace(/\(.*?\)/g,'')),R=['','','II','III','IV','V','VI','VII','VIII','IX','X'],m=N.match(/^(.*?)[ ](\d+|[IVX]+)$/),b=m?m[1]:N,i=m?(+m[2]||R.indexOf(m[2])):0,num=m?[...new Set([m[2],String(i),R[i]])].filter(x=>x&&x!=='0'&&x!=='-1'):[''],W=b.split(' '),B=[b];if(W.length>2){B.push(W[W.length-1]);B.push(W.filter(x=>/^[A-Z]/.test(x)).map(x=>x[0]).join(''))}
 return [...new Set([N,...B.flatMap(x=>num.map(k=>k?x+' '+k:x))])].filter(x=>x.length>2)}
async function jlCats(g,w){if(JL_V[w.h])return (await Promise.all(JL_V[w.h].map(async x=>({k:x.k,i:x.i,l:x.l,c:x.c,sp:0,nb:(await jlUne('p|'+w.h+'|'+x.c,()=>jlPages(w.h,x.c))).L.length})))).filter(x=>x.nb);
 const NN=[...new Set([...jlNoms(g.n),...(g.no?jlNoms(g.no):[])])],C=(JL_T[pvgTy(g)||'autre']||JL_T.autre),V=c=>[...NN.flatMap(N=>[c+' in '+N,N+' '+c,c+' ('+N+')']),c],T=[...new Set(C.flatMap(k=>JL_C[k][2].flatMap(V)))],F={},Q=[];
 for(let i=0;i<T.length;i+=45)Q.push(T.slice(i,i+45));
 (await Promise.all(Q.map(t=>jlApi(w.h,'action=query&prop=categoryinfo&titles='+encodeURIComponent(t.map(x=>'Category:'+x).join('|')))))).forEach(r=>(r.query.pages||[]).forEach(p=>{const i=p.categoryinfo;if(i&&(i.pages>2||i.subcats>1))F[p.title.replace(/^[^:]*:/,'')]=i}));
 const vu=new Set(),L=[];C.forEach(k=>{const x=JL_C[k];let best='';for(let v=0;v<=NN.length*3;v++){best=x[2].map(c=>V(c)[v]).find(t=>F[t]&&!vu.has(t)&&!(v===NN.length*3&&(t==='Gameplay'||/^gta\./.test(w.h)))/* GTA Wiki : la catégorie sans nom de jeu mélange tous les GTA */);if(best)break}if(best){vu.add(best);L.push({k,i:x[0],l:x[1],c:best,nb:F[best].pages>2?F[best].pages:F[best].subcats+' أنواع',sp:x[3]||0})}});return L.slice(0,9)}
const jlUne=(k,f)=>{const C=PV.jlc=PV.jlc||{};return C[k]=C[k]||f().catch(e=>{delete C[k];throw e})};
/* pages d’une catégorie, avec image principale ; sous-catégories à part */
async function jlPages(h,c,im){const v=(JL_V[h]||[]).find(x=>x.c===c);if(!v){const r=await jlPages1(h,c,im);if(!/^gta\./.test(h))return r;
  /* GTA Wiki met chaque mise à jour à part (« Weapons in GTA V: Festive Surprise ») : une seule liste */const D=r.S.filter(s=>s.includes(':')),P=new Map(r.L.map(p=>[p.n,p]));(await Promise.all(D.map(s=>jlPages1(h,s,im).catch(()=>({L:[]}))))).forEach(x=>x.L.forEach(p=>P.has(p.n)||P.set(p.n,p)));return {L:[...P.values()].sort((a,b)=>a.n.localeCompare(b.n)),S:r.S.filter(s=>!s.includes(':'))}}
 const [R,N]=await Promise.all([Promise.all(v.C.map(x=>jlPages1(h,x,im,v.s))),jlUne('n|'+h,()=>jlPages1(h,JL_VN[h]))]),non=new Set(N.L.map(p=>p.n));return {L:R.flatMap(r=>r.L).filter(p=>!non.has(p.n)&&(!v.s||p.n.endsWith(v.s))).sort((a,b)=>a.n.localeCompare(b.n)),S:[]}}
async function jlPages1(h,c,im,sous){const P=new Map(),S=[];let x='';for(let i=0;i<8;i++){const r=await jlApi(h,'action=query&generator=categorymembers&gcmtype=page&gcmnamespace=0&gcmlimit=500'+(im?'&prop=pageimages&piprop=thumbnail&pithumbsize='+im:'')+'&gcmtitle='+encodeURIComponent('Category:'+c)+(i?'':'&list=categorymembers&cmtype=subcat&cmlimit=60&cmtitle='+encodeURIComponent('Category:'+c))+x),q=r.query||{};
  (q.pages||[]).forEach(p=>{const o=P.get(p.title)||{n:p.title};if(p.thumbnail)o.u=p.thumbnail.source;P.set(p.title,o)});(q.categorymembers||[]).forEach(p=>S.push(p.title.replace(/^[^:]*:/,'')));
  if(!r.continue)break;x='&'+Object.entries(r.continue).filter(([k])=>k!=='cmcontinue').map(([k,v])=>k+'='+encodeURIComponent(v)).join('&')}
 const k0=pvgCk(c),tete=new RegExp('^'+(c.split(/ in | \(/)[0].split(' ').pop()).replace(/[^\w]/g,'.')+' (in|of) '),fam=/[^s]s$/i.test(c)?new RegExp(' '+c.split(' ').pop().replace(/[^\w-]/g,'')+'$','i'):null;/* « Dark Spells » dans « Spells » : une page de liste, pas un sort */return {L:[...P.values()].filter(p=>(sous||!p.n.includes('/'))&&!/^(list|category|template) (of|:)/i.test(p.n)&&pvgCk(p.n)!==k0&&!(fam&&fam.test(p.n))&&!tete.test(p.n)).sort((a,b)=>a.n.localeCompare(b.n)),S:S.filter(s=>!/image|template|stub|gallery|video|screenshot|icon|file|browse|article|page/i.test(s))}}
/* lignes qui racontent l’histoire : jamais montrées sans demander */
const JL_SPO=/^(model|texture|handling|text label) name$|^label$|status|death|died|deceas|fate|killed|cause of|relative|family|parent|child|spouse|sibling|alias|\bage\b|born|affiliat|allegiance|voice|actor|portray|gender|sex|skin|hair|eye|romaji|kanji|kana|japanese|height|weight|appear|designer|image|developer|caption|sound|\bdate\b/i;
const JL_UTI=/effect|abilit|skill|stat|gameplay|\buse|usage|strateg|upgrade|perk|combat|obtain|acqui|location|where|how to|tip|weak|move|attack|perform|drop|passive|active|description|overview|summary|requirement|reward|recipe|craft/i,JL_NON=/reference|note|trivia|gallery|video|see also|external|history|biograph|personality|appearance|patch|version|change|navigation|plot|synopsis|story/i;
/* page du wiki -> {n,u,im,S:[[clé,valeur]],B:[{t,L}],H:[lignes d’histoire],d} */
async function jlFiche(h,t,sp){const [r,m]=await Promise.all([jlApi(h,'action=parse&prop=text&redirects=1&disableeditsection=1&page='+encodeURIComponent(t)),jlApi(h,'action=query&prop=revisions&rvprop=timestamp&redirects=1&titles='+encodeURIComponent(t)).catch(()=>null)]),p=m&&(m.query.pages||[])[0]||{},d=new DOMParser().parseFromString(r.parse.text,'text/html'),z=d.querySelector('.mw-parser-output')||d.body;
 const tx=e=>e.textContent.replace(/\[\d+\]/g,'').replace(/\u200b/g,'').replace(/\s+/g,' ').replace(/\s+([,.;:!?])/g,'$1').trim();
 z.querySelectorAll('br').forEach(b=>b.replaceWith('\u2028'));z.querySelectorAll('img').forEach(i=>{const a=(i.alt||'').replace(/\.(png|jpe?g|webp|svg|gif)$/i,'').replace(/[_-]+/g,' ').trim(),inP=i.closest('p,li,td');inP&&a&&a.length<22&&!nrm(inP.textContent).includes(nrm(a).split(' ')[0])&&!/logo|icon|notice|warning|arrow/i.test(a)&&!i.closest('figure,.portable-infobox,.gallery,.thumb')?i.replaceWith(' '+a+' '):i.remove()});
/* onglets (Home Village / Clan Capital…) : le premier, sinon les chiffres se mélangent */z.querySelectorAll('.wds-tabber').forEach(t=>[...t.children].filter(c=>c.classList.contains('wds-tab__content')).slice(1).forEach(c=>c.remove()));
 const S=[];z.querySelectorAll('.portable-infobox .pi-data').forEach(e=>{const l=e.querySelector('.pi-data-label'),v=e.querySelector('.pi-data-value');if(!l||!v)return;v.querySelectorAll('li').forEach(x=>x.append('\u2028'));const a=tx(l),b=v.textContent.split('\u2028').map(s=>s.replace(/\[\d+\]/g,'').replace(/\s+/g,' ').trim()).filter(Boolean).join(' · ');if(a&&b&&b.length<220&&!JL_SPO.test(a))S.push([a,b])});
 z.querySelectorAll('.portable-infobox,.toc,#toc,sup.reference,.references,.reference,.navbox,.navigation,style,script,.quotation,blockquote,.noprint,.mw-editsection,.gallery,.wikia-gallery,figure,.dablink,.hatnote,.notice,.mbox,.ambox,.protection-image,.titleAlert,.mw-collapsible.hidden,.mw-empty-elt,.wds-tabs__wrapper,ul.wds-tabs,button,input,form,template').forEach(e=>e.remove());
 /* tableaux de chiffres : une seule ligne -> toutes ses valeurs ; par niveau -> le dernier niveau, écrit comme tel */
 z.querySelectorAll('table').forEach(e=>{const R=[...e.querySelectorAll('tr')].map(l=>[...l.children].map(tx)),h=R[0]||[],V=R.slice(1).filter(l=>l.length===h.length);if(h.length<2||h.length>14||!e.querySelector('th'))return;const pr=(l,p)=>l.forEach((v,i)=>{const a=h[i].split(' ').filter((m,j,M)=>M.findIndex(q=>q.toLowerCase()===m.toLowerCase())===j).join(' ');if(v&&a&&v.length<70&&a.length<45&&!/^(n\/a|-|–|—|\?)$/i.test(v)&&!/^\d+$|https?:/.test(a+' '+v)&&!S.some(y=>y[0]===a)&&!JL_SPO.test(a))S.push([a,v+(p&&i?p:'')])});
  if(R.length===2&&V.length===1){pr(V[0]);e.remove()}else if(/^(level|lvl|lv\.?)$/i.test(h[0])&&V.length>2){const N=V.filter(l=>/^\d+$/.test(l[0]));if(N.length>2&&!S.some(y=>y[0]==='Level max')){const l=N[N.length-1];S.push(['Level max',l[0]+' ↓']);pr(l.map((v,i)=>i?v:''),'')}e.remove()}});
 const B=[{t:'',L:[]}],H=[];let cur=B[0];const pose=s=>{s=s.replace(/\u2028/g,' ').replace(/\s+/g,' ').trim();if(s.length<3||!cur)return;cur.L.push(s)};
 const lis=e=>{for(const c of e.children){const g=c.tagName;if(/^H[2-4]$/.test(g)){const s=tx(c);const non=JL_NON.test(s);cur=non&&!(sp&&/biograph|history|story|plot|synopsis/i.test(s))?null:{t:s,L:[],non,ok:!non&&JL_UTI.test(s)};if(cur)B.push(cur)}else if(g==='P')pose(tx(c));else if(g==='UL'||g==='OL')[...c.children].forEach(l=>pose('• '+tx(l)));else if(g==='TABLE'){if(cur!==B[0])[...c.querySelectorAll('tr')].slice(0,9).forEach(l=>{const s=[...l.children].map(tx).filter(Boolean).join(' · ');if(s)pose('• '+s)})}else if(g==='DL')pose(tx(c));else if(/^(DIV|SECTION|CENTER)$/.test(g)){if(g!=='SECTION'&&!c.querySelector('p,ul,ol,h2,h3,h4,table,div,dl')){const s=tx(c);if(cur===B[0]&&/^["“«]/.test(s)&&s.length<420)pose(s)}else lis(c)}}};lis(z);
 const cut=(L,n)=>{const o=[];let k=0;for(const s of L){if(k>=n)break;const a=s.length>n-k+80?s.slice(0,Math.max(120,n-k)).replace(/\s+\S*$/,'')+'…':s;o.push(a);k+=a.length}return o},intro=B[0].L;
 const R=[{t:'',L:sp?cut(intro.slice(0,1),420):cut(intro,850)}],tout=B.slice(1).filter(b=>b.L.length),suite=tout.filter(b=>!b.non);suite.filter(b=>b.ok).slice(0,sp?0:4).forEach(b=>R.push({t:b.t,L:cut(b.L,520)}));if(!sp&&!R[0].L.length&&R.length<2)suite.slice(0,2).forEach(b=>R.push({t:b.t,L:cut(b.L,520)}));
 if(sp){H.push(...cut(intro.slice(1),700));suite.filter(b=>b.ok).slice(0,3).forEach(b=>H.push(b.t+':',...cut(b.L,420)));if(!H.length&&!intro.length)tout.slice(0,2).forEach(b=>H.push(...cut(b.L,600)))}
 return {n:r.parse.title,h,d:p.revisions&&p.revisions[0]?p.revisions[0].timestamp.slice(0,10):'',S:S.slice(0,16),B:R.filter(b=>b.L.length),H}}
/* traduction en darija des lignes montrées : même nombre de lignes, aucun chiffre ajouté ; gardée, 60 au plus */
const jlHash=L=>[...L.join('\n')].reduce((x,c)=>(x*31+c.charCodeAt(0))>>>0,7);
const jlTr=(k,L)=>{const x=(pvgD().trj||{})[k];return x&&x.h===jlHash(L)?x.t:null};
async function jlTrad(k,L,n){const x=await pvoAI('كتترجم معلومات على لعبة فيديو للدارجة المغربية بالحروف العربية. ترجم غير اللي مكتوب: ماتزيد والو، ماتعطي حتى رقم ما كاينش. خلي سميات الشخصيات، البلايص، السلاح، الـ skills والأزرار بالإنجليزية كيما هوما. جمل قصار وساهلين. جاوب غير بـ JSON array ديال strings، بنفس العدد ونفس الترتيب.','اللعبة: '+n+'\n'+JSON.stringify(L),{}),m=String(x.t).match(/\[[\s\S]*\]/);let T=null;try{T=JSON.parse(m[0])}catch(_){}
 if(!Array.isArray(T)||T.length!==L.length||!T.every((t,i)=>typeof t==='string'&&t.trim()&&(t.match(/\d+/g)||[]).every(d=>L[i].includes(d)))||!T.some(t=>PVO_AR.test(t)))throw {msg:'الترجمة ما خرجاتش مزيانة. عاود من هنا شوية.'};if(!PV.d)throw {msg:'تسد'};
 const G=pvgD(),R=G.trj=G.trj||{};R[k]={h:jlHash(L),t:T,d:today()};const C=Object.keys(R);if(C.length>60)C.sort((a,b)=>R[a].d<R[b].d?-1:1).slice(0,C.length-60).forEach(y=>delete R[y]);pvSv();return T}

/* images gardées dans l’application : titre de page -> webp ; lues une fois, puis conservées sur le téléphone */
/* gros wiki (date finissant par « c ») : un fichier par liste ; une sous-liste complète celui de sa liste */
const jlFich=c=>pvgCk(c).slice(0,60);
const jlImgs=(h,x)=>!JL_IM[h]?Promise.resolve({}):/c$/.test(JL_IM[h])?Promise.all([x.de,x].filter(Boolean).map(y=>jlImg1(h,h.split('.')[0]+'/'+jlFich(y.c)))).then(L=>Object.assign({},...L)):jlImg1(h,h.split('.')[0]);
const jlImg1=(h,n)=>jlUne('i|'+n,async()=>{const u='jeux/'+n+'.json',k=u+'?v='+JL_IM[h];let c=null,r=null;try{c=await caches.open('img-alfred');r=await c.match(k)}catch(_){}if(!r){r=await fetch(u);if(!r.ok)throw {status:r.status};if(c)try{await c.delete(u,{ignoreSearch:true});await c.put(k,r.clone())}catch(_){}}return r.json()}).catch(()=>({}));

/* ---------- pages ---------- */
const jlJour=d=>d.split('-').reverse().join('/');
function jlImg(x,cl){if(x.svg)return x.svg();const im=el('img',cl);im.alt='';im.loading='lazy';const r=()=>{const s=el('span','bqph',x.n.slice(0,1));s.setAttribute('aria-hidden','true');im.replaceWith(s)};im.onerror=r;if(x.u)im.src=x.u;else setTimeout(r);return im}
/* choix du wiki à la main */
function jlChoix(g,re){pvSheet('الـ wiki ديال '+g.n,p=>{p.appendChild(el('div','pvmeta','كتب العنوان ديال الـ wiki فـ fandom.com. مثلا: eldenring.fandom.com'));const i=pvIn(p,'العنوان',g.wk||'','xxx.fandom.com');i.dir='ltr';i.autocapitalize='off';return ()=>i.value},v=>{const h=(String(v).toLowerCase().match(/[a-z0-9-]+\.fandom\.com/)||[])[0]||(/^[a-z0-9-]{2,}$/i.test(v.trim())?v.trim().toLowerCase()+'.fandom.com':'');if(!h){info('خاص يكون عنوان ديال fandom.com');return false}
 jlVoir(h).then(w=>{jlGarde(g,w);if(PV.jlc)delete PV.jlc['c|'+g.k];info('✅ '+w.n);if(PV.gv&&PV.gv.k===g.k)re()}).catch(()=>info('ما لقيتش wiki فهاد العنوان.'))})}
/* sur la page du jeu : un bouton par liste */
function jlBloc(bd,g,re){const z=el('div','jlb');bd.appendChild(z);const tete=()=>{z.innerHTML='';z.appendChild(el('label','pvl','📚 شنو كاين فاللعبة'))},grille=L=>{const w=el('div','jlgr');L.forEach(x=>{const b=el('button','pvcard');b.type='button';const n=el('bdi',null,x.l);n.dir='auto';b.append(el('span','bqbi',x.i),el('b'),el('span','pvmeta',x.nb+''));b.children[1].appendChild(n);b.onclick=()=>{PV.gv={k:g.k,bq:x.c,jl:x};re()};w.appendChild(b)});z.appendChild(w)};tete();
 if(jlEf(g)){grille(JL_EF.map(x=>({i:x.i,l:x.l,c:'ef:'+x.k,nb:Object.values(x.G).flat().length})));return}
 const t=el('div','pvcard pvmeta pvow','كنقلب على الـ wiki ديال اللعبة…');z.appendChild(t);const ty=pvgTy(g)||'autre';
 jlUne('c|'+g.k,async()=>{const w=await jlWiki(g);return w?{w,ty,L:await jlCats(g,w)}:null}).then(async r=>{if(r&&r.ty!==ty){delete PV.jlc['c|'+g.k];r=await jlUne('c|'+g.k,async()=>({w:r.w,ty,L:await jlCats(g,r.w)}))}if(!z.isConnected||!PV.d)return;tete();const ch=el('button','pvi',r?'✏️ بدل الـ wiki':'✏️ كتب العنوان');ch.type='button';ch.onclick=()=>jlChoix(g,re);
  if(r&&r.L.length){grille(r.L);const s=el('div','pvcrh jls');s.append(bqSource('المصدر: '+r.w.n),ch);z.appendChild(s)}
  else{const c=el('div','pvcard');c.appendChild(el('div','pvmeta',r?'الـ wiki كاين ('+r.w.n+')، ولكن ما لقيتش فيه لوائح كيناسبو هاد النوع ديال اللعبة.':'ما لقيتش wiki ديال هاد اللعبة بوحدي، وما بغيتش نعمر ليك اللائحة من راسي.'));const f=el('div','pvf'),q=el('button','pvb g','🔎 قلب عليه');q.type='button';q.onclick=async()=>{q.disabled=true;q.textContent='⏳';try{const x=await gwCherche('You find the official Fandom wiki of a video game. Answer ONLY with one JSON line.','Video game: «'+g.n+'». What is the address of its Fandom wiki? Answer: {"wiki":"name.fandom.com"}. If there is none, use "".',{court:1}),h=(String(x.t||'').toLowerCase().match(/[a-z0-9-]+\.fandom\.com/)||[])[0];if(!h)throw 0;const w=await jlVoir(h);jlGarde(g,w);delete PV.jlc['c|'+g.k];if(z.isConnected)re()}catch(_){q.disabled=false;q.textContent='🔎 قلب عليه';info('ما لقيتوش.')}};if(!r)f.appendChild(q);f.appendChild(ch);c.appendChild(f);z.appendChild(c)}
  if(!r)delete PV.jlc['c|'+g.k]}).catch(()=>{if(!z.isConnected)return;tete();const c=el('div','pvcard');c.append(el('div','pvmeta','ماقدرتش نوصل للـ wiki دابا.'));const b=el('button','pvb g','🔄 عاود');b.type='button';b.onclick=()=>{z.remove();const n=el('div');bd.insertBefore(n,bd.querySelector('.pvgcs'));jlBloc(n,g,re)};c.appendChild(b);z.appendChild(c)})}
/* une liste */
function jlPage(bd,g,re){const x=PV.gv.jl||{l:PV.gv.bq,i:'📦',c:PV.gv.bq},ef=x.c.startsWith('ef:')&&JL_EF.find(e=>'ef:'+e.k===x.c),top=el('div','pvgtop'),bk=el('button','pvi','‹ '+(x.de?x.de.l:g.n));bk.onclick=()=>{PV.gv=x.de?{k:g.k,bq:x.de.c,jl:x.de}:{k:g.k};re()};top.appendChild(bk);const h=el('h2','pvgh');h.append(x.i+' ',el('bdi',null,x.l));bd.append(top,h);
 const c=el('div','pvcard'),s=el('input'),sc=el('div','pvch jlsc'),box=el('div','bqbx');s.placeholder='🔎 قلب بالسمية';s.setAttribute('aria-label','قلب بالسمية');c.append(s,sc,box);bd.appendChild(c);let D=null,max=90,r0=0;
 const tuile=(y,w)=>{const b=el('button','bqi jli');b.type='button';b.append(jlImg(y),el('span',null,y.n.replace(/\/(Evolution|Hero)$/,'')));b.onclick=()=>ef?jlEfFiche(y):jlOuvre(g,y,x);w.appendChild(b)};
 const dr=()=>{box.innerHTML='';const q=pvgCk(s.value),ok=y=>!q||pvgCk(y.n).includes(q);let n=0;Object.entries(D.G).forEach(([l,L])=>{L=L.filter(ok);if(!L.length)return;n+=L.length;if(l){const t=el('div','pvl bqg',l+' · '+L.length);t.dir='rtl';box.appendChild(t)}const w=el('div','bqgr jlg');L.slice(0,max).forEach(y=>tuile(y,w));box.appendChild(w);if(L.length>max){const b=el('button','pvb g','زيد وريني ('+(L.length-max)+')');b.type='button';b.onclick=()=>{max+=150;dr()};box.appendChild(b)}});
  if(!n)box.appendChild(el('div','pvmeta',s.value?'ما لقيت والو بهاد السمية.':r0?'ختار نوع من الفوق.':'هاد اللائحة خاوية فالـ wiki.'));box.appendChild(bqSource(D.src))};s.oninput=()=>{max=90;if(D)dr()};
 if(ef){sc.remove();const ic=l=>l?l.split(' ')[0]:ef.i;D={G:Object.fromEntries(Object.entries(ef.G).map(([l,L])=>[l,L.map(([n,p,t,tr])=>({n,p,t,l:ef.l,svg:p||tr?()=>jlTerrain(p,tr):()=>{const o=el('span','bqph',ic(l));o.setAttribute('aria-hidden','true');return o}}))])),src:jlEfSrc()};dr();return}
 const va=()=>{box.innerHTML='';box.appendChild(el('div','pvmeta pvow','كنجيب اللائحة…'));const pi=jlImgs(g.wk,x),met=(r,I)=>r.L.forEach(y=>{const b=I&&I[y.n];if(b)y.u=pvgSrc(b)});/* la liste n’attend pas ses images plus de 1,5 s : elles se posent en arrivant */Promise.all([jlUne('p|'+g.wk+'|'+x.c,()=>jlPages(g.wk,x.c)),gwCap(pi,1500)]).then(([r,I])=>{if(!box.isConnected)return;met(r,I);if(!I)pi.then(J=>{if(box.isConnected){met(r,J);dr()}});const serie=!pvgCk(g.wkn||'').includes(pvgCk(g.n))&&!pvgCk(x.c).includes(pvgCk(g.n));D={G:{'':r.L},src:'المصدر: '+(g.wkn||g.wk)+' (Fandom، CC BY-SA)'+(serie?'. ⚠️ هاد الـ wiki يقدر يكون ديال السلسلة كاملة، يقدرو يكونو فيه حوايج من أجزاء أخرى':'')};
  sc.innerHTML='';const S=r.S.filter(n=>!((JL_C[x.k]||[])[2]||[]).includes(n));r0=S.length;S.slice(0,24).forEach(n=>{const b=el('button',null,n);b.type='button';b.dir='ltr';b.onclick=()=>{PV.gv={k:g.k,bq:n,jl:{k:x.k,i:x.i,l:n,c:n,sp:x.sp,de:x}};re()};sc.appendChild(b)});dr()}).catch(()=>{if(!box.isConnected)return;box.innerHTML='';box.appendChild(el('div','pvmeta','ماقدرتش نجيب اللائحة دابا.'));const b=el('button','pvb g','🔄 عاود');b.type='button';b.onclick=va;box.appendChild(b)})};va()}
const jlEfSrc=()=>'المصدر: '+JL_EFS.map(x=>x[0]).join('، ')+' ('+JL_EFD+'، من بعد v6.0). إلا بدلات Konami شي حاجة من بعد، يقدر يكون فرق صغير';
/* fiche : image, chiffres, texte */
function jlCadre(x){document.querySelectorAll('#pv .bqf').forEach(w=>w.remove());const w=el('div','pvs bqf jlf'),p=el('div','pvsp');w.appendChild(p);w.onclick=e=>{if(e.target===w)w.remove()};document.getElementById('pv').appendChild(w);
 p.fin=()=>{const f=el('div','pvf'),k=el('button','pvb g','سد');k.type='button';k.onclick=()=>w.remove();f.appendChild(k);p.appendChild(f)};return p}
function jlEfFiche(y){const p=jlCadre(),h=el('div','bqfh');h.dir='ltr';const t=el('div');t.append(el('h2',null,y.n));if(y.p)t.append(el('div','pvmeta',y.p.split(' ').join(' · ')));h.append(jlImg(y),t);const d=el('p','bqda');d.dir='rtl';pvoBidi(d,y.t);p.append(h,d,bqSource(jlEfSrc()));p.fin()}
function jlOuvre(g,y,x){const p=jlCadre(),h=el('div','bqfh');h.dir='ltr';const im=jlImg(y),t=el('div');t.append(el('h2',null,jlNm(y.n)));h.append(im,t);const at=el('div','pvmeta pvow','كنقرا الصفحة…');p.append(h,at);const n0=()=>p.isConnected;
 jlUne('f|'+g.wk+'|'+y.n+(x.sp?'|s':''),()=>jlFiche(g.wk,y.n,x.sp)).then(F=>{if(!n0()||!PV.d)return;at.remove();
  const z=el('div');p.appendChild(z);let hist=0;const dr=()=>{z.innerHTML='';const V=[...F.B.flatMap(b=>b.L),...(hist?F.H:[])],k=g.wk+'|'+pvgCk(F.n)+(hist?'|h':''),T=V.length?jlTr(k,V):null;let i=0;
   if(F.S.length){const s=el('div','jlst');F.S.forEach(([a,b])=>{const r=el('div');r.dir='ltr';r.append(el('span',null,a),el('b',null,b));s.appendChild(r)});z.appendChild(s)}
   const lig=(b,l)=>{const q=el('p','bqp'),v=T?T[i]:l;i++;pvoDir(q,v);pvoBidi(q,v);b.appendChild(q)};F.B.forEach(b=>{const e=el('div','bqef');if(b.t){const n=el('div','bqkn');n.dir='ltr';n.appendChild(el('b',null,b.t));e.appendChild(n)}b.L.forEach(l=>lig(e,l));z.appendChild(e)});if(hist){const e=el('div','bqef');F.H.forEach(l=>lig(e,l));z.appendChild(e)}
   if(!V.length&&!F.S.length)z.appendChild(el('div','pvmeta','هاد الصفحة ما فيها حتى شرح فالـ wiki.'));
   const f=el('div','jlac');if(V.length&&!T){const b=el('button','pvb g','🗣 شرح ليا بالدارجة');b.type='button';b.onclick=async()=>{b.disabled=true;b.textContent='⏳';try{await jlTrad(k,V,g.n);if(n0()&&PV.d)dr()}catch(e){b.disabled=false;b.textContent='🗣 شرح ليا بالدارجة';info(pvoErr(e))}};f.appendChild(b)}
   if(F.H.length&&!hist){const b=el('button','pvb g','👁 زيد (فيه حرق ديال القصة)');b.type='button';b.onclick=()=>{hist=1;dr()};f.appendChild(b)}if(f.children.length)z.appendChild(f);
   const s=el('a','pvi jla','فتح الصفحة فالـ wiki ↗');s.href='https://'+g.wk+'/wiki/'+encodeURIComponent(F.n.replace(/ /g,'_'));s.target='_blank';s.rel='noopener noreferrer';z.append(bqSource('المصدر: '+(g.wkn||g.wk)+' (Fandom، CC BY-SA)'+(F.d?'، الصفحة تبدلات آخر مرة '+jlJour(F.d):'')),s)};dr();p.fin()}).catch(()=>{if(!n0())return;at.className='pvmeta';at.textContent='ماقدرتش نقرا الصفحة دابا. عاود من هنا شوية.';p.fin()})}
