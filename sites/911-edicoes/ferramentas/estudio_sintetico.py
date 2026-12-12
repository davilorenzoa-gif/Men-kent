"""Estúdio de configurador desenhado em código (equiretangular), pro modo 'claro' do Estúdio 3D.
Ciclorama cinza-claro, teto escuro (dá a linha de contraste no capô e no teto), softbox grande em cima,
dois tubos de luz compridos nas laterais, rebatedor na frente e duas bandeiras pretas (recorte nas laterais).
Saída em JPG codificado L/(1+L), que o shader desfaz com L/(1-L).
Uso: python3 estudio_sintetico.py saida.jpg"""
import sys, numpy as np
from PIL import Image

W, H = 2048, 1024
u = (np.arange(W) + .5) / W
v = (np.arange(H) + .5) / H
U, Vv = np.meshgrid(u, v)
az = (U - .5) * 360.0            # azimute em graus (0 = frente da imagem)
el = 90.0 - Vv * 180.0           # elevação em graus

def ss(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)

def caixa(az0, el0, laz, lel, borda=2.5):
    d = np.abs(((az - az0 + 180) % 360) - 180)
    return (1 - ss(laz / 2 - borda, laz / 2 + borda, d)) * (1 - ss(lel / 2 - borda, lel / 2 + borda, np.abs(el - el0)))

L = np.zeros((H, W), np.float32)
# chão cinza, um pouco mais claro perto do horizonte
L += np.where(el < 0, .2 + .2 * ss(-30, 0, el), 0)
# parede do ciclorama: clara no horizonte, escurecendo pro teto
L += np.where(el >= 0, .95 * (1 - ss(4, 42, el)) + .07, 0)
# softbox grande em cima (faz o reflexo longo do capô ao teto)
L += 7.0 * caixa(0, 76, 360, 16, 3) + 5.0 * caixa(0, 62, 70, 10, 3) + 5.0 * caixa(180, 62, 70, 10, 3)
# tubos de luz compridos nas laterais (a linha que corre na porta)
L += 4.0 * caixa(90, 22, 120, 4, 1.2) + 4.0 * caixa(-90, 22, 120, 4, 1.2)
# rebatedor frontal e traseiro, mais fracos
L += 1.6 * caixa(0, 18, 40, 18, 4) + 1.2 * caixa(180, 18, 40, 18, 4)
# bandeiras pretas (recorte): escurecem faixas da parede pra desenhar o volume
L *= 1 - .8 * caixa(140, 18, 26, 34, 5) - .8 * caixa(-140, 18, 26, 34, 5) - .6 * caixa(40, 14, 18, 26, 5) - .6 * caixa(-40, 14, 18, 26, 5)

rgb = np.stack([L * .985, L * .99, L * 1.0], -1)   # luz levemente fria, como nas fotos de estúdio
R = rgb / (1 + rgb)
Image.fromarray((np.clip(R, 0, 1) * 255 + .5).astype(np.uint8)).resize((1024, 512), Image.LANCZOS).save(sys.argv[1], quality=93)
print('ok', float(L.max()), float(L.mean()))
