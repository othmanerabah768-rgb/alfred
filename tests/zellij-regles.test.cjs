// الزليج : chaque règle une par une, puis des duels entiers à toute vitesse.
const vm=require('vm'),fs=require('fs'),path=require('path');const assert=(c,m)=>{if(!c){console.log('FAIL',m);process.exitCode=1}else console.log('ok  ',m)};
const c=vm.createContext({console,Math});vm.runInContext(fs.readFileSync(path.join(__dirname,'../js/81-zellij-regles.js'),'utf8')+';var Z={ZL_C,ZL_K,ZL_KI,ZL_RY,zlNeuf,zlSac,zlEntre,zlBouge,zlTourne,zlGarde,zlTombe,zlOmbre,zlPas,zlVit,zlT,zlCases,zlPartie,zlRegle,zlNiv,zlRobot,zlPer,zlCerveau,zlHas,zlPose}',c);const Z=c.Z,J=JSON.stringify;
/* terrain dessiné de haut en bas ; x = pris */
const T=(P,L)=>{L.slice().reverse().forEach((l,y)=>[...l].forEach((k,x)=>P.b[y][x]=k==='x'?8:0))},met=(P,t,r,x,y)=>{P.c={t,r,x,y};P.rot=-1;P.nr=P.tl=P.tg=0;P.bas=y};
const N=()=>Z.zlNeuf(5,1),plein='xxxxxxxxxx',trou=x=>[...plein].map((k,i)=>i===x?'.':k).join('');
/* sac */
{const P=N(),L=[P.c.t];while(L.length<70){L.push(P.q.shift());Z.zlSac(P)}let ok=1;for(let i=0;i<70;i+=7)if(new Set(L.slice(i,i+7)).size!==7)ok=0;assert(ok,'sac de 7 : les sept formes dans chaque groupe de sept');assert(J(Z.zlNeuf(9,1).q)===J(Z.zlNeuf(9,1).q)&&J(Z.zlNeuf(9,1).q)!==J(Z.zlNeuf(10,1).q),'mêmes pièces pour la même graine')}
/* formes */
const F=(t,r)=>J(Z.ZL_C[t][r].slice().sort((a,b)=>a[1]-b[1]||a[0]-b[0]));
assert(F(3,1)===J([[1,0],[1,1],[2,1],[1,2]])&&F(1,1)===J([[2,0],[2,1],[2,2],[2,3]])&&F(6,1)===J([[1,0],[1,1],[1,2],[2,2]])&&F(7,1)===J([[1,0],[2,0],[1,1],[1,2]]),'un quart de tour à droite : T, I, J, L');
assert([1,3,4,5,6,7].every(t=>{const s=new Set();for(let r=0;r<4;r++)s.add(F(t,r));return s.size===4}),'quatre sens');
/* entrée */
{let ok=1;for(let t=1;t<8;t++){const P=N();Z.zlEntre(P,t);const C=Z.zlCases(P.c),b=Math.min(...C.map(k=>k[1])),x=Math.min(...C.map(k=>k[0]));if(b!==19||x!==(t===2?4:3))ok=0}assert(ok,'entrée au milieu, rangées 21-22, puis une case plus bas')}
/* décalages : ceux du retour sont l’opposé de ceux de l’aller */
assert([Z.ZL_K,Z.ZL_KI].every(K=>['01','12','23','30'].every(k=>K[k].every(([x,y],i)=>{const [a,b]=K[k[1]+k[0]][i];return a===-x&&b===-y}))),'décalages SRS symétriques');
{const P=N();met(P,3,3,-0,5);P.c.x=8;/* T tourné à gauche, collé à droite */met(P,3,3,8,5);assert(Z.zlTourne(P,1)&&P.c.r===0&&P.c.x===7,'contre le mur, la pièce se décale (T)');met(P,1,1,-2,5);assert(Z.zlTourne(P,1)&&P.c.x===0,'contre le mur, la pièce se décale (I)');met(P,2,0,4,5);assert(!Z.zlTourne(P,1),'le carré ne tourne pas')}
/* fixation */
{const P=N();met(P,2,0,4,0);Z.zlPas(P,499);assert(P.np===0,'pas encore posée à 499 ms');Z.zlPas(P,1);assert(P.np===1,'posée à 500 ms')}
{const P=N();met(P,2,0,4,0);let n=0;while(P.np===0&&n<40){Z.zlPas(P,400);if(P.np)break;Z.zlBouge(P,n++%2?-1:1,0)}assert(n===15,'15 reprises au plus ('+n+')')}
{const P=N();T(P,['..xxxxxxxx']);met(P,2,0,2,1);for(let i=0;i<5;i++)Z.zlBouge(P,i%2?-1:1,0);assert(P.nr===5,'reprises comptées');Z.zlBouge(P,-3,0);met(P,2,0,1,1);P.nr=5;Z.zlBouge(P,-1,0);Z.zlBouge(P,0,-1);assert(P.nr===0,'plus bas : les reprises reviennent')}
/* vitesse */
assert(Math.round(Z.zlVit(1))===1000&&Math.round(Z.zlVit(2))===793&&Math.round(Z.zlVit(10))===64,'vitesse des niveaux 1, 2 et 10');
{const P=N(),y=P.c.y;Z.zlPas(P,1000);assert(P.c.y===y-1,'une case par seconde au niveau 1');Z.zlPas(P,50,1);assert(P.c.y===y-2&&P.pts===1,'descente rapide : 20 fois plus vite, 1 point')}
{const P=N(),d=P.c.y-Z.zlOmbre(P).y;Z.zlTombe(P);assert(P.pts===2*d&&P.np===1,'chute : 2 points par case')}
/* réserve */
{const P=N(),a=P.c.t,b=P.q[0];assert(Z.zlGarde(P)&&P.h===a&&P.c.t===b,'réserve vide : la suivante entre');assert(!Z.zlGarde(P),'une seule fois par pièce');Z.zlTombe(P);const x=P.c.t;assert(Z.zlGarde(P)&&P.c.t===a&&P.h===x,'puis échange')}
/* lignes, points, envois */
const vide=n=>{const P=N();T(P,['x.........',...Array(n).fill(trou(9))]);met(P,1,1,7,0);P.pts=0;Z.zlTombe(P);return P};
for(const [n,p,a] of [[1,100,0],[2,300,1],[3,500,2],[4,800,4]]){const P=vide(n);assert(P.li===n&&P.pts===p&&P.att===a,n+' ligne(s) : '+p+' points, '+a+' envoyée(s)')}
{const P=vide(4);T(P,['x.........',...Array(4).fill(trou(9))]);P.co=-1;met(P,1,1,7,0);P.pts=P.att=0;Z.zlTombe(P);assert(P.pts===1200&&P.att===5,'quatre lignes deux fois de suite : × 1,5 et +1');T(P,['x.........',trou(9)]);for(let y=2;y<6;y++)P.b[y].fill(0);P.co=-1;met(P,1,1,7,0);Z.zlTombe(P);assert(!P.bb,'une ligne simple casse la suite');}
{const P=N();for(let i=0;i<3;i++){T(P,['x.........',trou(9)]);for(let y=2;y<8;y++)P.b[y].fill(0);met(P,1,1,7,0);P.pts=P.att=0;Z.zlTombe(P)}assert(P.co===2&&P.pts===200&&P.att===1,'combo : +50 à chaque fois');T(P,['.x........']);for(let y=1;y<8;y++)P.b[y].fill(0);met(P,2,0,4,0);Z.zlTombe(P);assert(P.co===-1,'sans ligne : combo fini')}
{const P=N();T(P,[trou(9),trou(9),trou(9),trou(9)]);met(P,1,1,7,0);P.pts=0;Z.zlTombe(P);assert(P.pts===2800&&P.att===14,'terrain vidé : 2000 points et 10 lignes de plus')}
{const P=N();P.nv=3;T(P,['x.........',trou(9)]);met(P,1,1,7,0);P.pts=0;Z.zlTombe(P);assert(P.pts===300,'points multipliés par le niveau')}
/* T tourné */
{const P=N();T(P,['xxx..xxxxx','xxx...xxxx','xxxx.xxxxx']);P.b[3][9]=8;met(P,3,1,3,0);assert(Z.zlTourne(P,1)&&P.c.r===2&&P.c.y===0,'le T tourne sous le bord');P.pts=0;P.att=0;Z.zlTombe(P);assert(P.li===2&&P.pts===1200&&P.att===4,'T tourné, deux lignes : 1200 points, 4 envoyées')}
{const P=N();T(P,['xxx..xxxxx','xxx...xxxx','xxxx.xxxxx']);P.b[3][9]=8;met(P,3,2,3,0);P.pts=P.att=0;Z.zlTombe(P);assert(P.pts===300&&P.att===1,'même place sans rotation : deux lignes ordinaires')}
{const P=N();T(P,['x.........','x.x.......']);/* mur à gauche */met(P,3,0,3,0);P.rot=0;assert(Z.zlT(P)==='','moins de trois coins : rien');T(P,['..........','.x.x......']);met(P,3,0,1,0);P.b[2][1]=8;P.rot=0;assert(Z.zlT(P)==='m','trois coins dont un seul devant : petit T');P.rot=4;assert(Z.zlT(P)==='t','cinquième essai : T entier')}
/* fin */
{const P=N();for(let y=0;y<22;y++)P.b[y][y%2?4:5]=8;Z.zlEntre(P,2);assert(P.fin===1,'pas de place pour entrer : perdu')}
{const P=N();for(let y=0;y<20;y++)P.b[y][4]=8;met(P,2,0,4,20);Z.zlTombe(P);assert(P.fin===1,'posée entièrement au-dessus : perdu')}
{const P=N();P.li=19;Z.zlNiv(P);assert(P.nv===2,'19 lignes : niveau 2');P.li=20;Z.zlNiv(P);assert(P.nv===3,'20 lignes : niveau 3')}
/* duel */
{const S=Z.zlPartie(1,3,1),[A,B]=S.p;assert(J(A.q)===J(B.q)&&A.c.t===B.c.t,'les deux reçoivent les mêmes pièces');A.att=4;Z.zlRegle(S);assert(B.rec.length===1&&B.rec[0].n===4&&A.env===4,'quatre lignes partent chez l’autre');
B.att=3;Z.zlRegle(S);assert(B.rec[0].n===1&&!A.rec.length,'il en annule trois');B.att=3;Z.zlRegle(S);assert(!B.rec.length&&A.rec[0].n===2,'le reste repart');
met(A,2,0,4,0);const x=A.rec[0].x;Z.zlTombe(A);assert([0,1].every(y=>A.b[y].every((k,i)=>i===x?!k:k===8))&&A.b[2][4]===2,'les lignes reçues montent à la pose, avec un seul trou');
A.rec.push({n:2,x:0});T(A,['x.........',trou(9)]);for(let y=2;y<8;y++)A.b[y].fill(0);met(A,1,1,7,0);Z.zlTombe(A);assert(A.rec[0].n===2&&!A.b[1].some(k=>k===8&&0)&&A.li===1,'elles attendent tant qu’une ligne est effacée');
S.t=149000;A.att=2;A.rec=[];B.rec=[];Z.zlRegle(S);assert(B.rec[0].n===2,'avant 2 min 30 : envoi normal');S.t=211000;B.rec=[];A.att=2;Z.zlRegle(S);assert(B.rec[0].n===5,'ensuite les envois grossissent');A.fin=1;assert(Z.zlRegle(S)===1,'terrain plein : l’autre gagne')}
/* l’adversaire ne lit que son terrain : deux duels où seul le terrain du joueur diffère, même décision */
{let ok=1;for(let i=0;i<20;i++){const S=Z.zlPartie(1,i,2),a=J(Z.zlCerveau(S.p[1],2,()=>.5));T(S.p[0],[trou(3),trou(3)]);if(J(Z.zlCerveau(S.p[1],2,()=>.5))!==a)ok=0}assert(ok&&!/p\[0\]/.test(c.zlRobot+'')&&!/\bS\b/.test(c.zlCerveau+''),'il ne regarde pas le terrain du joueur')}
/* force : joueur simulé qui se trompe une fois sur dix, à 0,8 pièce par seconde */
{const duel=(g,niv)=>{const s={g},h=()=>Z.zlHas(s),S=Z.zlPartie(1,g*7919+1,niv);S.r={per:Z.zlPer(.8,niv),np:-1};const X={p:[null,S.p[0]],g:-1,niv:0,r:{per:1250,np:-1}};let av=0;while(S.g<0&&S.t<9e5){S.t+=16;const k=S.p[0].np;Z.zlRobot(X,16,h);Z.zlRobot(S,16,h);S.p.forEach(P=>{Z.zlPas(P,16);P.ev=[]});Z.zlRegle(S)}return S},R=[0,1,2].map(n=>{let w=0,t=0;for(let i=0;i<40;i++){const S=duel(i+1,n);w+=S.g===0;t=Math.max(t,S.t)}return{w,t}});
console.log('     victoires du joueur simulé sur 40 : '+R.map(r=>r.w).join(' / '));assert(R.every(r=>r.t<6e5),'chaque duel finit');assert(R[0].w>R[1].w&&R[1].w>R[2].w,'chaque niveau est plus dur que le précédent');assert(R[2].w>0&&R[2].w<=20,'صعيب : dur, mais il se gagne')}
