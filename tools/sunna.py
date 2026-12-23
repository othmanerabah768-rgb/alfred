#!/usr/bin/env python3
"""Fabrique coran/sunna.json et coran/charh.json : موسوعة الأحاديث النبوية (HadeethEnc.com).
   python3 -I tools/sunna.py <dossier>   avec, dans ce dossier :
     ar.csv      https://hadeethenc.com/ar/browse/download/ar/csv        (fichier officiel, en arabe)
     cat.json    https://hadeethenc.com/api/v1/categories/list/?language=ar
     c/<id>.json liste des identifiants de hadiths de chaque catégorie (api/v1/hadeeths/list, toutes les pages)
Conditions du site : texte ni changé, ni complété, ni coupé ; nommer HadeethEnc.com et la version ; suivre les nouvelles versions.
Les colonnes sont donc copiées telles quelles : ce programme relit ses fichiers et s’arrête si une lettre diffère du fichier officiel."""
import sys, os, re, csv, io, json, hashlib
D = sys.argv[1]; ICI = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(ICI, '../coran')
def ok(c, m):
    print(('ok   ' if c else 'RATÉ ') + m)
    if not c: sys.exit(1)
brut = open(os.path.join(D, 'ar.csv'), encoding='utf-8-sig', newline='').read()
v = re.search(r'Last update: (\S+) \S+ \((v[\d.]+)\)', brut); k = brut.index('id,title,hadith_text')
ok('Source: https://hadeethenc.com/ar' in brut[:k], 'fichier officiel HadeethEnc.com %s du %s' % (v[2], v[1]))
R = list(csv.DictReader(io.StringIO(brut[k:]))); ID = [int(r['id']) for r in R]
ok(len(R) == len(set(ID)) and len(R) > 3500, '%d hadiths, chacun une seule fois' % len(R))
ok(all(r['title'].strip() and r['hadith_text'].strip() and r['explanation'].strip() and r['grade'].strip() and r['takhrij'].strip() for r in R), 'chacun a son texte, son explication, son degré et sa source')
ok(all(r['link'] == 'https://hadeethenc.com/ar/browse/hadith/' + r['id'] for r in R), 'lien de chaque hadith')
C = json.load(open(os.path.join(D, 'cat.json'), encoding='utf-8')); rang = {i: n for n, i in enumerate(ID)}; cats = []
for c in C:
    L = json.load(open(os.path.join(D, 'c', '%s.json' % c['id']), encoding='utf-8')); L = {int(x['id']) if isinstance(x, dict) else int(x) for x in (L['data'] if isinstance(L, dict) else L)}
    if len(L) != int(c['hadeeths_count']): ok(False, 'catégorie %s : %d ≠ %s' % (c['id'], len(L), c['hadeeths_count']))
    cats.append([int(c['id']), int(c['parent_id'] or 0), c['title'], sorted(rang[i] for i in L if i in rang)])
ok(sum(1 for c in cats if not c[1]) == 7, '%d catégories, dont 7 principales' % len(cats))
G = sorted({r['grade'] for r in R}, key=lambda g: -sum(r['grade'] == g for r in R))
S = {'v': v[2], 'maj': v[1], 'g': G, 'c': cats, 'h': [[int(r['id']), r['title'], r['hadith_text'], G.index(r['grade']), r['takhrij']] for r in R]}
X = [[r['explanation'], r['word_meanings'], r['benefits']] for r in R]
js = os.path.join(ICI, '../js/30-coran.js'); s = open(js, encoding='utf-8').read(); H = json.loads(re.search(r'const QR_SHA=(\{[^}]*\})', s)[1].replace("'", '"'))
for n, o in (('sunna.json', S), ('charh.json', X)):
    b = json.dumps(o, ensure_ascii=False, separators=(',', ':')).encode(); open(os.path.join(OUT, n), 'wb').write(b); H[n] = hashlib.sha256(b).hexdigest(); print('    ' + n, len(b), 'octets')
a, x = (json.load(open(os.path.join(OUT, n), encoding='utf-8')) for n in ('sunna.json', 'charh.json'))
ok(all([str(h[0]), h[1], h[2], a['g'][h[3]], h[4], *e] == [r[k] for k in ('id', 'title', 'hadith_text', 'grade', 'takhrij', 'explanation', 'word_meanings', 'benefits')] for h, e, r in zip(a['h'], x, R)), 'relecture : identique au fichier officiel')
open(js, 'w', encoding='utf-8').write(re.sub(r'const QR_SHA=\{[^}]*\}', 'const QR_SHA=' + json.dumps(H, separators=(',', ':')).replace('"', "'"), s))
