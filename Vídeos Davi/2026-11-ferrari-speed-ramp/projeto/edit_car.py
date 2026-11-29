# Edição automotiva (Ferrari) v2 — revisão profissional.
# Rampa de velocidade só nas trocas (entra rápido e assenta na velocidade normal, acelera no fim), sem congelar e sem ré;
# 2 entradas do carro recortado onde a escala combina; cor igualada entre takes; cortes na batida.
# Uso: python3 edit_car.py <pasta> frames <ini> <fim> | audio | tl
import sys, os, math, functools
import numpy as np, cv2

D = sys.argv[1]
W, H, FPS = 1080, 1920, 30
BEAT, PH = 0.5925, 0.135
DUR = 22.02

# planos do vídeo da Ferrari (quadros a 30 fps): início e fim úteis
SRC = {'A': (3, 55), 'B': (60, 106), 'C': (111, 149), 'D': (154, 204), 'E': (209, 253), 'F': (258, 304),
       'G': (309, 353), 'H': (358, 404), 'I': (409, 453), 'J': (458, 503), 'K': (508, 553), 'L': (558, 583)}
# narrativa: frente aberta -> farol -> frente 3/4 -> escudo -> lateral inteira -> porta/escudo -> motor ->
#            traseira -> placa -> traseira aberta -> letreiro FERRARI (fecho em câmera lenta)
ORDER = [('A', 3), ('E', 3), ('B', 3), ('C', 3), ('D', 4), ('F', 3), ('H', 3), ('G', 3), ('I', 3), ('K', 4), ('J', 0)]
# zoom por plano (keyframe com ease in-out): só nos abertos, sutil
ZOOM = {'A': (1.0, 1.08, .5, .42), 'D': (1.0, 1.03, .5, .55), 'K': (1.0, 1.10, .58, .66), 'J': (1.0, 1.025, .5, .5)}
# entrada do carro recortado (só onde a escala combina com o plano de baixo)
ENTRY = {'E': ('right', .40), 'I': ('bottom', .40)}
# exposição medida por take (L médio do Lab) -> alvo
LMEAN = {'A': 125, 'B': 108, 'C': 90, 'D': 168, 'E': 98, 'F': 132, 'G': 76, 'H': 131, 'I': 122, 'J': 127, 'K': 125, 'L': 125}
LTARGET = 118

def timeline():
    out, b = [], 0
    for i, (k, nb) in enumerate(ORDER):
        t0 = 0.0 if i == 0 else PH + b * BEAT
        b += nb
        t1 = DUR if nb == 0 else PH + b * BEAT
        out.append((k, t0, t1))
    return out
TL = timeline()

# ---------------- mapa de tempo: velocidade v(t) com rampas nas pontas, integral = trecho da fonte
RAMP_IN, RAMP_OUT, VPEAK = .26, .20, 3.2
@functools.lru_cache(None)
def speed_table(i):
    k, t0, t1 = TL[i]
    T = t1 - t0
    first, last = i == 0, i == len(TL) - 1
    n = 400
    ts = np.linspace(0, T, n + 1)
    shape = np.ones_like(ts)
    if not first:
        x = np.clip(ts / RAMP_IN, 0, 1); shape += (VPEAK - 1) * (1 - x) ** 2
    if not last:
        x = np.clip((ts - (T - RAMP_OUT)) / RAMP_OUT, 0, 1); shape += (VPEAK - 1) * x ** 2
    a, b = SRC[k]
    L = (b - a)
    integ = np.concatenate([[0], np.cumsum((shape[1:] + shape[:-1]) / 2 * np.diff(ts))]) * FPS
    base = min(1.0, L / integ[-1])         # nunca acelera o trecho normal acima de 1x
    pos = a + integ * base
    if last:
        pos = a + (b - a) * integ / integ[-1]
    elif pos[-1] < b:
        pos = pos + (b - pos[-1]) * .5     # centraliza o trecho usado dentro do take
    return ts, pos, base

def src_pos(i, t):
    ts, pos, _ = speed_table(i)
    return float(np.interp(t - TL[i][1], ts, pos))

@functools.lru_cache(maxsize=128)
def frame(n):
    im = cv2.imread(f'{D}/sf/{n:04d}.jpg')
    return cv2.resize(im, (W, H), interpolation=cv2.INTER_CUBIC).astype(np.float32)

def frame_at(q):
    n0 = int(math.floor(q)); f = q - n0
    if f < .02: return frame(n0)
    return frame(n0) * (1 - f) + frame(n0 + 1) * f

def ease_io(x): x = min(1, max(0, x)); return x * x * (3 - 2 * x)
def ease_out(x): x = min(1, max(0, x)); return 1 - (1 - x) ** 3

def clip_img(i, t):
    k, t0, t1 = TL[i]
    p0 = src_pos(i, t); p1 = src_pos(i, t + 1 / FPS)
    span = abs(p1 - p0)
    if span > 1.6:
        n = int(min(8, math.ceil(span)))
        img = sum(frame_at(p0 + (p1 - p0) * j / n) for j in range(n)) / n
    else:
        img = frame_at(p0)
    if k in ZOOM:
        z0, z1, zx, zy = ZOOM[k]
        z = z0 + (z1 - z0) * ease_io((t - t0) / (t1 - t0))
        M = cv2.getRotationMatrix2D((W * zx, H * zy), 0, z)
        img = cv2.warpAffine(img, M, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT_101)
    return img, k

@functools.lru_cache(None)
def cutout(k):
    c = cv2.imread(f'{D}/cut/{k}.png', cv2.IMREAD_UNCHANGED)
    a = c[:, :, 3]
    n, lab, st, _ = cv2.connectedComponentsWithStats((a > 40).astype(np.uint8))
    big = 1 + np.argmax(st[1:, 4])
    a = np.where(lab == big, a, 0).astype(np.uint8)
    a = cv2.GaussianBlur(a, (5, 5), 0)
    c = cv2.resize(c[:, :, :3], (W, H), interpolation=cv2.INTER_CUBIC).astype(np.float32)
    a = cv2.resize(a, (W, H), interpolation=cv2.INTER_LINEAR).astype(np.float32) / 255
    return c, a

def entry_overlay(img, k, k01):
    c, a = cutout(k)
    mode = ENTRY[k][0]
    acc_c = np.zeros_like(img); acc_a = np.zeros((H, W, 1), np.float32)
    subs = 3
    for s in range(subs):
        e = ease_out(k01 - s * .008)
        d = 1 - e
        dx, dy = {'right': (W * d, 0), 'left': (-W * d, 0), 'bottom': (0, H * .75 * d)}[mode]
        M = np.float32([[1, 0, dx], [0, 1, dy]])
        aa = cv2.warpAffine(a, M, (W, H))[..., None]
        acc_c += cv2.warpAffine(c, M, (W, H)) * aa
        acc_a += aa
    acc_a /= subs; acc_c /= subs
    sh = cv2.GaussianBlur(acc_a, (0, 0), 25)[..., None] * .28
    img = img * (1 - sh)
    return img * (1 - acc_a) + acc_c

@functools.lru_cache(None)
def lut_for(k):
    x = np.arange(256) / 255.0
    m = LMEAN[k] / 255.0; tgt = LTARGET / 255.0
    g = math.log(tgt) / math.log(m)
    g = 1 + (g - 1) * .55
    y = x ** g
    y = y + .035 * np.sin(2 * np.pi * (y - .5))
    knee = .86
    y = np.where(y > knee, knee + (1 - knee) * np.tanh((y - knee) / (1 - knee)), y)
    return np.clip(y * 255, 0, 255).astype(np.float32)

@functools.lru_cache(None)
def vignette():
    yy, xx = np.mgrid[0:H, 0:W]
    r = np.sqrt(((xx - W / 2) / (W / 2)) ** 2 + ((yy - H / 2) / (H / 2)) ** 2)
    return np.clip(1.02 - .07 * r ** 2, 0, 1).astype(np.float32)[..., None]

def grade(img, k):
    im = np.clip(img, 0, 255).astype(np.uint8)
    im = lut_for(k)[im]
    im = im * np.array([0.985, 1.0, 1.02], np.float32)
    im = im * vignette()
    bl = cv2.GaussianBlur(im, (0, 0), 1.0)
    im = im + (im - bl) * .30
    return np.clip(im, 0, 255).astype(np.uint8)

def render(t):
    i = next((j for j, (_, t0, t1) in enumerate(TL) if t0 <= t < t1), len(TL) - 1)
    img, k = clip_img(i, t)
    if i + 1 < len(TL):
        nk, nt0, _ = TL[i + 1]
        if nk in ENTRY:
            d = ENTRY[nk][1]
            if nt0 - d <= t < nt0:
                img = entry_overlay(img, nk, (t - (nt0 - d)) / d)
    out = grade(img, k)
    fade = .7
    if t > DUR - fade:
        out = (out * ease_io((DUR - t) / fade)).astype(np.uint8)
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
    f = int(.9 * sr); out[-f:] *= np.linspace(1, 0, f)[:, None] ** 1.5
    sf.write(f'{D}/musica.wav', out, sr)
    print(len(out) / sr)

if __name__ == '__main__':
    m = sys.argv[2]
    if m == 'audio': audio()
    elif m == 'tl':
        for i, (k, a, b) in enumerate(TL):
            ts, pos, base = speed_table(i)
            print(k, round(a, 3), round(b, 3), 'base %.2fx' % base, 'fonte %.0f-%.0f' % (pos[0], pos[-1]), SRC[k])
    elif m == 'frames':
        os.makedirs(f'{D}/out', exist_ok=True)
        for n in range(int(sys.argv[3]), int(sys.argv[4])):
            cv2.imwrite(f'{D}/out/{n:05d}.jpg', render(n / FPS), [cv2.IMWRITE_JPEG_QUALITY, 96])
