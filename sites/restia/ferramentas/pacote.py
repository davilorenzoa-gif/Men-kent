#!/usr/bin/env python3
"""RÉSTIA · junta os .npy da sala em 4 webp por câmera + dados/sala.js. Uso: pacote.py <pasta npy> L|P ..."""
import sys, json, base64, pathlib, numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter
D = pathlib.Path(__file__).parent.parent; T = pathlib.Path(sys.argv[1]); saida = json.loads((D/'dados/sala.json').read_text()) if (D/'dados/sala.json').exists() else {}
g = lambda n: np.nan_to_num(np.load(T/f'{n}.npy').astype('f4'))
def enche(a, m):  # estende a cor pra fora do recorte (sem contorno escuro)
    o = a*m; w = m.copy()
    for s in (1, 3, 9, 30): 
        b, c = gaussian_filter(a*m, (s, s, 0)), gaussian_filter(m, (s, s, 0)); v = (w < .5); o = np.where(v, b/np.maximum(c, 1e-5), o); w = np.where(v & (c > .02), 1, w)
    return o
srgb = lambda x: np.where(x < .0031308, x*12.92, 1.055*np.clip(x, 0, 1)**(1/2.4)-.055)
for C in sys.argv[2:]:
    cor = g(f'{C}_sala_cor')[..., :3]; Image.fromarray((srgb(cor)*255).round().astype('u1')).save(D/f'img/{C}-sala.webp', quality=86, method=6)
    al = g(f'{C}_moveis_alfa')[..., :1]; mc = g(f'{C}_moveis_cor')[..., :3]/np.maximum(al, .02); mc = enche(np.clip(mc, 0, 1), (al > .6).astype('f4'))
    Image.fromarray(np.concatenate([(srgb(mc)*255), al*255], -1).round().clip(0, 255).astype('u1'), 'RGBA').save(D/f'img/{C}-moveis.webp', quality=84, method=6, alpha_quality=90)
    esc = []
    for cam in ('sala', 'moveis'):
        ch = []
        for i in range(18):
            a = g(f'{C}_{cam}_{i:02d}_luz')[..., :3].mean(-1, keepdims=True)
            if cam == 'moveis':
                h, w = a.shape[:2]; m = np.asarray(Image.fromarray(al[..., 0]).resize((w, h), 1))[..., None]; a = enche(a, (m > .7).astype('f4'))
            a = a[..., 0]; k = float(np.percentile(a, 99.8)) + 1e-5; esc.append(round(k, 5)); ch.append(np.sqrt(np.clip(a/k, 0, 1)))
        h, w = ch[0].shape; at = np.zeros((h*3, w*2, 3), 'f4')
        for q in range(6): at[(q//2)*h:(q//2+1)*h, (q % 2)*w:(q % 2+1)*w] = np.stack(ch[q*3:q*3+3], -1)
        Image.fromarray((at*255).round().astype('u1')).save(D/f'img/{C}-luz-{cam}.webp', quality=88, method=6)
    c = json.loads((T/f'cam{C}.json').read_text()); c['esc'] = esc; c['luz'] = [w, h]; saida[C] = c
if (T/'malha.npz').exists():
    z = np.load(T/'malha.npz'); q = np.round(z['v']*4000).astype('i2'); n = np.round(z['n']*126).astype('i1'); u, inv = np.unique(np.concatenate([q, (n//12).astype('i2')], 1), axis=0, return_inverse=True); first = np.zeros(len(u), int); first[inv.ravel()] = np.arange(len(q))
    idx = inv.ravel().astype('u4'); nn = np.concatenate([n[first], np.zeros((len(u), 1), 'i1')], 1); pp = np.concatenate([q[first], np.zeros((len(u), 1), 'i2')], 1); b = lambda a: base64.b64encode(a.tobytes()).decode()
    saida['malha'] = dict(v=b(pp), n=b(nn), i=b(idx.astype('u2') if len(u) < 65536 else idx), nv=len(u), ni=len(idx)); print('verts', len(u), 'tris', len(idx)//3)
(D/'dados/sala.json').write_text(json.dumps(saida)); (D/'dados/sala.js').write_text('window.SALA='+json.dumps(saida, separators=(',', ':'))+';\n')
import os; [print(p.name, p.stat().st_size//1024, 'KB') for p in sorted((D/'img').glob('*'))]; print('sala.js', (D/'dados/sala.js').stat().st_size//1024)
