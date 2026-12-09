#!/usr/bin/env python3
"""Apaga "Porsche Zentrum Aargau" (nome de uma concessionária real) escrito no lábio do para-choque do GT3 RS
recortado: acha o texto escuro numa faixa que segue a curva do lábio e preenche com o cinza em volta.
Coordenadas valem para o recorte de 1800 px saído do preparar_fotos.py.
Uso: python3 tirar_texto_para_choque.py entrada.webp saida.webp conferir.png
"""
import sys, numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as nd
src = sys.argv[1]
im = Image.open(src).convert('RGBA'); a = np.asarray(im).astype(np.float32)
x0, y0, x1, y1 = 1090, 808, 1610, 905
reg = a[y0:y1, x0:x1, :3]; L = reg.mean(2)
bg = nd.median_filter(L, size=(9, 31))
yy, xx = np.mgrid[y0:y1, x0:x1]
m = (L < bg - 10)
# só a faixa cinza do lábio (texto) — evita a grade de colmeia acima
yy, xx = np.mgrid[y0:y1, x0:x1]
# linha da faixa: de (1110,893) a (1580,848) aprox, texto a ~±22px dela
yl = np.interp(xx, [1100,1300,1455,1580], [889,869,851,829])
faixa = np.abs(yy - yl) < 17
m &= faixa
# poeira clara presa na grade
m |= (np.hypot(xx-1414, yy-831) < 10) & (L > bg + 25)
m = nd.binary_dilation(m, iterations=3)
out = reg.copy()
w = (~m).astype(np.float32)
for c in range(3):
    ch = reg[..., c] * w
    num = nd.gaussian_filter(ch, 5); den = nd.gaussian_filter(w, 5)
    fill = num / np.maximum(den, 1e-3)
    out[..., c] = np.where(m, fill, reg[..., c])
# grão pra não ficar liso
rng = np.random.default_rng(1); out += (rng.normal(0, 1.6, out.shape[:2])[..., None]) * m[..., None]
a[y0:y1, x0:x1, :3] = np.clip(out, 0, 255)
# poeira clara perto da grade (1435,830)
Image.fromarray(a.astype(np.uint8), 'RGBA').save(sys.argv[2], 'WEBP', quality=80, method=6)
Image.fromarray(a.astype(np.uint8), 'RGBA').crop((1080, 820, 1620, 920)).resize((1080, 200)).save(sys.argv[3])
print(m.sum())
