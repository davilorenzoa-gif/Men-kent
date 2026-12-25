"""Nissan GT-R "só o vermelho": edit 9:16, 30 qps, 510 quadros. Roda na pasta de trabalho (g/up, g/mt, g/env.npy, g/all_*.jpg).
Usa o motor (fonte, câmera, borrão, brilho) do edit da M4, na pasta ao lado.
  python3 edit.py A B PASSO     (SAIDA=pasta, SUB=4 pra prévia)"""
import os, sys, numpy as np, cv2
_m = os.path.join(os.path.dirname(os.path.realpath(__file__)), '..', '2026-12-m4-abre-os-olhos', 'edit.py')
_s = open(_m).read().split('# ---------- cenas')[0].replace('m4/', 'g/').replace("'abcdefghi'", "'bcdeghiklmn'"); exec(_s)
N = 510
K = [221, 239, 258, 276, 295, 313, 332, 350, 369, 387, 406, 424, 443, 461, 479]; FORTE = {221, 295, 369, 443}
PLACA = {'g': {989: ((930, 393), (1041, 393), (1052, 465), (939, 473)), 1069: ((945, 393), (1057, 393), (1069, 465), (955, 473))},
         'm': {1983: ((582, 443), (715, 444), (715, 511), (582, 511)), 2043: ((581, 435), (712, 435), (712, 504), (581, 502))}}
MT = {'g': 989, 'b': 206}
ENV = np.load('g/env.npy')                       # volume da música por quadro (0 a 1): é ele que solta o tempo no começo
TT = np.concatenate([[0], np.cumsum(ENV)])
def env(f): return float(np.interp(f, np.arange(len(ENV)), ENV))
def tempo(f): return float(np.interp(f, np.arange(len(TT)), TT))
def pulso(f, tau=3.2): return max(((1. if k in FORTE else .5)*np.exp(-(f-k)/tau) for k in K if f >= k), default=0.)
def verm(x, porta=False):
    b, g, r = x[..., 0], x[..., 1], x[..., 2]
    lim = .40-.22*sm(((b-g)/(r+14)+(.15 if porta else .02))/.08)    # rosa/magenta é reflexo na lataria; laranja é mato
    m = sm(((r-np.maximum(g, b))/(r+14)-lim)/.18)*sm((r-14)/22); return cv2.GaussianBlur(m.astype(np.float32), (0, 0), 1.2)[..., None]
def pb(x, v, luz=1., porta=False):
    """mundo em preto e branco; v acende só o vermelho do carro"""
    l = (x@np.float32([.14, .56, .30]))[..., None]/255; l = np.clip(l*1.15, 0, 1)**1.35*235*luz; m = verm(x, porta)
    c = np.clip(cor(x), 0, 255)*np.float32([.45, .38, 1.55] if porta else [.75, .8, 1.55]); return l*(1-m)+m*(l*.8*(1-v)+c*v)
def cheia(x, porta=False):   # porta=True: no plano da estrada a porta reflete o asfalto claro e perde o vermelho
    y = cor(x, 1.2)*np.float32([1, 1, 1.05]); l = (y@np.float32([.14, .56, .30]))[..., None]; m = verm(x, porta)
    if porta: y = y*(1-m)+y*m*np.float32([.55, .45, 1.2])
    return y*m+(l*.42+y*.58)*(1-m)                # fundo mais lavado, o vermelho manda
# ---------- começo: o tempo só anda quando a música toca ----------
#        a    b   clipe fonte0 vel  câmera(u 0..1)
ANT = [(0, 72, 'l', 1826, .55, lambda u: (640, lerp(400, 440, u), lerp(900, 740, sm(u)), lerp(3, 0, u))),
       (72, 109, 'e', 636, 1.5, lambda u: (690, 390, lerp(960, 890, u), lerp(-9, -5, u))),
       (109, 147, 'd', 488, 1.6, lambda u: (lerp(560, 600, u), 370, lerp(600, 510, u), lerp(-14, -6, u))),
       (147, 183, 'i', 1383, 1.4, lambda u: (lerp(650, 680, u), 440, lerp(620, 520, u), lerp(10, 3, u))),
       (183, 200, 'k', 1700, 2.2, lambda u: (lerp(560, 600, u), 330, lerp(560, 500, u), lerp(-20, -12, u))),
       (200, 221, 'm', 1986, 1.2, lambda u: (646, 400, lerp(920, 870, u), 0))]
def antes(f):
    a, b, k, s0, vel, cam = [q for q in ANT if q[0] <= f][-1]; T0, T1 = tempo(a), tempo(b)+1e-6; e = env(f)
    def c(t):
        u = (tempo(np.clip(t, a, b))-T0)/(T1-T0); x, y, w, r = cam(u); j = env(t)*(1.5 if k in 'l' else 4)
        return x, y, w*(1-.05*env(t)), r, j*np.sin(t*2.7), j*np.cos(t*3.3)
    x = vista(fonte(k, s0+vel*(tempo(f)-T0)), c, f, forte=k != 'd'); v = sm(e*1.5)
    y = pb(x, v, .42+.75*e, k == 'e'); m = verm(x)
    if k == 'm':                                 # lanternas: última coisa acesa antes da pancada
        q = np.clip(x[..., 2:]-150, 0, 105)/105*m; ap = 1-sm((f-208)/6); y = y*(.25+.75*ap)+q*np.float32([30, 45, 255])*(1.2*ap+.8)*(1-sm((f-217)/3))
        y *= 1-.6*sm((f-214)/5)
    y = y*(sm((f-1)/16) if f < 20 else 1)
    return brilho(y, .35+.35*v, 95)
# ---------- depois da pancada ----------
def zk(t, forca=.10): return 1-forca*pulso(t)
def corre(t, a, dx, dy, tau=1.5): return dx*dec(t, a, tau), dy*dec(t, a, tau)
def sai(t, b, dx, dy, n=4.): k = sm((t-(b-n))/(n+1))**2; return dx*k, dy*k
def mix(*p): return sum(q[0] for q in p), sum(q[1] for q in p)
def cam_e(t):
    j = 3+9*pulso(t, 5); return 690, 392, lerp(930, 880, (t-221)/37)*zk(t, .07), lerp(-10, -5, (t-221)/37)-6*dec(t, 221, 2), j*np.sin(t*2.6)-1000*sm((t-254)/5)**2, j*np.cos(t*3.4)
def cam_d(t): return lerp(570, 610, (t-258)/18), 370, lerp(600, 540, (t-258)/18)*zk(t), lerp(-10, -4, (t-258)/18), *mix(corre(t, 258, 1000, 0), sai(t, 276, 0, 1100))
def cam_k(t): return lerp(590, 570, (t-276)/19), 340, lerp(600, 520, (t-276)/19)*zk(t), lerp(-24, -16, (t-276)/19), *corre(t, 276, 0, -1100)
def cam_g(t): return 800, 372, lerp(1010, 960, (t-295)/37)*zk(t, .05), lerp(8, 3, (t-295)/37), *sai(t, 332, 0, -1100)
def cam_h(t): return lerp(610, 640, (t-332)/18), 380, lerp(660, 590, (t-332)/18)*zk(t), lerp(12, 6, (t-332)/18), *mix(corre(t, 332, 0, 1100), sai(t, 350, 1000, 0))
def cam_i(t): return lerp(660, 690, (t-350)/19), 440, lerp(600, 520, (t-350)/19)*zk(t), lerp(-10, -5, (t-350)/19), *corre(t, 350, -1000, 0)
def cam_c(t):
    u = np.clip((t-369)/37, 0, 1); p = .30*(1-np.exp(-(t-369)/3)) if t > 369 else 0; q = np.clip(p+.45*u+.30*sm((u-.80)/.2)**2, 0, 1.1)
    return lerp(1040, 230, q), 455, 560*zk(t, .10), lerp(5, -3, u), 0, 0
def cam_b(t): return 648, 398, lerp(810, 750, (t-406)/37)*zk(t, .07), lerp(-9, -3, (t-406)/37), *sai(t, 443, 0, 0)
def cam_m(t): return 646, 395, lerp(930, 890, (t-443)/18)*zk(t, .06), lerp(5, 2, (t-443)/18), *sai(t, 461, -1000, 0)
def cam_n(t): return 645, 390, lerp(1030, 990, (t-461)/18)*zk(t, .04), lerp(-4, -1, (t-461)/18), *corre(t, 461, 1000, 0)
def cam_l(t): return 625, 430, lerp(790, 920, sm((t-479)/28)), lerp(-3, 0, sm((t-479)/20)), 0, 0
#          a    b   clipe fonte0 fonte1 câmera luz escurece-borda
DEP = [(221, 258, 'e', 640, 726, cam_e, 1.12, 1), (258, 276, 'd', 496, 562, cam_d, 1.05, 0), (276, 295, 'k', 1698, 1760, cam_k, 1.25, 1), (295, 332, 'g', 989, 1062, cam_g, 1.45, 1),
       (332, 350, 'h', 1138, 1215, cam_h, 1.4, 1), (350, 369, 'i', 1383, 1448, cam_i, 1.1, 1), (369, 406, 'c', 350, 425, cam_c, 1.12, 0), (406, 443, 'b', 206, 284, cam_b, 1.1, 1),
       (443, 461, 'm', 1983, 2040, cam_m, 2.0, 1), (461, 479, 'n', 2183, 2234, cam_n, 1.9, 1), (479, 511, 'l', 1862, 1826, cam_l, 1.35, 1)]
def depois(f):
    a, b, k, s0, s1, cam, luz, forte = [q for q in DEP if q[0] <= f][-1]
    s = s0 if k in MT and f < a+2 else rampa(f, a, b, s0, s1, .3 if k == 'e' else .5); x = vista(fonte(k, s), cam, f, forte=bool(forte)); p = pulso(f, 2.2)
    y = cheia(x*luz, k == 'e')
    if k in 'mn':                                # luzes do carro estouram na batida
        q = np.clip(x.max(2, keepdims=True)-150, 0, 105)/105; y = y+q*x*(.8+1.6*p)
    if k == 'e' and f < 240:                     # a cor nasce no carro e invade o mundo
        R = 2.6*(1-np.exp(-(f-221)/5.)); d = np.hypot(VX*.8, (VY+.02)*1.1)+.015*np.sin(np.arctan2(VY, VX)*5+f*.6); w = sm((R-d)/.22)[..., None]
        an = np.exp(-((d-R+.1)/.07)**2)[..., None]*max(0, 1-(f-221)/14); y = pb(x, 1, 1., True)*(1-w)+y*w+an*np.float32([60, 80, 235])*.8
    if k == 'l':                                 # a cor volta pro carro, e o carro apaga por último
        R = lerp(2.4, -.25, sm((f-481)/15)); d = np.hypot(VX*.8, (VY-.12)*1.1); w = sm((R-d)/.3)[..., None]
        y = y*w+pb(x*luz, 1-sm((f-497)/8), 1-.75*sm((f-486)/14))*(1-w); y *= 1-sm((f-499)/8)
    return brilho(y*(1+.8*p*(f-0 > 0)), .32+.2*p, 175)
def corte(f, k, t0, cam, atras, lado):
    """o carro recortado cai em cima do plano anterior; na batida o cenário dele chega"""
    s = MT[k]; c2 = lambda t: (*cam(t0)[:4], lado*1500*dec(t, t0-7, 1.8) if t >= t0-7 else lado*1500, 0); luz = [q[6] for q in DEP if q[2] == k][0]
    x = cheia(vista(fonte(k, s), c2, f, borda=False)*luz); m = np.clip(vista(cv2.resize(mascara(k, s), (2560, 1440)), c2, f, alfa=True), 0, 1)[..., None]
    fu = cv2.resize(cv2.GaussianBlur(cv2.resize(np.float32(atras), (270, 480), interpolation=3), (0, 0), 7), (W, H)); g = (fu@np.float32([.14, .56, .30]))[..., None]
    return x*1.08*m+(g*.75+fu*.25)*.42*(1-m)
def render(f):
    x = antes(f) if f < 221 else depois(f)
    for k, t0, cam, lado in (('g', 295, cam_g, 1), ('b', 406, cam_b, -1)):
        if t0-7 <= f < t0: x = corte(f, k, t0, cam, x, lado)
    p = pulso(f, 2.) if f >= 221 else 0
    if p > .06:
        d = int(round(13*p)); c = np.arange(W); x = np.dstack([x[:, np.maximum(c-d, 0), 0], x[..., 1], x[:, np.minimum(c+d, W-1), 2]])+(p**1.5)*np.float32([46, 48, 62])
    x = np.where(x > 215, 215+40*(1-np.exp(-(x-215)/40)), x)*VIN
    q = 4.2 if f < 221 else 2.1; g = np.random.default_rng(f if f >= 221 else int(tempo(f)*2)).normal(0, q, (H//2, W//2)).astype(np.float32)
    x = x+cv2.resize(g, (W, H), interpolation=1)[..., None]*np.clip(x.mean(2, keepdims=True)/30, .2, 1)
    return np.clip(x, 0, 255).astype(np.uint8)
if __name__ == '__main__':
    S = os.environ.get('SAIDA', 'gout'); os.makedirs(S, exist_ok=True); a, b, p = map(int, sys.argv[1:4])
    for f in range(a, b, p): cv2.imwrite(f'{S}/{f:05d}.png', render(f), [16, 1])
