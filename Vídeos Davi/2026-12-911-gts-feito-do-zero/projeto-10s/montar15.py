"""Vídeo de 15 s: só o clipe do Davi (Google Flow), em câmera um pouco mais lenta com RIFE. Sem close em 3D, sem água.
python3 montar15.py S prep   -> S/r15/in/<plano>/   (quadros já tratados, 1080x1920)
python3 montar15.py S junta  -> S/v15/%04d.png      (depois do RIFE em S/r15/out/<plano>/)"""
import cv2, numpy as np, sys, os, glob
from concurrent.futures import ThreadPoolExecutor as TP
S, modo = sys.argv[1:3]; cv2.setNumThreads(1)
# plano: (primeiro quadro, último, quadros no final a 24 q/s)
P = dict(a_traseira=(1, 74, 116), b_frente=(89, 150, 92), c_fechado=(151, 196, 72), d_frente=(197, 240, 80))   # 360 quadros
def quadro(p, i):
    b = cv2.imread(f'{S}/fl/{i:04d}.png').astype('f4')
    if p == 'c_fechado':                                             # recorte do próprio clipe, ampliado a partir do tamanho grande
        e = cv2.imread(f'{S}/flup3/{i:04d}.jpg').astype('f4'); b = cv2.resize(b, e.shape[1::-1], interpolation=cv2.INTER_CUBIC); x = .25*b+.75*e
        k = e.shape[1]/720; t = (i-151)/45; w = 415-t*12; h = w*16/9; cx, cy = 432+t*8, 742
        M = np.float32([[1080/(w*k), 0, 540-cx*k*1080/(w*k)], [0, 1080/(w*k), 960-cy*k*1080/(w*k)]]); return cv2.warpAffine(x, M, (1080, 1920), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
    e = cv2.imread(f'{S}/flup/{i:04d}.jpg').astype('f4'); return .35*cv2.resize(b, (1080, 1920), interpolation=cv2.INTER_CUBIC)+.65*cv2.resize(e, (1080, 1920))
def prep(a): p, i, j = a; cv2.imwrite(f'{S}/r15/in/{p}/{j:04d}.png', np.clip(quadro(p, i)+.5, 0, 255).astype('u1'))
def junta(a):
    g, f = a; x = cv2.imread(f).astype('f4'); r = cv2.GaussianBlur(np.random.default_rng(g).standard_normal((1920, 1080)).astype('f4'), (0, 0), .8)*2.4
    cv2.imwrite(f'{S}/v15/{g:04d}.png', np.clip(x+r[..., None]+.5, 0, 255).astype('u1'))
if modo == 'prep':
    so = sys.argv[3:]; T = []
    for p, (a, b, n) in P.items():
        if so and p not in so: continue
        os.makedirs(f'{S}/r15/in/{p}', exist_ok=True); os.makedirs(f'{S}/r15/out/{p}', exist_ok=True); T += [(p, i, j+1) for j, i in enumerate(range(a, b+1))]
    list(TP(4).map(prep, T))
else:
    os.makedirs(f'{S}/v15', exist_ok=True); L = []
    for p, (a, b, n) in P.items():
        q = sorted(glob.glob(f'{S}/r15/out/{p}/*.png')); assert len(q) == n, (p, len(q), n); L += q
    list(TP(4).map(junta, enumerate(L))); print(len(L))
