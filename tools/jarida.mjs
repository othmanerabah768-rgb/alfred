/* La جريدة d’Alfred : lit les flux RSS publics de journaux connus, réunit les articles qui racontent la même chose, garde les plus repris et écrit jarida/jour.json. Aucune IA.
   node tools/jarida.mjs [--force]   (.github/workflows/jarida.yml le lance toutes les heures ; tests/jarida.test.cjs vérifie le choix)
   - robots.txt est respecté ; un site qui refuse (403, page de contrôle) n’est pas contourné : il ne compte pas, c’est tout.
   - Un flux ne montre que ses derniers articles : JARIDA_ETAT (gardé d’un passage à l’autre par le cache de GitHub) se souvient des autres.
   - Un sujet passe s’il est repris par au moins deux journaux (`min`). Les rubriques qui ont peu de journaux arabes acceptent un seul, choisi dans la même liste.
   - سكوب وفضائح : deux journaux au moins, une personnalité publique, et aucun titre au conditionnel (AL_DOUTE). */
import fs from 'node:fs';import path from 'node:path';import {pathToFileURL} from 'node:url';
const R=path.resolve(path.dirname(new URL(import.meta.url).pathname),'..');
/* [nom affiché, flux, pays ou rubrique d’origine, 1 si anglais]. L’ordre est celui de préférence quand plusieurs racontent la même chose. */
export const SOURCES=[
['هسبريس','https://www.hespress.com/feed','ma'],['هسبريس','https://www.hespress.com/politique/feed','po'],['هسبريس','https://www.hespress.com/sport/feed','sp'],['هسبريس','https://www.hespress.com/art-et-culture/feed','ma'],
['الجزيرة نت','https://www.aljazeera.net/rss','mo'],['بي بي سي عربي','https://feeds.bbci.co.uk/arabic/rss.xml','mo'],['فرانس 24','https://www.france24.com/ar/rss','mo'],['فرانس 24','https://www.france24.com/ar/%D8%B1%D9%8A%D8%A7%D8%B6%D8%A9/rss','sp'],
['الشرق الأوسط','https://aawsat.com/feed','mo'],['سكاي نيوز عربية','https://www.skynewsarabia.com/rss.xml','mo'],['DW عربية','https://rss.dw.com/rdf/rss-ar-all','mo'],['يورونيوز','https://arabic.euronews.com/rss','mo'],['الأناضول','https://www.aa.com.tr/ar/rss/default?cat=live','mo'],['اندبندنت عربية','https://www.independentarabia.com/rss.xml','mo'],['القدس العربي','https://www.alquds.co.uk/feed','mo'],
['العمق المغربي','https://al3omk.com/feed','ma'],['لكم','https://lakome2.com/feed','ma'],['الصحيفة','https://assahifa.com/feed','ma'],['هبة بريس','https://ar.hibapress.ma/feed','ma'],['فبراير','https://febrayer.com/feed','ma'],['Le12','https://le12.ma/feed','ma'],
['المنتخب','https://almountakhab.com/feed','sp'],['MMAMAG','https://mmamag.ma/feed','sp'],
['ترو جيمنج','https://www.true-gaming.net/home/feed','ga'],['عرب هاردوير','https://www.arabhardware.net/feed','te'],['أراجيك','https://www.arageek.com/feed','te'],['VGA4A','https://www.vga4a.com/feed','ga'],['كرانشي رول','https://cr-news-api-service.prd.crunchyrollsvc.com/v1/ar-SA/rss','an'],['شبكة أخبار الأنمي','https://gateanime.net/feed','an'],['أنمي العرب','https://www.animearabs.com/feed','an'],
['العربي الجديد','https://www.alaraby.co.uk/rss','mo'],['النهار','https://www.annahar.com/rss','mo'],['سيدتي','https://www.sayidaty.net/rss.xml','mo'],['مونت كارلو الدولية','https://www.mc-doualiya.com/%D8%AB%D9%82%D8%A7%D9%81%D8%A9/rss','mo'],
['فرانس 24','https://www.france24.com/ar/%D8%AB%D9%82%D8%A7%D9%81%D8%A9/rss','mo'],['يورونيوز','https://arabic.euronews.com/rss?level=vertical&name=culture','mo'],['DW عربية','https://rss.dw.com/rdf/rss-ar-cul','mo'],
/* en anglais, pour ce que la presse arabe couvre peu (demande d’Othman, 25/12/2026) : l’origine dit la rubrique, et il faut toujours deux journaux */
['ChessBase','https://en.chessbase.com/feed','echecs',1],['FIDE','https://www.fide.com/feed','echecs',1],['The Guardian','https://www.theguardian.com/sport/chess/rss','echecs',1],['The Week in Chess','https://theweekinchess.com/twic-rss-feed','echecs',1],
['Esports Insider','https://esportsinsider.com/feed','esport',1],['Esports.net','https://www.esports.net/feed','esport',1],['HLTV','https://www.hltv.org/rss/news','esport',1],['Esports News UK','https://esports-news.co.uk/feed','esport',1],
['BBC Sport','https://feeds.bbci.co.uk/sport/mixed-martial-arts/rss.xml','ufc',1],['Sherdog','https://www.sherdog.com/rss/news.xml','ufc',1],['BBC Sport','https://feeds.bbci.co.uk/sport/boxing/rss.xml','boxe',1],['The Guardian','https://www.theguardian.com/sport/boxing/rss','boxe',1],
['Anime News Network','https://www.animenewsnetwork.com/news/rss.xml','an',1],['Anime Corner','https://animecorner.me/feed','an',1],['MyAnimeList','https://myanimelist.net/rss/news.xml','an',1],
['Billboard','https://www.billboard.com/feed','mum',1],['Rolling Stone','https://www.rollingstone.com/music/feed','mum',1],['Pitchfork','https://pitchfork.com/feed/feed-news/rss','mum',1],['NME','https://www.nme.com/news/music/feed','mum',1],['The Guardian','https://www.theguardian.com/music/rss','mum',1],['Consequence','https://consequence.net/feed','mum',1]];
/* rubrique : max d’articles, journaux exigés, âge accepté en heures */
export const RUB={ma:[3,2,36],po:[3,2,36],we:[2,1,96],mo:[3,2,30],foot:[3,2,36],boxe:[2,1,96],ufc:[2,1,96],echecs:[2,1,168],esport:[2,1,96],autres:[2,1,36],ga:[3,1,48],te:[3,1,36],an:[3,1,168],mu:[2,1,96],mum:[2,1,96],sc:[3,2,72]};
const H=36e5,MAXH=168;
/* ---- texte ---- */
export const propre=s=>String(s||'').replace(/<!\[CDATA\[|\]\]>/g,'').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&').replace(/<(script|style)[\s\S]*?<\/\1>/gi,' ').replace(/<[^>]*>/g,' ')
 .replace(/&#x([0-9a-f]+);/gi,(_,n)=>car(parseInt(n,16))).replace(/&#(\d+);/g,(_,n)=>car(+n)).replace(/&(quot|laquo|raquo|nbsp|hellip|ndash|mdash|rsquo|lsquo|ldquo|rdquo|apos);/g,(_,k)=>({quot:'"',laquo:'«',raquo:'»',nbsp:' ',hellip:'…',ndash:'–',mdash:'—',rsquo:'’',lsquo:'‘',ldquo:'“',rdquo:'”',apos:"'"})[k]).replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g,' ').replace(/\s+/g,' ').trim();
const car=n=>n>0&&n<0x110000&&!(n>=0xd800&&n<0xe000)?String.fromCodePoint(n):'';
export const norm=s=>String(s).toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f\u064b-\u065f\u0670\u0640]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/ؤ/g,'و').replace(/ئ/g,'ي').replace(/ترمب/g,'ترامب').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
/* mot arabe avec ses préfixes collés (و، ف، ب، ل، ال…) ; * à la fin : suite libre */
const mots=L=>new RegExp('(?:^| )(?:[وف]?(?:ال|بال|لل|كال|ب|ل|ك)?)(?:'+L.trim().split(/\s*\|\s*/).map(w=>{const x=w.endsWith('*');return norm(w)+(x?'\\p{L}*':'')+'(?= |$)'}).join('|')+')','u');
const VIDE=new Set(norm('في من على إلى عن مع بعد قبل بين هل ما ماذا كيف لماذا هذا هذه ذلك التي الذي أن إن أو ثم قد لا لم لن كل أي أكثر أقل خلال حول ضد عبر منذ حتى أمام تحت فوق دون غير بسبب اليوم أمس غدا عام سنة يوم فيديو صور مباشر عاجل خاص هو هي هم كان كانت يكون تكون نحو لدى عند إذا كما أول ثاني جديد جديدة المغرب مغربي مغربية المغربي المغربية وفق حسب ملف قضية يعلن تعلن أعلن بشأن رئيس وزير the and for with from after over into his her its their who will has have had was are but not new first more than out about says said ahead against this that anime chess esports ufc boxing music news announced announces reveals season').split(' '));
const racine=w=>{if(/^[a-z]+$/.test(w))return w.replace(/^knock(s|ed|out|outs)$/,'knock').replace(/(?<=[a-z]{4})(ing|ed|es|s)$/,'');let x=w.replace(/^[وف](?=ال|بال|لل|كال)/,'').replace(/^(?:بال|كال|لل|ال)(?=\p{L}{3})/u,'');if(x===w)x=w.replace(/^[وفبل](?=\p{L}{4})/u,'');return x.replace(/(?:يات|ات|ون|ين|ان|يه|ها|هم|ه|ي)$/u,m=>x.length-m.length>=3?'':m)};
export const jetons=s=>norm(s).split(' ').filter(w=>w.length>2||/^\d{2,}$/.test(w)).filter(w=>!VIDE.has(w)).map(racine).filter(w=>w.length>1);
/* ---- tri par rubrique ---- */
const K={
foot:mots('كرة القدم | مونديال | الفيفا | فيفا | الدوري | دوري | الليغا | البريميرليغ | ديربي | الكاف | مباراة | مباريات | مدرب | مهاجم | هداف | ريال مدريد | برشلونة | ليفربول | باريس سان جيرمان | باريس سان جرمان | مانشستر | يونايتد | الأهلي | الزمالك | الوداد | الرجاء | الجيش الملكي | نهضة بركان | رونالدو | ميسي | مبابي | يامال | بونو | حكيمي | زياش | مزراوي | بنشرقي | الركراكي | لقجع | أسود الأطلس | الميركاتو | البطولة الاحترافية | العصبة الاحترافية | الفوتصال | ركلات | محمد صلاح | هازارد | روبياليس | مارادونا | المنتخب الوطني | المنتخب المغربي'),
ufc:mots('ufc | يو إف سي | يو اف سي | mma | الفنون القتالية المختلطة | فنون القتال المختلطة | دانا وايت | الأوكتاغون | ماكغريغور | حبيب نورمحمدوف | glory | كيك بوكسينغ'),
boxe:mots('ملاكمة | الملاكم | ملاكم | الملاكمان | الوزن الثقيل | تايسون فيوري | أوسيك | جيك بول | كانيلو | إيمان خليف'),
echecs:mots('شطرنج | كارلسن | ناكامورا | الفيدي'),
esport:mots('الرياضات الإلكترونية | رياضات إلكترونية | esports | e sports | الرياضة الإلكترونية | فالكونز | t1 | valorant champions | لاعبي ليغ أوف ليجندز'),
autres:mots('كرة السلة | سلة | nba | التنس | تنس | ألعاب القوى | الأولمبياد | أولمبية | الأولمبية | فورمولا | رالي | موتو جي بي | كرة اليد | سباحة | الجودو | الكراطي | التايكواندو | المصارعة | الدراجات | ماراثون | العداء | عداء | سفيان البقالي | سينر | ألكاراز | ديوكوفيتش | كرة المضرب | nfl | ويمبلدون | ركوب الأمواج | البادل | سابالينكا | أندرييفا | شفيونتيك | موزيتي | ميدفيديف | زفيريف | رولان غاروس | المصنف الأول عالميا | المصنفة الأولى عالميا | ليبرون | الدوري الأميركي للمحترفين | الجائزة الكبرى | ألعاب المتوسط | الكرة الطائرة | الغولف | موانع | الموانع'),
ga:mots('بلايستيشن | إكسبوكس | نينتندو | steam | gta | playstation | xbox | nintendo | لعبة | ألعاب الفيديو | gamers | epic games | سويتش 2 | dlc | rpg | ps5'),
te:mots('الذكاء الاصطناعي | openai | chatgpt | غوغل | google | آبل | iphone | آيفون | سامسونج | سامسونغ | galaxy | ميتا | meta | مايكروسوفت | هاتف | هواتف | اختراق | هجوم إلكتروني | سيبراني* | رقائق | الرقائق | تطبيق | نظارات ذكية | anthropic | claude | gemini | nvidia | إنفيديا | هواوي | روبوت* | تسريب بيانات | ناسا | سبيس إكس | قمر صناعي | واتساب'),
an:mots('أنمي | انمي | الأنمي | مانجا | المانجا | anime | manga | ون بيس | one piece | kagurabachi | ناروتو | دراغون بول | crunchyroll | جيبلي'),
mu:mots('حفلات | ألبومات | الموسيقار | المطرب | المطربة | مطرب | مطربة | الغنائي | الغنائية | ميوزيك | جولتها العالمية | جولته العالمية | شيرين عبد الوهاب | أغنية | أغاني | أغنيه | ألبوم | الألبوم | مغني | المغني | مغنية | الراب | رابور | الرابور | فنان الراب | موسيقى | موسيقي | الموسيقى | حفل غنائي | الحفل المشترك | سهرة فنية | كليب | بيلبورد | سبوتيفاي | غرامي | مهرجان موازين | منصة موازين | منصات موازين | موازين إيقاعات العالم | فرقة bts | ديو | فن الراي | موسيقى الراي | أغنية الراي | الغناء | يغني | تغني | أغنيته | أغنيتها | المهرجان الموسيقي | ستورمي | ديزي دروس | الدوزي | حاتم عمور | سعد لمجرد | طوطو | منال | تايلور سويفت | بيونسيه | دريك | باد باني'),
we:mots('تيك توك | تيكتوك | tiktok | يوتيوبر | يوتيوب | إنستغرام | انستغرام | فيسبوك | مواقع التواصل | منصات التواصل | المؤثر | المؤثرة | المؤثرين | مؤثرين | مؤثرون | صانع محتوى | صناع المحتوى | صانعة محتوى | نشطاء | رواد التواصل | هاشتاغ | ترند | بث مباشر على | حسابات وهمية | طوندونس | المحتوى الرقمي'),
po:mots('الحكومة | حكومة | حكومي* | البرلمان | البرلماني | برلماني | مجلس النواب | مجلس المستشارين | حزب | الحزب | أحزاب | الأحزاب | الأحرار | الأصالة والمعاصرة | الاستقلال | العدالة والتنمية | الاتحاد الاشتراكي | التقدم والاشتراكية | المنصوري | الانتخابات | انتخابية | الانتخابية | وزيرة | الوزيرة | الوزير | مجلس الحكومة | الملك | جلالة الملك | الصحراء | الدبلوماسية | سفير | السفير | الأغلبية | المعارضة | الثغور المحتلة | الاستقلالي | الوزراء'),
sc:mots('فضيحة | فضيحه | فضائح | سكوب | تورط | متورط | اختلاس | رشوة | الرشوة | فساد | ابتزاز | تسريب* | تسجيل صوتي | تسجيل مسرب | اعتقال | توقيف | يوقف | إدانة | تدين | يدين | السجن | بالسجن | سجنا | محاكمة | يحاكم | أمام القضاء | النيابة العامة | تحقيق مع | متهم | تحرش | اعتداء جنسي | الاعتداء الجنسي | احتيال | النصب | نصب | تزوير | تبييض | غسل الأموال | طلاق | انفصال | خيانة | استقالة | إقالة | إعفاء | تهرب ضريبي | المنشطات | يفضح | تفضح'),
pub:mots('فنان | الفنان | الفنانة | فنانة | مغني | مغنية | ممثل | الممثل | ممثلة | الممثلة | نجم | نجمة | لاعب | مدرب | وزير | الوزير | وزيرة | الوزيرة | رئيس | الرئيس | برلماني | نائب | أمير | الأمير | ملياردير | مؤثر | مؤثرة | يوتيوبر | إعلامي | إعلامية | مشهور | مشاهير | مخرج | سيناتور | حاكم | عمدة | قاض | جنرال | روبياليس | الرابور | رابور | زعيم | مستشار')};
const MA=mots('المغرب | مغربي* | مغاربة | المملكة المغربية | الدار البيضاء | البيضاء | الرباط | مراكش | طنجة | أكادير | فاس | تطوان | الناظور | البوليساريو | تندوف | بنكيران | أخنوش | العثماني | لشكر | بنسعيد | لقجع | تجمعيي | وجدة | ورزازات | مكناس | سوس | الحوز | بني ملال | آسفي | سبتة | مليلية');
/* ce qui n’est pas une nouvelle importante : avis, listes, conseils, météo, hommages, direct, faits divers */
const NON=new RegExp(['(^| )(الطقس|طقس|احوال الطقس|ابراج|برجك|خطبه الجمعه|مواقيت الصلاه|اسعار الذهب|سعر الدولار|كاريكاتير|بودكاست|بالصور|شاهد|تحليل|راي|مقال|وصفه|فوايد|نصايح|دليل)( |$)','(^| )(القنوات الناقله|فستان|مكياج|ازياء|اجواء (بارده|حاره|مستقره)|توقعات احوال|نشره انذاريه|مقاييس التساقطات)( |$)','^(كيف|لماذا|هل|ماذا|ما الذي|ما هي|من هو|من هي|اين|حصاد|ابرز|اهم|افضل|اسعار|مقارنه|تعلم|شرح|ماذا نعرف|وداعا)( |$)','(^| )(اهم|افضل|ابرز) \\d+','^\\d+ (اشياء|نصايح|طرق|اسباب|مستودعات|مفاتيح|تطبيقات)','(^| )(odds|picks|promo|previews?|predictions?|podcast|quiz|puzzles?|rankings|play by play|reviews?|as it happened|in pictures|photos|watch|codes|recap|interview|features?|games and results|deal|editorials?|opinion|best|worst|favou?rites?|readers|top \\d+|\\d+ (songs|albums|best|things))( |$)','^(how|why|what|when|where|meet|listen|ranking) ','(^| )(يعزي|تعازي|يعزون|عزاء|تعازيه|جنازه|جثمان|جثه|بث مباشر|لحظه بلحظه|مباراه الان|صحتك|فيتامين|لحظه انهيار)( |$)'].join('|'),'u');
/* pas d’économie : il n’en veut pas (25/12/2026) */
const ECO=mots('البورصة | بورصة | الميزان التجاري | الصادرات | الواردات | صادرات | واردات | التجارة | المبادلات التجارية | التضخم | سعر الصرف | أسعار النفط | أسعار المحروقات | العجز التجاري | الفائض التجاري | النمو الاقتصادي | وول ستريت | الأسهم');
/* au Maroc et en technique, tout ce qui parle d’argent ; à l’international, seulement les marchés : une sanction ou une crise reste une nouvelle */
const ARGENT=mots('ضريب* | الضرائب | ضرائب | جبائي* | سعر | أسعار | الأسعار | استثمار* | الاقتصاد | اقتصاد | اقتصادي* | التسويق | بنك المغرب | القروض | مبيعات | أرباح | رقم المعاملات');
const FAIT=mots('حوادث | جثة | حادثة سير | انتحار | سيارة تصطدم | ترويج المخدرات | مخدر | مخدرات | محل | سرقة | عصابة | جريمة قتل | غرق | تلميذ | تلاميذ | قاصر');
/* une rumeur n’entre nulle part, même reprise par dix journaux */
const AFFAIRE=mots('شكاية | شكوى | دعوى | حشيش | مخدرات | يقاضي | تقاضي | arrested | charged | lawsuit | sued | accused');
const RUMEUR=mots('يقال | إشاعة | إشاعات | شائعات | مصادر مقربة | مصدر مقرب | مصادر ل | مزاعم | أنباء عن | تكهنات | لم يتم التأكد | غير مؤكد* | rumor | rumors | rumour | rumours | rumored | rumoured | reportedly | allegedly | speculation');
export const DOUTE=mots('يقال | إشاعة | إشاعات | شائعة | شائعات | مصادر مقربة | مصدر مقرب | مزاعم | يزعم | تزعم | أنباء عن | ربما | قد يكون | قد تكون | تكهنات | لم يتم التأكد | غير مؤكد* | محتمل* | حقيقة وفاة | حقيقة طلاق | تسريب | تسريبات | قاصر | تلميذ | تلاميذ | شاب | شابة | سيدة | مواطن | مواطنة');
/* ---- la rubrique d’un sujet ----
   Une nouvelle mal rangée venait toujours d’un mot à deux sens (« موازين », « الرأي », « العداء », « اختراق المجال »). Donc trois preuves, dans cet ordre (27/12/2026) :
   1. la rubrique où le journal l’a lui-même mise (adresse de l’article, catégories du flux) ;
   2. les mots : un mot sûr dans le titre suffit, un mot ambigu (FLOU) doit être confirmé par un autre ;
   3. un veto : guerre, morts, police ne vont jamais en musique, technique, jeux, web ou sport, sauf si le journal l’a rangée là. */
const FLOU=Object.fromEntries(Object.entries({
foot:'الدوري | دوري | ديربي | الكاف | مدرب | مهاجم | هداف | الأهلي | الوداد | الرجاء | بونو | لقجع | ركلات | مباراة | مباريات | هازارد | الاتحاد | النصر | الهلال | الانتقالات',
autres:'سلة | سباحة | المصارعة | رالي | العداء | عداء | الدراجات | ماراثون | الأولمبية | أولمبية',
boxe:'الملاكم | ملاكم | الوزن الثقيل',echecs:'شطرنج',esport:'t1 | فالكونز',
ga:'لعبة | steam | meta | dlc',
te:'هاتف | هواتف | اختراق | تطبيق | ميتا | meta | رقائق | روبوت* | غوغل | google | قمر صناعي | galaxy | آبل | ناسا | claude | واتساب',
mu:'حفلات | كليب | منال | دريك | ديو | غرامي | يوتيوب | سبوتيفاي | الغناء | الغنائي | الغنائية | حفل غنائي | موسيقى | موسيقي | الموسيقى | ميوزيك | مطرب | المطرب | مطربة | المطربة | الراب | طوطو',
we:'مواقع التواصل | منصات التواصل | نشطاء | المؤثر | المؤثرة | فيسبوك | يوتيوب | ترند'}).map(([k,s])=>[k,new Set(s.split('|').map(norm))]));
const suite=Object.fromEntries(Object.entries(K).map(([k,x])=>[k,new RegExp(x.source,'gu')])),PRE=/^(?:[وف]?(?:ال|بال|لل|كال|ب|ل|ك)?)/u;
const flou=(k,w)=>{const S=FLOU[k];if(!S)return false;const x=w.replace(PRE,'');for(const s of S)if(s===w||s.replace(/^ال/,'')===x||s.endsWith(' ')&&x.startsWith(s.trim()))return true;return false};
const trouves=(k,t)=>[...new Set([...String(t).matchAll(suite[k])].map(m=>m[0].trim()))];
/* 2 pour un mot sûr du titre, 1 pour un mot ambigu ; étiquettes et résumé ne font que confirmer (un article sur le tourisme étiqueté « intelligence artificielle » était en page technique) */
const poids=(k,a)=>{const T=trouves(k,norm(a.t)),D=trouves(k,norm((a.c||[]).join(' ; ')+' ; '+a.d)).filter(w=>!T.includes(w)),p=L=>L.reduce((s,w)=>s+(flou(k,w)?1:2),0);return Math.min(3,p(T))+Math.min(1,p(D)/2)};
const RAYON=new Map(Object.entries({
sp:'sport | sports | football | رياضة | سبور | رياضة 24 | رياضة عالمية | رياضة عربية | رياضة سعودية | رياضات أخرى | كرة عربية | كرة عالمية | ميركاتو | بعيدا عن الملاعب | آخر أخبار الرياضة | أخبار الرياضة | الكرة | كرة القدم',
mo:'politics | international | world | middle east | arab world | دولي | دوليات | الدول العربية | تركيا | السودان | اليمن | لبنان | إسطنبول | مصر | سوريا | ايران | أوروبا | أمريكا | أفريقيا | آسيا | فرنسا | المشرق العربي | شمال افريقيا | شؤون إقليمية | العالم العربي | الولايات المتحدة | أميركا اللاتينية | الخليج العربي | حول العالم | society | قضايا وناس | لجوء واغتراب | lebanon | syria news | north africa | iran',
po:'سياسة | politique',ma:'مجتمع | societe | جهات | حوادث | نبض المجتمع',
te:'technology | tech | تقنية | تكنولوجيا | هاردوير | تك و ai',ga:'ألعاب',
cu:'arts | art | entertainment media | arts entertainment | culture | ثقافة | فن | فن وثقافة | أدب وفنون | ثقافة وفنون | فن ومشاهير | بيبل | سينما ودراما | مشاهير | مشاهير العرب | مشاهير العالم',
eco:'business | ebusiness | economy | economie | اقتصاد | اقتصاد دولي | اقتصاد عربي | اقتصاد الناس | اقتصاد وأعمال | أسواق | الاقتصاد المغربي',
non:'health | صحة | صحتك | lifestyle | لايف ستايل | موضة وجمال | fashion | opinion | voices | آراء | مقالات | تعليم | edu | أناقة | سياحة وسفر'}).flatMap(([k,s])=>s.split('|').map(x=>[norm(x),k])));
/* rayon où le journal a mis l’article : l’adresse d’abord, puis les catégories ; à défaut, la spécialité du flux */
export function rayon(a){let p=[];try{p=decodeURIComponent(new URL(a.l).pathname).split('/').slice(1,-1)}catch(_){}
const maroc=a.o==='ma'||a.o==='po';for(const x of [...p,...(a.c||[])]){let k=RAYON.get(norm(x));if(k==='po'&&!maroc)k='mo';if(k)return k}
return ['sp','ga','te','an','po'].includes(a.o)?a.o:''}
const VETO=mots('مقتل | قتيل | قتيلا | قتلى | قتل | يقتل | مصرع | تدافع | غارة | غارات | قصف | صاروخ | صواريخ | مسيرة عسكرية | الجيش | عسكري* | الحرب | حرب | هجوم مسلح | إرهاب* | الشرطة | الدرك | الأمن الوطني | قضية أمنية | القوى | النووي | الاحتلال | الفلسطيني* | الحوثي* | حزب الله | حماس');
const BALLON=mots('أرسنال | تشيلسي | توتنهام | ليفركوزن | بايرن | دورتموند | يوفنتوس | ميلان | نابولي | روما | لاتسيو | أتلتيكو | النصر | الهلال | الاتحاد | الترجي | صن داونز | بيراميدز | النادي | المدافع | مدافع | حارس مرمى | لاعب وسط | هدف | أهداف | الأهداف | كأس العالم | كأس أفريقيا | كأس أمم | السوبر | إعارة | الميركاتو | الانتقالات | المدير الفني | المدرب | مدربه | كروية | الكروي | الكروية | المنتخب | منتخب | فينيسيوس | نيمار | هالاند | دوناروما | مودريتش | غوارديولا | مورينيو | أنشيلوتي | أكرد | بلحيان | أوناحي | النصيري | الكرة الذهبية | اللاعب | اللاعبين | الملعب | الهداف');
/* pays et guerres : une nouvelle de l’étranger lue dans un journal marocain va au monde */
const AILLEURS=mots('إسرائيل | إسرائيلي* | لبنان | غزة | فلسطين | إيران | إيراني* | العراق | سوريا | اليمن | السعودية | مصر | الجزائر | تونس | ليبيا | السودان | تركيا | روسيا | أوكرانيا | فرنسا | ألمانيا | بريطانيا | إيطاليا | بلجيكا | هولندا | صربيا | الصين | اليابان | الهند | باكستان | أمريكا | أميركا | الولايات المتحدة | واشنطن | ترامب | كوبا | فنزويلا | البرازيل | الأرجنتين | الكاميرون | نيجيريا | مالي | النيجر | تشاد | السنغال | بيروت | طهران | موسكو | كييف | تل أبيب | حزب الله | حماس | الحوثيون | الأمم المتحدة | الناتو | أوروبا | أوروبي*');
export function rubrique(G){const ar=G.filter(a=>!a.e);if(!ar.length){const c={};for(const a of G)c[a.o]=(c[a.o]||0)+1;/* morts et drames : la presse arabe les donne déjà en page monde */if(c.mum&&G.filter(a=>/\b(killed|stampede|shooting|gunman|bombing)\b/i.test(a.t)).length>=G.length/2)return '';return c.boxe?'boxe':Object.keys(c).sort((a,b)=>c[b]-c[a])[0]}G=ar;
const n=G.length,T=G.map(a=>norm(a.t)),TC=G.map(a=>norm(a.t+' '+(a.c||[]).join(' '))),o=G.map(a=>a.o),R=G.map(rayon),su=R.filter(Boolean).length;
const v=k=>G.reduce((s,a)=>s+poids(k,a),0)/n,ray=(...k)=>su?R.filter(x=>k.includes(x)).length/su:0,is=k=>o.filter(x=>x===k).length/n;
if(ray('eco','non')>=.5)return '';
const sport=ray('sp')>=.5,dur=!sport&&ray('mo','po')>=.5,veto=dur||T.filter(t=>VETO.test(t)).length>=n/2;
if(!veto||sport){if(v('esport')>=1.5)return 'esport';if(v('echecs')>=1.5)return 'echecs';if(v('ufc')>=1.5&&v('ufc')>=v('boxe'))return 'ufc';if(v('boxe')>=1.5)return 'boxe'}
if(is('an')>=.5||!veto&&v('an')>=1.5)return 'an';if(ray('ga')>=.5||!veto&&v('ga')>=2)return 'ga';
if(sport){const f=v('foot'),x=v('autres');if(x>=1&&x>f)return 'autres';/* ni ballon ni autre sport reconnu : mieux vaut l’ôter que se tromper de sport */
return f>=1||is('sp')&&G.some(a=>a.s==='المنتخب')||G.some(a=>BALLON.test(norm(a.t+' '+a.d)))?'foot':nb(G)>2?'autres':''}
if(!veto){if(v('foot')>=2&&!ray('cu','te')&&v('foot')>=v('autres'))return 'foot';if(v('autres')>=2&&!ray('cu','te'))return 'autres';
 if(v('mu')>=(ray('cu')>=.5?1:1.5)&&v('mu')>=v('te'))return o.filter(x=>x==='ma'||x==='po').length>=n/2||TC.some(t=>MA.test(t))?'mu':'mum';
 if(ray('ma','cu')<.5&&v('te')>=(ray('te')>=.5?.5:2))return 'te'}
if(is('te')+is('ga')>=.5||ray('cu')>=.5&&nb(G)<4)return '';
const ici=TC.some(t=>MA.test(t)),la=ici||is('mo')===0&&(ray('po')>=.3||T.filter(t=>AILLEURS.test(t)).length<n/2)&&!TC.some(t=>/(^| )(حول العالم|دولي|خارج الحدود|المغرب الكبير)( |$)/.test(t));if(la&&is('ma')+is('po')>=.5){if(!veto&&v('we')>=1.5)return 'we';return ray('po')>=.3||is('po')>=.3||T.filter(t=>K.po.test(t)).length>=n/2?'po':'ma'}
return 'mo'}
/* pour départager des nouvelles de jeux qu’un seul journal donne : les titres que tout le monde connaît */
const GRANDS=mots('gta | call of duty | fifa | ea sports | efootball | pokemon | elder scrolls | assassin s creed | resident evil | crimson desert | league of legends | wild rift | fortnite | minecraft | valorant | playstation | xbox | nintendo | البلايستيشن | سوني | إكسبوكس | red dead | ghost of | god of war | elden ring | final fantasy | zelda | clash | the witcher | cyberpunk | halo | counter strike | ps6 | steam');
export const scandale=G=>{const T=G.map(a=>norm(a.t));return T.filter(t=>K.sc.test(t)).length>=G.length/2&&T.some(t=>K.pub.test(t))&&!T.some(t=>DOUTE.test(t))};
/* ---- la même histoire dans plusieurs journaux ---- */
export function sujets(A){const N=A.length,df=new Map(),V=A.map(a=>{const m=new Map();for(const w of jetons(a.t))m.set(w,2);for(const w of jetons((a.d||'').slice(0,220)))if(!m.has(w))m.set(w,.7);for(const w of m.keys())df.set(w,(df.get(w)||0)+1);return m});
const idf=w=>Math.log(1+N/df.get(w)),L=V.map(m=>{for(const [w,p] of m)m.set(w,p*idf(w));return Math.hypot(...m.values())||1}),ix=new Map();
const sim=(i,j)=>{const [a,b]=V[i].size<V[j].size?[V[i],V[j]]:[V[j],V[i]];let s=0,c=0;for(const [w,p] of a){const q=b.get(w);if(q){s+=p*q;c++}}return c<2?0:s/(L[i]*L[j])};
const G=[],ou=[],ordre=[...A.keys()].sort((i,j)=>A[i].q-A[j].q);
for(const i of ordre){const cand=new Set();for(const w of V[i].keys())if(df.get(w)<=Math.max(12,N*.04))for(const j of ix.get(w)||[])cand.add(ou[j]);
 let m=0,mg=-1;for(const g of cand){const M=G[g];if(Math.abs(A[i].q-A[M[0]].q)>72*H)continue;const S=M.map(j=>sim(i,j)),x=.6*Math.max(...S)+.4*S.reduce((a,b)=>a+b,0)/S.length;if(x>m){m=x;mg=g}}
 if(m>=.3)G[mg].push(i);else{mg=G.length;G.push([i])}ou[i]=mg;for(const w of V[i].keys())(ix.get(w)||ix.set(w,[]).get(w)).push(i)}
return G.map(g=>g.map(i=>A[i]))}
/* deux sujets voisins (la même affaire, vue autrement) : un seul entre dans le journal */
const titres=G=>G.map(a=>new Set(jetons(a.t))),proche=(A,B)=>A.some(a=>B.some(b=>{let c=0;for(const w of a)if(b.has(w))c++;return c>=4||c>=2&&c/Math.min(a.size,b.size)>=.5}));
const nb=G=>new Set(G.map(a=>a.s)).size;
/* résumé : une ou deux phrases du journal lui-même, jamais complétées */
export function resume(d,t){d=propre(d).replace(/^[-–—•*]\s*/,'').replace(/^(هسبريس|العمق المغربي|لكم|هبة بريس|الصحيفة|فبراير|الأناضول)[^:–—-]{0,30}[:–—-]\s*/,'').replace(/\s*(The post .*|ظهرت المقالة .*|\[…\]|\[\.\.\.\]|اقرأ المزيد.*|قراءة المزيد.*|Read more.*|Continue reading.*)$/i,'').trim();
if(d.length<40||norm(d).startsWith(norm(t).slice(0,60))&&d.length<t.length+40)return '';if(d.length<=170)return d;const c=d.slice(0,170),p=Math.max(c.lastIndexOf('. '),c.lastIndexOf('؛ '),c.lastIndexOf('! '),c.lastIndexOf('؟ '));return p>70?c.slice(0,p+1):c.slice(0,c.lastIndexOf(' ')).replace(/[،,:\s]+$/,'')+'…'}
const rang=new Map();SOURCES.forEach(([s],i)=>rang.has(s)||rang.set(s,i));
/* l’article montré : journal préféré, avec un résumé, titre ni trop long ni en question */
const choisi=G=>{const q=Math.max(...G.map(a=>a.q)),v=a=>note(a)-(q-a.q)/H/10;return [...G].sort((a,b)=>v(b)-v(a))[0]},note=a=>(resume(a.d,a.t)?3:0)-(rang.get(a.s)||0)/9-(a.t.length>95?2:0)-(/[؟?]/.test(a.t)?2:0)-(/فيديو/.test(a.t)?2:0)-(a.e?9:0);
const signe=s=>{let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return (h>>>0).toString(36)},UNE=['ma','po','mo','foot'];
/* le journal du jour ne garde pas les nouvelles de la veille (demande d’Othman, 26/12/2026) : dès midi, seulement celles du jour ; celui de 7 h ajoute la soirée d’avant ; celui de minuit clôt la journée qui vient de finir. Une histoire d’hier ne revient que si assez de journaux en reparlent aujourd’hui. */
export function debut(now){const [h,m]=new Intl.DateTimeFormat('en-GB',{timeZone:'Africa/Casablanca',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(now).split(':').map(Number),z=now-now%6e4-(h*60+m)*6e4;return h<5?z-24*H:h<12?z-6*H:z}
export function edition(A,now){const deb=debut(now);A=A.filter(a=>a.q<=now+H&&now-a.q<MAXH*H&&!NON.test(norm(a.t)));
const P={},vus=[];for(const tout of sujets(A)){const G=tout.filter(a=>a.q>=deb);if(!G.length)continue;const n=nb(G),age=(now-Math.max(...G.map(a=>a.q)))/H,T=norm(G.map(a=>a.t).join(' '));let k=rubrique(tout);if(!k)continue;
 if((k==='ma'||k==='mo'||k==='po')&&FAIT.test(T)&&n<4)k='';if(['ma','po','mo','mu','mum','we','te'].includes(k)&&G.filter(a=>ECO.test(norm(a.t))||['ma','po','te','we'].includes(k)&&ARGENT.test(norm(a.t))).length>=G.length/2)k='';if(n>=2&&['ma','po','mo','foot','autres','mu','mum','we','boxe','ufc'].includes(k)&&scandale(G))k='sc';if(!k)continue;
 const [,min,h]=RUB[k];const en=G.every(a=>a.e);if(n<(en?2:min)||age>h||RUMEUR.test(T))continue;/* une affaire (plainte, arrestation, accusation) qu’un seul journal raconte n’entre dans aucune rubrique */
 if(n<2&&(DOUTE.test(T)||K.sc.test(T)||AFFAIRE.test(T)))continue;(P[k]=P[k]||[]).push({G,tout,n,en,k,p:Math.log2(n)*2.2+Math.min(G.length-n,3)*.3-age/30+(k==='ga'&&GRANDS.test(T)?1:0)})}
/* pour que l’app montre d’abord ce qu’Othman n’a pas lu (26/12/2026) : i reconnaît l’histoire d’une édition à l’autre (ses plus anciens articles), f dit quand assez de journaux l’ont reprise, u la classe pour la une */
const it=(x,k)=>{const a=choisi(x.G),t=(a,b)=>a.q-b.q,V=[...x.G].sort(t),vus=new Set();let f=0;for(const y of V){vus.add(y.s);if(!f&&vus.size>=(x.en?2:Math.min(RUB[x.k][1],x.n)))f=y.q}return {i:[...x.tout].sort(t).slice(0,8).map(y=>signe(y.l)),f:new Date(f).toISOString().slice(0,16)+'Z',...(UNE.includes(x.k)?{u:+(x.p+(x.k==='mo'?0:1.5)).toFixed(2)}:{}),t:a.t,d:resume(a.d,a.t),s:a.s,q:new Date(a.q).toISOString().slice(0,16)+'Z',l:a.l,n:x.n,...(k?{k}:{})}};
/* sport : l’anglais seulement si aucun journal arabe n’en parle, sinon le même combat paraîtrait deux fois */
const pr=k=>{const L=P[k]||[],ar=L.filter(x=>!x.en);return (ar.length&&['boxe','ufc','echecs','esport'].includes(k)?ar:L).sort((a,b)=>b.p-a.p)};
/* la une : le sujet le plus repris ; à deux journaux près, le Maroc passe devant */
const C=UNE.flatMap(k=>pr(k).slice(0,1).map(x=>({x,k,p:x.p+(k==='mo'?0:1.5)}))).sort((a,b)=>b.p-a.p)[0];if(!C)return null;vus.push(titres(C.x.G));
/* e : des nouvelles en réserve, montrées seulement à la place de celles qu’il a déjà lues */
const S=[],sec=(k,L)=>{const a=L.filter(x=>!x.x),e=L.filter(x=>x.x).map(({x,...y})=>y);if(a.length)S.push({k,a,...(e.length?{e}:{})})},tete=(k,s)=>{const L=[];for(const x of pr(k)){if(L.length>=RUB[k][0]+3)break;const t=titres(x.G);if(vus.some(v=>proche(v,t)))continue;vus.push(t);L.push({...it(x,s),...(L.length<RUB[k][0]?{}:{x:1})})}return L},une={...it(C.x),r:C.k==='foot'?'sp':C.k};
sec('ma',tete('ma'));sec('po',tete('po'));sec('we',tete('we'));sec('mo',tete('mo'));sec('sp',['foot','boxe','ufc','echecs','esport','autres'].flatMap(k=>tete(k,k)));sec('ga',tete('ga'));sec('te',tete('te'));sec('an',tete('an'));sec('mu',[...tete('mu','mu'),...tete('mum','mum')]);sec('sc',tete('sc'));
return {v:1,at:new Date(now).toISOString().slice(0,16)+'Z',une,s:S}}
/* ---- lecture des flux ---- */
const UA='AlfredJarida/1.0 (lecteur RSS personnel)',rob={};
const lit=async u=>{const r=await fetch(u,{headers:{'user-agent':UA,accept:'application/rss+xml, application/xml, text/xml, */*'},signal:AbortSignal.timeout(25000)});return {s:r.status,t:await r.text()}};
export function autorise(txt,chemin){let on=0,fin=0;const L=[];for(const l of String(txt).split(/\r?\n/)){const m=l.replace(/#.*/,'').match(/^\s*([\w-]+)\s*:\s*(.*?)\s*$/);if(!m)continue;const k=m[1].toLowerCase();if(k==='user-agent'){if(fin)on=0;fin=0;if(m[2]==='*')on=1}else{fin=1;if(on&&/^(dis)?allow$/.test(k)&&m[2])L.push([k,m[2]])}}
const h=L.filter(([,p])=>new RegExp('^'+p.replace(/[.+?^{}()|[\]\\]/g,'\\$&').replace(/\*/g,'.*')).test(chemin)).sort((a,b)=>b[1].length-a[1].length||(a[0]==='allow'?-1:1))[0];return !h||h[0]==='allow'}
export function flux(x,s,o,e){return [...String(x).matchAll(/<(item|entry)[\s>][\s\S]*?<\/\1>/g)].slice(0,60).map(([m])=>{const g=k=>propre((m.match(new RegExp('<'+k+'(?:\\s[^>]*)?>([\\s\\S]*?)</'+k+'>'))||[])[1]);
return {t:g('title').slice(0,220),d:(g('description')||g('summary')).slice(0,400),q:Date.parse(g('pubDate')||g('dc:date')||g('updated')||g('published')),l:g('link')||(m.match(/<link[^>]*href="([^"]+)"/)||[])[1]||'',c:[...m.matchAll(/<category[^>]*>([\s\S]*?)<\/category>/g)].map(c=>propre(c[1]).slice(0,40)).slice(0,4),s,o,...(e?{e:1}:{})}}).filter(a=>a.t.length>12&&a.q>0&&/^https:\/\/[^\s"'<>]+$/.test(a.l))}
async function un([s,u,o,e]){const U=new URL(u);rob[U.origin]??=lit(U.origin+'/robots.txt').then(r=>r.s===200?r.t:'');if(!autorise(await rob[U.origin],U.pathname+U.search))throw 'refusé par robots.txt';const r=await lit(u);if(r.s!==200)throw 'HTTP '+r.s;const L=flux(r.t,s,o,e);if(!L.length)throw 'aucun article';return L}
/* cinq éditions par jour, à l’heure du Maroc (demande d’Othman, 25/12/2026). GitHub lance parfois en retard : l’édition sort au premier passage après l’heure. */
export const HEURES=[0,7,12,17,21];
export function heure(now,avant){if(!avant)return true;const [h,m]=new Intl.DateTimeFormat('en-GB',{timeZone:'Africa/Casablanca',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(now).split(':').map(Number),d=HEURES.filter(x=>x<=h).pop();return (now-avant)/6e4>(h-d)*60+m}
async function main(){const now=Date.now(),E=process.env.JARIDA_ETAT||path.join(R,'../jarida-etat.json'),F=path.join(R,'jarida/jour.json');let A=[];try{A=JSON.parse(fs.readFileSync(E,'utf8'))}catch(_){}
const res=await Promise.allSettled(SOURCES.map(un));let ok=0;res.forEach((r,i)=>{if(r.status==='fulfilled'){ok++;A.push(...r.value)}console.log((r.status==='fulfilled'?'ok   '+r.value.length:'non  '+(r.reason?.cause?.code||r.reason?.message||r.reason))+'\t'+SOURCES[i][0]+'\t'+SOURCES[i][2])});
/* un simple avertissement, pas une erreur : une erreur enverrait un courriel à chaque passage. L’heure affichée sur le journal dit s’il a vieilli.
   Une seule fois par adresse et par titre dans un même journal ; la dernière version gagne. */
const M=new Map();for(const a of A)if(now-a.q<MAXH*H)M.set(a.s+'|'+norm(a.t),a);A=[...new Map([...M.values()].map(a=>[a.l,a])).values()];fs.writeFileSync(E,JSON.stringify(A));try{(await import('./taqwim.mjs')).ecrire(A,now)}catch(e){console.log('::warning::mois hégirien : '+(e.message||e))}console.log(ok+' flux sur '+SOURCES.length+', '+A.length+' articles en mémoire');
if(ok<SOURCES.length/2)return console.log('::warning::trop peu de flux : la dernière édition est gardée');
let v=null;try{v=JSON.parse(fs.readFileSync(F,'utf8'))}catch(_){}if(!process.argv.includes('--force')&&!heure(now,v&&Date.parse(v.at)))return console.log('pas l’heure d’une nouvelle édition');
const J=edition(A,now);if(!J||J.s.length<2)return console.log('::warning::édition trop maigre : la dernière est gardée');fs.mkdirSync(path.dirname(F),{recursive:true});fs.writeFileSync(F,JSON.stringify(J)+'\n');console.log('édition : '+J.s.map(s=>s.k+' '+s.a.length).join(', '))}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)main().catch(e=>{console.error(e.message||e);process.exit(1)});
