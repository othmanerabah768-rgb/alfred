/* Émulateur seulement : coffre inventé (code essai-123), fausse IA, et ce que seul un vrai téléphone peut montrer (service worker, fichiers). */
addEventListener('DOMContentLoaded',()=>{localStorage.setItem('app-fini','1');/* js/22 arrive après l’écran du code (alReste, js/13) : la fausse IA se pose ensuite */alReste().then(()=>{hdTalk=async m=>{if(/radio/.test(m[m.length-1].t)){/* dix minutes d’un son fabriqué : la radio continue-t-elle écran éteint ? */const h=8000,n=h*600,b=new DataView(new ArrayBuffer(44+n)),W=(o,t)=>[...t].forEach((c,i)=>b.setUint8(o+i,c.charCodeAt(0)));W(0,'RIFF');b.setUint32(4,36+n,true);W(8,'WAVEfmt ');b.setUint32(16,16,true);b.setUint16(20,1,true);b.setUint16(22,1,true);b.setUint32(24,h,true);b.setUint32(28,h,true);b.setUint16(32,1,true);b.setUint16(34,8,true);W(36,'data');b.setUint32(40,n,true);for(let i=0;i<n;i++)b.setUint8(44+i,128+40*Math.sin(i/6));
rdMet({id:'essai',n:'Radio essai',u:[URL.createObjectURL(new Blob([b.buffer],{type:'audio/wav'}))]});RD.a.addEventListener('timeupdate',()=>{const t=RD.a.currentTime|0;if(t%5===0&&t!==RD.z){RD.z=t;console.log('ESSAI radio='+t+' '+(document.hidden?'cache':'visible'))}})}
if(/copie/.test(m[m.length-1].t))appBio('copieChoisir').then(coFaire).then(()=>console.log('ESSAI copie='+APP.copieEtat()),e=>console.log('ESSAI copie=erreur '+(e.message||e.name)));return {t:'أهلا سي عثمان. أنا هنا فوق التطبيق اللي كنتي فيه.',st:[]}}});
(async()=>{const dit=(k,v)=>console.log('ESSAI '+k+'='+v);
if(!await pvGet()){await pvCreate('essai-123',true);await pvSave();PV.d=null;PV.key=null;alGate($('#pv'));dit('coffre','cree')}else dit('coffre','garde');
dit('origine',location.origin);dit('chiffre',!!crypto.subtle);dit('mode',APP.mode());
const l=el('a');l.href=URL.createObjectURL(new Blob(['alfred'],{type:'text/plain'}));l.download='essai-alfred.txt';document.body.append(l);l.click();l.remove();
/* une page plus récente que l’application demande une version précise : pas de vieux fichier */
dit('lecon',await fetch('academie/cours.js?'+AC_SHA['cours.js'].slice(0,12)).then(r=>r.status,()=>'erreur'));
navigator.serviceWorker.ready.then(()=>dit('sw','pret'))})()});
