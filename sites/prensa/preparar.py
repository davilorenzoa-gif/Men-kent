#!/usr/bin/env python3
"""Converte os renders do Blender (pasta de trabalho) nos arquivos do site (2.0).
Uso: python3 preparar.py <pasta_renders>
Espera: seq2/q001..q144.png, giro_<sabor>/g00..g23.png, v2_vazia/v2_mascara/v2_suco.png,
pos.json, still_<sabor>.png e frutas/<id>.png."""
import sys, os, glob, json, shutil
from PIL import Image
R = sys.argv[1]; D = os.path.dirname(os.path.abspath(__file__))
for p in ("img/q", "img/frutas", "img/giro"): os.makedirs(f"{D}/{p}", exist_ok=True)

def caixa_alfa(im, m=.04):
    b = im.getchannel("A").point(lambda a: 255 if a > 8 else 0).getbbox()
    w, h = b[2]-b[0], b[3]-b[1]; p = int(max(w, h)*m)
    return (max(0, b[0]-p), max(0, b[1]-p), min(im.width, b[2]+p), min(im.height, b[3]+p))
def uniao(cs): return (min(c[0] for c in cs), min(c[1] for c in cs), max(c[2] for c in cs), max(c[3] for c in cs))

# 1. sequência (144 quadros, 1000 px, alfa)
seq = sorted(glob.glob(f"{R}/seq2/q*.png"))
if seq and not os.environ.get("SEM_SEQ"):
    for f in glob.glob(f"{D}/img/q/*.webp"): os.remove(f)
    for f in seq:
        Image.open(f).save(f"{D}/img/q/{os.path.basename(f)[:-4]}.webp", "WEBP", quality=74, method=6, alpha_quality=80)
# posições das frutas na tela, quadro a quadro
if os.path.exists(f"{R}/pos.json"):
    open(f"{D}/img/posicoes.js", "w").write("window.POS3D=" + json.dumps(json.load(open(f"{R}/pos.json")), separators=(",", ":")) + ";\n")

# 2. giro 360° de cada sabor: mesmo recorte nas 24 vistas (senão a garrafa pula)
for s in ("verde", "rubi", "sol"):
    fs = sorted(glob.glob(f"{R}/giro_{s}/g*.png"))
    if not fs: continue
    ims = [Image.open(f) for f in fs]; cx = uniao([caixa_alfa(im) for im in ims])
    os.makedirs(f"{D}/img/giro/{s}", exist_ok=True)
    for f, im in zip(fs, ims):
        c = im.crop(cx); c.thumbnail((640, 640)); c.save(f"{D}/img/giro/{s}/{os.path.basename(f)[:-4]}.webp", "WEBP", quality=72, method=6, alpha_quality=75)
    shutil.copy(f"{D}/img/giro/{s}/g00.webp", f"{D}/img/garrafa-{s}.webp")

# 3. camadas do "Monte o seu": as 3 com o recorte da garrafa vazia
if os.path.exists(f"{R}/v2_vazia.png"):
    va = Image.open(f"{R}/v2_vazia.png"); b = va.getchannel("A").point(lambda a: 255 if a > 8 else 0).getbbox(); m = 12
    cx = (b[0]-m, b[1]-m, b[2]+m, b[3]+m)
    for c, q in (("vazia", 82), ("suco", 82), ("mascara", 90)):
        im = Image.open(f"{R}/v2_{c}.png").crop(cx); im.thumbnail((700, 700))
        if c == "mascara": im = im.convert("RGB")
        im.save(f"{D}/img/camada-{c}.webp", "WEBP", quality=q, method=6)

# 4. frutas recortadas
NOMES = {"food_kiwi_01": "kiwi", "food_lime_01": "limao", "lemon": "siciliano", "food_apple_01": "maca", "food_pomegranate_01": "roma", "food_ginger_01": "gengibre", "food_pears_asian_01": "pera", "food_lychee_01": "lichia"}
for k, v in NOMES.items():
    p = f"{R}/frutas/{k}.png"
    if os.path.exists(p):
        im = Image.open(p); im = im.crop(caixa_alfa(im)); im.thumbnail((420, 420)); im.save(f"{D}/img/frutas/{v}.webp", "WEBP", quality=80, method=6)
print("ok")
