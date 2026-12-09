#!/usr/bin/env python3
"""Prepara as fotos da Aureon a partir das fotos licenciadas do APEX (Wikimedia, créditos no rodapé).
Uso: python3 sites/aureon/ferramentas/preparar_fotos.py <medium.onnx>   (ISNet, ver gudev/ferramentas/recortar_fundo.py)
Depois: python3 sites/aureon/ferramentas/tirar_texto_para_choque.py img/gt3rs.webp img/gt3rs.webp /tmp/conferir.png
        (apaga o nome da concessionária real escrito no para-choque) e reduz o gt3rs pra 1600 px (q78).
"""
import sys, pathlib, numpy as np
from PIL import Image, ImageFilter
R = pathlib.Path(__file__).resolve().parents[1]
APEX = R.parent / 'apex/public/img'
def salva(im, nome, larg, q=78):
    im = im.copy(); im.thumbnail((larg, 10000), Image.LANCZOS)
    im.save(R / nome, 'WEBP', quality=q, method=6); print(nome, im.size, (R / nome).stat().st_size // 1024, 'KB')

# 1) GT3 RS recortado (fica na frente do nome em cromo)
import onnxruntime as ort
s = ort.InferenceSession(sys.argv[1])
im = Image.open(APEX / 'hero-2560.webp').convert('RGB'); w, h = im.size
x = np.asarray(im.resize((1024, 1024), Image.BILINEAR), np.float32) / 255. - .5
m = s.run(['output'], {'input': x.transpose(2, 0, 1)[None]})[0][0, 0]
m = (m - m.min()) / (m.max() - m.min() + 1e-6)
a = Image.fromarray((np.clip((m - .08) / .84, 0, 1) * 255).astype(np.uint8)).resize((w, h), Image.BICUBIC)
im.putalpha(a)
bb = a.point(lambda v: 255 if v > 60 else 0).getbbox(); im = im.crop(bb)
# farol esquerdo (centro, em fração do recorte) pra abertura em íris
farol = ((1040 - bb[0]) / im.width, (710 - bb[1]) / im.height)
print('farol (fração do recorte):', [round(v, 4) for v in farol], 'proporção', round(im.width / im.height, 4))
salva(im, 'img/gt3rs.webp', 1800, 80)

# 2) Coleção
for a_, b_ in [('turbo-s', '911'), ('amg-gt', 'amg-gt'), ('m4', 'm4'), ('296', '296'), ('rs6', 'rs6')]:
    salva(Image.open(APEX / f'car-{a_}-1440.webp').convert('RGB'), f'img/carros/{b_}.webp', 1100, 74)

# 3) Engenharia (freios, interior, acabamento, carroceria)
for a_, b_ in [('frame-1', 'interior'), ('frame-5', 'acabamento'), ('frame-4', 'carroceria')]:
    salva(Image.open(APEX / f'{a_}-1440.webp').convert('RGB'), f'img/eng/{b_}.webp', 1100, 72)
salva(Image.open(APEX / 'frame-3-1440.webp').convert('RGB'), 'img/eng/freios.webp', 960, 68)  # quadrada e pesada: menor

# 4) og:image 1200x630 (carro no estúdio escuro)
og = Image.new('RGB', (1200, 630), (8, 8, 9)); c = Image.open(R / 'img/gt3rs.webp'); c.thumbnail((980, 560))
og.paste(c, ((1200 - c.width) // 2 + 60, 630 - c.height - 20), c); og.save(R / 'img/og.jpg', quality=82)
