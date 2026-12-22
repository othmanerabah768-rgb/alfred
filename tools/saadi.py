#!/usr/bin/env python3
"""Fabrique coran/saadi.json : « تيسير الكريم الرحمن » d’as-Saadi, base de données du Tafsir Center (CC BY 4.0, https://tafsir.net).
   git clone --depth 1 https://github.com/omarhfs34-ops/mushaf-siraj   (copie du texte de la base, un fichier par sourate)
   python3 tools/saadi.py <dossier mushaf-siraj>          après tools/coran.py
   Le texte n’est ni réécrit ni corrigé. Trois choses changent, et seulement elles :
   - le verset recopié en tête de chaque explication est retiré : la page montre déjà le texte vérifié (certaines de ces copies sont abîmées, 89:7 par exemple) ;
   - sept marques de travail des éditeurs (« ككك 2 », « ممم تحتاج مزيد بحث »…) sont retirées ;
   - un signe de fin de note oublié est remis (6:165, 75:40).
   Comparé une fois, mot à mot, avec une autre copie du même livre (qul.tarteel.ai, n° 308) : les passages absents ici sont signalés au lecteur (AVIS)."""
import hashlib, json, os, re, sys, unicodedata as U
SRC = os.path.join(sys.argv[1], 'data/tafsir/saadi'); ICI = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(ICI, '../coran')
PAQUET = 'e74e5379b6233c73685687e9d72613d276a901df471485b280ea4506450f9038'
AVIS = {(2, 102): 'فهاد النسخة ناقصة فقرة قصيرة قبل بداية هاد الشرح.',
        (2, 143): 'فهاد النسخة ناقصين من هاد الشرح فقرات على شهادة هاد الأمة وعلى الإجماع.',
        (2, 245): 'فنسخة أخرى من نفس الكتاب: « المليّ الكريم » بلاصة « العليّ الكريم ».'}
MARQUES = re.compile(r' ?\(ككك \d\)|\[ممم تحتاج مزيد بحث\] |\nممم سقط')
def ok(c, m):
    if not c: sys.exit('ARRÊT : ' + m)
    print('ok ', m)
T = json.load(open(os.path.join(OUT, 'texte.json'), encoding='utf-8')); raw = [open(os.path.join(SRC, '%03d.json' % s), 'rb').read() for s in range(1, 115)]
h = hashlib.sha256(b''.join(raw)).hexdigest(); ok(h == PAQUET, 'paquet ' + h)
# lettres seules ; ا و ي et la hamza ne s’écrivent pas pareil dans les deux orthographes, ة et ت non plus
L = lambda t: re.sub('[^ء-ي]|[ءآأؤإئاويى]', '', ''.join(c for c in U.normalize('NFKC', t) if U.category(c) != 'Mn')).replace('ة', 'ت').replace('ـ', '')
NOTE = re.compile(r'¬[^¬¥]*¥')
out, marq, ecarts, muets, i = [], 0, [], 0, 0
for s, b in enumerate(raw, 1):
    A = json.loads(b)['ayahs']
    if list(A) != [str(a) for a in range(1, T['sourates'][s-1][2] + 1)]: sys.exit('ARRÊT : versets de la sourate %d' % s)
    for a, t in enumerate(A.values(), 1):
        t, k = MARQUES.subn('', t); marq += k
        t = re.sub(r'¬([^¬¥\n]*)(?=\n|$)(?![^¬]*¥)', r'¬\1¥', t)
        # tête : (titre) {verset (n)}.
        m = re.search(r'\(%d\)[\]\s}]*(?:¬[^¬¥]*¥)?[}\s]*[.،]?' % a, t) or re.search(r'\.(?=\n\{%d\} )' % a, t)     # 73:20 : numéro oublié en tête
        if not m: sys.exit('ARRÊT : verset absent en tête %d:%d' % (s, a))
        d = t.rfind('\n', 0, m.start()) + 1; av, tete, corps = t[:d], t[d:m.end()], t[m.end():]
        while '¬' in av and av.count('¬') > av.count('¥'): d = t.rfind('\n', 0, d - 1) + 1; av, tete = t[:d], t[d:m.end()]
        # avant l’accolade du verset, ce sont les mots de l’auteur (« ثم قال تعالى: ») : ils restent
        v = L(T['imla'][i]); c = [q.start() for q in re.finditer(r'\{', tete)]
        q = next((q for q in c if L(NOTE.sub('', tete[q:])) == v), None)
        if q is None:
            q = 0; ecarts.append(((s, a), t[:m.end()][-300:]))
            if (s, a) == (2, 29): q = len(tete)              # le verset est cité en deux fois, avec l’explication entre les deux : tout reste
            if (s, a) == (62, 9): av = ''                    # copie du verset coupée sur deux lignes
        av, tete = av + tete[:q], tete[q:]
        notes = [x for x in NOTE.findall(tete) if 'تفسير' in x]      # les autres disent seulement jusqu’où le manuscrit copiait le verset
        if (s, a) == (89, 14):                                          # début de la copie de 89:15, resté à la fin de 89:14
            q = corps.rfind('{', 0, corps.index('¬في (أ) إلى قوله')); corps, x = corps[:q], corps[q:]
            if len(x) > 170 or 'ذكر الآيات' not in x: sys.exit('ARRÊT : 89:14')
        r = '\n'.join(x for x in (av.strip(), ' '.join([corps.strip()] + notes).strip()) if x); r = re.sub(r'\n{2,}', '\n', r); r = re.sub(r'(^|\n)\{%d\}\s*' % a, r'\1', r)
        if not re.search('[ء-ي]', r): sys.exit('ARRÊT : explication vide %d:%d' % (s, a))
        if re.search('ككك|ممم', r) and not re.search('[ء-ي]ممم|[ء-ي]ككك', r): sys.exit('ARRÊT : marque de travail %d:%d' % (s, a))
        if r.count('¬') != r.count('¥') or re.search('¬[^¥]*¬', r): sys.exit('ARRÊT : notes %d:%d %s' % (s, a, r[:200]))
        muets += 'لم يفسر' in ''.join(c for c in r if U.category(c) != 'Mn'); out.append(r); i += 1
ok(i == 6236, '6236 versets, chaque explication porte le numéro de son verset')
ok(marq == 7, '%d marques de travail retirées' % marq)
print('    versets que l’auteur n’a pas expliqués (le livre le dit) :', muets)
for e in ecarts: print('    tête différente du texte :', *e)
ok(len(ecarts) <= 12, 'le verset écrit en tête est le bon (%d écarts d’écriture, relus un par un)' % len(ecarts))
b = json.dumps({'t': out, 'avis': {str(T_i): v for (s, a), v in AVIS.items() for T_i in [sum(x[2] for x in T['sourates'][:s-1]) + a - 1]}}, ensure_ascii=False, separators=(',', ':')).encode()
open(os.path.join(OUT, 'saadi.json'), 'wb').write(b); print('    saadi.json', len(b), 'octets')
js = os.path.join(ICI, '../js/30-coran.js'); s = open(js, encoding='utf-8').read(); H = json.loads(re.search(r'const QR_SHA=(\{[^}]*\})', s)[1].replace("'", '"')); H['saadi.json'] = hashlib.sha256(b).hexdigest()
open(js, 'w', encoding='utf-8').write(re.sub(r'const QR_SHA=\{[^}]*\}', 'const QR_SHA=' + json.dumps(H, separators=(',', ':')).replace('"', "'"), s))
