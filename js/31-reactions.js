/* Alfred réagit : au toucher, au regard (il suit le doigt), à ce qu’on enregistre et à la discussion. Tout est décidé sur le téléphone, sans IA. */
const AL_TOUCHE=[['clin','نعام، سي {n}؟'],['surpris','أويلي! كاين الباب، راه كيتدق.'],['calme','أنا هنا. وديما كنت هنا.'],['idee','اقتراح: كاس ديال الما دابا، ومن بعد نكملو.'],['fier','نتا غادي مزيان. وما كنقولهاش لأي واحد.'],['rire','هادي كتضحكني. غير ما تقولها لحتى واحد.'],['fache','الكسوة عاد حددتها، سي {n}.'],['coeur','الله يحفظك، سي {n}. وهادي ماشي ضحك.']];
const AL_JR={'😄':['rire','زوين. هاد الوجه كيليق بيك.'],'🙂':['fier','مزيان. نهار هادئ نعمة.'],'😐':['clin','نهار عادي. ماشي عيب، حتى هو خاصو يكون.'],'😞':['coeur','أنا معاك. إلا بغيتي تهضر، ورك على الهضرة ديالي.'],'😡':['triste','تنفس شوية، وما تقرر والو دابا. أنا كنسمع.']};
/* humeur passagère de l’accueil ; elle survit à un redessin de la page */
let _alR=null,_alT=0,_alN2=0;
function alScene(f,p,S){f._b=S.mood;p._b=S.t;if(_alR&&_alR.fin>Date.now())alPose(f,p,_alR.m,_alR.t);else _alR=null}
function alPose(f,p,m,t){if(f._m!==m){f._m=m;f.innerHTML=alfSvg(m,{corps:1});f.classList.remove('pop');void f.offsetWidth;f.classList.add('pop')}if(t!=null){p.textContent=t;p.parentNode.classList.toggle('re',t!==p._b)}}
function alReagit(m,t,ms){const fin=Date.now()+(ms||4600);_alR={m,t,fin};const f=$('.alstage .alf'),p=$('.alsay p');if(f&&p)alPose(f,p,m,t);alNav(m);clearTimeout(_alT);_alT=setTimeout(()=>{_alR=null;alNav(mzVis());const f=$('.alstage .alf'),p=$('.alsay p');if(f&&p&&f._b)alPose(f,p,f._b,p._b)},fin-Date.now())}
/* plus bas dans la page, on ne voit que le rond de la barre : il réagit aussi */
function alNav(m){const a=$('.alnav .alf');if(a){a.innerHTML=alfSvg(m);a.classList.toggle('vif',m!==mzVis())}}
function alTouche(){const [m,t]=AL_TOUCHE[_alN2++%AL_TOUCHE.length];alReagit(m,t.replace('{n}',pvoMe()))}
/* il suit le doigt des yeux */
{let t=0;const r=e=>{const s=$('.alstage .alfs');if(!s)return;const b=s.getBoundingClientRect(),x=e.clientX-(b.left+b.width*.5),y=e.clientY-(b.top+b.height*.3),d=Math.hypot(x,y)||1,k=Math.min(1,d/90);s.style.setProperty('--ex',(x/d*6*k).toFixed(1)+'px');s.style.setProperty('--ey',(y/d*5*k).toFixed(1)+'px');clearTimeout(t);t=setTimeout(()=>{s.style.removeProperty('--ex');s.style.removeProperty('--ey')},1800)};
for(const n of ['pointerdown','pointermove'])addEventListener(n,r,{passive:true})}
/* visage de la discussion : dès l’envoi, d’après les mots (sans IA, marche hors ligne) ; ensuite d’après le visage choisi par le modèle (h, js/22) */
const AL_FIN='(?=$|[\\s.,!?؟،])',alMots=(...L)=>new RegExp('(^|[\\s.,!?؟،])[وف]?(?:'+L.join('|')+')'+AL_FIN,'i'),AL_NON=/(^|\s)(ماشي|مابقيتش|ما بقيتش|machi|mabqitch|mab9itch)\s+(\S+\s+)?$/i;
const AL_TON=[['triste',alMots('حزين','حزينة','كنبكي','بكيت','توفى','توفات','مات','ماتت','الله يرحمو','الله يرحمها','مكتئب','محطم','مخنوق','قلبي ضرني','twfa','twefa','twfat','mat','matt','kanbki','bkit','hazin','7azin','makhno[u]?[q9]','triste','déprimé','deprime'),/😞|😢|😭|💔|☹|😔/],
['coeur',alMots('مقلق','مقلقة','عيان','عيانة','عييت','تعبان','خايف','مريض','مريضة','ضاق بيا','ضرني راسي','m[qk9][ae]?l{1,2}[ae]?[qk9]','3yan','3iyan','3yit','t3ban','khayf','mrid','stressé','stresse','fatigué','fatigue')],
['fete',alMots('نجحت','ربحت','ربحنا','قبلوني','تخرجت','ترقيت','تزاد عندي','nj7t','njht','najaht','rb7t','rbht','rb7na','[9q]ebloni','[9q]bloni'),/🎉|🥳|🏆/],
['inquiet',alMots('معصب','متنرفز','طلع ليا الدم','مشكل كبير','كسيدة','حادثة','tl3 lia d+e?m','m3asab','mnervi','énervé','accident','ksida')],
['rire',/ه{3,}|ha(ha)+|h{3,}|[\u{1F602}\u{1F923}\u{1F606}]|(^|\s)(lol|mdr|ضحكتيني|dahktini|d7ktini)(\s|$)/iu]];
function alTon(q){q=q||'';for(const [m,...R] of AL_TON)for(const r of R){const x=r.exec(q);if(x&&!AL_NON.test(q.slice(0,x.index+(x[1]||'').length)))return m}return 'calme'}
/* il parle avec ce visage le temps de lire la réponse, puis le garde */
function alParle(av,face,m,rep){const g=av._g={};face(m,1);setTimeout(()=>{if(av._g===g&&av._m===m&&av.isConnected&&av.querySelector('.dit'))face(m)},Math.min(6000,900+(rep||'').length*35))}
/* petit signe dans la discussion (action enregistrée) */
function alVisage(m){const a=$('.pvoc .alfch');if(!a)return;const g=a._g={},p=x=>{a._m=x;a.innerHTML=alfSvg(x,{corps:1,pres:1})};p(m);setTimeout(()=>{if(a._g===g&&a._m===m&&a.isConnected)p(mzVis())},2600)}
