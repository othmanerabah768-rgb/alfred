/* Alfred agent : il travaille en plusieurs étapes avec deux outils (« lire » les données, « chercher_web »), puis propose des actions.
   Vie privée :
   - « lire » n’envoie rien tant qu’Othman n’a pas donné la permission pour la catégorie (Argent, Rappels, Journal) ; elle se retire dans Réglages ;
   - les données lues ne vont qu’à Groq (ne garde pas les requêtes par défaut). Jamais à Gemini : son offre gratuite peut les réutiliser ;
   - une réponse ou un souvenir tirés de ces données sont marqués « pv » et restent cachés à Gemini ensuite ;
   - aucune écriture sans « سجل ». */
const AG_CAT={argent:['💰 الفلوس','money'],rappels:['🔔 التذكيرات','rem'],journal:['📓 اليوميات','jr'],emploi:['💼 طلبات الخدمة','cand'],progres:['📈 التقدم','prog']};
const AG_Q={solde:'argent',operations:'argent',dettes:'argent',objectifs:'argent',envies:'argent',rappels:'rappels',journal:'journal',candidatures:'emploi',progres:'progres'};
const agOk=c=>!!((PV.d&&PV.d.ag)||{})[c],agGroq=()=>!!iaKey(iaCfg(),'groq');
const AG_TOOLS=[{name:'lire',description:'Lire les données personnelles de l’utilisateur sur son téléphone. Chaque ligne a une ref (R1, R2…) à utiliser dans les actions de ce tour.',parameters:{type:'object',properties:{quoi:{type:'string',enum:Object.keys(AG_Q),description:'solde = solde, totaux et catégories du mois, estimation de ce qui restera à la fin du mois ; operations = dépenses et entrées ; dettes ; objectifs = épargne ; envies ; rappels ; journal ; candidatures = suivi des demandes d’emploi ; progres = où il en est : leçons de l’Académie lues, khatma et mémorisation du Coran, Elo et leçons d’échecs, jeux, victoires et défaites dans les jeux d’Alfred (Yu-Gi-Oh, Monopoly, Parchisi, échecs)'},du:{type:'string',description:'date de début YYYY-MM-DD (facultatif)'},au:{type:'string',description:'date de fin YYYY-MM-DD (facultatif)'},cherche:{type:'string',description:'mot à trouver (facultatif)'}},required:['quoi']}},
{name:'chercher_web',description:'Chercher une information récente sur Internet (actualité, prix, horaires, sport, définitions…). Ne jamais mettre de donnée personnelle dans la question.',parameters:{type:'object',properties:{question:{type:'string'}},required:['question']}}];
/* ---- outil lire : renvoie des lignes courtes, refs valables pour ce tour seulement ---- */
function agLire(a,ctx){const D=PV.d,q=a.quoi,S=L=>Math.round(L.reduce((s,x)=>s+x.a,0)*100)/100,f=a.cherche?nrm(a.cherche):'',du=alDate(a.du,''),au=alDate(a.au,''),I=d=>(!du||d>=du)&&(!au||d<=au),F=(...t)=>!f||t.some(x=>nrm(x||'').includes(f));
const ref=(k,x)=>{const id=String(k==='jr'?x.d:x.id),o=Object.entries(ctx.refs).find(([,v])=>v.k===k&&v.id===id);if(o)return o[0];const r='R'+(Object.keys(ctx.refs).length+1);ctx.refs[r]={k,id};return r};
const cut=(L,n,g)=>({total_lignes:L.length,montrees:Math.min(n,L.length),lignes:L.slice(0,n).map(g)}),cats=L=>{const o={};L.forEach(x=>o[x.c]=Math.round(((o[x.c]||0)+x.a)*100)/100);return o};
pvFxApply();const tx=D.tx||[];
if(q==='solde'){const m=alMoney(),Z=fmCalc(),k=today().slice(0,7),p=addD(k+'-01',-1).slice(0,7),M=(ym,t)=>tx.filter(x=>x.t===t&&x.d.slice(0,7)===ym);return {devise:'DH',solde:m.bal,mois:k,entrees:m.mi,depenses:m.mo,depenses_par_categorie:cats(M(k,'out')),plafonds:D.lim||{},mois_precedent:{mois:p,entrees:S(M(p,'in')),depenses:S(M(p,'out')),par_categorie:cats(M(p,'out'))},charges_fixes:(D.fx||[]).map(x=>({type:x.t==='in'?'entree':'depense',montant:x.a,categorie:x.c,note:x.n,jour:x.day})),fin_du_mois_estimee:Z.ok?{reste_environ:fmR(Z.e),entre:[fmR(Z.bas),fmR(Z.haut)],depense_par_jour:Math.round(Z.moy),jours_restants:Z.left,salaire_non_compte:Z.sal}:'pas assez de dépenses notées'}}
if(q==='operations'){const L=tx.filter(x=>(du||au||f?I(x.d):x.d.slice(0,7)===today().slice(0,7))&&F(x.c,x.n)).sort((x,y)=>x.d<y.d?1:-1),o=L.filter(x=>x.t==='out');return Object.assign({devise:'DH',total_depenses:S(o),total_entrees:S(L.filter(x=>x.t==='in')),depenses_par_categorie:cats(o)},cut(L,40,x=>({ref:ref('tx',x),type:x.t==='in'?'entree':'depense',montant:x.a,categorie:x.c,note:x.n||'',date:x.d})))}
if(q==='dettes')return cut((D.debts||[]).filter(x=>F(x.who,x.n)),30,x=>({ref:ref('debts',x),sens:x.dir==='io'?'je dois':'on me doit',personne:x.who,total:x.a,reste:Math.max(0,x.a-pvPaid(x)),retour_prevu:x.due||'',note:x.n||''}));
if(q==='objectifs')return cut((D.goals||[]).filter(x=>F(x.n)),30,x=>({ref:ref('goals',x),nom:x.n,cible:x.target,epargne:S(x.dep||[]),limite:x.by||''}));
if(q==='envies')return cut((D.wish||[]).filter(x=>F(x.n)),30,x=>({ref:ref('wish',x),nom:x.n,prix:x.p,priorite:x.pri}));
if(q==='rappels')return cut((D.rem||[]).filter(x=>I(x.d)&&F(x.n,x.no)&&(!x.done||du||f)).sort((x,y)=>x.d+(x.h||'')<y.d+(y.h||'')?-1:1),40,x=>({ref:ref('rem',x),texte:x.n,date:x.d,heure:x.h||'',note:x.no||'',fait:!!x.done,en_retard:!x.done&&x.d<today()}));
if(q==='journal'&&rzFerme())return {verrouille:'اليوميات مقفولة بكلمة السر: ما تقدرش تقراها. قولها لـ Othman.'};
if(q==='journal')return cut((D.jr||[]).filter(x=>I(x.d)&&F(x.t)).sort((x,y)=>x.d<y.d?1:-1),14,x=>({date:x.d,humeur:x.m,texte:String(x.t||'').slice(0,700)}));
if(q==='candidatures')return cut((D.cand||[]).filter(x=>I(x.d)&&F(x.ent,x.poste,x.to)).sort((x,y)=>x.d<y.d?1:-1),30,x=>({ref:ref('cand',x),entreprise:cdNm(x),poste:x.poste||'spontanée',envoyee:x.d,etat:{att:'en attente',int:'entretien',ok:'acceptée',no:'refusée'}[x.st],entretien:x.di||'',relances:x.rl||[],relance_prevue:cdNext(x)}));
if(q==='progres')return knProgres();
return {erreur:'inconnu'}}
/* exécute un appel ; peut interrompre le tour : {ask} (permission) ou {groq:1} (à refaire chez Groq) */
async function agTool(n,a,ctx){ctx.ou=1;a=a&&typeof a==='object'?a:{};
if(n==='lire'){if(!PV.d)throw {lk:1};/* verrouillé : la question reprendra à l’ouverture */const c=AG_Q[a.quoi];if(!c)return {erreur:'quoi invalide'};if(!agGroq())return {erreur:'lecture impossible : pas de clé Groq. Utilise [[show: '+AG_CAT[c][1]+']].'};
if(!agOk(c))throw {ask:c};if(ctx.p!=='groq')throw {groq:1};ctx.say(AG_CAT[c][0]+' · كيقرا…');ctx.pv=1;ctx.st.add('📖 '+AG_CAT[c][0].replace(/^\S+\s/,''));return agLire(a,ctx)}
if(n==='chercher_web'){const q=String(a.question||'').trim().slice(0,300);if(!q)return {erreur:'question vide'};ctx.say('🌐 كيقلب فالويب…');try{const x=await pvoAI('Réponds en français, court et factuel, seulement avec ce que la recherche web donne. Date du jour : '+today()+'. Donne les chiffres et les dates exacts. Si tu ne trouves pas, dis-le.',q,{search:true,only:ctx.pv?'groq':''});if(x.web)ctx.st.add('🌐 الويب');return {reponse:x.t.slice(0,3500),source:x.web?'web':'mémoire du modèle, peut être dépassée',sites:x.src||[]}}catch(e){return {erreur:'recherche impossible : '+pvoErr(e)}}}
if(n==='chercher_contenu')return knOutil(a,ctx);
if(n==='lire_lien')return lkOutil(a,ctx);
return {erreur:'outil inconnu'}}
const AG_MAX=6;
async function agErr(r){let m='';try{m=((await r.json()).error||{}).message||''}catch(_){}return {status:r.status,msg:m.slice(0,120)}}
async function agGem(sys,H,ctx){const c=iaCfg(),k=iaKey(c,'gem'),C=[];H.forEach(x=>{const role=x.r==='u'?'user':'model';if(C.length&&C[C.length-1].role===role)C[C.length-1].parts[0].text+='\n'+x.t;else C.push({role,parts:[{text:x.t}]})});if(C[0]&&C[0].role!=='user')C.shift();const du=(H[H.length-1]||{}).t||'',lg=du.length<=120&&!/[?؟]/.test(du)&&/^\S*\s?\S*\s?\S*(فكرني|ذكرني|سجل|زيد ليا|صرفت|خلصت|شريت|سلفت|fkerni|fekrni|sajel|srft|sreft|khlst|chrit|slft)/i.test(du);
for(let i=0;i<AG_MAX;i++){const b={systemInstruction:{parts:[{text:sys}]},contents:C,tools:[{functionDeclarations:AG_TOOLS}],generationConfig:Object.assign({maxOutputTokens:4096},/* demande courte (noter, rappeler) : réflexion légère, réponse plus rapide */lg?{thinkingConfig:{thinkingLevel:'LOW'}}:{})};if(i===AG_MAX-1)b.toolConfig={functionCallingConfig:{mode:'NONE'}};
const r=await iaUp('gem','/models/'+PVO_GM+':generateContent',{method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':k},body:JSON.stringify(b)},k);if(!r.ok)throw await agErr(r);
const j=await r.json(),ct=((j.candidates||[])[0]||{}).content||{},P=ct.parts||[],F=P.filter(x=>x.functionCall);if(!F.length)return pvoClean(P.filter(x=>!x.thought).map(x=>x.text||'').join(''));
C.push({role:'model',parts:P});const R=[];for(const x of F){const fc=x.functionCall;R.push({functionResponse:Object.assign({name:fc.name,response:await agTool(fc.name,fc.args,ctx)},fc.id?{id:fc.id}:{})})}C.push({role:'user',parts:R})}
return ''}
async function agGrq(sys,H,ctx){const c=iaCfg(),k=iaKey(c,'groq'),M=[{role:'system',content:sys}].concat(H.map(x=>({role:x.r==='u'?'user':'assistant',content:x.t})));let bad=0;
for(let i=0;i<AG_MAX;i++){const r=await iaUp('groq','/chat/completions',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+k},body:JSON.stringify({model:iaLive('groq',c.groqam),temperature:.6,max_tokens:2500,messages:M,tools:AG_TOOLS.map(f=>({type:'function',function:f})),tool_choice:i===AG_MAX-1?'none':'auto'})},k);
if(!r.ok){const e=await agErr(r);if(e.status===400&&/tool|function/i.test(e.msg)&&!bad++)continue;throw e}
const m=((await r.json()).choices||[{}])[0].message||{},T=m.tool_calls||[];if(!T.length)return pvoClean(m.content);
M.push({role:'assistant',content:m.content||'',tool_calls:T});for(const t of T){let a={};try{a=JSON.parse(t.function.arguments||'{}')}catch(_){}M.push({role:'tool',tool_call_id:t.id,content:JSON.stringify(await agTool(t.function.name,a,ctx))})}}
return ''}
/* un tour complet. msgs : historique brut ; renvoie {t,refs,pv,st} ou {ask} */
const AG_HID='(جواب فيه معلومات خاصة، ماكيبانش ليك. إلا محتاجها عيط لـ lire.)';
let AG_REL=9000;
async function agTurn(msgs,say){const c=iaCfg(),G=iaKey(c,'gem'),Q=agGroq(),mk=p=>({p,say,refs:{},pv:0,st:new Set()});if(!G&&!Q)throw {status:0,msg:'زيد مفتاح IA فالإعدادات باش Alfred يقدر يجاوب.'};
const out=async(t,x)=>{t=await knPropre(lkSur(t,x),x.refs);if(!t)throw {status:0,msg:'ما جاوبش هاد المرة. عاود جرب.'};return {t,refs:x.refs,pv:x.pv,st:[...x.st]}};let err=null;/* préparé avant : Alfred peut se verrouiller pendant l’attente */const S1=Q?pvoSys(1)+PVO_LANG:'';
const grq=async()=>{const x=mk('groq');x.pv=msgs.some(m=>m.pv)?1:0;return out(await agGrq(S1,msgs.slice(-10),x),x)};
if(!G)try{return await grq()}catch(e){if(e&&e.ask)return e;throw e}
/* Gemini d’abord. Groq part s’il échoue, ou s’il est encore muet au bout de AG_REL (pas s’il est déjà en train de chercher) ; la première bonne réponse, ou demande de permission, gagne */
return new Promise((ok,ko)=>{const x=mk('gem');let g=0,gk=0,qk=0,eq=null;const fin=()=>{clearTimeout(tr);if(gk&&(qk||!g))ko(qk&&!(err&&!(eq&&(eq.status||eq.lk)))?eq:err)},
part=()=>{if(g||!Q)return;g=1;grq().then(ok,e=>{if(e&&e.ask)return ok(e);eq=e;qk=1;fin()})},tr=setTimeout(()=>{if(!x.ou)part()},AG_REL);
agGem(pvoSys(0)+PVO_LANG,msgs.slice(-16).map(m=>({r:m.r,t:m.pv?AG_HID:m.t})),x).then(t=>out(t,x)).then(r=>{clearTimeout(tr);ok(r)},e=>{clearTimeout(tr);if(e&&e.ask)return ok(e);if(e&&e.lk)return ko(e);if(!(e&&e.groq))err=e;gk=1;if(!g&&Q){try{say('')}catch(y){return ko(y)}part()}else{if(!err)err=e;fin()}})})}
/* ---- mail : Alfred écrit, Gmail s’ouvre déjà rempli, Othman envoie lui-même. Une adresse n’est gardée que s’il l’a écrite (discussion ou mémoire) ---- */
function agAddr(v){v=String(v||'').trim().toLowerCase();if(!/^[^\s@,;?&]+@[^\s@,;?&]+\.[a-z]{2,}$/.test(v))return '';const O=pvoOz(),has=t=>(String(t).toLowerCase().match(/[^\s@,;:<>()«»"'،؛]+@[^\s@,;:<>()«»"'،؛]+/g)||[]).some(x=>x.replace(/[.!?؟]+$/,'')===v);return O.h.some(x=>x.r==='u'&&has(x.t))||O.mem.some(x=>has(x.t))?v:''}
const agMailUrl=o=>'mailto:'+encodeURIComponent(o.to).replace('%40','@')+'?subject='+encodeURIComponent(o.s)+'&body='+encodeURIComponent(o.x.replace(/\r?\n/g,'\r\n'));
function agMailCard(o,re){const c=el('div','alact agask agmail'),l=el('div'),T=(k,t,g)=>{const e=el(k,g||null,t);e.dir='auto';l.appendChild(e)};c.dir='rtl';T('small','✉️ مايل');T('div','لـ: '+(o.to||'(زيد العنوان فـ Gmail)'),'pvmeta');T('b',o.s||'(بلا موضوع)');T('div',o.x,'agmx');c.appendChild(l);
const f=el('div','alab'),a=el('a','pvb',o.st===1?'حل مرة أخرى':'✉️ Gmail'),k=el('button','pvb g','📋 نسخ');a.href=agMailUrl(o);a.onclick=()=>{pvAway();if(o.st!==1){o.st=1;pvSv();setTimeout(re,400)}};k.onclick=()=>{navigator.clipboard.writeText(o.x).then(()=>toast('تنسخ ✅'),()=>info('ما قدرتش ننسخ.'))};f.append(a,k);
if(!o.st){const n=el('button','pvb g','لا');n.onclick=()=>{o.st=2;pvSv();re()};f.appendChild(n)}c.appendChild(f);if(o.st)c.appendChild(el('span','alst',o.st===1?'تحل فـ Gmail، الإرسال عندك':'تلغى'));return c}
/* ---- actions sur une ligne existante ---- */
const AG_N={rem:['التذكير',x=>x.n],tx:['العملية',x=>pvCn(x.c)+' '+pvMoney(x.a)+(x.n?' · '+x.n:'')],debts:['الدين',x=>x.who+' '+pvMoney(x.a)],goals:['الهدف',x=>x.n],wish:['الحاجة اللي بغيتي',x=>x.n],cand:['طلب الخدمة',x=>cdNm(x)+(x.poste?' · '+x.poste:'')]};
const agFind=(k,id)=>((PV.d&&PV.d[k])||[]).find(x=>String(x.id)===id);
function agCheck(o,refs){const s=(v,n)=>String(v==null?'':v).trim().slice(0,n||200),num=v=>typeof v==='number'?v:pvNum(s(v)),pos=v=>{const n=num(v);return n>0&&n<1e8?Math.round(n*100)/100:0};
if(o.t==='itv')return {t:'itv',poste:s(o.poste,100),lang:CD_L[o.lang]?o.lang:'fr'};
if(o.t==='learn')return apCheck(o);
if(o.t==='cand')return {t:'cand',to:agAddr(o.to),poste:s(o.poste,100).replace(/^candidature spontan.*$/i,''),lang:CD_L[o.lang]?o.lang:'fr'};
if(o.t==='mail'){if(!s(o.x,3000))return null;return {t:'mail',to:agAddr(o.to),s:s(o.s,150),x:s(o.x,3000)}}
if(o.t==='debt'){const a=pos(o.a);if(!s(o.who)||!a||!['io','om'].includes(o.dir))return null;return {t:'debt',dir:o.dir,who:s(o.who,80),a,due:alDate(o.due,''),n:s(o.n)}}
if(o.t==='goal'){const a=pos(o.a);if(!s(o.n)||!a)return null;return {t:'goal',n:s(o.n),a,by:alDate(o.by,'')}}
const R=(refs||{})[s(o.r)],x=R&&agFind(R.k,R.id);if(!x||!AG_N[R.k])return null;const b={t:o.t,k:R.k,id:R.id,l:AG_N[R.k][1](x)};
if(o.t==='del')return b;if(o.t==='rel')return R.k==='cand'?b:null;if(o.t==='cst')return R.k==='cand'&&CD_S[o.s2]?Object.assign(b,{s2:o.s2,d:alDate(o.d,''),h:/^([01]\d|2[0-3]):[0-5]\d$/.test(o.h||'')?o.h:''}):null;if(o.t==='ok')return R.k==='rem'&&!x.done?b:null;
if(o.t==='pay'){const a=pos(o.a);return R.k==='debts'&&a?Object.assign(b,{a}):null}
if(o.t==='dep'){const a=Math.round(num(o.a)*100)/100;return R.k==='goals'&&a&&Math.abs(a)<1e8?Object.assign(b,{a}):null}
if(o.t==='mod'){const V=o.set||{},set={},H=k=>V[k]!==undefined,txt=k=>{if(H(k)&&s(V[k]))set[k]=s(V[k])},dt=k=>{if(H(k)){const d=alDate(V[k],'');if(d)set[k]=d}},am=(k,to)=>{if(H(k)&&pos(V[k]))set[to||k]=pos(V[k])};
if(R.k==='rem'){txt('n');dt('d');if(H('h')&&/^(([01]\d|2[0-3]):[0-5]\d)?$/.test(V.h||''))set.h=V.h||''}if(R.k==='tx'){am('a');txt('n');dt('d');if(H('c')){const c=alCat(V.c,x.t==='in'?pvCatsIn:pvCats,'');if(c)set.c=c}}
if(R.k==='debts'){am('a');txt('who');txt('n');dt('due')}if(R.k==='goals'){txt('n');am('a','target');dt('by')}if(R.k==='wish'){txt('n');am('a','p')}
Object.keys(set).forEach(k=>{if((x[k]==null?'':x[k])===set[k])delete set[k]});return Object.keys(set).length?Object.assign(b,{set,b:Object.fromEntries(Object.keys(set).map(k=>[k,x[k]==null?'':x[k]]))}):null}
return null}
/* false = la ligne n’existe plus */
function agDo(o){const D=PV.d;if(o.t==='debt'){(D.debts=D.debts||[]).push({id:pvId(),paid:[],d:today(),dir:o.dir,who:o.who,a:o.a,due:o.due,n:o.n});return true}
if(o.t==='goal'){(D.goals=D.goals||[]).push({id:pvId(),n:o.n,target:o.a,by:o.by,dep:[]});return true}
const x=agFind(o.k,o.id);if(!x)return false;if(o.t==='del')D[o.k]=D[o.k].filter(y=>y!==x);else if(o.t==='cst')cdSet(x,o.s2,o.d,o.h);else if(o.t==='ok')x.done=1;else if(o.t==='pay')(x.paid=x.paid||[]).push({d:today(),a:o.a});else if(o.t==='dep')(x.dep=x.dep||[]).push({d:today(),a:o.a});else if(o.t==='mod')Object.assign(x,o.set);return true}
const AG_F={n:'الاسم',d:'النهار',h:'الساعة',a:'المبلغ',c:'الفئة',who:'الشخص',due:'الرجوع',target:'المبلغ',by:'آخر أجل',p:'الثمن'};
function agTx(o){const v=(k,y)=>y===''||y==null?'—':['a','target','p'].includes(k)?pvMoney(y):['d','due','by'].includes(k)?alDm(y):y;
return o.t==='cst'?['💼 حالة الطلب',o.l,CD_S[o.s2].join(' ')+(o.d?' · '+alDm(o.d)+(o.h?' '+o.h:''):'')]:o.t==='debt'?['🤝 دين جديد',o.who+' · '+pvMoney(o.a),(o.dir==='io'?'خاصك ترد':'خاصو يرد ليك')+(o.due?' · '+alDm(o.due):'')]:o.t==='goal'?['🎯 هدف جديد',o.n,pvMoney(o.a)+(o.by?' · '+alDm(o.by):'')]:
o.t==='ok'?['✅ سالا',o.l,'']:o.t==='del'?['🗑 مسح '+AG_N[o.k][0],o.l,'']:o.t==='pay'?['🤝 تخلص من الدين',pvMoney(o.a),o.l]:o.t==='dep'?[o.a>0?'🎯 زيد فالهدف':'🎯 جبد من الهدف',pvMoney(Math.abs(o.a)),o.l]:['✏️ بدل '+AG_N[o.k][0],o.l,Object.keys(o.set).map(k=>AG_F[k]+': \u2068'+v(k,o.b[k])+'\u2069 ← \u2068'+v(k,o.set[k])+'\u2069').join('\n')]}
/* carte de permission dans la discussion */
function agAskCard(x,allow,deny){const c=el('div','alact agask'),l=el('div');c.dir='rtl';l.append(el('small',null,'🔐 الإذن ديالك'),el('b',null,'Alfred يقرا: '+AG_CAT[x.ask][0]));const m=el('div','pvmeta','غادي يمشي غير اللي محتاج لـ Groq باش يحسب ويجاوب. Groq كيقول ما كيخليش البيانات، إلا فحالة مشكل تقني ولا abus (حتى 30 يوم). ما كتمشيش لـ Gemini. تقدر تحيد الإذن من الإعدادات.');l.appendChild(m);c.appendChild(l);
if(x.askd)c.appendChild(el('span','alst',x.askd===1?'✅ سمحتي':'لا'));else{const f=el('div','alab'),y=el('button','pvb','اسمح'),n=el('button','pvb g','لا');y.onclick=allow;n.onclick=deny;f.append(y,n);c.appendChild(f)}return c}
/* réglages */
function agSet(card,note,re){const c=card('🔐 شنو يقدر Alfred يقرا'),D=PV.d;note(c,agGroq()?'غير ملي السؤال ديالك محتاج ليها، وكتمشي لـ Groq بوحدو (عمرها ما كتمشي لـ Gemini، حيت النسخة الفابور ديالو تقدر تعاود تستعمل المعلومات).':'خاص مفتاح Groq باش Alfred يقرا المعلومات ديالك. بلا بيه، كيوريهم ليك بلا ما يقراهم.');
Object.entries(AG_CAT).forEach(([k,[l]])=>{const r=el('div','pvcrh'),b=el('button','pvi',agOk(k)?'✅ مسموح':'⭕ لا');r.style.padding='6px 0';const s=el('span',null,l);b.setAttribute('aria-pressed',String(agOk(k)));b.onclick=()=>{D.ag=Object.assign({},D.ag,{[k]:agOk(k)?0:1});pvSv();re()};r.append(s,b);c.appendChild(r)})}
