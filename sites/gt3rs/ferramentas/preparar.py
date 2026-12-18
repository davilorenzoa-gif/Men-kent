"""Prepara os assets do GT3 RS · The Art of Performance.
Uso: python3 -I ferramentas/preparar.py <pasta_commons> <dav2.onnx>
Lê imagens já no repo (sites/911-edicoes/img) + fotos do Commons baixadas,
gera img/*.webp, img/hero-prof.png (profundidade, Depth Anything V2 Small, Apache 2.0)
e fonts/ (Roboto Flex recortada, OFL)."""
import sys, os, numpy as np
from PIL import Image, ImageFilter
AQUI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REPO = os.path.dirname(os.path.dirname(AQUI))
ORIG = os.path.join(REPO, 'sites/911-edicoes/img')
commons, modelo = sys.argv[1], sys.argv[2]
img = lambda n: os.path.join(AQUI, 'img', n)

# 1) Herói: quadro do Flow (GT3 RS grafite), emblema ilegível apagado
h = Image.open(os.path.join(ORIG, 'portal-gt3rs.webp')).convert('RGB')
box = (372, 838, 540, 912)              # texto do emblema da traseira
reg = h.crop(box).filter(ImageFilter.GaussianBlur(14))
h.paste(reg, box)
h.save(img('hero.webp'), quality=84)
h.resize((1280, 720), Image.LANCZOS).save(img('hero-1280.webp'), quality=82)

# 2) Profundidade do herói
import onnxruntime as ort
W, H = h.size; s = 518 / min(W, H); w, hh = int(round(W*s/14))*14, int(round(H*s/14))*14
x = (np.asarray(h.resize((w, hh), Image.BICUBIC), np.float32)/255 - [0.485,0.456,0.406]) / [0.229,0.224,0.225]
sess = ort.InferenceSession(modelo, providers=['CPUExecutionProvider'])
d = sess.run(None, {sess.get_inputs()[0].name: x.transpose(2,0,1)[None].astype(np.float32)})[0].squeeze()
d = (d - d.min()) / (d.max() - d.min())
dm = Image.fromarray((d*255).astype(np.uint8)).resize((640, 360), Image.BILINEAR).filter(ImageFilter.GaussianBlur(1.2))
dm.save(img('hero-prof.png'), optimize=True)

# 3) Estúdio (Flow do Davi): vermelho, grafite, bronze
for n, sai in (('cores/c04.webp','estudio-vermelho.webp'),('cores/c40.webp','estudio-grafite.webp'),('cores/c78.webp','estudio-bronze.webp')):
    Image.open(os.path.join(ORIG, n)).convert('RGB').save(img(sai), quality=82)

# 4) Fotos reais do Commons (CC BY 4.0)
for n, sai in (('Porsche_911_GT3_RS__992.1__Washington_DC_Metro_Area__USA__1_.jpg','rua-frente.webp'),
               ('Porsche_911_GT3_RS__992.1__Washington_DC_Metro_Area__USA__1.4_.jpg','rua-perfil.webp'),
               ('Porsche_911_GT3_RS__992.1__Washington_DC_Metro_Area__USA__1.5_.jpg','rua-perfil-2.webp'),
               ('Porsche_911_GT3_RS__992.1__Washington_DC_Metro_Area__USA__1.6_.jpg','rua-traseira.webp')):
    p = os.path.join(commons, n)
    if os.path.exists(p):
        im = Image.open(p).convert('RGB'); im.thumbnail((1400, 1400), Image.LANCZOS); im.save(img(sai), quality=66, method=6)

# 5) Fontes: Roboto Flex (OFL) só com latim e wght/wdth/opsz
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
from fontTools import subset
src = os.path.join(REPO, 'gudev/reactbits-knowledge/examples/lab/fonts/roboto-flex.woff2')
f = TTFont(src)
opt = subset.Options(); opt.layout_features = ['kern','liga','tnum','lnum','case']
sub = subset.Subsetter(opt); sub.populate(unicodes=list(range(0x20,0x7f))+list(range(0xa1,0x180))+[0x2013,0x2014,0x2019,0x201c,0x201d,0x2022,0x2026,0x2192,0x2190,0x2191,0x2193,0x2212,0x00b7,0x2009,0x202f,0x2032,0x2033])
sub.subset(f)
f = instancer.instantiateVariableFont(f, {'GRAD':0,'slnt':0,'XOPQ':96,'YOPQ':79,'XTRA':468,'YTUC':712,'YTLC':514,'YTAS':750,'YTDE':-203,'YTFI':738,'wght':(200,900),'wdth':(25,151),'opsz':(8,144)})
f.flavor = 'woff2'; f.save(os.path.join(AQUI, 'fonts/roboto-flex-gt3.woff2'))
import shutil
shutil.copy(os.path.join(REPO, 'sites/gudev-experience/fonts/jetbrains-mono-latin-400-normal.woff2'), os.path.join(AQUI, 'fonts/jetbrains-mono-400.woff2'))
print('ok')
