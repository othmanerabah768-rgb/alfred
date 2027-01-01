// Images de العلم, التاريخ et الطبيعة : fichiers, licences et auteurs, affichage, grande image, sans réseau.
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const {chromium,assert,phone,A,wait,shot}=require('./outils.cjs');
const R=path.join(__dirname,'..'),J=JSON.parse(fs.readFileSync(R+'/tools/sowar.json')),F=s=>JSON.parse(fs.readFileSync(R+'/'+s+'/'+s+'.json')).t;
(async()=>{
const S=['ilm','tarikh','tabi3a'],T=S.flatMap(s=>F(s).map(c=>[s+'/'+c.i,c])),im=T.filter(([,c])=>c.im);
assert(im.length===Object.keys(J).length&&im.every(([k,c])=>JSON.stringify(c.im)===JSON.stringify(J[k])),'fiches = tools/sowar.json : '+im.length+' images sur '+T.length);
const sh=f=>crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex').slice(0,8),mal=Object.entries(J).filter(([k,x])=>{const f=R+'/sowar/'+k+'.webp';return !fs.existsSync(f)||sh(f)!==x[5]}).map(x=>x[0]);assert(!mal.length,'chaque image est là, avec son empreinte '+mal);
const sur=S.flatMap(s=>fs.readdirSync(R+'/sowar/'+s).map(f=>s+'/'+f.replace('.webp',''))).filter(k=>!J[k]);assert(!sur.length,'aucune image en trop '+sur);
const li=Object.entries(J).filter(([,x])=>!/^(Domaine public|CC|No restr|GFDL|Attribution|Copyrighted free)/.test(x[3])||/^CC BY/.test(x[3])&&!x[2]).map(x=>x[0]);assert(!li.length,'licences libres, auteur dit quand elle le demande '+li);
/* compagnons et famille du Prophète : jamais de visage ; le choix est à la main dans sowar.dat */
const dat=fs.readFileSync(R+'/tools/sowar.dat','utf8');assert(['khadija-bint-khuwaylid','salman-the-persian','bilal-ibn-rabah','khalid-ibn-al-walid','aisha','abu-bakr','umar','uthman','ali','muawiya-i','hasan-al-basri'].every(i=>dat.includes('tarikh/'+i+'|')),'compagnons : choix à la main');
const br=await chromium.launch(),p=await phone(br,{sess:false}),d=(f,x)=>p.evaluate(f,x),vus=[];p.on('request',r=>{if(/\/sowar\//.test(r.url()))vus.push(r.url())});
await p.goto(A);await p.waitForSelector('.algb .pvb.g');await d(async()=>{await pvCreate('code-sow-1',true);pvoOz().rd=today();alEnter(document.getElementById('pv'))});
const ouvre=async(t,g,i)=>{await d(([t,g,i])=>{PV.go(t);return {il:ilTout,tk:tkTout,tb:tyTout}[t]().then(()=>{g==='il'?ilVa(i):g==='tk'?tkVa(i):tyVa(i)})},[t,g,i])},vu=()=>p.waitForFunction(()=>{const b=document.querySelector('.sw .swi.on img');return b&&b.naturalWidth>50&&getComputedStyle(b).opacity==='1'},null,{timeout:5000}).then(()=>1,()=>0);
for(const [t,i] of [['il','big-bang'],['tk','ibn-battuta'],['tb','barbary-macaque']]){assert(!vus.some(u=>u.includes('/'+i+'.')),'rien lu avant '+i);await ouvre(t,t,i);assert(await vu()&&/commons\.wikimedia\.org\/wiki\/File:/.test(await p.getAttribute('.sw a','href'))&&(await p.textContent('.sw figcaption')).includes(im.find(([k])=>k.endsWith('/'+i))[1].im[3].replace('Domaine public','ملك عام')),'image, auteur et licence : '+i);await shot(p,'sowar-'+t)}
assert(await d(()=>{const i=document.querySelector('.swi').getBoundingClientRect(),[w,h]=TY.i['barbary-macaque'].im;return Math.abs(i.width/i.height-w/h)<.03}),'proportions gardées');
await p.click('.swi');assert(await p.locator('.swg img').count()===1,'grande image');await shot(p,'sowar-grand');await d(()=>alBack());assert(!await p.locator('.swg').count()&&await p.locator('.sw').count()===1,'retour ferme la grande image, pas la fiche');
/* sans réseau : une image vue reste, une image jamais vue ne laisse pas de trou */
await p.context().setOffline(true);await d(()=>tyVa('fennec-fox'));await p.waitForFunction(()=>!document.querySelector('.sw'));assert(/الفنك/.test(await p.textContent('.ilt h2'))&&await p.locator('.ils.s').count()===1,'jamais vue et sans réseau : la fiche sans trou');
await d(()=>tyVa('barbary-macaque'));assert(await vu(),'déjà vue : elle reste sans réseau');await p.context().setOffline(false);
await p.setViewportSize({width:320,height:640});for(const [t,k] of [['il',0],['tk',1],['tb',2]]){const L=im.filter(([x])=>x.startsWith(S[k]+'/')),l=L.reduce((a,b)=>(b[1].im[2].length+(b[1].im[6]||'').length)>(a[1].im[2].length+(a[1].im[6]||'').length)?b:a);await ouvre(t,t,l[1].i);await vu();const o=await d(()=>{const b=document.querySelector('.pvc');return b.scrollWidth-b.clientWidth});assert(o<=0,'320 px, le plus long auteur : '+l[0])}
assert(!p.errs.length,'aucune erreur');await br.close()})().catch(e=>{console.error(e);process.exit(1)});
