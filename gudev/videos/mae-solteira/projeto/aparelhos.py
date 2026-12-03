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
    """Cantos de verdade do retângulo escuro (tela + borda preta): ajusta uma reta em cada lado
    (só o miolo de cada lado, longe dos cantos arredondados) e cruza as retas."""
    n, lab, st, _ = cv2.connectedComponentsWithStats(mask.astype(np.uint8), 8)
    if n < 2: return None, None
    k = 1 + np.argmax(st[1:, cv2.CC_STAT_AREA]); m = (lab == k)
    m = cv2.morphologyEx(m.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((25, 25), np.uint8))
    cs, _ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    c = max(cs, key=cv2.contourArea)[:, 0, :].astype(np.float32)
    s, d = c[:, 0] + c[:, 1], c[:, 0] - c[:, 1]
    q0 = np.array([c[np.argmin(s)], c[np.argmax(d)], c[np.argmax(s)], c[np.argmin(d)]])  # tl tr br bl (aproximado)
    linhas = []
    for e in range(4):
        a, b = q0[e], q0[(e + 1) % 4]; ab = b - a; L = np.linalg.norm(ab) + 1e-6; nrm = np.array([-ab[1], ab[0]]) / L
        t = ((c - a) @ ab) / L ** 2; dist = np.abs((c - a) @ nrm)
        sel = c[(t > .2) & (t < .8) & (dist < 0.06 * L + 6)]
        if len(sel) < 8: return None, None
        vx, vy, x0, y0 = cv2.fitLine(sel, cv2.DIST_HUBER, 0, .01, .01).ravel()
        linhas.append((np.array([x0, y0]), np.array([vx, vy])))
    q = []
    for e in range(4):  # canto = cruzamento do lado anterior com o atual
        (p1, v1), (p2, v2) = linhas[(e - 1) % 4], linhas[e]
        A = np.array([v1, -v2]).T
        try: tt = np.linalg.solve(A, p2 - p1)
        except np.linalg.LinAlgError: return None, None
        q.append(p1 + v1 * tt[0])
    return np.array(q, np.float32), m > 0


def dentro(q, u0, u1, v0, v1):
    """Ponto (u,v) do retângulo q (tl tr br bl) em perspectiva → retângulo interno (tira a borda preta)."""
    M = cv2.getPerspectiveTransform(np.float32([[0, 0], [1, 0], [1, 1], [0, 1]]), q)
    pts = np.float32([[[u0, v0]], [[u1, v0]], [[u1, v1]], [[u0, v1]]])
    return cv2.perspectiveTransform(pts, M)[:, 0, :]


def arredonda(img, r):
    """Site com cantos arredondados (alfa), como a tela do aparelho."""
    h, w = img.shape[:2]; a = np.zeros((h * 2, w * 2), np.uint8); R = int(r * 2)
    cv2.rectangle(a, (R, 0), (w * 2 - R, h * 2), 255, -1); cv2.rectangle(a, (0, R), (w * 2, h * 2 - R), 255, -1)
    for cx, cy in [(R, R), (w * 2 - R, R), (R, h * 2 - R), (w * 2 - R, h * 2 - R)]: cv2.circle(a, (cx, cy), R, 255, -1, cv2.LINE_AA)
    a = cv2.resize(a, (w, h), interpolation=cv2.INTER_AREA)
    return np.dstack([img, a])


# borda preta e raio do canto da tela, em fração da largura/altura do retângulo escuro
BORDA = {'celular': (.045, .022, .022), 'notebook': (.018, .035, .018)}   # (lado, topo, fundo)
RAIO = {'celular': .125, 'notebook': .025}                                 # raio / largura do site


for j, i in enumerate(range(i0, i1 + 1)):
    f = os.path.join(src, f'{i:04d}.jpg')
    img = cv2.imread(f); H, W = img.shape[:2]
    img, a = chave(img)
    lum = img.mean(2)
    dev = a > .5
    dark = dev & (lum < (60 if tipo == 'celular' else 70))
    if tipo == 'notebook':  # papel de parede tem riscos claros: fecha antes de medir
        dark = cv2.morphologyEx(dark.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((15, 15), np.uint8)) > 0
        # o teclado também é escuro: corta tudo que encosta no alumínio claro, pra tela e teclado não virarem uma peça só
        claro = cv2.dilate((dev & (lum > 105)).astype(np.uint8), np.ones((7, 7), np.uint8)) > 0
        dark &= ~claro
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
        bl_, bt_, bb_ = BORDA[tipo]
        qi = dentro(q, bl_, 1 - bl_, bt_, 1 - bb_)
        s4 = arredonda(s, RAIO[tipo] * sw)
        M = cv2.getPerspectiveTransform(np.float32([[0, 0], [sw, 0], [sw, sh], [0, sh]]), qi)
        warp = cv2.warpPerspective(s4, M, (W, H), flags=cv2.INTER_AREA, borderValue=(0, 0, 0, 0))
        mk = warp[..., 3:4].astype(np.float32) / 255
        mk *= (cv2.GaussianBlur(scr.astype(np.uint8) * 255, (3, 3), 0).astype(np.float32)[..., None] / 255)  # nunca passa da tela escura
        # reflexo do vidro: o pouco de luz que havia na tela preta volta por cima (tela)
        refl = np.clip(lum - np.percentile(lum[scr], 5), 0, 255)[..., None] * (.45 if tipo == 'celular' else .2)
        comp = warp[..., :3].astype(np.float32) * .97 + refl
        rgba[..., :3] = (rgba[..., :3] * (1 - mk) + comp * mk).clip(0, 255).astype(np.uint8)
    cv2.imwrite(os.path.join(out, f'{j:03d}.webp'), rgba, [cv2.IMWRITE_WEBP_QUALITY, 92])
print(out, i1 - i0 + 1)
