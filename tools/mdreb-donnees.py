#!/usr/bin/env python3
"""المدرّب : refait mdreb/donnees.json (clubs, effectifs, compétitions réels) depuis Wikipédia en anglais.
   python3 -I tools/mdreb-donnees.py 2026 [dossier de cache]     (environ 10 min ; 2026 = saison 2026-27)
   À relancer après chaque mercato (début février, septembre). Changer l’année suffit ; ce qui manque est écrit à la fin.
   Seuls des faits sont pris : nom, pays, poste, naissance, club, stade, capacité, couleur du maillot. Ni logo, ni photo.
   Les notes sont CALCULÉES ici (niveau du championnat, du club, notoriété, sélections, âge) : elles ne viennent d’aucun jeu.
   Effectifs absents de Wikipédia : mdreb-complement.txt, à relire à la main."""
import sys,os,re,json,hashlib,time,math,pickle,urllib.request,urllib.parse,urllib.error,collections,datetime
from concurrent.futures import ThreadPoolExecutor
AN=int(sys.argv[1]);CA=sys.argv[2] if len(sys.argv)>2 else '/tmp/mdreb-cache';os.makedirs(CA+'/lot',exist_ok=True)
ICI=os.path.dirname(os.path.abspath(__file__));S=f'{AN}–{(AN+1)%100:02d} ';S0=f'{AN-1}–{AN%100:02d} '
def api(**k):
    k.update(format='json',formatversion=2,maxlag=5);d=urllib.parse.urlencode(k).encode()
    for i in range(9):
        try:
            j=json.load(urllib.request.urlopen(urllib.request.Request('https://en.wikipedia.org/w/api.php',data=d,headers={'User-Agent':'football-squad-reader/1.0 (offline data build)'}),timeout=90))
            if j.get('error',{}).get('code')=='maxlag':time.sleep(5);continue
            return j
        except urllib.error.HTTPError as e:time.sleep(min(60,int(e.headers.get('Retry-After') or 0) or 3*(i+1)))
        except Exception:time.sleep(3*(i+1))
    sys.exit('Wikipédia ne répond pas')
def cache(n,f):
    p=os.path.join(CA,n+'.pkl')
    if os.path.exists(p):return pickle.load(open(p,'rb'))
    v=f();pickle.dump(v,open(p,'wb'));return v
def par50(T,f,fils=2):
    """par paquets de 50, chacun gardé : une coupure ne fait pas tout refaire"""
    def g(ch):
        n=f.__qualname__.split('.')[0]+'-'+hashlib.md5('|'.join(ch).encode()).hexdigest()[:14];return cache('lot/'+n,lambda:f(ch))
    o={}
    with ThreadPoolExecutor(fils) as x:
        for r in x.map(g,[T[i:i+50] for i in range(0,len(T),50)]):o.update(r)
    return o
def suite(q,m):
    for k in('normalized','redirects'):
        for x in q.get(k,[]):m[x['from']]=x['to']
def pages(T,taille=None):
    """titre demandé -> (vrai titre, texte, date) ; taille : début de l’article seulement"""
    def f(ch):
        q=api(action='query',prop='revisions',rvprop='content|timestamp',rvslots='main',redirects=1,titles='|'.join(ch))['query'];m={};suite(q,m)
        P={p['title']:p for p in q['pages'] if 'revisions' in p};o={}
        for t in ch:
            u=t
            for _ in range(4):u=m.get(u,u)
            if u in P:r=P[u]['revisions'][0];c=r['slots']['main']['content'];o[t]=(u,c[:taille] if taille else c,r['timestamp'])
        return o
    return par50(T,f)
def vues(T):
    def f(ch):
        r={};c={}
        while 1:
            j=api(action='query',prop='pageviews',pvipdays=60,titles='|'.join(ch),**c)
            for p in j['query']['pages']:
                if p.get('pageviews'):r[p['title']]=sum(v or 0 for v in p['pageviews'].values())
            if 'continue' in j:c=j['continue']
            else:return r
    return par50(T,f)
def arabe(T):
    def f(ch):
        r={};c={}
        while 1:
            j=api(action='query',prop='langlinks',lllang='ar',lllimit=500,titles='|'.join(ch),**c)
            for p in j['query']['pages']:
                if p.get('langlinks'):r[p['title']]=re.sub(r'\s*[(（].*','',p['langlinks'][0]['title']).strip()
            if 'continue' in j:c=j['continue']
            else:return r
    return par50(T,f)
# ---- compétitions : clé -> articles ; les réserves servent aux montées depuis un étage qu’on ne joue pas
LIG={'MAR1':'Botola Pro','MAR2':'Botola Pro 2','ENG1':'Premier League','ENG2':'EFL Championship','ESP1':'La Liga','ESP2':'Segunda División','ITA1':'Serie A','ITA2':'Serie B','GER1':'Bundesliga','GER2':'2. Bundesliga','FRA1':'Ligue 1','FRA2':'Ligue 2','POR1':'Primeira Liga','NED1':'Eredivisie','KSA1':'Saudi Pro League','TUR1':'Süper Lig','BEL1':'Belgian Pro League','EGY1':'Egyptian Premier League','TUN1':'Tunisian Ligue Professionnelle 1','ALG1':'Algerian Ligue Professionnelle 1'}
RES={'MAR3':[S0+'Botola Pro 2'],'ENG3':[S+'EFL League One'],'ESP3':[S+'Primera Federación'],'ITA3':[S+'Serie C'],'GER3':[S+'3. Liga'],'FRA3':[S+'Ligue 3',S0+'Ligue 2'],'POR2':[S+'Liga Portugal 2'],'NED2':[S+'Eerste Divisie'],'KSA2':[S0+'Saudi Pro League'],'TUR2':[S+'TFF 1. Lig'],'BEL2':[S+'Challenger Pro League'],'EGY2':[S0+'Egyptian Premier League'],'TUN2':[S0+'Tunisian Ligue Professionnelle 1'],'ALG2':[S0+'Algerian Ligue Professionnelle 1']}
PLUS={'MAR3':['CAY Berrechid','Tihad AS','AS Salé','JS Kasba Tadla','RC Oued Zem'],'KSA2':['Al-Orobah FC','Al Raed S.FC','Al Wehda FC'],'TUN2':['EGS Gafsa','Stade Gabèsien','AS Kasserine'],'ALG2':['USM El Harrach','NC Magra','RC Arbaâ'],'EGY2':['El Raja SC','Tersana SC']}
CONT={'UCL':S+'UEFA Champions League league phase','UEL':S+'UEFA Europa League league phase','UECL':S+'UEFA Conference League league phase','CCL':S+'CAF Champions League group stage','CCC':S+'CAF Confederation Cup group stage','ACL':S+'AFC Champions League Elite league stage'}
# article du club -> article qui porte son effectif (club renommé)
ALIAS={'El Sharkia Enppi SC':'ENPPI SC','Montakhab El Suez Petrojet SC':'Petrojet SC'}
TB=lambda v:'Template:'+S+v+' table'
L=cache('lig2',lambda:pages([S+v for v in LIG.values()]+[TB(v) for v in LIG.values()]+sorted({t for v in RES.values() for t in v})+list(CONT.values())))
NET=lambda s:re.sub(r"<[^>]*>|'''?|\{\{[^}]*\}\}",'',s or '').replace('&nbsp;',' ').strip()
LK=re.compile(r'\[\[([^\]|#]+)(?:#[^\]|]*)?(?:\|([^\]]*))?\]\]')
manque=[]
def clubsDe(t):
    if t not in L:manque.append(t);return[]
    s=L[t][1];o={}
    for m in re.finditer(r'\|\s*name_\w+\s*=\s*([^\n]*)',s):
        x=LK.search(m[1])
        if x:o.setdefault(x[1].strip(),NET(x[2] or x[1]))
    if len(o)<10:
        o={};i=re.search(r'==+ ?Stadi',s);u=s[i.start():];u=u[u.index('{|'):];u=u[:u.index('\n|}')]
        for r in re.split(r'\n\|-',u)[1:]:
            x=LK.search(re.sub(r'<ref.*?(</ref>|/>)','',r,flags=re.S))
            if x:o.setdefault(x[1].strip(),NET(x[2] or x[1]))
    return list(o.items())
def tirage(k):
    s=L[CONT[k]][1] if CONT[k] in L else manque.append(CONT[k]) or ''
    i=re.search(r'==+ ?(Teams and seeding|Seeding|Draw)',s)
    if not i:return[]
    s=s[i.start():];o={}
    if k=='ACL':s=s[s.index('Seeding==='):] if 'Seeding===' in s else s;s=s[:s.index('\n|}')]
    for m in re.finditer(r'fbaicon\|(\w{3})[^\n]{0,40}?\[\[([^\]|]+)(?:\|([^\]]*))?\]\]',s):o.setdefault(m[2].strip(),(m[1],NET(m[3] or m[2])))
    return[(a,b,c) for a,(b,c) in o.items()]
brut={k:clubsDe(S+v) for k,v in LIG.items()};res={k:[x for t in v for x in clubsDe(t)]+[(a,a) for a in PLUS.get(k,[])] for k,v in RES.items()};con={k:tirage(k) for k in CONT}
T=sorted({x[0] for d in(brut,res,con) for l in d.values() for x in l}|set(ALIAS.values()))
G=cache('clubs',lambda:pages(T));V=cache('vues-clubs',lambda:vues(sorted({p[0] for p in G.values()})));A=cache('ar-clubs',lambda:arabe(sorted({p[0] for p in G.values()})))
R=lambda t:G[t][0] if t in G else t
U={};nom={};pays={};lig={}
for k,l in brut.items():
    U[k]=[]
    for t,n in l:
        r=R(t)
        if r in lig:continue
        lig[r]=k;nom[r]=n;pays[r]=k[:3];U[k].append(r)
for k,l in con.items():
    U[k]=[]
    for t,p,n in l:
        r=R(t);U[k].append(r)
        if r not in lig and r not in nom:nom[r]=n;pays[r]={'ROM':'ROU','LAT':'LVA'}.get(p,p)
RB=re.compile(r"\b(II|B|Jong|Next Gen|Under-23|Fabril|NXT|Futures|U23|Castilla|Fortuna)$|^Jong ")
for k,l in res.items():
    o=[]
    for t,n in l:
        r=R(t)
        if t in G and r not in nom and not RB.search(r) and r not in ALIAS.values() and r not in o:o.append(r);nom[r]=n
    d=o[-len(PLUS.get(k,[])):] if k in PLUS else [];o=sorted([x for x in o if x not in d],key=lambda r:-V.get(r,0))[:8]
    for r in o+d:pays[r]=k[:3];lig[r]=k
    for r in l:
        x=R(r[0])
        if x in nom and x not in lig and x not in[c for q in con for c in U.get(q,[])]:nom.pop(x)
    U[k]=(o+d)[:8]
clubs=[r for r in nom if r in lig and r in U[lig[r]] or any(r in U[q] for q in CONT)]
# ---- effectifs
PL=re.compile(r'\{\{\s*(?:[Ff]s|[Ff]ootball [Ss]quad|[Ee]fs|[Ff]s2|[Ee]xtended football squad)[ _]player\d?\s*\|((?:[^{}]|\{\{(?:[^{}]|\{\{[^{}]*\}\})*\}\})*)\}\}')
def champs(s):
    o={};n=0;b='';prof=0
    for c in s+'|':
        if c in'[{':prof+=1
        elif c in']}':prof-=1
        if c=='|' and prof<=0:
            if '=' in b:a,v=b.split('=',1);o[a.strip().lower()]=v.strip()
            b=''
        else:b+=c
    return o
def effectif(t):
    s=G[ALIAS.get(t,t)][1] if ALIAS.get(t,t) in G else '';s=re.sub(r'<!--.*?-->','',s,flags=re.S);s=re.sub(r'<ref[^>/]*>.*?</ref>|<ref[^>]*/>','',s,flags=re.S)
    H=[m.start() for m in re.finditer(r'\n==+[^=\n]+==+',s)]+[len(s)];b=[]
    for a,c in zip([0]+H,H):
        q=[champs(m[1]) for m in PL.finditer(s[a:c])]
        if len(q)>len(b) and len(b)<15:b=q
    o=[]
    for f in b:
        n=f.get('name','') or ' '.join([f.get('first',''),f.get('last','')]);x=LK.search(n);w=NET(re.sub(LK,lambda m:m[2] or m[1],n));w=re.sub(r'\s*\(.*?\)','',w).strip()
        if not w or re.search(r'vacant|retired|TBD',w,re.I):continue
        z=re.search(r'on loan from\s*(?:\[\[([^\]|]+)|)',f.get('other',''));ps=NET(f.get('pos','')).upper()[:2]
        o.append({'n':w,'t':x[1].strip() if x else None,'c':NET(f.get('nat','')).upper()[:3],'p':ps if ps in('GK','DF','MF','FW') else 'MF','no':int(re.sub(r'\D','',f.get('no',''))[:2] or 0),'ln':R(z[1].strip()) if z and z[1] else None})
    return o
E={r:effectif(next((t for t in G if G[t][0]==r),r)) for r in clubs}
cl=None
for l in open(os.path.join(ICI,'mdreb-complement.txt'),encoding='utf8'):
    l=l.strip()
    if l.startswith('= '):cl=l[2:];pris=cl in E and len(E[cl])<15;E[cl]=[] if pris else E.get(cl,[])
    elif cl and pris and l and l[0]!='#':n,w,p,c,a=l.split('|');E[cl].append({'n':w,'t':None,'c':c,'p':p,'no':int(n or 0),'ln':None,'a':AN-int(a) if a else 0})
TJ=sorted({j['t'] for l in E.values() for j in l if j['t']})
print(len(clubs),'clubs',sum(map(len,E.values())),'joueurs',len(TJ),'articles',flush=True)
F=cache('joueurs',lambda:pages(TJ,9000));VJ=cache('vues-joueurs',lambda:vues(sorted({p[0] for p in F.values()})));AJ=cache('ar-joueurs',lambda:arabe(sorted({p[0] for p in F.values()})))
PO=[('G',r'goalkeeper'),('DC',r'cent(?:re|er|ral)[- ]?(?:back|defender)|sweeper'),('DD',r'right[- ](?:wing[- ]?)?back|right[- ]?wingback'),('DG',r'left[- ](?:wing[- ]?)?back|left[- ]?wingback'),('MD',r'defensive midfield'),('MO',r'attacking midfield'),('AD',r'right[- ](?:wing(?:er|\b)(?![- ]?back)|midfield)'),('AG',r'left[- ](?:wing(?:er|\b)(?![- ]?back)|midfield)'),('MC',r'central midfield|box-to-box'),('BU',r'striker|cent(?:re|er)[- ]forward|second striker'),('W',r'winger'),('FB',r'(?:^|\W)(?:full|wing)[- ]?back'),('df',r'defender'),('mf',r'midfielder'),('fw',r'forward')]
def fiche(j):
    j['v']=0;j['s']=0
    if not j['t'] or j['t'] not in F:return
    t,s,_=F[j['t']];j['v']=VJ.get(t,0);j['w']=t;j['ar']=AJ.get(t)
    if not re.search(r'nfobox (?:football|soccer)',s,re.I):j['v']=0;j['ar']=None;return
    s=re.sub(r'<ref[^>/]*>.*?</ref>|<ref[^>]*/>|<!--.*?-->','',s,flags=re.S);g=lambda k:(re.search(r'\|\s*'+k+r'\s*=[ \t]*([^\n]*)',s) or[0,''])[1]
    m=re.search(r'(19[6-9]\d|20[01]\d)\s*\|\s*(\d{1,2})\s*\|\s*(\d{1,2})',g('birth_date')) or re.search(r'(19[6-9]\d|20[01]\d)',g('birth_date'))
    if m:j['a']=int(m[1])+(1 if m.lastindex>1 and int(m[2])>6 else 0)*.5
    p=g('position').lower();P=[a for a,r in PO if re.search(r,p)]
    if 'W' in P:P=[x for x in P if x!='W']+([] if {'AD','AG'}&set(P) else ['AD','AG'])
    if 'FB' in P:P=[x for x in P if x!='FB']+([] if {'DD','DG'}&set(P) else ['DD','DG'])
    j['P']=[x for x in P if x.isupper()]
    N=lambda x:int(re.sub(r'\D','',x.split('(')[0])[:4] or 0)
    j['ap']=sum(N(g(f'caps{i}')) for i in range(1,16));Q=[(i,g(f'clubs{i}')) for i in range(1,16) if g(f'clubs{i}')]
    if Q:i,c=Q[-1];x=LK.search(c);j['der']=x and x[1];j['gb']=N(g(f'goals{i}'))/max(12,N(g(f'caps{i}')));j['ad']=N(g(f'caps{i}'))
    for i in range(1,12):
        q=g(f'nationalteam{i}')
        if q and not re.search(r'U-?\d\d|under|olympic|youth',q,re.I):j['s']=max(j['s'],N(g(f'nationalcaps{i}')))
for l in E.values():
    for j in l:fiche(j)
# un joueur dans deux clubs : celui de sa fiche, sinon le premier
vu=collections.defaultdict(list)
for r,l in E.items():
    for j in l:
        if j.get('w'):vu[j['w']].append((r,j))
for w,l in vu.items():
    if len(l)>1:
        d=l[0][1].get('der');b=next((r for r,_ in l if d and R(d)==r),l[0][0]);pris=0
        for r,j in l:
            if r==b and not pris:pris=1
            else:E[r].remove(j)
# ---- niveaux : fourchette (premier, dernier) d’un titulaire moyen par championnat, à nous
FO={'ENG1':(86,75),'ESP1':(86,71),'GER1':(86,70),'ITA1':(84,70),'FRA1':(86,69),'POR1':(80,62),'NED1':(78,62),'TUR1':(80,63),'BEL1':(76,63),'KSA1':(81,61),'ENG2':(74,65),'ESP2':(70,62),'GER2':(70,62),'ITA2':(70,61),'FRA2':(68,60),'EGY1':(73,56),'MAR1':(72,58),'TUN1':(69,54),'ALG1':(69,56),'MAR2':(60,52),'ENG3':(66,59),'ESP3':(61,56),'ITA3':(62,57),'GER3':(62,57),'FRA3':(61,55),'POR2':(62,56),'NED2':(62,56),'TUR2':(64,58),'BEL2':(61,55),'KSA2':(61,57),'EGY2':(58,53),'TUN2':(54,50),'ALG2':(56,51),'MAR3':(52,48)}
FC={'SCO':(75,68),'GRE':(76,66),'UKR':(76,74),'CZE':(75,65),'AUT':(75,67),'DEN':(74,68),'CRO':(74,68),'SRB':(75,70),'NOR':(75,66),'SUI':(70,66),'POL':(71,68),'JPN':(71,66),'KOR':(69,65),'UAE':(71,65),'QAT':(71,63),'IRN':(68,65),'CHN':(67,64),'RSA':(70,60),'TAN':(65,58),'SDN':(67,64),'ANG':(65,54),'THA':(64,58),'MAS':(66,64),'UZB':(65,63),'AUS':(64,61)}
lv=lambda x:math.log10(x+30)
def moy(l):l=[x for x in l];return sum(l)/max(1,len(l))
def ecart(d):
    m=moy(d.values());e=math.sqrt(moy([(x-m)**2 for x in d.values()])) or 1;return{k:(v-m)/e for k,v in d.items()}
def points(k):
    """points par match du classement en cours, si l’article le donne en clair"""
    o={};n=LIG.get(k,'');s=L.get(S+n,(0,''))[1]+L.get(TB(n),(0,''))[1]
    noms={m[1]:R(LK.search(m[2])[1].strip()) for m in re.finditer(r'\|\s*name_(\w+)\s*=\s*([^\n]*)',s) if LK.search(m[2])};P=collections.defaultdict(lambda:[0,0])
    # classement fabriqué par Wikipédia à partir des résultats : match_AAA_BBB = 2–1
    for m in re.finditer(r'\|\s*match_(\w+?)_(\w+)\s*=\s*\[*(?:[^\n|\]]*\|)?\s*(\d+)\s*[–-]\s*(\d+)',s):
        x,y=int(m[3]),int(m[4])
        for c,p in((m[1],3 if x>y else x==y),(m[2],3 if y>x else x==y)):P[c][0]+=p;P[c][1]+=1
    for c,r in noms.items():
        g=lambda q:int((re.search(r'\|\s*'+q+'_'+c+r'\s*=\s*(\d+)',s) or[0,'0'])[1]);w,d,l=g('win'),g('draw'),g('loss')
        if w+d+l>4:o[r]=(3*w+d)/(w+d+l)
        elif P[c][1]>4:o[r]=P[c][0]/P[c][1]
    return o
niv={}
cat=collections.defaultdict(list)
for r in clubs:cat[lig.get(r) or 'x'+pays[r]].append(r)
for k,l in cat.items():
    j=ecart({r:moy(sorted([lv(x['v']) for x in E[r]] or[1.5])[-14:]) for r in l});c=ecart({r:lv(V.get(r,0)) for r in l});pt=points(k) if k in LIG else{};pt=ecart({r:pt.get(r,moy(pt.values())) for r in l}) if len(pt)>=len(l)*.8 else None;k in LIG and not pt and manque.append('classement '+k)
    eu=lambda r:next((b for q,b in(('UCL',1.1),('UEL',.6),('UECL',.35),('CCL',1),('CCC',.7),('ACL',.7)) if r in U[q]),0)
    z={r:(.4*j[r]+.2*c[r]+.55*pt[r] if pt else .5*j[r]+.4*c[r])+eu(r) for r in l};hi,lo=FO.get(k) or FC.get(k[1:],(66,60));a,b=max(z.values()),min(z.values())
    for r in l:niv[r]=lo+(hi-lo)*(((z[r]-b)/(a-b)) if a>b else .7)
def note(j,r,zv):
    n=niv[r];age=AN+1-(j.get('a') or AN-25);x=n-3.2+3.6*zv
    if j['s']>4:x+=min(2.5,j['s']/25)
    if j.get('ad',0)>25:x+=1
    # la notoriété seule : une vedette reste une vedette dans un club moyen
    # … mais il faut avoir joué : vu = matchs de championnat, plus trois fois les sélections
    ex=j.get('ap',0)+3*j['s'];pl=70+6.4*math.log1p(ex/12)
    if j['v']>3000 and age<36:x=.62*x+.38*max(x,58+7.6*(math.log10(j['v'])-2.6)*1.62)
    if 'w' in j and age<27:x=min(x,max(pl,n-6 if age>19 else 0,58))
    if age<20:x-=2.5*(20-age)*(.35 if zv>1 else 1)
    if age>33:x-=(age-33)*(.6 if j['p']=='GK' else 1.3)
    return max(38,min(94,x))
def postes(l):
    """complète les postes que l’article ne précise pas, là où l’équipe manque de monde"""
    q=collections.Counter(p for j in l for p in j.get('P',[])[:1]);v={'DF':{'DC':4,'DD':2,'DG':2},'MF':{'MD':2,'MC':4,'MO':2},'FW':{'BU':3,'AD':2,'AG':2}}
    for j in l:
        P=j.get('P') or[]
        if j['p']=='GK' or 'G' in P:j['P']=['G'];continue
        if not P:b=min(v[j['p']],key=lambda c:q[c]/v[j['p']][c]);P=[b];q[b]+=1
        j['P']=P[:3]
for r,l in E.items():
    postes(l);z=ecart({i:lv(j['v']) for i,j in enumerate(l)}) if l else{}
    for i,j in enumerate(l):j['r']=note(j,r,max(-1.8,min(2.2,z[i])))
    l.sort(key=lambda j:-j['r']);g=[j for j in l if j['P'][0]=='G'][:3];E[r]=g+[j for j in l if j['P'][0]!='G'][:30-len(g)]
# ---- sortie
IX={r:i for i,r in enumerate(clubs)};CO=lambda s:(re.search(r'[0-9A-Fa-f]{6}',s or '') or[None])[0]
# maillots à motif : la couleur n’est pas écrite dans l’article ; [maillot, short]
MA=dict(x.split('=') for x in '''Raja CA=007a3d/ffffff;IR Tanger=2f6fd0/ffffff;RCA Zemamra=e8792b/222222;WS Temara=d3202b/ffffff;Wydad Fez=d3202b/ffffff;USM Oujda=1c7a3c/ffffff;Brentford=d20000/111111;Crystal Palace=1b458f/c4122e;Newcastle United=1a1a1a/ffffff;Blackburn Rovers=1558b0/ffffff;Bristol City=d4131f/ffffff;Burnley=6c1d45/99d6ea;Queens Park Rangers=1d5ba4/ffffff;Southampton=d71920/111111;Stoke City=e03a3e/ffffff;West Ham United=7a263a/8ecae6;Alavés=0761af/ffffff;Athletic Bilbao=ee2523/111111;Celta Vigo=8ac3ee/ffffff;Celta Fortuna=8ac3ee/ffffff;Deportivo A Coruña=1a6fc4/ffffff;Elche=05642c/ffffff;Espanyol=007fc8/ffffff;Málaga=3fa0dc/ffffff;Osasuna=c8102e/0a1f44;Racing Santander=0b8a43/111111;Real Sociedad B=0067b1/ffffff;Real Sociedad=0067b1/ffffff;Leganés=0a5aa8/ffffff;Girona=cd2534/ffffff;Sporting Gijón=d7141a/0d3b8c;Tenerife=1f4e9e/ffffff;Valladolid=6a2c91/ffffff;Córdoba=007a3d/ffffff;Castellón=1a1a1a/ffffff;Atalanta=1e71b8/111111;Genoa=a8172c/0b1f3a;Juventus=1a1a1a/ffffff;Napoli=12a0d7/ffffff;Udinese=1a1a1a/ffffff;Cremonese=c8102e/9aa0a6;Mantova=c8102e/ffffff;Padova=c8102e/ffffff;Südtirol=c8102e/ffffff;Vicenza=c8102e/ffffff;Virtus Entella=5bb5e8/ffffff;Werder Bremen=1d9053/ffffff;SV Elversberg=1a1a1a/ffffff;Borussia Mönchengladbach=1a1a1a/18a558;RB Leipzig=dd0741/ffffff;Hertha BSC=005ca9/ffffff;Auxerre=1d5fae/ffffff;Lens=e3001b/f5d000;Lorient=f58113/111111;Lyon=1a4fa3/d3202b;Marseille=2faee0/ffffff;Troyes=1558b0/ffffff;Boulogne=c8102e/111111;Annecy=c8102e/ffffff'''.split(';'))
def info(r):
    s=G[next((t for t in G if G[t][0]==r),r)][1] if any(G[t][0]==r for t in G) else '';s=re.sub(r'<ref[^>/]*>.*?</ref>|<ref[^>]*/>|<!--.*?-->','',s,flags=re.S)
    g=lambda k:(re.search(r'\|\s*'+k+r'\s*=[ \t]*([^\n|]*(?:\[\[[^\]]*\]\][^\n|]*)?)',s) or[0,''])[1]
    gr=g('ground') or g('stadium');x=LK.search(gr);st=NET(x[2] or x[1]) if x else NET(gr);c=re.search(r'\d[\d,. ]{2,}',NET(re.sub(r'\{\{\w+\|([\d,]+)\}\}',r'\1',g('capacity'))));c=int(re.sub(r'\D','',c[0])) if c else 0
    return[st[:40],c if 300<c<130000 else 0,*(MA[re.sub(r'\s*\(.*?\)','',nom[r])].split('/') if re.sub(r'\s*\(.*?\)','',nom[r]) in MA else [(CO(g('body1')) or 'ffffff').lower(),(CO(g('shorts1')) or CO(g('leftarm1')) or '222222').lower()]),(CO(g('body2')) or '').lower()]
def ligne(j):
    a=j.get('a') or 0;o=[j['n'],j.get('ar') or 0,j['c'],'/'.join(j['P']),a,round(j['r'],1),j['no'],IX.get(j['ln'],-1) if j['ln'] else -1]
    if j['P'][0] in('BU','AD','AG','MO') and j.get('gb'):o.append(min(99,round(100*j['gb'])))
    return o
D={'v':1,'date':max(p[2] for p in G.values())[:10],'an':AN,'comp':{k:[IX[r] for r in l if r in IX] for k,l in U.items()},'clubs':[[re.sub(r'\s*\(.*?\)','',nom[r]),A.get(r) or 0,pays[r],lig.get(r,''),round(niv[r],1),*info(r),[ligne(j) for j in E[r]]] for r in clubs]}
f=os.path.join(ICI,'..','mdreb','donnees.json');json.dump(D,open(f,'w',encoding='utf8'),ensure_ascii=False,separators=(',',':'))
print(os.path.getsize(f)//1024,'Ko ; date',D['date']);print({k:len(v) for k,v in D['comp'].items()})
print('articles manquants :',manque);print('effectifs de moins de 15 joueurs :',[(nom[r],lig.get(r,pays[r]),len(E[r])) for r in clubs if len(E[r])<15])
N=[j for l in E.values() for j in l];print(len(N),'joueurs ; nom arabe',sum(1 for j in N if j.get('ar')),'; naissance',sum(1 for j in N if j.get('a')),'; poste précis',sum(1 for j in N if j.get('w')))
