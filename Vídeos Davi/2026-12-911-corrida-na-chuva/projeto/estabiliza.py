"""estabiliza.py ENTRADA SAIDA   tira o tremor de brilho da pista molhada (poça x úmido) sem renderizar de novo:
mede o brilho por linha da imagem, suaviza no tempo e corrige só a diferença, da pista pra baixo."""
import sys, os, glob, shutil, cv2, numpy as np
E, S = sys.argv[1:3]; cv2.setNumThreads(2)
for c in sorted(os.listdir(E)):
    fs = sorted(glob.glob(f'{E}/{c}/*.jpg')); os.makedirs(f'{S}/{c}', exist_ok=True)
    if c not in '246':
        for f in fs: shutil.copy(f, f'{S}/{c}/')
        continue
    P = np.array([cv2.GaussianBlur(np.median(cv2.imread(f, 0), axis=1).astype('f4')[:, None], (1, 0), 28)[:, 0] for f in fs])
    k = np.exp(-.5*(np.arange(-9, 10)/3.)**2); k /= k.sum(); Q = np.stack([np.convolve(np.pad(P[:, y], 9, 'edge'), k, 'valid') for y in range(P.shape[1])], 1)
    H = P.shape[1]; m = np.clip((np.arange(H)/H-.53)/.12, 0, 1); G = 1+(np.clip((Q+6)/(P+6), .72, 1.4)-1)*m
    for f, g in zip(fs, G): cv2.imwrite(f'{S}/{c}/'+os.path.basename(f), np.clip(cv2.imread(f).astype('f4')*g[:, None, None], 0, 255).astype('u1'), [1, 97])
    a = lambda d: (lambda x: (x-np.convolve(x, np.ones(5)/5, 'same'))[3:-3].std())(np.array([cv2.imread(f'{d}/{c}/'+os.path.basename(f), 0)[560:].mean() for f in fs]))
    print(c, 'tremor %.2f -> %.2f' % (a(E), a(S)))
