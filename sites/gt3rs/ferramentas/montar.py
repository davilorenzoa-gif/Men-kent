#!/usr/bin/env python3
"""Monta o arquivo único do GT3 RS (abre offline, no app do celular).
Uso: python3 sites/gt3rs/ferramentas/montar.py sites/gt3rs saida.html
Scripts e fontes entram inteiros; imagens entram como WebP em window.__IMG
(o site.js lê de lá). Fotos de rua reduzidas a 1100 px só no arquivo único."""
import base64, io, os, re, sys
from PIL import Image
pasta, saida = sys.argv[1], sys.argv[2]
html = open(os.path.join(pasta, 'index.html'), encoding='utf-8').read()
def b64(m, d): return 'data:%s;base64,%s' % (m, base64.b64encode(d).decode())
def img(nome):
    arq = os.path.join(pasta, 'img', nome)
    if nome.startswith('rua-'):
        im = Image.open(arq).convert('RGB'); im.thumbnail((1100, 1100), Image.LANCZOS)
        b = io.BytesIO(); im.save(b, 'WEBP', quality=60, method=6); return b64('image/webp', b.getvalue())
    return b64('image/png' if nome.endswith('png') else 'image/webp', open(arq, 'rb').read())
mapa = {n: img(n) for n in sorted(os.listdir(os.path.join(pasta, 'img')))}
html = re.sub(r'<link rel="preload"[^>]*woff2[^>]*>\n?', '', html)
html = re.sub(r'url\((fonts/[^)]+)\)', lambda m: 'url(%s)' % b64('font/woff2', open(os.path.join(pasta, m.group(1)), 'rb').read()), html)
html = re.sub(r'src="img/([^"]+)"', lambda m: 'src="%s"' % mapa[m.group(1)], html)
def scr(m):
    js = open(os.path.join(pasta, m.group(1)), encoding='utf-8').read().replace('</script', '<\\/script')
    return '<script>' + js + '</script>'
html = re.sub(r'<script src="(js/[^"]+)"[^>]*></script>', scr, html)
import json
html = html.replace('<script>', '<script>window.__IMG=' + json.dumps(mapa) + ';</script><script>', 1)
open(saida, 'w', encoding='utf-8').write(html)
print(saida, round(os.path.getsize(saida) / 1048576, 2), 'MB', 'externos:', re.findall(r'(?:src|href)="(?!data:|https?:|#|mailto)[^"]+"', html)[:5])
