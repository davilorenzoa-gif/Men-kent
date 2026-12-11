#!/usr/bin/env python3
"""Gera pingado-arquivo-unico.html (abre offline no celular).
Embute fontes, o vídeo do topo e o Three.js (importmap com data URL).
Uso: python3 sites/pingado/montar.py
"""
import base64, os, re

AQUI = os.path.dirname(os.path.abspath(__file__))

def uri(caminho, tipo):
    with open(os.path.join(AQUI, caminho), 'rb') as f:
        return 'data:%s;base64,%s' % (tipo, base64.b64encode(f.read()).decode())

html = open(os.path.join(AQUI, 'index.html'), encoding='utf-8').read()
mapa = '{"imports":{"three":"%s","three/room":"%s"}}' % (
    uri('vendor/three.module.min.js', 'text/javascript'),
    uri('vendor/RoomEnvironment.js', 'text/javascript'))
html = re.sub(r'<script type="importmap">.*?</script>',
              lambda m: '<script type="importmap">' + mapa + '</script>', html, flags=re.S)
html = re.sub(r'url\((fonts/[\w.-]+\.woff2)\)', lambda m: 'url(%s)' % uri(m.group(1), 'font/woff2'), html)

html = html.replace('video/pingado-respingo.mp4', uri('video/pingado-respingo.mp4', 'video/mp4'))

saida = os.path.join(AQUI, 'pingado-arquivo-unico.html')
open(saida, 'w', encoding='utf-8').write(html)
print(saida, round(os.path.getsize(saida) / 1024), 'KB')
