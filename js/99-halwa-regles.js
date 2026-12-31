/* الحلوى : les règles et les étapes, sans écran (js/99-halwa.js le montre). Un jeu d’alignement (échanger deux douceurs voisines, en aligner trois) avec un nom, des dessins, des mondes et des étapes d’ici ; rien n’est repris d’un jeu du commerce.
   HW_N étapes fabriquées à partir de leur numéro (hwNiv), les mêmes sur tous les téléphones ; ce qui tombe d’en haut est tiré au sort à chaque partie.
   Après tout changement d’ici : node tools/halwa-etapes.cjs (un joueur automatique règle le nombre de coups et retire les étapes ratées ou trop proches), puis les essais.
   Terrain HW_L × HW_H, case = y*HW_L+x. Tout l’état est du JSON (localStorage alf-hl) :
   T trou, P douceur {k numéro, c couleur 0..5, s 0 simple | 1 flèche en rangée | 2 flèche en colonne | 3 pétard | 4 khatam | 9 verre de thé}, B caisse 1..3, 9 fourmis, ou une nouveauté d’un monde (HW_NV), Z sucre dur 1..2, M miel 1..2, K couleurs du terrain, bu ce qui reste à faire, cp coups restants. */
const HW_L=8,HW_H=9,HW_T=HW_L*HW_H,HW_N=500,HW_PM=25,HW_CAD=5;
/* Nouveautés : une par monde, elles reviennent mélangées dans les mondes d’après.
   Cases B : 10..15 boîte d’une couleur (s’ouvre si l’on casse cette couleur à côté), 20 rocher (seulement une douceur spéciale), 21 citronnier (reste là, offre une flèche ou un pétard par coup), 22 chameau (avance d’une case par coup, donne une datte), 30 lanterne, 31 porte (toutes s’ouvrent quand la dernière lanterne est allumée), 40 le grand adversaire (2 × 2, S.bo).
   Douceurs P.x : 1 cadeau (cassé, devient une spéciale), 2 changeante (couleur suivante à chaque coup), 3 montre (+3 coups), 4 mèche (P.f coups avant l’explosion, qui coûte HW_MEC coups). S.ve = combien peuvent encore tomber.
   S.ta rangées qui avancent d’une case, S.inv tout tombe vers le haut (l’écran seul est retourné), S.no cases dans le noir, S.ne neige tous les 3 coups, S.oc / S.on commande du sultan. */
/* mondes de 25 étapes : nom, buts à tour de rôle, obstacles possibles, couleurs au plus, nouveauté, son nom, grand adversaire de la dernière étape, son attaque. Buts : c couleurs, p points, m miel, b caisses, t thé, f fourmis, d dattes, o lanternes, l noir, q commandes, g grand adversaire */
const HW_M=[['كوزينة الدار',['c','c','p'],'',5,'','الحلويات الخاصين','بوعجينة','b'],['فران الحومة',['b','c','b'],'b',5,'','الصنادق','مول الفران','B'],['دكان العسل',['m','m','cm'],'',5,'','العسل','الدبور الكبير','s'],['خزانة السكر',['c','m','p'],'z',5,'','السكر القاصح','قالب السكر','z'],['صينية أتاي',['t','t','mt'],'',5,'','كيسان أتاي','البراد الغضبان','m'],
['سوق العطارين',['b','cb','m','b'],'z',5,'E','صنادق الألوان','مول العطرية','e'],['جنان الليمون',['c','cm','b'],'zb',6,'A','شجرة الليمون','الحامضة','k'],['عش النمل',['f','c','fm'],'f',5,'','النمل','ملكة النمل','f'],['زنقة الحلوى',['m','bc','p'],'bz',6,'G','القفة','بوكرش','v'],['رياض الورد',['cm','c','b'],'fz',5,'C','الحلوى الحرباوية','تاتة','k'],
['قافلة التمر',['d','dm','dc'],'b',6,'D','الجمل','الجمل المقلق','s'],['دار العرس',['c','p','m'],'zb',6,'X','الفتيلة','الطبال','x'],['شط الملاح',['m','cb','ct'],'z',5,'V','الموجة','الأخطبوط','t'],['برج الساعة',['b','cm','t'],'bz',6,'H','المنانة','عقرب الساعة','h'],['غابة اللوز',['b','c','m'],'b',6,'R','الحجر','الغول ديال اللوز','r'],
['قصر المرايا',['m','c','bc'],'zb',6,'I','الدنيا المقلوبة','خيال المراية','z'],['ليلة العيد',['o','om','oc'],'b',6,'L','الفنارات','حارس الباب','B'],['مغارة السكر',['l','lm','lc'],'z',6,'N','الظلمة','الخفاش','n'],['جبل الثلج',['cm','b','t'],'b',6,'J','الثلج','رجل الثلج','z'],['خيمة السلطان',['q','qm','qb'],'bz',6,'Q','طلبات السلطان','الوزير','*']];
/* nouveautés qui peuvent revenir après leur monde (numéro de monde, à partir de 0) */
const HW_RV={E:5,A:6,G:8,C:9,D:10,X:11,V:12,H:13,R:14,L:16,N:17,J:18};
const hwGr=n=>n>0&&(n-1)%HW_PM===HW_PM-1,hwCais=v=>v>0&&v<9||v>9&&v<16;
/* écrit par tools/halwa-etapes.cjs : tirages refaits, et coups de chaque étape (deux chiffres) */
const HW_RE={5:2,9:23,11:1,12:10,15:20,17:6,18:97,20:1,21:6,23:1,24:33,25:2,28:1,31:1,35:1,36:1,39:1,41:2,42:1,44:3,46:1,47:1,48:2,50:1,51:2,52:2,57:2,58:3,59:2,61:1,63:2,68:5,69:5,75:3,79:1,80:1,82:1,83:3,84:3,87:1,88:1,89:1,91:1,92:1,93:1,95:5,96:38,97:3,98:1,99:22,100:1,101:82,102:21,103:4,104:7,105:110,107:54,108:23,109:4,110:14,111:13,113:14,114:68,116:2,117:29,118:5,119:3,120:5,121:8,122:10,123:15,125:10,127:7,128:11,129:4,130:5,131:6,132:1,134:10,135:6,136:10,137:18,138:8,139:13,140:5,142:6,143:18,144:8,146:8,147:4,149:16,152:1,153:6,154:4,155:1,156:15,158:1,159:2,162:1,163:6,164:2,165:18,166:3,167:2,168:3,169:4,170:1,171:7,174:9,175:3,176:6,177:1,178:11,179:25,182:4,185:2,187:1,188:8,189:1,190:2,191:18,192:5,193:1,194:6,197:8,199:5,200:12,201:4,202:1,203:9,204:2,205:1,206:1,207:4,208:1,209:1,210:2,211:5,212:3,213:6,214:4,215:6,216:3,217:2,219:12,221:16,222:3,223:1,224:10,225:7,227:2,228:1,229:2,230:1,231:3,233:3,235:2,236:11,237:2,238:4,239:7,240:1,242:4,243:2,244:1,245:10,246:1,247:4,248:68,249:3,250:2,251:60,252:6,253:4,254:69,255:9,256:3,257:47,258:1,260:18,261:7,262:1,263:12,264:10,266:60,267:1,268:3,269:136,270:1,272:64,273:6,274:5,275:41,276:1,277:5,278:5,279:1,280:1,281:2,282:10,284:2,285:3,286:6,287:12,288:8,289:2,290:4,291:3,293:5,294:12,295:45,296:1,297:2,298:24,300:8,301:2,302:1,303:3,304:2,305:18,306:4,308:30,309:19,310:4,311:1,312:4,313:4,314:9,315:10,316:1,318:4,320:5,323:15,324:1,325:4,328:16,329:3,331:13,332:2,333:7,334:4,335:7,337:1,338:5,339:3,340:5,341:4,343:4,344:1,345:3,346:4,347:5,349:9,350:29,351:50,352:2,353:7,354:27,355:1,356:4,358:3,359:9,360:36,362:8,363:99,364:2,365:5,366:15,367:4,368:16,369:94,370:1,371:14,372:53,373:3,375:57,376:2,377:8,379:2,380:10,381:2,382:12,383:12,384:2,386:1,387:2,388:8,389:1,390:3,391:3,392:1,393:4,395:11,396:1,397:3,398:1,399:2,400:4,401:4,403:4,404:5,405:13,406:15,407:11,408:17,409:8,410:10,411:6,412:8,413:11,415:6,416:3,417:9,418:14,419:17,420:1,421:21,422:12,423:7,424:1,425:10,426:4,427:8,428:3,429:2,430:7,431:2,432:3,434:1,435:6,436:8,437:9,438:4,439:3,440:5,442:5,443:6,444:3,445:27,446:6,447:1,448:24,449:5,450:3,452:4,453:24,454:39,455:2,456:38,457:22,458:8,459:49,460:13,461:3,462:15,463:5,465:1,466:6,468:8,469:8,470:12,471:3,472:4,473:2,474:6,475:12,476:8,477:2,478:6,479:5,480:2,481:1,482:9,483:4,484:1,485:33,486:5,487:8,488:9,489:5,490:8,491:5,492:1,493:3,494:39,495:6,496:3,497:13,498:6,499:5,500:75};
const HW_CO='1026331935392624323019403637372720372934402134391616332136252517221423252829234036213726204015201724163426231726344024302518323636293728302336193817232829253032372130281623242327284019291936262636372931372940302532333430313036282324323439382735383117321634293830213137291928174018313529353539383929212122243534372020152430393225182919273121242320202822312828362716182518242717193821171534263325353123174015161528252026302619163325152822252425401826351921233217142020161917182816252524391737181419271935191732242617143727291722252718171738262839254039342018373115332325272638313132332840392321272921352930313314152140271815201823222240292220172518142327222818153418161921152239171632232216173121212038363030192217202138343326181727142119282640303425352414261830231817402931293621311924213616322423223424213116162026261823381729372230222126283019141733222830173714372419272935223116172721181927262038282720323835173519363432362231292327323221352131283933251731293622212325281837142338303029332028374037';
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
function hwNiv(n,re){const mo=Math.floor((n-1)/HW_PM),k=(n-1)%HW_PM,u=k/(HW_PM-1),W=HW_M[mo],gr=hwGr(n),ty=gr?'g':W[1][k%W[1].length],dur=k%8===7||gr;
for(let e=(re==null?HW_RE[n]||0:re)*500,fin=e+500;e<fin;e++){const o={g:Math.imul(n,7919)+Math.imul(e,104729)|0};for(let i=0;i<4;i++)hwHas(o);const R=m=>hwR(o,m),T=new Array(HW_T).fill(0),B=T.slice(),Z=T.slice(),M=T.slice();
/* le contour */
if(n>1){const q=gr?1:1+R(2);for(let a=0;a<q;a++)hwMotif(R,u,['coins','semis','semis','colonnes','centre','pont','losange','damier','escalier','croix','anneau']).forEach(i=>T[i]=1)}
for(let a=0;a<4;a++){const V=hwUtile(T);for(let i=0;i<HW_T;i++)if(!V[i])T[i]=1}
let li=T.filter(v=>!v).length;if(li<(gr?56:46)||n>1&&li>66)continue;if(Array.from({length:HW_L},(_,x)=>x).some(x=>{let c=0;for(let y=0;y<HW_H;y++)c+=!T[y*HW_L+x];return c<3}))continue;
const pose=(A,v,max)=>{const L=hwMotif(R,u).filter(i=>!T[i]&&!B[i]&&!Z[i]);if(L.length<4||L.length>max)return 0;L.forEach(i=>A[i]=v(i));return L.length};let ok=1;
if(/m/.test(ty)){const d=R(3)===0||mo>8&&R(2);ok=pose(M,()=>d?1+R(2):1,26)&&(R(2)?pose(M,()=>mo>5?2:1,12)||1:1)}
const ob=W[2],veut=(c,p)=>ty.includes(c)||ob.includes(c)&&R(100)<p,h=1+R(mo>8?3:mo>1||k>12?2:1);
if(gr)ok=1;else{if(ok&&ty.includes('b')&&W[4]==='E')ok=pose(B,()=>10,12);else if(ok&&veut('b',55))ok=pose(B,()=>h>1&&R(2)?h:Math.max(1,h-1),18);
if(ok&&veut('z',60))ok=pose(Z,()=>mo>10&&R(3)===0?2:1,14);
if(ok&&veut('f',55))ok=pose(B,()=>9,ty.includes('f')?9:5)}
if(!ok)continue;li=0;for(let i=0;i<HW_T;i++)if(!T[i]&&!B[i])li++;if(li<34)continue;
/* couleurs du terrain et buts */
const nc=n<3?4:W[3]===6&&(k%3===0)?6:5,C=[0,1,2,3,4,5],K=[];while(K.length<nc)K.push(C.splice(R(C.length),1)[0]);
const bu={},v=ty.length>1?.7:1;if(ty.includes('c')){const q=nc>4&&R(2)?3:2;K.slice(0,q).forEach(c=>bu['c'+c]=n<3?45:Math.round((16+R(8)+u*7+mo*.3)*v*(q===3?.85:1.2)))}
if(ty.includes('p'))bu.p=(5+R(3)+Math.round(u*5+mo*.25))*1000;for(const c of 'mbfol')if(ty.includes(c))bu[c]=1;const th=ty.includes('t')?(ty==='t'?2+R(2):2):0;if(th)bu.t=th;
/* nouveautés : celle du monde, et une ancienne une étape sur deux à partir du neuvième */
const N={n,mo,ty,T,B,Z,M,K,bu,th,dur,rg:''},rg=N.rg=gr?(W[4]==='I'?'I':''):W[4]+(mo>7&&k%2?(L=>L[R(L.length)]||'')(Object.keys(HW_RV).filter(c=>HW_RV[c]<mo&&!(W[4]==='N'&&c==='L'||W[4]==='L'&&c==='N')&&!(c==='D'&&/[to]/.test(ty)))):'');
const libre=f=>T.map((_,i)=>i).filter(i=>!T[i]&&!B[i]&&!Z[i]&&(!f||f(i))),prend=(m,f)=>{const L=libre(f),o=[];while(o.length<m&&L.length)o.push(L.splice(R(L.length),1)[0]);return o},mil=i=>hwY(i)>1&&hwY(i)<HW_H-1,ve=[0,0,0,0,0],px={},met=(x,m,tb,f)=>{px[x]=[m,f];ve[x]=tb},motif=(m,x)=>{const L=hwMotif(R,u).filter(i=>!T[i]&&!B[i]&&!Z[i]);return L.length>=m&&L.length<=x?L:null};let L;
if(gr){const y=1+R(3),x=2+R(3),i=y*HW_L+x,C=[i,i+1,i+HW_L,i+HW_L+1];if(C.some(j=>T[j]))continue;C.forEach(j=>{B[j]=40;Z[j]=0});const pv=Math.round(26+mo*.8);N.bo={i,pv,mx:pv,a:W[7],t:3};bu.g=1}
if(rg.includes('E')){for(let i=0;i<HW_T;i++)if(B[i]===10)B[i]=10+K[R(nc)];if(!B.some(v=>v>9))prend(4+R(3),mil).forEach(i=>B[i]=10+K[R(nc)])}
if(rg.includes('V')){L=[];for(let y=1;y<HW_H;y++)if(!T.slice(y*HW_L,y*HW_L+HW_L).some(v=>v))L.push(y);if(!L.length)continue;N.ta=[];for(let q=1+R(2);q&&L.length;q--){const y=L.splice(R(L.length),1)[0];N.ta.push([y,R(2)?1:-1]);for(let x=0;x<HW_L;x++)B[y*HW_L+x]=Z[y*HW_L+x]=0}if(ty.includes('b')&&!B.some(hwCais)||ty.includes('f')&&!B.includes(9))continue}
const taa=i=>!(N.ta||[]).some(t=>t[0]===hwY(i));
if(rg.includes('A'))prend(1+R(2),i=>mil(i)&&taa(i)).forEach(i=>B[i]=21);
if(rg.includes('D')){N.cm=[];prend(rg[0]==='D'&&u>.4?2:1,i=>mil(i)&&taa(i)&&[1,-1].some(d=>hwVois(i,i+d)&&!T[i+d]&&!B[i+d])).forEach(i=>{B[i]=22;N.cm.push([i,R(2)?1:-1])});if(!N.cm.length)continue;bu.d=rg[0]==='D'?Math.round((9+R(4)+u*5)*(ty==='d'?1.2:.8)):4+R(3)}
if(rg.includes('R')){L=motif(4,rg[0]==='R'?10:6)||prend(4+R(3),mil);L.filter(taa).forEach(i=>B[i]=20)}
if(rg.includes('L')){const f=prend(rg[0]==='L'?3+R(3):3,i=>mil(i)&&taa(i));f.forEach(i=>B[i]=30);L=motif(5,rg[0]==='L'?14:8);if(!L)continue;L.filter(taa).forEach(i=>B[i]=31)}
if(rg.includes('N')){L=new Set([...hwMotif(R,u),...hwMotif(R,u),...(rg[0]==='N'?hwMotif(R,u):[])]);N.no=T.map((v,i)=>!v&&L.has(i)?1:0);const c=N.no.filter(v=>v).length;if(c<14||c>(rg[0]==='N'?44:26))continue}
if(rg.includes('G'))met(1,3+R(3),4);if(rg.includes('C'))met(2,rg[0]==='C'?5+R(4):4,4);if(rg.includes('H'))met(3,2,2+R(2));if(rg.includes('X'))met(4,rg[0]==='X'?2+R(2)+(u>.6?1:0):2,rg[0]==='X'?3:1,()=>15+R(8));
if(rg.includes('J'))N.ne=1;if(rg.includes('I'))N.inv=1;if(rg.includes('Q')&&!gr)bu.q=ty==='q'?4+R(2)+Math.round(u):3;
if(rg||gr){if(libre().length<(rg.includes('L')?32:34))continue;const V=hwUtile(T.map((v,i)=>v||B[i]>30?1:0));if(V.reduce((a,b)=>a+b)<30)continue;N.px=px;if(Object.keys(px).length)N.ve=ve}
return Object.assign(N,{co:+HW_CO.substr(n*2-2,2)||30})}
return null}
/* ---- une partie : n = 0, défi de 40 coups sans but, pour le record ---- */
const HW_DEFI=40;
function hwPartie(n,g){const N=n?hwNiv(n):{n:0,mo:g%HW_M.length,T:new Array(HW_T).fill(0),B:new Array(HW_T).fill(0),Z:new Array(HW_T).fill(0),M:new Array(HW_T).fill(0),K:[0,1,2,3,4,5].filter(c=>c!==g%6),bu:{},th:0,co:HW_DEFI};
const S={n,mo:N.mo,g:g|0,id:1,T:N.T,P:new Array(HW_T).fill(0),B:N.B.slice(),Z:N.Z.slice(),M:N.M.slice(),K:N.K,bu:Object.assign({},N.bu),th:N.th,cp:N.co,co:N.co,dur:N.dur?1:0,jo:0,pts:0,fin:''};
for(let i=0;i<HW_T;i++)if(!S.T[i]&&!S.B[i])S.P[i]={k:S.id++,c:0,s:0};
for(let x=hwR(S,HW_L),a=0,b=0;a<Math.min(2,S.th)&&b<30;b++,x=(x+3)%HW_L){let i=x;while(i<HW_T&&S.T[i])i+=HW_L;if(i<HW_T-3*HW_L&&S.P[i]&&!S.Z[i]&&S.P[i].s!==9){S.P[i]={k:S.id++,c:-1,s:9};a++}}
S.th-=S.P.filter(p=>p&&p.s===9).length;hwTire(S);for(const c of['bo','ta','cm','no','ve','ne','inv'])if(N[c])S[c]=JSON.parse(JSON.stringify(N[c]));if(N.bu.q){S.oc=S.K[hwR(S,S.K.length)];S.on=HW_CMD}
for(const x in N.px||{}){const L=S.P.map((_,i)=>i).filter(i=>S.P[i]&&!S.P[i].s&&!S.P[i].x&&!S.Z[i]);for(let q=N.px[x][0];q&&L.length;q--){const p=S.P[L.splice(hwR(S,L.length),1)[0]];p.x=+x;if(p.x===4)p.f=15+hwR(S,8)}}return S}
const HW_CMD=7;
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
function hwVague(S,X,adj,fx,neuf,cb){const r={k:'casse',x:[],b:[],z:[],m:[],fx,n:[],p:0},vu=new Set(),vb=new Set(),q=[...X],co=adj.map(i=>S.P[i]?S.P[i].c:-1);neuf=[...neuf];
/* c = couleur cassée à côté ; indéfinie = coup direct d’une spéciale */
const boite=(i,c)=>{const v=S.B[i];if(v===40){if(S.bo&&S.bo.pv>0){S.bo.pv--;r.bo=(r.bo||0)+1;r.p+=30;if(!S.bo.pv){S.bu.g=0;S.B.forEach((w,j)=>{if(w===40){S.B[j]=0;r.b.push([j,0])}});r.p+=1000}}return}
if(vb.has(i)||!v||v===31||v===20&&c!==undefined||v>9&&v<16&&c!==undefined&&c!==v-10)return;vb.add(i);if(v===21){if(!S.fl){S.fl=1;r.ar=i}return}if(v===22){if(S.bu.d>0)S.bu.d--;(r.da=r.da||[]).push(i);r.p+=60;return}
if(v===30){S.B[i]=0;r.b.push([i,0]);r.p+=80;if(!S.B.includes(30)){S.B.forEach((w,j)=>{if(w===31){S.B[j]=0;r.b.push([j,0])}});r.po=1}return}
if(v>9){S.B[i]=0;r.p+=60}else if(v===9){S.B[i]=0;S.tu=1;r.p+=80}else{S.B[i]--;r.p+=40}r.b.push([i,S.B[i]])};
while(q.length){const i=q.pop();if(vu.has(i)||S.T[i])continue;vu.add(i);if(S.B[i]){boite(i);continue}const p=S.P[i];if(!p||p.s===9)continue;if(S.Z[i]){S.Z[i]--;r.z.push([i,S.Z[i]]);r.p+=20;continue}
S.P[i]=0;r.x.push([i,p.k,p.c,p.s]);r.p+=20;if(p.c>=0&&S.bu['c'+p.c]>0)S.bu['c'+p.c]--;if(p.c>=0&&p.c===S.oc&&S.bu.q>0)S.on--;if(S.M[i]){S.M[i]--;r.m.push([i,S.M[i]]);r.p+=30}if(p.x===1&&!neuf.some(z=>z[0]===i))neuf.push([i,p.c,1+hwR(S,3)]);if(p.x===3){S.cp+=3;r.cp=(r.cp||0)+3}if(S.no)for(const d of[0,1,-1,HW_L,-HW_L])if((!d||hwVois(i,i+d))&&S.no[i+d]){S.no[i+d]=0;(r.no=r.no||[]).push(i+d)}if(p.s)q.push(...hwEffet(S,i,p.s,fx))}
adj.forEach((i,a)=>[1,-1,HW_L,-HW_L].forEach(d=>{if(hwVois(i,i+d))boite(i+d,co[a])}));if(S.on<=0&&S.bu.q>0){S.bu.q--;S.on=HW_CMD;const C=S.K.filter(c=>c!==S.oc);S.oc=C[hwR(S,C.length)];r.q=1;r.p+=400}
if(r.ar!=null){const L=S.P.map((_,i)=>i).filter(i=>S.P[i]&&!S.P[i].s&&!S.P[i].x&&!S.Z[i]&&!S.B[i]);if(L.length){const i=L[hwR(S,L.length)],p=S.P[i];p.s=1+hwR(S,3);r.ch=[[i,p.k,p.c,p.s]]}}
neuf.forEach(([i,c,s])=>{if(S.P[i])return;const p={k:S.id++,c:s===4?-1:c,s};S.P[i]=p;r.n.push([i,p.k,p.c,p.s]);r.p+=s*40});r.p=r.p*(1+Math.min(9,cb||0)*.5);S.pts+=r.p;r.cb=cb||0;return r}
/* alignements du moment -> une vague ; sw = cases de l’échange, où naît la douceur spéciale */
function hwAligne(S,sw,cb){const G=hwGroupes(S);if(!G.length)return null;const X=[],N=[];G.forEach(g=>{X.push(...g.L);if(g.s){const l=g.L.filter(i=>!S.Z[i]);if(l.length){const i=(sw||[]).find(i=>l.includes(i));N.push([i!=null?i:l.includes(g.x)?g.x:l[l.length>>1],g.c,g.s])}}});return hwVague(S,X,X,[],N,cb)}
/* ---- chute, une case par temps : pa = {numéro: [[temps, x, y]…]} ---- */
function hwHaut(S,i){for(i-=HW_L;i>=0;i-=HW_L){if(S.T[i])continue;return S.B[i]||S.Z[i]?-2:i}return -1}
function hwBas(S,i){for(i+=HW_L;i<HW_T;i+=HW_L)if(!S.T[i])return i;return -1}
const hwVide=(S,i)=>!S.T[i]&&!S.B[i]&&!S.P[i];
function hwTombe(S){const pa={},nv=[];let t=0;const note=(p,x,y,a,b)=>{const L=pa[p.k]||(pa[p.k]=[[t,x,y]]);if(L[L.length-1][0]!==t)L.push([t,x,y]);L.push([t+1,a,b])};
for(;t<200;t++){let n=0;for(let mou=0;mou<2&&!n;mou++)for(let i=HW_T-1;i>=0;i--){if(!hwVide(S,i))continue;const x=hwX(i),y=hwY(i),h=hwHaut(S,i);if(h===-1){let p;if(S.th>0&&hwX(i)===x&&S.P.filter(q=>q&&q.s===9).length<2&&hwR(S,6)===0){S.th--;p={k:S.id++,c:-1,s:9}}else{p={k:S.id++,c:S.K[hwR(S,S.K.length)],s:0};if(S.ve&&S.ve.some(v=>v)&&hwR(S,9)===0){const L=[1,2,3,4].filter(x=>S.ve[x]);p.x=L[hwR(S,L.length)];S.ve[p.x]--;if(p.x===4)p.f=13+hwR(S,6)}}S.P[i]=p;nv.push([p.k,p.c,p.s,p.x,p.f]);note(p,x,y-1,x,y);n++;continue}
if(h>=0&&S.P[h]){const p=S.P[h];S.P[h]=0;S.P[i]=p;note(p,x,hwY(h),x,y);n++;continue}
if(h===-2||mou){for(const d of(x+y+t)%2?[1,-1]:[-1,1]){const j=i-HW_L+d;if(!hwVois(i-HW_L,j)||y<1||!hwPeut(S,j))continue;const b=hwBas(S,j);if(b>=0&&hwVide(S,b))continue;const p=S.P[j];S.P[j]=0;S.P[i]=p;note(p,x+d,y-1,x,y);n++;break}}}
if(!n)break}return t?{k:'tombe',pa,nv,t}:null}
/* le thé arrivé en bas sort du terrain */
function hwThe(S){const x=[];S.P.forEach((p,i)=>{if(p&&p.s===9&&!S.Z[i]&&hwBas(S,i)<0){S.P[i]=0;x.push([i,p.k]);if(S.bu.t>0)S.bu.t--;S.pts+=500}});return x.length?{k:'the',x}:null}
function hwSuite(S,ev,cb){for(let k=0;k<80;k++){const f=hwTombe(S);if(f)ev.push(f);const t=hwThe(S);if(t){ev.push(t);continue}const a=hwAligne(S,null,cb++);if(!a)return cb;ev.push(a)}return cb}
/* ---- buts ---- */
function hwReste(S){return Object.keys(S.bu).map(k=>[k,k==='m'?S.M.filter(v=>v).length:k==='b'?S.B.filter(hwCais).length:k==='f'?S.B.filter(v=>v===9).length:k==='o'?S.B.filter(v=>v===30).length:k==='l'?(S.no||[]).filter(v=>v).length:k==='g'?(S.bo?S.bo.pv:0):k==='p'?Math.max(0,S.bu.p-S.pts):S.bu[k]])}
const hwGagne=S=>S.n>0&&hwReste(S).every(x=>x[1]<=0);
/* échanges possibles ; un = s’arrêter au premier */
function hwCoups(S,un){const o=[];for(let i=0;i<HW_T;i++)for(const d of[1,HW_L]){const j=i+d;if(!hwVois(i,j)||!hwPeut(S,i)||!hwPeut(S,j))continue;const a=S.P[i],b=S.P[j];let ok=hwCombo(a,b);if(!ok&&a.c!==b.c){S.P[i]=b;S.P[j]=a;ok=hwLigne(S,i)||hwLigne(S,j);S.P[i]=a;S.P[j]=b}if(ok){o.push([i,j]);if(un)return o}}return o}
function hwLigne(S,i){const p=S.P[i];if(!hwSimple(p))return false;const m=(j,d)=>{let n=0;while(hwVois(j,j+d)&&hwSimple(S.P[j+d])&&S.P[j+d].c===p.c){n++;j+=d}return n};return m(i,1)+m(i,-1)>1||m(i,HW_L)+m(i,-HW_L)>1}
const hwCombo=(a,b)=>a.s!==9&&b.s!==9&&(a.s===4||b.s===4||a.s>0&&b.s>0);
/* deux spéciales échangées, ou un khatam avec n’importe quelle douceur ; c = la case d’arrivée */
function hwMele(S,a,b,ev){let p=S.P[a],q=S.P[b];if(p.s===4&&q.s!==4||p.s<q.s&&q.s!==4){const t=p;p=q;q=t}const fx=[],ote=(r,i,z)=>{r.x.push([i,z.k,z.c,z.s]);if(z.c>=0&&S.bu['c'+z.c]>0)S.bu['c'+z.c]--;if(z.c>=0&&z.c===S.oc&&S.bu.q>0&&S.on>1)S.on--;if(z.x===3)S.cp+=3;if(S.M[i]){S.M[i]--;r.m.push([i,S.M[i]])}};/* q = khatam s’il y en a un, sinon la moins forte */
if(p.s===4&&q.s===4){S.P[a]=S.P[b]=0;fx.push(['t',b]);const r=hwVague(S,S.P.map((_,i)=>i),[],fx,[],1);ote(r,a,p);ote(r,b,q);ev.push(r);return}
if(q.s===4){const L=hwDe(S,p.c);const kq=S.P[a]===q?a:b;S.P[kq]=0;if(p.s){const ch=[];L.forEach(i=>{const r=S.P[i];if(!r.s&&!S.Z[i]){r.s=p.s===3?3:1+hwR(S,2);ch.push([i,r.k,r.c,r.s])}});ev.push({k:'change',n:ch,de:kq})}fx.push(['k',kq,L]);const r=hwVague(S,L,p.s?[]:L,fx,[],1);ote(r,kq,q);ev.push(r);return}
S.P[a]=S.P[b]=0;let X;if(p.s<3&&q.s<3){fx.push(['r',b],['c',b]);X=[...hwRang(b),...hwCol(b)]}else if(p.s===3&&q.s===3){fx.push(['b',b,3]);const D=[];for(let y=-2;y<3;y++)for(let x=-2;x<3;x++)D.push([x,y]);X=hwZone(b,[...D,[3,0],[-3,0],[0,3],[0,-3]])}
else{X=[];for(const e of[-1,0,1]){const x=hwX(b)+e,y=hwY(b)+e;if(y>=0&&y<HW_H){fx.push(['r',y*HW_L+hwX(b)]);X.push(...hwRang(y*HW_L))}if(x>=0&&x<HW_L){fx.push(['c',hwY(b)*HW_L+x]);X.push(...hwCol(x))}}}
const r=hwVague(S,X,[],fx,[],1);ote(r,a,p);ote(r,b,q);ev.push(r)}
/* un coup : rend la liste des images à montrer, ou null si l’échange ne donne rien. sec = s’arrêter à la première vague (pour juger un coup) ; libre = outil « اليد », échange sans condition */
function hwCoup(S,a,b,sec,libre){if(S.fin||S.cp<1||!hwVois(a,b)||!hwPeut(S,a)||!hwPeut(S,b))return null;const p=S.P[a],q=S.P[b],ev=[{k:'va',a,b,x:p.k,y:q.k}];S.P[a]=q;S.P[b]=p;S.tu=S.fl=0;let cb=1;
if(hwCombo(p,q)){hwMele(S,a,b,ev)}else{const r=hwAligne(S,[b,a],0);if(r)ev.push(r);else if(!libre){S.P[a]=p;S.P[b]=q;return null}}
if(sec)return ev;if(!libre)S.cp--;S.jo++;hwSuite(S,ev,cb);return hwApres(S,ev,!libre)}
/* outil « الملقاط » : enlève une douceur, un sucre dur ou un coup de caisse */
function hwPince(S,i){if(S.fin||S.T[i]||S.B[i]===31||S.B[i]===21||!S.B[i]&&(!S.P[i]||S.P[i].s===9))return null;const ev=[];S.tu=S.fl=0;ev.push(hwVague(S,[i],[],[],[],0));hwSuite(S,ev,1);return hwApres(S,ev,0)}
/* outil « الخلاط » et terrain sans coup : les douceurs simples changent de place */
function hwMelange(S,ev){const L=S.P.map((_,i)=>i).filter(i=>S.P[i]&&!S.Z[i]&&!S.P[i].s);let ok=0;for(let e=0;e<120&&!ok;e++){for(let a=L.length-1;a>0;a--){const b=hwR(S,a+1),t=S.P[L[a]];S.P[L[a]]=S.P[L[b]];S.P[L[b]]=t}ok=!hwGroupes(S).length&&hwCoups(S,1).length}if(!ok)hwTire(S);ev.push({k:'melange',P:S.P.map(p=>p?[p.k,p.c,p.s]:0)});return ev}
/* après un coup : fourmis, but atteint et fête, terrain bloqué, coups épuisés */
function hwApres(S,ev,tour){if(hwGagne(S)){hwFete(S,ev);S.fin='ok';return ev}
if(tour&&(S.cm||S.ve||S.ta||S.ne||S.bo)){hwTour(S,ev);if(hwGagne(S)){hwFete(S,ev);S.fin='ok';return ev}}
if(tour&&!S.tu){const L=[];S.B.forEach((v,i)=>{if(v===9)[1,-1,HW_L,-HW_L].forEach(d=>{const j=i+d;if(hwVois(i,j)&&hwPeut(S,j)&&S.P[j].s!==9&&S.P[j].s!==4)L.push([i,j])})});if(L.length){const [d,i]=L[hwR(S,L.length)],p=S.P[i];S.P[i]=0;S.B[i]=9;ev.push({k:'fourmi',i,de:d,x:p.k})}}
if(S.cp>0&&!hwCoups(S,1).length){hwMelange(S,ev);if(!hwCoups(S,1).length)S.fin='bloc'}if(S.cp<1)S.fin='non';return ev}
/* ce que le terrain fait tout seul après un coup */
function hwTour(S,ev){const suite=()=>{if(hwGroupes(S).length)hwSuite(S,ev,1)},nu=i=>S.P[i]&&!S.P[i].s&&!S.Z[i]&&S.P[i].x!==4;
if(S.cm){const L=[];S.cm.forEach(m=>{for(let e=0;e<2;e++){const [i,d]=m,j=i+d;if(hwVois(i,j)&&hwPeut(S,j)){const p=S.P[j];S.P[j]=0;S.P[i]=p;S.B[i]=0;S.B[j]=22;m[0]=j;L.push([i,j,p.k]);break}m[1]=-d}});if(L.length){ev.push({k:'chameau',L});suite()}}
if(S.P.some(p=>p&&p.x===2)){const n=[];S.P.forEach((p,i)=>{if(p&&p.x===2&&!p.s){p.c=S.K[(S.K.indexOf(p.c)+1)%S.K.length];n.push([i,p.k,p.c,0])}});if(n.length){ev.push({k:'change',n,dx:1});suite()}}
if(S.ta){const L=hwGlisse(S,S.ta);if(L.length){ev.push({k:'tapis',L});suite()}}
if(S.ne&&S.jo%3===0){const L=S.P.map((_,i)=>i).filter(nu),n=[];for(let q=2;q&&L.length>20;q--){const i=L.splice(hwR(S,L.length),1)[0];S.Z[i]=1;n.push(i)}if(n.length)ev.push({k:'gele',n})}
if(S.bo&&S.bo.pv>0&&--S.bo.t<=0){S.bo.t=S.bo.pv*2<S.bo.mx?2:3;hwAttaque(S,ev,nu);suite()}
const n=[];S.P.forEach(p=>{if(p&&p.x===4){p.f--;n.push([p.k,p.f])}});if(n.length)ev.push({k:'meche',n});/* mèche finie : elle explose et mange des coups */const F=S.P.map((_,i)=>i).filter(i=>S.P[i]&&S.P[i].x===4&&S.P[i].f<=0);if(F.length){F.forEach(i=>S.P[i].x=0);S.cp=Math.max(0,S.cp-HW_MEC*F.length);ev.push({k:'temps',m:HW_MEC*F.length});ev.push(hwVague(S,F,[],F.map(i=>['b',i,1]),[],0));hwSuite(S,ev,1)}}
const HW_MEC=3;
/* rangées qui avancent d’une case ; une rangée encombrée ne bouge pas */
function hwGlisse(S,R){const L=[];R.forEach(([y,d])=>{const C=hwRang(y*HW_L);if(C.some(i=>!hwPeut(S,i)))return;const P=C.map(i=>S.P[i]);P.forEach((p,x)=>{const z=(x+d+HW_L)%HW_L;S.P[y*HW_L+z]=p;L.push([p.k,x,y,z,Math.abs(z-x)>1?1:0,d])})});return L}
/* l’attaque du grand adversaire ; tous les 3 coups, puis tous les 2 quand il a perdu la moitié de sa force */
function hwAttaque(S,ev,nu){let a=S.bo.a;if(a==='*')a='bzkxsne'[hwR(S,7)];const L=S.P.map((_,i)=>i).filter(nu),prend=m=>{const o=[];while(o.length<m&&L.length>24)o.push(L.splice(hwR(S,L.length),1)[0]);return o};
const bloc=(m,f)=>{const n=prend(m).map(i=>{const k=S.P[i].k;S.P[i]=0;S.B[i]=f();return[i,k,S.B[i]]});if(n.length)ev.push({k:'jette',n})};
if(a==='b')bloc(1,()=>1);else if(a==='B')bloc(1,()=>2);else if(a==='e')bloc(2,()=>10+S.K[hwR(S,S.K.length)]);else if(a==='r')bloc(1,()=>20);else if(a==='f')bloc(1,()=>9);
else if(a==='z'){const n=prend(2);n.forEach(i=>S.Z[i]=1);if(n.length)ev.push({k:'gele',n,g:1})}
else if(a==='m')hwMelange(S,ev);
else if(a==='k'||a==='v'){const n=[];(a==='v'?S.P.map((_,i)=>i).filter(i=>S.P[i]&&S.P[i].s&&S.P[i].s<4&&!S.Z[i]).slice(0,2):prend(7)).forEach(i=>{const p=S.P[i];if(a==='v')p.s=0;else p.c=S.K[hwR(S,S.K.length)];n.push([i,p.k,p.c,p.s])});if(n.length)ev.push({k:'change',n,g:1})}
else if(a==='x'){const n=prend(1).map(i=>{const p=S.P[i];p.x=4;p.f=8;return[p.k,8]});if(n.length)ev.push({k:'meche',n,g:1})}
else if(a==='t'){const l=hwGlisse(S,[2,4,6,8].map((y,i)=>[y,i%2?1:-1]));if(l.length)ev.push({k:'tapis',L:l,g:1})}
else if(a==='h'){if(S.cp>3){S.cp--;ev.push({k:'temps',m:1})}}
else if(a==='n'){S.no=S.no||new Array(HW_T).fill(0);const n=prend(7);n.forEach(i=>S.no[i]=1);if(n.length)ev.push({k:'noir',n})}
else if(a==='s'){const i=S.bo.i,V=[i,i+1,i+HW_L,i+HW_L+1],O=[];for(let j=0;j<HW_T-HW_L;j++){if(hwX(j)>HW_L-2)continue;const C=[j,j+1,j+HW_L,j+HW_L+1];if(hwY(j)<HW_H-2&&C.every(c=>hwPeut(S,c)&&!V.includes(c)))O.push(C)}if(O.length){const C=O[hwR(S,O.length)],l=[];C.forEach((c,q)=>{const p=S.P[c];S.P[c]=0;S.B[V[q]]=0;S.B[c]=40;S.P[V[q]]=p;l.push([p.k,c,V[q]])});S.bo.i=C[0];ev.push({k:'saute',de:i,a:C[0],L:l})}}}
/* la fête : les coups qui restent deviennent des spéciales, et tout éclate */
function hwFete(S,ev){S.re=S.cp;const L=S.P.map((_,i)=>i).filter(i=>S.P[i]&&!S.P[i].s&&!S.Z[i]),n=Math.min(S.cp,14,L.length),ch=[];S.pts+=S.cp*200;for(let a=0;a<n;a++){const i=L.splice(hwR(S,L.length),1)[0],p=S.P[i];p.s=a%4===3?3:1+hwR(S,2);ch.push([i,p.k,p.c,p.s])}S.cp=0;if(ch.length)ev.push({k:'change',n:ch,fete:1});
for(let e=0;e<4;e++){const X=S.P.map((_,i)=>i).filter(i=>S.P[i]&&S.P[i].s>0&&S.P[i].s<9&&!S.Z[i]);if(!X.length)break;ev.push(hwVague(S,X,[],[],[],2));hwSuite(S,ev,2)}}
/* étoiles : sur les coups qui restaient quand le but a été atteint */
const hwSeuil=co=>[Math.max(1,Math.round(co*.1)),Math.max(3,Math.round(co*.25))],hwEt=S=>{const[a,b]=hwSeuil(S.co);return S.re>=b?3:S.re>=a?2:1};
/* ---- juger un coup : sert à « عاوني » et au joueur automatique ---- */
function hwVal(S,a,b){const c={...S,P:S.P.slice(),B:S.B.slice(),Z:S.Z.slice(),M:S.M.slice(),bu:{...S.bu},no:S.no&&S.no.slice(),bo:S.bo&&{...S.bo}},w=S.bu,ch=c.P.map(p=>p&&{...p});c.P=ch;const ev=hwCoup(c,a,b,1);if(!ev)return -1;let v=0;const T=[];if(w.t)S.P.forEach((p,i)=>{if(p&&p.s===9)T.push(i)});const Ff={};S.P.forEach(p=>{if(p&&p.x===4)Ff[p.k]=p.f});
for(const r of ev)if(r.k==='casse'){r.x.forEach(([i,k,co])=>{v+=1+hwY(i)*.06;if(Ff[k]!=null)v+=8+Math.max(0,9-Ff[k])*5;if(w.q>0&&co===S.oc)v+=5;if(co>=0&&w['c'+co]>0)v+=5;if(T.some(t=>hwX(t)===hwX(i)&&t<i))v+=8});v+=r.m.length*(w.m?8:0)+r.b.length*(w.b?7:2)+r.z.length*3;if(c.tu)v+=w.f?9:5;v+=(r.bo||0)*6+(r.da&&w.d>0?r.da.length*10:0)+(r.cp?14:0)+(r.ar!=null?9:0)+(r.no?r.no.length*(w.l?5:1.5):0);r.b.forEach(x=>{if(S.B[x[0]]===30)v+=10});r.n.forEach(x=>v+=[0,9,9,12,24][x[3]])}return v}
function hwMieux(S,has){let m=-1,o=null,C=hwCoups(S);/* dans le noir, il ne propose que ce qui se voit */if(S.no){const V=C.filter(c=>!S.no[c[0]]&&!S.no[c[1]]);if(V.length)C=V}for(const [a,b] of C)for(const [x,y] of [[a,b],[b,a]]){const v=hwVal(S,x,y)+(has?has()*3:0);if(v>m){m=v;o=[x,y]}}return o}
