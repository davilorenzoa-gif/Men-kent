#!/usr/bin/env python3
"""Converte os renders do Blender (scratchpad) nos arquivos do site.
Uso: python3 preparar.py <pasta_renders>"""
import sys, os, glob
from PIL import Image
R = sys.argv[1]; D = os.path.dirname(os.path.abspath(__file__))
os.makedirs(f"{D}/img/q", exist_ok=True); os.makedirs(f"{D}/img/frutas", exist_ok=True)
def recorta(im, m=.04):
    b = im.getchannel("A").point(lambda a: 255 if a > 8 else 0).getbbox()
    w, h = b[2]-b[0], b[3]-b[1]; p = int(max(w, h)*m)
    return im.crop((max(0,b[0]-p), max(0,b[1]-p), min(im.width,b[2]+p), min(im.height,b[3]+p)))
for f in sorted(glob.glob(f"{R}/seq/q*.png")):
    Image.open(f).save(f"{D}/img/q/{os.path.basename(f)[:-4]}.webp", "WEBP", quality=74, method=6, alpha_quality=80)
for s in ("verde", "rubi", "sol"):
    p = f"{R}/still_{s}.png"
    if os.path.exists(p):
        im = recorta(Image.open(p)); im.thumbnail((900, 900*2)); im.save(f"{D}/img/garrafa-{s}.webp", "WEBP", quality=80, method=6)
# as 2 camadas recebem o MESMO recorte (o da garrafa vazia), senão o suco desalinha
if os.path.exists(f"{R}/camada_vazia.png"):
    va = Image.open(f"{R}/camada_vazia.png")
    b = va.getchannel("A").point(lambda a: 255 if a > 8 else 0).getbbox(); m = 12
    caixa = (b[0]-m, b[1]-m, b[2]+m, b[3]+m)
    for c in ("vazia", "suco"):
        im = Image.open(f"{R}/camada_{c}.png").crop(caixa); im.thumbnail((700, 700)); im.save(f"{D}/img/camada-{c}.webp", "WEBP", quality=82, method=6)
NOMES = {"food_kiwi_01":"kiwi","food_lime_01":"limao","lemon":"siciliano","food_apple_01":"maca","food_pomegranate_01":"roma","food_ginger_01":"gengibre","food_pears_asian_01":"pera","food_lychee_01":"lichia"}
for k, v in NOMES.items():
    p = f"{R}/frutas/{k}.png"
    if os.path.exists(p):
        im = recorta(Image.open(p)); im.thumbnail((420, 420)); im.save(f"{D}/img/frutas/{v}.webp", "WEBP", quality=80, method=6)
print("ok")
