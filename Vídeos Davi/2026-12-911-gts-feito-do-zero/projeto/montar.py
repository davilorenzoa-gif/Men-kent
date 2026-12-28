"""Monta o filme quadro a quadro. python3 montar.py <pasta_trabalho> <saida.mp4|quadro N...>  (S/r = renders, S/pontos.npz, S/frente.png, S/foto.png)"""
import sys, os, math, subprocess, numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont
from functools import lru_cache
from multiprocessing import Pool
S = sys.argv[1]; R = S+'/r'; W, H, FPS = 1080, 1920, 24
AZUL = (95, 217, 247); LAR = (255, 122, 26); rng = np.random.default_rng(1)
# início de cada parte, em quadros (12 = 1 batida a 120 bpm)
A, B, C, D, E_, F, J, K, L, M, N, FIM = 0, 60, 96, 168, 240, 312, 564, 612, 648, 696, 768, 840
def sm(a, b, x): t = min(1, max(0, (x-a)/(b-a))); return t*t*(3-2*t)
def out(a, b, x): t = min(1, max(0, (x-a)/(b-a))); return 1-(1-t)**4
FT = '/usr/share/fonts/opentype/inter/'
@lru_cache(None)
def fonte(p, t): return ImageFont.truetype(FT+p+'.otf', t)
def texto(im, linhas, x, y, a=1, centro=False, sombra=True, esp=1.12):
    """linhas: [[(texto, cor), ...] , fonte, tam]"""
    if a <= 0: return im
    c = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(c)
    for ped, fp, tam in linhas:
        f = fonte(fp, tam); w = sum(d.textlength(t, font=f) for t, _ in ped); xx = (W-w)/2 if centro else x
        for t, cor in ped: d.text((xx, y), t, font=f, fill=(*cor, 255)); xx += d.textlength(t, font=f)
        y += tam*esp+(8 if tam < 50 else 0)
    c = np.asarray(c, 'f4'); al = c[..., 3:]/255*a
    if sombra: s = cv2.GaussianBlur(al[..., 0], (0, 0), 14)[..., None]; im = im*(1-np.clip(s*1.0, 0, .75))
    return im*(1-al)+c[..., :3]*al
def grande(im, l1, l2, f, fim, cor2=AZUL):
    a = out(2, 11, f)*(1-sm(fim-5, fim, f)); y = 1300+18*(1-out(2, 13, f))
    im = texto(im, [([(l1, (255, 255, 255))], 'Inter-Bold', 92)], 0, y, a, True); a2 = out(6, 15, f)*(1-sm(fim-5, fim, f))
    return texto(im, [([(l2, cor2)], 'Inter-Bold', 92)], 0, y+104, a2, True) if l2 else im
def titulo(im, n, t, sub, f, fim, claro=False, y=215):
    a = out(1, 9, f)*(1-sm(fim-4, fim, f)); c1, c2, c3 = ((255,)*3, (225,)*3, AZUL) if not claro else ((22,)*3, (60,)*3, (22, 92, 190)); y += 14*(1-out(1, 11, f))
    im = texto(im, [([(f'{n}. ', c3), (t, c1)], 'Inter-Bold', 78)], 84, y, a, sombra=not claro)
    return texto(im, [([(sub, c2)], 'Inter-Medium', 40)], 86, y+104, out(5, 14, f)*(1-sm(fim-4, fim, f)), sombra=not claro)
@lru_cache(4)
def lido(p):
    x = cv2.imread(p)
    if x is None: raise FileNotFoundError(p)
    return cv2.cvtColor(x, cv2.COLOR_BGR2RGB)
def amplia(x, nitido=.45):
    y = cv2.resize(x, (W, H), interpolation=cv2.INTER_LANCZOS4).astype('f4'); return np.clip(y+(y-cv2.GaussianBlur(y, (0, 0), 2.2))*nitido, 0, 255)
yy, xx = np.mgrid[0:H, 0:W].astype('f4'); VIN = 1-.30*np.clip((((xx-W/2)/W)**2+((yy-H/2)/H)**2)*2.0-.18, 0, 1)[..., None]
def filme(x):
    """acabamento das cenas do túnel: brilho em volta da luz, contraste e vinheta"""
    y = amplia(x); q = cv2.resize(x, (W//4, H//4), interpolation=cv2.INTER_AREA).astype('f4'); h = np.clip(q-178, 0, 255)*1.5
    g = cv2.GaussianBlur(h, (0, 0), 7)*.40+cv2.GaussianBlur(h, (0, 0), 30)*.42; g = cv2.resize(g, (W, H)); y = 255-(255-y)*(255-np.clip(g, 0, 255)*np.array([1, .93, .84], 'f4'))/255
    v = y/255; v = v*.86+.14*v*v*(3-2*v); v = np.clip(v*1.10, 0, 1); return v*255*VIN
def tom(nome, f): return filme(lido(f'{R}/{nome}/{f:04d}.png'))
# ---------------- traço a lápis tirado da imagem ----------------
CX, CY, ESC = 800, 540, 1.045/1.18                               # centro do carro na imagem, escala na tela
def poe(img, cx=W/2, cy=1000, e=ESC, inter=cv2.INTER_CUBIC):
    M_ = np.array([[e, 0, cx-CX*e], [0, e, cy-CY*e]], 'f4'); return cv2.warpAffine(img, M_, (W, H), flags=inter, borderMode=cv2.BORDER_CONSTANT)
@lru_cache(1)
def lapis():
    im = lido(S+'/frente.png'); g = cv2.cvtColor(im, cv2.COLOR_RGB2GRAY).astype('f4')/255; g = g**.45; g = cv2.GaussianBlur(g, (0, 0), .8)
    def xd(s, k, t): d = cv2.GaussianBlur(g, (0, 0), s)-.985*cv2.GaussianBlur(g, (0, 0), s*k); return np.clip(1+np.tanh((d-t)*42), 0, 1)
    l = 1-np.clip((xd(1.1, 1.9, -.006)*xd(2.2, 1.8, -.010)-.25)/.6, 0, 1); l = cv2.GaussianBlur(l, (0, 0), .6)
    k = np.clip(cv2.imread(S+'/T/cut2/cut_0.png', cv2.IMREAD_UNCHANGED)[..., 3].astype('f4')/255, 0, 1)
    dentro = cv2.GaussianBlur(cv2.dilate(k, np.ones((25, 25))), (0, 0), 9)
    # hachura a 45° onde a imagem é escura
    h, w = g.shape; Y, X = np.mgrid[0:h, 0:w].astype('f4'); n = cv2.GaussianBlur(np.random.default_rng(5).standard_normal((h, w)).astype('f4'), (0, 0), 3)*5
    hx = lambda a, p: .5+.5*np.sin((X*math.cos(a)+Y*math.sin(a)+n)*2*math.pi/p); esc = np.clip(1-g/.62, 0, 1); esc = cv2.GaussianBlur(esc, (0, 0), 1.2)
    hat = np.clip(esc*1.5-hx(.8, 6.5)*.55, 0, 1)*.62+np.clip(esc*1.35-.55-hx(-.6, 6)*.4, 0, 1)*.6
    cena = np.clip(.18+.82*dentro, 0, 1); L_ = l*(.45+.55*dentro); H_ = hat*(.16+.84*dentro)
    q = lambda a: poe(a.astype('f4')); L_, H_ = q(L_*cena), q(H_*cena); viva = np.clip(1-((xx-W/2)/(W*.56))**4, 0, 1)*np.clip(1-np.abs((yy-1000)/430)**5, 0, 1); L_, H_ = L_*viva, H_*viva
    # ordem do traço: cada contorno nasce ao longo do próprio caminho
    b = (L_ > .28).astype('u1'); cs, _ = cv2.findContours(b, cv2.RETR_LIST, cv2.CHAIN_APPROX_NONE); T = np.full((H, W), np.nan, 'f4'); r = np.random.default_rng(9)
    cs = sorted((c[:, 0] for c in cs if len(c) > 14), key=lambda c: -len(c)); mx = len(cs[0])
    for c in cs:
        t0 = (.02+.55*(1-min(1, (len(c)/mx))**.35))*r.uniform(.75, 1.1); du = .10+.32*(len(c)/mx)**.5; s0 = r.integers(len(c)); c = np.roll(c, s0, 0); m = len(c); u = np.minimum(np.arange(m), m-np.arange(m))/(m/2); T[c[:, 1], c[:, 0]] = t0+du*u
    z = np.isnan(T).astype('u1'); _, lab = cv2.distanceTransformWithLabels(z, cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL); v = np.zeros(lab.max()+1, 'f4'); v[lab[z == 0]] = T[z == 0]; T = v[lab]
    TH = .42+.40*((xx-150)/W*.55+(yy-650)/900*.45)+cv2.GaussianBlur(r.standard_normal((H, W)).astype('f4'), (0, 0), 24)*2.2
    p = cv2.GaussianBlur(r.standard_normal((H, W)).astype('f4'), (0, 0), 1.1); p2 = cv2.GaussianBlur(r.standard_normal((H, W)).astype('f4'), (0, 0), 90)*40
    pap = np.array([236, 230, 212], 'f4')+(p*3.4+p2*2.2)[..., None]; gr = np.clip(.72+p*1.1, .25, 1.1); return L_*gr, H_*gr, T, TH, pap*(1-.10*(1-VIN)/.3)
def traco(u):
    L_, H_, T, TH, pap = lapis(); a = L_*np.clip((u-T)/.02, 0, 1); b = H_*np.clip((u*1.12-TH)/.07, 0, 1); t = np.clip(a*.92+b*.62, 0, .93)[..., None]; return pap*(1-t)+np.array([44, 42, 46], 'f4')*t
MESA = (np.array([40, 40, 37], 'f4')*(1.15-.4*(yy/H))[..., None])
@lru_cache(4)
def cor(arq, cut): return lido(S+'/'+arq).astype('f4')
def cartao(im, arq, cx, cy, w, a, rot):
    if a <= 0: return im
    q = cor(arq, 0); e = w/q.shape[1]; h = q.shape[0]*e; M_ = np.array([[e, 0, cx-w/2], [0, e, cy-h/2]], 'f4'); r = cv2.warpAffine(q, M_, (W, H), flags=cv2.INTER_AREA if e < .7 else cv2.INTER_CUBIC)
    m = Image.new('L', (W, H)); ImageDraw.Draw(m).rounded_rectangle([cx-w/2, cy-h/2, cx+w/2, cy+h/2], 22, fill=255); m = np.asarray(m, 'f4')[..., None]/255*a
    s = cv2.GaussianBlur(np.roll(m[..., 0], 22, 0), (0, 0), 28)[..., None]; im = im*(1-s*.55); im = im*(1-m)+np.clip(r*1.22, 0, 255)*m
    return texto(im, [([(rot, (235,)*3)], 'Inter-SemiBold', 34)], cx-w/2+26, cy+h/2-62, a)
# ---------------- nuvem de pontos ----------------
@lru_cache(1)
def nuvem():
    z = np.load(S+'/pontos.npz'); r = np.random.default_rng(4); n = len(z['p']); return z['p'], z['c'], z['n'], r.random(n).astype('f4'), r.standard_normal((n, 3)).astype('f4')
def cam(pos, alvo, lente, h):
    f = np.array(alvo, 'f8')-pos; f /= np.linalg.norm(f); r = np.cross(f, [0, 0, 1]); r /= np.linalg.norm(r); u = np.cross(r, f); fy = lente/36*h; return np.stack([r, u, f]), np.array(pos, 'f8'), fy
def orb(az, r, z): a = math.radians(az); return (r*math.cos(a), r*math.sin(a), z)
def cam_p(f): u = f/259; return orb(37-3*u, 7.9, 1.22), (0, .05, .98), 32
def pontos(f):
    p, c, n, r, g = nuvem(); u = f/72; k = np.clip((u*1.55-.10-r*.42)/.62, 0, 1); k = (k*k*(3-2*k))[:, None]
    # saem de dois planos (frente e traseira) e se juntam no volume
    fr = (n[:, :1]*.8+p[:, :1]*.5+g[:, :1]*.15) > 0; pl = np.where(fr, 2.7, -2.7); o = np.concatenate([pl, p[:, 1:2]*1.12, p[:, 2:]*1.12+.12], 1)+g*[.03, .02, .02]; q = o*(1-k)+p*k+g*.28*(k*(1-k))
    az = 37+52*(1-sm(0, 1, u*1.02))**1.3; pos, al, le = orb(az, 7.9+3.6*(1-sm(0, .95, u)), 1.22+1.0*(1-sm(0, .95, u))), (0, .05, .98), 32
    hh, ww = 1280, 720; R_, o_, fy = cam(pos, al, le, hh); v = (q-o_)@R_.T; z = v[:, 2]; x = (v[:, 0]/z*fy+ww/2); y = (-v[:, 1]/z*fy+hh/2); vis = ((n*(o_-q)).sum(1) > -.05)|(k[:, 0] < .85)
    i = np.where(vis & (x > 1) & (x < ww-2) & (y > 1) & (y < hh-2))[0]; i = i[np.argsort(-z[i])]; X, Y = x[i].astype(int), y[i].astype(int); im = np.zeros((hh, ww, 3), 'f4'); im[:] = (13, 14, 17)
    cc = np.clip(c[i]**.75*255*1.35+34, 0, 255); az_ = np.array(AZUL, 'f4'); w = (1-k[i])**.7*.75; cc = cc*(1-w)+az_*w; dep = np.clip(1.35-(z[i]-6.2)*.12, .35, 1.2)[:, None]; cc = cc*dep
    for dx, dy in ((1, 0), (0, 1), (0, 0)): im[Y+dy, X+dx] = cc if (dx, dy) == (0, 0) else cc*.75
    # chão em grade
    gr = np.zeros((hh, ww), 'f4')
    for t in np.arange(-6, 6.1, 1):
        for a, b in (((t, -6, 0), (t, 6, 0)), ((-6, t, 0), (6, t, 0))):
            l = np.linspace(a, b, 60); vv = (l-o_)@R_.T; ok = vv[:, 2] > .3; pts = np.stack([vv[ok, 0]/vv[ok, 2]*fy+ww/2, -vv[ok, 1]/vv[ok, 2]*fy+hh/2], 1)
            if len(pts) > 1: cv2.polylines(gr, [np.round(pts*8).astype('i4')], False, .16, 1, cv2.LINE_AA, 3)
    li = (im.sum(2) < 50)[..., None]; im = im+li*gr[..., None]*np.array([150, 170, 200], 'f4'); b = cv2.GaussianBlur(im, (0, 0), 6); return np.clip(amplia(np.clip(im+b*.25, 0, 255).astype('u1'), .2), 0, 255), int(k.mean()*z.size)
# ---------------- etapas técnicas ----------------
def desloc(f): f3 = 194; return 4*f/24 if f < f3 else 4*f3/24+4*(f-f3)/24+(min(f-f3, 40)/24)**2*7.5+max(0, f-f3-40)/24*25
def coluna(k, f):
    R_, o_, fy = cam(*cam_p(f), H); v = R_@(np.array([4.95+desloc(k*60)-desloc(f), 3.55, 1.2])-o_); return W/2+v[0]/v[2]*fy if v[2] > .2 else (9e9 if v[0] > 0 else -9e9)
@lru_cache(1)
def contorno():
    a = [cv2.imread(f'{R}/id/{i:04d}.png', 0) for i in (0, 70)]; m = (cv2.resize(cv2.max(*a), (W, H), interpolation=cv2.INTER_CUBIC) > 127).astype('u1')*255; m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((31, 31), 'u1')); return cv2.GaussianBlur((cv2.dilate(m, np.ones((7, 7), 'u1'))-m).astype('f4')/255, (0, 0), .8)[..., None]
def modo(m, f):
    if m == 'luz': return tom('luz', f)
    im = amplia(lido(f'{R}/{m}/{f:04d}.png'), .25)
    if m == 'cinza':
        x = coluna(1, f); o = contorno()*out(4, 12, f)*np.clip((xx-x-.32*W if x > -W else xx*0+1), 0, 1)[..., None]; im = im*(1-o)+np.array([245, 135, 40], 'f4')*o
        t = [f'({f+1}) Porsche 911 GTS | corpo', f'Triângulos  {int(np.load(S+"/pontos.npz")["tris"]):,}'.replace(',', '.')]
        im = texto(im, [([(x, (225,)*3)], 'Inter-Medium', 27) for x in t], 86, 1640, out(6, 14, f), sombra=True, esp=1.25)
        for a, cr, nm in (((1, 0, 0), (232, 80, 90), 'X'), ((0, 1, 0), (125, 200, 60), 'Y'), ((0, 0, 1), (80, 150, 240), 'Z')):
            R_ = cam(*cam_p(f), H)[0]@np.array(a); x0, y0 = 950, 1700; x1, y1 = int(x0+R_[0]*62), int(y0-R_[1]*62); q = im.astype('u1').copy(); cv2.line(q, (x0, y0), (x1, y1), cr, 4, cv2.LINE_AA); cv2.circle(q, (x1, y1), 15, cr, -1, cv2.LINE_AA); cv2.putText(q, nm, (x1-7, y1+7), 0, .55, (20, 20, 20), 2, cv2.LINE_AA); im = im*.0+q
    if m == 'malha': b = cv2.GaussianBlur(np.clip(im-60, 0, 255), (0, 0), 9); im = np.clip(im*1.12+b*.45, 0, 255)
    return im
MODOS = ['cinza', 'malha', 'pecas', 'luz']; TX = [(4, 'O carro em 3D', 'No Blender, ele ganha volume.'), (5, 'A malha', 'Cada linha dá forma à lataria.'), (6, 'As peças', 'Cada cor é uma parte do carro.'), (7, 'Luz e movimento', 'Um quadro de cada vez.')]
def tecnica(f):
    k = 0; im = None
    for i in (1, 2, 3):
        if f >= i*60+12: k = i
    im = None
    for i in (1, 2, 3):
        if abs(f-i*60) <= 11 and k in (i-1, i):
            x = coluna(i, f)
            if x < -60: im = modo(MODOS[i-1], f)
            elif x > W+60: im = modo(MODOS[i], f)
            else: m = np.clip(x-xx+.5, 0, 1)[..., None]; im = modo(MODOS[i-1], f)*(1-m)+modo(MODOS[i], f)*m
    if im is None: im = modo(MODOS[min(3, max(k, f//60 if f % 60 > 11 else k))], f)
    i = min(3, (f+2)//60); g = f-i*60 if i == 0 else f-i*60+2; return titulo(im, *TX[i], g, 60 if i < 3 else 66)
@lru_cache(1)
def logo(): return cv2.imread(os.environ['LOGO'], cv2.IMREAD_UNCHANGED) if os.environ.get('LOGO') else None
def quadro(n):
    if n < B: f = n-A; im = grande(tom('T1', f), 'Esse carro', 'não foi filmado.', f, 60)
    elif n < C: f = n-B; im = grande(tom('T2', f), 'Veja como', 'foi feito.', f, 40)
    elif n < D: f = n-C; im = titulo(traco(f/52), 1, 'O traço', 'O contorno sai de uma imagem só.', f, 74, True)
    elif n < E_:
        f = n-D; mv = sm(18, 32, f); a = traco(1.4); q = np.clip(poe(cor('frente.png', 0))*1.25, 0, 255); b = q
        if f < 20:                                                                    # linha branca passa e o traço ganha cor
            x = -40+(W+80)*sm(0, 17, f); m = np.clip((x-xx)/3, 0, 1)[..., None]; fade = np.clip(1-np.abs((yy-1000)/440)**6, 0, 1)[..., None]; im = a*(1-m)+(b*fade+MESA*(1-fade))*m
            im = im+255*np.exp(-((xx-x)/5)**2)[..., None]+90*np.exp(-((xx-x)/46)**2)[..., None]; im = np.clip(im, 0, 255)
        if f >= 18:
            e0 = 1672*ESC; w = e0+(900-e0)*mv; cx0 = W/2-(CX-836)*ESC; cy0 = 1000-(540-470.5)*ESC; c = MESA*1.; c = cartao(c, 'frente.png', cx0+(W/2-cx0)*mv, cy0+(760-cy0)*mv, w, 1, 'Frente' if mv > .9 else ' '); z = out(28, 42, f); c = cartao(c, 'foto.png', W/2, 1330+90*(1-z), 900, z, 'Traseira'); im = c if f >= 20 else im*(1-(f-17)/3)+c*(f-17)/3
        im = titulo(im, 2, 'Duas vistas', 'Frente e traseira. O resto é conta.', f-22, 52)
    elif n < F:
        f = n-E_; im, q = pontos(f); im = titulo(im, 3, 'Os pontos', 'A IA calcula o volume do carro.', f, 74)
    elif n < J: im = tecnica(n-F)
    elif n < K: f = n-J; im = grande(tom('T3', f), 'Sem câmera.', '', f, 50)
    elif n < L: f = n-K; im = grande(tom('T4', f), 'Sem pista.', '', f, 38)
    elif n < M: f = n-L; im = grande(tom('T5', f), 'Sem filmagem.', '', f, 50)
    elif n < N: f = n-M; im = tom('T6', f); im = texto(im, [([('Só criação.', AZUL)], 'Inter-Bold', 112)], 0, 1290, out(2, 12, f), True)
    else:
        f = n-N; b = cv2.GaussianBlur(tom('T6', 72+min(3, f//8)), (0, 0), 30)*(.42-.2*sm(0, 20, f)); im = b; l = logo()
        if l is not None:
            a = out(4, 18, f); e = 620/l.shape[1]*(.96+.04*out(4, 40, f)); w, h = int(l.shape[1]*e), int(l.shape[0]*e); q = cv2.resize(l, (w, h), interpolation=cv2.INTER_AREA).astype('f4'); x0, y0 = (W-w)//2, 800-h//2; m = q[..., 3:]/255*a; im[y0:y0+h, x0:x0+w] = im[y0:y0+h, x0:x0+w]*(1-m)+q[..., 2::-1]*m
        im = texto(im, [([('Sites que vendem.', (255,)*3)], 'Inter-Bold', 58)], 0, 985, out(12, 26, f), True); im = texto(im, [([('@gudev.ofc', (255, 122, 26))], 'Inter-SemiBold', 46)], 0, 1075, out(18, 32, f), True)
    if n >= FIM-8: im = im*(1-sm(FIM-8, FIM-1, n))
    r = np.random.default_rng(n); g = r.standard_normal((H//2, W//2)).astype('f4'); g = cv2.resize(g, (W, H))*(2.6 if not C <= n < D else 1.2); return np.clip(im+g[..., None], 0, 255).astype('u1')
if __name__ == '__main__':
    cv2.setNumThreads(1)
    if sys.argv[2] == 'quadro':
        for n in map(int, sys.argv[3:]): os.makedirs(S+'/q', exist_ok=True); cv2.imwrite(f'{S}/q/{n:04d}.jpg', quadro(n)[..., ::-1])
    else:
        ini, fim = (int(sys.argv[3]), int(sys.argv[4])) if len(sys.argv) > 4 else (0, FIM)
        p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-', '-c:v', 'libx264', '-crf', '15', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-vf', 'scale=out_color_matrix=bt709', sys.argv[2]], stdin=subprocess.PIPE)
        with Pool(int(os.environ.get('NP', 4))) as P_:
            for q in P_.imap(quadro, range(ini, fim), chunksize=6): p.stdin.write(q.tobytes())
        p.stdin.close(); p.wait()
