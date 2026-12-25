// node tools/images-jeu.cjs "Ghost of Tsushima" [type] [xxx.fandom.com] [--listes] : petites images des listes d’un jeu (js/51) -> jeux/<wiki>.json. Ajouter ensuite le wiki et la date à JL_IM.
// Fandom ne sert pas ses images aux autres sites : on en garde une petite copie, une seule fois, doucement (6 à la fois), réduite à 160 px sans animation (Python + Pillow).
const fs=require('fs'),path=require('path'),os=require('os'),vm=require('vm'),{execFile,execFileSync}=require('child_process');
const R=path.join(__dirname,'..'),[,,nom]=process.argv;if(!nom){console.log('nom du jeu ?');process.exit(1)}
const curl=(u,bin)=>new Promise((ok,ko)=>execFile('curl',['-sfL','--retry','4','--retry-all-errors','-m','40','-H','Accept: image/webp,application/json',u],{encoding:'buffer',maxBuffer:3e7},(e,o)=>e?ko(e):ok(bin?o:JSON.parse(o))));
const nrm=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,''),cx=vm.createContext({URL,console,PV:{},navigator:{onLine:true},nrm,gwJ:u=>curl(u),pvgCk:t=>nrm(t).replace(/[^a-z0-9]/g,''),pvgD:()=>({c:{}}),pvgGame:()=>null});
vm.runInContext(fs.readFileSync(R+'/js/50-jeux-types.js','utf8')+'\n'+fs.readFileSync(R+'/js/51-jeux-listes.js','utf8')+'\nglobalThis.X={jlWiki,jlCats,jlPages,pvgTy,jlFich}',cx);
const PY=`import sys,os
from PIL import Image
for f in os.listdir(sys.argv[1]):
    p=os.path.join(sys.argv[1],f)
    try:
        i=Image.open(p);i.seek(0);i=i.convert('RGBA');i.thumbnail((int(sys.argv[2]),)*2,Image.LANCZOS)
        if i.getextrema()[3][0]==255:i=i.convert('RGB')
        i.save(p+'.webp','WEBP',quality=70,method=5)
    except Exception as e:print(f,e)`;
// un seul fichier jeux/<wiki>.json, ou avec --listes un fichier par liste (gros wiki ; mettre « c » après la date dans JL_IM)
(async()=>{const X=cx.X,arg=process.argv.slice(3).filter(x=>!x.startsWith('-')),ty=arg.find(x=>!x.includes('.')),h=arg.find(x=>x.includes('.')),parL=process.argv.includes('--listes'),g={n:nom,k:nrm(nom).replace(/[^a-z0-9]+/g,' ').trim(),kind:'',ty,wk:h,wkn:h},w=await X.jlWiki(g);if(!w)throw Error('wiki introuvable');
 const L=(await X.jlCats(g,w)).map(x=>({c:x.c})),vu=new Set(L.map(x=>x.c));console.log(w,X.pvgTy(g),L.map(x=>x.c));
 const lots=async(T,n,f)=>{let k=0;await Promise.all(Array(n).fill(0).map(async()=>{while(k<T.length){const i=k++;await f(T[i],i)}}))};
 const lire=async x=>{const r=await X.jlPages(w.h,x.c,220);x.p=r.L;return r},S=[];await lots(L.slice(),4,async x=>{(await lire(x)).S.slice(0,24).forEach(s=>{if(!vu.has(s)){vu.add(s);S.push({c:s,de:x})}})});await lots(S,4,lire);
 const P={};[...L,...S].forEach(x=>x.p.forEach(p=>{P[p.n]=P[p.n]||p.u&&!/\.(mp4|webm|ogv|ogg)/i.test(p.u)&&p.u||''}));
 /* pas d’image principale : la première vraie image de la page */
 const sans=Object.keys(P).filter(n=>!P[n]);let mieux=0;await lots(sans.slice(0,400),6,async n=>{try{const t=(await curl('https://'+w.h+'/api.php?format=json&formatversion=2&action=parse&prop=text&redirects=1&page='+encodeURIComponent(n))).parse.text;for(const m of t.matchAll(/<img[^>]*>/g)){const a=k=>(m[0].match(new RegExp(' '+k+'="([^"]*)"'))||[])[1]||'',u=(a('data-src')||a('src')).replace(/&amp;/g,'&');if(/^https:\/\/static\.wikia/.test(u)&&+a('width')>=90&&+a('height')>=60&&!/icon|logo|button|notice|flag|\.svg|gamerscore|trophy/i.test(a('data-image-key')+u)){P[n]=u;mieux++;break}}}catch(_){}});
 const tmp=fs.mkdtempSync(os.tmpdir()+'/img-'),T=Object.entries(P).filter(x=>x[1]);let ko=0;await lots(T,8,async([n,u],i)=>{try{fs.writeFileSync(tmp+'/'+i,await curl(u,1))}catch(e){ko++;console.log('ratée',n)}});
 process.stdout.write(execFileSync('python3',['-I','-c',PY,tmp,parL?'128':'160']));const D={};T.forEach(([n],i)=>{const p=tmp+'/'+i+'.webp';if(fs.existsSync(p))D[n]=fs.readFileSync(p).toString('base64')});fs.rmSync(tmp,{recursive:true});
 const b=R+'/jeux/'+w.h.split('.')[0],ecrit=(f,N)=>{const o={};[...new Set(N)].sort().forEach(n=>{if(D[n])o[n]=D[n]});fs.writeFileSync(f,JSON.stringify(o));console.log(path.relative(R,f),Object.keys(o).length,(fs.statSync(f).size/1024|0)+' Ko')};
 if(parL){fs.rmSync(b,{recursive:true,force:true});fs.mkdirSync(b,{recursive:true});L.forEach(x=>ecrit(b+'/'+X.jlFich(x.c)+'.json',x.p.map(p=>p.n)));S.forEach(x=>{const d=new Set(x.de.p.map(p=>p.n)),N=x.p.map(p=>p.n).filter(n=>!d.has(n));ecrit(b+'/'+X.jlFich(x.c)+'.json',N)})}else ecrit(b+'.json',Object.keys(P));
 console.log(Object.keys(D).length+' images sur '+Object.keys(P).length+' pages (dont '+mieux+' prises dans le texte), '+ko+' ratées')})().catch(e=>{console.log(e);process.exit(1)});
