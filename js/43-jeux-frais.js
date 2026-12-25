/* Jeux : réponses rapides et à jour, pour tous les jeux (js/08 et js/17).
   Avant : deux modèles à la suite (45 s chacun), puis Gemini, puis la mémoire du modèle, et rien à l’écran avant la fin des images ; une réponse gardée ne vieillissait jamais.
   Maintenant : recherche avec relais (vtCourse), texte affiché tout de suite, images ensuite ; date du jour et patch exact dans la demande ;
   une réponse périmée ne se montre plus (choix d’Othman) : on attend la nouvelle, ou on dit qu’elle manque ; jamais la mémoire du modèle. */
let GW_RELAIS=10000,GW_MAX=40000,GW_ENCORE=8000,GW_PAUSE=65000,GW_SEC=1000;
/* jours avant de refaire une réponse ; LoL PC : aussi dès que le patch change */
const GW_J={lol:3,wr:3,'':7},GW_REPOS=6e5;
const gwJ=(u,ms,o)=>iaFetch(u,Object.assign({_to:ms||5000},o)).then(r=>r.ok?r.json():Promise.reject(r.status));
const gwCap=(p,ms)=>Promise.race([Promise.resolve(p).catch(()=>null),new Promise(ok=>setTimeout(()=>ok(null),ms))]);
/* Data Dragon dit 16.24 ; depuis 2025 le vrai nom du patch porte l’année : 26.24 */
const gwNom=v=>{const [a,b]=String(v||'').split('.');return b?(+a>=15?+a+10:a)+'.'+b:''};
const gwVer=()=>pvgPatchV((pvgD().lol||{}).v);
/* le modèle peut tourner en rond (« Q > E > W > R > Q > E… » jusqu’à la limite) et perdre la suite de sa réponse */
const GW_SEP=/\s*(?:→|➜|->|>)\s*/;
function gwTour(l){const S=l.split(GW_SEP);if(S.length<8)return null;const T=S.map(x=>x.replace(/\*/g,'').trim().split(/[\s:]+/).pop());for(let p=1;p<7;p++){let n=0;for(let i=p;i<=T.length;i++){if(i<T.length&&T[i]===T[i-p]&&T[i]){n++;continue}if(n>=p*3&&n+p>=8)return {S,a:i-n,b:i};n=0}}return null}
const gwBoucle=t=>String(t||'').split('\n').some(gwTour);
/* une seule fois la suite, le reste de la ligne gardé */
const gwDroit=l=>{for(let i=0;i<5;i++){const x=gwTour(l);if(!x)break;l=x.S.slice(0,x.a).concat(x.S.slice(x.b)).filter(Boolean).join(' > ')}return l};
/* titre d’une seule lettre dans un autre jeu que LoL : réponse faite avec l’ancienne consigne, à refaire */
const gwLettre=t=>/^\s*(#+\s*|\*\*)[QWER](\*\*)?\s*:?\s*$/m.test(t||'');
function gwVieux(c,kind){return gwBoucle(c.t||c.a)||!kind&&gwLettre(c.t||c.a)||!c.web&&(c.d<today()||!!iaKey(iaCfg(),'groq'))||c.d<addD(today(),-(GW_J[kind]||14))||kind==='lol'&&!!gwVer()&&c.pv!==gwVer()}
/* range une réponse mal mise en page : « Skill order: … » devient un titre, et « a؛ b؛ c » des lignes séparées */
const GW_T=/^(?:[-*•]\s*)?\**(patch(?: و ?role)?|runes?|summoner spells?|build|skill order|combos?(?: الأساسية)?|power spikes?|counters?|(?:\d )?tips?|نصائح)\**\s*:\s*\**\s*(.*)$/i,GW_S=/^(?:[-*•]\s*)?\**(roles?|keystone|primary|secondary|shards|start(?:ing items?)?|core(?: items?| build)?|boots(?: \+ enchant\w*)?|situational)\**\s*:\s*\**\s*(.*)$/i;
const gwRange=t=>pvoEsp(t).split('\n').flatMap(l=>{l=gwDroit(l.trim());if(!l||/^#/.test(l))return [l];const li=x=>x.split(/\s*[؛;]\s*/).map(y=>y.replace(/^[-*•]\s+/,'').trim()).filter(y=>/[^\s.،,]/.test(y)).map(y=>'- '+y);let m=l.match(GW_T);if(m)return ['## '+m[1],...li(m[2])];m=l.match(GW_S);if(m)return m[2]?li('**'+m[1]+'**: '+m[2]):['**'+m[1]+'**'];return /[؛;]/.test(l)?li(l):[l]}).join('\n');
/* « أهلاً بيك، معاك ألفريد… » avant la réponse : enlevé, seulement s’il y a une suite */
const GW_SAL=/^[\s\p{P}\p{S}]*(أهلا|اهلا|مرحبا|سلام|السلام|صباح|مساء|هاي|hello|hi\b|salut|bonjour)|معاك (ألفريد|الفريد|alfred)|^(أكيد|بالتأكيد|طبعا)[\s!،,.]/iu;
const gwIntro=t=>{const L=t.split('\n');let i=0;while(i<2&&i<L.length-1&&(!L[i].trim()||!/^\s*(#|[-*•]|\d+[.)])/.test(L[i])&&L[i].length<220&&GW_SAL.test(L[i].replace(/[\u064b-\u0652]/g,''))))i++;return L.slice(i).join('\n')};
const gwSans=t=>gwIntro(String(t||'').replace(/\[\[\s*(icons?|wiki)\s*:[^\]]*(\]\]|$)/gi,'').trim()).trim();
/* patch notes du wiki officiel (LoL PC) : ce qui a vraiment changé, par champion */
function gwNet(s){s=s.replace(/<ref[\s\S]*?<\/ref>|<[^>]+>/g,'').replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g,'$1');for(let i=0;i<8&&/\{\{[^{}]*\}\}/.test(s);i++)s=s.replace(/\{\{([^{}]*)\}\}/g,(_,x)=>{const a=x.split('|'),f=a.find(y=>/^\s*formula\s*=/.test(y)),v=a[1]||'';return /;/.test(v)&&f?f.split('=').slice(1).join('=').trim():a[0].trim()==='ap'?v.replace(/( to [\d.]+) \d+$/,'$1'):v});return s.replace(/'''?/g,'').replace(/[ \t]+/g,' ')}
function gwLit(t){const o={d:'',ch:{},L:[]},r=(t.match(/\|\s*Release\s*=\s*([^\n]*)/)||[])[1];if(r)o.d=gwNet(r).trim();const s=(t.split(/\n===\s*Champions\s*===\s*\n/)[1]||'').split(/\n==/)[0];
 s.split(/(?:^|\n);/).slice(1).forEach(b=>{const [h,...l]=gwNet(b).split('\n'),n=h.split(' - ')[0].trim(),x=l.map(y=>y.trim()).filter(y=>y&&!/bug fix|undocumented/i.test(y));/* un titre sans rien dessous ne dit rien */const g=x.filter((y,i)=>/^\*\*/.test(y)||!/^\*[^*]/.test(y)||/\d/.test(y)||/^\*\*/.test(x[i+1]||''));if(n&&g.some(y=>/\d/.test(y))){o.ch[pvgCk(n)]=g;o.L.push(n)}});return o.L.length?o:null}
const gwPage=v=>{const [a,b]=gwNom(v).split('.');return 'V'+a+'.'+b.padStart(2,'0')};
/* Le wiki refuse les navigateurs (contrôle Cloudflare). Dans l’ordre : déjà gardé sur le téléphone, lol/notes.json (tools/notes.cjs), le lecteur r.jina.ai, puis le wiki au cas où */
const GW_NK='alfred-notes',gwBon=(o,v)=>o&&o.v===v&&o.ch&&(o.L||[]).length?o:null;
async function gwNotes(){const v=gwVer();if(!v)return null;const W=PV.gwn=PV.gwn||{};if(W[v])return W[v];
 return W[v]=(async()=>{let o=null;try{o=gwBon(JSON.parse(localStorage.getItem(GW_NK)||'null'),v)}catch(_){}if(o)return o;
  const q=PVG_WIKI+'api.php?action=query&prop=revisions&rvprop=content&rvslots=main&format=json&formatversion=2&titles='+gwPage(v),lit=j=>{const p=((j.query||{}).pages||[])[0],t=p&&p.revisions&&p.revisions[0].slots.main.content,x=t&&gwLit(t);return x?gwBon({v,...x},v):null};
  for(const f of [async()=>gwBon(await gwJ('lol/notes.json?v='+v),v),async()=>lit(JSON.parse((await gwJ('https://r.jina.ai/'+q,9000,{headers:{Accept:'application/json'},credentials:'omit',referrerPolicy:'no-referrer'})).data.content)),async()=>lit(await gwJ(q+'&origin=*'))]){try{o=await f()}catch(_){}if(o)break}
  if(o)try{localStorage.setItem(GW_NK,JSON.stringify(o))}catch(_){}else delete W[v];return o})()}
/* début de la demande : quel jour on est, quel patch, et ce que les patch notes disent des champions demandés (ch : noms ; '*' : tous, en court) */
async function gwTete(kind,ch,n){const jeu=!kind&&n&&pvgD().L.find(x=>x.n===n);let s='اليوم: '+today()+'. بغيت المعلومات ديال دابا، ماشي القديمة: قلب بالإنجليزية وزيد '+today().slice(0,4)+' فالبحث، وخود أجدد مصدر، وماتعتمدش على اللي حافظ. ';
 if(kind==='wr')s+='اللعبة Wild Rift (ماشي PC): لقا هو الأول رقم آخر patch والتاريخ ديالو (دابا 7.2 ولا كبر منو)، وكتبهم فأول سطر. ';
 else if(kind==='lol'){await gwCap(pvgLol(),4000);const v=gwNom(gwVer());if(v){const N=await gwCap(gwNotes(),4000);s+='آخر patch ديال LoL PC دابا هو '+v+(N&&N.d?' ('+N.d+')':'')+': قلب على هاد patch بالضبط وكتب الرقم ديالو فأول سطر. ';
  if(N&&ch){const L=ch==='*'?N.L:ch.filter(Boolean);let f='';L.forEach(n=>{const x=N.ch[pvgCk(n)];const l=n+': '+(x?x.join(' ').replace(/\*+ ?/g,'· '):'no change');if((f+l).length<(ch==='*'?2500:1800))f+='\n'+l.slice(0,500)});if(f)s+='\nمن patch notes ديال '+v+' (مؤكدة):'+f+'\n'}}}
 else if(jeu&&pvgTy(jeu)&&!pvgInf(jeu))s+='هادي لعبة بقصة: ماتكتبش رقم patch ولا تاريخ فالبداية، دخل نيشان فالجواب. ';
 else s+='إلا كانت اللعبة كتبدل بالتحديثات (updates، seasons، DLC)، لقا آخر version والتاريخ ديالها، واعتمد عليها، وكتبها فأول سطر. ';
 return s+'جاوب مختصر: كل نقطة جملة وحدة.\n'}
async function gwAppel(m,sys,u,k,ms,mx){const r=await iaUp('groq','/chat/completions',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+k},_seul:1,_to:ms,body:JSON.stringify({model:m,temperature:.2,max_tokens:mx,reasoning_effort:'low',tool_choice:'required',tools:[{type:'browser_search'}],messages:[{role:'system',content:sys},{role:'user',content:u}]})},k);
 if(!r.ok){const e={status:r.status};if(r.status===429){const L=await iaRL(r);e.w=L.w;e.day=L.day}throw e}const x=((await r.json()).choices||[{}])[0].message||{},b=String(x.content||''),t=pvoClean(b.replace(/【[^】]*】/g,''));if(!t)throw {status:0,vide:1};const v={t,web:/【\d/.test(b)||!!(x.executed_tools||[]).length,src:[]};if(!v.web)throw {status:0,v:mx<2000?v:null};/* sans source : gardé seulement pour les durées */if(gwBoucle(t))throw {status:0,v:{...v,t:t.split('\n').map(gwDroit).join('\n')}};/* il tourne en rond : l’autre modèle d’abord */return v}
/* recherche d’un jeu ; court : petite question de fond (durée), le petit modèle d’abord */
async function gwCherche(sys,u,o){o=o||{};const k=iaKey(iaCfg(),'groq');if(!k)return pvoAI(sys,u,{search:true});
 const noms=['openai/gpt-oss-120b','openai/gpt-oss-20b'];if(o.court)noms.reverse();const dis=t=>o.say&&o.say(t);
 /* le quota gratuit de Groq est petit (8 000 mots-jetons par minute, 100 demandes par jour) : on dit la vraie raison, on attend une limite courte, puis un seul nouvel essai (aussi quand la réponse arrive vide) */
 const essai=async(q,mx)=>{const ex=iaEx(),M=noms.filter(m=>!ex[m]),E=[];if(!M.length)return {E,ex};const x=await vtCourse(M,m=>gwAppel(m,sys,q,k,GW_MAX,mx).catch(e=>{E.push(e||{});throw e}),GW_RELAIS,GW_MAX,o.say);return {x,E,ex}};
 let r=await essai(u,o.court?1500:4000);if(r.x&&r.x.e)throw r.x.e;if(r.x)return r.x;
 /* Groq épuisé ou en panne : le deuxième moteur (js/52), tout de suite plutôt que d’attendre */let tv='';if(tvCle()){dis('🔎 كنقلب بـ Tavily…');try{return await tvCherche(sys,u,o)}catch(e){if(e&&e.status==='oss')throw e;tv=e&&e.tv||''}if(!PV.d)throw {msg:'تسد'}}
 const vide=r.E.some(e=>e.vide),court=r.E.some(e=>e.status===429&&!e.day&&e.w!=null&&e.w<=GW_PAUSE/1000);if(!o.court&&(vide||court)&&noms.some(m=>!iaEx()[m])){const W=r.E.filter(e=>e.status===429&&!e.day&&e.w!=null&&e.w<=GW_PAUSE/1000).map(e=>e.w);
  if(W.length){const s=Math.ceil(Math.min(...W))+1;dis('⏳ البحث المجاني عمر دابا، غادي نعاود بوحدي من هنا '+s+' ثانية…');await new Promise(z=>setTimeout(z,s*GW_SEC))}else dis('🌐 ما كملش البحث، كنعاود مرة أخرى…');
  if(!PV.d)throw {msg:'تسد'};r=await essai(u+'\nدير بحث واحد ولا جوج، وجاوب قصير.',2500);if(r.x&&r.x.e)throw r.x.e;if(r.x)return r.x}
 const ex=iaEx(),plein=noms.every(m=>ex[m]);if(plein){const d=new Date(Math.min(...noms.map(m=>ex[m])));throw {msg:'البحث المجاني ديال اليوم تسالا. غادي يرجع تقريبا مع '+String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')+'.'+(tv?' '+tv:tvCle()?'':' باش ما يحبسش، زيد مفتاح Tavily فـ Réglages (فابور).'),quota:1}}
 throw {msg:r.E.some(e=>e.status===429)?'البحث المجاني عمر دابا. عاود من هنا دقيقة ولا جوج.':r.E.some(e=>e.status===413)?'السؤال طويل بزاف على البحث المجاني.':'البحث فالأنترنت ما كملش فالوقت. عاود من هنا دقيقة.'}}
/* carte « ce qui a changé » : patch notes du wiki, sans IA, donc tout de suite */
function gwCarte(bd,n){const c=el('div','pvcard pvgnt');c.hidden=true;bd.appendChild(c);(async()=>{await gwCap(pvgLol(),6000);const N=await gwNotes();if(!N||!c.isConnected)return;const x=N.ch[pvgCk(n)],h=el('div','pvcrh');h.append(el('b',null,'🩹 Patch '+gwNom(gwVer())),el('span','pvmeta',N.d));c.appendChild(h);
 if(!x)c.appendChild(el('div','pvmeta',n+' ماتبدل فيه والو فهاد patch.'));else x.slice(0,14).forEach(l=>{const d=el('div','pvol'+(/^\*\*/.test(l)?' pvob':' gwt'),l.replace(/^\*+ ?/,''));d.dir='ltr';c.appendChild(d)});c.appendChild(el('div','pvmeta pvgsrc','🌐 LoL Wiki'));c.hidden=false})().catch(()=>{})}
