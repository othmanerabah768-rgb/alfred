#!/usr/bin/env python3
"""Images de العلم, التاريخ et الطبيعة, prises sur Wikimedia Commons (licences libres seulement). Voir README.
  python3 tools/sowar.py          cherche l’image des fiches qui n’en ont pas encore, la réduit et l’écrit dans sowar/<section>/
  python3 tools/sowar.py ilm/atom…   refait seulement ces fiches
Ensuite : REGARDER chaque image nouvelle, puis node tools/{ilm,tarikh,tabi3a}.mjs et node tools/version.mjs.
L’image est celle de la page Wikipédia anglaise de la fiche, sauf choix à la main dans tools/sowar.dat :
  section/identifiant|page Wikipédia, ou File:nom du fichier Commons|légende     (légende : obligatoire si l’image montre autre chose que le sujet)
  section/identifiant|-|raison                                                    pas d’image
Règle : aucun visage de prophète, de sa famille ou de ses compagnons ; ni nudité, ni cadavre.
Besoin de Pillow. Wikimedia limite le débit : une image toutes les demi-secondes."""
import re,glob,json,html,unicodedata,urllib.request,urllib.parse,time,os,sys,io,hashlib,collections
from PIL import Image,ImageOps
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/';UA={'User-Agent':'encyclopedia-pictures/1.0 (offline education app)'};COTE=(500,560)
RAW=os.environ.get('SOWAR_RAW','')  # dossier où garder les images reçues (facultatif)
def idn(e):
    s=''.join(c for c in unicodedata.normalize('NFD',e) if not 0x300<=ord(c)<0x370).lower()
    return re.sub(r'^-|-$','',re.sub(r'[^a-z0-9]+','-',re.sub(r"['’]",'',s)))
def fiches():
    P={}
    for s,ix in (('ilm',2),('tarikh',2),('tabi3a',1)):
        for f in sorted(glob.glob(R+'tools/'+s+'/[0-9]*.txt')):
            for l in open(f,encoding='utf8'):
                if l.startswith('= '): p=l[2:].rstrip('\n').split('|')[ix].strip();k=s+'/'+idn(p);P[k]=p
                elif l.startswith('w ') and s!='tabi3a':P[k]=l[2:].strip()
    return P
def api(host,**k):
    k.update(format='json',formatversion='2')
    for n in range(8):
        try:return json.load(urllib.request.urlopen(urllib.request.Request('https://'+host+'/w/api.php',data=urllib.parse.urlencode(k).encode(),headers=UA),timeout=30))['query']
        except Exception as e:print('…',e);time.sleep(6)
    sys.exit('api')
def images(P):
    P=sorted(set(P));o={}
    for i in range(0,len(P),50):
        d=api('en.wikipedia.org',action='query',prop='pageimages',piprop='name',pilicense='free',pilimit='50',redirects='1',titles='|'.join(P[i:i+50]))
        m={x['from']:x['to'] for k in('normalized','redirects') for x in d.get(k,[])};g={x['title']:x.get('pageimage') for x in d['pages']}
        for p in P[i:i+50]:
            t=p
            for _ in range(3):t=m.get(t,t)
            o[p]=(g.get(t) or '').replace('_',' ')
    return o
def details(F):
    F=sorted(set(F));o={}
    for i in range(0,len(F),50):
        d=api('commons.wikimedia.org',action='query',prop='imageinfo',iiprop='url|mime|extmetadata',iiurlwidth='500',iiextmetadatafilter='LicenseShortName|Artist',titles='|'.join('File:'+f for f in F[i:i+50]));m={x['to']:x['from'] for x in d.get('normalized',[])}
        for p in d['pages']:
            if 'imageinfo' not in p:continue
            q=p['imageinfo'][0];e={k:re.sub(r'\s+',' ',html.unescape(re.sub(r'<[^>]+>',' ',str(v['value'])))).strip() for k,v in q.get('extmetadata',{}).items()}
            o[m.get(p['title'],p['title'])[5:]]=(q.get('thumburl') or q['url']).split('?')[0],auteur(e.get('Artist','')),e.get('LicenseShortName','')
    return o
def auteur(a):
    a=re.sub(r'\(\s*talk\b.*?\)|https?://\S+','',a);a=re.sub(r'^(?:Photo(?:graph)? by|Created by|Author:?)\s+','',re.sub(r'\s+([,.;)])',r'\1',a),flags=re.I).strip(' ,;:')
    if re.match(r'(unknown|anonymous|see )',a,re.I) or not a:return ''
    m=re.match(r'(.{10,}?) \1',a+' ');a=m.group(1) if m else a
    return a if len(a)<61 else a[:58].rsplit(' ',1)[0]+'…'
def prend(u,f):
    p=RAW and RAW+'/'+hashlib.md5(f.replace(' ','_').encode()).hexdigest()
    if p and os.path.exists(p):return open(p,'rb').read()
    for n in range(8):
        try:
            b=urllib.request.urlopen(urllib.request.Request(u.replace('//upload.wikimedia.org/wikipedia/commons/thumb/','//thumb.wikimedia.org/wikipedia/commons/thumb/'),headers=UA),timeout=40).read();time.sleep(.5)
            if p:open(p,'wb').write(b)
            return b
        except Exception as e:
            if getattr(e,'code',0) in (403,404):print(e.code,f);return None
            time.sleep(6+3*n)
def petite(b):
    im=ImageOps.exif_transpose(Image.open(io.BytesIO(b)))
    if im.mode!='RGB':  # les schémas transparents sont faits pour une page blanche
        im=im.convert('RGBA');f=Image.new('RGBA',im.size,'white');f.alpha_composite(im);im=f.convert('RGB')
    im.thumbnail(COTE,Image.LANCZOS);return im
def main(seul):
    P=fiches();LF=R+'tools/sowar.json';J=json.load(open(LF,encoding='utf8')) if os.path.exists(LF) else {};C={}
    for n,l in enumerate(open(R+'tools/sowar.dat',encoding='utf8')):
        if not l.strip() or l[0]=='#':continue
        k,p,t=l.rstrip('\n').split('|');assert k in P,(n+1,k);C[k]=(p,t)
    for k in list(J):
        if k not in P or C.get(k,('',))[0]=='-':J.pop(k);f=R+'sowar/'+k+'.webp';os.path.exists(f) and os.remove(f)
    A=[k for k in P if C.get(k,('',))[0]!='-' and (k in seul if seul else k not in J)]
    page={k:C.get(k,('',))[0] or P[k] for k in A};I=images(p for p in page.values() if not p.startswith('File:'));F={k:p[5:] if p.startswith('File:') else I[p] for k,p in page.items()};M=details(f for f in F.values() if f);vide=[]
    for k in A:
        d=M.get(F[k])
        if not d or not re.match(r'public domain|cc|no restr|gfdl|attribution|copyrighted free|fal',d[2],re.I):vide.append(k+(' ('+d[2]+')' if d else ''));continue
        b=prend(d[0],F[k])
        try:im=petite(b)
        except Exception as e:vide.append(k+' '+str(e));continue
        f=R+'sowar/'+k+'.webp';os.makedirs(os.path.dirname(f),exist_ok=True);im.save(f,'WEBP',quality=60,method=6)
        J[k]=[*im.size,d[1] or ('Wikimedia Commons' if d[2].startswith('CC BY') else ''),d[2].replace('Public domain','Domaine public'),F[k],hashlib.sha256(open(f,'rb').read()).hexdigest()[:8]]+([C[k][1]] if k in C and C[k][1] else [])
    open(LF,'w',encoding='utf8').write('{'+',\n'.join(json.dumps(k)+':'+json.dumps(J[k],ensure_ascii=False) for k in sorted(J))+'}\n')
    print(len(J),'images ; sans image :',', '.join(vide))
if __name__=='__main__':main(set(sys.argv[1:]))
