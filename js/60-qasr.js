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
const QS_P={'chat-nez':[-10,4,20,18],'chat-oeil':[-16,-16,32,30],'bouma-bec':[88,78,24,32],'bouma-iris':[-23,-23,46,46],'bouma-pupille':[-14,-14,28,28],noeud:[68,114,64,34],grelot:[160,108,74,44],'chien-nez':[-13,2,26,18],'chien-oeil':[-11,-11,22,22],'chien-gueule':[-22,14,44,44],'chien-collier':[60,96,80,46],coffre:[0,0,132,104],gland:[-14,-17,28,34],souche:[50,178,122,52],perchoir:[0,0,120,26],'chat-corps':[0,40,232,104],'chat-pied':[40,108,82,34],'chat-poitrail':[150,56,76,86],'chat-patte':[156,106,86,38],'chat-queue':[-4,104,66,88],'chat-oreille':[-50,-58,56,52],'chat-tete':[-54,-44,108,88],'bouma-corps':[24,84,152,134],'bouma-aile':[20,102,56,112],'bouma-serre':[-20,-28,40,40],'bouma-tete':[20,6,160,130],'bouma-visage':[28,22,144,112],'bouma-paupiere':[-25,-25,50,50],'chien-queue':[150,96,58,108],'chien-corps':[22,92,156,140],'chien-pattes':[66,146,68,84],'chien-tete':[-56,-50,112,104],'chien-oreille':[-54,-46,44,78],'ecureuil-queue':[-8,4,116,186],'ecureuil-corps':[62,92,92,102],'ecureuil-pied':[80,164,74,28],'ecureuil-tete':[-42,-36,92,72],'ecureuil-oreille':[-32,-62,34,44],'ecureuil-bras':[100,104,56,38],'faucon-corps':[28,54,104,174],'faucon-aile':[22,70,52,140],'faucon-tete':[-34,-36,84,76],'faucon-serre':[-16,-14,32,30],'vol-corps':[0,40,270,90],'vol-aile':[40,-20,150,110],'cheval-corps':[80,60,176,160],'cheval-tete':[20,8,134,136],'cheval-queue':[214,74,52,128]};
const qsSrc=k=>'qasr/'+k+'.webp',qsI=(k,t)=>{const [x,y,w,h]=QS_P[k];return '<image href="'+qsSrc(k)+'" x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'"'+(t?' transform="'+t+'"':'')+'/>'};

/* ---------- la chouette ---------- */
function qsBoumaSvg(){const i='qb'+(++_qsN),H='M34 18C44 29 58 35 73 34Q100 27 127 34C142 35 156 29 166 18C168 36 164 52 166 70C168 102 138 125 100 125C62 125 32 102 34 70C36 52 32 36 34 18Z';
const oeil=x=>'<g transform="translate('+x+' 79)"><g clip-path="url(#'+i+'o)">'+qsI('bouma-iris')+'<g class="qpu">'+qsI('bouma-pupille')+'</g><ellipse cx="-6" cy="-7.500" rx="4.600" ry="4" fill="#fff" opacity=".95"/><circle cx="6.500" cy="7" r="2" fill="#fff" opacity=".6"/><g class="qli">'+qsI('bouma-paupiere')+'</g></g></g>';
return '<svg viewBox="0 0 200 222" aria-hidden="true"><defs><clipPath id="'+i+'h"><path d="'+H+'"/></clipPath><clipPath id="'+i+'o"><circle r="20.500"/></clipPath><linearGradient id="'+i+'l" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff0b8"/><stop offset=".45" stop-color="#d9a441"/><stop offset="1" stop-color="#8a5a14"/></linearGradient><radialGradient id="'+i+'v" cx=".3" cy=".2" r=".9"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset=".45" stop-color="#fff" stop-opacity=".04"/></radialGradient></defs>'
+'<g class="qtt"><g class="qco">'+qsI('bouma-corps')+'</g><g class="qag">'+qsI('bouma-aile')+'</g><g class="qad">'+qsI('bouma-aile','matrix(-1 0 0 1 200 0)')+'</g>'+qsI('bouma-serre','translate(80 208)')+qsI('bouma-serre','translate(120 208)')
+qsI('noeud','translate(0 9)')+'<g class="qte">'+qsI('bouma-tete')+'<g clip-path="url(#'+i+'h)"><g class="qvi">'+qsI('bouma-visage')+oeil(71)+oeil(129)
+'<path class="qjo" d="M54 84Q71 64 88 84M112 84Q129 64 146 84" fill="none" stroke="#2a1407" stroke-width="4.500" stroke-linecap="round"/>'+qsI('bouma-bec')
/* lunettes de laiton, comme celles d’Alfred */
+'<g class="qlu" fill="none" stroke-linecap="round"><circle cx="71" cy="80" r="25" fill="url(#'+i+'v)"/><circle cx="129" cy="80" r="25" fill="url(#'+i+'v)"/>'+[['#2a1407',4.600],['url(#'+i+'l)',2.800]].map(([c,w])=>'<path d="M46 80a25 25 0 1 0 50 0a25 25 0 1 0-50 0M104 80a25 25 0 1 0 50 0a25 25 0 1 0-50 0M95 75q5-4.500 10 0M46.500 75L33 70M153.500 75L167 70" stroke="'+c+'" stroke-width="'+w+'"/>').join('')+'</g></g></g></g></g></svg>'}
const QS_BG=[['tour',1700],['gonfle',1300],['penche',1600],['content',1700]];
function qsBouma(cl){let n=0;return qsBete('qsb '+(cl||''),'بومة الأكاديمية',qsBoumaSvg(),b=>b._fait(...QS_BG[n++%QS_BG.length]))}
/* perchée parmi les livres, au-dessus de la carte du jour */
function qsRayon(p){const d=el('div','qsr');d.innerHTML='<img class="qsl" src="'+qsSrc('livres')+'" alt=""><img class="qsp" src="'+qsSrc('pile')+'" alt="">';d.append(qsBouma());p.appendChild(d)}
/* en tête d’une page de l’Académie : lunettes pour une leçon */
function qsTete(h,k){const b=qsBouma('pt');h.appendChild(b);if(k==='lecon'||k==='apl')setTimeout(()=>b.classList.add('lit'),450)}
/* bonne réponse : elle fête ; mauvaise : elle penche la tête, sans rien reprocher. .ok et .ko sont posés par le clic lui-même */
document.addEventListener('click',e=>{const o=e.target.closest&&e.target.closest('.gmo');if(!o)return;const ok=o.classList.contains('ok');if(!ok&&!o.classList.contains('ko'))return;const w=o.closest('.acp')||$('#pv');w.querySelectorAll('.qsb').forEach(b=>b._fait(ok?'content':'penche',ok?1700:1600))});

/* ---------- le chat ---------- */
function qsChatSvg(){const oeil=(s,k)=>'<g transform="translate('+17.5*s+' -1)"><g class="qe e'+k+'">'+qsI('chat-oeil',s<0?'scale(-1 1)':'')+'<g class="qpu"><ellipse rx="4.900" ry="8" cx="'+.5*s+'" fill="#0b0704"/></g><ellipse cx="-3.200" cy="-4.500" rx="2.700" ry="2.400" fill="#fff" opacity=".95"/><circle cx="3.600" cy="4" r="1.200" fill="#fff" opacity=".6"/></g><path class="qf f'+k+'" d="M'+-10.5*s+' 1Q'+-2*s+' 8.500 '+10.5*s+' -.5" fill="none" stroke="#2a0f05" stroke-width="2.800" stroke-linecap="round"/></g>';
return '<svg viewBox="0 0 270 192" aria-hidden="true"><defs><radialGradient id="qco"><stop offset="0" stop-color="#1c0f04" stop-opacity=".6"/><stop offset="1" stop-color="#1c0f04" stop-opacity="0"/></radialGradient></defs>'
+'<ellipse cx="126" cy="137" rx="122" ry="8" fill="url(#qco)"/><g class="qqu">'+qsI('chat-queue')+'</g><g class="qdo">'+qsI('chat-corps')+qsI('chat-pied')+'</g>'
/* poitrail et collier : montent avec la tête */
+'<g class="qcu">'+qsI('chat-poitrail')+'</g><g class="qp pa">'+qsI('chat-patte','translate(-8 -1)')+'</g><g class="qtc qcl">'+qsI('grelot','translate(0 9)')+'</g><g class="qp pb">'+qsI('chat-patte','translate(6 0)')+'</g>'
+'<g class="qtc"><g transform="translate(197 95)"><g class="qtr"><g class="qo o0">'+qsI('chat-oreille')+'</g><g class="qo o1">'+qsI('chat-oreille','scale(-1 1)')+'</g>'+qsI('chat-tete')+oeil(-1,0)+oeil(1,1)
+'<g class="qba"><path d="M-9.500 19Q0 14 9.500 19Q12 31 0 33.500Q-12 31 -9.500 19Z" fill="#5a1512" stroke="#2a0f05" stroke-width="1.800"/><path d="M-6 28.500Q0 21 6 28.500Q3.500 32.300 0 32.500Q-3.500 32.300 -6 28.500Z" fill="#e9807c"/><path d="M0 24.500v6" stroke="#b9504e" stroke-width="1"/><path d="M-7 18.300l1.700 5.700 2-5.900M7 18.300l-1.700 5.700-2-5.900" fill="#fffdf4"/></g>'
+'<path class="qmo" d="M0 16v4M-10.500 20.500Q-5 26.500 0 20Q5 26.500 10.500 20.500" fill="none" stroke="#4a1d0c" stroke-width="1.900" stroke-linecap="round"/>'+qsI('chat-nez')
+'<path d="M-13 18Q-32 12 -52 14M-13 20.500Q-32 20 -51 25M-12 23Q-28 27 -43 34M13 18Q32 12 52 14M13 20.500Q32 20 51 25M12 23Q28 27 43 34" fill="none" stroke="#fffaf0" stroke-width=".9" stroke-linecap="round" opacity=".92"/></g></g></g>'
+'<g class="qzz" fill="#fdf3dc" font-family="sans-serif" font-weight="700" direction="ltr"><text x="238" y="58" font-size="16">z</text><text x="248" y="40" font-size="21">z</text><text x="240" y="19" font-size="26">z</text></g></svg>'}
const QS_CG=[['leve',5200],['baille',5200],['patte',5200],['ronron',5600]];
/* il dort sur le journal ; on le touche, il se réveille un moment puis se rendort. La nuit, il n’ouvre qu’un œil. */
function qsChat(){let n=0;const b=qsBete('qsc','قط الجريدة',qsChatSvg(),b=>qsNuit()?b._fait('oeil',2600):b._fait(...QS_CG[n++%QS_CG.length]));b._ox=.73;return b}

/* paupière dessinée par-dessus un œil peint : fermée la nuit, et pour cligner */
const qsPau=(x,y,rx,ry,c)=>'<g class="qpa"><ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+c+'"/><path d="M'+(x-rx*.85)+' '+(y+1)+'q'+rx*.85+' '+ry*.7+' '+rx*1.7+' 0" fill="none" stroke="#1d0e05" stroke-width="1.900" stroke-linecap="round"/></g>';
const qsTour=(L,n)=>b=>b._fait(...L[(b._n=(b._n||0)+1,b._n-1)%n]);

/* ---------- le chien de garde (aïdi de l’Atlas) ---------- */
const qsGueule='<g class="qgu">'+qsI('chien-gueule')+'</g>';
const qsChienTete='<g class="qdt"><g transform="translate(100 74)">'+qsI('chien-tete')+qsI('chien-oeil','translate(-17 -4)')+qsI('chien-oeil','translate(17 -4)')+[-17,17].map(x=>'<g class="qpu"><circle cx="'+(x-2)+'" cy="-6.500" r="2" fill="#fff"/><circle cx="'+(x+2.500)+'" cy="-1.500" r=".9" fill="#fff" opacity=".7"/></g>').join('')+qsPau(-17,-4,9,8.500,'#d8a368')+qsPau(17,-4,9,8.500,'#d8a368')+'<path class="qmo" d="M0 17v5M-11 23Q-5 28 0 22Q5 28 11 23" fill="none" stroke="#3a2212" stroke-width="1.900" stroke-linecap="round"/>'+qsGueule+qsI('chien-nez')+'<g class="qoc g">'+qsI('chien-oreille')+'</g><g class="qoc d">'+qsI('chien-oreille','scale(-1 1)')+'</g></g></g>';
const qsChienSvg=()=>'<svg viewBox="20 24 190 206" aria-hidden="true"><g class="qdq">'+qsI('chien-queue')+'</g><g class="qco">'+qsI('chien-corps')+qsI('chien-pattes')+'</g><g>'+qsI('chien-collier','translate(0 8)')+'</g>'+qsChienTete+'</svg>';
const QS_DG=[['penche',1700],['queue',1900],['aboie',1500]];
/* au-dessus des quatre khaznat, à côté du coffre */
function qsGarde(p){const d=el('div','qsg');d.innerHTML='<img class="qsk" src="'+qsSrc('coffre')+'" alt="">';d.append(qsBete('qsd','كلب الخزنة',qsChienSvg(),qsTour(QS_DG,3)));p.appendChild(d)}
/* mauvais code à l’entrée : il sort la tête derrière le champ et aboie, sans bruit ; il ne sait rien du code */
function qsAboie(f){f.querySelectorAll('.qsv').forEach(x=>x.remove());const d=el('div','qsv');d.setAttribute('aria-hidden','true');d.innerHTML='<div class="qs qsd vu" data-g="aboie"><svg viewBox="38 24 124 98">'+qsChienTete+'</svg></div>';f.prepend(d);setTimeout(()=>d.remove(),2600)}

/* ---------- l’écureuil ---------- */
const qsEcuSvg=()=>'<svg viewBox="-2 2 180 226" aria-hidden="true"><g class="qeq">'+qsI('ecureuil-queue')+'</g>'+qsI('souche')+'<g class="qco">'+qsI('ecureuil-corps')+qsI('ecureuil-pied')+'<g class="qet"><g transform="translate(124 84)"><g class="qeo">'+qsI('ecureuil-oreille')+'</g>'+qsI('ecureuil-tete')+qsPau(8,-6,8.500,8.500,'#dc8d50')+'</g></g><g class="qgl"><g transform="translate(147 118)">'+qsI('gland')+'</g></g><g class="qeb">'+qsI('ecureuil-bras')+'</g></g></svg>';
const QS_EG=[['grignote',1900],['guette',2000],['cache',2600]];
const qsEcureuil=cl=>qsBete('qse '+(cl||''),'سنجاب الفلوس',qsEcuSvg(),qsTour(QS_EG,3));
/* il a mis de l’argent de côté : l’écureuil cache un gland dans la souche */
const qsCache=()=>document.querySelectorAll('#pv .pvc .qse').forEach(b=>b._fait('cache',2600));

/* ---------- le faucon ---------- */
const qsFauSvg=()=>'<svg viewBox="16 8 128 224" aria-hidden="true"><g class="qtt"><g class="qco">'+qsI('faucon-corps')+'<g class="qag">'+qsI('faucon-aile','translate(3 0)')+'</g><g class="qad">'+qsI('faucon-aile','matrix(-1 0 0 1 157 0)')+'</g></g><g class="qft"><g transform="translate(80 54)">'+qsI('faucon-tete')+qsPau(10,-7,8.500,8,'#3a4c5e')+'</g></g></g>'+qsI('perchoir','translate(20 190)')+qsI('faucon-serre','translate(68 192)')+qsI('faucon-serre','translate(92 192)')+'</svg>';
const QS_FG=[['regarde',2200],['ailes',1700],['penche',1500]];
function qsPerche(p){const d=el('div','qsh');d.append(qsBete('qsf','صقر الألعاب',qsFauSvg(),qsTour(QS_FG,3)));p.appendChild(d)}
/* il traverse l’écran quand on ouvre un build ou un counter ; un redessin de la même page ne le relance pas */
let _qsV='';
function qsVol(k){if(k===_qsV)return;_qsV=k;if(!k||matchMedia('(prefers-reduced-motion:reduce)').matches)return;const o=$('#pv');o.querySelectorAll('.qsw').forEach(x=>x.remove());const d=el('div','qsw');d.setAttribute('aria-hidden','true');d.innerHTML='<div><svg viewBox="-4 -24 280 200"><g class="qwl">'+qsI('vol-aile','translate(10 -3)')+'</g>'+qsI('vol-corps')+'<g class="qwp">'+qsI('vol-aile')+'</g></svg></div>';o.appendChild(d);setTimeout(()=>d.remove(),2300)}

/* ---------- le cheval, au crayon dans le carnet ---------- */
const qsChevSvg=v=>'<svg viewBox="'+v+'" aria-hidden="true"><g class="qhq">'+qsI('cheval-queue')+'</g>'+qsI('cheval-corps')+'<g class="qht">'+qsI('cheval-tete')+'</g></svg>';
const QS_HG=[['hoche',1700],['secoue',1300],['queue',1700]];
const qsCheval=petit=>qsBete('qsj '+(petit?'pt':''),'حصان اليوميات',petit?'<svg viewBox="22 6 118 92" aria-hidden="true"><g class="qht">'+qsI('cheval-tete')+'</g></svg>':qsChevSvg('18 4 250 218'),qsTour(QS_HG,petit?2:3));
/* il dresse la tête quand on commence à écrire */
let _qsE=0;
document.addEventListener('input',e=>{if(!e.target.classList||!e.target.classList.contains('jrta')||Date.now()-_qsE<15000)return;_qsE=Date.now();const b=$('#pv .jrh .qsj');if(b)b._fait('hoche',1700)});
