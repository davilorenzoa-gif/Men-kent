#!/usr/bin/env python3
"""Prepara as fotos da King Lanches (ilustrativas do Unsplash, licença Unsplash) e o logo.

Uso: python3 -I preparar_fotos.py <pasta_trabalho> <modelo_isnet.onnx> <print_do_whatsapp.jpg> <pasta_img_do_site>
  - baixa cada foto em 2400 px de images.unsplash.com pelo ID (só esse host abre aqui)
  - acha o lanche com o ISNet (rembg isnet-general-use, ONNX) pra enquadrar e recortar
  - grava WebP no tamanho em que aparece na tela
Quando chegarem as fotos da casa: trocar o arquivo em img/ com o MESMO nome e tirar o selo
"Foto ilustrativa" (campo `ilustrativa` no CARDAPIO do index.html).
"""
import os, sys, urllib.request
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

T, MODELO, PRINT, OUT = sys.argv[1:5]
os.makedirs(T, exist_ok=True)

# nome no site -> (ID do Unsplash, modo, tamanho)
FOTOS = {
    'hero-burger':       ('1586190848861-99aa4a171e90', 'recorte', 1100),
    'essencia-burger':   ('1553979459-d2229ba7433b',   'recorte', 1000),
    'sabor-macro':       ('1607013251379-e6eecfffe234', 'retrato', 1400),
    'brasa-grelha':      ('1508615263227-c5d58c1e5821', 'brasa',   1400),
    'p-frango-crispy':   ('1615297928064-24977384d0da', 'card',     820),
    'p-king-magnifico':  ('1607013251379-e6eecfffe234', 'card',     820),   # mesma foto do "sabor em primeiro plano"
    'p-king-carnivoro':  ('1568901346375-23c9450c58cd', 'card',     820),
    'p-king-picanha':    ('1572802419224-296b0aeee0d9', 'card',     820),
    'p-king-pepper':     ('1603064752734-4c48eff53d05', 'card',     820),
    'p-combo-fritas':    ('1630384060421-cb20d0e0649d', 'card',     820),
    'c-pao-frances':     ('1550507992-eb63ffee0847',   'faixa',   1000),
    'c-hot-dog':         ('1541214113241-21578d2d9b62', 'faixa',   1000),
    # editorial "A experiência King Lanches" (v2)
    'ed-alto':           ('1606131731446-5568d87113aa', 'alto',     1000),
    'ed-largo':          ('1561758033-d89a9ad46330',   'largo',    1300),
    # vitrine (v2): recortes sem fundo; 'cintura' corta o reflexo no chão
    'v-frango-crispy':   ('1615297928064-24977384d0da', 'vitrine',  640),
    'v-king-magnifico':  ('1607013251379-e6eecfffe234', 'vitrine',  640),
    'v-king-pepper':     ('1603064752734-4c48eff53d05', 'cintura',  640),
    'v-king-picanha':    ('1572802419224-296b0aeee0d9', 'vitrine',  640),
    'v-king-carnivoro':  ('1568901346375-23c9450c58cd', 'vitrine',  640),
}

import onnxruntime as ort
sess = ort.InferenceSession(MODELO, providers=['CPUExecutionProvider'])
NOME_IN = sess.get_inputs()[0].name

def mascara(im):
    x = np.asarray(im.resize((1024, 1024), Image.BICUBIC), np.float32) / 255.0
    x = (x - 0.5).transpose(2, 0, 1)[None]
    m = sess.run(None, {NOME_IN: x})[0][0, 0]
    m = (m - m.min()) / max(1e-6, m.max() - m.min())
    return Image.fromarray((m * 255).astype(np.uint8)).resize(im.size, Image.BICUBIC)

def caixa(mask, limiar=128):
    a = np.asarray(mask) > limiar
    ys, xs = np.where(a)
    return xs.min(), ys.min(), xs.max(), ys.max()

def recorta_proporcao(im, cx, cy, w, h):
    W, H = im.size
    w = min(w, W); h = min(h, H)
    x0 = int(min(max(cx - w / 2, 0), W - w)); y0 = int(min(max(cy - h / 2, 0), H - h))
    return im.crop((x0, y0, x0 + int(w), y0 + int(h)))

def baixa(i):
    p = os.path.join(T, i + '.jpg')
    if not os.path.exists(p):
        urllib.request.urlretrieve(f'https://images.unsplash.com/photo-{i}?w=2400&q=85&fm=jpg', p)
    return Image.open(p).convert('RGB')

for nome, (uid, modo, larg) in FOTOS.items():
    im = baixa(uid)
    if modo == 'recorte':
        m = mascara(im)
        x0, y0, x1, y1 = caixa(m, 40)
        pad = int((x1 - x0) * 0.03)
        box = (max(0, x0 - pad), max(0, y0 - pad), min(im.width, x1 + pad), min(im.height, y1 + pad))
        rgba = im.copy(); rgba.putalpha(m.filter(ImageFilter.GaussianBlur(0.6)))
        rgba = rgba.crop(box)
        rgba = rgba.resize((larg, round(larg * rgba.height / rgba.width)), Image.LANCZOS)
        rgba.save(os.path.join(OUT, nome + '.webp'), 'WEBP', quality=82, method=6, alpha_quality=90)
    elif modo == 'card':
        m = mascara(im); x0, y0, x1, y1 = caixa(m)
        cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
        w = (x1 - x0) / 0.74; h = w * 3 / 4
        if h < (y1 - y0) / 0.86: h = (y1 - y0) / 0.86; w = h * 4 / 3
        c = recorta_proporcao(im, cx, cy, w, h).resize((larg, round(larg * 3 / 4)), Image.LANCZOS)
        c.save(os.path.join(OUT, nome + '.webp'), 'WEBP', quality=74, method=6)
    elif modo == 'faixa':
        m = mascara(im); x0, y0, x1, y1 = caixa(m)
        cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
        w = (x1 - x0) / 0.8; h = w * 9 / 16
        c = recorta_proporcao(im, cx, cy, w, h).resize((larg, round(larg * 9 / 16)), Image.LANCZOS)
        c.save(os.path.join(OUT, nome + '.webp'), 'WEBP', quality=72, method=6)
    elif modo == 'retrato':
        m = mascara(im); x0, y0, x1, y1 = caixa(m)
        cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
        w = (x1 - x0) / 0.82; h = w * 4 / 3
        c = recorta_proporcao(im, cx, cy + h * 0.06, w, h).resize((larg, round(larg * 4 / 3)), Image.LANCZOS)
        c.save(os.path.join(OUT, nome + '.webp'), 'WEBP', quality=76, method=6)
    elif modo in ('vitrine', 'cintura'):
        m = np.asarray(mascara(im)).astype(np.float32) / 255
        m = np.clip((m - 0.3) / 0.4, 0, 1)          # borda firme (sem fantasma de fundo)
        if modo == 'cintura':                        # corta no ponto mais estreito entre o lanche e o reflexo
            lin = (m > 0.5).sum(1); ys = np.where(lin > 0)[0]; a0, a1 = ys[0], ys[-1]
            a = int(a0 + (a1 - a0) * 0.45); b = int(a0 + (a1 - a0) * 0.85)
            m[a + int(np.argmin(lin[a:b])):] = 0
        mi = Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.8))
        rgba = im.copy(); rgba.putalpha(mi)
        rgba = rgba.crop(Image.fromarray(((np.asarray(mi) > 30) * 255).astype(np.uint8)).getbbox())
        rgba = rgba.resize((larg, round(larg * rgba.height / rgba.width)), Image.LANCZOS)
        rgba.save(os.path.join(OUT, nome + '.webp'), 'WEBP', quality=78, method=6, alpha_quality=85)
    elif modo == 'alto':
        c = im.crop((0, int(im.height * 0.06), im.width, int(im.height * 0.06) + int(im.width * 5 / 4)))
        c.resize((larg, round(larg * 5 / 4)), Image.LANCZOS).save(os.path.join(OUT, nome + '.webp'), 'WEBP', quality=72, method=6)
    elif modo == 'largo':
        h = int(im.width * 10 / 16); y0 = max(0, (im.height - h) // 2)
        c = im.crop((0, y0, im.width, y0 + h))
        c.resize((larg, round(larg * 10 / 16)), Image.LANCZOS).save(os.path.join(OUT, nome + '.webp'), 'WEBP', quality=70, method=6)
    elif modo == 'brasa':
        # só a grelha com as chamas (metade de baixo), escurecida pra ficar atrás de texto
        c = im.crop((0, int(im.height * 0.36), im.width, int(im.height * 0.36) + int(im.width * 9 / 16)))
        c = c.resize((larg, round(larg * 9 / 16)), Image.LANCZOS)
        c.save(os.path.join(OUT, nome + '.webp'), 'WEBP', quality=62, method=6)
    print(nome, 'ok')

# ---------- logo: recortado do print do perfil do WhatsApp ----------
pr = Image.open(PRINT).convert('RGB')
s = pr.width / 923  # o print foi lido numa tela de 923 px
lg = pr.crop(tuple(round(v * s) for v in (312, 292, 610, 590)))
a = np.asarray(lg).astype(np.float32); h, w = a.shape[:2]
yy, xx = np.mgrid[0:h, 0:w]; r = np.hypot(xx - (w - 1) / 2, yy - (h - 1) / 2)
a[r > 160] = 255
mn = a.min(axis=2)
mk = Image.fromarray(((mn > 185) * 255).astype(np.uint8)).copy()  # Pillow 13: sem .copy() o floodfill não grava
ImageDraw.floodfill(mk, (2, 2), 128)
reg = np.asarray(mk) == 128
band = (np.asarray(Image.fromarray((reg * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(5))) > 0) & ~reg
al = np.ones((h, w), np.float32); al[reg] = 0
al[band] = np.clip((255 - mn) / 215, 0, 1)[band]
A = al[..., None]
cor = np.where(A > 0.02, np.clip((a - (1 - A) * 255) / np.maximum(A, 1e-3), 0, 255), 0)
logo = Image.fromarray(np.dstack([cor, al * 255]).astype(np.uint8), 'RGBA')
logo = logo.crop(logo.getbbox())
logo.thumbnail((256, 256), Image.LANCZOS)
logo.save(os.path.join(OUT, 'logo.webp'), 'WEBP', quality=88, alpha_quality=95, method=6)
print('logo', logo.size)
