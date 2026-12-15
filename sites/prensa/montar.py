#!/usr/bin/env python3
"""Gera prensa-arquivo-unico.html (tudo dentro, abre offline no celular, alvo ~2 MB).
Uso: python3 montar.py [lado_quadro] [qualidade] [passo]
No arquivo único a sequência vai menor (padrão 460 px, 1 quadro a cada 2) e o giro com 12 vistas;
a pasta (Netlify/artifact) fica com tudo: 144 quadros de 1000 px e 24 vistas."""
import base64, io, os, re, sys, glob, json
from PIL import Image
D = os.path.dirname(os.path.abspath(__file__))
LADO = int(sys.argv[1]) if len(sys.argv) > 1 else 460
Q = int(sys.argv[2]) if len(sys.argv) > 2 else 48
PASSO = int(sys.argv[3]) if len(sys.argv) > 3 else 2
html = open(f"{D}/index.html", encoding="utf-8").read()
def b64(mime, b): return f"data:{mime};base64,{base64.b64encode(b).decode()}"
def webp(path, lado=None, q=70):
    im = Image.open(path)
    if lado and max(im.size) > lado: im.thumbnail((lado, lado), Image.LANCZOS)
    buf = io.BytesIO(); im.save(buf, "WEBP", quality=q, method=6, alpha_quality=65); return b64("image/webp", buf.getvalue())

html = re.sub(r"url\((fonts/[^)]+)\)", lambda m: f"url({b64('font/woff2', open(f'{D}/{m.group(1)}','rb').read())})", html)
html = re.sub(r'<link rel="preload"[^>]+>\n', "", html)
cache = {}
def troca(m):
    p = m.group(1)
    if p not in cache: cache[p] = webp(f"{D}/{p}", 560 if "camada-" in p else 420, 90 if "mascara" in p else 72)
    return cache[p]
html = re.sub(r"(img/(?:garrafa-\w+|camada-\w+)\.webp)", troca, html)
html = html.replace('<script src="img/posicoes.js"></script>', "<script>" + open(f"{D}/img/posicoes.js").read() + "</script>")
fr = {os.path.basename(f)[:-5]: webp(f, 260, 70) for f in glob.glob(f"{D}/img/frutas/*.webp")}
html = re.sub(r'src="img/frutas/(\w+)\.webp"', lambda m: f'src="{fr[m.group(1)]}"', html)
# giro: 12 vistas (a cada 30°), repetidas pra manter as 24 posições
giro = {}
for s in ("verde", "rubi", "sol"):
    vs = sorted(glob.glob(f"{D}/img/giro/{s}/g*.webp"))
    meio = [webp(v, 380, 60) for v in vs[::2]]
    giro[s] = meio
quadros = sorted(glob.glob(f"{D}/img/q/q*.webp"))[::PASSO]
html = html.replace("/*QUADROS*/", "window.FRUTAS_IMG=" + json.dumps(fr) + ";\nwindow.GIRO=" + json.dumps(giro) +
                    ";\nwindow.QUADROS=[" + ",".join('"' + webp(f, LADO, Q) + '"' for f in quadros) + "];")
out = f"{D}/prensa-arquivo-unico.html"
open(out, "w", encoding="utf-8").write(html)
print(out, round(os.path.getsize(out) / 1e6, 2), "MB")
