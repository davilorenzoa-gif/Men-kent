"""Junta túnel (e/), foto do carro recortada, rodas girando e luz passando. python3 comp.py S quadro TOM f... | video ini fim"""
import cv2, numpy as np, OpenEXR, sys, math, os
from functools import lru_cache
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import tomadas as tm
S = sys.argv[1]; W, H = 1080, 1920; yy, xx = np.mgrid[0:H, 0:W].astype('f4')
def ex(a):
    c = OpenEXR.File(a).channels(); q = c.get('RGB') or c.get('RGBA'); return (q.pixels[..., :3] if q else np.dstack([c[z].pixels for z in 'RGB'])).astype('f4')
lin = lambda x: np.where(x < .04045, x/12.92, ((np.maximum(x, 0)+.055)/1.055)**2.4).astype('f4')
srgb = lambda x: np.where(x < .0031308, x*12.92, 1.055*np.maximum(x, 1e-6)**(1/2.4)-.055).astype('f4')
def ombro(x): return np.where(x < .6, x, .6+.4*(1-np.exp(-(x-.6)/.4))).astype('f4')          # luz forte sem estourar seco
@lru_cache(2)
def carro(k):
    im = cv2.imread(f'{S}/n/foto{k}.jpg' if not os.path.exists(f'{S}/n/foto{k}_4x.png') else f'{S}/n/foto{k}_4x.png'); im = im[..., ::-1].astype('f4')/255
    m = cv2.imread(f'{S}/n/mask{k}.png', 0).astype('f4')/255; m = np.clip((m-.35)/.55, 0, 1)
    p = ex(f'{S}/n/pos{k}.exr'); R, t, F = tm.foto(S, k); z = (p@R.T.astype('f4')+t.astype('f4'))[..., 2]; ok = (np.abs(p).sum(2) > 0).astype('f4')
    a, b = z*ok, ok
    for s in (3, 12, 50, 200): g = cv2.GaussianBlur(z*ok, (0, 0), s)/np.maximum(cv2.GaussianBlur(ok, (0, 0), s), 1e-6); w = cv2.GaussianBlur(ok, (0, 0), s); a = g if s == 3 else np.where(w0 > .02, a, g); w0 = w if s == 3 else np.maximum(w0, w)
    a = cv2.GaussianBlur(a.astype('f4'), (0, 0), 7)
    return lin(im), m, a, im.shape[1]/1344
def mapa(t, f):
    """pixel da tela -> pixel da foto, com paralaxe pela profundidade"""
    k = tm.T[t]['foto']; _, _, Z, _ = carro(k); R, tv, F, (jx, jy, z) = tm.estado(S, t, f); d = (tv-tm.foto(S, k)[1]).astype('f4')
    X, Y = ((xx-W/2)/z+jx).astype('f4'), ((yy-H/2)/z+jy).astype('f4'); u, v = X.copy(), Y.copy()
    for _ in range(4):
        q = cv2.remap(Z, u, v, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE); xn, yn = (u-672)/F*q, (v-378)/F*q
        pu, pv = (xn+d[0])/(q+d[2])*F+672, (yn+d[1])/(q+d[2])*F+378; u, v = (u-(pu-X)).astype('f4'), (v-(pv-Y)).astype('f4')
    return u, v
def ler(img, u, v, e=1, bv=0): return cv2.remap(img, ((u+.5)*e-.5).astype('f4'), ((v+.5)*e-.5).astype('f4'), cv2.INTER_CUBIC if e == 1 else cv2.INTER_AREA if False else cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT, borderValue=bv)
# ---------------- rodas: aro num centro, cubo em outro (a roda é funda); gira em torno do eixo de verdade ----------------
RODAS = dict(F=[(809.5, 505.5, 47, 95, 803, 507), (1095.5, 471, 24, 70.5, 1092, 474)], T=[(823.5, 529.7, 22, 100, 811, 526.7), (947.5, 502.7, 11, 71, 940, 502)])
NR, NA = 260, 1440
@lru_cache(4)
def polar(k, i):
    """textura da roda em (raio, ângulo), sem a pinça; e a pinça separada, que fica parada"""
    im, _, _, e = carro(k); cx, cy, a, b, hx, hy = RODAS[k][i]; r = np.linspace(0, 1, NR)[:, None]; t = np.linspace(0, 2*np.pi, NA, endpoint=False)[None]
    X = (hx+(cx-hx)*r+a*r*np.cos(t)).astype('f4'); Y = (hy+(cy-hy)*r+b*r*np.sin(t)).astype('f4'); p = ler(im, X, Y, e)
    vm = np.clip((p[..., 0]/(p[..., 1:].max(2)+.004)-2.0)/1.2, 0, 1)*(r > .17); vm = cv2.GaussianBlur(cv2.dilate(vm.astype('f4'), np.ones((5, 9))), (0, 0), 2)[..., None]
    med = np.median(p, axis=1, keepdims=True); lum = cv2.GaussianBlur(np.concatenate([p]*3, 1), (0, 0), sigmaX=NA/9, sigmaY=6)[:, NA:2*NA]        # sombra da caixa de roda fica parada
    sp = p*(1-vm)+med*vm; sh = np.clip(lum/np.maximum(lum.mean(1, keepdims=True), 1e-4), .4, 1.9); return (sp/sh).astype('f4'), sh.astype('f4'), (p*vm).astype('f4'), vm.astype('f4')
def gira(im_out, k, u, v, f):
    sent = -1 if k == 'F' else 1
    for i, (cx, cy, a, b, hx, hy) in enumerate(RODAS[k]):
        r = np.full(u.shape, .5, 'f4')
        for _ in range(12): r = np.hypot((u-(hx+(cx-hx)*np.clip(r, 0, 1.2)))/a, (v-(hy+(cy-hy)*np.clip(r, 0, 1.2)))/b)*.6+r*.4
        r = r.astype('f4'); al = np.clip((.965-r)/.03, 0, 1)
        if al.max() <= 0: continue
        th = np.arctan2((v-(hy+(cy-hy)*r))/b, (u-(hx+(cx-hx)*r))/a)/(2*np.pi)*NA; sp, sh, pin, vm = polar(k, i)
        arco = int(NA*30/360); q = np.concatenate([sp]*3, 1); q = sum(np.roll(q, int(j), 1)*w for j, w in zip(np.linspace(-arco/2, arco/2, 31), np.hanning(33)[1:-1]/np.hanning(33).sum()))[:, NA:2*NA]
        q = .55*q+.45*q.mean(1, keepdims=True)                                                                  # 90 km/h: raios quase viram disco
        g = lambda im, ang: cv2.remap(np.concatenate([im, im[:, :8]], 1), np.mod(ang, NA).astype('f4'), (r*(NR-1)).astype('f4'), cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
        w = g(q, th-sent*f*NA*11.5/360)*g(sh, th); m = g(vm, th); m = m[..., None] if m.ndim == 2 else m; pi = g(pin, th); w = w*(1-.6*m)+pi*.62
        al = al[..., None]; im_out = im_out*(1-al)+w*al
    return im_out
# ---------------- luzes do túnel correndo na lataria (conta direta, sem sorteio) ----------------
import luz as Lz
@lru_cache(2)
def lataria(k):
    P, Nn = ex(f'{S}/n/pos{k}.exr')[::2, ::2], ex(f'{S}/n/nor{k}.exr')[::2, ::2]; ok = (np.abs(P).sum(2) > 0).astype('f4'); im, m, _, e = carro(k); R, t, F = tm.foto(S, k); C = (-R.T@t).astype('f4')
    b = lambda x, s: cv2.GaussianBlur(x*ok[..., None], (0, 0), s)/np.maximum(cv2.GaussianBlur(ok, (0, 0), s), 1e-3)[..., None]
    n = b(Nn, 5); n /= np.maximum(np.linalg.norm(n, axis=2, keepdims=True), 1e-4); p = b(P, 3); v = p-C; v /= np.linalg.norm(v, axis=2, keepdims=True); co = np.clip(-(v*n).sum(2), 0, 1); rf = v-2*(v*n).sum(2, keepdims=True)*n
    c = srgb(cv2.resize(im, (672, 378), interpolation=cv2.INTER_AREA)); L, sat = c.mean(2), c.max(2)-c.min(2); pint = np.clip((L-.16)/.14, 0, 1)*np.clip((.22-sat)/.08, 0, 1); vid = ((p[..., 2] > .82) & (L < .4)).astype('f4')
    w = np.maximum(pint, vid*.6)*(p[..., 2] > .32)*cv2.erode(ok, np.ones((5, 5)))
    for cx, cy, a, bb, hx, hy in RODAS[k]: X, Y = np.meshgrid(np.arange(672)*2., np.arange(378)*2.); w = w*(np.hypot((X-cx)/a, (Y-cy)/bb) > 1.32)
    return p.astype('f4'), n.astype('f4'), rf.astype('f4'), (cv2.GaussianBlur(w.astype('f4'), (0, 0), 1.5)*(.10+.90*(1-co)**3)).astype('f4'), cv2.GaussianBlur((pint*(p[..., 2] > .25)).astype('f4'), (0, 0), 1.5)
PF = Lz.perfil(); LP = [Lz.lamp(i, PF)[0] for i, _, _ in Lz.LAMP]
def correndo(t, f):
    k, lado = tm.T[t]['foto'], tm.T[t]['lado']; p, n, rf, w, pint = lataria(k); esp = np.zeros(w.shape, 'f4'); dif = np.zeros(w.shape, 'f4')
    for h in (-.2, -.1, 0, .1, .2):
        d = tm.andado(t, f+h)
        for m in range(-3, 5):
            s = (m+.5)*Lz.VAO-(d % Lz.VAO); a = s/150
            for y, z in LP:
                L = np.array([(150-y)*math.sin(a), (150-(150-y)*math.cos(a))*lado, z], 'f4'); q = L-p; D = np.linalg.norm(q, axis=2); q = q/D[..., None]
                esp += np.exp(((q*rf).sum(2)-1)/(.004+.10/D**2)); dif += np.clip((q*n).sum(2), 0, 1)/D**2
    return esp/5*w, dif/5, pint
@lru_cache(2)
def media(t): return np.mean([correndo(t, x)[1] for x in np.arange(0, Lz.VAO/tm.VEL*24, 1.4)], axis=0)
# reflexo do farol e da lanterna no molhado: riscos macios, iguais em todo quadro, que só pegam a textura do asfalto
FAR = dict(F=[((1.98, y, .70), (.70, .84, 1), .34, .13) for y in (.68, -.68)]+[((2.18, y, .47), (.75, .87, 1), .10, .20) for y in (.66, -.66)],
           T=[((-2.12, y, .76), (1, .035, .03), .105, .24) for y in np.linspace(-.8, .8, 7)])
def molhado(t, f, e):
    R, tv, F, (jx, jy, z) = tm.estado(S, t, f); o = np.zeros((H, W, 3), 'f4')
    def pj(P): q = R@np.array(P)+tv; return ((q[0]/q[2]*F+672-jx)*z+W/2, (q[1]/q[2]*F+378-jy)*z+H/2, F*z/q[2])
    for (x, y, h), cor, g, larg in FAR[tm.T[t]['foto']]:
        a, b, m = pj((x, y, -h)); _, y0, _ = pj((x, y, 0)); d = (yy-b)/m; w = larg*(1+.35*np.clip(d, 0, 3))
        o += (np.exp(-((xx-a)/m/w)**2)*np.where(d < 0, np.exp(-(d/.33)**2), np.exp(-(d/.95)**2))*np.clip((yy-y0)/(.10*m), 0, 1)*g)[..., None]*np.array(cor, 'f4')
    L = cv2.resize(e, (W//2, H//2), interpolation=cv2.INTER_AREA).mean(2)+.004; tx = cv2.resize(np.clip(L/cv2.GaussianBlur(L, (0, 0), 14), .45, 1.7), (W, H)); return o*tx[..., None]
def cena(t, f, pasta=None):
    e = ex(f'{S}/e/{pasta or t}/{f:04d}.exr'); e = cv2.resize(e, (W, H), interpolation=cv2.INTER_CUBIC) if e.shape[0] != H else e
    k = tm.T[t]['foto']; im, m, _, es = carro(k); u, v = mapa(t, f); c = ler(im, u, v, es); a = np.clip(ler(m, u, v), 0, 1)[..., None]
    es2, dif, pint = correndo(t, f); g = lambda x: ler(x, u/2, v/2)[..., None]; rel = np.clip(dif/np.maximum(media(t), 1e-4), .3, 2.2)
    alto = np.clip(c-cv2.GaussianBlur(c, (0, 0), 22)-.02, 0, 1); ap = g(pint); c = c-alto*ap*np.clip(1.15-.75*g(rel), 0, .8)                 # brilhos da foto pulsam com as lâmpadas
    c = c*(1+(.80+.20*g(rel)-1)*ap)+g(es2)*np.array([1, .87, .68], 'f4')*.55
    c = gira(c, k, u, v, f)
    e = np.maximum(e, 0); x = (e+molhado(t, f, e))*(1-a)+c*a
    return x
def final(x):
    b = np.clip(x-.8, 0, 6); hb = cv2.resize(b, (W//4, H//4), interpolation=cv2.INTER_AREA); g = sum(cv2.GaussianBlur(hb, (0, 0), s)*w for s, w in ((3, .10), (11, .07), (38, .05))); x = x+cv2.resize(g, (W, H))
    x = x*(1-.26*np.clip(np.hypot((xx-W/2)/W, (yy-H*.47)/H)-.25, 0, 1)[..., None]); y = np.clip(srgb(ombro(x)), 0, 1); return np.clip(y+.055*(y-.42)*np.clip(1-np.abs(y-.42)/.6, 0, 1)*2, 0, 1)      # vinheta e contraste leves
if __name__ == '__main__':
    if sys.argv[2] == 'quadro':
        for a in sys.argv[3:]:
            t, f, *p = a.split(':'); cv2.imwrite(f'{S}/q/n_{t}{int(f):03d}.png', (final(cena(t, int(f), p[0] if p else None))[..., ::-1]*255).astype('u1'))
    else:                                    # parte n de N dos quadros -> S/v/0000.jpg
        n, N = int(sys.argv[3]), int(sys.argv[4]); cv2.setNumThreads(1); os.makedirs(S+'/v', exist_ok=True); g = 0
        for t in 'ABC':
            for f in range(tm.T[t]['n']):
                if g % N == n:
                    y = final(cena(t, f, t+'_60')); r = np.random.default_rng(g).standard_normal((H, W)).astype('f4'); r = cv2.GaussianBlur(r, (0, 0), .8)*.0085; cv2.imwrite(f'{S}/v/{g:04d}.png', (np.clip(y+r[..., None], 0, 1)[..., ::-1]*255+.5).astype('u1'), [1, 1])
                g += 1
