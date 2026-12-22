#!/usr/bin/env python3
"""Fabrique coran/adhkar.json : حصن المسلم من أذكار الكتاب والسنة (سعيد بن علي بن وهف القحطاني).
   python3 -I tools/adhkar.py <HisnElmoslem_App> <Adhkar-json> <hisn_almuslim_json> <Morning-And-Evening-Adhkar-DB>
   (clones de muslimpack/HisnElmoslem_App, rn0x/Adhkar-json, rn0x/hisn_almuslim_json, Seen-Arabic/Morning-And-Evening-Adhkar-DB)
Le texte affiché vient de la première copie ; il n’est gardé que si une autre copie du livre dit la même chose, lettre pour lettre.
Sinon, c’est le texte de la deuxième copie qui est pris (REMPLACE), ou rien. Les versets ne sont pas recopiés : on garde leur rang dans texte.json.
Rien n’est écrit ici : ni texte, ni mérite, ni source. S’arrête à la première différence qui n’est pas dans les listes ci-dessous."""
import sys, os, re, json, sqlite3, hashlib, unicodedata as U
A0, A1, A2, A3 = sys.argv[1:5]; ICI = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(ICI, '../coran')
T = json.load(open(os.path.join(OUT, 'texte.json'), encoding='utf-8')); DEB = [0]
for s in T['sourates']: DEB.append(DEB[-1] + s[2])
def stop(*m): sys.exit('ARRÊT : ' + ' '.join(map(str, m)))
def ok(c, m):
    print(('ok   ' if c else 'RATÉ ') + m)
    if not c: sys.exit(1)
# lettres seules : sans voyelles, sans ponctuation, hamza et alif maqsura unifiés
def L(t):
    t = U.normalize('NFC', t.replace('ـ', '').replace('ﷺ', 'صلى الله عليه وسلم'))
    t = ''.join(x for x in t if U.category(x) != 'Mn')
    return re.sub('[^ء-ي]', '', re.sub('[أإآٱ]', 'ا', t).replace('ى', 'ي'))
c = sqlite3.connect('file:%s?mode=ro' % os.path.join(A0, 'hisnelmoslem/assets/db/hisn_elmoslem.db'), uri=True)
TI = c.execute('select id,name from titles order by "order"').fetchall()
R = c.execute('select c.id,titleId,content,count,fadl,source from contents c join titles t on t.id=titleId order by t."order",c."order",c.id').fetchall()
B1 = [x['text'] for k in json.load(open(os.path.join(A1, 'adhkar.json'), encoding='utf-8')) for x in k['array']]
B2, NOTES = [], []
for v in json.load(open(os.path.join(A2, 'hisn_almuslim.json'), encoding='utf-8')).values():
    B2 += [v['text']] if isinstance(v['text'], str) else v['text']; f = v.get('footnote') or []; NOTES += [f] if isinstance(f, str) else f
P1, P2 = '|'.join(map(L, B1)), '|'.join(map(L, B2)); PF = '|'.join(map(L, NOTES + B1 + B2 + [x[k] or '' for x in json.load(open(os.path.join(A3, 'ar.json'), encoding='utf-8')) for k in ('fadl', 'source')]))
# introduction de l’auteur et doublons : pas des adhkar
SANS = {1, 338, 339, 340}
# la première copie a changé la phrase du livre : on prend la deuxième (repérée par quelques lettres)
REMPLACE = {32: 'بسماللهولجنا', 36: 'بوجههالكريم', 38: 'يبدابرجلهاليسري', 40: 'يقولذلكعقبتشهد', 41: 'يصليعليالنبي', 153: 'ومنشرماراي', 160: 'سبحانالملكالقدوسثلاث', 175: 'ينتهيعماشك',
            184: '=الاذان', 189: 'اعيذكمابكلمات', 274: 'اذاكاناحدكممادحا', 277: 'علىبعير', 279: 'لمادناالنبي', 286: 'ضعيدكعلي', 287: 'اذاراياحدكممناخيه', 310: 'جنحالليل'}
# hadiths qui racontent ou expliquent (le nombre est dans la phrase) : à lire une fois
UNE = {153, 160, 277, 279, 286, 297, 298}
COUPE = {38: r'، اللَّهُمَّ اغْفِرْ لِي ذُنُوبِي', 16: r'، ويدعو وإن أراد يتوضأ ويصلي$'}        # ajouts de la première copie dans le texte
# versets écrits dans le texte : (sourate, verset, premières lettres du morceau) ; ils sont pris dans la mushaf
VERSETS = {4: (33, 35, 35), 67: (23, 14, 14), 249: (43, 13, 14), 336: (43, 13, 14), 278: (2, 201, 201)}
def verset(s, a, b=None, txt=None):
    """[rang, rang] versets entiers ; [rang, rang, k] à partir du mot k du premier"""
    b = b or a; i, j = DEB[s-1] + a - 1, DEB[s-1] + b - 1
    if b > T['sourates'][s-1][2]: stop('verset', s, b)
    if txt is None: return [i, j]
    im = [T['imla'][x].split() for x in range(i, j + 1)]; n = L(txt)
    N = lambda t: re.sub('[ءآأؤإئاوي]', '', L(t))                      # l’écriture du mushaf omet des alifs
    for k in range(len(im[0])):
        if N(' '.join(im[0][k:] + [w for x in im[1:] for w in x])) == re.sub('[ءآأؤإئاوي]', '', n):
            mots = [w for w in T['ayat'][i].split(' ') if w != '۞']; 
            if len(mots) != len(im[0]): stop('mots', s, a, len(mots), len(im[0]))
            if re.sub('[ءآأؤإئاوي]', '', L(' '.join(mots[k:]))) != N(' '.join(im[0][k:])): stop('mushaf ≠ imla', s, a)
            return [i, j, k] if k else [i, j]
    stop('verset introuvable', s, a, txt)
def net(t):
    """typographie seulement : ((…)) = guillemets du livre ; un guillemet sans son pareil est retiré"""
    t = re.sub(r'\s*\n\s*', '\n', re.sub(r'[ \t]+', ' ', t.replace('ـ', ''))).strip().strip('.').strip()
    o, S = [], []                                                      # o : morceaux ; S : ouvertures en attente, « (( » ou « ( »
    for p in re.findall(r'\(\(|\(|\)|[^()]+', t):
        if p in ('((', '('): S.append((p, len(o))); o.append('' if p == '((' else p)
        elif p != ')': o.append(p)
        elif S and S[-1][0] == '(': S.pop(); o.append(p)
        elif S and S[-1][0] == '((': S[-1] = ('»', S[-1][1])           # première moitié de « )) »
        elif S: o[S.pop()[1]] = '«'; o.append('»')
    t = ''.join(o).strip().strip('.').strip()
    for x, y in ('«»', '()', '[]'):
        if t and t[0] == x and t[-1] == y and not re.search('[%s]' % re.escape(x + y), t[1:-1]) or x == '[' and t[:3] == '[ (': t = t[1:-1].strip()
    t = re.sub('^- ', '', t)
    return re.sub(r' +([،.؛»])', r'\1', t).strip()
def source(i, s):
    s = s.replace('×', 'ﷺ').replace('‘', 'رحمه الله').replace('’', 'رضي الله عنها')                 # glyphes d’une police du livre
    if i == 278: s = re.sub(r'، ?والآية من سورة البقرة: 20$', '', s)     # numéro de verset coupé dans la copie
    if i == 177: s = re.sub(r'، 3/$', '', s)                          # numéro de page coupé
    return net(re.sub(r'^1 (?=\(\(|إذا أخذت)', '', s))                       # appel de note resté devant la source
G, vus, n1, n2, rem, nsrc, sansf = {}, set(), 0, 0, [], 0, []
for i, t, x, n, f, s in R:
    if i in SANS: continue
    if i in REMPLACE:
        k = REMPLACE[i].replace('ى', 'ي'); C = [y for y in B1 if (L(y) == k[1:] if k[0] == '=' else k in L(y)) and len(y) < 1200]
        if len(C) != 1: stop('remplacement', i, len(C))
        x = C[0].replace('صلى الله عليه وسلم', 'ﷺ'); rem.append(i)
    if i in UNE: n = 1
    if i in COUPE: x = re.sub(COUPE[i], '', x)
    seg = []
    if 'QuranText' in x:
        for p in re.split(r'(QuranText\[[^\]]*\])', x):
            if p.startswith('QuranText'): seg += [verset(*map(int, q)) for q in re.findall(r'\((\d+):(\d+):(\d+)\)', p)]
            elif p.strip():
                if L(p) not in P1: stop('texte autour des versets', i)
                seg.append(net(p))
    else:
        l = L(x)
        if l in P1 and l in P2: n2 += 1
        elif l in P1 or l in P2: n1 += 1
        else:      # le livre a ces phrases, dans un autre ordre ou avec une introduction : chacune doit s’y trouver
            m = [p for p in re.split(r'[،.:؛()\[\]«»؟!﴿﴾\n\-–]+', x) if L(p) and L(p) not in P1 and L(p) not in P2]
            if m and i not in (6, 67, 122, 123, 249, 336, 278): stop('phrase absente des autres copies', i, m)
            n1 += 1
        if i in VERSETS:
            q = re.search(r'﴿([^﴾]*)﴾', x); m = q[1] if q else x; v = verset(*VERSETS[i], re.sub('[٠-٩]', '', m))
            seg = [y for y in ([net(x[:q.start()]), v, net(x[q.end():])] if q else [v]) if y]
        else: seg = [net(x)]
    e = {'i': i, 'x': seg, 'n': n, 's': source(i, s)}
    if L(s) in PF: nsrc += 1
    if f:
        if (L(f) in PF or L(f) in L(s)) and i != 185: e['f'] = net(f)
        else: sansf.append(i)
    G.setdefault(t, []).append(e); vus.add(i)
ok(set(REMPLACE) <= vus, '%d textes pris dans la deuxième copie : %s' % (len(rem), rem))
ok(n1 + n2 > 280, '%d textes identiques dans deux autres copies, %d dans une' % (n2, n1))
print('    sources retrouvées telles quelles dans une autre copie :', nsrc, '/', len(vus)); print('    mérites laissés de côté (pas dans le livre) :', sansf)
D = [{'i': i, 't': re.sub(r'\s+', ' ', t).strip(), 'd': G[i]} for i, t in TI if i in G]
ok(len(D) == 134 and len(vus) == 331, '134 chapitres, 331 textes (sans l’introduction)')
ok(all(e['s'] and e['x'] and 1 <= e['n'] <= 100 for d in D for e in d['d']), 'chaque texte a sa source et son nombre')
S = json.dumps(D, ensure_ascii=False); ok(not re.search('QuranText|[×‘’ۡ]|انقر', S), 'aucun reste de la base de données')
b = json.dumps(D, ensure_ascii=False, separators=(',', ':')).encode(); open(os.path.join(OUT, 'adhkar.json'), 'wb').write(b); print('    adhkar.json', len(b), 'octets')
js = os.path.join(ICI, '../js/30-coran.js'); s = open(js, encoding='utf-8').read(); H = json.loads(re.search(r'const QR_SHA=(\{[^}]*\})', s)[1].replace("'", '"')); H['adhkar.json'] = hashlib.sha256(b).hexdigest()
open(js, 'w', encoding='utf-8').write(re.sub(r'const QR_SHA=\{[^}]*\}', 'const QR_SHA=' + json.dumps(H, separators=(',', ':')).replace('"', "'"), s))
