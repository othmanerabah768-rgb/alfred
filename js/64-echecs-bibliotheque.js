/* Échecs : bibliothèque des ouvertures (onglet « افتتاحات »).
   chess/ouvertures.txt (fait par tools/ouvertures.py) : toutes les ouvertures et variantes nommées de Lichess (CC0), les coups les plus joués
   dans un demi-million de parties, et la note de Stockfish pour chaque position. Lu à la demande, gardé sur le téléphone (cxFile).
   Écrans (pile PV.cxb) : h = liste, f = famille, l = une variante à apprendre, q = la rejouer de tête, x = explorer coup par coup.
   Révisions : X.ln, clé « b<camp> <coups> » (js/18 ne compte que les siennes). Les idées (CXBI) sont écrites et relues à la main, jamais par l’IA. */
/* nom exact ou début du nom -> [nom arabe (familles), idée] ; le plus long début qui convient est montré */
const CXBI={
"King's Pawn Game":['بيدق الملك','e4 كياخد بلاصة فالمركز وكيحل الطريق للفيل وللملكة. من بعد: خرج الحصان والفيل وبيّت بكري.'],
"King's Knight Opening":['حصان الملك','Nf3 كتهاجم البيدق e5 وكتوجد التبييت. الخصم خاصو يحمي البيدق ولا يهاجم e4.'],
"Queen's Pawn Game":['بيدق الملكة','d4 كياخد المركز، والبيدق محمي بالملكة. اللعب غالبا أهدأ من e4، والخطة كتبنى بالشوية.'],
"Sicilian Defense":['الدفاع الصقلي','c5 كتمنع الأبيض يشد المركز بوحدو. غالبا الأبيض كيلعب d4 والأسود كياخد بالبيدق c: الأبيض كيربح السرعة، والأسود كيربح العمود c وبيدق زايد فالمركز.'],
"Sicilian Defense: Najdorf Variation":['','a6 كتمنع الأحصنة والفيل من b5 وكتوجد b5 و e5. من أقوى وأصعب الخطوط: كاين بزاف ما يتحفظ.'],
"Sicilian Defense: Dragon Variation":['','الفيل فـ g7 كيضرب على الطول ديال القطر حتى لـ b2. إلا بيّت الأبيض جهة الملكة، كل واحد كيهاجم الملك ديال لاخر والسرعة هي كلشي.'],
"Sicilian Defense: Alapin Variation":['','c3 كتوجد d4 باش البيدق ياخد بلاصة البيدق. الردود الأحسن هما d5 ولا Nf6. اختيار مزيان إلا ما بغيتيش تحفظ بزاف.'],
"Sicilian Defense: Smith-Morra Gambit":['','الأبيض كيعطي بيدق باش يخرج القطع بالزربة ويشد العمودين c و d. الأسود خاصو يطور بهدوء وما يطمعش.'],
"Sicilian Defense: Closed":['','الأبيض ما كيلعبش d4 دغيا: كيطور بـ Nc3 و g3 و Bg2 ومن بعد كيهاجم جهة الملك بالبيادق.'],
"Sicilian Defense: Scheveningen Variation":['','البيادق فـ d6 و e6 كيحميو المربعات ديال المركز. الأسود صابر، ومن بعد كيلعب على العمود c.'],
"Sicilian Defense: Lasker-Pelikan Variation":['','الأسود كيلعب e5 وكيقبل ضعف فـ d5، وفالمقابل غالبا كيربح لعب نشيط وجوج فيلة.'],
"French Defense":['الدفاع الفرنسي','e6 كتوجد d5 وكتهاجم المركز. البنية صلبة، ولكن الفيل ديال c8 كيبقى محبوس: الأسود كيضرب المركز بـ c5.'],
"French Defense: Advance Variation":['','e5 كتسد المركز وكتعطي للأبيض بلاصة فجهة الملك. الأسود كيهاجم d4 بـ c5 و Nc6 و Qb6.'],
"French Defense: Exchange Variation":['','المركز كيتحل والبنية كتولي متساوية. لعب هادئ: طور دغيا وشد العمود e.'],
"French Defense: Winawer Variation":['','Bb4 كتكلوب الحصان. الأسود كيقدر يعطي الفيل ويخرب البيادق ديال الأبيض، واللعب كيولي حاد.'],
"French Defense: Tarrasch Variation":['','الحصان فـ d2 ما كيخليش الكلوباج بـ Bb4 يخدم، والأبيض كيقدر يحمي المركز بـ c3.'],
"Caro-Kann Defense":['كارو كان','c6 كتوجد d5، والفيل ديال c8 كيقدر يخرج عكس الفرنسي. دفاع صلب وما فيهش بزاف ديال المخاطر.'],
"Caro-Kann Defense: Advance Variation":['','الأبيض كيسد المركز بـ e5. الأسود كيخرج الفيل لـ f5 قبل e6، ومن بعد كيضرب بـ c5.'],
"Caro-Kann Defense: Exchange Variation":['','من بعد التبديل فـ d5 البنية بسيطة. الأبيض كيطور بـ Bd3 و c3، والأسود بـ Nc6 و Nf6.'],
"Scandinavian Defense":['الدفاع الاسكندنافي','الأسود كيهاجم e4 من أول حركة. إلا خدا بالملكة، الأبيض كيلعب Nc3 وكيربح وقت حيت الملكة خاصها تهرب.'],
"Pirc Defense":['دفاع بيرك','الأسود كيخلي الأبيض يشد المركز، كيدير الفيل فـ g7، ومن بعد كيضرب المركز بـ e5 ولا c5.'],
"Modern Defense":['الدفاع الحديث','g6 و Bg7 قبل كلشي. الأسود كيخلي المركز للأبيض وكيهاجمو من بعيد: مرن ولكن خاصك تعرف فوقاش تضرب.'],
"Alekhine Defense":['دفاع أليخين','الحصان كيستدرج البيادق ديال الأبيض للقدام، ومن بعد الأسود كيهاجمهم حيت بعدو على الحماية.'],
"Philidor Defense":['دفاع فيليدور','d6 كتحمي e5 ولكن كتسد على الفيل ديال f8. الأبيض كيلعب d4 باش ياخد المساحة.'],
"Petrov's Defense":['دفاع بيتروف','الأسود ما كيحميش e5: كيهاجم e4. رد البال: من بعد Nxe5 لعب d6 الأول، ماشي Nxe4 ديريكت.'],
"Nimzowitsch Defense":['دفاع نيمزوفيتش','Nc6 من أول حركة كتستنى تشوف المركز ديال الأبيض. d4 كتعطي للأبيض مساحة مزيانة.'],
"Owen Defense":['دفاع أوين','الفيل كيمشي لـ b7 وكيضغط على e4 من بعيد. الأبيض كيشد المركز بـ d4 وكيحمي e4 بـ Bd3.'],
"St. George Defense":['دفاع سان جورج','a6 و b5 كيوجدو الفيل لـ b7. الأسود كيخلي المركز كامل للأبيض.'],
"Italian Game":['الإيطالي','الفيل فـ c4 كيشوف f7، أضعف نقطة عند الأسود. من بعد: c3 و d3 بهدوء، ولا d4 ديريكت، والتبييت.'],
"Italian Game: Evans Gambit":['','الأبيض كيعطي البيدق b4 باش يجر الفيل ويلعب c3 و d4 بالزربة. هجوم قوي إلا ما عرفش الأسود يرد.'],
"Italian Game: Two Knights Defense":['','الأسود كيهاجم e4 بـ Nf6. رد البال من Ng5 لي كتهاجم f7: الرد هو d5.'],
"Italian Game: Two Knights Defense, Fried Liver Attack":['','الأبيض كيضحي بالحصان فـ f7 باش يجر الملك للمركز. باش الأسود ما يطيحش فيها: من بعد exd5 يلعب Na5 بلاصة Nxd5.'],
"Italian Game: Two Knights Defense, Traxler Counterattack":['','الأسود كيخلي f7 وكيهاجم f2 بالفيل. فخ خطير ولكن الأبيض عندو ردود مزيانة: خاص الحساب.'],
"Italian Game: Giuoco Piano":['','الفيلة بجوج برا. الأبيض كيلعب c3 باش يوجد d4 ويشد المركز.'],
"Italian Game: Giuoco Pianissimo":['','d3 كتحمي e4 وكتخلي اللعب هادئ. بيّت، طور، ومن بعد وجد d4.'],
"Ruy Lopez":['الإسباني','الفيل كيضغط على الحصان لي كيحمي e5. الأبيض كيبني بالشوية: التبييت، Re1، c3 ومن بعد d4.'],
"Ruy Lopez: Berlin Defense":['','Nf6 كتهاجم e4 ديريكت. مشهورة بالصلابة: فبزاف ديال الخطوط الملكات كيتبدلو بكري.'],
"Ruy Lopez: Morphy Defense":['','a6 كتسول الفيل: واش غادي ترجع ولا تاخد؟ إلا رجع لـ a4، الأسود عندو b5 فأي وقت.'],
"Ruy Lopez: Exchange Variation":['','الأبيض كياخد الحصان وكيخلي للأسود بيادق مضاعفة، والأسود كيربح جوج فيلة.'],
"Scotch Game":['الاسكتلندي','d4 كتحل المركز بكري. من بعد exd4 و Nxd4 الأبيض عندو مساحة، والأسود كيرد بـ Nf6 ولا Bc5.'],
"Scotch Game: Scotch Gambit":['','الأبيض ما كيرجعش البيدق دغيا: كيخرج الفيل لـ c4 ويهاجم f7.'],
"Vienna Game":['لعبة فيينا','Nc3 كتحمي e4 وكتخلي الطريق ديال f4 محلول. الأسود كيرد بـ Nf6 ومن بعد d5.'],
"Vienna Game: Vienna Gambit":['','f4 كتهاجم المركز. الرد المزيان ديال الأسود هو d5، ماشي ياخد فـ f4.'],
"Bishop's Opening":['افتتاح الفيل','الفيل كيخرج قبل الحصان وكيشوف f7. الأسود كيلعب Nf6 وكيهاجم e4.'],
"Center Game":['لعبة المركز','d4 كتحل المركز دغيا، ولكن إلا خدا الأبيض بالملكة، Nc6 كتطردها والأسود كيربح وقت.'],
"Danish Gambit":['الغامبي الدنماركي','الأبيض كيعطي بيدق ولا جوج باش الفيلة يشوفو جهة الملك. الأسود كيقدر يرجع بيدق بـ d5 ويرتاح.'],
"King's Gambit Accepted":['غامبي الملك المقبول','الأسود خدا البيدق f4. الأبيض كيلعب Nf3 باش يحبس Qh4+، كيشد المركز وكيهاجم على العمود f.'],
"King's Gambit Declined":['غامبي الملك المرفوض','الأسود ما كياخدش البيدق: كيطور بـ Bc5 لي كتحبس التبييت، ولا كيهاجم المركز بـ d5.'],
"King's Gambit":['غامبي الملك','الأبيض كيعطي f4 باش يبعد البيدق e5 ويحل العمود f. هجومي بزاف، ولكن الملك ديالو كيتعرى.'],
"Four Knights Game":['أربعة أحصنة','التطوير الكلاسيكي: كاع الأحصنة برا. من بعد الأبيض كيختار بين Bb5 و d4.'],
"Three Knights Opening":['ثلاثة أحصنة','Nc3 كتحمي e4. إلا لعب الأسود Nf6 كتولي أربعة أحصنة.'],
"Ponziani Opening":['افتتاح بونزياني','c3 كتوجد d4، ولكن كتاخد المربع ديال الحصان. الأسود كيرد بـ Nf6 ولا d5.'],
"Elephant Gambit":['غامبي الفيل (Elephant)','الأسود كيعطي بيدق باش يهاجم المركز دغيا. إلا خدا الأبيض ولعب بهدوء، كيبقى عندو تفوق.'],
"Latvian Gambit":['الغامبي اللاتفي','بحال غامبي الملك ولكن بالأسود: خطير على الملك ديالو. Nxe5 هي الرد القوي.'],
"Queen's Gambit":['غامبي الملكة','c4 كتهاجم d5 من الجنب. ماشي تضحية بصح: إلا خدا الأسود البيدق، الأبيض غالبا كيرجعو.'],
"Queen's Gambit Declined":['غامبي الملكة المرفوض','الأسود كيحمي المركز، غالبا بـ e6. صلب بزاف، والمشكل الوحيد هو الفيل ديال c8 لي كيبقى مسدود.'],
"Queen's Gambit Declined: Exchange Variation":['','من بعد cxd5 exd5 الأبيض كيقدر يدفع البيادق b و a باش يخلق ضعف فجهة الملكة.'],
"Queen's Gambit Accepted":['غامبي الملكة المقبول','الأسود كياخد c4، ولكن ما خاصوش يشد فالبيدق بزز: كيرجعو، كيطور، وكيضرب المركز بـ c5.'],
"Slav Defense":['الدفاع السلافي','c6 كتحمي d5 بلا ما تسد على الفيل ديال c8. صلب، وكيخلي الأسود يهدد ياخد c4 بصح.'],
"Semi-Slav Defense":['نصف السلافي','c6 و e6 بجوج: المركز محمي مزيان، ومن بعد الأسود كيحرر راسو بـ dxc4 و b5 ولا بـ e5.'],
"Tarrasch Defense":['دفاع طاراش','الأسود كيلعب c5 وكيقبل بيدق معزول فـ d5، وكيربح قطع نشيطة.'],
"Indian Defense":['الدفاعات الهندية','Nf6 كتمنع e4 وكتخلي الأسود يختار من بعد: g6 ولا e6 ولا c5.'],
"King's Indian Defense":['الهندي ديال الملك','الأسود كيخلي الأبيض يبني مركز كبير، ومن بعد كيضربو بـ e5 ولا c5. بزاف ديال المرات الأبيض كيلعب جهة الملكة والأسود كيهاجم الملك.'],
"Nimzo-Indian Defense":['نيمزو هندي','Bb4 كتكلوب الحصان وكتحكم فـ e4. الأسود كيقدر يعطي الفيل باش يضاعف البيادق فـ c.'],
"Queen's Indian Defense":['الهندي ديال الملكة','b6 و Bb7 باش الفيل يتحكم فـ e4. دفاع هادئ وصلب.'],
"Bogo-Indian Defense":['بوغو هندي','الشاه Bb4+ كيسهل التطوير: الأسود كيبدل الفيل ولا كيرجعو، ومن بعد كيبيّت.'],
"Grünfeld Defense":['دفاع غرونفيلد','الأسود كيضرب المركز بـ d5. الأبيض كيبني مركز كبير، والأسود كيهاجمو بالفيل g7 وبـ c5.'],
"Benoni Defense":['دفاع بينوني','c5 كتهاجم d4. إلا زاد الأبيض لـ d5، اللعب كيولي غير متوازن والأسود كيلعب جهة الملكة.'],
"Benko Gambit":['غامبي بينكو','الأسود كيعطي بيدق باش يحل العمودين a و b لأطوارو. الضغط كيبقى حتى للفينال.'],
"Dutch Defense":['الدفاع الهولندي','f5 كتحكم فـ e4 وكتوجد هجوم على الملك، ولكن كتضعف القطر ديال الملك الأسود.'],
"Catalan Opening":['الكاتالاني','الفيل فـ g2 كيضغط على القطر الطويل، على d5 و b7. الأبيض كيقبل يعطي c4 لواحد الوقت.'],
"London System":['لندن','نفس البنية ديما: d4 و Bf4 و e3 و c3. الفيل كيخرج قبل e3. ساهلة للتعلم وما فيهاش بزاف ديال الحفظ.'],
"Queen's Pawn Game: Accelerated London System":['','الفيل كيخرج لـ f4 من الحركة الثانية، ومن بعد e3 و c3. الأسود أحسن ليه يضرب المركز بـ c5.'],
"Rapport-Jobava System":['لندن ديال جوبافا','Nc3 و Bf4 بجوج: الحصان كيقدر ينقز لـ b5 ويهدد c7. الأسود خاصو يرد البال لديك النقطة.'],
"Trompowsky Attack":['هجوم طرومبوفسكي','Bg5 من الحركة الثانية كيهدد ياخد الحصان ويخرب البيادق، وكيخرج الخصم من لي حافظ.'],
"Torre Attack":['هجوم طوري','Bg5 مع Nf3 و e3 و c3: بنية ساهلة بحال لندن، والفيل كيضغط على الحصان f6.'],
"Colle System":['نظام كولي','d4 و e3 و Bd3 و c3، ومن بعد الأبيض كيوجد e4. ساهل، ولكن الفيل ديال c1 كيخرج معطل.'],
"Blackmar-Diemer Gambit":['غامبي بلاكمار ديمر','الأبيض كيعطي بيدق باش يحل العمودين e و f ويهاجم. إلا دافع الأسود مزيان، البيدق الزايد كيبقى ليه.'],
"Englund Gambit":['غامبي إنغلوند','الأسود كيعطي e5 وكيعول على فخ بالملكة فـ b4 و b2. إلا عرف الأبيض يرد، التفوق ديالو كبير.'],
"English Opening":['الافتتاح الإنجليزي','c4 كتحكم فـ d5 من الجنب. مرن: يقدر يولي بحال صقلي مقلوب، ولا يرجع لخطوط d4.'],
"Zukertort Opening":['افتتاح زوكرطورط (Nf3)','Nf3 كتمنع e5 وما كتكشفش الخطة. من بعد يقدر يولي d4 ولا c4 ولا g3.'],
"Réti Opening":['افتتاح ريتي','c4 كتهاجم d5 بلا ما يحط الأبيض البيادق ديالو فالمركز، والفيل كيمشي لـ g2.'],
"King's Indian Attack":['الهجوم الهندي ديال الملك','Nf3 و g3 و Bg2 و d3 و التبييت: نفس البنية ضد بزاف ديال الدفاعات، ومن بعد e4.'],
"Bird Opening":['افتتاح بيرد','f4 كتحكم فـ e5، ولكن كتعري الملك شوية. رد البال من غامبي From لي هو e5.'],
"Nimzo-Larsen Attack":['هجوم نيمزو لارسن','b3 و Bb2: الفيل كيضغط على e5 و g7 من بعيد.'],
"Polish Opening":['الافتتاح البولوني (b4)','b4 و Bb2: كياخد بلاصة جهة الملكة. رد البال: e5 كتكشف البيدق b4 للفيل.'],
"Grob Opening":['افتتاح غروب (g4)','g4 كتضعف الملك وكتعطي للأسود المركز بـ d5. فيه أفخاخ، ولكن الأبيض كيخرج خاسر شوية.'],
"Hungarian Opening":['الافتتاح المجري (g3)','g3 و Bg2 ومن بعد كيختار الأبيض الخطة: مرن وهادئ.'],
"Van Geet Opening":['افتتاح فان خيت (Nc3)','الحصان كيخرج الأول وكيتحكم فـ d5 و e4، ولكن كيسد على البيدق c.'],
"Van't Kruijs Opening":['افتتاح e3','e3 حركة هادئة، ولكن الأسود كياخد المركز بـ e5 ولا d5 بلا مشاكل.'],
"Horwitz Defense":['دفاع هورفيتز (e6)','e6 كتخلي الطريق محلول: من بعد يقدر يولي فرنسي، هولندي، ولا نيمزو هندي.'],
"Old Indian Defense":['الهندي القديم','الأسود كيلعب d6 و e5 والفيل كيبقى فـ e7: صلب ولكن ضيق شوية.'],
"English Defense":['الدفاع الإنجليزي','b6 و Bb7 كيضغطو على e4 من بعيد، والأسود كيخلي المركز للأبيض.'],
"Mieses Opening":['افتتاح ميزيس (d3)','d3 هادئة وضيقة شوية: الأسود كياخد المركز بـ e5 ولا d5.'],
"Neo-Grünfeld Defense":['نيو غرونفيلد','بحال غرونفيلد ولكن الحصان ديال الأبيض ماشي فـ c3، وغالبا كيدير الفيل فـ g2.'],
"Bongcloud Attack":['هجوم بونكلاود','الملك خارج فالحركة الثانية: مزاح ديال الأنترنيت، ما تعولش عليها. كتخسر التبييت.']
};
const CXBD={L:null,F:null,N:null,p:null};
const cxbN=t=>String(t).normalize('NFD').replace(/[\u0300-\u036f\u064b-\u0652]/g,'').toLowerCase().replace(/['’]/g,'').replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/[^a-z0-9\u0621-\u064a]+/g,' ').trim();
/* CXBD.L : positions ; CXBD.N : nom -> numéros de ligne (le plus court d’abord) ; CXBD.F : familles, la plus jouée d’abord */
function cxbLire(t){const L=[];t.split('\n').forEach(l=>{if(!l||l[0]==='#')return;const a=l.split('|');L.push({i:L.length,p:+a[0],u:a[1],cp:+a[2],n:+a[3],w:a[4],b:a[5],bm:a[6].split(' ')[0],pv:a[6]?a[6].split(' '):[],eco:a[7],nom:a[8],ch:a[9]?a[9].split(' ').map(x=>{const y=x.split(':');return [y[0],+y[1],+y[2]]}):[]})});
if(L.length<5000)throw new Error('ouvertures : fichier coupé');
L.forEach(x=>{x.k=x.p<0?0:null});const ply=x=>x.k!==null?x.k:x.k=ply(L[x.p])+1;L.forEach(ply);
const N=new Map();L.forEach(x=>{if(x.nom){const a=N.get(x.nom);a?a.push(x.i):N.set(x.nom,[x.i])}});N.forEach(a=>a.sort((i,j)=>L[i].k-L[j].k||L[j].n-L[i].n));
const M=new Map();N.forEach((a,nom)=>{const k=cxbFam(nom),f=M.get(k)||{k,L:[],r:a[0]};f.L.push(nom);const r=L[f.r],q=L[a[0]];if(q.k<r.k||q.k===r.k&&q.n>r.n)f.r=a[0];M.set(k,f)});
const F=[...M.values()];F.forEach(f=>{f.n=L[f.r].n;f.me=cxOpBy(f.k);f.s=cxbN(f.k+' '+((CXBI[f.k]||[])[0]||''));f.L.sort((x,y)=>L[N.get(y)[0]].n-L[N.get(x)[0]].n)});F.sort((a,b)=>b.n-a.n);Object.assign(CXBD,{L,N,F})}
const cxbFam=n=>n.split(':')[0].split(',')[0].trim();
function cxbCharge(){if(CXBD.L)return Promise.resolve();return CXBD.p=CXBD.p||(async()=>{try{cxbLire(await(await cxFile('chess/ouvertures.txt')).text())}finally{CXBD.p=null}})()}
const cxbAr=k=>(CXBI[k]||[])[0]||'';
function cxbIdee(nom){let t=nom;for(;;){if(CXBI[t])return CXBI[t][1];const i=Math.max(t.lastIndexOf(', '),t.lastIndexOf(': '));if(i<0)return '';t=t.slice(0,i)}}
/* coups depuis le début jusqu’à une position */
function cxbCoups(i){const o=[];for(let x=CXBD.L[i];x.p>=0;x=CXBD.L[x.p])o.push(x.u);return o.reverse()}
/* numéro de la position après ces coups, ou -1 hors de l’arbre */
function cxbVa(U){let i=0;for(const u of U){const c=CXBD.L[i].ch.find(c=>c[0]===u);if(!c)return -1;i=c[1]}return i}
/* ce qu’un coup fait perdre, en % de chances de gain, pour le camp qui joue */
function cxbPerte(i,j){const L=CXBD.L,s=L[i].k%2?-1:1,b=L[i].ch.find(c=>c[0]===L[i].bm),m=Math.max(L[i].cp*s,b?L[b[1]].cp*s:-1e5);return L[i].bm&&L[i].bm===(L[i].ch.find(c=>c[1]===j)||[])[0]?0:Math.max(0,cxWp(m)-cxWp(L[j].cp*s))}
const cxbTag=d=>d>=15?[cxI('??')+' غلطة كبيرة','x']:d>=10?[cxI('?')+' ضعيفة','x']:d>=5?[cxI('?!')+' ماشي الأحسن','m']:null;
/* coup à jouer dans une position : préféré (f, systèmes) s’il est bon, sinon le plus joué parmi les bons, sinon celui de Stockfish */
function cxbCoup(i,me,f){const x=CXBD.L[i],bon=c=>cxbPerte(i,c[1])<4,mien=(x.k%2===0)===(me===1);if(f&&mien)for(const u of f){const c=x.ch.find(c=>c[0]===u);if(c&&bon(c))return u}
const c=x.ch.find(c=>c[2]>=20&&bon(c))||x.ch.find(c=>c[0]===x.bm)||x.ch.find(bon);return c?c[0]:''}
/* suite d’une ligne : au moins 10 demi-coups, et toujours un coup du joueur à la fin. R : coups déjà choisis (répertoire) */
function cxbSuite(U,me,f,R){const V=U.slice(),fin=()=>(V.length%2===1)===(me===1);let i=cxbVa(V);
while(i>=0&&V.length<40&&(V.length<10||!fin())){const x=CXBD.L[i],u=R&&(x.k%2===0)===(me===1)&&R.get(i)||cxbCoup(i,me,f),c=u&&x.ch.find(c=>c[0]===u);if(c){V.push(c[0]);i=c[1]}else{V.push(...x.pv.slice(0,V.length<10?Math.max(1,11-V.length):1));i=-1}}
while(V.length>1&&!fin())V.pop();return V}
const cxbId=(me,U)=>'b'+me+' '+U.join(' ');
const cxbLn=()=>Object.keys(cxOp().ln).filter(k=>/^b-?1 /.test(k));
const cxbDue=()=>{const X=cxOp();return cxbLn().filter(k=>X.ln[k].due<=cxDay()).sort((a,b)=>X.ln[a].due<X.ln[b].due?-1:1)};
const cxbSu=nom=>{const X=cxOp(),U=cxbCoups(CXBD.N.get(nom)[0]);return X.ln[cxbId(1,U)]||X.ln[cxbId(-1,U)]};
const cxbEtat=cp=>{const w=cxWp(cp);return Math.abs(cp)>9000?(cp>0?'الأبيض كيدير مات':'الأسود كيدير مات'):w>=88?'الأبيض رابح بوضوح':w>=65?'الأبيض أحسن بزاف':w>=55?'الأبيض أحسن شوية':w>45?'الموقف متعادل تقريبا':w>35?'الأسود أحسن شوية':w>12?'الأسود أحسن بزاف':'الأسود رابح بوضوح'};
/* « 1. e4 e5 2. Nf3 » en figurines ; ext = premier coup ajouté */
function cxbSan(U){let s=cxNew();const o=[];for(const u of U){const m=cxParse(s,u);if(!m)break;o.push(cxSan(s,m));s=cxMake(s,m)}return o}
function cxbTexte(U){return cxI(cxbSan(U).map((x,i)=>(i%2?'':(i/2+1)+'.\u00a0')+x.replace(/-/g,'\u2011')).join(' '))}
/* ---- navigation : pile d’écrans, le bouton retour du téléphone la remonte (js/11) ---- */
const cxbP=()=>PV.cxb&&PV.cxb.length?PV.cxb:PV.cxb=[{v:'h'}];
function cxbGo(v,re){cxbP().push(v);re();const c=$('#pv .pvc');if(c)c.scrollTop=0}
function cxbRetour(){if(PV.cxs!=='ouv'||cxbP().length<2)return false;PV.cxb.pop();PV.rr();return true}
/* ouvre la bibliothèque depuis le nom donné par Chess.com */
function cxbOuvre(nom,re){PV.cxs='ouv';PV.cxm=null;PV.cxb=[{v:'h',q:nom.replace(/\b(Opening|Game)$/,'').trim()}];re()}
function pvCxOuv(box,re){const w=el('div','pvch cxt cxb th-'+((PV.d.chess||{}).th||'vert'));w.dir='rtl';box.appendChild(w);
if(!CXBD.L){w.appendChild(el('div','chst','⏳ كنوجد الافتتاحات…'));cxbCharge().then(()=>{if(w.isConnected)re()},()=>{if(!w.isConnected)return;w.innerHTML='';const b=el('button','pvb','🔄 عاود جرب');b.onclick=re;w.append(el('div','chp','خاصك الإنترنت أول مرة باش يتحملو الافتتاحات. من بعد كيخدمو بلا إنترنت.'),b)});return}
const S=cxbP(),v=S[S.length-1];if(S.length>1){const bk=el('button','pvb g','→ الرجوع');bk.onclick=()=>cxbRetour();w.appendChild(bk)}
({h:cxbHome,f:cxbFamille,l:cxbLigne,q:cxbQuiz,x:cxbExplore,rp:cxrPage,rc:cxrChoix,dv:cxrDev})[v.v](w,re,v)}
/* une ligne de liste : titre, sous-titre, valeur */
function cxbRow(to,t,s,val,f,lat){const b=el('button','cxbr'),d=el('span'),n=el('b',null,t);b.type='button';if(lat)n.dir='ltr';d.appendChild(n);if(s){const m=el('small',null,s);m.dir='auto';d.appendChild(m)}b.append(d,el('em',null,val||''));b.onclick=f;to.appendChild(b);return b}
/* liste montrée par morceaux */
function cxbListe(w,A,n,f){const c=el('div','pvcard cxbl');w.appendChild(c);let k=0;const plus=()=>{A.slice(k,k+n).forEach(x=>f(c,x));k+=n;if(k<A.length){const b=el('button','pvb g','زيد ('+(A.length-k)+')');b.type='button';b.onclick=()=>{b.remove();plus()};c.appendChild(b)}};plus();return c}
const cxbNb=n=>alNb(n,'تفريعة وحدة','جوج تفريعات','تفريعات','تفريعة');
function cxbHome(w,re,v){const {F,N}=CXBD,due=cxbDue(),kn=cxbLn().length,c=el('div','pvcard');
c.append(el('div','chst','📚 جميع الافتتاحات'),el('div','chml',F.length+' افتتاح و '+N.size+' تفريعة بالسمية ديالها'+(kn?' · تعلمتي '+kn:'')));
if(due.length){const b=el('button','pvb cxgo','🔁 راجع ('+due.length+')');b.onclick=()=>cxbGo({v:'q',id:due[0],rv:1},re);c.appendChild(b)}
const x=el('button','pvb'+(due.length?' g':' cxgo'),'🗺 استكشف حركة بحركة');x.onclick=()=>cxbGo({v:'x',p:[]},re);c.appendChild(x);w.appendChild(c);cxrCarte(w,re);
const i=el('input');i.type='search';i.dir='auto';i.placeholder='قلب: الصقلي، Najdorf، B90…';i.setAttribute('aria-label','قلب على افتتاح');i.value=v.q||'';w.appendChild(i);
const ch=el('div','chr'),L=el('div');[['','الكل'],['1','⚪ كيختارها الأبيض'],['-1','⚫ كيختارها الأسود'],['a','✅ تعلمتهم']].forEach(([k,l])=>{if(k==='a'&&!kn)return;const b=el('button','chc'+((v.c||'')===k?' on':''),l);b.type='button';b.onclick=()=>{v.c=k;[...ch.children].forEach(z=>z.classList.toggle('on',z===b));dr()};ch.appendChild(b)});w.append(ch,L);
const fam=(to,f)=>cxbRow(to,cxbAr(f.k)||f.k,cxbAr(f.k)?f.k:cxbTexte(cxbCoups(f.r)),String(f.L.length),()=>cxbGo({v:'f',k:f.k},re),!cxbAr(f.k));
const dr=()=>{L.innerHTML='';v.q=i.value;const q=cxbN(i.value),c=v.c||'';
if(c==='a'&&!q){const X=cxOp();cxbListe(L,cxbLn(),20,(to,id)=>{const t=X.ln[id];cxbRow(to,t.n||'',(id[1]==='-'?'⚫ ':'⚪ ')+(t.iv>=4?'محفوظة':t.due<=cxDay()?'وقت المراجعة':'المراجعة '+cxI(t.due.slice(8)+'/'+t.due.slice(5,7))),t.iv>=4?'🏆':'',()=>cxbGo({v:'l',p:id.replace(/^b-?1 /,'').split(' '),n:t.n,me:id[1]==='-'?-1:1},re),true)});return}
const G=F.filter(f=>c!=='1'&&c!=='-1'||f.me===+c);if(!q){cxbListe(L,G,20,fam);return}
const W=q.split(' '),ok=s=>W.every(x=>(' '+s).includes(' '+x)||x.length>3&&s.includes(x)),fs=G.filter(f=>ok(f.s)),ns=[];
if(/^[a-e]\d\d?$/.test(q)&&q.length>1)N.forEach((a,n)=>{if(a.some(j=>CXBD.L[j].eco.toLowerCase().startsWith(q)))ns.push(n)});
else if(q.length>1)G.forEach(f=>f.L.forEach(n=>{if(!fs.includes(f)&&ok(f.s+' '+cxbN(n)))ns.push(n)}));
if(fs.length)cxbListe(L,fs,10,fam);if(ns.length){ns.sort((a,b)=>CXBD.L[N.get(b)[0]].n-CXBD.L[N.get(a)[0]].n);L.appendChild(el('div','chml',cxbNb(ns.length)));cxbListe(L,ns,20,(to,n)=>cxbVar(to,n,n,re))}
if(!fs.length&&!ns.length)L.appendChild(el('div','chp','ما لقيتش هاد السمية. جرب السمية بالإنجليزية، ولا الكود بحال B90.'))};
i.oninput=dr;dr()}
/* une variante dans une liste ; t = le nom montré */
function cxbVar(to,nom,t,re){const x=CXBD.L[CXBD.N.get(nom)[0]],s=cxbSu(nom);return cxbRow(to,t,cxbTexte(cxbCoups(x.i)),s?(s.iv>=4?'🏆':'✅'):x.eco,()=>cxbGo({v:'l',p:cxbCoups(x.i),n:nom},re),true)}
function cxbFamille(w,re,v){const f=CXBD.F.find(f=>f.k===v.k);if(!f){PV.cxb=null;re();return}const r=CXBD.L[f.r],U=cxbCoups(f.r),c=el('div','pvcard'),bh=el('div','chbw'),id=(CXBI[f.k]||[])[1];
if(cxbAr(f.k))c.appendChild(el('h3','chh',cxbAr(f.k)));const en=el('div','cxben',f.k);en.dir='ltr';c.append(en,bh,el('div','chml',cxbTexte(U)));let s=cxNew(),lm=null;U.forEach(u=>{lm=cxParse(s,u);s=cxMake(s,lm)});bh.appendChild(cxBoard(s,{flip:f.me===-1,lm}));
if(id)c.appendChild(el('div','chp','💡 \u200F'+id));c.appendChild(el('div','chml cxbe',cxbEtat(r.cp)+(r.n>=20?'\n'+cxbRes(r):'')));
const a=el('button','pvb cxgo','▶ تعلم الخط الأساسي'),x=el('button','pvb g','🗺 استكشف من هنا');a.onclick=()=>cxbGo({v:'l',p:U,n:r.nom},re);x.onclick=()=>cxbGo({v:'x',p:U,me:f.me},re);c.append(a,x);cxrBouton(c,re,f.me,r.nom,U);w.appendChild(c);
/* « Famille: Variante, Sous-variante » : une entrée par variante, qui s’ouvre sur ses sous-variantes */
const G=new Map();f.L.forEach(n=>{if(n===r.nom)return;const t=n.slice(f.k.length).replace(/^[:,]\s*/,''),g=t.split(', ')[0]||n;if(!G.has(g))G.set(g,[]);G.get(g).push([n,t])});if(!G.size)return;
w.appendChild(el('h3','chh','التفريعات ('+[...G.values()].reduce((a,g)=>a+g.length,0)+')'));v.o=v.o||{};
cxbListe(w,[...G],v.o._?999:25,(to,[g,A])=>{if(A.length===1){cxbVar(to,A[0][0],A[0][1],re);return}
const su=A.filter(([n])=>cxbSu(n)).length,h=cxbRow(to,g,cxbNb(A.length)+(su?' · تعلمتي '+su:''),'',()=>{v.o[g]=v.o[g]?0:1;if(v.o[g])v.o._=1;mt()},true),d=el('div','cxbs');to.appendChild(d);
const mt=()=>{const on=!!v.o[g];h.setAttribute('aria-expanded',on);h.lastChild.textContent=on?'−':'+';d.innerHTML='';if(on)A.sort((x,y)=>x[1].length-y[1].length||0).sort((x,y)=>(y[1]===g)-(x[1]===g)).forEach(([n,t])=>cxbVar(d,n,t===g?g:t.slice(g.length).replace(/^,\s*/,''),re))};mt()})}
const cxbRes=x=>'الربح فـ Lichess: ⚪ '+cxI(x.w+'%')+' · ⚫ '+cxI(x.b+'%');
/* échiquier qu’on fait avancer ; dr(k) après chaque pas */
function cxbPas(host,U,me,k,suite){const H=[cxNew()],M=U.map(u=>{const m=cxParse(H[H.length-1],u);H.push(cxMake(H[H.length-1],m));return m}),bh=el('div','chbw'),ct=el('div','chr cxctl');host.append(bh,ct);
const dr=()=>{const s=H[k];bh.innerHTML='';bh.appendChild(cxBoard(s,{flip:me===-1,lm:k?M[k-1]:null,ck:cxIn(s)?s.b.indexOf(6*s.t):-1}));B.forEach(([b,,f])=>b.disabled=f());suite(k)};
const B=[['⏮',()=>{k=0},()=>k===0],['◀',()=>{k--},()=>k===0],['▶',()=>{k++},()=>k===U.length],['⏭',()=>{k=U.length},()=>k===U.length]].map(([t,f,d])=>{const b=el('button','chc big',t);b.type='button';b.setAttribute('aria-label',{'⏮':'البداية','◀':'الحركة لي قبل','▶':'الحركة الجاية','⏭':'الآخر'}[t]);b.onclick=()=>{if(d())return;f();dr()};ct.appendChild(b);return [b,f,d]});ct.style.direction='ltr';
return {va(n){k=n;dr()},dr,H,M}}
function cxbLigne(w,re,v){const X=cxOp(),i=cxbVa(v.p),x=i>=0?CXBD.L[i]:null,nom=v.n||(x&&x.nom)||'',fk=cxbFam(nom);const U=v.p,mat=x&&!x.bm;v.me=mat?(U.length%2?1:-1):v.me||cxOpBy(nom);const t=X.ln[cxbId(v.me,U)],V=v.me===(v.Vm=v.Vm||v.me)&&v.V||t&&t.v||cxbSuite(U,v.me),c=el('div','pvcard');w.appendChild(c);
if(cxbAr(fk))c.appendChild(el('div','cxoh',cxbAr(fk)));const en=el('div','cxben',nom);en.dir='ltr';c.appendChild(en);
const sd=el('div','chr');if(!mat)[[1,'⚪ كنلعب بالأبيض'],[-1,'⚫ كنلعب بالأسود']].forEach(([m,l])=>{const b=el('button','chc'+(v.me===m?' on':''),l);b.type='button';b.onclick=()=>{if(v.me===m)return;v.me=m;re()};sd.appendChild(b)});c.appendChild(sd);
const h=el('div'),mv=el('div','cxbm'),tx=el('div','chml'),sn=cxbSan(V);mv.dir='ltr';c.append(h,mv,tx);
const P=cxbPas(h,V,v.me,0,k=>{[...mv.querySelectorAll('button')].forEach((b,j)=>b.classList.toggle('on',j===k-1));const j=cxbVa(V.slice(0,k)),y=j>=0?CXBD.L[j]:null;
tx.textContent=!k?'ورك على ▶ وشوف الحركات وحدة بوحدة':(y&&y.nom?cxI(y.nom)+' · ':'')+(y?cxbEtat(y.cp):'')+(k>U.length?(y?' · ':'')+'تكملة مقترحة':'')});
V.forEach((u,j)=>{if(j%2===0)mv.appendChild(el('i',null,(j/2+1)+'.'));const b=el('button',j>=U.length?'ex':'',sn[j]);b.type='button';b.onclick=()=>P.va(j+1);mv.appendChild(b)});
P.dr();const id=cxbIdee(nom);if(id)c.appendChild(el('div','chp','💡 \u200F'+id));
if(V.length>U.length)c.appendChild(el('div','chml','الحركات الباهتين زدتهم أنا: الأكثر لعبا من بين المزيانين، ولا اختيار Stockfish.'));
const last=x&&x.p>=0?cxbPerte(cxbVa(U.slice(0,-1)),i):0,tg=cxbTag(last);if(tg)c.appendChild(el('div','chp','⚠ الحركة الأخيرة ديال هاد التفريعة ('+cxI(sn[U.length-1])+') عند Stockfish: '+tg[0]+'. مزيان تعرفها باش تعرف ترد عليها.'));
const b=el('button','pvb cxgo','🧠 دابا من راسي');b.onclick=()=>cxbGo({v:'q',id:cxbId(v.me,U),n:nom,V},re);w.appendChild(b);
if(t)w.appendChild(el('div','chml',t.iv>=4?'🏆 هاد الخط صافي محفوظ.':'📅 المراجعة الجاية: '+(t.due<=cxDay()?'دابا':cxI(t.due.slice(8)+'/'+t.due.slice(5,7)))));
const g=el('button','pvb g','🗺 كمل من هنا حركة بحركة');g.onclick=()=>cxbGo({v:'x',p:U,me:v.me},re);w.appendChild(g);cxrStock(w,V,v.me,nom,re);cxrBouton(w,re,v.me,nom,U);
if(U.length){const s=P.H[U.length-1];cxProf(w,{s,pm:'',bm:U[U.length-1]})}
const al=(CXBD.N.get(nom)||[]).filter(j=>j!==i);if(al.length){w.appendChild(el('h3','chh','طرق خرين بنفس السمية'));cxbListe(w,al,8,(to,j)=>cxbRow(to,cxbTexte(cxbCoups(j)),'',CXBD.L[j].eco,()=>{const S=cxbP();S[S.length-1]={v:'l',p:cxbCoups(j),n:nom,me:v.me};re()},true))}}
/* rejouer de tête ; v.rv = on enchaîne les révisions */
function cxbQuiz(w,re,v){const X=cxOp(),me=v.id[1]==='-'?-1:1,U=v.id.replace(/^b-?1 /,'').split(' '),i=cxbVa(U),nom=v.n||(X.ln[v.id]||{}).n||(i>=0?CXBD.L[i].nom:''),V=v.V||(X.ln[v.id]||{}).v||cxbSuite(U,me),host=el('div'),ft=el('div'),en=el('div','cxben',nom);en.dir='ltr';w.append(en,host,ft);
const jeu=()=>{ft.innerHTML='';cxbJeu(host,v.id,V,nom,null,()=>{const t=X.ln[v.id],c=el('div','pvcard'),id=cxbIdee(nom),d=v.rv?cxbDue()[0]:null;
if(id)c.appendChild(el('div','chp','💡 \u200F'+id));c.appendChild(el('div','chml',cxbQuand(t)));
/* la suite : la ligne suivante du répertoire, la révision d’après, sinon la variante la plus jouée de la même famille pas encore apprise */
const f=CXBD.F.find(f=>f.k===cxbFam(nom)),rl=!d&&!v.rv&&cxrLigne(v.id)?cxrPlan(cxrSlot(me,U)).L.find(l=>!X.ln[l.id]):null,nx=rl?rl.n:!d&&!v.rv&&f?f.L.find(n=>n!==nom&&!cxbSu(n)):null,b=el('button','pvb cxgo',d?'🔁 الموالي':nx?'التفريعة الجاية ◀':'→ الافتتاحات');
b.onclick=()=>{const S=cxbP();if(d){S.pop();cxbGo({v:'q',id:d,rv:1},re)}else if(nx){S.pop();if(S[S.length-1].v==='l')S.pop();if(rl)cxrVa(rl,re);else cxbGo({v:'l',p:cxbCoups(CXBD.N.get(nx)[0]),n:nx},re)}else{PV.cxb=null;re()}};
const a=el('button','pvb g','🔁 عاودو');a.onclick=jeu;ft.innerHTML='';ft.append(b);if(nx){const z=el('div','chml',cxI(nx));ft.append(z)}ft.append(a);cxrStock(ft,V,me,nom,re);ft.append(c)})};jeu()}
/* rejouer une ligne et noter la révision ; les coups sont gardés (v) pour que la révision redemande les mêmes */
function cxbJeu(host,id,V,nom,fait,fin){const X=cxOp(),s=cxNew(),me=id[1]==='-'?-1:1;cxSolve(host,me===1?{s,sol:V,book:1}:{s,pre:V[0],sol:V.slice(1),book:1},ok=>{const t=X.ln[id]=X.ln[id]||{iv:0,due:cxDay(),n:nom};t.v=V;if(!ok||t.due<=cxDay())cxMyDone(t,ok);if(fait)fait(ok)},fin)}
const cxbQuand=t=>t.iv>=4?'🏆 هاد الخط صافي محفوظ.':'📅 المراجعة الجاية: '+(t.iv?cxI(t.due.slice(8)+'/'+t.due.slice(5,7)):'غدا');
/* explorer : jouer sur l’échiquier ou choisir un coup dans la liste */
function cxbExplore(w,re,v){const c=el('div','pvcard'),en=el('div','cxben'),bh=el('div','chbw'),ct=el('div','chr cxctl'),mt=el('div','chml'),inf=el('div','chml cxbe'),L=el('div'),bs=el('div');let sel=-1,promo=null;en.dir='ltr';ct.style.direction='ltr';if(v.note)w.appendChild(el('div','pvcard cxbn','\u200F'+v.note));c.append(en,bh,ct,mt,inf);w.append(c,L,bs);v.me=v.me||1;v.r=v.r||[];
const joue=u=>{if(v.r[0]===u)v.r=v.r.slice(1);else v.r=[];v.p=v.p.concat(u);sel=-1;promo=null;dr()};
const dr=()=>{let s=cxNew(),lm=null;const S=[s];v.p.forEach(u=>{lm=cxParse(s,u);s=cxMake(s,lm);S.push(s)});const i=cxbVa(v.p),x=i>=0?CXBD.L[i]:null;
/* dernier nom rencontré sur ce chemin */
let nom='';for(let k=v.p.length;k>0&&!nom;k--){const j=cxbVa(v.p.slice(0,k));if(j>=0)nom=CXBD.L[j].nom}
en.textContent=nom||(v.p.length?'':'البداية');const tg={};if(sel>=0)cxLegal(s).forEach(m=>{if(m.f===sel)tg[m.t]=1});
bh.innerHTML='';bh.appendChild(cxBoard(s,{flip:v.me===-1,sel,tg,lm,ck:cxIn(s)?s.b.indexOf(6*s.t):-1,onTap:q=>{if(promo)return;if(sel>=0){const m=cxLegal(s).filter(m=>m.f===sel&&m.t===q);if(m.length>1){promo=m;dr();return}if(m.length){joue(cxU(m[0]));return}}sel=s.b[q]*s.t>0&&q!==sel?q:-1;dr()}}));
ct.innerHTML='';const B=(t,a,f,d)=>{const b=el('button','chc big',t);b.type='button';b.setAttribute('aria-label',a);b.disabled=!!d;b.onclick=f;ct.appendChild(b)};
if(promo)[5,4,3,2].forEach(k=>B(CXG[k]+'\uFE0E',CXP[k],()=>joue(cxU(promo.find(m=>m.p===k)))));
else{const pas=n=>()=>{const T=v.p.concat(v.r);v.p=T.slice(0,n);v.r=T.slice(n);sel=-1;dr()},n=v.p.length;B('⏮','البداية',pas(0),!n);B('◀','الحركة لي قبل',pas(n-1),!n);B('▶','الحركة الجاية',pas(n+1),!v.r.length);B('🔄','قلب الرقعة',()=>{v.me=-v.me;dr()})}
mt.textContent=v.p.length?cxbTexte(v.p):'حرك فالرقعة، ولا ختار حركة من اللائحة.';
inf.textContent=x?cxbEtat(x.cp)+(x.n>=20?'\n'+cxbRes(x):''):'';
L.innerHTML='';bs.innerHTML='';
if(x&&x.ch.length){L.appendChild(el('div','chml',(s.t===1?'⚪ الأبيض':'⚫ الأسود')+' كيلعب. النسبة = شحال كيلعبوها فـ Lichess.'));const T=x.ch.reduce((a,c)=>a+c[2],0);
cxbListe(L,x.ch,8,(to,ch)=>{const y=CXBD.L[ch[1]],bm=ch[0]===x.bm,g=bm?['★ الأحسن','o']:cxbTag(cxbPerte(i,ch[1])),r=cxbRow(to,cxSan(s,cxParse(s,ch[0])),y.nom&&y.nom!==nom?y.nom:'',x.n>=20&&T?(ch[2]/x.n>=.01?Math.round(ch[2]/x.n*100)+'%':cxI('<1%')):'',()=>joue(ch[0]),true);if(g)r.firstChild.appendChild(el('u',g[1],g[0]))})}
if(x&&x.bm&&!x.ch.some(c=>c[0]===x.bm)){const b=el('button','pvb g','★ الأحسن عند Stockfish: '+cxI(cxSan(s,cxParse(s,x.bm))));b.type='button';b.onclick=()=>joue(x.bm);L.appendChild(b)}
if(!x){const b=el('button','pvb g','🔍 شنو كيقول Stockfish؟'),p=v.p.join();L.appendChild(el('div','chp','خرجتي من الافتتاحات المعروفة. من هنا كيبدا اللعب ديالك.'));b.type='button';b.onclick=async()=>{b.disabled=true;b.textContent='⏳ Stockfish كيحسب…';let r=null;try{r=(await cxGo(cxToFen(s),{d:15,mt:2500}))[0]}catch(_){}if(!b.isConnected||v.p.join()!==p)return;
if(!r||!r.pv[0]){b.disabled=false;b.textContent='المحرك ما تحملش. عاود جرب.';return}inf.textContent=cxbEtat(r.cp*s.t);b.disabled=false;b.textContent='★ الأحسن: '+cxI(cxSan(s,cxParse(s,r.pv[0])));b.onclick=()=>joue(r.pv[0])};if(cxLegal(s).length)L.appendChild(b)}
if(v.p.length>1){const n=x&&x.nom||nom,b=el('button','pvb','🧠 تعلم هاد الخط');b.type='button';b.onclick=()=>cxbGo({v:'l',p:v.p.slice(),n,me:v.me},re);bs.appendChild(b);cxrStock(bs,v.p,v.me,n,re)}};dr()}
