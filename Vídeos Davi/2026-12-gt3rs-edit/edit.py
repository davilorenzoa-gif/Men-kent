#!/usr/bin/env python3
"""Edit GT3 RS: mesmos cortes da referencia (quadros a 30 fps), com clipes liberados pra edit.
Uso (na pasta de trabalho com fr/, mt/ e matte.py):
  python3 edit.py quadros            # lista os quadros de origem que precisam de recorte
  python3 edit.py frames a b passo   # gera out/NNNNN.png"""
import sys, os, math, functools
import numpy as np, cv2
cv2.setNumThreads(1)
W, H, FPS = 1080, 1920, 29.97
FIM = 402
# nome: ini, fim, origem (s) ini->fim, escala ini->fim, centro (fracao da origem que fica no meio), extras
# whip = deslocamento de entrada (px); wout = de saida; rot = graus ini->fim; flip; c0/c1 = carro entra / fundo entra; lado
P = [
 dict(n='asa',   a=0,  b=19, s=(46.6,44.6), z=(1.10,1.10), c=(.50,.45), whip=(-500,0), wout=(420,0)),
 dict(n='lat',   a=19, b=35, s=(31.45,35.3), z=(1.12,1.06), c=(.52,.50), whip=(420,0), wout=(300,0)),
 dict(n='roda',  a=35, b=51, s=(18.4,22.4), z=(1.05,1.05), c=(.50,.50), whip=(-300,0), wout=(-300,0)),
 dict(n='placa', a=51, b=67, s=(57.75,60.4), z=(1.04,1.10), c=(.50,.50), whip=(300,0)),
 dict(n='aberto',a=67, b=84, s=(14.0,17.9), z=(1.18,1.06), c=(.50,.49), c0=62, c1=67, lado='centro'),
 dict(n='frente',a=84, b=99, s=(61.95,64.6), z=(1.10,1.10), c=(.50,.50), c0=82, c1=84, lado='centro', zout=1.9),
 dict(n='nariz', a=99, b=115,s=(42.3,44.25), z=(1.05,1.12), c=(.55,.50), zin=.72, zout=2.2),
 dict(n='escudo',a=115,b=146,s=(56.6,57.4), z=(1.75,2.15), c=(.424,.523), zin=.70, escudo=1),
 dict(n='farol', a=146,b=195,s=(27.3,30.3), z=(1.16,1.04), c=(.54,.47), c0=129, c1=146, lado='esq', luz='farol', d0=163),
 dict(n='tras',  a=195,b=243,s=(36.0,38.3), z=(1.18,1.05), c=(.44,.45), c0=179, c1=195, lado='dir', luz='lanterna', d0=211),
 dict(n='flanco',a=243,b=276,s=(49.0,52.6), z=(1.18,1.05), c=(.53,.50), c0=227, c1=243, lado='esq'),
 dict(n='cara',  a=276,b=295,s=(40.15,41.9), z=(1.16,1.06), c=(.50,.50), c0=259, c1=276, lado='dir', flip=1),
 dict(n='sol',   a=295,b=312,s=(23.2,26.8), z=(1.55,1.45), c=(.47,.49), rot=(17,-17), giro=1),
 dict(n='olho',  a=312,b=328,s=(28.9,31.1), z=(1.40,1.30), c=(.57,.42), whip=(-260,0), wout=(0,260)),
 dict(n='volante',a=328,b=345,s=(53.25,57.3), z=(1.03,1.10), c=(.50,.50), whip=(0,-300), wout=(200,0)),
 dict(n='lant',  a=345,b=360,s=(39.8,37.6), z=(1.35,1.28), c=(.46,.44), whip=(-260,0), zout=.75),
 dict(n='final', a=360,b=402,s=(64.2,66.1), z=(1.20,1.08), c=(.50,.49), zin=.75, fim=1),
]
for i, p in enumerate(P): p['i'] = i; p['t0'] = p.get('c0', p['a'])
def cl(x, a=0., b=1.): return min(b, max(a, x))
def sm(x): x = cl(x); return x*x*(3-2*x)
def eo(x, k=4.): return 1-math.exp(-k*max(0, x)) if x > 0 else 0.

def rampa(u, n):
    """curva de velocidade: entra rapido, segura lento, sai rapido (integral normalizada)"""
    d = 2.2/n; A = 5.5
    F = lambda x: x + A*d*(1-math.exp(-x/d)) + A*d*(math.exp(-(1-x)/d)-math.exp(-1/d))
    return cl(F(cl(u))/F(1.))
def origem(p, t):
    n = p['b']-p['t0']; u = (t-p['t0'])/n
    q = (.45*cl(u)+.55*rampa(u, n)) if 'c1' in p else rampa(u, n)
    return p['s'][0]+(p['s'][1]-p['s'][0])*q
def idx(p, t): return int(round(origem(p, t)*FPS))

@functools.lru_cache(24)
def quadro(i): return cv2.imread(f'fr/{i:05d}.jpg')
@functools.lru_cache(24)
def mascara(i, nome):
    m = cv2.imread(f'mt/{i:05d}.png', 0).astype(np.float32)/255
    m = np.clip((m-.25)/.5, 0, 1)
    b = (m > .45).astype(np.uint8)
    b = cv2.morphologyEx(b, cv2.MORPH_OPEN, np.ones((9, 9), np.uint8))
    if nome in ('farol', 'tras', 'flanco', 'cara'):   # carro cortado na borda: fecha os buracos
        e = 80; g = cv2.copyMakeBorder(b, e, e, e, e, cv2.BORDER_CONSTANT, value=0)
        ys = np.where(b[:, 2] if nome != 'tras' else b[:, -3])[0]
        if len(ys):
            if nome == 'tras': g[e+ys[0]:e+ys[-1], -e:-e+30] = 1
            else: g[e+ys[0]:e+ys[-1], e-30:e] = 1
        g = cv2.morphologyEx(g, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (61, 61)))
        b2 = g[e:-e, e:-e]
        lim = (b, b2)
        b = b2
    n, lab, st, _ = cv2.connectedComponentsWithStats(b)
    if n > 1: b = (lab == 1+np.argmax(st[1:, 4])).astype(np.uint8)
    cs, _ = cv2.findContours(b, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    if nome in ('farol', 'tras', 'flanco', 'cara'): cv2.drawContours(b, cs, -1, 1, -1)
    dentro = cv2.erode(b, np.ones((9, 9), np.uint8)).astype(np.float32)
    fora = cv2.dilate(b, np.ones((5, 5), np.uint8)).astype(np.float32)
    m = cv2.resize(np.maximum(m*fora, dentro), (W, H), interpolation=cv2.INTER_CUBIC)
    m = np.clip((cv2.GaussianBlur(m, (0, 0), 1.6)-.35)/.6, 0, 1)
    return m
@functools.lru_cache(24)
def placa(i, nome):
    """fundo do plano sem o carro (preenchido por difusao), so pra passar borrado por tras"""
    f = cv2.resize(quadro(i), (W//8, H//8), interpolation=cv2.INTER_AREA).astype(np.float32)
    m = cv2.dilate(cv2.resize(mascara(i, nome), (W//8, H//8)), np.ones((9, 9), np.uint8))
    w = np.clip(1-m, 0, 1)[..., None]; r = f*w; out = r.copy(); ac = w.copy()
    for s in (3, 8, 20, 50):
        rr = cv2.GaussianBlur(r, (0, 0), s); ww = cv2.GaussianBlur(w[..., 0], (0, 0), s)[..., None]
        out += (1-ac)*rr/np.maximum(ww, 1e-3)*np.clip(ww*4, 0, 1); ac += (1-ac)*np.clip(ww*4, 0, 1)
    return cv2.resize(out/np.maximum(ac, .05), (W, H), interpolation=cv2.INTER_CUBIC).clip(0, 255)

def matriz(p, t, solo_carro=False):
    n = p['b']-p['t0']; u = cl((t-p['t0'])/n)
    z = p['z'][0]+(p['z'][1]-p['z'][0])*sm(u)
    f, r = t-p['a'], p['b']-t
    dx = dy = ang = 0.
    if 'whip' in p: k = math.exp(-max(f, 0)/1.7); dx += p['whip'][0]*k; dy += p['whip'][1]*k; z *= 1+.10*k
    if 'wout' in p: k = math.exp(-max(r, 0)/1.5); dx += p['wout'][0]*k; dy += p['wout'][1]*k; z *= 1+.10*k
    if 'zin' in p: z *= 1+(1/p['zin']-1)*math.exp(-max(f, 0)/1.6)
    if 'zout' in p:
        k = math.exp(-max(r, 0)/1.6)
        z *= (1+(p['zout']-1)*k) if p['zout'] > 1 else 1+(1/p['zout']-1)*k*.5
    if 'giro' in p:
        q = rampa(cl(f/(p['b']-p['a'])), n); ang = p['rot'][0]+(p['rot'][1]-p['rot'][0])*q
        z *= 1+.12*abs(ang)/17
    if 'c1' in p and p['lado'] != 'centro':     # assenta quando o fundo entra
        z *= 1+.13*(1-eo((t-p['c1'])/8, 4)) if t > p['c1'] else 1.13
    if 'd0' in p and t > p['d0']:               # recua no escurecer
        z *= 1-.035*eo((t-p['d0'])/6, 4)
    cx, cy = p['c'][0]*W, p['c'][1]*H
    if p.get('flip'): cx = W-cx
    if solo_carro:
        e = (t-p['c0'])/(p['c1']-p['c0'])
        if p['lado'] == 'centro':
            q = cl((t-p['c0'])/(9 if p['n'] == 'aberto' else 5))
            z *= .10+.90*(q**2.2 if q < .55 else 1-(1-q)**2*.95/ (1-.55)**2*(1-.55**2.2)/.95)
        else:
            k = math.exp(-max(0, (t-p['c0']))/2.6)-.02
            dx += (-1 if p['lado'] == 'esq' else 1)*W*1.05*max(0, k)
    M = cv2.getRotationMatrix2D((cx, cy), ang, z); M[0, 2] += W/2-cx; M[1, 2] += H/2-cy
    # nao deixa borda vazia quando o plano ja esta sozinho
    if not solo_carro and not ang:
        M[0, 2] = cl(M[0, 2], W-W*z, 0) if not ('whip' in p or 'wout' in p) else M[0, 2]
        M[1, 2] = cl(M[1, 2], H-H*z, 0) if not ('whip' in p or 'wout' in p) else M[1, 2]
    M[0, 2] += dx; M[1, 2] += dy
    return M
def warp(im, M, borda=cv2.BORDER_REFLECT_101): return cv2.warpAffine(im, M, (W, H), flags=cv2.INTER_LINEAR, borderMode=borda)
def fonte(p, t):
    f = quadro(idx(p, t)); return f[:, ::-1] if p.get('flip') else f

POS = [(27.1, .575, .383), (29.0, .620, .405), (31.0, .620, .412)]
def luz_farol(p, t):
    s = origem(p, t); x = np.interp(s, [a[0] for a in POS], [a[1] for a in POS])*W; y = np.interp(s, [a[0] for a in POS], [a[2] for a in POS])*H
    f = quadro(idx(p, t)).astype(np.float32); yy, xx = np.mgrid[0:H, 0:W]
    roi = np.exp(-(((xx-x)/105)**2+((yy-y)/135)**2)**2)
    m = np.clip((f.min(2)-150)/70, 0, 1)*roi
    return cv2.merge([m*255]*3)
def luz_lanterna(p, t):
    f = quadro(idx(p, t)).astype(np.float32); b, g, r = cv2.split(f)
    m = np.clip((r-1.7*np.maximum(g, b)-40)/60, 0, 1)
    q = cl((t-p['d0']+1)/7)                       # a luz corre pela lanterna
    xs = np.arange(W)/W; m = m*np.clip((q*1.5-xs)/.12, 0, 1)[None]
    return cv2.merge([m*45, m*30, m*255]).astype(np.float32)
def bloom(E, fs):
    o = np.zeros((H//4, W//4, 3), np.float32); e = cv2.resize(E, (W//4, H//4), interpolation=cv2.INTER_AREA)
    for s, k in fs: o += k*(cv2.GaussianBlur(e, (0, 0), s) if not isinstance(s, tuple) else cv2.GaussianBlur(e, (0, 0), s[0], sigmaY=s[1]))
    return cv2.resize(o, (W, H), interpolation=cv2.INTER_LINEAR)

def plano(p, t):
    """plano sozinho, com efeitos de luz"""
    M = matriz(p, t); im = warp(fonte(p, t), M).astype(np.float32)
    if p.get('escudo'):
        f = t-p['a']; g = max(0, 1-f/12.)
        yy, xx = np.mgrid[0:H:4, 0:W:4]
        d = np.sqrt((xx-W/2)**2+((yy-H/2)*.9)**2)
        v = cv2.resize(np.clip(1.15-d/900, .30, 1).astype(np.float32), (W, H)); im *= v[..., None]
        s = quadro(idx(p, t)).astype(np.float32); m = np.zeros((H, W), np.float32)
        x, y = p['c'][0]*W, p['c'][1]*H
        cv2.ellipse(m, (int(x), int(y)), (52, 72), 8, 0, 360, 1, -1)
        m = m*np.clip((s.max(2)-70)/60, 0, 1)
        q = f/12.; yy2 = (np.arange(W)[None]-x+ (np.arange(H)[:, None]-y)*.5)/70
        var = np.exp(-((yy2-(q*3-1.2))/.75)**2)
        E = warp(cv2.merge([(m*var*255).astype(np.float32)]*3), M, cv2.BORDER_CONSTANT)
        im += E*g*.9+bloom(E, [(4, .9), (14, 1.1), (45, 1.1)])*g
    if 'd0' in p and t > p['d0']-1:
        f = t-p['d0']; k = sm((f+1)/3.5)
        if p['luz'] == 'farol':
            fl = 0 if f < 1 else (1 if f < 3 else (.08 if f < 4 else 1-.15*cl((f-4)/14)))
            E = warp(luz_farol(p, t), M, cv2.BORDER_CONSTANT)
            im *= 1-.62*k; im += fl*(E*.9+bloom(E, [(8, 1.0), (24, 1.7), (60, 2.4), ((90, 2.2), 1.6)]))
        else:
            E = warp(luz_lanterna(p, t), M, cv2.BORDER_CONSTANT)
            im *= 1-.66*k; im += k*(E*.75+bloom(E, [(4, .8), (16, 1.1), (50, 1.7), ((80, 2), .9)]))
    return im

def compor(t):
    vivos = [p for p in P if p['t0'] <= t < p['b']]
    cur = [p for p in P if p['a'] <= t < p['b']][-1]
    nxt = [p for p in vivos if p.get('c0') is not None and t < p['c1'] and p is not cur]
    if nxt or ('c1' in cur and t < cur['c1']+7):
        p = nxt[-1] if nxt else cur; ant = P[p['i']-1]
        i = idx(p, t); car = p['c1'] > t
        M = matriz(p, t, solo_carro=(t < p['c1']+ (6 if p['lado'] == 'centro' else 60)) and (p['lado'] == 'centro' or t < p['c1']))
        f = fonte(p, t); m = mascara(i, p['n']); m = m[:, ::-1] if p.get('flip') else m
        # fundo: plano anterior ampliado e borrado
        if t < p['c1']+6:
            q = sm((t-p['c0'])/ (6 if p['lado'] != 'centro' else 5))
            ta = min(t, ant['b']-.01) if ant['b'] > t else ant['b']-.01
            bg = plano(ant, ta) if p['lado'] != 'centro' else warp(fonte(ant, ta), matriz(ant, ta)).astype(np.float32)
            z = 1+.55*q; Z = cv2.getRotationMatrix2D((W/2, H/2), 0, z)
            bg = cv2.warpAffine(bg, Z, (W, H), borderMode=cv2.BORDER_REFLECT_101)
            if q > .02:
                b4 = cv2.GaussianBlur(cv2.resize(bg, (W//4, H//4), interpolation=cv2.INTER_AREA), (0, 0), .3+8.5*q)
                bb = cv2.resize(b4, (W, H)); k = cl(q*4); bg = bg*(1-k)+bb*k
            bg *= 1-.18*q
        else: bg = None
        inteiro = warp(f, matriz(p, t)).astype(np.float32) if t >= p['c1'] else None
        if t >= p['c1']:
            g = t-p['c1']
            if p['lado'] == 'centro':
                k = sm(g/3.); nb = placa(i, p['n']); nb = nb[:, ::-1] if p.get('flip') else nb
                nb = warp(nb, matriz(p, t)); nb = nb*(1-sm((g-2)/3))+inteiro*sm((g-2)/3)
                nb += 60*math.exp(-g/1.5)
                bg = nb if bg is None else bg*(1-k)+nb*k
            else:                                   # o cenario despenca de cima, borrado
                k = math.exp(-g/1.6); nb = placa(i, p['n']); nb = nb[:, ::-1] if p.get('flip') else nb
                N = matriz(p, t).copy(); off = -H*k; N[1, 2] += off
                nb = warp(nb, N); mm = sm((g-1.5)/4); nb = nb*(1-mm)+inteiro*mm
                if bg is not None:
                    yy = np.arange(H)[:, None, None]; w = np.clip((H+off-yy)/260., 0, 1).astype(np.float32); bg = bg*(1-w)+nb*w
                else: bg = nb
        Mc = M; C = warp(f, Mc).astype(np.float32); a = warp(m, Mc, cv2.BORDER_CONSTANT)[..., None]
        # borda da foto que aparece quando o carro ainda esta entrando: continua com a propria mascara
        if p['lado'] != 'centro' or t < p['c1']:
            sh = cv2.resize(cv2.GaussianBlur(cv2.resize(a[..., 0], (W//8, H//8)), (0, 0), 6), (W, H))[..., None]
            if bg is not None and t < p['c1']+4: bg = bg*(1-.45*sh*(1-cl((t-p['c1'])/4)))
        return bg*(1-a)+C*a
    return plano(cur, t)

def tom(im, f):
    x = np.clip(im, 0, None)/255.
    x = np.where(x > .86, .86+.14*np.tanh((x-.86)/.14*.8), x)          # joelho nas altas
    l = x.mean(2, keepdims=True); x = l+(x-l)*1.10
    x = x+.055*np.sin((np.clip(x, 0, 1)-.5)*2*math.pi)*1.0*(.6)          # S leve
    x[..., 0] *= 1.02
    x = x+.35*(x-cv2.GaussianBlur(x, (0, 0), 1.3))                       # nitidez leve
    if f >= 394: x = x*max(0, 1-(f-394)/6.)
    return (np.clip(x, 0, 1)*255+.5).astype(np.uint8)
def render(f, N=6):
    ac = np.zeros((H, W, 3), np.float32)
    for k in range(N): ac += compor(min(f+.68*k/N, FIM-.01) if not any(f < q['a'] <= f+.68 for q in P) else f+.68*k/N)
    return tom(ac/N, f)

if __name__ == '__main__':
    if sys.argv[1] == 'quadros':
        s = set()
        for p in P:
            if 'c1' in p:
                for j in range(int((p['c1']+8-p['c0'])*12)): s.add(idx(p, p['c0']+j/12))
                for f in range(p['c0'], p['c1']+9):
                    for k in range(6): s.add(idx(p, f+.68*k/6))
        print(' '.join(map(str, sorted(s))))
    else:
        a, b, st = map(int, sys.argv[2:5]); os.makedirs('out', exist_ok=True)
        for f in range(a, b, st): cv2.imwrite(f'out/{f:05d}.png', render(f), [cv2.IMWRITE_PNG_COMPRESSION, 1])
