/* القصر : les animaux de la maison (demande d’Othman, 28/12/2026). La chouette de l’Académie, le chat du journal, le cheval du carnet, le faucon des jeux, le chien de la khazna et l’écureuil de l’argent.
   - Pièces peintes poil par poil par tools/betes.cjs (qasr/*.webp), articulées ici en SVG, animées par qasr.css. Rien ne part du téléphone. Leurs noms, leurs gestes gagnés et leur page : js/62-dar.js.
   - Ils ne bougent que s’ils sont à l’écran (classe « vu ») ; sous une fenêtre ouverte, ils s’arrêtent (qasr.css).
   - Ils ne reprochent jamais rien : ni une absence, ni une mauvaise réponse. */
let _qsN=0;
const QS_OBS=new IntersectionObserver(L=>L.forEach(e=>e.target.classList.toggle('vu',e.isIntersecting)));
const qsNuit=()=>alMoment(new Date().getHours())==='nuit';
/* un animal : un bouton qui contient le dessin ; b._fait(geste, durée) joue un geste puis revient au repos */
function qsBete(cl,nom,svg,touche){const b=el('button','qs '+cl);b.type='button';b.setAttribute('aria-label',nom);b.innerHTML=svg;let t=0;
b._fait=(g,ms)=>{clearTimeout(t);delete b.dataset.g;void b.offsetWidth;/* rejoue le même geste */b.dataset.g=g;t=setTimeout(()=>{delete b.dataset.g},ms)};
b.onclick=e=>{e.stopPropagation();b.classList.toggle('nuit',qsNuit());if(!drTouche(b)&&!drGeste(b))touche(b)};b.classList.toggle('nuit',qsNuit());QS_OBS.observe(b);return b}
/* ses yeux suivent le doigt */
addEventListener('pointermove',e=>document.querySelectorAll('.qs.vu').forEach(b=>{const r=b.getBoundingClientRect(),x=e.clientX-r.left-r.width*(b._ox||.5),y=e.clientY-r.top-r.height*.35,d=Math.hypot(x,y)||1,k=Math.min(1,d/70);b.style.setProperty('--qx',(x/d*k*4).toFixed(1)+'px');b.style.setProperty('--qy',(y/d*k*3).toFixed(1)+'px')}),{passive:true});

/* pièces peintes par tools/betes.cjs, chacune à sa place dans le dessin */
const QS_P={'cheval-queue':[201.6,82,47,152.2],'cheval-tete':[9.2,2.4,50.8,73.2],'cheval-corps':[44.2,12,181.4,230.2],'cheval-paupiere':[35.2,29.8,11,9],'cheval-paupiere-bas':[21.2,193.2,10.6,9],'cheval-broute':[5,74.6,244,168.4],'cheval-galop':[6.4,30.2,244,211.4],'vol-aile-g':[21.4,4.6,183.8,139.8],'vol-aile-d':[177,8.4,115.4,108.2],'vol-corps':[28.6,103.4,241.8,98.4],'vol-basse-g':[130.2,123.6,138.2,138.2],'vol-basse-d':[220,143.6,73.6,87.2],'faucon-pli-g':[38.6,69.6,109.6,112.6],'faucon-pli-d':[162.6,71.2,42,82.4],'faucon-tete':[113.2,-0.2,89.4,63.2],'faucon-corps':[-0.8,50.2,196.2,188.4],'ecureuil-queue':[0,20.5,92.5,154.75],'ecureuil-bras':[94,95.75,60.75,39.25],'ecureuil-gland':[138.25,92,37,50.25],'ecureuil-doigts':[161.25,119.25,12.5,15.25],'ecureuil-loin':[144,92.5,28.75,41.75],'ecureuil-corps':[53.5,68.5,104.5,124],'ecureuil-oreille-g':[101.5,0,29,48],'ecureuil-oreille-d':[137.5,0.5,20,40.75],'ecureuil-oeil-g':[121.5,54.5,12.75,13.25],'ecureuil-oeil-d':[159.25,55.25,6,12.25],'ecureuil-tete':[97.25,29.25,73,66.5],'ecureuil-paupiere-g':[116.75,48.75,23.75,25.75],'ecureuil-paupiere-d':[156.75,51.25,9.75,20.75],'ecureuil-gland-bas':[139.5,149.75,42.5,40.75],'ecureuil-main':[129.25,152.25,29.5,24.25],'ecureuil-penche':[53.5,26.5,141.5,166],'ecureuil-dort':[53.5,26.5,142,166],'bouma-aile-g':[-51.8,10.92,85.4,122.36],'bouma-aile-d':[112.56,11.48,90.16,123.76],'bouma-pli-g':[7.56,78.68,34.16,87.08],'bouma-pli-d':[103.88,73.36,50.68,104.44],'bouma-corps':[16.24,63.56,134.68,154.84],'bouma-noeud':[42,82.32,48.44,26.6],'bouma-tete':[15.4,1.4,118.44,89.6],'bouma-paupiere-g':[32.48,32.2,33.32,29.96],'bouma-paupiere-d':[80.64,32.2,33.32,29.96],'bouma-lunettes':[17.64,27.72,113.96,42.28],'bouma-joie':[13.44,29.4,122.92,57.96],'bouma-nuque':[15.4,1.4,118.44,89.6],'bouma-visage':[21.28,20.16,105.28,68.88],'chat-grelot':[61.8,108.3,18.6,27.3],'chat-patte':[7.8,145.5,60.3,42.3],'chat-bras':[0.6,102.9,66.9,72.3],'chat-bout':[165.9,167.4,73.8,40.2],'chat-corps':[26.1,59.4,241.2,139.2],'chat-oreille-g':[31.2,1.2,37.8,48],'chat-oreille-d':[92.1,4.5,40.2,46.2],'chat-tete':[26.1,21.9,111,94.2],'chat-rire':[15.6,21.9,121.5,91.2],'chat-paupiere-g':[42.6,47.4,28.5,26.1],'chat-paupiere-d':[81.6,48.6,28.5,26.1],'chat-oreille-dort':[4.8,95.4,37.5,41.4],'chat-dort':[19.8,59.7,141.3,138.9],'chat-oeil-nuit':[75.6,120.3,24.9,23.7],'chien-queue':[95.25,136.5,47.5,50.5],'chien-cadenas':[48.75,90.5,14,17.75],'chien-corps':[3.75,58,107.25,154],'chien-oreille-g':[5.5,3,28.75,50],'chien-oreille-d':[77.5,2.75,28.75,50.25],'chien-tete':[21.75,1.5,68.75,80.5],'chien-gueule':[28,44.75,55.25,39.75],'chien-iris-g':[35.75,23.5,9.75,10],'chien-iris-d':[66.75,23.25,9.75,10],'chien-paupiere-g':[30.5,20.25,19.75,16.75],'chien-paupiere-d':[61.5,20.25,19.75,16.75],'chien-dort':[-10.1,135,165.6,75.6],coffre:[0,0,132,104],perchoir:[0,0,120,26]};
const qsSrc=k=>'qasr/'+k+'.webp',qsI=(k,t)=>{const [x,y,w,h]=QS_P[k];return '<image href="'+qsSrc(k)+'" x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'"'+(t?' transform="'+t+'"':'')+'/>'};

/* ---------- la chouette, découpée dans les images d’Othman (debout, avec lunettes, ailes levées) ---------- */
function qsBoumaTete(){const i='qb'+(++_qsN),oeil=(x,u,v)=>'<g class="qpu"><circle cx="'+x+'" cy="47" r="6.800" fill="#2b1a10"/><circle cx="'+u+'" cy="'+v+'" r="1.900" fill="#fff" opacity=".95"/><circle cx="'+(x+3.300)+'" cy="51.200" r=".9" fill="#a08a78"/></g>';
return '<defs><clipPath id="'+i+'o"><circle cx="49.600" cy="47" r="10.300"/><circle cx="96" cy="47" r="10.300"/></clipPath><clipPath id="'+i+'h"><path d="M21 82L16.500 70L16 59L17.600 45L20.400 34L26.600 25L35.600 18L43.400 11.800L54.600 7.600L71.400 5.600L88.200 7L99.400 10.400L107.800 15.400L117.600 22.400L124.600 29.400L128.200 39L131.300 50.400L131.900 61.600L130.800 73L127 82L100 92L46 92Z"/></clipPath></defs>'
+qsI('bouma-tete')+'<g clip-path="url(#'+i+'o)">'+oeil(50.4,47.2,43.300)+oeil(95.5,91.900,43.600)+'</g><g class="qli">'+qsI('bouma-paupiere-g')+qsI('bouma-paupiere-d')+'</g><g class="qlu">'+qsI('bouma-lunettes')+'</g><g class="qjo">'+qsI('bouma-joie')+'</g>'
/* le grand tour de tête : la nuque, et le visage qui sort d’un côté et revient de l’autre */
+'<g class="qnu">'+qsI('bouma-nuque')+'<g clip-path="url(#'+i+'h)"><g class="qvi">'+qsI('bouma-visage')+'</g></g></g>'}
function qsBoumaSvg(){return '<svg viewBox="0 0 162 218" aria-hidden="true"><g class="qtt"><g class="qag">'+qsI('bouma-aile-g')+'</g><g class="qco"><g class="qpg">'+qsI('bouma-pli-g')+'</g>'+qsI('bouma-corps')+'<g class="qpd">'+qsI('bouma-pli-d')+'</g></g><g class="qad">'+qsI('bouma-aile-d')+'</g><g class="qte">'+qsBoumaTete()+'</g>'+qsI('bouma-noeud')+'</g></svg>'}
const QS_BG=[['tour',1700],['gonfle',1300],['penche',1600],['content',1700]];
function qsBouma(cl){let n=0;return qsBete('qsb '+(cl||''),'بومة الأكاديمية',qsBoumaSvg(),b=>b._fait(...QS_BG[n++%QS_BG.length]))}
/* perchée parmi les livres, au-dessus de la carte du jour */
function qsRayon(p){const d=el('div','qsr');d.innerHTML='<img class="qsl" src="'+qsSrc('livres')+'" alt=""><img class="qsp" src="'+qsSrc('pile')+'" alt="">';d.append(qsBouma());p.appendChild(d)}
/* en tête d’une page de l’Académie : lunettes pour une leçon */
function qsTete(h,k){const b=qsBouma('pt');h.appendChild(b);if(k==='lecon'||k==='apl')setTimeout(()=>b.classList.add('lit'),450)}
/* bonne réponse : elle fête ; mauvaise : elle penche la tête, sans rien reprocher. .ok et .ko sont posés par le clic lui-même */
document.addEventListener('click',e=>{const o=e.target.closest&&e.target.closest('.gmo');if(!o)return;const ok=o.classList.contains('ok');if(!ok&&!o.classList.contains('ko'))return;const w=o.closest('.acp')||$('#pv');w.querySelectorAll('.qsb').forEach(b=>b._fait(ok?'content':'penche',ok?1700:1600))});

/* ---------- le chat ---------- */
/* découpé dans trois images données par Othman (éveillé, endormi, bâillant) : elles se superposent au pixel près, on passe de l’une à l’autre en fondu. Repère : 270×210 */
function qsChatTete(){const i='qc'+(++_qsN),oeil=(x,y,u,v)=>'<g class="qpu"><ellipse cx="'+x+'" cy="'+y+'" rx="3.800" ry="5.500" fill="#14170d"/><circle cx="'+u+'" cy="'+v+'" r="1.500" fill="#fff"/></g>';
return '<clipPath id="'+i+'"><ellipse cx="56.600" cy="60.300" rx="7.500" ry="6.700"/><ellipse cx="96.600" cy="62.300" rx="7.700" ry="7"/></clipPath>'+qsI('chat-tete')+'<g clip-path="url(#'+i+')">'+oeil(56.8,60,55,57.3)+oeil(96.3,61.8,93.8,59.7)+'</g><g class="qpp">'+qsI('chat-paupiere-g')+qsI('chat-paupiere-d')+'</g><g class="qri">'+qsI('chat-rire')+'</g><g class="qo o0">'+qsI('chat-oreille-g')+'</g><g class="qo o1">'+qsI('chat-oreille-d')+'</g>'}
function qsChatSvg(){return '<svg viewBox="0 0 270 210" aria-hidden="true"><defs><radialGradient id="qco"><stop offset="0" stop-color="#1c0f04" stop-opacity=".6"/><stop offset="1" stop-color="#1c0f04" stop-opacity="0"/></radialGradient></defs>'
+'<ellipse cx="140" cy="197" rx="130" ry="10" fill="url(#qco)"/><g class="qdo">'+qsI('chat-corps')+'<g class="qpb">'+qsI('chat-patte')+'</g><g class="qbr">'+qsI('chat-bras')+'</g><g class="qgr">'+qsI('chat-grelot')+'</g>'
/* l’avant endormi se pose par-dessus : l’arrière est le même dans les deux images */
+'<g class="qso">'+qsI('chat-dort')+'<g class="qod">'+qsI('chat-oreille-dort')+'</g><g class="qon">'+qsI('chat-oeil-nuit')+'</g></g><g class="qqu">'+qsI('chat-bout')+'</g><g class="qtc"><g class="qtr">'+qsChatTete()+'</g></g></g>'
+'<g class="qzz" fill="#fdf3dc" font-family="sans-serif" font-weight="700" direction="ltr"><text x="44" y="76" font-size="16">z</text><text x="54" y="58" font-size="21">z</text><text x="46" y="37" font-size="26">z</text></g></svg>'}
const QS_CG=[['leve',5200],['baille',4200],['patte',5200],['ronron',5600]];
/* il dort sur le journal ; on le touche, il se réveille un moment puis se rendort. La nuit, il n’ouvre qu’un œil. */
function qsChat(){let n=0;const b=qsBete('qsc','قط الجريدة',qsChatSvg(),b=>qsNuit()?b._fait('oeil',2600):b._fait(...QS_CG[n++%QS_CG.length]));b._ox=.28;return b}

/* paupière dessinée par-dessus un œil peint : fermée la nuit, et pour cligner */
const qsPau=(x,y,rx,ry,c)=>'<g class="qpa"><ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+c+'"/><path d="M'+(x-rx*.85)+' '+(y+1)+'q'+rx*.85+' '+ry*.7+' '+rx*1.7+' 0" fill="none" stroke="#1d0e05" stroke-width="1.900" stroke-linecap="round"/></g>';
const qsTour=(L,n)=>b=>b._fait(...L[(b._n=(b._n||0)+1,b._n-1)%n]);

/* ---------- le chien de garde, découpé dans les images d’Othman (assis, gueule ouverte, couché) ---------- */
const qsChienTete='<g class="qdt">'+qsI('chien-tete')+'<g class="qiv">'+qsI('chien-iris-g')+qsI('chien-iris-d')+'</g><g class="qdp">'+qsI('chien-paupiere-g')+qsI('chien-paupiere-d')+'</g><g class="qgu">'+qsI('chien-gueule')+'</g><g class="qoc g">'+qsI('chien-oreille-g')+'</g><g class="qoc d">'+qsI('chien-oreille-d')+'</g></g>';
const qsChienSvg=()=>'<svg viewBox="0 0 145 212" aria-hidden="true"><g class="qas"><g class="qdq">'+qsI('chien-queue')+'</g><g class="qco">'+qsI('chien-corps')+'<g class="qca">'+qsI('chien-cadenas')+'</g></g>'+qsChienTete+'</g><g class="qdc">'+qsI('chien-dort')+'</g></svg>';
const QS_DG=[['penche',1700],['queue',1900],['aboie',1500]];
/* au-dessus des quatre khaznat, à côté du coffre */
function qsGarde(p){const d=el('div','qsg');d.innerHTML='<img class="qsk" src="'+qsSrc('coffre')+'" alt="">';d.append(qsBete('qsd','كلب الخزنة',qsChienSvg(),qsTour(QS_DG,3)));p.appendChild(d)}
/* mauvais code à l’entrée : il sort la tête derrière le champ et aboie, sans bruit ; il ne sait rien du code */
function qsAboie(f){f.querySelectorAll('.qsv').forEach(x=>x.remove());const d=el('div','qsv');d.setAttribute('aria-hidden','true');d.innerHTML='<div class="qs qsd vu" data-g="aboie">'+qsChienSvg().replace(/viewBox="[^"]*"/,'viewBox="0 -6 116 94"')+'</div>';f.prepend(d);setTimeout(()=>d.remove(),2600)}

/* ---------- l’écureuil, découpé dans les images d’Othman (debout avec son gland, penché, endormi dans sa queue) ---------- */
const qsEcuTete='<g class="qet"><g class="qeo g">'+qsI('ecureuil-oreille-g')+'</g><g class="qeo d">'+qsI('ecureuil-oreille-d')+'</g>'+qsI('ecureuil-tete')+'<g class="qey">'+qsI('ecureuil-oeil-g')+qsI('ecureuil-oeil-d')+'</g><g class="qel">'+qsI('ecureuil-paupiere-g')+qsI('ecureuil-paupiere-d')+'</g></g>';
/* debout (.qeh), penché sur le gland qui s’enfonce (.qep, le sol le coupe) ou endormi (.qed) ; la queue du fond sert aux deux premiers */
function qsEcuSvg(){const i='qe'+(++_qsN);return '<svg viewBox="0 0 196 193" aria-hidden="true"><clipPath id="'+i+'"><path d="M100 0H230V186Q165 196 100 186Z"/></clipPath><g class="qeq">'+qsI('ecureuil-queue')+'</g><g class="qeh"><g class="qco">'+qsI('ecureuil-corps')+'</g><g class="qem">'+qsI('ecureuil-loin')+'</g>'+qsEcuTete+'<g class="qgl">'+qsI('ecureuil-gland')+'</g><g class="qem">'+qsI('ecureuil-doigts')+'</g><g class="qeb">'+qsI('ecureuil-bras')+'</g></g><g class="qep">'+qsI('ecureuil-penche')+'<g clip-path="url(#'+i+')"><g class="qgb">'+qsI('ecureuil-gland-bas')+'</g></g><path class="qmt" d="M128 191Q134 181 145 180Q152 173 163 175Q173 173 180 181Q190 183 195 191Q162 196 128 191Z" fill="#7d4f2a" stroke="#3f2412" stroke-width="1.200" stroke-linejoin="round"/><g class="qeb">'+qsI('ecureuil-main')+'</g></g><g class="qed">'+qsI('ecureuil-dort')+'</g></svg>'}
const QS_EG=[['grignote',1900],['guette',2000],['cache',2600]];
const qsEcureuil=cl=>qsBete('qse '+(cl||''),'سنجاب الفلوس',qsEcuSvg(),qsTour(QS_EG,3));
/* il a mis de l’argent de côté : l’écureuil enterre son gland */
const qsCache=()=>document.querySelectorAll('#pv .pvc .qse').forEach(b=>b._fait('cache',2600));

/* ---------- le faucon, découpé dans les images d’Othman (perché, en vol ailes levées, en vol ailes baissées) ---------- */
const qsFauTete=()=>{const i='qf'+(++_qsN),I='M159.800 15.800L161.600 14L164.200 13.800L168 14.400L171.800 16L173.600 18.400V20.800L172.200 23.400L170 25.200L167 26.200L164.200 26L161.600 24.600L159.800 22.400L158.800 19.800V17.600Z';return '<g class="qft">'+qsI('faucon-tete')+'<clipPath id="'+i+'"><path d="'+I+'"/></clipPath><g clip-path="url(#'+i+')"><g class="qfo"><circle cx="166.300" cy="18" r="5.400" fill="#0b0a10"/><circle cx="165.600" cy="17" r="1.300" fill="#fff"/></g></g><g class="qfp"><path d="'+I+'" fill="#3d4056" stroke="#3d4056"/><path d="M158.800 20.500Q166 26.500 173.600 21" fill="none" stroke="#0b0a10" stroke-width="1.700" stroke-linecap="round"/></g></g>'};
/* en vol : deux paires d’ailes, levées et baissées ; chacune s’aplatit vers son épaule et passe la main à l’autre */
const qsVolG=()=>'<g class="qwh l">'+qsI('vol-aile-d')+'</g><g class="qwb l">'+qsI('vol-basse-d')+'</g>'+qsI('vol-corps')+'<g class="qwh">'+qsI('vol-aile-g')+'</g><g class="qwb">'+qsI('vol-basse-g')+'</g>';
/* ailes ouvertes sur le perchoir (.qag .qad) : celles du vol, ramenées à ses épaules ; .qfv : il quitte le perchoir */
function qsFauSvg(){return '<svg viewBox="0 0 204 242" aria-hidden="true">'+qsI('perchoir','translate(82 214)')+'<g class="qtt"><g class="qad">'+qsI('vol-aile-d','translate(4.500 -14.200) scale(.85)')+'</g><g class="qpd">'+qsI('faucon-pli-d')+'</g><g class="qco">'+qsI('faucon-corps')+'<g class="qpg">'+qsI('faucon-pli-g')+'</g></g><g class="qag">'+qsI('vol-aile-g','translate(-24.200 -17.300) scale(.85)')+'</g>'+qsFauTete()+'</g><g class="qfv"><g transform="translate(-20 30) scale(.8)">'+qsVolG()+'</g></g></svg>'}
const QS_FG=[['regarde',2200],['ailes',1700],['penche',1500]];
function qsPerche(p){const d=el('div','qsh');d.append(qsBete('qsf','صقر الألعاب',qsFauSvg(),qsTour(QS_FG,3)));p.appendChild(d)}
/* il traverse l’écran quand on ouvre un build ou un counter ; un redessin de la même page ne le relance pas */
let _qsV='';
function qsVol(k){if(k===_qsV)return;_qsV=k;if(!k||matchMedia('(prefers-reduced-motion:reduce)').matches)return;const o=$('#pv');o.querySelectorAll('.qsw').forEach(x=>x.remove());const d=el('div','qsw');d.setAttribute('aria-hidden','true');d.innerHTML='<div><svg viewBox="0 0 307 205">'+qsVolG()+'</svg></div>';o.appendChild(d);setTimeout(()=>d.remove(),2300)}

/* ---------- le cheval, au crayon dans le carnet ---------- */
/* découpé dans les dessins au crayon d’Othman : debout (.qjd), la tête au sol (.qjb, sa façon de dormir aussi) ou au galop (.qjg) */
const qsChevTete='<g class="qht">'+qsI('cheval-tete')+'<g class="qhp">'+qsI('cheval-paupiere')+'</g></g>';
const qsChevSvg=()=>'<svg viewBox="0 0 251 246" aria-hidden="true"><g class="qjd"><g class="qhq">'+qsI('cheval-queue')+'</g>'+qsI('cheval-corps')+qsChevTete+'</g><g class="qjb">'+qsI('cheval-broute')+'<g class="qhp">'+qsI('cheval-paupiere-bas')+'</g></g><g class="qjg">'+qsI('cheval-galop')+'</g></svg>';
const QS_HG=[['hoche',1700],['secoue',1300],['queue',1700],['broute',3200]];
const qsCheval=petit=>qsBete('qsj '+(petit?'pt':''),'حصان اليوميات',petit?'<svg viewBox="4 -4 136 106" aria-hidden="true">'+qsI('cheval-corps')+qsChevTete+'</svg>':qsChevSvg(),qsTour(QS_HG,petit?2:4));
/* il dresse la tête quand on commence à écrire */
let _qsE=0;
document.addEventListener('input',e=>{if(!e.target.classList||!e.target.classList.contains('jrta')||Date.now()-_qsE<15000)return;_qsE=Date.now();const b=$('#pv .jrh .qsj');if(b)b._fait('hoche',1700)});
