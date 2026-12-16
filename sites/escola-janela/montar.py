#!/usr/bin/env python3
"""Gera escola-janela-arquivo-unico.html (abre offline; alvo ~2 MB).
Uso: python3 montar.py [largura_h] [qualidade] [passo]
No arquivo único os quadros vão menores (h 720 px, v 400 px); a pasta (artifact/Netlify) fica com 1280/576."""
import base64, io, os, re, sys, glob, json
from PIL import Image
D = os.path.dirname(os.path.abspath(__file__))
LH = int(sys.argv[1]) if len(sys.argv) > 1 else 720
Q = int(sys.argv[2]) if len(sys.argv) > 2 else 50
PASSO = int(sys.argv[3]) if len(sys.argv) > 3 else 2
html = open(f"{D}/index.html", encoding="utf-8").read()
b64 = lambda mime, b: f"data:{mime};base64,{base64.b64encode(b).decode()}"
def webp(p, w):
    im = Image.open(p); im.thumbnail((w, w), Image.LANCZOS)
    buf = io.BytesIO(); im.save(buf, "WEBP", quality=Q, method=6); return b64("image/webp", buf.getvalue())
html = re.sub(r"url\((fonts/[^)]+)\)", lambda m: f"url({b64('font/woff2', open(f'{D}/{m.group(1)}','rb').read())})", html)
html = re.sub(r'<link rel="preload"[^>]+>\n', "", html)
Q_ = {"h": [webp(f, LH) for f in sorted(glob.glob(f"{D}/img/h/q*.webp"))[::PASSO]],
      "v": [webp(f, int(LH*.56)) for f in sorted(glob.glob(f"{D}/img/v/q*.webp"))[::PASSO]]}
L = {m: json.load(open(f"{D}/img/{m}/lousa.json")) for m in "hv"}
for m in L: L[m]["lousa"] = L[m]["lousa"][::PASSO]
html = html.replace("/*DADOS-QUADROS*/", "window.QUADROS=" + json.dumps(Q_) + ";window.LOUSA=" + json.dumps(L) + ";")
out = f"{D}/escola-janela-arquivo-unico.html"
open(out, "w", encoding="utf-8").write(html)
print(out, round(os.path.getsize(out)/1e6, 2), "MB")
