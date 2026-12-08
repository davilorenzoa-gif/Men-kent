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
BEAT, OFF = 0.434748, 0.22426                  # 138 BPM; a batida k da música cai em OFF + BEAT*k (s da música)
P = 0.45 - OFF - 8 * BEAT                      # v3: a música entra direto na batida 8 (f = 0,45 s): abertura mais curta
M = 48                                         # batidas a mais: 3 trechos de 16 repetidos (fotos novas); fim do filme = música + 48
# montagem da música, em batidas: (batida do filme ini, fim, batida da música onde começa). Repetições casadas pela harmonia
# (ciclo de 16 batidas; emendas medidas por croma e timbre).
MUSICA = [(8, 64, 8), (64, 80, 48), (80, 108, 64), (108, 124, 76), (124, 140, 92), (140, 156, 92), (156, 200, 108)]


def B(k):
    return P + OFF + BEAT * k


MUS_FIM = P + M * BEAT + 59.80                 # a música (cortada antes do jingle, 59,8 s) acaba aqui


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
        i = max(0, int(i))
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
        x = max(0.0, t) * FPS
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


def enquadrar_em(img, zoom, cx, cy, w_out, h_out):
    """Como enquadrar(), mas para um retângulo w_out x h_out (painéis, texturas de foto impressa)."""
    h, w = img.shape[:2]
    s = max(w_out / w, h_out / h) * zoom
    mx, my = w_out / (2 * s * w), h_out / (2 * s * h)
    cx = clamp(cx, mx, 1 - mx); cy = clamp(cy, my, 1 - my)
    M = np.float32([[s, 0, w_out / 2 - s * cx * w], [0, s, h_out / 2 - s * cy * h]])
    return cv2.warpAffine(img, M, (w_out, h_out), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT)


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

    def render(self, zoom, cx, cy, par=(0, 0), foco=0.5, dof=0.0, extra=None, vert=0.0):
        """par = deslocamento (px na saída) por unidade de profundidade em relação ao foco.
        vert = efeito vertigem (dolly zoom): o plano do foco fica do mesmo tamanho e o fundo cresce.
        extra = lista de mapas (mesmo tamanho da foto) que passam pela mesma deformação."""
        s = max(W / self.w, H / self.h) * zoom
        mx, my = W / (2 * s * self.w), H / (2 * s * self.h)
        cx = clamp(cx, mx + 0.012, 1 - mx - 0.012); cy = clamp(cy, my + 0.012, 1 - my - 0.012)
        gy, gx = np.mgrid[0:H, 0:W].astype(np.float32)
        sx = cx * self.w + (gx - W / 2) / s
        sy = cy * self.h + (gy - H / 2) / s
        for _ in range(3 if vert > 0 else 2):   # ponto fixo: a profundidade é lida onde o raio cai
            dd = cv2.remap(self.d, sx, sy, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
            k = (1 + vert * foco) / (1 + vert * dd) if vert > 0 else 1.0
            sx2 = cx * self.w + (gx - W / 2 - par[0] * (dd - foco)) / (s * k)
            sy2 = cy * self.h + (gy - H / 2 - par[1] * (dd - foco)) / (s * k)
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


# ------------------------------------------------------------------ foto impressa (cartão com borda em 3D)
ZOOM_FOTO = (H / W) / 1.5   # a foto impressa é 2:3: quando ela enche a tela, o vídeo aparece com este zoom
PAPEL = np.array([0.955, 0.945, 0.915], np.float32)
_rng_papel = np.random.default_rng(11)
_grao_papel = {}


def cartao(face, borda=46):
    """Face (h, w, 3) vira uma foto impressa: borda de papel + 2 px transparentes (borda lisa ao entortar). RGBA premultiplicado."""
    h, w = face.shape[:2]
    th, tw = h + 2 * borda + 4, w + 2 * borda + 4
    if (th, tw) not in _grao_papel:
        g = cv2.resize(_rng_papel.normal(0, 1, (th // 3, tw // 3)).astype(np.float32), (tw, th))
        _grao_papel[(th, tw)] = g[..., None] * 0.012
    tex = np.zeros((th, tw, 4), np.float32)
    tex[2:-2, 2:-2, :3] = PAPEL + _grao_papel[(th, tw)][2:-2, 2:-2]
    tex[2 + borda:2 + borda + h, 2 + borda:2 + borda + w, :3] = face
    tex[2:-2, 2:-2, 3] = 1.0
    return tex


def rot3(rx, ry, rz):
    cx_, sx_ = math.cos(rx), math.sin(rx); cy_, sy_ = math.cos(ry), math.sin(ry); cz, sz = math.cos(rz), math.sin(rz)
    Rx = np.array([[1, 0, 0], [0, cx_, -sx_], [0, sx_, cx_]]); Ry = np.array([[cy_, 0, sy_], [0, 1, 0], [-sy_, 0, cy_]])
    Rz = np.array([[cz, -sz, 0], [sz, cz, 0], [0, 0, 1]])
    return Rz @ Ry @ Rx


def pousar(tex, s, rx, ry, rz, tx, ty, D=2600.0, brilho=True):
    """Projeta o cartão (centro em tx, ty; escala s; rotações em rad) com perspectiva. Devolve (rgb premult, alfa)."""
    th, tw = tex.shape[:2]
    R = rot3(rx, ry, rz)
    src = np.float32([[0, 0], [tw, 0], [tw, th], [0, th]])
    dst = []
    for x, y in src:
        P = R @ np.array([x - tw / 2, y - th / 2, 0.0]) * s
        k = D / (D + P[2])
        dst.append([tx + P[0] * k, ty + P[1] * k])
    Hm = cv2.getPerspectiveTransform(src, np.float32(dst))
    out = cv2.warpPerspective(tex, Hm, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT, borderValue=(0, 0, 0, 0))
    luz = 0.80 + 0.20 * abs(math.cos(ry)) * abs(math.cos(rx))
    rgb = out[..., :3] * luz
    if brilho:   # reflexo do papel fotográfico correndo conforme a foto gira
        n = R @ np.array([0, 0, 1.0])
        pos = 0.5 + n[0] * 2.2 + n[1] * 1.2
        band = np.exp(-(((gxx / W) * 0.8 + (gyy / H) * 0.5 - pos) / 0.16) ** 2)[..., None]
        rgb = rgb + band * out[..., 3:4] * 0.10
    return rgb, out[..., 3:4]


def sombra(alfa, dx, dy, raio=26, forca=0.55):
    a = cv2.warpAffine(alfa[..., 0], np.float32([[1, 0, dx], [0, 1, dy]]), (W, H))
    a = cv2.GaussianBlur(cv2.resize(a, (W // 4, H // 4)), (0, 0), raio / 4)
    return 1 - cv2.resize(a, (W, H))[..., None] * forca


# ------------------------------------------------------------------ ruído (fumaça)
_fbm = None


def fbm():
    global _fbm
    if _fbm is None:
        rng = np.random.default_rng(5)
        acc = np.zeros((480, 270), np.float32); amp = 1.0; tot = 0
        for oc in range(5):
            n = 3 * 2 ** oc
            r = rng.random((n * 2 + 1, n + 1)).astype(np.float32)
            acc += cv2.resize(r, (270, 480), interpolation=cv2.INTER_CUBIC) * amp
            tot += amp; amp *= 0.55
        acc /= tot
        acc = (acc - acc.min()) / (acc.max() - acc.min())
        _fbm = np.vstack([acc, acc[::-1]])   # repete sem costura vertical
    return _fbm


def campo_fumaca(sobe):
    """Ruído 1080x1920 que sobe (sobe em px da saída)."""
    F = fbm(); hF = F.shape[0]
    off = int(sobe / 4) % (hF // 2)
    a = F[off:off + 480]
    if a.shape[0] < 480:
        a = np.vstack([a, F[:480 - a.shape[0]]])
    return cv2.resize(a, (W, H), interpolation=cv2.INTER_LINEAR)


# ------------------------------------------------------------------ roteiro (tempos em batidas da música)
FIM = MUS_FIM + 3.4      # o "tchau, tchau" de verdade depois da música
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
       saida=('impressa',))
tomada(tipo='video', clip='WA0092', s0=0.0, vel=[(0, 1.0)], f0=B(30), f1=B(36), cam=cam_fixa(1.0, 1.08, 0.5, 0.5), alvo=0.47)
tomada(tipo='video', clip='WA0090', s0=6.9, vel=[(0, 1.0), (3.0, 1.0), (3.6, 2.2)], f0=B(36), f1=B(44),
       cam=cam_fixa(1.0, 1.10, 0.5, 0.46), alvo=0.44, saida=('zoomflash', (540, 880)))
tomada(tipo='foto', foto='F071_portal', f0=B(44), f1=B(56), titulo=True,
       cam=lambda u, d: (mix(1.24, 1.03, eoc(clamp(u / d))), 0.5, mix(0.56, 0.48, eio(clamp(u / d))),
                         (mix(-34, 26, clamp(u / d)), mix(14, -6, clamp(u / d))), 0.55, 0.0),
       saida=('profundidade',))
tomada(tipo='video', clip='WA0084', s0=0.45, vel=[(0, 1.0)], f0=B(56), f1=B(61), cam=cam_fixa(1.02, 1.10, 0.5, 0.42), alvo=0.46)
# o castelo: começa na turma e abre até as torres
tomada(tipo='foto', foto='P10_castelo', f0=B(61), f1=B(65),
       cam=lambda u, d: (mix(1.55, 1.02, sm(clamp(u / d))), 0.5, mix(0.66, 0.5, sm(clamp(u / d))),
                         (0, mix(26, -8, clamp(u / d))), 0.62, 0.25))
tomada(tipo='video', clip='WA0072', s0=4.15, vel=[(0, 1.0)], f0=B(65), f1=B(69), cam=cam_fixa(1.04, 1.10, 0.5, 0.56), alvo=0.47,
       saida=('whip', -1))
tomada(tipo='video', clip='WA0079', s0=47.4, vel=[(0, 1.0), (0.45, 1.0), (0.75, 0.38), (2.45, 0.38), (2.75, 2.4), (3.6, 2.4)],
       f0=B(69), f1=B(76.5), cam=cam_fixa(1.0, 1.07, 0.535, 0.52, 0.60, 0.52), alvo=0.44, saida=('fumaca',))
# Hot Wheels na chuva: gotas na lente, e elas crescem até virar o próximo plano
tomada(tipo='foto', foto='P09_hotwheels_chuva', f0=B(76.5), f1=B(80), chuva=True,
       cam=lambda u, d: (mix(1.04, 1.12, sm(clamp(u / d))), 0.5, 0.56, (mix(-14, 12, clamp(u / d)), 0), 0.66, 0.3),
       saida=('gotas',))
tomada(tipo='video', clip='WA0076', s0=8.3, vel=[(0, 1.0)], f0=B(80), f1=B(85.5), cam=cam_fixa(1.04, 1.12, 0.5, 0.5), alvo=0.46)
# dois painéis: os meninos acenando (em cima, sem a moça que não é da família) e o dino (embaixo)
tomada(tipo='paineis', f0=B(85.5), f1=B(92),
       cima=dict(clip='WA0078', s0=0.2, vel=0.9, entra=B(85.5), z=(1.36, 1.44), cy=0.405, alvo=0.46),
       baixo=dict(clip='WA0077', s0=0.03, vel=0.5, entra=B(87.5), z=(1.04, 1.12), cy=0.58, alvo=0.47))
# Aventura Jurássica: do sorriso da selfie sobe até o T-rex no vulcão; o "rugido" sacode a tela
tomada(tipo='foto', foto='P07_jurassica_selfie', f0=B(92), f1=B(95.5),
       cam=lambda u, d: (mix(1.42, 1.30, sm(clamp(u / d))), mix(0.40, 0.52, sm(clamp(u / d))), mix(0.64, 0.36, eio(clamp(u / d))),
                         (mix(10, -10, clamp(u / d)), mix(18, -12, clamp(u / d))), 0.55, 0.2),
       saida=('tremor',))
# a foto com os dinossauros é deitada: a câmera passeia pela turma
tomada(tipo='foto', foto='P06_dinos_grupo', f0=B(95.5), f1=B(99.5),
       cam=lambda u, d: (1.0, mix(0.30, 0.72, sm(clamp(u / d))), 0.5, (8, 0), 0.6, 0.0))
tomada(tipo='foto', foto='P01_dino_pirulito', f0=B(99.5), f1=B(102),
       cam=lambda u, d: (mix(1.05, 1.15, sm(clamp(u / d))), 0.56, 0.56, (mix(-12, 10, clamp(u / d)), 0), 0.75, 0.45))
tomada(tipo='video', clip='V2253', s0=0.3, vel=[(0, 0.8)], f0=B(102), f1=B(106), cam=cam_fixa(1.0, 1.06, 0.5, 0.5), alvo=0.47,
       saida=('foco',))
tomada(tipo='foto', foto='F067_arvorismo', f0=B(106), f1=B(110),
       cam=lambda u, d: (mix(1.04, 1.14, sm(clamp(u / d))), 0.5, 0.52, (mix(22, -18, clamp(u / d)), 0), 0.70, 0.45),
       saida=('whipv',))
tomada(tipo='video', clip='WA0081', s0=0.0, vel=[(0, 1.0), (1.3, 1.0), (2.0, 2.6), (4.0, 2.6)], f0=B(110), f1=B(115),
       cam=cam_fixa(1.0, 1.05, 0.5, 0.5), alvo=0.45, saida=('agua',))
# Túnel Oceânico: a câmera entra pelo arco e do outro lado está o aquário
tomada(tipo='foto', foto='P03_tunel_oceanico', f0=B(115), f1=B(118),
       cam=lambda u, d: (mix(1.03, 1.12, sm(clamp(u / d))), 0.52, 0.53, (mix(-10, 8, clamp(u / d)), 0), 0.7, 0.25),
       saida=('tunel', (0.275, 0.833, 0.29, 0.555, 0.77)))   # arco na foto: x esq, x dir, topo, nascente, chão (0..1)
tomada(tipo='video', clip='WA0075', s0=0.15, vel=[(0, 1.0)], f0=B(118), f1=B(121.5), cam=cam_fixa(1.05, 1.12, 0.5, 0.5), alvo=0.34)
tomada(tipo='foto', foto='P02_aquario_sorriso', f0=B(121.5), f1=B(123.5),
       cam=lambda u, d: (mix(1.10, 1.01, eoc(clamp(u / d))), 0.56, 0.45, (mix(10, -6, clamp(u / d)), 0), 0.8, 0.5))
tomada(tipo='foto', foto='P04_aquario_criancas', f0=B(123.5), f1=B(126.5),
       cam=lambda u, d: (1.06, mix(0.39, 0.61, sm(clamp(u / d))), 0.6, (mix(-8, 8, clamp(u / d)), 0), 0.6, 0.2),
       saida=('luz',))
tomada(tipo='foto', foto='P05_madagascar', f0=B(126.5), f1=B(129.5),
       cam=lambda u, d: (mix(1.02, 1.12, sm(clamp(u / d))), 0.5, 0.48, (0, mix(14, -6, clamp(u / d))), 0.62, 0.25),
       saida=('arco',))
tomada(tipo='foto', foto='P08_crazy_river', f0=B(129.5), f1=B(132),
       cam=lambda u, d: (mix(1.12, 1.03, eoc(clamp(u / d))), 0.5, 0.48, (0, mix(-8, 8, clamp(u / d))), 0.6, 0.2))
# xícara maluca: gira e o giro leva pra montanha-russa
tomada(tipo='video', clip='V2217', s0=12.15, vel=[(0, 1.0)], f0=B(132), f1=B(136), cam=cam_fixa(1.0, 1.05, 0.5, 0.48), alvo=0.47,
       saida=('giro',))
tomada(tipo='foto', foto='P12_montanha_russa', f0=B(136), f1=B(139),
       cam=lambda u, d: (1.0, mix(0.33, 0.62, sm(clamp(u / d))), 0.5, (6, 0), 0.6, 0.0),
       saida=('filme',))
tomada(tipo='foto', foto='F068_cavalo', f0=B(139), f1=B(143),
       cam=lambda u, d: (mix(1.06, 1.16, sm(clamp(u / d))), 0.48, 0.45, (mix(-24, 18, clamp(u / d)), mix(8, -8, clamp(u / d))), 0.65, 0.35),
       saida=('carta',))
tomada(tipo='foto', foto='F070_cavaleiros', f0=B(143), f1=B(147),
       cam=lambda u, d: (mix(1.12, 1.20, sm(clamp(u / d))), 0.52, 0.42, (mix(20, -18, clamp(u / d)), 0), 0.60, 0.30))
tomada(tipo='video', clip='WA0082', s0=7.9, vel=[(0, 1.0)], f0=B(147), f1=B(149.5), cam=cam_fixa(1.0, 1.06, 0.5, 0.45), alvo=0.40)
tomada(tipo='foto', foto='P13_carruagem', f0=B(149.5), f1=B(152),
       cam=lambda u, d: (mix(1.0, 1.08, sm(clamp(u / d))), 0.5, 0.56, (mix(-12, 10, clamp(u / d)), 0), 0.6, 0.3))
# o livro gigante: a página vira e do outro lado já é fim de tarde
tomada(tipo='foto', foto='P14_livro', f0=B(152), f1=B(155),
       cam=lambda u, d: (mix(1.07, 1.0, eoc(clamp(u / d))), 0.5, 0.55, (mix(10, -8, clamp(u / d)), 0), 0.66, 0.3),
       saida=('pagina',))
tomada(tipo='foto', foto='P11_nerf', f0=B(155), f1=B(158),
       cam=lambda u, d: (mix(1.0, 1.07, sm(clamp(u / d))), 0.5, 0.55, (mix(-8, 8, clamp(u / d)), 0), 0.6, 0.25),
       saida=('apagar',))
tomada(tipo='video', clip='WA0073', s0=14.3, vel=[(0, 1.0)], f0=B(158), f1=B(161), cam=cam_fixa(1.0, 1.06, 0.5, 0.45), alvo=0.30,
       noite=True)
# fogos: os foguetes sobem, a família olhando pro céu, e o estouro congela como foto
tomada(tipo='video', clip='V2214', s0=25.1, vel=[(0, 1.0)], f0=B(161), f1=B(163.5), cam=cam_fixa(1.0, 1.05, 0.5, 0.42), alvo=0.36,
       noite=True)
tomada(tipo='video', clip='V2214', s0=47.95, vel=[(0, 1.0)], f0=B(163.5), f1=B(165.5), cam=cam_fixa(1.06, 1.10, 0.42, 0.62), alvo=0.36,
       noite=True)
_v_estouro = [(0, 1.0), (0.6, 1.0), (0.9, 0.4)]
tomada(tipo='video', clip='V2214', s0=31.0 - tempo_fonte(B(168) - B(165.5), 0.0, _v_estouro)[0], vel=_v_estouro,
       f0=B(165.5), f1=B(168), cam=cam_fixa(1.0, 1.05, 0.5, 0.42), alvo=0.36, noite=True, saida=('foto',))
tomada(tipo='mesa', f0=B(M + 120), f1=B(M + 134), saida=('entrar',))
# a foto do avião ganha vida na mesa (0,5x) e continua aqui; volta a 1x a tempo do "tchau, tchau" com o som original
tomada(tipo='video', clip='WA0091', s0=3.11 + (B(134) - B(128)) * 0.5, vel=[(0, 0.5), (MUS_FIM - 0.6 - B(M + 134), 0.5), (MUS_FIM - 0.1 - B(M + 134), 1.0)],
       f0=B(M + 134), f1=FIM, cam=cam_fixa(ZOOM_FOTO, ZOOM_FOTO * 1.05, 0.5, 0.5, curva=lambda x: x), alvo=0.47, final=True)

for _a, _b in zip(T, T[1:]):
    assert abs(_a['f1'] - _b['f0']) < 1e-9, (_a, _b)

I_FINAL = len(T) - 1
I_MESA = len(T) - 2
I_PALCO = len(T) - 3

JANELA = {'corte': (0, 0), 'whip': (0.14, 0.15), 'whipv': (0.17, 0.17), 'zoomflash': (0.30, 0.42), 'impressa': (0.75, 0.55), 'profundidade': (0.75, 0.40),
          'fumaca': (0.45, 0.45), 'agua': (0.35, 0.45), 'luz': (0.30, 0.50), 'carta': (0.30, 0.30), 'apagar': (0.40, 0.55),
          'foto': (0.32, 0.14), 'entrar': (0.20, 0.0),
          'gotas': (0.40, 0.30), 'tremor': (0.10, 0.42), 'foco': (0.32, 0.32), 'tunel': (0.50, 0.30), 'arco': (0.28, 0.28),
          'giro': (0.22, 0.26), 'filme': (0.24, 0.24), 'pagina': (0.58, 0.10)}


def janela(tm):
    return JANELA[tm['saida'][0]]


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
_prof = {}   # profundidade deformada do último quadro de cada foto (para a dissolução por profundidade)


def cor_da_tomada(i, tm):
    if i not in _cor:
        if tm['tipo'] == 'video':
            c = Clip.get(tm['clip']); d = tm['f1'] - tm['f0']
            amostras = [c.amostra(tempo_fonte(d * k / 4, tm['s0'], tm['vel'])[0]) for k in range(5)]
        else:
            amostras = [Foto.get(tm['foto']).img]
        _cor[i] = auto_cor(amostras, tm.get('alvo', 0.44), 0.35)
    return _cor[i]


_cor_painel = {}


def painel(p, f, w_out, h_out):
    c = Clip.get(p['clip'])
    s = p['s0'] + max(0.0, f - p['entra']) * p['vel']
    if p['clip'] not in _cor_painel:
        _cor_painel[p['clip']] = auto_cor([c.amostra(p['s0'] + k * 0.4) for k in range(3)], p['alvo'], 0.35)
    ganho, wb = _cor_painel[p['clip']]
    img = c.amostra(s, 'fluxo' if p['vel'] < 0.9 else 'mistura')
    z = mix(p['z'][0], p['z'][1], sm(lin(f, p['entra'], p['entra'] + 2.6)))
    img = enquadrar_em(img, z, 0.5, p['cy'], w_out, h_out)
    img = nitidez(img, 0.40, 1.3)
    return gradar(img, ganho, wb, 1.10)


def render_paineis(tm, f):
    GAP = 14; hp = (H - GAP) // 2
    sai = lin(f, tm['f1'] - 0.9 * BEAT, tm['f1'])
    if sai > 0:
        fundo = render_tomada(T.index(tm) + 1, f)       # o próximo plano já está atrás
    else:
        fundo = render_tomada(T.index(tm) - 1, f)       # o plano anterior continua atrás
        fundo = fundo * (1 - 0.35 * lin(f, tm['cima']['entra'], tm['cima']['entra'] + 0.4))
    img = fundo.copy()
    for lado, p, y0, dirx in (('cima', tm['cima'], 0, 1), ('baixo', tm['baixo'], hp + GAP, -1)):
        q = lin(f, p['entra'], p['entra'] + 0.42)
        if q <= 0:
            continue
        e = eoc(q); e = e + 0.05 * math.sin(math.pi * clamp((q - 0.6) / 0.4)) * (q > 0.6)   # leve passada e volta
        dx = dirx * W * (1 - e)
        dy = (-1 if lado == 'cima' else 1) * (hp + GAP) * eic(sai)
        pan = painel(p, f, W, hp)
        vel = abs(dirx * W * 3 * (1 - q) ** 2 / (0.42 * FPS)) if q < 1 else 0
        if vel > 3:
            k = int(min(vel * 0.6, 60)) | 1
            pan = cv2.blur(pan, (k, 1))
        if sai > 0:
            k = int(min(H * 3 * sai ** 2 / (0.9 * FPS) * 0.5, 50)) | 1
            if k > 2:
                pan = cv2.blur(pan, (1, k))
        x0 = int(round(dx)); yy0 = int(round(y0 + dy))
        # sombra do painel sobre o que está atrás
        m = np.zeros((H, W, 1), np.float32)
        xa, xb = max(0, x0), min(W, x0 + W); ya, yb = max(0, yy0), min(H, yy0 + hp)
        if xb <= xa or yb <= ya:
            continue
        m[ya:yb, xa:xb] = 1
        img = img * sombra(m, 0, 10 if lado == 'cima' else -10, 34, 0.45)
        img[ya:yb, xa:xb] = pan[ya - yy0:yb - yy0, xa - x0:xb - x0]
    return img


def render_mesa(f):
    n = int(round(f * FPS))
    acc = None; cnt = 0
    for k in range(3):
        p = f'{BASE}/mesa/quadros/{n:05d}_{k}.jpg'
        if os.path.exists(p):
            im = cv2.cvtColor(cv2.imread(p), cv2.COLOR_BGR2RGB).astype(np.float32) / 255
            acc = im if acc is None else acc + im; cnt += 1
    img = acc / cnt if cnt else np.zeros((H, W, 3), np.float32)
    # frase, parte 1, sobre a mesa
    t = textos()
    img = ceu_nd(img, 0.36, 0.30 * sm(lin(f, B(M + 124), B(M + 125))) * (1 - sm(lin(f, B(M + 130), B(M + 131.5)))))
    sai = sm(lin(f, B(M + 130), B(M + 131.4)))
    for nome, t0 in (('f1', B(M + 124.6)), ('f2', B(M + 126.1))):
        k, dy, bl = revelar(f, t0, 1.1)
        t[nome].compor(img, k * (1 - sai), dy - sai * 36, bl + sai * 7, None, brilho=0.9)
    return img


N_INTRO = int(math.ceil(B(22) * FPS)) + 2


def render_tomada(i, f):
    tm = T[i]
    u = f - tm['f0']; d = tm['f1'] - tm['f0']
    if tm['tipo'] == 'intro':
        n = int(round(f * FPS))
        p = f'{BASE}/intro/quadros3/{min(n, N_INTRO - 1):05d}.jpg'
        return cv2.cvtColor(cv2.imread(p), cv2.COLOR_BGR2RGB).astype(np.float32) / 255
    if tm['tipo'] == 'paineis':
        return render_paineis(tm, f)
    if tm['tipo'] == 'mesa':
        return render_mesa(f)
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
        img = gradar(img, ganho, wb, 1.10)
        if tm.get('noite'):
            img = bloom(img, 0.62, 0.45, 26)
        if tm.get('final'):
            img = final(img, f)
        return img
    # foto
    foto = Foto.get(tm['foto'])
    cam = tm['cam'](u, d)
    z, cx, cy, par, foco, dof = cam[:6]
    vert = cam[6] if len(cam) > 6 else 0.0
    extra = [foto.d] + ([mascara_portal(foto)] if tm.get('titulo') else [])
    img, ex = foto.render(z, cx, cy, par, foco, dof, extra, vert)
    _prof[i] = ex[0]
    img = nitidez(img, 0.30, 1.4)
    img = gradar(img, ganho, wb, 1.08)
    if tm.get('do_branco'):
        q = lin(f, tm['f0'], tm['f0'] + 0.9)
        img = img + (1 - img) * (1 - eoc(q))
    if tm.get('titulo'):
        img = titulo(img, f, ex[1])
    if tm.get('chuva'):
        img = chuva(img, f - tm['f0'])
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
    img = ceu_nd(img, 0.40, 0.34 * sm(lin(f, B(M + 134), B(M + 135.5))))
    k, dy, bl = revelar(f, B(M + 135), 1.3)
    t['f3'].compor(img, k, dy, bl, None, brilho=0.9)
    preto = sm(lin(f, MUS_FIM + 1.8, MUS_FIM + 3.2))
    return img * (1 - preto)


# ------------------------------------------------------------------ v3: chuva, gotas, lente, giro, fita de filme, página
_chuva = {}


def _riscos(seed, n, comp, larg, alfa):
    r = np.random.default_rng(seed)
    tela = np.zeros((2 * H, W), np.float32)
    for _ in range(n):
        x = r.uniform(-100, W + 100); y = r.uniform(0, 2 * H); L = r.uniform(*comp)
        dx = L * 0.18
        cv2.line(tela, (int(x), int(y)), (int(x + dx), int(y + L)), float(r.uniform(*alfa)), larg, cv2.LINE_AA)
    return cv2.GaussianBlur(tela, (0, 0), 0.8)


def _gotas():
    if 'g' not in _chuva:
        r = np.random.default_rng(7)
        n = 46
        xs = r.uniform(-20, W + 20, n); ys = r.uniform(-20, H + 20, n)
        rs = r.uniform(9, 30, n) * r.choice([1.0, 1.0, 1.0, 1.7], n)
        vs = np.where(r.random(n) < 0.3, r.uniform(30, 120, n), 0.0)        # algumas escorrem
        atraso = np.sort(r.uniform(0, 0.5, n))[r.permutation(n)]
        _chuva['g'] = (xs, ys, rs, vs, atraso)
    return _chuva['g']


def campo_gotas(t, cresce=0.0):
    """Gotas na lente (metaballs): devolve máscara, deslocamento de refração (dx, dy) e brilho, em tamanho cheio."""
    xs, ys, rs, vs, atraso = _gotas()
    q = 4
    gy, gx = np.mgrid[0:H // q, 0:W // q].astype(np.float32) * q
    Fd = np.zeros_like(gx)
    for x, y, r, v, a in zip(xs, ys, rs, vs, atraso):
        g = clamp((cresce - a) / (1 - a)) if cresce > 0 else 0.0
        rr = r * (1 + 22 * g ** 1.7)
        yy = y + v * t * (1 + 3 * g)
        Fd += rr * rr / ((gx - x) ** 2 + (gy - yy) ** 2 + 4.0)
    h = np.sqrt(np.clip(1 - 1 / np.maximum(Fd, 1e-6), 0, 1))           # altura da gota (0 na borda, 1 no meio)
    hx = cv2.Sobel(h, cv2.CV_32F, 1, 0, ksize=3) / 8; hy = cv2.Sobel(h, cv2.CV_32F, 0, 1, ksize=3) / 8
    m = np.clip((Fd - 0.92) / 0.16, 0, 1)
    up = lambda a: cv2.resize(a, (W, H), interpolation=cv2.INTER_LINEAR)
    m, hx, hy, h = up(m), up(hx), up(hy), up(h)
    luz = (np.clip(-(hx * 0.6 + hy * 0.8) * 9, 0, 1) ** 6                 # reflexo pequeno do lado da luz (em cima, à esquerda)
           + np.clip((hx * 0.2 + hy * 0.98) * 7, 0, 1) ** 3 * 0.30) * m        # luz que atravessa a gota e acende a borda de baixo
    return m[..., None], hx, hy, h, luz[..., None]


def chuva(img, t):
    """Chuva fina passando e gotas na lente (com refração da própria cena)."""
    if 'r1' not in _chuva:
        _chuva['r1'] = _riscos(3, 900, (40, 110), 1, (0.05, 0.16))
        _chuva['r2'] = _riscos(5, 160, (120, 260), 2, (0.05, 0.12))
    out = img.copy()
    for k, vel in (('r1', 1900), ('r2', 2600)):
        o = int(t * vel) % H
        risco = _chuva[k][H - o:2 * H - o][..., None]
        out = 1 - (1 - out) * (1 - risco * np.array([0.85, 0.88, 0.92], np.float32))
    m, hx, hy, h, luz = campo_gotas(t)
    k = 260
    ref = cv2.remap(cv2.GaussianBlur(out, (0, 0), 1.2), gxx + hx * k, gyy + hy * k, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
    borda = (np.clip(1 - h * 2.2, 0, 1) ** 2)[..., None] * m * 0.55           # contorno escuro da gota
    out = out * (1 - m) + (ref * (1 - borda)) * m
    return np.clip(out + luz * 0.65, 0, 1)


def lente(img, r):
    """Desfoque de lente: os pontos de luz viram bolinhas (bokeh) em vez de sumirem."""
    if r < 0.5:
        return img
    alto = np.maximum(img - 0.78, 0) * 2.2
    b = cv2.GaussianBlur(img + alto, (0, 0), r)
    return np.clip(b / (1 + np.maximum(b - 1, 0)), 0, 1)


def rot_borrada(img, ang, vel, s=1.0):
    """Gira a imagem (graus) em volta do centro, com desfoque de rotação proporcional à velocidade (graus/quadro)."""
    n = int(clamp(abs(vel) / 1.2, 0, 14)) + 1
    acc = np.zeros_like(img)
    for j in range(n):
        a = ang + (vel * (j / (n - 1) - 0.5) if n > 1 else 0)
        Mr = cv2.getRotationMatrix2D((W / 2, H / 2), a, s)
        acc += cv2.warpAffine(img, Mr, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
    return acc / n


def fita(A, Bm, p):
    """Rolo de filme vertical: as duas fotos passam como quadros vizinhos, com perfurações nas bordas."""
    e = eio(p)
    sc = 1 - 0.24 * math.sin(math.pi * p) ** 0.7
    fw, fh = int(W * sc), int(H * sc)
    gap = int(46 * sc); pitch = fh + gap
    fundo = cv2.GaussianBlur(cv2.resize(A * (1 - e) + Bm * e, (W // 8, H // 8)), (0, 0), 4)
    canvas = cv2.resize(fundo, (W, H)) * 0.22
    largura = int(fw * 1.17); x0 = (W - largura) // 2
    canvas[:, max(0, x0):min(W, x0 + largura)] = np.array([0.05, 0.04, 0.035], np.float32)
    ya = H / 2 - fh / 2 - pitch * e
    furo = int(pitch / 7)
    for lado in (x0 + int(largura * 0.028), x0 + largura - int(largura * 0.028) - int(fw * 0.045)):
        y = ya - pitch
        while y < H + pitch:
            for k in range(7):
                yy = int(y + k * furo + furo * 0.3)
                if -40 < yy < H:
                    cv2.rectangle(canvas, (lado, yy), (lado + int(fw * 0.045), yy + int(furo * 0.42)), (0.80, 0.76, 0.68), -1, cv2.LINE_AA)
            y += pitch
    xa = (W - fw) // 2
    for img, y in ((A, ya), (Bm, ya + pitch)):
        q = cv2.resize(img, (fw, fh), interpolation=cv2.INTER_AREA)
        y0 = int(round(y)); a, b = max(0, y0), min(H, y0 + fh)
        if b > a:
            canvas[a:b, xa:xa + fw] = q[a - y0:b - y0]
    v = abs(pitch * (eio(clamp(p + 0.5 / (0.48 * FPS))) - eio(clamp(p - 0.5 / (0.48 * FPS)))))
    if v > 4:
        k = int(min(v * 0.30, 40)) | 1
        canvas = cv2.blur(canvas, (1, k))
    return canvas


def pagina(A, Bm, phi):
    """Página do livro virando em volta da borda esquerda (phi em graus, 0..180); Bm é a página de baixo."""
    D = 4200.0
    c, s_ = math.cos(math.radians(phi)), math.sin(math.radians(phi))
    def pt(X, Y, Z):
        k = D / (D + Z)
        return [W / 2 + X * k, H / 2 + Y * k]
    xr, zr = -W / 2 + W * c, -W * 0.5 * s_
    dst = np.float32([pt(-W / 2, -H / 2, 0), pt(xr, -H / 2, zr), pt(xr, H / 2, zr), pt(-W / 2, H / 2, 0)])
    if c >= 0:
        tex = A * (0.62 + 0.38 * c)
        faixa = np.exp(-((gxx / W - (1 - phi / 90) * 0.9) / 0.22) ** 2)[..., None]     # reflexo correndo na página
        tex = np.clip(tex + faixa * 0.08 * s_, 0, 1)
        src = np.float32([[0, 0], [W, 0], [W, H], [0, H]])
    else:
        tex = np.ones_like(A) * np.array([0.92, 0.89, 0.83], np.float32) * (0.55 + 0.45 * -c)
        tex = tex * 0.93 + cv2.flip(A, 1) * 0.07
        src = np.float32([[W, 0], [0, 0], [0, H], [W, H]])
    Hm = cv2.getPerspectiveTransform(src, dst)
    rgba = np.dstack([tex, np.ones((H, W, 1), np.float32)])
    out = cv2.warpPerspective(rgba, Hm, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT, borderValue=(0, 0, 0, 0))
    a = out[..., 3:4]
    baixo = Bm * sombra(a, 40 * s_ + 10, 18, 46, 0.6 * s_ ** 0.6)
    return np.clip(out[..., :3] + baixo * (1 - a), 0, 1)


# ------------------------------------------------------------------ montagem do quadro (com transições)
def quadro(f):
    for i, tm in enumerate(T):
        if tm['f0'] <= f < tm['f1'] or i == len(T) - 1:
            break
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


def lum(img):
    return (img @ np.array([0.2126, 0.7152, 0.0722], np.float32))[..., None]


def transicao(i, f, Tc, da, db, lado):
    tipo = T[i]['saida']
    k = tipo[0]
    p = lin(f, Tc - da, Tc + db)            # progresso na janela inteira
    if k == 'whip':
        dr = tipo[1]
        if lado == 'A':
            q = lin(f, Tc - da, Tc); dx = dr * W * 0.9 * eic(q)
            v = dr * W * 0.9 * 3 * q * q / (da * FPS)
            return deslocar(render_tomada(i, f), dx, 0, abs(v) * 0.6)
        q = lin(f, Tc, Tc + db); dx = -dr * W * 0.9 * (1 - eoc(q))
        v = W * 0.9 * 3 * (1 - q) ** 2 / (db * FPS)
        return deslocar(render_tomada(i + 1, f), dx, 0, abs(v) * 0.6)

    if k == 'whipv':
        # chicote pra cima: sai da plataforma e cai na descida da tirolesa
        if lado == 'A':
            q = lin(f, Tc - da, Tc); dy = H * 0.9 * eic(q)
            v = H * 0.9 * 3 * q * q / (da * FPS)
            return deslocar(render_tomada(i, f), 0, dy, abs(v) * 0.5)
        q = lin(f, Tc, Tc + db); dy = -H * 0.9 * (1 - eoc(q))
        v = H * 0.9 * 3 * (1 - q) ** 2 / (db * FPS)
        return deslocar(render_tomada(i + 1, f), 0, dy, abs(v) * 0.5)

    if k == 'zoomflash':
        px, py = tipo[1]
        if lado == 'A':
            q = lin(f, Tc - da, Tc)
            img = render_tomada(i, f)
            img = escalar(img, 1 + 1.8 * eic(q), px, py)
            img = zoom_radial(img, px, py, 0.55 * eic(q))
            return np.clip(img + 0.9 * eic(q), 0, 1)
        q = lin(f, Tc, Tc + db)
        img = render_tomada(i + 1, f)
        img = escalar(img, mix(1.9, 1.0, eoc(q)), W / 2, H / 2)
        img = zoom_radial(img, W / 2, H / 2, 0.45 * (1 - eoc(q)))
        return np.clip(img + 1.0 * (1 - eoc(q)), 0, 1)

    if k == 'impressa':
        # a foto da porta do avião vira uma foto impressa e é jogada pra fora; o vídeo do aeroporto está embaixo
        fundo = render_tomada(i + 1, max(f, Tc - 0.05))
        q1 = sm(lin(f, Tc - da, Tc)); q2 = lin(f, Tc, Tc + db)
        borr = 7 * (1 - q2) * min(1, q1 * 2) + 0.01
        fundo = cv2.GaussianBlur(fundo, (0, 0), borr) * mix(0.62, 1.0, eoc(q2)) if borr > 0.3 else fundo
        fundo = escalar(fundo, mix(1.08, 1.0, eoc(q2)), W / 2, H / 2)
        if q2 >= 1:
            return fundo
        tex = cartao(render_tomada(i, min(f, Tc)), 46)
        out = np.zeros((H, W, 3), np.float32); amask = np.zeros((H, W, 1), np.float32)
        subs = (0.0,) if q2 <= 0 else (-0.33, 0.0, 0.33)
        for sub in subs:
            g2 = clamp(q2 + sub / (db * FPS)) if q2 > 0 else 0
            e2 = eic(g2)
            s = mix(1.0, 0.80, q1) * mix(1.0, 0.72, e2)
            rz = math.radians(mix(0, -4, q1) + mix(0, -24, e2)); ry = math.radians(mix(0, 11, q1) + mix(0, 22, e2))
            tx = W / 2 + mix(0, -1500, e2); ty = H / 2 + mix(0, -18, q1) + mix(0, -380, e2)
            rgb, a = pousar(tex, s, math.radians(mix(0, 4, q1)), ry, rz, tx, ty)
            out += rgb; amask += a
        out /= len(subs); amask /= len(subs)
        fundo = fundo * sombra(amask, 26, 44, 30, 0.6 * min(1, q1 * 3))
        return np.clip(out + fundo * (1 - amask), 0, 1)

    if k == 'profundidade':
        # o fundo do portal (céu, ciprestes) se desfaz primeiro e a família por último, com uma luz quente na frente da onda
        A = render_tomada(i, f); Bm = render_tomada(i + 1, f)
        d = _prof.get(i)
        if d is None:
            return A
        lo, hi = np.percentile(d[::8, ::8], 2), np.percentile(d[::8, ::8], 98)
        longe = 1 - np.clip((d - lo) / max(hi - lo, 1e-3), 0, 1)
        th = mix(1.08, -0.08, sm(p))
        m = np.clip((longe - th) / 0.10 + 0.5, 0, 1)[..., None]
        m = m * m * (3 - 2 * m)
        borda = np.exp(-((longe - th) / 0.045) ** 2)[..., None] * math.sin(math.pi * p) * 0.42
        img = A * (1 - m) + Bm * m
        return np.clip(img + borda * np.array([1.0, 0.90, 0.74], np.float32), 0, 1)

    if k == 'fumaca':
        # a fumaça do drift cobre a tela e o próximo plano sai dela
        A = render_tomada(i, f); Bm = render_tomada(i + 1, f)
        N = campo_fumaca((f - (Tc - da)) * 900)
        th = mix(1.12, -0.12, sm(p))
        m = np.clip((N - th) / 0.16 + 0.5, 0, 1)[..., None]
        dens = np.exp(-((N - th) / 0.11) ** 2)[..., None] * 0.75 * math.sin(math.pi * p) ** 0.7
        env = math.sin(math.pi * p) ** 1.5
        img = A * (1 - m) + Bm * m
        img = img * (1 - dens) + dens * np.array([0.90, 0.91, 0.93], np.float32)
        return np.clip(img + (0.86 - img) * 0.22 * env, 0, 1)

    if k == 'agua':
        # ondas na tela, como mergulhar: o aquário aparece através delas
        env = math.sin(math.pi * p)
        r = np.sqrt((gxx - W / 2) ** 2 + (gyy - H * 0.55) ** 2)
        fase = r / 64 - (f - (Tc - da)) * 15
        amp = 30 * env * np.exp(-r / 1400)
        dx = (gxx - W / 2) / (r + 1) * np.sin(fase) * amp; dy = (gyy - H * 0.55) / (r + 1) * np.sin(fase) * amp
        mx_, my_ = gxx + dx, gyy + dy
        c = sm(lin(f, Tc - 0.14, Tc + 0.14))
        img = 0
        if c < 1:
            img = img + cv2.remap(render_tomada(i, f), mx_, my_, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT) * (1 - c)
        if c > 0:
            img = img + cv2.remap(render_tomada(i + 1, f), mx_, my_, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT) * c
        brilho = (np.maximum(np.sin(fase), 0) ** 10 * env * 0.10 * np.exp(-r / 1200))[..., None]
        img = img * mix(np.ones(3, np.float32), np.array([0.90, 0.99, 1.08], np.float32), env * 0.7) + brilho
        return np.clip(img, 0, 1)

    if k == 'luz':
        # vazamento de luz quente: sai do azul do aquário pro sol do Velho Oeste
        c = sm(lin(f, Tc - 0.09, Tc + 0.09))
        img = render_tomada(i, f) * (1 - c) if c < 1 else 0
        if c > 0:
            img = img + render_tomada(i + 1, f) * c
        env = math.exp(-((f - Tc) / 0.20) ** 2)
        x = mix(-500, W + 500, p)
        leak = np.zeros((H, W, 3), np.float32)
        for (ox, oy, sx_, sy_, cor) in ((0, 700, 520, 900, (1.0, 0.52, 0.18)), (-260, 1300, 420, 700, (1.0, 0.30, 0.12)),
                                        (240, 300, 380, 520, (1.0, 0.86, 0.52))):
            g = np.exp(-(((gxx - x - ox) / sx_) ** 2 + ((gyy - oy) / sy_) ** 2))[..., None]
            leak += g * np.array(cor, np.float32)
        leak = np.clip(leak * env * 1.15, 0, 1)
        return np.clip(1 - (1 - img) * (1 - leak), 0, 1)

    if k == 'carta':
        # a foto do Velho Oeste vira como uma carta e no verso está o reino medieval
        if lado == 'A':
            q = lin(f, Tc - da, Tc); face = render_tomada(i, f)
            ang = 90 * eic(q); s = mix(1.0, 0.84, sm(min(1, q * 1.7)))
        else:
            q = lin(f, Tc, Tc + db); face = render_tomada(i + 1, f)
            ang = -90 * (1 - eoc(q)); s = mix(0.84, 1.0, sm(clamp(q * 1.3)))
        fundo = cv2.resize(cv2.GaussianBlur(cv2.resize(face, (135, 240)), (0, 0), 9), (W, H)) * 0.30
        rgb, a = pousar(cartao(face, 46), s, 0.0, math.radians(ang), 0.0, W / 2, H / 2, D=2200)
        fundo = fundo * sombra(a, 0, 34, 40, 0.5)
        return np.clip(rgb + fundo * (1 - a), 0, 1)

    if k == 'apagar':
        # as luzes se apagam (blecaute de teatro) e o palco acende de dentro pra fora
        if lado == 'A':
            q = lin(f, Tc - da, Tc)
            return render_tomada(i, f) * (1 - eic(q)) ** 1.6
        q = lin(f, Tc, Tc + db)
        Bm = render_tomada(i + 1, f)
        L = lum(Bm)
        th = mix(0.95, 0.0, eoc(q))
        m = np.clip((L - th) / 0.22 + 0.2, 0, 1)
        img = Bm * mix(m, 1.0, eoc(q) ** 2)
        return bloom(img, 0.60, 0.45 * (1 - q), 30)

    if k == 'foto':
        # o show congela como foto (flash) e a câmera recua: é uma foto impressa em cima da mesa
        if lado == 'A':
            q = lin(f, Tc - da, Tc)
            img = escalar(render_tomada(i, f), mix(1.0, ZOOM_FOTO, eio(q)), W / 2, H / 2)
            return np.clip(img + 0.9 * lin(f, Tc - 0.07, Tc), 0, 1)
        q = lin(f, Tc, Tc + db)
        return np.clip(render_tomada(i + 1, f) + 0.9 * (1 - q) ** 2, 0, 1)

    if k == 'gotas':
        # as gotas da chuva crescem, se juntam e dentro delas já está o próximo plano
        t = f - T[i]['f0']
        A = render_tomada(i, min(f, Tc - 1e-3)) if p < 0.995 else None
        Bm = render_tomada(i + 1, f)
        m, hx, hy, h, luz = campo_gotas(t, sm(p))
        fim = sm(lin(p, 0.78, 1.0))
        m = np.maximum(m, fim)
        kk = 220 * (1 - fim)
        refB = cv2.remap(Bm, gxx + hx * kk, gyy + hy * kk, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
        borda = (np.clip(1 - h * 2.2, 0, 1) ** 2)[..., None] * m * 0.5 * (1 - fim)
        img = refB * m * (1 - borda) + (A * (1 - m) if A is not None else 0)
        return np.clip(img + luz * 0.6 * (1 - fim), 0, 1)

    if k == 'tremor':
        # o rugido do T-rex: soco de zoom e a tela tremendo, com as cores se separando
        if lado == 'A':
            q = lin(f, Tc - da, Tc)
            return escalar(render_tomada(i, f), 1 + 0.12 * eic(q), W / 2, H * 0.35)
        q = lin(f, Tc, Tc + db); amp = (1 - q) ** 2
        img = render_tomada(i + 1, f)
        ang = 1.4 * amp * math.sin(f * 83); dx = 38 * amp * math.sin(f * 97); dy = 28 * amp * math.sin(f * 131 + 1)
        Mr = cv2.getRotationMatrix2D((W / 2, H / 2), ang, 1.05 + 0.08 * amp); Mr[0, 2] += dx; Mr[1, 2] += dy
        img = cv2.warpAffine(img, Mr, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
        ca = int(round(12 * amp))
        if ca:
            img = img.copy(); img[..., 0] = np.roll(img[..., 0], ca, 1); img[..., 2] = np.roll(img[..., 2], -ca, 1)
        return np.clip(img * (1 + 0.18 * amp), 0, 1)

    if k == 'foco':
        # troca de foco: a ponte desfoca (bolinhas de luz) e o arvorismo entra em foco
        c = sm(lin(f, Tc - 0.10, Tc + 0.10))
        img = 0
        if c < 1:
            qa = lin(f, Tc - da, Tc)
            img = img + escalar(lente(render_tomada(i, f), 26 * eic(qa)), 1 + 0.04 * sm(qa), W / 2, H / 2) * (1 - c)
        if c > 0:
            qb = lin(f, Tc, Tc + db)
            img = img + escalar(lente(render_tomada(i + 1, f), 26 * (1 - eoc(qb))), 1 + 0.04 * (1 - sm(qb)), W / 2, H / 2) * c
        return img

    if k == 'tunel':
        # a câmera passa pelo arco do Túnel Oceânico; a família passa por nós e do outro lado está o aquário
        xL, xR, yT, yS, yF = tipo[1]
        tm = T[i]; foto = Foto.get(tm['foto']); dd = tm['f1'] - tm['f0']
        z, cx, cy = tm['cam'](dd, dd)[:3]
        s = max(W / foto.w, H / foto.h) * z
        mx, my = W / (2 * s * foto.w), H / (2 * s * foto.h)
        cx = clamp(cx, mx + 0.012, 1 - mx - 0.012); cy = clamp(cy, my + 0.012, 1 - my - 0.012)
        X = lambda xn: W / 2 + (xn - cx) * foto.w * s
        Y = lambda yn: H / 2 + (yn - cy) * foto.h * s
        ax0, ax1, ayT, ayS, ayF = X(xL), X(xR), Y(yT), Y(yS), Y(yF)
        acx, acy = (ax0 + ax1) / 2, (ayS + ayF) / 2
        e = eio(p)
        A = render_tomada(i, min(f, Tc - 1e-3)); d = _prof[i]
        zf = 1 + 2.8 * e ** 1.5; zn = 1 + 5.0 * e ** 1.3
        Af = zoom_radial(escalar(A, zf, acx, acy), acx, acy, 0.10 * math.sin(math.pi * p))
        An = escalar(A, zn, acx, acy)
        dn = cv2.warpAffine(d, np.float32([[zn, 0, acx * (1 - zn)], [0, zn, acy * (1 - zn)]]), (W, H), borderMode=cv2.BORDER_REFLECT)
        lo, hi = np.percentile(d[::8, ::8], 60), np.percentile(d[::8, ::8], 99)
        nm = np.clip(((dn - lo) / max(hi - lo, 1e-3) - 0.55) / 0.15, 0, 1)
        nm = cv2.GaussianBlur(nm, (0, 0), 2)[..., None] * (1 - sm(lin(e, 0.30, 0.70)))
        # arco escalado: dentro dele já é o aquário
        xs_ = acx + (gxx - acx) / zf; ys_ = acy + (gyy - acy) / zf
        rx = (ax1 - ax0) / 2; ry = max(ayS - ayT, 1)
        dentro = np.where(ys_ >= ayS, (np.abs(xs_ - acx) <= rx) & (ys_ <= ayF),
                          ((xs_ - acx) / rx) ** 2 + ((ys_ - ayS) / ry) ** 2 <= 1).astype(np.float32)
        am = cv2.GaussianBlur(dentro, (0, 0), 3 + 10 * e)[..., None]
        am = np.maximum(am, sm(lin(e, 0.82, 1.0)))
        Bm = escalar(render_tomada(i + 1, f), mix(0.62, 1.0, sm(lin(e, 0.0, 0.55))), acx, acy)
        img = Af * (1 - am) + Bm * am
        borda = np.clip(am * (1 - am) * 4, 0, 1) * math.sin(math.pi * clamp(e * 1.2))
        img = img + borda * np.array([0.25, 0.55, 0.85], np.float32) * 0.35
        img = img * (1 - nm) + An * nm
        return np.clip(img, 0, 1)

    if k == 'arco':
        # um arco casa com o outro: Madagascar vira o Crazy River
        c = sm(p)
        A = escalar(render_tomada(i, f), 1 + 0.10 * c, W / 2, H * 0.42)
        Bm = escalar(render_tomada(i + 1, f), 1 + 0.10 * (1 - c), W / 2, H * 0.42)
        return np.clip(A * (1 - c) + Bm * c + 0.05 * math.sin(math.pi * p), 0, 1)

    if k == 'giro':
        # a xícara gira e o giro continua na montanha-russa
        if lado == 'A':
            q = lin(f, Tc - da, Tc)
            return rot_borrada(render_tomada(i, f), 80 * eic(q), 80 * 3 * q * q / (da * FPS), 1 + 0.30 * eic(q))
        q = lin(f, Tc, Tc + db)
        return rot_borrada(render_tomada(i + 1, f), -80 * (1 - eoc(q)), 80 * 3 * (1 - q) ** 2 / (db * FPS), 1 + 0.30 * (1 - eoc(q)))

    if k == 'filme':
        # as duas fotos passam como quadros de um rolo de filme
        return fita(render_tomada(i, min(f, Tc - 1e-3)), render_tomada(i + 1, max(f, Tc)), p)

    if k == 'pagina':
        # a página do livro gigante vira e embaixo já é fim de tarde
        if lado == 'A':
            q = lin(f, Tc - da, Tc)
            return pagina(render_tomada(i, f), render_tomada(i + 1, f), 180 * sm(q) ** 1.15)
        return render_tomada(i + 1, f)

    if k == 'entrar':
        c = sm(lin(f, Tc - da, Tc))
        return render_tomada(i, f) * (1 - c) + render_tomada(i + 1, f) * c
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
