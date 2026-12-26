/* Images : jaquette de chaque jeu et logo de chaque compte.
   Jeux : image principale de la page Wikipédia du jeu (jamais une image au hasard), réduite et gardée dans le coffre (g.im), donc hors ligne et chiffrée.
   g.iu = photo choisie par l’utilisateur ; g.il = logo (montré entier) ; g.ia = dernier essai sans résultat.
   Comptes : TOUS les logos de la liste sont demandés d’un coup, jamais celui d’un compte précis : le site des logos ne peut pas savoir quels comptes existent. */
/* ---- jeux ---- */
const IM_W='https://en.wikipedia.org/w/api.php?action=query&prop=pageimages|description&piprop=thumbnail|name&pithumbsize=400&pilicense=any&format=json&formatversion=2&origin=*',IM_Q=new Set();let imFil=Promise.resolve();
const imNom=g=>g.kind==='wr'?'League of Legends: Wild Rift':g.kind==='lol'?'League of Legends':g.n.replace(/\(.*?\)/g,' ').replace(/[|#<>[\]{}]/g,' ').replace(/\s+/g,' ').trim();
const imMaj=n=>n.split(' ').map((w,i)=>i&&/^(of|the|and|in|on|to|a|for)$/i.test(w)?w.toLowerCase():/^[ivx]+$/i.test(w)?w.toUpperCase():w.charAt(0).toUpperCase()+w.slice(1)).join(' ');
const imCle=t=>pvgKey(String(t).replace(/\(.*?\)/g,' '));
const imJeu=p=>!p.missing&&p.thumbnail&&/video game|mobile game/i.test(p.description||'')&&!/award|character/i.test(p.description);
/* deux noms du même jeu ? 0 non … 3 pareil. « Marvels spider man » = « Spider-Man (2018 video game) », « Elden rign » = « Elden Ring » ; jamais un autre numéro (Spider-Man 2) */
const IM_MQ=/^(marvels?|disneys?|the|a|an|ea|sports|sony|tom|clancys|sid|meiers|edition|remastered|deluxe|definitive|goty|ultimate|complete)$/,IM_RO=['','','ii','iii','iv','v','vi','vii','viii','ix','x'];
const imMots=t=>imCle(String(t).replace(/[’'`´]/g,'')).split(' ').filter(Boolean).map(w=>IM_RO.indexOf(w)>1?String(IM_RO.indexOf(w)):w);
/* lettres changées, oubliées, en trop ou échangées */
function imLev(a,b){const D=[[...Array(b.length+1).keys()]];for(let i=1;i<=a.length;i++){D[i]=[i];for(let j=1;j<=b.length;j++){D[i][j]=Math.min(D[i-1][j]+1,D[i][j-1]+1,D[i-1][j-1]+(a[i-1]===b[j-1]?0:1));if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])D[i][j]=Math.min(D[i][j],D[i-2][j-2]+1)}}return D[a.length][b.length]}
function imPareil(t,n){const S=imMots(t),M=imMots(n),a=M.join(''),b=S.join(''),nu=L=>L.filter(w=>/^\d+$/.test(w)).join(),nm=L=>L.filter(w=>!IM_MQ.test(w)).join('');if(!a||!b)return 0;if(a===b)return 3;if(nu(S)!==nu(M))return 0;if(nm(M)&&nm(M)===nm(S))return 2;const x=Math.max(a.length,b.length);if(x>5&&imLev(a,b)<=Math.max(1,Math.floor(x/7)))return 2;return M.every(w=>S.includes(w))?1:0}
/* façons d’écrire le nom : tel quel, en majuscules, avec l’apostrophe oubliée */
const IM_AP=/\b(marvel|assassin|baldur|clancy|meier|hawk|mirror|man|demon|dragon|luigi|yoshi|garry|disney|king|captain|devil)s\b/gi,imNoms=n=>{const m=imMaj(n),v=m.replace(IM_AP,"$1's").replace(/\b(Spider|Pac|Mega) Man\b/g,'$1-Man');return [...new Set([n,m,v])]};
/* -> {u,l} ; null = rien trouvé ; erreur = pas de réseau */
async function imWiki(n){const J=async q=>{const r=await fetch(IM_W+q);if(!r.ok)throw new Error('réseau');const j=await r.json();if(!j.query&&!j.batchcomplete)throw new Error('réponse');return j.query||{}},V=imNoms(n);
const T=[...new Set([...V.map(x=>x+' (video game)'),...V])],q=await J('&redirects=1&titles='+encodeURIComponent(T.join('|'))),vers={};(q.normalized||[]).concat(q.redirects||[]).forEach(x=>{vers[x.from]=x.to});
let p=null;for(const t of T){let a=t;for(let i=0;i<3&&vers[a];i++)a=vers[a];p=(q.pages||[]).find(x=>x.title===a&&imJeu(x));if(p)break}
/* sinon la recherche, puis la complétion, qui pardonne les fautes ; à égalité le jeu le plus récent, une page de série en dernier */
const an=x=>+((x.title+' '+x.description).match(/\b(19|20)\d\d\b/)||[0])[0],nt=x=>imPareil(x.title,n)-(/series|franchise/i.test(x.description)?.5:0);
for(const g of ['search&gsrlimit=10&gsrsearch='+encodeURIComponent(n+' video game'),'prefixsearch&redirects=1&gpslimit=10&gpssearch='+encodeURIComponent(n)]){if(p)break;
p=((await J('&generator='+g)).pages||[]).filter(x=>imJeu(x)&&imPareil(x.title,n)).sort((a,b)=>nt(b)-nt(a)||(imCle(a.title)===imCle(b.title)?an(b)-an(a):a.index-b.index))[0]||null}
return p?{u:p.thumbnail.source,l:/logo|\.svg$/i.test(p.pageimage||'')}:null}
/* nom toujours inconnu : l’IA donne une seule fois le titre officiel (sans recherche), gardé dans g.no ; il sert aussi à trouver le wiki */
async function imOfficiel(g){if(g.no!=null)return g.no;/* serveur en panne : ne pas gêner la vraie question */if(Date.brut()-(iaSrv.ko||0)<6e4)return '';let t;try{t=await tvModele('You correct video game names. Output only the official English title, nothing else. If you are not sure which game it is, output "?".','Name typed by the player: «'+imNom(g)+'»',1)}catch(_){return ''}
const s=String(t||'').split('\n')[0].replace(/^["'«\s]+|["'»\s.]+$/g,'');const y=PV.d&&pvgGame(g.k);if(!y)return '';y.no=/^[?\s]*$/.test(s)||s.length>80?'':s;pvSv();return y.no}
/* petite image webp, prête pour le coffre */
async function imPetite(bl){const bm=await createImageBitmap(bl),k=Math.min(1,400/bm.width,600/bm.height),c=el('canvas');c.width=Math.max(1,Math.round(bm.width*k));c.height=Math.max(1,Math.round(bm.height*k));c.getContext('2d').drawImage(bm,0,0,c.width,c.height);bm.close();return c.toDataURL('image/webp',.8)}
/* jaquettes gardées dans l’application : pour les jeux où Wikipédia n’en donne pas une qui s’affiche (Clash of Clans, 25/12/2026) */
const IM_LOC=[[/clash of clans/,'clashofclans'],[/^(gta|grand theft auto) ?(v|5)\b/,'gtav']],imLoc=g=>(IM_LOC.find(x=>x[0].test(g.k))||[])[1],imWeb=g=>/^https?:/.test(g.im||'');
function imPose(b,g){const v=b.querySelector('.pvgcv');if(v)v.remove();b.classList.remove('cv','lg');if(!g.im)return;const i=el('img','pvgcv');i.alt='';i.onerror=()=>{i.remove();b.classList.remove('cv','lg');/* adresse qui ne répond plus : oubliée, sinon on ne chercherait plus jamais */const y=PV.d&&pvgGame(g.k);if(y&&imWeb(y)&&y.im===g.im){delete y.im;delete y.il;y.ia=Date.now();pvSv()}};i.src=g.im;b.classList.add('cv');if(g.il)b.classList.add('lg');b.prepend(i)}
/* g.iv = 2 : essai fait avec cette recherche ; les anciens, trop stricts, sont refaits tout de suite */
const imVue=g=>document.querySelectorAll('#pv [data-jeu]').forEach(b=>{if(b.dataset.jeu===g.k)imPose(b,g)});
function imCherche(g){const k=g.k,lo=imLoc(g);if(g.im&&!(lo&&imWeb(g))||IM_Q.has(k)||!navigator.onLine||!lo&&g.iv===2&&Date.now()-g.ia<864e5)return;IM_Q.add(k);
if(lo){(async()=>{const x=await fetch('jeux/couvertures/'+lo+'.webp');if(!x.ok)return;const s=await imPetite(await x.blob()),y=PV.d&&pvgGame(k);if(!y||y.im&&!imWeb(y))return;y.im=s;delete y.il;delete y.ia;pvSv();imVue(y)})().catch(()=>{}).finally(()=>IM_Q.delete(k));return}
imFil=imFil.then(async()=>{let r,s;try{r=await imWiki(imNom(g));if(!r&&!g.kind){const o=await imOfficiel(g);if(!PV.d)return;if(o&&imCle(o)!==imCle(imNom(g)))r=await imWiki(o)}if(r){s=r.u;try{const x=await fetch(r.u);if(x.ok)s=await imPetite(await x.blob())}catch(_){}}}catch(_){return}
/* verrouillé, ou jeu effacé / remplacé par la synchro entre-temps */
if(!PV.d)return;const y=pvgGame(k);if(!y||y.im)return;if(r){y.im=s;if(r.l)y.il=1;else delete y.il;delete y.ia}else{y.ia=Date.now();y.iv=2}pvSv();imVue(y)}).catch(()=>{}).finally(()=>IM_Q.delete(k))}
pvgListX=(function(old){return function(b,g,sk){old(b,g,sk);b.dataset.jeu=g.k;imPose(b,g);if(pvgVis(g)||imLoc(g))imCherche(g)}})(pvgListX);
function imChoisir(k,re){const f=el('input');f.type='file';f.accept='image/*';f.onchange=async()=>{const x=f.files[0];if(!x)return;try{const s=await imPetite(x),g=PV.d&&pvgGame(k);if(!g)return;g.im=s;g.iu=1;delete g.il;delete g.ia;pvSv();toast('التصويرة تبدلات ✅');re()}catch(_){info('ما قدرتش نقرا هاد التصويرة.')}};pvAway();f.click()}
pvgPage=(function(old){return function(bd,g,re){old(bd,g,re);const h=bd.querySelector('.pvgh');if(!h)return;const w=el('div','pvgjq'),v=el('div','pvgjv'),a=el('div');v.dataset.jeu=g.k;imPose(v,g);imCherche(g);
const B=(t,f)=>{const b=el('button','pvb g',t);b.type='button';b.dir='rtl';b.onclick=f;a.appendChild(b)};B(g.im?'🖼 بدل التصويرة':'🖼 زيد تصويرة',()=>imChoisir(g.k,re));
if(g.iu)B('🔄 رجع الأصلية',()=>{const y=pvgGame(g.k);if(!y)return;['im','iu','il','ia'].forEach(k=>delete y[k]);pvSv();re()});w.append(v,a);h.after(w)}})(pvgPage);
/* ---- comptes : [logo, couleur, noms reconnus] (Simple Icons, CC0 ; les marques restent à leurs propriétaires) ---- */
const IM_SI='https://cdn.jsdelivr.net/npm/simple-icons@13.21.0/icons/',IM_SV='marques.json?v=1';
const IM_L=[['messenger','#0866ff',/messenger|ماسنجر/],['facebook','#0866ff',/facebook|\bfb\b|فايسبوك|فيسبوك/],['gmail','#ea4335',/gmail|جيميل/],['riotgames','#d32936',/\briot|league of legends|\blol\b|wild ?rift|valorant/],['instagram','#e4405f',/insta|انستا|إنستا/],['whatsapp','#1fae54',/whats ?app|واتساب/],['tiktok','#111111',/tik ?tok|تيكتوك|تيك توك/],['youtube','#e60000',/youtube|يوتيوب/],['snapchat','#c9b800',/snap|سناب/],['telegram','#26a5e4',/telegram|تيليغرام|تلغرام/],['discord','#5865f2',/discord|ديسكورد/],['linkedin','#0a66c2',/linked ?in|لينكد/],['x','#111111',/twitter|^x$|تويتر/],['pinterest','#bd081c',/pinterest/],['reddit','#ff4500',/reddit/],['twitch','#9146ff',/twitch/],['steam','#1b2838',/steam/],['epicgames','#313131',/epic|fortnite/],['playstation','#0070d1',/playstation|\bpsn?\b|\bps[345]\b/],['ea','#111111',/^ea\b|ea sports|electronic arts/],['nintendo','#e60012',/nintendo/],['chessdotcom','#5f9341',/chess/],['netflix','#e50914',/netflix|نيتفليكس/],['spotify','#1aa64b',/spotify/],['paypal','#003087',/paypal/],['github','#24292f',/github/],['supabase','#249361',/supabase/],['openai','#412991',/openai|chat ?gpt/],['claude','#d97757',/claude|anthropic/],['amazon','#d97f00',/amazon/],['apple','#111111',/apple|icloud/],['google','#4285f4',/google|غوغل|كوكل/]];
const imMarque=n=>{const t=String(n||'').toLowerCase().trim();return IM_L.find(m=>m[2].test(t))};let IM_P=null;
const imLogos=()=>IM_P=IM_P||(async()=>{let c=null;try{c=await caches.open('img-alfred');const h=await c.match(IM_SV);if(h)return await h.json()}catch(_){}
let ko=0;const O={};await Promise.all(IM_L.map(async([s])=>{try{const r=await fetch(IM_SI+s+'.svg',{referrerPolicy:'no-referrer'});if(!r.ok){ko++;return}const d=((await r.text()).match(/<path d="([MmLlHhVvCcSsQqTtAaZz0-9eE.,\s-]+)"/)||[])[1];if(d)O[s]=d}catch(_){ko++}}));
/* incomplet : montré, mais redemandé la prochaine fois */
if(ko)IM_P=null;else if(c)try{await c.put(IM_SV,new Response(JSON.stringify(O),{headers:{'content-type':'application/json'}}))}catch(_){}return O})();
function imLogo(s,n){const m=imMarque(n);if(!m)return;imLogos().then(O=>{const d=O[m[0]];if(!d||!s.isConnected)return;const N='http://www.w3.org/2000/svg',v=document.createElementNS(N,'svg'),p=document.createElementNS(N,'path');v.setAttribute('viewBox','0 0 24 24');v.setAttribute('aria-hidden','true');p.setAttribute('d',d);p.setAttribute('fill','#fff');v.append(p);s.replaceChildren(v);s.classList.add('immq');s.style.setProperty('--mq',m[1])}).catch(()=>{})}
