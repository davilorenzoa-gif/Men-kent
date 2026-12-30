#!/usr/bin/env python3
"""KATSEYE "bare minimum :)" (30/12/2026). Gestos e tempos medidos quadro a quadro na referência.
K=<pasta fora do repo, com src/ e ref/ref.wav> python3 edit.py folha t0 t1 passo saida.jpg | render saida.mp4
"""
import os, sys, math, json, subprocess, functools
import numpy as np, cv2
from scipy.interpolate import PchipInterpolator
from PIL import Image, ImageDraw, ImageFont
cv2.setNumThreads(1)
K = os.environ['K']; N = 1080; FPS = 60
P = 0.7042                       # 2 batidas (170,4 bpm)
def G(k): return 6.318 + k * P - 0.020   # bumbo k; a imagem chega ~1 quadro antes do som
HIT = 3.565                      # a imagem do Neymar bate aqui (3,58 s é o 1º quadro borrado)
C0, FIM, DUR = G(-2), G(14), 17.05
# fonte, trecho (s), recorte (centro x, y, lado) no quadrado, cor (gama, saturação, calor). Gesto e cor casados com a cena do Neymar
CENAS = {
 'abre':   ('k2', 10.32, 12.03, (.55, .47, .74), (.87, 1.10, 5)),
 'vira':   ('k2', 7.55, 8.02, (.54, .52, .92), (.92, 1.08, 1)),
 'c0': ('k2', 2.26, 2.55, (.47, .47, .80), (.94, 1.08, 1)),
 'c1': ('yoon4', 1.42, 1.90, (.50, .47, .86), (.92, 1.04, 0)),
 'c2': ('lara3', 12.2, 12.80, (.50, .42, .74), (1.08, 1.08, 0)),
 'c3': ('dani2', 10.05, 10.55, (.585, .47, .60), (1.12, 1.10, 1)),
 'c4': ('grupo6', 2.80, 3.27, (.52, .50, .90), (1.05, 1.02, 0)),
 'c5': ('megan4', 11.42, 11.80, (.55, .46, .78), (1.05, 1.12, 0)),
 'c6': ('sophia1', 16.62, 17.05, (.50, .56, .84), (1.0, .94, 1)),
 'c7': ('g8', 12.45, 12.95, (.53, .33, .56), (1.12, 1.05, 0)),
}
LOOP = [f'c{i}' for i in range(8)]
# curvas medidas na referência (medir.py): t, escala, giro, dx, dy, desfoque x, desfoque y (fração do quadro), luz
MOV = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'curvas.json')))
CORTE = [4.930, 5.597, 6.318, 6.997, 7.730, 8.430, 9.097, 9.830, 10.530]

ss = lambda x: (lambda x: x * x * (3 - 2 * x))(np.clip(x, 0, 1))
quad = lambda x: float(np.clip(x, 0, 1)) ** 2

@functools.lru_cache(None)
def fonte(nome):
    arq, a, b, _, cor = CENAS[nome]
    c = cv2.VideoCapture(f'{K}/src/{arq}.mp4'); fps = c.get(5); i0, i1 = round(a * fps), round(b * fps) + 1
    c.set(1, max(0, i0 - 30)); pos = int(c.get(1)); q = []
    while pos <= i1:
        ok, f = c.read()
        if not ok: break
        if pos >= i0:
            h, w = f.shape[:2]; l = min(h, w); q.append(f[(h - l) // 2:(h + l) // 2, (w - l) // 2:(w + l) // 2])
        pos += 1
    d = [np.abs(cv2.resize(q[i], (96, 96)).astype(float) - cv2.resize(q[i + 1], (96, 96))).mean() for i in range(len(q) - 1)]
    if max(d) > 6 * np.median(d) + 12: print('AVISO corte escondido em', nome, 'quadro', int(np.argmax(d)), 'de', len(d), file=sys.stderr)
    return q

@functools.lru_cache(400)
def fluxo(nome, i):
    q = fonte(nome); s = 540
    a, b = (cv2.resize(cv2.cvtColor(x, 6), (s, s)) for x in (q[i], q[i + 1]))
    dis = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM); l = q[i].shape[0]
    return [cv2.resize(cv2.GaussianBlur(dis.calc(x, y, None), (0, 0), 2), (l, l)) * (l / s) for x, y in ((a, b), (b, a))]

@functools.lru_cache(6)
def quadro(nome, x1000):
    """quadro fracionado: fluxo óptico nos dois sentidos; onde os dois discordam, fica o quadro real mais perto"""
    q = fonte(nome); x = min(max(x1000 / 1000, 0), len(q) - 1.001); i = int(x); f = x - i
    g = .002                                            # não gruda no quadro real: grudar parava a imagem na virada
    if f < g: return q[i]
    if f > 1 - g: return q[i + 1]
    ab, ba = fluxo(nome, i); l = q[i].shape[0]
    gx, gy = np.meshgrid(np.arange(l, dtype=np.float32), np.arange(l, dtype=np.float32))
    A = cv2.remap(q[i], gx - f * ab[..., 0], gy - f * ab[..., 1], 1, borderMode=cv2.BORDER_REPLICATE).astype(np.float32)
    B = cv2.remap(q[i + 1], gx - (1 - f) * ba[..., 0], gy - (1 - f) * ba[..., 1], 1, borderMode=cv2.BORDER_REPLICATE).astype(np.float32)
    dif = cv2.GaussianBlur(np.abs(A - B).max(2), (0, 0), 3); m = np.clip((dif - 14) / 26, 0, 1)[..., None]
    perto = A if f < .5 else B
    return np.clip((A * (1 - f) + B * f) * (1 - m) + perto * m, 0, 255).astype(np.uint8)

U = np.linspace(0, 1, 401); V = 1 + .45 * np.exp(-U / .22) + .15 * np.exp(-(1 - U) / .2)   # quase constante: o Davi achou a arrancada rápida demais
IV = np.concatenate([[0], np.cumsum((V[1:] + V[:-1]) / 2)]); IV /= IV[-1]
# ida e volta (cenas 7 e 8): um cosseno só, vira no meio e volta no mesmo passo
def ida_volta(a, vira=.37, w=205): return .5 + .5 * math.cos(math.radians(w * abs(a - vira)))
VOLTA = {'c6': ida_volta, 'c7': ida_volta}
SUAVE = .55                      # quanto do vai e volta da câmera do Neymar fica (1 = igual à medida)

# abertura: um cosseno só, vai, vira e volta de trás pra frente. Sem patamar: patamar = "travadão"
VIRA, RITMO, CURSO = 1.45, 54, .90   # quando vira (s), velocidade (graus/s; menor = volta mais lenta), quanto do clipe percorre
def ABRE(t): return 1 - CURSO * (.5 - .5 * math.cos(math.radians(min(180, RITMO * abs(t - VIRA)))))
def mira(s): return -.108 * (1 - s) ** 3, .100 * (1 - s) ** 2      # o recorte acompanha o rosto

@functools.lru_cache(None)
def passo_igual(nome):
    """o clipe tem passos desiguais entre quadros: distribui pelo movimento real, não pelo número do quadro"""
    q = [cv2.resize(x, (216, 216), interpolation=cv2.INTER_AREA).astype(np.float32) for x in fonte(nome)]
    d = np.array([np.abs(a - b).mean() for a, b in zip(q, q[1:])]); base = cv2.GaussianBlur(d[None].astype(np.float32), (0, 0), 4)[0]
    w = np.concatenate([[0], np.cumsum(d / base)]); return w / w[-1], np.linspace(0, 1, len(q))

def cena(nome, a):
    q = fonte(nome); s = float(np.interp(ABRE(a), *passo_igual(nome))) if nome == 'abre' else float(VOLTA[nome](a)) if nome in VOLTA else float(np.interp(a / P, U, IV)) if nome != 'vira' else a / .95
    return quadro(nome, int(round(np.clip(s, 0, 1) * (len(q) - 1.01) * 1000)))

@functools.lru_cache(None)
def curva(nome):
    m = np.array(MOV[nome]); t = m[:, 0]
    for k in (1, 2, 3, 4, 7):                           # tira o tremido da medida sem mexer nas pontas
        v = m[:, k].copy(); m[1:-1, k] = v[:-2] * .22 + v[1:-1] * .56 + v[2:] * .22
    i = int(nome[1]) if nome[0] == 'c' else None
    if i is not None: t = (t - CORTE[i]) / (CORTE[i + 1] - CORTE[i]) * P
    v = m[:, 1:8].copy()
    if i is not None:                                   # mesmo desenho, mais curto e sem quina
        v[:, 0] = 1 + (v[:, 0] - 1) * SUAVE; v[:, 1:4] *= SUAVE; v[:, 4:6] *= .8
        d = np.exp(-((t[:, None] - t[None]) / .032) ** 2 / 2); v[:, :4] = (d / d.sum(1, keepdims=True)) @ v[:, :4]
    return t[0], t[-1], PchipInterpolator(t, v)
def mov(nome, x):
    a, b, f = curva(nome); v = f(np.clip(x, a, b))
    if x < a: v = v + f.derivative()(a) * (x - a) * .6      # meio quadro antes da 1a medida
    if x > b: v = v + f.derivative()(b) * (x - b) * .6
    v[4:6] = np.maximum(v[4:6], 0); return v

GX, GY = np.meshgrid((np.arange(N, dtype=np.float32) + .5) / N - .5, (np.arange(N, dtype=np.float32) + .5) / N - .5)
def camera(nome, img, esc=1, rot=0, dx=0, dy=0, onda=0, fase=0, sy=1, cinza=None):
    """img no recorte da cena; bordas espelhadas. sy<1 = tomba no eixo x e mostra o fundo cinza"""
    cx, cy, lado = CENAS[nome][3]; l = img.shape[0]; r = math.radians(rot); c, s = math.cos(r), math.sin(r)
    x, y = GX - dx, GY - dy
    X, Y = (c * x + s * y) / esc, (-s * x + c * y) / esc / sy
    fora = np.clip((np.abs(Y) - .5) * N * sy + .5, 0, 1)[..., None] if cinza is not None else None
    if onda: X = X + onda / N * np.sin(Y * 11 + fase); Y = Y + onda / N * np.sin(X * 9 + fase * 1.3)
    mx, my = ((cx + X * lado) * l - .5).astype(np.float32), ((cy + Y * lado) * l - .5).astype(np.float32)
    o = cv2.remap(img, mx, my, cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT_101).astype(np.float32)
    return o if fora is None else o * (1 - fora) + cinza * fora

def risco(o, px, ang=0):
    if px < 2: return o
    n = int(px) | 1; k = np.zeros((n, n), np.float32); c = n // 2
    a = math.radians(ang); d = (math.cos(a) * c, math.sin(a) * c)
    cv2.line(k, (round(c - d[0]), round(c - d[1])), (round(c + d[0]), round(c + d[1])), 1, 1)
    return cv2.filter2D(o, -1, k / k.sum(), borderType=cv2.BORDER_REFLECT_101)
def foco(o, s):
    if s < .5: return o
    if s > 7:
        p = cv2.resize(o, (N // 4, N // 4), interpolation=cv2.INTER_AREA); return cv2.resize(cv2.GaussianBlur(p, (0, 0), s / 4), (N, N), interpolation=cv2.INTER_CUBIC)
    return cv2.GaussianBlur(o, (0, 0), s)
def raio(o, f):
    if f < .004: return o
    a = np.zeros_like(o)
    for z in np.linspace(1, 1 + f, 24): a += cv2.warpAffine(o, cv2.getRotationMatrix2D((N / 2, N * .45), f * 8 * (z - 1) / f, z), (N, N), borderMode=cv2.BORDER_REFLECT_101)
    return a / 24

CURVA = np.arange(256) / 255.
def lut(gama):
    x = CURVA ** (1 / gama); s = x + .10 * np.sin(2 * np.pi * (x - .5)) * .5   # S suave: pretos descem, brancos sobem
    return np.clip(s * 255, 0, 255).astype(np.float32)
@functools.lru_cache(None)
def LUT(g): return lut(g)
def cor(nome, o):
    g, sat, calor = CENAS[nome][4]; o = np.clip(o, 0, 255)
    i = o.astype(np.uint8); fr = o - i; t = LUT(g); o = t[i] + fr * (t[np.minimum(i.astype(np.int32) + 1, 255)] - t[i])
    y = (o @ np.float32([.114, .587, .299]))[..., None]; o = y + (o - y) * sat
    return o + np.float32([-calor, 0, calor])

@functools.lru_cache(None)
def texto():
    f = None
    for p in ('/usr/share/fonts/truetype/liberation/LiberationSans-Italic.ttf',):
        if os.path.exists(p): f = ImageFont.truetype(p, 37)
    im = lambda s, x: (lambda i: (ImageDraw.Draw(i).text((x, 520), s, 255, f), np.asarray(i, np.float32)[..., None] / 255)[1])(Image.new('L', (N, N)))
    x0 = (N - f.getlength('bare minimum :)')) / 2
    return [im('bare', x0), im('minimum', x0 + f.getlength('bare ')), im(':)', x0 + f.getlength('bare minimum '))]
VIN = np.clip((np.hypot(GX, GY) - .28) / .45, 0, 1)[..., None].astype(np.float32)

def borra(o, bx, by):
    bx, by = bx * N, by * N
    if max(bx, by) < .8: return o
    bx, by = max(bx, .3), max(by, .3)
    if min(bx, by) > 7:
        p = cv2.resize(o, (N // 4, N // 4), interpolation=cv2.INTER_AREA); return cv2.resize(cv2.GaussianBlur(p, (0, 0), sigmaX=bx / 4, sigmaY=by / 4, borderType=cv2.BORDER_REFLECT_101), (N, N), interpolation=cv2.INTER_CUBIC)
    return cv2.GaussianBlur(o, (0, 0), sigmaX=bx, sigmaY=by, borderType=cv2.BORDER_REFLECT_101)

T = lambda x, xs, ys: float(np.interp(x, xs, ys))
def faixa(o, alt, ang, cz):
    """janela inclinada que fecha: a cena fica em pé, a faixa gira por cima e o resto é cinza"""
    r = math.radians(ang); d = np.abs(-GX * math.sin(r) + GY * math.cos(r)) - alt / 2 * math.cos(r)
    m = np.clip(d * N / 3 + .5, 0, 1)[..., None]; f = cz + 26 * (GY[..., None] * -1) ; return o * (1 - m) + f * m

def plano(nome, a, r):
    """um plano do loop: a = s desde o corte, r = s até o próximo. O movimento é o medido no Neymar"""
    e, g, dx, dy, bx, by, luz = mov(nome, a); e *= 1 + .045 * a / P; sy = 1; onda = 0   # avanço constante: nunca para no meio
    if nome == 'c0': onda = 26 * math.exp(-a / .055)
    if nome == 'c1': sy = T(r, [.02, .035, .07, .10, .15], [.50, .55, .85, .97, 1])
    if nome == 'c2': sy = T(a, [0, .03, .06, .09, .125], [.45, .60, .82, .94, 1])
    o = cor(nome, camera(nome, cena(nome, a), e, g, dx, dy, onda, a * 40, sy)) * luz
    o = borra(o, bx, by)
    if nome == 'c0' and r < .265:                       # porta preta abre no meio, as metades andam pra fora
        w = int(N / 2 * T(r, [0, .02, .05, .085, .12, .15, .185, .22, .265], [.29, .25, .19, .13, .09, .06, .035, .014, 0])); h = N // 2; n = np.zeros_like(o)
        if w: n[:, :h - w] = o[:, w:h]; n[:, h + w:] = o[:, h:N - w]; o = n
    if nome == 'c1':
        if a < .40:                                     # faixa que alarga até encher
            w = N / 2 * T(a, [0, .017, .05, .084, .118, .15, .185, .22, .25, .29, .35, .40], [.32, .40, .61, .70, .745, .79, .83, .87, .92, .95, .985, 1.01])
            o = o * np.clip(w - np.abs(np.arange(N) + .5 - N / 2) + .5, 0, 1)[None, :, None].astype(np.float32)
        if r < .16: o = faixa(risco(o, 110 * quad(1 - r / .08)), T(r, [0, .035, .07, .10, .135, .16], [.30, .50, .72, 1.04, 1.26, 1.5]), -T(r, [0, .035, .07, .10, .135, .16], [2, 8, 14, 20, 24, 27]), T(r, [0, .035, .07, .13], [225, 190, 125, 95]))
        if r < .035: o = o + (248 - o) * float(ss(1 - r / .035))
    if nome == 'c2':
        if a < .26: o = faixa(o, T(a, [0, .03, .063, .096, .13, .163, .20, .26], [.10, .38, .62, .82, 1.0, 1.15, 1.32, 1.6]), T(a, [0, .03, .063, .096, .13, .163, .20, .26], [2, 6, 12, 17, 22, 27, 31, 34]), T(a, [0, .03, .063, .12, .2], [235, 165, 120, 85, 65]))
        o = o + (250 - o) * float(1 - ss((a - .012) / .022))
    if nome == 'c6': o = raio(o, .16 * quad(1 - r / .10))
    if nome == 'c7': o = raio(o, .26 * quad(1 - r / .12))
    return o

def bruto(t):
    if t >= FIM: return np.zeros((N, N, 3), np.float32)
    if t < C0:
        o = cena('abre', t)
        if t < HIT:
            q = quad(1 - (HIT - t) / .10); mx, my = mira(ABRE(t)); o = cor('abre', camera('abre', o, 1.02 + .05 * t / HIT, 1.1 * math.sin((t - VIRA) * 1.1), mx, my)) * (1 - .55 * q)
        else:
            e, g, dx, dy, bx, by, luz = mov('hit', t + .001); o = borra(cor('abre', camera('abre', o, e * 1.29, g, dx + mira(ABRE(t))[0] * 1.2, dy + mira(ABRE(t))[1] * 1.0)) * luz, bx, by)
        f = float(ss((t - 4.00) / .42))
        if f > 0:
            e, g, dx, dy, bx, by, luz = mov('fus', t); b = cor('vira', camera('vira', cena('vira', t - 4.0), e, g, dx, dy)) * (luz if t > 4.6 else max(luz, .9))
            r = C0 - t
            if r < .14: y = (b @ np.float32([.114, .587, .299]))[..., None]; b = b + (y - b) * .85 * float(ss(1 - r / .14)); b = borra(b, bx, by)
            o = o * (1 - f) + b * f
        if t > HIT:
            o = o * (1 - .25 * VIN * ss((t - HIT) / .3)); sai = 1 - .55 * ss((t - C0 + .13) / .13)
            for m, ti in zip(texto(), (3.64, 4.02, 4.42)):
                k = m * float(.92 * ss((t - ti) / .13) * sai); o = o * (1 - k) + 250 * k
        return o
    k = int((t - C0) / P); k = min(k, 15); a = t - G(k - 2); r = G(k - 1) - t; nome = LOOP[k % 8]
    o = plano(nome, a, r)
    if nome == 'c2' and r < .20:                        # a próxima invade pelas partes claras e está inteira no corte
        e, g, dx, dy = mov('c3', 0)[:4]; b = cor('c3', camera('c3', cena('c3', 0), e, g, dx, dy)); y = cv2.GaussianBlur(b @ np.float32([.114, .587, .299]), (0, 0), 1.2)
        m = np.clip((y - (250 - 285 * (1 - r / .20) ** .8)) / 22, 0, 1)[..., None]; o = o * (1 - m) + b * m
    return o

def final(t):
    # obturador: soma instantes só onde a câmera corre
    if t < C0: perto = abs(t - HIT) < .10
    else: x = (t - C0) % P; perto = x < .12 or x > P - .13
    n = 5 if perto and t < FIM else 1
    o = sum(bruto(max(0, t + (j / n - .5 + .5 / n) * 1.0 / FPS) if n > 1 and int((t - C0) / P) == int((t + .5 / FPS - C0) / P) == int((t - .5 / FPS - C0) / P) else t) for j in range(n)) / n if n > 1 else bruto(t)
    if t >= FIM: return np.zeros((N, N, 3), np.uint8)
    o = np.clip(o, 0, 255)
    p = cv2.resize(o, (270, 270), interpolation=cv2.INTER_AREA); b = cv2.resize(cv2.GaussianBlur(np.clip(p - 178, 0, 255), (0, 0), 9), (N, N))
    o = o + .22 * b                                     # brilho liso
    o = o + .34 * (o - cv2.GaussianBlur(o, (0, 0), 1.3))  # nitidez
    o += np.random.default_rng(int(t * 6000)).normal(0, 1.1, (N, N, 1)).astype(np.float32)   # evita faixa no degradê
    return np.clip(o, 0, 255).astype(np.uint8)

if __name__ == '__main__':
    if sys.argv[1] == 'folha':
        t0, t1, p = map(float, sys.argv[2:5]); L = []
        for t in np.arange(t0, t1, p):
            i = cv2.resize(final(t), (270, 270), interpolation=cv2.INTER_AREA); cv2.putText(i, f'{t:.3f}', (6, 22), 0, .6, (0, 255, 255), 2); L.append(i)
        while len(L) % 7: L.append(np.zeros_like(L[0]))
        cv2.imwrite(sys.argv[5], np.vstack([np.hstack(L[i:i + 7]) for i in range(0, len(L), 7)]), [1, 88])
    elif sys.argv[1] == 'parte':
        i, j = int(sys.argv[2]), int(sys.argv[3])
        x = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{N}x{N}', '-r', str(FPS), '-i', '-', '-vf', 'scale=out_color_matrix=bt709:out_range=tv', '-c:v', 'libx264', '-preset', 'fast', '-crf', '8', '-pix_fmt', 'yuv420p', sys.argv[4]], stdin=-1)
        for n in range(i, j): x.stdin.write(final(n / FPS).tobytes())
        x.stdin.close(); sys.exit(x.wait())
    else:                                               # render: 8 partes, 4 por vez; o 2º loop também é renderizado
        T = round(DUR * FPS); b = np.linspace(0, T, 9).astype(int); fila = list(range(8)); vivos = []
        while fila or vivos:
            while fila and len(vivos) < 4:
                z = fila.pop(0); vivos.append(subprocess.Popen([sys.executable, __file__, 'parte', str(b[z]), str(b[z + 1]), f'{K}/p{z}.mp4']))
            if vivos.pop(0).wait(): sys.exit('parte falhou')
        open(f'{K}/l.txt', 'w').write(''.join(f"file '{K}/p{z}.mp4'\n" for z in range(8)))
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', f'{K}/l.txt', '-i', f'{K}/ref/ref.wav', '-t', str(DUR), '-af', f'afade=t=out:st={DUR-.35:.2f}:d=0.35', '-c:v', 'libx264', '-preset', 'slow', '-crf', '15', '-maxrate', '30M', '-bufsize', '40M', '-pix_fmt', 'yuv420p', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-c:a', 'aac', '-b:a', '256k', '-movflags', '+faststart', sys.argv[2]], check=True)
