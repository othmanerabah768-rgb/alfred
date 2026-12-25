/* Ouverture par empreinte (WebAuthn, extension PRF). Le code est chiffré avec une clé que seul le téléphone peut redonner après l’empreinte ;
   rien n’est enregistré en clair, et sans PRF on n’active pas (pas de version moins sûre). Le code marche toujours. */
const alBioOk=()=>!!(window.PublicKeyCredential&&navigator.credentials);
const alRnd=n=>crypto.getRandomValues(new Uint8Array(n));
const alBioKey=b=>crypto.subtle.importKey('raw',b,'HKDF',false,['deriveKey']).then(k=>crypto.subtle.deriveKey({name:'HKDF',hash:'SHA-256',salt:new Uint8Array(32),info:new TextEncoder().encode('alfred-code')},k,{name:'AES-GCM',length:256},false,['encrypt','decrypt']));
async function alBioAsk(id,salt){const c=await navigator.credentials.get({publicKey:{challenge:alRnd(32),allowCredentials:[{type:'public-key',id,transports:['internal']}],userVerification:'required',timeout:60000,extensions:{prf:{eval:{first:salt}}}}});return ((c.getClientExtensionResults().prf||{}).results||{}).first||null}
/* code déjà vérifié par l’appelant */
async function alBioSet(code){const salt=alRnd(32),c=await navigator.credentials.create({publicKey:{challenge:alRnd(32),rp:{name:'Alfred'},user:{id:alRnd(16),name:'Alfred',displayName:'Alfred'},pubKeyCredParams:[{type:'public-key',alg:-7},{type:'public-key',alg:-257}],authenticatorSelection:{authenticatorAttachment:'platform',residentKey:'required',userVerification:'required'},timeout:60000,extensions:{prf:{eval:{first:salt}}}}});
const x=c.getClientExtensionResults().prf||{};if(!x.enabled&&!(x.results&&x.results.first))throw {al:'noprf'};const s=(x.results&&x.results.first)||await alBioAsk(c.rawId,salt);if(!s)throw {al:'noprf'};
const iv=alRnd(12),ct=await crypto.subtle.encrypt({name:'AES-GCM',iv},await alBioKey(s),new TextEncoder().encode(code));await pvPut({id:c.rawId,salt,iv,ct},'bio')}
async function alBioCode(){const r=await pvGet('bio');if(!r)return null;const s=await alBioAsk(r.id,r.salt);if(!s)throw {al:'noprf'};return new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:r.iv},await alBioKey(s),r.ct))}
const alBioErr=e=>e&&e.al==='noprf'?'هاد التيليفون ما كيدعمش البصمة بالطريقة الآمنة اللي محتاجين. الكود باقي خدام.':e&&(e.name==='NotAllowedError'||e.name==='AbortError')?'تلغات البصمة. عاود ولا استعمل الكود.':'البصمة ما خدماتش. استعمل الكود.';
function alBioCard(card,note,B,re){const c=card('👆 البصمة'),n=note(c,'…');if(!alBioOk()){n.textContent='هاد المتصفح ما كيدعمش البصمة.';return}
pvGet('bio').then(r=>{if(!c.isConnected)return;n.textContent=r?'خدامة فهاد التيليفون. والكود باقي خدام.':'حل Alfred بالبصمة (ولا بالوجه) فبلاصة الكود. الكود باقي خاصك فتيليفون آخر: ما تنساهش.';
if(r)B(c,'حبسها',()=>pvDel('bio').then(()=>{toast('البصمة حبسات');re()}));
else B(c,'👆 خدم البصمة',()=>pvSheet('خدم البصمة',q=>{const i=pvIn(q,'الكود ديالك، باش نتأكدو','','','password');return ()=>i.value},v=>{(async()=>{await pvSave();const l=await pvGet();try{await pvDec(await pvKeyOf(v,l.salt),l)}catch(_){info('الكود ماشي صحيح.');return}pvAway();try{await alBioSet(v);toast('البصمة خدامة ✅');re()}catch(e){info(alBioErr(e))}})()}))})}
