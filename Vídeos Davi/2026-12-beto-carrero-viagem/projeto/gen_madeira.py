#!/usr/bin/env python3
"""Textura de mesa de nogueira (tábuas, veios, poros e verniz acetinado), gerada do zero: cor, rugosidade e normal.
Uso: python3 gen_madeira.py <pasta_saida>   (a mesa cobre 120 x 120 cm)"""
import sys, os
import cv2
import numpy as np

N = 4096
out = sys.argv[1]
os.makedirs(out, exist_ok=True)
rng = np.random.default_rng(21)


def ruido(sy, sx, oit=5, ganho=0.5):
    acc = np.zeros((N, N), np.float32); amp = 1.0; tot = 0.0
    for o in range(oit):
        r = rng.random((sy * 2 ** o + 1, sx * 2 ** o + 1)).astype(np.float32)
        acc += cv2.resize(r, (N, N), interpolation=cv2.INTER_CUBIC) * amp
        tot += amp; amp *= ganho
    acc /= tot
    return (acc - acc.mean()) / (acc.std() + 1e-6)


yy, xx = np.mgrid[0:N, 0:N].astype(np.float32)
cm = N / 120.0
# tábuas de ~19 cm ao longo de x (o veio corre em x, quase reto, com curvas longas)
larg = 19.0 * cm
tabua = np.floor(yy / larg)
fase_t = (tabua * 7.31) % 1.0
curva_longa = ruido(1, 3, 3, 0.5) * 1.6 * cm          # o veio entorta devagar ao longo da tábua
curva_fina = ruido(4, 24, 2, 0.5) * 0.18 * cm
espaco = 0.55 * cm * (1 + 0.35 * ruido(2, 2, 2, 0.5))   # anéis com espaçamento irregular
fase = (yy + curva_longa + curva_fina + tabua * 3.7 * cm) / espaco + 0.6 * ruido(3, 8, 2, 0.5)
v = fase - np.floor(fase)
tardio = np.clip((v - 0.70) / 0.30, 0, 1) ** 2         # lenho tardio: linha escura fina de cada anel
fibra = ruido(300, 6, 3, 0.6)                           # fibras finíssimas ao longo do veio
poros = cv2.GaussianBlur((rng.random((N, N)) > 0.988).astype(np.float32), (0, 0), 0.8)
poros = cv2.resize(cv2.resize(poros, (N, N // 8)), (N, N))
mancha = ruido(2, 4, 4, 0.55)

t = 0.55 - 0.30 * tardio + 0.06 * fibra + 0.10 * mancha + (fase_t - 0.5) * 0.22
t = np.clip(t, 0, 1)
escuro = np.array([0.030, 0.016, 0.009], np.float32)
claro = np.array([0.150, 0.080, 0.042], np.float32)
cor = escuro + (claro - escuro) * t[..., None]
cor *= (1 - 0.30 * poros[..., None])
# frestas entre as tábuas
fr = np.abs((yy % larg) - larg / 2) / (larg / 2)
fresta = np.clip((fr - 0.994) / 0.006, 0, 1)
cor *= (1 - 0.7 * fresta[..., None])

rug = np.clip(0.58 + 0.06 * fibra + 0.10 * poros + 0.25 * fresta + 0.04 * mancha + 0.05 * tardio, 0.45, 0.9)

alt = -0.25 * tardio + 0.08 * fibra - 0.6 * poros - 2.0 * fresta
gx = cv2.Sobel(alt, cv2.CV_32F, 1, 0, ksize=3); gy = cv2.Sobel(alt, cv2.CV_32F, 0, 1, ksize=3)
k = 0.35
nrm = np.dstack([-gx * k, -gy * k, np.ones_like(gx)])
nrm /= np.linalg.norm(nrm, axis=2, keepdims=True)

srgb = np.where(cor <= 0.0031308, cor * 12.92, 1.055 * np.power(np.maximum(cor, 0), 1 / 2.4) - 0.055)
cv2.imwrite(f'{out}/madeira_cor.jpg', cv2.cvtColor((np.clip(srgb, 0, 1) * 255).astype(np.uint8), cv2.COLOR_RGB2BGR),
            [cv2.IMWRITE_JPEG_QUALITY, 90])
cv2.imwrite(f'{out}/madeira_rug.jpg', (rug * 255).astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 90])
cv2.imwrite(f'{out}/madeira_nrm.png', cv2.cvtColor(((nrm * 0.5 + 0.5) * 255).astype(np.uint8), cv2.COLOR_RGB2BGR))
# papel: grão bem fino para a borda branca das fotos
p = 0.5 + 0.5 * np.clip(ruido(64, 64, 3, 0.6)[:1024, :1024] * 0.25, -1, 1)
cv2.imwrite(f'{out}/papel.jpg', (p * 255).astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 92])
print('ok', out)
