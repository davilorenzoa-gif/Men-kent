#!/usr/bin/env python3
"""Prepara a mesa de fotos: as fotos impressas (quadros do próprio filme, já com a cor final) e os quadros
da foto do avião que ganha vida. Uso: python3 mesa_prep.py   (grava em <BASE>/mesa/assets/)"""
import os, sys, json
import cv2
import numpy as np

sys.argv = sys.argv[:1]
import filme as F

OUT = f'{F.BASE}/mesa/assets'
os.makedirs(f'{OUT}/vivo', exist_ok=True)
B = F.B


def idx(**kw):
    for i, t in enumerate(F.T):
        if all(t.get(k) == v for k, v in kw.items()):
            return i
    raise KeyError(kw)


def recorte(img, formato, cy=0.5):
    """Imagem 1080x1920 -> recorte 2:3 (impressão 10x15) ou quadrado (instantânea)."""
    h, w = img.shape[:2]
    alt = int(round(w * 1.5)) if formato == '2:3' else w
    y0 = int(round(np.clip(cy * h - alt / 2, 0, h - alt)))
    return img[y0:y0 + alt]


def salvar(nome, img, larg):
    h, w = img.shape[:2]
    img = cv2.resize(img, (larg, int(round(h * larg / w))), interpolation=cv2.INTER_AREA if larg < w else cv2.INTER_CUBIC)
    cv2.imwrite(f'{OUT}/{nome}.jpg', cv2.cvtColor((np.clip(img, 0, 1) * 255 + 0.5).astype(np.uint8), cv2.COLOR_RGB2BGR),
                [cv2.IMWRITE_JPEG_QUALITY, 93])


# (nome, tomada, tempo do filme, formato, centro vertical do recorte)
FOTOS = [
    ('palco', F.I_PALCO, B(F.M + 120) - 1e-3, '2:3', 0.5),          # o estouro dos fogos que congelou
    ('porta_aviao', idx(foto='F089_aviao'), B(26), '2:3', 0.52),
    ('portal', idx(foto='F071_portal'), B(44), '2:3', 0.56),
    ('castelo', idx(foto='P10_castelo'), B(64.8), '2:3', 0.5),
    ('sorriso', idx(foto='P02_aquario_sorriso'), B(123.3), 'q', 0.42),
    ('madagascar', idx(foto='P05_madagascar'), B(127.5), '2:3', 0.5),
    ('montanha', idx(foto='P12_montanha_russa'), B(137.6), 'q', 0.5),
    ('mae', idx(clip='WA0076'), B(82), '2:3', 0.5),
    ('tirolesa_familia', idx(foto='F067_arvorismo'), B(107), '2:3', 0.52),
    ('tirolesa', idx(clip='WA0081'), B(111.5), 'q', 0.45),
    ('tunel', idx(foto='P03_tunel_oceanico'), B(116), '2:3', 0.5),
    ('cavalo', idx(foto='F068_cavalo'), B(140), '2:3', 0.48),
    ('cavaleiros', idx(foto='F070_cavaleiros'), B(144), '2:3', 0.50),
    ('coroa', idx(clip='WA0082'), B(148), 'q', 0.42),
]
info = {}
for nome, i, f, formato, cy in FOTOS:
    img = F.render_tomada(i, f)
    r = recorte(img, formato, cy)
    larg = 1280 if nome == 'palco' else 720
    salvar(nome, r, larg)
    info[nome] = formato
    print('foto', nome, flush=True)

# a foto do avião ganha vida: o mesmo plano final, sem o zoom (recorte 2:3 inteiro), quadro a quadro
tf = F.T[F.I_FINAL]
cam_orig = tf['cam']
tf['cam'] = lambda u, d: (1.0, 0.5, 0.5)
n0, n1 = int(round(B(F.M + 124) * F.FPS)) - 2, int(round(B(F.M + 134) * F.FPS)) + 2
for n in range(n0, n1 + 1):
    f = n / F.FPS
    if f < B(F.M + 128):       # parada até começar a se mexer
        f = B(F.M + 128)
    img = F.render_tomada(F.I_FINAL, f)
    salvar(f'vivo/{n:05d}', recorte(img, '2:3', 0.5), 1280)
tf['cam'] = cam_orig
info['_vivo'] = [n0, n1]
json.dump(info, open(f'{OUT}/fotos.json', 'w'), indent=1)
print('ok', n1 - n0 + 1, 'quadros vivos')
