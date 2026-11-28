# Edição automotiva (Ferrari) no estilo do tutorial: rampa de velocidade 6x -> 0,1x e volta de ré acelerando,
# carro do próximo plano recortado entrando por cima com desaceleração, cortes na batida da música.
# Uso: python3 edit_car.py <pasta> frames <ini> <fim> | audio | preview t1 t2 ...
import sys, os, math, functools
import numpy as np, cv2

D = sys.argv[1]
W, H, FPS = 1080, 1920, 30
BEAT, PH = 0.5925, 0.135
DUR = 22.06

# planos do vídeo da Ferrari (quadros a 30 fps, 1-based): início e fim úteis
SRC = {'A': (3, 55), 'B': (60, 106), 'C': (111, 149), 'D': (154, 204), 'E': (209, 253), 'F': (258, 304),
       'G': (309, 353), 'H': (358, 404), 'I': (409, 453), 'J': (458, 503), 'K': (508, 553), 'L': (558, 583)}
ORDER = [('A', 3), ('E', 3), ('B', 3), ('C', 3), ('D', 4), ('F', 3), ('H', 3), ('G', 3), ('I', 3), ('K', 3), ('L', 3), ('J', 0)]
# entrada do carro recortado: plano -> (direção, duração)
ENTRY = {'E': ('right', .42), 'B': ('bottom', .42), 'D': ('grow', .5), 'G': ('left', .42), 'I': ('bottom', .42), 'L': ('grow', .5)}

def timeline():
    out, b = [], 0
    for i, (k, nb) in enumerate(ORDER):
        t0 = 0.0 if i == 0 else PH + b * BEAT
        b += nb
        t1 = DUR if nb == 0 else PH + b * BEAT
        out.append((k, t0, t1))
    return out
TL = timeline()

@functools.lru_cache(maxsize=96)
def frame(n):
    im = cv2.imread(f'{D}/sf/{n:04d}.jpg')
    return cv2.resize(im, (W, H), interpolation=cv2.INTER_LANCZOS4).astype(np.float32)

@functools.lru_cache(None)
def cutout(k):
    c = cv2.imread(f'{D}/cut/{k}.png', cv2.IMREAD_UNCHANGED)
    a = c[:, :, 3]
    n, lab, st, _ = cv2.connectedComponentsWithStats((a > 40).astype(np.uint8))
    big = 1 + np.argmax(st[1:, 4])
    a = np.where(lab == big, a, 0).astype(np.uint8)
    hsv = cv2.cvtColor(c[:, :, :3], cv2.COLOR_BGR2HSV)
    red = (((hsv[..., 0] < 10) | (hsv[..., 0] > 170)) & (hsv[..., 1] > 120) & (hsv[..., 2] > 70) & (a > 40))
    ys, xs = np.where(red)
    if len(ys) > 500:
        y0, y1 = np.percentile(ys, [.5, 99.5]); x0, x1 = np.percentile(xs, [.5, 99.5])
        pad = 0.06 * c.shape[0]
        box = np.zeros_like(a); box[int(max(0, y0 - pad)):int(y1 + pad * 1.5), int(max(0, x0 - pad * .3)):int(x1 + pad * .3)] = 255
        a = np.minimum(a, cv2.GaussianBlur(box, (31, 31), 0))
    a = cv2.GaussianBlur(a, (3, 3), 0)
    c = cv2.resize(c[:, :, :3], (W, H), interpolation=cv2.INTER_LANCZOS4).astype(np.float32)
    a = cv2.resize(a, (W, H), interpolation=cv2.INTER_LINEAR).astype(np.float32)[..., None] / 255
    return c, a

def smap(u, last=False):
    """posição na fonte (0..1) para o tempo do plano u (0..1): entra rápido, segura, volta de ré acelerando."""
    if last:
        return 0.9 * (1 - (1 - u) ** 3) + 0.1 * u
    if u < .55:
        x = u / .55
        return 0.78 * (0.85 * (1 - (1 - x) ** 3) + 0.15 * x)
    x = (u - .55) / .45
    return 0.78 - 0.5 * (0.85 * x ** 3 + 0.15 * x)

def src_pos(k, t0, t1, t, last):
    a, b = SRC[k]
    u = min(1, max(0, (t - t0) / (t1 - t0)))
    return a + (b - a) * smap(u, last)

def clip_img(i, t):
    k, t0, t1 = TL[i]
    last = i == len(TL) - 1
    p0 = src_pos(k, t0, t1, t, last)
    p1 = src_pos(k, t0, t1, t + 1 / FPS, last)
    lo, hi = sorted((p0, p1))
    n = int(min(8, max(1, round(hi - lo))))
    acc = None
    for j in range(n):
        q = lo + (hi - lo) * (j / n if n > 1 else 0)
        f = frame(int(round(q)))
        acc = f if acc is None else acc + f
    img = acc / n
    # zoom suave (keyframe): 1.0 -> 1.06 no plano
    u = (t - t0) / (t1 - t0)
    z = 1.0 + 0.06 * u
    M = cv2.getRotationMatrix2D((W / 2, H / 2), 0, z)
    return cv2.warpAffine(img, M, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT_101)

def ease_out(x): return 1 - (1 - x) ** 3

def entry_overlay(img, k, k01):
    c, a = cutout(k)
    mode, _ = ENTRY[k]
    acc_c = np.zeros_like(img); acc_a = np.zeros((H, W, 1), np.float32)
    subs = 4
    for s in range(subs):
        e = ease_out(min(1, max(0, k01 - s * 0.025)))
        if mode == 'grow':
            z = 0.25 + 0.75 * e
            M = cv2.getRotationMatrix2D((W / 2, H * .55), 0, z)
        else:
            d = 1 - e
            dx, dy = {'right': (W * 1.05 * d, 0), 'left': (-W * 1.05 * d, 0), 'bottom': (0, H * .8 * d)}[mode]
            M = np.float32([[1, 0, dx], [0, 1, dy]])
        cc = cv2.warpAffine(c, M, (W, H), flags=cv2.INTER_LINEAR)
        aa = cv2.warpAffine(a, M, (W, H), flags=cv2.INTER_LINEAR)[..., None]
        acc_c += cc * aa; acc_a += aa
    acc_a /= subs; acc_c /= subs
    # sombra leve embaixo do carro
    sh = cv2.GaussianBlur(acc_a, (0, 0), 18)[..., None] * .35
    img = img * (1 - sh)
    return img * (1 - acc_a) + acc_c

@functools.lru_cache(None)
def vignette():
    yy, xx = np.mgrid[0:H, 0:W]
    r = np.sqrt(((xx - W / 2) / (W / 2)) ** 2 + ((yy - H / 2) / (H / 2)) ** 2)
    return np.clip(1.04 - .13 * r ** 2, 0, 1).astype(np.float32)[..., None]

LUT = None
def grade(img):
    global LUT
    if LUT is None:
        x = np.arange(256) / 255.0
        y = x + 0.04 * np.sin(2 * np.pi * (x - .5))  # curva em S suave
        y = np.clip((y - .5) * 1.06 + .5, 0, 1)
        LUT = (y * 255).astype(np.float32)
    im = np.clip(img, 0, 255)
    im = LUT[im.astype(np.uint8)]
    hsv = cv2.cvtColor(im.astype(np.uint8), cv2.COLOR_BGR2HSV).astype(np.float32)
    hsv[..., 1] = np.clip(hsv[..., 1] * 1.06, 0, 255)
    im = cv2.cvtColor(hsv.astype(np.uint8), cv2.COLOR_HSV2BGR).astype(np.float32)
    im = im * vignette()
    bl = cv2.GaussianBlur(im, (0, 0), 1.2)
    im = im + (im - bl) * .45
    return np.clip(im, 0, 255).astype(np.uint8)

def render(t):
    i = next(j for j, (_, t0, t1) in enumerate(TL) if t0 <= t < t1) if t < DUR else len(TL) - 1
    img = clip_img(i, t)
    # carro do próximo plano entrando
    if i + 1 < len(TL):
        nk, nt0, _ = TL[i + 1]
        if nk in ENTRY:
            d = ENTRY[nk][1]
            if nt0 - d <= t < nt0:
                img = entry_overlay(img, nk, (t - (nt0 - d)) / d)
    out = grade(img)
    # escurece no fim
    if t > DUR - .45:
        out = (out * max(0, (DUR - t) / .45)).astype(np.uint8)
    return out

def audio():
    import soundfile as sf
    a, sr = sf.read(f'{D}/sp1.wav')
    def seg(x, y): return a[int(x * sr):int(y * sr)].copy()
    parts = [seg(0, 7.837)] + [seg(3.097, 7.837) for _ in range(3)]
    xf = int(.012 * sr)
    out = parts[0]
    for p in parts[1:]:
        r = np.linspace(0, 1, xf)[:, None]
        out[-xf:] = out[-xf:] * (1 - r) + p[:xf] * r
        out = np.concatenate([out, p[xf:]])
    out = out[:int(DUR * sr)]
    f = int(.6 * sr); out[-f:] *= np.linspace(1, 0, f)[:, None]
    sf.write(f'{D}/musica.wav', out, sr)
    print(len(out) / sr)

if __name__ == '__main__':
    m = sys.argv[2]
    if m == 'audio': audio()
    elif m == 'frames':
        os.makedirs(f'{D}/out', exist_ok=True)
        for n in range(int(sys.argv[3]), int(sys.argv[4])):
            cv2.imwrite(f'{D}/out/{n:05d}.jpg', render(n / FPS), [cv2.IMWRITE_JPEG_QUALITY, 96])
    elif m == 'preview':
        os.makedirs(f'{D}/prev', exist_ok=True)
        for s in sys.argv[3:]:
            cv2.imwrite(f'{D}/prev/{float(s):06.2f}.jpg', cv2.resize(render(float(s)), (270, 480)))
    print([(k, round(a, 3), round(b, 3)) for k, a, b in TL]) if m == 'tl' else None
