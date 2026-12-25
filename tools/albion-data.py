#!/usr/bin/env python3
"""Albion Online : armes, armures, capes et leurs sorts, depuis les fichiers du jeu (github.com/ao-data/ao-bin-dumps), avec le texte arabe officiel.
Usage : python3 -I tools/albion-data.py <dossier ao-bin-dumps>  ->  albion/objets.json, albion/sorts.json
Un nombre qu'on ne sait pas lire est remplacé par « … », jamais inventé. Les dégâts sont les valeurs de base des patch notes (ils montent avec l'Item Power)."""
import json,re,sys,os,subprocess
S=sys.argv[1].rstrip('/')+'/';R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','albion');os.makedirs(R,exist_ok=True)
J=lambda n:json.load(open(S+n,encoding='utf8'));li=lambda x:[] if x is None else x if isinstance(x,list) else [x]
T={}
for t in J('localization.json')['tmx']['body']['tu']:T[t['@tuid']]={v['@xml:lang'][:2]:v.get('seg') or '' for v in li(t.get('tuv')) if v['@xml:lang'] in('EN-US','AR-SA')}
I=J('items.json')['items'];SP=J('spells.json')['spells'];Z={s['@uniquename']:(k,s) for k,v in SP.items() if isinstance(v,list) for s in v if isinstance(s,dict) and '@uniquename' in s}
O={};
for k,v in I.items():
    for x in li(v):
        if isinstance(x,dict) and '@uniquename' in x:O[x['@uniquename']]=x
nu=lambda u:re.sub(r'^T\d+_','',re.sub(r'@\d+$','',u))
F={'unlus':0,'lus':0};DM={}
ABS={'craftingquality','crafttime','energyregeneration','hitpointsregeneration','itempower','magicresistance','movespeed','physicalarmor','maxload'}# les autres « buff » sont des taux
ALIAS={'channeling':'channelingspell'}
def cle(o,n):
    n=n.lower()
    for k in o:
        if k.lower()==n:return o[k]
def bornes(v):# « 5 », « 4-7.5 », « A 0:0;0.4:12 » (instant:valeur)
    v=str(v)
    if ':' in v:return [float(x.split(':')[1]) for x in re.sub(r'^[A-Z]+ ','',v).split(';')]
    return [float(x) for x in re.findall(r'\d+(?:\.\d+)?',v)]
def val(ref,moi):
    if re.match(r'^[\d.]+[%sm]?$',ref):return ref
    m=re.match(r'^\$\$(\w+)\.(.+?)\$?$',ref) or re.match(r'^\$()(.+?)\$?$',ref)
    if not m:return None
    s=Z.get(m[1] or moi)
    if not s:return None
    o=s[1];P=[]
    for p in m[2].split('.'):
        q=re.match(r'^(\w+)(?:\[(\d+)\])?$',p)
        if not q:return None
        P.append(q)
    def cherche(o,n):# les fichiers glissent parfois un niveau (area > shape > node)
        if isinstance(o,dict):
            for m in(n,ALIAS.get(n,n)):
                if cle(o,m) is not None:return li(cle(o,m))
            for a in('area','shape','node','fill'):
                for y in li(o.get(a)):
                    r=cherche(y,n)
                    if r:return r
        return []
    ch=None
    for q in P[:-1]:
        if q[1]=='ifcharge':ch=int(q[2] or 0);q=re.match(r'^(\w+)(?:\[(\d+)\])?$','ifcharge')
        L=cherche(o,q[1]);i=int(q[2] or 0)
        if i>=len(L) or not isinstance(L[i],dict):return None
        o=L[i]
    c=P[-1][1];par=P[-2][1] if len(P)>1 else ''
    v=next((o[k] for k in o if k.lower()=='@'+c.lower()),None)
    try:
        if ch is not None:v=li(o.get('change'))[ch]['@value']
        m=re.match(r'^(radius|width|height|distance|angle)_(start|end|min|max)$',c)
        if m and v is None:
            b=bornes(o.get('@'+m[1],''));v={'start':b[0],'end':b[-1],'min':min(b),'max':max(b)}[m[2]]
        if v is None and par in('knockback','push') and c in('duration','time'):v=float(o['@distance'])/float(o['@movespeed'])
        if v is None and c=='totalduration' and '@effectcount' in o:
            if o.get('@initialeffectinterval',o['@effectinterval'])!=o['@effectinterval']:return None# début décalé : on ne sait pas comment le jeu arrondit
            v=float(o['@effectinterval'])*float(o['@effectcount'])
        if v is None and c=='totalduration':v=float(o['@interval'])*float(o['@count'])
        if v is None and c=='totalchange':v=float(o['@change'])*float(o['@count'])
        if v is None and c=='time' and '@interval' in o:v=float(o['@interval'])*float(o['@count'])
        f=float(v)
    except(KeyError,TypeError,ValueError,IndexError):return None
    n=lambda f:('%.2f'%abs(f)).rstrip('0').rstrip('.')
    pc=par in('buffovertime','buff') and c.startswith('value') and(o.get('@type') not in ABS or abs(f)<=3) or c.endswith('factor') or c in('chance','percentage')
    if pc:return n(f*100)+'%'
    if re.search(r'time|interval|duration|delay|cooldown',c):return n(f)+'s'
    if re.search(r'radius|distance|range|width|height',c):return n(f)+'m'
    if 0<abs(f)<1:return n(f*100)+'%'# une part (de la vie, de la résistance…)
    return n(f)
def texte(u,s,l):
    d=(T.get(s.get('@descriptionlocatag') or '@SPELLS_'+u+'_DESC') or {}).get(l) or ''
    refs=[x.get('@tag','') for x in li(((s.get('locareferences') or {}).get('description') or {}).get('locareference'))]
    def rep(ref):
        v=val(ref,u);F['lus' if v else 'unlus']+=1
        if not v:DM[ref]=u
        return v or '…'
    d=re.sub(r'\{(\d+)\}',lambda m:rep(refs[int(m[1])]) if int(m[1])<len(refs) else rep('?'+m[0]),d)
    d=re.sub(r'\$\$?\w+(?:\[\d+\])?(?:\.\w+(?:\[\d+\])?)+\$?|\$\w+\$',lambda m:rep(m[0]),d)
    d=re.sub(r'\[/?[a-z]+\]','',d).replace('[#] ','');d=re.sub(r'(\d(?:\.\d+)?)s\s*(ثواني|ثوانٍ|ثانية|ثوان)',r'\1 \2',d);d=re.sub(r'(\d(?:\.\d+)?)m\s*(من الأمتار|أمتار|مترًا|متر)',r'\1 \2',d)
    if l=='AR':d=re.sub(r'(?<=[\u0621-\u064A])(?=[\d…])|(?<=[\d%…])(?=[\u0621-\u064A])|(?<=\d[sm])(?=[\u0621-\u064A])',' ',d);d=re.sub(r' +([.،:])',r'\1',d)
    return re.sub(r'[ \t]+',' ',re.sub(r'\n{3,}','\n\n',d)).strip()
SO={}
def sort(u):
    if u in SO:return True
    if u not in Z:return False
    k,s=Z[u];n=T.get(s.get('@namelocatag') or '@SPELLS_'+u) or {}
    if not n.get('EN'):return False
    o={'n':n['EN'],'a':n.get('AR',''),'d':texte(u,s,'EN'),'t':texte(u,s,'AR')}
    if k=='passivespell':o['p']=1
    else:
        for a,b in(('c','@recastdelay'),('e','@energyusage'),('r','@castrange')):
            v=s.get(b)
            if v and float(v):o[a]=float(v) if float(v)%1 else int(float(v))
        # un sort qui se relance (Hawk Shot…) : le vrai temps de recharge est celui du dernier
        for t in li(((s.get('locareferences') or {}).get('statblock') or {}).get('locareference')):
            m=re.match(r'^\$\$(\w+)\.recastdelay\$$',t.get('@tag',''))
            if m and m[1] in Z and 'c' not in o:
                v=float(Z[m[1]][1].get('@recastdelay') or 0)
                if v:o['c']=v if v%1 else int(v)
    SO[u]=o;return True
def liste(x,prof=0):
    c=x.get('craftingspelllist') or {};
    if not isinstance(c,dict):return []
    b=[]
    if c.get('@reference') and prof<5 and c['@reference'] in O:b=liste(O[c['@reference']],prof+1)
    ote={y['@uniquename'] for y in li(c.get('removespell'))};b=[y for y in b if y[0] not in ote]
    return b+[(y['@uniquename'],y.get('@slots','')) for y in li(c.get('craftspell'))]
ADJ=re.compile(r"^(Beginner|Novice|Journeyman|Adept|Expert|Master|Grandmaster|Elder)'s ");ADA=re.compile(r"\s*(لل?(مبتدئ|بارع|خبير|سيد|حرفي|متدرب|شيخ|ماهر|أستاذ)\S*)$")
OB={}
def objet(x,c):
    u=nu(x['@uniquename']);n=T.get(x.get('@localizationnamelocatag') or '@ITEMS_'+x['@uniquename']) or {}
    if not n.get('EN') or u in OB or u.startswith('UNIQUE'):return
    L=[(s,k) for s,k in liste(x) if sort(s)];o={'t':x['@uniquename'],'c':c,'n':ADJ.sub('',n['EN']),'a':ADA.sub('',n.get('AR',''))}
    if x.get('@twohanded')=='true':o['2']=1
    q={}
    for s,k in L:q.setdefault('P' if SO[s].get('p') else 'QWE'[int(k)-1] if k in('1','2','3') else 'Q',[]).append(s)
    if q:o['s']=q
    OB[u]=o
TI=lambda L,c=None:sorted([x for x in L if x.get('@tier') in('4','5','6')],key=lambda x:x['@tier'])
for x in TI(li(I['weapon'])+li(I['transformationweapon'])):
    if x['@shopcategory']=='weapons':objet(x,x['@shopsubcategory1'])
for x in TI(li(I['equipmentitem'])):
    s=x['@slottype'];
    if x['@shopcategory'] in('head','armors','shoes') and x.get('@shopsubcategory1')!='other' and s in('head','armor','shoes'):objet(x,x['@shopsubcategory1'])
    elif x['@shopcategory']=='offhands':objet(x,'offhand')
    elif x['@shopcategory']=='capes' and s=='cape' and 'accessoires' in x.get('@shopsubcategory1',''):objet(x,'cape')
G={}
for x in li(I['consumableitem']):
    if re.search(r'_(POTION|MEAL)_',x['@uniquename']) and (T.get('@ITEMS_'+x['@uniquename']) or {}).get('EN'):G.setdefault(nu(x['@uniquename']),[]).append(x)
for u,L in G.items():
    L.sort(key=lambda x:x['@tier']);N=[re.sub(r'^(Minor|Major) ','',T['@ITEMS_'+x['@uniquename']]['EN']).split() for x in L];k=0
    while all(len(n)>k for n in N) and len({n[-1-k] for n in N})==1:k+=1
    OB[u]={'t':L[-1]['@uniquename'],'c':'conso','n':' '.join(N[0][-k:]) if k else ' '.join(N[-1])}
d=subprocess.run(['git','-C',S,'log','-1','--format=%cs'],capture_output=True,text=True).stdout.strip()
E=lambda n,o:open(os.path.join(R,n),'w',encoding='utf8').write(json.dumps(o,ensure_ascii=False,separators=(',',':')))
E('objets.json',{'d':d,'o':OB});E('sorts.json',SO)
print(d,len(OB),'objets',len(SO),'sorts',F,'sans arabe',sum(not s['t'] for s in SO.values()),'sans texte',sum(not s['d'] for s in SO.values()))
if '-v' in sys.argv:
    for r,u in list(DM.items())[:60]:print(u,r)
