#!/usr/bin/env python3
"""Tira o fundo de fotos (PNG com transparência) sem Hugging Face (que dá 403 aqui).

O modelo (ISNet, MIT) vem dentro do pacote npm @imgly/background-removal-node:
  D=/tmp/bgr && mkdir -p $D && cd $D && npm init -y && npm i --ignore-scripts @imgly/background-removal-node
  python3 gudev/ferramentas/recortar_fundo.py --montar $D      # junta os pedaços em $D/medium.onnx
Uso:
  python3 gudev/ferramentas/recortar_fundo.py /tmp/bgr/medium.onnx <pasta-saida> foto1.jpg foto2.webp ...
Precisa de: pip install onnxruntime numpy pillow
"""
import json, sys
import numpy as np
from PIL import Image

if len(sys.argv) == 3 and sys.argv[1] == '--montar':
    d = sys.argv[2] + '/node_modules/@imgly/background-removal-node/dist/'
    r = json.load(open(d + 'resources.json'))
    for k in ('/models/medium', '/models/small'):
        b = b''.join(open(d + c['hash'], 'rb').read() for c in r[k]['chunks'])
        open(sys.argv[2] + '/' + k.split('/')[-1] + '.onnx', 'wb').write(b)
        print(k, len(b) // 2**20, 'MB')
    sys.exit()
if len(sys.argv) < 4:
    sys.exit(__doc__)
import onnxruntime as ort
modelo, saida = sys.argv[1], sys.argv[2]
s = ort.InferenceSession(modelo)
for f in sys.argv[3:]:
    im = Image.open(f).convert('RGB'); w, h = im.size
    x = np.asarray(im.resize((1024, 1024), Image.BILINEAR), np.float32) / 255. - .5
    m = s.run(['output'], {'input': x.transpose(2, 0, 1)[None]})[0][0, 0]
    m = (m - m.min()) / (m.max() - m.min() + 1e-6)
    a = Image.fromarray((m * 255).astype(np.uint8)).resize((w, h), Image.BILINEAR)
    im.putalpha(a.point(lambda v: 0 if v < 40 else v))
    im = im.crop(im.split()[3].getbbox())
    nome = f.rsplit('/', 1)[-1].rsplit('.', 1)[0]
    im.save(f'{saida}/{nome}.png'); print(nome, im.size)
