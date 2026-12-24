/* La parole donnée : quand Othman dit « غادي ندير… », Alfred le retient et lui redemande plus tard, sans notification (carte de l’accueil, et une fois par jour au plus dans la discussion).
   Et la remarque franche de la semaine : un seul constat, calculé sur le téléphone, sans IA.
   PV.d.oz.pr = [{id, k (numéro montré à l’IA : P1, P2…), t, c (dite le), d (à redemander le), n (reports), st:''|'ok'|'no', f (close le), q (dernière relance dans la discussion), pv}] */
const pmL=()=>pvoOz().pr||[],pmOuv=priv=>pmL().filter(x=>!x.st&&(priv||!x.pv)),pmDue=priv=>pmOuv(priv).filter(x=>x.d<=today()).sort((a,b)=>a.d<b.d?-1:1);
const PM_MAX=12;
/* marqueur [[وعد: texte | AAAA-MM-JJ]] ou [[وعد: P1 | ok/no]] : 1 = retenue, 2 = close, 0 = rien */
function pmLire(a,b,pv){a=String(a||'').trim().slice(0,120);b=String(b||'').trim();const r=/^P(\d+)$/i.exec(a);
if(r){const x=pmOuv(1).find(y=>y.k===+r[1]);if(!x||!/^(ok|no)$/i.test(b))return 0;pmClore(x,b.toLowerCase());return 2}
if(a.length<3)return 0;let d=alDate(b,'');if(!d||d<=today())d=addD(today(),d?1:3);const L=pmL(),e=L.find(y=>!y.st&&nrm(y.t)===nrm(a));if(e){e.d=d;return 1}if(pmOuv(1).length>=PM_MAX)return 0;
const m=Math.max(0,...L.map(y=>y.k||0));L.push(Object.assign({id:pvId(),k:m+1,t:a,c:today(),d,n:0,st:''},pv?{pv:1}:{}));PV.d.oz.pr=L.filter(y=>!y.st).concat(L.filter(y=>y.st).slice(-40));return 1}
function pmClore(x,st){x.st=st;x.f=today()}
/* pour la consigne : les promesses en cours, et celle à demander maintenant */
function pmSys(priv,e){const L=pmOuv(priv),q=e?pmDue(priv).find(x=>x.q!==today()):null;return L.length?'\nوعود قالهم هو وعقلتي عليهم (ماتجبدهمش من راسك):\n'+L.map(x=>'- P'+x.k+': '+x.t+' (قالها '+x.c+(x.n?'، أجلها '+x.n+' مرات':'')+')').join('\n')+(q?'\nمن بعد ما تجاوبو، سولو مرة وحدة وبلا لوم على P'+q.k+': واش دارها؟':''):''}
/* ---- accueil : une seule à la fois ---- */
function pmHome(bd,re){const x=pmDue(1)[0];if(!x)return;const c=el('div','pvcard pmc'),t=el('p',null),f=el('div','pmb'),B=(l,g,fn)=>{const b=el('button','pvb'+(g?' g':''),l);b.onclick=()=>{fn();pvSv()};f.appendChild(b)};c.dir='rtl';
pvoBidi(t,x.n>2?'« '+x.t+' » تأجلات '+x.n+' مرات. بصراحة: نصغروها، ولا نحيدوها؟ ما فيها عيب.':x.n?'رجعت نسولك، كيف اتفقنا: « '+x.t+' ». درتيها؟':'قلتي ليا: « '+x.t+' ». درتيها؟');c.append(el('small',null,'🤝 الكلمة ديالك'),t);
B('درتها',0,()=>{pmClore(x,'ok');re();alReagit('fier','الكلمة ديالك كلمة، سي '+pvoMe()+'. بصراحة، ما تفاجأتش.')});
if(x.n>2)B('نصغرها',1,()=>pvSheet('خطوة أصغر',p=>{p.dir='rtl';const i=pvIn(p,'شنو أصغر حاجة تقدر ديرها غدا؟',x.t,'');return ()=>i.value.trim()},v=>{if(!v)return false;x.t=v.slice(0,120);x.n=0;x.d=addD(today(),1);pvSv();re();alReagit('idee','هكا أحسن. صغيرة ومديورة، حسن من كبيرة ومأجلة.')}));
else B('مازال',1,()=>{x.n++;x.d=addD(today(),3);re();alReagit('clin','واخا. غادي نرجع نسولك من بعد 3 أيام، وحتى هادي وعد.')});
B('ما بقاتش',1,()=>{pmClore(x,'no');re();alReagit('calme','تحيدات. وعد ناقص حسن من وعد كيدور فالراس.')});c.appendChild(f);bd.appendChild(c)}
/* ---- 🧠 : visibles et effaçables ---- */
function pmListe(pp){if(!pmL().length)return;const l=el('label','pvl','🤝 الوعود ديالك'),w=el('div'),s=el('div','pvmeta');l.dir=s.dir='rtl';pp.append(l,s,w);const dr=()=>{w.innerHTML='';const L=pmL(),F=L.filter(x=>x.st),k=F.filter(x=>x.st==='ok').length;s.textContent=F.length?'وفيتي بـ '+k+' من '+F.length:'';
L.filter(x=>!x.st).forEach(x=>{const r=el('div','pvcard pvtx'),t=el('span'),b=el('div'),del=el('button','pvi','✕');b.style.flex='1';b.dir='rtl';pvoBidi(t,x.t);del.setAttribute('aria-label','مسح');del.onclick=()=>{PV.d.oz.pr=pmL().filter(y=>y.id!==x.id);pvSv();dr()};b.append(t,el('small','pvmeta',x.d<=today()?'دابا وقتها':'نسولك '+alDm(x.d)));b.lastChild.style.display='block';r.append(b,del);w.appendChild(r)})};dr()}
/* ---- la remarque de la semaine : le constat le plus utile sur 4 semaines, avec assez de données ; pas le même deux semaines de suite.
   {c: type, t: phrase, p: chiffres, m: visage}. Après une semaine difficile, aucun reproche. ---- */
function obSem(k){const D=PV.d,s=addD(k,-21),z=addD(k,6),dur=x=>x==='😞'||x==='😡',M={},S={},T=(D.tx||[]).filter(x=>x.t==='out'&&!x.fx&&x.d>=s&&x.d<=z),jr=(D.jr||[]).filter(x=>x.m&&x.d>=s&&x.d<=z),wd=d=>new Date(d+'T12:00').getDay(),A=[],moy=L=>L.reduce((a,b)=>a+b,0)/(L.length||1),add=(c,t,p,m,dure)=>A.push({c,t,p,m,dure});
jr.forEach(x=>M[x.d]=x.m);T.forEach(x=>S[x.d]=(S[x.d]||0)+x.a);const J=Object.keys(M),som=Object.keys(M).filter(d=>d>=k),pire=som.filter(d=>dur(M[d])).length>=3,tot=T.reduce((a,x)=>a+x.a,0);
{const a=J.filter(d=>dur(M[d])).map(d=>S[d]||0),b=J.filter(d=>!dur(M[d])).map(d=>S[d]||0),x=moy(a),y=moy(b);if(a.length>=3&&b.length>=5&&x>=y*1.4&&x-y>=20)add('humeur','فالأيام الصعيبة كتصرف كثر. الحانوت ما كيحلش المشكل، واخا كيبان ليه العكس. المرة الجاية هضر معايا قبل.','النهار الصعيب: '+pvMoney(Math.round(x))+' · النهار العادي: '+pvMoney(Math.round(y)),'inquiet')}
{const x=pmOuv(1).filter(y=>y.n>2)[0];if(x)add('promesse','« '+x.t+' » كتأجل بزاف. يا إما كبيرة عليك دابا، يا إما ما بقيتيش باغيها. بجوج مقبولين، غير خاصك تختار.','تأجلات '+x.n+' مرات','pense',1)}
{const R=(D.rem||[]).filter(r=>r.d>=k&&r.d<=z&&r.d<=today()),o=R.filter(r=>r.done).length;if(R.length>=4&&o/R.length<.5)add('rappels','كتكتب التذكيرات مزيان، وكتهرب منهم أحسن. السيمانة الجاية كتب النص، ودير الكل.','سالاو '+o+' من '+R.length,'clin',1);else if(R.length>=4&&o===R.length)add('rappels+','كاع التذكيرات سالاو. ما بقا ليا ما نقول، وهادشي نادر.',o+' من '+R.length,'fier')}
{const W=[0,1,2,3].map(i=>{const a=addD(k,-7*i),b=addD(a,6),o={};T.filter(x=>x.d>=a&&x.d<=b).forEach(x=>o[x.c]=(o[x.c]||0)+x.a);return o}),P=W.slice(1).filter(o=>Object.keys(o).length),c=Object.entries(W[0]).sort((a,b)=>b[1]-a[1]),t=c.reduce((a,x)=>a+x[1],0);if(P.length>=2)for(const [n,v] of c){const m=P.reduce((a,o)=>a+(o[n]||0),0)/P.length;if(m>0&&v>=m*1.8&&v-m>=50&&v>=t*.2){add('categorie','واحد النوع ديال المصروف طلع هاد السيمانة: '+n+'. إلا كانت مرة وحدة، ما كاين مشكل. إلا ولات عادة، نهضرو.','هاد السيمانة '+pvMoney(v)+' · العادة '+pvMoney(Math.round(m)),'pense',1);break}}}
{const G=[0,0,0,0,0,0,0],N=[0,0,0,0,0,0,0];Object.entries(S).forEach(([d,v])=>{G[wd(d)]+=v;N[wd(d)]++});const i=G.indexOf(Math.max(...G));if(Object.keys(S).length>=8&&N[i]>=3&&G[i]/tot>=.35)add('jour','نهار '+AL_JOUR[i]+' هو اللي كيخوي الجيب. دخل ليه بمبلغ محدد من الصباح، والباقي خليه فالدار.',Math.round(G[i]/tot*100)+'% من مصروف 4 السيمانات','idee',1)}
{const N=[0,0,0,0,0,0,0];J.filter(d=>dur(M[d])).forEach(d=>N[wd(d)]++);const i=N.findIndex(n=>n>=3);if(i>=0)add('jour-dur','نهار '+AL_JOUR[i]+' كيجي صعيب عليك ديما تقريبا. خفف فيه البرنامج، وخلي ليه حاجة وحدة كتعجبك.',N[i]+' مرات من 4','coeur')}
{const o=pmL().filter(x=>x.st==='ok'&&x.f>=k&&x.f<=z).length;if(o)add('parole','قلتي ودرتي. الناس اللي كيديرو اللي كيقولو قلال، وأنا كنفتخر نخدم مع واحد منهم.','وعود وفيتي بيهم: '+o,'fier')}
{const b=som.filter(d=>['😄','🙂'].includes(M[d])).length;if(b>=5)add('bonne','أغلب الأيام كانو مزيانين. عقل على شنو درتي هاد السيمانة، باش نعاودوه.',b+' أيام زوينين من 7','rire')}
const L=pire?A.filter(x=>!x.dure):A,av=(D.rt||{}).ob,x=L.find(y=>y.c!==av);if(x)return x;
return J.length>=10&&Object.keys(S).length>=6?{c:'',t:'قلبت مزيان، وما لقيت حتى ملاحظة جديدة تستاهل. ما كنقولهاش بزاف، إذن ستافد منها.',p:'',m:'calme'}:{c:'',t:'مازال ما عنديش باش نحكم، وما كنحكمش بلا دليل. كمل سجل المزاج والمصروف، ونهضرو السيمانة الجاية.',p:'',m:'calme'}}
