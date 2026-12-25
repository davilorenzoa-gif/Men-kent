"""BMW M4 "abre os olhos": edit 9:16, 30 qps, 385 quadros. Roda na pasta de trabalho (m4/up, m4/mt, m4/all_*.jpg).
  python3 edit.py A B PASSO      quadros A..B-1    (SAIDA=pasta, SUB=2 pra prévia rápida)"""
import cv2, numpy as np, sys, os, functools, glob
cv2.setNumThreads(1)
W, H, N = 1080, 1920, 385
SUB = int(os.environ.get('SUB', 14))
KICK = (222, 252, 302, 332)
sm = lambda x: (lambda t: t*t*(3-2*t))(np.clip(x, 0, 1))
lerp = lambda a, b, t: a+(b-a)*t
dec = lambda f, a, tau: np.exp(-(f-a)/tau) if f >= a else 0.
KEYS = {k: sorted(int(p[-9:-4]) for p in glob.glob(f'm4/in/{k}_*.jpg')) for k in 'abcdefghi'}

# ---------- quadros da fonte (chaves de 4 em 4, meio feito por fluxo óptico) ----------
@functools.lru_cache(6)
def chave(k, n):
    p = f'm4/up/{k}_{n:05d}.jpg'
    im = cv2.imread(p) if os.path.exists(p) else None
    if im is None: im = cv2.resize(cv2.imread(f'm4/all_{n:05d}.jpg'), (2560, 1440), interpolation=2)
    return placa(k, n, im)
def placa(k, n, im):
    """apaga o número da placa (é o carro de alguém)"""
    if k not in PLACA: return im
    ks = sorted(PLACA[k]); q = np.float32([[np.interp(n, ks, [PLACA[k][c][v][j] for c in ks]) for j in (0, 1)] for v in range(4)])*2
    m = np.zeros(im.shape[:2], np.float32); cv2.fillPoly(m, [np.int32(q)], 1.); m = cv2.GaussianBlur(m, (0, 0), 3)[..., None]
    g = np.linspace(24, 14, im.shape[0])[:, None, None]*np.float32([1.15, 1, .9])
    return (im*(1-m)+g*m).astype(np.uint8)
@functools.lru_cache(8)
def fluxo(k, a, b):
    g = [cv2.cvtColor(cv2.resize(cv2.imread(f'm4/all_{n:05d}.jpg'), (640, 360), interpolation=3), 6) for n in (a, b)]
    d = cv2.DISOpticalFlow_create(2)
    return [cv2.GaussianBlur(cv2.resize(d.calc(g[i], g[1-i], None), (2560, 1440))*4, (0, 0), 6) for i in (0, 1)]
YY, XX = np.mgrid[0:1440, 0:2560].astype(np.float32)
def fonte(k, s, mt=False):
    ks = KEYS[k]; s = float(np.clip(s, ks[0], ks[-1])); i = min(np.searchsorted(ks, s, 'right')-1, len(ks)-2)
    a, b = ks[i], ks[i+1]; t = (s-a)/(b-a)
    rd = (lambda n: cv2.resize(mascara(k, n), (2560, 1440))) if mt else (lambda n: chave(k, n))
    if t < .02: return rd(a)
    if t > .98: return rd(b)
    F, B = fluxo(k, a, b)
    A = cv2.remap(rd(a), XX-t*F[..., 0], YY-t*F[..., 1], 1, borderMode=2)
    C = cv2.remap(rd(b), XX-(1-t)*B[..., 0], YY-(1-t)*B[..., 1], 1, borderMode=2)
    return cv2.addWeighted(A, 1-t, C, t, 0)
@functools.lru_cache(8)
def mascara(k, n):
    m = cv2.imread(f'm4/mt/{k}_{n:05d}.png', 0).astype(np.float32)/255
    if k == 'e': cv2.fillPoly(m, [np.int32(EXTRA)], 1.)
    if k == 'd': m[:310, :] *= (np.arange(1280) > 480)
    return np.clip((cv2.GaussianBlur(m, (0, 0), 1)-.3)/.55, 0, 1)
EXTRA = [(0, 385), (60, 300), (130, 225), (230, 180), (440, 175), (470, 640), (0, 555)]
PLACA = {'e': {1284: ((671, 247), (796, 262), (806, 337), (680, 326)), 1348: ((669, 257), (796, 273), (804, 347), (680, 334))},
 'h': {958: ((905, 30), (992, 52), (1012, 216), (935, 190)), 986: ((804, 16), (902, 52), (924, 198), (844, 172)), 1014: ((790, 8), (893, 46), (924, 186), (824, 158)),
       1034: ((814, 0), (931, 40), (954, 178), (844, 146)), 1058: ((854, -4), (979, 36), (999, 168), (882, 138))}}

# ---------- câmera ----------
def mat(cx, cy, w, rot, dx=0, dy=0):
    """centro e largura da vista em coordenadas de 1280x720"""
    s = W/(w*2); M = cv2.getRotationMatrix2D((cx*2, cy*2), rot, s)
    M[0, 2] += W/2-cx*2+dx; M[1, 2] += H/2-cy*2+dy; return M
def alcance(M, forte):
    """escurece o que passa da borda do quadro original"""
    I = cv2.invertAffineTransform(M); y, x = np.mgrid[0:H:16, 0:W:16].astype(np.float32)
    sx, sy = I[0, 0]*x+I[0, 1]*y+I[0, 2], I[1, 0]*x+I[1, 1]*y+I[1, 2]
    d = np.maximum(np.maximum(-sy, sy-1439), np.maximum(-sx, sx-2559))
    return cv2.resize(1-(.96*sm((d+230)/520) if forte else .72*sm(d/640)), (W, H))[..., None]
PAD = 640
def estende(im):
    """continua céu e chão pra cima e pra baixo: espelho cada vez mais desfocado"""
    g = cv2.copyMakeBorder(im, PAD, PAD, 0, 0, cv2.BORDER_REFLECT_101)
    b = cv2.resize(cv2.GaussianBlur(cv2.resize(cv2.copyMakeBorder(im[::8, ::8], 80, 80, 0, 0, cv2.BORDER_REPLICATE), (320, 340)), (0, 0), 16), (2560, 2720))
    y = np.arange(2720); d = np.maximum(PAD-y, y-(PAD+1439)).clip(0)
    u = sm(d/110)[:, None, None].astype(np.float32); o = g.copy()
    for s in (slice(0, PAD), slice(PAD+1440, None)): o[s] = (g[s]*(1-u[s])+u[s]*b[s]).astype(np.uint8)
    return o
def vista(im, cam, f, alfa=False, borda=True, n=None, forte=False):
    """borrão de movimento: média da câmera ao longo do quadro"""
    a, b = mat(*cam(f-.28)), mat(*cam(f+.28)); mov = max(abs(a-b)[:, 2].max(), abs(a@[0, 0, 1]+a@[1280, 0, 0]-b@[0, 0, 1]-b@[1280, 0, 0]).max(), abs(a@[2560, 1440, 1]-b@[2560, 1440, 1]).max(), abs(a@[1280, 720, 1]-b@[1280, 720, 1]).max())
    n = n or int(np.clip(mov/7, 1, max(SUB, min(mov/14, 48) if SUB > 6 else 1))); acc = 0; pd = borda and not alfa; im = estende(im) if pd else im
    for i in range(n):
        M = mat(*cam(f+(.56*((i+.5)/n-.5) if n > 1 else 0)))
        if pd: M[:, 2] -= M[:, 1]*PAD
        acc = acc+cv2.warpAffine(im, M, (W, H), flags=1, borderMode=0 if alfa else 4).astype(np.float32)
    acc = acc/n
    return acc if alfa or not borda else acc*alcance(mat(*cam(f)), forte)

# ---------- luz ----------
def cor(x, sat=1.12):
    """cor: sombra azul-petróleo, verde do mato apagado, amarelo e vermelho vivos"""
    x = x/255; l = x@np.float32([.11, .59, .30]); l = l[..., None]
    g = np.clip(x[..., 1:2]-np.maximum(x[..., :1], x[..., 2:]), 0, 1)*3; am = np.clip(np.minimum(x[..., 1:2], x[..., 2:])-x[..., :1], 0, 1)
    sa = sat*(1-.75*np.clip(g+.9*(am < .35)*am*2, 0, 1)); x = l+(x-l)*sa; az = np.clip(x[..., :1]-x[..., 2:]-.12, 0, 1); x = x+(l-x)*np.clip(az*1.5, 0, .5)
    x = np.clip(x, 0, 1.6); x = x*x*(3-2*np.clip(x, 0, 1))*.55+x*.45
    return (x*np.float32([1.07, 1., .95])+np.float32([.012, .006, 0])*(1-l))*255
def brilho(x, f=.5, lim=150):
    p = cv2.resize(np.clip(x-lim, 0, None), (270, 480), interpolation=3)
    g = cv2.GaussianBlur(p, (0, 0), 6)+.8*cv2.GaussianBlur(p, (0, 0), 22)+.5*cv2.GaussianBlur(p, (0, 0), 60)
    return x+f*cv2.resize(g, (W, H), interpolation=2)
def linhas(x, tipo):
    """deixa acesa só a luz do carro: amarelo do farol ou vermelho da lanterna"""
    b, g, r = x[..., 0], x[..., 1], x[..., 2]
    m = sm((np.minimum(r, g)-b-38)/75) if tipo == 'am' else sm((r-np.maximum(b, g*.55)-45)/90)
    return x*m[..., None]
VX, VY = np.meshgrid(np.linspace(-1, 1, W), np.linspace(-1, 1, H)); VIN = (1-.42*sm((np.hypot(VX*.8, VY)-.45)/.85))[..., None].astype(np.float32)
def clarao(f): return max((dec(f, k, 2.2) for k in KICK), default=0)
def treme(f, amp):
    i = f*1.0; return amp*np.sin(i*2.9+1.3)*np.cos(i*1.7), amp*np.sin(i*3.7)*np.cos(i*2.3+.6)
def rampa(f, a, b, s0, s1, frac=.55, tau=2.6):
    """entra correndo, segura devagar"""
    u = (f-a)/(b-a); k = 1-np.exp(-(f-a)/tau); return s0+(s1-s0)*(frac*k+(1-frac)*u)

# ---------- cenas ----------
def cena_olho(f):
    im = fonte('b', lerp(1066, 1108, f/57))
    x = linhas(vista(im, lambda t: (lerp(770, 800, t/57), 330, lerp(700, 610, sm(t/57)), lerp(-16, -9, t/57)), f), 'am')
    fr = lerp(-.25, 1.35, sm((f-6)/24)); v = np.linspace(0, 1, W)[None, :, None]
    var = np.clip((fr-v)/.22, 0, 1)+1.6*np.exp(-((v-fr)/.07)**2)
    e = .30*sm((f-5)/8)+1.05*dec(f, 26.5, 9)+.25*sm((f-24)/6); e *= 1-sm((f-49)/7)
    return brilho(x*var*e*.92, .62, 60)
def cena_lanterna(f):
    im = fonte('c', lerp(492, 560, (f-57)/40)); x = vista(im, lambda t: (lerp(800, 740, (t-57)/40), 300, lerp(690, 620, (t-57)/40)*(1-.05*dec(t, 57, 4)), lerp(12, 5, (t-57)/40)), f)
    e = .5+1.0*dec(f, 57, 6)+.35*dec(f, 67, 4)+.25*dec(f, 77, 4)+.35*dec(f, 87, 5); e *= 1-sm((f-91)/6)
    return brilho(linhas(x, 'vm')*e*1.1+cor(x)*.10*e, .8, 70)
def cena_escudo(f):
    u = (f-97)/34; im = fonte('g', lerp(367, 415, u)); x = cor(vista(im, lambda t: (lerp(640, 655, (t-97)/34), 352, lerp(400, 330, (t-97)/34), lerp(-8, 3, (t-97)/34)), f))
    luz = np.exp(-((VX*.9+VY*.35-lerp(-1.1, 1.0, u))/.34)**2)[..., None]; ce = np.exp(-(VX**2+(VY*1.7)**2)/.13)[..., None]
    e = .55+.6*dec(f, 97, 5)+.5*dec(f, 107, 4)+.8*dec(f, 116, 5); e *= 1-sm((f-126)/4)
    return brilho(x*(luz*1.25+ce*.75)*e, .6, 150)
def escuro(f, s, cam, corpo, chao, olho, raio):
    """a M4 recortada no preto: corpo, chão e farol com luz separada"""
    im = fonte('a', s); al = fonte('a', s, True); x = vista(im, cam, f, borda=False); m = vista(al, cam, f, alfa=True)[..., None]
    c = cor(x); lx = linhas(x, 'am')*m; br = np.clip((x.min(2, keepdims=True)-120)/90, 0, 1)
    M = mat(*cam(f)); dr = (s-30)*.15; ey = [M@np.float32([(OX+d+dr)*2, 676, 1]) for d in (-200, 200)]
    r = 0
    for ex, yy in ey:
        r = r+np.exp(-(((np.arange(W)-ex)/95)**2)[None, :]-(((np.arange(H)-yy)/55)**2)[:, None])
    r = r[..., None].astype(np.float32)
    topo = sm((.25-VY)/.9)[..., None]*.6+.4
    y = c*m*corpo*topo+c*(1-m)*chao*np.exp(-((VY-.25)/.30)**2)[..., None]*np.exp(-(VX/.9)**2)[..., None]
    y += (lx*1.3+x*br*r*m)*olho
    fl = 0
    for ex, yy in ey:
        dx, dy = np.arange(W)-ex, np.arange(H)-yy
        fl = fl+np.exp(-abs(dx)/420)[None, :]*np.exp(-(dy/4.)**2)[:, None]*.55+np.exp(-np.hypot(dx[None, :], dy[:, None])/60)*.7+np.exp(-np.hypot(dx[None, :], dy[:, None])/230)*.16
    return brilho(y+fl[..., None]*np.float32([110, 205, 255])*raio, .55, 120)
OX = 610
def cena_ronco(f):
    cres = sm((f-133)/60); amp = 0 if f < 170 else 5+17*sm((f-178)/10)*(1-sm((f-212)/8))
    def cam(t):
        a, b = treme(t, amp); z = lerp(900, 560, sm((t-133)/85))*(1-.09*dec(t, 173, 5)-.12*dec(t, 183, 6)); z *= 1-.45*sm((t-215)/7)**2
        return OX, lerp(300, 262, sm((t-133)/60))+14, z, lerp(0, -5, sm((t-170)/45))+a*.09, a, b
    pisc = 1. if f < 183 or f > 214 else (1.25 if int(f/2.5) % 2 else .62)
    olho = .9*sm((f-134)/7)+.5*dec(f, 173, 5)+.7*dec(f, 183, 7); corpo = (.06+1.25*cres**1.4+.5*dec(f, 173, 6)+.7*dec(f, 183, 9)+.25*sm((f-183)/8))*pisc
    raio = .10*sm((f-140)/20)+.35*cres+.5*dec(f, 173, 5)+.8*dec(f, 183, 7)
    x = escuro(f, lerp(34, 78, (f-133)/89), cam, corpo, .03+.65*cres*pisc, olho*(.8+.2*pisc), raio*(.6+.4*pisc))
    return x*(1-.75*sm((f-217)/5))
def zoomk(f, forca=.10): return 1-forca*max((dec(f, k, 3.5) for k in KICK), default=0)
def cena_frente(f):
    def cam(t): return OX+2, 292, lerp(690, 640, (t-222)/20)*(1-.30*dec(t, 222, 1.8))*(1-.3*sm((t-239)/3)), lerp(-13, -8, (t-222)/20)-10*dec(t, 222, 2), -900*sm((t-238.5)/5)**2, 0
    im = fonte('a', rampa(f, 222, 242, 78, 110)); x = cor(vista(im, cam, f, forte=True)); return brilho(x*(1.08+1.1*dec(f, 222, 1.8)), .3, 195)
def cena_farol(f):
    def cam(t): return lerp(735, 715, (t-242)/10), 375, lerp(660, 610, (t-242)/10), lerp(20, 15, (t-242)/10), 800*dec(t, 242, 1.4), 90*dec(t, 242, 1.4)
    im = fonte('f', rampa(f, 242, 252, 244, 300)); x = cor(vista(im, cam, f)); li = linhas(vista(im, cam, f), 'am') if SUB > 6 else 0
    return brilho(x*1.25+li*(.5+.9*dec(f, 243, 3)), .5, 150)
def corte_carro(f, k, s, t0, cam, atras, lado):
    """o carro recortado entra uns quadros antes, por cima do plano anterior; no baque o cenário dele chega"""
    c2 = lambda t: (*cam(t)[:4], lado*1500*dec(t, t0-6, 1.7) if t >= t0-6 else lado*1500, 0)
    x = cor(vista(fonte(k, s), c2, f, borda=False)); m = np.clip(vista(cv2.resize(mascara(k, MT[k]), (2560, 1440)), c2, f, alfa=True), 0, 1)[..., None]
    fu = cv2.resize(cv2.GaussianBlur(cv2.resize(atras, (270, 480), interpolation=3), (0, 0), 7), (W, H))*.38
    return x*1.5*m+fu*(1-m)
MT = {'d': 861, 'e': 1296}
def cam_lado(t): return 645, 372, lerp(790, 740, (t-252)/16)*zoomk(t, .13)*(1-.3*sm((t-265)/3)), lerp(-7, -3, (t-252)/16), 0, 1000*sm((t-264.5)/4.5)**2
def cena_lado(f):
    im = fonte('d', 861 if f < 254 else 861+(f-254)*2.2); x = cor(vista(im, cam_lado, f)); return brilho(x*(1.12+1.2*dec(f, 252, 2)), .3, 200)
def cena_difusor(f):
    def cam(t): return lerp(900, 860, (t-268)/15), 440, lerp(560, 520, (t-268)/15), lerp(9, 4, (t-268)/15), 0, -900*dec(t, 268, 1.4)
    im = fonte('h', rampa(f, 268, 283, 990, 1050)); return brilho(cor(vista(im, cam, f))*(1.45+.4*dec(f, 274, 3)), .35, 190)
def cena_capo(f):
    def cam(t): return lerp(650, 690, (t-283)/19), 372, lerp(560, 470, (t-283)/19)*(1+.5*dec(t, 283, 1.5))*(1-.55*sm((t-298)/4)), lerp(-22, -12, (t-283)/19), 0, 0
    im = fonte('g', rampa(f, 283, 302, 380, 455)); x = cor(vista(im, cam, f)); g = np.exp(-((VX+VY*.5-lerp(-1.4, 1.6, (f-284)/12))/.16)**2)[..., None]
    return brilho(x*(1.35+1.5*g*(x.mean(2, keepdims=True)/255)), .4, 170)
def cena_acende(f):
    def cam(t): return lerp(790, 740, (t-302)/21), 300, lerp(600, 540, (t-302)/21)*zoomk(t, .16), lerp(-9, -4, (t-302)/21), -900*sm((t-319.5)/5)**2, 0
    im = fonte('c', rampa(f, 302, 323, 500, 566)); x = vista(im, cam, f); l = linhas(x, 'vm')
    pis = 1.4*dec(f, 302, 3)+.7*dec(f, 309, 4); return brilho(cor(x)*1.1+l*pis, .55+.35*pis, 130)
def cena_asa(f):
    def cam(t): return lerp(900, 930, (t-323)/9), 330, lerp(480, 440, (t-323)/9), lerp(-16, -20, (t-323)/9), 900*dec(t, 323, 1.4), 0
    x = vista(fonte('i', rampa(f, 323, 332, 592, 655)), cam, f); return brilho(cor(x)*1.4+linhas(x, 'vm')*.5, .5, 160)
def cam_tras(t): return lerp(545, 560, (t-332)/31), 392, lerp(770, 860, sm((t-332)/31))*zoomk(t, .13), lerp(6, 0, sm((t-332)/22)), 0, 0
def cena_tras(f):
    im = fonte('e', 1296 if f < 334 else 1296+(f-334)*1.5); x = vista(im, cam_tras, f); y = cor(x)
    apaga = sm((f-352)/11); l = linhas(x, 'vm'); return brilho(y*(1.05+1.*dec(f, 332, 2))*(1-.97*apaga)+l*(.35+.5*dec(f, 353, 5)+.5*apaga)*(1-.4*sm((f-360)/3)), .45, 175-60*apaga)
def cena_fecha(f):
    """fecha os olhos: a luz do farol se fecha numa linha e apaga (emenda com o começo)"""
    im = fonte('b', lerp(1108, 1122, (f-363)/22)); x = linhas(vista(im, lambda t: (800, 330, lerp(620, 680, (t-363)/22), -10), f), 'am')
    ab = 1-sm((f-366)/10); pal = np.exp(-(np.clip(abs(VY-.02*VX)-ab*.55, 0, None)/.035)**2)[..., None]
    return brilho(x*pal*(.8+.7*dec(f, 363, 3))*(1-sm((f-372)/7)), .62, 60)
CENAS = [(0, cena_olho), (57, cena_lanterna), (97, cena_escudo), (131, lambda f: np.zeros((H, W, 3), np.float32)), (133, cena_ronco), (222, cena_frente), (242, cena_farol),
         (252, cena_lado), (268, cena_difusor), (283, cena_capo), (302, cena_acende), (323, cena_asa), (332, cena_tras), (363, cena_fecha)]
def render(f):
    fn = [c for a, c in CENAS if a <= f][-1]; x = fn(f)
    if 246 <= f < 252: x = corte_carro(f, 'd', 861, 252, cam_lado, x, 1)
    if 326 <= f < 332: x = corte_carro(f, 'e', 1296, 332, cam_tras, x, -1)
    k = clarao(f)
    if k > .06:                                   # batida: cor separa e luz estoura
        d = int(round(14*k)); c = np.arange(W); x = np.dstack([x[:, np.maximum(c-d, 0), 0], x[..., 1], x[:, np.minimum(c+d, W-1), 2]])+k*np.float32([64, 60, 56])
    x = np.where(x > 215, 215+40*(1-np.exp(-(x-215)/40)), x)*VIN
    g = np.random.default_rng(f).normal(0, 2.1, (H//2, W//2)).astype(np.float32); x = x+cv2.resize(g, (W, H), interpolation=1)[..., None]*np.clip(x.mean(2, keepdims=True)/30, .25, 1)
    return np.clip(x, 0, 255).astype(np.uint8)
if __name__ == '__main__':
    S = os.environ.get('SAIDA', 'mout'); os.makedirs(S, exist_ok=True); a, b, p = map(int, sys.argv[1:4])
    for f in range(a, b, p): cv2.imwrite(f'{S}/{f:05d}.png', render(f), [16, 1])
