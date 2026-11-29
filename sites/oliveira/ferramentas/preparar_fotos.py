#!/usr/bin/env python3
"""Prepara as imagens da prévia da Oliveira (logo, fotos do catálogo, fotos ilustrativas e texturas do 3D).

Uso: python3 -I preparar_fotos.py <pasta_trabalho> <pasta_img_do_site>
  <pasta_trabalho> precisa ter:
    print.jpg            print do perfil do WhatsApp Business (1080x2340) que o Davi mandou
    up_out/*.jpg         logo e fotos do catálogo recortados do print e ampliados 4x com
                         gudev/ferramentas/nitidez_ia.py (Real-ESRGAN): logo_raw, t1..t4
    big/<id>.jpg         fotos do Unsplash em 2400 px (só images.unsplash.com abre aqui)
    isnet.onnx           modelo do rembg (github.com/danielgatis/rembg/releases/download/v0.0.0/isnet-general-use.onnx)

Quando chegarem as fotos da casa: trocar o arquivo em img/ com o MESMO nome e, no index.html,
tirar o selo "Foto ilustrativa" (campo `ilustrativa` no bloco DADOS).
"""
import os, sys
import numpy as np
import cv2
from PIL import Image, ImageFilter
from scipy import ndimage as ndi

T, OUT = sys.argv[1:3]
os.makedirs(OUT, exist_ok=True)

# nome no site -> (ID do Unsplash, largura, recorte (proporção L/A ou None))
ILUSTRATIVAS = {
    'padaria-trigo':  ('1509440159596-0249088772ff', 1800, None),     # pão rústico com trigo, fundo escuro
    'paes-baguete':   ('1597079910443-60c43fc4f729', 1100, 1.25),     # pães compridos no papel
    'cesta-paes':     ('1608198093002-ad4e005484ec', 1300, None),     # cesta de pães
    'pizza-queijo':   ('1541745537411-b8046dc6d66c', 900, 0.75),      # fatia puxando queijo
    'pizza-tabua':    ('1513104890138-7c749659a591', 1400, None),     # pizza na tábua escura
    'pizza-vapor':    ('1593504049359-74330189a345', 800, 0.72),      # pizza saindo quente
}
CATALOGO = {  # fotos reais do catálogo do WhatsApp da Oliveira (print), ampliadas 4x
    'cat-meio-a-meio': 't1', 'cat-cupcake': 't2', 'cat-calabresa': 't3', 'cat-morango': 't4',
}

import onnxruntime as ort
_sess = ort.InferenceSession(os.path.join(T, 'isnet.onnx'), providers=['CPUExecutionProvider'])
_nin = _sess.get_inputs()[0].name


def mascara(im):
    x = np.asarray(im.convert('RGB').resize((1024, 1024), Image.BICUBIC), np.float32) / 255.0
    x = (x - 0.5).transpose(2, 0, 1)[None]
    m = _sess.run(None, {_nin: x})[0][0, 0]
    m = (m - m.min()) / max(1e-6, m.max() - m.min())
    return np.asarray(Image.fromarray((m * 255).astype(np.uint8)).resize(im.size, Image.BICUBIC), np.float32) / 255.0


def maior_pedaco(b):
    lab, n = ndi.label(b)
    if n <= 1:
        return b
    tam = ndi.sum(b, lab, range(1, n + 1))
    return lab == (1 + int(np.argmax(tam)))


def webp(im, nome, q=80, **kw):
    p = os.path.join(OUT, nome + '.webp')
    im.save(p, 'WEBP', quality=q, method=6, **kw)
    print(f'{nome}.webp {im.size} {os.path.getsize(p) // 1024} KB')


def recorta_prop(im, prop):
    W, H = im.size
    if prop is None:
        return im
    if W / H > prop:
        w = int(H * prop); x0 = (W - w) // 2
        return im.crop((x0, 0, x0 + w, H))
    h = int(W / prop); y0 = (H - h) // 2
    return im.crop((0, y0, W, y0 + h))


def redim(im, larg):
    return im.resize((larg, round(larg * im.height / im.width)), Image.LANCZOS)


# ---------- logo ----------
logo = Image.open(os.path.join(T, 'up_out/logo_raw.jpg')).convert('RGB')
L = np.asarray(logo, np.float32)
cant = np.concatenate([L[:30, :30].reshape(-1, 3), L[:30, -30:].reshape(-1, 3), L[-30:, :30].reshape(-1, 3)])
fundo = np.median(cant, 0)
dist = np.sqrt(((L - fundo) ** 2).sum(-1))
alfa = np.clip((dist - 16) / 40, 0, 1)
conteudo = maior_pedaco(alfa > .5)
conteudo = ndi.binary_fill_holes(conteudo)
ys, xs = np.where(conteudo)
(cx, cy), r = cv2.minEnclosingCircle(np.stack([xs, ys], 1).astype(np.float32))
r *= 1.035
print('logo: centro', round(cx), round(cy), 'raio', round(r), 'fundo', fundo.round())
caixa = (int(cx - r), int(cy - r), int(cx + r), int(cy + r))
# logo recortado (cabeçalho, rodapé, ícones)
a_img = Image.fromarray((np.clip(alfa, 0, 1) * conteudo.astype(np.float32) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(.6))
lg = logo.copy(); lg.putalpha(a_img)
lg = lg.crop(caixa)
webp(lg.resize((512, 512), Image.LANCZOS), 'logo', q=88)
lg.resize((180, 180), Image.LANCZOS).save(os.path.join(OUT, '..', 'apple-touch-icon.png'))
lg.resize((32, 32), Image.LANCZOS).save(os.path.join(OUT, '..', 'favicon-32.png'))
# face do selo 3D: o mesmo logo sobre esmalte grafite (o azul-escuro do WhatsApp vira grafite quente)
grafite = np.array([27, 19, 15], np.float32)
face = L * alfa[..., None] + grafite * (1 - alfa[..., None])
face_img = Image.fromarray(face.clip(0, 255).astype(np.uint8)).crop(caixa).resize((1024, 1024), Image.LANCZOS)
webp(face_img, 'selo', q=90)

# ---------- pizza vista de cima (transição e topo) ----------
pz = Image.open(os.path.join(T, 'big/1595854341625-f33ee10dbf94.jpg')).convert('RGB')
m = mascara(pz)
b = maior_pedaco(ndi.binary_fill_holes(m > .4))
b = ndi.binary_opening(b, iterations=3)
b = ndi.binary_fill_holes(maior_pedaco(b))
ys, xs = np.where(b)
(pcx, pcy), pr = cv2.minEnclosingCircle(np.stack([xs, ys], 1).astype(np.float32))
print('pizza: centro', round(pcx), round(pcy), 'raio', round(pr), 'foto', pz.size)
ap = Image.fromarray((b * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.2))
lado = pr * 1.03
cx0 = (int(pcx - lado), int(pcy - lado), int(pcx + lado), int(pcy + lado))
pzr = pz.copy(); pzr.putalpha(ap)
pz_sq = pzr.crop(cx0).resize((1024, 1024), Image.LANCZOS)
webp(pz_sq, 'forno-pizza', q=82)
webp(pz_sq.resize((640, 640), Image.LANCZOS), 'topo-pizza', q=82)
# relevo: borda alta (massa), recheio mais baixo, tomate e manjericão um pouco acima
d = ndi.distance_transform_edt(b) / pr  # 0 na borda, ~1 no centro
borda = np.exp(-((d - .05) / .045) ** 2) * .9 + np.clip(d / .05, 0, 1) * .35
P = np.asarray(pz, np.float32) / 255.0
hsv = cv2.cvtColor((P * 255).astype(np.uint8), cv2.COLOR_RGB2HSV).astype(np.float32)
sat = hsv[..., 1] / 255; val = hsv[..., 2] / 255
recheio = (np.clip((sat - .35) / .4, 0, 1) * .22 + val * .1) * np.clip((d - .08) / .05, 0, 1)
h = (borda + recheio) * b
h = cv2.GaussianBlur(h.astype(np.float32), (0, 0), 3)
hm = Image.fromarray((np.clip(h / max(h.max(), 1e-6), 0, 1) * 255).astype(np.uint8)).crop(cx0).resize((512, 512), Image.LANCZOS)
webp(hm, 'forno-pizza-h', q=86)
# mesa sem a pizza (fica embaixo das fatias): tapa o buraco e escurece (sombra)
small = pz.resize((800, round(800 * pz.height / pz.width)), Image.LANCZOS)
sb = np.asarray(Image.fromarray((b * 255).astype(np.uint8)).resize(small.size, Image.BILINEAR)) > 40
sb = ndi.binary_dilation(sb, iterations=6)
tap = cv2.inpaint(cv2.cvtColor(np.asarray(small), cv2.COLOR_RGB2BGR), sb.astype(np.uint8) * 255, 12, cv2.INPAINT_TELEA)
tap = cv2.cvtColor(tap, cv2.COLOR_BGR2RGB)
mesa = np.asarray(pz.resize((1800, round(1800 * pz.height / pz.width)), Image.LANCZOS), np.float32)
tap_big = np.asarray(Image.fromarray(tap).resize((mesa.shape[1], mesa.shape[0]), Image.BICUBIC), np.float32)
bb = np.asarray(Image.fromarray((b * 255).astype(np.uint8)).resize((mesa.shape[1], mesa.shape[0]), Image.BILINEAR), np.float32) / 255
bb = cv2.GaussianBlur(ndi.binary_dilation(bb > .1, iterations=14).astype(np.float32), (0, 0), 10)
rng = np.random.default_rng(7)
grao = rng.normal(0, 5, mesa.shape[:2])[..., None]
mesa = mesa * (1 - bb[..., None]) + (tap_big * .55 + grao) * bb[..., None]
webp(Image.fromarray(mesa.clip(0, 255).astype(np.uint8)), 'forno-mesa', q=74)
k = 1800 / pz.width
print('mesa: centro da pizza em px', round(pcx * k), round(pcy * k), 'raio', round(lado * k), 'tamanho', mesa.shape[1], mesa.shape[0])

# ---------- pão recortado (topo, lado da manhã) ----------
pao = Image.open(os.path.join(T, 'big/1586444248902-2f64eddc13df.jpg')).convert('RGB')
m = mascara(pao)
b = ndi.binary_fill_holes(maior_pedaco(m > .35))
a = Image.fromarray((b * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.4))
ys, xs = np.where(b)
pr2 = pao.copy(); pr2.putalpha(a)
pr2 = pr2.crop((xs.min() - 8, ys.min() - 8, xs.max() + 8, ys.max() + 8))
webp(redim(pr2, 900), 'topo-pao', q=82)

# ---------- ilustrativas ----------
for nome, (uid, larg, prop) in ILUSTRATIVAS.items():
    im = Image.open(os.path.join(T, f'big/{uid}.jpg')).convert('RGB')
    webp(redim(recorta_prop(im, prop), larg), nome, q=74)

# ---------- catálogo real (quadrado, como no WhatsApp) ----------
for nome, t in CATALOGO.items():
    im = Image.open(os.path.join(T, f'up_out/{t}.jpg')).convert('RGB')
    s = min(im.size); x0 = (im.width - s) // 2; y0 = (im.height - s) // 2
    im = im.crop((x0 + 6, y0 + 6, x0 + s - 6, y0 + s - 6))  # tira o canto arredondado do print
    webp(im.resize((900, 900), Image.LANCZOS), nome, q=80)
