"""Quadros da Abertura (3.2) a partir do vídeo do Google Flow do Davi (478x850, 24 q/s, 15 s).
Entra: quadros 1-54 (a lanterna acende e o estúdio liga, todos) e 70-360 (a volta, 1 de cada 2).
Fica de fora 55-69: a troca do preto pro vermelho em que o Flow deixa um "fantasma" (dois carros sobrepostos).
Uso: python3 quadros_abertura.py <pasta com s000.png...> <saida img/abertura> [largura]
Imprime a tabela de cor média da pintura de cada quadro (vai pro site.js)."""
import sys, os, json, numpy as np
from PIL import Image
ent, sai = sys.argv[1], sys.argv[2]; larg = int(sys.argv[3]) if len(sys.argv) > 3 else 720
fs = sorted(f for f in os.listdir(ent) if f.endswith(('.png', '.jpg')))
cores = []
for i, f in enumerate(fs):
    im = Image.open(os.path.join(ent, f)).convert('RGB')
    alt = round(im.height * larg / im.width)
    im.resize((larg, alt), Image.LANCZOS).save(os.path.join(sai, 'a%03d.webp' % i), quality=64, method=6)
    a = np.asarray(im.resize((90, 160))).astype(float)[60:110, 5:85].reshape(-1, 3)
    l = a.sum(1); a = a[l > np.percentile(l, 35)]
    cores.append([int(x) for x in a.mean(0)])
print(sum(os.path.getsize(os.path.join(sai, f)) for f in os.listdir(sai)) / 1e6, 'MB', len(fs), 'quadros')
print(json.dumps(cores, separators=(',', ':')))
