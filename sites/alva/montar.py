#!/usr/bin/env python3
"""Gera alva-arquivo-unico.html: embute fotos (webp com transparência, sem reduzir) e fontes.
O arquivo_unico.py padrão reduz pra 560 px e tira o alfa do balão: aqui não usar ele."""
import base64, re, pathlib
aqui = pathlib.Path(__file__).parent
s = (aqui / 'index.html').read_text()
b64 = lambda f: base64.b64encode((aqui / f).read_bytes()).decode()
s = re.sub(r'url\((fonts/[^)]+\.woff2)\)', lambda m: f'url(data:font/woff2;base64,{b64(m.group(1))})', s)
cache = {}
def img(m):
    f = m.group(1)
    if f not in cache: cache[f] = f'data:image/webp;base64,{b64(f)}'
    return f'src="{cache[f]}"'
s = re.sub(r'src="(img/[^"]+\.webp)"', img, s)
(aqui / 'alva-arquivo-unico.html').write_text(s)
print(f'{len(s)/1e6:.2f} MB')
