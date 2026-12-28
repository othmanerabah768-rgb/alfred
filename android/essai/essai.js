/* Émulateur seulement : coffre inventé (code essai-123), fausse IA, et ce que seul un vrai téléphone peut montrer (service worker, fichiers). */
addEventListener('DOMContentLoaded',()=>{localStorage.setItem('app-fini','1');hdTalk=async m=>{if(/copie/.test(m[m.length-1].t))appBio('copieChoisir').then(coFaire).then(()=>console.log('ESSAI copie='+APP.copieEtat()),e=>console.log('ESSAI copie=erreur '+(e.message||e.name)));return {t:'أهلا سي عثمان. أنا هنا فوق التطبيق اللي كنتي فيه.',st:[]}};
(async()=>{const dit=(k,v)=>console.log('ESSAI '+k+'='+v);
if(!await pvGet()){await pvCreate('essai-123',true);await pvSave();PV.d=null;PV.key=null;alGate($('#pv'));dit('coffre','cree')}else dit('coffre','garde');
dit('origine',location.origin);dit('chiffre',!!crypto.subtle);dit('mode',APP.mode());
const l=el('a');l.href=URL.createObjectURL(new Blob(['alfred'],{type:'text/plain'}));l.download='essai-alfred.txt';document.body.append(l);l.click();l.remove();
/* une page plus récente que l’application demande une version précise : pas de vieux fichier */
dit('lecon',await fetch('academie/cours.js?'+AC_SHA['cours.js'].slice(0,12)).then(r=>r.status,()=>'erreur'));
navigator.serviceWorker.ready.then(()=>dit('sw','pret'))})()});
