#!/usr/bin/env python3
"""KATSEYE "bare minimum :)" (30/12/2026). Gestos e tempos medidos quadro a quadro na referência.
K=<pasta fora do repo, com src/ e ref/ref.wav> python3 edit.py folha t0 t1 passo saida.jpg | render saida.mp4
"""
import os, sys, math, subprocess, functools
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont
cv2.setNumThreads(1)
K = os.environ['K']; N = 1080; FPS = 60
P = 0.7042                       # 2 batidas (170,4 bpm)
def G(k): return 6.318 + k * P - 0.020   # bumbo k; a imagem chega ~1 quadro antes do som
HIT = 3.487 - 0.020              # pancada da voz que abre o texto
C0, FIM, DUR = G(-2), G(14), 17.05
# fonte, trecho (s), recorte (centro x, y, lado) no quadrado, cor (gama, saturação, calor)
CENAS = {
 'lara_i': ('lara1', 9.06, 11.56, (.46, .37, .70), (1.62, 1.14, 5)),
 'dani_a': ('dani2', 11.12, 11.82, (.60, .56, .80), (1.12, 1.10, 1)),
 'dani':   ('dani2', 9.98, 10.72, (.585, .47, .56), (1.12, 1.10, 1)),
 'yoon':   ('yoon2', 4.58, 5.42, (.56, .45, .86), (1.02, 1.08, 0)),
 'megan':  ('megan2', 4.17, 5.02, (.50, .36, .62), (1.02, 1.12, 1)),
 'lara':   ('lara2', 4.50, 5.20, (.57, .37, .74), (1.10, .90, 2)),
 'gap':    ('grupo3', 10.74, 11.60, (.53, .50, .94), (.98, 1.12, 1)),
 'manon':  ('manon2', 6.17, 7.02, (.51, .42, .80), (.80, .92, 0)),
 'sophia': ('sophia1', 16.42, 17.27, (.50, .56, .84), (1.0, .92, 1)),
 'gnarly': ('grupo6', 2.68, 3.42, (.52, .50, .92), (1.05, 1.02, 0)),
}
LOOP = ['dani', 'yoon', 'megan', 'lara', 'gap', 'manon', 'sophia', 'gnarly']
#            escala inicial, giro, dx, dy, desfoque, risco horizontal, onda (px)
CHEGA = {'dani': (.78, 1.5, 0, -.02, 20, 0, 34), 'yoon': (1.10, 0, 0, .02, 24, 0, 0), 'megan': (.96, 0, 0, 0, 14, 0, 0),
         'lara': (.86, 0, -.01, -.03, 24, 0, 0), 'gap': (1.15, -3, .01, .04, 26, 0, 0), 'manon': (.95, .4, .03, -.02, 8, 210, 0),
         'sophia': (1.09, -.7, .04, .04, 24, 0, 0), 'gnarly': (1.05, -5, .01, .01, 10, 170, 0)}
SAI = {'dani': 'porta', 'yoon': 'rola', 'megan': 'luma', 'lara': 'cai', 'gap': 'lado', 'manon': 'cai', 'sophia': 'lado', 'gnarly': 'raio'}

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
    if f < .04: return q[i]
    if f > .96: return q[i + 1]
    ab, ba = fluxo(nome, i); l = q[i].shape[0]
    gx, gy = np.meshgrid(np.arange(l, dtype=np.float32), np.arange(l, dtype=np.float32))
    A = cv2.remap(q[i], gx - f * ab[..., 0], gy - f * ab[..., 1], 1, borderMode=cv2.BORDER_REPLICATE).astype(np.float32)
    B = cv2.remap(q[i + 1], gx - (1 - f) * ba[..., 0], gy - (1 - f) * ba[..., 1], 1, borderMode=cv2.BORDER_REPLICATE).astype(np.float32)
    dif = cv2.GaussianBlur(np.abs(A - B).max(2), (0, 0), 3); m = np.clip((dif - 14) / 26, 0, 1)[..., None]
    perto = A if f < .5 else B
    return np.clip((A * (1 - f) + B * f) * (1 - m) + perto * m, 0, 255).astype(np.uint8)

U = np.linspace(0, 1, 401); V = .55 + 1.7 * np.exp(-U / .13) + 1.0 * np.exp(-(1 - U) / .10)   # rápido no corte, lento no meio, acelera pra sair
IV = np.concatenate([[0], np.cumsum((V[1:] + V[:-1]) / 2)]); IV /= IV[-1]

def cena(nome, u, ritmo=True):
    q = fonte(nome); s = float(np.interp(u, U, IV)) if ritmo else u
    return quadro(nome, int(round(np.clip(s, 0, 1) * (len(q) - 1.01) * 1000)))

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
        if os.path.exists(p): f = ImageFont.truetype(p, 40)
    im = lambda s, x: (lambda i: (ImageDraw.Draw(i).text((x, 520), s, 255, f), np.asarray(i, np.float32)[..., None] / 255)[1])(Image.new('L', (N, N)))
    x0 = (N - f.getlength('bare minimum :)')) / 2
    return [im('bare', x0), im('minimum', x0 + f.getlength('bare ')), im(':)', x0 + f.getlength('bare minimum '))]
VIN = np.clip((np.hypot(GX, GY) - .28) / .45, 0, 1)[..., None].astype(np.float32)

def plano(nome, a, r, dur, t):
    """um plano do loop: a = s desde o corte, r = s até o próximo"""
    img = cena(nome, a / dur); e0, r0, x0, y0, bl, ri, on = CHEGA[nome]; g = SAI[nome]
    e = math.exp(-a / .058); q = quad(1 - r / .135); acaba = r < .135
    esc = 1 + (e0 - 1) * e + .035 * a / dur; rot = r0 * e; sy, cz = 1, None
    if nome == 'megan' and a < .5:                     # termina de rolar
        m = math.exp(-a / .062); sy = max(.02, 1 - .97 * m); rot = 15 * math.exp(-a / .10); cz = 215 - 150 * (1 - m); esc = 1.02 + .30 * math.exp(-a / .12)
    if g == 'rola' and r < .15:
        m = quad(1 - r / .15); sy = max(.03, 1 - m); rot = -13 * (1 - r / .15); cz = 70 + 150 * m; esc += .25 * m
    if acaba and g == 'lado': esc -= .07 * q
    if acaba and g == 'cai': esc -= .05 * q
    o = camera(nome, img, esc, rot, x0 * e, y0 * e, on * math.exp(-a / .045) if on else 0, a * 40, sy, cz)
    o = cor(nome, o) if cz is None else np.where(o == o, cor(nome, o), o)
    o = foco(o, bl * math.exp(-a / .043)); o = risco(o, ri * math.exp(-a / .036))
    o *= 1 + .22 * math.exp(-a / .07)
    if g == 'porta' and r < .235:                       # porta preta abre no meio, as metades andam pra fora
        m = ss(1 - r / .235) ** 1.2; w = int(.13 * N * m); h = N // 2; n = np.zeros_like(o)
        if w: n[:, :h - w] = o[:, w:h]; n[:, h + w:] = o[:, h:N - w]; o = n
    if acaba:
        if g == 'lado': o = risco(o, 150 * q)
        if g == 'cai': o = foco(risco(o, 34 * q, 60), 7 * q)
        if g == 'raio': o = raio(o, .34 * q)
        if g == 'rola': o = risco(o, 90 * q)
        if g != 'luma': o *= 1 - (.72 if g != 'rola' else .35) * ss(1 - r / .135)
    if nome == 'yoon' and a < .6:                       # faixa que alarga até encher
        w = N / 2 * min(1, 1.012 - .60 * math.exp(-a / .105)); m = np.clip(w - np.abs(np.arange(N) + .5 - N / 2) + .5, 0, 1); o = o * m[None, :, None].astype(np.float32)
    if nome == 'megan': o = o + (250 - o) * math.exp(-(a / .017) ** 2)
    if g == 'rola' and r < .02: o = o + (240 - o) * (1 - r / .02)
    return o

def bruto(t):
    if t >= FIM: return np.zeros((N, N, 3), np.float32)
    if t < C0:
        r = HIT - t; d = C0 + .02
        o = cena('lara_i', t / 4.40, False)
        if t < HIT:
            q = quad(1 - r / .10) if r < .10 else 0
            z = 1 + .11 * float(ss(t / HIT)); o = cor('lara_i', camera('lara_i', o, z, 0, 0, 0, 14 * q, t * 40)) * (1 - .58 * q)
        else:
            a = t - HIT; e = math.exp(-a / .075)
            z = 1.36 - .27 * e + .05 * a; o = cor('lara_i', camera('lara_i', o, z, .6 * e, 0, .055, 0))
            o = foco(o, 22 * math.exp(-a / .06)) * (1 + .25 * math.exp(-a / .09)) * (1 - .30 * float(ss((a - .1) / .5)))
        f = float(ss((t - 4.00) / .36))
        if f > 0:
            r = C0 - t; b = cena('dani_a', (t - 4.0) / (C0 - 4.0), False); q = quad(1 - r / .13) if r < .13 else 0
            b = cor('dani_a', camera('dani_a', b, 1.10 - .06 * (t - 4) - .14 * q))
            if q: y = (b @ np.float32([.114, .587, .299]))[..., None]; b = (b + (y - b) * .8 * q) * (1 - .55 * q)
            o = o * (1 - f) + b * f
        if t > HIT:
            o = o * (1 - .30 * VIN * ss((t - HIT) / .3)); sai = 1 - .7 * ss((t - C0 + .13) / .13)
            for m, ti in zip(texto(), (3.60, 4.02, 4.42)):
                k = m * float(.92 * ss((t - ti) / .13) * sai); o = o * (1 - k) + 250 * k
        return o
    k = int((t - C0) / P); k = min(k, 15); a = t - G(k - 2); r = G(k - 1) - t; nome = LOOP[k % 8]
    o = plano(nome, a, r, P, t)
    if SAI[nome] == 'luma' and r < .16:                 # a próxima aparece pelas partes claras primeiro
        n = LOOP[(k + 1) % 8]; b = cor(n, camera(n, cena(n, 0), .97)); y = cv2.GaussianBlur(b @ np.float32([.114, .587, .299]), (0, 0), 1.2)
        lim = 255 - 275 * float(ss(1 - r / .16)); m = np.clip((y - lim) / 22, 0, 1)[..., None]; o = o * (1 - m) + b * m * .9
    return o

def final(t):
    # obturador: soma instantes só onde a câmera corre
    if t < C0: perto = abs(t - HIT) < .10
    else: x = (t - C0) % P; perto = x < .12 or x > P - .13
    n = 5 if perto and t < FIM else 1
    o = sum(bruto(max(0, t + (j / n - .5 + .5 / n) * .85 / FPS) if n > 1 and int((t - C0) / P) == int((t + .5 / FPS - C0) / P) == int((t - .5 / FPS - C0) / P) else t) for j in range(n)) / n if n > 1 else bruto(t)
    if t >= FIM: return np.zeros((N, N, 3), np.uint8)
    o = np.clip(o, 0, 255)
    p = cv2.resize(o, (270, 270), interpolation=cv2.INTER_AREA); b = cv2.resize(cv2.GaussianBlur(np.clip(p - 178, 0, 255), (0, 0), 9), (N, N))
    o = o + .22 * b                                     # brilho liso
    o = o + .55 * (o - cv2.GaussianBlur(o, (0, 0), 1.3))  # nitidez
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
