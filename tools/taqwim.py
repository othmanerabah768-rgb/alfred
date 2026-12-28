#!/usr/bin/env python3
"""Mois hégiriens du Maroc pour js/58-taqwim.js.   pip install ephem ; python3 tools/taqwim.py
OF : premiers jours annoncés par le ministère des Habous et des Affaires islamiques (communiqués repris par MAP, SNRT News, Hespress, Le Matin...). Vérifiés un par un : ne jamais y mettre une date calculée.
PR : mois à venir. Au Maroc un mois commence quand le croissant est vu à l'œil nu le soir du 29. Le calcul donne donc une date attendue, et une marge quand le croissant est à la limite :
q d'Odeh (2004) au « meilleur moment » (4/9 entre les couchers), meilleure valeur de sept villes, de Tanger à Dakhla :
  >= 5,65 visible à l'œil nu ; < 2 non visible à l'œil nu ; entre les deux : le mois peut commencer un jour plus tôt ou plus tard.
Contrôle : le script s'arrête si un seul des mois annoncés contredit les deux zones sûres."""
import datetime as D,json,math,pathlib,re,sys
import ephem
OF=dict(x.split() for x in """1447-1 2025-06-27
1447-2 2025-07-26
1447-3 2025-08-25
1447-4 2025-09-24
1447-5 2025-10-24
1447-6 2025-11-22
1447-7 2025-12-22
1447-8 2026-01-21
1447-9 2026-02-19
1447-10 2026-03-20
1447-11 2026-04-19
1447-12 2026-05-18
1448-1 2026-06-17
1448-2 2026-07-16
1448-3 2026-08-14
1448-4 2026-09-13
1448-5 2026-10-13
1448-6 2026-11-11
1448-7 2026-12-11""".splitlines())
FIN=(1456,1)
SUR,NON,MILIEU=5.65,2.0,4.6 # MILIEU : entre les deux zones, valeur qui sépare le mieux les mois annoncés de 1447 et 1448
VILLES=[(35.77,-5.80),(34.68,-1.91),(34.02,-6.84),(31.63,-8.0),(30.42,-9.6),(27.15,-13.2),(23.68,-15.96)]
J=D.timedelta(1)
def odeh(d,la,lo):
    o=ephem.Observer();o.lat,o.lon=str(la),str(lo);o.pressure=0;o.horizon='-0:50';o.date=D.datetime(d.year,d.month,d.day,12)
    s,m=ephem.Sun(),ephem.Moon();ss=o.next_setting(s);o.horizon='-0:34';o.date=ss;m.compute(o)
    if m.alt<0:return -9
    ms=o.next_setting(m,use_center=False);lag=ms-ss
    if lag>.5:lag=0
    o.date=ss+lag*4/9;m.compute(o);s.compute(o)
    w=m.size/120*(1-math.cos(ephem.separation(m,s))) # largeur du croissant, minutes d'arc
    return math.degrees(m.alt-s.alt)-(-.1018*w**3+.7319*w**2-6.3226*w+7.1651)
soir=lambda d:max(odeh(d,*v) for v in VILLES)
L=[(k,D.date.fromisoformat(v)) for k,v in OF.items()]
for (_,a),(k,b) in zip(L,L[1:]):
    n,v=(b-a).days,soir(a+28*J)
    if n not in (29,30) or (n==29 and v<NON) or (n==30 and v>=SUR):sys.exit(f'{k} : {n} jours, q={v:.2f}, à revoir')
    print(k,n,f'{v:.2f}','' if v<NON or v>=SUR else 'limite')
y,m=map(int,L[-1][0].split('-'));lune=ephem.next_new_moon(ephem.Date(D.datetime.combine(L[-1][1]+5*J,D.time())));lo=md=hi=L[-1][1];PR={}
while (y,m)<FIN:
    y,m=(y,m+1) if m<12 else (y+1,1);b=lune.datetime().date();ev=[(b+i*J,soir(b+i*J)) for i in range(4)]
    f=lambda q:next(d for d,v in ev if v>=q)+J
    a,c,z=f(NON),f(MILIEU),f(SUR)
    assert (c-md).days in (29,30) and (a-hi).days>=28 and (z-lo).days<=31,(y,m)
    PR[f'{y}-{m}']=[str(c),(a-c).days,(z-c).days];lo,md,hi=a,c,z;lune=ephem.next_new_moon(ephem.Date(lune+3))
F=pathlib.Path(__file__).resolve().parent.parent/'js/58-taqwim.js';s=F.read_text()
for n,o in (('TQ_OF',OF),('TQ_PR',PR)):s,k=re.subn(r'const '+n+r'=\{.*?\};',lambda _:'const '+n+'='+json.dumps(o,separators=(',',':'))+';',s,flags=re.S);assert k==1
F.write_text(s);print(len(OF),'annoncés,',len(PR),'attendus,',sum(1 for x in PR.values() if x[1] or x[2]),'avec marge')
