#!/usr/bin/env python3
"""Fabrique coran/ à partir des paquets du Complexe du Roi Fahd (KFGQPC), sans changer une lettre, et s’arrête à la moindre différence.
   git clone --depth 1 https://github.com/quran-ws/quran-text   (copie non modifiée des paquets)
   python3 tools/coran.py <dossier quran-text>
   texte.json : texte de Hafs v3.0, coupé en mots ; pages, juz, hizb, sourates
   sens.json  : « الميسر في غريب القرآن », chaque explication reliée aux mots qu’elle cite
   tafsir.json: « التفسير الميسر » v3, un texte par verset
   Rien n’est écrit ni corrigé ici : ce qui ne peut pas être relié avec certitude reste au niveau du verset."""
import csv, hashlib, html, io, json, os, re, sys, unicodedata as U, zipfile
from collections import Counter
SRC = sys.argv[1]; K = os.path.join(SRC, 'sources/kfgqpc'); OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../coran')
SHA = {'UthmanicHafs-v-3.0.zip': 'cdec7341b7c684e7b8dd469c4b68988914d2784e924c7e6cbb9cb4b57c24f013',
       'UthmanicHafs_v2-0.zip': 'a7b0e5591945712ec5e4d6142938ae4d1e9b49bdc89dff06222789bfebdfd72c',
       'hafs_tafseerMouaser_v3.zip': '443a6927dbbf9df0fb63792dc83b83511f7d308f3ec322c9230fbebfe3c69c86',
       'MuyassarGhareeb.docx': '8a7af5decb94ee465b77c0eded05e018c6bf813fc544455bd0faebfcc84a8cb2'}
def ok(c, m):
    if not c: sys.exit('ARRÊT : ' + m)
    print('ok ', m)
raw = {f: open(os.path.join(K, f), 'rb').read() for f in SHA}
for f, h in SHA.items(): ok(hashlib.sha256(raw[f]).hexdigest() == h, 'paquet ' + f)
Z = lambda f: zipfile.ZipFile(io.BytesIO(raw[f]))
member = lambda z, end: z.read(next(n for n in z.namelist() if n.endswith(end)))

# ---------------------------------------------------------------- texte
d = json.load(open(os.path.join(SRC, 'data/mushaf/hafs.json'), encoding='utf-8'))
W, T, HS = d['words'], d['mark_types'], d['ayah_starts']
bef, aft = {}, {}
for p, t in d['marks']: (bef if T[t]['side'] == 'before' else aft).setdefault(p, []).append(T[t]['sign'])
word = lambda i: W[i] + ''.join(aft.get(i, []))
end = HS[1:] + [len(W)]
ok(len(HS) == 6236 and len(d['surahs']) == 114 and len(d['page_starts']) == 604 and len(d['juz_starts']) == 30, '114 sourates, 6236 versets, 604 pages, 30 juz')
# un verset = ses mots séparés par une espace ; ۞ est écrit devant son mot
ayat = [' '.join(('۞ ' if i in bef else '') + word(i) for i in range(a, b)) for a, b in zip(HS, end)]
ok(all(x == ['۞'] for x in bef.values()), 'seul ۞ se place devant un mot')
x = member(Z('UthmanicHafs-v-3.0.zip'), '.docx')
x = zipfile.ZipFile(io.BytesIO(x)).read('word/document.xml').decode('utf-8')
x = re.sub(r'<w:txbxContent>.*?</w:txbxContent>', '', x, flags=re.S)      # titres des sourates, dans des cadres
doc = html.unescape(' '.join(re.findall(r'<w:t(?: [^>]*)?>([^<]*)</w:t>', x)))
# le document officiel, relu d’un bout à l’autre : basmalas, versets et numéros, rien d’autre
AR = str.maketrans('0123456789', '٠١٢٣٤٥٦٧٨٩')
flat = lambda s: re.sub(r'\s+', '', s)
off = flat(doc); BAS = flat(' '.join(word(i) for i in range(4))); i = n = 0; titres = []; basm = {}
def lis(t):
    global i
    if not off.startswith(t, i): sys.exit('ARRÊT : différence avec le document officiel\n  officiel : %s\n  ici      : %s' % (off[i:i+80], t[:80]))
    i += len(t)
for s in d['surahs']:
    t = off.index(flat(ayat[n]) + '\u06dd١', i); h = off[i:t]; i = t
    if s['number'] not in (1, 9):                 # la basmala telle que le document l’écrit : 95 et 97 portent une chadda d’assimilation
        b = next((v for v in (BAS, BAS.replace('\u0628\u0650', '\u0628\u0651\u0650', 1)) if h.endswith(v)), None)
        if not b: sys.exit('ARRÊT : basmala inattendue ' + h)
        h = h[:-len(b)]
        if b != BAS: basm[s['number']] = ' '.join(word(q) for q in range(4)).replace('\u0628\u0650', '\u0628\u0651\u0650', 1)
    titres.append(h)
    for a in range(1, s['ayah_count'] + 1): lis(flat(ayat[n]) + '\u06dd' + str(a).translate(AR)); n += 1
ok(i == len(off) and n == 6236, 'texte entier identique au document officiel v3.0, signe par signe (%d signes)' % len(off))
ok(all(re.fullmatch(r'(سُورَةُ.{2,24}?)\1?', t) for t in titres), 'entre deux sourates, il n’y a que le titre'); print('    basmala particulière :', basm)

# ---------------------------------------------------------------- comparaison des mots d’une édition à l’autre : lettres seules
ALEF = {0x671: 'ا', 0x6cc: 'ي', 0x649: 'ي', 0x640: None}
def L(t): return ''.join(c for c in U.normalize('NFD', t.translate(ALEF)) if U.category(c) == 'Lo' and c != 'ء' and ord(c) < 0xfb50)
v2 = json.loads(member(Z('UthmanicHafs_v2-0.zip'), '.json').decode('utf-8-sig'))
key = 'sura_no' if 'sura_no' in v2[0] else 'sora'
cnt = Counter(int(r[key]) for r in v2)
ok(all(cnt[s['number']] == s['ayah_count'] for s in d['surahs']), 'nombre de versets de chaque sourate = édition v2.0')
ok(all(L(r['aya_text']) == L(a) for r, a in zip(v2, ayat)), 'mêmes lettres que l’édition v2.0 dans les 6236 versets')
# recherche : orthographe courante, colonne du Complexe
imla = [' '.join(re.sub(r'[^\u0621-\u063a\u0641-\u064a ]', '', r['aya_text_emlaey']).split()) for r in v2]
ok(all(imla), 'orthographe courante présente partout')

starts = lambda k: [next(j for j in range(len(HS) - 1, -1, -1) if HS[j] <= p) for p in d[k]]
pages = d['page_starts']; first = {p: i for i, p in enumerate(HS)}
ok(all(p in first for p in pages + d['juz_starts'] + d['hizb_starts'] + d['rubu_al_hizb_starts']), 'chaque page, juz et hizb commence au début d’un verset')
sour = [[re.sub(r'\s+', ' ', s['name_ar']).strip(), 1 if s['revelation'] == 'makki' else 0, s['ayah_count']] for s in d['surahs']]

# ---------------------------------------------------------------- tafsir
rows = list(csv.DictReader(io.StringIO(member(Z('hafs_tafseerMouaser_v3.zip'), '.csv').decode('utf-8-sig'))))
ok(len(rows) == 6236 and all((int(r['sura_no']), int(r['aya_no'])) == (int(q[key]), int(q['aya_no'])) for r, q in zip(rows, v2)), 'tafsir : 6236 versets, même ordre')
ok(all(L(r['aya_text']) == L(a) for r, a in zip(rows, ayat)), 'le verset écrit à côté de chaque tafsir est le bon')
taf, plage = [], {}
for i, r in enumerate(rows):
    t = r['aya_tafseer']; m = re.match(r'\s*\[?([\d، ]+)\]', t)
    if not m: sys.exit('ARRÊT : numéro du tafsir ' + t[:80])
    N = [int(k) for k in re.findall(r'\d+', m[1])]
    if int(r['aya_no']) not in N: sys.exit('ARRÊT : tafsir décalé ' + t[:80])
    if len(N) > 1: plage[i] = N
    t = re.sub(r'</?span[^>]*>', '', t[m.end():]).replace('\ufd61', '﴿').replace('\ufd60', '﴾')
    t = re.sub(r'[\s\u200a\u202f]+', ' ', t).strip(); t = re.sub(r'^[.،]\s*', '', t)
    if not t or '<' in t: sys.exit('ARRÊT : tafsir vide ou balise ' + r['aya_tafseer'][:80])
    taf.append(t)
ok(len(taf) == 6236, 'tafsir : chaque texte porte le numéro de son verset (%d communs à plusieurs versets)' % len(plage))

# ---------------------------------------------------------------- sens des mots
x = zipfile.ZipFile(io.BytesIO(raw['MuyassarGhareeb.docx'])).read('word/document.xml').decode('utf-8')
def para(p): return re.sub(r'\s+', ' ', html.unescape(''.join(t if t else ' ' for t in re.findall(r'<w:t(?: [^>]*)?>([^<]*)</w:t>|<w:br[^>]*/>', p)))).strip()
P = []
for p in filter(None, map(para, re.findall(r'<w:p[ >].*?</w:p>', x, re.S))):
    if p.startswith('سورة') or re.match(r'\(\d', p): P.append(p)
    else: P[-1] += ' ' + p          # suite du paragraphe précédent
S, G, seen = 0, [], []
DEUX = re.compile(r'﴿([^﴾]*)﴾')
for p in P:
    if p.startswith('سورة'): S += 1; seen.append(p); continue
    m = re.match(r'\(([\d، ]+)\)\s*', p); N = sorted(int(k) for k in re.findall(r'\d+', m[1])); p = p[m.end():]
    # une citation ouvre une explication, sauf si elle est elle-même dans une explication (« قوله تعالى: ﴿…﴾ »)
    cut = [q for q in DEUX.finditer(p) if q.start() == 0 or re.search(r'[.؟!)]\s*$', p[:q.start()])]
    if not cut or cut[0].start(): sys.exit('ARRÊT : paragraphe sans citation ' + p[:80])
    for q, nx in zip(cut, cut[1:] + [None]):
        g = re.sub(r'^\s*:\s*', '', p[q.end():nx.start() if nx else None]).strip()
        G.append((S, N, q[1].strip(), g.rstrip('\\').strip()))     # une barre oblique perdue dans le document (3:55)
ok(S == 114 and all(g for *_, g in G), 'sens des mots : 114 sourates, %d explications' % len(G))
base = [s['first_ayah'] for s in d['surahs']]
PRE = {'و', 'ف', 'ب', 'ل', 'ك', 'س', 'ا', 'وال', 'فال', 'ول', 'فل', 'وب', 'فب', 'ولي', 'وس', 'فس', 'او', 'اف'}
D = lambda t: re.sub('[ۖۗۘۙۚۛۜ۩ۤ]', '', t)
res, unl, amb, soft = [], [], 0, []
groups = {}
for S, N, q, g in G:
    if not all(1 <= a <= sour[S-1][2] for a in N): sys.exit('ARRÊT : verset inconnu %s %s' % (S, N))
    a0, a1 = base[S-1] + N[0] - 1, base[S-1] + N[-1] - 1
    lo, hi = HS[a0], end[a1]; w = [L(W[i]) for i in range(lo, hi)]; Q = [k for k in map(L, q.split()) if k]; J = ''.join(Q); hit = []
    for soften in (0, 1):
        for b in range(len(w)):
            pre = w[b][:-len(Q[0])] if soften and w[b].endswith(Q[0]) and w[b] != Q[0] else ''
            if soften and pre not in PRE: continue
            acc = ''
            for e in range(b, len(w)):
                acc += w[e]
                if acc == pre + J: hit.append((lo + b, lo + e)); break
                if not (pre + J).startswith(acc): break
        if hit: break
        # sans correspondance exacte : le livre cite parfois le mot sans la particule qui lui est collée (و، ف، ب…)
    if hit and soften: soft.append((S, N, q, ' '.join(W[hit[0][0]:hit[0][1]+1])))
    if not hit and len(N) == 1:     # le livre range le mot sous le verset voisin : on le suit seulement si la citation y est, et une seule fois
        for a in (a0 - 1, a0 + 1):
            t = W[HS[a]:end[a]]; k = [b for b in range(len(t)) if L(''.join(t[b:b+len(Q)])) == J]
            if base[S-1] <= a < base[S-1] + sour[S-1][2] and len(k) == 1: print('    verset voisin : sourate %d, %s cité en %d, écrit en %d' % (S, q, N[0], a - base[S-1] + 1)); a0 = a1 = a; hit = [(HS[a] + k[0], HS[a] + k[0] + len(Q) - 1)]; break
    if len(hit) > 1:   # même suite de lettres ailleurs dans le verset : les voyelles décident quand elles suffisent
        V = lambda t: U.normalize('NFC', D(t)).translate({0x8f0: 0x64b, 0x8f1: 0x64c, 0x8f2: 0x64d, 0x657: 0x64b, 0x65e: 0x64c, 0x656: 0x64d})
        ex = [h for h in hit if V(' '.join(W[h[0]:h[1]+1])) == V(q)]
        if ex: hit = ex
    groups.setdefault((a0, a1, tuple(hit)), []).append(len(res))
    res.append([a0, hit, q, g, a1]); 
    if not hit: unl.append((S, N, q))
# deux explications d’un même mot répété : la première va à la première fois, etc., seulement si les nombres sont égaux
for (a0, a1, hit), ids in groups.items():
    if len(hit) > 1 and len(ids) == len(hit):
        for h, i in zip(hit, ids): res[i][1] = [h]
ok(not unl, 'chaque explication est reliée aux mots qu’elle cite')
sens = {}
for a0, hit, q, g, a1 in res:
    amb += len(hit) > 1
    for a in range(a0, a1 + 1) if a1 > a0 and a1 - a0 < 3 else [a0]:
        ici = [[p - HS[a], e - HS[a]] for p, e in hit if p < end[a] and e >= HS[a]]
        if ici: sens.setdefault(a, []).append([g, ici])
print('    citations reliées : %d ; avec particule collée : %d ; mot répété dans le verset (toutes les places montrées) : %d ; laissées au verset : %d' % (sum(1 for r in res if r[1]), len(soft), amb, len(unl)))
if os.environ.get('DETAIL'):
    for s in soft: print('   ~', s)
    for s in unl: print('   ?', s)
for a, L0 in sens.items():
    for e in L0:
        for h in e[1]: h[0] = max(0, h[0]); h[1] = min(end[a] - HS[a] - 1, h[1])

os.makedirs(OUT, exist_ok=True); H = {}
def put(n, o):
    b = o if isinstance(o, bytes) else json.dumps(o, ensure_ascii=False, separators=(',', ':')).encode('utf-8')
    open(os.path.join(OUT, n), 'wb').write(b); H[n] = hashlib.sha256(b).hexdigest(); print('    %-12s %8d octets' % (n, len(b)))
put('texte.json', {'sourates': sour, 'ayat': ayat, 'pages': [first[p] for p in pages], 'juz': [first[p] for p in d['juz_starts']], 'hizb': [first[p] for p in d['hizb_starts']], 'rub': [first[p] for p in d['rubu_al_hizb_starts']], 'imla': imla, 'basmala': basm})
put('sens.json', [sens.get(i, 0) for i in range(6236)])
put('tafsir.json', {'t': taf, 'plage': plage})
put('hafs.ttf', member(Z('UthmanicHafs-v-3.0.zip'), '.ttf')); put('naskh.ttf', member(Z('hafs_tafseerMouaser_v3.zip'), 'uthman_tn1_ver20.ttf'))
# empreintes : le téléphone refuse un fichier abîmé
js = os.path.join(OUT, '../js/30-coran.js')
if os.path.exists(js):
    s = open(js, encoding='utf-8').read(); H = {**json.loads(re.search(r'const QR_SHA=(\{[^}]*\})', s)[1].replace("'", '"')), **H}     # garde celle de tools/saadi.py
    t = re.sub(r'const QR_SHA=\{[^}]*\}', 'const QR_SHA=' + json.dumps(H, separators=(',', ':')).replace('"', "'"), s); open(js, 'w', encoding='utf-8').write(t)
