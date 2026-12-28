"""Final de 10 s: clipe do Davi (Google Flow, quadros em S/fl e ampliados em S/flup) + close da roda (comp.py).
python3 montar10.py S n N"""
import cv2, numpy as np, sys, os
S, n, N = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]); sys.argv = ['x', S, 'nada']; cv2.setNumThreads(1)
LISTA = [('f', i) for i in range(1, 75)]+[('f', i) for i in range(90, 146)]+[('B', i) for i in range(3, 47)]+[('f', i) for i in range(173, 241)]     # 242 quadros
CORTES = (74/24, 130/24, 174/24, 242/24)
def flow(i):
    a = cv2.resize(cv2.imread(f'{S}/fl/{i:04d}.png'), (1080, 1920), interpolation=cv2.INTER_CUBIC).astype('f4'); b = cv2.resize(cv2.imread(f'{S}/flup/{i:04d}.jpg'), (1080, 1920)).astype('f4'); return .35*a+.65*b
def lab(x): return cv2.cvtColor(np.clip(x, 0, 255).astype('f4')/255, cv2.COLOR_BGR2LAB)
def roda(i):
    import comp
    x = comp.final(comp.cena('B', i, 'B_60'))[..., ::-1]*255; L = lab(x)
    L[..., 0] = np.clip(L[..., 0]*1.04+1.5, 0, 100); L[..., 1] = L[..., 1]*.92-1.1; L[..., 2] = L[..., 2]*.9+.6      # aproxima a cor do clipe
    return cv2.GaussianBlur(cv2.cvtColor(L.astype('f4'), cv2.COLOR_LAB2BGR)*255, (0, 0), .6)
if __name__ == '__main__':
    os.makedirs(S+'/v', exist_ok=True)
    for g, (t, i) in enumerate(LISTA):
        if g % N != n: continue
        x = flow(i) if t == 'f' else roda(i); r = cv2.GaussianBlur(np.random.default_rng(g).standard_normal((1920, 1080)).astype('f4'), (0, 0), .8)*2.4
        cv2.imwrite(f'{S}/v/{g:04d}.png', np.clip(x+r[..., None]+.5, 0, 255).astype('u1'), [1, 1])
