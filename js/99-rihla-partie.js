/* الرحلة : préparer une partie et la juger, sans écran (js/99-rihla.js l’affiche, tools/rihla.cjs s’en sert pour l’équilibre). S.rh = {k:jeu, i:ville, t:0 première | 1 deuxième رحلة}. */
/* les défis d’une ville : [texte, réussi(S, moi, n)], jugés sur la partie finie et gagnée */
const rhAutre=(S,f)=>S.j.map((_,j)=>j).filter(j=>j&&f(j)),rhCoul=S=>[0,1,2,3,4,5,6,7].filter(g=>mpTout(S,0,g)).length;
const RH_K={rn:{ecart:[n=>'ربح بفرق '+n+' نقط ولا كثر',(S,n)=>S.pt[0]-Math.max(...S.pt.slice(1))>=n],man:[n=>'ربح ف'+(n===2?'جوج مانشات':n+' مانشات')+' ولا قل',(S,n)=>S.man<=n]},
un:{adv:[n=>'ربح والخصم ما فاتش '+n+' نقطة',(S,n)=>Math.max(...S.pt.slice(1))<=n],man:[n=>'ربح ف'+(n===2?'جوج مانشات':n+' مانشات')+' ولا قل',(S,n)=>S.man<=n]},
rm:{tot:[n=>'ربح والخطية ديالك ما فايتاش '+n,(S,n)=>S.tot[0]<=n],man:[n=>'ربح ف'+(n===2?'جوج مانشات':n+' مانشات')+' ولا قل',(S,n)=>S.man<=n]},
da:{reste:[n=>'ربح وباقيين عندك '+(n===2?'جوج حجرات':n+' حجرات')+' ولا كثر',(S,n)=>daNb(S.b,0)>=n],coups:[n=>'ربح قبل الحركة '+n+' (ديالكم بجوج)',(S,n)=>S.n<=n]},
pc:{adv:[n=>n===1?'ربح وما وصلات للخصم حتى حجرة كثر من وحدة':'ربح وما وصلوش للخصم كثر من جوج حجرات',(S,n)=>rhAutre(S,j=>S.p[j].filter(p=>p===PC_FIN).length>n).length===0],tours:[n=>'ربح قبل الدور '+n,(S,n)=>S.n<=n]},
mp:{fort:[n=>'ربح وعندك ثروة ديال '+n+' د ولا كثر',(S,n)=>mpFort(S,0)>=n],couleur:[n=>n>2?'ربح وعندك '+n+' د الألوان كاملين':n>1?'ربح وعندك جوج ألوان كاملين':'ربح وعندك لون كامل',(S,n)=>rhCoul(S)>=n],ruine:[()=>'ربح بالإفلاس، بلا ما توصلو للحساب',S=>!S.cpt]}};
/* {w:gagné, or:défi réussi, nul} ; moi = le joueur 0 */
function rhDefi(S){const {k,i}=S.rh,g=k==='mp'?S.qui:k==='pc'?S.cl[0]:S.g,w=g===0;if(!w)return{w:0,or:0,nul:g<0?1:0};const [d,n]=RH_A[k][i].k;return{w:1,or:RH_K[k][d][1](S,n)?1:0}}
/* un joueur du téléphone, à sa façon ; deuxième رحلة : plus de faiblesse, il réfléchit davantage */
function rhJ(k,i,t){const x=RH_A[k][i],s={...x.s};if(t){RH_FA[k].forEach(c=>delete s[c]);if(k==='da'){s.p=Math.min(12,(s.p||4)+2);s.b=4}}return{t:'b',n:x.n,v:t&&k!=='da'?2:x.v,s,rh:i}}
/* auto : au lieu de moi, un joueur ordinaire de ce niveau (mesures) */
function rhNeuf(k,i,t,auto){const x=RH_A[k][i],o=x.o||{},moi=auto==null?{t:'h',n:'أنا',v:1}:{t:'b',n:'أنا',v:auto},J=[moi,rhJ(k,i,t)];
if(x.am!=null){J.push({...rhJ(k,x.am,t)},{t:'b',n:x.co[0],v:2,s:{}})}else(x.co||[]).forEach(n=>J.push({t:'b',n,v:k==='da'?0:Math.min(2,J[1].v),s:{...(x.coS||{})}}));
let S;if(k==='rn')S=rnNeuf(J,{but:o.but,der:1,ch2:o.ch2||0});else if(k==='un')S=unNeuf(J,{but:o.but});else if(k==='rm')S=rmNeuf(J,{but:o.but,seuil:o.seuil||71,ta:o.ta||0,sec:1});
else if(k==='da'){S=daNeuf(J,{nf:o.nf||0},Math.random()<.5?1:0);S.gr=Math.random()*1e9|0}
else if(k==='pc'){J.forEach((y,j)=>{y.k=J.length===2&&j?2:j;y.c=j});S=pcNeuf(J,o.rg||'m',auto==null?-1:Math.random()*J.length|0)}
else{J.forEach((y,j)=>{y.k=j});S=mpNeuf(J,auto==null?-1:Math.random()*J.length|0);S.max=o.max*J.length}
S.rh={k,i,t:t?1:0};return S}
