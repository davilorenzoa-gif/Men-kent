#!/usr/bin/env python3
"""Gera o arquivo único da Sabor da Cor (fotos com transparência, fontes e scripts dentro).
Uso: python3 sites/sabor-da-cor/montar.py saida.html
O arquivo_unico.py geral tira a transparência das fotos (vira RGB); aqui as paletas são recortes."""
import base64, io, os, re, sys
from PIL import Image
P = os.path.dirname(os.path.abspath(__file__))
saida = sys.argv[1] if len(sys.argv) > 1 else os.path.join(P, 'sabor-da-cor-arquivo-unico.html')
def b64(m, d): return 'data:%s;base64,%s' % (m, base64.b64encode(d).decode())
cache = {}
def foto(c):
    if c not in cache:
        im = Image.open(os.path.join(P, c)); lim = 1400 if 'praia' in c else 820
        if im.width > lim: im = im.resize((lim, round(im.height * lim / im.width)), Image.LANCZOS)
        buf = io.BytesIO(); im.save(buf, 'WEBP', quality=74, method=6)
        cache[c] = b64('image/webp', buf.getvalue())
    return cache[c]
def troca_img(t): return re.sub(r"img/[a-z0-9-]+\.webp", lambda m: foto(m.group(0)), t)
html = open(os.path.join(P, 'index.html'), encoding='utf-8').read()
html = re.sub(r"url\((['\"]?)(fonts/[^)'\"]+)\1\)", lambda m: "url(%s)" % b64('font/woff2', open(os.path.join(P, m.group(2)), 'rb').read()), html)
def script(m):
    js = open(os.path.join(P, m.group(1)), encoding='utf-8').read().replace('</script', '<\\/script')
    return '<script>' + troca_img(js) + '</script>'
html = re.sub(r'<script src="(js/[^"]+)"[^>]*></script>', script, html)
html = troca_img(html)
open(saida, 'w', encoding='utf-8').write(html)
print(saida, round(os.path.getsize(saida) / 1e6, 2), 'MB')
