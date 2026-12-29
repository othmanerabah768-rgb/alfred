/* Argent : combien il restera à la fin du mois, à peu près. Tout est calculé sur le téléphone, sans IA.
   fin = solde + fixes du mois pas encore passées − rythme des 30 derniers jours × jours qui restent.
   Le rythme ne compte ni les charges fixes (elles ont leur date) ni un gros achat isolé (un téléphone ne se rachète pas chaque semaine). */
const FM_J=7,FM_N=5;/* il faut au moins 7 jours et 5 dépenses avant d’oser un chiffre */
function fmCalc(){pvFxApply();const D=PV.d,T=D.tx||[],t=today(),cm=t.slice(0,7),dim=new Date(+t.slice(0,4),+t.slice(5,7),0).getDate(),fin=cm+'-'+pvPad(dim),left=dim-+t.slice(8);
const sg=x=>x.t==='in'?x.a:-x.a,bal=T.filter(x=>x.d<=fin).reduce((s,x)=>s+sg(x),D.start||0),fx=pvFxReste(D),fin1=fx.filter(f=>f.t==='in').reduce((s,f)=>s+f.a,0),fout=fx.filter(f=>f.t==='out').reduce((s,f)=>s+f.a,0);
const deb=T.filter(x=>x.d<=t).reduce((m,x)=>x.d<m?x.d:m,t),d30=addD(t,-29),du=deb>d30?deb:d30,jours=Math.round((new Date(t)-new Date(du))/864e5)+1;
const V=T.filter(x=>x.t==='out'&&!x.fx&&x.d>=du&&x.d<=t),tot=V.reduce((s,x)=>s+x.a,0),md=V.map(x=>x.a).sort((a,b)=>a-b)[V.length>>1]||0;
const gros=V.filter(x=>x.a>5*md&&x.a>tot*.2&&!V.some(y=>y!==x&&y.c===x.c&&y.a>=x.a/2)),C=V.filter(x=>!gros.includes(x)),pj={};C.forEach(x=>pj[x.d]=(pj[x.d]||0)+x.a);
const moy=C.reduce((s,x)=>s+x.a,0)/jours,ec=Math.sqrt((Object.values(pj).reduce((s,v)=>s+(v-moy)**2,0)+(jours-Object.keys(pj).length)*moy*moy)/jours),base=bal+fin1-fout,e=base-moy*left,m=ec*Math.sqrt(left);
const pm=addD(cm+'-01',-1).slice(0,7),sal=k=>T.some(x=>x.t==='in'&&x.c===pvCatsIn[0]&&x.d.slice(0,7)===k);
return {ok:!left||jours>=FM_J&&V.length>=FM_N,vide:!T.length&&!D.start,bal,fx,fin1,fout,left,jours,moy,gros,base,e,bas:e-m,haut:e+m,mois:pvMn[+t.slice(5,7)-1],sal:left>0&&sal(pm)&&!sal(cm)&&!fx.some(f=>f.t==='in'&&f.c===pvCatsIn[0])}}
/* arrondi à la dizaine : c’est une estimation, pas un compte */
const fmR=v=>Math.round(v/10)*10||0,fmA=v=>pvMoney(fmR(v));
function fmCarte(bd){const R=fmCalc();if(R.vide)return;const a=el('div','alli fmc');
if(!R.ok)a.append(alLigne('📅','آخر '+R.mois,'باش نحسب ليك بشحال غادي تسالي الشهر، خاصني سيمانة ديال التسجيل و'+FM_N+' مصاريف على الأقل.',{s:'m'}));
else a.append(alLigne('📅',(R.left&&R.e>=0?'يبقى ليك آخر ':'آخر ')+R.mois,!R.left?'اليوم آخر نهار فالشهر':fmR(R.bas)===fmR(R.haut)?'إلا بقيتي بهاد الإيقاع':'بين '+fmA(R.bas).replace(' درهم','')+' و'+fmA(R.haut),{s:'m',fn:()=>fmDetail(R),fin:el('em',R.e<0?'pvc_out':null,R.left?'≈ '+fmA(R.e):pvMoney(R.e))}));bd.appendChild(a)}
function fmDetail(R){pvPanel('بشحال غادي تسالي '+R.mois,p=>{const a=el('div','alli fmd'),L=(i,t,s,v,c)=>a.append(alLigne(i,t,s,{s:'m',fin:el('em',c,v)})),nm=k=>R.fx.filter(f=>f.t===k).sort((x,y)=>x.day-y.day).map(f=>(f.n||pvCnT(f.c))+' (نهار '+f.day+')').join('، ');
L('💰','الرصيد دابا','',pvMoney(R.bal),R.bal<0?'pvc_out':null);
if(R.fin1)L('➕','مدخول ثابت جاي',nm('in'),'+ '+pvMoney(R.fin1),'pvc_in');
if(R.fout)L('🔁','مصاريف ثابتة جاية',nm('out'),'− '+pvMoney(R.fout));
if(R.left)L('🛒','المصروف العادي',fmJ(R.moy)+' فالنهار، '+alNb(R.left,'باقي نهار واحد','باقي يومين','أيام باقية','يوم باقي'),'− '+fmA(R.moy*R.left));
L('📅','آخر '+R.mois,R.left?'تقريبا':'',R.left?'≈ '+fmA(R.e):pvMoney(R.e),R.e<0?'pvc_out':null);p.appendChild(a);
const N=t=>p.appendChild(el('p','pvp',t));
if(R.e<0&&R.left)N(R.base>0?'باش ما توصلش لناقص، ما تفوتش '+pvMoney(Math.floor(R.base/R.left))+' فالنهار حتى لآخر الشهر.':'المصاريف الثابتة بوحدها كتفوت اللي عندك.');
if(R.sal)N('الخلصة ديال هاد الشهر مازال ما تسجلاتش، وما حسبتهاش هنا.');
if(R.gros.length)N('ما دخلتش فالمصروف العادي: '+R.gros.map(x=>(x.n||pvCnT(x.c))+' '+pvMoney(x.a)).join('، ')+'. إلا كانت كتعاود كل شهر، زيدها ف« مصاريف كل شهر ».');
if(R.left)N('المصروف العادي محسوب من '+(R.jours<30?'المصاريف ديال آخر '+alNb(R.jours,'نهار','يومين','أيام','يوم'):'آخر 30 يوم')+'، بلا المصاريف الثابتة. هادا غير تقدير على حساب داكشي اللي سجلتي.')})}
const fmJ=v=>pvMoney(Math.round(v));
