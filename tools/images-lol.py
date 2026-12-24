#!/usr/bin/env python3
"""Images de League of Legends et Wild Rift gardées dans l’application : python3 tools/images-lol.py [version]
Portraits, objets, runes et sorts officiels (Data Dragon de Riot), plus les icônes Wild Rift du wiki. Résultat : lol/*.json (nom simplifié -> image webp)."""
import base64, concurrent.futures as cf, io, json, re, subprocess, sys, unicodedata, urllib.parse
from pathlib import Path
from PIL import Image
OUT = Path(__file__).resolve().parent.parent / 'lol'
DD = 'https://ddragon.leagueoflegends.com'
WIKI = 'https://wiki.leagueoflegends.com/en-us/api.php?format=json&formatversion=2&'
def get(u): return subprocess.run(['curl', '-sfL', '--retry', '3', '-m', '40', u], capture_output=True, check=True).stdout
def js(u): return json.loads(get(u))
def key(n): return re.sub('[^a-z0-9]', '', unicodedata.normalize('NFD', n.lower()))
def img(u, px):
    i = Image.open(io.BytesIO(get(u))).convert('RGBA'); i.thumbnail((px, px), Image.LANCZOS)
    b = io.BytesIO(); i.save(b, 'WEBP', quality=78, method=6); return base64.b64encode(b.getvalue()).decode()
def pack(name, urls, px, extra):
    def one(kv):
        try: return kv[0], [kv[1][0], img(kv[1][1], px)]
        except Exception as e: print('manque', kv[1], type(e).__name__); return None
    with cf.ThreadPoolExecutor(8) as ex: L = [x for x in ex.map(one, sorted(urls.items())) if x]
    f = OUT / (name + '.json'); f.write_text(json.dumps({**extra, 'i': dict(L)}, ensure_ascii=False, separators=(',', ':')) + '\n'); print(name, len(L), f.stat().st_size // 1024, 'Ko')
def category(c):
    out, more = [], {}
    while True:
        j = js(WIKI + urllib.parse.urlencode({'action': 'query', 'generator': 'categorymembers', 'gcmtitle': 'Category:' + c, 'gcmlimit': 200, 'gcmtype': 'file', 'prop': 'imageinfo', 'iiprop': 'url', 'iiurlwidth': 64, **more}))
        out += [(p['title'][5:], p['imageinfo'][0].get('thumburl') or p['imageinfo'][0]['url']) for p in j.get('query', {}).get('pages', []) if p.get('imageinfo')]
        if 'continue' not in j: return out
        more = j['continue']
v = sys.argv[1] if len(sys.argv) > 1 else js(DD + '/api/versions.json')[0]
B = f'{DD}/cdn/{v}'
champs = {key(x['id']): (x['name'], f"{B}/img/champion/{x['id']}.png") for x in js(B + '/data/en_US/champion.json')['data'].values()}
for f, u in category('WR champion squares'):
    m = re.fullmatch(r'(.+?)[ _]OriginalSquare[ _]WR\.png', f)
    if m and key(m[1]) not in champs and m[1] not in ('Wukong', 'Nunu & Willump'): champs[key(m[1])] = (m[1], u)
pack('champions', champs, 64, {'v': v})
pc = {}
for i, x in js(B + '/data/en_US/item.json')['data'].items():
    n = re.sub('<[^>]+>', '', x['name'])
    if n and x.get('maps', {}).get('11') and x.get('gold', {}).get('purchasable') and key(n) not in pc: pc[key(n)] = (n, f'{B}/img/item/{i}.png')
for t in js(B + '/data/en_US/runesReforged.json'):
    for r in [t] + [r for s in t['slots'] for r in s['runes']]: pc[key(r['name'])] = (r['name'], f"{DD}/cdn/img/{r['icon']}")
for x in js(B + '/data/en_US/summoner.json')['data'].values():
    if 'CLASSIC' in x['modes']: pc[key(x['name'])] = (x['name'], f"{B}/img/spell/{x['id']}.png")
pack('pc', pc, 64, {'v': v})
wr = {}
for c in ('WR item icons', 'WR rune icons', 'WR summoner spell icons'):
    L = category(c); print(c, len(L))
    for f, u in L:
        m = re.fullmatch(r'(.+?)[ _]WR(?:[ _](?:item|rune))?\.(?:png|jpg|webp)', f)
        if m: wr[key(m[1])] = (m[1], u)
pack('wr', wr, 64, {})
