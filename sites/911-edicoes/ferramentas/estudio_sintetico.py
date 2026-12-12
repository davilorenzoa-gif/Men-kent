"""Estúdio de configurador desenhado em código (equiretangular), pro modo 'claro' do Estúdio 3D.
Ciclorama cinza-claro, teto escuro (dá a linha de contraste no capô e no teto), softbox grande em cima,
dois tubos de luz compridos nas laterais, rebatedor na frente e duas bandeiras pretas (recorte nas laterais).
Saída em JPG codificado L/(1+L), que o shader desfaz com L/(1-L).
Modo 'noite' (3.1): estúdio preto com tubos de luz brancos em V nas paredes e uma linha longa no teto,
como no vídeo do Google Flow do Davi (as linhas finas correndo na pintura são o que dá cara de foto).
Uso: python3 estudio_sintetico.py saida.jpg [claro|noite]"""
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

def tubo(az0, el0, az1, el1, esp, borda=.6):
    """faixa de luz fina entre dois pontos (az, el): distância ao segmento no plano az/el"""
    A = np.array([az0, el0]); Bv = np.array([az1, el1]) - A
    daz = ((az - az0 + 180) % 360) - 180; dl = el - el0
    t = np.clip((daz * Bv[0] + dl * Bv[1]) / (Bv @ Bv), 0, 1)
    d = np.hypot(daz - t * Bv[0], dl - t * Bv[1])
    return 1 - ss(esp / 2 - borda, esp / 2 + borda, d)

MODO = sys.argv[2] if len(sys.argv) > 2 else 'claro'
L = np.zeros((H, W), np.float32)
if MODO == 'noite':
    # paredes quase pretas, piso escuro com um brilho largo perto do horizonte
    L += np.where(el < 0, .06 + .08 * ss(-25, 0, el), .07 + .06 * (1 - ss(0, 30, el)))
    # V de tubos nas paredes (frente, trás e lados), como no vídeo
    for c in (0, 90, 180, -90):
        L += 9.0 * tubo(c - 34, 4, c - 12, 46, 1.6) + 9.0 * tubo(c + 34, 4, c + 12, 46, 1.6)
    # linha longa no teto (a faixa que corre do capô ao teto) e duas paralelas mais fracas
    L += 12.0 * tubo(0, 70, 180, 70, 2.2) + 12.0 * tubo(180, 70, 360, 70, 2.2)
    L += 5.0 * tubo(-60, 55, 60, 55, 1.4) + 5.0 * tubo(120, 55, 240, 55, 1.4)
    # caixa difusa bem fraca no alto (só pra não deixar o teto morto)
    L += .35 * caixa(0, 86, 360, 10, 4)
    rgb = np.stack([L * .99, L * .995, L * 1.0], -1)
    R = rgb / (1 + rgb)
    Image.fromarray((np.clip(R, 0, 1) * 255 + .5).astype(np.uint8)).resize((1024, 512), Image.LANCZOS).save(sys.argv[1], quality=93)
    print('ok noite', float(L.max()), float(L.mean())); sys.exit()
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
