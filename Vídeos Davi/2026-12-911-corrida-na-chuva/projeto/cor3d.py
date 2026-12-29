"""cor3d.py QUADROS SAIDA   Prévia 3D no clima das imagens do Astra: amplia pra 1080, puxa a cor de cada cena pra imagem dela, brilho nas luzes, vinheta e grão."""
import cv2, numpy as np, os, sys
from multiprocessing import Pool
cv2.setNumThreads(1); Q, SAI = sys.argv[1:3]; AQ = os.path.dirname(os.path.abspath(__file__)); W, H = 1080, 1920; NIT = os.environ.get('NIT', '')
REF = {1: '1b', 2: '2a', 3: '3a', 4: '4d', 5: '4d', 6: '2b'}; CENAS = [(1, 0, 81), (2, 0, 93), (3, 0, 76), (4, 0, 76), (5, 13, 52), (6, 0, 60)]
lab = lambda x: cv2.cvtColor(x.astype('f4'), cv2.COLOR_BGR2LAB)
def curva(c):
    """tons da cena 3D -> tons da imagem do Astra (percentis do claro) + desvio de cor; uma curva por cena, pra não piscar"""
    import glob; a = lab(np.concatenate([cv2.resize(cv2.imread(f), (108, 192)) for f in sorted(glob.glob(f'{Q}/{c}/*.jpg'))[::12]])/255.); d = AQ+'/../imagens-astra'; f = next(d+'/'+x for x in sorted(os.listdir(d)) if x.startswith(REF[c])); b = lab(cv2.resize(cv2.imread(f), (216, 384), interpolation=cv2.INTER_AREA)/255.)
    p = [0, 2, 10, 25, 50, 75, 90, 98, 100]; x, y = np.percentile(a[..., 0], p), np.percentile(b[..., 0], p); y = x+(y-x)*.62; y[0] = min(y[0], 2); y[-2] = max(y[-2], x[-2]); y[-1] = 100; x = np.maximum.accumulate(x+np.arange(9)*1e-3)
    return x, np.maximum.accumulate(y), [(np.median(b[..., k])-np.median(a[..., k]))*.6 for k in (1, 2)]
yy, xx = np.mgrid[0:H, 0:W].astype('f4'); VIN = 1-.20*np.clip((((xx-W/2)/(W*.62))**2+((yy-H*.47)/(H*.62))**2)-.35, 0, 1)
HOR = np.exp(-((yy-H*.43)/(H*.13))**2)*(yy < H*.62)+np.exp(-((yy-H*.62)/(H*.10))**2)*.35*(yy >= H*.62)
def quente(z):                                                          # pôr do sol no horizonte (só no céu claro e no reflexo dele)
    f = HOR*np.clip((z[..., 0]-52)/30, 0, 1); z[..., 1] += 9*f; z[..., 2] += 17*f; return z
def faz(a):
    n, c, i, k = a; x = cv2.resize(cv2.imread(f'{Q}/{c}/{i:04d}.jpg'), (W, H), interpolation=cv2.INTER_LANCZOS4).astype('f4')/255
    u = f'{NIT}/{c}/{i:04d}.jpg'
    if NIT and os.path.exists(u): m_ = .65*(np.ones((H, 1, 1), 'f4') if c == 3 else np.clip((np.arange(H)/H-.40)/.06, .12, 1).astype('f4')[:, None, None]); x = np.clip(m_*cv2.resize(cv2.imread(u), (W, H)).astype('f4')/255+(1-m_)*(x+.3*(x-cv2.GaussianBlur(x, (0, 0), 1.6))), 0, 1)   # 65% da nitidez por IA: mais que isso alisa a lataria; árvore e céu quase sem, senão vira pintura
    else: x = np.clip(x+.55*(x-cv2.GaussianBlur(x, (0, 0), 1.6)), 0, 1)
    z = lab(x); z[..., 0] = np.interp(z[..., 0], k[0], k[1]); m = np.clip((97-z[..., 0])/25, 0, 1); z[..., 1] = z[..., 1]*1.08+k[2][0]*m; z[..., 2] = z[..., 2]*1.08+k[2][1]*m; z = quente(z) if c in (1, 2, 6) else z; x = np.clip(cv2.cvtColor(z, cv2.COLOR_LAB2BGR), 0, 1)
    s = cv2.resize(x, (W//4, H//4), interpolation=cv2.INTER_AREA); l = s*np.clip((s.max(2, keepdims=True)-.72)/.28, 0, 1); g = cv2.resize(cv2.GaussianBlur(l, (0, 0), 7)*.30+cv2.GaussianBlur(l, (0, 0), 26)*.25, (W, H)); x = 1-(1-x)*(1-np.clip(g, 0, 1)); x *= VIN[..., None]
    for k_, e in ((2, 1.0011), (0, .9989)): x[..., k_] = cv2.warpAffine(x[..., k_], np.float32([[e, 0, W/2*(1-e)], [0, e, H/2*(1-e)]]), (W, H), borderMode=cv2.BORDER_REPLICATE)     # desvio de cor da lente nos cantos
    r = np.random.default_rng(n); g = cv2.resize(r.normal(0, 1, (H//2*2//1, W)).astype('f4'), (W, H)); g = cv2.GaussianBlur(g, (0, 0), .8); x += (g*.022*(1-.5*x.mean(2)))[..., None]
    cv2.imwrite(f'{SAI}/{n:05d}.jpg', np.clip(x*255, 0, 255).astype('u1'), [1, 94])
if __name__ == '__main__':
    os.makedirs(SAI, exist_ok=True); T = []; so = [int(v) for v in sys.argv[3:]]; n = 0
    for c, de, q in CENAS:
        k = curva(c)
        T += [(n+j, c, de+j, k) for j in range(q)]; n += q
    if so: T = [t for t in T if t[0] in so]
    print(n, 'quadros', n/24, 's')
    with Pool(4) as p: p.map(faz, [t for t in T if os.path.exists(f'{Q}/{t[1]}/{t[2]:04d}.jpg')])
