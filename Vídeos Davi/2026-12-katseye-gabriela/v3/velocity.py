#!/usr/bin/env python3
"""KATSEYE "Gabriela" v3 · velocity edit (16/12/2026).

O que o Davi pediu (tutoriais "velocity" do TikTok/CapCut):
- velocidade em curva: slow (~0,3x) entre as batidas, acelera rápido na batida e volta pro slow;
- slow motion com RIFE (não minterpolate) só onde precisa;
- integrante recortada em PNG que sobe de baixo da tela e "pum" no drop;
- transições suaves: pro lado, sobe/desce, rotação, com desfoque de movimento;
- em cada batida: zoom, ~2° de rotação e flash fraco.

Uso: K=<pasta de trabalho> python3 velocity.py [prep|render] [t0 t1 saida.mp4]
Pasta de trabalho (fora do repo): src2/ (scenepacks + som), png/c2_72.png (recorte), rife/ (rife-ncnn-vulkan).
"""
import os, sys, math, subprocess, shutil, glob
import numpy as np, cv2

K = os.environ.get('K', '/tmp/kt')
RIFE = os.environ.get('RIFE', os.path.join(K, 'rife'))
W, H, FPS = 1080, 1920, 30
BPM = 146.0
P = 60 / BPM
def B(k): return 0.172 + k * P   # fase medida no som oficial (pico de ataque); a v3 usava 0.205
FIM = B(57) + 0.45

SRC = {  # nome: (arquivo, fps, (w, h))
    'c1': ('src2/caranthirs_7709762683116981524.mp4', 24000 / 1001, (1080, 1080)),
    'c2': ('src2/caranthirs_7709882926409829684.mp4', 24000 / 1001, (1080, 1080)),
    'gm': ('src2/gmanews_7547199264389188872.mp4', 30.0, (720, 1280)),
}
# (início em batidas, fonte, trecho da fonte (s), zoom (1 = maior 9:16 que cabe), centro (cx, cy), transição de entrada)
PLANOS = [   # v3.1: cada cena fica 4 batidas (6 no fim), menos cortes
    (-0.5, 'c2', (0.54, 2.25), 1.0, (.5, .5), 'fade'),
    (3,    'c1', (1.00, 2.25), 1.0, (.56, .5), 'U'),
    (7,    'c2', (10.407, 12.26), 1.0, (.5, .5), 'pop'),  # drop: ela sobe em PNG e a cena dela continua
    (11,   'gm', (4.60, 9.00), .62, (.5, .52), 'L'),
    (15,   'c2', (2.25, 3.25), 1.0, (.5, .5), 'rot'),
    (19,   'gm', (20.0, 23.6), .62, (.5, .52), 'R'),
    (23,   'c1', (10.76, 12.0), 1.0, (.45, .5), 'U'),
    (27,   'gm', (29.0, 32.6), .62, (.5, .52), 'rot'),
    (31,   'c2', (9.26, 10.26), 1.0, (.5, .5), 'D'),
    (35,   'c1', (13.10, 15.06), 1.0, (.5, .5), 'L'),
    (39,   'gm', (14.5, 18.5), .62, (.5, .52), 'R'),
    (43,   'c2', (6.55, 7.24), 1.0, (.52, .5), 'rot'),
    (47,   'c1', (16.85, 18.39), 1.0, (.5, .5), 'D'),
    (53,   'c2', (12.58, 13.10), 1.0, (.5, .5), 'pop'),  # "hands off": a última sobe em PNG e fecha o edit
]
HT = 0.28           # meia duração das transições (s); v3 era 0,16 e ficou seco demais
VLO, VHI, WB, ADI = 0.38, 2.0, 0.10, 0.0   # curva velocity: slow, pico, largura do pico, quanto o pico vem antes da batida
ACENTOS = [k for k in range(3, 60, 2)]   # v3.2: acelera a cada 2 batidas (pedido do Davi: "a cada 2 ou 3"); a v3.1 era a cada 4
SOBE, SEGURA = 0.42, 0.18   # PNG: sobe em 0,30 s, segura 0,13 s parado no lugar e "pum" na batida


def t_ini(i): return max(0.0, B(PLANOS[i][0]))
def t_fim(i): return B(PLANOS[i + 1][0]) if i + 1 < len(PLANOS) else FIM


def vel(t):
    t = np.asarray(t, float); v = np.full(t.shape, VLO)
    for k in ACENTOS:
        v = v + (VHI - VLO) * np.exp(-((t - (B(k) - ADI)) / WB) ** 2)
    return v


def janela(i):
    """tempo em que o plano aparece na tela (inclui as transições)"""
    a = t_ini(i) - (HT if i > 0 else 0)
    b = t_fim(i) + (HT if i + 1 < len(PLANOS) else 0)
    return a, b


def curva_fonte(i):
    """função t(saída) -> tempo da fonte (s): integral da velocidade, encaixada no trecho"""
    a, b = janela(i)
    ts = np.arange(a, b + 0.002, 0.001)
    acc = np.concatenate([[0], np.cumsum(vel(ts[:-1]) * 0.001)])
    s0, s1 = PLANOS[i][2]
    L = (s1 - s0) - 0.06
    f = min(1.0, L / acc[-1])
    if PLANOS[i][5] == 'pop':   # o pum cai exatamente em s0 + 0,02 (o quadro do PNG); antes disso o plano não aparece
        off = s0 + 0.02 - f * np.interp(t_ini(i), ts, acc)
    else:
        off = s0 + 0.02 + max(0, (L - acc[-1] * f) / 2)
    return lambda t: off + f * np.interp(t, ts, acc), f


def caixa(i):
    src, fps, (sw, sh) = SRC[PLANOS[i][1]]
    z = PLANOS[i][3]; cx, cy = PLANOS[i][4]
    h = min(sh, sw * 16 / 9) * z; w = h * 9 / 16
    w, h = int(round(w / 2) * 2), int(round(h / 2) * 2)
    x0 = int(np.clip(cx * sw - w / 2, 0, sw - w)); y0 = int(np.clip(cy * sh - h / 2, 0, sh - h))
    return x0, y0, w, h


def chave(i, planos=None):
    import hashlib
    pl = (planos or PLANOS)
    a = max(0.0, B(pl[i][0])); b = B(pl[i + 1][0]) if i + 1 < len(pl) else FIM
    txt = repr((pl[i][1:5], pl[i][5] == 'pop', round(a, 4), round(b, 4), HT, VLO, VHI, WB, ADI, ACENTOS))
    return hashlib.md5(txt.encode()).hexdigest()[:10]


def pasta(i): return os.path.join(K, 'v3', 'p_' + chave(i))


def tempos_amostra(t):
    """sub-amostras pra desfoque de movimento (obturador 180°)"""
    return [t + j * (0.5 / FPS) / 4 for j in range(5)]


def prep():
    rife_bin = os.path.join(RIFE, 'rife-ncnn-vulkan'); modelo = os.path.join(RIFE, 'rife-v4.6')
    env = dict(os.environ, VK_ICD_FILENAMES='/usr/share/vulkan/icd.d/lvp_icd.json')
    for i, pl in enumerate(PLANOS):
        d = pasta(i); src, fps, _ = SRC[pl[1]]
        F, f = curva_fonte(i)
        a, b = janela(i)
        ts = [n / FPS for n in range(int(a * FPS), int(math.ceil(b * FPS)) + 1)]
        fr = np.array([F(t) * fps for t in ts])
        # RIFE só onde a fonte anda menos de ~0,8 quadro por quadro de saída (o slow)
        lento = np.array([(F(t + 1 / FPS) - F(t)) * fps < 0.8 for t in ts])
        q0, q1 = int(math.floor(fr.min())), int(math.ceil(fr.max())) + 1
        if os.path.exists(os.path.join(d, 'ok')):
            if pl[5] == 'pop' and not os.path.exists(os.path.join(d, 'mask.png')): mascara(i, F)
            continue
        shutil.rmtree(d, ignore_errors=True); os.makedirs(os.path.join(d, 'base'))
        x0, y0, w, h = caixa(i)
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', os.path.join(K, src), '-vf',
                        f"select='between(n\\,{q0}\\,{q1})',crop={w}:{h}:{x0}:{y0}", '-vsync', '0', '-start_number', str(q0),
                        os.path.join(d, 'base', '%06d.png')], check=True)
        # pares que precisam de quadro intermediário (amostra caindo no meio do par)
        marca = set()
        for v, l in zip(fr, lento):
            if not l: continue
            fl = math.floor(v); fra = v - fl
            if 0.12 < fra < 0.88: marca.add(fl)
        corridas = []
        for p in sorted(marca):
            if corridas and p <= corridas[-1][1] + 1: corridas[-1][1] = p
            else: corridas.append([p, p])
        for (p0, p1) in corridas:
            ent = os.path.join(d, 'in_%06d' % p0); sai = os.path.join(d, 'r_%06d' % p0)
            os.makedirs(ent); os.makedirs(sai)
            n = 0
            for q in range(p0, p1 + 2):
                arq = os.path.join(d, 'base', '%06d.png' % q)
                if not os.path.exists(arq): break
                shutil.copy(arq, os.path.join(ent, '%06d.png' % (q - p0))); n += 1
            subprocess.run([rife_bin, '-i', ent, '-o', sai, '-m', modelo, '-n', str(4 * n), '-g', '0'],
                           env=env, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
            shutil.rmtree(ent)
        if pl[5] == 'pop':
            mascara(i, F)
        open(os.path.join(d, 'ok'), 'w').write('%d %d %.3f %d\n' % (q0, q1, f, len(corridas)))
        print('plano', i, pl[1], 'quadros', q0, q1, 'escala vel %.2f' % f, 'corridas RIFE', len(corridas), flush=True)


def mascara(i, F):
    """recorte (ISNet) do 1º quadro do plano: o PNG que sobe é a própria cena seguinte"""
    import onnxruntime as ort
    d = pasta(i); fps = SRC[PLANOS[i][1]][1]
    q = int(round(F(t_ini(i)) * fps))
    im = cv2.imread(os.path.join(d, 'base', '%06d.png' % q))[:, :, ::-1]
    s = ort.InferenceSession(os.environ.get('ISNET', os.path.join(K, '..', 'bgr', 'medium.onnx')))
    x = cv2.resize(im, (1024, 1024), interpolation=cv2.INTER_LINEAR).astype(np.float32) / 255 - .5
    m = s.run(['output'], {'input': x.transpose(2, 0, 1)[None]})[0][0, 0]
    m = (m - m.min()) / (m.max() - m.min() + 1e-6)
    m = cv2.resize(m, (im.shape[1], im.shape[0]), interpolation=cv2.INTER_LINEAR)
    # v3.1: recorte que olha a cor do fundo (estúdio liso) além do ISNet
    bgr = im[:, :, ::-1].copy()
    lab = cv2.cvtColor(bgr, cv2.COLOR_BGR2LAB).astype(np.float32)
    bd = np.zeros(m.shape, bool); bd[:12] = bd[-12:] = bd[:, :12] = bd[:, -12:] = True
    sel = bd & (m < 0.15)
    if sel.sum() < 200: sel = m < 0.05
    bg = np.median(lab[sel], 0); spread = np.percentile(np.linalg.norm(lab[sel] - bg, axis=1), 90)
    dc = np.linalg.norm(lab - bg, axis=2); thr = max(12, spread * 1.6)
    def maior(x):
        n, lab_, st, _ = cv2.connectedComponentsWithStats(x)
        return (lab_ == 1 + np.argmax(st[1:, cv2.CC_STAT_AREA])).astype(np.uint8) if n > 1 else x
    b = maior((m > 0.35).astype(np.uint8))
    b = cv2.morphologyEx(b, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9)))
    # buracos: fecha os que não têm cor de fundo (pele, roupa); o vão de verdade fica aberto
    n, lab_, st, _ = cv2.connectedComponentsWithStats(1 - b)
    for j in range(1, n):
        x, y, w, h, a_ = st[j]
        if x == 0 or y == 0 or x + w >= b.shape[1] or y + h >= b.shape[0]: continue
        if a_ < 1500 or (np.median(dc[lab_ == j]) > thr and np.median(m[lab_ == j]) > 0.12): b[lab_ == j] = 1
    er = cv2.erode(b, None, iterations=6)
    b[(b == 1) & (er == 0) & (dc < thr) & (m < 0.8)] = 0   # franja da borda com cor de fundo
    b[(dc < 8) & (m < 0.5)] = 0                            # vão com a cor exata do fundo (ISNet dá ~0,4 nele)
    b = maior(cv2.morphologyEx(b, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5))))
    m = np.clip(cv2.GaussianBlur(b.astype(np.float32), (0, 0), 1.2), 0, 1)
    cv2.imwrite(os.path.join(d, 'mask.png'), (m * 255).astype(np.uint8))
    cv2.imwrite(os.path.join(d, 'mask_check.jpg'), (im[:, :, ::-1] * m[..., None] + (1 - m[..., None]) * np.array([60, 160, 40])).astype(np.uint8))


# ---------------- render ----------------
_cache = {}
_rs = {}
def ler(c):
    im = _cache.get(c)
    if im is None:
        im = cv2.imread(c, cv2.IMREAD_COLOR).astype(np.float32)
        if len(_cache) > 400: _cache.clear()
        _cache[c] = im
    return im


def quadro_fonte(i, s):
    """imagem do plano i no tempo s da fonte (s em segundos), usando RIFE quando cai no meio do par"""
    d = pasta(i); fps = SRC[PLANOS[i][1]][1]
    v = s * fps; fl = int(math.floor(v)); fra = v - fl
    q = round(fra * 4) / 4
    if 0 < q < 1:
        rs = _rs.get(d)
        if rs is None: rs = _rs[d] = sorted(glob.glob(os.path.join(d, 'r_*')))
        for r in rs:
            p0 = int(r.rsplit('_', 1)[1])
            arq = os.path.join(r, '%08d.png' % (int(round((fl - p0 + q) * 4)) + 1))
            if p0 <= fl and os.path.exists(arq):
                return ler(arq)
    fl = fl + (1 if fra >= 0.5 else 0)
    arq = os.path.join(d, 'base', '%06d.png' % fl)
    if not os.path.exists(arq):
        arq = sorted(glob.glob(os.path.join(d, 'base', '*.png')))[-1 if fl > 0 else 0]
    return ler(arq)


def ease(p): p = np.clip(p, 0, 1); return p * p * p * (p * (p * 6 - 15) + 10)
def dease(p): p = np.clip(p, 0, 1); return 30 * p * p * (p - 1) ** 2


def plano_frame(i, t, F):
    acc = None
    rapido = (F(t + 1 / FPS) - F(t)) * SRC[PLANOS[i][1]][1] > 1.2
    for tt in (tempos_amostra(t) if rapido else [t]):
        im = quadro_fonte(i, F(tt))
        acc = im.copy() if acc is None else acc + im
    im = acc / (5 if rapido else 1)
    return cv2.resize(im, (W, H), interpolation=cv2.INTER_LANCZOS4)


def batida_fx(t):
    """zoom e rotação de batida (keyframes do tutorial), alternando o lado"""
    # v3.1: só nos acentos (a cada 4 batidas), mais leve e mais longo
    dts = [(t - B(k), j) for j, k in enumerate(ACENTOS) if 0 <= t - B(k) < 1.2]
    if not dts: return 1.0, 0.0
    dt, j = dts[0]; dec = math.exp(-dt / 0.28)
    return 1 + 0.03 * dec, (1 if j % 2 else -1) * 0.8 * dec


def matriz(z, rot, dx=0, dy=0):
    M = cv2.getRotationMatrix2D((W / 2, H / 2), rot, z)
    M[0, 2] += dx; M[1, 2] += dy
    return M


def transforma(im, z, rot, dx=0, dy=0, borda=cv2.BORDER_REFLECT101):
    return cv2.warpAffine(im, matriz(z, rot, dx, dy), (W, H), flags=cv2.INTER_LINEAR, borderMode=borda)


UM = np.ones((H, W), np.float32)


def borrao_linear(im, dx, dy):
    L = int(min(160, math.hypot(dx, dy)))
    if L < 3: return im
    k = np.zeros((L, L), np.float32); c = (L - 1) / 2
    ang = math.atan2(dy, dx)
    for j in range(L):
        r = j - c
        k[int(round(c + r * math.sin(ang))), int(round(c + r * math.cos(ang)))] = 1
    return cv2.filter2D(im, -1, k / k.sum(), borderType=cv2.BORDER_REFLECT101)


_png = {}
def png_do_plano(i, FS):
    """1º quadro do plano i já com o mesmo enquadramento/zoom/rotação que ele terá no pum"""
    if i not in _png:
        T = t_ini(i); z, rot = batida_fx(T)
        rgb = transforma(plano_frame(i, T, FS[i]), z, rot)
        m = cv2.imread(os.path.join(pasta(i), 'mask.png'), cv2.IMREAD_GRAYSCALE).astype(np.float32) / 255
        m = transforma(cv2.resize(m, (W, H), interpolation=cv2.INTER_LINEAR), z, rot, borda=cv2.BORDER_CONSTANT)
        cheio = (m > 0.5).astype(np.uint8); cont, _ = cv2.findContours(cheio, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
        cv2.drawContours(cheio, cont, -1, 1, -1)
        sombra = cv2.GaussianBlur(cheio.astype(np.float32), (0, 0), 18) * (1 - cheio)   # só por fora da silhueta
        _png[i] = (rgb, m[..., None], sombra[..., None])
    return _png[i]


def compor_png(fr, t, FS):
    for i, pl in enumerate(PLANOS):
        if pl[5] != 'pop': continue
        T = t_ini(i); a = T - SEGURA - SOBE
        if not (a <= t < T): continue
        rgb, m, sombra = png_do_plano(i, FS)
        def sobe(x):   # sai rápido de baixo e freia com uma passadinha (easeOutBack)
            x = min(1.0, max(0.0, x)); c = 0.9
            return 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2
        p = (t - a) / SOBE
        dy = (1 - sobe(p)) * H * 0.95
        dy += 4 * math.sin((t - a) * 40) * math.exp(-max(0, t - a - SOBE) / 0.06) * (p >= 1)
        v = abs(sobe(p + 0.5 / FPS / SOBE) - sobe(p)) * H * 0.95
        M = np.float32([[1, 0, 0], [0, 1, dy]])
        r = cv2.warpAffine(rgb, M, (W, H)); mm = cv2.warpAffine(m, M, (W, H))[..., None]
        sh = cv2.warpAffine(sombra, M, (W, H))[..., None]
        if v > 4:
            r = borrao_linear(r, 0, v); mm = borrao_linear(mm, 0, v).reshape(H, W, 1)
        fr = fr * (1 - 0.4 * sh)
        fr = fr * (1 - mm) + r * mm
    return fr


POPS = [pl[0] for pl in PLANOS if pl[5] == 'pop']


def flash(t):
    v = 0.0
    for k in range(-1, 60):
        dt = t - B(k)
        if 0 <= dt < 0.5:
            pop = k in POPS
            if not pop: continue   # v3.1: flash só no pum do PNG
            v = max(v, 0.75 * math.exp(-dt / 0.16))
    return v


def tremor(t):
    dts = [t - B(k) for k in POPS if 0 <= t - B(k) < 0.35]
    if dts:
        dt = dts[0]
        a = 12 * math.exp(-dt / 0.1)
        return a * math.sin(dt * 95), a * math.cos(dt * 71)
    return 0, 0


def frame(t, FS):
    vis = [i for i in range(len(PLANOS)) if janela(i)[0] <= t < janela(i)[1]]
    z, rot = batida_fx(t)
    camadas = []
    for i in vis:
        tr_in = PLANOS[i][5] if i > 0 else None
        tr_out = PLANOS[i + 1][5] if i + 1 < len(PLANOS) else None
        im = plano_frame(i, t, FS[i])
        dx = dy = ang = 0.0; sc = 1.0; bx = by = bang = 0.0
        for tr, T, saindo in ((tr_in, t_ini(i), False), (tr_out, t_fim(i), True)):
            if tr is None or not (T - HT <= t < T + HT): continue
            p = (t - (T - HT)) / (2 * HT); e = ease(p); de = dease(p) / (2 * HT) / FPS * 0.5
            q = e if saindo else e - 1   # saindo: 0→1, entrando: -1→0
            if tr in 'LRUD':
                sx, sy = {'L': (-1, 0), 'R': (1, 0), 'U': (0, -1), 'D': (0, 1)}[tr]
                dx += sx * q * W; dy += sy * q * H; bx += sx * de * W; by += sy * de * H
            elif tr == 'rot':
                ang += q * 90; sc *= 1 + 0.25 * (1 - abs(2 * p - 1)); bang += de * 90
        desliza = not (dx == 0 and dy == 0)
        im = transforma(im, z * sc, rot + ang, dx, dy, borda=cv2.BORDER_CONSTANT if desliza else cv2.BORDER_REFLECT101)
        mask = cv2.warpAffine(UM, matriz(z * sc, rot + ang, dx, dy), (W, H))[..., None] if desliza else None
        if abs(bx) + abs(by) > 2:
            im = borrao_linear(im, bx, by)
            if mask is not None: mask = borrao_linear(mask, bx, by).reshape(H, W, 1)
        if bang > 0.3:
            acc = im.copy()
            for j in range(1, 5): acc += transforma(im, 1, bang * j / 4)
            im = acc / 5
        # máscara de quem aparece: em slides os dois somam; em rot/flash/fade troca no meio
        camadas.append((i, im, tr_in, tr_out, mask))
    if len(camadas) == 1:
        fr = camadas[0][1]
        if camadas[0][4] is not None: fr = fr * camadas[0][4]
    else:
        (i0, a0, _, tro, m0), (i1, a1, tri, _, m1) = camadas[0], camadas[1]
        T = t_ini(i1); p = (t - (T - HT)) / (2 * HT)
        if tri in 'LRUD':
            # um sai enquanto o outro entra colado nele (as bordas se encostam)
            fr = (a0 * m0 + a1 * m1) / np.maximum(m0 + m1, 1e-3)
        elif tri == 'rot':
            fr = a0 if p < 0.5 else a1
        else:  # flash / fade
            fr = a0 if p < 0.5 else a1
    fr = compor_png(fr, t, FS)
    tx, ty = tremor(t)
    if tx or ty: fr = transforma(fr, 1.02, 0, tx, ty)
    # cor: preto um pouco levantado, contraste suave, vinheta e grão
    fr = np.clip(fr, 0, 255)
    fr = 255 * (0.03 + 0.94 * (fr / 255) ** 1.06)
    fr = fr * VIG
    fl = flash(t)
    if fl: fr = fr * (1 - fl) + 255 * fl
    if t < 0.25: fr *= t / 0.25
    if t > FIM - 0.5: fr *= max(0, (FIM - t) / 0.5)
    rng = np.random.default_rng(int(t * 1000))
    fr = fr + rng.normal(0, 3.2, (H // 2, W // 2, 1)).repeat(2, 0).repeat(2, 1)
    return np.clip(fr, 0, 255).astype(np.uint8)


yy, xx = np.mgrid[0:H, 0:W]
VIG = (1 - 0.28 * (((xx - W / 2) / (W / 2)) ** 2 + ((yy - H / 2) / (H / 2)) ** 2) ** 1.4)[..., None].astype(np.float32)


def render(t0, t1, saida):
    FS = [curva_fonte(i)[0] for i in range(len(PLANOS))]
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{H}', '-r', str(FPS),
                          '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', saida], stdin=subprocess.PIPE)
    n0, n1 = int(round(t0 * FPS)), int(round(t1 * FPS))
    for n in range(n0, n1):
        p.stdin.write(frame(n / FPS, FS).tobytes())
        if n % 60 == 0: print('quadro', n, flush=True)
    p.stdin.close(); p.wait()


if __name__ == '__main__':
    if sys.argv[1] == 'prep': prep()
    else: render(float(sys.argv[2]), float(sys.argv[3]), sys.argv[4])
