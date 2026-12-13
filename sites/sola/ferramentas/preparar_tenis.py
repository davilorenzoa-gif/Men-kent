#!/usr/bin/env python3
"""Prepara o tênis 3D do SOLA a partir do MaterialsVariantsShoe (Khronos glTF Sample Assets,
Shopify, CC BY 4.0). Uso: python3 -I preparar_tenis.py <MaterialsVariantsShoe.glb> <pasta modelo/>
Sai: tenis.bin (malha quantizada), mascara.png (R cabedal, G detalhes, B sola; o resto = cadarço/forro),
relevo.webp (trama do tecido em cinza, 1.0 = 128), normal.webp e orm.webp (AO, rugosidade, metal) em 1024."""
import io, json, struct, sys
import numpy as np
from PIL import Image, ImageFilter

glb, saida = sys.argv[1], sys.argv[2]
b = open(glb, 'rb').read()
n = struct.unpack('<I', b[12:16])[0]
j = json.loads(b[20:20 + n]); base = 20 + n + 8

def view(i):
    bv = j['bufferViews'][i]; o = base + bv.get('byteOffset', 0)
    return b[o:o + bv['byteLength']]

def acc(i, dt, comp):
    a = j['accessors'][i]
    return np.frombuffer(view(a['bufferView']), dtype=dt).reshape(-1, comp)[:a['count']]

prim = j['meshes'][0]['primitives'][0]
pos = acc(prim['attributes']['POSITION'], np.float32, 3).astype(np.float64)
nor = acc(prim['attributes']['NORMAL'], np.float32, 3).astype(np.float64)
uv = acc(prim['attributes']['TEXCOORD_0'], np.float32, 2).astype(np.float64)
idx = acc(prim['indices'], np.uint32, 1).ravel()
assert len(pos) < 65536

# malha: posição em int16 (escala = metade do comprimento), normal em int8, uv em uint16, índice em uint16
lo, hi = pos.min(0), pos.max(0); centro = (lo + hi) / 2; meia = (hi - lo).max() / 2
p16 = np.round((pos - centro) / meia * 32767).astype('<i2')
nn = nor / np.linalg.norm(nor, axis=1, keepdims=True)
n8 = np.round(nn * 127).astype('i1')
uv16 = np.round(np.clip(uv, 0, 1) * 65535).astype('<u2')
cab = struct.pack('<4sIIfff', b'SOLA', len(pos), len(idx), *((hi - lo) / 2 / meia))
open(saida + '/tenis.bin', 'wb').write(cab + p16.tobytes() + n8.tobytes() + uv16.tobytes() + idx.astype('<u2').tobytes())

def img(nome):
    for im in j['images']:
        if im['name'] == nome:
            return Image.open(io.BytesIO(view(im['bufferView']))).convert('RGB')

L = 1024
mid, bea, stt = (np.asarray(img(f).resize((L, L), Image.LANCZOS), dtype=np.float32) / 255
                 for f in ('diffuseMidnight.jpg', 'diffuseBeach.jpg', 'diffuseStreet.jpg'))
# detalhes: vermelhos na versão "street"
det = np.clip(((stt[..., 0] - stt[..., 1]) - .18) / .15, 0, 1)
# cabedal: azul na "midnight" e não é detalhe
cab_m = np.clip(((mid[..., 2] - mid[..., 0]) - .18) / .15, 0, 1) * (1 - det)
# sola: clara nas três
mn = np.minimum(np.minimum(mid.mean(2), bea.mean(2)), stt.mean(2))
sol = np.clip((mn - .62) / .12, 0, 1) * (1 - det) * (1 - cab_m)
m = np.stack([cab_m, det, sol], -1)
Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.MedianFilter(3)).save(saida + '/mascara.png', optimize=True)

# relevo: alta frequência da luminância (média das três versões), 1.0 = 128
lum = np.stack([t.mean(2) for t in (mid, bea, stt)]).mean(0)
lu = Image.fromarray((lum * 255).astype(np.uint8))
borr = np.asarray(lu.filter(ImageFilter.GaussianBlur(6)), dtype=np.float32) / 255
rel = np.clip(lum / np.maximum(borr, .04), .55, 1.45)
Image.fromarray(np.clip(rel * 128, 0, 255).astype(np.uint8)).save(saida + '/relevo.webp', quality=82, method=6)
img('normal.jpg').resize((L, L), Image.LANCZOS).save(saida + '/normal.webp', quality=84, method=6)
img('occlusionRougnessMetalness.jpg').resize((L, L), Image.LANCZOS).save(saida + '/orm.webp', quality=82, method=6)
print('ok', len(pos), 'vértices', len(idx) // 3, 'triângulos', 'meia-extensão', (hi - lo) / 2 / meia)
