# Tudo num HTML só. python3 montar.py          -> o presente (78 sites, só nosso)
#                    python3 montar.py cartao   -> o cartão pra mandar pra fora (só os liberados; ?para=Nome)
import base64, io, json, sys
from pathlib import Path
A = Path(__file__).parent; b = lambda p, m: f'data:{m};base64,' + base64.b64encode((A / p).read_bytes()).decode()
h = (A / 'index.html').read_text(); d = json.loads((A / 'js/dados.js').read_text()[len('window.NATAL='):].rstrip(';\n'))
CARTAO = 'cartao' in sys.argv
if CARTAO:  # refaz a textura só com os liberados: nenhum lead vai escondido no arquivo
    from PIL import Image
    T = Image.open(A / d['atlas']).convert('RGB'); w, h_, c = d['cel']['w'], d['cel']['h'], d['cel']['col']
    P = [(k, s) for k, s in enumerate(d['sites']) if s['pub']]; lin = -(-len(P) // c); N = Image.new('RGB', (w * c, h_ * lin))
    for j, (k, s) in enumerate(P): N.paste(T.crop((k % c * w, k // c * h_, k % c * w + w, k // c * h_ + h_)), (j % c * w, j // c * h_))
    o = io.BytesIO(); N.save(o, 'webp', quality=80, method=5); d['atlas'] = 'data:image/webp;base64,' + base64.b64encode(o.getvalue()).decode()
    d['cel']['lin'] = lin; d['sites'] = [s for _, s in P]; d['cartao'] = 1; d['fala'] = {}
else: d['atlas'] = b(d['atlas'], 'image/webp')
d['z'] = {s['id']: b(f"z/{s['id']}.webp", 'image/webp') for s in d['sites']}
h = h.replace('fonts/bricolage-var.woff2', b('fonts/bricolage-var.woff2', 'font/woff2'))
h = h.replace('<script src="js/dados.js"></script>', '<script>window.NATAL=' + json.dumps(d, ensure_ascii=False) + '</script>')
h = h.replace('<script src="js/natal.js"></script>', '<script>' + (A / 'js/natal.js').read_text().replace('</script', '<\\/script') + '</script>')
o = A / ('cartao-arquivo-unico.html' if CARTAO else 'natal-arquivo-unico.html'); o.write_text(h); print(o.stat().st_size // 1024, 'KB')
