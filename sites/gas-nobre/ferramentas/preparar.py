#!/usr/bin/env python3
"""Prepara fontes de traço único (EMS, OFL) e texturas (Poly Haven, CC0).
Uso: python3 ferramentas/preparar.py <pasta com EMS*.svg> <pasta com *_1k.jpg>"""
import re, html, json, sys, os
from PIL import Image
fontes, tex = sys.argv[1:3]
aqui = os.path.join(os.path.dirname(__file__), '..')
CAR = " !&'()+,-./0123456789:?ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyzÀÁÂÃÇÉÊÍÓÔÕÚÜàáâãçéêíóôõúüñÑ_"
out = {}
for nome, arq in dict(cursiva='EMSAllure', fachada='EMSReadability', maquina='EMSNixish').items():
    g = {}
    for m in re.finditer(r'<glyph\b[^>]*?>', open(f'{fontes}/{arq}.svg', encoding='utf8').read(), re.S):
        t = m.group(0); u = re.search(r'unicode="([^"]*)"', t)
        if not u: continue
        c = html.unescape(u.group(1))
        if c not in CAR: continue
        d = re.search(r'\sd="([^"]*)"', t); a = re.search(r'horiz-adv-x="([\d.]+)"', t)
        sub = []
        for p in re.findall(r'M([^M]*)', d.group(1) if d else ''):
            n = [round(float(x)) for x in re.findall(r'-?[\d.]+', p)]
            if len(n) >= 4: sub.append(n)
        g[c] = [round(float(a.group(1))) if a else 400, sub]
    out[nome] = g
open(f'{aqui}/src/fontes.json', 'w').write(json.dumps(out, ensure_ascii=False, separators=(',', ':')))
for nome, t in dict(tijolo='red_brick_03', boteco='painted_concrete', azulejo='rectangular_facade_tiles').items():
    Image.open(f'{tex}/{t}_diff_1k.jpg').convert('RGB').save(f'{aqui}/img/{nome}-cor.webp', quality=74, method=6)
    n = Image.open(f'{tex}/{t}_nor_gl_1k.jpg').convert('RGB'); r = Image.open(f'{tex}/{t}_rough_1k.jpg').convert('L')
    x, y, _ = n.split()
    Image.merge('RGB', (x, y, r)).save(f'{aqui}/img/{nome}-rel.webp', quality=80, method=6)
