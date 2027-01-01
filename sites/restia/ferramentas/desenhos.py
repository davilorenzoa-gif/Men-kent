#!/usr/bin/env python3
"""RÉSTIA · desenha os 4 vitrais como PEÇAS de verdade (cm). Cada camada nova recorta a de baixo, então
não existe sobreposição: o mesmo arquivo serve pro site, pra bancada e pro orçamento (nº de peças).
Saída: dados/desenhos.json -> {nome:{p:[[papel,[x,y,...]],...], j:[x,y,...] (pontos de solda)}}"""
import json, math, pathlib, random
from shapely.geometry import Polygon, LineString, Point, box, MultiPolygon
from shapely.ops import unary_union, polygonize
from shapely.affinity import rotate, translate, scale
W, H = 170, 230
AQUI = pathlib.Path(__file__).parent.parent
def polys(g):
    if g.is_empty: return []
    return [p for p in (g.geoms if hasattr(g, 'geoms') else [g]) if p.geom_type == 'Polygon' and p.area > .05]
class Vitral:
    def __init__(s): s.p = []
    def base(s, poly, linhas, papel):
        u = unary_union([poly.boundary] + [l.intersection(poly) for l in linhas])
        for q in polygonize(u):
            if poly.buffer(.01).contains(q): s.p.append([papel(q) if callable(papel) else papel, q])
    def por(s, formas):
        """formas: [(papel, poly)] sem sobreposição entre si"""
        u = unary_union([f for _, f in formas]).buffer(.02)
        s.p = [[r, q] for r, a in s.p for q in polys(a.difference(u))] + [[r, q] for r, f in formas for q in polys(f)]
    def limpa(s, minimo=9):
        # lasca pequena demais pra cortar vira parte do vizinho de maior contato (como um vitralista faria)
        for _ in range(400):
            s.p.sort(key=lambda a: a[1].area)
            if s.p[0][1].area >= minimo: break
            r, q = s.p.pop(0); best = max(range(len(s.p)), key=lambda i: s.p[i][1].buffer(.06).intersection(q).area)
            m = s.p[best][1].union(q.buffer(.06)).buffer(.05).buffer(-.05)
            s.p[best][1] = max(polys(m), key=lambda a: a.area)
    def json(s, tol=.18):
        out = []
        for r, q in s.p:
            q = q.buffer(0)
            if q.interiors:  # peça com furo não se corta: divide no meio
                c = q.centroid; x0, y0, x1, y1 = q.bounds
                ps = polys(q.intersection(box(x0, y0, c.x, y1))) + polys(q.intersection(box(c.x, y0, x1, y1)))
            else: ps = [q]
            for a in ps:
                a = a.simplify(tol); out.append([r, [round(v, 1) for xy in list(a.exterior.coords)[:-1] for v in xy]])
        # solda: pontos onde 3+ peças se encontram
        pts = {}
        g = [Polygon(list(zip(p[1][::2], p[1][1::2]))) for p in out]; bf = [a.buffer(.55) for a in g]
        cand = [(x, y) for _, c in out for x, y in zip(c[::2], c[1::2])]
        js = []
        for x, y in cand:
            if any(abs(x - a) < 2.6 and abs(y - b) < 2.6 for a, b in js): continue
            P = Point(x, y); n = sum(b.contains(P) for b in bf); borda = x < .6 or y < .6 or x > W - .6 or y > H - .6
            if n >= (2 if borda else 3): js.append((x, y))
        # ordem de montagem: do canto de baixo à esquerda, como na bancada
        out.sort(key=lambda p: (sum(p[1][::2]) / len(p[1][::2])) * .8 + (sum(p[1][1::2]) / len(p[1][1::2])) * 1.0)
        return dict(p=out, j=[round(v, 1) for j in js for v in j])
def curva(pts, n=14):
    """Catmull-Rom"""
    P = [pts[0]] + list(pts) + [pts[-1]]; o = []
    for i in range(1, len(P) - 2):
        a, b, c, d = P[i-1:i+3]
        for k in range(n):
            t = k / n
            o.append(tuple(.5 * (2*b[m] + (c[m]-a[m])*t + (2*a[m]-5*b[m]+4*c[m]-d[m])*t*t + (3*b[m]-a[m]-3*c[m]+d[m])*t**3) for m in (0, 1)))
    return LineString(o + [pts[-1]])
def moldura(v, e=8, papeis=(5,), nx=4, ny=6, canto=3):
    f = []
    for i in range(nx):
        a, b = e + (W-2*e)*i/nx, e + (W-2*e)*(i+1)/nx
        f += [(papeis[i % len(papeis)], box(a, 0, b, e)), (papeis[i % len(papeis)], box(a, H-e, b, H))]
    for i in range(ny):
        a, b = e + (H-2*e)*i/ny, e + (H-2*e)*(i+1)/ny
        f += [(papeis[i % len(papeis)], box(0, a, e, b)), (papeis[i % len(papeis)], box(W-e, a, W, b))]
    for x in (0, W-e):
        for y in (0, H-e): f.append((canto, box(x, y, x+e, y+e)))
    v.por(f)
def folha(x, y, ang, c, l):
    a = curva([(0, 0), (c*.25, l*.42), (c*.6, l*.46), (c, 0)]); b = curva([(c, 0), (c*.6, -l*.46), (c*.25, -l*.42), (0, 0)])
    return translate(rotate(Polygon(list(a.coords) + list(b.coords)).buffer(0), ang, origin=(0, 0)), x, y)
def flor(cx, cy, r, giro):
    """flor de ipê: 5 pétalas largas de borda ondulada + miolo"""
    miolo = Point(cx, cy).buffer(r*.2, 8); pet = []
    for i in range(5):
        t0 = giro + i*72
        pts = []
        for k in range(25):
            u = k/24; a = math.radians(t0 - 36 + 72*u)
            rr = r * (.66 + .34*math.sin(math.pi*u)**.55) * (1 + .035*math.sin(u*math.pi*5))
            pts.append((cx + rr*math.cos(a), cy + rr*math.sin(a)))
        pet.append(Polygon([(cx, cy)] + pts).buffer(0).difference(miolo.buffer(.02)))
    return pet, miolo

def ipe():
    v = Vitral(); q = box(0, 0, W, H)
    # céu: ondas de vento + emendas
    L = [curva([(-5, y), (45, y + 9*math.sin(y*.05+1)), (95, y + 5*math.cos(y*.04)), (140, y+12*math.sin(y*.03+2)), (176, y+4)]) for y in (30, 58, 88, 120, 150, 180, 205)]
    S = [LineString([(x, y), (x + dx, y2)]) for x, y, dx, y2 in ((52, -5, -4, 66), (118, -5, 6, 74), (34, 60, 6, 128), (88, 52, -6, 126), (140, 62, -8, 128), (60, 118, 8, 188), (122, 116, 6, 190), (30, 146, -4, 235), (92, 176, 4, 235), (142, 174, -4, 235))]
    def papel(p): return 1 if p.centroid.y < 62 else (0 if (int(p.centroid.x/31) + int(p.centroid.y/29)) % 3 else 1)
    v.base(q, L + S, papel)
    moldura(v)
    # galho
    g1 = curva([(22, 2), (34, 44), (48, 84), (76, 120), (104, 150), (122, 192), (128, 232)])
    def grosso(l, a, b):
        c = list(l.coords); n = len(c); e, d = [], []
        for i, (x, y) in enumerate(c):
            x0, y0 = c[max(0, i-1)]; x1, y1 = c[min(n-1, i+1)]; m = math.hypot(x1-x0, y1-y0); w = (a + (b-a)*i/(n-1))/2
            e.append((x - (y1-y0)/m*w, y + (x1-x0)/m*w)); d.append((x + (y1-y0)/m*w, y - (x1-x0)/m*w))
        return Polygon(e + d[::-1]).buffer(0)
    dentro = box(8, 8, W-8, H-8)
    tronco = grosso(g1, 10, 4).intersection(dentro); r1 = grosso(curva([(46, 82), (82, 80), (118, 66), (146, 40)]), 5.5, 3); r2 = grosso(curva([(78, 124), (56, 150), (44, 186)]), 5, 3); r3 = grosso(curva([(100, 146), (128, 142), (152, 124)]), 4.5, 3)
    ramos = unary_union([r1, r2, r3]).difference(tronco.buffer(.02))
    cortes = [LineString([(0, y), (W, y+18)]) for y in (26, 66, 108, 150, 190)]
    tr = [(6, p) for p in polygonize(unary_union([tronco.boundary] + [c.intersection(tronco) for c in cortes])) if tronco.buffer(.01).contains(p)]
    v.por(tr + [(6, p) for p in polys(ramos)])
    fl = [folha(*a) for a in ((60, 92, -62, 30, 15), (112, 68, 62, 27, 14), (30, 36, 118, 25, 13), (88, 79, 48, 24, 13), (50, 172, 18, 26, 13), (116, 178, 28, 30, 15), (118, 184, 152, 27, 14), (140, 134, -70, 25, 13), (38, 58, 158, 24, 13), (70, 110, 148, 26, 14), (126, 56, -118, 26, 13))]
    for f in fl: v.por([(4, f.intersection(dentro))])
    for cx, cy, r, g in ((136, 38, 25, 12), (42, 190, 27, 40), (100, 148, 30, 5), (146, 116, 17, 60), (62, 122, 15, 25), (84, 74, 16, 50), (134, 206, 14, 10)):
        pet, mi = flor(cx, cy, r, g)
        v.por([(2 if i % 5 in (0, 2, 3) else 7, p.intersection(dentro)) for i, p in enumerate(pet)] + [(3, mi)])
    v.limpa(); return v

def sol():
    v = Vitral(); cx, cy = W/2, 62; q = box(0, 0, W, H); R = [26, 44, 78, 118, 160]
    L = [Point(cx, cy).buffer(r, 40).exterior for r in R]
    raios = [LineString([(cx + 24*math.cos(a), cy + 24*math.sin(a)), (cx + 260*math.cos(a), cy + 260*math.sin(a))]) for a in [math.radians(k) for k in range(0, 181, 15)]]
    mar = [curva([(-5, y), (40, y+5), (85, y-4), (130, y+5), (176, y)]) for y in (20, 34, 48)]
    cima, baixo = box(0, cy, W, H), box(0, 0, W, cy)
    def pc(p):
        c = p.representative_point(); d = math.hypot(c.x-cx, c.y-cy); a = int(math.degrees(math.atan2(c.y-cy, c.x-cx))//15); k = sum(d > r for r in R)
        if k == 0: return 3
        return [(2, 7), (7, 2), (0, 7), (1, 0), (1, 5)][min(k-1, 4)][(a + k) % 2]
    v.base(cima, L + raios, pc)
    b = Vitral(); ver = [LineString([(x, -1), (x + (x-cx)*-.35, cy)]) for x in (-30, 12, 50, 85, 120, 158, 200)]
    def pb(p): c = p.centroid; return 2 if abs(c.x-cx) < 16 and int(c.y/15) % 2 else [5, 4, 5, 1][(int(c.y/14) + int(c.x/36)) % 4]
    b.base(baixo, mar + ver, pb); v.p += b.p
    moldura(v, 7, (5,), 3, 5, 2); v.limpa(); return v

def losango():
    v = Vitral(); q = box(0, 0, W, H); a, b = 25.67, 35.67; L = []
    e = 8
    for k in range(-14, 16):
        L += [LineString([(e + k*a, e), (e + k*a + a*10, e + b*10)]), LineString([(e + k*a, e), (e + k*a - a*10, e + b*10)])]
    def pp(p):
        c = p.representative_point()
        if p.area < 300: return 1
        c = p.centroid; i, j = round(abs(c.x-W/2)/(a/2)), round(abs(c.y-H/2)/(b/2)); k = i + j
        return 3 if k == 1 else (2 if k == 3 else (7 if k == 5 and i and j else (1 if k == 7 else 0)))
    v.base(q, L, pp); moldura(v, 8, (5, 4), 5, 7, 3); v.limpa(14); return v

def concreto():
    v = Vitral(); n, m = 3, 4; gx, gy = W/n, H/m; f = []; random.seed(21)
    giro = [[0, 2, 1], [3, 1, 2], [1, 0, 3], [2, 3, 0]]; cor = [[(2, 0, 5), (1, 0, 3), (0, 5, 2)], [(0, 3, 1), (2, 5, 0), (0, 1, 7)], [(5, 0, 2), (0, 2, 3), (1, 0, 5)], [(0, 1, 4), (7, 0, 5), (3, 0, 1)]]
    for j in range(m):
        for i in range(n):
            c = box(0, 0, 1, 1); g = Point(0, 0).buffer(.985, 24).intersection(c); k = Point(0, 0).buffer(.5, 20).intersection(c)
            fundo = c.difference(g); d = LineString([(.70, .70), (1, 1)])
            t = [(cor[j][i][0], g.difference(k)), (cor[j][i][1], fundo), (cor[j][i][2], k)]
            for r, s in t:
                s = rotate(s, 90*giro[j][i], origin=(.5, .5)); f.append((r, translate(scale(s, gx, gy, origin=(0, 0)), i*gx, j*gy)))
    v.p = [[r, p] for r, s in f for p in polys(s)]; v.limpa(12); return v

D = {k: f().json() for k, f in dict(ipe=ipe, sol=sol, losango=losango, concreto=concreto).items()}
s = json.dumps(D, separators=(',', ':')); (AQUI/'dados/desenhos.json').write_text(s); (AQUI/'dados/desenhos.js').write_text('window.DESENHOS='+s+';\n')
for k, d in D.items(): print(k, len(d['p']), 'peças', len(d['j'])//2, 'soldas')
print(len(s)//1024, 'KB')
if __name__ == '__main__':
    from PIL import Image, ImageDraw
    pal = ['#dfeaf0', '#8fc3dd', '#f5b50a', '#c8321e', '#2f8a4b', '#1d4fa8', '#7a4a2a', '#ffd84d']; S = 3
    im = Image.new('RGB', (W*S*4 + 60, H*S), 'white'); d = ImageDraw.Draw(im)
    for n, D1 in enumerate(D.values()):
        ox = n*(W*S + 20)
        for r, c in D1['p']: d.polygon([(ox + x*S, (H-y)*S) for x, y in zip(c[::2], c[1::2])], fill=pal[r], outline='#111', width=4)
        for x, y in zip(D1['j'][::2], D1['j'][1::2]): d.ellipse((ox+x*S-4, (H-y)*S-4, ox+x*S+4, (H-y)*S+4), fill='#888')
    im.save('/tmp/claude-0/s/116911810216/scratchpad/des.png')
