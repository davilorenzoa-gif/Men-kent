#!/usr/bin/env python3
"""Gera pingado-arquivo-unico.html (abre offline no celular).
Embute fontes, as 2 fotos (img/) e os 96 quadros do vídeo (seq/) como data URLs.
Uso: python3 sites/pingado/montar.py
"""
import base64, os, re, json

AQUI = os.path.dirname(os.path.abspath(__file__))

def uri(caminho, tipo):
    with open(os.path.join(AQUI, caminho), 'rb') as f:
        return 'data:%s;base64,%s' % (tipo, base64.b64encode(f.read()).decode())

html = open(os.path.join(AQUI, 'index.html'), encoding='utf-8').read()
html = re.sub(r'url\((fonts/[\w.-]+\.woff2)\)', lambda m: 'url(%s)' % uri(m.group(1), 'font/woff2'), html)
quadros = [uri('seq/f%03d.webp' % i, 'image/webp') for i in range(96)]
imagens = {'vapor': uri('img/pingado-vapor.webp', 'image/webp'), 'respingo': uri('img/pingado-respingo.webp', 'image/webp')}
injeta = 'window.QUADROS=%s;window.IMAGENS=%s;\nwindow.DADOS = {' % (json.dumps(quadros), json.dumps(imagens))
assert html.count('window.DADOS = {') == 1
html = html.replace('window.DADOS = {', injeta)

saida = os.path.join(AQUI, 'pingado-arquivo-unico.html')
open(saida, 'w', encoding='utf-8').write(html)
print(saida, round(os.path.getsize(saida) / 1024), 'KB')
