#!/usr/bin/env python3
"""src/ -> index.html num arquivo só (fonte, shader e imagem embutidos). Uso: python3 montar.py"""
import base64, pathlib
d = pathlib.Path(__file__).parent; s = (d/'src/index.html').read_text()
b = lambda f: base64.b64encode((d/'src'/f).read_bytes()).decode()
s = s.replace('/*FRAG*/', (d/'src/cubo.frag').read_text().strip())
s = s.replace('red-hat-display-latin-wght-normal.woff2', 'data:font/woff2;base64,' + b('red-hat-display-latin-wght-normal.woff2'))
if (d/'src/cubo.webp').exists(): s = s.replace('src="cubo.webp"', 'src="data:image/webp;base64,' + b('cubo.webp') + '"')
(d/'index.html').write_text(s); print(len(s)//1024, 'KB')
