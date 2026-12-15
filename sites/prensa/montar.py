#!/usr/bin/env python3
"""Gera prensa-arquivo-unico.html (tudo dentro, abre offline no celular).
Uso: python3 montar.py [lado_dos_quadros] [qualidade]
Os quadros da sequência vão menores (padrão 560 px) pra caber em ~2 MB; a pasta (Netlify/artifact) fica com 1000 px."""
import base64, io, os, re, sys, glob
from PIL import Image
D = os.path.dirname(os.path.abspath(__file__))
LADO = int(sys.argv[1]) if len(sys.argv) > 1 else 560
Q = int(sys.argv[2]) if len(sys.argv) > 2 else 58
html = open(f"{D}/index.html", encoding="utf-8").read()
def b64(mime, b): return f"data:{mime};base64,{base64.b64encode(b).decode()}"
def webp(path, lado=None, q=None):
    im = Image.open(path)
    if lado and max(im.size) > lado: im.thumbnail((lado, lado), Image.LANCZOS)
    buf = io.BytesIO(); im.save(buf, "WEBP", quality=q or 70, method=6, alpha_quality=70); return b64("image/webp", buf.getvalue())
cache = {}
def troca(m):
    p = m.group(1)
    if p not in cache:
        lado = 700 if "garrafa-" in p or "camada-" in p else 300 if "frutas/" in p else None
        cache[p] = webp(f"{D}/{p}", lado, 72)
    return cache[p]
html = re.sub(r"url\((fonts/[^)]+)\)", lambda m: f"url({b64('font/woff2', open(f'{D}/{m.group(1)}','rb').read())})", html)
html = re.sub(r'<link rel="preload"[^>]+>\n', "", html)
html = re.sub(r"(img/(?:garrafa-\w+|camada-\w+)\.webp)", troca, html)
# frutas: montadas no JS como img/frutas/${id}.webp
fr = {os.path.basename(f)[:-5]: webp(f, 300, 72) for f in glob.glob(f"{D}/img/frutas/*.webp")}
html = html.replace("/*QUADROS*/", "window.FRUTAS_IMG=" + repr(fr).replace("'", '"') + ";\nwindow.QUADROS=[" + ",".join(
    '"' + webp(f, LADO, Q) + '"' for f in sorted(glob.glob(f"{D}/img/q/q*.webp"))) + "];")
html = re.sub(r'src="img/frutas/(\w+)\.webp"', lambda m: f'src="{fr[m.group(1)]}"', html)
out = f"{D}/prensa-arquivo-unico.html"
open(out, "w", encoding="utf-8").write(html)
print(out, round(os.path.getsize(out) / 1e6, 2), "MB")
