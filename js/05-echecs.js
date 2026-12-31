/* Échecs : plateau, règles, petit moteur local, leçons, partie. */
const CXN=[[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]],CXK=[[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]],CXB=[[-1,-1],[-1,1],[1,-1],[1,1]],CXR=[[-1,0],[1,0],[0,-1],[0,1]],CXV=[0,100,320,330,500,900,0],CXG=['','♟','♞','♝','♜','♛','♚'];
const cxSq=i=>String.fromCharCode(97+(i&7))+(8-(i>>3));
function cxNew(){const b=new Array(64).fill(0),r=[4,2,3,5,6,3,2,4];for(let i=0;i<8;i++){b[i]=-r[i];b[8+i]=-1;b[48+i]=1;b[56+i]=r[i]}return {b,t:1,c:[1,1,1,1],ep:-1,hm:0}}
function cxAtt(s,sq,by){const b=s.b,r=sq>>3,c=sq&7,pr=r+by;
if(pr>=0&&pr<8)for(const dc of[-1,1]){const cc=c+dc;if(cc>=0&&cc<8&&b[pr*8+cc]===by)return true}
for(const[d1,d2]of CXN){const rr=r+d1,cc=c+d2;if(rr>=0&&rr<8&&cc>=0&&cc<8&&b[rr*8+cc]===2*by)return true}
for(const[d1,d2]of CXK){const rr=r+d1,cc=c+d2;if(rr>=0&&rr<8&&cc>=0&&cc<8&&b[rr*8+cc]===6*by)return true}
for(const[dirs,a1,a2]of[[CXB,3,5],[CXR,4,5]])for(const[d1,d2]of dirs){let rr=r+d1,cc=c+d2;while(rr>=0&&rr<8&&cc>=0&&cc<8){const p=b[rr*8+cc];if(p){if(p===a1*by||p===a2*by)return true;break}rr+=d1;cc+=d2}}
return false}
function cxGen(s){const b=s.b,t=s.t,M=[];
for(let f=0;f<64;f++){const p=b[f];if(!p||p*t<0)continue;const a=Math.abs(p),r=f>>3,c=f&7,add=(to,pr)=>M.push({f,t:to,p:pr||0});
if(a===1){const dr=-t,r1=r+dr;if(r1<0||r1>7)continue;const pro=(r1===0||r1===7),push=to=>{if(pro)[5,4,3,2].forEach(x=>add(to,x));else add(to)};
if(!b[r1*8+c]){push(r1*8+c);const st=(t===1?6:1);if(r===st&&!b[(r1+dr)*8+c])add((r1+dr)*8+c)}
for(const dc of[-1,1]){const cc=c+dc;if(cc<0||cc>7)continue;const to=r1*8+cc;if(b[to]*t<0)push(to);else if(to===s.ep&&!b[to])add(to)}}
else if(a===2||a===6){for(const[d1,d2]of(a===2?CXN:CXK)){const rr=r+d1,cc=c+d2;if(rr<0||rr>7||cc<0||cc>7)continue;const to=rr*8+cc;if(b[to]*t<=0)add(to)}
if(a===6){const o=-t;if(t===1&&f===60){if(s.c[0]&&!b[61]&&!b[62]&&b[63]===4&&!cxAtt(s,60,o)&&!cxAtt(s,61,o)&&!cxAtt(s,62,o))add(62);if(s.c[1]&&!b[59]&&!b[58]&&!b[57]&&b[56]===4&&!cxAtt(s,60,o)&&!cxAtt(s,59,o)&&!cxAtt(s,58,o))add(58)}
if(t===-1&&f===4){if(s.c[2]&&!b[5]&&!b[6]&&b[7]===-4&&!cxAtt(s,4,o)&&!cxAtt(s,5,o)&&!cxAtt(s,6,o))add(6);if(s.c[3]&&!b[3]&&!b[2]&&!b[1]&&b[0]===-4&&!cxAtt(s,4,o)&&!cxAtt(s,3,o)&&!cxAtt(s,2,o))add(2)}}}
else{const dirs=a===3?CXB:a===4?CXR:CXB.concat(CXR);for(const[d1,d2]of dirs){let rr=r+d1,cc=c+d2;while(rr>=0&&rr<8&&cc>=0&&cc<8){const to=rr*8+cc,q=b[to];if(q*t>0)break;add(to);if(q)break;rr+=d1;cc+=d2}}}}
return M}
function cxMake(s,m){const b=s.b.slice(),p=b[m.f],a=Math.abs(p),t=s.t,cap=b[m.t],n={b,t:-t,c:s.c.slice(),ep:-1,hm:(a===1||cap)?0:s.hm+1};
b[m.t]=p;b[m.f]=0;
if(a===1){if(m.t===s.ep&&!cap&&(m.f&7)!==(m.t&7))b[m.t+8*t]=0;if(Math.abs(m.t-m.f)===16)n.ep=(m.f+m.t)/2;if(m.p)b[m.t]=m.p*t}
if(a===6){if(t===1){n.c[0]=n.c[1]=0}else{n.c[2]=n.c[3]=0}if(m.t-m.f===2){b[m.f+1]=b[m.f+3];b[m.f+3]=0}else if(m.t-m.f===-2){b[m.f-1]=b[m.f-4];b[m.f-4]=0}}
[[63,0],[56,1],[7,2],[0,3]].forEach(([q,i])=>{if(m.f===q||m.t===q)n.c[i]=0});return n}
const cxIn=s=>cxAtt(s,s.b.indexOf(6*s.t),-s.t);
function cxLegal(s){return cxGen(s).filter(m=>{const n=cxMake(s,m);return !cxAtt(n,n.b.indexOf(6*s.t),-s.t)})}
function cxEval(s){let v=0;for(let i=0;i<64;i++){const p=s.b[i];if(!p)continue;const a=Math.abs(p),r=i>>3,c=i&7,cen=(3.5-Math.abs(c-3.5))+(3.5-Math.abs(r-3.5));let w=CXV[a];
if(a===1)w+=(p>0?6-r:r-1)*8+cen*2;else if(a===2||a===3)w+=cen*5;else if(a===5)w+=cen;v+=p>0?w:-w}return v*s.t}
function cxFen(f){const b=new Array(64).fill(0),[p,tt,c,ep,hm]=f.split(' ');let i=0;for(const ch of p){if(ch==='/')continue;if(/\d/.test(ch)){i+=+ch;continue}const k={p:1,n:2,b:3,r:4,q:5,k:6}[ch.toLowerCase()];b[i++]=ch===ch.toLowerCase()?-k:k}return {b,t:tt==='b'?-1:1,c:[(c||'').includes('K')?1:0,(c||'').includes('Q')?1:0,(c||'').includes('k')?1:0,(c||'').includes('q')?1:0],ep:/^[a-h][36]$/.test(ep||'')?ep.charCodeAt(0)-97+(8-+ep[1])*8:-1,hm:+hm||0}}
function cxSearcher(end){let nodes=0;
const ord=(s,ms)=>ms.map(m=>({m,k:(s.b[m.t]?10*Math.abs(s.b[m.t])-Math.abs(s.b[m.f]):0)+(m.p?8:0)})).sort((a,b)=>b.k-a.k).map(x=>x.m);
const tick=()=>{if(++nodes%512===0&&Date.now()>end)throw 0};
const qs=(s,al,be,d)=>{tick();const st=cxEval(s);if(d<=0)return st;if(st>=be)return be;if(st>al)al=st;
for(const m of ord(s,cxGen(s).filter(m=>s.b[m.t]||m.p||(Math.abs(s.b[m.f])===1&&m.t===s.ep)))){if(Math.abs(s.b[m.t])===6)return 90000;const v=-qs(cxMake(s,m),-be,-al,d-1);if(v>=be)return be;if(v>al)al=v}return al};
const nm=(s,d,al,be)=>{tick();if(d<=0)return qs(s,al,be,3);let best=-1e9;
for(const m of ord(s,cxGen(s))){if(Math.abs(s.b[m.t])===6)return 90000+d;const v=-nm(cxMake(s,m),d-1,-be,-al);if(v>best){best=v;if(v>al)al=v;if(al>=be)break}}return best};
return {nm,ord}}
function cxBest(s,lvl){const mv=cxLegal(s);if(!mv.length)return null;if(mv.length===1)return mv[0];
mv.sort(()=>Math.random()-.5);
if(lvl===1){let bv=-1e9,bm=mv[0];mv.forEach(m=>{const v=-cxEval(cxMake(s,m))+Math.random()*140;if(v>bv){bv=v;bm=m}});return bm}
const D=lvl===2?3:5,S=cxSearcher(Date.now()+(lvl===2?1200:2800));let bm=mv[0],order=S.ord(s,mv);
for(let d=1;d<=D;d++){try{let al=-1e9,cur=null;for(const m of order){const v=-S.nm(cxMake(s,m),d-1,-1e9,-al);if(v>al||!cur){al=v;cur=m}}bm=cur;order=[cur].concat(order.filter(x=>x!==cur));if(al>80000)break}catch(_){break}}
return bm}
function cxAnalyse(s,pm,TL){const mv=cxLegal(s),S=cxSearcher(Date.now()+TL);let bm=mv[0],bs=0,d0=1,order=S.ord(s,mv);
for(let d=1;d<=4;d++){try{let al=-1e9,cur=null;for(const m of order){const v=-S.nm(cxMake(s,m),d-1,-1e9,-al);if(v>al||!cur){al=v;cur=m}}bm=cur;bs=al;d0=d;order=[cur].concat(order.filter(x=>x!==cur));if(al>80000)break}catch(_){break}}
let ps=bs;if(!(pm.f===bm.f&&pm.t===bm.t&&(pm.p||0)===(bm.p||0))){try{ps=-cxSearcher(Date.now()+TL).nm(cxMake(s,pm),d0-1,-1e9,1e9)}catch(_){ps=null}}
return {bm:{f:bm.f,t:bm.t,p:bm.p||0},bs,ps,d:d0}}
function cxStatus(s,lg){if(!lg.length)return cxIn(s)?'mate':'stale';if(s.hm>=100)return 'fifty';const P=[];s.b.forEach(p=>{if(p&&Math.abs(p)!==6)P.push(Math.abs(p))});if(!P.length||(P.length===1&&(P[0]===2||P[0]===3)))return 'insuf';return ''}
function cxSan(s,m){const p=Math.abs(s.b[m.f]);let x;
if(p===6&&Math.abs(m.t-m.f)===2)x=m.t>m.f?'O-O':'O-O-O';
else{const cap=s.b[m.t]||(p===1&&(m.f&7)!==(m.t&7));
if(p===1)x=cap?String.fromCharCode(97+(m.f&7))+'x':'';
else{x=CXG[p]+'︎';const o=cxLegal(s).filter(q=>q.t===m.t&&q.f!==m.f&&Math.abs(s.b[q.f])===p);
if(o.length){const fl=String.fromCharCode(97+(m.f&7)),rk=8-(m.f>>3);if(!o.some(q=>(q.f&7)===(m.f&7)))x+=fl;else if(!o.some(q=>(q.f>>3)===(m.f>>3)))x+=rk;else x+=fl+rk}if(cap)x+='x'}
x+=cxSq(m.t);if(m.p)x+='='+CXG[m.p]+'︎'}
const n=cxMake(s,m);if(cxIn(n))x+=cxLegal(n).length?'+':'#';return x}
function cxParse(s,str){const f=str.charCodeAt(0)-97+(8-+str[1])*8,t=str.charCodeAt(2)-97+(8-+str[3])*8,pr={q:5,r:4,b:3,n:2}[str[4]]||0;return cxLegal(s).find(m=>m.f===f&&m.t===t&&(m.p||0)===pr)}
function cxBoard(s,o){const bo=el('div','chb'),fl=o.flip;
for(let i=0;i<64;i++){const q=fl?63-i:i,r=q>>3,c=q&7,p=s.b[q];let cl='chs '+((r+c)%2?'d':'l');
if(q===o.sel)cl+=' sl';if(o.lm&&(q===o.lm.f||q===o.lm.t))cl+=' lm';if(o.bm&&(q===o.bm.f||q===o.bm.t))cl+=' bm';if(q===o.ck)cl+=' ck';if(o.tg&&o.tg[q])cl+=p?' tc':' tm';
const d=el('div',cl);if(p)d.appendChild(el('span',p>0?'pw':'pb',CXG[Math.abs(p)]+'︎'));
if(c===(fl?7:0))d.appendChild(el('i','chn',String(8-r)));if(r===(fl?0:7))d.appendChild(el('i','chf',String.fromCharCode(97+c)));
if(o.onTap)d.onclick=()=>o.onTap(q);bo.appendChild(d)}return bo}
const CXP=['','بيون','حصان','فيل','طور','ملكة','ملك'];
function cxWhy(s,pm,r,same,ply){if(same)return 'أحسن حركة! 👏';const out=[],n=cxMake(s,pm),us=s.t,b=r.bm,bp=Math.abs(s.b[b.f]),cap=Math.abs(s.b[b.t]),nb=cxMake(s,b);
if(r.bs>80000&&!(r.ps>80000))out.push('كان عندك مات إجباري وما شفتيهش! 🔥');else if(r.ps!==null&&r.ps<-80000&&r.bs>-80000)out.push('هاد الحركة كتخلي الخصم يدير ليك مات!');
let w=null;cxLegal(n).forEach(c=>{const v=CXV[Math.abs(n.b[c.t])];if(!v)return;const a=CXV[Math.abs(n.b[c.f])]||0,prot=cxAtt(cxMake(n,c),c.t,us),g=v-(prot?a:0);if(g>=90&&(!w||g>w.g))w={g,c}});
if(w)out.push('بعد حركتك الخصم يقدر ياخد '+CXP[Math.abs(n.b[w.c.t])]+' ديالك فـ '+cxSq(w.c.t)+(w.g>=300?' (خسارة كبيرة)':'')+'.');
if(cap)out.push('كان تقدر تاخد '+CXP[cap]+' فـ '+cxSq(b.t)+'.');else if(cxIn(nb))out.push('كان كاين شاه قوي.');else if(bp===6&&Math.abs(b.t-b.f)===2)out.push('التبييت كيحمي الملك وكيخرج الطور.');
else if(ply<20&&(bp===2||bp===3))out.push('الأحسن هو تطوير قطعة وتقوية المركز.');else out.push('الحركة الصحيحة كتعطيك موقع أحسن.');
out.push('الأحسن: '+cxSan(s,b));return out.join('\n')}
const CXCL={best:['★ ممتاز','#2fbf8f'],good:['✓ مزيان','#8fd18f'],inac:['?! عدم دقة','#f0cf85'],err:['? غلطة','#f0a050'],blu:['?? غلطة كبيرة','#ff6b5a']};
function cxLessons(){return [
{id:'fork',lv:1,t:'الفورشيت (Fourchette)',p:["الفورشيت هي حركة وحدة كتهاجم بيها جوج قطع فنفس الوقت (ولا الملك وقطعة). الخصم ما يقدرش يحمي الجوج، وكتربح وحدة منهم.","الحصان هو الملك ديال الفورشيت حيت كيهاجم مربعات مفرقة وما كيتحبسش بالقطع الأخرى. لكن الملكة والبيون والفيل كيديرو فورشيت حتى هوما.","قبل ما تلعب فورشيت دير 3 تحقيقات: 1) المربع لي غادي نمشي ليه واش الخصم يقدر ياخد القطعة هناك؟ 2) واش الجوج قطع كيحميو بعضهوم؟ 3) واش الخصم عندو شاه ولا حركة قوية فالرد؟","كيف تلقى الفورشيت: دير لائحة المربعات لي يقدر الحصان يمشي ليها، وشوف شكون كيتهاجم من هناك. دير هاد التمرين كل مرة قبل ما تلعب."],
z:[{fen:'r3k3/8/8/3N4/8/8/8/4K3 w - - 0 1',sol:['d5c7'],why:'الحصان فـ c7 كيدير شاه وكيهاجم الطور فـ a8.',hint:'قلب على مربع كيهاجم الملك والطور فنفس الوقت'},{fen:'4k3/8/q7/3N4/8/8/8/4K3 w - - 0 1',sol:['d5c7'],why:'نفس الفكرة: شاه + الملكة فـ a6 كتضيع.',hint:'الحصان فـ c7 كيهاجم e8 و a6'}]},
{id:'pin',lv:1,t:'الكلوباج والأنفلاد (Clouage / Enfilade)',p:["الكلوباج (Pin): قطعة ما تقدرش تتحرك حيت لو تحركات كتكشف قطعة أغلى منها وراها (ولا الملك). إيلا كان الكلوباج ضد الملك سميتو مطلق، ما كاين حتى حركة.","كيفاش تستغل الكلوباج: هاجم القطعة المكلوبة بقطعة اخرى (مثلا بيون)، حيت هي ما تقدرش تهرب.","الأنفلاد (Enfilade / Skewer) هو العكس: كتهاجم القطعة الغالية (ملك ولا ملكة) وملي تتحرك كتاخد القطعة لي وراها.","الأطوار والفيلة والملكة هوما القطع لي كيديرو هاد التكتيكات، حيت كيهاجمو بخط مستقيم."],
z:[{fen:'8/8/8/8/q2k4/8/8/4K2R w - - 0 1',sol:['h1h4'],why:'شاه بالطور، الملك كيتحرك، والطور كياخد الملكة (enfilade).',hint:'دير شاه فنفس خط الملك والملكة'},{fen:'4k3/4q3/8/8/8/8/8/4RK2 w - - 0 1',sol:['e1e7'],why:'الملكة مكلوبة قدام الملك: كتاخدها وكياخدك الملك فقط (ربحتي ملكة بطور).',hint:'شوف العمود e'}]},
{id:'disc',lv:1,t:'الهجوم المكشوف (Attaque à la découverte)',p:["كتحرك قطعة وكتكشف هجوم من قطعة اخرى وراها. الخصم خاصو يرد على الهجوم المكشوف، وأنت كتستغل الحركة الأولى بحرية.","أخطر وحدة هي الشاه المكشوف (échec à la découverte): القطعة لي تحركات كتقدر تاخد ملكة، وتدير هجوم على القطعة فنفس الوقت، والملك مجبر يرد على الشاه.","الشاه المزدوج (double échec): جوج قطع كيديرو شاه فنفس الوقت، ما كاين غير تحريك الملك."],
z:[{fen:'4k3/8/8/2q5/4N3/8/8/4RK2 w - - 0 1',sol:['e4c5'],why:'الحصان كيأخد الملكة، والطور كيدير شاه مكشوف: ربحتي الملكة بلا ما يقدر الخصم يرد.',hint:'الحصان كياخد قطعة وكيكشف الطور'}]},
{id:'open',lv:1,t:'مبادئ الأفتتاح',p:["1) تحكم فالمركز (e4/d4/e5/d5) بالبيادق وبالقطع. 2) طور القطع: الخيول قبل الفيلة، وكل حركة خاصها تخدم تطوير جديد. 3) بيّت (roque) بسرعة باش يتحمى الملك وتخرج الطور.","ما تحركش نفس القطعة جوج مرات فالأفتتاح، ما تخرجش الملكة بكري، وما تاكلش بيادق فالجنب وتخلي التطور.","الخطأ الأكثر انتشارا: ما كتشوفش التهديد ديال الخصم. قبل كل حركة سول راسك: شنو بغا الخصم يدير؟","الأفتتاحات ماشي حفظ؛ هي فهم. حاول تفهم الخطة، ماشي الحركات فقط."],
z:[{fen:'r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 0 1',sol:['g8f6','g7g6','d8e7','d8f6'],why:'هاد الحركة كتحمي f7 من مات الراعي (Qxf7#) وكتخلي الملكة تخسر الوقت.',hint:'الملكة والفيل كيهاجمو f7: خاصك تحميه'}]},
{id:'lines',lv:1,t:'الأفتتاحات الأساسية',p:["الأفتتاح الإيطالي (Italienne): لعبة مفتوحة، كتبني على المركز والهجوم على f7. مزيان للمبتدئين والمتوسطين.","الأفتتاح الإسباني (Ruy Lopez): الأكثر لعبا فالمستوى العالي. الفيل كيضغط على الحصان لي كيحمي e5، والخطة هي ضغط طويل الأمد.","الدفاع الصقلي (Sicilienne): أحسن رد على e4 باش تلعب للربح بالأسود. معقد، وكيعطي لعب غير متوازن.","الدفاع الفرنسي (Française): صلب وكيدير بنية بيادق واضحة، لكن الفيل ديال c8 كيبقى مسدود شوية.","غامبي الملكة (Gambit Dame): لعبة d4 هادئة، كتقدر تدير ضغط مستمر. استعمل الأزرار لتشوف كل خط على الرقعة."],
l:[['الإيطالي','e2e4 e7e5 g1f3 b8c6 f1c4 f8c5 c2c3 g8f6 d2d4'],['الإسباني','e2e4 e7e5 g1f3 b8c6 f1b5 a7a6 b5a4 g8f6 e1g1 f8e7'],['الصقلي','e2e4 c7c5 g1f3 d7d6 d2d4 c5d4 f3d4 g8f6 b1c3 a7a6'],['الفرنسي','e2e4 e7e6 d2d4 d7d5 b1c3 g8f6 c1g5 f8e7'],['غامبي الملكة','d2d4 d7d5 c2c4 e7e6 b1c3 g8f6 c1g5 f8e7 e2e3 e8g8']]},
{id:'end1',lv:1,t:'الفينال: المعارضة (Opposition)',p:["الفينال كيتربح بالدقة. القاعدة الذهبية: الملك قطعة قوية فالفينال، خرجو للمركز.","الملك والبيون ضد الملك: إيلا كان ملكك قدام البيون بجوج مربعات (بحال Ke6 مع بيون e5) كتربح كيفما كانت الحركة. إيلا كان ملك الخصم هو لي قدام البيون، كتحتاج المعارضة.","المعارضة (Opposition): الملكين فنفس العمود أو الصف وبينهم مربع واحد. اللي ما عندوش الدور هو لي كيربح الصراع، حيت الخصم مجبر يتراجع.","قاعدة المربع: باش تعرف واش الملك يلحق بيدق ممرر، تخيل مربع من البيدق للرتبة الأخيرة. إيلا دخل الملك للمربع كيلحقو.","الملكة والملك ضد الملك: قرب الملك، وخلي الملكة تحبس الملك الخصم، وغير الملك يعطي المات. حذر من الـ pat!"],
z:[{fen:'7k/5Q2/6K1/8/8/8/8/8 w - - 0 1',sol:[],mate:1,why:'الملكة مدعومة بالملك: مات.',hint:'خاص الملكة تكون محمية بالملك'}]},
{id:'pawns',lv:2,t:'هيكل البيادق (Structure de pions)',p:["البيدق الممرر (passé): ما كاين حتى بيدق ديال الخصم قدامو. هو قوة كبيرة فالفينال، وكيحتاج مرافقة من القطع.","البيدق المعزول (isolé): ما عندو حتى بيدق فالأعمدة المجاورة. ضعيف، خاصو يتحمى بالقطع. البيادق المضاعفة (doublés) كذلك ضعيفة، إلا إيلا عوضوها بعمود مفتوح.","سلسلة البيادق: هاجم القاعدة ديالها (القاعدة هي أضعف نقطة). المربعات لي ما كيمكنش تتحمى بالبيادق هي مربعات ضعيفة (cases faibles).","كل مرة تاكل بيدق، سول راسك: واش بنية البيادق ديالي تبدلات للأحسن ولا للأسوأ؟"]},
{id:'rook',lv:2,t:'الأعمدة المفتوحة والصف السابع',p:["الطور خاصو أعمدة مفتوحة. لا بيدق ديالك لا ديال الخصم فيها. حط الطور فيها وهاجم مربعات الدخول.","الطور على الصف السابع (7e rangée) قوي بزاف: كيهاجم البيادق وكيحبس الملك على الرتبة الأخيرة. جوج أطوار على الصف السابع بحال ما كاين دفاع.","ضاعف الأطوار (doubler) على العمود المفتوح: واحد قدام والآخر وراه.","الطور ديما وراء البيدق الممرر، ديالك ولا ديال الخصم."]},
{id:'knight',lv:2,t:'الحصان القوي والفيلين',p:["الحصان القوي (avant-poste): حصان فـ مربع متقدم (d5/e5 للأبيض) محمي ببيدق، والخصم ما عندو بيدق يقدر يطردو. كيبقى هاد الحصان سيد المنطقة.","الزوج ديال الفيلة (paire de fous) قوي فالمواقع المفتوحة. كيمشيو بعيد وكيغطيو الألوان جميعا.","الحصان أحسن فالمواقع المغلقة، والفيل أحسن فالمفتوحة. فكر فنوع الموقع قبل ما تبدل القطع.","ما تبدلش القطعة الأقوى ديالك بالأضعف بلا سبب. سول راسك: شكون القطعة الأخطر فالموقع؟"]},
{id:'attack',lv:2,t:'الهجوم على الملك (Mat du couloir, mat étouffé)',p:["مات الممر (mat du couloir): الملك محاصر بالبيادق ديالو فالرتبة الأخيرة، وطور ولا ملكة كيدير مات. دير ثقب (luft) باش تتفاداه.","المات المخنوق (mat étouffé): الملك محاصر بقطعو، والحصان كيدير المات. نموذج: ملك h8، طور g8، بيادق g7 و h7، حصان فـ f7.","التضحية الإغريقية (Fxh7+): فيل كيضحي فـ h7 ويتبعو الحصان فـ g5 والملكة فـ h5. شرط: الحصان ديالك على f3 وجاهز يمشي g5.","الهجوم كيحتاج: قطع كثيرة قرب الملك، عمود مفتوح، والملك الخصم ما عندوش قطع للدفاع."],
z:[{fen:'6k1/5ppp/8/8/8/8/8/R3K3 w - - 0 1',sol:[],mate:1,why:'مات الممر: البيادق ديالو حبسوه.',hint:'الملك ما عندو فين يمشي'},{fen:'6rk/6pp/8/6N1/8/8/8/6K1 w - - 0 1',sol:['g5f7'],why:'مات مخنوق: الملك محاصر بطور وبيادقو.',hint:'الحصان خاصو يمشي لمربع كيهاجم h8'}]},
{id:'calc',lv:2,t:'منهجية الحساب (Coups candidats)',p:["قبل كل حركة، دير هاد الخطوات: 1) شنو كيهدد الخصم؟ 2) لائحة الحركات المرشحة: الشاهات، المآخذ (الأخذ)، التهديدات. 3) احسب الخطوط الإجبارية حتى النهاية. 4) فحص: واش القطع ديالي محمية فالموقع الأخير؟ 5) قيم الموقع.","الخطأ الأكبر: كتلعب أول حركة جات فبالك. دير على الأقل 3 حركات مرشحة.","ما كتحسبش بزاف فرع: ركز على الخطوط الإجبارية (شاهات ومآخذ)، وخلي الباقي للحدس.","بعد كل لعبة، حلل الأخطاء بالاعتماد على تبويب «Analyse»."]},
{id:'rooks',lv:2,t:'فينال الأطوار (Lucena / Philidor)',p:["الأطوار فينال الأكثر ظهورا. قواعد: الطور النشيط أحسن من الطور السلبي. قطع ملك الخصم على الرتبة (couper le roi).","موضع لوسينا (Lucena): بيدق على الصف 7 وملك ديالك قدامو والخصم بعيد عن الطريق. الحل: ابنِ جسر (le pont) بالطور على الصف الرابع.","موضع فيليدور (Philidor): للدفاع، حط الطور على الصف الثالث (من جهتك) باش تمنع الملك ديال الخصم من التقدم. وملي يتحرك البيدق للصف السادس، حط الطور فالرتبة الأخيرة وشاهات من الخلف.","بعد التمرين، جرب الموضعين ضد الحاسوب باش تتعود."]},
{id:'plan',lv:2,t:'الوقاية والخطة (Prophylaxie)',p:["الوقاية (prophylaxie): قبل ما تنفذ خطتك، سول راسك: شنو بغا الخصم يدير؟ وكيفاش نمنعو من غير ما نخسر وقتي؟","الخطة: حتى فاش ما كاين تكتيك، كاين هدف. حدد: بيدق ضعيف، مربع ضعيف، عمود مفتوح، ولا ملك غير محمي.","الحركة الهادئة (coup d'attente) كتوصل باش تخلي الخصم يدير غلطة. الصبر جزء من اللعبة.","غاندير تمرين: بعد كل حركة ديال الخصم قول بصوت عالي: هاد الحركة شنو كتهدد؟"]}
]}
function cxLine(host,ln){host.innerHTML='';const p=ln[1].split(' '),hist=[cxNew()],sans=[];p.forEach(w=>{const s=hist[hist.length-1],m=cxParse(s,w);if(m){sans.push(cxSan(s,m));hist.push(cxMake(s,m))}});
let k=sans.length;const box=el('div','chbw'),tx=el('div','chml'),ctl=el('div','chr');
const dr=()=>{box.innerHTML='';const lm=k?cxParse(hist[k-1],p[k-1]):null;box.appendChild(cxBoard(hist[k],{lm}));tx.textContent=sans.map((x,i)=>(i%2?'':(i/2+1|0)+'. ')+(i===k-1?'['+x+']':x)).join('  ')};
[['⏮',()=>k=0],['◀',()=>k=Math.max(0,k-1)],['▶',()=>k=Math.min(sans.length,k+1)],['⏭',()=>k=sans.length]].forEach(([l,f])=>{const b=el('button','chc big',l);b.onclick=()=>{f();dr()};ctl.appendChild(b)});
host.append(el('div','chst',ln[0]),box,ctl,tx);dr()}
function cxPuzzle(host,pz,done){host.innerHTML='';const s=cxFen(pz.fen),lg=cxLegal(s),flip=s.t===-1;let sel=-1,tries=0,over=0;
const msg=el('div','chst','♟ '+(s.t===1?'الأبيض':'الأسود')+' كيلعب — لقا أحسن حركة'),bh=el('div'),ctl=el('div','chr');
const ok=m=>{const k=cxSq(m.f)+cxSq(m.t);if(pz.sol.includes(k))return true;if(pz.mate){const n=cxMake(s,m);return !cxLegal(n).length&&cxIn(n)}return false};
const draw=()=>{const tg={};if(sel>=0)lg.forEach(m=>{if(m.f===sel)tg[m.t]=1});bh.innerHTML='';bh.appendChild(cxBoard(s,{flip,sel,tg,onTap}))};
function onTap(q){if(over)return;if(sel>=0){const c=lg.filter(m=>m.f===sel&&m.t===q);if(c.length){const m=c.find(x=>x.p===5)||c[0];sel=-1;if(ok(m)){over=1;msg.textContent='✅ ممتاز! '+pz.why;msg.className='chst';done(tries===0)}else{tries++;msg.textContent='❌ ماشي هاد الحركة'+(tries>=2&&pz.hint?' — تلميح: '+pz.hint:'');msg.className='chst al'}draw();return}}sel=s.b[q]*s.t>0?q:-1;draw()}
const sv=el('button','pvb g','👁 الحل');sv.onclick=()=>{if(over)return;over=1;const m=pz.mate?lg.find(x=>{const n=cxMake(s,x);return !cxLegal(n).length&&cxIn(n)}):cxParse(s,pz.sol[0]+(pz.sol[0].length>4?'':''));msg.textContent='الحل: '+(m?cxSan(s,m):'')+' — '+pz.why;msg.className='chst';done(false)};ctl.appendChild(sv);
bh.className='chbw';host.append(msg,bh,ctl);draw()}
function pvCxLearn(box,re,D){const L=cxLessons(),X=D.cxl=D.cxl||{done:{},sv:0};
const open=PV.cxl;
if(open){const l=L.find(x=>x.id===open);if(l){const w=el('div','pvch th-'+((D.chess||{}).th||'vert')),bk=el('button','pvb g','← الدروس');bk.onclick=()=>{PV.cxl=null;re()};w.append(bk,el('h3','chh',l.t));l.p.forEach(t=>w.appendChild(el('p','chp',t)));
(l.l||[]).forEach(ln=>{const h=el('div','pvcard');cxLine(h,ln);w.appendChild(h)});
const thm={fork:'f',pin:'p',disc:'d',attack:'k',calc:'h',pawns:'q',end1:'e',rooks:'e'}[l.id];if(thm){const b=el('button','pvb','🎯 تمرن على: '+CXTH[thm][0]);b.onclick=()=>{PV.cxl=null;PV.cxs='train';PV.cxm={m:'free',th:thm};re()};w.appendChild(b)}
if(l.z){w.appendChild(el('h4','chh','🧩 تمارين'));l.z.forEach((z,i)=>{const h=el('div','pvcard');cxPuzzle(h,z,f=>{if(f){X.sv++;pvSv()}});w.appendChild(h)})}
const dn=el('button','pvb',X.done[l.id]?'✅ كملتو (ضغط باش تحيد العلامة)':'✓ كملت هاد الدرس');dn.onclick=()=>{X.done[l.id]=X.done[l.id]?0:1;pvSv();PV.cxl=null;re()};w.appendChild(dn);box.appendChild(w);return}}
const w=el('div','pvch');box.appendChild(w);
[[1,'🟡 متوسط'],[2,'🔴 متقدم']].forEach(([lv,lab])=>{w.appendChild(el('label','pvl',lab));L.filter(l=>l.lv===lv).forEach(l=>{const b=el('button','pvcard chlr');b.type='button';b.append(el('span',null,(X.done[l.id]?'✅ ':'📖 ')+l.t),el('em',null,'›'));b.onclick=()=>{PV.cxl=l.id;re()};w.appendChild(b)})})}
function pvCxRev(box,re,D){const G=D.chess,A=D.cxg=D.cxg||[];const w=el('div','pvch');box.appendChild(w);const list=[];if(G&&G.mv&&G.mv.length>=4)list.push({lab:'🎮 اللعبة الحالية',g:G});A.forEach(g=>list.push({lab:'📁 '+g.d,g}));
const open=PV.cxv;if(open){PV.cxre=re;cxReview(box,open,()=>{PV.cxv=null;re()});return}
w.appendChild(el('div','chml','الأستاذ كيحلل كل حركة ديالك، وكيوريك الأخطاء والحركة الأحسن. كلشي محلي.'));
if(!list.length){w.appendChild(el('div','chp','ما كاينة حتى لعبة للتحليل. لعب لعبة (4 حركات على الأقل) وجي هنا.'));return}
const rs={win:'ربحتي',loss:'خسرتي',draw:'تعادل',abd:'ما كملتيهاش',w:'الأبيض ربح',b:'الأسود ربح'};
list.forEach(({lab,g})=>{const b=el('button','pvcard chlr');b.type='button';b.append(el('span',null,lab+' · '+(g.o?'🌍 '+g.o:g.mode==='ai'?'🤖 '+(g.elo?'Elo '+g.elo:['','سهل','متوسط','قوي'][g.lvl||2]):'👥')+' · '+Math.ceil(g.mv.length/2)+' حركة'+(g.res?' · '+(rs[g.res]||''):'')),el('em',null,'›'));b.onclick=()=>{PV.cxv=g;PV.cxre=re;re()};w.appendChild(b)})}
function pvChess(bd,re){const D=PV.d,s=PV.cxs||'train',T=[['train','🎯 تدريب'],['play','♟ لعب'],['ouv','📚 افتتاحات'],['learn','🎓 دروس'],['rev','📊 تحليل']];
const tb=el('div','chr cxtb');T.forEach(([k,l])=>{const b=el('button','chc'+(s===k?' on':''),l);b.type='button';b.onclick=()=>{if(s!==k){PV.cxs=k;PV.cxv=null;PV.cxl=null;PV.cxm=null;PV.cxb=null;re()}};tb.appendChild(b)});bd.appendChild(tb);
PV.cxre=re;if((s==='train'||s==='play')&&!PV.cxm&&typeof btCarte==='function')btCarte(bd);const box=el('div');bd.appendChild(box);
if(s==='train')pvCxTrain(box,re);else if(s==='ouv')pvCxOuv(box,re);else if(s==='learn')pvCxLearn(box,re,D);else if(s==='rev')pvCxRev(box,re,D);else pvCxPlay(box,re,D)}
function pvCxPlay(bd,re,D){let G=D.chess;if(!G||!G.mv)G=D.chess={mode:'ai',lvl:0,me:1,mv:[],st:{w:0,l:0,d:0},th:'vert'};G.st=G.st||{w:0,l:0,d:0};G.th=G.th||'vert';
let hist,legal,sel=-1,flip=false,busy=0,promo=null,opt=0;
const top=()=>hist[hist.length-1],sync=()=>{hist=[cxNew()];G.mv.forEach(m=>hist.push(cxMake(top(),m)));legal=cxLegal(top())},stat=()=>cxStatus(top(),legal)||(cxRep3(hist)?'rep':'');
const X=cxTr();if(!X.mig){X.mig=1;G.lvl=0}/* v250 : une fois, passage au niveau adapté */
const lvElo=()=>cxNiv(G.lvl);if(!G.elo||!G.mv.length)G.elo=lvElo();
const arch=res=>{if(G.arch||G.mv.length<4)return;G.arch=1;const A=D.cxg=D.cxg||[];A.unshift({d:today(),mode:G.mode,lvl:G.lvl,elo:G.elo,an:G.an,me:G.me,mv:G.mv.slice(),res});A.length=Math.min(A.length,12);pvSv()};
const fin=()=>{const st=stat();if(!st)return;let res='draw';if(st==='mate'){const win=-top().t;res=G.mode==='ai'?(win===G.me?'win':'loss'):(win===1?'w':'b')}
if(G.mode==='ai'){if(!G.sid)G.sid=sjNote('x',{win:'w',loss:'l'}[res]||'d',{e:G.elo});/* une partie reprise après la fin ne compte pas deux fois */if(!G.und&&!G.ouv&&!G.rtd){G.rtd=1;G.dl=cxRateGame(G.elo,res)}}arch(res)};
const play=m=>{G.mv.push({f:m.f,t:m.t,p:m.p});G.an=null;hist.push(cxMake(top(),m));legal=cxLegal(top());sel=-1;promo=null;pvSv();fin();draw();maybeAI()};
const maybeAI=()=>{const s=top();if(G.mode!=='ai'||s.t===G.me||!legal.length||stat())return;busy=1;draw();const n=G.mv.length,t0=Date.now();cxReply(s,G.elo,hist).then(m=>setTimeout(()=>{if(!bd.isConnected||PV.d!==D||G.mv.length!==n)return;busy=0;if(m)play(m);else draw()},Math.max(0,450-(Date.now()-t0))))};
const start=()=>{sync();sel=-1;promo=null;flip=G.mode==='ai'&&G.me===-1;draw();maybeAI()};
const newg=()=>{if(G.mv.length>=8&&!stat())arch('abd');G.mv=[];G.arch=0;G.an=null;G.und=G.rtd=G.ouv=G.sid=0;G.dl=null;G.elo=lvElo();pvSv();start()};
const chg=(k,v)=>{if(G[k]===v||busy)return;const ap=()=>{if(G.mv.length>=8&&!stat())arch('abd');G[k]=v;G.mv=[];G.arch=0;G.an=null;G.und=G.rtd=G.ouv=G.sid=0;G.dl=null;G.elo=lvElo();pvSv();start()};G.mv.length?ask('إلا بدلتي هادشي غادي تبدا لعبة جديدة. نكملو؟',ap,'آه، كمل'):ap()};
const chip=(l,on,fn)=>{const b=el('button','chc'+(on?' on':''),l);b.type='button';b.onclick=fn;return b};
const tap=sq=>{if(busy||promo)return;const s=top();if(stat())return;if(G.mode==='ai'&&s.t!==G.me)return;
if(sel>=0){const c=legal.filter(m=>m.f===sel&&m.t===sq);if(c.length>1){promo=c;draw();return}if(c.length===1){play(c[0]);return}}
if(s.b[sq]*s.t>0){sel=sq===sel?-1:sq}else sel=-1;draw()};
function draw(){bd.innerHTML='';const w=el('div','pvch th-'+G.th);bd.appendChild(w);const s=top(),st=stat(),ai=G.mode==='ai';
const chk=!st&&cxIn(s);let msg;
if(st==='mate'){const win=-s.t;msg=ai?(win===G.me?'كش مات — ربحتي 🎉':'كش مات — ربح الكمبيوتر'):'كش مات — ربحو '+(win===1?'البيضين':'الكحلين')+''}
else if(st)msg='تعادل ('+({stale:'بات',rep:'نفس الوضعية 3 مرات',fifty:'قاعدة 50 نقلة',insuf:'القطع ما كافيينش'}[st])+')';
else if(busy)msg='⏳ الكمبيوتر كيفكر…';else msg=(ai?(s.t===G.me?'نوبتك':'نوبة الكمبيوتر'):'نوبة '+(s.t===1?'البيضين':'الكحلين'))+(chk?' · كش!':'');
if(G.ouv){const o=el('div','cxben',G.ouv);o.dir='auto';w.appendChild(o)}w.appendChild(el('div','chst'+(st||chk?' al':''),msg));if(st&&ai&&G.dl!=null&&G.rtd)w.appendChild(el('div','chml','Elo '+X.gr+' ('+(G.dl>=0?'+':'')+G.dl+')'));
const lm=G.mv.length?G.mv[G.mv.length-1]:null,tg={};if(sel>=0)legal.forEach(m=>{if(m.f===sel)tg[m.t]=1});
w.appendChild(cxBoard(s,{flip,sel,tg,lm,ck:chk?s.b.indexOf(6*s.t):-1,onTap:tap}));
if(promo){const pr=el('div','chr');pr.appendChild(el('span','chl','الترقية:'));[5,4,3,2].forEach(k=>{const b=el('button','chc big',CXG[k]+'︎');b.onclick=()=>play(promo.find(m=>m.p===k));pr.appendChild(b)});w.appendChild(pr)}
const ml=G.mv.slice(-6).map((m,j,a)=>{const i=G.mv.length-a.length+j;return (i%2?'':(i/2+1|0)+'. ')+cxSan(hist[i],m)}).join('  ');if(ml)w.appendChild(el('div','chml',ml));
const r3=el('div','chr'),un=el('button','pvb g','↩ رجع'),nw=el('button','pvb g','🔄 جديدة'),fl=el('button','pvb g','↕ قلب'),op=el('button','pvb g','⚙️');
un.onclick=()=>{if(busy||!G.mv.length)return;G.und=1;G.mv.pop();G.an=null;G.arch=0;sync();while(G.mode==='ai'&&top().t!==G.me&&G.mv.length){G.mv.pop();sync()}sel=-1;promo=null;pvSv();draw();maybeAI()};
nw.onclick=()=>{if(busy)return;G.mv.length&&!stat()?ask('نخليو هاد اللعبة؟',newg,'لعبة جديدة'):newg()};
fl.onclick=()=>{flip=!flip;draw()};op.onclick=()=>{opt=!opt;draw()};r3.append(un,nw,fl,op);w.appendChild(r3);
if(G.mv.length>=4){const an=el('button','pvb','🎓 حلل هاد اللعبة مع الأستاذ');an.onclick=()=>{PV.cxs='rev';PV.cxv=G;re()};w.appendChild(an)}
if(opt){const o=el('div','pvcard'),r1=el('div','chr');r1.append(chip('🤖 ضد الكمبيوتر',ai,()=>chg('mode','ai')),chip('👥 جوج لاعبين',!ai,()=>chg('mode','two')));o.appendChild(r1);
if(ai){const r2=el('div','chr');r2.append(chip('🎯 المستوى ديالي',!G.lvl,()=>chg('lvl',0)),chip('ساهل 1000',G.lvl===1,()=>chg('lvl',1)),chip('متوسط 1500',G.lvl===2,()=>chg('lvl',2)),chip('صعيب 2100',G.lvl===3,()=>chg('lvl',3)),chip('⚪ البيضين',G.me===1,()=>chg('me',1)),chip('⚫ الكحلين',G.me===-1,()=>chg('me',-1)));o.appendChild(r2)}
const r4=el('div','chr');r4.appendChild(el('span','chl','اللوحة:'));[['vert','خضر'],['bois','خشب'],['bleu','زرق'],['or','ذهبي']].forEach(([k,l])=>r4.appendChild(chip(l,G.th===k,()=>{G.th=k;pvSv();draw()})));o.appendChild(r4);w.appendChild(o)}
if(ai)w.appendChild(el('div','chml','الكمبيوتر: Elo '+G.elo+' تقريبا'+(G.lvl?'':' (شوية فوق مستواك)')+(G.ouv?' · بديتيها من افتتاح: ما كتحسبش فـ Elo':G.und?' · رجعتي نقلة: ما كتحسبش فـ Elo':'')+' · '+sjTxt(sjTot('x'))))}
start()}
