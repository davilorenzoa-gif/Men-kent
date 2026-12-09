"""Rastreia as luzes mais fortes (faróis) do vídeo do topo e gera a trilha pro JS.

Uso: python3 sites/vereda/ferramentas/rastrear_farois.py sites/vereda/img/hero-ram.mp4
     (--debug <pasta> salva alguns quadros com as luzes marcadas, pra conferir)

Decodifica o vídeo em 180x320 cinza (ffmpeg), acha em cada quadro as manchas
acima do limiar, junta as vizinhas e guarda até 3 luzes por quadro
(x, y em 0..1 do quadro e força 0..1). Imprime a linha `const FAROIS = '...'`
pra colar no index.html: base64 de bytes, por quadro [n, x, y, f, x, y, f...]
com cada valor de 0 a 255. Trocou o vídeo? Roda de novo e cola.
"""
import subprocess, sys, base64
import numpy as np
from scipy import ndimage

W, H = 180, 320
LIMIAR = 200          # cinza 0..255
MAX_LUZES = 3
AREA_MIN = 3
Y_MAX = 0.75          # abaixo disso é reflexo no chão molhado: não vira clarão
JUNTAR_PX = 12        # luzes mais perto que isso (em 180x320) viram uma só
QUADRO_MIN = 57       # antes do farol acender (~2,4 s) as manchas são luz de estúdio

def quadros(caminho):
    bruto = subprocess.run(['ffmpeg', '-v', 'error', '-i', caminho, '-vf', f'scale={W}:{H}',
                            '-f', 'rawvideo', '-pix_fmt', 'gray', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(bruto, np.uint8).reshape(-1, H, W)

def luzes(q):
    q = q.astype(np.float32)
    m = q > LIMIAR
    rot, n = ndimage.label(m)
    if n == 0:
        return []
    saida = []
    for i, fat in enumerate(ndimage.find_objects(rot), 1):
        reg = rot[fat] == i
        area = int(reg.sum())
        if area < AREA_MIN:
            continue
        ys, xs = np.nonzero(reg)
        pesos = q[fat][reg] - LIMIAR + 1
        cx = (xs * pesos).sum() / pesos.sum() + fat[1].start
        cy = (ys * pesos).sum() / pesos.sum() + fat[0].start
        forca = min(1.0, (area ** 0.5) / 7) * (q[fat][reg].max() / 255)
        saida.append((cx / W, cy / H, forca, area))
    saida = [l for l in saida if l[1] < Y_MAX]
    saida.sort(key=lambda l: -l[3] * l[2])
    juntas = []
    for l in saida:
        for j, k in enumerate(juntas):
            if ((l[0] - k[0]) * W) ** 2 + ((l[1] - k[1]) * H) ** 2 < JUNTAR_PX ** 2:
                a = k[3] + l[3]
                juntas[j] = ((k[0] * k[3] + l[0] * l[3]) / a, (k[1] * k[3] + l[1] * l[3]) / a, max(k[2], l[2]), a)
                break
        else:
            juntas.append(l)
    juntas.sort(key=lambda l: -l[2] * l[3] ** .5)
    return juntas[:MAX_LUZES]

def main():
    qs = quadros(sys.argv[1])
    trilha = []
    for i, q in enumerate(qs):
        ls = luzes(q) if i >= QUADRO_MIN else []
        trilha.append([[round(float(x), 3), round(float(y), 3), round(float(f), 2)] for x, y, f, _ in ls])
    if '--debug' in sys.argv:
        import os, PIL.Image as I, PIL.ImageDraw as D
        pasta = sys.argv[sys.argv.index('--debug') + 1]; os.makedirs(pasta, exist_ok=True)
        for i in [k for k in (60, 70, 84, 110, 150, 215) if k < len(qs)]:
            im = I.fromarray(qs[i]).convert('RGB').resize((360, 640)); d = D.Draw(im)
            for x, y, f in trilha[i]:
                d.ellipse((x*360-6, y*640-6, x*360+6, y*640+6), outline=(255, 0, 0), width=2)
            im.save(os.path.join(pasta, f'luz-{i}.png')); print(i, trilha[i])
        return
    b = bytearray()
    for ls in trilha:
        b.append(len(ls))
        for x, y, f in ls:
            b += bytes(max(0, min(255, round(v * 255))) for v in (x, y, f))
    print(f"const FAROIS = '{base64.b64encode(bytes(b)).decode()}';   // {len(trilha)} quadros, ferramentas/rastrear_farois.py")

if __name__ == '__main__':
    main()
