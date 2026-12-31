/* النتائج : seulement ce qu’Othman suit. Échecs : retransmissions officielles de Lichess (API ouverte, sans clé), grands tournois seulement (niveau 4 et 5 de Lichess).
   Football : js/99-natija-kora.js. Rien n’est gardé dans le coffre, sauf la clé du football. Une page ouverte se relit toute seule pendant qu’un tour se joue ; cachée ou quittée, elle ne demande plus rien. */
const NT={v:0,t:0,C:null};
const ntLi=async p=>{const c=new AbortController(),t=setTimeout(()=>c.abort(),12000);try{const r=await fetch('https://lichess.org/'+p,{signal:c.signal,headers:{Accept:'application/json'}});if(!r.ok)throw {status:r.status};return await r.json()}finally{clearTimeout(t)}};
/* « Carlsen, Magnus » -> « Magnus Carlsen » */
const ntNom=n=>{const m=String(n||'؟').split(/\s*,\s*/);return m.length===2&&m[1]?m[1]+' '+m[0]:String(n||'؟')};
const ntHeure=ms=>{const d=new Date(ms);return alJour(alIso(d))+' · '+pvPad(d.getHours())+':'+pvPad(d.getMinutes())};
/* tournois à montrer : en cours ou annoncés, puis finis depuis moins de quatre jours */
function ntTournois(d,now){const vu=new Set(),P=((d.past||{}).currentPageResults||[]).filter(x=>now-((x.round||{}).finishedAt||0)<4*864e5);
return [...(d.active||[]),...(d.upcoming||[]),...P].filter(x=>x&&x.tour&&x.round&&(x.tour.tier||0)>=4&&!vu.has(x.tour.id)&&vu.add(x.tour.id)).map(x=>({id:x.tour.id,n:x.tour.name,l:(x.tour.info||{}).location||'',r:x.round,e:x.round.ongoing?2:x.round.finished?0:1})).sort((a,b)=>b.e-a.e||(a.e?(a.r.startsAt||1/0)-(b.r.startsAt||1/0):b.r.finishedAt-a.r.finishedAt))}
const ntPts=s=>({'1-0':['1','0'],'0-1':['0','1'],'½-½':['½','½']})[s]||null;
const ntCourt=n=>n.replace(/\s*\|\s*/g,' · ');
/* parties : en cours d’abord, puis les plus fortes */
const ntForce=g=>(g.players||[]).reduce((a,p)=>a+(p.rating||0),0);
const ntParties=G=>(G||[]).filter(g=>(g.players||[]).length===2).sort((a,b)=>(b.status==='*')-(a.status==='*')||ntForce(b)-ntForce(a));
const ntDirect=()=>{const s=el('span','ntd','مباشر');return s};
function ntCarte(g){const c=el('div','ntm'),S=ntPts(g.status);if(g.status==='*')c.append(ntDirect());g.players.forEach((p,i)=>{const l=el('div','ntj'+(S&&S[i]==='1'?' g':'')),n=el('bdi',null,ntNom(p.name));l.append(n,el('small',null,p.rating?String(p.rating):''),el('b',null,S?S[i]:'–'));c.append(l)});return c}
function ntTable(L){const t=el('table','ntt'),h=el('tr');['#','اللاعب','لعب','النقط'].forEach(x=>h.append(el('th',null,x)));t.append(h);L.forEach(p=>{const r=el('tr');[p.rank||'',null,p.played==null?'':p.played,p.score==null?'':String(p.score).replace(/^0\.5$/,'½').replace('.5','½')].forEach((x,i)=>{const d=el('td',i===1?'n':null,i===1?null:String(x));if(i===1)d.append(el('bdi',null,ntNom(p.name)));r.append(d)});t.append(r)});return t}
/* relecture : une seule horloge, jamais quand la page n’est plus là ou que le téléphone est ailleurs */
function ntRelit(B,v,ms,f){clearTimeout(NT.t);NT.t=setTimeout(()=>{if(NT.v!==v||!B.isConnected||!PV.d)return;document.hidden?ntRelit(B,v,ms,f):f()},ms)}
function ntDit(B,t,f){B.innerHTML='';const c=el('div','pvcard'),p=el('p','pvp',t);p.dir='rtl';c.append(p);if(f){const b=el('button','pvb','عاود جرب');b.type='button';b.onclick=f;c.append(b)}B.append(c)}
const ntPanne=e=>e&&e.status===429?'Lichess عامر دابا. عاود من هنا دقيقة.':'ما قدرتش نجيب النتائج. شوف الإنترنت.';
const NT_E={2:'كيتلعب دابا',1:'الجولة الجاية',0:'سالات'};
function ntEchecs(B,re){const v=++NT.v,ok=()=>NT.v===v&&B.isConnected;
const voir=()=>{const L=NT.C||[];B.innerHTML='';if(!L.length){ntDit(B,'ما كاين حتى دورة كبيرة هاد الأيام.');return}const a=el('div','alli');L.forEach(x=>{const w=alLigne('♟',ntCourt(x.n),x.e===2?x.r.name:x.e?NT_E[1]+(x.r.startsAt?': '+ntHeure(x.r.startsAt):''):NT_E[0]+(x.r.finishedAt?' '+alJour(alIso(new Date(x.r.finishedAt))):''),{s:'nt',fin:x.e===2?ntDirect():null,chv:1,fn:()=>{PV.ntq=x;re()}});w.querySelector('b').dir='auto';a.append(w)});B.append(a,el('p','pvmeta plno','غير الدورات الكبار. النتائج من Lichess، وكتقدر تكون معطلة شوية على حساب المنظمين.'))};
const lire=async()=>{try{NT.C=ntTournois(await ntLi('api/broadcast/top'),Date.now());if(!ok())return;voir();ntRelit(B,v,6e4,lire)}catch(e){if(!ok())return;if(NT.C)ntRelit(B,v,6e4,lire);else ntDit(B,ntPanne(e),()=>{ntDit(B,'كنجيب الدورات…');lire()})}};
if(NT.C)voir();else ntDit(B,'كنجيب الدورات…');lire()}
/* un tournoi : le tour, et le classement */
function ntTournoi(B,re){const x=PV.ntq,v=++NT.v,ok=()=>NT.v===v&&B.isConnected,k=PV.ntk||'m';let tout=PV.nta===x.id;
const h=el('div','pvcard ntq'),n=el('b',null,ntCourt(x.n)),sg=el('div','pvseg'),C=el('div'),b=el('button','pvb g','‹ كاع الدورات');n.dir='auto';h.append(n,el('p','pvmeta',[x.l,x.r.name].filter(Boolean).join(' · ')));b.type='button';b.onclick=()=>{PV.ntq=null;PV.ntk='m';re()};
[['m','المباريات'],['c','الترتيب']].forEach(([c,t])=>{const y=el('button',c===k?'on':'',t);y.type='button';y.setAttribute('aria-pressed',c===k);y.onclick=()=>{PV.ntk=c;re()};sg.append(y)});B.append(h,sg,C,b);
let G=null,L=null;const plus=(m,t)=>{const y=el('button','pvb g',t);y.type='button';y.onclick=()=>{PV.nta=x.id;tout=1;m()};return y};
const vM=()=>{C.innerHTML='';if(!G.length)return ntDit(C,x.r.startsAt&&x.r.startsAt>Date.now()?'الجولة كتبدا '+ntHeure(x.r.startsAt):'مازال ما بانو المباريات ديال هاد الجولة.');(tout?G:G.slice(0,12)).forEach(g=>C.append(ntCarte(g)));if(!tout&&G.length>12)C.append(plus(vM,'كاع المباريات ('+G.length+')'))};
const vC=()=>{C.innerHTML='';if(!L.length)return ntDit(C,'مازال ما كاين ترتيب.');C.append(ntTable(tout?L:L.slice(0,20)));if(!tout&&L.length>20)C.append(plus(vC,'الترتيب كامل ('+L.length+')'))};
const lire=async()=>{try{if(k==='c'){L=await ntLi('broadcast/'+x.id+'/players');if(!ok())return;L=Array.isArray(L)?L.filter(p=>p&&p.name):[];vC()}else{const d=await ntLi('api/broadcast/-/-/'+x.r.id);if(!ok())return;x.r={...x.r,...d.round,ongoing:!!d.round.ongoing};G=ntParties(d.games);vM()}if(x.r.ongoing)ntRelit(B,v,k==='c'?6e4:2e4,lire)}catch(e){if(!ok())return;if(G||L)ntRelit(B,v,6e4,lire);else ntDit(C,ntPanne(e),()=>{ntDit(C,'كنجيب…');lire()})}};
ntDit(C,'كنجيب…');lire()}
/* un sport par onglet ; le football a ses deux pages. PV.nto : f | x | b | l, PV.ntf : m | c */
const NT_O=[['f','الكرة'],['x','الشطرنج'],['b','الملاكمة'],['l','LoL']];
const ntOnglets=(L,k,f)=>{const g=el('div','pvseg');L.forEach(([c,t])=>{const y=el('button',c===k?'on':'',t);y.type='button';y.setAttribute('aria-pressed',c===k);y.onclick=()=>f(c);g.append(y)});return g};
function ntPage(bd,re){const k=PV.nto||'f',B=el('div','nt');bd.append(ntOnglets(NT_O,k,c=>{PV.nto=c;PV.ntq=null;re()}),B);
if(k==='x')return PV.ntq?ntTournoi(B,re):ntEchecs(B,re);if(k==='b')return bkPage(B,re);if(k==='l')return loPage(B,re);if(!bzCle())return bzForm(B,re);
const f=PV.ntf||'m',C=el('div');B.append(ntOnglets([['m','المباريات'],['c','الترتيب']],f,c=>{PV.ntf=c;re()}),C);f==='c'?bzClassement(C,re):bzMatchs(C,re)}
AL_V.nt=['النتائج',(b,r)=>ntPage(b,r)];AL_HD.nt=()=>'المباريات والترتيب ديال داكشي اللي كتبع';
AL_GR.find(g=>g[0]==='وقت الراحة')[1].push(['nt','🏆','النتائج',()=>'الكرة، الشطرنج، الملاكمة، LoL','score resultat lol league of legends lck msi worlds boxe ملاكمة بوكس classement match foot botola raja نتائج نتيجة ماتش مباراة ترتيب مباشر البطولة الرجاء الشطرنج echecs']);
