#!/usr/bin/env python3
"""Fotos da prévia do Drive Burguer (ILUSTRATIVAS do Unsplash, licença Unsplash).

Uso: python3 -I preparar_fotos.py <pasta_trabalho> <isnet-general-use.onnx> <pasta_img_do_site>
  - baixa cada foto em 2000 px de images.unsplash.com pelo ID
  - 'quadro' = enquadramento 4:3 (o quadro do filme), 'tela' = topo 16:9,
    'recorte' = lanche sem fundo (ISNet) pra bandeja
Quando chegarem as fotos da casa: trocar o arquivo em img/ com o MESMO nome e pôr
`ilustrativa: false` no item do CARDAPIO (index.html).
"""
import os, sys, urllib.request
import numpy as np
from PIL import Image, ImageFilter

T, MODELO, OUT = sys.argv[1:4]
os.makedirs(T, exist_ok=True)
FOTOS = {
    'tela-burger':  ('1584178639036-613ba57e5e39', 'tela', 1600),
    'q-classico':   ('1571091718767-18b5b1457add', 'quadro', 1100),
    'q-cheddar':    ('1550317138-10000687a72b',   'quadro', 1100),
    'q-smash':      ('1572448862527-d3c904757de6', 'quadro', 1100),
    'q-salada':     ('1586816001966-79b736744398', 'quadro', 1100),
    'q-especial':   ('1596662951482-0c4ba74a6df6', 'quadro', 1100),
    'q-cebola':     ('1549611016-3a70d82b5040',   'quadro', 1100),
    'q-batata':     ('1573080496219-bb080dd4f877', 'quadro', 1100),
    'r-classico':   ('1571091718767-18b5b1457add', 'recorte', 560),
    'r-cheddar':    ('1550317138-10000687a72b',   'recorte', 560),
    'r-smash':      ('1572448862527-d3c904757de6', 'recorte', 560),
    'r-salada':     ('1586816001966-79b736744398', 'recorte', 560),
    'r-especial':   ('1596662951482-0c4ba74a6df6', 'recorte', 560),
    'r-cebola':     ('1549611016-3a70d82b5040',   'recorte', 560),
    'r-batata':     ('1573080496219-bb080dd4f877', 'recorte', 560),
}
import onnxruntime as ort
sess = ort.InferenceSession(MODELO, providers=['CPUExecutionProvider'])
NOME = sess.get_inputs()[0].name

def mascara(im):
    x = np.asarray(im.resize((1024, 1024), Image.BICUBIC), np.float32) / 255.0
    x = (x - 0.5).transpose(2, 0, 1)[None]
    m = sess.run(None, {NOME: x})[0][0, 0]
    m = (m - m.min()) / (m.max() - m.min() + 1e-6)
    return Image.fromarray((m * 255).astype(np.uint8)).resize(im.size, Image.BICUBIC)

def baixa(i):
    p = os.path.join(T, i + '.jpg')
    if not os.path.exists(p):
        urllib.request.urlretrieve('https://images.unsplash.com/photo-%s?w=2000&q=85' % i, p)
    return Image.open(p).convert('RGB')

def corta(im, prop, cx=0.5, cy=0.5):
    w, h = im.size
    if w / h > prop:
        nw = round(h * prop); x = int(max(0, min(w - nw, cx * w - nw / 2))); return im.crop((x, 0, x + nw, h))
    nh = round(w / prop); y = int(max(0, min(h - nh, cy * h - nh / 2))); return im.crop((0, y, w, y + nh))

for nome, (i, modo, larg) in FOTOS.items():
    im = baixa(i)
    m = mascara(im)
    a = np.asarray(m) > 128
    ys, xs = np.nonzero(a)
    cx, cy = xs.mean() / im.width, ys.mean() / im.height
    if modo == 'recorte':
        x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), ys.max()
        pad = int(0.03 * max(x1 - x0, y1 - y0))
        box = (max(0, x0 - pad), max(0, y0 - pad), min(im.width, x1 + pad), min(im.height, y1 + pad))
        rgba = im.copy(); rgba.putalpha(m.filter(ImageFilter.GaussianBlur(0.8)))
        out = rgba.crop(box)
        out.thumbnail((larg, larg), Image.LANCZOS)
        out.save(os.path.join(OUT, nome + '.webp'), 'WEBP', quality=80, alpha_quality=85, method=6)
    else:
        out = corta(im, 16 / 9 if modo == 'tela' else 4 / 3, cx, cy)
        out = out.resize((larg, round(larg * out.height / out.width)), Image.LANCZOS)
        out.save(os.path.join(OUT, nome + '.webp'), 'WEBP', quality=78, method=6)
    print(nome, out.size)
