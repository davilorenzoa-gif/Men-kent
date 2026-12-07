#!/usr/bin/env python3
"""Filme de viagem "Beto Carrero World — Uma viagem para guardar" (9:16, 1080x1920, 30 q/s).

Uso:
  python3 filme.py quadros 12.8,22.4,40.1        -> quadros soltos em <BASE>/teste/
  python3 filme.py render <ini> <fim> <saida.mp4> -> trecho do filme (quadros ini..fim-1)

Tudo é quadro a quadro: a abertura (mapa, avião, janela) vem renderizada do navegador (intro/quadros);
o resto é montado aqui com os vídeos e fotos originais.
"""
import math, os, subprocess, sys
import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFont

BASE = os.environ.get('BETO', os.path.expanduser('~/beto-trabalho'))   # pasta de trabalho, fora do repositório
W, H, FPS = 1080, 1920, 30
P, BEAT, OFF = 3.0, 0.434748, 0.22426          # a música entra em f = 3,0 s; 138 BPM


def B(k):
    return P + OFF + BEAT * k


def clamp(v, a=0.0, b=1.0):
    return max(a, min(b, v))


def lin(t, a, b):
    return clamp((t - a) / (b - a)) if b != a else float(t >= a)


def sm(t):
    return t * t * (3 - 2 * t)


def eio(t):
    return 4 * t ** 3 if t < .5 else 1 - (-2 * t + 2) ** 3 / 2


def eoc(t):
    return 1 - (1 - t) ** 3


def eic(t):
    return t ** 3


def mix(a, b, t):
    return a + (b - a) * t


cv2.setNumThreads(2)

# ------------------------------------------------------------------ fontes e texto
F_SERIF = f'{BASE}/fonts/CormorantGaramond-Italic[wght].ttf'
F_SANS = f'{BASE}/fonts/Manrope[wght].ttf'


def fonte(path, size, peso):
    f = ImageFont.truetype(path, size)
    try:
        f.set_variation_by_axes([peso])
    except Exception:
        pass
    return f


def camada_texto(txt, path, size, peso, cor, esp=0.0, sombra=None):
    """Desenha o texto (com espaçamento entre letras) numa camada RGBA justa. Devolve (img float32 premultiplicada, largura, altura)."""
    f = fonte(path, size, peso)
    larg = 0.0
    pos = []
    for ch in txt:
        pos.append(larg)
        larg += f.getlength(ch) + esp
    larg -= esp
    asc, desc = f.getmetrics()
    pad = int(size * 0.6)
    im = Image.new('RGBA', (int(larg) + 2 * pad, asc + desc + 2 * pad), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    for ch, x in zip(txt, pos):
        d.text((pad + x, pad), ch, font=f, fill=cor)
    a = np.asarray(im).astype(np.float32) / 255.0
    a[..., :3] *= a[..., 3:4]
    return a, pad, asc


class Texto:
    """Uma linha de texto posicionada pelo centro horizontal (cx) e pela linha de base (y)."""

    def __init__(self, txt, path, size, peso, cor, cx, y, esp=0.0):
        self.rgba, pad, asc = camada_texto(txt, path, size, peso, cor, esp)
        h, w = self.rgba.shape[:2]
        self.x0 = cx - w / 2
        self.y0 = y - pad - asc
        self.size = size

    def compor(self, img, alfa=1.0, dy=0.0, desfoque=0.0, mascara=None, escala=1.0, brilho=0.0):
        if alfa <= 0.002:
            return img
        L = self.rgba
        if desfoque > 0.3:
            L = cv2.GaussianBlur(L, (0, 0), desfoque)
        h, w = L.shape[:2]
        M = np.float32([[escala, 0, self.x0 + w / 2 * (1 - escala)], [0, escala, self.y0 + dy + h / 2 * (1 - escala)]])
        # só a região do texto (mais rápido): monta num recorte do quadro
        x0 = int(max(0, math.floor(self.x0 - w * .1))); x1 = int(min(W, math.ceil(self.x0 + w * 1.1)))
        y0 = int(max(0, math.floor(self.y0 + dy - h * .1))); y1 = int(min(H, math.ceil(self.y0 + dy + h * 1.1)))
        if x1 <= x0 or y1 <= y0:
            return img
        M2 = M.copy(); M2[0, 2] -= x0; M2[1, 2] -= y0
        cam = cv2.warpAffine(L, M2, (x1 - x0, y1 - y0), flags=cv2.INTER_LINEAR, borderValue=(0, 0, 0, 0))
        a = cam[..., 3:4] * alfa
        if mascara is not None:
            a = a * (1 - mascara[y0:y1, x0:x1, None])
        cor = cam[..., :3] * alfa
        if mascara is not None:
            cor = cor * (1 - mascara[y0:y1, x0:x1, None])
        reg = img[y0:y1, x0:x1]
        if brilho > 0:   # brilho suave em volta (glow) para ler sobre céu claro
            g = cv2.GaussianBlur(a, (0, 0), self.size * 0.18)
            if g.ndim == 2:
                g = g[..., None]
            reg[:] = reg * (1 - g * brilho * 0.55)
        reg[:] = reg * (1 - a) + cor
        return img


# ------------------------------------------------------------------ vídeos
class Clip:
    cache = {}

    def __init__(self, nome):
        self.nome = nome
        self.path = f'{BASE}/norm/{nome}.mp4'
        info = subprocess.check_output(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height',
                                        '-of', 'csv=p=0', self.path]).decode().strip().split(',')
        self.w, self.h = int(info[0]), int(info[1])
        self.quadros = {}
        self.fluxo = {}

    @classmethod
    def get(cls, nome):
        if nome not in cls.cache:
            cls.cache[nome] = Clip(nome)
        return cls.cache[nome]

    def carregar(self, a, b):
        """Decodifica os quadros de a até b segundos (inclusive) de uma vez."""
        ia, ib = max(0, int(math.floor(a * FPS)) - 1), int(math.ceil(b * FPS)) + 2
        falta = [i for i in range(ia, ib) if i not in self.quadros]
        if not falta:
            return
        ia = min(falta)
        n = ib - ia
        raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', f'{ia / FPS:.4f}', '-i', self.path, '-frames:v', str(n),
                              '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True).stdout
        sz = self.w * self.h * 3
        for k in range(len(raw) // sz):
            self.quadros.setdefault(ia + k, np.frombuffer(raw[k * sz:(k + 1) * sz], np.uint8).reshape(self.h, self.w, 3))

    def q(self, i):
        i = int(i)
        if i not in self.quadros:
            self.carregar(i / FPS, i / FPS + 1.0)
        if i not in self.quadros:   # fim do arquivo: repete o último
            i = max(self.quadros)
        return self.quadros[i]

    def _fluxo(self, i):
        if i not in self.fluxo:
            a = cv2.cvtColor(self.q(i), cv2.COLOR_RGB2GRAY); b = cv2.cvtColor(self.q(i + 1), cv2.COLOR_RGB2GRAY)
            dis = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM)
            self.fluxo[i] = (dis.calc(a, b, None), dis.calc(b, a, None))
        return self.fluxo[i]

    def amostra(self, t, modo='mistura'):
        """Quadro no tempo t (segundos da fonte), float32 0..1. 'fluxo' = interpolação por fluxo óptico (câmera lenta)."""
        x = t * FPS
        i = int(math.floor(x)); a = x - i
        A = self.q(i).astype(np.float32) / 255
        if a < 0.02:
            return A
        Bq = self.q(i + 1).astype(np.float32) / 255
        if a > 0.98:
            return Bq
        if modo == 'fluxo':
            f01, f10 = self._fluxo(i)
            gy, gx = np.mgrid[0:self.h, 0:self.w].astype(np.float32)
            wa = cv2.remap(A, gx - a * f01[..., 0], gy - a * f01[..., 1], cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
            wb = cv2.remap(Bq, gx - (1 - a) * f10[..., 0], gy - (1 - a) * f10[..., 1], cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
            return wa * (1 - a) + wb * a
        return A * (1 - a) + Bq * a


def tempo_fonte(t, s0, vel):
    """Integra a velocidade (lista [(t_saida, velocidade)], linear entre pontos) desde t=0 até t. Devolve (tempo_fonte, velocidade)."""
    pts = vel
    if t <= pts[0][0]:
        return s0 + t * pts[0][1], pts[0][1]
    acc = s0 + pts[0][0] * pts[0][1]
    for (ta, va), (tb, vb) in zip(pts, pts[1:]):
        if t <= tb:
            v = mix(va, vb, (t - ta) / (tb - ta))
            return acc + (t - ta) * (va + v) / 2, v
        acc += (tb - ta) * (va + vb) / 2
    return acc + (t - pts[-1][0]) * pts[-1][1], pts[-1][1]


def enquadrar(img, zoom, cx, cy, rot=0.0, interp=cv2.INTER_CUBIC):
    """Encaixa a imagem cobrindo 1080x1920, com zoom extra e centro (cx, cy) normalizado na fonte."""
    h, w = img.shape[:2]
    s = max(W / w, H / h) * zoom
    # limita o centro para não aparecer borda
    mx, my = W / (2 * s * w), H / (2 * s * h)
    cx = clamp(cx, mx, 1 - mx); cy = clamp(cy, my, 1 - my)
    c, sn = math.cos(rot), math.sin(rot)
    M = np.float32([[s * c, -s * sn, 0], [s * sn, s * c, 0]])
    px, py = cx * w, cy * h
    M[0, 2] = W / 2 - (M[0, 0] * px + M[0, 1] * py)
    M[1, 2] = H / 2 - (M[1, 0] * px + M[1, 1] * py)
    return cv2.warpAffine(img, M, (W, H), flags=interp, borderMode=cv2.BORDER_REFLECT)


def nitidez(img, k=0.35, r=1.2):
    b = cv2.GaussianBlur(img, (0, 0), r)
    return np.clip(img + (img - b) * k, 0, 1)


# ------------------------------------------------------------------ fotos com profundidade (2.5D)
class Foto:
    cache = {}

    def __init__(self, nome):
        im = cv2.cvtColor(cv2.imread(f'{BASE}/fotos/{nome}.jpg'), cv2.COLOR_BGR2RGB).astype(np.float32) / 255
        d = cv2.imread(f'{BASE}/fotos/{nome}.depth.png', cv2.IMREAD_GRAYSCALE).astype(np.float32) / 255
        self.img = im
        self.d = cv2.GaussianBlur(cv2.resize(d, (im.shape[1], im.shape[0])), (0, 0), 2.0)
        self.borr = cv2.GaussianBlur(im, (0, 0), 4.0)
        self.h, self.w = im.shape[:2]

    @classmethod
    def get(cls, nome):
        if nome not in cls.cache:
            cls.cache[nome] = Foto(nome)
        return cls.cache[nome]

    def render(self, zoom, cx, cy, par=(0, 0), foco=0.5, dof=0.0, extra=None):
        """par = deslocamento (px na saída) por unidade de profundidade em relação ao foco.
        extra = lista de mapas (mesmo tamanho da foto) que passam pela mesma deformação."""
        s = max(W / self.w, H / self.h) * zoom
        mx, my = W / (2 * s * self.w), H / (2 * s * self.h)
        cx = clamp(cx, mx + 0.012, 1 - mx - 0.012); cy = clamp(cy, my + 0.012, 1 - my - 0.012)
        gy, gx = np.mgrid[0:H, 0:W].astype(np.float32)
        sx = cx * self.w + (gx - W / 2) / s
        sy = cy * self.h + (gy - H / 2) / s
        for _ in range(2):   # ponto fixo: a profundidade é lida onde o raio cai
            dd = cv2.remap(self.d, sx, sy, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
            sx2 = cx * self.w + (gx - W / 2 - par[0] * (dd - foco)) / s
            sy2 = cy * self.h + (gy - H / 2 - par[1] * (dd - foco)) / s
        sx, sy = sx2, sy2
        out = cv2.remap(self.img, sx, sy, cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT)
        if dof > 0:
            bl = cv2.remap(self.borr, sx, sy, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
            k = np.clip((foco - dd) * dof * 2.2, 0, 1)[..., None]
            out = out * (1 - k) + bl * k
        outs = [cv2.remap(e, sx, sy, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT) for e in (extra or [])]
        return np.clip(out, 0, 1), outs


# ------------------------------------------------------------------ cor
def lut_curva():
    x = np.linspace(0, 1, 1024, dtype=np.float32)
    s = x * x * (3 - 2 * x)
    y = x * 0.72 + s * 0.28                       # contraste suave em S
    y = 0.012 + y * 0.978                         # preto levemente aberto (filme)
    y = np.where(y > 0.86, 0.86 + (y - 0.86) * 0.82, y)   # ombro nos altos
    return y.astype(np.float32)


CURVA = lut_curva()


def gradar(img, ganho=1.0, wb=(1, 1, 1), sat=1.0, quente=1.0):
    img = img * np.float32(ganho) * np.array(wb, np.float32)
    img = np.clip(img, 0, 1)
    idx = (img * 1023).astype(np.int32)
    img = CURVA[idx]
    L = (img[..., 0] * 0.2126 + img[..., 1] * 0.7152 + img[..., 2] * 0.0722)[..., None]
    # split-tone sutil: sombras levemente frias, altos levemente quentes
    sh = (1 - L) ** 2; hi = L ** 2
    img = img + sh * np.array([-0.012, 0.002, 0.018], np.float32) + hi * np.array([0.020, 0.008, -0.014], np.float32) * quente
    # vibração: satura mais o que está pouco saturado (protege pele)
    mx = img.max(-1, keepdims=True); mn = img.min(-1, keepdims=True)
    fator = (1 + (sat - 1) * (1 - np.clip((mx - mn) * 1.6, 0, 1)) + 0.04)
    img = L + (img - L) * fator
    return np.clip(img, 0, 1)


def auto_cor(frames, alvo=0.42, forca_wb=0.4):
    """Normalização por tomada: ganho para luminância mediana ~ alvo e balanço de branco parcial (gray world)."""
    a = np.stack([cv2.resize(f, (90, 160)) for f in frames]).reshape(-1, 3)
    med = np.median(a @ np.array([0.2126, 0.7152, 0.0722], np.float32))
    ganho = float(np.clip(alvo / max(med, 1e-3), 0.85, 1.45))
    m = a.mean(0); g = m.mean()
    wb = tuple(float(mix(1.0, g / max(c, 1e-3), forca_wb)) for c in m)
    return ganho, wb


# ------------------------------------------------------------------ efeitos de quadro
gyy, gxx = np.mgrid[0:H, 0:W].astype(np.float32)
_r = np.sqrt(((gxx - W / 2) / (W * 0.62)) ** 2 + ((gyy - H / 2) / (H * 0.62)) ** 2)
VINHETA = (1 - 0.30 * np.clip(_r - 0.55, 0, 1) ** 1.4)[..., None].astype(np.float32)
_rng = np.random.default_rng(3)
GRAO = [cv2.resize(_rng.normal(0, 1, (H // 2, W // 2)).astype(np.float32), (W, H), interpolation=cv2.INTER_CUBIC) for _ in range(8)]


def acabamento(img, n, grao=0.020):
    img = img * VINHETA
    L = img.mean(-1, keepdims=True)
    g = GRAO[n % 8][..., None] * grao * (0.55 + 0.9 * L * (1 - L) * 2)
    return np.clip(img + g, 0, 1)


def zoom_radial(img, cx, cy, quanto, n=6):
    """Desfoque de zoom (várias cópias com escala crescente em volta de cx, cy em px)."""
    if quanto < 0.004:
        return img
    acc = np.zeros_like(img)
    for k in range(n):
        s = 1 + quanto * k / (n - 1)
        M = np.float32([[s, 0, cx * (1 - s)], [0, s, cy * (1 - s)]])
        acc += cv2.warpAffine(img, M, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
    return acc / n


def escalar(img, s, cx, cy):
    M = np.float32([[s, 0, cx * (1 - s)], [0, s, cy * (1 - s)]])
    return cv2.warpAffine(img, M, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)


def deslocar(img, dx, dy, borrao=0):
    M = np.float32([[1, 0, dx], [0, 1, dy]])
    out = cv2.warpAffine(img, M, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
    if borrao >= 3:
        k = int(borrao) | 1
        out = cv2.blur(out, (k, 1)) if abs(dx) >= abs(dy) else cv2.blur(out, (1, k))
    return out


def bloom(img, limiar=0.72, forca=0.35, raio=18):
    L = img.max(-1, keepdims=True)
    b = np.clip((L - limiar) / (1 - limiar), 0, 1) * img
    b = cv2.GaussianBlur(cv2.resize(b, (W // 4, H // 4)), (0, 0), raio / 4)
    return np.clip(img + cv2.resize(b, (W, H))[..., :3] * forca, 0, 1)


def ceu_nd(img, ate=0.42, forca=0.35):
    """Filtro degradê (ND) no topo: escurece o céu para o título ler."""
    k = np.clip(1 - gyy[..., None] / (H * ate), 0, 1) ** 1.3
    return img * (1 - k * forca)


# ------------------------------------------------------------------ roteiro (tempos em batidas da música)
FIM = 64.6
T = []   # tomadas


def tomada(**kw):
    kw.setdefault('saida', ('corte',))
    T.append(kw)


def cam_fixa(z0, z1, cx, cy, cx1=None, cy1=None, curva=sm):
    return lambda u, d: (mix(z0, z1, curva(clamp(u / d))), mix(cx, cx if cx1 is None else cx1, sm(clamp(u / d))),
                         mix(cy, cy if cy1 is None else cy1, sm(clamp(u / d))))


tomada(tipo='intro', f0=0.0, f1=B(22))
tomada(tipo='foto', foto='F089_aviao', f0=B(22), f1=B(30), do_branco=True,
       cam=lambda u, d: (mix(1.30, 1.06, eoc(clamp(u / d))), 0.45, mix(0.57, 0.59, u / d),
                         (mix(28, -22, clamp(u / d)), mix(12, -4, clamp(u / d))), 0.72, 0.55),
       saida=('whip', -1))
tomada(tipo='video', clip='WA0092', s0=0.0, vel=[(0, 1.0)], f0=B(30), f1=B(36), cam=cam_fixa(1.0, 1.08, 0.5, 0.5), alvo=0.47)
tomada(tipo='video', clip='WA0090', s0=6.9, vel=[(0, 1.0), (3.0, 1.0), (3.6, 2.2)], f0=B(36), f1=B(44),
       cam=cam_fixa(1.0, 1.10, 0.5, 0.46), alvo=0.44, saida=('zoomflash', (540, 880)))
tomada(tipo='foto', foto='F071_portal', f0=B(44), f1=B(56), titulo=True,
       cam=lambda u, d: (mix(1.24, 1.03, eoc(clamp(u / d))), 0.5, mix(0.56, 0.48, eio(clamp(u / d))),
                         (mix(-34, 26, clamp(u / d)), mix(14, -6, clamp(u / d))), 0.55, 0.0),
       saida=('zoom', (540, 1180)))
tomada(tipo='video', clip='WA0084', s0=0.45, vel=[(0, 1.0)], f0=B(56), f1=B(62), cam=cam_fixa(1.02, 1.10, 0.5, 0.42), alvo=0.46)
tomada(tipo='video', clip='WA0072', s0=4.15, vel=[(0, 1.0)], f0=B(62), f1=B(66), cam=cam_fixa(1.04, 1.10, 0.5, 0.56), alvo=0.47,
       saida=('whip', -1))
tomada(tipo='video', clip='WA0079', s0=47.4, vel=[(0, 1.0), (0.45, 1.0), (0.75, 0.38), (2.55, 0.38), (2.85, 2.4), (3.8, 2.4)],
       f0=B(66), f1=B(74), cam=cam_fixa(1.0, 1.07, 0.535, 0.52, 0.60, 0.52), alvo=0.44)
tomada(tipo='video', clip='WA0076', s0=8.3, vel=[(0, 1.0)], f0=B(74), f1=B(80), cam=cam_fixa(1.04, 1.10, 0.5, 0.5), alvo=0.46)
tomada(tipo='video', clip='WA0078', s0=0.2, vel=[(0, 1.0)], f0=B(80), f1=B(84), cam=cam_fixa(1.62, 1.70, 0.5, 0.36), alvo=0.46)
tomada(tipo='video', clip='WA0077', s0=0.05, vel=[(0, 1.0)], f0=B(84), f1=B(86), cam=cam_fixa(1.08, 1.14, 0.5, 0.48), alvo=0.47)
tomada(tipo='foto', foto='F067_arvorismo', f0=B(86), f1=B(90),
       cam=lambda u, d: (mix(1.04, 1.14, sm(clamp(u / d))), 0.5, 0.52, (mix(22, -18, clamp(u / d)), 0), 0.70, 0.45),
       saida=('zoom', (950, 560)))
tomada(tipo='video', clip='WA0081', s0=0.0, vel=[(0, 1.0), (1.3, 1.0), (2.0, 2.6), (4.0, 2.6)], f0=B(90), f1=B(98),
       cam=cam_fixa(1.0, 1.05, 0.5, 0.5), alvo=0.45, saida=('whip', -1))
tomada(tipo='video', clip='WA0075', s0=0.15, vel=[(0, 1.0)], f0=B(98), f1=B(100), cam=cam_fixa(1.05, 1.10, 0.5, 0.5), alvo=0.34,
       saida=('flash',))
tomada(tipo='foto', foto='F068_cavalo', f0=B(100), f1=B(104),
       cam=lambda u, d: (mix(1.06, 1.16, sm(clamp(u / d))), 0.48, 0.45, (mix(-24, 18, clamp(u / d)), mix(8, -8, clamp(u / d))), 0.65, 0.35))
tomada(tipo='foto', foto='F070_cavaleiros', f0=B(104), f1=B(108),
       cam=lambda u, d: (mix(1.12, 1.20, sm(clamp(u / d))), 0.52, 0.42, (mix(20, -18, clamp(u / d)), 0), 0.60, 0.30))
tomada(tipo='video', clip='WA0082', s0=7.9, vel=[(0, 1.0)], f0=B(108), f1=B(112), cam=cam_fixa(1.0, 1.06, 0.5, 0.45), alvo=0.40)
tomada(tipo='video', clip='WA0074', s0=9.4, vel=[(0, 1.0)], f0=B(112), f1=B(116), cam=cam_fixa(1.0, 1.06, 0.5, 0.5), alvo=0.38,
       saida=('flash',))
tomada(tipo='video', clip='WA0073', s0=14.6, vel=[(0, 1.0)], f0=B(116), f1=B(120), cam=cam_fixa(1.0, 1.06, 0.5, 0.45), alvo=0.30,
       noite=True)
tomada(tipo='video', clip='WA0073', s0=38.4, vel=[(0, 1.0)], f0=B(120), f1=B(124), cam=cam_fixa(1.02, 1.08, 0.5, 0.5), alvo=0.30,
       noite=True, saida=('dissolve', 0.45))
tomada(tipo='video', clip='WA0090', s0=8.5, vel=[(0, 0.7)], f0=B(124), f1=B(126), cam=cam_fixa(1.06, 1.12, 0.5, 0.45), alvo=0.45,
       memoria=True, saida=('dissolve', 0.4))
tomada(tipo='video', clip='WA0076', s0=9.1, vel=[(0, 0.7)], f0=B(126), f1=B(128), cam=cam_fixa(1.06, 1.12, 0.5, 0.5), alvo=0.46,
       memoria=True, saida=('dissolve', 0.6))
tomada(tipo='video', clip='WA0091', s0=4.25, vel=[(0, 0.5)], f0=B(128), f1=FIM, cam=cam_fixa(1.0, 1.07, 0.5, 0.52), alvo=0.47,
       final=True)

JANELA = {'corte': (0, 0), 'whip': (0.14, 0.15), 'zoom': (0.32, 0.38), 'zoomflash': (0.30, 0.42), 'flash': (0.08, 0.32)}


def janela(tm):
    s = tm['saida']
    if s[0] == 'dissolve':
        return s[1] / 2, s[1] / 2
    return JANELA[s[0]]


# ------------------------------------------------------------------ títulos
_txt = {}


def textos():
    if not _txt:
        creme = (250, 245, 234, 255)
        _txt['kicker'] = Texto('BETO CARRERO WORLD', F_SANS, 40, 700, creme, W / 2, 262, esp=13)
        _txt['l1'] = Texto('Uma viagem', F_SERIF, 156, 500, creme, W / 2, 432)
        _txt['l2'] = Texto('para guardar', F_SERIF, 156, 500, creme, W / 2, 576)
        _txt['f1'] = Texto('Os melhores momentos', F_SERIF, 100, 500, creme, W / 2, 250)
        _txt['f2'] = Texto('não ficam no destino.', F_SERIF, 100, 500, creme, W / 2, 360)
        _txt['f3'] = Texto('Ficam na memória.', F_SERIF, 132, 600, creme, W / 2, 530)
    return _txt


def revelar(f, t0, dur=0.7):
    k = eoc(lin(f, t0, t0 + dur))
    return k, (1 - k) * 34, (1 - k) * 9


_mascara_portal = None


def mascara_portal(foto):
    """Tudo o que fica na frente do céu (ciprestes, estátua, pessoas): o título passa por trás."""
    global _mascara_portal
    if _mascara_portal is None:
        im = foto.img
        L = im @ np.array([0.2126, 0.7152, 0.0722], np.float32)
        sat = im.max(-1) - im.min(-1)
        yy = np.arange(foto.h)[:, None] / foto.h
        ceu = (L > 0.50) & (sat < 0.30) & (im[..., 2] >= im[..., 0] - 0.03) & (yy < 0.55)
        ceu = cv2.morphologyEx(ceu.astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
        frente = 1 - ceu.astype(np.float32)
        frente[(yy[:, 0] > 0.55)] = 1
        _mascara_portal = cv2.GaussianBlur(frente, (0, 0), 1.2)
    return _mascara_portal


# ------------------------------------------------------------------ render de cada tomada
_cor = {}


def cor_da_tomada(i, tm):
    if i not in _cor:
        if tm['tipo'] == 'video':
            c = Clip.get(tm['clip']); d = tm['f1'] - tm['f0']
            amostras = [c.amostra(tempo_fonte(d * k / 4, tm['s0'], tm['vel'])[0]) for k in range(5)]
        else:
            amostras = [Foto.get(tm['foto']).img]
        _cor[i] = auto_cor(amostras, tm.get('alvo', 0.44), 0.35)
    return _cor[i]


_intro_cache = {}


def render_tomada(i, f):
    tm = T[i]
    u = f - tm['f0']; d = tm['f1'] - tm['f0']
    if tm['tipo'] == 'intro':
        n = int(round(f * FPS))
        if n < 60:
            return np.zeros((H, W, 3), np.float32)
        p = f'{BASE}/intro/quadros/{min(n, 384):05d}.jpg'
        return cv2.cvtColor(cv2.imread(p), cv2.COLOR_BGR2RGB).astype(np.float32) / 255
    ganho, wb = cor_da_tomada(i, tm)
    if tm['tipo'] == 'video':
        c = Clip.get(tm['clip'])
        s, v = tempo_fonte(u, tm['s0'], tm['vel'])
        if v > 1.6:   # obturador: borra o movimento quando acelera
            n = 3; dt = v / FPS * 0.5
            img = sum(c.amostra(s + dt * (k / (n - 1) - 0.5)) for k in range(n)) / n
        else:
            img = c.amostra(s, 'fluxo' if v < 0.9 else 'mistura')
        z, cx, cy = tm['cam'](u, d)
        img = enquadrar(img, z, cx, cy)
        img = nitidez(img, 0.40, 1.3)
        img = gradar(img, ganho, wb, 1.10 if not tm.get('memoria') else 0.95)
        if tm.get('noite'):
            img = bloom(img, 0.62, 0.45, 26)
        if tm.get('memoria'):
            img = bloom(img, 0.70, 0.40, 40)
            img = np.clip(img * 0.96 + np.array([0.035, 0.022, 0.0], np.float32), 0, 1)
        if tm.get('final'):
            img = final(img, f)
        return img
    # foto
    foto = Foto.get(tm['foto'])
    z, cx, cy, par, foco, dof = tm['cam'](u, d)
    extra = [mascara_portal(foto)] if tm.get('titulo') else None
    img, ex = foto.render(z, cx, cy, par, foco, dof, extra)
    img = nitidez(img, 0.30, 1.4)
    img = gradar(img, ganho, wb, 1.08)
    if tm.get('do_branco'):
        q = lin(f, tm['f0'], tm['f0'] + 0.9)
        img = img + (1 - img) * (1 - eoc(q))
    if tm.get('titulo'):
        img = titulo(img, f, ex[0])
    return img


def titulo(img, f, frente):
    t = textos()
    img = ceu_nd(img, 0.46, 0.30)
    sai = sm(lin(f, B(53.5), B(55.5)))
    k, dy, bl = revelar(f, B(44) + 0.12, 0.8)
    t['kicker'].compor(img, k * (1 - sai), dy - sai * 30, bl + sai * 6, frente, brilho=0.8)
    for nome, b in (('l1', 46), ('l2', 48)):
        k, dy, bl = revelar(f, B(b), 0.9)
        t[nome].compor(img, k * (1 - sai), dy - sai * 40, bl + sai * 8, frente, escala=mix(1.04, 1.0, k), brilho=0.9)
    # reflexo de luz passando na virada da música
    q = lin(f, B(44), B(44) + 1.4)
    if 0 < q < 1:
        x = mix(-300, W + 300, eio(q))
        g = np.exp(-(((gxx - x) * 0.92 + (gyy - 500) * 0.38) / 170) ** 2)[..., None]
        img = np.clip(img + g * np.array([1.0, 0.86, 0.62], np.float32) * 0.22 * math.sin(q * math.pi), 0, 1)
    return img


def final(img, f):
    t = textos()
    img = ceu_nd(img, 0.40, 0.36 * sm(lin(f, B(128), B(130))))
    for nome, t0 in (('f1', B(129)), ('f2', B(130.5)), ('f3', B(133))):
        k, dy, bl = revelar(f, t0, 1.1)
        t[nome].compor(img, k, dy, bl, None, brilho=0.9)
    preto = sm(lin(f, 63.0, 64.45))
    return img * (1 - preto)


# ------------------------------------------------------------------ montagem do quadro (com transições)
def quadro(f):
    for i, tm in enumerate(T):
        if tm['f0'] <= f < tm['f1'] or i == len(T) - 1:
            break
    # transição de saída da tomada atual (fim) ou de entrada (começo)?
    if i + 1 < len(T):
        da, db = janela(T[i])
        Tc = T[i]['f1']
        if f >= Tc - da:
            return transicao(i, f, Tc, da, db, lado='A')
    if i > 0:
        da, db = janela(T[i - 1])
        Tc = T[i]['f0']
        if f < Tc + db:
            return transicao(i - 1, f, Tc, da, db, lado='B')
    return render_tomada(i, f)


def transicao(i, f, Tc, da, db, lado):
    tipo = T[i]['saida']
    k = tipo[0]
    if k == 'dissolve':
        p = sm(lin(f, Tc - da, Tc + db))
        A = render_tomada(i, f); Bm = render_tomada(i + 1, f)
        return A * (1 - p) + Bm * p
    if k == 'whip':
        dr = tipo[1]
        if lado == 'A':
            p = lin(f, Tc - da, Tc); dx = dr * W * 0.9 * eic(p)
            v = dr * W * 0.9 * 3 * p * p / (da * FPS)
            return deslocar(render_tomada(i, f), dx, 0, abs(v) * 0.6)
        q = lin(f, Tc, Tc + db); dx = -dr * W * 0.9 * (1 - eoc(q))
        v = W * 0.9 * 3 * (1 - q) ** 2 / (db * FPS)
        return deslocar(render_tomada(i + 1, f), dx, 0, abs(v) * 0.6)
    if k in ('zoom', 'zoomflash'):
        px, py = tipo[1]
        if lado == 'A':
            p = lin(f, Tc - da, Tc)
            img = render_tomada(i, f)
            img = escalar(img, 1 + 1.8 * eic(p), px, py)
            img = zoom_radial(img, px, py, 0.55 * eic(p))
            luz = 0.35 * eic(p) if k == 'zoom' else 0.9 * eic(p)
            return np.clip(img + luz, 0, 1)
        q = lin(f, Tc, Tc + db)
        img = render_tomada(i + 1, f)
        img = escalar(img, mix(1.9, 1.0, eoc(q)), W / 2, H / 2)
        img = zoom_radial(img, W / 2, H / 2, 0.45 * (1 - eoc(q)))
        luz = (0.35 if k == 'zoom' else 1.0) * (1 - eoc(q))
        return np.clip(img + luz, 0, 1)
    if k == 'flash':
        if lado == 'A':
            p = lin(f, Tc - da, Tc)
            return np.clip(render_tomada(i, f) + 0.7 * p, 0, 1)
        q = lin(f, Tc, Tc + db)
        img = render_tomada(i + 1, f)
        return np.clip(img + 0.85 * (1 - eoc(q)), 0, 1)
    return render_tomada(i if lado == 'A' else i + 1, f)


def montar(n):
    f = n / FPS
    img = quadro(f)
    return acabamento(img, n, 0.013 if f >= B(22) else 0.009)


if __name__ == '__main__':
    modo = sys.argv[1]
    if modo == 'quadros':
        os.makedirs(f'{BASE}/teste', exist_ok=True)
        for v in sys.argv[2].split(','):
            n = int(round(float(v) * FPS))
            img = montar(n)
            cv2.imwrite(f'{BASE}/teste/f{float(v):06.2f}.jpg', cv2.cvtColor((img * 255).astype(np.uint8), cv2.COLOR_RGB2BGR),
                        [cv2.IMWRITE_JPEG_QUALITY, 92])
            print('ok', v, flush=True)
    elif modo == 'render':
        a, b, saida = int(sys.argv[2]), int(sys.argv[3]), sys.argv[4]
        ff = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS),
                               '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '12', '-pix_fmt', 'yuv420p', saida],
                              stdin=subprocess.PIPE)
        import time
        t0 = time.time()
        for n in range(a, b):
            img = montar(n)
            ff.stdin.write((img * 255 + 0.5).astype(np.uint8).tobytes())
            if (n - a) % 60 == 0:
                print(f'{saida}: {n - a}/{b - a} ({time.time() - t0:.0f}s)', flush=True)
        ff.stdin.close(); ff.wait()
        print('pronto', saida, f'{time.time() - t0:.0f}s')
