// node tools/images-jeu.cjs "Ghost of Tsushima" [type] : petites images des listes d’un jeu (js/51) -> jeux/<wiki>.json. Ajouter ensuite le wiki et la date à JL_IM.
// Fandom ne sert pas ses images aux autres sites : on en garde une petite copie, une seule fois, doucement (6 à la fois), réduite à 160 px sans animation (Python + Pillow).
const fs=require('fs'),path=require('path'),os=require('os'),vm=require('vm'),{execFile,execFileSync}=require('child_process');
const R=path.join(__dirname,'..'),[,,nom,type]=process.argv;if(!nom){console.log('nom du jeu ?');process.exit(1)}
const curl=(u,bin)=>new Promise((ok,ko)=>execFile('curl',['-sfL','--retry','4','--retry-all-errors','-m','40','-H','Accept: image/webp,application/json',u],{encoding:'buffer',maxBuffer:3e7},(e,o)=>e?ko(e):ok(bin?o:JSON.parse(o))));
const nrm=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,''),cx=vm.createContext({URL,console,PV:{},navigator:{onLine:true},nrm,gwJ:u=>curl(u),pvgCk:t=>nrm(t).replace(/[^a-z0-9]/g,''),pvgD:()=>({c:{}}),pvgGame:()=>null});
vm.runInContext(fs.readFileSync(R+'/js/50-jeux-types.js','utf8')+'\n'+fs.readFileSync(R+'/js/51-jeux-listes.js','utf8')+'\nglobalThis.X={jlWiki,jlCats,jlPages,pvgTy}',cx);
const PY=`import sys,os
from PIL import Image
for f in os.listdir(sys.argv[1]):
    p=os.path.join(sys.argv[1],f)
    try:
        i=Image.open(p);i.seek(0);i=i.convert('RGBA');i.thumbnail((160,160),Image.LANCZOS)
        if i.getextrema()[3][0]==255:i=i.convert('RGB')
        i.save(p+'.webp','WEBP',quality=74,method=5)
    except Exception as e:print(f,e)`;
(async()=>{const X=cx.X,g={n:nom,k:nrm(nom).replace(/[^a-z0-9]+/g,' ').trim(),kind:'',ty:type},w=await X.jlWiki(g);if(!w)throw Error('wiki introuvable');
 const C=(await X.jlCats(g,w)).map(x=>x.c),vu=new Set(C),I={};console.log(w,X.pvgTy(g),C);
 for(let i=0;i<C.length&&i<60;i++){const r=await X.jlPages(w.h,C[i],220);r.L.forEach(p=>{if(p.u)I[p.n]=p.u});if(i<9)r.S.slice(0,24).forEach(s=>{if(!vu.has(s)){vu.add(s);C.push(s)}})}
 const f=R+'/jeux/'+w.h.split('.')[0]+'.json',D=fs.existsSync(f)?JSON.parse(fs.readFileSync(f)):{},T=Object.entries(I).filter(([n,u])=>!D[n]&&!/\.(mp4|webm|ogv|ogg)/i.test(u)),tmp=fs.mkdtempSync(os.tmpdir()+'/img-');let k=0,ko=0;
 await Promise.all([0,1,2,3,4,5].map(async()=>{while(k<T.length){const [n,u]=T[k++];const i=k-1;try{fs.writeFileSync(tmp+'/'+i,await curl(u,1))}catch(e){ko++;console.log('ratée',n)}}}));
 process.stdout.write(execFileSync('python3',['-I','-c',PY,tmp]));T.forEach(([n],i)=>{const p=tmp+'/'+i+'.webp';if(fs.existsSync(p))D[n]=fs.readFileSync(p).toString('base64')});fs.rmSync(tmp,{recursive:true});
 fs.mkdirSync(R+'/jeux',{recursive:true});fs.writeFileSync(f,JSON.stringify(Object.fromEntries(Object.entries(D).sort((a,b)=>a[0]<b[0]?-1:1))));console.log(Object.keys(D).length+' images, '+ko+' ratées, '+(fs.statSync(f).size/1024|0)+' Ko')})().catch(e=>{console.log(e);process.exit(1)});
