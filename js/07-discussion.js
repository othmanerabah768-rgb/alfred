/* Appels IA de la discussion et mise en forme arabe + latin. */
const PVO_GM='gemini-2.5-flash',PVO_DD='https://ddragon.leagueoflegends.com';
const pvoClean=t=>{t=String(t||'').replace(/<think>[\s\S]*?<\/think>/g,'').trim();try{if(typeof iagClean==='function')t=iagClean(t)}catch(_){}return t};
/* appel IA : recherche web d'abord si demandée (infos à jour), sinon modèle normal */
async function pvoAI(sys,user,o){o=o||{};const c=iaCfg();
 if(!iaProv())throw {status:0,msg:'زيد مفتاح IA فـ Réglages باش Alfred يقدر يجاوب.'};
 if(o.search&&iaKey(c,'gem')){const k=iaKey(c,'gem');try{
  const b={systemInstruction:{parts:[{text:sys}]},contents:[{role:'user',parts:[{text:user}]}],tools:[{google_search:{}}],generationConfig:{temperature:.2,maxOutputTokens:8192}};
  const r=await iaUp('gem','/models/'+PVO_GM+':generateContent',{method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':k},body:JSON.stringify(b)},k);
  if(r.ok){const j=await r.json(),cd=(j.candidates||[])[0]||{},g=cd.groundingMetadata||{};const t=pvoClean((cd.content&&cd.content.parts||[]).map(x=>x.text||'').join(''));
   if(t)return {t,web:!!((g.webSearchQueries||[]).length||(g.groundingChunks||[]).length),src:(g.groundingChunks||[]).map(x=>x.web&&x.web.title).filter(Boolean).filter((x,i,a)=>a.indexOf(x)===i).slice(0,4)}}}catch(e){if(e&&e.status==='oss')throw e}}
 if(o.search&&iaKey(c,'groq')){const k=iaKey(c,'groq');try{
  const r=await iaUp('groq','/chat/completions',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+k},body:JSON.stringify({model:'groq/compound-mini',temperature:.2,messages:[{role:'system',content:sys},{role:'user',content:user}]})},k);
  if(r.ok){const j=await r.json(),m=((j.choices||[])[0]||{}).message||{},t=pvoClean(m.content);if(t)return {t,web:/compound/.test(j.model||'')&&!!(m.executed_tools||[]).length,src:[]}}}catch(e){if(e&&e.status==='oss')throw e}}
 const p=iaProv();let m=c[p+'m'];if(!m){m=iaPick(p,await iaModels(p,iaKey(c,p)));c[p+'m']=m;iaSv(c)}
 const t=pvoClean(await iaCall(p,iaKey(c,p),m,sys,user,null,false));if(!t)throw {status:0,msg:'réponse vide'};return {t,web:false,src:[]}}
const pvoErr=e=>(e&&e.msg&&!e.status)?e.msg:(typeof iaErr==='function'?iaErr(e):'Erreur');
/* texte simple (titres, **gras**, listes) -> éléments, sans HTML de l'IA */
/* v248 : arabe + noms latins sur la même ligne : la ligne prend le sens arabe (rtl) et chaque morceau latin
   (avec son icône) est isolé dans <bdi> ; sinon les phrases se mélangent (« Doran's Shield (كيعطي… ») */
const PVO_AR=/[\u0600-\u06FF]/,PVO_LAT=/[A-Za-zÀ-ÿŒœ0-9](?:[A-Za-zÀ-ÿŒœ0-9]|[ '’\-\/.,:%+&]+(?=[A-Za-zÀ-ÿŒœ0-9]))*/g;
function pvoBidi(d,t,put){put=put||((n,x)=>n.appendChild(document.createTextNode(x)));if(!PVO_AR.test(t)){put(d,t);return}let i=0;t.replace(PVO_LAT,(m,o)=>{if(o>i)d.appendChild(document.createTextNode(t.slice(i,o)));const b=document.createElement('bdi');b.dir='ltr';put(b,m);d.appendChild(b);i=o+m.length;return m});if(i<t.length)d.appendChild(document.createTextNode(t.slice(i)))}
function pvoDir(d,t){d.dir=PVO_AR.test(t)?'rtl':'ltr'}
function pvoMd(t,im){const w=el('div','pvomd');const IK=im?Object.keys(im).filter(k=>k.length>2).sort((a,b)=>b.length-a.length):[],IR=IK.length?new RegExp('('+IK.map(k=>k.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|')+')','gi'):null;
 const txt=(d,p)=>{if(!IR){d.appendChild(document.createTextNode(p));return}let i=0;p.replace(IR,(m,_,o)=>{if(o>i)d.appendChild(document.createTextNode(p.slice(i,o)));const k=IK.find(x=>x.toLowerCase()===m.toLowerCase()),g=el('img','pvoic');g.alt='';g.src=im[k];g.onerror=()=>g.remove();d.append(g,document.createTextNode(m));i=o+m.length;return m});if(i<p.length)d.appendChild(document.createTextNode(p.slice(i)))};
 String(t||'').split('\n').forEach(l=>{const s=l.trim();if(!s){w.appendChild(el('div','pvosp'));return}
 let cls='pvol',x=s;if(/^#{1,4}\s/.test(s)){cls='pvoh';x=s.replace(/^#+\s*/,'')}else if(/^\*\*[^*]+\*\*:?$/.test(s)){cls='pvoh';x=s.replace(/\*\*/g,'')}else if(/^([-*•]|\d+[.)])\s+/.test(s)){cls='pvol pvob';x=s.replace(/^[-*•]\s+/,'• ')}
 const d=el('div',cls);pvoDir(d,x);x.split(/(\*\*[^*]+\*\*)/).forEach(p=>{if(/^\*\*[^*]+\*\*$/.test(p)){const b=el('b');pvoBidi(b,p.slice(2,-2),txt);d.appendChild(b)}else if(p)pvoBidi(d,p.replace(/\*/g,''),txt)});w.appendChild(d)});return w}
/* v247 : Alfred comprend mieux : darija en lettres latines (3=ع, 7=ح, 9=ق), abréviations de chat (cv = ça va…),
   français mélangé ; une correction est acceptée tout de suite et retenue. Vraie conversation à tours (pas un résumé collé),
   Gemini d'abord (meilleur en darija), sinon Groq gpt-oss-120b, puis les autres modèles (iaUp). */
const PVO_LANG='\n\nكيفاش تفهم الكتابة ديالو: كيكتب بزاف بالدارجة بحروف لاتينية (Arabizi: 3=ع، 7=ح، 9=ق، 5/kh=خ، gh=غ، ch=ش) وكيخلط مع الفرنسية واختصارات الشات. أمثلة: cv/cava/sava = ça va (لاباس)، slm/salam = السلام، bsh/bach = باش، wach = واش، mzn/mzyan = مزيان، hmd/lhamdolah = الحمد لله، bzf = بزاف، ghi = غير، dyal = ديال، nta = نتا، ana = أنا، bghit = بغيت، chno/achno = شنو، fin = فين، kifach = كيفاش، 3lach = علاش، wakha/wkha = واخا، safi = صافي، tbarklah = تبارك الله، mrc/merci = شكرا، stp = عافاك، dsl = سمح ليا، tkt = ماتقلقش، jsp = ماعرفتش، pk = علاش، mdr/lol/hhh = كيضحك، bjr/bsr = صباح/مساء الخير، wsh/wesh = واش / السلام، ntla9aw = نتلاقاو، bslama = بسلامة. '+
 'فكر فالمعنى ديال الجملة كاملة وفالسياق ماشي فكلمة بوحدها: «cv» فالتحية ولا بوحدها = ça va، ماشي curriculum vitae. إلا ما فهمتيش مزيان سول سؤال قصير عوض ما تخمن. '+
 'إلا صححك (مثلا «لا، بغيت نقول…»)، قبل التصحيح ديريكت، سمح بكلمة وحدة وجاوب على المعنى الصحيح، وماتعاودش الجواب القديم ولا التفسير الغالط أبدا، وزيد [[عقل: «الكلمة» عندو = المعنى]]. ماتعاودش نفس الجملة اللي قلتي من قبل.';
async function pvoTalk(sys,H){const c=iaCfg(),last=H[H.length-1];
 const gk=iaKey(c,'gem');if(gk){try{const C=[];H.forEach(x=>{const role=x.r==='u'?'user':'model';if(C.length&&C[C.length-1].role===role)C[C.length-1].parts[0].text+='\n'+x.t;else C.push({role,parts:[{text:x.t}]})});if(C[0]&&C[0].role!=='user')C.shift();
  const r=await iaUp('gem','/models/'+PVO_GM+':generateContent',{method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':gk},body:JSON.stringify({systemInstruction:{parts:[{text:sys}]},contents:C,generationConfig:{temperature:.8,maxOutputTokens:4096}})},gk);
  if(r.ok){const j=await r.json(),cd=(j.candidates||[])[0]||{},t=pvoClean((cd.content&&cd.content.parts||[]).filter(x=>!x.thought).map(x=>x.text||'').join(''));if(t)return t}}catch(e){if(e&&e.status==='oss'&&!iaKey(c,'groq'))throw e}}
 const k=iaKey(c,'groq');if(k){const M=[{role:'system',content:sys}].concat(H.map(x=>({role:x.r==='u'?'user':'assistant',content:x.t})));
  const r=await iaUp('groq','/chat/completions',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+k},body:JSON.stringify({model:c.groqam||'openai/gpt-oss-120b',temperature:.8,max_tokens:1500,messages:M})},k);
  if(!r.ok){let m='';try{m=((await r.json()).error||{}).message||''}catch(_){}throw {status:r.status,msg:m.slice(0,120)}}const j=await r.json(),t=pvoClean(((j.choices||[])[0]||{}).message?.content);if(t)return t}
 if(!iaProv())throw {status:0,msg:'زيد مفتاح IA فـ Réglages باش Alfred يقدر يجاوب.'};
 return (await pvoAI(sys,last.t,{})).t}
