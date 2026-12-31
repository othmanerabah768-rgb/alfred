// رصّ القطع à l’écran : page, pièce glissée au doigt, reprise, étape gagnée, étape perdue, sans fin.
const {chromium,assert,phone,A,wait,shot}=require('./outils.cjs');
(async()=>{const br=await chromium.launch(),p=await phone(br,{sess:false}),d=(f,x)=>p.evaluate(f,x);
await p.goto(A);await p.waitForSelector('.algb .pvb.g');await d(async()=>{await pvCreate('code-plateau-1',true);alEnter(document.getElementById('pv'))});await wait(300);
await d(()=>PV.go('zl'));await p.click('text=رصّ القطع');await wait(80);await shot(p,'zr-page');assert(await d(()=>zlG().j==='r'&&/المرحلة 1/.test(document.querySelector('.hyca').textContent)&&document.querySelectorAll('.alli .allg,.alli button').length>=12),'étapes et douze mondes');
await p.click('text=القوانين كاملين');assert(await p.locator('.plrg li').count()>=12,'règles écrites');await d(()=>alBack());
await d(()=>rsMonde(0));await wait(60);assert(await d(()=>[...document.querySelectorAll('.hyn')].filter(b=>!b.disabled).length===3),'trois étapes ouvertes');await d(()=>alBack());
await p.click('.yggo');await p.waitForSelector('.plrs');
/* glisse la pièce i jusqu’à la case x, y du tapis */
const glisse=async(i,x,y,fin=true)=>{const q=await d(([i,x,y])=>{const w=document.querySelector('.plrs'),r=w.querySelector('.rscv').getBoundingClientRect(),n=w._g.n,F=RB_F[w._S.m[i].f];return{a:r.left+r.width*(i+.5)/3,b:r.top+w._g.bac+n*1.4,c:r.left+(x+F.w/2)*n,d:r.top+(y+F.h+1.1)*n}},[i,x,y]);await p.mouse.move(q.a,q.b);await p.mouse.down();await p.mouse.move(q.c,q.d,{steps:5});if(fin)await p.mouse.up()};
const E=f=>d(f);
await glisse(0,0,0,false);await wait(60);await p.mouse.move(20,20);await p.mouse.up();
/* une situation connue */
const mets=(o)=>d(o=>{const w=document.querySelector('.plrs'),S=w._S;S.b.fill(0);S.e.fill(0);for(const y of o.r||[])for(let x=0;x<7;x++)S.b[y*8+x]=1+(x+y)%7;S.m=o.m.map(f=>({f,c:rbCoul(f),k:-1,j:0}));Object.assign(S,o.s||{});dispatchEvent(new Event('resize'))},o);
await mets({r:[7],m:[0,9,12],s:{co:0,sec:0,pts:0,np:0}});await glisse(0,7,6);assert(await E(()=>{const S=document.querySelector('.plrs')._S;return S.np===1&&!S.m[0]&&S.b[55]&&S.b[63]===0}),'pièce glissée au doigt, posée à la bonne case');
await glisse(1,3,3,false);await p.mouse.move(5,5);await p.mouse.up();assert(await E(()=>document.querySelector('.plrs')._S.np===1&&!!document.querySelector('.plrs')._S.m[1]),'lâchée ailleurs : elle revient');
await mets({r:[6,7],m:[2,9,12],s:{co:1,sec:0,but:{j:[4,0,0]},n:1,pr:[0,0,0]}});await glisse(0,7,6);assert(await E(()=>{const S=document.querySelector('.plrs')._S;return S.li>=2&&S.co===2&&S.b.every(k=>!k)}),'coin du bas atteint, deux rangées effacées');await wait(1300);
/* photo d’une vraie étape, une pièce en main */
await d(()=>document.querySelector('.plrs').remove());await d(()=>{rsJeu(rbPartie(96,5))});await wait(100);await shot(p,'zr-jeu');
for(const [x,y] of [[320,568],[360,640],[412,915],[390,844]]){await p.setViewportSize({width:x,height:y});await wait(120);await shot(p,'zr-'+x);const r=await d(()=>{const w=document.querySelector('.plrs'),b=w.querySelector('.rscv').getBoundingClientRect();return{ok:b.bottom<=innerHeight+1&&b.left>=0&&b.right<=innerWidth+1&&w.scrollHeight<=innerHeight+1,n:w._g.n}});assert(r.ok&&r.n>=30,x+'×'+y+' : tout est visible, case de '+r.n.toFixed(0)+' px')}
const m=await d(()=>rbRobot(document.querySelector('.plrs')._S));await glisse(...m,false);await wait(80);await shot(p,'zr-main');await p.mouse.up();assert(await E(()=>document.querySelector('.plrs')._S.np===1),'aperçu puis pose');
/* reprise */
const av=await d(()=>{const a=JSON.stringify(document.querySelector('.plrs')._S);document.querySelector('.plrs')._sort();return a});await d(()=>PV.go('zl'));await d(()=>[...document.querySelectorAll('.ygsu .pvb')].find(b=>/كمل/.test(b.textContent)).click());assert(await d(a=>JSON.stringify(document.querySelector('.plrs')._S)===a,av),'reprise telle quelle');
/* gagner une étape jouée en entier par le doigt */
await d(()=>{document.querySelector('.plrs').remove();rsNeuf(1)});for(let k=0;k<70;k++){const c=await d(()=>{const S=document.querySelector('.plrs')._S;return S.ph==='joue'?rbRobot(S):null});if(!c)break;await glisse(...c)}
await p.waitForSelector('.ygfin',{timeout:5000});const g=await d(()=>({ph:document.querySelector('.plrs')._S.ph,et:rsG().et[1],np:document.querySelector('.plrs')._S.np,l:localStorage.getItem('alf-zr')}));assert(g.ph==='gagne'&&g.et>=1&&!g.l,'étape 1 jouée au doigt et gagnée, '+g.np+' pièces, '+g.et+' étoiles');await shot(p,'zr-fin');
await p.click('.ygfin .pvb >> nth=0');await wait(100);assert(await d(()=>document.querySelector('.plrs')._S.n===2),'étape suivante');
/* perdre */
await d(()=>{const S=document.querySelector('.plrs')._S;S.b.forEach((_,i)=>{S.b[i]=(i+(i>>3))%2;S.e[i]=0});S.but={j:[5,0,0]};S.m=[{f:0,c:1,k:-1,j:0},{f:12,c:1,k:-1,j:0},null];S.m[0].f=10;S.b[0]=S.b[1]=S.b[2]=S.b[8]=S.b[9]=S.b[10]=0;dispatchEvent(new Event('resize'))});await glisse(0,0,0);await p.waitForSelector('.ygfin');assert(await d(()=>document.querySelector('.plrs')._S.ph==='perdu'&&!rsG().et[2]&&/عاود المرحلة/.test(document.querySelector('.ygfin').textContent)),'plus de place : étape à refaire');
/* nouveautés : annoncées, puis jouées au doigt dans chaque monde et contre chaque grand adversaire */
await d(()=>document.querySelector('.plrs').remove());await d(()=>rsNeuf(26));await wait(60);assert(await d(()=>/الجديد: الحفاري/.test(document.getElementById('pv').textContent)),'nouveauté annoncée');await p.click('text=يلاه');await d(()=>document.querySelector('.plrs').remove());
{const mal=[];for(let k=0;k<12;k++)for(const n of[k*25+2,k*25+25]){await d(n=>{rsJeu(rbPartie(n,7));document.querySelectorAll('#pv .pvs').forEach(x=>{if(!x.classList.contains('plrs')&&x.querySelector('.yggo'))x.remove()})},n);for(let c=0;c<4;c++){const m=await d(()=>{const S=document.querySelector('.plrs')._S;return S.ph==='joue'?rbRobot(S):null});if(!m)break;const a=await d(()=>document.querySelector('.plrs')._S.np);await glisse(...m);if(await d(()=>document.querySelector('.plrs')._S.np)!==a+1)mal.push(n)}await shot(p,'zr-nv'+n);await d(()=>document.querySelector('.plrs').remove())}assert(!mal.length,'chaque monde se joue au doigt '+mal);await d(()=>rsNeuf(2))}
/* sans fin */
await d(()=>{document.querySelector('.plrs')._sort();rsG().m='c';PV.go('zl')});await p.click('.yggo');await wait(80);assert(await d(()=>document.querySelector('.plrs')._S.b.every(k=>!k)),'sans fin : tapis vide');for(let k=0;k<14;k++){const c=await d(()=>rbRobot(document.querySelector('.plrs')._S));await glisse(...c)}await wait(1300);await shot(p,'zr-sansfin');
await p.click('.plrs .plh [aria-label="الاختيارات"]');await p.click('text=عاود من اللول');await wait(60);await p.click('.ald .pvb >> nth=0');await p.waitForSelector('.ygfin');assert(await d(()=>rsG().top.length===1&&rsG().top[0].p>0&&!sjTri('zl').length),'résultat gardé, rien dans le registre des duels');
await d(()=>{document.querySelector('.plrs')._sort();PV.go('zl')});await wait(80);await shot(p,'zr-page2');await p.click('text=القطع كيطيحو');await wait(60);assert(await d(()=>/قوة الخصم/.test(document.getElementById('pv').textContent)),'retour au jeu des pièces qui tombent');
assert(!p.errs.length,'aucune erreur de page '+p.errs.join());await br.close()})().catch(e=>{console.log('ERR',e);process.exit(1)});
