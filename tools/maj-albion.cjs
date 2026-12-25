// Après tools/albion-data.py et tools/albion-builds.cjs : vérifie que rien n’a disparu, puis écrit la nouvelle version des fichiers (AO_PK). Lancé chaque semaine par .github/workflows/albion.yml.
const fs=require('fs'),path=require('path'),{execFileSync}=require('child_process'),R=path.join(__dirname,'..'),git=(...a)=>execFileSync('git',a,{cwd:R,encoding:'utf8',maxBuffer:3e7});
const neuf=f=>JSON.parse(fs.readFileSync(R+'/albion/'+f+'.json','utf8')),vieux=f=>JSON.parse(git('show','HEAD:albion/'+f+'.json'));
if(!git('status','--porcelain','albion').trim()){console.log('rien de nouveau');process.exit(0)}
const N={objets:x=>[Object.keys(x.o).length,Object.values(x.o).filter(o=>o.s).length],sorts:x=>[Object.keys(x).length,Object.values(x).filter(s=>s.t).length,Object.values(x).filter(s=>!/…/.test(s.t)).length]};
const faux=Object.entries(N).flatMap(([f,n])=>{const a=n(vieux(f)),b=n(neuf(f));console.log(f,a.join(),'->',b.join());return b.some((x,i)=>x<a[i]*.92)?[f]:[]});
const B=neuf('builds');console.log('builds',B.n,'combats',Object.keys(B.w).length,'armes');if(B.n<2000||Object.keys(B.w).length<50)faux.push('builds');
if(faux.length){console.error('source incomplète, on garde les anciens fichiers : '+faux);process.exit(1)}
const p=R+'/js/53-albion.js',t=fs.readFileSync(p,'utf8'),v=new Date().toISOString().slice(0,10).replace(/-/g,'')+'-'+B.n,u=t.replace(/AO_PK='[^']*'/,"AO_PK='"+v+"'");if(t===u)throw Error('AO_PK introuvable ou déjà à jour');fs.writeFileSync(p,u);console.log('version '+v);
