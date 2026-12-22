// Dessine les icônes à partir du visage d’Alfred : node tools/icons.cjs
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),R=path.resolve(__dirname,'..');
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:512,height:512}});await p.setContent('<body style="margin:0;background:transparent"></body>');
await p.addScriptTag({content:'const el=(t,c)=>{const e=document.createElement(t);e.className=c;return e};'+fs.readFileSync(R+'/js/09-visage.js','utf8')});
const draw=(size,mask)=>p.evaluate(([s,m])=>{document.body.innerHTML='<div style="width:'+s+'px;height:'+s+'px;box-sizing:border-box;overflow:hidden;display:flex;align-items:flex-end;justify-content:center;background:radial-gradient(circle at 50% 30%,#37755f,#12241d);'+(m?'':'border-radius:23%;border:'+s*.018+'px solid #c9a24d')+'"><div style="width:'+(m?74:90)+'%;margin-bottom:-1%">'+alfSvg('calme')+'</div></div>'},[size,mask]);
for(const [n,s,m] of [['icon-192.png',192,0],['icon-512.png',512,0],['icon-maskable-512.png',512,1]]){await draw(s,m);await p.screenshot({path:R+'/'+n,omitBackground:true,clip:{x:0,y:0,width:s,height:s}})}await b.close()})();
