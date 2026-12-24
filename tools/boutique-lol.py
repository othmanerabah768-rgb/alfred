#!/usr/bin/env python3
"""Boutique, runes et sorts de League of Legends et Wild Rift : python3 tools/boutique-lol.py [version]
PC : textes officiels de Riot (Data Dragon), anglais + arabe, copie de secours : l’application demande d’abord la version du jour.
Wild Rift : pas de source officielle ouverte ; textes du wiki League of Legends (CC BY-SA), qui refuse les navigateurs, donc lus ici.
Résultat : lol/boutique-pc.json, lol/boutique-wr.json et lol/c/<champion>.json (sorts des deux jeux, avec images).
Lancer aussi tools/images-lol.py (icônes), puis changer BQ_PK dans js/49-boutique.js.
Les phrases en darija de Wild Rift sont dans tools/lol-darija.txt : si l’effet a changé depuis, la phrase est laissée de côté et le nom affiché ici."""
import base64, concurrent.futures as cf, hashlib, html, io, json, re, subprocess, sys, unicodedata, urllib.parse
from datetime import date
from pathlib import Path
from PIL import Image
OUT = Path(__file__).resolve().parent.parent / 'lol'
DD = 'https://ddragon.leagueoflegends.com'
WIKI = 'https://wiki.leagueoflegends.com'
def get(u, *a): return subprocess.run(['curl', '-sfL', '--retry', '4', '--retry-all-errors', '-m', '60', *a, u], capture_output=True, check=True).stdout
def js(u): return json.loads(get(u))
def api(**k):
    k.update(format='json', formatversion=2)
    return json.loads(subprocess.run(['curl', '-sfL', '--retry', '4', '--retry-all-errors', '-m', '90', '--data-binary', '@-', WIKI + '/en-us/api.php'], input=urllib.parse.urlencode(k).encode(), capture_output=True, check=True).stdout)
def key(n): return re.sub('[^a-z0-9]', '', unicodedata.normalize('NFD', n.lower()))
def dump(f, o): f.write_text(json.dumps(o, ensure_ascii=False, separators=(',', ':')) + '\n'); return f.stat().st_size // 1024
def icon(u):
    i = Image.open(io.BytesIO(get(u))).convert('RGB'); i.thumbnail((64, 64), Image.LANCZOS)
    b = io.BytesIO(); i.save(b, 'WEBP', quality=76, method=6); return base64.b64encode(b.getvalue()).decode()

# ---- wiki
def pages(titles):
    o = {}
    for i in range(0, len(titles), 40):
        for p in api(action='query', prop='revisions', rvprop='timestamp|content', rvslots='main', titles='|'.join(titles[i:i + 40]))['query']['pages']:
            if p.get('revisions'): r = p['revisions'][0]; o[p['title']] = (r['timestamp'][:10], r['slots']['main']['content'])
    return o
def listing(ns, prefix):
    out, more = [], {}
    while True:
        j = api(action='query', list='allpages', apnamespace=ns, apprefix=prefix, aplimit=500, **more)
        out += [p['title'] for p in j['query']['allpages']]
        if 'continue' not in j: return out
        more = j['continue']
def text(h):
    h = re.sub(r'<img alt="An icon representing (?:the keyword )?(Gold|Melee|Ranged)"[^>]*>', lambda m: m[1].lower() + ' ', h)
    h = re.sub(r'<(style|script)[\s\S]*?</\1>|<sup class="reference[\s\S]*?</sup>', '', h)
    h = re.sub(r'<br ?/?>|</p>|</li>|</div>', '\n', re.sub(r'<li>', '• ', h)); h = html.unescape(re.sub(r'<[^>]+>', '', h))
    h = re.sub(r'(?:Passive: ?){2,}', 'Passive: ', re.sub(r'\{\{column\|\d\|?', '', re.sub(r'「(.*?)」\s*「.*?」', r'\1', h.replace('}}', ''))))
    return '\n'.join(l for l in (re.sub(r'\s+', ' ', x).strip() for x in h.split('\n')) if l and l != '•')
def rendered(src, title):
    """wikitexte -> texte lisible, par paquets"""
    out = []
    for i in range(0, len(src), 25):
        lot = src[i:i + 25]
        h = api(action='parse', prop='text', title=title, contentmodel='wikitext', disablelimitreport=1, text='\n'.join(f'<div id="zz{n}">\n{s}\n</div>' for n, s in enumerate(lot)) + '\n<div id="zz%d"></div>' % len(lot))['parse']['text']
        parts = re.split(r'<div id="zz\d+">', h)[1:]
        assert len(parts) == len(lot) + 1, (len(parts), len(lot)); out += [text(p) for p in parts[:len(lot)]]
    return out
def lua(s):
    """tables Lua qui ne contiennent que des données : jamais exécutées"""
    T = re.compile(r'\s+|--\[\[[\s\S]*?\]\]|--[^\n]*|("(?:\\.|[^"\\])*"|\'(?:\\.|[^\'\\])*\'|\[\[[\s\S]*?\]\])|(-?\d+\.?\d*|\.\d+)|(\w+)|(\.\.|[{}\[\]=,;()*/+-])')
    K, i = [], s.index('return') + 6
    while i < len(s):
        m = T.match(s, i)
        if not m: raise ValueError(s[i:i + 60])
        if m.lastindex: K.append((m.lastindex, m[m.lastindex]))
        i = m.end()
    p = 0
    def val():
        nonlocal p
        t, x = K[p]; p += 1
        if t == 1:
            v = x[2:-2] if x[0] == '[' else re.sub(r'\\(.)', lambda m: {'n': '\n', 't': ' '}.get(m[1], m[1]), x[1:-1])
            if p < len(K) and K[p][1] == '..' : p += 1; return v + str(val())
            return v
        if t == 2:
            v = float(x); v = int(v) if v == int(v) else v
            while p < len(K) and K[p][1] in '*/+-': o = K[p][1]; p += 1; w = val(); v = v * w if o == '*' else v / w if o == '/' else v + w if o == '+' else v - w
            return v
        if t == 3: return {'true': True, 'false': False}.get(x)
        if x != '{': raise ValueError(K[p - 3:p + 3])
        d, n = {}, 1
        while K[p][1] != '}':
            if K[p][1] == '[': p += 1; k = val(); assert K[p][1] == ']'; assert K[p + 1][1] == '='; p += 2; d[k] = val()
            elif K[p][0] == 3 and K[p + 1][1] == '=': k = K[p][1]; p += 2; d[k] = val()
            else: d[n] = val(); n += 1
            if K[p][1] in ',;': p += 1
        p += 1; return d
    return val()
def field(t, k):
    """valeur d’un paramètre d’un modèle, jusqu’au paramètre suivant en début de ligne"""
    m = re.search(r'^\|\s*' + re.escape(k) + r'\s*=[ \t]*([\s\S]*?)(?=^\s*\||^\s*\}\}\s*(?:<noinclude|$)|^<!--|\Z)', t, re.M); return re.sub(r'<!--[\s\S]*?-->', '', m[1]).strip() if m else ''

STAT = {'ad': 'AD', 'ap': 'AP', 'hp': 'HP', 'mana': 'Mana', 'armor': 'Armor', 'mr': 'Magic Resist', 'ah': 'Ability Haste', 'as': '% Attack Speed', 'crit': '% Critical Rate', 'critdamage': '% Critical Damage', 'ms': '% Move Speed', 'msflat': 'Move Speed', 'lifesteal': '% Physical Vamp', 'pvamp': '% Physical Vamp', 'mvamp': '% Magical Vamp', 'omnivamp': '% Omnivamp', 'armpen': '% Armor Pen', 'armpenflat': 'Armor Pen', 'mpen': '% Magic Pen', 'mpenflat': 'Magic Pen', 'hp5': 'HP / 5s', 'mp5': 'Mana / 5s', 'hsp': '% Heal & Shield Power', 'tenacity': '% Tenacity'}
def wr_shop():
    P = pages(['Module:WRItemData/data']); day, src = P['Module:WRItemData/data']; D = lua(src); items, todo = [], []
    def same(v, path):
        """« =>Autre objet » : même valeur que chez cet objet"""
        for _ in range(4):
            if not (isinstance(v, str) and v.startswith('=>')): break
            v = D.get(v[2:])
            for k in path: v = v.get(k) if isinstance(v, dict) else None
        return {k: same(y, path + [k]) for k, y in v.items()} if isinstance(v, dict) else v
    D = {n: {k: same(y, [k]) for k, y in x.items()} for n, x in D.items()}
    for n, x in D.items():
        if (x.get('modes') or {}).get('classic_5v5') is False or x.get('removed'): continue
        st = []
        for k, v in (x.get('stats') or {}).items():
            if k not in STAT: print('stat inconnue', n, k, v); continue
            s = STAT[k]; st.append(f'{v}{s}' if s[0] == '%' else f'{v} {s}')
        e = []
        for k, f in (x.get('effects') or {}).items():
            if not isinstance(f, dict): print('effet', n, k, f); continue
            y = {'k': 'a' if k.startswith('act') else 'p', 'n': f.get('name') or ''}; e.append(y); todo.append((y, 't', str(f.get('description') or '')))
            if f.get('cd'): todo.append((y, 'cd', str(f['cd'])))
        items.append({'n': n, 'g': x.get('buy') or 0, 't': x.get('tier') or 0, 'y': [v for v in (x.get('type') or {}).values()] if isinstance(x.get('type'), dict) else [x['type']] if x.get('type') else [], 'm': [k for k, v in (x.get('menu') or {}).items() if v], 's': st, 'e': e, 'f': list((x.get('recipe') or {}).values())})
    for (y, k, _), t in zip(todo, rendered([s for *_, s in todo], 'WR:Item')): y[k] = t
    R = []; paths = re.findall(r"\[\[File:[^\]]*\]\] '''(\w+)''' - ", pages(['WR:Rune'])['WR:Rune'][1]); assert len(paths) == 5, paths
    box = pages([f'Template:WR rune path infobox/{p}' for p in paths]); names = []
    for p in paths:
        t = box.get(f'Template:WR rune path infobox/{p}')
        for i in range(1, 5):
            for n in (field(t[1], f'slot{i}').split(',') if t else []):
                if n.strip(): R.append({'n': n.strip(), 'p': p, 'r': field(t[1], f'name{i}')}); names.append(n.strip())
    data = pages(['Template:WR Rune data ' + n for n in names]); todo = []; day = max([day] + [v[0] for v in data.values()])
    for r in R:
        v = data.get('Template:WR Rune data ' + r['n'])
        if not v: print('rune sans texte', r['n']); continue
        todo.append((r, 't', '\n\n'.join(filter(None, (field(v[1], 'description' + s) for s in ('', '2', '3', '4'))))))
        if field(v[1], 'cooldown'): todo.append((r, 'cd', field(v[1], 'cooldown')))
    for (r, k, _), t in zip(todo, rendered([s for *_, s in todo], 'WR:Rune')): r[k] = t.rstrip('.') if k == 'cd' else t
    return {'d': day, 'items': sorted(items, key=lambda x: x['n']), 'runes': R}
def darija(wr):
    f = Path(__file__).resolve().parent / 'lol-darija.txt'; T = {}; L = f.read_text().split('\n')
    for l in L:
        if l and l[0] != '#': n, h, t = l.split('|', 2); T[n] = (h, t)
    H = {}
    for x in wr['items'] + wr['runes']:
        src = ' '.join(e['n'] + ' ' + e['t'] for e in x['e']) if 'e' in x else x.get('t', '')
        if not src: continue
        H[x['n']] = h = hashlib.sha256(re.sub(r'[\d.%\s]+', '', src).encode()).hexdigest()[:8]
        if x['n'] in T and T[x['n']][0] in ('', h): x['d'] = T[x['n']][1]
        else: print('darija à écrire ou à revoir :', x['n'], '|', src[:200])
    for n in T:
        if n not in H: print('darija en trop :', n)
    if '--empreintes' in sys.argv: f.write_text('\n'.join('|'.join((l.split('|')[0], H.get(l.split('|')[0], ''), l.split('|', 2)[2])) if l and l[0] != '#' else l for l in L))
def wr_skills():
    P = pages([t for t in listing(10, 'WR Data ') if '/' in t]); C, todo, files = {}, [], set()
    for t, (day, s) in P.items():
        k = field(s, 'skill'); c = field(s, 'champion'); c = {'Nunu': 'Nunu & Willump'}.get(c, c)
        if s.startswith('#') or k not in ('I', '1', '2', '3', '4') or not c: continue
        b = [field(s, 'blurb' + i) for i in ('', '2', '3', '4')]
        if not any(b): b = [field(s, 'description')]
        y = {'k': k, 'n': t.split('/', 1)[1], 'i': re.split(r'\s*;\s*', next((v for v in (field(s, k) for k in ('icon', 'icon2', 'icon3', 'blurbicon')) if v and v != 'false'), ''))[0]}; files.add(y['i']); C.setdefault(c, []).append(y); todo.append((y, 't', '\n\n'.join(filter(None, b))))
    for (y, k, _), t in zip(todo, rendered([s for *_, s in todo], 'WR:Champion')): y[k] = t
    url = {}; F = sorted(f for f in files if f)
    for i in range(0, len(F), 40):
        q = api(action='query', prop='imageinfo', iiprop='url', iiurlwidth=64, redirects=1, titles='|'.join('File:' + f for f in F[i:i + 40]))['query']; back = {}
        for x in q.get('redirects', []) + q.get('normalized', []): back.setdefault(x['to'], []).append(x['from'])
        for p in q['pages']:
            if p.get('imageinfo'):
                L = [p['title']]
                for a in L: L += [b for b in back.get(a, []) if b not in L]
                for a in L: url[a[5:].replace('_', ' ')] = p['imageinfo'][0].get('thumburl') or p['imageinfo'][0]['url']
    for c, L in C.items():
        for y in L: y['u'] = url.get(y.pop('i').replace('_', ' '))
        L.sort(key=lambda y: 'I1234'.index(y['k']))
    return C

if __name__ == '__main__':
    A = [a for a in sys.argv[1:] if a[0] != '-']; v = A[0] if A else js(DD + '/api/versions.json')[0]; B = f'{DD}/cdn/{v}'
    pc = {'v': v}
    for a, l in (('en', 'en_US'), ('ar', 'ar_AE')):
        pc['i' + a] = {k: ({'name': x['name'], 'description': x['description']} if a == 'ar' else {f: x[f] for f in ('name', 'description', 'plaintext', 'gold', 'from', 'into', 'tags', 'maps', 'inStore', 'requiredChampion', 'requiredAlly') if f in x}) for k, x in js(f'{B}/data/{l}/item.json')['data'].items() if x['maps'].get('11') and x['gold']['purchasable']}
        pc['r' + a] = js(f'{B}/data/{l}/runesReforged.json')
    print('boutique-pc', len(pc['ien']), dump(OUT / 'boutique-pc.json', pc), 'Ko')
    wr = wr_shop(); darija(wr); print('boutique-wr', len(wr['items']), len(wr['runes']), wr['d'], dump(OUT / 'boutique-wr.json', wr), 'Ko')
    S = wr_skills(); champs = {key(x['name']): (i, x['name']) for i, x in js(B + '/data/en_US/champion.json')['data'].items()}
    J = {k: {'id': i, 'n': n} for k, (i, n) in champs.items()}
    for c in S: J.setdefault(key(c), {'n': c})
    def one(kv):
        k, x = kv; o = {'n': x['n']}
        def ic(u):
            try: return u and icon(u)
            except Exception as e: print('image', x['n'], u, type(e).__name__)
        if 'id' in x:
            o['v'] = v; o['id'] = x['id']; L = [js(f"{B}/data/{l}/champion/{x['id']}.json")['data'][x['id']] for l in ('en_US', 'ar_AE')]
            o['pc'] = [{'passive': {f: c['passive'][f] for f in ('name', 'description')} | {'image': {'full': c['passive']['image']['full']}}, 'spells': [{f: s[f] for f in ('name', 'description', 'cooldownBurn')} | {'image': {'full': s['image']['full']}} for s in c['spells']]} for c in L]
            o['im'] = {f: ic(f'{B}/img/{d}/{f}') for d, f in [('passive', L[0]['passive']['image']['full'])] + [('spell', s['image']['full']) for s in L[0]['spells']]}
        w = next((L for c, L in S.items() if key(c) == k), None)
        if w: o['wr'] = [{'k': y['k'], 'n': y['n'], 't': y['t'], 'im': ic(y['u'])} for y in w]
        return k, dump(OUT / 'c' / (k + '.json'), o)
    (OUT / 'c').mkdir(exist_ok=True)
    for f in (OUT / 'c').glob('*.json'): f.unlink()
    with cf.ThreadPoolExecutor(16) as ex: L = list(ex.map(one, J.items()))
    print('champions', len(L), sum(s for _, s in L), 'Ko ; Wild Rift', len(S))
