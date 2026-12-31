/* الهربة : les obstacles propres à chaque monde (modeleur hrMod de js/99-harba-3d.js, règles HR_RS de js/99-harba-regles.js). Tout est modelé ici.
   Une barrière se saute (moins de 0,9 m), une banderole se passe dessous (rien sous 1,05 m) : garder ces hauteurs, le joueur s’y fie. */
const hrPot=(m,g,y,z)=>m.cy(g*.98,0,z||0,.075,.06,y||2.5,7,'#7a4a24',0,.7);
/* barrière basse de chaque monde (0 : celles de la ville, bas et cage) */
const HR_BA=[null,
/* pots de fleurs bleus */m=>{for(let i=0;i<4;i++){const x=-.72+i*.48;m.cy(x,0,0,.15,.23,.42,9,i%2?'#2f7fd0':'#e9f3fb',0,.7);m.sp(x,.55,0,.23,.17,.21,'#3f9a4a',0,7);for(let j=0;j<4;j++)m.sp(x+Math.cos(j*1.7)*.13,.68,Math.sin(j*1.7)*.12-.04,.07,.07,.07,j%2?'#ff5a8a':'#ffd23f',.25,5)}},
/* tas d’épices */m=>{m.bo(-.95,0,-.28,.95,.3,.3,'#8a5a34',0,.7);['#e0a01e','#c9321f','#7a9a2f','#d9702a'].forEach((c,i)=>{const x=-.7+i*.47;m.cy(x,.28,0,.25,.27,.1,10,'#c9a066');m.cy(x,.38,0,.23,.01,.44,12,c,.12,.85)})},
/* tronc couché */m=>{for(let i=0;i<10;i++){const a=i*Math.PI/5,b=a+Math.PI/5,p=(w,x)=>[x,.34+Math.sin(w)*.32,Math.cos(w)*.32];m.q(p(a,-1),p(a,1),p(b,1),p(b,-1),[0,Math.sin(a+.3),Math.cos(a+.3)],i%2?'#6f4a2c':'#83593a')}for(const g of[-1,1]){m.sp(g,.34,0,.03,.31,.31,'#d9b27a',0,10);m.sp(g*1.02,.34,0,.03,.17,.17,'#b98a52',0,8)}m.cy(.4,.6,0,.07,.04,.26,6,'#6f4a2c');m.sp(.45,.86,0,.16,.08,.13,'#4f9a44',0,6);m.sp(-.35,.66,-.05,.3,.05,.2,'#6fae4a',0,7)},
/* cactus */m=>{for(const [x,h] of[[-.72,.7],[-.25,.5],[.25,.75],[.72,.55]]){m.sp(x,h*.5,0,.19,h*.52,.17,'#4f8f45',0,8);m.sp(x+.17,h*.62,0,.1,.13,.08,'#63a552',0,6);m.sp(x,h*1.02,0,.07,.06,.07,'#ff5a8a',.3,6)}m.sp(0,0,0,1,.13,.42,'#dfa75c',0,10,1)},
/* château de sable */m=>{m.bo(-.95,0,-.25,.95,.4,.28,'#e3c27c',0,.8);for(const x of[-.75,0,.75]){m.cy(x,0,0,.24,.2,.62,9,'#efd08a',0,.8);m.cy(x,.62,0,.24,.02,.2,9,'#e0482f',.1)}for(let i=0;i<5;i++)m.bo(-.55+i*.28-.05,.4,-.25,-.55+i*.28+.05,.5,-.1,'#efd08a',0,1)},
/* table basse et théières */m=>{m.bo(-.95,.3,-.3,.95,.42,.3,'#8f2f3f',.1,1,'B');for(const x of[-.8,.8])m.bo(x-.08,0,-.2,x+.08,.3,.2,'#5a2430',0,.8);for(const x of[-.55,.1,.7]){m.sp(x,.58,0,.17,.17,.17,'#ffcf52',.35,9);m.cy(x,.7,0,.09,.01,.18,7,'#ffe08a',.35);m.sp(x+.2,.62,0,.09,.03,.03,'#ffcf52',.35,5)}},
/* mur de neige */m=>{for(let i=0;i<5;i++)m.sp(-.8+i*.4,.22,0,.3,.42+(i%2)*.12,.34,'#ffffff',.12,9);for(const x of[-.6,.1,.7]){m.cy(x,.1,-.3,.04,.04,.74,5,'#8a5a34');}m.bo(-.95,.5,-.35,.95,.62,-.29,'#b3202c',.1,1)},
/* chevalet de chantier */m=>{for(const g of[-1,1]){m.bo(g*.85-.05,0,-.2,g*.85+.05,.85,-.12,'#2b3033',0,1);m.bo(g*.85-.05,0,.12,g*.85+.05,.85,.2,'#2b3033',0,1)}for(let i=0;i<8;i++)m.bo(-.95+i*.2375,.42,-.12,-.95+(i+1)*.2375,.82,.12,i%2?'#1b1f22':'#ffc928',.2,1);m.sp(0,.86,0,.1,.08,.1,'#ff4a2a',1,8)},
/* créneaux */m=>{m.bo(-.95,0,-.2,.95,.52,.22,'#c0704a',0,.7);for(let i=0;i<4;i++)m.bo(-.95+i*.533,.52,-.2,-.95+i*.533+.3,.84,.22,'#d98a5e',0,1);for(const x of[-.45,.45])m.et(x,.27,-.21,.17,.02,'#f2c14a',.2)}];
/* ce sous quoi on passe */
const hrTo=(m,y,Y,c,n)=>{n=n||6;for(let i=0;i<n;i++){const a=-.95+i*1.9/n;m.bo(a,y,-.05,a+1.9/n,Y,.05,c[i%c.length],.12,.88,'B')}};
const HR_HA=[null,
/* linge étendu */m=>{for(const g of[-1,1])m.cy(g*.98,0,0,.07,.06,2.5,7,'#e9f3fb',0,.8);m.bo(-.98,2.26,-.02,.98,2.3,.02,'#33505c',0,1);[['#f7f7f2',-.92,1.12],['#ff6a4a',-.34,1.3],['#2f7fd0',.3,1.08]].forEach(([c,x,y])=>{m.bo(x,y,-.04,x+.58,2.27,.04,c,.12,.9,'B');m.bo(x-.03,1.95,-.05,x+.61,2.15,.05,c,.12,1)})},
/* tapis suspendus */m=>{for(const g of[-1,1])hrPot(m,g);m.bo(-1,2.28,-.05,1,2.38,.05,'#7a4a24',0,1);[['#b3202c','#f2c14a'],['#1f7f78','#f7f3e4']].forEach(([c,k],i)=>{const x=-.93+i*.95;m.bo(x,1.08,-.05,x+.9,2.28,.05,c,.12,.9,'B');m.bo(x+.08,1.2,-.06,x+.82,2.16,-.05,k,.12,1);m.bo(x+.14,1.27,-.07,x+.76,2.1,-.06,c,.12,1);m.et(x+.45,1.68,-.08,.24,.02,k,.25)})},
/* branche de cèdre */m=>{for(const g of[-1,1])m.cy(g*1,0,0,.12,.08,2.4,7,'#6a4a30',0,.7);for(let i=0;i<4;i++)m.sp(-.72+i*.48,1.72,0,.38,.5,.26,i%2?'#3f7d4c':'#2f6b40',.04,8);m.bo(-1,1.95,-.07,1,2.12,.07,'#7a5434',0,.8,'B');for(let i=0;i<4;i++)m.sp(-.7+i*.46,1.36,-.2,.08,.12,.08,'#b98a52',.1,6)},
/* toile de tente */m=>{for(const g of[-1,1])hrPot(m,g,2.6);hrTo(m,1.12,2.3,['#4a2f28','#c22f3d','#f0d9a8']);m.bo(-.95,1.6,-.07,.95,1.72,-.05,'#f2c14a',.2,1);for(let i=0;i<8;i++)m.sp(-.84+i*.24,1.1,0,.05,.09,.05,'#f2c14a',.3,5)},
/* filet de pêche */m=>{for(const g of[-1,1])m.cy(g*.98,0,0,.07,.06,2.5,7,'#f2f2ee',0,.8);for(let i=0;i<10;i++)m.bo(-.95+i*.205,1.12,-.02,-.92+i*.205,2.28,.02,'#2f7a8f',.1,1);for(let i=0;i<6;i++)m.bo(-.95,1.12+i*.22,-.02,.95,1.15+i*.22,.02,'#2f7a8f',.1,1);for(let i=0;i<5;i++)m.sp(-.8+i*.4,1.16,-.03,.13,.11,.11,i%2?'#ffffff':'#ff6a2a',.25,8);m.sp(.2,1.7,-.07,.3,.15,.05,'#ffc02e',.2,8);m.tr([.45,1.7,-.07],[.68,1.86,-.07],[.68,1.54,-.07],'#ffc02e',[0,0,-1],.2)},
/* rang de lanternes */m=>{for(const g of[-1,1])hrPot(m,g);m.bo(-1,2.22,-.05,1,2.34,.05,'#7a4a24',0,1);['#ff6a3d','#4fd0c0','#ffd052','#ff4f7a'].forEach((c,i)=>{const x=-.7+i*.467;m.cy(x,1.95,0,.02,.02,.28,4,'#15110f');m.cy(x,1.78,0,.19,.05,.2,8,'#d8a02e',.3);m.sp(x,1.52,0,.2,.32,.2,c,.95,8);m.cy(x,1.1,0,.04,.13,.13,7,'#d8a02e',.3)})},
/* stalactites de glace */m=>{for(const g of[-1,1])hrPot(m,g);m.bo(-1,2,-.12,1,2.3,.12,'#8a5a34',0,.8,'B');for(let i=0;i<5;i++)m.sp(-.8+i*.4,2.32,0,.28,.12,.2,'#ffffff',.15,7);for(let i=0;i<9;i++)m.cy(-.88+i*.22,1.1+(i%3)*.17,0,.01,.1,.92-(i%3)*.17,6,i%2?'#a9dcf5':'#d6f2ff',.35)},
/* panneau de la station */m=>{for(const g of[-1,1])m.cy(g*.98,0,0,.05,.05,2.5,6,'#c9d0d3');m.bo(-.95,1.1,-.08,.95,2.28,.08,'#16324a',.15,1,'B');m.bo(-.95,2.12,-.09,.95,2.28,-.08,'#ffc928',.6,1);m.bo(-.95,1.1,-.09,.95,1.22,-.08,'#ffc928',.6,1);for(let i=0;i<3;i++){const x=-.5+i*.5;m.tr([x-.16,1.86,-.1],[x+.16,1.86,-.1],[x,1.44,-.1],'#ffffff',[0,0,-1],.9)}},
/* herse */m=>{for(const g of[-1,1])m.bo(g*1-.1,0,-.14,g*1+.1,2.5,.14,'#a85a3c',0,.75);m.bo(-1,2.2,-.12,1,2.45,.12,'#7a4a24',0,1);for(let i=0;i<6;i++){const x=-.78+i*.312;m.bo(x-.06,1.3,-.05,x+.06,2.2,.04,'#aeb8bd',.12,1);m.cy(x,1.08,0,.005,.06,.24,5,'#c9d0d3',.1)}for(const y of[1.5,1.9])m.bo(-.9,y,-.05,.9,y+.1,.05,'#aeb8bd',.12,1)}];
Object.assign(HR_MO,{
/* triporteur, vu de l’arrière ; il a ses cageots */
tripo(m){for(const x of[-.72,.72]){m.sp(x,.3,1.9,.1,.3,.3,'#15181a',0,9);m.sp(x*1.02,.3,1.9,.11,.13,.13,'#d5dadd',0,7)}m.sp(0,.3,.35,.1,.3,.3,'#15181a',0,9);m.bo(-.88,.42,.95,.88,.95,2.6,'#1f7fc4',0,.75);m.bo(-.9,.86,.93,.9,.97,2.62,'#ffd23f',.15,1);m.bo(-.88,.6,.93,.88,.7,.95,'#f7f7f2',.1,1);for(let i=0;i<3;i++)for(let j=0;j<3;j++)m.sp(-.52+i*.52,1.08,1.25+j*.5,.29,.27,.27,(i+j)%3===0?'#3f9a3a':(i+j)%3===1?'#f58a1f':'#d8342a',.05,8);
m.bo(-.3,.42,.1,.3,.62,1,'#c62a23',0,.8);m.bo(-.26,.62,.55,.26,.76,.95,'#22262a',0,1);m.cy(0,.35,.3,.05,.05,.75,6,'#8a9296');m.bo(-.42,1.05,.27,.42,1.11,.34,'#22262a',0,1);m.sp(0,.86,.1,.14,.14,.1,'#fff3b8',.9,8);m.sp(0,1,.72,.2,.32,.17,'#f0a02a',0,9);m.sp(0,1.4,.7,.15,.16,.15,'#d6a077',.05,9);m.sp(0,1.46,.71,.17,.14,.17,'#f4f4ee',.1,9,1);for(const g of[-1,1]){m.bo(g*.75-.1,.5,2.6,g*.75+.1,.66,2.63,'#e2463a',.8,1);m.bo(g*.75-.1,.5,.92,g*.75+.1,.66,.95,'#ffb42e',.8,1)}},
/* jarre couchée : roule autour de x, centrée sur l’origine */
jarre(m){const P=[[-.86,.2],[-.8,.26],[-.62,.4],[-.2,.44],[.25,.42],[.55,.3],[.72,.2],[.86,.27]],N=12;for(let i=0;i+1<P.length;i++)for(let j=0;j<N;j++){const a=j*Math.PI/6,b=a+Math.PI/6,p=(q,w)=>[q[0],Math.cos(w)*q[1],Math.sin(w)*q[1]],n=[-(P[i+1][1]-P[i][1])*.8,Math.cos(a+.26),Math.sin(a+.26)];m.q(p(P[i],a),p(P[i+1],a),p(P[i+1],b),p(P[i],b),n,i===3?(j%2?'#ffd23f':'#e9f3fb'):i===2||i===4?'#2f6fc0':j%3?'#3f8fe0':'#5fa8ee',.06)}for(const g of[-1,1])m.sp(g*.84,0,0,.03,.2,.2,'#1b3a5a',0,8)},
/* tambour : la peau fait rebondir */
tambour(m){m.cy(0,.02,.6,.92,.86,.42,16,'#b3202c',0,.8);for(let i=0;i<16;i++){const a=i*Math.PI/8;m.bo(Math.cos(a)*.9-.03,.06,.6+Math.sin(a)*.9-.03,Math.cos(a)*.9+.03,.42,.6+Math.sin(a)*.9+.03,'#f2c14a',.2,1)}m.cy(0,.44,.6,.9,.9,.05,16,'#f2c14a',.2);m.cy(0,.49,.6,.82,.82,.015,16,'#fbf3dc',.25);m.tr([-.42,.52,.4],[.42,.52,.4],[0,.52,1.05],'#1f9a6b',[0,1,0],.5)},
/* flèches qui montent au-dessus du tambour */
fleche(m){for(const y of[0,.45])for(const s of[-1,1])m.tr([-.34*s,y,0],[.34*s,y,0],[0,y+.36,0],'#6ff0b0',[0,0,-1],.95)},
/* singe des cèdres, assis, face au joueur */
singe(m){m.sp(0,.42,.12,.3,.36,.26,'#9a7a4e',0,10);m.sp(0,.38,-.06,.2,.27,.16,'#d9bf92',.04,9);m.sp(0,.86,.02,.23,.21,.2,'#9a7a4e',0,10);m.sp(0,.84,-.11,.16,.15,.12,'#e0a98a',.06,9);m.sp(0,.78,-.2,.09,.07,.06,'#c98a6c',.05,7);for(const g of[-1,1]){m.sp(g*.23,.88,.03,.06,.07,.04,'#c98a6c',.05,6);m.sp(g*.065,.89,-.21,.028,.034,.02,'#15100c',0,6);m.sp(g*.27,.14,-.12,.13,.12,.24,'#8a6b42',0,7);m.sp(g*.3,.5,-.12,.09,.22,.1,'#8a6b42',0,7);m.sp(g*.17,.38,-.3,.08,.07,.08,'#c98a6c',.05,6)}m.sp(0,.4,-.36,.13,.13,.04,'#ffd65a',.4,9);m.sp(.3,.2,.4,.05,.05,.2,'#9a7a4e',0,6)},
/* rafale : traits de sable vers les x positifs, et flèches au sol */
rafale(m){for(let i=0;i<34;i++){const y=.2+i*37%29*.1,z=(i*53%40-20)*.16,x=(i*71%80-40)*.13;m.bo(x,y,z,x+.9+i%4*.35,y+.035,z+.05,i%3?'#fff0cf':'#d99a4e',.35,1)}},
flsol(m){for(const l of[-1,0,1])for(const z of[-1.6,0]){const x=l*HR_L;m.q([x-.75,.15,z-.16],[x+.1,.15,z-.16],[x+.1,.15,z+.16],[x-.75,.15,z+.16],[0,1,0],'#c22f3d',.4);m.tr([x+.1,.15,z-.45],[x+.8,.15,z],[x+.1,.15,z+.45],'#c22f3d',[0,1,0],.4)}},
/* vague : un mètre de long, à étirer */
vague(m){const N=6;for(let i=0;i<N;i++){const f=u=>.16+Math.sin(u*Math.PI)*.26+.1*Math.sin(u*9),u=i/N,v=(i+1)/N;m.q([-1.12,f(u),u],[1.12,f(u),u],[1.12,f(v),v],[-1.12,f(v),v],[0,.9,u-.5],i%2?'#1583b8':'#1f97c9',.2)}m.q([-1.12,0,0],[1.12,0,0],[1.12,.2,0],[-1.12,.2,0],[0,.2,-1],'#dff6fa',.35);for(let i=0;i<9;i++){m.sp(-1+i*.25,.2,.03,.17,.12,.06,'#ffffff',.45,6);m.sp(-1+i*.25,.42+i%2*.05,.5,.15,.07,.06,'#f0fbfd',.4,6)}},
/* auvent du souk : un mètre de long, à étirer */
auvent(m){for(const g of[-1,1])for(const z of[.02,.94])m.bo(g*1-.05,0,z,g*1+.05,2.2,z+.03,'#7a4a24',0,.8);for(let i=0;i<8;i++){const a=-1.02+i*.255,c=i%2?'#f7ead0':'#c23b52',h=x=>2.2-.22*(1-x*x);m.q([a,h(a),0],[a+.255,h(a+.255),0],[a+.255,h(a+.255),1],[a,h(a),1],[0,1,0],c,.2);m.q([a,1.1,0],[a+.255,1.1,0],[a+.255,h(a+.255),0],[a,h(a),0],[0,0,-1],c,.25,.85);m.tr([a,1.1,0],[a+.255,1.1,0],[a+.128,.98,0],c,[0,0,-1],.25);m.q([a,1.12,0],[a+.255,1.12,0],[a+.255,1.12,1],[a,1.12,1],[0,-1,0],c,.1)}m.et(0,1.55,-.01,.22,.004,'#ffd052',.7)},
/* glace : un mètre de long */
glace(m){m.q([-3.25,.135,0],[3.25,.135,0],[3.25,.135,1],[-3.25,.135,1],[0,1,0],'#a8dcf3',.3);for(let i=0;i<9;i++){const x=-3+i*.74,z=i*37%10/10*.8;m.q([x,.14,z],[x+.5,.14,z+.06],[x+.62,.14,z+.12],[x+.1,.14,z+.05],[0,1,0],'#f2fcff',.6)}},
/* porte de la station : elle tombe d’en haut ; le portique reste */
volet(m){m.bo(-1.02,0,0,1.02,3.1,.3,'#c8352c',.08,.8,'B');for(let i=0;i<7;i++)m.bo(-1.02,.3+i*.42,-.015,1.02,.35+i*.42,0,'#8f1f1a',0,1);m.bo(-.62,1.35,-.03,.62,1.6,-.01,'#ffffff',.6,1);m.bo(-1.02,0,-.02,1.02,.16,.3,'#ffc928',.4,1,'B')},
portique(m){for(const x of[-1.5,-.5,.5,1.5])m.bo(x*HR_L-.07,0,-.12,x*HR_L+.07,3.3,.42,'#59646a',0,.8);m.bo(-3.4,3.1,-.16,3.4,4.1,.46,'#16324a',.1,1,'B')},
feu(m){m.bo(-.8,3.3,-.2,.8,3.9,-.16,'#0c1418',0,1);m.sp(0,3.6,-.22,.22,.22,.05,'#ffffff',1,10)},
/* fossé : un mètre de long ; pont : idem */
fosse(m){m.q([-1.1,.135,0],[1.1,.135,0],[1.1,.135,1],[-1.1,.135,1],[0,1,0],'#17384a',.45);for(let i=0;i<7;i++){const x=-.95+i*37%10*.17,z=.08+i*.13;m.q([x,.14,z],[x+.5,.14,z],[x+.5,.14,z+.015],[x,.14,z+.015],[0,1,0],'#6fb4c4',.6)}},
bord(m){m.bo(-1.1,.0,-.2,1.1,.17,0,'#e2a072',.1,1)},
pont(m){for(let i=0;i<4;i++)m.bo(-.98,.0,i*.25,.98,.16,i*.25+.22,i%2?'#a06a38':'#b98045',.05,.8);for(const g of[-1,1])m.bo(g*1.02-.05,.0,0,g*1.02+.05,.26,1,'#6b4326',0,1)}});
/* dessine un obstacle propre à un monde ; g : {trace, mod, simple, voile, pos, z, t, X, M}. Rend faux si l’obstacle est d’une autre sorte */
const hrLis=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
function hrObMonde(o,Q,g){const D=o.z-g.z,x=o.l*HR_L,m=(k,q,te)=>g.trace(g.mod(k,HR_MO[k]),q,te);
if(o.k==='m'){const u=hrLis((2.5*o.v-D)/(1.6*o.v)),a=o.s*HR_L,X=a+(x-a)*u,p=u*(1-u)*4*Math.sign(x-a);g.voile('tripo',hrRz(hrRy(g.pos(X,Math.abs(Math.sin(g.t*.4))*.02,o.z+(p?.5:0)),p*.5),-p*.08))}
else if(o.k==='j')m('jarre',hrRx(g.pos(x,.44,o.z+.4+HR_JA*D),-(1+HR_JA)*D/.44));
else if(o.k==='u'){m('tambour',Q);if(D>0)m('fleche',g.pos(x,1.2+g.t*.02%.4,o.z+.6))}
else if(o.k==='s'){if(!g.S.pris['s'+o.i])m('singe',hrRz(g.pos(x,Math.abs(Math.sin(g.t*.09+o.i))*.09,o.z+.2),Math.sin(g.t*.07+o.i)*.07))}
else if(o.k==='n'){const s=o.s;m('flsol',hrS(g.pos(0,0,o.z),s,1,1));for(const [d,y] of[[0,0],[5.2,.05]])m('rafale',hrS(g.pos(s*((g.t*.16+d)%10.4-5.2),y,o.z),s,1,1))}
else if(o.k==='o'){const u=hrLis((2.2*o.v+o.l*.3*o.v-D)/(.9*o.v));if(u>0)m('vague',hrS(g.pos(x+(1-u)*3,-.3*(1-u),o.z),1,(.9+Math.sin(g.t*.15+o.i)*.12)*(.4+.6*u),o.L))}
else if(o.k==='k')g.voile('auvent',hrS(Q,.98,1,o.L));
else if(o.k==='i')for(let q=0;q<o.L;q+=3)m('glace',hrS(g.pos(0,0,o.z+q),q%2?-1:1,1,Math.min(3,o.L-q)));
else if(o.k==='d'){const u=hrLis((2.3*o.v-D)/(1.2*o.v));g.voile('volet',g.pos(x,3*(1-u),o.z+.2));if(o.o!==undefined){m('portique',g.pos(0,0,o.z+.2));for(const l of[-1,0,1])m('feu',g.pos(l*HR_L,0,o.z+.2),l===o.o?[.15,1,.45,.85]:[1,.12,.08,.85])}}
else if(o.k==='g'){for(let q=0;q<o.L;q+=3)m('fosse',hrS(g.pos(x,0,o.z+q),1,1,Math.min(3,o.L-q)));m('bord',Q);m('bord',g.pos(x,0,o.z+o.L+.2));if(o.o!==undefined)for(let q=0;q<o.L;q++)m('pont',hrS(g.pos(o.o*HR_L,0,o.z+q),1,1,Math.min(1,o.L-q)))}
else return false;return true}
/* modèles à faire d’avance pour chaque monde */
const HR_SM=[['tripo'],['jarre'],['tambour','fleche'],['singe'],['rafale','flsol'],['vague'],['auvent'],['glace'],['volet','portique','feu'],['fosse','bord','pont']];
/* une jarre fait HR_JA mètre vers lui pour un mètre couru */
const HR_JA=.8;
/* ce que le jeu dit la première fois, le nom de l’obstacle, et comment on le passe */
const HR_SP=[['الطريبورتور','كيقطع عليك الطريق وكيبدل السكة: شوف فين غادي وبعد منو، ولا نقز فوقو'],['الخوابي','كيتدردبو جايين عندك: نقز فوقهم'],['الطبل','طلع فوقو وكيطيرك حتى لسطح الترام'],['القرودة','كيخطفو ليك 10 دراهم: بعد منهم ولا نقز فوقهم'],['العجاج','كيدفعك لسكة أخرى: تزحلق باش ما يهزكش'],['الموجة','طويلة: نقز حتى توصل ليها، ماشي قبل'],['الباش ديال السوق','طويل: تزحلق ملي توصل ليه'],['الجليد','إلا بدلتي السكة من الجنب كتزلق جوج سككات'],['البيبان','كيطيحو، وكيبقى غير واحد محلول: تبع الضو الخضر'],['الخندق','دوز من القنطرة، ولا نقز إلا كان ضيق']];
