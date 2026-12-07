# Gera texturas de nuvem (RGBA) por ruído fractal, pra abertura do filme.
import numpy as np, cv2, sys
out = sys.argv[1]
rng = np.random.default_rng(7)
def fbm(n, oct=7, base=4, persist=0.55, seed=0):
    r = np.random.default_rng(seed); acc = np.zeros((n, n), np.float32); amp = 1; tot = 0
    for o in range(oct):
        s = base * 2 ** o
        g = r.random((s + 1, s + 1)).astype(np.float32)
        acc += amp * cv2.resize(g, (n, n), interpolation=cv2.INTER_CUBIC); tot += amp; amp *= persist
    return acc / tot
def nuvem(n, seed, cobertura, suave, warp=60):
    d = fbm(n, seed=seed)
    wx = (fbm(n, 5, 3, 0.5, seed + 11) - .5) * warp; wy = (fbm(n, 5, 3, 0.5, seed + 23) - .5) * warp
    X, Y = np.meshgrid(np.arange(n, dtype=np.float32), np.arange(n, dtype=np.float32))
    d = cv2.remap(d, X + wx, Y + wy, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
    # bordas somem (não aparece o limite da textura)
    r = np.sqrt(((X - n / 2) / (n / 2)) ** 2 + ((Y - n / 2) / (n / 2)) ** 2)
    d = d * np.clip(1.25 - r * 0.9, 0, 1)
    d = (d - d.min()) / (d.max() - d.min())
    a = np.clip((d - cobertura) / suave, 0, 1); a = a * a * (3 - 2 * a)
    # luz vindo de cima à esquerda: compara com a densidade deslocada
    sh = cv2.GaussianBlur(a, (0, 0), 9)
    luz = np.clip(0.93 + 1.3 * (sh - np.roll(np.roll(sh, 14, 0), 10, 1)), 0.74, 1.04)
    fundo = cv2.GaussianBlur(a, (0, 0), 30)
    cor = np.clip(luz * (0.93 + 0.07 * fundo), 0, 1)
    rgb = np.stack([cor * 1.0, cor * 0.995, cor * 0.985], -1)
    rgba = np.dstack([rgb, a]) * 255
    return cv2.cvtColor(rgba.astype(np.uint8), cv2.COLOR_RGBA2BGRA)
for i, (cob, su) in enumerate([(0.40, 0.25), (0.47, 0.22), (0.30, 0.35)]):
    cv2.imwrite(f"{out}/nuvem{i}.png", nuvem(1600, 100 + i * 7, cob, su))
# névoa (dentro da nuvem): pouco contraste, quase toda branca
n = 1200; d = fbm(n, 6, 3, 0.6, 999); d = (d - d.min()) / (d.max() - d.min())
v = (0.82 + 0.18 * d)[..., None] * np.array([0.97, 0.98, 1.0])
cv2.imwrite(f"{out}/nevoa.png", (v[..., ::-1] * 255).astype(np.uint8))
print("ok")
