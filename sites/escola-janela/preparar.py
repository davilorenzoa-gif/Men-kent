#!/usr/bin/env python3
"""Converte os quadros do Blender (PNG) em WebP pro site.
Uso: python3 preparar.py <pasta_quadros_h> <pasta_quadros_v>"""
import sys, os, glob, shutil
from PIL import Image
D = os.path.dirname(os.path.abspath(__file__))
for modo, src in (("h", sys.argv[1]), ("v", sys.argv[2])):
    out = os.path.join(D, "img", modo); os.makedirs(out, exist_ok=True)
    for f in sorted(glob.glob(os.path.join(src, "q*.png"))):
        dst = os.path.join(out, os.path.basename(f)[:-4] + ".webp")
        if not os.path.exists(dst) or os.path.getmtime(dst) < os.path.getmtime(f):
            Image.open(f).convert("RGB").save(dst, "WEBP", quality=78, method=6)
    if os.path.exists(os.path.join(src, "lousa.json")):
        shutil.copy(os.path.join(src, "lousa.json"), out)
    print(modo, len(glob.glob(out + "/*.webp")), "quadros")
