"""junta_rodas.py BASE RODAS SAIDA   cola o pedaço refeito (rodas novas) em cima do quadro antigo, com borda macia"""
import sys, os, glob, cv2, numpy as np
B, R, S = sys.argv[1:4]; n = 0
for c in sorted(os.listdir(B)):
    os.makedirs(f'{S}/{c}', exist_ok=True)
    for f in sorted(glob.glob(f'{B}/{c}/*.jpg')):
        a = cv2.imread(f); k = f'{R}/{c}/{os.path.basename(f)[:-4]}'
        if os.path.exists(k+'.png') and os.path.exists(k+'.txt'):
            h, w = a.shape[:2]; x0, x1, y0, y1 = map(float, open(k+'.txt').read().split()); b = cv2.imread(k+'.png')[:, :, :3]; X = np.arange(w)+.5; Y = np.arange(h)+.5; e = 12.
            lx = np.clip((X-x0*w-2)/e, 0, 1) if x0 > 0 else np.ones(w); hx = np.clip((x1*w-2-X)/e, 0, 1) if x1 < 1 else np.ones(w); ly = np.clip((Y-(1-y1)*h-2)/e, 0, 1); hy = np.clip(((1-y0)*h-2-Y)/e, 0, 1)
            m = np.outer(np.minimum(ly, hy), np.minimum(lx, hx)); m = (m*m*(3-2*m))[..., None]; a = np.clip(a*(1-m)+b*m+.5, 0, 255).astype('u1'); n += 1
        if c == '4':                                                            # reflexo vermelho da lanterna por baixo do carro cinza (canto de baixo, à esquerda): vira cinza escuro
            h, w = a.shape[:2]; r = a[int(.565*h):int(.68*h), :int(.40*w)].astype('f4'); x = np.clip((r[..., 2]-r[..., 1]-10)/12, 0, 1); x = cv2.GaussianBlur(cv2.dilate(x, np.ones((5, 5))), (0, 0), 1.2)[..., None]; g_ = np.repeat(r[..., 1:2]*.9, 3, 2)
            a[int(.565*h):int(.68*h), :int(.40*w)] = np.clip(r*(1-x)+np.minimum(r, g_+3)*x, 0, 255).astype('u1')
        cv2.imwrite(f'{S}/{c}/{os.path.basename(f)}', a, [1, 97])
print(n, 'quadros com roda nova')
