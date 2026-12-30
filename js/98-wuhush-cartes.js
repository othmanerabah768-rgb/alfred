/* وحوش الأطلس : les cartes, fabriquées à partir de leur numéro (rien à charger). Chaque région : une route, un lieu fermé, un village. tests/wuhush-cartes.test.cjs vérifie que tout s’atteint et qu’on ne reste jamais coincé.
   Cases : 0 chemin, 1 herbe rase, 2 hautes herbes, 3 arbre, 4 eau, 5 mur, 6 fleurs, 7 rocher, 8 glace qui glisse, 9 pont, 10 sol agité, 11 porte fermée, 12 levier, 13 cercle qui transporte.
   Objets o : {id,t,x,y,d…} ; t = dr dresseur, gang, riv, cof coffre, lev levier, leg gardien rare, mais maison, pnj, garde, ch champion. */
const WH_SOL=[1,1,1,0,0,0,1,0,1,1,1,0,0,1];
const WH_DX=[0,1,0,-1],WH_DY=[-1,0,1,0];
const WH_LIEUX=['v0',...WH_R.flatMap((_,i)=>['r'+(i+1),'d'+(i+1),'v'+(i+1)]),'p'];
const WH_DON={puits:'بير الدوار',foret:'متاهة الأرز',grotte:'مغارة الموج',ruelles:'زناقي الدباغة',canaux:'خطارات الواحة',mine:'منجم قديم',glace:'مغارة الجليد',ksar:'قصر الرمال',portes:'دهاليز القمرة',temple:'برج الشمس'};
const whNomL=id=>id==='p'?'قصر الأبطال':id==='v0'?'دوار البداية':id[0]==='r'?WH_R[id.slice(1)-1].n:id[0]==='d'?WH_DON[WH_R[id.slice(1)-1].don]:WH_R[id.slice(1)-1].v;
const whBio=id=>id==='p'?'lumiere':id==='v0'?'plaine':WH_R[id.slice(1)-1].bio;
/* style d’une route : largeur, hauteur, rayon des clairières, chemin large, étangs, rochers, mer */
const WH_ST={plaine:[19,36,4,2,1,0,0],foret:[19,40,3,1,0,0,0],cote:[21,38,4,2,0,1,1],medina:[19,40,3,2,0,0,0],oasis:[21,40,4,2,3,1,0],mont:[21,42,3,1,1,5,0],neige:[21,42,4,2,1,3,0],desert:[23,44,6,2,0,7,0],ombre:[21,44,3,1,2,2,0],lumiere:[21,44,4,2,1,2,0]};
const WH_CAR={};
function whCarte(id){if(WH_CAR[id])return WH_CAR[id];const f={r:whRoute,d:whDonjon,v:whVillage,p:whPalais}[id[0]];for(let e=0;e<400;e++){const M=f(+id.slice(1)||0,whHas(whSeed(id.charCodeAt(0),+id.slice(1)||0,e)),id);if(M&&whVerif(M)){M.essai=e;/* un baril flotte dans l’eau des routes : seulement à la nage */if(M.k==='r'){const E=[];M.t.forEach((c,i)=>{const x=i%M.w,y=Math.floor(i/M.w);if(c===4&&x>0&&y>2&&y<M.h-3&&[0,1,2,3].filter(d=>whT(M,x+WH_DX[d],y+WH_DY[d])===4).length>1)E.push(i)});if(E.length){const i=E[M.g*13%E.length];M.o.push({id:'bid',t:'bid',x:i%M.w,y:Math.floor(i/M.w),c:['tm3','','hs','','tm1','he','hc','','tm0','hl'][M.g-1]||'hya'})}}return WH_CAR[id]=M}}throw new Error('carte '+id)}
const whVide=(id,g,w,h,c)=>({id,g,k:id[0],bio:whBio(id),n:whNomL(id),w,h,t:new Uint8Array(w*h).fill(c),o:[]});
const whT=(M,x,y)=>x<0||y<0||x>=M.w||y>=M.h?3:M.t[y*M.w+x];
/* ce qui bloque : cases pleines, maisons, personnages. F = ce qui est déjà fait (coffre ouvert : il reste ; gangs battus : partis) */
const whLa=(o,F)=>!(F&&(o.t==='gang'||o.t==='riv'||o.t==='garde'||o.t==='leg')&&F(o));
function whBloc(M,x,y,F,ouv){const t=whT(M,x,y);if(!WH_SOL[t]&&!(t===11&&ouv&&ouv(y*M.w+x))&&!(t===4&&M.nag))return true;return M.o.some(o=>o.t==='mais'?x>=o.x&&x<o.x+o.w&&y>=o.y&&y<o.y+o.h:o.x===x&&o.y===y&&whLa(o,F))}
/* un pas dans la direction d ; sur la glace on glisse, un cercle transporte. Rend la case d’arrivée, ou -1, et remplit T des cases traversées */
function whPas(M,x,y,d,F,ouv,T){let a=x+WH_DX[d],b=y+WH_DY[d];if(a<0||b<0||a>=M.w||b>=M.h||whBloc(M,a,b,F,ouv))return-1;if(T)T.push([a,b]);let n=0;while(whT(M,a,b)===8&&n++<60){const p=a+WH_DX[d],q=b+WH_DY[d];if(p<0||q<0||p>=M.w||q>=M.h||whBloc(M,p,q,F,ouv))break;a=p;b=q;if(T)T.push([a,b])}
if(whT(M,a,b)===13){const p=M.por.find(p=>p.includes(b*M.w+a)),z=p[0]===b*M.w+a?p[1]:p[0];if(T)T.tp=1;return z}return b*M.w+a}
/* toutes les cases où l’on peut s’arrêter depuis i */
function whAcces(M,i,F,ouv){const D=new Map([[i,0]]),Q=[i];while(Q.length){const c=Q.shift();for(let d=0;d<4;d++){const j=whPas(M,c%M.w,Math.floor(c/M.w),d,F,ouv);if(j>=0&&!D.has(j)){D.set(j,D.get(c)+1);Q.push(j)}}}return D}
/* la carte se finit-elle ? départ au sud, leviers atteints un par un, tout coffre et dresseur à côté d’une case atteinte, et de partout on rejoint la sortie */
function whVerif(M){const dep=M.sud[1]*M.w+M.sud[0],arr=M.nord[1]*M.w+M.nord[0],ok=new Set(),ouv=i=>ok.has(i),parti=()=>true,pres=(D,o)=>[0,1,2,3].some(d=>D.has((o.y+WH_DY[d])*M.w+o.x+WH_DX[d]));
let D,avant=-1;if(M.k==='d'){D=whAcces(M,dep,null,ouv);if(D.has(arr))return false}
while(ok.size!==avant){avant=ok.size;D=whAcces(M,dep,parti,ouv);for(const o of M.o)if(o.t==='lev'&&pres(D,o))o.p.forEach(i=>ok.add(i));if(avant===0&&M.o.some(o=>o.t==='lev')&&D.has(arr))return false}
if(!D.has(arr))return false;const DD=whAcces(M,dep,o=>o.t!=='leg'&&true,ouv);for(const o of M.o)if(['cof','dr','leg','pnj','lev','gang','riv'].includes(o.t)&&!pres(D,o))return false;for(const o of M.o)if(o.t==='mais'&&o.po&&!D.has((o.y+o.h)*M.w+o.po))return false;
/* jamais coincé : on remonte depuis la sortie */
const R=new Map();for(const c of D.keys())for(let d=0;d<4;d++){const j=whPas(M,c%M.w,Math.floor(c/M.w),d,parti,ouv);if(j>=0){if(!R.has(j))R.set(j,[]);R.get(j).push(c)}}const V=new Set([arr]),Q=[arr];while(Q.length)for(const c of R.get(Q.pop())||[])if(!V.has(c)){V.add(c);Q.push(c)}for(const c of D.keys())if(!V.has(c))return false;
for(const o of M.o)if(o.t==='leg'&&!pres(DD,o))return false;return true}
/* contenu des coffres selon la région */
const WH_CF=g=>[g<4?'dwa':g<8?'dw2':'dw3','ash',g<4?'qf1':g<7?'qf2':'qf3','hya','tm'+(g*7%4),'tm'+(g*5+1)%4,g<5?'qf2':'qf3'];
/* dresseurs d’une carte : équipe, nom et phrase tirés du numéro, sans répéter une phrase dans la région */
function whDresse(M,o,i){const g=M.g,R=WH_R[g-1],r=whHas(whSeed(31,g,M.k==='r'?0:1,i)),fm=r()<.45,p=M.k==='r'?i/5:.5+i/8,l=Math.round(R.nv[0]+(R.nv[1]-R.nv[0])*Math.min(1,p*.95+.1)),n=g===1?1+(i>1?1:0):g<4?2+(i%2):g<8?3:3+(i%2),F=[...R.f.filter(f=>WH_FAM[f][6]<4),...whMele([3,4,5,6,8,9,11,12,13,14,15,16,18,19,20,23,24,25].filter(f=>WH_FAM[f][6]*6<l+8),r).slice(0,4)];
o.fm=fm?1:0;o.nom=whPick(WH_MT,r)[fm?1:0]+' '+whPick(fm?WH_PF:WH_PH,r);o.ph=((g-1)*9+(M.k==='r'?i:5+i))%WH_PA.length;o.l=l;o.f=whMele(F,r).slice(0,n);o.hab=Math.floor(r()*5)}
const whEqDr=(M,o)=>whEquipe(o.f,o.f.map((_,i)=>o.l-(i<o.f.length-1&&o.l>4?1:0)),whHas(whSeed(41,M.g,o.x,o.y)),4);
const whEqGang=g=>{const l=WH_R[g-1].nv[1]+(g>1?2:1),r=whHas(whSeed(61,g)),n=g===1?2:g<4?3:g<8?4:5;return whEquipe(whMele([8,13,15,19,10,14,18,21].filter(f=>g>4||f!==21),r).slice(0,n),Array(n).fill(0).map((_,i)=>i===n-1?l:l-1),r,5)};
function whRoute(g,r,id){const R=WH_R[g-1],[w,h,ra,la,et,ro,mer]=WH_ST[R.bio],M=whVide(id,g,w,h,R.bio==='medina'?5:3),ri=(a,b)=>a+Math.floor(r()*(b-a+1)),set=(x,y,c,si)=>{if(x>0&&y>=0&&x<w-1&&y<h&&(!si||si(M.t[y*w+x])))M.t[y*w+x]=c},plein=c=>c===3||c===5;
const P=[[Math.floor(w/2),h-1]];for(let y=h-6;y>4;y-=ri(6,7))P.push([ri(4,w-5-(mer?3:0)),y]);P.push([Math.floor(w/2),0]);
const chemin=(a,b,c,d,l,code)=>{let x=a,y=b;const ym=Math.round((b+d)/2);const pt=()=>{for(let i=0;i<l;i++)for(let j=0;j<l;j++)if(!(y+j>=h-3&&i)&&!(y+j<3&&i))set(x+i,y+j,code)};pt();while(y!==ym){y+=Math.sign(ym-y);pt()}while(x!==c){x+=Math.sign(c-x);pt()}while(y!==d){y+=Math.sign(d-y);pt()}};
const Z=[];P.slice(1,-1).forEach(([x,y],i)=>{const a=ri(ra,ra+1),b=ri(3,ra);Z.push([x,y,a,b]);for(let u=-a;u<=a;u++)for(let v=-b;v<=b;v++)if(u*u/(a*a)+v*v/(b*b)<=1.1&&y+v>2&&y+v<h-3)set(x+u,y+v,1,plein)});
if(mer)for(let y=0;y<h;y++){const m=w-3-Math.round(1.2*Math.sin(y/3.1)+.6*Math.sin(y/1.7));for(let x=m-2;x<w;x++)M.t[y*w+x]=x>=m?4:1;M.t[y*w+w-1]=4}
/* hautes herbes, étangs, rochers, fleurs */
Z.forEach(([x,y,a,b],i)=>{const n=ri(1,2);for(let k=0;k<n;k++){const p=x+ri(-a+1,a-1),q=y+ri(-b+1,b-1),s=ri(1,2);for(let u=-s;u<=s;u++)for(let v=-s;v<=s;v++)if(Math.abs(u)+Math.abs(v)<=s+(r()<.6?1:0))set(p+u,q+v,2,c=>c===1)}for(let k=0;k<4;k++)set(x+ri(-a,a),y+ri(-b,b),6,c=>c===1)});
for(let k=0;k<et;k++){const[x,y,a]=Z[ri(0,Z.length-1)],p=x+(r()<.5?-1:1)*ri(2,a);for(let u=0;u<3;u++)for(let v=0;v<2;v++)set(p+u,y-1+v,4,c=>c===1||c===2||c===6)}
for(let k=0;k<ro;k++){const[x,y,a,b]=Z[ri(0,Z.length-1)];set(x+ri(-a,a),y+ri(-b,b),7,c=>c===1)}
for(let i=0;i<P.length-1;i++)chemin(...P[i],...P[i+1],la,0);
/* deux passages où l’herbe coupe le chemin */
for(let k=0;k<2+(g>3?1:0);k++){const y=ri(6,h-8);for(let x=1;x<w-1;x++)for(let v=0;v<2;v++)if(M.t[(y+v)*w+x]===0)M.t[(y+v)*w+x]=2}
if(R.bio==='oasis'){for(const y of[ri(10,14),ri(24,28)]){let p=0;for(let x=1;x<w-1;x++){const c=M.t[y*w+x];if(c===0){M.t[y*w+x]=9;p=1}else if(!plein(c))M.t[y*w+x]=4}if(!p)return null}}
/* recoins : un coffre au bout */
const cof=WH_CF(g);let nc=0;for(let k=0;k<30&&nc<4;k++){const[x,y,a]=Z[ri(0,Z.length-1)],s=r()<.5?-1:1;let p=x;while(p>1&&p<w-2&&!plein(M.t[y*w+p]))p+=s;let q=y,l=ri(1,3);const L=[];while(l--&&p>1&&p<w-2&&plein(M.t[q*w+p])){L.push([p,q]);p+=s}const v=r()<.5?-1:1;for(let j=0;j<ri(1,3);j++){q+=v;if(q<3||q>h-4||!plein(M.t[q*w+p-s])||p-s<1||p-s>w-2)break;L.push([p-s,q])}if(L.length<2)continue;L.forEach(([a,b])=>set(a,b,1));const[a1,b1]=L[L.length-1];M.o.push({id:'c'+nc,t:'cof',x:a1,y:b1,c:cof[nc]});nc++}
if(nc<3)return null;
/* cinq dresseurs, du sud au nord, à côté du chemin et tournés vers lui */
for(let i=0;i<5;i++){let mis=0;for(let k=0;k<80&&!mis;k++){const y=Math.round(h-7-(i+r()*.8)*(h-14)/5),x=ri(2,w-3),c=M.t[y*w+x];if(c!==1&&c!==6||M.o.some(o=>Math.abs(o.x-x)+Math.abs(o.y-y)<3))continue;for(const d of whMele([0,1,2,3],r)){let n=0;for(let j=1;j<=3&&!n;j++){const q=whT(M,x+WH_DX[d]*j,y+WH_DY[d]*j);if(!WH_SOL[q])break;if(q===0)n=j}if(n){const o={id:'t'+i,t:'dr',x,y,d,vue:4};whDresse(M,o,i);M.o.push(o);mis=1;break}}}if(!mis)return null}
M.sud=[Math.floor(w/2),h-1];M.nord=[Math.floor(w/2),0];if(WH_RV[1].some(x=>x[0]===g)){for(let x=1;x<w-1;x++)if(x!==M.nord[0])M.t[w+x]=R.bio==='medina'?5:3;M.t[w+M.nord[0]]=0;M.o.push({id:'riv',t:'riv',x:M.nord[0],y:1,d:2,vue:1})}
return M}
/* lieu fermé : des salles reliées, une seule sortie gardée par la bande ; leviers, cercles et glace selon la région */
function whDonjon(g,r,id){const R=WH_R[g-1],don=R.don,fin=don==='ruelles',C=fin?4:3,L=fin?6:4,cw=fin?5:7,ch=fin?5:7,w=C*cw+2,h=L*ch+4,mur=don==='foret'?3:don==='canaux'?4:5,M=whVide(id,g,w,h,mur),ri=(a,b)=>a+Math.floor(r()*(b-a+1)),set=(x,y,c)=>{M.t[y*w+x]=c};M.don=don;M.por=[];
const S=[];for(let j=0;j<L;j++)for(let i=0;i<C;i++){const a=fin?ri(1,2):ri(3,5),b=fin?ri(1,2):ri(3,5),x=1+i*cw+ri(0,cw-1-a),y=2+j*ch+ri(0,ch-1-b);S.push({x,y,a,b,cx:x+(a>>1),cy:y+(b>>1),v:[]})}
const vo=n=>{const i=n%C,j=(n-i)/C;return[[i>0,n-1],[i<C-1,n+1],[j>0,n-C],[j<L-1,n+C]].filter(x=>x[0]).map(x=>x[1])};
const s0=(L-1)*C+(C>>1),s1=ri(0,C-1),par={[s0]:-1},P=[s0],A=[];while(P.length){const n=P[P.length-1],q=vo(n).filter(m=>!(m in par));if(!q.length){P.pop();continue}const m=whPick(q,r);par[m]=n;A.push([n,m]);P.push(m)}
const route=[];for(let n=s1;n!==-1;n=par[n])route.unshift(n);if(route.length<(fin?9:6))return null;
S.forEach(q=>{for(let x=q.x;x<=q.x+q.a;x++)for(let y=q.y;y<=q.y+q.b;y++)set(x,y,0)});
const couloir=(n,m)=>{const a=S[n],b=S[m],K=[];let x=a.cx,y=a.cy;const hz=Math.abs(n-m)===1,pas=(i,j)=>{x+=i;y+=j;if(M.t[y*w+x]===mur){set(x,y,0);K.push(y*w+x)}};if(hz){const xm=Math.round((a.cx+b.cx)/2);while(x!==xm)pas(Math.sign(xm-x),0);while(y!==b.cy)pas(0,Math.sign(b.cy-y));while(x!==b.cx)pas(Math.sign(b.cx-x),0)}else{const ym=Math.round((a.cy+b.cy)/2);while(y!==ym)pas(0,Math.sign(ym-y));while(x!==b.cx)pas(Math.sign(b.cx-x),0);while(y!==b.cy)pas(0,Math.sign(b.cy-y))}return K};
/* arête du chemin principal remplacée par des cercles, ou coupée par une porte */
const np={portes:2,ksar:1,temple:1}[don]||0,nl={grotte:1,ruelles:2,canaux:1,mine:2,ksar:1,portes:1,temple:2}[don]||0,E=whMele(route.slice(1,-1).map((_,i)=>i),r),cp=E.slice(0,np),ck=E.slice(np,np+nl);
const cou={};for(const[n,m]of A){const i=route.indexOf(n),pr=i>=0&&route[i+1]===m;if(pr&&cp.includes(i)){M.por.push([n,m]);continue}const K=couloir(n,m);cou[n+'-'+m]=K;if(pr&&ck.includes(i)){if(!K.length)return null;const c=K[K.length>>1];M.t[c]=11;M.o.push({t:'x',i,c})}}
const libre=n=>{const q=S[n];for(let k=0;k<40;k++){const x=ri(q.x,q.x+q.a),y=ri(q.y,q.y+q.b);if(M.t[y*w+x]===0&&!(x===q.cx||y===q.cy)&&!M.o.some(o=>Math.abs(o.x-x)+Math.abs(o.y-y)<2))return[x,y]}return null};
M.por=M.por.map(p=>p.map(n=>{const c=libre(n);if(!c)return-1;set(...c,13);return c[1]*w+c[0]}));if(M.por.some(p=>p.includes(-1)))return null;
/* leviers : dans une branche du bon côté de la porte */
const G=M.o.filter(o=>o.t==='x').sort((a,b)=>a.i-b.i);M.o=[];for(let k=0;k<G.length;k++){const deb=k?G[k-1].i+1:0,cand=S.map((_,n)=>n).filter(n=>{let q=n;while(q!==-1&&!route.includes(q))q=par[q];const i=route.indexOf(q);return i>=deb&&i<=G[k].i&&n!==s0}).sort((a,b)=>route.includes(a)-route.includes(b)||r()-.5);let ok=0;for(const n of cand){const c=libre(n);if(c){set(...c,12);M.o.push({id:'l'+k,t:'lev',x:c[0],y:c[1],p:[G[k].c]});ok=1;break}}if(!ok)return null}
/* sortie au nord, un seul passage, tenu par la bande */
const q1=S[s1];for(let y=q1.cy;y>=0;y--)if(M.t[y*w+q1.cx]===mur)set(q1.cx,y,0);for(let y=S[s0].cy;y<h;y++)if(M.t[y*w+S[s0].cx]===mur)set(S[s0].cx,y,0);M.nord=[q1.cx,0];M.sud=[S[s0].cx,h-1];M.o.push({id:'gang',t:'gang',x:q1.cx,y:1,d:2,vue:2});
/* glace, sol agité, flaques */
const fr=whMele(S.map((_,n)=>n).filter(n=>n!==s0),r);if(don==='glace')for(const n of fr.slice(0,6)){const q=S[n];for(let x=q.x;x<=q.x+q.a;x++)for(let y=q.y;y<=q.y+q.b;y++)if(M.t[y*w+x]===0)set(x,y,8);for(let k=0;k<2;k++){const x=ri(q.x,q.x+q.a),y=ri(q.y,q.y+q.b);if(x!==q.cx&&y!==q.cy&&M.t[y*w+x]===8)set(x,y,7)}}
for(const n of fr.slice(don==='glace'?6:0,don==='glace'?12:fin?16:9)){const q=S[n];for(let x=q.x;x<=q.x+q.a;x++)for(let y=q.y;y<=q.y+q.b;y++)if(M.t[y*w+x]===0&&r()<.72)set(x,y,10)}
for(const k in cou)if(r()<.5)cou[k].slice(0,3).forEach(c=>{if(M.t[c]===0)M.t[c]=10});
/* coffres dans les culs-de-sac, puis dresseurs */
const bout=whMele(S.map((_,n)=>n).filter(n=>!route.includes(n)),r).concat(whMele(route.slice(1,-1),r)),cof=WH_CF(g+3);let nc=0;const lib2=n=>{const q=S[n];for(let k=0;k<40;k++){const x=ri(q.x,q.x+q.a),y=ri(q.y,q.y+q.b);if([0,10].includes(M.t[y*w+x])&&(fin||x!==q.cx&&y!==q.cy)&&!M.o.some(o=>Math.abs(o.x-x)+Math.abs(o.y-y)<(fin?1:2)))return[x,y]}return null};
const lg=WH_LG.find(x=>x[0]===g);if(lg){const c=lib2(bout[0]);if(!c)return null;M.o.push({id:'leg',t:'leg',x:c[0],y:c[1],d:2,l:lg})}
for(const n of bout){if(nc>=(g<3?3:4))break;const c=lib2(n);if(c)M.o.push({id:'c'+nc,t:'cof',x:c[0],y:c[1],c:cof[nc++]})}if(nc<3)return null;
let nd=0;for(const n of whMele(route.slice(1),r)){if(nd>=4)break;const c=lib2(n);if(!c)continue;const o={id:'t'+nd,t:'dr',x:c[0],y:c[1],d:whPick([0,1,2,3],r),vue:3};whDresse(M,o,nd++);M.o.push(o)}if(nd<4)return null;return M}
/* village : guérisseur, boutique, maison du maître, habitants. Le nord s’ouvre avec le sceau */
const WH_MAI={soin:'دار الحكيم',souk:'الحانوت',maitre:'دار المعلم',dar:'دار البيض'};
function whVillage(g,r,id){const w=17,h=g?20:18,M=whVide(id,g,w,h,1),set=(x,y,c)=>{if(x>=0&&y>=0&&x<w&&y<h)M.t[y*w+x]=c},ar=g&&WH_R[g-1].bio==='medina'?5:3,ri=(a,b)=>a+Math.floor(r()*(b-a+1));
for(let x=0;x<w;x++)for(let y=0;y<h;y++)if(x===0||x===w-1||y<2||y>h-3||r()<.05&&(x===1||x===w-2))set(x,y,ar);for(let y=0;y<h;y++)set(8,y,0);
const mil=g?ri(9,10):8;for(let x=2;x<w-2;x++){set(x,mil+(g?0:1),0);set(x,h-4,0)}
const pl=(t,x,y,a,b,n)=>{const po=x+(a>>1);M.o.push({id:t+(n||''),t:'mais',q:t,x,y,w:a,h:b,po});const py=y+b;for(let yy=py;yy<h-3;yy++){set(po,yy,0);if(yy===mil+(g?0:1)||yy===h-4)break}};
if(g){const coin=whMele([[2,4],[11,4]],r),bas=whMele([[2,12],[11,12]],r);pl('maitre',coin[0][0]-(coin[0][0]>8?1:0),3,5,4);pl('dar',coin[1][0],4,4,3,1);pl('soin',bas[0][0],bas[0][1]-1,4,3);pl('souk',bas[1][0],bas[1][1]-1,4,3)}else{pl('dar',2,4,4,3,0);pl('dar',11,4,4,3,1);pl('soin',2,10,4,3)}
/* fontaine ou jardin au milieu */
if(g){for(const[x,y]of[[7,mil],[9,mil],[7,mil+1],[9,mil+1],[7,mil-1],[9,mil-1]])if(M.t[y*w+x]!==0||y===mil)set(x,y,0);set(10,mil+2,4);set(6,mil+2,4)}
for(let k=0;k<14;k++){const x=ri(1,w-2),y=ri(2,h-3);if(M.t[y*w+x]===1&&!whBloc(M,x,y))set(x,y,6)}
const place=()=>{for(let k=0;k<200;k++){const x=ri(2,w-3),y=ri(3,h-5);if((M.t[y*w+x]===1||M.t[y*w+x]===6)&&!whBloc(M,x,y)&&!M.o.some(o=>o.t==='mais'&&x===o.po&&y===o.y+o.h)&&!M.o.some(o=>o.t!=='mais'&&Math.abs(o.x-x)+Math.abs(o.y-y)<2))return[x,y]}return[2,3]};
const pn=(id2,o)=>{const[x,y]=place(),fm=r()<.5;M.o.push(Object.assign({id:id2,t:'pnj',x,y,d:ri(0,3),fm:fm?1:0,hab:ri(0,4),nom:whPick(fm?WH_PF:WH_PH,r)},o))};
if(g){for(let i=0;i<3;i++)pn('a'+i,{as:((g-1)*3+i)%WH_AS.length});/* demande : montrer une espèce qui vit dans la région */const f=WH_R[g-1].f.filter(f=>WH_FAM[f][6]<3);pn('q',{qu:whForme(f[g%f.length],WH_R[g-1].nv[1]),don:['qf2','hya','tm1','qf3','tm3','dw3','tm0','qf3','tm2','hya'][g-1]});M.o.push({id:'garde',t:'garde',x:8,y:1,d:2,nom:'العساس',fm:0,hab:4})}
else{M.o.push({id:'ba',t:'pnj',q:'ba',x:9,y:6,d:3,nom:'با علال',fm:0,hab:5},{id:'garde',t:'garde',x:8,y:1,d:2,nom:'العساس',fm:0,hab:4},{id:'mi',t:'pnj',q:'mi',x:5,y:8,d:2,nom:'مي فاطنة',fm:1,hab:5})}
M.sud=[8,h-1];M.nord=[8,0];return M}
/* قصر الأبطال : un couloir, cinq champions l’un après l’autre */
function whPalais(g,r,id){const w=13,h=34,M=whVide(id,11,w,h,5),set=(x,y,c)=>{M.t[y*w+x]=c};M.don='palais';for(let y=1;y<h;y++)set(6,y,0);for(let k=0;k<5;k++){const y=25-k*5;for(let x=2;x<11;x++)for(let j=0;j<3;j++)set(x,y+j,(x===2||x===10)&&j===1?4:x===4||x===8?6:1);for(let j=0;j<4;j++)set(6,y+j,0);M.o.push({id:'ch'+k,t:'ch',x:6,y:y-1,d:2,i:k,vue:1,nom:WH_CH[k][0],fm:[1,0,1,0,1][k],hab:k})}
for(let x=3;x<10;x++)for(let y=30;y<33;y++)set(x,y,1);for(let y=29;y<h;y++)set(6,y,0);M.o.push({id:'soin',t:'pnj',q:'soin',x:4,y:30,d:1,nom:'الحكيمة رحمة',fm:1,hab:1},{id:'souk',t:'pnj',q:'souk',x:8,y:30,d:3,nom:'مول الحانوت',fm:0,hab:2});M.o.forEach(o=>{if(o.t==='ch')o.t='gang',o.ch=1});M.sud=[6,h-1];M.nord=[6,1];return M}
/* rencontres : la nuit, l’ombre sort et la lumière dort */
function whRencontre(M,r,nuit,lk){const R=WH_R[M.g-1],D=M.k==='d',W=R.f.map(f=>{const el=WH_S[WH_FAM[f].deb].el;return[0,30,18,9,3,1.6][WH_FAM[f][6]]*(el.includes('D')?nuit?2.2:.6:el.includes('L')?nuit?.4:1.5:1)*(D&&WH_FAM[f][6]===1?.5:1)}),t=W.reduce((a,b)=>a+b,0);let x=r()*t,i=0;while(i<W.length-1&&(x-=W[i])>0)i++;const l=R.nv[0]+(D?2:0)+Math.floor(r()*(R.nv[1]-R.nv[0]-(D?1:2)));return whCre(whForme(R.f[i],l),l,r,{ra:r()<(lk||1)/120,h:r()<.06?whPick(['hb','hs','x'+WH_S[whForme(R.f[i],l)].el[0]],r):null})}
