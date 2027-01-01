/* Les images de العلم, التاريخ et الطبيعة : sowar/<section>/<identifiant>.webp, prises sur Wikimedia Commons par tools/sowar.py (licences libres, auteur toujours montré).
   Dans une fiche : im = [largeur, hauteur, auteur, licence, fichier Commons, empreinte du fichier, légende facultative].
   L’image se lit quand la fiche s’ouvre, puis reste sur le téléphone (cache « sowar-alfred ») : une fiche déjà vue garde la sienne sans réseau. Sans réseau et jamais vue : rien ne s’affiche. */
const SW_U=(s,c)=>'sowar/'+s+'/'+c.i+'.webp?'+c.im[5];
async function swLire(s,c){const u=SW_U(s,c),k=await caches.open('sowar-alfred').catch(()=>null),g=k&&await k.match(u);if(g)return g.blob();
const r=await fetch(u);if(!r.ok)throw new Error('image '+r.status);const b=await r.blob();if(k){for(const x of await k.keys())if(new URL(x.url).pathname.endsWith('/'+u.split('?')[0]))await k.delete(x);await k.put(u,new Response(b,{headers:{'Content-Type':'image/webp'}})).catch(()=>{})}return b}
/* la place est gardée avant l’arrivée de l’image : le texte ne saute pas */
function swFig(s,c){if(!c.im)return null;const [w,h,au,li,f,,lg]=c.im,o=el('figure','sw'),b=el('button','swi'),i=el('img'),p=el('figcaption');b.type='button';b.style.aspectRatio=w+'/'+h;b.setAttribute('aria-label','كبر التصويرة');i.alt=lg||c.t;i.width=w;i.height=h;b.append(i);
if(lg)p.append(el('span',null,lg));const a=el('a',null,'📷 ');const n=el('bdi',null,(au?au+' · ':'')+(li==='Domaine public'?'ملك عام':li));a.append(n);a.href='https://commons.wikimedia.org/wiki/File:'+encodeURIComponent(f);a.target='_blank';a.rel='noopener noreferrer';p.append(a);o.append(b,p);
swLire(s,c).then(x=>{const u=URL.createObjectURL(x);i.onload=()=>{b.classList.add('on');URL.revokeObjectURL(u)};i.onerror=()=>o.remove();i.src=u;b.onclick=()=>swGrand(x,i.alt)}).catch(()=>o.remove());return o}
function swGrand(x,t){const w=el('div','pvs swg'),i=el('img'),u=URL.createObjectURL(x),b=el('button','pvi','✕');b.type='button';b.setAttribute('aria-label','سد');w.setAttribute('role','dialog');w.setAttribute('aria-label',t);i.alt=t;i.src=u;w._close=()=>{URL.revokeObjectURL(u);w.remove()};w.onclick=()=>w._close();w.append(i,b);$('#pv').append(w);b.focus()}
