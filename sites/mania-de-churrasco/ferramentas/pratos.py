"""Recorta os pratos (louça branca) das fotos oficiais ampliadas 4x.
Uso: python3 pratos.py <fotos 1680x840> <fotos originais 420x210> <img/>"""
import sys, glob, os
import numpy as np, cv2
from PIL import Image
E, O, S = sys.argv[1:4]
for f in sorted(glob.glob(E + '/*.jpg')):
    n = os.path.basename(f)[:-4]; im = cv2.imread(f); h, w = im.shape[:2]
    if n.startswith('b-'): continue
    hsv = cv2.cvtColor(im, cv2.COLOR_BGR2HSV); m = ((hsv[..., 2] > 185) & (hsv[..., 1] < 45)).astype(np.uint8) * 255
    m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((9, 9))); k, lab, st, _ = cv2.connectedComponentsWithStats(m)
    pts = np.vstack([np.argwhere(lab == i)[:, ::-1] for i in range(1, k) if st[i, 4] > 1500]); casco = cv2.convexHull(pts.astype(np.int32))
    (cx, cy), (a, b), ang = cv2.fitEllipse(casco); M = np.zeros((h * 2, w * 2), np.uint8); cv2.ellipse(M, ((cx * 2, cy * 2), (a * 2 - 14, b * 2 - 14), ang), 255, -1)
    M = cv2.GaussianBlur(cv2.resize(M, (w, h), interpolation=cv2.INTER_AREA), (0, 0), 1.4); ys, xs = np.where(M > 4); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    # a IA que amplia entorta o letreiro miúdo da louça: ali volta a foto original, só interpolada
    og = cv2.resize(cv2.imread(glob.glob(f'{O}/{n}.*')[0]), (w, h), interpolation=cv2.INTER_CUBIC); T = np.zeros((h, w), np.float32); cv2.ellipse(T, (int(cx), int(ys.min() + 34)), (170, 40), 0, 0, 360, 1, -1); T = cv2.GaussianBlur(T, (0, 0), 9)[..., None]; im = (im * (1 - T) + og * T).astype(np.uint8)
    o = np.dstack([im[:, :, ::-1], M])[y0:y1, x0:x1]; o[..., :3][o[..., 3] == 0] = 0; i = Image.fromarray(o); i = i.resize((1040, round(i.height * 1040 / i.width)), Image.LANCZOS); i.save(f'{S}/{n}.webp', quality=78, method=6); print(n, i.size, round(ang), len(casco))
