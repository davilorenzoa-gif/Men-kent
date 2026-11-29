"""Prévia da Reis e Reis num arquivo só (abre no app do celular).
Uso: python3 sites/reis-e-reis/ferramentas/arquivo_unico.py
Embute as imagens de img/ (WebP, até 960 px, com transparência) e as fontes do Google."""
import base64, io, os, re, subprocess, sys
from PIL import Image
raiz = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
html = open(os.path.join(raiz, 'index.html'), encoding='utf-8').read()
cache = {}
def img(c):
    if c not in cache:
        im = Image.open(os.path.join(raiz, c))
        im = im.convert('RGBA' if im.mode in ('RGBA', 'LA', 'P') else 'RGB')
        im.thumbnail((960, 960))
        b = io.BytesIO(); im.save(b, 'WEBP', quality=60, method=6)
        cache[c] = 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
    return cache[c]
html = re.sub(r'\b(src|href)="(img/[^"]+\.(?:jpg|png|webp))"', lambda m: 'href="#"' if m.group(1) == 'href' else 'src="%s"' % img(m.group(2)), html)
tmp = os.path.join(raiz, '.tmp.html'); open(tmp, 'w', encoding='utf-8').write(html)
saida = os.path.join(raiz, 'reis-e-reis-arquivo-unico.html')
fontes = os.path.join(raiz, '..', '..', 'gudev', 'ferramentas', 'embute_google_fonts.py')
subprocess.run([sys.executable, fontes, tmp, saida], check=True); os.remove(tmp)
print(saida, round(os.path.getsize(saida) / 1e6, 2), 'MB')
