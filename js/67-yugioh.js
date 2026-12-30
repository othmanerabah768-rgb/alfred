/* يو غي يو (demande d’Othman, 30/12/2026) : duels contre le téléphone, avec toutes les cartes officielles et les vraies règles.
   - Règles et effets : le moteur d’EDOPro (yugioh/ocgcore.*) et le script de chaque carte (ProjectIgnis), jamais l’IA. L’écran du duel : js/68. Le moteur et l’adversaire : yugioh/moteur.js, dans un Worker.
   - Données : yugioh/index.json donne l’empreinte de chaque fichier ; .github/workflows/yugioh.yml les refait chaque semaine et le téléphone ne prend que ce qui a changé (ygCharge).
   - Images : YGOPRODeck, montrées par carte à la demande et gardées par le navigateur. Sans image, la carte est dessinée ici (ygVue).
   - Dans le coffre : PV.d.yg = {dk:[{id,n,m,e}], st:{w,l,d}, my, lui, niv, qui, tr}. Le duel en cours reste sur ce téléphone (localStorage alf-yg). */
/* empreintes écrites par tools/version.mjs */
const YG_SHA={'ocgcore.js':'7e7e17bc936a6b13db461e527731c9ac231f4857e47b81569b4b9de2f9a24f9c','moteur.js':'b7e9927a22816588911a50a2041a733ec72e4ed2d5b7d869398ca55fb8925aab','ocgcore.wasm':'bb866e4a06c5607f0bb297df66c1500783e0e1469e8834d97f58e7a2505eda6c'};
const YG={c:null,t:null,v:null,ix:null,p:null,onglet:'jeu'};
const ygD=()=>{const D=PV.d;D.yg=D.yg||{};const G=D.yg;G.dk=G.dk||[];G.st=G.st||{w:0,l:0,d:0};if(G.niv==null)G.niv=1;return G};
const YG_CH='yugioh-alfred',ygHex=async b=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',b))].map(x=>x.toString(16).padStart(2,'0')).join('');
/* un fichier gardé sur le téléphone ; vérifié quand il arrive du réseau */
async function ygLit(n,h){const u='yugioh/'+n+'?'+h.slice(0,12),c=await caches.open(YG_CH).catch(()=>null),g=c&&await c.match(u);if(g)return g.arrayBuffer();
for(const m of ['default','reload'])for(let k=0;k<2;k++){let r;try{r=await fetch(u,{cache:m})}catch(e){await new Promise(z=>setTimeout(z,700));continue}if(!r.ok)continue;const b=await r.arrayBuffer();if(await ygHex(b)!==h)break;if(c)await c.put(u,new Response(b)).catch(()=>{});return b}throw new Error('الإنترنت')}
const ygTous=ix=>[...Object.entries(ix.f),...Object.entries(YG_SHA)];
async function ygManque(ix){const c=await caches.open(YG_CH).catch(()=>null);if(!c)return ygTous(ix);const K=new Set((await c.keys()).map(r=>{const u=new URL(r.url);return u.pathname.split('/yugioh/')[1]+u.search}));return ygTous(ix).filter(([n,h])=>!K.has(n+'?'+h.slice(0,12)))}
/* index du site, sinon celui du téléphone */
async function ygIndex(){const c=await caches.open(YG_CH).catch(()=>null),v=c&&await c.match('yugioh/index.json').then(r=>r&&r.json()).catch(()=>null);let n=null;try{const ac=new AbortController(),t=setTimeout(()=>ac.abort(),8000);const r=await fetch('yugioh/index.json?t='+Date.now(),{cache:'no-store',signal:ac.signal});clearTimeout(t);if(r.ok)n=await r.json()}catch(_){}return{n,v}}
/* charge tout ; dit(fait, total) pendant le téléchargement. L’ancienne version reste entière tant que la nouvelle n’est pas complète */
async function ygCharge(dit){const {n,v}=await ygIndex();if(!n&&!v)throw new Error('الإنترنت');let ix=n||v;
const prend=async x=>{const M=await ygManque(x);let k=0;const L=M.slice();if(dit&&M.length)dit(0,M.length);await Promise.all(Array.from({length:6},async()=>{while(L.length){const [f,h]=L.shift();await ygLit(f,h);if(dit)dit(++k,M.length)}}));return M.length};
let neuf=0;try{neuf=await prend(ix)}catch(e){if(!v||ix===v||(await ygManque(v)).length)throw e;ix=v}
const J=async f=>JSON.parse(new TextDecoder().decode(await ygLit(f,ix.f[f])));const [c,t,d,f]=await Promise.all([J('cartes.json'),J('textes.json'),J('divers.json'),J('fr.json')]);YG.fr=f;YG.ri=new Map(Object.entries(d.im).map(([a,b])=>[b,+a]));
YG.brut=c;YG.c=new Map(c.map(x=>[x[0],ygFait(x)]));/* autre dessin de la même carte */for(const x of YG.c.values()){const o=x.al&&YG.c.get(x.al);if(o&&o.n===x.n)x.art=true}YG.t=t;YG.v=d;YG.ix=ix;ygNumeros();YG.liste=null;YG.neuf=new Set(Object.values(ix.nv||{}).flat());
if(ix===n){const c=await caches.open(YG_CH).catch(()=>null);if(c){await c.put('yugioh/index.json',new Response(JSON.stringify(ix)));const G=new Set(ygTous(ix).map(([f,h])=>f+'?'+h.slice(0,12)));for(const k of await c.keys()){const u=new URL(k.url),f=u.pathname.split('/yugioh/')[1]+u.search;if(f!=='index.json'&&!G.has(f))await c.delete(k)}}}return neuf}
/* une carte annoncée reçoit son vrai numéro à la sortie : les decks gardés suivent */
const ygVrai=i=>YG.c.has(i)?i:YG.ri.has(i)&&YG.c.has(YG.ri.get(i))?YG.ri.get(i):YG.c.has(YG.v.im[i])?YG.v.im[i]:i;
function ygNumeros(){if(!PV.d)return;let n=0;for(const d of ygD().dk)for(const k of ['m','e'])d[k]=d[k].map(i=>{const v=ygVrai(i);if(v!==i)n++;return v});if(n)pvSv()}
const YT={M:1,S:2,T:4,N:16,E:32,F:64,R:128,TU:4096,SY:8192,TK:16384,QP:65536,CO:131072,EQ:262144,FI:524288,CT:1048576,X:8388608,P:16777216,L:67108864},YG_EX=YT.F|YT.SY|YT.X|YT.L;
const ygFait=([id,al,sc,ty,lv,a,d,ra,at,ot,n])=>({id,al,sc,ty,l:lv&255,ls:lv>>>24&255,rs:lv>>>16&255,a,d,ra,at,ot,n,art:!!al&&Math.abs(al-id)<10});
const ygC=id=>YG.c&&YG.c.get(id),ygNm=id=>{const c=ygC(id);return c?c.n:'؟'};
/* nom qui compte pour la limite de 3 */
const ygNom=id=>{const c=ygC(id);return c&&c.al&&YG.c.has(c.al)?c.al:id},ygMax=id=>{const b=YG.v.ban[ygNom(id)];return b==null?3:b};
/* ---- mots ---- */
const YG_AT={1:'EARTH',2:'WATER',4:'FIRE',8:'WIND',16:'LIGHT',32:'DARK',64:'DIVINE'},YG_RA=['Warrior','Spellcaster','Fairy','Fiend','Zombie','Machine','Aqua','Pyro','Rock','Winged Beast','Plant','Insect','Thunder','Dragon','Beast','Beast-Warrior','Dinosaur','Fish','Sea Serpent','Reptile','Psychic','Divine-Beast','Creator God','Wyrm','Cyberse','Illusion'];
const ygRa=n=>YG_RA.filter((_,i)=>Math.floor(n/2**i)%2).join(' / '),ygV=v=>v===-2?'?':v;
function ygType(c){const t=c.ty;if(t&YT.M){const o=[ygRa(c.ra)];[[YT.F,'Fusion'],[YT.R,'Ritual'],[YT.SY,'Synchro'],[YT.X,'Xyz'],[YT.L,'Link'],[YT.P,'Pendulum'],[YT.TU,'Tuner'],[0x200,'Spirit'],[0x400,'Union'],[0x800,'Gemini'],[0x200000,'Flip'],[0x400000,'Toon'],[YT.TK,'Token'],[YT.E,'Effect'],[YT.N,'Normal']].forEach(([b,n])=>{if(t&b)o.push(n)});return o.join(' / ')}
const k=t&YT.QP?'Quick-Play':t&YT.CO?'Continuous':t&YT.EQ?'Equip':t&YT.FI?'Field':t&YT.R?'Ritual':t&YT.CT?'Counter':'Normal';return k+' '+(t&YT.S?'Spell':'Trap')}
const ygNiv=c=>c.ty&YT.M?(c.ty&YT.L?'LINK-'+c.l:(c.ty&YT.X?'Rank ':'Level ')+c.l):'';
const ygStat=c=>c.ty&YT.M?'ATK '+ygV(c.a)+(c.ty&YT.L?'':' / DEF '+ygV(c.d)):'';
const ygCl=c=>!c?'dos':c.ty&YT.S?'sp':c.ty&YT.T?'tr':c.ty&YT.L?'li':c.ty&YT.X?'xy':c.ty&YT.SY?'sy':c.ty&YT.F?'fu':c.ty&YT.R?'ri':c.ty&YT.TK?'tk':c.ty&YT.N?'no':'ef';
/* flèches Link : bits 0-2 bas, 3 et 5 côtés, 6-8 haut */
const YG_FL=[[1,'↙'],[2,'↓'],[4,'↘'],[8,'←'],[32,'→'],[64,'↖'],[128,'↑'],[256,'↗']],ygFl=c=>c.ty&YT.L?YG_FL.filter(([b])=>c.d&b).map(x=>x[1]).join(' '):'';
/* ---- image d’une carte : dessin d’abord, vraie image dès qu’elle est là ---- */
const YG_IM='https://images.ygoprodeck.com/images/cards_small/';
/* le site ne permet pas de lire l’image (pas de CORS) : c’est le navigateur qui la montre et la garde un mois ; on retient ici ce qui manque */
const YG_IN=new Set();
const YG_OB=typeof IntersectionObserver==='function'?new IntersectionObserver(L=>L.forEach(e=>{if(!e.isIntersecting)return;YG_OB.unobserve(e.target);ygPose(e.target)}),{rootMargin:'250px'}):null;
function ygPose(b){const id=+b.dataset.c;const vr=id>=1e8?YG.v.im[id]:id;if(!vr||YG_IN.has(id))return;const i=new Image();i.alt='';i.decoding='async';i.referrerPolicy='no-referrer';i.onload=()=>{if(+b.dataset.c===id){b.appendChild(i);b.classList.add('im')}};i.onerror=()=>{if(navigator.onLine)YG_IN.add(id)};i.src=YG_IM+vr+'.jpg'}
function ygVue(id,cls){const c=id?ygC(id):null,b=el('span','ygc '+(id?ygCl(c):'dos')+(cls?' '+cls:''));if(!c)return b;b.dataset.c=id;b.append(el('b',null,c.n));if(c.ty&YT.M)b.append(el('i',null,ygV(c.a)+(c.ty&YT.L?'':'/'+ygV(c.d))));b.dir='ltr';YG_OB?YG_OB.observe(b):ygPose(b);return b}
/* ---- fiche d’une carte : image, chiffres, texte officiel, traduction sur demande ---- */
function ygFiche(p,id,x){const c=ygC(id);if(!c)return;const h=el('div','ygfh'),t=el('div','ygft'),tx=YG.t[id]||[''];const G=ygD(),fr=YG.fr[id]||c.art&&YG.fr[c.al],n=el('b',null,c.n);n.dir='ltr';t.append(n);if(fr&&fr[0]!==c.n){const m=el('small',null,fr[0]);m.dir='ltr';t.append(m)}
const L=[ygType(c),[c.at?YG_AT[c.at]:'',ygNiv(c),c.ty&YT.P?'Scale '+c.ls:''].filter(Boolean).join(' · '),ygStat(c),ygFl(c)].filter(Boolean);L.forEach(s=>{const d=el('small',null,s);d.dir='ltr';t.append(d)});if(x&&x.note)t.append(...x.note.map(s=>el('em',null,s)));h.append(ygVue(id,'gr'),t);p.append(h);
const d=el('p','ygtx'),lg=k=>{d.textContent=k==='fr'?fr[1]:tx[0];d.lang=k};d.dir='ltr';if(fr){const w=el('div','pvseg yglg'),k0=G.lg||'fr';[['fr','Français'],['en','English']].forEach(([k,l])=>{const b=el('button',k===k0?'on':'',l);b.type='button';b.onclick=()=>{G.lg=k;pvSv();lg(k);[...w.children].forEach(x=>x.classList.toggle('on',x===b))};w.append(b)});p.append(w);lg(k0)}else lg('en');p.append(d);
const tr=(G.tr||{})[id],h0=jlHash([tx[0]]),z=el('div');const mo=T=>{z.innerHTML='';const q=el('p','ygtx ar',T);q.dir='rtl';z.append(q,el('small','pvmeta','ترجمة بالذكاء الاصطناعي. إلا اختلفو، النص الرسمي هو اللي كيتطبق.'))};if(tr&&tr.h===h0)mo(tr.t);else{const b=el('button','pvb g','💬 ترجمها للدارجة');b.onclick=async()=>{b.disabled=true;b.textContent='كنترجم…';try{mo(await ygTrad(id,tx[0],h0))}catch(e){if(b.isConnected){b.disabled=false;b.textContent='💬 ترجمها للدارجة';toast(e&&e.msg||'ما نجحاتش الترجمة. عاود من بعد.')}}};z.append(b)}p.append(z)}
async function ygTrad(id,s,h){const x=await pvoAI('كتترجم نصوص أوراق Yu-Gi-Oh! للدارجة المغربية بالحروف العربية. ترجم النص كامل وبالضبط: ماتزيد حتى شرط، ماتنقص حتى شرط، ماتبدل حتى رقم. خلي سميات الأوراق اللي بين "" ومصطلحات اللعبة (Special Summon، GY، banish، ATK، DEF، Set، Tribute، Extra Deck، Main Phase، Quick Effect…) بالإنجليزية. جاوب غير بـ JSON array فيه string وحدة.',JSON.stringify([s]),{}),m=String(x.t).match(/\[[\s\S]*\]/);let T=null;try{T=JSON.parse(m[0])[0]}catch(_){}
const nb=t=>(t.match(/\d+/g)||[]).sort().join();if(typeof T!=='string'||!PVO_AR.test(T)||nb(T)!==nb(s))throw {msg:'الترجمة ما خرجاتش مضبوطة. عاود من هنا شوية.'};if(!PV.d)throw {msg:'تسد'};const G=ygD(),R=G.tr=G.tr||{};R[id]={h,t:T,d:today()};const C=Object.keys(R);if(C.length>80)C.sort((a,b)=>R[a].d<R[b].d?-1:1).slice(0,C.length-80).forEach(k=>delete R[k]);pvSv();return T}
/* ---- decks ---- */
const ygDeck=k=>{const m=ygD().dk.find(d=>d.id===k);return m||YG.v.dk.find(d=>d.k===k)||null},ygCle=d=>d.id||d.k;
function ygFig(d){if(d.f)return d.f;const L=[...d.e,...d.m].map(ygC).filter(c=>c&&c.ty&YT.M).sort((a,b)=>b.a-a.a);return L.length?L[0].id:d.m[0]||0}
/* ce qui empêche un deck de jouer, avec la liste officielle du moment */
function ygRegle(d){const o=[],nb={};if(d.m.length<40)o.push('خاص '+(40-d.m.length)+' ورقة باش توصل لـ 40');if(d.m.length>60)o.push('الـ Main Deck فايت 60 ورقة');if(d.e.length>15)o.push('الـ Extra Deck فايت 15 ورقة');
[...d.m,...d.e].forEach(i=>{const k=ygNom(i);nb[k]=(nb[k]||0)+1});Object.entries(nb).forEach(([k,n])=>{const x=ygMax(+k);if(!ygC(+k))o.push('ورقة ما معروفاش: '+k);else if(n>x)o.push(ygNm(+k)+(x?': مسموح '+x+' فقط، عندك '+n:': ممنوعة'))});return o}
/* jouée en tournoi TCG = sortie, même si la base ne l’a pas encore noté */
const ygTcg=c=>c.ot&2||YG.v.dk.some(d=>d.q&&(d.m.includes(c.id)||d.e.includes(c.id)));
const ygOcg=d=>[...new Set([...d.m,...d.e])].filter(i=>{const c=ygC(i);return c&&!ygTcg(c)});
function ygAjoute(d,id,n){const c=ygC(id),L=c.ty&YG_EX?d.e:d.m,k=ygNom(id);if(n>0){const x=[...d.m,...d.e].filter(i=>ygNom(i)===k).length,mx=ygMax(id);if(x>=mx){toast(mx?'هاد الورقة مسموح منها '+mx+' فقط':'هاد الورقة ممنوعة دابا');return false}if(L.length>=(L===d.e?15:60)){toast('عامر');return false}L.push(id)}else{const i=L.lastIndexOf(id);if(i<0)return false;L.splice(i,1)}d.f=0;pvSv();return true}
const ygOrd=c=>(c.ty&YT.M?0:c.ty&YT.S?1:2)*1e4+(c.ty&YT.M?100-c.l:0),ygTri=L=>L.map(ygC).filter(Boolean).sort((a,b)=>ygOrd(a)-ygOrd(b)||a.n.localeCompare(b.n)).map(c=>c.id);
const ygYdk=d=>'#created by Alfred\n#main\n'+d.m.join('\n')+'\n#extra\n'+d.e.join('\n')+'\n!side\n';
function ygLitYdk(t){const m=[],e=[],nul=[];for(const l of String(t).split(/\r?\n/)){if(/^!side/.test(l))break;const x=/^\s*(\d{3,10})\b/.exec(l);if(!x)continue;const c=ygC(ygVrai(+x[1]));if(!c||c.ty&YT.TK)nul.push(x[1]);else(c.ty&YG_EX?e:m).push(c.id)}return{m,e,nul}}

/* ---- la section ---- */
function ygPage(bd,re){if(!YG.c)return ygEntree(bd,re);const G=ygD(),s=YG.onglet;
if(PV.yg){const d=ygDeck(PV.yg);if(d)return ygPageDeck(bd,re,d);PV.yg=null}
const tb=el('div','chr');[['jeu','⚔ اللعب'],['dk','🗂 الديكات'],['c','🔎 الأوراق']].forEach(([k,l])=>{const b=el('button','chc'+(s===k?' on':''),l);b.type='button';b.onclick=()=>{YG.onglet=k;re()};tb.append(b)});bd.append(tb);
if(s==='dk')ygPageDecks(bd,re);else if(s==='c')ygPageCartes(bd,re,null);else ygPageJeu(bd,re)}
/* première ouverture : 10 Mo à prendre une fois */
function ygEntree(bd,re){const c=el('div','pvcard ygin'),t=el('p','pvp','كنشوف الأوراق…');c.append(el('span','almd','🃏'),t);bd.append(c);const br=el('div','pvbar'),i=el('i');br.append(i);
const go=()=>{t.textContent='كنوجد الأوراق…';if(YG.p==null)YG.p=ygCharge((a,b)=>{if(YG.dit)YG.dit(a,b)}).finally(()=>{YG.p=null});YG.dit=(a,b)=>{if(!br.isConnected)c.append(br);i.style.width=a/b*100+'%';t.textContent='كننزل الأوراق والقوانين… '+Math.round(a/b*100)+'%'};
YG.p.then(()=>{if(bd.isConnected&&PV.tab==='yg')re()},e=>{if(!c.isConnected)return;br.remove();t.textContent=navigator.onLine?'التحميل وقف. اللي تنزل باقي محفوظ، عاود كمل.':'خاص الإنترنت غير أول مرة باش تنزل الأوراق.';const b=el('button','pvb','عاود');b.onclick=()=>{b.remove();go()};c.append(b);console.warn(e)})};
if(YG.p)return go();caches.open(YG_CH).then(x=>x.match('yugioh/index.json')).catch(()=>null).then(x=>{if(!c.isConnected)return;if(x)return go();t.textContent='جميع الأوراق الرسمية والقوانين ديالهم كينزلو مرة وحدة (تقريبا 10 MB)، ومن بعد كتلعب حتى بلا إنترنت.';const b=el('button','pvb','نزل الأوراق');b.onclick=()=>{b.remove();go()};c.append(b)})}
const YG_NV=['ساهل','متوسط','صعيب'];
function ygPageJeu(bd,re){const G=ygD(),enc=ygEnCours();
if(enc){const c=el('div','pvcard ygsu');c.append(el('b',null,'عندك مبارزة ما سالاتش'),el('small','pvmeta',enc.a+' ضد '+enc.b));const f=el('div','pvf'),a=el('button','pvb','كمل المبارزة'),b=el('button','pvb g','نساها');a.onclick=()=>ygReprend(enc);b.onclick=()=>ask('نمسحو هاد المبارزة؟',()=>{localStorage.removeItem('alf-yg');re()});f.append(a,b);c.append(f);bd.append(c)}
const my=ygDeck(G.my)||G.dk.find(d=>!ygRegle(d).length)||YG.v.dk.find(d=>d.k==='BlueEyes')||YG.v.dk[0],lui=G.lui&&YG.v.dk.find(d=>d.k===G.lui);
const L=el('div','alli');const lg=(t,s,id,fn)=>{const b=el('button','allg ygl');b.type='button';const x=el('span','allt'),n=el('b',null,s);n.dir='auto';x.append(el('small',null,t),n);b.append(id?ygVue(id,'pt'):el('span','almd','🎲'),x);b.insertAdjacentHTML('beforeend',AL_CHV);b.onclick=fn;L.append(b)};
lg('الديك ديالي',my.n,ygFig(my),()=>ygChoix('بأي ديك غادي تلعب؟',1,d=>{G.my=ygCle(d);pvSv();re()}));lg('الديك ديال الخصم',lui?lui.n:'بالقرعة',lui&&ygFig(lui),()=>ygChoix('ضد أي ديك؟',0,d=>{G.lui=d?d.k:null;pvSv();re()}));bd.append(L);
const seg=(t,O,cur,f)=>{bd.append(el('div','pvl',t));const w=el('div','pvseg');O.forEach(([k,l])=>{const b=el('button',k===cur?'on':'',l);b.type='button';b.setAttribute('aria-pressed',k===cur);b.onclick=()=>{f(k);pvSv();re()};w.append(b)});bd.append(w)};
seg('قوة الخصم',YG_NV.map((l,i)=>[i,l]),G.niv,k=>G.niv=k);seg('شكون يبدا؟',[['q','القرعة'],['m','أنا'],['l','هو']],G.qui||'q',k=>G.qui=k);
const er=ygRegle(my);if(er.length){const w=el('div','pvmeta pvc_out',er.slice(0,3).join(' · '));bd.append(w)}
const b=el('button','pvb yggo','⚔ بدا المبارزة');b.disabled=!!er.length;b.onclick=()=>ygLance(my,lui||YG.v.dk[Math.floor(Math.random()*YG.v.dk.length)]);bd.append(b);
const s=G.st;if(s.w+s.l+s.d)bd.append(el('div','pvmeta ygst','ربحتي '+s.w+' · خسرتي '+s.l+(s.d?' · تعادل '+s.d:'')));
bd.append(el('div','pvmeta ygpied',YG.ix.n.toLocaleString('fr-FR')+' ورقة · آخر تحديث '+YG.ix.d.split('-').reverse().join('/')+' · لائحة الممنوع '+YG.v.bann));
const cr=el('button','ygcr','على اللعبة والحقوق');cr.onclick=()=>pvPanel('على اللعبة',p=>{['القوانين وتأثير كل ورقة جايين من محرك EDOPro ومن السكريبتات ديال Project Ignis (AGPL 3)، ماشي من الذكاء الاصطناعي. القانون: Master Rule 2020، 8000 LP، ولائحة الممنوع ديال TCG.','السكريبتات كيكتبوهم متطوعين. إلا لقيتي ورقة خدامة غالطة، التصليح كيوصل مع التحديث ديال كل سيمانة.','التصاور والنصوص الفرنسية من YGOPRODeck. التصاور كيبانو ملي تكون الإنترنت، وبلا بيها كيبان رسم بسيط فيه السمية والأرقام. Yu-Gi-Oh! والأوراق ديالها ملك Konami وShueisha. Alfred ماشي تابع ليهم، وهادشي للاستعمال الشخصي.'].forEach(t=>{const x=el('p','pvp',t);x.dir='rtl';p.append(x)})});bd.append(cr)}
/* deck de tournoi : combien de fois classé, et d’où vient la liste */
const ygTop=d=>d.q?'🏆 طلع '+d.q+' مرة فالبطولات':'';
function ygChoix(t,moi,fn){const w=el('div','pvs'),p=el('div','pvsp ygch'),g=el('div','alli');p.append(el('h2',null,t),g);const add=(d,s)=>{const b=el('button','allg ygl'),x=el('span','allt'),n=el('b',null,d?d.n:'بالقرعة');n.dir='auto';x.append(n);if(s)x.append(el('small',null,s));b.type='button';b.append(d?ygVue(ygFig(d),'pt'):el('span','almd','🎲'),x);b.onclick=()=>{w.remove();fn(d)};g.append(b)};
if(moi)ygD().dk.forEach(d=>add(d,ygRegle(d).length?'خاصو يتقاد':'ديالك'));else add(null,'كل مرة ديك مختلف');YG.v.dk.forEach(d=>add(d,ygTop(d)||(moi?'ديك واجد':'')));const f=el('button','pvb g','سد');f.onclick=()=>w.remove();p.append(f);w.append(p);w.onclick=e=>{if(e.target===w)w.remove()};$('#pv').append(w)}
const ygCopie=(d,n)=>({id:pvId(),n:n||d.n,m:d.m.slice(),e:d.e.slice(),f:d.f||0});
function ygPageDecks(bd,re){const G=ygD(),f=el('div','pvf'),a=el('button','pvb','➕ ديك جديد'),i=el('button','pvb g','📥 دخل ديك (.ydk)');a.onclick=()=>pvPanel('ديك جديد',(p,cl)=>{const v=el('button','pvb g','ديك خاوي');v.onclick=()=>{const d={id:pvId(),n:'ديك '+(G.dk.length+1),m:[],e:[]};G.dk.push(d);pvSv();cl();PV.yg=d.id;re()};const c=el('button','pvb','ابدا من ديك واجد وبدل فيه');c.onclick=()=>{cl();ygChoix('أي ديك نسخ؟',1,d=>{const x=ygCopie(d,d.n+' 2');G.dk.push(x);pvSv();PV.yg=x.id;re()})};p.append(c,v)});
i.onclick=()=>pvPanel('دخل ديك',(p,cl)=>{p.append(el('p','pvp','ختار ملف .ydk، ولا لصق النص ديالو هنا.'));const fi=el('input'),t=el('textarea'),b=el('button','pvb','دخلو');fi.type='file';fi.accept='.ydk,text/plain,application/octet-stream';t.rows=5;t.dir='ltr';let nm='ديك مدخل';fi.onchange=async()=>{const x=fi.files[0];if(x&&x.size<1e5){t.value=await x.text();nm=x.name.replace(/\.ydk$/i,'')}};b.onclick=()=>{const r=ygLitYdk(t.value);if(!r.m.length&&!r.e.length)return toast('ما لقيت حتى ورقة فهاد النص');const d={id:pvId(),n:nm,m:r.m.slice(0,60),e:r.e.slice(0,15)};G.dk.push(d);pvSv();cl();if(r.nul.length)toast(r.nul.length+' ورقات ما عرفتهمش');PV.yg=d.id;re()};p.append(fi,t,b)});
f.append(a,i);bd.append(f);const li=(t,L,s)=>{if(!L.length)return;alTitre(bd,t);const g=el('div','alli');L.forEach(d=>{const b=el('button','allg ygl'),x=el('span','allt'),n=el('b',null,d.n);n.dir='auto';b.type='button';x.append(n,el('small',null,s(d)));b.append(ygVue(ygFig(d),'pt'),x);b.insertAdjacentHTML('beforeend',AL_CHV);b.onclick=()=>{PV.yg=ygCle(d);re()};g.append(b)});bd.append(g)};
li('الديكات ديالي',G.dk,d=>{const r=ygRegle(d);return r.length?r[0]:d.m.length+' + '+d.e.length+' ورقة · واجد للعب'});li('الأكثر لعبا فالبطولات',YG.v.dk.filter(d=>d.q),ygTop);li('ديكات واجدين',YG.v.dk.filter(d=>!d.q),d=>d.m.length+' + '+d.e.length+' ورقة')}
function ygPageDeck(bd,re,d){const moi=!!d.id,G=ygD();if(PV.ygz)return ygPageCartes(bd,re,d);
const h=el('div','pvcard ygdh'),x=el('div','allt'),n=el('b',null,d.n);n.dir='auto';x.append(n,el('small',null,'Main '+d.m.length+' · Extra '+d.e.length));h.append(ygVue(ygFig(d),'md'),x);bd.append(h);
if(d.q){const t=el('div','pvmeta',ygTop(d)+' · هاد اللائحة: ');t.append(Object.assign(el('bdi',null,d.pl+', '+d.ev),{dir:'ltr'}));bd.append(t)}
const r=ygRegle(d);if(moi){if(r.length){const w=el('div','pvcard ygre');r.slice(0,8).forEach(t=>{const p=el('p','pvc_out',t);p.dir='auto';w.append(p)});bd.append(w)}else bd.append(el('div','pvmeta ygok','✅ الديك مطابق للقوانين ديال '+YG.v.bann))}
const o=ygOcg(d);if(o.length){const t=el('div','pvmeta',o.length+' ورقات فهاد الديك مازال ما خرجوش رسميا بالإنجليزية، ولكن خدامين هنا.');bd.append(t)}
const f=el('div','pvf'),B=(l,c,fn)=>{const b=el('button','pvb '+c,l);b.onclick=fn;f.append(b)};
if(moi){B('➕ زيد ورقة','',()=>{PV.ygz=1;re()});B('✏ السمية','g',()=>pvSheet('سمية الديك',p=>{const i=pvIn(p,'السمية',d.n);return()=>i.value.trim()},v=>{if(!v)return false;d.n=v.slice(0,40);pvSv();re()}));B('📋 نسخ (.ydk)','g',()=>navigator.clipboard.writeText(ygYdk(d)).then(()=>toast('تنسخ'),()=>toast('ما قدرتش ننسخ')));B('🗑 مسح','r',()=>ask('نمسحو هاد الديك؟',()=>{const L=G.dk,i=L.indexOf(d);L.splice(i,1);if(G.my===d.id)G.my=null;pvSv();PV.yg=null;re();toast('تمسح',()=>{G.dk.splice(i,0,d);pvSv();PV.rr()})}))}
else{B('⚔ لعب بيه','',()=>{G.my=d.k;pvSv();PV.yg=null;YG.onglet='jeu';re()});B('✏ نسخ وبدل فيه','g',()=>{const y=ygCopie(d,d.n+' 2');G.dk.push(y);pvSv();PV.yg=y.id;re()})}bd.append(f);
[['Main Deck',d.m],['Extra Deck',d.e]].forEach(([t,L])=>{if(!L.length)return;alTitre(bd,t,String(L.length));const g=el('div','yggr'),nb=new Map();ygTri(L).forEach(i=>nb.set(i,(nb.get(i)||0)+1));nb.forEach((k,i)=>{const b=el('button','ygb');b.type='button';b.setAttribute('aria-label',ygNm(i)+' ×'+k);b.append(ygVue(i));if(k>1)b.append(el('em','ygn','×'+k));b.onclick=()=>ygCarteFen(i,moi?d:null,re);g.append(b)});bd.append(g)})}
/* une carte en fenêtre ; dans un deck à lui : − et + */
function ygCarteFen(id,d,re){const w=el('div','pvs'),p=el('div','pvsp ygfe');const c=ygC(id),mx=ygMax(id),note=[];if(mx<3)note.push(mx?'مسموح '+mx+' فالديك':'🚫 ممنوعة دابا');if(!ygTcg(c))note.push('مازال ما خرجاتش بالإنجليزية');if(YG.neuf.has(id))note.push('جديدة');ygFiche(p,id,{note});let ch=0;const fin=()=>{w.remove();if(ch&&re)re()};
if(d){const s=el('div','ygpm'),a=el('button','pvb g','−'),n=el('b'),b=el('button','pvb','+'),v=()=>{n.textContent='×'+[...d.m,...d.e].filter(i=>i===id).length};a.setAttribute('aria-label','نقص');b.setAttribute('aria-label','زيد');a.onclick=()=>{if(ygAjoute(d,id,-1)){ch=1;v()}};b.onclick=()=>{if(ygAjoute(d,id,1)){ch=1;v()}};v();s.append(a,n,b);p.append(s)}
const f=el('button','pvb g','سد');f.onclick=fin;p.append(f);w._close=fin;w.onclick=e=>{if(e.target===w)fin()};w.append(p);$('#pv').append(w)}
/* recherche : nom d’abord, puis texte */
const YG_FT=[['','الكل'],['m','Monster'],['s','Spell'],['t','Trap'],['f','Fusion'],['sy','Synchro'],['x','Xyz'],['l','Link'],['p','Pendulum'],['r','Ritual'],['n','جداد']];
function ygCherche(q,F){if(!YG.liste)YG.liste=[...YG.c.values()].filter(c=>!c.art&&!(c.ty&YT.TK)).map(c=>({c,n:nrm(c.n),f:nrm((YG.fr[c.id]||[''])[0])}));const w=nrm(q).trim(),B={m:YT.M,s:YT.S,t:YT.T,f:YT.F,sy:YT.SY,x:YT.X,l:YT.L,p:YT.P,r:YT.R}[F.t];
let L=YG.liste.filter(({c})=>(!B||c.ty&B&&(F.t!=='f'||c.ty&YT.M))&&(F.t!=='n'||YG.neuf.has(c.id)||c.ot&256)&&(!F.a||c.at===F.a)&&(!F.l||c.ty&YT.M&&c.l===F.l));
if(w){const A=[],T=[];const m=w.split(/\s+/);for(const x of L){const r=t=>t===w?0:t.startsWith(w)?1:t.includes(w)?2:9,k=Math.min(r(x.n),r(x.f));if(k<9)A.push([k,x]);else if(m.every(y=>x.n.includes(y)))A.push([3,x]);else if(m.every(y=>x.f.includes(y)))A.push([4,x]);else if(w.length>3&&nrm((YG.t[x.c.id]||[''])[0]).includes(w))T.push(x)}return[...A.sort((a,b)=>a[0]-b[0]||(a[1].n<b[1].n?-1:1)).map(x=>x[1].c),...T.map(x=>x.c)]}
return L.map(x=>x.c).sort((a,b)=>F.t==='n'?b.id-a.id:a.n<b.n?-1:1)}
function ygPageCartes(bd,re,d){const F=YG.f=YG.f||{q:'',t:'',a:0,l:0};if(d){const h=el('div','pvcard ygdh'),x=el('div','allt'),s=el('small');YG.cpt=()=>{s.textContent='Main '+d.m.length+' · Extra '+d.e.length};YG.cpt();x.append(el('b',null,d.n),s);const k=el('button','pvb','سالينا');k.onclick=()=>{PV.ygz=0;re()};h.append(x,k);bd.append(h)}
const lb=el('label','alchi'),i=el('input');i.type='search';i.dir='auto';i.placeholder='سمية ولا كلمة: Blue-Eyes, destroy…';i.value=F.q;i.setAttribute('aria-label','قلب على ورقة');lb.append(el('span',null,'🔎'),i);bd.append(lb);
const bar=(L,k)=>{const w=el('div','alfl');L.forEach(([v,l])=>{const b=el('button',F[k]===v?'on':'',l);b.type='button';b.setAttribute('aria-pressed',F[k]===v);b.onclick=()=>{F[k]=F[k]===v&&k!=='t'?0:v;[...w.children].forEach((x,j)=>{const on=F[k]===L[j][0];x.classList.toggle('on',on);x.setAttribute('aria-pressed',on)});dr()};w.append(b)});bd.append(w)};
bar(YG_FT,'t');bar(Object.entries(YG_AT).map(([k,l])=>[+k,l]),'a');bar(Array.from({length:12},(_,k)=>[k+1,'★ '+(k+1)]),'l');
const nb=el('div','pvmeta'),g=el('div','yggr'),pl=el('button','pvb g','زيد شوف');bd.append(nb,g,pl);let L=[],k=0;
const suite=()=>{L.slice(k,k+=60).forEach(c=>{const b=el('button','ygb');b.type='button';b.setAttribute('aria-label',c.n);b.append(ygVue(c.id));const mx=ygMax(c.id);if(mx<3)b.append(el('em','ygn'+(mx?'':' no'),mx?String(mx):'🚫'));b.onclick=()=>ygCarteFen(c.id,d,d?()=>YG.cpt():null);g.append(b)});pl.hidden=k>=L.length};pl.onclick=suite;
const dr=()=>{L=ygCherche(F.q,F);k=0;g.innerHTML='';nb.textContent=L.length?L.length.toLocaleString('fr-FR')+' ورقة':'ما لقيت حتى ورقة';suite()};let t=0;i.oninput=()=>{F.q=i.value;clearTimeout(t);t=setTimeout(()=>{if(g.isConnected)dr()},220)};dr()}
function ygRetour(){if(PV.ygz){PV.ygz=0;PV.rr();return true}if(PV.yg){PV.yg=null;PV.rr();return true}return false}
AL_V.yg=['يو غي يو',(b,r)=>ygPage(b,r)];AL_HD.yg=()=>{const s=((PV.d||{}).yg||{}).st;return s&&s.w+s.l?'ربحتي '+s.w+' · خسرتي '+s.l:'جميع الأوراق، بالقوانين الرسمية'};
{const G=AL_GR.find(g=>g[0]==='وقت الراحة')[1];G.push(['yg','🃏','يو غي يو',()=>ygEnCours()?'مبارزة كتسناك':'مبارزات، ديكات، جميع الأوراق','yugioh yu-gi-oh ygo duel cartes يوغي يو غي اوه مبارزة أوراق ديك كارطة'])}
