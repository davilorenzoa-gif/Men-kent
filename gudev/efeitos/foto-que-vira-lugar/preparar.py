"""Foto -> profundidade -> dados da cena de splats.
Uso: python3 -I preparar.py <foto> <modelo.onnx> <pasta_saida> [largura_grade]
Gera cor.webp (cor de cada splat) e prof.png (profundidade 16 bits: R=alto, G=baixo)
na mesma grade. Modelo: Depth Anything V2 Small (Apache 2.0) em ONNX."""
import sys, os, numpy as np, onnxruntime as ort
from PIL import Image
foto, modelo, saida = sys.argv[1], sys.argv[2], sys.argv[3]
gw = int(sys.argv[4]) if len(sys.argv) > 4 else 560
im = Image.open(foto).convert('RGB'); W, H = im.size
s = 518 / min(W, H); w, h = int(round(W*s/14))*14, int(round(H*s/14))*14
x = (np.asarray(im.resize((w, h), Image.BICUBIC), np.float32)/255 - [0.485,0.456,0.406]) / [0.229,0.224,0.225]
sess = ort.InferenceSession(modelo, providers=['CPUExecutionProvider'])
d = sess.run(None, {sess.get_inputs()[0].name: x.transpose(2,0,1)[None].astype(np.float32)})[0].squeeze()
gh = round(gw * H / W)
dz = np.asarray(Image.fromarray(d.astype(np.float32), 'F').resize((gw, gh), Image.BILINEAR))
v = (dz - dz.min()) / (dz.max() - dz.min())          # 0 = longe, 1 = perto (disparidade)
q = np.clip(np.round(v * 65535), 0, 65535).astype(np.uint32)
rg = np.zeros((gh, gw, 3), np.uint8); rg[..., 0] = q >> 8; rg[..., 1] = q & 255
os.makedirs(saida, exist_ok=True)
Image.fromarray(rg).save(os.path.join(saida, 'prof.png'), optimize=True)
im.resize((gw, gh), Image.LANCZOS).save(os.path.join(saida, 'cor.webp'), quality=92)
im.resize((1200, round(1200*H/W)), Image.LANCZOS).save(os.path.join(saida, 'foto.webp'), quality=82)
print('grade', gw, gh, '=', gw*gh, 'splats')
