#!/usr/bin/env python3
"""KATSEYE "Gabriela" cinematic edit (9:16, 30 fps, som oficial a 146 bpm).
Uso: cine.py <raiz> prep | up | folha [t...] | render [t0 t1 saida]
prep   = extrai, interpola (câmera lenta) e remapeia o tempo de cada plano em quadros na resolução da fonte
up     = Real-ESRGAN nos planos do clipe (576p)
render = cor, texturas, transições e exportação
"""
import sys, os, subprocess, math, numpy as np, cv2
R = sys.argv[1]; MODO = sys.argv[2]
sys.path.insert(0, os.path.join(R, 'scripts'))
W, H, FPS = 1080, 1920, 30
P = 60 / 146; B = lambda k: 0.205 + k * P
MV = os.path.join(R, 'src/aeri3lle__7518067176339754262.mp4')
PF_RATE = 1.112          # a performance 1080p está 1,112x mais lenta que o original
FIM = 23.0

# (início, fonte, seg. na fonte, centro x, (vel. início, vel. fim) em tempo real, transição de entrada, extras)
PLANOS = [
    (0.000, 'mv', 92.9, .36, (.45, .45), 'rack', {}),
    (B(3), 'pf', 190.0, .52, (.5, .5), 'defocus', {}),
    (2.400, 'black', 0, 0, (1, 1), 'cut', {}),
    (2.550, 'mv', 80.3, .50, (1.0, .6), 'cut', {}),
    (B(7), 'pf', 17.0, .50, (1.0, 1.0), 'flash', {'neon': 1}),
    (B(11), 'pf', 65.0, .52, (1.0, .4), 'drag', {}),
    (B(13), 'mv', 110.0, .70, (.6, .6), 'defocus', {}),
    (B(15), 'pf', 12.0, .55, (1.0, 1.0), 'bw', {}),
    (B(17), 'mv', 133.5, .50, (1.0, .5), 'drag', {}),
    (B(19), 'pf', 98.0, .45, (1.0, 1.0), 'pink', {}),
    (B(20), 'mv', 87.1, .33, (1.0, 1.0), 'cut', {}),
    (B(21.5), 'mv', 88.3, .50, (.7, .7), 'cut', {}),
    (B(23), 'mv', 100.5, .50, (.5, .5), 'defocus', {}),
    (B(26), 'pf', 53.0, .50, (1.0, .45), 'flash', {}),
    (B(28), 'pf', 38.0, .30, (1.0, 1.0), 'drag', {}),
    (B(30), 'mv', 130.0, .47, (.8, .8), 'defocus', {}),
    (B(32), 'pf', 66.0, .30, (1.0, 1.0), 'ghost', {}),
    (B(33), 'mv', 182.0, .50, (1.0, 1.0), 'ghost', {}),
    (B(34), 'pf', 155.0, .50, (1.0, 1.0), 'ghost', {}),
    (B(35), 'mv', 198.5, .27, (.55, .55), 'defocus', {'leak': 1}),
    (B(40), 'mv', 209.0, .50, (.5, .5), 'defocus', {}),
    (B(44), 'mv', 203.0, .50, (.55, .55), 'drag', {'leak': 1}),
    (B(48), 'mv', 191.3, .50, (1.0, .3), 'cut', {}),
    (B(52), 'neon', 0, 0, (1, 1), 'cut', {}),
]
if os.path.exists(os.path.join(R, 'planos.py')):
    exec(open(os.path.join(R, 'planos.py')).read())


def limites(i):
    a = PLANOS[i][0]; b = PLANOS[i + 1][0] if i + 1 < len(PLANOS) else FIM
    return a, b


def tempo_fonte(u, D, v0, v1):
    """segundos de fonte (em tempo real) andados depois de u segundos do plano"""
    return v0 * u + (v1 - v0) * u * u / (2 * D)


def ffm(args):
    subprocess.run(['ffmpeg', '-v', 'error', '-y'] + args, check=True)


def ler_png(d):
    fs = sorted(f for f in os.listdir(d) if f.endswith(('.png', '.jpg')))
    return [os.path.join(d, f) for f in fs]


# ---------------- prep ----------------
def prep():
    import limpa
    for i, (t0, src, s0, cx, (v0, v1), tr, ex) in enumerate(PLANOS):
        if src not in ('mv', 'pf'): continue
        a, b = limites(i); D = b - a
        n = int(round(b * FPS)) - int(round(a * FPS))
        d = os.path.join(R, 'cine', 'p%02d' % i); os.makedirs(d, exist_ok=True)
        if len(ler_png(d)) == n: continue
        for f in ler_png(d): os.remove(f)
        span = tempo_fonte(D, D, v0, v1) + 0.15
        vmin = min(v0, v1)
        tmp = os.path.join(R, 'cine', 'tmp%02d' % i); os.makedirs(tmp, exist_ok=True)
        if src == 'mv':
            cw = 324; x = int(min(max(cx * 1024 - cw / 2, 0), 1024 - cw))
            fps_base = 90 if vmin < .8 else 30
            vf = f'crop={cw}:576:{x}:0'
            if fps_base == 90:
                vf += ',minterpolate=fps=90:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1'
            ffm(['-ss', '%.3f' % s0, '-t', '%.3f' % span, '-i', MV, '-vf', vf, os.path.join(tmp, '%05d.png')])
            escala = 1.0
        else:
            span_pf = span * PF_RATE
            qs = limpa.trecho(s0, span_pf, fps=60)
            cw = 608; x = int(min(max(cx * 1920 - cw / 2, 0), 1920 - cw))
            raw = os.path.join(tmp, 'raw'); os.makedirs(raw, exist_ok=True)
            for j, q in enumerate(qs):
                cv2.imwrite(os.path.join(raw, '%05d.png' % (j + 1)), cv2.cvtColor(q[:, x:x + cw], cv2.COLOR_RGB2BGR))
            # na escala de tempo real a performance tem 60/1,112 = 54 q/s; interpola se a câmera lenta pedir
            if vmin * PF_RATE * 60 / 30 < 1.6:
                ffm(['-framerate', '60', '-i', os.path.join(raw, '%05d.png'), '-vf', 'minterpolate=fps=180:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1', os.path.join(tmp, '%05d.png')])
                fps_base = 180
            else:
                for f in ler_png(raw): os.rename(f, os.path.join(tmp, os.path.basename(f)))
                fps_base = 60
            escala = PF_RATE
        fs = ler_png(tmp)
        for j in range(n):
            u = j / FPS
            k = int(round(tempo_fonte(u, D, v0, v1) * escala * fps_base))
            k = min(k, len(fs) - 1)
            os.link(fs[k], os.path.join(d, '%04d%s' % (j, os.path.splitext(fs[k])[1])))
        print('plano', i, src, n, 'quadros', 'base', fps_base, flush=True)
    # neon
    d = os.path.join(R, 'cine'); os.makedirs(d, exist_ok=True)
    ffm(['-ss', '290.1', '-i', MV, '-frames:v', '1', os.path.join(d, 'neon.png')])


# ---------------- up (Real-ESRGAN nos planos do clipe) ----------------
def up():
    for i, p in enumerate(PLANOS):
        if p[1] != 'mv': continue
        d = os.path.join(R, 'cine', 'p%02d' % i); o = d + '_up'
        if os.path.isdir(o) and len(ler_png(o)) >= len(ler_png(d)): continue
        procs = [subprocess.Popen(['python3', '/home/user/Men-kent/gudev/ferramentas/nitidez_ia.py', 'quadros', os.path.join(R, 'models/esrgan.onnx'), d, o, '1080'],
                                  env=dict(os.environ, PARTE=f'{k}/2', THREADS='2'), stdout=subprocess.DEVNULL) for k in range(2)]
        for pr in procs: pr.wait()
        print('up', i, flush=True)


# ---------------- render ----------------
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
RAD = np.sqrt(((xx - W / 2) / (W / 2)) ** 2 + ((yy - H / 2) / (H / 2)) ** 2)
VIN = np.clip(1 - 0.32 * RAD ** 2.2, 0.45, 1)[..., None]
del yy, xx
rng = np.random.default_rng(3)


def carregar(i, n):
    src = PLANOS[i][1]
    if src in ('black', 'neon'):
        return [np.zeros((H, W, 3), np.float32)] * n
    d = os.path.join(R, 'cine', 'p%02d' % i)
    if src == 'mv' and os.path.isdir(d + '_up') and len(ler_png(d + '_up')) >= n:
        d = d + '_up'
    out = []
    for f in ler_png(d)[:n]:
        im = cv2.cvtColor(cv2.imread(f), cv2.COLOR_BGR2RGB)
        im = cv2.resize(im, (W, H), interpolation=cv2.INTER_LANCZOS4)
        out.append(im.astype(np.float32) / 255)
    while len(out) < n: out.append(out[-1])
    return out


def desfoque(im, s):
    if s < 0.4: return im
    return cv2.GaussianBlur(im, (0, 0), s)


def arrasto(im, dx):
    """borrão direcional horizontal + deslocamento (imagem arrastada)"""
    k = int(abs(dx)) | 1
    if k > 1:
        ker = np.zeros((1, k), np.float32); ker[0, :] = 1 / k
        im = cv2.filter2D(im, -1, ker, borderType=cv2.BORDER_REFLECT)
    M = np.float32([[1, 0, dx * 0.6], [0, 1, 0]])
    return cv2.warpAffine(im, M, (W, H), borderMode=cv2.BORDER_REFLECT)


def zoom(im, s):
    if abs(s - 1) < 1e-3: return im
    M = cv2.getRotationMatrix2D((W / 2, H / 2), 0, s)
    return cv2.warpAffine(im, M, (W, H), borderMode=cv2.BORDER_REFLECT)


def aberracao(im, forca):
    """aberração cromática radial: vermelho um pouco maior, azul um pouco menor"""
    if forca <= 0: return im
    r = zoom(im[..., 0], 1 + 0.004 * forca); b = zoom(im[..., 2], 1 - 0.004 * forca)
    return np.dstack([r, im[..., 1], b])


def cor(im):
    """grade: pretos levantados, vermelho/vinho preservado, sombra azulada, alta quente, levemente vintage"""
    lum = im @ np.float32([.299, .587, .114])
    l3 = lum[..., None]
    # saturação: menos geral, vermelho mantido
    mx = im.max(2); mn = im.min(2)
    vermelho = np.clip((im[..., 0] - np.maximum(im[..., 1], im[..., 2])) * 4, 0, 1)[..., None]
    sat = 0.72 + 0.25 * vermelho
    im = l3 + (im - l3) * sat
    # curva em S suave
    im = np.clip(im, 0, 1)
    im = im * im * (3 - 2 * im) * 0.55 + im * 0.45
    # split tone
    sh = (1 - l3) ** 2; hi = l3 ** 2
    im = im + sh * np.float32([-0.01, 0.025, 0.045]) + hi * np.float32([0.05, 0.015, -0.025])
    # vinho nos vermelhos
    im = im + vermelho * np.float32([0.0, -0.02, 0.01])
    # pretos levantados, brancos contidos
    im = im * 0.9 + 0.045
    return im


def halacao(im, k=1.0):
    lum = im @ np.float32([.299, .587, .114])
    hi = np.clip((lum - 0.62) / 0.38, 0, 1)[..., None] * im
    small = cv2.resize(hi, (W // 4, H // 4), interpolation=cv2.INTER_AREA)
    g = cv2.GaussianBlur(small, (0, 0), 9)
    g = cv2.resize(g, (W, H), interpolation=cv2.INTER_LINEAR)
    hal = g * np.float32([1.0, 0.35, 0.25]) * 0.55 * k
    glow = cv2.resize(cv2.GaussianBlur(cv2.resize(im, (W // 6, H // 6), interpolation=cv2.INTER_AREA), (0, 0), 6), (W, H)) * 0.10 * k
    return 1 - (1 - im) * (1 - hal) * (1 - glow)


def vazamento(t, k):
    """vazamento de luz quente que entra pela borda"""
    x = np.linspace(0, 1, W, dtype=np.float32)[None, :, None]
    y = np.linspace(0, 1, H, dtype=np.float32)[:, None, None]
    cx = 0.95 + 0.25 * math.sin(t * 1.3); cy = 0.15 + 0.3 * math.sin(t * 0.7)
    d = np.sqrt((x - cx) ** 2 + ((y - cy) * 0.55) ** 2)
    a = np.clip(1 - d / 0.75, 0, 1) ** 2 * k
    return a * np.float32([1.0, 0.45, 0.25])


GR = [cv2.GaussianBlur(rng.normal(0, 1, (H // 2, W // 2)).astype(np.float32), (0, 0), 0.7) for _ in range(8)]


def grao(im, j, k=0.045):
    g = cv2.resize(GR[(j * 5) % 8], (W, H), interpolation=cv2.INTER_LINEAR)[..., None]
    lum = im @ np.float32([.299, .587, .114])
    amp = k * (0.6 + 0.8 * (1 - np.abs(lum - 0.45) * 1.6).clip(0, 1))[..., None]
    return im + g * amp


NEON = None
def neon_camada():
    global NEON
    if NEON is None:
        im = cv2.cvtColor(cv2.imread(os.path.join(R, 'cine', 'neon.png')), cv2.COLOR_BGR2RGB).astype(np.float32) / 255
        im = np.clip((im - 0.06) / 0.94, 0, 1)
        h, w = im.shape[:2]
        ys, xs = np.nonzero(im.max(2) > 0.25)
        x0, x1, y0, y1 = xs.min() - 30, xs.max() + 30, ys.min() - 30, ys.max() + 30
        im = im[max(0, y0):y1, max(0, x0):x1]
        s = 940 / im.shape[1]
        NEON = cv2.resize(im, (940, int(im.shape[0] * s)), interpolation=cv2.INTER_LANCZOS4)
    return NEON


def por_neon(base, t, y, escala=1.0, alpha=1.0):
    n = neon_camada()
    if escala != 1.0:
        n = cv2.resize(n, (int(n.shape[1] * escala), int(n.shape[0] * escala)))
    h, w = n.shape[:2]; x = (W - w) // 2; y = int(y - h / 2)
    glow = cv2.GaussianBlur(n, (0, 0), 18) * 0.9
    camada = np.clip(n + glow, 0, 1) * alpha
    reg = base[y:y + h, x:x + w]
    base[y:y + h, x:x + w] = 1 - (1 - reg) * (1 - camada)
    return base


def piscar_neon(u):
    if u > 0.32: return 1.0
    seq = [0, 1, 0, 0, 1, 0.3, 1, 1, 0, 1]
    return seq[min(int(u / 0.032), 9)]


def quadro(i, j, n, img, prox_trans, t):
    """aplica transições de entrada/saída e extras do plano i, quadro j de n"""
    t0, src, s0, cx, vel, tr, ex = PLANOS[i]
    u = j / FPS; resto = (n - 1 - j)
    ca = 1.0
    # ---- entrada
    if tr == 'rack':
        s = 26 * max(0, 1 - u / 0.9) ** 2; img = desfoque(img, s); img = img * min(1, 0.15 + u / 0.6)
    elif tr == 'defocus' and j < 5:
        k = (5 - j) / 5; img = desfoque(img, 22 * k * k); img = img + (1 - img) * 0.12 * k; ca = 1 + 4 * k
    elif tr == 'drag' and j < 4:
        k = (4 - j) / 4; img = arrasto(img, -150 * k * k); ca = 1 + 5 * k
    elif tr == 'flash' and j < 3:
        k = (3 - j) / 3; img = img + (1 - img) * 0.9 * k
    elif tr == 'bw' and j < 3:
        l = img @ np.float32([.299, .587, .114]); img = np.repeat(l[..., None], 3, 2) * 1.08
    elif tr == 'pink' and j < 3:
        l = img @ np.float32([.299, .587, .114]); img = l[..., None] * np.float32([1.15, 0.45, 0.7]) + np.float32([0.18, 0.04, 0.10])
    elif tr == 'ghost':
        pass
    # ---- saída (para a transição do próximo plano)
    if prox_trans == 'defocus' and resto < 4:
        k = (4 - resto) / 4; img = desfoque(img, 22 * k * k); ca = max(ca, 1 + 4 * k)
    elif prox_trans == 'drag' and resto < 3:
        k = (3 - resto) / 3; img = arrasto(img, 170 * k * k); ca = max(ca, 1 + 5 * k)
    # ---- extras
    if src not in ('black', 'neon'):
        img = zoom(img, 1.0 + 0.025 * u)          # empurrão lento de câmera
    if ex.get('leak'):
        img = 1 - (1 - img) * (1 - vazamento(t, 0.35 * min(1, u / 0.5)))
    return img, ca


FANT = []
def render(t_ini, t_fim, saida):
    enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                            '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', saida], stdin=subprocess.PIPE)
    for i in range(len(PLANOS)):
        a, b = limites(i)
        f0, f1 = int(round(a * FPS)), int(round(b * FPS)); n = f1 - f0
        if f1 / FPS <= t_ini or f0 / FPS >= t_fim: continue
        frames = carregar(i, n)
        prox = PLANOS[i + 1][5] if i + 1 < len(PLANOS) else 'cut'
        for j in range(n):
            t = (f0 + j) / FPS
            if t < t_ini or t >= t_fim: continue
            img, ca = quadro(i, j, n, frames[j], prox, t)
            src = PLANOS[i][1]
            if src not in ('black', 'neon'):
                img = cor(np.clip(img, 0, 1))
                # rastro fantasma com cor separada nos "la la la"
                if PLANOS[i][5] == 'ghost':
                    FANT.append(img.copy()); FANT[:] = FANT[-4:]
                    if len(FANT) > 1:
                        eco = FANT[0]
                        img = img * 0.72 + np.dstack([zoom(eco[..., 0], 1.03), eco[..., 1], zoom(eco[..., 2], 0.97)]) * 0.28
                    ca = max(ca, 3)
                else:
                    FANT.clear()
                img = halacao(img)
            if PLANOS[i][6].get('neon') or src == 'neon':
                u = j / FPS
                if src == 'neon':
                    img = por_neon(img, t, H * 0.47, 1.0 + 0.02 * u, piscar_neon(u))
                else:
                    if u > 0.25:
                        img = por_neon(img, t, H * 0.55, 0.82, 0.95 * piscar_neon(u - 0.25))
            img = aberracao(img, ca)
            img = img * VIN
            img = grao(img, f0 + j)
            if t > FIM - 0.7: img = img * max(0, (FIM - t) / 0.7)
            enc.stdin.write((np.clip(img, 0, 1) * 255 + 0.5).astype(np.uint8).tobytes())
    enc.stdin.close(); enc.wait(); print('ok', saida)


if MODO == 'prep': prep()
elif MODO == 'up': up()
elif MODO == 'render':
    t0 = float(sys.argv[3]) if len(sys.argv) > 3 else 0
    t1 = float(sys.argv[4]) if len(sys.argv) > 4 else FIM
    render(t0, t1, sys.argv[5] if len(sys.argv) > 5 else os.path.join(R, 'cine_mudo.mp4'))
