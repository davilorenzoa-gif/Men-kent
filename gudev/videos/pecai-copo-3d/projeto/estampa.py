# foto do copo G (ampliada 4x) -> estampa planificada tx_copo.jpg (volta inteira; a frente é o meio)
import cv2, numpy as np
a = cv2.imread('foto-copo-g.jpg').astype(np.float32); W, H = 4096, 1630
u = (np.arange(W)+.5)/W*2*np.pi-np.pi; Le, Ld = np.radians(70), np.radians(82)
u = np.where(u < -Le, -2*Le-u, u); u = np.where(u > Ld, 2*Ld-u, u)  # atrás: espelha (a câmera não vê)
v = (np.arange(H)+.5)/H; U, V = np.meshgrid(u, v); s = np.sin(U); c = 1-np.cos(U)
xe, xd = 62+(125-62)*V, 1700+(1455-1700)*V
y0, y1 = 104+c*140, 2085-c*np.where(U < 0, 165, 130)
X = (xe+xd)/2+(xd-xe)/2*s; Y = y0+(y1-y0)*V
t = cv2.remap(a, X.astype(np.float32), Y.astype(np.float32), cv2.INTER_CUBIC)
# tira o reflexo que veio na foto (faixa clara vertical): piso escuro de cada coluna, por altura
# (percentil baixo de cada coluna em 5 faixas de altura; só na zona do reflexo, pra não estragar as letras)
F = np.array_split(np.arange(H), 5); piso = np.stack([np.percentile(t[f], 12, axis=0) for f in F]).astype(np.float32)
piso = np.stack([cv2.GaussianBlur(piso[..., i], (0, 0), 14, sigmaY=.5) for i in range(3)], 2); base = np.median(piso, axis=1, keepdims=True)
z = np.clip((34-np.abs(np.degrees((np.arange(W)+.5)/W*2*np.pi-np.pi)))/8, 0, 1)[None, :, None]
t = t-cv2.resize((np.clip(piso-base, 0, 80)*z).astype(np.float32), (W, H), interpolation=cv2.INTER_LINEAR)
t = (t-8)*1.04
cv2.imwrite('tx_copo.jpg', np.clip(t, 0, 255).astype(np.uint8)); cv2.imwrite('tx_ver.jpg', cv2.resize(t[:, 700:3400], None, fx=.5, fy=.5))
