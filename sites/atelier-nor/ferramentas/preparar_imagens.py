#!/usr/bin/env python3
"""Prepara as imagens do Atelier NØR a partir das fotos originais do Wikimedia Commons.

Uso: python3 preparar_imagens.py <pasta_com_hi_e_th> <saida_img>
  - <pasta>/hi/NNN.jpg  = miniatura em alta (1280 px ou mais) baixada do Commons
  - <pasta>/th/NNN.jpg  = miniatura de 500 px (provisória, usada se a alta ainda não chegou)

O que faz:
  1. Tratamento de cor único em todas as fotos (mesma "luz de revista"): leve dessaturação,
     preto levantado (fosco), curva suave e um quase nada de calor. É o que dá coerência
     a fotos de fotógrafos diferentes.
  2. Apaga o letreiro do edifício real na foto do topo (marca fictícia não pode mostrar
     nome de instituição real).
  3. Mapa de profundidade do topo (céu longe, edifício no meio, água perto).
  4. Estágios do Processo gerados da MESMA foto (curvas de nível, croqui a lápis,
     desenho técnico, maquete branca, obra). Interpretações gráficas, não desenhos reais.
  5. Mapas de altura dos materiais (relevo tirado da luminância, só as frequências médias).
Nada de IA generativa: tudo é a foto real tratada.
"""
import os, sys
import numpy as np
from PIL import Image, ImageFilter, ImageOps, ImageDraw

ORIG, SAIDA = sys.argv[1], sys.argv[2]
os.makedirs(SAIDA, exist_ok=True)


def abre(i):
    for p in ('hi', 'th'):
        f = os.path.join(ORIG, p, '%03d.jpg' % i)
        if os.path.exists(f) and os.path.getsize(f) > 5000:
            return Image.open(f).convert('RGB'), p
    raise SystemExit('falta a foto %d' % i)


def grade(im, sat=.86, calor=1.0):
    a = np.asarray(im).astype(np.float32) / 255
    lum = (a @ np.array([.2126, .7152, .0722], np.float32))[..., None]
    a = lum + (a - lum) * sat
    a = a * np.array([1.012 * calor, 1.0, .975 / calor], np.float32)
    a = np.clip(a, 0, 1)
    a = a * a * (3 - 2 * a) * .18 + a * .82            # curva em S bem suave
    a = .028 + a * .955                                  # preto fosco, branco sem estourar
    return Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8))


def salva(im, nome, larg, q=74):
    if im.width > larg:
        im = im.resize((larg, round(im.height * larg / im.width)), Image.LANCZOS)
    im.save(os.path.join(SAIDA, nome + '.webp'), 'WEBP', quality=q, method=6)
    return im


def corta(im, prop, cx=.5, cy=.5):
    """Recorta na proporção larg/alt, centrado em (cx, cy)."""
    w, h = im.size
    if w / h > prop:
        nw = round(h * prop); x = round((w - nw) * cx); return im.crop((x, 0, x + nw, h))
    nh = round(w / prop); y = round((h - nh) * cy); return im.crop((0, y, w, y + nh))


# ---------------------------------------------------------------- topo (Pavilhão)
hero, q = abre(0)
W, H = hero.size
if q == 'hi':
    # o letreiro fica no vidro entre os montantes, ~ (0,786..0,868 , 0,530..0,556)
    x0, x1, y0, y1 = int(.783 * W), int(.872 * W), int(.528 * H), int(.560 * H)
    remendo = hero.crop((x0, y0 + int(.06 * H), x1, y1 + int(.06 * H)))
    mask = Image.new('L', remendo.size, 0)
    ImageDraw.Draw(mask).rectangle((6, 4, remendo.width - 6, remendo.height - 4), fill=255)
    hero.paste(remendo, (x0, y0), mask.filter(ImageFilter.GaussianBlur(5)))
hero_g = grade(hero, sat=.9)
salva(hero_g, 'lam-0', 2400, 72)
og = corta(hero_g, 1200 / 630, .62, .55).resize((1200, 630), Image.LANCZOS); og.save(os.path.join(SAIDA, 'og.jpg'), quality=82)

# mapa de profundidade: céu = 0, edifício = .42, água = .55 → 1
dw = 640; dh = round(H * dw / W)
yy, xx = np.mgrid[0:dh, 0:dw].astype(np.float32)
u, v = xx / dw, yy / dh
parede = .278 + (.398 - .278) * np.clip(u / .59, 0, 1)            # topo da parede de concreto
vidro = np.where(u < .18, 1.0, .305 - (.305 - .045) * np.clip((u - .18) / .82, 0, 1))
horizonte_ceu = np.minimum(parede, vidro)
agua0 = .755
d = np.full((dh, dw), .42, np.float32)
d[v < horizonte_ceu] = 0.0
k = np.clip((v - agua0) / (1 - agua0), 0, 1)
d = np.where(v > agua0, .55 + .45 * k, d)
dep = Image.fromarray((d * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(6))
dep.save(os.path.join(SAIDA, 'lam-0-prof.webp'), 'WEBP', quality=80)

# ---------------------------------------------------------------- fotos das obras
FOTOS = {
    'lam-1': 1, 'lam-2': 2, 'lam-3': 6, 'lam-4': 7, 'lam-5': 8, 'lam-6': 9,
    'cap-0': 49, 'cap-1': 40, 'cap-2': 41, 'cap-3': 43, 'cap-4': 45, 'cap-5': 46, 'cap-6': 36,
    'ter-0': 19, 'ter-1': 20, 'ter-2': 22,
    'cha-0': 77, 'cha-1': 80, 'cha-2': 79, 'cha-3': 76,
    'est-0': 75, 'est-1': 74,
}
for nome, i in FOTOS.items():
    im, _ = abre(i)
    salva(grade(im), nome, 1600, 74)

# detalhe da parede de Vals sem as anotações vermelhas de medida (lado direito da foto)
im, _ = abre(24)
w, h = im.size
salva(grade(corta(im.crop((int(.42 * w), 0, w, h)), 4 / 5)), 'ter-3', 1600, 74)

# ---------------------------------------------------------------- materiais (cor + altura)
def altura(im, raio_fino=1.2, raio_largo=24, lado=768):
    g = ImageOps.grayscale(im)
    if g.width > lado:
        g = g.resize((lado, round(g.height * lado / g.width)), Image.LANCZOS)
    a = np.asarray(g.filter(ImageFilter.GaussianBlur(raio_fino))).astype(np.float32)
    b = np.asarray(g.filter(ImageFilter.GaussianBlur(raio_largo))).astype(np.float32)
    hp = a - b                                       # tira a iluminação "assada" da foto
    hp = (hp - hp.mean()) / (hp.std() * 4 + 1e-3) + .5
    return Image.fromarray((np.clip(hp, 0, 1) * 255).astype(np.uint8))


def neutro(im):
    """Achata a luz da foto (divide pela média local) pra reacender no WebGL sem luz dupla."""
    a = np.asarray(im).astype(np.float32)
    m = np.asarray(im.filter(ImageFilter.GaussianBlur(60))).astype(np.float32)
    lum_m = m.mean(axis=2, keepdims=True)
    a = a / (lum_m + 8) * lum_m.mean()
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))


MAT = {'concreto': (23, None), 'madeira': (85, None), 'pedra': (22, (.0, .0, .62, 1.0)), 'travertino': (3, None)}
for nome, (i, cx) in MAT.items():
    im, _ = abre(i)
    if cx:
        w, h = im.size; im = im.crop((int(cx[0] * w), int(cx[1] * h), int(cx[2] * w), int(cx[3] * h)))
    im = corta(im, 16 / 10)
    if nome == 'madeira':           # tábua cinza envelhecida → tom de madeira natural, sem saturar
        a = np.asarray(im).astype(np.float32) / 255
        lum = a.mean(axis=2, keepdims=True)
        a = lum * np.array([1.12, .97, .78], np.float32) * .96 + a * .1
        im = Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8))
    base = grade(neutro(im), sat=.8)
    salva(base, 'mat-' + nome, 1400, 76)
    altura(im).save(os.path.join(SAIDA, 'mat-%s-h.webp' % nome), 'WEBP', quality=82)

# ---------------------------------------------------------------- processo (5 estágios, mesma moldura 4:5)
torre, _ = abre(40)
torre = corta(torre, 4 / 5, .5, .55)
LADO = (960, 1200)
torre = torre.resize(LADO, Image.LANCZOS)
papel = Image.new('RGB', LADO, (240, 236, 228))

# 5 · obra
obra = grade(torre)
obra.save(os.path.join(SAIDA, 'proc-5.webp'), 'WEBP', quality=74)

g = ImageOps.grayscale(torre)
# 2 · croqui a lápis (subexposição de cor: cinza / (1 - desfoque do negativo))
neg = ImageOps.invert(g).filter(ImageFilter.GaussianBlur(9))
a = np.asarray(g).astype(np.float32); b = np.asarray(neg).astype(np.float32)
lapis = np.clip(a * 255 / (255 - b + 1), 0, 255)
lapis = 255 - (255 - lapis) * 1.35
lapis = np.asarray(Image.fromarray(np.clip(lapis, 0, 255).astype(np.uint8)).filter(ImageFilter.MedianFilter(3))).astype(np.float32)
ruido = 0
lapis = np.clip(lapis + ruido, 0, 255)
papel_a = np.asarray(papel).astype(np.float32)
croqui = papel_a * (lapis[..., None] / 255)
Image.fromarray(np.clip(croqui, 0, 255).astype(np.uint8)).save(os.path.join(SAIDA, 'proc-2.webp'), 'WEBP', quality=72)

# máscara da torre: o que não é céu, acima da linha do campo
rgb = np.asarray(torre).astype(np.float32)
ceu = ((rgb[..., 2] - rgb[..., 0]) > 18) | (rgb.mean(-1) > 205)
ceu_img = Image.fromarray((ceu * 255).astype(np.uint8)).filter(ImageFilter.MedianFilter(9)).filter(ImageFilter.MaxFilter(3))
ceu = np.asarray(ceu_img) > 127
H, W = ceu.shape
cx = W // 2
esq = np.full(H, -1); dir_ = np.full(H, -1)
for y in range(H):                         # extensão da torre em cada linha onde há céu dos dois lados
    l = np.where(ceu[y, :cx])[0]; r = np.where(ceu[y, cx:])[0]
    if len(l) and len(r) and ceu[y].mean() > .04:
        esq[y] = l.max() + 1; dir_[y] = cx + r.min()
ok = np.where(esq >= 0)[0]
topo = ok[0]
fim_ceu = ok[-1]
solo = int(H * .915)                       # base da torre sobre o gramado
ref = ok[(ok > fim_ceu - int(H * .2))]     # tendência das bordas no último trecho com céu
pe = np.polyfit(ref, esq[ref], 1); pd_ = np.polyfit(ref, dir_[ref], 1)
massa = np.zeros((H, W), bool)
for y in range(topo, solo):
    if y <= fim_ceu: l, r = esq[y], dir_[y]
    else: l, r = int(np.polyval(pe, y)), int(np.polyval(pd_, y))
    massa[y, max(0, l):min(W, r)] = True
mk = np.asarray(Image.fromarray((massa * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.GaussianBlur(1.2))).astype(np.float32) / 255

# 3 · desenho técnico: contorno da torre + camadas de concretagem, linha do chão, sem ruído de céu
suave = g.filter(ImageFilter.GaussianBlur(2.4))
s = np.asarray(suave).astype(np.float32)
gx = np.zeros_like(s); gy = np.zeros_like(s)
gx[:, 1:-1] = s[:, 2:] - s[:, :-2]; gy[1:-1] = s[2:] - s[:-2]
mag = np.hypot(gx, gy) * np.asarray(Image.fromarray((mk * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(9))).astype(np.float32) / 255
lim = np.percentile(mag[mk > .5], 82)
traco = np.clip((mag - lim) / (lim * 1.4), 0, 1) * .55
ex = np.hypot(*np.gradient(mk)) ; contorno = np.clip(ex * 3.2, 0, 1)
traco = np.maximum(traco, contorno)
traco[solo:solo + 2, :] = .9
for yy in range(solo + 18, H, 14):        # hachura leve do terreno
    traco[yy, ::1] = np.maximum(traco[yy], .18)
desenho = papel_a * (1 - .85 * traco[..., None])
Image.fromarray(desenho.astype(np.uint8)).save(os.path.join(SAIDA, 'proc-3.webp'), 'WEBP', quality=78)

# 4 · maquete branca: volume em gesso, luz da foto achatada, sombra no papel
lum = np.asarray(g.filter(ImageFilter.GaussianBlur(14))).astype(np.float32) / 255
fino = np.asarray(g.filter(ImageFilter.GaussianBlur(1.4))).astype(np.float32) / 255
detalhe = fino - np.asarray(g.filter(ImageFilter.GaussianBlur(6))).astype(np.float32) / 255
face = np.clip(.86 + (lum - lum[mk > .5].mean()) * 1.1 + detalhe * .3, .6, 1)
gesso = np.stack([face * 247, face * 244, face * 237], -1)
fundo = np.zeros((H, W, 3), np.float32) + np.array([228, 224, 216], np.float32)
yy = np.linspace(0, 1, H)[:, None]
fundo *= (1 - .08 * yy)[..., None]                       # papel da mesa
sombra = np.roll(np.roll(mk, int(W * .11), 1), int(H * .015), 0)
sombra = np.asarray(Image.fromarray((sombra * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(10))).astype(np.float32) / 255
sombra[:solo - 4] *= 0
fundo *= (1 - .22 * sombra)[..., None]
maq = fundo * (1 - mk[..., None]) + gesso * mk[..., None]
Image.fromarray(np.clip(maq, 0, 255).astype(np.uint8)).save(os.path.join(SAIDA, 'proc-4.webp'), 'WEBP', quality=76)

# 1 · escuta: o campo (mesma obra, vista de longe) desbotado + curvas de nível
campo, _ = abre(49)
campo = corta(campo, 4 / 5, .52, .5).resize(LADO, Image.LANCZOS)
cg = np.asarray(ImageOps.grayscale(campo)).astype(np.float32) / 255
yy = np.linspace(0, 1, LADO[1])[:, None]; xx = np.linspace(0, 1, LADO[0])[None, :]
relevo = .55 * yy + .12 * np.sin(xx * 7 + yy * 3) + .08 * np.sin(xx * 15 - yy * 9) + .05 * np.asarray(Image.fromarray((cg * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(30))).astype(np.float32) / 255
niveis = np.abs(np.sin(relevo * np.pi * 8))
curva = np.clip(1 - niveis / .045, 0, 1)
base = .35 + .65 * (cg * .5 + .5)
esc = papel_a * base[..., None] * .55 + papel_a * .45
esc = esc * (1 - .55 * curva[..., None])
Image.fromarray(np.clip(esc, 0, 255).astype(np.uint8)).save(os.path.join(SAIDA, 'proc-1.webp'), 'WEBP', quality=74)

print('ok:', len(os.listdir(SAIDA)), 'arquivos em', SAIDA)
