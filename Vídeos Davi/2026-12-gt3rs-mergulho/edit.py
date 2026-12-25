#!/usr/bin/env python3
"""GT3 RS "mergulho": a linguagem do 1º edit (recorte, farol, lanterna, giro) + 3 mergulhos do zoom infinito.
Na pasta de trabalho com fr/ e mt/:  edit.py quadros | matte.py ;  SAIDA=out edit.py frames A B PASSO (60 qps)"""
import sys, os, math, functools
import numpy as np, cv2
cv2.setNumThreads(1)
W, H, FPS = 1080, 1920, 29.97
FIM = 402
ESC = [(55.,.431,.507),(55.6,.426,.510),(56.4,.4213,.515),(57.4,.4231,.5229)]
# nome: ini, fim, origem (s) ini->fim, escala ini->fim, centro (fracao da origem que fica no meio), extras
# whip = deslocamento de entrada (px); wout = de saida; rot = graus ini->fim; flip; c0/c1 = carro entra / fundo entra; lado
# tempos em quadros de 30 fps (saída a 60); todo corte está na grade do bumbo: 23.7 + 16.35*k
P = [
 dict(n='lateral',a=0,   b=48, s=(31.7,34.3), z=(1.04,1.12), c=(.44,.52), flip=1, suave=1),
 dict(n='roda',  a=48, b=73.5, s=(20.4,22.2), z=(1.05,1.07), c=(.50,.50), wout=(-130,0), suave=1, chega=1),
 dict(n='aberto',a=73.5,b=105.5,s=(14.2,17.6), z=(1.08,1.14), c=(.50,.49), whip=(130,0), zout=1.35, suave=1, mix=4),
 dict(n='nariz', a=105.5,b=121.5,s=(42.5,44.2), z=(1.05,1.12), c=(.55,.50), zin=.86, zout=1.6, suave=1, mix=4),
 dict(n='escudo',a=121.5,b=154.5,s=(56.6,57.4), z=(2.35,2.75), c=(.424,.523), zin=.80, escudo=1, mix=3),
 dict(n='farol', a=154.5,b=203.5,s=(28.3,30.3), trava=8, z=(1.16,1.04), c=(.54,.47), c0=138.5, c1=154.5, lado='esq', luz='farol', d0=171),
 dict(n='tras',  a=203.5,b=252.5,s=(37.3,38.1), z=(1.12,1.05), c=(.44,.45), suave=1, luz='lanterna', d0=220, chega=1),
 dict(n='flanco',a=252.5,b=285,s=(49.0,52.6), z=(1.18,1.05), c=(.53,.50), c0=236.5, c1=252.5, lado='esq'),
 dict(n='cara',  a=285,b=301.5,s=(40.15,41.9), z=(1.16,1.06), c=(.50,.50), c0=269.5, c1=285, lado='dir', flip=1),
 dict(n='sol',   a=301.5,b=318,s=(23.2,26.8), z=(1.55,1.45), c=(.47,.49), rot=(17,-17), giro=1),
 dict(n='asa',   a=318,b=334,s=(47.2,44.7), z=(1.25,1.15), c=(.50,.45), whip=(-260,0), wout=(0,260)),
 dict(n='volante',a=334,b=350.5,s=(55.2,57.2), z=(1.05,1.10), c=(.46,.50), whip=(0,-300)),
 dict(n='final', a=350.5,b=402,s=(63.4,66.1), z=(1.16,1.06), c=(.50,.49), suave=1, chega=1, fim=1),
]
# mergulhos: plano de fora -> duração, portal no original (s, x, y), raios, escala e giro do plano de dentro, jeito
MER = {
 'lateral': dict(D=21, pos=[(31.6,.374,.608),(33.,.400,.610),(34.5,.463,.619)], r=(150,190), a=.38, g=-6, dentro=(.527,.506), modo='igual'),
 'farol':   dict(D=15, pos=[(27.1,.575,.383),(29.0,.620,.405),(31.0,.620,.412)], r=(120,150), a=.30, g=0, dentro=(.44,.45), modo='luz'),
 'volante': dict(D=11, pos=ESC, r=(94,131), a=.205, g=10, dentro=(.50,.50), modo='lente'),
}
for i, p in enumerate(P): p['i'] = i; p['t0'] = p.get('c0', p['a'])
def cl(x, a=0., b=1.): return min(b, max(a, x))
def sm(x): x = cl(x); return x*x*(3-2*x)
def eo(x, k=4.): return 1-math.exp(-k*max(0, x)) if x > 0 else 0.

def rampa(u, n, A=5.5):
    """curva de velocidade: entra rapido, segura lento, sai rapido (integral normalizada)"""
    d = (2.2 if A > 3 else 5.)/n
    F = lambda x: x + A*d*(1-math.exp(-x/d)) + A*d*(math.exp(-(1-x)/d)-math.exp(-1/d))
    return cl(F(cl(u))/F(1.))
def origem(p, t):
    n = p['b']-p['t0']; u = (t-p['t0'])/n
    if 'trava' in p:       # segura o quadro do recorte perfeito ate o cenario assentar
        t1 = p['c1']+p['trava']; x = cl((t-t1)/(p['b']-t1)); return p['s'][0]+(p['s'][1]-p['s'][0])*x*x*(1.6-.6*x)
    q = (.45*cl(u)+.55*rampa(u, n)) if 'c1' in p else rampa(u, n, 1.3 if p.get('suave') else 5.5)
    return p['s'][0]+(p['s'][1]-p['s'][0])*q
def idx(p, t): return int(round(origem(p, t)*FPS))

@functools.lru_cache(24)
def quadro(i): return cv2.imread(f'fr/{i:05d}.jpg')
# contornos desenhados a mao no quadro travado (1080x1920): o modelo perdia o front lip e o retrovisor
MAO = {
 'farol': dict(mais=[[(0,1300),(500,1300),(880,1290),(888,1338),(915,1364),(933,1388),(938,1410),(937,1446),(925,1468),(900,1490),
                      (893,1498),(850,1516),(800,1540),(700,1586),(600,1630),(500,1662),(370,1700),(200,1745),(0,1790)]], menos=[]),
 'tras': dict(mais=[[(203,812),(213,798),(238,785),(262,784),(273,797),(274,828),(264,848),(285,868),(300,900),(230,900),(214,884),(256,852),(222,834)]],
              menos=[[(728,484),(1080,490),(1080,637),(1000,639),(900,623),(800,612),(728,609)], [(656,604),(667,584),(700,553),(700,610),(655,610)],
                     [(334,540),(400,507),(639,486),(635,607),(560,611),(500,618),(430,628),(395,646),(334,740)]]),
}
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
        g = cv2.morphologyEx(g, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (61, 61) if nome != 'tras' else (25, 25)))
        b2 = g[e:-e, e:-e]
        lim = (b, b2)
        b = b2
    n, lab, st, _ = cv2.connectedComponentsWithStats(b)
    if n > 1: b = (lab == 1+np.argmax(st[1:, 4])).astype(np.uint8)
    cs, _ = cv2.findContours(b, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    if nome in ('farol', 'tras', 'flanco', 'cara'): cv2.drawContours(b, cs, -1, 1, -1) if nome != 'tras' else None
    dentro = cv2.erode(b, np.ones((9, 9), np.uint8)).astype(np.float32)
    fora = cv2.dilate(b, np.ones((5, 5), np.uint8)).astype(np.float32)
    m = cv2.resize(np.maximum(m*fora, dentro), (W, H), interpolation=cv2.INTER_CUBIC)
    if nome in MAO:
        for k, v in (('mais', 1.), ('menos', 0.)):
            for pol in MAO[nome][k]: cv2.fillPoly(m, [np.int32(np.array(pol)*16)], v, cv2.LINE_AA, 4)
        if nome == 'farol': cv2.fillPoly(m, [np.int32([(0,1790),(200,1745),(370,1700),(500,1662),(600,1630),(700,1586),(800,1540),(850,1516),(893,1498),(925,1470),(1080,1500),(1080,1920),(0,1920)])], 0.)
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
    if 'whip' in p: k = math.exp(-max(f, 0)/(4. if p.get('suave') else 1.7)); dx += p['whip'][0]*k; dy += p['whip'][1]*k; z *= 1+(.20 if p.get('suave') else .38)*k
    if 'wout' in p: k = math.exp(-max(r, 0)/(4. if p.get('suave') else 1.5)); dx += p['wout'][0]*k; dy += p['wout'][1]*k; z *= 1+(.20 if p.get('suave') else .38)*k
    if 'chega' in p: z *= 1.07-.07*math.exp(-max(f,0)/7.)
    if 'zin' in p: z *= 1+(1/p['zin']-1)*math.exp(-max(f, 0)/(3.5 if p.get('suave') else 1.6))
    if 'zout' in p:
        k = math.exp(-max(r, 0)/(3.5 if p.get('suave') else 1.6))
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
    if 1:
        x = origem(p, t)*FPS; i = int(x+1e-6); w = x-i
        f = quadro(i) if w < .03 else cv2.addWeighted(quadro(i), 1-w, quadro(i+1), w, 0)
    else: f = quadro(idx(p, t))
    return f[:, ::-1] if p.get('flip') else f

POS = [(27.1, .575, .383), (29.0, .620, .405), (31.0, .620, .412)]
def luz_farol(p, t):
    s = origem(p, t); x = np.interp(s, [a[0] for a in POS], [a[1] for a in POS])*W; y = np.interp(s, [a[0] for a in POS], [a[2] for a in POS])*H
    f = quadro(idx(p, t)).astype(np.float32); yy, xx = np.mgrid[0:H, 0:W]
    roi = np.exp(-(((xx-x)/105)**2+((yy-y)/135)**2)**2)
    m = np.clip((f.min(2)-150)/70, 0, 1)*roi
    return cv2.merge([m*255]*3)
def luz_lanterna(p, t):
    f = quadro(idx(p, t)).astype(np.float32); b, g, r = cv2.split(f)
    m = np.clip((r-1.5*np.maximum(g, b)-105)/90, 0, 1)
    q = cl((t-p['d0']+1)/7)                       # a luz corre pela lanterna
    xs = np.arange(W)/W; m = m*np.clip((q*1.5-xs)/.12, 0, 1)[None]
    return cv2.merge([m*38, m*22, m*255]).astype(np.float32)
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
            im *= 1-.62*k; im += fl*(E*1.2+bloom(E, [(8, 1.4), (24, 2.8), (62, 4.6), ((110, 2.6), 2.4)]))
        else:
            E = warp(luz_lanterna(p, t), M, cv2.BORDER_CONSTANT)
            im *= 1-.66*k; im += k*(E*.8+bloom(E, [(2, .7), (9, .9), (40, 3.0), ((90, 1.5), 2.2)]))
    return im

def portal(p, t):
    q=MER[p['n']]; s=origem(p, t); X=[a[0] for a in q['pos']]; x=np.interp(s,X,[a[1] for a in q['pos']])*W; y=np.interp(s,X,[a[2] for a in q['pos']])*H
    if p.get('flip'): x=W-x
    M=matriz(p, t); v=M@np.array([x,y,1.]); return complex(*v), M[0,0]
def reduz(im, a, b):
    """aplica w=a*z+b com redução limpa; fora do quadro vai a continuação borrada"""
    e=abs(a); l=max(0,int(math.floor(math.log2(1/e)+.35))) if e<1 else 0; k=.5**l
    m=cv2.resize(im,None,fx=k,fy=k,interpolation=cv2.INTER_AREA) if l else im
    A=a/k; M=np.float32([[A.real,-A.imag,b.real],[A.imag,A.real,b.imag]])
    o=cv2.warpAffine(m,M,(W,H),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
    c=(np.array([0,W,0,W])+1j*np.array([0,0,H,H])-b)/a
    if c.real.min()>=-1 and c.real.max()<=W+1 and c.imag.min()>=-1 and c.imag.max()<=H+1: return o
    p4=cv2.resize(im,(W//8,H//8),interpolation=cv2.INTER_AREA); P_=200
    g=cv2.copyMakeBorder(p4,P_,P_,P_,P_,cv2.BORDER_REPLICATE); g=cv2.blur(cv2.GaussianBlur(g,(0,0),8),(41,21))
    A=a*8; B=b-A*complex(P_,P_); g=cv2.warpAffine(g,np.float32([[A.real,-A.imag,B.real],[A.imag,A.real,B.imag]]),(W,H),borderMode=cv2.BORDER_REPLICATE)
    d=(XX+1j*YY-b)/a; ed=np.clip(np.minimum(np.minimum(d.real,W-d.real),np.minimum(d.imag,H-d.imag))/60,0,1).astype(np.float32)
    ed=cv2.resize(ed,(W,H))[...,None]; return o*ed+g*(1-ed)
XX,YY=np.meshgrid(np.linspace(0,W-1,W//4),np.linspace(0,H-1,H//4))
def mergulho(cur, t):
    q=MER[cur['n']]; g=cl((t-(cur['b']-q['D']))/q['D'])
    if g<=0: return None
    f=g**2.6; nx=P[cur['i']+1]; c,zo=portal(cur,t); a=q['a']*np.exp(1j*np.deg2rad(q['g']))
    x,y=q['dentro']; vi=matriz(nx,nx['a'])@np.array([x*W,y*H,1.])
    b=c-a*complex(*vi); p=b/(1-a); v=np.exp(-f*np.log(a)); w=p-v*p
    A=reduz(plano(cur,t),v,w); B=reduz(plano(nx,max(t,nx['a'])),v*a,v*b+w)
    d=(XX+1j*YY-w)/v-c; rx,ry=q['r'][0]*zo,q['r'][1]*zo
    if q['modo']=='igual':                       # o mesmo detalhe de perto, emenda macia
        gr=np.exp(cl((f-.10)/.62)**1.5*math.log(1700/(rx/q['a']))); fe=.5; m=np.clip((1-np.hypot(d.real/(rx*gr),d.imag/(ry*gr)))/fe,0,1); m=m*cl((f-.06)/.25)
    elif q['modo']=='lente':
        gr=np.exp(cl((f-.35)/.63)**1.4*math.log(1700/(rx/q['a']))); R=np.hypot(d.real/(rx*gr),d.imag/(ry*gr)); m=np.clip((1-R)/.16+.5,0,1)*cl((f-.08)/.22)
        A=A*(1-cv2.resize((np.exp(-((R-1)/.13)**2)*.45*cl((f-.1)/.2)*cl((.95-f)/.2)).astype(np.float32),(W,H))[...,None])
    else:                                        # entra no clarão do farol: branco toma a tela e o próximo plano sai de dentro
        gr=np.exp(cl((f-.5)/.46)**1.25*math.log(3400/430)); rx,ry=430*q['a'],640*q['a']; m=np.clip((1-np.hypot(d.real/(rx*gr),d.imag/(ry*gr)))/.7,0,1)*cl((f-.18)/.32)
        k=math.exp(-((f-.45)/.26)**2); hal=cv2.resize(np.exp(-(np.hypot(d.real,d.imag)*abs(v)/(420+900*f))**1.6).astype(np.float32),(W,H))[...,None]
        A=A+255*1.1*k*hal; m=m.astype(np.float32); m=(m*m*(3-2*m)); m=cv2.resize(m,(W,H))[...,None]; return A*(1-m)+B*m+150*k*hal*m
    m=m.astype(np.float32); m=cv2.resize(m*m*(3-2*m),(W,H))[...,None]; return A*(1-m)+B*m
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
            if ant['n'] == 'escudo': bg = bg*(1+.9*q)+np.array([30, 25, 22], np.float32)*q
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
                    yy = np.arange(H)[:, None, None]; w = np.clip((H+off-yy+500*(1-k))/520., 0, 1).astype(np.float32); bg = bg*(1-w)+nb*w
                else: bg = nb
        Mc = M; C = warp(f, Mc).astype(np.float32); a = warp(m, Mc, cv2.BORDER_CONSTANT)[..., None]
        # borda da foto que aparece quando o carro ainda esta entrando: continua com a propria mascara
        if p['lado'] != 'centro' or t < p['c1']:
            sh = cv2.resize(cv2.GaussianBlur(cv2.resize(a[..., 0], (W//8, H//8)), (0, 0), 6), (W, H))[..., None]
            if bg is not None and t < p['c1']+4: bg = bg*(1-.45*sh*(1-cl((t-p['c1'])/4)))
        return bg*(1-a)+C*a
    if cur['n'] in MER:
        im = mergulho(cur, t)
        if im is not None: return im
    im = plano(cur, t)
    for q in P:                     # fusao curta entre planos que correm pro mesmo lado
        if 'mix' in q and abs(t-q['a']) < q['mix']/2:
            w = sm((t-q['a'])/q['mix']+.5); o = P[q['i']-1] if cur is q else q
            im2 = plano(o, min(t, o['b']-.01) if o is not q else max(t, q['a'])); im = im*(w if cur is q else 1-w)+im2*((1-w) if cur is q else w)
    return im

def tom(im, f):
    x = np.clip(im, 0, None)/255.
    x = np.where(x > .86, .86+.14*np.tanh((x-.86)/.14*.8), x)          # joelho nas altas
    l = x.mean(2, keepdims=True); x = l+(x-l)*1.10
    x = x+.055*np.sin((np.clip(x, 0, 1)-.5)*2*math.pi)*1.0*(.6)          # S leve
    x[..., 0] *= 1.02
    x = x+.35*(x-cv2.GaussianBlur(x, (0, 0), 1.3))                       # nitidez leve
    if f >= 394: x = x*max(0, 1-(f-394)/6.)
    return (np.clip(x, 0, 1)*255+.5).astype(np.uint8)
def render(f):
    """f em quadros de 30 fps; passo de meio quadro = 60 fps"""
    N = int(os.environ.get('SUB', 0)); mer=[q for q in P if q['n'] in MER and q['b']-MER[q['n']]['D']*.6<f<q['b']]
    if not N:
        perto = min(min(abs(f-q['a']), abs(f+.5-q['b']), abs(f-q['t0']-1)) for q in P)
        N = 14 if mer and perto<5 else 10 if perto <= 4 or mer else 4
    corte = [q['a'] for q in P if f < q['a'] <= f+.4 and 'mix' not in q]
    esc = (corte[0]-f)*.99 if corte else .40
    ac = np.zeros((H, W, 3), np.float32)
    for k in range(N): ac += compor(min(f+esc*k/N, FIM-.01))
    ac/=N
    bat=[f-q['a'] for q in P[1:] if q['a']<=f<q['a']+6 and q['n'] in('roda','tras','final','flanco','cara','farol')]
    if bat: ac*=1+.10*math.exp(-bat[0]/2.)
    return tom(ac, f)

if __name__ == '__main__':
    if sys.argv[1] == 'quadros':
        s = set()
        for p in P:
            if 'c1' in p:
                for j in range(int((p['c1']+8-p['c0'])*40)): s.add(idx(p, p['c0']+j/40))
        print(' '.join(map(str, sorted(s))))
    else:
        a, b, st = map(int, sys.argv[2:5]); S = os.environ.get('SAIDA', 'yout'); os.makedirs(S, exist_ok=True)
        for f in range(a, min(b,FIM*2), st): cv2.imwrite(f'{S}/{f:05d}.png', render(f/2), [cv2.IMWRITE_PNG_COMPRESSION, 1])
