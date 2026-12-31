/* الحلوى : les règles et les étapes, sans écran (js/99-halwa.js le montre). Un jeu d’alignement (échanger deux douceurs voisines, en aligner trois) avec un nom, des dessins, des mondes et des étapes d’ici ; rien n’est repris d’un jeu du commerce.
   HW_N étapes fabriquées à partir de leur numéro (hwNiv), les mêmes sur tous les téléphones ; ce qui tombe d’en haut est tiré au sort à chaque partie.
   Après tout changement d’ici : node tools/halwa-etapes.cjs (un joueur automatique règle le nombre de coups et retire les étapes ratées ou trop proches), puis les essais.
   Terrain HW_L × HW_H, case = y*HW_L+x. Tout l’état est du JSON (localStorage alf-hl) :
   T trou, P douceur {k numéro, c couleur 0..5, s 0 simple | 1 flèche en rangée | 2 flèche en colonne | 3 pétard | 4 khatam | 9 verre de thé}, B caisse 1..3 ou 9 fourmis, Z sucre dur 1..2, M miel 1..2, K couleurs du terrain, bu ce qui reste à faire, cp coups restants. */
const HW_L=8,HW_H=9,HW_T=HW_L*HW_H,HW_N=500,HW_PM=25,HW_CAD=5;
/* mondes de 25 étapes : nom, buts à tour de rôle, obstacles possibles, couleurs au plus. Buts : c couleurs, p points, m miel, b caisses, t thé, f fourmis */
const HW_M=[['كوزينة الدار',['c','c','p'],'',5],['فران الحومة',['b','c','b'],'b',5],['دكان العسل',['m','m','cm'],'',5],['خزانة السكر',['c','m','p'],'z',5],['صينية أتاي',['t','t','mt'],'',5],['سوق العطارين',['bc','m','t'],'bz',5],['جنان الليمون',['c','cm','bt'],'zb',6],['عش النمل',['f','c','fm'],'f',5],['زنقة الحلوى',['m','bc','p'],'bz',6],['رياض الورد',['cm','t','b'],'fz',5],
['قافلة التمر',['t','bm','c'],'bf',6],['دار العرس',['c','p','mt'],'zb',6],['شط الملاح',['m','f','ct'],'zf',5],['برج الساعة',['b','cm','t'],'bz',6],['غابة اللوز',['bf','c','m'],'fb',6],['قصر المرايا',['m','mt','bc'],'zb',6],['ليلة العيد',['c','bm','ft'],'bf',6],['مغارة السكر',['m','p','bt'],'zf',6],['جبل الثلج',['cm','b','t'],'zb',6],['خيمة السلطان',['bcm','mt','cf'],'bzf',6]];
/* écrit par tools/halwa-etapes.cjs : tirages refaits, et coups de chaque étape (deux chiffres) */
const HW_RE={5:2,9:23,11:1,12:10,15:20,17:6,18:97,20:1,21:6,23:1,24:33,25:2,28:1,31:1,35:1,36:1,39:1,41:2,42:1,44:3,46:1,47:1,48:2,51:2,52:2,57:2,58:3,59:2,61:1,63:2,68:5,69:5,75:3,79:1,80:1,82:1,83:3,84:3,87:1,88:1,89:1,92:1,93:1,95:5,96:38,98:1,99:22,102:21,103:4,104:7,105:110,107:54,108:23,109:4,110:14,111:13,113:14,114:68,116:2,117:29,118:5,119:3,120:5,121:8,122:10,123:15,125:10,127:7,128:9,130:2,131:1,132:1,134:10,136:8,137:14,138:5,139:1,140:3,142:1,143:14,144:2,146:2,149:13,152:1,153:4,154:4,156:15,158:1,159:2,163:6,165:18,166:3,167:2,169:4,170:1,171:5,174:9,175:3,176:6,177:1,178:11,179:25,182:4,185:2,187:1,188:8,189:1,190:2,191:18,192:5,193:1,194:6,197:8,199:5,200:4,201:4,202:1,203:9,204:2,205:1,206:1,207:4,209:1,210:2,211:2,212:3,213:1,214:3,215:4,216:2,217:2,219:12,221:16,222:3,223:1,224:10,225:2,227:2,228:1,229:2,230:1,231:3,236:11,237:2,238:2,239:7,242:3,243:1,244:1,245:10,246:1,247:4,248:68,249:3,250:2,251:60,252:3,253:2,254:68,255:7,256:1,257:44,260:17,261:6,262:1,263:12,264:2,266:55,267:1,268:2,269:136,270:1,272:63,273:6,274:5,275:37,276:1,277:5,278:5,280:1,281:2,282:4,284:2,286:6,287:11,288:6,289:2,290:4,291:2,293:4,294:6,295:45,296:1,297:2,298:24,301:2,303:3,305:18,306:2,308:29,309:11,311:1,312:1,313:4,314:9,315:10,318:3,320:1,323:13,324:1,328:11,331:13,332:2,333:6,334:4,335:3,338:1,339:1,340:1,341:4,343:3,345:2,347:3,349:9,350:1,351:19,352:2,353:1,354:25,355:1,358:3,359:2,360:25,362:1,363:3,365:2,366:14,367:2,368:4,369:2,370:1,371:1,372:11,373:3,375:1,376:2,377:6,379:1,380:9,381:2,382:12,383:11,384:2,387:2,388:7,390:3,391:3,392:1,393:4,395:11,396:1,398:1,399:1,400:3,401:2,403:4,404:4,405:1,406:14,407:6,408:8,409:7,410:5,412:4,413:11,415:6,416:3,418:13,419:14,420:1,421:20,422:3,423:3,426:1,427:5,428:1,429:2,430:7,431:1,436:6,437:6,439:2,440:2,442:1,443:5,445:27,446:4,448:24,449:1,450:1,452:3,453:12,454:31,455:2,456:13,457:2,458:1,459:9,460:13,461:1,462:6,468:4,469:4,470:1,472:2,473:1,474:1,475:4,476:5,478:4,479:3,482:7,483:2,484:1,485:33,486:5,487:2,488:9,489:3,490:5,491:4,493:3,494:33,495:5,496:2,497:8,498:5,499:2,500:18};
const HW_CO='1026331935392624323019403637372720372934402134392816332136252517221423252829234036213726204015201719163026231726344024302418323736293728302336203817232829253032372130281622242327282719291936261836372839372940302532333430313036282324323439382735383133173636202529213040223938383630252136313225283123172623383930353128312939353740352923293439243225383322312828362716182518242817193821171534263325353324322320292036332032301533161935313636323034362628202031333237202221183725401826222137322031321535262529352639332333362639322435251937232732213626353733292230403320403135392523393238312730333132333630342917332425293027373116322620342630341935283426242739372815334032183616273517193631333033243015352314253735202629152924352216292926223330303021222336242437263925221834403738272028312136343620321437292132403231292138291539332734183438282939222037351837353032203937344039283726223421273829383634143719172137353635252928273623343531162717323920373518372124332940392225233338302633242934401533272040391739';
const hwX=i=>i%HW_L,hwY=i=>(i-i%HW_L)/HW_L;
function hwHas(o){let t=o.g=(o.g+0x6D2B79F5)|0;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}
const hwR=(o,n)=>Math.floor(hwHas(o)*n);
/* ---- fabrique des étapes : un motif dit quelles cases il prend ; X = distance au bord, le même des deux côtés ---- */
const HW_MO={
bande:(R,u)=>{const h=2+R(2+Math.floor(u*2)),t=R(3);return(x,y)=>t===0?y>=HW_H-h:t===1?y>=HW_H-h-2&&y<HW_H-2:Math.abs(y-4)<=h>>1},
centre:R=>{const w=1+R(3),h=1+R(2),c=3+R(3);return(x,y,X)=>X>=4-w&&Math.abs(y-c)<=h},
damier:R=>{const r=R(2),a=R(4),b=7+R(2);return(x,y)=>(x+y)%2===r&&y>=a&&y<=b},
colonnes:R=>{const a=R(4),b=R(3)?-1:R(4),h=R(5);return(x,y,X)=>(X===a||X===b)&&y>=h},
anneau:R=>{const a=R(3),b=R(3);return(x,y,X)=>X>=a&&y>=b&&y<=8-b&&(X===a||y===b||y===8-b)},
vagues:R=>{const k=3+R(2),r=R(k),s=R(2);return(x,y,X)=>((s?X+y:y-X+8)%k)===r},
coins:R=>{const s=1+R(3),q=R(3);return(x,y,X)=>q!==1&&X+y<s||q!==2&&X+8-y<s},
semis:R=>{const p=3+R(4),g=Array.from({length:HW_T},()=>R(p)===0),t=R(3);return(x,y,X)=>g[t===0?y*HW_L+X:t===1?y*HW_L+x:y*HW_L+x<HW_T/2?y*HW_L+x:HW_T-1-y*HW_L-x]},
rangs:R=>{const k=2+R(2),r=R(k),d=R(3);return(x,y,X)=>y%k===r&&X>=d},
croix:R=>{const a=3+R(3),w=R(2);return(x,y,X)=>X===3||Math.abs(y-a)<=w},
losange:R=>{const r=2+R(3),c=3+R(3),p=R(2);return(x,y,X)=>{const d=(3-X)+Math.abs(y-c);return p?d===r||d===r-1:d<=r-1}},
pont:R=>{const a=1+R(3),y0=2+R(5);return(x,y,X)=>y===y0&&X>=a||y===y0-1&&X===a},
escalier:R=>{const s=R(2),e=R(3)-1,l=R(2);return(x,y)=>{const d=(s?x:7-x)-y+e;return d===0||l&&d===1}}};
const HW_MK=Object.keys(HW_MO);
function hwMotif(R,u,L){const f=HW_MO[L?L[R(L.length)]:HW_MK[R(HW_MK.length)]](R,u),o=[];for(let i=0;i<HW_T;i++){const x=hwX(i),y=hwY(i);if(f(x,y,Math.min(x,7-x)))o.push(i)}return o}
/* cases qui peuvent entrer dans un alignement de trois */
function hwUtile(T){const o=new Uint8Array(HW_T);for(let i=0;i<HW_T;i++)for(const d of[1,HW_L]){const x=hwX(i),y=hwY(i);if(d===1?x>HW_L-3:y>HW_H-3)continue;if(!T[i]&&!T[i+d]&&!T[i+2*d])o[i]=o[i+d]=o[i+2*d]=1}return o}
/* l’étape n : {n, mo monde, T, B, Z, M, K couleurs, bu buts, th verres de thé, co coups, dur étape difficile} */
function hwNiv(n,re){const mo=Math.floor((n-1)/HW_PM),k=(n-1)%HW_PM,u=k/(HW_PM-1),W=HW_M[mo],ty=W[1][k%W[1].length],dur=k%8===7||k===HW_PM-1;
for(let e=(re==null?HW_RE[n]||0:re)*500,fin=e+500;e<fin;e++){const o={g:Math.imul(n,7919)+Math.imul(e,104729)|0};for(let i=0;i<4;i++)hwHas(o);const R=m=>hwR(o,m),T=new Array(HW_T).fill(0),B=T.slice(),Z=T.slice(),M=T.slice();
/* le contour */
if(n>1){const q=1+R(2);for(let a=0;a<q;a++)hwMotif(R,u,['coins','semis','semis','colonnes','centre','pont','losange','damier','escalier','croix','anneau']).forEach(i=>T[i]=1)}
for(let a=0;a<4;a++){const V=hwUtile(T);for(let i=0;i<HW_T;i++)if(!V[i])T[i]=1}
let li=T.filter(v=>!v).length;if(li<46||n>1&&li>66)continue;if(Array.from({length:HW_L},(_,x)=>x).some(x=>{let c=0;for(let y=0;y<HW_H;y++)c+=!T[y*HW_L+x];return c<3}))continue;
const pose=(A,v,max)=>{const L=hwMotif(R,u).filter(i=>!T[i]&&!B[i]&&!Z[i]);if(L.length<4||L.length>max)return 0;L.forEach(i=>A[i]=v(i));return L.length};let ok=1;
if(/m/.test(ty)){const d=R(3)===0||mo>8&&R(2);ok=pose(M,()=>d?1+R(2):1,26)&&(R(2)?pose(M,()=>mo>5?2:1,12)||1:1)}
const ob=W[2],veut=(c,p)=>ty.includes(c)||ob.includes(c)&&R(100)<p,h=1+R(mo>8?3:mo>1||k>12?2:1);
if(ok&&veut('b',55))ok=pose(B,()=>h>1&&R(2)?h:Math.max(1,h-1),18);
if(ok&&veut('z',60))ok=pose(Z,()=>mo>10&&R(3)===0?2:1,14);
if(ok&&veut('f',55))ok=pose(B,()=>9,ty.includes('f')?9:5);
if(!ok)continue;li=0;for(let i=0;i<HW_T;i++)if(!T[i]&&!B[i])li++;if(li<34)continue;
/* couleurs du terrain et buts */
const nc=n<3?4:W[3]===6&&(k%3===0)?6:5,C=[0,1,2,3,4,5],K=[];while(K.length<nc)K.push(C.splice(R(C.length),1)[0]);
const bu={},v=ty.length>1?.7:1;if(ty.includes('c')){const q=nc>4&&R(2)?3:2;K.slice(0,q).forEach(c=>bu['c'+c]=n<3?45:Math.round((16+R(8)+u*7+mo*.3)*v*(q===3?.85:1.2)))}
if(ty.includes('p'))bu.p=(5+R(3)+Math.round(u*5+mo*.25))*1000;for(const c of 'mbf')if(ty.includes(c))bu[c]=1;const th=ty.includes('t')?(ty==='t'?2+R(2):2):0;if(th)bu.t=th;
return{n,mo,ty,T,B,Z,M,K,bu,th,dur,co:+HW_CO.substr(n*2-2,2)||30}}
return null}
/* ---- une partie : n = 0, défi de 40 coups sans but, pour le record ---- */
const HW_DEFI=40;
function hwPartie(n,g){const N=n?hwNiv(n):{n:0,mo:g%HW_M.length,T:new Array(HW_T).fill(0),B:new Array(HW_T).fill(0),Z:new Array(HW_T).fill(0),M:new Array(HW_T).fill(0),K:[0,1,2,3,4,5].filter(c=>c!==g%6),bu:{},th:0,co:HW_DEFI};
const S={n,mo:N.mo,g:g|0,id:1,T:N.T,P:new Array(HW_T).fill(0),B:N.B.slice(),Z:N.Z.slice(),M:N.M.slice(),K:N.K,bu:Object.assign({},N.bu),th:N.th,cp:N.co,co:N.co,dur:N.dur?1:0,jo:0,pts:0,fin:''};
for(let i=0;i<HW_T;i++)if(!S.T[i]&&!S.B[i])S.P[i]={k:S.id++,c:0,s:0};
for(let x=hwR(S,HW_L),a=0,b=0;a<Math.min(2,S.th)&&b<30;b++,x=(x+3)%HW_L){let i=x;while(i<HW_T&&S.T[i])i+=HW_L;if(i<HW_T-3*HW_L&&S.P[i]&&!S.Z[i]&&S.P[i].s!==9){S.P[i]={k:S.id++,c:-1,s:9};a++}}
S.th-=S.P.filter(p=>p&&p.s===9).length;hwTire(S);return S}
const hwSimple=p=>p&&p.s!==9&&p.s!==4;
/* couleurs au hasard, sans alignement tout fait et avec au moins un coup */
function hwTire(S){for(let e=0;e<300;e++){for(let i=0;i<HW_T;i++){const p=S.P[i];if(!p||p.s)continue;const x=hwX(i),y=hwY(i),q=(a,b)=>{const A=S.P[a],B=S.P[b];return hwSimple(A)&&hwSimple(B)&&A.c===B.c?A.c:-1},no=[x>1?q(i-1,i-2):-1,y>1?q(i-HW_L,i-2*HW_L):-1],C=S.K.filter(c=>!no.includes(c));p.c=C[hwR(S,C.length)]}if(!hwGroupes(S).length&&hwCoups(S,1).length)return true}
/* terrain trop bouché : un khatam débloque toujours */
const L=S.P.map((p,i)=>i).filter(i=>hwPeut(S,i)&&S.P[i].s!==9&&[1,-1,HW_L,-HW_L].some(d=>hwVois(i,i+d)&&hwPeut(S,i+d)&&S.P[i+d].s!==9));if(L.length)S.P[L[hwR(S,L.length)]]={k:S.id++,c:-1,s:4};return L.length>0}
const hwPeut=(S,i)=>i>=0&&i<HW_T&&!!S.P[i]&&!S.Z[i],hwVois=(a,b)=>b>=0&&b<HW_T&&(Math.abs(a-b)===HW_L||Math.abs(a-b)===1&&hwY(a)===hwY(b));
/* alignements : [{c, L cases, s ce que ça fabrique}] */
function hwGroupes(S){const C=S.P.map(p=>hwSimple(p)?p.c:-1),G=[],de={};const run=(L,v)=>{let g=null;for(const i of L)if(de[i]&&de[i]!==g){if(!g)g=de[i];else{const h=de[i];h.L.forEach(j=>{g.L.add(j);de[j]=g});g.h=Math.max(g.h,h.h);g.v=Math.max(g.v,h.v);G.splice(G.indexOf(h),1)}}if(!g){g={c:C[L[0]],L:new Set(),h:0,v:0};G.push(g)}L.forEach(i=>{if(g.L.has(i))g.x=i;g.L.add(i);de[i]=g});if(v)g.v=Math.max(g.v,L.length);else g.h=Math.max(g.h,L.length)};
for(let y=0;y<HW_H;y++)for(let x=0;x<HW_L;){let l=1;const i=y*HW_L+x;while(C[i]>=0&&x+l<HW_L&&C[i+l]===C[i])l++;if(l>2)run(Array.from({length:l},(_,a)=>i+a),0);x+=l}
for(let x=0;x<HW_L;x++)for(let y=0;y<HW_H;){let l=1;const i=y*HW_L+x;while(C[i]>=0&&y+l<HW_H&&C[i+l*HW_L]===C[i])l++;if(l>2)run(Array.from({length:l},(_,a)=>i+a*HW_L),1);y+=l}
return G.map(g=>({c:g.c,L:[...g.L],x:g.x,s:Math.max(g.h,g.v)>4?4:g.h&&g.v?3:g.h===4?2:g.v===4?1:0}))}
/* cases prises par une douceur spéciale */
const HW_LOS=[];for(let y=-2;y<3;y++)for(let x=-2;x<3;x++)if(Math.abs(x)+Math.abs(y)<3)HW_LOS.push([x,y]);
const hwRang=i=>Array.from({length:HW_L},(_,x)=>hwY(i)*HW_L+x),hwCol=i=>Array.from({length:HW_H},(_,y)=>y*HW_L+hwX(i)),hwZone=(i,D)=>D.map(([a,b])=>[hwX(i)+a,hwY(i)+b]).filter(([x,y])=>x>=0&&y>=0&&x<HW_L&&y<HW_H).map(([x,y])=>y*HW_L+x);
const hwDe=(S,c)=>S.P.map((p,i)=>i).filter(i=>hwSimple(S.P[i])&&S.P[i].c===c);
function hwEffet(S,i,s,fx){if(s===1){fx.push(['r',i]);return hwRang(i)}if(s===2){fx.push(['c',i]);return hwCol(i)}if(s===3){fx.push(['b',i,2]);return hwZone(i,HW_LOS)}
if(s===4){const n={};S.P.forEach(p=>{if(hwSimple(p))n[p.c]=(n[p.c]||0)+1});const C=Object.keys(n).sort((a,b)=>n[b]-n[a]);if(!C.length)return[];const L=hwDe(S,+C[0]);fx.push(['k',i,L]);return L}return[]}
/* une vague : X cases touchées, adj cases alignées (leurs voisines caisses et fourmis prennent un coup), neuf douceurs spéciales fabriquées */
function hwVague(S,X,adj,fx,neuf,cb){const r={k:'casse',x:[],b:[],z:[],m:[],fx,n:[],p:0},vu=new Set(),vb=new Set(),q=[...X];
const boite=i=>{if(vb.has(i)||!S.B[i])return;vb.add(i);if(S.B[i]===9){S.B[i]=0;S.tu=1;r.p+=80}else{S.B[i]--;r.p+=40}r.b.push([i,S.B[i]])};
while(q.length){const i=q.pop();if(vu.has(i)||S.T[i])continue;vu.add(i);if(S.B[i]){boite(i);continue}const p=S.P[i];if(!p||p.s===9)continue;if(S.Z[i]){S.Z[i]--;r.z.push([i,S.Z[i]]);r.p+=20;continue}
S.P[i]=0;r.x.push([i,p.k,p.c,p.s]);r.p+=20;if(p.c>=0&&S.bu['c'+p.c]>0)S.bu['c'+p.c]--;if(S.M[i]){S.M[i]--;r.m.push([i,S.M[i]]);r.p+=30}if(p.s)q.push(...hwEffet(S,i,p.s,fx))}
adj.forEach(i=>[1,-1,HW_L,-HW_L].forEach(d=>{if(hwVois(i,i+d))boite(i+d)}));
neuf.forEach(([i,c,s])=>{if(S.P[i])return;const p={k:S.id++,c:s===4?-1:c,s};S.P[i]=p;r.n.push([i,p.k,p.c,p.s]);r.p+=s*40});r.p=r.p*(1+Math.min(9,cb||0)*.5);S.pts+=r.p;r.cb=cb||0;return r}
/* alignements du moment -> une vague ; sw = cases de l’échange, où naît la douceur spéciale */
function hwAligne(S,sw,cb){const G=hwGroupes(S);if(!G.length)return null;const X=[],N=[];G.forEach(g=>{X.push(...g.L);if(g.s){const l=g.L.filter(i=>!S.Z[i]);if(l.length){const i=(sw||[]).find(i=>l.includes(i));N.push([i!=null?i:l.includes(g.x)?g.x:l[l.length>>1],g.c,g.s])}}});return hwVague(S,X,X,[],N,cb)}
/* ---- chute, une case par temps : pa = {numéro: [[temps, x, y]…]} ---- */
function hwHaut(S,i){for(i-=HW_L;i>=0;i-=HW_L){if(S.T[i])continue;return S.B[i]||S.Z[i]?-2:i}return -1}
function hwBas(S,i){for(i+=HW_L;i<HW_T;i+=HW_L)if(!S.T[i])return i;return -1}
const hwVide=(S,i)=>!S.T[i]&&!S.B[i]&&!S.P[i];
function hwTombe(S){const pa={},nv=[];let t=0;const note=(p,x,y,a,b)=>{const L=pa[p.k]||(pa[p.k]=[[t,x,y]]);if(L[L.length-1][0]!==t)L.push([t,x,y]);L.push([t+1,a,b])};
for(;t<200;t++){let n=0;for(let mou=0;mou<2&&!n;mou++)for(let i=HW_T-1;i>=0;i--){if(!hwVide(S,i))continue;const x=hwX(i),y=hwY(i),h=hwHaut(S,i);if(h===-1){let p;if(S.th>0&&hwX(i)===x&&S.P.filter(q=>q&&q.s===9).length<2&&hwR(S,6)===0){S.th--;p={k:S.id++,c:-1,s:9}}else p={k:S.id++,c:S.K[hwR(S,S.K.length)],s:0};S.P[i]=p;nv.push([p.k,p.c,p.s]);note(p,x,y-1,x,y);n++;continue}
if(h>=0&&S.P[h]){const p=S.P[h];S.P[h]=0;S.P[i]=p;note(p,x,hwY(h),x,y);n++;continue}
if(h===-2||mou){for(const d of(x+y+t)%2?[1,-1]:[-1,1]){const j=i-HW_L+d;if(!hwVois(i-HW_L,j)||y<1||!hwPeut(S,j))continue;const b=hwBas(S,j);if(b>=0&&hwVide(S,b))continue;const p=S.P[j];S.P[j]=0;S.P[i]=p;note(p,x+d,y-1,x,y);n++;break}}}
if(!n)break}return t?{k:'tombe',pa,nv,t}:null}
/* le thé arrivé en bas sort du terrain */
function hwThe(S){const x=[];S.P.forEach((p,i)=>{if(p&&p.s===9&&!S.Z[i]&&hwBas(S,i)<0){S.P[i]=0;x.push([i,p.k]);if(S.bu.t>0)S.bu.t--;S.pts+=500}});return x.length?{k:'the',x}:null}
function hwSuite(S,ev,cb){for(let k=0;k<80;k++){const f=hwTombe(S);if(f)ev.push(f);const t=hwThe(S);if(t){ev.push(t);continue}const a=hwAligne(S,null,cb++);if(!a)return cb;ev.push(a)}return cb}
/* ---- buts ---- */
function hwReste(S){return Object.keys(S.bu).map(k=>[k,k==='m'?S.M.filter(v=>v).length:k==='b'?S.B.filter(v=>v&&v<9).length:k==='f'?S.B.filter(v=>v===9).length:k==='p'?Math.max(0,S.bu.p-S.pts):S.bu[k]])}
const hwGagne=S=>S.n>0&&hwReste(S).every(x=>x[1]<=0);
/* échanges possibles ; un = s’arrêter au premier */
function hwCoups(S,un){const o=[];for(let i=0;i<HW_T;i++)for(const d of[1,HW_L]){const j=i+d;if(!hwVois(i,j)||!hwPeut(S,i)||!hwPeut(S,j))continue;const a=S.P[i],b=S.P[j];let ok=hwCombo(a,b);if(!ok&&a.c!==b.c){S.P[i]=b;S.P[j]=a;ok=hwLigne(S,i)||hwLigne(S,j);S.P[i]=a;S.P[j]=b}if(ok){o.push([i,j]);if(un)return o}}return o}
function hwLigne(S,i){const p=S.P[i];if(!hwSimple(p))return false;const m=(j,d)=>{let n=0;while(hwVois(j,j+d)&&hwSimple(S.P[j+d])&&S.P[j+d].c===p.c){n++;j+=d}return n};return m(i,1)+m(i,-1)>1||m(i,HW_L)+m(i,-HW_L)>1}
const hwCombo=(a,b)=>a.s!==9&&b.s!==9&&(a.s===4||b.s===4||a.s>0&&b.s>0);
/* deux spéciales échangées, ou un khatam avec n’importe quelle douceur ; c = la case d’arrivée */
function hwMele(S,a,b,ev){let p=S.P[a],q=S.P[b];if(p.s===4&&q.s!==4||p.s<q.s&&q.s!==4){const t=p;p=q;q=t}const fx=[],ote=(r,i,z)=>{r.x.push([i,z.k,z.c,z.s]);if(z.c>=0&&S.bu['c'+z.c]>0)S.bu['c'+z.c]--;if(S.M[i]){S.M[i]--;r.m.push([i,S.M[i]])}};/* q = khatam s’il y en a un, sinon la moins forte */
if(p.s===4&&q.s===4){S.P[a]=S.P[b]=0;fx.push(['t',b]);const r=hwVague(S,S.P.map((_,i)=>i),[],fx,[],1);ote(r,a,p);ote(r,b,q);ev.push(r);return}
if(q.s===4){const L=hwDe(S,p.c);const kq=S.P[a]===q?a:b;S.P[kq]=0;if(p.s){const ch=[];L.forEach(i=>{const r=S.P[i];if(!r.s&&!S.Z[i]){r.s=p.s===3?3:1+hwR(S,2);ch.push([i,r.k,r.c,r.s])}});ev.push({k:'change',n:ch,de:kq})}fx.push(['k',kq,L]);const r=hwVague(S,L,p.s?[]:L,fx,[],1);ote(r,kq,q);ev.push(r);return}
S.P[a]=S.P[b]=0;let X;if(p.s<3&&q.s<3){fx.push(['r',b],['c',b]);X=[...hwRang(b),...hwCol(b)]}else if(p.s===3&&q.s===3){fx.push(['b',b,3]);const D=[];for(let y=-2;y<3;y++)for(let x=-2;x<3;x++)D.push([x,y]);X=hwZone(b,[...D,[3,0],[-3,0],[0,3],[0,-3]])}
else{X=[];for(const e of[-1,0,1]){const x=hwX(b)+e,y=hwY(b)+e;if(y>=0&&y<HW_H){fx.push(['r',y*HW_L+hwX(b)]);X.push(...hwRang(y*HW_L))}if(x>=0&&x<HW_L){fx.push(['c',hwY(b)*HW_L+x]);X.push(...hwCol(x))}}}
const r=hwVague(S,X,[],fx,[],1);ote(r,a,p);ote(r,b,q);ev.push(r)}
/* un coup : rend la liste des images à montrer, ou null si l’échange ne donne rien. sec = s’arrêter à la première vague (pour juger un coup) ; libre = outil « اليد », échange sans condition */
function hwCoup(S,a,b,sec,libre){if(S.fin||S.cp<1||!hwVois(a,b)||!hwPeut(S,a)||!hwPeut(S,b))return null;const p=S.P[a],q=S.P[b],ev=[{k:'va',a,b,x:p.k,y:q.k}];S.P[a]=q;S.P[b]=p;S.tu=0;let cb=1;
if(hwCombo(p,q)){hwMele(S,a,b,ev)}else{const r=hwAligne(S,[b,a],0);if(r)ev.push(r);else if(!libre){S.P[a]=p;S.P[b]=q;return null}}
if(sec)return ev;if(!libre)S.cp--;S.jo++;hwSuite(S,ev,cb);return hwApres(S,ev,!libre)}
/* outil « الملقاط » : enlève une douceur, un sucre dur ou un coup de caisse */
function hwPince(S,i){if(S.fin||S.T[i]||!S.B[i]&&(!S.P[i]||S.P[i].s===9))return null;const ev=[];S.tu=0;ev.push(hwVague(S,[i],[],[],[],0));hwSuite(S,ev,1);return hwApres(S,ev,0)}
/* outil « الخلاط » et terrain sans coup : les douceurs simples changent de place */
function hwMelange(S,ev){const L=S.P.map((_,i)=>i).filter(i=>S.P[i]&&!S.Z[i]&&!S.P[i].s);let ok=0;for(let e=0;e<120&&!ok;e++){for(let a=L.length-1;a>0;a--){const b=hwR(S,a+1),t=S.P[L[a]];S.P[L[a]]=S.P[L[b]];S.P[L[b]]=t}ok=!hwGroupes(S).length&&hwCoups(S,1).length}if(!ok)hwTire(S);ev.push({k:'melange',P:S.P.map(p=>p?[p.k,p.c,p.s]:0)});return ev}
/* après un coup : fourmis, but atteint et fête, terrain bloqué, coups épuisés */
function hwApres(S,ev,tour){if(hwGagne(S)){hwFete(S,ev);S.fin='ok';return ev}
if(tour&&!S.tu){const L=[];S.B.forEach((v,i)=>{if(v===9)[1,-1,HW_L,-HW_L].forEach(d=>{const j=i+d;if(hwVois(i,j)&&hwPeut(S,j)&&S.P[j].s!==9&&S.P[j].s!==4)L.push([i,j])})});if(L.length){const [d,i]=L[hwR(S,L.length)],p=S.P[i];S.P[i]=0;S.B[i]=9;ev.push({k:'fourmi',i,de:d,x:p.k})}}
if(S.cp>0&&!hwCoups(S,1).length){hwMelange(S,ev);if(!hwCoups(S,1).length)S.fin='bloc'}if(S.cp<1)S.fin='non';return ev}
/* la fête : les coups qui restent deviennent des spéciales, et tout éclate */
function hwFete(S,ev){S.re=S.cp;const L=S.P.map((_,i)=>i).filter(i=>S.P[i]&&!S.P[i].s&&!S.Z[i]),n=Math.min(S.cp,14,L.length),ch=[];S.pts+=S.cp*200;for(let a=0;a<n;a++){const i=L.splice(hwR(S,L.length),1)[0],p=S.P[i];p.s=a%4===3?3:1+hwR(S,2);ch.push([i,p.k,p.c,p.s])}S.cp=0;if(ch.length)ev.push({k:'change',n:ch,fete:1});
for(let e=0;e<4;e++){const X=S.P.map((_,i)=>i).filter(i=>S.P[i]&&S.P[i].s>0&&S.P[i].s<9&&!S.Z[i]);if(!X.length)break;ev.push(hwVague(S,X,[],[],[],2));hwSuite(S,ev,2)}}
/* étoiles : sur les coups qui restaient quand le but a été atteint */
const hwSeuil=co=>[Math.max(1,Math.round(co*.1)),Math.max(3,Math.round(co*.25))],hwEt=S=>{const[a,b]=hwSeuil(S.co);return S.re>=b?3:S.re>=a?2:1};
/* ---- juger un coup : sert à « عاوني » et au joueur automatique ---- */
function hwVal(S,a,b){const c={...S,P:S.P.slice(),B:S.B.slice(),Z:S.Z.slice(),M:S.M.slice(),bu:{...S.bu}},w=S.bu,ch=c.P.map(p=>p&&{...p});c.P=ch;const ev=hwCoup(c,a,b,1);if(!ev)return -1;let v=0;const T=[];if(w.t)S.P.forEach((p,i)=>{if(p&&p.s===9)T.push(i)});
for(const r of ev)if(r.k==='casse'){r.x.forEach(([i,,co])=>{v+=1+hwY(i)*.06;if(co>=0&&w['c'+co]>0)v+=5;if(T.some(t=>hwX(t)===hwX(i)&&t<i))v+=8});v+=r.m.length*(w.m?8:0)+r.b.length*(w.b?7:2)+r.z.length*3;if(c.tu)v+=w.f?9:5;r.n.forEach(x=>v+=[0,9,9,12,24][x[3]])}return v}
function hwMieux(S,has){let m=-1,o=null;for(const [a,b] of hwCoups(S))for(const [x,y] of [[a,b],[b,a]]){const v=hwVal(S,x,y)+(has?has()*3:0);if(v>m){m=v;o=[x,y]}}return o}
