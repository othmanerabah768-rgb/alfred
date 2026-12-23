/* Apparence : le ciel de l’accueil, les icônes au trait et les en-têtes de section. */
/* ---- ciel : suit l’heure du téléphone (nuit, aube, jour, couchant) au-dessus d’une médina dessinée ---- */
const alMoment=h=>h<5||h>=20?'nuit':h<8?'aube':h<17?'jour':'soir';
const AL_CIEL={nuit:['#070d24','#18264f','#41457c','#0c1330','#060a18'],aube:['#233a6b','#a8627c','#f6b98a','#4a3358','#1b1a33'],jour:['#125a78','#3f9aa6','#f2dba6','#2f7474','#0f3a38'],soir:['#2b1f52','#a8415c','#f7a560','#4d2347','#1c1129']};
function alSky(h){const m=alMoment(h==null?new Date().getHours():h),c=AL_CIEL[m],d=el('div','alsky '+m);d.setAttribute('aria-hidden','true');
const S=[[28,34,1.1],[66,70,.8],[104,26,.9],[141,58,1.3],[186,30,.8],[214,84,1],[252,22,1.2],[291,62,.8],[330,36,1.1],[361,88,.9],[48,112,.8],[160,104,.9],[318,118,1]];
const A=m==='nuit'?'<g class="alst3" fill="#fff">'+S.map(([x,y,r],i)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" style="--i:'+i%4+'"/>').join('')+'</g><circle cx="118" cy="142" r="42" fill="#f7ecc9" opacity=".08"/><path transform="translate(38 64)" d="M84 54a25 25 0 1 0 19 39a21 21 0 0 1-19-39z" fill="#f7ecc9"/>'
:m==='aube'?'<circle cx="92" cy="152" r="64" fill="#ffe0b0" opacity=".18"/><circle cx="92" cy="152" r="26" fill="#ffe3b8"/>'
:m==='jour'?'<circle cx="112" cy="146" r="54" fill="#fff3cf" opacity=".16"/><circle cx="112" cy="146" r="22" fill="#fff0c2"/><g fill="#fff" opacity=".3"><path transform="translate(-140 -8)" d="M150 112h64a9 9 0 0 0 0-18h-6a15 15 0 0 0-28-3a11 11 0 0 0-17 7h-13a7 7 0 0 0 0 14z"/><path transform="translate(-125 -96)" d="M300 136h48a7 7 0 0 0 0-14h-5a11 11 0 0 0-21-2h-22a8 8 0 0 0 0 16z"/></g>'
:'<circle cx="100" cy="160" r="70" fill="#ffcf8a" opacity=".2"/><circle cx="100" cy="160" r="30" fill="#ffd79a"/>';
/* créneaux d’un rempart */
const cr=(x,y,n)=>{let s='';for(let i=0;i<n;i++)s+='M'+(x+i*13)+' '+y+'v-7l4-4l4 4v7z';return s};
const L=m==='jour'?0:1,lit=L?'#ffd98a':c[2],w=(x,y)=>'<path d="M'+x+' '+(y+9)+'v-6a3 3 0 0 1 6 0v6z"/>';
d.innerHTML='<svg viewBox="0 0 390 300" preserveAspectRatio="xMidYMax slice"><defs><linearGradient id="alcg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="'+c[0]+'"/><stop offset=".55" stop-color="'+c[1]+'"/><stop offset=".9" stop-color="'+c[2]+'"/></linearGradient></defs><rect width="390" height="300" fill="url(#alcg)"/>'+A
/* loin : collines, minaret carré, terrasses */
+'<g fill="'+c[3]+'"><path d="M0 232q60-30 128-14t120-12t142 8v86H0z" opacity=".55"/><path d="M292 300V150h30v150zM289 150v-6h36v6zM296 144v-22h22v22zM299 122a8 8 0 0 1 16 0zM306 112h2v-14h-2z"/>'+'<path d="'+cr(290,144,3)+'"/><circle cx="307" cy="103" r="2"/><circle cx="307" cy="97" r="1.400"/><path d="M160 300v-74h40v-14h36v22h30v-12h28v78zM322 300v-60h24v-16h30v24h14v52z"/></g>'
+'<g fill="none" stroke="'+c[2]+'" stroke-width="1" opacity=".45"><path d="M298 162h18v26h-18zM298 175l9-13l9 13l-9 13z"/><path d="M298 196h18v20h-18z"/></g>'
/* près : rempart, porte en arc, palmiers */
+'<g fill="'+c[4]+'"><path d="M0 300v-36h232v-14h64v14h94v36z"/><path d="'+cr(4,264,18)+cr(300,264,7)+cr(234,250,5)+'"/><path d="M363 300q4-44-3-82l4-1q9 40 7 83z"/><path d="M362 218q-22-16-38 4q20-9 38-4zM362 218q-12-26-32-20q20 4 32 20zM362 218q-2-28 14-34q-6 16-14 34zM362 218q16-22 34-12q-20 0-34 12zM362 218q22-8 34 12q-16-12-34-12z"/></g>'
+'<path d="M250 300v-18a14 15 0 0 1 28 0v18z" fill="'+(L?'#ffc873':c[3])+'" opacity="'+(L?.8:.7)+'"/>'
+'<g fill="'+lit+'" opacity="'+(L?.85:.35)+'">'+w(172,236)+w(188,252)+w(212,222)+w(242,232)+w(334,250)+w(352,234)+w(303,126)+'</g></svg>';
return d}
/* ---- icônes : les symboles des boutons et des titres deviennent des dessins au trait (icones.css). Le texte ne change pas, donc la recherche, les lecteurs d’écran et les tests lisent la même chose ---- */
const AL_EM=[...'✅➕➖🎯🧠⏳⚠💼♟🎮▶🔔📅🗑🔁🏆🎤✏🔄📓💡⏱📨✉❤⏭🤝📦📖💬➤❌🩹🤖🔎🔍💰🎓⭕♾🧩🔥🔐🔒📸📚📈📉💸👆👁🙈🏅🌐⚔☁🛡🛒🗄🖼🖥🔑📱📤📎📍📋💾👥🏁⚙🧾🧙🚌🗡🔮🔪🏹💚💊👕🏠🎁🔗📊📄📂⚡🎉🗺👤🔼🔽⬅➡📌🌙🔧🛠'];
const AL_EMX=new RegExp('('+AL_EM.join('|')+')\\uFE0F?','gu');
/* ce que l’utilisateur ou l’IA écrit reste tel quel */
const AL_EMNO='.em,.pvom,.pvomd,.pvol,.chb,.alsay,.almood,.agmx,.jrtx,.qrm,.qrtx,.qrx,.ac,.acpb,textarea,input,select,svg,style,script';
function alIcons(root){if(!root||!root.isConnected)return;const e0=root.nodeType===1?root:root.parentNode;if(!e0||e0.closest(AL_EMNO))return;const T=[];if(root.nodeType===3)T.push(root);else{const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);while(w.nextNode())T.push(w.currentNode)}
T.forEach(n=>{const s=n.nodeValue;AL_EMX.lastIndex=0;if(!s||!AL_EMX.test(s)||n.parentNode.closest(AL_EMNO))return;const f=document.createDocumentFragment();let k=0;s.replace(AL_EMX,(a,e,i)=>{if(i>k)f.append(s.slice(k,i));const x=el('span','em',a);x.dataset.e=e;f.append(x);k=i+a.length;return a});if(k<s.length)f.append(s.slice(k));n.replaceWith(f)})}
new MutationObserver(L=>{const S=new Set();L.forEach(m=>m.addedNodes.forEach(n=>{if(n.nodeType===1||n.nodeType===3)S.add(n)}));S.forEach(alIcons)}).observe($('#pv'),{childList:true,subtree:true});
/* ---- en-tête de chaque section : icône et une information utile ---- */
const AL_HD={m:['💰',()=>'compte · dettes · objectifs'],j:['📓',D=>{const n=(D.jr||[]).length;return n?n+(n>1?' pages':' page'):'une ligne suffit'}],p:['📦',()=>'toutes les sections'],r:['🔔',()=>{const n=alRems().length;return n?n+' à venir':'à jour'}],c:['🔐',D=>{const n=(D.docs||[]).length;return n+(n>1?' documents chiffrés':' document chiffré')}],x:['♟',()=>alElo()||'entraînement'],g:['🎮',()=>{const n=((PV.d.gm||{}).L||[]).length;return n?n+(n>1?' jeux':' jeu'):'tips · builds'}],cd:['💼',D=>{const L=D.cand||[],i=L.filter(x=>x.st==='int').length;return L.length?L.length+(L.length>1?' envoyées':' envoyée')+(i?' · '+i+' entretien'+(i>1?'s':''):''):'mail + CV'}],it:['🎤',()=>'entraînement'],q:['📖',D=>D.qr&&D.qr.p?'الصفحة '+qn(D.qr.p)+' من ٦٠٤':'رواية حفص عن عاصم'],ac:['🎓',D=>{const n=Object.keys((D.ac||{}).isor||{}).length;return n?'\u2066'+n+' / 341\u2069 درس':'QHSE · عربية وفرنسية'}],s:['⚙',()=>'Alfred '+BUILD+' · '+pvPad(new Date().getHours())+':'+pvPad(new Date().getMinutes())]};
/* dernier Elo Chess.com connu, s’il y en a un */
function alElo(){const s=((PV.d&&PV.d.cxc||{}).s||[]).slice(-1)[0];if(!s||!s.m)return '';const k=['rapid','blitz','bullet'].find(k=>s.m[k]&&s.m[k].r);return k?k[0].toUpperCase()+k.slice(1)+' '+s.m[k].r:''}
/* page encore vide */
const alVide=(ic,t)=>{const d=el('div','alvide');d.append(el('span','almd',ic),el('div','pvmeta',t));return d};
/* « واش نشري؟ » depuis l’accueil */
const alBuy=re=>pvPanel('🛒 واش نشري؟',p=>pvBuyCard(p,re,PV.d));
