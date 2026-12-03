#!/usr/bin/env python3
"""Coloca os sites dentro dos aparelhos (vídeos de iPhone e MacBook em fundo verde que o Davi mandou).

Passos (ver README):
  1. quadros do vídeo verde recortados em volta do aparelho e passados no Real-ESRGAN (gudev/ferramentas/nitidez_ia.py)
  2. este script: tira o verde (com despill), acha a tela escura em cada quadro, encaixa o site em perspectiva
     (4 cantos da tela), põe a ilha/entalhe de volta e um reflexo leve do vidro original → PNG/WebP com alfa.

Uso: python3 aparelhos.py <pasta_upscale> <tipo: celular|notebook> <site: pasta em assets/sites/> <i0> <i1> <saida> [f0 f1]
     i0..i1 = quadros do vídeo verde; f0..f1 = quadros do site (rolagem) espalhados nesse intervalo
"""
import sys, os, glob
import numpy as np, cv2

src, tipo, site, i0, i1, out = sys.argv[1:7]
i0, i1 = int(i0), int(i1)
sf = sorted(glob.glob(f'assets/sites/{site}/*.jpg'))
f0, f1 = (int(sys.argv[7]), int(sys.argv[8])) if len(sys.argv) > 8 else (0, len(sf) - 1)
os.makedirs(out, exist_ok=True)


def chave(img):
    b, g, r = [img[..., k].astype(np.float32) for k in range(3)]
    dom = g - np.maximum(r, b)                      # quanto o verde domina
    a = 1 - np.clip((dom - 18) / 40, 0, 1)          # alfa suave na borda
    g2 = np.minimum(g, np.maximum(r, b))             # despill: tira o verde refletido no alumínio
    # borda semitransparente: aparelho é prata/preto, então vira cinza neutro (sem franja rosa)
    e = (a < .995)[..., None]; cinza = ((r + b) / 2)[..., None]
    img = np.where(e, np.repeat(cinza, 3, 2), np.dstack([b, g2, r])).clip(0, 255).astype(np.uint8)
    return img, a


def cantos(mask):
    n, lab, st, _ = cv2.connectedComponentsWithStats(mask.astype(np.uint8), 8)
    if n < 2: return None, None
    k = 1 + np.argmax(st[1:, cv2.CC_STAT_AREA]); m = (lab == k)
    m = cv2.morphologyEx(m.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((25, 25), np.uint8)) > 0
    ys, xs = np.nonzero(m); p = np.stack([xs, ys], 1).astype(np.float32)
    s, d = p[:, 0] + p[:, 1], p[:, 0] - p[:, 1]
    tl, br, tr, bl = p[np.argmin(s)], p[np.argmax(s)], p[np.argmax(d)], p[np.argmin(d)]
    return np.array([tl, tr, br, bl], np.float32), m


for j, i in enumerate(range(i0, i1 + 1)):
    f = os.path.join(src, f'{i:04d}.jpg')
    img = cv2.imread(f); H, W = img.shape[:2]
    img, a = chave(img)
    lum = img.mean(2)
    dev = a > .5
    dark = dev & (lum < (60 if tipo == 'celular' else 70))
    if tipo == 'notebook':  # papel de parede tem riscos claros: fecha antes de medir
        dark = cv2.morphologyEx(dark.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((15, 15), np.uint8)) > 0
    q, scr = cantos(dark)
    rgba = np.dstack([img, (a * 255).astype(np.uint8)])
    if q is not None and scr.sum() > 0.08 * dev.sum():
        # quadro do site correspondente
        u = j / max(1, i1 - i0); k = int(round(f0 + (f1 - f0) * (u * u * (3 - 2 * u))))
        s = cv2.imread(sf[min(k, len(sf) - 1)]); sh, sw = s.shape[:2]
        if tipo == 'celular':  # ilha
            cv2.rectangle(s, (int(sw * .39), int(sh * .014)), (int(sw * .61), int(sh * .032)), (5, 5, 5), -1)
            cv2.circle(s, (int(sw * .39), int(sh * .023)), int(sh * .009), (5, 5, 5), -1); cv2.circle(s, (int(sw * .61), int(sh * .023)), int(sh * .009), (5, 5, 5), -1)
        else:  # entalhe da câmera
            cv2.rectangle(s, (int(sw * .44), 0), (int(sw * .56), int(sh * .03)), (5, 5, 5), -1)
        M = cv2.getPerspectiveTransform(np.float32([[0, 0], [sw, 0], [sw, sh], [0, sh]]), q)
        warp = cv2.warpPerspective(s, M, (W, H), flags=cv2.INTER_AREA if sw > W else cv2.INTER_CUBIC)
        # máscara = tela detectada, encolhida 2 px e suavizada (cantos arredondados de verdade)
        mk = cv2.erode(scr.astype(np.uint8) * 255, np.ones((5, 5), np.uint8))
        mk = cv2.GaussianBlur(mk, (5, 5), 0).astype(np.float32)[..., None] / 255
        # reflexo do vidro: o pouco de luz que havia na tela preta volta por cima (tela)
        refl = np.clip(lum - lum[scr].min(), 0, 255)[..., None] * (.55 if tipo == 'celular' else .25)
        comp = warp.astype(np.float32) * .97 + refl
        rgba[..., :3] = (rgba[..., :3] * (1 - mk) + comp * mk).clip(0, 255).astype(np.uint8)
    cv2.imwrite(os.path.join(out, f'{j:03d}.webp'), rgba, [cv2.IMWRITE_WEBP_QUALITY, 92])
print(out, i1 - i0 + 1)
