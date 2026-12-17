#!/usr/bin/env python3
"""KATSEYE "Gabriela" · velocity (receita do tutorial "Smooth Velocity" do CapCut, feita em código).
Uso: velocity.py <raiz> prep | render t0 t1 saida
Receita: corte na batida; curva de velocidade com 0,15x em cima de cada batida e rápido entre elas
(média 1x por batida); câmera lenta interpolada; keyframe na batida (100%) e no meio entre batidas
(zoom 130%, empurrão e rotação), com suavização quadrática.
Um acelerão a cada 2 batidas; sem interpolador (quadros reais misturados); flash/prisma/brilho/tremida no corte.
"""
import sys, os, subprocess, math, numpy as np, cv2
R = sys.argv[1]; MODO = sys.argv[2]
sys.path.insert(0, os.path.join(R, 'scripts'))
_argv = sys.argv; sys.argv = [_argv[0], R, 'lib']
NS = {'__name__': 'cine'}; exec(open(os.path.join(R, 'scripts/cine.py')).read(), NS)
sys.argv = _argv
cor, halacao, aberracao, grao, VIN = NS['cor'], NS['halacao'], NS['aberracao'], NS['grao'], NS['VIN']

W, H, FPS = 1080, 1920, 30
P = 60 / 146; B = lambda k: 0.228 + k * P   # fase medida neste arquivo de som (onsets)
RATE = 1.112                    # a performance está 1,112x mais lenta
FB = 60                         # quadros reais da performance (sem interpolador: nada de fantasma)
CW = 608                        # recorte 9:16 do 1080p
FIM_V = 647 / FPS               # depois disso entra o final em neon da v2
LO = 0.38                       # lento na batida de acento
HI = LO + (1 - LO) / 0.375       # pico no meio (forma sen^4, média 1x)
PER = 2                         # um acelerão a cada 2 batidas (o Davi achou 1 por batida demais)
PRETO = (2.40, 2.55)            # o silêncio antes do drop

# (batida inicial, seg. na performance, centro x, período em batidas, zoom, rotação, transição de entrada)
SEG = [
    (-0.5, 12.0, .50, 2, .16, 0, 'abre'),
    (3, 65.0, .35, 1, .22, 6, 'prisma'),
    (7, 38.0, .55, 1, .30, 8, 'flash'),     # drop "Gabriela"
    (11, 23.0, .50, 1, .30, 0, 'tremida'),
    (15, 190.0, .50, 1, .26, 8, 'brilho'),
    (19, 83.5, .58, 1, .30, 8, 'prisma'),
    (23, 30.0, .45, 1, .30, 0, 'flash'),
    (27, 40.0, .45, 1, .30, 8, 'tremida'),
    (31, 192.0, .48, 1, .30, 8, 'brilho'),
    (35, 94.0, .55, 1, .30, 0, 'prisma'),
    (39, 200.0, .45, 1, .30, 8, 'flash'),
    (43, 89.0, .55, 1, .30, 8, 'tremida'),
    (47, 208.4, .55, 1, .24, 6, 'brilho'),
]
if os.path.exists(os.path.join(R, 'seg_velocity.py')):
    exec(open(os.path.join(R, 'seg_velocity.py')).read())


def limites(i):
    a = 0.0 if i == 0 else B(SEG[i][0]); b = B(SEG[i + 1][0]) if i + 1 < len(SEG) else FIM_V
    return a, b


def fase(t, per):
    return ((t - B(1)) / (P * PER)) % 1.0


def vel(t, per):
    return LO + (HI - LO) * math.sin(math.pi * fase(t, per)) ** 4


def curva(i):
    """tempo na performance (s) para cada instante do segmento, numa grade fina"""
    a, b = limites(i); per = SEG[i][3]
    dt = 1 / (FPS * 16)
    ts = np.arange(a, b + 2 / FPS + dt, dt)
    v = np.array([vel(t, per) for t in ts])
    s = SEG[i][1] + RATE * np.concatenate([[0], np.cumsum((v[1:] + v[:-1]) / 2 * dt)])
    return ts, s


def s_de(i, t, cache={}):
    if i not in cache: cache[i] = curva(i)
    ts, s = cache[i]
    return float(np.interp(t, ts, s))


def pasta(i):
    return os.path.join(R, 'vel', 'q%02d' % i)


# ---------------- prep: limpa o texto, recorta e interpola a 240 q/s ----------------
def prep(sel=None):
    import limpa
    for i, (b0, s0, cx, per, Z, ROT, tr) in enumerate(SEG):
        if sel is not None and i not in sel: continue
        a, b = limites(i)
        span = s_de(i, b + 1 / FPS) - s0 + 0.12
        d = pasta(i); os.makedirs(d, exist_ok=True)
        if os.path.exists(os.path.join(d, 'ok')): continue
        for f in os.listdir(d): os.remove(os.path.join(d, f))
        qs = limpa.trecho(s0 - 0.05, span + 0.05, fps=60)
        x = int(min(max(cx * 1920 - CW / 2, 0), 1920 - CW))
        enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{CW}x1080', '-r', '60', '-i', '-',
                                '-q:v', '2',
                                os.path.join(d, '%05d.jpg')], stdin=subprocess.PIPE)
        for q in qs: enc.stdin.write(np.ascontiguousarray(q[:, x:x + CW]).tobytes())
        enc.stdin.close(); enc.wait()
        open(os.path.join(d, 'ok'), 'w').write('%d' % len(os.listdir(d)))
        print('seg', i, 'span %.2f' % span, len(os.listdir(d)) - 1, 'quadros', flush=True)


# ---------------- render ----------------
class Fonte:
    def __init__(self, i):
        self.i = i; self.d = pasta(i); self.s0 = SEG[i][1] - 0.05
        self.n = len([f for f in os.listdir(self.d) if f.endswith('.jpg')]); self.cache = {}

    def q(self, k):
        k = int(min(max(k, 0), self.n - 1))
        if k not in self.cache:
            if len(self.cache) > 64: self.cache.pop(next(iter(self.cache)))
            im = cv2.imread(os.path.join(self.d, '%05d.jpg' % (k + 1)))
            self.cache[k] = cv2.cvtColor(im, cv2.COLOR_BGR2RGB).astype(np.float32) / 255
        return self.cache[k]

    def media(self, s_ini, s_fim):
        """motion blur: média dos quadros interpolados dentro da janela do obturador"""
        k0 = (s_ini - self.s0) * FB; k1 = (s_fim - self.s0) * FB
        if k1 - k0 < 1.0:
            f = math.floor(k1); w = k1 - f
            return self.q(f) * (1 - w) + self.q(f + 1) * w
        ks = np.unique(np.round(np.linspace(k0, k1, max(1, min(14, int(abs(k1 - k0)) + 1)))).astype(int))
        acc = None
        for k in ks:
            acc = self.q(k).copy() if acc is None else acc + self.q(k)
        return acc / len(ks)


def ease_quad(x):
    x = min(max(x, 0), 1)
    return 2 * x * x if x < .5 else 1 - (-2 * x + 2) ** 2 / 2


def pulso(f):
    """keyframe na batida (0) -> keyframe no meio (1) -> próxima batida (0), suavização quadrática"""
    return ease_quad(2 * f) if f < .5 else ease_quad(2 - 2 * f)


def transformar(im, t, i):
    b0, s0, cx, per, Z, ROT, tr = SEG[i]
    f = fase(t, per); g = pulso(f)
    n = int(math.floor((t - B(1)) / (P * PER)))          # índice da batida: alterna o lado
    lado = 1 if n % 2 == 0 else -1
    z = 1.04 + Z * g
    rot = ROT * g * lado
    dx = 38 * g * lado; dy = -26 * g
    esc = W / CW * z
    M = cv2.getRotationMatrix2D((CW / 2, 540), rot, esc)
    M[0, 2] += W / 2 - CW / 2 + dx; M[1, 2] += H / 2 - 540 + dy
    return cv2.warpAffine(im, M, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT), g


def brilho_forte(im, k):
    small = cv2.resize(im, (W // 8, H // 8), interpolation=cv2.INTER_AREA)
    g = cv2.resize(cv2.GaussianBlur(small, (0, 0), 5), (W, H))
    return 1 - (1 - im) * (1 - g * np.float32([1.0, 0.82, 0.55]) * k)


def zoom_radial(im, k):
    if k < 0.05: return im
    acc = im.copy()
    for s in (1 + 0.025 * k, 1 + 0.05 * k, 1 + 0.075 * k):
        acc += NS['zoom'](im, s)
    return acc / 4


def render(t_ini, t_fim, saida):
    enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                            '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', saida], stdin=subprocess.PIPE)
    fontes = {}
    for fr in range(int(round(t_ini * FPS)), int(round(min(t_fim, FIM_V) * FPS))):
        t = fr / FPS
        i = max(k for k in range(len(SEG)) if limites(k)[0] <= t + 1e-6)
        a, b = limites(i)
        if PRETO[0] <= t < PRETO[1]:
            img = np.zeros((H, W, 3), np.float32)
            enc.stdin.write(img.astype(np.uint8).tobytes()); continue
        if i not in fontes: fontes = {i: Fonte(i)}
        F = fontes[i]
        s1 = s_de(i, t); s0 = s_de(i, t - 1 / FPS) if t - 1 / FPS >= a else s1 - (s_de(i, t + 1 / FPS) - s1)
        base = F.media(s1 - 0.65 * (s1 - s0), s1)
        # motion blur da própria câmera (zoom/rotação): 3 instantes do obturador
        acc = None; gs = []
        for d in (0.0, 0.33, 0.66):
            im, g = transformar(base, t - d * 0.6 / FPS, i); gs.append(g)
            acc = im if acc is None else acc + im
        img = acc / 3; g = gs[0]
        u = t - a; j = fr - int(round(a * FPS))
        tr = SEG[i][6]; ca = 1.0 + 2.2 * g
        # ---- transições de corte
        if tr == 'abre':
            img = img * min(1, 0.1 + u / 0.5); img = NS['desfoque'](img, 18 * max(0, 1 - u / 0.6) ** 2)
        elif tr == 'flash' and j < 4:
            k = (4 - j) / 4; img = img + (1 - img) * 0.85 * k * k; img = zoom_radial(img, 3 * k)
        elif tr == 'prisma' and j < 5:
            k = (5 - j) / 5; ca = max(ca, 1 + 14 * k); img = zoom_radial(img, 2 * k)
        elif tr == 'brilho' and j < 6:
            k = (6 - j) / 6; img = brilho_forte(img, 1.4 * k)
        elif tr == 'tremida' and j < 6:
            k = (6 - j) / 6
            M = np.float32([[1, 0, 34 * k * (1 if j % 2 else -1)], [0, 1, 22 * k * (1 if j % 3 else -1)]])
            img = cv2.warpAffine(img, M, (W, H), borderMode=cv2.BORDER_REFLECT); ca = max(ca, 1 + 6 * k)
        # brilho que pulsa na batida (no instante lento)
        img = brilho_forte(img, 0.12 * (1 - g))
        img = cor(np.clip(img, 0, 1))
        img = halacao(img)
        img = aberracao(img, ca)
        img = img * VIN
        img = grao(img, fr, 0.035)
        enc.stdin.write((np.clip(img, 0, 1) * 255 + 0.5).astype(np.uint8).tobytes())
    enc.stdin.close(); enc.wait(); print('ok', saida, flush=True)


if MODO == 'prep':
    prep([int(x) for x in sys.argv[3].split(',')] if len(sys.argv) > 3 else None)
elif MODO == 'render':
    render(float(sys.argv[3]), float(sys.argv[4]), sys.argv[5])
