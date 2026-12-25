"""BMW M4 "o carro toca Jingle Bell": edit de Natal 9:16, 30 qps, 540 quadros. Roda na pasta de trabalho n/ (a/*.jpg, font/Pacifico.ttf).
As cores do pisca-pisca são separadas (vermelho, verde, azul, amarelo da árvore, branco do farol) e cada uma liga quando a música manda.
  python3 edit.py A B PASSO     (SAIDA=pasta, SUB=2 pra prévia)"""
import cv2, numpy as np, sys, os, functools
from PIL import Image, ImageDraw, ImageFont
cv2.setNumThreads(1)
W, H, N = 1080, 1920, 540
SUB = int(os.environ.get('SUB', 9))
sm = lambda x: (lambda t: t*t*(3-2*t))(np.clip(x, 0, 1))
lerp = lambda a, b, t: a+(b-a)*t
dec = lambda f, a, tau: float(np.exp(-(f-a)/tau)) if f >= a else 0.
K = [234, 257, 265, 280, 310, 325, 332, 354, 377, 385, 400, 430, 445, 452, 474, 497, 505]      # pancadas
FORCA = dict(r=1.75, g=2.3, b=.95, y=1.1, w=1)      # azul da câmera é muito mais forte que o verde
NOTA = [(4, 'r'), (17, 'g'), (31, 'b'), (45, 'r'), (60, 'y'), (69, 'g'), (84, 'r'), (98, 'b'), (113, 'y')]   # melodia do começo
TIQUE = [(118, 'r'), (134, 'g'), (149, 'r'), (163, 'g'), (177, 'b')]
YY, XX = np.mgrid[0:H, 0:W].astype(np.float32)
VIN = (1-.35*np.clip(np.hypot((XX/W-.5)*1.1, (YY/H-.5)*.9)*2-.55, 0, 1)**2)[..., None]
# ---------- fonte ----------
@functools.lru_cache(4)
def ler(n): return cv2.imread(f'a/{n:05d}.jpg')
@functools.lru_cache(3)
def fluxo(a):
    g = [cv2.resize(cv2.imread(f'a/{n:05d}.jpg', 0), (270, 480), interpolation=3) for n in (a, a+1)]; d = cv2.DISOpticalFlow_create(2)
    return [cv2.resize(d.calc(g[i], g[1-i], None), (W, H))*4 for i in (0, 1)]
def fonte(s):
    s = float(s); a = int(np.floor(s+1e-6)); t = s-a
    if t < .04: return ler(a)
    if t > .96: return ler(a+1)
    F, B = fluxo(a); p = cv2.remap(ler(a), XX-t*F[..., 0], YY-t*F[..., 1], 1, borderMode=2); q = cv2.remap(ler(a+1), XX-(1-t)*B[..., 0], YY-(1-t)*B[..., 1], 1, borderMode=2)
    return cv2.addWeighted(p, 1-t, q, t, 0)
# ---------- luzes ----------
def luzes(x, g):
    """x: imagem 0-255; g: ganho de cada cor. O que não é lâmpada fica quase apagado."""
    b, v, r = x[..., 0], x[..., 1], x[..., 2]; mx = x.max(2); mn = x.min(2); s = (mx-mn)/(mx+12)
    amar = sm((np.minimum(r, v)-b*1.25)/40)*sm((v/(r+1)-.62)/.15); bran = sm((mn-120)/70)*sm((.42-s)/.2)
    m = cv2.erode(cv2.resize(bran.astype(np.float32), (W//2, H//2)), np.ones((5, 5)))      # só branco grande (farol, poste); miolo de lâmpada pequena fica de fora
    bran = np.clip(cv2.resize(cv2.GaussianBlur(cv2.dilate(m, cv2.getStructuringElement(2, (23, 23))), (0, 0), 3), (W, H))*1.2, 0, 1)
    x0 = x; x = cv2.GaussianBlur(x, (0, 0), 2.5); b, v, r = x[..., 0], x[..., 1], x[..., 2]; mx = x.max(2)
    cor = np.dstack([r, v, b]); q = np.maximum(cor/(mx[..., None]+1)-.62, 0)**1.3; q /= q.sum(2, keepdims=True)+1e-4
    resto = (1-amar)*(1-bran)
    G = resto*(q[..., 0]*g['r']+q[..., 1]*g['g']+q[..., 2]*g['b'])+amar*g['y']+bran*g['w']
    G = cv2.GaussianBlur(G.astype(np.float32), (0, 0), 1.4)[..., None]
    y = np.maximum(x0-7, 0)*1.12*G; l = y.mean(2, keepdims=True); return np.maximum(l+(y-l)*1.22, 0)
def halo(y, k):
    p = cv2.resize(np.float32(np.maximum(y-50, 0)), (270, 480), interpolation=3)
    h = cv2.GaussianBlur(p, (0, 0), 4)*.55+cv2.GaussianBlur(p, (0, 0), 16)*.75+cv2.GaussianBlur(p, (0, 0), 45)*.6
    return y+cv2.resize(h, (W, H), interpolation=1)*k
def ganhos(f):
    g = dict(r=.05, g=.05, b=.03, y=.03, w=.02)
    if f < 118:                                    # cada nota acende uma cor e ela fica respirando
        for t, c in NOTA:
            if f >= t: g[c] = max(g[c], FORCA[c]*(.36*np.exp(-(f-t)/60)+.95*dec(f, t, 9)*sm((f-t+1)/2)))
        k = 1-sm((f-108)/9); return {c: v*max(k, .12) for c, v in g.items()}
    if f < 187:
        for t, c in TIQUE: g[c] = max(g[c], FORCA[c]*1.35*dec(f, t, 6))
        return g
    if f < 222:                                    # os faróis abrem
        a = max(1.1*dec(f, 187, 6), 1.1*dec(f, 192, 9), 1.5*dec(f, 207, 6)); g.update(w=a, b=.75*a, r=.25*a, g=.25*a, y=1.1*dec(f, 207, 7)); return g
    if f < 234 or 463 <= f < 474: return dict.fromkeys(g, 0.)
    k = max(t for t in K if t <= f); p = dec(f, k, 3.5); i = int((f-k)/3.75) % 3
    so2 = k in (325, 445)                          # nestas batidas só verde e vermelho
    for j, c in enumerate('rgb'): g[c] = (.5+.62*(i == j)+.42*p)*(1.25 if c == 'g' else 1)
    if so2: g['b'] = .2; i = int((f-k)/3.75) % 2; g['r'] = .5+1.2*(i == 0)+.35*p; g['g'] = .5+1.8*(i == 1)+.5*p
    g['y'] = .8+.35*p; g['w'] = .65+.3*p
    if f >= 505:
        o = 1-sm((f-515)/14); g = {c: v*o for c, v in g.items()}
        g['y'] *= .6+.4*o
    return g
# ---------- planos: a, b, fonte, câmera (centro x, centro y, zoom, giro) ----------
def reta(a, b, s0, s1): return lambda f: lerp(s0, s1, np.clip((f-a)/(b-a), 0, 1))
def pts(*p): return lambda f: float(np.interp(f, [q[0] for q in p], [q[1] for q in p]))
def soco(t):
    k = [q for q in K if q <= t]; return 1+(.10 if k and k[-1] in (234, 280, 354, 400, 474) else .06)*dec(t, k[-1], 2.6) if k else 1
u_ = lambda t, a, b: np.clip((t-a)/(b-a), 0, 1)
PL = [(0, 60, reta(0, 60, 466, 494), lambda t: (520, 985, lerp(1.22, 1.42, u_(t, 0, 60)), 0)),
      (60, 118, reta(60, 118, 570, 596), lambda t: (540, 900, lerp(1.30, 1.55, u_(t, 60, 118)), 0)),
      (118, 134, reta(118, 134, 364, 372), lambda t: (620, 960, 1.12, -4)),
      (134, 149, reta(134, 149, 260, 263), lambda t: (560, 940, 1.05, 5)),
      (149, 163, reta(149, 163, 150, 153), lambda t: (540, 960, 1.0, 0)),
      (163, 177, reta(163, 177, 402, 405), lambda t: (540, 960, 1.05, 0)),
      (177, 187, reta(177, 187, 204, 206), lambda t: (540, 960, 1.05, 0)),
      (187, 234, reta(187, 222, 552, 564), lambda t: (545, 1010, lerp(1.5, 1.66, u_(t, 187, 222)), 0)),
      (234, 257, reta(234, 257, 447, 460), lambda t: (520, 985, lerp(1.34, 1.22, u_(t, 234, 257))*soco(t), 0)),
      (257, 280, pts((257, 138), (264, 145), (269, 152.5), (280, 157)), lambda t: (540, 960, soco(t), 0)),
      (280, 310, pts((280, 172), (296, 186), (310, 195)), lambda t: (540, 960, soco(t)*lerp(1.0, 1.02, u_(t, 280, 310)), 0)),
      (310, 332, reta(310, 332, 205, 221), lambda t: (540, 960, soco(t), 0)),
      (332, 354, reta(332, 354, 410, 429), lambda t: (540, 960, soco(t)*1.02, 0)),
      (354, 377, reta(354, 377, 230, 253), lambda t: (520, 985, lerp(1.35, 1.48, u_(t, 354, 377))*soco(t), 0)),
      (377, 385, reta(377, 385, 258, 263), lambda t: (540, 960, soco(t), 0)),
      (385, 400, reta(385, 400, 266, 279), lambda t: (540, 960, soco(t), 0)),
      (400, 430, reta(400, 430, 361, 387), lambda t: (540, 960, soco(t), 0)),
      (430, 452, reta(430, 452, 500, 513), lambda t: (560, 985, lerp(1.25, 1.35, u_(t, 430, 452))*soco(t), 0)),
      (452, 474, reta(452, 463, 570, 580), lambda t: (540, 900, 1.35*soco(t), 0)),
      (474, 541, reta(474, 536, 602, 640), lambda t: (540, 960, lerp(1.0, 1.05, u_(t, 474, 540))*soco(t), 0))]
def mat(c, f):
    x, y, z, a = c; k = max([t for t in K if t <= f], default=-99); j = 13*dec(f, k, 3)
    hx, hy = W/2/z, H/2/z; x, y = np.clip(x, hx, W-hx), np.clip(y, hy, H-hy)       # nunca mostra fora do quadro
    M = cv2.getRotationMatrix2D((float(x), float(y)), a, z*(1.10 if a else 1)); M[0, 2] += W/2-x+j*np.sin(f*2.7); M[1, 2] += H/2-y+j*np.cos(f*3.3); return M
def plano(f):
    a, b, s, cam = [p for p in PL if p[0] <= f][-1]; im = np.float32(fonte(s(f))); n = SUB if f in range(a, a+4) or any(0 <= f-k < 5 for k in K) else 1; ac = 0
    for i in range(n):
        t = f+((i+.5)/n-.5)*.7 if n > 1 else f; t = np.clip(t, a, b-.01); ac = ac+cv2.warpAffine(im, mat(cam(t), t), (W, H), flags=2 if n == 1 else 1, borderMode=4)
    return np.clip(ac/n, 0, 255)
# ---------- neve ----------
R = np.random.default_rng(25); NV = 330
P = dict(x=R.uniform(-.1, 1.1, NV), y=R.uniform(0, 1.1, NV), z=np.sort(R.uniform(0, 1, NV)**2.2), f=R.uniform(0, 6.28, NV))
def vel(f): return .06 if (222 <= f < 234 or 463 <= f < 474) else 1+(2.6*dec(f, max([t for t in K if t <= f], default=-99), 5) if f >= 234 else 0)
TN = np.concatenate([[0], np.cumsum([vel(f) for f in range(N+2)])])
def neve(f):
    T = float(np.interp(f, np.arange(len(TN)), TN)); c = [np.zeros((H//2, W//2), np.float32) for _ in range(3)]; v = vel(f)
    for x, y, z, p in zip(P['x'], P['y'], P['z'], P['f']):
        s = .0022+.0085*z; yy = (y+T*s) % 1.1-.05; xx = (x+.02*np.sin(T*.03+p)*(1+z)-T*s*.18+.1) % 1.2-.1; r = .7+1.5*z if z < .55 else 2.0+2.6*(z-.55)/.45 if z < .95 else 11+16*(z-.95)/.05
        i = 0 if z < .55 else 1 if z < .95 else 2; dy = v*s*H/2*.13; a = (int(xx*W/2*8), int((yy*H/2-dy)*8)); b = (int((xx*W/2-dy*.18)*8), int((yy*H/2+dy)*8))
        if i == 2: cv2.circle(c[2], b, int(r*8), .075, -1, 16, 3)
        else: cv2.line(c[i], a, b, (.45+.4*z) if i == 0 else .55, max(1, int(r*(1 if i == 0 else 1.3))), 16, 3)
    m = c[0]+cv2.GaussianBlur(c[1], (0, 0), 1.3)+cv2.GaussianBlur(c[2], (0, 0), 5); return cv2.resize(m, (W, H), interpolation=1)[..., None]
# ---------- "Feliz Natal" em lâmpadas ----------
CB = {'r': (40, 40, 255), 'g': (90, 235, 40), 'b': (255, 110, 40), 'y': (60, 200, 255)}
def afinar(m):
    """linha central da letra (Zhang-Suen)"""
    m = (m > 0).astype(np.uint8)
    while True:
        n0 = m.sum()
        for k in (0, 1):
            q = [np.roll(m, d, (0, 1)) for d in ((1, 0), (1, -1), (0, -1), (-1, -1), (-1, 0), (-1, 1), (0, 1), (1, 1))]; B = sum(q); A = sum((q[i] == 0) & (q[(i+1) % 8] == 1) for i in range(8))
            c = (q[0]*q[2]*q[4] == 0) & (q[2]*q[4]*q[6] == 0) if k == 0 else (q[0]*q[2]*q[6] == 0) & (q[0]*q[4]*q[6] == 0); m[(m == 1) & (B >= 2) & (B <= 6) & (A == 1) & c] = 0
        if m.sum() == n0: return m
@functools.lru_cache(1)
def letreiro():
    out = []
    for txt, cy in (('Feliz', 270), ('Natal', 560)):
        im = Image.new('L', (W, 700), 0); d = ImageDraw.Draw(im); F = ImageFont.truetype('font/Pacifico.ttf', 330); bb = d.textbbox((0, 0), txt, font=F); d.text(((W-bb[2]-bb[0])/2, 350-(bb[1]+bb[3])/2), txt, 255, font=F)
        e = afinar(np.array(im) > 127); yy, xx = np.nonzero(e); o = np.argsort(xx+.25*yy); P_ = np.stack([xx, yy], 1)[o].astype(float); L = []
        while len(P_): q = P_[0]; L.append(q); P_ = P_[np.hypot(*(P_-q).T) > 21]
        out.append((np.array(L)+[0, cy-350], cv2.GaussianBlur(cv2.dilate(e*255, np.ones((3, 3))), (0, 0), .8), cy))
    return out
def texto(f):
    y = np.zeros((H, W, 3), np.float32); some = 1-sm((f-528)/9); fl = dec(f, 505, 6)
    for (L, fio, cy), t0, c in zip(letreiro(), (474, 497), ('r', 'g')):
        if f < t0: continue
        a0, a1 = max(0, cy-350), cy+350; k = np.array(CB[c], float); u = sm((f-t0+1)/10); y[a0:a1] += fio[a0-(cy-350):][..., None]/255*k*.35*u
        for i, (px, py) in enumerate(L):
            if i > len(L)*u: break
            a = min(.85+.3*((i+f//4) % 3 == 0)+.5*fl, 1.4); o = (int(px*8), int(py*8)); cv2.circle(y, o, 72, tuple(np.minimum(k*a, 255)), -1, 16, 3); cv2.circle(y, o, 34, tuple(np.minimum(k*a+150*a, 255)), -1, 16, 3)
    return y*some
def nariz(f, x, y, liga):                          # o Rudolph: uma luz vermelha sozinha no escuro
    a = max(1.2*dec(f, t, 5) for t in liga); d = np.hypot(XX-x, YY-y); return (np.exp(-(d/11)**2)[..., None]*np.float32([150, 150, 255])+np.exp(-(d/38)**2)[..., None]*np.float32([20, 20, 230]))*a
def render(f):
    escuro = 222 <= f < 234 or 463 <= f < 474
    y = np.zeros((H, W, 3), np.float32)
    if not escuro: y = luzes(plano(f), ganhos(f))
    if escuro: y = nariz(f, 540, 1000, (225,) if f < 300 else (465,))
    if f >= 474: y = np.maximum(y, texto(f))
    k = max([t for t in K if t <= f], default=-99); p = dec(f, k, 2.2)
    y = halo(y, .8+.25*p)
    luz = .30+.70*min(1, float(y.mean())/26); fim = 1-sm((f-526)/12); ini = sm(f/12)
    if p > .08 and not escuro:
        d = int(round(9*p)); c = np.arange(W); y = np.dstack([y[:, np.maximum(c-d, 0), 0], y[..., 1], y[:, np.minimum(c+d, W-1), 2]])+16*p**2
    y = y+neve(f)*np.float32([255, 240, 228])*(1-y/300).clip(0, 1)*luz*(.9)*fim*ini
    y = np.where(y > 205, 205+50*(1-np.exp(-(y-205)/50)), y)*VIN
    y = y+cv2.resize(np.random.default_rng(f).normal(0, 1.5, (H//2, W//2)).astype(np.float32), (W, H))[..., None]*fim
    return np.clip(y, 0, 255).astype(np.uint8)
if __name__ == '__main__':
    S = os.environ.get('SAIDA', 'out'); os.makedirs(S, exist_ok=True); a, b, p = map(int, sys.argv[1:4])
    for f in range(a, b, p): cv2.imwrite(f'{S}/{f:05d}.png', render(f), [16, 1])
