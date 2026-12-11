#!/usr/bin/env python3
"""Gera motionsites-lab-arquivo-unico.html (abre offline no celular).
Embute imagens, fontes, Lenis e o Three.js (importmap com data URL).
Uso: python3 gudev/aprendizados/motionsites-lab/montar.py
"""
import base64, os, re

AQUI = os.path.dirname(os.path.abspath(__file__))

def b64(caminho):
    with open(os.path.join(AQUI, caminho), 'rb') as f:
        return base64.b64encode(f.read()).decode()

def uri(caminho, tipo):
    return 'data:%s;base64,%s' % (tipo, b64(caminho))

html = open(os.path.join(AQUI, 'index.html'), encoding='utf-8').read()

# importmap -> data URLs (o RoomEnvironment importa "three", que o mapa resolve)
mapa = '{"imports":{"three":"%s","three/room":"%s"}}' % (
    uri('vendor/three.module.min.js', 'text/javascript'),
    uri('vendor/RoomEnvironment.js', 'text/javascript'))
html = re.sub(r'<script type="importmap">.*?</script>',
              lambda m: '<script type="importmap">' + mapa + '</script>', html, flags=re.S)

# Lenis inline
lenis = open(os.path.join(AQUI, 'vendor/lenis.min.js'), encoding='utf-8').read().replace('</script', '<\\/script')
html = html.replace('<script src="vendor/lenis.min.js"></script>', '<script>' + lenis + '</script>')

# fontes e imagens
html = re.sub(r'url\((fonts/[\w.-]+\.woff2)\)', lambda m: 'url(%s)' % uri(m.group(1), 'font/woff2'), html)
html = re.sub(r'img/[\w.-]+\.webp', lambda m: uri(m.group(0), 'image/webp'), html)

saida = os.path.join(AQUI, 'motionsites-lab-arquivo-unico.html')
open(saida, 'w', encoding='utf-8').write(html)
print(saida, round(os.path.getsize(saida) / 1024), 'KB')
