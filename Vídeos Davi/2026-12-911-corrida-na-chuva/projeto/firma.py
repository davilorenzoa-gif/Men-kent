"""firma.py ENTRADA SAIDA [ini fim]   tira o chiado do 3D (folha, reflexo e grão do render mudando a cada quadro): segue o movimento e faz a média com os 2 vizinhos,
só onde eles batem com o quadro atual; onde não batem (borda do carro, água nova) fica o original. Ideia do steady_detail do morning-near-fuji (MIT), código nosso."""
import sys, os, glob, cv2, numpy as np
from multiprocessing import Pool
cv2.setNumThreads(1); E, S = sys.argv[1:3]; lim = [int(v) for v in sys.argv[3:5]] or [0, 10**6]
def segue(a, b, A, B):
    """vizinho b trazido pra posição de a, e quanto confiar em cada ponto"""
    d = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM); f = d.calc(A, B, None); h, w = A.shape; gx, gy = np.meshgrid(np.arange(w, dtype='f4'), np.arange(h, dtype='f4')); mx, my = gx+f[..., 0], gy+f[..., 1]
    v = d.calc(B, A, None); vv = cv2.remap(v, mx, my, cv2.INTER_LINEAR); ida = np.hypot(f[..., 0]+vv[..., 0], f[..., 1]+vv[..., 1])
    y = cv2.remap(b, mx, my, cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE); dif = cv2.GaussianBlur(np.abs(y-a).max(2), (0, 0), 1.5); fora = (mx >= 0) & (mx < w-1) & (my >= 0) & (my < h-1)
    return y, np.exp(-(dif/.05)**2)*np.exp(-(ida/1.2)**2)*fora
def faz(t):
    f, viz, o = t; q = [cv2.imread(p) for p in [f]+viz]; g = [cv2.cvtColor(x, cv2.COLOR_BGR2GRAY) for x in q]; q = [x.astype('f4')/255 for x in q]; s, p = q[0].copy(), np.ones(g[0].shape, 'f4')
    for x, k in zip(q[1:], g[1:]): y, c = segue(q[0], x, g[0], k); s += y*c[..., None]; p += c
    cv2.imwrite(o, np.clip(s/p[..., None]*255+.5, 0, 255).astype('u1'), [1, 96]); return float((p-1).mean()/len(viz))
if __name__ == '__main__':
    T = []
    for c in sorted(os.listdir(E)):
        fs = sorted(glob.glob(f'{E}/{c}/*.jpg')); os.makedirs(f'{S}/{c}', exist_ok=True)
        T += [(f, [fs[j] for j in (i-1, i+1) if 0 <= j < len(fs)], f'{S}/{c}/{os.path.basename(f)}') for i, f in enumerate(fs) if lim[0] <= i < lim[1]]
    with Pool(4) as p: r = p.map(faz, T, 4)
    print(len(r), 'quadros, vizinho aproveitado em média %.0f%%' % (100*np.mean(r)))
