/* Journal : une photo devient un croquis au crayon sur la page du jour (demande d’Othman, 29/12/2026).
   - Calcul entier sur le téléphone (canvas), sans IA ni réseau. La photo d’origine n’est ni gardée ni envoyée ; seul le croquis est enregistré.
   - Croquis = fichier chiffré « doc:<id> », comme le coffre (même clé, même copie dans le cloud) ; la page ne garde que jr[].p = {id,type,r} (r = largeur / hauteur) et jr[].c = 'photo' quand il est montré.
   - pvFich (js/04) réunit ces fichiers et ceux du coffre : à utiliser partout où il faut « tous les fichiers ». */
/* ---- le crayon ---- */
/* flou presque gaussien : trois moyennes glissantes, dans les deux sens */
function jpFlou(a,w,h,r){r=Math.max(1,Math.round(r));let s=a,d=new Float32Array(a.length),t=new Float32Array(a.length);const k=1/(2*r+1);
for(let p=0;p<3;p++){for(let y=0;y<h;y++){const o=y*w;let v=s[o]*(r+1);for(let i=0;i<r;i++)v+=s[o+Math.min(i,w-1)];for(let x=0;x<w;x++){v+=s[o+Math.min(x+r,w-1)]-(x?s[o+Math.max(x-r-1,0)]:s[o]);t[o+x]=v*k}}
for(let x=0;x<w;x++){let v=t[x]*(r+1);for(let i=0;i<r;i++)v+=t[Math.min(i,h-1)*w+x];for(let y=0;y<h;y++){v+=t[Math.min(y+r,h-1)*w+x]-(y?t[Math.max(y-r-1,0)*w+x]:t[x]);d[y*w+x]=v*k}}s=d}return d}
/* hasard fixe : la même photo donne toujours le même croquis */
const jpAlea=g=>()=>{g=g+0x6d2b79f5|0;let t=Math.imul(g^g>>>15,1|g);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296};
/* traits de crayon parallèles : un grain étiré dans la direction (ux,uy), ramené entre 0 et 1 */
function jpTraits(w,h,ux,uy,L,g){const R=jpAlea(g),n=new Float32Array(w*h),o=new Float32Array(w*h);for(let i=0;i<n.length;i++)n[i]=R();
let m=0,q=0;for(let y=0;y<h;y++)for(let x=0;x<w;x++){let v=0;for(let i=-L;i<=L;i+=2){const a=x+Math.round(i*ux),b=y+Math.round(i*uy);v+=n[(b<0?b+h:b>=h?b-h:b)*w+(a<0?a+w:a>=w?a-w:a)]}o[y*w+x]=v;m+=v;q+=v*v}
m/=o.length;q=Math.sqrt(q/o.length-m*m)||1;for(let i=0;i<o.length;i++)o[i]=1/(1+Math.exp(-1.7*(o[i]-m)/q));return o}
const jpPas=(a,b,v)=>{v=(v-a)/(b-a);return v<=0?0:v>=1?1:v*v*(3-2*v)};
/* f : 0 léger, 1 normal, 2 appuyé */
function jpCrayon(src,f){const W=src.width,H=src.height,k=900/Math.max(W,H),w=Math.max(8,Math.round(W*k)),h=Math.max(8,Math.round(H*k)),c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true});x.imageSmoothingQuality='high';x.fillStyle='#fff';x.fillRect(0,0,w,h);x.drawImage(src,0,0,w,h);
const I=x.getImageData(0,0,w,h),D=I.data,N=w*h,g=new Float32Array(N),hi=new Uint32Array(256);for(let i=0;i<N;i++){const v=.3*D[i*4]+.59*D[i*4+1]+.11*D[i*4+2];g[i]=v;hi[v|0]++}
/* photo sombre ou grise : étalée du noir au blanc, et les coins sombres un peu ouverts */
let lo=0,ht=255,s=0;while(lo<254&&(s+=hi[lo])<N*.01)lo++;s=0;while(ht>lo+1&&(s+=hi[ht])<N*.02)ht--;const e=Math.max(40,ht-lo);for(let i=0;i<N;i++)g[i]=Math.min(1,Math.max(0,(g[i]-lo)/e));
const loc=jpFlou(g,w,h,45);for(let i=0;i<N;i++)g[i]=Math.min(1,Math.max(0,.56+(loc[i]-.5)*.62+(g[i]-loc[i])*1.12));
const a=jpFlou(g,w,h,1),b=jpFlou(g,w,h,2),z=jpFlou(g,w,h,8),t1=jpTraits(w,h,.72,-.69,13,7),t2=jpTraits(w,h,.95,.3,11,21),R=jpAlea(3),F=[.72,1,1.3][f],m=Math.min(w,h)*.13;
for(let y=0;y<h;y++)for(let X=0;X<w;X++){const i=y*w+X,to=1-b[i];
/* contours : plus sombre que ses voisins, de près (fin) et d’un peu plus loin (large) */
const l=jpPas(.03,.16,a[i]-g[i])*.45+jpPas(.012,.1,b[i]-a[i]+.004)*.7+jpPas(.05,.42,1-(a[i]+.04)/(z[i]+.04))*.85;
/* ombres : hachures, croisées dans le plus sombre */
const o=jpPas(-.16,.2,to*1.15-.27-t1[i]*.62)*.5+jpPas(-.12,.2,to*1.15-.52-t2[i]*.5)*.42;
let v=1-(1-Math.min(1,l*(.7+.5*t1[i])))*(1-o);v*=F*(.8+.3*R());
/* bords : les traits s’arrêtent au hasard, comme un dessin posé sur la page */
v*=jpPas(.15,.75,Math.min(X,w-1-X,y,h-1-y)/m-t1[i]*.55+.12);v=Math.min(.96,v);
const q=i*4;D[q]=255-v*204;D[q+1]=255-v*216;D[q+2]=255-v*225;D[q+3]=255}
x.putImageData(I,0,0);return c}
/* ---- fichier du croquis ---- */
async function jpGarde(c,d){const bl=await new Promise(ok=>c.toBlob(ok,'image/webp',.8));if(!bl)throw new Error('الرسمة ما تصاوباتش');const buf=await bl.arrayBuffer(),key=await pvDocKey(),id=pvId(),iv=crypto.getRandomValues(new Uint8Array(12)),ct=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,buf);await pvPut({iv,ct,type:bl.type},'doc:'+id);
const e=jrEcrit(d);if(!e){await pvDel('doc:'+id);throw new Error('Alfred تسد. حلو وعاود.')}const v=e.p&&e.p.id;e.p={id,type:bl.type,r:Math.round(c.width/c.height*1000)/1000};e.c='photo';await pvSave();if(v)await jpEfface(v)}
/* après l’enregistrement de la page qui ne le cite plus */
async function jpEfface(id){if(PV.jp&&PV.jp[id]){URL.revokeObjectURL(PV.jp[id]);delete PV.jp[id]}await pvDel('doc:'+id);pvDocCloudDel(id)}
/* montre le croquis dans b ; déchiffré une fois, oublié quand Alfred se ferme (alLock, js/13) */
function jpMet(b,p){const T=PV.jp=PV.jp||{},im=el('img'),D=PV.d;im.alt='تصويرتك مرسومة بالرصاص';im.draggable=false;b.replaceChildren(im);if(T[p.id]){im.src=T[p.id];return}
cfLit(p).then(bl=>{if(PV.d!==D||PV.jp!==T)return;im.src=T[p.id]=T[p.id]||URL.createObjectURL(bl)}).catch(()=>{if(b.isConnected)b.replaceChildren(el('span','jrko',navigator.onLine?'هاد الرسمة ما لقيتهاش':'خاص الإنترنت باش تجي الرسمة'))})}
/* ---- choisir la photo, voir le croquis, le poser sur la page du jour d ---- */
function jpChoisir(d,ok){const fi=el('input');fi.type='file';fi.accept='image/*';fi.onchange=async()=>{const f=fi.files[0];if(!f)return;if(!PV.d){info('Alfred تسد. حلو وعاود اختار التصويرة.');return}toast('كنرسمها…');
let s;try{const bm=await createImageBitmap(f),k=Math.min(1,900/Math.max(bm.width,bm.height));s=el('canvas');s.width=Math.max(1,Math.round(bm.width*k));s.height=Math.max(1,Math.round(bm.height*k));const x=s.getContext('2d');x.imageSmoothingQuality='high';x.fillStyle='#fff';x.fillRect(0,0,s.width,s.height);x.drawImage(bm,0,0,s.width,s.height);bm.close()}catch(_){info('ما قدرتش نقرا هاد التصويرة. جرب وحدة أخرى (JPG ولا PNG).');return}
if(PV.d)setTimeout(()=>PV.d&&jpApercu(s,d,ok),30)};pvAway();fi.click()}
function jpApercu(s,d,ok){const o=$('#pv'),w=el('div','pvs jpap'),p=el('div','pvsp'),pa=el('div','jrpl'),z=el('div','jpz'),g=el('div','jrgr trois'),C=[];
const vu=n=>{z.replaceChildren(C[n]=C[n]||jpCrayon(s,n));z.dataset.f=n;[...g.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===n)))};['خفيف','عادي','غامق'].forEach((l,n)=>{const b=el('button','tx',l);b.type='button';b.onclick=()=>vu(n);g.append(b)});vu(1);pa.append(z,g);
const f=el('div','pvf'),y=el('button','pvb','حطها فالصفحة'),n=el('button','pvb g','تصويرة أخرى'),x=el('button','pvb g','سد');x.onclick=()=>w.remove();n.onclick=()=>{w.remove();jpChoisir(d,ok)};
y.onclick=async()=>{y.disabled=true;try{await jpGarde(C[+z.dataset.f],d);w.remove();if(PV.d){toast(rzFerme()?'تحطات. غادي تبان ملي تحل اليوميات.':'تحطات فالصفحة ✏️');ok()}}catch(e){y.disabled=false;info('ما تحفظاتش: '+(e&&e.message||e))}};
f.append(y,n);p.append(el('h2',null,'الرسمة ديالك'),pa,f,el('p','pvp','تصاوبات هنا فالتيليفون. التصويرة الأصلية ما كتتحفظش فـ Alfred، غير الرسمة.'),x);w.append(p);o.append(w)}
