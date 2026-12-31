#!/usr/bin/env python3
"""Refait chess/rihla.txt (« رحلة بطل العالم », js/99-batal*.js) : les ouvertures que chaque champion a vraiment jouées, et une partie connue de chacun.

  python3 tools/chess-rihla.py <parties récentes .pgn> <dossier PgnMentor>
  (tools/chess-rihla.pgn : les parties connues absentes de ces recueils)

Sources : database.lichess.org/#broadcasts (retransmissions officielles de Lichess, CC BY-SA 4.0) et les recueils par joueur de pgnmentor.com.
Seuls des faits en sortent : suites de coups et nombre de fois, coups d’une partie, date, lieu.
Lignes du fichier :
  B|id|c|n|arbre       répertoire avec la couleur c (w|b), tiré de n parties (« ~ » : répertoire d’un adversaire inventé) ; arbre = « coup nombre ( suites ) … »
  O|id|k|n|famille:%,…   ses ouvertures : k = w (blancs), e et d (noirs, contre e4 et d4)
  G|id|blancs|noirs|lieu|année|résultat|coups (uci)
Nécessite : pip install chess
"""
import sys, re, os, io, collections, multiprocessing as mp, chess, chess.pgn
PROF = 16   # demi-coups gardés
# id : (recueil PgnMentor ou '', nom dans les recueils, noms dans les retransmissions)
J = {
'tissir': ('', 'Tissir', r'Tissir'), 'hamdouchi': ('', 'Hamdouchi', r'Hamdouchi, Hicham|Hicham (CLI )?Hamdouchi'),
'adly': ('', 'Adly', r'Adly, Ahmed|Ahmed Adly'), 'amin': ('', 'Amin', r'Amin, Bassem|Bassem Amin'),
'nimzo': ('Nimzowitsch', 'Nimzowitsch', ''), 'nielsen': ('Nielsen', 'Nielsen, ?P', ''), 'bjerre': ('', 'Bjerre', r'Bjerre, Jonas|Jonas Buhl Bjerre'), 'larsen': ('Larsen', 'Larsen', ''),
'tarta': ('Tartakower', 'Tartakower', ''), 'najdorf': ('Najdorf', 'Najdorf', ''), 'duda': ('Duda', 'Duda', r'Duda, Jan|Jan-Krzysztof Duda'), 'rubin': ('Rubinstein', 'Rubinstein', ''),
'schlechter': ('Schlechter', 'Schlechter', ''), 'spielmann': ('Spielmann', 'Spielmann', ''), 'ragger': ('', 'Ragger', r'Ragger, Markus|Markus Ragger'), 'steinitz': ('Steinitz', 'Steinitz', ''),
'maroczy': ('Maroczy', 'Maroczy', ''), 'portisch': ('Portisch', 'Portisch', ''), 'leko': ('Leko', 'Leko', r'Leko, Peter|Peter Leko'), 'rapport': ('Rapport', 'Rapport', r'Rapport, Richard|Richard Rapport'), 'polgar': ('PolgarJ', 'Polgar, ?J', ''),
'timman': ('Timman', 'Timman', ''), 'foreest': ('', 'Foreest', r'Foreest, Jorden|Jorden Van Foreest'), 'giri': ('Giri', 'Giri', r'Giri, Anish|Anish Giri'), 'euwe': ('Euwe', 'Euwe', ''),
'bruzon': ('Bruzon', 'Bruzon', ''), 'dominguez': ('DominguezPerez', 'Dominguez', r'Dominguez Perez|Leinier Dominguez'), 'capa': ('Capablanca', 'Capablanca', ''),
'philidor': ('Philidor', 'Philidor', ''), 'labour': ('DeLaBourdonnais', 'De Labourdonnais|De La ?[Bb]ourdonnais|Labourdonnais', ''), 'bacrot': ('Bacrot', 'Bacrot', ''), 'mvl': ('VachierLagrave', 'Vachier', r'Vachier'), 'firouzja': ('Firouzja', 'Firouzja', r'Firouzja, Alireza|Alireza Firouzja'),
'anderssen': ('Anderssen', 'Anderssen', ''), 'tarrasch': ('Tarrasch', 'Tarrasch', ''), 'hubner': ('Huebner', 'Huebner|Hubner', ''), 'keymer': ('', 'Keymer', r'Keymer, Vincent|Vincent Keymer'), 'lasker': ('Lasker', 'Lasker, ?E', ''),
'stefanova': ('Stefanova', 'Stefanova', ''), 'georgiev': ('Georgiev', 'Georgiev, ?K', ''), 'chepa': ('', 'Cheparinov', r'Cheparinov'), 'topalov': ('Topalov', 'Topalov', ''),
'neiksans': ('', 'Neiksans', r'Neiksans'), 'shirov': ('Shirov', 'Shirov', ''), 'tal': ('Tal', 'Tal, ?M', ''),
'akopian': ('Akopian', 'Akopian', ''), 'sargi': ('', 'Sargissian', r'Sargissian, Gabriel|Gabriel Sargissian'), 'aronian': ('Aronian', 'Aronian', r'Aronian'), 'petros': ('Petrosian', 'Petrosian, ?T', ''),
'xie': ('Xie', 'Xie,? ?J', ''), 'hou': ('Hou', 'Hou', ''), 'yu': ('Yu', 'Yu,? ?Y', r'Yu, ?Yangyi'), 'wei': ('Wei', 'Wei,? ?Y', r'Wei, ?Yi$|^Yi Wei$|Wei Yi$'), 'ding': ('Ding', 'Ding', r'Ding, ?Liren|Liren Ding'),
'morphy': ('Morphy', 'Morphy', ''), 'pills': ('Pillsbury', 'Pillsbury', ''), 'so': ('So', 'So, ?W', r'So, Wesley|Wesley So'), 'naka': ('Nakamura', 'Nakamura', r'Nakamura, ?Hikaru|Hikaru Nakamura'), 'caruana': ('Caruana', 'Caruana', r'Caruana'), 'fischer': ('Fischer', 'Fischer', ''),
'hari': ('Harikrishna', 'Harikrishna', ''), 'vidit': ('', 'Vidit', r'Vidit'), 'pragg': ('', 'Praggnanandhaa', r'Praggnanandhaa'), 'arjun': ('', 'Erigaisi', r'Erigaisi'), 'gukesh': ('', 'Gukesh', r'Gukesh'), 'anand': ('Anand', 'Anand', ''),
'chigorin': ('Chigorin', 'Chigorin', ''), 'alekhine': ('Alekhine', 'Alekhine', ''), 'botvin': ('Botvinnik', 'Botvinnik', ''), 'bron': ('Bronstein', 'Bronstein', ''), 'smyslov': ('Smyslov', 'Smyslov', ''), 'korch': ('Korchnoi', 'Kort?s?chno[ij]', ''), 'spassky': ('Spassky', 'Spassky', ''), 'karpov': ('Karpov', 'Karpov, ?A', ''), 'khalif': ('Khalifman', 'Khalifman', ''), 'svidler': ('Svidler', 'Svidler', ''), 'kramnik': ('Kramnik', 'Kramnik', ''), 'karjakin': ('Karjakin', 'Karjakin', ''), 'nepo': ('Nepomniachtchi', 'Nepomniachtchi', r'Nepomniachtchi'), 'kasparov': ('Kasparov', 'Kasparov', ''),
'hammer': ('', 'Hammer', r'Hammer, Jon'), 'tari': ('', 'Tari', r'Tari, Aryan|Aryan Tari'), 'carlsen': ('Carlsen', 'Carlsen', r'Carlsen, ?M|Magnus Carlsen'),
'kasim': ('Kasimdzhanov', 'Kasimdzhanov', ''), 'yakub': ('', 'Yakubboev', r'Yakubboev, Nodirbek|Nodirbek Yakubboev'), 'vokhidov': ('', 'Vokhidov', r'Vokhidov, Shams|Shamsiddin Vokhidov'), 'abdus': ('', 'Abdusattorov', r'Abdusattorov, Nodirbek|Nodirbek Abdusattorov'), 'sindarov': ('', 'Sindarov', r'Sindarov, Javokhir|Javokhir Sindarov'),
}
# la partie connue : (blancs, noirs, année ou années, précision sur les coups) ; sinon la plus belle victoire est choisie : adversaire le mieux classé, 22 à 45 coups
P = {
'nimzo': ('Saemisch', 'Nimzowitsch', '1923', ''), 'larsen': ('Larsen', 'Petrosian', '1966', 'Qxg6'), 'tarta': ('Maroczy', 'Tartakower', '1922', 'Rxh2'), 'najdorf': ('', 'Najdorf', '1929|1930|1935', 'Nxe5'), 'duda': ('Duda', 'Carlsen', '2020.10', ''),
'rubin': ('Rotlewi', 'Rubinstein', '1907', ''), 'schlechter': ('Schlechter', 'Lasker', '1910', ''), 'spielmann': ('Rubinstein', 'Spielmann', '1912', ''), 'maroczy': ('Maroczy', 'Chigorin', '1903', ''), 'korch': ('Korchnoi|Kortschnoj', 'Karpov', '1978', ''), 'steinitz': ('Steinitz', 'Bardeleben', '1895', ''), 'leko': ('Kramnik', 'Leko', '2004', ''), 'polgar': ('Polgar', 'Kasparov', '2002', ''),
'giri': ('Carlsen', 'Giri', '2011', ''), 'euwe': ('Euwe', 'Alekhine', '1935', 'Nxf5'), 'philidor': ('', 'Philidor', '', ''), 'labour': ('McDonnell', '', '1834', 'e2$'),
'anderssen': ('Anderssen', 'Kieseritzky', '1851', 'Qf6'), 'tarrasch': ('Nimzowitsch', 'Tarrasch', '1914', ''), 'lasker': ('Lasker', 'Bauer', '1889', ''), 'topalov': ('Topalov', 'Kramnik', '2008', 'Nxf7'), 'shirov': ('Topalov', 'Shirov', '1998', 'Bh3'),
'tal': ('Botvinnik', 'Tal', '1960', 'Nf4'), 'petros': ('Petrosian', 'Spassky', '1966', 'Qh8'), 'wei': ('Wei', 'Bruzon', '2015', ''), 'ding': ('Bai', 'Ding', '2017', ''), 'morphy': ('Morphy', '', '1858', 'Qb8'), 'pills': ('Pillsbury', 'Lasker', '1904', ''),
'naka': ('Krasenkow', 'Nakamura', '2007', ''), 'fischer': ('Byrne', 'Fischer', '1956', ''), 'gukesh': ('Ding', 'Gukesh', '2024', ''), 'anand': ('Aronian', 'Anand', '2013', 'Nde5'), 'chigorin': ('Pillsbury', 'Chigorin', '1895|1896', ''),
'alekhine': ('Reti', 'Alekhine', '1925', ''), 'botvin': ('Botvinnik', 'Capablanca', '1938', 'Ba3'), 'bron': ('Bronstein', 'Ljubojevic', '1973', ''), 'smyslov': ('Keres', 'Smyslov', '1953', ''), 'spassky': ('Spassky', 'Bronstein', '1960', 'Nd6'),
'karpov': ('Karpov', 'Unzicker', '1974', 'Ba7'), 'kramnik': ('Kramnik', 'Kasparov', '2000', ''), 'karjakin': ('Carlsen', 'Karjakin', '2016', ''), 'kasparov': ('Kasparov', 'Topalov', '1999', 'Rxd4'), 'carlsen': ('Carlsen', 'Karjakin', '2016', 'Qh6'), 'vokhidov': ('Vokhidov', 'Carlsen', '2018', ''),
}
# répertoires des adversaires inventés : à chaque début de partie, le coup qu’ils choisissent ; la suite vient des parties récentes de maîtres
E5 = {'': 'e2e4', 'e2e4 e7e5': 'g1f3'}
Q = {'': 'd2d4', 'd2d4 d7d5': 'c2c4', 'd2d4 g8f6': 'c2c4'}
R = {
'italien': ('w', {**E5, 'e2e4 e7e5 g1f3 b8c6': 'f1c4'}), 'espagnol': ('w', {**E5, 'e2e4 e7e5 g1f3 b8c6': 'f1b5'}), 'ecossais': ('w', {**E5, 'e2e4 e7e5 g1f3 b8c6': 'd2d4'}),
'vienne': ('w', {'': 'e2e4', 'e2e4 e7e5': 'b1c3'}), 'gambitroi': ('w', {'': 'e2e4', 'e2e4 e7e5': 'f2f4'}), 'londres': ('w', {'': 'd2d4', 'd2d4 d7d5': 'c1f4', 'd2d4 g8f6': 'c1f4'}),
'dame': ('w', Q), 'anglais': ('w', {'': 'c2c4'}), 'reti': ('w', {'': 'g1f3'}), 'catalan': ('w', {**Q, 'd2d4 g8f6 c2c4 e7e6': 'g2g3'}),
'sicilien': ('e', {'e2e4': 'c7c5'}), 'caro': ('e', {'e2e4': 'c7c6'}), 'francais': ('e', {'e2e4': 'e7e6'}), 'e5': ('e', {'e2e4': 'e7e5'}), 'scandinave': ('e', {'e2e4': 'd7d5'}), 'pirc': ('e', {'e2e4': 'd7d6'}), 'petrov': ('e', {'e2e4': 'e7e5', 'e2e4 e7e5 g1f3': 'g8f6'}),
'qgd': ('d', {'d2d4': 'd7d5', 'd2d4 d7d5 c2c4': 'e7e6'}), 'slave': ('d', {'d2d4': 'd7d5', 'd2d4 d7d5 c2c4': 'c7c6'}), 'estindien': ('d', {'d2d4': 'g8f6', 'd2d4 g8f6 c2c4': 'g7g6'}), 'nimzoi': ('d', {'d2d4': 'g8f6', 'd2d4 g8f6 c2c4': 'e7e6'}), 'hollandais': ('d', {'d2d4': 'f7f5'}),
}
sans = re.compile(r'\{[^}]*\}|\([^()]*\)|\$\d+|\d+\.(\.\.)?|1-0|0-1|1/2-1/2|\*|;[^\n]*')
OU = None
def famille(U):
    global OU
    if OU is None:
        OU = []
        for l in open(os.path.join(os.path.dirname(__file__), '..', 'chess', 'ouvertures.txt'), encoding='utf8'):
            if l[0] != '#': a = l.rstrip('\n').split('|'); OU.append((a[8], dict((x.split(':')[0], int(x.split(':')[1])) for x in a[9].split()) if a[9] else {}))
    i, n = 0, ''
    for u in U:
        i = OU[i][1].get(u)
        if i is None: break
        n = OU[i][0] or n
    return n.split(':')[0].split(',')[0].strip()
def lit(f):
    """(entêtes, coups en texte) de chaque partie, sans l’analyser"""
    h, t = {}, []
    for l in io.open(f, encoding='utf8', errors='replace'):
        if l.startswith('['):
            if t: yield h, ' '.join(t); h, t = {}, []
            m = re.match(r'\[(\w+) "(.*)"\]', l)
            if m: h[m[1]] = m[2]
        elif l.strip(): t.append(l.strip())
    if t: yield h, ' '.join(t)
def sain(h): return h.get('Variant', 'Standard') == 'Standard' and 'FEN' not in h and not re.search('960|freestyle|random', h.get('Event', '') + h.get('BroadcastName', ''), re.I)
def coups(t, n):
    b, o = chess.Board(), []
    for w in sans.sub(' ', t).replace('...', ' ').split()[:n]:
        try: m = b.push_san(w.rstrip('!?'))
        except ValueError: break
        o.append(m.uci())
    return o
def lieu(h):
    e = h.get('Event', '')
    return re.sub(r'\|', ' ', (h.get('BroadcastName', '') if e.startswith('Round') else e))
def cherche(id):
    f, rx, br = J[id]; A = []; vu = set()
    for src, r in ((os.path.join(sys.argv[2], f + '.pgn') if f else '', rx), (sys.argv[1] if br else '', br)):
        if not src: continue
        R = re.compile(r)
        for h, t in lit(src):
            if not sain(h): continue
            w, b = bool(R.search(h.get('White', ''))), bool(R.search(h.get('Black', '')))
            if w == b: continue
            A.append((h, t, w))
    return A
def arbre(T, c, N, div=130):
    def ecrit(nd, p):
        sien = (p % 2 == 0) == (c == 'w'); tot = sum(e[0] for e in nd.values()); o = []
        for u, e in sorted(nd.items(), key=lambda x: -x[1][0]):
            # ses coups : une vraie habitude ; ceux de l’adversaire : assez fréquents pour être utiles
            if e[0] < (max(1 if N < 60 else 2, tot * .1) if sien else max(1 if N < 60 else 2, N / div)): continue
            s = ecrit(e[1], p + 1); o.append(u + ' ' + str(e[0]) + (' ( ' + s + ' )' if s else ''))
        return ' '.join(o)
    return ecrit(T, 0)
def debuts(p):
    k, t = p; o = []
    for i, (h, x) in enumerate(lit(sys.argv[1])):
        if i % t == k and sain(h):
            U = coups(x, 12)
            if len(U) > 7: o.append(U)
    return o
def repertoires(G):
    L = []
    for id, (k, F) in R.items():
        c = 'w' if k == 'w' else 'b'; T = {}; n = 0
        for U in G:
            if k != 'w' and U[0] != ('e2e4' if k == 'e' else 'd2d4'): continue
            if any(F.get(' '.join(U[:i]), U[i]) != U[i] for i in range(6)): continue
            n += 1; nd = T
            for u in U: e = nd.setdefault(u, [0, {}]); e[0] += 1; nd = e[1]
        L.append('|'.join(['B', '~' + id, c, str(n), arbre(T, c, n, 90)]))
    return L
def fait(id):
    A = cherche(id); T = {'w': {}, 'b': {}}; n = {'w': 0, 'b': 0}; vu = set()
    for h, t, w in A:
        U = coups(t, PROF)
        if len(U) < 8: continue
        k = (h.get('Date', '')[:10], ' '.join(U), h.get('Result'), re.sub(r'\W.*', '', h.get('White', '')))
        if k in vu: continue
        vu.add(k); c = 'w' if w else 'b'; n[c] += 1; nd = T[c]
        for u in U:
            e = nd.setdefault(u, [0, {}]); e[0] += 1; nd = e[1]
    L = []
    for c in 'wb':
        L.append('|'.join(['B', id, c, str(n[c]), arbre(T[c], c, n[c])]))

    # ses ouvertures : la famille nommée par Lichess (chess/ouvertures.txt), avec les blancs, puis avec les noirs contre e4 et contre d4
    F = {'w': collections.Counter(), 'e': collections.Counter(), 'd': collections.Counter()}
    for h, t, w in A:
        U = coups(t, 12); k = 'w' if w else {'e2e4': 'e', 'd2d4': 'd'}.get(U[0] if U else '')
        if k and len(U) > 6: F[k][famille(U)] += 1
    for k, c in F.items():
        m = sum(c.values())
        if m: L.append('|'.join(['O', id, k, str(m), ','.join(a + ':' + str(round(100 * x / m)) for a, x in c.most_common(4) if x / m >= .08)]))
    # la partie connue
    g = None
    X = [x for x in lit(os.path.join(os.path.dirname(__file__), 'chess-rihla.pgn')) if x[0].get('Id') == id]
    if X: g = X[0]
    elif id in P:
        w, b, an, co = P[id]; C = []
        for h, t, _ in A:
            if re.search(w, h.get('White', '')) and re.search(b, h.get('Black', '')) and re.match(an or '.', h.get('Date', '')) and re.search(co, sans.sub(' ', t).strip()) and (id == 'karjakin' or not (h['Result'] == '1/2-1/2')):
                if (h['Result'] == '1-0') == bool(re.search(J[id][1], h['White'])): C.append((h, t))
        if id == 'karjakin': C = [x for x in C if x[0]['Result'] == '0-1']
        if C: g = C[0]
        print(id, len(C), [(x[0].get('White'), x[0].get('Black'), x[0].get('Event'), x[0].get('Date'), x[0].get('Round'), len(coups(x[1], 400))) for x in C[:4]], file=sys.stderr)
    if not g:
        B = []
        for h, t, w in A:
            if h.get('Result') != ('1-0' if w else '0-1') or re.search('blitz|bullet|rapid|titled|arena|armageddon|scc|cct|speed|blindfold|internet|online|express|lindores|showdown|champions|trophee|meltwater|esports|skilling|ftx|global|KO|carlsen|legends|aimchess|chessable|airthings|goldmoney|oslo|tour', h.get('Event', '') + h.get('BroadcastName', ''), re.I): continue
            e = h.get('BlackElo' if w else 'WhiteElo', ''); e = int(e) if e.isdigit() else 0; nc = len(coups(t, 400))
            if 44 <= nc <= 90 and 0 < e < 2890: B.append((e, -nc, h, t))
        if B: x = max(B, key=lambda x: x[:2]); g = x[2:]; print(id, 'choix', x[0], g[0]['White'], g[0]['Black'], g[0].get('Event'), g[0].get('Date'), file=sys.stderr)
    if g:
        h, t = g; L.append('|'.join(['G', id, h['White'], h['Black'], lieu(h), (h.get('Date') or h.get('UTCDate') or h.get('StudyName') or '')[:4], h['Result'], ' '.join(coups(t, 400))]))
    else: print(id, 'SANS PARTIE', len(A), file=sys.stderr)
    print(id, n, file=sys.stderr)
    return L
if __name__ == '__main__':
    with mp.Pool(4) as p: A = p.map(fait, list(J), chunksize=1); A.append(repertoires([u for g in p.map(debuts, [(k, 4) for k in range(4)]) for u in g]))
    out = os.path.join(os.path.dirname(__file__), '..', 'chess', 'rihla.txt')
    open(out, 'w', encoding='utf8').write('# Parties : lichess.org/broadcast (CC BY-SA 4.0) et pgnmentor.com. Fait par tools/chess-rihla.py\n' + '\n'.join(l for r in A for l in r) + '\n')
    print(os.path.getsize(out))
