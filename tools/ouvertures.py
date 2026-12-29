#!/usr/bin/env python3
"""Refait chess/ouvertures.txt (section « الافتتاحات », js/64).

  python3 tools/ouvertures.py <dossier a..e.tsv> <parties.txt> <stockfish>

1. Noms : github.com/lichess-org/chess-openings (a.tsv … e.tsv, CC0).
2. Fréquences : parties classées de database.lichess.org (CC0) ; parties.txt = « w|b|d coup coup… » (24 demi-coups au plus).
3. Notes et meilleurs coups : Stockfish.
Une ligne par position (même position atteinte par un autre ordre = même ligne) :
  parent|coup|note|parties|% blancs|% noirs|meilleurs coups|ECO|nom|enfants
La note est en centipions, vue par les blancs. « meilleurs coups » : un seul s'il mène à une ligne du fichier, sinon la suite calculée jusqu'au 12e demi-coup.
« enfants » = coup:numéro de ligne:parties où ce coup a été joué ici.
Les notes déjà calculées à la même profondeur sont reprises du fichier actuel.
Nécessite : pip install chess
"""
import sys, os, collections, multiprocessing, chess, chess.engine
SEUIL = 150      # un coup sans nom entre dans l'arbre s'il est joué au moins autant de fois
PROF = 16        # profondeur de Stockfish

class N:
    __slots__ = 'i p u ep n w b eco nom ch san jeu'.split()
    def __init__(s, i, p, u, ep): s.i, s.p, s.u, s.ep, s.n, s.w, s.b, s.eco, s.nom, s.ch, s.san, s.jeu = i, p, u, ep, 0, 0, 0, '', '', {}, {}, collections.Counter()

def note(a):
    sf, eps = a
    e = chess.engine.SimpleEngine.popen_uci(sf); e.configure({'Threads': 1, 'Hash': 64}); out = []
    for ep in eps:
        b = chess.Board(ep + ' 0 1')
        if b.is_game_over(): out.append((-10000 if b.turn else 10000, '')); continue
        r = e.analyse(b, chess.engine.Limit(depth=PROF)); out.append((r['score'].white().score(mate_score=10000), ' '.join(m.uci() for m in r['pv'][:12])))
    e.quit(); return out

def anciennes(f):
    if not os.path.exists(f): return {}
    L = open(f, encoding='utf8').read().split('\n')
    if 'profondeur %d.' % PROF not in L[0]: return {}
    B, V = [], {}
    for l in L[1:]:
        if not l: continue
        a = l.split('|'); b = chess.Board() if a[0] == '-1' else B[int(a[0])].copy(stack=False)
        if a[1]: b.push_uci(a[1])
        B.append(b); V[b.epd()] = (int(a[2]), a[6])
    return V

def main(tsv, parties, sf):
    L = []
    for f in 'abcde':
        for l in open(os.path.join(tsv, f + '.tsv'), encoding='utf8').read().split('\n')[1:]:
            if l: L.append(l.split('\t'))
    L.sort(key=lambda x: (len(x[2].split()), x[2]))
    rac = N(0, -1, '', chess.STARTING_FEN.rsplit(' ', 2)[0]); T = [rac]; E = {rac.ep: rac}
    def pas(nd, b, m):
        """avance d'un coup : b est joué, la position est créée si elle manque"""
        s = b.san(m); u = m.uci(); b.push(m); ep = b.epd()
        k = E.get(ep)
        if not k: k = N(len(T), nd.i, u, ep); T.append(k); E[ep] = k
        nd.ch[u] = k.i; nd.san[s] = k.i
        return k
    for eco, nom, pgn in L:
        b, nd = chess.Board(), rac
        for t in pgn.split():
            if t[0].isdigit(): continue
            nd = pas(nd, b, b.parse_san(t))
        if nd.nom: print('deux noms :', nd.nom, '/', nom)
        nd.eco, nd.nom = eco, nom
    G = [(l[0], l[2:].split()) for l in open(parties)]
    print(len(L), 'noms,', len(T), 'positions,', len(G), 'parties')
    # coups fréquents, niveau par niveau
    while True:
        C = collections.Counter()
        for _, mv in G:
            nd = rac
            for k, s in enumerate(mv[:20]):
                q = nd.san.get(s)
                if q is None: C[nd.i, s] += 1; break
                nd = T[q]
        A = [k for k, v in C.items() if v >= SEUIL]
        if not A: break
        for i, s in A: b = chess.Board(T[i].ep + ' 0 1'); pas(T[i], b, b.parse_san(s))
    for r, mv in G:
        nd = rac; vu = set()
        for s in [None] + mv:
            if s is not None:
                q = nd.san.get(s)
                if q is None: break
                nd.jeu[q] += 1; nd = T[q]
            if nd.i in vu: continue
            vu.add(nd.i); nd.n += 1; nd.w += r == 'w'; nd.b += r == 'b'
    print(len(T), 'positions avec les coups fréquents', flush=True)
    d = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'chess', 'ouvertures.txt')
    V = anciennes(d); A = [n.ep for n in T if n.ep not in V]; c = 4; P = [A[i::c * 8] for i in range(c * 8)]
    print(len(A), 'positions à calculer', flush=True)
    with multiprocessing.Pool(c) as pool: R = pool.map(note, [(sf, x) for x in P if x], 1)
    for x, r in zip([x for x in P if x], R): V.update(zip(x, r))
    pc = lambda a, n: str(round(a / n * 100)) if n >= 20 else ''
    o = ['# Noms : lichess-org/chess-openings (CC0). Parties : database.lichess.org (CC0), %d parties. Notes : Stockfish, profondeur %d. Fait par tools/ouvertures.py' % (len(G), PROF)]
    ply = [0] * len(T)
    for n in T:
        if n.i: ply[n.i] = ply[n.p] + 1
        cp, bm = V[n.ep]; bm = bm.split(); bm = ' '.join(bm[:1] if bm and bm[0] in n.ch else bm[:max(1, 12 - ply[n.i])])
        o.append('|'.join([str(n.p), n.u, str(cp), str(n.n), pc(n.w, n.n), pc(n.b, n.n), bm, n.eco, n.nom, ' '.join('%s:%d:%d' % (u, i, n.jeu[i]) for u, i in sorted(n.ch.items(), key=lambda x: -n.jeu[x[1]]))]))
    open(d, 'w', encoding='utf8').write('\n'.join(o) + '\n'); print(os.path.getsize(d), 'octets')

if __name__ == '__main__': main(*sys.argv[1:4])
