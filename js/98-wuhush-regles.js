/* وحوش الأطلس : créatures, combats et adversaire, sans écran. Vérifié règle par règle par tests/wuhush-regles.test.cjs ; force mesurée par tools/wuhush.cjs.
   Nos règles : le souffle (النفس) remplace les points de coup. Chacun entre avec 4, gagne 2 par tour (1 s’il a froid), 8 au plus ; un gros coup en coûte 6.
   L’adversaire ne triche pas : il ne connaît d’un coup que ceux qu’il a vus, sinon il suppose les derniers appris par l’espèce ; mêmes dégâts et mêmes hasards que le joueur. */
const WH_EN0=4,WH_ENM=8,WH_EQ=5;
function whHas(s){let a=s>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const whSeed=(...x)=>x.reduce((h,v)=>Math.imul(h^v+0x9e37,0x01000193)>>>0,2166136261);
const whPick=(L,r)=>L[Math.floor(r()*L.length)],whMele=(L,r)=>{const a=[...L];for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
/* ---- une créature : u identifiant, e espèce, l niveau, x expérience, pv, iv dons de naissance 0..10, dt dattes, m coups choisis, st état, ra couleur rare ---- */
const whXp=l=>Math.round(.8*l*l*l);
const whStat=(c,i)=>{const b=WH_S[c.e].b[i]+c.iv[i]+c.dt[i]*4,v=b*c.l/50;return Math.floor(i?v+5:v+c.l+10)};
const whMax=c=>whStat(c,0);
const whConnus=c=>{const L=WH_S[c.e].c.filter((_,i)=>WH_NIV[i]<=c.l);if(c.mx)L.push(c.mx);return L};/* mx : coup hérité (بيضة) */
const whForme=(f,l)=>{const F=WH_FAM[f];let k=0;while(F[3][k][1]&&l>=F[3][k][1])k++;return F.deb+k};
/* quatre coups utiles : le meilleur de chaque prix dans ses éléments, puis un effet */
function whCoupsBons(e,l){const K=whConnus({e,l}),S=WH_S[e],v=m=>{const[,el,p,pr,c,ef]=WH_M[m];return p?p*pr/100*(S.el.includes(el)?1.25:1)*(ef.includes('mu')?2.6:1)*(ef.includes('dr')?1.2:1)/(1+.16*c):0},R=[];
const D=K.filter(v).sort((a,b)=>v(b)-v(a)),els=new Set();for(const m of D)if(!els.has(WH_M[m][1])&&R.length<2){els.add(WH_M[m][1]);R.push(m)}
const pas=D.find(m=>!R.includes(m)&&WH_M[m][4]<=1);if(pas&&!R.some(m=>WH_M[m][4]<=1))R.push(pas);const et=K.filter(m=>!v(m)).sort((a,b)=>WH_NIV[S.c.indexOf(b)]-WH_NIV[S.c.indexOf(a)])[0];if(et)R.push(et);for(const m of D)if(R.length<4&&!R.includes(m))R.push(m);return R.slice(0,4)}
function whCre(e,l,r,o){o=o||{};const c={u:Math.floor(r()*4294967296).toString(36),e,l,x:whXp(l),pv:0,iv:[0,0,0,0].map(()=>o.iv!=null?o.iv:Math.floor(r()*11)),dt:[0,0,0,0],m:[],st:'',sn:0};if(o.ra)c.ra=1;if(o.h)c.h=o.h;c.m=o.bons?whCoupsBons(e,l):whConnus(c).slice(-4);c.pv=whMax(c);return c}
const whSoigne=c=>{c.pv=whMax(c);c.st='';c.sn=0};
/* gagne n points d’expérience ; rend ce qui s’est passé : [{k:'niv'},{k:'coup',m,pris},{k:'evo',de,a}] */
function whGagne(c,n){const E=[];if(c.l>=100)return E;c.x+=n;while(c.l<100&&c.x>=whXp(c.l+1)){const a=whMax(c),k0=whConnus(c);c.l++;const S=WH_S[c.e];E.push({k:'niv',l:c.l});if(S.ev&&c.l>=S.ev){E.push({k:'evo',de:c.e,a:c.e+1});c.e++}if(c.pv>0)c.pv+=whMax(c)-a;
for(const m of whConnus(c))if(!k0.includes(m)&&!c.m.includes(m)){const pris=c.m.length<4;if(pris)c.m.push(m);E.push({k:'coup',m,pris})}}if(c.l>=100)c.x=whXp(100);return E}
/* expérience d’une victoire sur f pour un c de niveau l ; un adversaire plus faible rapporte moins */
const whGain=(f,l,dresseur)=>Math.max(1,Math.round(WH_S[f.e].b.reduce((a,b)=>a+b,0)*.052*f.l*(dresseur?1.4:1)*Math.pow((2*f.l+10)/(f.l+l+10),2.2)));
/* ---- combat ---- */
/* القدرة et objet porté. z : u قدرة déjà servie, hu objet déjà servi, vh objet vu par l’autre, t tours depuis l’entrée */
const whAb=c=>WH_AB[WH_S[c.e].f][0];
const whZ=c=>({en:WH_EN0+(whAb(c)==='en0'?2:0)+(c.h==='he'?2:0),u:0,hu:0,vh:0,t:0,md:[0,0,0],bo:0,bl:0,im:0,s:[0,1,2,3].map(i=>whStat(c,i))});
/* q0 équipe du joueur, q1 l’autre ; o : {g:'s' sauvage|'t' dresseur, niv, sac:[objets de l’autre]} */
/* Combat 2 contre 2 (B.dbl) : quatre places, 0 et 2 au joueur, 1 et 3 à l’autre ; les deux places d’un camp partagent équipe, état et coups vus. a = -1 : place vide */
const whSl=B=>B.c.map((_,s)=>s).filter(s=>B.c[s].a>=0),whVif=(B,s)=>!!B.c[s]&&B.c[s].a>=0&&whAct(B,s).pv>0;
/* la place visée par s : celle qu’il a choisie, sinon en face, sinon l’autre */
const whVs=(B,s)=>{if(!B.dbl)return 1-s;const p=B.tg[s];if(p!=null&&whVif(B,p))return p;const f=s^1;return whVif(B,f)||!whVif(B,f^2)?B.c[f].a>=0?f:f^2:f^2};
const whLibre=(B,s)=>B.c[s].q.map((_,i)=>i).filter(i=>B.c[s].q[i].pv>0&&i!==B.c[s].a&&!(B.dbl&&i===B.c[s^2].a));
function whCombat(q0,q1,o){const vif=q=>Math.max(0,q.findIndex(c=>c.pv>0)),B=Object.assign({g:'s',niv:2,sac:[],n:0},o);B.c=[q0,q1].map(q=>({q,a:vif(q),z:q.map(whZ),vu:q.map(()=>[])}));B.tg=[];if(B.dbl)for(const s of[0,1]){const C=B.c[s],b=C.q.findIndex((c,i)=>c.pv>0&&i!==C.a);B.c.push({q:C.q,a:b,z:C.z,vu:C.vu})}
whPart(B);B.ev0=[];whEntre(B,B.ev0);return B}
/* qui a droit à l’expérience entière : ceux qui étaient là face à lui */
function whPart(B,i){const L=B.c.filter((c,s)=>!(s&1)&&c.a>=0).map(c=>c.a);for(const s of[1,3])if(B.c[s])if(i==null)B.c[s].part=[...L];else if(!B.c[s].part.includes(i))B.c[s].part.push(i)}
/* effets d’entrée des deux camps, une fois par combat et par créature ; attend que l’autre soit debout */
function whEntre(B,ev){for(const s of whSl(B).sort((x,y)=>whVit(B,y)-whVit(B,x))){const o=whVs(B,s);if(!whVif(B,s)||!whVif(B,o))continue;const a=whAb(whAct(B,s)),z=whAz(B,s),d=whAz(B,o);if(z.u||!['env','ena','ens','env2','en2'].includes(a))continue;z.u=1;ev.push({k:'ab',s,a});if(a==='ens'){z.md[2]=Math.min(3,z.md[2]+1);ev.push({k:'md',s,i:2,n:1})}else if(a==='env'||a==='ena'){const i=a==='env'?2:0;if(whAb(whAct(B,o))==='fix'){ev.push({k:'ab',s:o,a:'fix'});continue}const v=d.md[i];d.md[i]=Math.max(-3,v-1);ev.push({k:'md',s:o,i,n:d.md[i]-v})}else{const g=Math.min(a==='en2'?2:1,d.en);d.en-=g;if(a==='env2')z.en=Math.min(WH_ENM,z.en+g);ev.push({k:'souffle',s,en:z.en},{k:'souffle',s:o,en:d.en})}}}
const whAct=(B,s)=>B.c[s].q[B.c[s].a],whAz=(B,s)=>B.c[s].z[B.c[s].a];
const whMd=n=>n<0?2/(2-n):(2+n)/2;
const whVit=(B,s)=>whAz(B,s).s[3]*whMd(whAz(B,s).md[2])*(whAct(B,s).st==='k'?.5:1)*(whAct(B,s).h==='hv'?1.2:1);
/* نطحة est là dès qu’aucun coup qui frappe n’est à portée de souffle : sans elle, un coup d’aide qui coûte ce que le tour rend bloquerait le combat */
const whPeut=(B,s)=>{const c=whAct(B,s),z=whAz(B,s),L=c.m.filter(m=>WH_M[m][4]<=z.en&&!(WH_M[m][5]==='bo'&&z.bl));return L.some(m=>WH_M[m][2])?L:['nat',...L]};
/* dégâts moyens d’un coup de s sur l’autre, sans hasard */
function whDeg(B,s,m,o){if(o==null)o=whVs(B,s);const a=whAct(B,s),d=whAct(B,o),za=whAz(B,s),zd=whAz(B,o),M=WH_M[m],p=whAb(a),q=whAb(d);if(!M[2]||q==='ab'+M[1])return 0;
let x=((.4*a.l+2)*M[2]*(za.s[1]*whMd(za.md[0])*(a.st==='b'?.75:1))/(zd.s[2]*whMd(p==='ign'?Math.min(0,zd.md[1]):zd.md[1])))/43+2;if(WH_S[a.e].el.includes(M[1]))x*=1.25;const f=whEff(M[1],WH_S[d.e].el);x*=f;if(zd.bo)x*=.25;
if(p==='bas'&&a.pv<=za.s[0]/3&&WH_S[a.e].el.includes(M[1]))x*=1.4;else if(p==='ach'&&d.st||p==='san'&&d.pv<zd.s[0]/2)x*=1.3;else if(p==='exp'&&f>1||p==='tet'&&/\brc\b/.test(M[5]))x*=1.2;
if(q==='sol'&&f>1)x*=.75;else if(q==='pln'&&d.pv>=zd.s[0])x*=.6;else if(q==='roc')x*=.8;
if(a.h==='x'+M[1])x*=1.2;else if(a.h==='hf')x*=1.25;if(d.h==='hd')x*=.87;return x}
const whSert=(B,s,ev,h)=>{const z=whAz(B,s);z.vh=1;ev.push({k:'tn',s,h})};
const WH_IMM={b:'F',p:'P',k:'E',f:'I'};
/* R() hasard 0..1 ; R.moy = calcul de l’adversaire, sans hasard */
function whEtat(B,s,st,ev){const c=whAct(B,s),z=whAz(B,s);if(c.pv<=0||c.st||whAb(c)==='pur'||(WH_IMM[st]&&WH_S[c.e].el.includes(WH_IMM[st]))||st==='z'&&z.im)return false;c.st=st;c.sn=st==='z'?3:0;ev.push({k:'etat',s,st});if(c.h==='hs'&&!z.hu){z.hu=1;whSert(B,s,ev,'hs');c.st='';c.sn=0;ev.push({k:'gueri',s})}return true}
function whCoup(B,s,m,R,ev){const o=whVs(B,s);const c=whAct(B,s),z=whAz(B,s),d=whAct(B,o),zd=whAz(B,o),M=WH_M[m],E=M[5]?M[5].split(' '):[];
if(c.st==='z'){c.sn--;if(c.sn>0){ev.push({k:'dort',s});return}c.st='';z.im=4;ev.push({k:'reveil',s})}
if(c.st==='k'&&!R.moy&&R()<.2){ev.push({k:'bloque',s});return}
z.en-=M[4];if(!R.moy&&!B.c[s].vu[B.c[s].a].includes(m))B.c[s].vu[B.c[s].a].push(m);ev.push({k:'coup',s,m,en:z.en});
const p=whAb(c),q=whAb(d),pre=p==='pre'&&M[3]&&(M[2]||M[3]>=60)?1:M[3]/100;if(M[3]&&(R.moy?M[2]===0&&pre<.6:R()>=pre)){ev.push({k:'rate',s});return}
if(M[2]&&q==='ab'+M[1]){ev.push({k:'ab',s:o,a:q});if(q==='abE'){zd.en=Math.min(WH_ENM,zd.en+2);ev.push({k:'souffle',s:o,en:zd.en})}else if(q==='abW'&&d.pv<zd.s[0]){d.pv=Math.min(zd.s[0],d.pv+Math.round(zd.s[0]/4));ev.push({k:'soin',s:o,pv:d.pv})}else ev.push({k:'rien',s:o});return}
if(M[2]){const n=E.includes('mu')?R.moy?2.7:2+(R()<.5?1:0)+(R()<.35?1:0):1,eff=whEff(M[1],WH_S[d.e].el);let tot=0,cr=0;for(let i=0;i<n;i++){const k=!R.moy&&R()<(q==='sol'?0:E.includes('cr')||c.h==='hc'?.2:.05);if(k)cr=1;tot+=whDeg(B,s,m,o)*(R.moy?.95*pre*Math.min(1,n-i)*(E.includes('cr')||c.h==='hc'?1.1:1.025):(.9+.1*R())*(k?1.5:1))}
tot=Math.max(1,Math.round(tot));const deb=tot>=d.pv&&d.pv>1&&d.pv>=zd.s[0]&&(q==='ten'&&!zd.u?'u':d.h==='hk'&&!zd.hu?'hu':'');if(deb){zd[deb]=1;tot=d.pv-1}const v=Math.min(d.pv,tot);d.pv-=v;ev.push({k:'deg',s:o,n:v,eff,cr,mu:n>1?n:0,pv:d.pv,bo:zd.bo});
if(deb==='u')ev.push({k:'ab',s:o,a:'ten'});else if(deb)whSert(B,o,ev,'hk');
if(d.pv<=0&&q==='cen'&&!zd.u){zd.u=1;d.st='';d.pv=Math.round(zd.s[0]/4);ev.push({k:'ab',s:o,a:q},{k:'soin',s:o,pv:d.pv})}
if(d.pv>0&&d.pv<=zd.s[0]/2&&d.h==='hb'&&!zd.hu){zd.hu=1;whSert(B,o,ev,'hb');d.pv+=Math.round(zd.s[0]/4);ev.push({k:'soin',s:o,pv:d.pv})}
if(E.includes('dr')&&c.pv<z.s[0]){const g=Math.max(1,Math.round(v/2));c.pv=Math.min(z.s[0],c.pv+g);ev.push({k:'soin',s,pv:c.pv})}
if(E.includes('rc')&&p!=='tet'){c.pv=Math.max(0,c.pv-Math.max(1,Math.round(v/4)));ev.push({k:'recul',s,pv:c.pv})}
if(q==='ret'&&c.pv>0){c.pv=Math.max(0,c.pv-Math.max(1,Math.round(v/10)));ev.push({k:'ab',s:o,a:q},{k:'recul',s,pv:c.pv})}
if(c.h==='hf'&&c.pv>0){c.pv=Math.max(0,c.pv-Math.max(1,Math.round(z.s[0]/16)));whSert(B,s,ev,'hf');ev.push({k:'recul',s,pv:c.pv})}
if(q.startsWith('ep')&&c.pv>0&&!R.moy&&R()<.25){const e2=[];if(whEtat(B,s,q[2],e2))ev.push({k:'ab',s:o,a:q},...e2)}
if(p==='ela'&&d.pv<=0&&c.pv>0&&z.md[0]<3){z.md[0]++;ev.push({k:'ab',s,a:p},{k:'md',s,i:0,n:1})}
if(E.includes('en')&&d.pv>0){const g=Math.min(2,zd.en);zd.en-=g;z.en=Math.min(WH_ENM,z.en+g);ev.push({k:'vol',s,n:g})}}
for(const x of E){let q;if(q=x.match(/^([bpkzf])(\d+)$/)){if(d.pv>0&&!(zd.bo&&M[2])&&(R.moy?+q[2]>=50:R()*100<+q[2]))if(!whEtat(B,o,q[1],ev)&&+q[2]===100&&!M[2])ev.push({k:'rien',s:o})}
else if(q=x.match(/^([adv])([+-])(\d)(?::(\d+))?$/)){const i='adv'.indexOf(q[1]),t=q[2]==='+'?s:o;if(whAct(B,t).pv<=0||q[4]&&(R.moy||R()*100>=+q[4])||t!==s&&whAz(B,t).bo)continue;if(t!==s&&q[2]==='-'&&whAb(d)==='fix'){if(!M[2])ev.push({k:'ab',s:t,a:'fix'});continue}const Z=whAz(B,t),av=Z.md[i];Z.md[i]=Math.max(-3,Math.min(3,av+(q[2]==='+'?+q[3]:-q[3])));ev.push({k:'md',s:t,i,n:Z.md[i]-av})}
else if(q=x.match(/^h(\d+)$/)){const g=Math.min(z.s[0]-c.pv,Math.round(z.s[0]*q[1]/100));c.pv+=g;ev.push({k:'soin',s,pv:c.pv,n:g})}
else if(x==='bo'){z.bo=1;z.bl=2;ev.push({k:'bo',s})}else if(x==='ch'){z.en=Math.min(WH_ENM,z.en+3);ev.push({k:'souffle',s,en:z.en})}}}
function whChange(B,s,i,ev){const C=B.c[s];if(whAb(whAct(B,s))==='gue'&&whAct(B,s).pv>0){whAct(B,s).st='';whAct(B,s).sn=0}C.z[i].t=0;whAz(B,s).md=[0,0,0];whAz(B,s).bo=0;C.a=i;if(s&1)whPart(B);else whPart(B,i);ev.push({k:'entre',s,i});whEntre(B,ev)}
/* chance d’attraper le sauvage avec un panier de force q */
function whChance(B,q){const c=whAct(B,1),p=c.pv/whMax(c),r=[0,.55,.42,.3,.2,.15,.075][WH_S[c.e].r];return Math.min(.96,r*q*(1.65-1.25*p)*(c.st==='z'||c.st==='f'?1.5:c.st?1.25:1))}
/* objet o sur la créature i du camp s ; rend faux si ça ne sert à rien */
function whObjet(c,o,mx){const f=WH_O[o][3];if(f==='vie'){if(c.pv>0)return false;c.pv=Math.ceil(mx/2);c.st='';return true}if(c.pv<=0)return false;if(f.startsWith('pv')){if(c.pv>=mx)return false;c.pv=Math.min(mx,c.pv+ +f.slice(2));return true}if(f==='st'){if(!c.st)return false;c.st='';c.sn=0;return true}if(f.startsWith('iv')){const i=+f[2];if(c.dt[i]>=5)return false;const a=whMax(c);c.dt[i]++;c.pv+=whMax(c)-a;return true}return false}
const WH_FAT=40;
/* un tour. A[s] : {t:'m',m} coup | {t:'c',i} changer | {t:'o',o,i} objet | {t:'p',q} panier | {t:'f'} fuir | null rien. Rend les événements ; B.fin = 'g' gagné, 'p' perdu, 'a' attrapé, 'f' fui */
function whTour(B,A,R){const ev=[];B.n++;const SL=whSl(B);SL.forEach(s=>B.tg[s]=A[s]?A[s].tg:null);
const ordre=SL.map(s=>{const a=A[s];if(!a)return{s,p:-9};if(a.t!=='m')return{s,p:10+(a.t==='c'?1:0),v:0};const E=WH_M[a.m][5];return{s,p:E==='bo'?3:E.includes('pr')||whAz(B,s).t===0&&whAb(whAct(B,s))==='pr1'?1:0,v:whVit(B,s)}}).sort((x,y)=>y.p-x.p||y.v-x.v||(R.moy?0:R()-.5));
for(const{s}of ordre){const a=A[s];if(!a||B.fin||whAct(B,s).pv<=0)continue;
if(a.t==='c')whChange(B,s,a.i,ev);
else if(a.t==='o'){const c=B.c[s].q[a.i==null?B.c[s].a:a.i];whObjet(c,a.o,whMax(c));if(s&1)B.sac.splice(B.sac.indexOf(a.o),1);ev.push({k:'objet',s,o:a.o,i:a.i==null?B.c[s].a:a.i,pv:c.pv})}
else if(a.t==='p'){const p=whChance(B,a.q),n=[0,0,0].reduce((x,_,i)=>x===i&&R()<Math.cbrt(p)?x+1:x,0);ev.push({k:'panier',n,ok:n===3});if(n===3)B.fin='a'}
else if(a.t==='f'){B.fu=(B.fu||0)+1;const ok=R()<Math.min(1,.5+.5*whVit(B,0)/whVit(B,1)*.8+.2*(B.fu-1));ev.push({k:'fuite',ok});if(ok)B.fin='f'}
else if(whVif(B,whVs(B,s))||!WH_M[a.m][2])whCoup(B,s,a.m,R,ev)}
/* fin du tour : fatigue après WH_FAT tours sans KO (toujours plus forte, tout combat finit), feu, poison, souffle */
const fat=B.n-(B.ko||0)-WH_FAT;if(!B.fin&&fat>0)for(const s of SL){const c=whAct(B,s);if(c.pv>0){c.pv=Math.max(0,c.pv-Math.max(1,Math.floor(whAz(B,s).s[0]*fat/40)));ev.push({k:'mal',s,st:'t',pv:c.pv})}}
if(!B.fin)for(const s of SL){const c=whAct(B,s),z=whAz(B,s);if(c.pv>0&&(c.st==='b'||c.st==='p')&&whVif(B,whVs(B,s))){c.sn=Math.min(4,(c.sn||0)+1);const n=Math.max(1,Math.floor(z.s[0]*(c.st==='b'?1/14:c.sn/20)));c.pv=Math.max(0,c.pv-n);ev.push({k:'mal',s,st:c.st,pv:c.pv})}
if(c.pv>0){const g=(whAb(c)==='reg'?1:0)+(c.h==='hr'?1:0);if(g&&c.pv<z.s[0]){c.pv=Math.min(z.s[0],c.pv+Math.max(1,Math.round(z.s[0]*g/16)));if(c.h==='hr')z.vh=1;ev.push({k:'reg',s,pv:c.pv,h:c.h==='hr'?1:0})}if(c.st&&whAb(c)==='mue'&&!R.moy&&R()<.35){c.st='';c.sn=0;ev.push({k:'ab',s,a:'mue'},{k:'gueri',s})}}z.t++;
z.bo=0;if(z.bl)z.bl--;if(z.im)z.im--;if(c.pv>0){z.en=Math.min(WH_ENM,z.en+(c.st==='f'?1:2));ev.push({k:'souffle',s,en:z.en,fin:1})}}
for(const s of[...SL].sort((a,b)=>(b&1)-(a&1)||a-b))if(whAct(B,s).pv<=0){whAct(B,s).st='';B.ko=B.n;ev.push({k:'ko',s,i:B.c[s].a})}
if(!B.fin){if(B.c[0].q.every(c=>c.pv<=0))B.fin='p';else if(B.c[1].q.every(c=>c.pv<=0))B.fin='g'}return ev}
/* ---- l’adversaire : il essaie ses coups contre les réponses possibles, deux tours en avant au niveau « صعيب » ---- */
const WH_MOY=Object.assign(()=>.5,{moy:1});
function whCopie(B){const N={n:B.n,ko:B.ko,g:B.g,dbl:B.dbl,tg:[],sac:[...B.sac],c:B.c.slice(0,2).map(C=>({a:C.a,part:[],vu:C.vu,q:C.q.map(c=>({e:c.e,l:c.l,pv:c.pv,st:c.st,sn:c.sn,m:c.m,iv:c.iv,dt:c.dt,h:c.h})),z:C.z.map(z=>({en:z.en,md:[z.md[0],z.md[1],z.md[2]],bo:z.bo,bl:z.bl,im:z.im,u:z.u,hu:z.hu,vh:z.vh,t:z.t,s:z.s}))}))};for(const s of[2,3])if(B.c[s])N.c.push({a:B.c[s].a,part:[],vu:B.c[s].vu,q:N.c[s-2].q,z:N.c[s-2].z});return N}
const WH_PE={z:.24,k:.16,p:.14,b:.13,f:.09};
function whNote(B){const f=s=>{let t=0;B.c[s].q.forEach((c,i)=>{if(c.pv<=0)return;const z=B.c[s].z[i];t+=.4+c.pv/z.s[0]-(WH_PE[c.st]||0);if(i===B.c[s].a||B.dbl&&i===B.c[s+2].a)t+=z.en*.022+(z.md[0]*.09+z.md[1]*.07+z.md[2]*.05)*Math.min(1,.3+c.pv/z.s[0])});return t};const a=f(1),b=f(0);return b===0?9+a:a===0?-9-b:a-b}
/* il ne sait pas ce que porte le joueur tant que ça n’a pas servi */
const whCache=C=>{C.c[0].q.forEach((c,i)=>{if(!C.c[0].z[i].vh)c.h=null});return C};
/* ce qu’il croit que le joueur peut faire */
function whSuppose(B,s){const C=B.c[s||0],c=whAct(B,s||0),vu=C.vu[C.a],K=whConnus({e:c.e,l:c.l}).filter(m=>!vu.includes(m)).slice(-(4-Math.min(4,vu.length)));return[...vu,...(vu.length<4?K:[])]}
/* coup d’aide qui ne changerait rien (bonus déjà au plus haut, vie pleine, autre déjà malade) : l’adversaire ne le choisit pas */
function whVain(B,s,m){const M=WH_M[m],o=whVs(B,s),ok=whVif(B,o);if(M[2])return!B.dbl&&ok&&whAb(whAct(B,o))==='ab'+M[1];const c=whAct(B,s),z=whAz(B,s),d=ok&&whAct(B,o),zd=ok&&whAz(B,o);return M[5].split(' ').every(x=>{let q;if(q=x.match(/^([adv])([+-])/)){const i='adv'.indexOf(q[1]);return q[2]==='+'?z.md[i]>=3:!ok||zd.md[i]<=-3||whAb(d)==='fix'}if(/^h\d/.test(x))return c.pv>=z.s[0];if(/^[bpkzf]\d/.test(x))return!ok||!!d.st;return false})}
const whUtile=(B,s)=>{const L=whPeut(B,s),U=L.filter(m=>!whVain(B,s,m));return U.length?U:L};
function whActions(B,s,large){const C=B.c[s],L=whUtile(B,s).map(m=>({t:'m',m}));if(large){C.q.forEach((c,i)=>{if(i!==C.a&&c.pv>0)L.push({t:'c',i})});if(s===1&&B.sac.length&&whAct(B,1).pv<whAz(B,1).s[0]*.5)L.push({t:'o',o:B.sac[0]})}return L}
function whVal(B,d,large){const N=[];const X=whActions(B,1,large),Y=whActions(B,0,0);for(const a of X){let mn=99,so=0;for(const b of Y){const C=whCopie(B);whTour(C,[b,a],WH_MOY);let v;if(d>1&&!C.fin&&whAct(C,0).pv>0&&whAct(C,1).pv>0){v=Math.max(...whVal(C,d-1,0).map(x=>x.v))}else{v=whNote(C);if(whAct(C,1).pv<=0&&!C.fin)v-=.05}mn=Math.min(mn,v);so+=v}N.push({a,v:.65*mn+.35*so/Y.length-(a.t==='c'?.06:0)})}return N}
/* 2 contre 2 : il essaie toutes ses paires d’actions contre trois façons de jouer du joueur (chacun son meilleur coup, ou les deux sur le même). Rend [,action de 1,,action de 3] */
function whActions2(B,s){const L=[];for(const m of whUtile(B,s)){const M=WH_M[m],F=[s^1,s^3].filter(t=>whVif(B,t));if(whVise(m)&&F.length)F.forEach(tg=>L.push({t:'m',m,tg}));else L.push({t:'m',m})}return L}
const whVise=m=>!!WH_M[m][2]||/(^| )([bpkzf]\d|[adv]-)/.test(WH_M[m][5]);
function whPense2(B,R){const moi=[1,3].filter(s=>whVif(B,s)),A=[],h=[.4,.12,0][B.niv];const C=whCache(whCopie(B)),lui=[0,2].filter(s=>whVif(B,s));lui.forEach(s=>{B.c[s].a>=0&&(C.c[s].q[C.c[s].a].m=whSuppose(B,s))});
if(!moi.length||!lui.length)return A;const prix=(s,a)=>{if(a.tg==null||!WH_M[a.m][2])return.05;const d=whAct(C,a.tg),x=whDeg(C,s,a.m,a.tg)*WH_M[a.m][3]/100;return Math.min(1.25,x/d.pv)+.3*Math.min(1,x/whAz(C,a.tg).s[0])},best=(s,L)=>L.reduce((b,a)=>prix(s,a)>prix(s,b)?a:b,L[0]);
const Y=[null,...moi].map(v=>{const r=[];for(const s of lui){let L=whActions2(C,s);if(v!=null){const F=L.filter(a=>a.tg===v);if(F.length)L=F}r[s]=best(s,L)}return r}),X=moi.map(s=>{const L=whActions2(C,s);if(B.niv>0){whLibre(C,s).forEach(i=>L.push({t:'c',i}));if(B.sac.length&&whAct(B,s).pv<whAz(B,s).s[0]*.5)L.push({t:'o',o:B.sac[0]})}return L});
let N=[];for(const a of X[0])for(const b of X[1]||[null]){if(b&&(a.t==='c'&&b.t==='c'&&a.i===b.i||a.t==='o'&&b.t==='o'&&B.sac.length<2))continue;let mn=99,so=0;for(const y of Y){const K=whCopie(C),T=[...y];T[moi[0]]=a;if(b)T[moi[1]]=b;whTour(K,T,WH_MOY);const v=whNote(K);mn=Math.min(mn,v);so+=v}N.push({a,b,v:.5*mn+.5*so/Y.length-(a.t==='c'?.07:0)-(b&&b.t==='c'?.07:0)+[.3,.1,0][B.niv]*(R()-.5)})}
const m=Math.max(...N.map(x=>x.v)),c=whPick(N.filter(x=>x.v>=m-.012),R);A[moi[0]]=c.a;if(moi[1]!=null)A[moi[1]]=c.b;for(const s of moi)if(R()<h){const L=whActions2(B,s);A[s]=whPick(L,R)}return A}
/* qui entre à la place s d’un 2 contre 2 ; -1 : personne */
function whSuivant2(B,s){const L=whLibre(B,s);let b=-1,bv=-1e9;for(const i of L){if(B.niv<1)return L[0];const K=whCopie(B);K.c[s].a=i;let v=K.c[s].q[i].pv/K.c[s].z[i].s[0]*.4;for(const t of[s^1,s^3])if(whVif(K,t)){const d=(u,w,ms)=>Math.max(...ms.map(m=>whDeg(K,u,m,w)*WH_M[m][3]/100))/K.c[w].z[K.c[w].a].s[0];v+=d(s,t,whAct(K,s).m)-d(t,s,s&1?whSuppose(B,t):whAct(K,t).m)}if(v>bv){bv=v;b=i}}return b}
function whPense(B,R){const c=whAct(B,1),hasard=()=>({t:'m',m:whPick(whUtile(B,1),R)});if(R()<(B.g==='s'?.45:[.4,0,0][B.niv]))return hasard();
const C=whCache(whCopie(B));C.c[0].q[C.c[0].a].m=whSuppose(B);const N=whVal(C,B.g!=='s'&&B.niv>1?2:1,B.g!=='s'&&B.niv>0),br=B.g==='s'?.3:[.3,.1,0][B.niv];N.forEach(x=>x.v+=br*(R()-.5));const m=Math.max(...N.map(x=>x.v));return whPick(N.filter(x=>x.v>=m-.012),R).a}
/* qui entre après un KO */
function whSuivant(B,R){const C=B.c[1],L=C.q.map((c,i)=>i).filter(i=>C.q[i].pv>0);if(B.niv<1)return L[0];let b=L[0],bv=-99;for(const i of L){const K=whCache(whCopie(B));K.c[1].a=i;whEntre(K,[]);K.c[0].q[K.c[0].a].m=whSuppose(B);const v=whAct(K,0).pv>0?Math.max(...whVal(K,1,0).map(x=>x.v)):whNote(K);if(v>bv){bv=v;b=i}}return b}
/* ---- équipes : toujours les mêmes pour un même dresseur, jamais deux pareilles ---- */
const whDeEl=(el,l)=>WH_FAM.map((f,i)=>i).filter(i=>WH_FAM[i][6]<6&&(el==='*'||WH_S[whForme(i,l)].el.includes(el)));
function whEquipe(L,niv,r,iv){return L.map((f,i)=>whCre(whForme(f,niv[i]),niv[i],r,{bons:1,iv}))}
/* objets portés par les n derniers d’une équipe, tous différents, choisis pour chacun ; tirage à part : l’équipe ne change pas */
function whTient(q,n,sd){const r=whHas(whSeed(83,sd)),pris=new Set();q.slice(-n||q.length).forEach(c=>{if(!n)return;const s=WH_S[c.e],L=['x'+s.el[0],'hb','hr','hd','hf','hk','hs','he',s.b[3]>100?'hv':'hc'].filter(o=>!pris.has(o));c.h=whPick(L,r);pris.add(c.h)});return q}
/* un maître : son élément, plus un ou deux compagnons forts contre ce qui le bat ; sa plus forte espèce en dernier */
function whMaitre(g,tour){const R=WH_R[g-1],l=tour?68+g*2:R.nv[2],n=g===1?3:g<4?4:5,el=R.m[1],r=whHas(whSeed(77,g,tour||0)),K=Object.keys(WH_E),pire=K.filter(a=>whEff1(a,el)>1),mien=whDeEl(el,l),c=g<3?0:g<7?1:2,
aide=whMele(WH_FAM.map((_,i)=>i).filter(f=>f<28&&!mien.includes(f)&&pire.some(p=>[...WH_S[whForme(f,l)].el].some(x=>whEff1(x,p)>1))),r).slice(0,c),L=whMele(mien,r).sort((a,b)=>WH_FAM[a][6]-WH_FAM[b][6]),as=L.pop(),F=[...whMele(L,r).slice(0,n-1-aide.length),...aide];while(F.length<n-1){const f=Math.floor(r()*28);if(!F.includes(f)&&f!==as)F.push(f)}return whTient(whEquipe([...F,as],[...F.map((_,i)=>l-2+(i%2)),l],r,tour?10:7),tour?5:g<2?0:g<3?1:g<5?3:n,g+(tour?20:0))}
function whChampion(i,tour){const[,el]=WH_CH[i],l=(tour?88:65)+i-(i===1?1:0),r=whHas(whSeed(99,i,tour||0)),L=el==='*'?[26,16,17,3,0]:whMele(whDeEl(el,l),r).slice(0,5);while(L.length<5){const f=Math.floor(r()*28);if(!L.includes(f))L.push(f)}return whTient(whEquipe(L,L.map((_,j)=>l-1+(j===4?2:j%2)),r,8),tour?5:3,40+i+(tour?20:0))}
/* الندّ prend le départ fort contre celui du joueur : feu > plante > eau > feu */
function whRival(g,dep,tour){const l=WH_R[g-1].nv[1]+1,r=whHas(whSeed(55,g)),n=g<4?3:g<8?4:5;return whEquipe([...whMele([3,4,14,8,18,23,27,24],r).slice(0,n-1),[1,2,0][dep]],Array(n).fill(0).map((_,i)=>i===n-1?l+1:l-1),r,6)}
/* البرج : étage n, 1..100 */
const WH_TR=100;
const WH_TD=50;/* برج الجوج : 50 étages en 2 contre 2 */
function whEtage(n,duo){const r=whHas(whSeed(duo?4322:1235,n)),l=Math.min(100,Math.round(duo?29+1.42*n:21.3+.787*n)),k=n%10===0?5:duo?n<15?4:5:n<12?3:n<45?4:5,K=Object.keys(WH_E),th=n%10===0?null:[whPick(K,r),whPick(K,r)];let P=th?[...new Set([...whDeEl(th[0],l),...whDeEl(th[1],l)])]:WH_FAM.map((_,i)=>i).filter(i=>WH_FAM[i][6]>1&&WH_FAM[i][6]<(n>=50?7:6));P=whMele(P,r).slice(0,th?k-1:k);/* une surprise hors des deux éléments */for(let j=0;P.length<k;j++){const f=(n*(duo?13:11)+j*5)%28;if(!P.includes(f))P.push(f)}
const fm=r()<.45,nom=(n%10===0?'حارس الطابق':whPick(WH_MT,r)[fm?1:0])+' '+whPick(fm?WH_PF:WH_PH,r);return{n,l,th,nom,fm,q:whTient(whEquipe(P.slice(0,k),Array(k).fill(0).map((_,i)=>Math.min(100,l-(i<k-1?1:0))),r,n%10===0?9:5),n%10?duo?n<10?1:n<30?2:4:n<20?0:n<60?1:3:5,(duo?300:100)+n)}}

/* ---- البيض : même famille ou un élément commun, jamais les quatre gardiens. Le petit est de la famille de a, prend trois dons au meilleur des deux, et un coup de b que sa famille ne connaît pas ---- */
const whCouple=(a,b)=>a!==b&&WH_S[a.e].r<6&&WH_S[b.e].r<6&&(WH_S[a.e].f===WH_S[b.e].f||[...WH_S[a.e].el].some(x=>WH_S[b.e].el.includes(x)));
function whOeuf(a,b,r){const f=WH_S[a.e].f,l=Math.max(5,Math.floor(Math.min(a.l,b.l)/2)),hs=Math.floor(r()*4),c=whCre(whForme(f,l),l,r,{ra:r()<(a.ra||b.ra?1/12:1/40)});c.iv=c.iv.map((v,i)=>i===hs?v:Math.max(a.iv[i],b.iv[i]));const K=WH_S[c.e].c,L=b.m.filter(m=>!K.includes(m)&&m!=='nat').sort((x,y)=>WH_M[y][4]-WH_M[x][4]);if(L.length){c.mx=whPick(L,r);c.m=[...c.m.slice(-3),c.mx]}c.pv=whMax(c);const n=260+90*WH_S[a.e].r;return{c,n,t:n}}
/* ---- la pêche et la nage : ce qui vit dans l’eau de la région g ---- */
const WH_EAU=[[9,1,40],[11,1,30],[10,3,18],[25,5,10],[1,6,4]],WH_NAGE={1:0,9:0,10:0,11:0,25:0,29:0},WH_MONT={0:1,1:1,2:1,24:1,26:1,27:0,28:0,29:0,30:0,31:0};
function whPoisson(g,r,lk){g=Math.max(1,Math.min(10,g));const L=WH_EAU.filter(x=>x[1]<=g),t=L.reduce((a,x)=>a+x[2],0);let x=r()*t,i=0;while(i<L.length-1&&(x-=L[i][2])>0)i++;const R=WH_R[g-1].nv,l=R[0]+Math.floor(r()*(R[1]-R[0]));return whCre(whForme(L[i][0],l),l,r,{ra:r()<(lk||1)/80,h:r()<.08?'xW':null})}
/* qui peut porter : créature debout, assez grande */
const whPorteur=(q,T,l)=>q.find(c=>c.pv>0&&c.l>=(l||0)&&T[WH_S[c.e].f]<=WH_S[c.e].k);
/* ---- codes à donner à un ami : créature « W » ou équipe « F ». Rien de personnel dedans. Tout est revu à la lecture : un code trafiqué ne donne rien d’impossible ---- */
const whSomme=t=>{let h=2166136261;for(const c of t)h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;return h.toString(36)};
const whCourt=c=>[c.e,c.l,c.x,c.iv,c.dt,c.m,c.ra?1:0,c.h||0,c.mx||0,c.u];
function whLong(a){const N=(v,b,h)=>Number.isInteger(v)&&v>=b&&v<=h,Q=(v,h)=>Array.isArray(v)&&v.length===4&&v.every(x=>N(x,0,h));if(!Array.isArray(a)||!N(a[0],1,WH_NE)||!N(a[1],1,100)||!Q(a[3],10)||!Q(a[4],5)||!Array.isArray(a[5]))return null;
const c={u:/^[a-z0-9]{1,12}$/.test(a[9])?a[9]:'x',e:a[0],l:a[1],x:whXp(a[1]),pv:0,iv:[...a[3]],dt:[...a[4]],m:[],st:'',sn:0};if(N(a[2],c.x,c.l<100?whXp(c.l+1)-1:c.x))c.x=a[2];if(a[6])c.ra=1;if(WH_TN.includes(a[7]))c.h=a[7];if(typeof a[8]==='string'&&Object.hasOwn(WH_M,a[8])&&a[8]!=='nat'&&!WH_S[c.e].c.includes(a[8]))c.mx=a[8];const K=whConnus(c);c.m=[...new Set(a[5])].filter(m=>K.includes(m)).slice(0,4);if(!c.m.length)c.m=K.slice(-4);c.pv=whMax(c);return c}
function whCode(k,L){const t=k+btoa(JSON.stringify(L.map(whCourt))).replace(/=+$/,'');return'WHSH-'+t+'-'+whSomme(t)}
function whLire(t){const q=String(t||'').replace(/\s+/g,'').match(/WHSH-([WF])([A-Za-z0-9+/]{8,4000})-([a-z0-9]{1,8})/);if(!q||whSomme(q[1]+q[2])!==q[3])return null;try{const L=JSON.parse(atob(q[2])).map(whLong);return L.length&&L.every(Boolean)&&L.length<=(q[1]==='W'?1:WH_EQ)?{k:q[1],L}:null}catch(_){return null}}
/* copie pour un combat entre amis : au même niveau si l’on veut, en pleine forme */
const whAmi=(q,l)=>q.map(c=>{const n=whLong(whCourt(c));if(l){n.l=l;n.x=whXp(l);const K=whConnus(n),m=n.m.filter(x=>K.includes(x));n.m=m.length?m:K.slice(-4)}whSoigne(n);return n});
