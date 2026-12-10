#!/usr/bin/env python3
"""Ingredientes soltos que flutuam em volta do lanche (cardápio, ideia do Capiá do Profitize).

Uso: python3 -I preparar_pecas.py <pasta_com_as_fotos> <isnet-general-use.onnx> <pasta_img_do_site>
Fotos (Wikimedia Commons, miniatura 1280px; crédito no rodapé do site):
  CookedBacon.jpg (Renee Comet, domínio público) · Baby-Port-Mushrooms.jpg (Evan-Amos, domínio público)
  Charleston_Hot_peppers_white_background.jpg (Scott Bauer, domínio público)
  Red_onion_cross_section_01.jpg (Amada44, CC BY-SA 3.0)
  + o tomate e o pão saem das fotos do Unsplash já usadas (1512152272829 e 1571091718767).
"""
import os, sys, numpy as np, onnxruntime as ort
from PIL import Image, ImageFilter
F, MOD, OUT = sys.argv[1:4]
sess = ort.InferenceSession(MOD, providers=['CPUExecutionProvider']); N = sess.get_inputs()[0].name
def masc(im):
    x = np.asarray(im.resize((1024, 1024), Image.BICUBIC), np.float32) / 255.; x = (x - .5).transpose(2, 0, 1)[None]
    m = sess.run(None, {N: x})[0][0, 0]; m = (m - m.min()) / (m.max() - m.min() + 1e-6)
    return Image.fromarray((m * 255).astype(np.uint8)).resize(im.size, Image.BICUBIC)
# nome: (arquivo, recorte em fração (x0,y0,x1,y1))
P = {
  'p-bacon':    ('CookedBacon.jpg', (0, 0, 1, 1)),
  'p-cogumelo': ('Baby-Port-Mushrooms.jpg', (.5, 0, 1, 1)),
  'p-pimenta':  ('Charleston_Hot_peppers_white_background.jpg', (0, 0, 1, 1)),
  'p-cebola':   ('Red_onion_cross_section_01.jpg', (0, .08, 1, .8)),
  'p-tomate':   ('1512152272829-e3139592d56f.jpg', (.22, .675, .475, 1)),
  'p-pao':      ('1571091718767-18b5b1457add.jpg', (.3, .1, .72, .42)),
}
for nome, (arq, (a, b, c, d)) in P.items():
    im = Image.open(os.path.join(F, arq)).convert('RGB'); W, H = im.size
    im = im.crop((int(a * W), int(b * H), int(c * W), int(d * H)))
    m = masc(im); o = im.copy(); o.putalpha(m.filter(ImageFilter.GaussianBlur(.7)))
    bb = m.point(lambda v: 255 if v > 110 else 0).getbbox()
    if bb: o = o.crop(bb)
    o.thumbnail((300, 300), Image.LANCZOS)
    o.save(os.path.join(OUT, nome + '.webp'), 'WEBP', quality=82, alpha_quality=85, method=6); print(nome, o.size)
