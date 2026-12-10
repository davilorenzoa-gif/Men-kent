#!/usr/bin/env python3
"""Junta o site da Daniela num HTML só (fontes, fotos, música e scripts dentro).
Uso: python3 sites/katseye-daniela/ferramentas/arquivo_unico.py <saida.html>
A música (audio/gabriela.js) não vai pro repositório: gere com ferramentas/preparar_audio.py.
"""
import base64, os, re, sys
raiz = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
html = open(os.path.join(raiz, 'index.html'), encoding='utf-8').read()
MIME = {'webp': 'image/webp', 'jpg': 'image/jpeg', 'png': 'image/png', 'woff2': 'font/woff2', 'svg': 'image/svg+xml'}
def dados(rel):
    ext = rel.rsplit('.', 1)[1]
    return 'data:%s;base64,%s' % (MIME[ext], base64.b64encode(open(os.path.join(raiz, rel), 'rb').read()).decode())
def inline_script(m):
    js = open(os.path.join(raiz, m.group(1)), encoding='utf-8').read()
    js = re.sub(r"(img/[\w.-]+\.(?:webp|jpg|png))", lambda k: dados(k.group(1)), js)
    return '<script>' + js + '</script>'
html = re.sub(r'<script src="([\w/.-]+\.js)"></script>', inline_script, html)
html = re.sub(r'url\((fonts/[\w.-]+\.woff2)\)', lambda m: 'url(' + dados(m.group(1)) + ')', html)
html = re.sub(r'src="(img/[\w.-]+\.(?:webp|jpg|png))"', lambda m: 'src="' + dados(m.group(1)) + '"', html)
open(sys.argv[1], 'w', encoding='utf-8').write(html)
print(sys.argv[1], round(len(html.encode()) / 1e6, 2), 'MB')
