"""python3 -I tools/albion-images.py [--tout] : petites copies des images d'Albion -> albion/images-objets.json et albion/images-sorts.json ({identifiant: webp en base64}).
Le service officiel (render.albiononline.com) ne répond pas sur tous les téléphones, donc Alfred garde les siennes. Ne prend que ce qui manque ; --tout refait tout. AO_PI (js/53) change avec le contenu."""
import base64, hashlib, io, json, os, re, subprocess, sys, time
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
A = os.path.join(R, 'albion')
def lire(n):
    try: return json.load(open(os.path.join(A, n + '.json')))
    except FileNotFoundError: return {}
def prendre(genre, i, px):
    u = f'https://render.albiononline.com/v1/{genre}/{i}.png?size={px}'
    for k in range(4):
        r = subprocess.run(['curl', '-sfL', '-m', '30', '--', u], capture_output=True)
        try:
            im = Image.open(io.BytesIO(r.stdout)).convert('RGBA'); im.thumbnail((px, px), Image.LANCZOS)
            b = io.BytesIO(); im.save(b, 'WEBP', quality=72, method=5); return base64.b64encode(b.getvalue()).decode()
        except Exception: time.sleep(1 + k)
    print('ratée', genre, i); return None
O, S = lire('objets')['o'], lire('sorts')
h = hashlib.sha1(); rate = 0
for nom, genre, ids, px in (('images-objets', 'item', {o['t'] for o in O.values()}, 128), ('images-sorts', 'spell', set(S), 80)):
    vieux = {} if '--tout' in sys.argv else lire(nom)
    manque = sorted(ids - set(vieux))
    with ThreadPoolExecutor(6) as p: neuf = dict(zip(manque, p.map(lambda i: prendre(genre, i, px), manque)))
    D = {i: v for i, v in sorted({**vieux, **neuf}.items()) if v and i in ids}; rate += len(ids) - len(D)
    t = json.dumps(D, separators=(',', ':')); open(os.path.join(A, nom + '.json'), 'w').write(t); h.update(t.encode())
    print(nom, len(D), 'sur', len(ids), len(manque), 'nouvelles', len(t) // 1024, 'Ko')
f = os.path.join(R, 'js', '53-albion.js'); t = open(f, encoding='utf8').read()
open(f, 'w', encoding='utf8').write(re.sub(r"AO_PI='[^']*'", "AO_PI='" + h.hexdigest()[:8] + "'", t))
sys.exit(1 if rate > 20 else 0)
