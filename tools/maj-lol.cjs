// Après tools/boutique-lol.py et tools/images-lol.py : vérifie que rien n’a disparu, puis écrit la nouvelle version des fichiers (BQ_PK, PVG_PK). Lancé chaque semaine par .github/workflows/lol.yml.
const fs=require('fs'),path=require('path'),{execFileSync}=require('child_process'),R=path.join(__dirname,'..'),git=(...a)=>execFileSync('git',a,{cwd:R,encoding:'utf8',maxBuffer:3e7});
const neuf=f=>JSON.parse(fs.readFileSync(R+'/lol/'+f+'.json','utf8')),vieux=f=>JSON.parse(git('show','HEAD:lol/'+f+'.json'));
if(!git('status','--porcelain','lol').trim()){console.log('rien de nouveau');process.exit(0)}
const N={'boutique-pc':x=>[Object.keys(x.ien).length,x.ren.length],'boutique-wr':x=>[x.items.length,x.runes.length,x.items.filter(i=>i.e.length).length],pc:x=>[Object.keys(x.i).length],wr:x=>[Object.keys(x.i).length]};
const faux=Object.entries(N).flatMap(([f,n])=>{const a=n(vieux(f)),b=n(neuf(f));console.log(f,a.join(),'->',b.join());return b.some((x,i)=>x<a[i]*.92)?[f]:[]});
const c=fs.readdirSync(R+'/lol/c').length,c0=git('ls-tree','--name-only','HEAD','lol/c/').trim().split('\n').length;if(c<c0)faux.push('c');
if(faux.length){console.error('des données ont disparu de la source, on garde les anciens fichiers : '+faux);process.exit(1)}
const v=neuf('boutique-pc').v,d=new Date().toISOString().slice(0,10).replace(/-/g,''),ecrit=(f,re,s)=>{const p=R+'/js/'+f,t=fs.readFileSync(p,'utf8'),u=t.replace(re,s);if(t===u)throw Error('introuvable ou déjà à jour : '+f);fs.writeFileSync(p,u)};
ecrit('49-boutique.js',/BQ_PK='[^']*'/,"BQ_PK='"+v+'-'+d+"'");ecrit('08-jeux.js',/PVG_PK='[^']*'/,"PVG_PK='"+v+'-'+d+"'");console.log('version '+v+'-'+d);
