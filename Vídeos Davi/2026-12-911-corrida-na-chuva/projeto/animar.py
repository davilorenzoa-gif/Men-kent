"""Põe as imagens do Astra em movimento usando a geometria da cena 3D (as imagens batem pixel a pixel com o quadro 3D).
python3 animar.py CENA SAIDA ini fim passo [largura]
Fundo: cada pixel vira um ponto do 'corredor' (pista, muro, mata) e anda pra trás em ciclos de 32 m (a distância entre os postes), com troca suave.
Pista: o reflexo fica (é da câmera), a textura corre. Carros: camada própria. Névoa: partículas."""
import cv2, json, numpy as np, os, sys
S = '/tmp/claude-0/s/231556041640/scratchpad/ia'; CENA = int(sys.argv[1]); FINAL = CENA == 6; CENA = 2 if FINAL else CENA; SAI = sys.argv[2]; INI, FIM, PAS = map(int, sys.argv[3:6]); W = int(sys.argv[6]) if len(sys.argv) > 6 else 1080; H = W*16//9; E = W/1080
IMG = {1: '1b', 2: '2a', 3: '3a', 4: '4d', 5: '5c'}[CENA] if not FINAL else '2b'; FPS = 24; VEL = 58.; f32 = np.float32; cv2.setNumThreads(1)
im = cv2.resize(cv2.imread(f'{S}/r/{IMG}.png')[..., :3], (W, H), interpolation=cv2.INTER_AREA if W < 900 else cv2.INTER_LANCZOS4).astype(f32)/255
ma = cv2.resize(cv2.imread(f'{S}/m/m{CENA}.png'), (W, H), interpolation=cv2.INTER_AREA).astype(f32)/255; J = json.load(open(f'{S}/m/m{CENA}.json')); M = np.array(J['cam']); f = J['lens']
im = im**2.2                                                                  # luz linear: borrão e névoa ficam naturais
yy, xx = np.mgrid[0:H, 0:W].astype(f32); su = lambda a, b, x: (lambda u: u*u*(3-2*u))(np.clip((x-a)/(b-a), 0, 1)); G = lambda x, s: cv2.GaussianBlur(x, (0, 0), max(.3, s*E)); L = lambda x: x@np.array([.0722, .7152, .2126], f32)
warp = lambda x, a, b, bo=cv2.BORDER_REPLICATE: cv2.remap(x, a.astype(f32), b.astype(f32), cv2.INTER_LINEAR, borderMode=bo)
def raios():
    x = (xx/W-.5)*24/f; y = -(yy/H-.5)*24/f*H/W; d = np.stack([x, y, -np.ones_like(x)], -1)@M[:3, :3].T.astype(f32); return d
def proj(P):
    q = (P-M[:3, 3])@M[:3, :3]; z = np.minimum(q[..., 2], -1e-3); return ((q[..., 0]/-z*f/24+.5)*W).astype(f32), ((.5-q[..., 1]/-z*f/24*W/H)*H).astype(f32), -q[..., 2]
C = M[:3, 3]; D = raios(); g_, v_ = ma[..., 2], ma[..., 1]; mg = np.clip(G(cv2.dilate(g_, np.ones((3, 3))), 1.0)*1.0, 0, 1); mv = np.clip(G(cv2.dilate(v_, np.ones((3, 3))), 1.0), 0, 1)
carros = cv2.dilate(np.maximum(g_, v_), np.ones((int(15*E) | 1,)*2)); rng = np.random.default_rng(3)
def tapa(img, m, esc=4):                                                       # tira o carro do fundo
    p = cv2.resize(img, (W//esc, H//esc), interpolation=cv2.INTER_AREA); q = cv2.resize(m, (W//esc, H//esc), interpolation=cv2.INTER_AREA); r = cv2.inpaint((np.clip(p, 0, 1)**(1/2.2)*255).astype(np.uint8), (q > .02).astype(np.uint8), 5, cv2.INPAINT_TELEA).astype(f32)/255
    r = cv2.resize(r**2.2, (W, H), interpolation=cv2.INTER_CUBIC); k = G(cv2.dilate(m, np.ones((5, 5))), 3)[..., None]; return img*(1-k)+r*k
fundo = tapa(im, carros)
# ---------- roda girando: média em volta do eixo
def roda(img, r):
    (cx, cy, _), (ax, ay, _), (bx, by, _) = r; A = np.array([[(ax-cx)*W, (bx-cx)*W], [(ay-cy)*H, (by-cy)*H]]); Ai = np.linalg.inv(A); c = np.array([cx*W, cy*H]); p = np.stack([xx-c[0], yy-c[1]], -1)@Ai.T; R = np.hypot(p[..., 0], p[..., 1]); ac = np.zeros_like(img)
    for th in np.linspace(-.62, .62, 25): Q = np.array([[np.cos(th), -np.sin(th)], [np.sin(th), np.cos(th)]]); q = p@Q.T@A.T; ac += warp(img, q[..., 0]+c[0], q[..., 1]+c[1])
    k = (1-su(.72, .80, R))[..., None]*.85; return img*(1-k)+ac/25*k
if CENA == 1:
    for n in ('groda_dd.001',): im = roda(im, J['rodas'][n]) if n in J['rodas'] else im
# ---------- fumaça d'água
SP = []
for k in range(8):
    n = sum(cv2.resize(rng.random((2**(j+2),)*2).astype(f32), (256, 256), interpolation=cv2.INTER_CUBIC)*.55**j for j in range(6)); n = (n-n.min())/(n.max()-n.min()); a, b = np.mgrid[-1:1:256j, -1:1:256j]; SP.append((np.clip(1-np.hypot(a, b), 0, 1)**1.3*np.clip(n*1.9-.55, 0, 1)).astype(f32))
def nevoa(q, t, emissores, cor, forca, vida=.75, n=46, sobe=1.5, recuo=.45, semente=0, frente=None):
    """emissores: [(s relativo ao mundo da cena, d)]. Nasce no pneu e fica pra trás do carro."""
    alfa = np.zeros((H, W), f32)
    for e, (s, d) in enumerate(emissores):
        for k in range(n):
            r = np.random.default_rng(semente+e*991+k); id_ = (t/vida+k/n) % 1; P = np.array([s-id_*vida*VEL*recuo, d+r.uniform(-.5, .5)*(1+id_*2), .12+id_*sobe*r.uniform(.3, 1)]); x, y, z = proj(P)
            if z < 1.2: continue
            R = (.22+id_*1.5*r.uniform(.6, 1.1))*f/24*W/z; w = int(2*R)
            if w < 3 or w > 2.2*W: continue
            sp = cv2.resize(SP[r.integers(8)], (w, w), interpolation=cv2.INTER_LINEAR); x0, y0 = int(x-R), int(y-R); a, b, c_, d_ = max(0, x0), max(0, y0), min(W, x0+w), min(H, y0+w)
            if a >= c_ or b >= d_: continue
            alfa[b:d_, a:c_] = 1-(1-alfa[b:d_, a:c_])*(1-np.clip(sp[b-y0:d_-y0, a-x0:c_-x0]*forca*min(1, id_*7)*(1-id_)*min(1, (z-1.2)/3), 0, 1))
    if frente is not None: alfa = alfa*(1-frente)
    a = alfa[..., None]; return q*(1-a)+np.array(cor, f32)*a
RUI = cv2.GaussianBlur(rng.normal(size=(1024, 1024)).astype(f32), (0, 0), 1.0); RUI /= RUI.std()
tex = lambda s, d, es, ed: cv2.remap(RUI, ((d*ed) % 1024).astype(f32), ((s*es) % 1024).astype(f32), cv2.INTER_LINEAR, borderMode=cv2.BORDER_WRAP)
def treme(t, amp, sem=0): return tuple(amp*E*sum(np.sin(t*w+sem*3.1+k*1.7)*a for k, (w, a) in enumerate(((9.1, .5), (23.7, .3), (47.3, .22)))) for sem in (sem, sem+5))
def afim(img, cx, cy, e, dx, dy, bo=cv2.BORDER_REPLICATE): return cv2.warpAffine(img, np.array([[e, 0, cx*(1-e)+dx], [0, e, cy*(1-e)+dy]], f32), (W, H), flags=cv2.INTER_CUBIC, borderMode=bo)
def camada(q, m, cx, cy, e, dx, dy):
    a = afim(m, cx, cy, e, dx, dy, cv2.BORDER_CONSTANT)[..., None]; a = np.clip(a, 0, 1); return q*(1-a)+np.maximum(0, afim(im*m[..., None], cx, cy, e, dx, dy, cv2.BORDER_CONSTANT))*1.0
def caixa(m):
    y, x = np.where(m > .5); return x.min(), x.max(), y.min(), y.max()
# ---------- corredor (cenas 1, 2, 4) e curva (3)
if CENA in (1, 2, 4):
    dz, dy = np.minimum(D[..., 2], -1e-5), np.where(np.abs(D[..., 1]) < 1e-5, 1e-5, D[..., 1]); tr = np.where(D[..., 2] < -1e-4, -C[2]/dz, 1e6); lado = np.sign(dy)
    def parede(Y): return (lado*Y-C[1])/dy
    t1 = parede(11.); z1 = C[2]+t1*D[..., 2]; T_ = np.where(tr < t1, tr, np.where(z1 < 1.9, t1, parede(14.5))); T_ = np.clip(T_, 0, 700); P = C+T_[..., None]*D; pista = (tr < t1); s_, d_ = P[..., 0], P[..., 1]
    miolo = G((pista & (np.abs(d_) < 6.35)).astype(f32), 1.2); hor = (P[..., 2] > 1.0) & ~pista
    lum = L(fundo**(1/2.2)); esc = {1: (.44, .30), 2: (.42, .28), 4: (.27, .18)}[CENA]; med = cv2.medianBlur((np.clip(lum, 0, 1)*255).astype(np.uint8), int(75*E) | 1).astype(f32)/255; fx = hor & (yy > .10*H)
    mata = np.maximum(su(esc[0], esc[1], lum), np.maximum(su(.10, .20, np.abs(lum-med)), su(.80, .9, lum)*(CENA == 4)))*fx; cheio = (~hor).astype(f32); mata = np.maximum(np.clip(G(mata, .8)*1.05, 0, 1), cheio)
    # lasca de nuvem solta não é mata nem luminária: fica no céu
    nl, lb, stt, _ = cv2.connectedComponentsWithStats((mata > .25).astype(np.uint8), connectivity=8); mx = np.zeros(nl); np.maximum.at(mx, lb.ravel(), lum.ravel()); chao_y = stt[:, 1]+stt[:, 3]; fica = np.array([k > 0 and (stt[k, 4] > 9000*E*E or (mx[k] > .86 and stt[k, 4] > 60*E*E and stt[k, 2] < 130*E and stt[k, 3] < 60*E and not (abs(stt[k, 0]/E-540) < 330 and stt[k, 1] < .15*H))) for k in range(nl)]); vivo = cv2.dilate(fica[lb].astype(np.uint8), np.ones((5, 5))); mata = mata*vivo
    luz = cv2.dilate(((lum > .80) & fx & (vivo > 0)).astype(np.uint8), np.ones((int(45*E) | 1,)*2)) > 0
    # céu limpo: estende pra baixo o que há em volta
    mm = (cv2.dilate(mata, np.ones((int(17*E) | 1,)*2)) > .05) | luz; ok = (~mm).astype(f32); ceu = fundo.copy(); num, den = fundo*ok[..., None], ok
    for sg in (6, 18, 50, 130): a, b = G(num, sg), G(den, sg); ceu = np.where(mm[..., None] & (b[..., None] > .03), a/np.maximum(b, 1e-4)[..., None], ceu) if sg == 6 else np.where((falta & (b > .03))[..., None], a/np.maximum(b, 1e-4)[..., None], ceu); falta = mm & (b <= .03) if sg == 6 else falta & (b <= .03)
    ceu = np.where(mm[..., None], G(ceu, 8), ceu); PER = 32.
if CENA == 3:
    tr = -C[2]/np.minimum(D[..., 2], -1e-4); P = C+tr[..., None]*D; X, Y = P[..., 0]-700., 95.-P[..., 1]; r_, h_ = np.hypot(X, Y), np.arctan2(X, Y); d_ = 95.-r_; s_ = h_*95.; miolo = G((np.abs(d_) < 6.35).astype(f32), 1.2); PER = 8.
def amostra(img, fase):
    if CENA == 3: h = h_+fase/95.; Q = np.stack([700.+r_*np.sin(h), 95.-r_*np.cos(h), 0*r_], -1)
    else: Q = P.copy(); Q[..., 0] += fase
    x, y, z = proj(Q)
    if CENA == 3: return x, y, (su(2, 60*E, x)*su(2, 60*E, W-1-x)*su(2, 60*E, H-1-y)*su(2, 60*E, y)).astype(f32)
    v = (z > .3)*su(-20*E, 130*E, x)*su(-20*E, 130*E, W-1-x)*su(-40*E, 4*E, H-1-y)*su(-40*E, 4*E, y); return x, y, v.astype(f32)
def ciclo(img, desl, per):
    u = (desl % per)/per; ac, pe = 0, 1e-4 if CENA != 3 else 1e-9
    fases = [(u*per, 1-su(.40, .60, u)), ((u-1)*per, su(.40, .60, u))]
    if CENA == 3: fases += [((u+k)*per, 1e-4) for k in (-3, -2, 1, 2)]                  # canto que cairia fora da foto busca outro trecho da zebra
    for fa, w in fases:
        x, y, v = amostra(img, fa); k = ((max(w, .02) if w > 2e-4 or w == 0 else w)*v+(1e-6 if CENA != 3 else 0))[..., None]; ac = ac+warp(img, x, y)*k; pe = pe+k
    if CENA == 3: ac, pe = ac+img*3e-6, pe+3e-6                                    # sem trecho nenhum: o próprio pixel da foto (grama do canto)
    return ac/pe
def base(t, sub=6):
    env = np.dstack([fundo*mata[..., None], mata]).astype(f32) if CENA != 3 else fundo; q = 0
    for k in range(sub): q = q+ciclo(env, VEL*(t+k/sub*.5/FPS), PER)/sub
    if CENA != 3: q = q[..., :3]+ceu_t(t)*(1-np.clip(q[..., 3:], 0, 1))
    return q
def ceu_t(t): return afim(ceu, W*.55, H*.45, 1+.004*t, 0, 0)
baixa = G(fundo, 9); alta = np.clip(fundo/np.maximum(baixa, 1e-3), .3, 2.6) if CENA != 5 else None
def chao(t, campo):
    """reflexo preso à câmera (com o carro puxando o dele) x textura correndo"""
    dx, dy = campo; b = warp(baixa, xx+dx, yy+dy); a = sum(ciclo(alta, VEL*(t+k*.25/FPS), 6.4 if CENA != 3 else 8.) for k in range(2))/2
    dist = np.clip(T_ if CENA != 3 else tr, 1, 200); am = np.exp(-dist/16)*.16 if CENA != 3 else .10; s0 = s_+VEL*t; n = sum(tex(s0+k*.35, d_, 7., 95.) for k in range(5))/2.6+.5*sum(tex(s0+k*.45+300, d_, 2.2, 31.) for k in range(4))/2.2
    return b*a*np.clip(1+am*n, .4, 1.9)[..., None]
def anima(i, n):
    t = i/FPS; u = i/max(1, n-1); q = base(t); gs, gd = J['g'][0], J['g'][1]; vs, vd = J['v'][0], J['v'][1]
    if CENA in (1, 2, 4, 3):
        cg, cv_ = caixa(mg), caixa(mv); A, B = {1: ((mix(.985, 1.035, u), mix(-26, 14, su(0, 1, u)), 0), (mix(.80, 1.06, su(0, 1, u)), mix(16, -6, u), 0)), 2: ((mix(1.0, 1.03, u), mix(-34, 10, su(0, .8, u)), 0), (mix(.86, 1.10, su(0, 1, u)), mix(34, -16, su(0, 1, u)), 0)),
             4: ((mix(.93, 1.05, su(0, 1, u)), mix(10, -8, u), 0), (mix(1.05, .95, su(0, 1, u)), mix(-6, 14, u), 0)), 3: ((1, mix(14, -16, u), mix(-6, 8, u)), (1, mix(-14, 12, u), mix(5, -6, u)))}[CENA]
        if FINAL: A, B = (mix(1.06, .90, su(0, 1, u)), mix(8, -20, u), 0), (mix(1.04, .84, su(0, 1, u)), mix(0, 34, u), 0)
        st = []
        for (e, dx, dy), cx_, sem in ((A, cg, 1), (B, cv_, 2)):
            jx, jy = treme(t, 1.5 if CENA != 3 else 1.0, sem); hz = 836*H/1672*0+(proj(np.array([C[0]+(400 if CENA != 4 else -400), C[1], C[2]]))[1]); cx, cy = (cx_[0]+cx_[1])/2, (float(hz) if CENA != 3 else (cx_[2]+cx_[3])/2); st.append((cx, cy, e, dx*E+jx, dy*E+jy, cx_))
        fx, fy = np.zeros((H, W), f32), np.zeros((H, W), f32); pt = 1e-3
        for cx, cy, e, dx, dy, b in st:
            wd = (b[1]-b[0])*.62; k = np.exp(-((xx-cx-dx)/wd)**2*1.2).astype(f32)*(su(b[2], b[3], yy) if CENA != 3 else np.exp(-((yy-cy)/wd)**2*1.2)); fx += k*((xx-dx-cx)/e+cx-xx); fy += k*((yy-dy-cy)/e+cy-yy); pt = pt+k
        fx, fy = fx/np.maximum(1, pt), fy/np.maximum(1, pt); q = q*(1-miolo[..., None])+chao(t, (fx, fy))*miolo[..., None]
        cor = {1: (.24, .21, .21), 2: (.26, .22, .22), 3: (.30, .29, .29), 4: (.24, .22, .22)}[CENA]
        if CENA == 1: q = nevoa(q, t, [(vs-1.5, vd-.8), (vs-1.5, vd+.8)], cor, .34, semente=5, n=30)
        q = camada(q, mv, *st[1][:5])
        if CENA == 1: q = nevoa(q, t, [(vs-2.2, vd-.8), (vs-2.2, vd+.8)], cor, .30, semente=9, n=30)
        if CENA in (2, 4): q = nevoa(q, t, [(vs-(1.7 if CENA == 2 else 2.2), vd-.8), (vs-(1.7 if CENA == 2 else 2.2), vd+.8)], cor, .30, semente=5, frente=afim(mv, *st[1][:5], cv2.BORDER_CONSTANT) if CENA == 4 else None)
        q = camada(q, mg, *st[0][:5])
        if CENA in (1, 2): q = nevoa(q, t, [(gs-1.6, gd-.85), (gs-1.6, gd+.85)], cor, .26 if CENA == 2 else .34, semente=21, vida=.5)
        if CENA == 4: q = nevoa(q, t, [(gs-2.0, gd-.9)], cor, .4, semente=21, frente=np.maximum(afim(mg, *st[0][:5], cv2.BORDER_CONSTANT), afim(mv, *st[1][:5], cv2.BORDER_CONSTANT)))
        if CENA == 3: q = nevoa(q, t, [], cor, .3)
        zo = {1: mix(1.045, 1.09, u), 2: mix(1.04, 1.085, u), 3: mix(1.16, 1.04, u), 4: mix(1.035, 1.085, u)}[CENA]; ang = {3: mix(5, -5, u)}.get(CENA, .35*np.sin(t*2.1)+.18*np.sin(t*7.7)); jx, jy = treme(t, 3.4 if CENA != 3 else 2.2, 7); K = cv2.getRotationMatrix2D((W/2, H*.47), ang, zo); K[:, 2] += (jx, jy); q = cv2.warpAffine(q.astype(f32), K, (W, H), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
    return q
mix = lambda a, b, u: a+(b-a)*u
# ---------- chegada
if CENA == 5:
    le = lambda p: cv2.resize(cv2.imread(p), (W, H), interpolation=cv2.INTER_AREA if W <= 1080 else cv2.INTER_CUBIC).astype(f32)/255
    lim = le(f'{S}/limpa/0047.jpg')**2.2; tc = im; zona = G(((xx < .80*W) & (yy > .44*H) & (yy < .555*H)).astype(f32), 26); refl = G(((xx > .27*W) & (xx < .66*W) & (yy > .53*H)).astype(f32), 30); K5 = np.clip(np.maximum(zona, refl), 0, 1); an = (K5 > .02)&(K5 < .5)
    alto = yy < .30*H; gan = np.array([np.median(tc[..., c][alto])/np.median(lim[..., c][alto]) for c in range(3)], f32); chao5 = np.array([np.median(tc[..., c][an & (yy > .6*H)])/np.median(lim[..., c][an & (yy > .6*H)]) for c in range(3)], f32)
    fl = lim*np.where(yy[..., None] > .5*H, chao5, gan); fundo5 = tc*(1-K5[..., None])+fl*K5[..., None]; pc = np.array([J['g'][0]+2.2, J['g'][1], 0.]); X0, Y0, Z0 = proj(pc)
K_INI, LENTO = 26., .60                                                         # começa com o carro já entrando no quadro, em 60% da velocidade; na passagem volta ao normal
def quadro5(i):
    n0 = (47-K_INI)/LENTO; k3 = K_INI+i*LENTO if i < n0 else 47+(i-n0); t = k3/FPS
    if k3 >= 47.5:                                                             # a passagem é o 3D (puro borrão), com a cor da imagem
        k = int(round(k3)); p = f'{S}/../hq5/{k:04d}.jpg'; return le(p if os.path.exists(p) else f'{S}/../gq/5/{k:04d}.jpg')**2.2*gan*1.05
    pt = pc.copy(); pt[0] = 402.+VEL*t+2.2; x, y, z = proj(pt); e = float(Z0/z); q = fundo5.copy(); n = tex(yy*3+i*37, xx, .10/E, .02/E)*.05*su(.55*H, .75*H, yy); q = q*(1+n)[..., None]
    ey = e**.55; sx = (xx-x)/e+X0; sy = np.where(yy < y, (yy-y)/e+Y0, (yy-y)/ey+Y0); c = warp(tc, sx, sy); a = (warp(K5, sx, sy, cv2.BORDER_CONSTANT)*su(-10*E, 160*E, sx)*su(0, 420*E, H-sy))[..., None]
    q = np.maximum(q, c*a); m = warp(mg, sx, (yy-y)/e+Y0, cv2.BORDER_CONSTANT)[..., None]; c2 = warp(tc, sx, (yy-y)/e+Y0); q = q*(1-m)+c2*m
    jx, jy = treme(i/FPS, 1.2+3*e**2, 3); zo = 1.03+.02*i/n0; K = cv2.getRotationMatrix2D((W*.4, H*.48), .25*np.sin(i/9), zo); K[:, 2] += (jx, jy); return cv2.warpAffine(q.astype(f32), K, (W, H), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
N = int(os.environ.get('N', FIM)); os.makedirs(SAI, exist_ok=True); vin = 1-.22*np.clip(np.hypot((xx/W-.5)*1.1, (yy/H-.5)*1.05)/.75, 0, 1)**2.4
for i in range(INI, FIM, PAS):
    q = anima(i, N) if CENA != 5 else quadro5(i); q = np.clip(q, 0, 4)
    br = np.clip(q-.62, 0, 1.2); br = G(br, 14)*.55+G(br, 46)*.35; q = (q+br)*vin[..., None]; q = np.clip(q, 0, None); q = np.where(q > .75, .75+.25*(1-np.exp(-(q-.75)/.25)), q)**(1/2.2)
    gr = np.random.default_rng(i*7+CENA).normal(size=(H, W)).astype(f32); q = q+(cv2.GaussianBlur(gr, (0, 0), .7)*.017)[..., None]*(1-.6*q); cv2.imwrite(f'{SAI}/{i:04d}.jpg', (np.clip(q, 0, 1)*255+.5).astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 96]); print(CENA, i, flush=True)
