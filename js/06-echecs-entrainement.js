/* Échecs : entraînement, Stockfish, analyse, import Chess.com. */
/* Othman veut progresser : 1) « تدريب اليوم » (8 exercices : d'abord ses propres erreurs, puis des problèmes à son niveau, surtout son thème faible) ;
   2) Elo problèmes et Elo parties ; 3) adversaire qui suit son Elo ; 4) analyse par Stockfish, dont les erreurs deviennent des exercices (répétition espacée) ; 5) finales à jouer.
   Fichiers dans chess/ (chargés à la première utilisation, gardés dans le cache « alf-chess-N » que sw.js ne vide pas) :
   stockfish.wasm(.js) = stockfish.js 10.0.2 de N. Fiekas, GPL v3 (Copying.txt) ; problemes.txt = 3 500 problèmes de la base Lichess (CC0), « id|fen|coups uci|elo|thèmes », le 1er coup est celui de l'adversaire.
   Sans ces fichiers (hors ligne la première fois), l'ancien moteur local (59) prend le relais.
   Données : PV.d.cxt (chiffrées et synchronisées avec la salle). */
const CXFV='alf-chess-1';
const cxI=t=>'\u2066'+t+'\u2069';
/* hors ligne, sw.js répond index.html à une adresse inconnue : on refuse tout ce qui est du HTML */
async function cxFile(n){let c=null;try{c=await caches.open(CXFV);const h=await c.match(n);if(h)return h}catch(_){}
const r=await fetch(n+'?v='+CXFV);if(!r.ok||/html/i.test(r.headers.get('content-type')||''))throw new Error('fichier absent : '+n);
if(c){try{await c.put(n,r.clone());for(const k of await caches.keys())if(k.startsWith('alf-chess')&&k!==CXFV)caches.delete(k)}catch(_){}}return r}
/* ---- Stockfish ---- */
const CXE={w:null,p:null,q:Promise.resolve(),cur:null,mp:1,bad:0};
function cxEngine(){if(CXE.p)return CXE.p;if(Date.now()<CXE.bad)return Promise.reject(new Error('moteur'));
CXE.p=(async()=>{const [js,wa]=await Promise.all([cxFile('chess/stockfish.wasm.js').then(r=>r.text()),cxFile('chess/stockfish.wasm').then(r=>r.arrayBuffer())]);
const wu=URL.createObjectURL(new Blob([wa],{type:'application/wasm'})),ju=URL.createObjectURL(new Blob([js.replace('wasmBinaryFile="stockfish.wasm"','wasmBinaryFile="'+wu+'"')],{type:'text/javascript'}));
const w=new Worker(ju);await new Promise((ok,ko)=>{const t=setTimeout(()=>ko(new Error('moteur lent')),20000);w.onerror=()=>{clearTimeout(t);ko(new Error('moteur'))};w.onmessage=e=>{if(e.data==='uciok'){clearTimeout(t);ok()}};w.postMessage('uci')});
URL.revokeObjectURL(wu);URL.revokeObjectURL(ju);w.onmessage=e=>cxInfo(String(e.data));w.onerror=()=>cxEngineStop();CXE.w=w;CXE.mp=1;return w})();
CXE.p.catch(()=>{CXE.p=null;CXE.bad=Date.now()+30000});return CXE.p}
function cxEngineStop(){const w=CXE.w,c=CXE.cur;CXE.w=CXE.p=CXE.cur=null;if(w)w.terminate();if(c)c.ko(new Error('moteur arrêté'))}
function cxInfo(l){const c=CXE.cur;if(!c)return;if(l.startsWith('bestmove')){CXE.cur=null;c.ok(c.r.filter(Boolean));return}
if(/ (lower|upper)bound/.test(l))return;const m=/^info .*?\bdepth (\d+)\b.*?\bscore (cp|mate) (-?\d+).*? pv (.+)/.exec(l);if(!m)return;const k=+((/ multipv (\d+)/.exec(l)||[])[1]||1),n=+m[3];
c.r[k-1]={d:+m[1],cp:m[2]==='cp'?n:n>0?100000-n*100:-100000-n*100,mate:m[2]==='mate'?n:null,pv:m[4].trim().split(' ')}}
/* une seule recherche à la fois ; score du point de vue du camp au trait */
function cxGo(fen,o){const run=async()=>{const w=await cxEngine();let t;try{return await new Promise((ok,ko)=>{CXE.cur={r:[],ok,ko};t=setTimeout(()=>{ko(new Error('moteur bloqué'));cxEngineStop()},15000);
const mp=o.mp||1;if(CXE.mp!==mp){CXE.mp=mp;w.postMessage('setoption name MultiPV value '+mp)}w.postMessage('position fen '+fen);w.postMessage('go depth '+(o.d||12)+(o.mt?' movetime '+o.mt:'')+(o.sm?' searchmoves '+o.sm:''))})}finally{clearTimeout(t)}};
const p=CXE.q.then(run);CXE.q=p.catch(()=>{});return p}
/* ---- outils ---- */
function cxToFen(s){let f='';for(let r=0;r<8;r++){let e=0;for(let c=0;c<8;c++){const p=s.b[r*8+c];if(!p){e++;continue}if(e){f+=e;e=0}const k=' pnbrqk'[Math.abs(p)];f+=p>0?k.toUpperCase():k}if(e)f+=e;if(r<7)f+='/'}
return f+' '+(s.t===1?'w':'b')+' '+(['K','Q','k','q'].filter((_,i)=>s.c[i]).join('')||'-')+' '+(s.ep>=0?cxSq(s.ep):'-')+' '+(s.hm||0)+' 1'}
const cxU=m=>cxSq(m.f)+cxSq(m.t)+(m.p?' pnbrq'[m.p]:'');
const cxKey=s=>s.b.join(',')+s.t+s.c.join('')+s.ep;
const cxRep3=h=>{const k=cxKey(h[h.length-1]);return h.filter(s=>cxKey(s)===k).length>=3};
/* chances de gain en % à partir des centipions (formule publique de Lichess) */
const cxWp=cp=>50+50*(2/(1+Math.exp(-0.00368208*Math.max(-1500,Math.min(1500,cp))))-1);
/* note d'un coup : perte en % de chances de gain ; r={bm,bs,ps,ok,rep} */
function cxRow(s,pm,r,ply){const same=cxU(r.bm)===cxU(pm),dw=same||r.ps===null?0:Math.max(0,cxWp(r.bs)-cxWp(r.ps));
const cls=same||dw<=2?'best':dw<=6?'good':dw<=12?'inac':dw<=22?'err':'blu';
let txt=cxWhy(s,pm,r,same,ply);if(r.rep&&['inac','err','blu'].includes(cls))txt+='\nالرد القوي ديال الخصم: '+cxI(r.rep);
return {bm:r.bm,loss:same||r.ps===null?0:Math.max(0,Math.min(1000,r.bs-r.ps)),dw:Math.round(dw*10)/10,cls,txt,ok:r.ok||[cxU(r.bm)],lost:cxWp(r.bs)<20?1:0}}
/* analyse complète ; alive() arrête le travail si l'écran a changé */
async function cxAnaGame(g,mine,pct,alive){const h=[cxNew()];g.mv.forEach(m=>h.push(cxMake(h[h.length-1],m)));const n=g.mv.length,rows={};let ev=null;
try{const E=[];for(let i=0;i<=n;i++){if(!alive())return null;const lg=cxLegal(h[i]);if(!lg.length)E.push([{cp:cxIn(h[i])?-100000:0,pv:[]}]);else{const r=await cxGo(cxToFen(h[i]),{d:13,mt:450,mp:3});if(!r.length)throw new Error('vide');E.push(r)}pct(Math.round(i/n*100))}
ev=E.map((r,i)=>Math.round(cxWp(r[0].cp*h[i].t)));
for(let i=0;i<n;i++){if(!mine(i))continue;const a=E[i],b=cxParse(h[i],a[0].pv[0]),rp=E[i+1][0].pv[0],rm=rp&&cxParse(h[i+1],rp);
/* une note prise un coup plus tard varie toute seule de quelques points : un coup qui paraît mauvais est comparé au meilleur depuis la même position */
const pu=cxU(g.mv[i]),tp=a.find(x=>x.pv[0]===pu);let bs=a[0].cp,ps=tp?tp.cp:-E[i+1][0].cp;
if(!tp&&cxWp(bs)-cxWp(ps)>6){const f=cxToFen(h[i]),x=(await cxGo(f,{d:15,mt:5000}))[0],y=(await cxGo(f,{d:15,mt:5000,sm:pu}))[0];if(!alive())return null;if(x&&y){bs=x.cp;ps=Math.min(x.cp,y.cp)}}
rows[i]=cxRow(h[i],g.mv[i],{bm:{f:b.f,t:b.t,p:b.p||0},bs,ps,ok:a.filter(x=>cxWp(a[0].cp)-cxWp(x.cp)<=4).map(x=>x.pv[0]),rep:rm?cxSan(h[i+1],rm):''},i)}}
catch(_){if(!alive())return null;ev=null;const idx=[];for(let i=0;i<n;i++)if(mine(i))idx.push(i);for(let k=0;k<idx.length;k++){if(!alive())return null;const i=idx[k];rows[i]=cxRow(h[i],g.mv[i],cxAnalyse(h[i],g.mv[i],900),i);pct(Math.round((k+1)/idx.length*100));await new Promise(r=>setTimeout(r,12))}}
return {n,v:2,rows,ev,sf:ev?1:0}}
/* ---- adversaire : niveau Elo approximatif (Stockfish regarde moins loin et choisit parfois un coup moins bon).
   Demande d’Othman (30/12/2026) : jamais « bête ». Un coup trop mauvais (cxMarge) n’est plus jamais choisi ; ses erreurs sont petites, ou viennent de ce qu’il ne regarde pas assez loin. « المستوى ديالي » joue 100 points au-dessus de lui ---- */
const CXLV={1:1000,2:1500,3:2100},cxNiv=l=>CXLV[l]||Math.max(500,Math.round((cxTr().gr+100)/50)*50),cxMarge=e=>60+340*Math.exp(-(e-500)/500);
/* h : les positions de la partie ; quand il gagne, il ne tourne pas en rond.
   go.g(m) : ce que l’adversaire aime, en centipions (« رحلة بطل العالم », js/99-batal-partie.js) ; ne change que son choix entre des coups déjà acceptables ; go.d : sa profondeur, sinon elle suit elo */
async function cxReply(s,elo,h,go){const lg=cxLegal(s);if(!lg.length)return null;if(lg.length===1)return lg[0];
try{if(elo>=2100){const r=await cxGo(cxToFen(s),{d:elo>=2400?16:11,mt:900,mp:go&&go.g?3:1});let b=r[0],n=0;if(go&&go.g)r.forEach((x,i)=>{const m=cxParse(s,x.pv[0]);if(!m||r[0].cp-x.cp>25)return;const y=x.cp+go.g(m);if(!i||y>n){b=x;n=y}});return cxParse(s,b.pv[0])||lg[0]}
const r=await cxGo(cxToFen(s),{d:go&&go.d||(elo<900?3:elo<1300?5:elo<1700?7:9),mt:700,mp:Math.min(lg.length,elo<1300?16:8)});
const T=260*Math.exp(-(elo-500)/480),v=x=>Math.max(-1200,Math.min(1200,x.cp)),vu=new Set((v(r[0])>50&&h||[]).map(cxKey)),R0=r.filter(x=>v(r[0])-v(x)<=cxMarge(elo)),R1=R0.filter(x=>!vu.has(cxKey(cxMake(s,cxParse(s,x.pv[0]))))),R=R1.length?R1:R0,W=R.map(x=>Math.exp((v(x)-v(r[0]))/T+(go&&go.g?go.g(cxParse(s,x.pv[0]))/40:0)));let z=Math.random()*W.reduce((a,b)=>a+b,0),i=0;while(i<W.length-1&&(z-=W[i])>0)i++;
return cxParse(s,R[i].pv[0])||lg[0]}catch(_){return cxBest(s,elo<1000?1:elo<1700?2:3)}}
/* ---- progression ---- */
const cxTr=()=>{const D=PV.d,X=D.cxt=D.cxt||{};X.pr=X.pr||1000;X.pn=X.pn||0;X.gr=X.gr||900;X.gn=X.gn||0;X.th=X.th||{};X.h=X.h||[];X.my=X.my||[];X.seen=X.seen||[];X.st=X.st||{d:'',n:0};X.fin=X.fin||{};return X};
const cxDay=k=>{const d=new Date();d.setDate(d.getDate()+(k||0));return d.getFullYear()+'-'+pvPad(d.getMonth()+1)+'-'+pvPad(d.getDate())};
function cxElo(r,op,sc,n){const K=n<10?80:n<30?40:20;return Math.max(400,Math.min(2800,Math.round(r+K*(sc-1/(1+Math.pow(10,(op-r)/400))))))}
function cxHist(X){const t=cxDay(),l=X.h[X.h.length-1];if(l&&l[0]===t){l[1]=X.pr;l[2]=X.gr}else X.h.push([t,X.pr,X.gr]);X.h=X.h.slice(-180)}
/* fin de partie contre l'ordi : renvoie la variation d'Elo */
function cxRateGame(elo,res){const X=cxTr(),o=X.gr;X.gr=cxElo(X.gr,elo,res==='win'?1:res==='draw'?.5:0,X.gn);X.gn++;cxHist(X);pvSv();return X.gr-o}
/* erreurs d'une partie analysée -> exercices */
function cxMine(g,hist){if(g.mode!=='ai'||!g.an)return 0;const X=cxTr();let n=0;Object.keys(g.an.rows).forEach(i=>{const r=g.an.rows[i];if(!['err','blu'].includes(r.cls)||r.lost)return;const f=cxToFen(hist[i]);if(X.my.some(m=>m.f===f))return;X.my.unshift({f,ok:r.ok,pm:cxU(g.mv[i]),due:cxDay(),iv:0,d:cxDay()});n++});
if(X.my.length>90)X.my=X.my.filter(m=>m.iv<4).concat(X.my.filter(m=>m.iv>=4)).slice(0,90);return n}
const CXIV=[1,3,7,21];
function cxMyDone(m,ok){if(ok){m.iv=Math.min(4,m.iv+1);m.due=m.iv>=4?'9999':cxDay(CXIV[m.iv])}else{m.iv=0;m.due=cxDay(1)}pvSv()}
const cxDue=op=>cxTr().my.filter(m=>m.due<=cxDay()&&(!op||m.op));
/* thèmes : lettre -> [nom, conseil, leçon] */
const CXTH={a:['مات فحركة','قبل كل حركة شوف كاع الشاهات الممكنة: وحدة منهم تقدر تكون مات.','attack'],b:['مات فجوج','ابدا بالشاهات، وشوف فين يقدر الملك يهرب من بعد كل وحدة.','attack'],c:['مات فـ 3 ولا كثر','احسب غير الحركات الإجبارية: شاه، أخذ، تهديد بالمات.','calc'],
f:['الفورشيت','قلب على مربع كتهاجم منو جوج قطع فدقة، خصوصا بالحصان.','fork'],p:['الكلوباج','قطعة ما تقدرش تتحرك هي قطعة ضعيفة: زيد هاجمها.','pin'],s:['الأنفلاد','هاجم القطعة الغالية، وملي تهرب خود لي وراها.','pin'],d:['الهجوم المكشوف','شوف واش عندك قطعة ملي تتحرك كتفتح الطريق لقطعة أخرى.','disc'],
h:['قطعة بلا حماية','من بعد كل حركة ديال الخصم سول: شنو بقا بلا حماية؟','calc'],t:['قطعة محبوسة','قطعة ما عندها فين تهرب: هاجمها بقطعة رخيصة.','calc'],k:['مات الممر','الملك محبوس ورا البيادق ديالو والرتبة الأخيرة خاوية.','attack'],x:['التضحية','ما تحيدش من بالك حركة غير حيت كتخسر قطعة: احسب شنو كيجي من بعد.','attack'],
r:['إبعاد المدافع','لقا القطعة لي كتحمي كلشي، وخودها ولا بعدها.','calc'],q:['البيدق الممرر','بيدق قريب من الترقية كيسوا بحال قطعة: دفعو.','pawns'],e:['الفينال','دخل الملك للعب، والبيدق الممرر هو السلاح.','end1'],m:['تكتيك عام','شاهات، أخذات، تهديدات: بهاد الترتيب.','calc']};
let CXB2=null;
async function cxBank(){if(CXB2)return CXB2;const t=await(await cxFile('chess/problemes.txt')).text();CXB2=t.split('\n').filter(l=>l&&l[0]!=='#').map(l=>{const [id,f,m,r,th]=l.split('|');return {id,f,m:m.split(' '),r:+r,th:th||'m'}});return CXB2}
function cxWeak(X){return Object.keys(X.th).filter(k=>CXTH[k]&&k!=='m'&&X.th[k][1]>=3&&X.th[k][0]<.65).sort((a,b)=>X.th[a][0]-X.th[b][0])[0]||null}
function cxPick(B,X,th,not){const sn=new Set(X.seen.concat(not||[])),tg=X.pr-60+(Math.random()-.5)*160;let L=B.filter(p=>!sn.has(p.id)&&(!th||p.th.includes(th)));
if(!L.length){const n=new Set((not||[]).concat(X.seen.slice(-5)));L=B.filter(p=>!n.has(p.id)&&(!th||p.th.includes(th)))}if(!L.length)L=B;
return L.map(p=>[Math.abs(p.r-tg)+Math.random()*30,p]).sort((a,b)=>a[0]-b[0])[0][1]}
function cxPzDone(p,ok){const X=cxTr(),o=X.pr;X.pr=cxElo(X.pr,p.r,ok?1:0,X.pn);X.pn++;X.seen=X.seen.filter(i=>i!==p.id).concat(p.id).slice(-1500);
[...p.th].forEach(k=>{const t=X.th[k]=X.th[k]||[.5,0];t[0]=Math.round((t[0]+((ok?1:0)-t[0])*.2)*1000)/1000;t[1]++});cxHist(X);pvSv();return X.pr-o}
/* ---- plateau d'exercice : z={s,pre,sol,ok,pm} ; first(ok) au premier résultat, end() à la fin ---- */
function cxSolve(host,z,first,end){host.innerHTML='';const me=z.pre?-z.s.t:z.s.t,flip=me===-1,H=[z.s],L=[null];let k=0,i=0,sel=-1,over=false,wait=true,told=false,hint=-1,promo=null;
const msg=el('div','chst'),sub=el('div','chp cxsub'),bh=el('div','chbw'),ctl=el('div','chr cxctl');host.append(msg,bh,ctl,sub);
const top=()=>H[H.length-1],say=(t,c)=>{msg.textContent=t;msg.className='chst'+(c?' '+c:'')},tell=ok=>{if(!told){told=true;first(ok)}};
const push=u=>{const m=cxParse(top(),u);if(!m)return false;L.push(m);H.push(cxMake(top(),m));k=H.length-1;return true};
const turn=()=>say((me===1?'⚪ الأبيض':'⚫ الأسود')+' كيلعب: لقا أحسن حركة');
const fin=t=>{over=true;wait=false;say(t,'cxok');draw();end()};
const step=()=>{if(i>=z.sol.length){fin(told0?'✅ مزيان! حليتيها.':'هادي هي الحركة. غادي ترجع ليك من بعد.');return}wait=true;draw();setTimeout(()=>{if(!host.isConnected)return;push(z.sol[i++]);wait=false;draw()},450)};
let told0=true;
const good=(m,u)=>{if(u===z.sol[i])return 1;if(z.ok&&i===0&&z.ok.includes(u))return 2;const n=cxMake(top(),m);return !cxLegal(n).length&&cxIn(n)?2:0};
const mv=async m=>{const u=cxU(m),g=good(m,u);sel=-1;hint=-1;promo=null;
if(g){push(u);sub.textContent='';if(i===0||told0)turn();if(g===2)i=z.sol.length;else i++;if(i>=z.sol.length)tell(told0);step();return}
told0=false;tell(false);const s=top(),n=cxMake(s,m),sn=cxSan(s,m);if(!z.err||!z.err.pm)z.err={s,pm:u,bm:z.sol[i]};/* pour « علاش؟ » */wait=true;H.push(n);L.push(m);k=H.length-1;say('❌ '+cxI(sn)+' ماشي هي','al');draw();
let why='';if(z.book)why='هاد الحركة ماشي ديال هاد الخط.';else try{const r=await Promise.race([cxGo(cxToFen(n),{d:11,mt:400}),new Promise(o=>setTimeout(()=>o(null),2500))]);const b=r&&r[0]&&r[0].pv[0]&&cxParse(n,r[0].pv[0]);if(b)why='الخصم كيرد بـ '+cxI(cxSan(n,b))+(r[0].mate>0?' وغادي يدير ليك مات.':r[0].cp>150?' وكيولي هو لي رابح.':r[0].cp>-80?' والتفوق مشى.':'. كاينة حركة أحسن.')}catch(_){}
setTimeout(()=>{if(!host.isConnected||over)return;H.pop();L.pop();k=H.length-1;wait=false;sub.textContent=why?why+' عاود جرب.':'عاود جرب.';draw()},900)};
const tap=q=>{if(over||wait||k!==H.length-1||promo)return;const s=top(),lg=cxLegal(s);if(sel>=0){const c=lg.filter(m=>m.f===sel&&m.t===q);if(c.length>1){promo=c;draw();return}if(c.length){mv(c[0]);return}}sel=s.b[q]*s.t>0&&q!==sel?q:-1;draw()};
function draw(){const s=H[k],tg={};if(sel>=0)cxLegal(s).forEach(m=>{if(m.f===sel)tg[m.t]=1});bh.innerHTML='';bh.appendChild(cxBoard(s,{flip,sel:sel>=0?sel:hint,tg,lm:L[k],ck:cxIn(s)?s.b.indexOf(6*s.t):-1,onTap:tap}));ctl.innerHTML='';
const B=(l,f,c)=>{const b=el('button',c||'pvb g',l);b.type='button';b.onclick=f;ctl.appendChild(b)};
if(promo){[5,4,3,2].forEach(x=>B(CXG[x]+'︎',()=>mv(promo.find(m=>m.p===x)),'chc big'));return}
if(over){B('◀',()=>{k=Math.max(0,k-1);draw()},'chc big');B('▶',()=>{k=Math.min(H.length-1,k+1);draw()},'chc big');return}
const aid=()=>{told0=false;tell(false);if(!z.err)z.err={s:top(),pm:'',bm:z.sol[i]}};
B('💡 تلميح',()=>{if(wait||over)return;aid();const m=cxParse(top(),z.sol[i]);hint=m?m.f:-1;sel=-1;sub.textContent='حرك القطعة لي مضوية.';draw()});
B('👁 الحل',()=>{if(wait||over)return;aid();sel=-1;const go=()=>{if(!host.isConnected)return;if(i<z.sol.length&&push(z.sol[i++])){wait=true;draw();setTimeout(go,800)}else fin('هادي هي الحركة: '+cxI(cxSan(H[z.pre?1:0],L[z.pre?2:1])))};go()})}
if(z.pre){say('الخصم كيلعب…');draw();setTimeout(()=>{if(!host.isConnected)return;push(z.pre);wait=false;turn();draw()},600)}else{wait=false;turn();if(z.pm){const m=cxParse(z.s,z.pm);sub.textContent='من اللعبة ديالك: هنا لعبتي '+(m?cxI(cxSan(z.s,m)):z.pm)+' وكانت غلطة'+(z.k>1?' (درتيها '+z.k+' مرات)':'')+'.'}draw()}}
/* ---- séance : exercices l'un après l'autre ---- */
function cxRun(box,re,o){const X=cxTr(),w=el('div','pvch cxt th-'+((PV.d.chess||{}).th||'vert')),hd=el('div','cxhd'),bk=el('button','pvb g','→ الرجوع'),inf=el('b'),host=el('div'),ft=el('div');w.dir='rtl';bk.onclick=()=>{PV.cxm=o.op?{m:'op'}:null;re()};hd.append(bk,inf);w.append(hd,host,ft);box.appendChild(w);const got=[];
const day=o.m==='day'?X.day:null;
const head=()=>{inf.textContent=day?'تدريب اليوم '+Math.min(day.i+1,day.q.length)+'/'+day.q.length:o.m==='my'?(o.op?'أغلاط الافتتاح: ':'أغلاطي: ')+cxDue(o.op).length:(o.th?CXTH[o.th][0]+' · ':'')+'Elo '+X.pr};
const next=async()=>{if(!w.isConnected)return;ft.innerHTML='';head();let p=null,m=null;
if(day){if(day.i>=day.q.length){cxDayEnd(w,re);return}const id=day.q[day.i];if(id.startsWith('m:'))m=X.my.find(x=>x.f===id.slice(2));
/* une ligne de « الافتتاحات ديالي » (js/65) ; rien à montrer : un problème à la place */
if(id.startsWith('r:')){const i=day.i,ok=await cxrJour(host,ft,id.slice(2),l=>{day.q[i]='r:'+l;pvSv()},ok=>{day.i++;if(ok)day.ok++;pvSv()},()=>{const nx=el('button','pvb cxgo',day.i>=day.q.length?'🏁 النتيجة':'الموالي ◀');nx.onclick=()=>{host.innerHTML='';next()};ft.appendChild(nx)});if(ok||!w.isConnected)return;day.q[i]='p:';pvSv()}}
else if(o.m==='my'){m=cxDue(o.op)[0];if(!m){PV.cxm=o.op?{m:'op'}:null;re();return}}
if(!m){let B;try{B=await cxBank()}catch(_){host.innerHTML='';host.appendChild(el('div','chp','خاصك الإنترنت أول مرة باش يتحملو التمارين. من بعد كيخدمو بلا إنترنت.'));return}
if(!w.isConnected)return;const id=day?day.q[day.i].slice(2):null;p=(id&&B.find(x=>x.id===id))||cxPick(B,X,o.th||(day&&day.i%2?cxWeak(X):null),got);if(day){day.q[day.i]='p:'+p.id;pvSv()}got.push(p.id)}
let res=null;const note=el('div');ft.appendChild(note);
const z=m?{s:cxFen(m.f),sol:[m.ok[0]],ok:m.ok,pm:m.pm,k:m.k}:{s:cxFen(p.f),pre:p.m[0],sol:p.m.slice(1)};
cxSolve(host,z,ok=>{if(m){cxMyDone(m,ok);res=ok?(m.iv>=4?'🎉 هاد الغلطة صافي حفظتيها.':'📅 مزيان. غادي ترجع ليك من بعد '+CXIV[m.iv]+' أيام باش ما تنساهاش.'):'📅 غادي ترجع ليك غدا.'}else{const d=cxPzDone(p,ok);res='Elo '+cxI(X.pr+' ('+(d>=0?'+':'')+d+')')}
if(day){day.i++;if(ok)day.ok++;pvSv()}},
()=>{const c=el('div','pvcard');c.appendChild(el('div','chp',res||''));if(p){const t=[...p.th].filter(x=>CXTH[x]);c.appendChild(el('div','chp','🏷 '+t.map(x=>CXTH[x][0]).join(' · ')));c.appendChild(el('div','chp','💡 '+CXTH[t[0]||'m'][1]))}
const nx=el('button','pvb cxgo',day&&day.i>=day.q.length?'🏁 النتيجة':'الموالي ◀');nx.onclick=next;ft.innerHTML='';ft.append(nx,c);
const e=z.err||{s:z.pre?cxMake(z.s,cxParse(z.s,z.pre)):z.s,pm:'',bm:z.sol[0]};cxProf(ft,m&&!e.pm?Object.assign({},e,{pm:m.pm}):e)})};next()}
/* ---- séance du jour ---- */
function cxDayMake(X){const my=cxDue().slice(0,3).map(m=>'m:'+m.f),q=my.slice();if(cxrUn())q.unshift(...cxbDue().slice(0,2).map(k=>'r:'+k),'r:');while(q.length<8)q.push('p:');X.day={d:cxDay(),q,i:0,ok:0,r0:X.pr}}
function cxDayEnd(w,re){const X=cxTr(),D=X.day,t=cxDay();if(!D.end){D.end=1;X.st={d:t,n:X.st.d===t?X.st.n:X.st.d===cxDay(-1)?X.st.n+1:1};pvSv();try{confetti()}catch(_){}}
w.innerHTML='';const c=el('div','pvcard cxc');c.append(el('div','chacc',D.ok+'/'+D.q.length),el('div','chst','كملتي تدريب اليوم 🔥 '+X.st.n),el('div','chml','Elo التمارين: '+cxI(D.r0+' → '+X.pr)));const k=cxWeak(X);if(k)c.appendChild(el('div','chp','🎯 خدم أكثر على: '+CXTH[k][0]+'. '+CXTH[k][1]));
const a=el('button','pvb cxgo','♟ دابا لعب لعبة'),b=el('button','pvb g','→ الرجوع');a.onclick=()=>{PV.cxm=null;PV.cxs='play';re()};b.onclick=()=>{PV.cxm=null;re()};c.append(a,b);w.appendChild(c)}
/* ---- finales à jouer contre Stockfish ; g='win' (mat) ou 'draw' ---- */
const CXFI=[['q','ملكة ضد ملك وحدو','8/8/8/3k4/8/8/8/3QK3 w - - 0 1','win','ضيق على الملك بالملكة من بعيد، جيب الملك ديالك، ورد البال من pat.'],
['rr','جوج أطوار','8/8/8/3k4/8/8/8/R3K2R w - - 0 1','win','السلم: طور كيسد صف والآخر كيدير شاه، بالتناوب.'],
['r','طور ضد ملك وحدو','8/8/8/3k4/8/8/8/R3K3 w - - 0 1','win','صغر الصندوق بالطور، والملك خاصو يجي يعاون.'],
['kp','بيدق وملك: وصل للترقية','4k3/8/4K3/4P3/8/8/8/8 w - - 0 1','win','الملك هو لي كيتقدم قدام البيدق، ماشي البيدق.'],
['kpd','دافع ضد البيدق','4k3/8/8/4P3/4K3/8/8/8 b - - 0 1','draw','بقا قدام البيدق، وملي يقرب الملك ديالو دير المعارضة.'],
['luc','لوسينا: بني الجسر','3K4/3P1k2/8/8/8/8/2r5/4R3 w - - 0 1','win','الطور للصف الرابع، من بعد خرج الملك واستر عليه بالطور.'],
['phi','فيليدور: تعادل بالطور','4k3/7R/8/3KP3/8/r7/8/8 b - - 0 1','draw','حط الطور فالصف السادس (a6)، وملي يتقدم البيدق هبط للرتبة الأولى ودير الشاهات من اللور.'],
['qp','ملكة ضد بيدق قريب يترقى','8/8/8/8/Q7/4K3/1p6/1k6 w - - 0 1','win','بالشاهات جبر الملك يوقف قدام البيدق ديالو، وديك الساعة قرب الملك ديالك.']];
function cxFinList(w,re){const X=cxTr();w.appendChild(el('div','chml','الموقف كيبان ساهل، ولكن خاصك تكملو ضد Stockfish بيدك.'));CXFI.forEach(f=>{const b=el('button','pvcard chlr');b.type='button';b.append(el('span',null,(X.fin[f[0]]?'✅ ':'▫️ ')+f[1]),el('em',null,f[3]==='win'?'ربح':'تعادل'));b.onclick=()=>{PV.cxm={m:'fin',id:f[0]};re()};w.appendChild(b)})}
function cxFinPlay(w,re,f){const s0=cxFen(f[2]),me=s0.t,win=f[3]==='win';let H=[s0],L=[null],sel=-1,busy=false,over=null,promo=null,n=0;
const msg=el('div','chst'),bh=el('div','chbw'),ctl=el('div','chr'),tip=el('div','chp','💡 '+f[4]);w.append(el('h3','chh',f[1]),msg,bh,ctl,tip);const top=()=>H[H.length-1];
const end=(ok,t)=>{over=1;busy=false;if(ok){cxTr().fin[f[0]]=1;pvSv();try{confetti()}catch(_){}}msg.textContent=(ok?'✅ ':'❌ ')+t;msg.className='chst '+(ok?'cxok':'al');draw()};
const chk=()=>{const s=top(),lg=cxLegal(s);if(!lg.length&&cxIn(s)){end(s.t!==me,s.t!==me?'مات! هاد الفينال ديالك.':'مات. عاود من الأول.');return true}
const dr=cxStatus(s,lg)||(cxRep3(H)?'rep':'');if(dr){end(!win,(win?'تعادل ':'مزيان، تعادل ')+'('+({stale:'pat',rep:'نفس الموقف 3 مرات',fifty:'50 حركة',insuf:'ما بقاتش قطع كافية'}[dr])+')');return true}return false};
const add=m=>{H.push(cxMake(top(),m));L.push(m);sel=-1;promo=null};
const go=async m=>{add(m);n++;busy=true;draw();if(chk())return;const r=await cxReply(top(),2600);if(!w.isConnected||over||!r)return;add(r);busy=false;if(chk())return;
if(!win&&n>=15){busy=true;draw();try{const v=await cxGo(cxToFen(top()),{d:16,mt:1200});if(!w.isConnected)return;if(v[0]&&v[0].cp>-150){end(true,'صمدتي 15 حركة والموقف تعادل. مزيان!');return}}catch(_){}busy=false}
draw()};
const tap=q=>{if(busy||over||promo)return;const s=top();if(sel>=0){const c=cxLegal(s).filter(m=>m.f===sel&&m.t===q);if(c.length>1){promo=c;draw();return}if(c.length){go(c[0]);return}}sel=s.b[q]*s.t>0&&q!==sel?q:-1;draw()};
function draw(){const s=top(),tg={};if(sel>=0)cxLegal(s).forEach(m=>{if(m.f===sel)tg[m.t]=1});if(!over){msg.textContent=busy?'⏳ Stockfish كيفكر…':win?'خاصك تربح':'خاصك تعادل';msg.className='chst'}bh.innerHTML='';bh.appendChild(cxBoard(s,{flip:me===-1,sel,tg,lm:L[L.length-1],ck:cxIn(s)?s.b.indexOf(6*s.t):-1,onTap:tap}));ctl.innerHTML='';
if(promo){[5,4,3,2].forEach(x=>{const b=el('button','chc big',CXG[x]+'︎');b.onclick=()=>go(promo.find(m=>m.p===x));ctl.appendChild(b)});return}
const a=el('button','pvb'+(over?'':' g'),'🔄 من الأول');a.onclick=()=>{if(busy)return;re()};ctl.appendChild(a)}draw()}
/* ---- courbe Elo ---- */
function cxSpark(v){const a=Math.min(...v)-20,b=Math.max(...v)+20,W=300,Hh=56,P=v.map((y,i)=>[(i/(v.length-1)*W).toFixed(1),(Hh-(y-a)/(b-a)*Hh).toFixed(1)]),d=el('div','cxsp');d.setAttribute('role','img');d.setAttribute('aria-label','Elo '+v[0]+' → '+v[v.length-1]);
d.innerHTML='<svg viewBox="-4 -4 308 64"><polyline points="'+P.map(p=>p.join(',')).join(' ')+'" fill="none" stroke="#f0cf85" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/><circle cx="'+P[P.length-1][0]+'" cy="'+P[P.length-1][1]+'" r="4" fill="#f0cf85"/></svg>';return d}
/* ---- onglet « تدريب » ---- */
function pvCxTrain(box,re){const X=cxTr(),t=cxDay(),M=PV.cxm;cxBank().catch(()=>{});
if(M&&M.m!=='fin'){if(M.m==='day'&&(!X.day||X.day.d!==t)){cxDayMake(X);pvSv()}cxRun(box,re,M);return}
const w=el('div','pvch cxt th-'+((PV.d.chess||{}).th||'vert'));w.dir='rtl';box.appendChild(w);
if(M){const bk=el('button','pvb g','→ الرجوع');bk.onclick=()=>{PV.cxm=M.id?{m:'fin'}:null;re()};w.appendChild(bk);const f=CXFI.find(x=>x[0]===M.id);if(f)cxFinPlay(w,re,f);else cxFinList(w,re);return}
const go=m=>()=>{PV.cxm=m;re()},on=X.day&&X.day.d===t,fin=on&&X.day.i>=X.day.q.length,sk=X.st.d===t||X.st.d===cxDay(-1)?X.st.n:0;
const c=el('div','pvcard'),r=el('div','cxst');[['Elo التمارين',X.pr],['Elo اللعب',X.gr],['أيام متتابعة','🔥 '+sk]].forEach(([l,v])=>{const d=el('div');d.append(el('b',null,String(v)),el('span',null,l));r.appendChild(d)});c.appendChild(r);
if(X.h.length>1)c.appendChild(cxSpark(X.h.slice(-30).map(h=>h[1])));w.appendChild(c);
const b=el('button','pvb cxgo',fin?'✅ كملتي تدريب اليوم · زيد تمارين':on&&X.day.i?'▶ كمل تدريب اليوم ('+X.day.i+'/'+X.day.q.length+')':'▶ ابدا تدريب اليوم');b.onclick=go(fin?{m:'free'}:{m:'day'});w.appendChild(b);
if(!on)w.appendChild(el('div','chml','8 تمارين: الأغلاط ديالك الأولى، ومن بعد تمارين على قد مستواك.'));
const k=cxWeak(X);if(k){const p=el('div','pvcard');p.append(el('div','chp','🎯 نقطة الضعف: '+CXTH[k][0]),el('div','chml','كتنجح تقريبا فـ '+Math.round(X.th[k][0]*100)+'% من هاد النوع. '+CXTH[k][1]));const q=el('div','chr'),a=el('button','pvb','تمرن عليها'),l=el('button','pvb g','📖 الدرس');a.onclick=go({m:'free',th:k});l.onclick=()=>{PV.cxs='learn';PV.cxl=CXTH[k][2];re()};q.append(a,l);p.appendChild(q);w.appendChild(p)}
const due=cxDue().length,act=X.my.filter(m=>m.iv<4).length,nf=Object.keys(X.fin).length;
[['🔁 الأغلاط ديالي',due?due+' دابا':act?'رجع غدا':'0',due?go({m:'my'}):()=>info(act?'ما كاين والو اليوم. الأغلاط كيرجعو فالوقت ديالهم.':'لعب لعبة وحللها: الأغلاط ديالك كيوليو تمارين هنا.')],['🧩 تمارين بلا حدود','',go({m:'free'})],['📖 مدرب الافتتاحات',(n=>n?n+' دابا':'')(cxLnDue(cxOp()).length+cxDue(1).length),go({m:'op'})],['🏁 فينالات ضد Stockfish',nf+'/'+CXFI.length,go({m:'fin'})]].forEach(([l,v,f])=>{const a=el('button','pvcard chlr');a.type='button';a.append(el('span',null,l),el('em',null,v+' ‹'));a.onclick=f;w.appendChild(a)})}
/* ---- analyse d'une partie ---- */
function cxReview(box,g,back){box.innerHTML='';const th=(PV.d.chess||{}).th||'vert',w=el('div','pvch th-'+th);box.appendChild(w);
const hist=[cxNew()];g.mv.forEach(m=>hist.push(cxMake(hist[hist.length-1],m)));const mine=i=>g.mode==='ai'?((i%2===0?1:-1)===g.me):true;
const bk=el('button','pvb g','← الرجوع');bk.onclick=back;w.appendChild(bk);
if(!g.an||g.an.n!==g.mv.length||g.an.v!==2){const pg=el('div','chst','⏳ الأستاذ كيحلل اللعبة… 0%');w.append(pg,el('div','chml','التحليل كيدوز فالتليفون ديالك بـ Stockfish.'));
cxAnaGame(g,mine,p=>{pg.textContent='⏳ الأستاذ كيحلل اللعبة… '+p+'%'},()=>w.isConnected&&!!PV.d).then(a=>{if(!a||!w.isConnected||!PV.d)return;g.an=a;const n=cxMine(g,hist);pvSv();cxReview(box,g,back);if(n)toast(n+' أغلاط ولاو تمارين 🎯')});return}
const R=g.an.rows,ids=Object.keys(R).map(Number).sort((a,b)=>a-b),C={best:0,good:0,inac:0,err:0,blu:0},ph=[0,0,0];let ac=0;
ids.forEach(i=>{const r=R[i];C[r.cls]++;ac+=Math.max(0,Math.min(100,103.1668*Math.exp(-0.04354*r.dw)-3.1669));ph[i<24?0:i<70?1:2]+=r.dw});const acc=ids.length?Math.round(ac/ids.length):0;
const sm=el('div','pvcard');sm.append(el('div','chacc',acc+'%'),el('div','chml','الدقة ديالك فهاد اللعبة · '+ids.length+' حركة تحللات'+(g.an.sf?'':' (المحرك الصغير: ما كانش الإنترنت)')));
const cr=el('div','chr');Object.keys(C).forEach(k=>{const s=el('span','chtag',CXCL[k][0]+' '+C[k]);s.style.borderColor=CXCL[k][1];cr.appendChild(s)});sm.appendChild(cr);
const adv=[],mx=ph.indexOf(Math.max(...ph));if(C.blu)adv.push(['🔴 عندك '+C.blu+' غلطة كبيرة. قبل كل حركة دير فحص: واش القطع ديالي محمية؟ شنو الخصم يقدر ياخد؟','calc']);
if(ph[mx]>25)adv.push([['🟠 كتخسر أكثر فالأفتتاح: راجع المبادئ وبيّت بكري.','🟠 كتخسر أكثر فوسط اللعبة: تمرن على التكتيك.','🟠 كتخسر أكثر فالفينال: راجع المعارضة والأطوار.'][mx],['open','fork','end1'][mx]]);
if(!adv.length)adv.push(['🟢 لعب مزيان!',null]);
adv.forEach(([t,id])=>{const d=el('div','chp',t);if(id){const b=el('button','chc',' درس ›');b.onclick=()=>{PV.cxs='learn';PV.cxl=id;PV.cxre&&PV.cxre()};d.appendChild(b)}sm.appendChild(d)});w.appendChild(sm);
if(g.mode==='ai'&&C.err+C.blu&&cxDue().length){const b=el('button','pvb','🎯 تمرن على الأغلاط ديالك دابا');b.onclick=()=>{PV.cxv=null;PV.cxs='train';PV.cxm={m:'my'};PV.cxre&&PV.cxre()};w.appendChild(b)}
let k=g.mv.length;const flip=g.mode==='ai'&&g.me===-1,bh=el('div','chbw'),tx=el('div','chrv'),ctl=el('div','chr'),gr=el('div','cxev');
const ev=g.an.ev;if(ev&&ev.length>1){const n=ev.length-1;gr.innerHTML='<svg viewBox="0 0 100 40" preserveAspectRatio="none"><rect width="100" height="40" fill="#273631"/><polygon fill="#e9edf0" points="0,40 '+ev.map((v,i)=>(i/n*100).toFixed(2)+','+(40-v*.4).toFixed(1)).join(' ')+' 100,40"/><line x1="0" x2="100" y1="20" y2="20" stroke="#c9a24d" stroke-width=".5"/><line class="cxcu" y1="0" y2="40" stroke="#ff6b5a" stroke-width="1"/></svg>';gr.onclick=e=>{const b=gr.getBoundingClientRect();k=Math.max(0,Math.min(n,Math.round((e.clientX-b.left)/b.width*n)));dr()}}
const dr=()=>{const r=k?R[k-1]:null,cu=gr.querySelector('.cxcu');if(cu){const x=k/(ev.length-1)*100;cu.setAttribute('x1',x);cu.setAttribute('x2',x)}
bh.innerHTML='';bh.appendChild(cxBoard(hist[k],{flip,lm:k?g.mv[k-1]:null,bm:r&&['inac','err','blu'].includes(r.cls)?r.bm:null,ck:cxIn(hist[k])?hist[k].b.indexOf(6*hist[k].t):-1}));
tx.innerHTML='';if(k){tx.appendChild(el('div','chst',((k-1)%2?'… ':'')+((k+1)/2|0)+'. '+cxSan(hist[k-1],g.mv[k-1])));if(r){const l=el('div','chtag',CXCL[r.cls][0]);l.style.borderColor=CXCL[r.cls][1];tx.append(l,el('div','chp',r.txt));if(['inac','err','blu'].includes(r.cls))cxProf(tx,{s:hist[k-1],pm:cxU(g.mv[k-1]),bm:cxU(r.bm)})}}else tx.appendChild(el('div','chml','بداية اللعبة'))};
[['⏮',()=>k=0],['◀',()=>k=Math.max(0,k-1)],['▶',()=>k=Math.min(g.mv.length,k+1)],['⏭',()=>k=g.mv.length]].forEach(([l,f])=>{const b=el('button','chc big',l);b.onclick=()=>{f();dr()};ctl.appendChild(b)});
w.append(bh);if(ev)w.appendChild(gr);w.append(ctl,tx);const bad=ids.filter(i=>['err','blu'].includes(R[i].cls)).sort((a,b)=>R[b].dw-R[a].dw).slice(0,5);
if(bad.length){w.appendChild(el('label','pvl','اللحظات الحاسمة'));bad.forEach(i=>{const b=el('button','pvcard chlr');b.type='button';b.append(el('span',null,'الحركة '+((i/2|0)+1)+' · '+CXCL[R[i].cls][0]),el('em',null,'›'));b.onclick=()=>{k=i+1;dr();bh.scrollIntoView({block:'center'})};w.appendChild(b)})}
dr()}
/* ---- parties Chess.com (API publique, lecture seule) : D.cxc={u,at,r,g:[parties]} ---- */
/* le pseudo n'est jamais écrit dans le code (dépôt public) : Othman le tape une fois, il reste dans la salle chiffrée */
function cxSanIn(s,t){const lg=cxLegal(s);t=t.replace(/[+#!?]+$/,'');if(/^[O0]-[O0]/.test(t)){const d=/^[O0]-[O0]-[O0]$/.test(t)?-2:2;return lg.find(m=>Math.abs(s.b[m.f])===6&&m.t-m.f===d)}
const x=/^([KQRBN])?([a-h])?([1-8])?x?([a-h][1-8])(?:=?([QRBN]))?$/.exec(t);if(!x)return null;const P={K:6,Q:5,R:4,B:3,N:2},a=x[1]?P[x[1]]:1;
return lg.find(m=>Math.abs(s.b[m.f])===a&&cxSq(m.t)===x[4]&&(!x[2]||cxSq(m.f)[0]===x[2])&&(!x[3]||cxSq(m.f)[1]===x[3])&&(m.p||0)===(x[5]?P[x[5]]:0))}
function cxPgn(p){let t=p.replace(/^\s*\[[^\n]*\]\s*$/gm,'').replace(/\{[^}]*\}/g,' ').replace(/;[^\n]*/g,' ');while(/\([^()]*\)/.test(t))t=t.replace(/\([^()]*\)/g,' ');
let s=cxNew();const mv=[];for(const w of t.replace(/\$\d+/g,' ').replace(/\d+\.+/g,' ').split(/\s+/)){if(!w||/^(1-0|0-1|1\/2-1\/2|\*)$/.test(w))continue;const m=cxSanIn(s,w);if(!m)return null;mv.push({f:m.f,t:m.t,p:m.p});s=cxMake(s,m)}return mv}
async function cxCcGet(u){const r=await fetch(u);if(r.status===404)throw new Error('ما لقيتش هاد السمية فـ Chess.com.');if(r.status===403||r.status===429)throw new Error('Chess.com حبس الطلبات مؤقتا. عاود من بعد شي ساعة.');if(!r.ok)throw new Error('Chess.com ما جاوبش ('+r.status+'). عاود من بعد شوية.');return r.json()}
const CXCR={win:'win',agreed:'draw',repetition:'draw',stalemate:'draw',insufficient:'draw','50move':'draw',timevsinsufficient:'draw'};
/* Chess.com refuse les lectures lourdes (403) : une requête à la fois, seulement le dernier mois joué (le précédent si moins de 10 parties, et jamais relu ensuite), 5 min entre deux mises à jour */
async function cxCcSync(u){const D=PV.d,lo=u.trim().toLowerCase(),A=(await cxCcGet('https://api.chess.com/pub/player/'+encodeURIComponent(lo)+'/games/archives')).archives||[];let L=[];
for(const a of A.slice(-2).reverse()){L=L.concat((await cxCcGet(a)).games||[]);if(L.length>=10||(D.cxc&&D.cxc.at&&D.cxc.u.toLowerCase()===lo))break}if(PV.d!==D)return 0;
const C=D.cxc&&D.cxc.u.toLowerCase()===lo?D.cxc:(D.cxc={u:u.trim(),g:[]}),have=new Set(C.g.map(g=>g.id));let n=0;
L=L.filter(g=>g.rules==='chess'&&g.pgn&&!/\[SetUp "1"\]/.test(g.pgn)).sort((a,b)=>a.end_time-b.end_time);cxOpKeep(L,lo);
for(const g of L.slice(-20)){const id=g.uuid||g.url;if(have.has(id))continue;const w=g.white.username.toLowerCase()===lo,me=w?g.white:g.black,op=w?g.black:g.white,mv=cxPgn(g.pgn);if(!mv||mv.length<8)continue;const d=new Date(g.end_time*1000);
C.g.unshift({id,e:g.end_time,d:d.getFullYear()+'-'+pvPad(d.getMonth()+1)+'-'+pvPad(d.getDate()),mode:'ai',src:'cc',me:w?1:-1,mv,res:CXCR[me.result]||'loss',op:op.username,or:op.rating,tc:g.time_class});n++}
C.g=C.g.sort((a,b)=>b.e-a.e).slice(0,20);
/* niveau de départ : le classement Chess.com, tant que l'app n'a presque rien mesuré */
const rt=['rapid','blitz','bullet','daily'].map(k=>{const g=L.filter(x=>x.time_class===k&&x.rated).pop();return g&&(g.white.username.toLowerCase()===lo?g.white:g.black).rating}).find(Boolean),X=cxTr();
if(rt){C.r=rt;if(X.gn<3)X.gr=Math.max(500,Math.min(2400,rt));if(X.pn<5)X.pr=Math.max(600,Math.min(2300,rt+150));cxHist(X)}
C.at=Date.now();pvSv();return n}
/* analyse à la suite ; on garde le détail des 8 dernières parties (taille de la salle), les exercices restent */
async function cxCcBatch(L,say,alive){let n=0;for(let i=0;i<L.length;i++){pvIdleReset();const g=L[i],h=[cxNew()];g.mv.forEach(m=>h.push(cxMake(h[h.length-1],m)));const a=await cxAnaGame(g,k=>(k%2===0?1:-1)===g.me,p=>say(i+1,p),alive);if(!a||!alive())return n;g.an=a;n+=cxMine(g,h);PV.d.cxc.g.filter(x=>x.an).slice(8).forEach(x=>{x.dn=1;delete x.an});pvSv()}return n}
const cxNb=n=>alNb(n,'لعبة وحدة','جوج لعبات','لعبات','لعبة');
function cxCcCard(box,re){const D=PV.d,C=D.cxc,c=el('div','pvcard cxt');c.dir='rtl';box.appendChild(c);const st=el('div','chml'),on=()=>c.isConnected&&PV.d===D;
c.appendChild(el('div','chst','♟ اللعبات ديالك من Chess.com'));
const get=async(u,b)=>{b.disabled=true;st.textContent='⏳ كنجيب اللعبات…';try{const n=await cxCcSync(u);if(on()){re();toast(n?(n===1?'لعبة وحدة جديدة':cxNb(n)+' جداد')+' ♟':'ما كاين والو جديد')}}catch(e){b.disabled=false;st.textContent=e instanceof TypeError?'ما كاينش الإنترنت. عاود من بعد.':e.message}};
if(!C||PV.cxu){const i=el('input');i.placeholder='السمية ديالك فـ Chess.com';i.value=C?C.u:'';i.autocapitalize='off';i.autocomplete='off';i.dir='ltr';const b=el('button','pvb cxgo','جيب اللعبات ديالي');b.onclick=()=>{if(i.value.trim()){PV.cxu=0;get(i.value,b)}};c.append(i,b,st);return}
const td=C.g.filter(g=>!g.an&&!g.dn).slice(0,3),r=el('div','chr'),nw=el('button','pvb g','🔄 جيب الجداد'),ch=el('button','pvb g','✏️ '+cxI(C.u));nw.onclick=()=>{if(Date.now()-(C.at||0)<3e5){toast('يالاه جبناهم. عاود من بعد 5 دقايق.');return}get(C.u,nw)};ch.onclick=()=>{PV.cxu=1;re()};r.append(nw,ch);
if(td.length){const b=el('button','pvb cxgo','🎯 حلل '+(td.length>1?'آخر '+cxNb(td.length):'اللعبة الأخيرة'));b.onclick=async()=>{b.disabled=nw.disabled=ch.disabled=true;const n=await cxCcBatch(td,(i,p)=>{b.textContent='⏳ لعبة '+i+'/'+td.length+' · '+p+'%'},on);if(on()){re();toast(n?n+' أغلاط ولاو تمارين 🎯':'مزيان، ما كاينش أغلاط كبار جداد')}};c.appendChild(b)}
/* bilan : dans quelle phase il perd le plus, sur les parties analysées */
const an=C.g.filter(g=>g.an);if(an.length>1){const ph=[0,0,0];let bl=0;an.forEach(g=>Object.keys(g.an.rows).forEach(i=>{const x=g.an.rows[i];ph[i<24?0:i<70?1:2]+=x.dw;if(x.cls==='blu')bl++}));const k=ph.indexOf(Math.max(...ph));
c.appendChild(el('div','chp','📌 فـ '+cxNb(an.length)+' محللين: '+bl+' غلطات كبار، وأكثر حاجة كتخسر فيها هي '+['الافتتاح','وسط اللعبة','الفينال'][k]+'.'))}
c.append(r,st);if(!C.g.length)c.appendChild(el('div','chml','ما كاينة حتى لعبة فآخر شهرين لعبتي فيهم.'));
C.g.slice(0,PV.cxall?20:5).forEach(g=>{const b=el('button','pvcard chlr');b.type='button';b.append(el('span',null,({win:'🟢 ربحتي',loss:'🔴 خسرتي',draw:'⚪ تعادل'})[g.res]+' · '+cxI(g.op+' ('+g.or+')')),el('em',null,(g.an||g.dn?'✓ ':'')+g.d.slice(8)+'/'+g.d.slice(5,7)));b.onclick=()=>{PV.cxv=g;PV.cxre=re;re()};const w=el('div','pvch');w.style.display='block';w.appendChild(b);c.appendChild(w)});
if(C.g.length>5&&!PV.cxall){const b=el('button','pvb g','كاع اللعبات ('+C.g.length+')');b.onclick=()=>{PV.cxall=1;re()};c.appendChild(b)}}
{const _v=pvCxRev;pvCxRev=function(box,re,D){if(!PV.cxv)cxCcCard(box,re);return _v.apply(this,arguments)}}
