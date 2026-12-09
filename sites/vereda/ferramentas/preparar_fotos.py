#!/usr/bin/env python3
"""Prepara as fotos da VEREDA (recorte sem fundo, pintura preta da RAM, tamanhos do site).

Uso: python3 sites/vereda/ferramentas/preparar_fotos.py <modelo.onnx> <pasta-originais>
- <modelo.onnx>: ISNet do @imgly/background-removal-node (ver gudev/ferramentas/recortar_fundo.py --montar)
- <pasta-originais>: miniaturas de 1280 px do Wikimedia com o nome do arquivo do Commons (lista em CREDITOS, no index.html)
As fotos de esportivo vêm de sites/apex/public/img (já têm licença e crédito lá).
Sai em sites/vereda/img/: c-*.webp (carro recortado, fundo transparente) e f-*.webp (foto inteira).
"""
import sys, os
import numpy as np
from PIL import Image, ImageFilter, ImageDraw
import onnxruntime as ort

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SAI = os.path.join(RAIZ, 'img')
APEX = os.path.join(RAIZ, '..', 'apex', 'public', 'img')
modelo, orig = sys.argv[1], sys.argv[2]
ses = ort.InferenceSession(modelo)

# id -> (arquivo de origem, largura final, opções)
RECORTES = {
    'ram2500': ('27_Ram_2500_Black_Express.jpg', 1100, {'preto': True, 'apagar': [(463, 44, 530, 76), (588, 74, 645, 112)]}),
    'ram3500': ('26_Ram_3500_Limited_Night_Edition.jpg', 1100, {}),
    'compass': ('22_Jeep_Compass_Limited.jpg', 860, {'borrar': [(22, 362, 84, 432)], 'depois': [[(650, 0), (680, 0), (680, 70), (650, 70)]]}),  # poste atrás do teto
    'toro': ('2024_Fiat_Toro_2.0_Volcano_4x4.jpg', 860, {}),
    'strada': ('Fiat_Strada_Mk6_Volcano_in_Uruguay_-_front.jpg', 860, {'borrar': [(160, 388, 260, 468)], 'transparente': [[(0, 370), (128, 370), (128, 440), (0, 440)]]}),
    'hilux': ('Toyota_Hilux_4x2_G_2024_(1).jpg', 860, {'borrar': [(12, 360, 104, 434)]}),
    'ccross': ('2020_Toyota_Corolla_Cross_-_Front.jpg', 860, {'borrar': [(18, 332, 138, 398)], 'transparente': [[(605, 392), (1134, 392), (1134, 514), (605, 514)], [(0, 0), (425, 0), (425, 32), (292, 142), (0, 142)]]}),
    'hb20': ('Hyundai_HB20_Platinum_2025.jpg', 860, {}),
    'tcross': ('Volkswagen_T-Cross_170_TSi_Trendline_2022.jpg', 860, {'borrar': [(955, 55, 1090, 160)]}),
    'corolla': ('2023_Toyota_Corolla_Altis_1.8_Sport.jpg', 860, {'borrar': [(850, 45, 935, 165)]}),
    '911': ('APEX:car-turbo-s-960.webp', 860, {}),
    'm4': ('APEX:car-m4-960.webp', 860, {}),
    'rs6': ('APEX:car-rs6-960.webp', 860, {}),
}
FOTOS = {  # foto inteira (jornada e stories)
    'f-911': ('APEX:car-turbo-s-960.webp', 820),
    'f-m4': ('APEX:car-m4-960.webp', 820),
    'f-rs6': ('APEX:car-rs6-960.webp', 820),
    'f-amg': ('APEX:car-amg-gt-960.webp', 820),
    'f-interior': ('APEX:frame-1-960.webp', 820),
    'f-compass': ('22_Jeep_Compass_Limited.jpg', 820),
}

def abrir(nome):
    p = os.path.join(APEX, nome[5:]) if nome.startswith('APEX:') else os.path.join(orig, nome.rsplit('.', 1)[0][:80] + '.jpg')
    return Image.open(p).convert('RGB') if os.path.exists(p) else None

def sm(e0, e1, x):
    t = np.clip((x - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t)

def recortar(im):
    w, h = im.size
    x = np.asarray(im.resize((1024, 1024), Image.BILINEAR), np.float32) / 255. - .5
    m = ses.run(['output'], {'input': x.transpose(2, 0, 1)[None]})[0][0, 0]
    m = (m - m.min()) / (m.max() - m.min() + 1e-6)
    a = Image.fromarray((m * 255).astype(np.uint8)).resize((w, h), Image.BILINEAR)
    a = a.point(lambda v: 0 if v < 40 else min(255, int((v - 40) * 255 / 175)))
    im = im.copy(); im.putalpha(a)
    return im.crop(a.getbbox())

def pintar_preto(im):
    """Pintura branca -> preto brilhante de estúdio (luz de cima, vincos e brilho forte viram reflexo frio)."""
    a = np.asarray(im).astype(np.float32) / 255
    rgb, al = a[..., :3], a[..., 3:]
    H = al.shape[0]
    mx, mn = rgb.max(-1), rgb.min(-1); s = (mx - mn) / (mx + 1e-5)
    lum = np.asarray(Image.fromarray((rgb @ np.array([.299, .587, .114]) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.6))).astype(np.float32) / 255
    azul = sm(0, .08, rgb[..., 2] - rgb[..., 0]); lim = .16 + .22 * azul
    tinta = sm(.34, .52, lum) * (1 - sm(lim, lim + .1, s))
    tinta = np.asarray(Image.fromarray((tinta * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.2))).astype(np.float32) / 255
    gx = np.zeros_like(lum); gy = np.zeros_like(lum)
    gx[:, 1:-1] = lum[:, 2:] - lum[:, :-2]; gy[1:-1] = lum[2:] - lum[:-2]
    ed = np.sqrt(gx * gx + gy * gy)
    ed = np.asarray(Image.fromarray(np.clip(ed * 900, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.4))).astype(np.float32) / 255
    y = np.linspace(0, 1, H, dtype=np.float32)[:, None]
    topo = np.clip(1 - y / .45, 0, 1) ** 2
    spec = np.clip((lum - .80) / .2, 0, 1) ** 6
    lumS = np.asarray(Image.fromarray((lum * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(3))).astype(np.float32) / 255
    p = .022 + .03 * topo + .16 * lumS ** 7 + .13 * ed ** 1.4 + .10 * spec
    p = p[..., None] * np.array([.84, .92, 1.1], np.float32)
    o = (rgb @ np.array([.299, .587, .114], np.float32))[..., None] ** 1.8 * .5 * np.array([.9, .95, 1.06], np.float32)
    out = tinta[..., None] * p + (1 - tinta[..., None]) * o
    return Image.fromarray(np.clip(np.concatenate([out, al], -1) * 255, 0, 255).astype(np.uint8), 'RGBA')

def apagar(im, caixas):
    """Escurece adesivos de concessionária no para-brisa (coordenadas no recorte, antes de reduzir)."""
    im = im.copy(); d = ImageDraw.Draw(im)
    viz = im.filter(ImageFilter.GaussianBlur(10))
    for c in caixas:
        reg = viz.crop(c).point(lambda v: v * .45)
        m = Image.new('L', reg.size, 0); ImageDraw.Draw(m).rounded_rectangle((0, 0, reg.size[0] - 1, reg.size[1] - 1), 6, 255)
        m = m.filter(ImageFilter.GaussianBlur(3))
        base = im.crop(c); base.paste(reg, (0, 0), m)
        base.putalpha(im.crop(c).split()[3]); im.paste(base, c[:2])
    return im

def borrar(im, caixas):
    """Placa e adesivo de loja ilegíveis (desfoque forte só dentro da caixa)."""
    im = im.copy()
    for c in caixas:
        reg = im.crop(c); al = reg.split()[3]
        reg = reg.convert('RGB').filter(ImageFilter.GaussianBlur(9)).filter(ImageFilter.GaussianBlur(9)); reg.putalpha(al)
        im.paste(reg, c[:2])
    return im

def transparente(im, poligonos):
    """Tira do recorte o que não é carro (faixa do chão, outro carro atrás)."""
    im = im.copy(); a = im.split()[3]; d = ImageDraw.Draw(a)
    for pol in poligonos: d.polygon(pol, fill=0)
    im.putalpha(a); return im.crop(a.getbbox())

os.makedirs(SAI, exist_ok=True)
for cid, (fonte, larg, op) in RECORTES.items():
    im = abrir(fonte)
    if im is None:
        print('falta', cid, fonte); continue
    r = recortar(im)
    if op.get('borrar'): r = borrar(r, op['borrar'])
    if op.get('apagar'): r = apagar(r, op['apagar'])
    if op.get('transparente'): r = transparente(r, op['transparente'])
    if op.get('preto'): r = pintar_preto(r)
    if r.width > larg: r = r.resize((larg, round(r.height * larg / r.width)), Image.LANCZOS)
    # 'depois': polígonos já na medida final (largura larg), pra sobra que só aparece depois de reduzir
    if op.get('depois'): r = transparente(r, op['depois'])
    r.save(os.path.join(SAI, f'c-{cid}.webp'), 'WEBP', quality=72, method=6, alpha_quality=80)
    print('c', cid, r.size, os.path.getsize(os.path.join(SAI, f'c-{cid}.webp')) // 1024, 'KB')
for fid, (fonte, larg) in FOTOS.items():
    im = abrir(fonte)
    if im is None:
        print('falta', fid, fonte); continue
    if im.width > larg: im = im.resize((larg, round(im.height * larg / im.width)), Image.LANCZOS)
    im.save(os.path.join(SAI, f'{fid}.webp'), 'WEBP', quality=62, method=6)
    print('f', fid, im.size, os.path.getsize(os.path.join(SAI, f'{fid}.webp')) // 1024, 'KB')
