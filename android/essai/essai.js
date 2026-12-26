/* Émulateur seulement : coffre inventé (code essai-123), fausse IA, et vérification que l’écriture vers le cloud est refusée. */
addEventListener('DOMContentLoaded',()=>{hdTalk=async()=>({t:'أهلا سي عثمان. أنا هنا فوق التطبيق اللي كنتي فيه.',st:[]});
(async()=>{const dit=(k,v)=>console.log('ESSAI '+k+'='+v);
if(!await pvGet()){await pvCreate('essai-123',true);await pvSave();PV.d=null;PV.key=null;alGate($('#pv'));dit('coffre','cree')}else dit('coffre','garde');
const W=(m,u)=>fetch(SB.url+u,{method:m,body:m==='DELETE'?undefined:'{}'}).then(r=>r.status+(r.headers.get('x-alfred')||''),e=>'erreur');
dit('PATCH',await W('PATCH','/rest/v1/ws_state?ws=eq.x'));dit('POST',await W('POST','/rest/v1/ws_state'));dit('DEL',await W('DELETE','/storage/v1/object/photos/x'));dit('UP',await W('POST','/storage/v1/object/photos/x'));
dit('origine',location.origin);dit('chiffre',!!crypto.subtle);dit('hidden',document.hidden);document.addEventListener('visibilitychange',()=>dit('hidden',document.hidden))})()});
