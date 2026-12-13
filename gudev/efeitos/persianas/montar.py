#!/usr/bin/env python3
"""Gera persianas-arquivo-unico.html (fotos e fontes dentro, sem reduzir as fotos: cada fatia mostra um pedaço da foto em tela cheia).
Uso: python3 gudev/efeitos/persianas/montar.py"""
import base64, os, re
d = os.path.dirname(os.path.abspath(__file__))
html = open(os.path.join(d, 'index.html'), encoding='utf-8').read()
tipos = {'webp': 'image/webp', 'woff2': 'font/woff2'}
def emb(m):
    c = m.group(2)
    dados = base64.b64encode(open(os.path.join(d, c), 'rb').read()).decode()
    return m.group(1) + 'data:%s;base64,%s' % (tipos[c.rsplit('.', 1)[1]], dados) + m.group(3)
html = re.sub(r"(url\(|')((?:img|fonts)/[\w.-]+\.(?:webp|woff2))(\)|')", emb, html)
out = os.path.join(d, 'persianas-arquivo-unico.html')
open(out, 'w', encoding='utf-8').write(html)
print(out, '%.2f MB' % (len(html.encode()) / 1e6))
