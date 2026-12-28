"""Luz do túnel resolvida uma vez só (radiosidade de 1 vão): nada é sorteado por quadro, então nada pipoca.
uso: python3 luz.py luz.npy"""
import numpy as np, sys, math
VAO = 2*math.pi*150/105
YA, YB, ZW, FL = -4.9, 8.4, 4.0, 2.6          # parede perto, parede longe, altura da parede, flecha do arco
def perfil():
    cy, rx = (YA+YB)/2, (YB-YA)/2
    p = [(YA, 0), (YA, .95), (YA, ZW)]+[(cy-rx*math.cos(math.pi*i/40), ZW+FL*math.sin(math.pi*i/40)) for i in range(1, 40)]+[(YB, ZW), (YB, .95), (YB, 0)]
    return np.array(p+[(YA, 0)], 'f8')            # último trecho = pista (YB -> YA)
def cum(p): return np.r_[0, np.cumsum(np.hypot(*np.diff(p, axis=0).T))]
LAMP = [(6, 1.25, .46), (34, 1.25, .46)]       # índice no arco, comprimento, largura
def lamp(i, p):
    a, b = p[2+i], p[3+i]; c = (a+b)/2; t = (b-a)/np.hypot(*(b-a)); n = np.array([t[1], -t[0]]); return c+n*.12, t, n
if __name__ == '__main__':
    p = perfil(); c = cum(p); T = c[-1]; NT, NS = 150, 36; ds = VAO/NS
    t = (np.arange(NT)+.5)/NT*T; k = np.clip(np.searchsorted(c, t)-1, 0, len(p)-2); d = np.diff(p, axis=0); L = np.hypot(*d.T)
    pos = p[k]+d[k]*((t-c[k])/L[k])[:, None]; tg = d[k]/L[k][:, None]; n = np.c_[tg[:, 1], -tg[:, 0]]   # normal pra dentro
    if ((np.array([1.7, 2.5])-pos[0])@n[0]) < 0: n = -n
    alb = np.where(k == len(p)-2, .05, np.where((pos[:, 1] > ZW), .16, .42)); s = (np.arange(NS)+.5)*ds
    E = np.zeros((NS, NT))
    for i, cl, lw in LAMP:
        lc, lt, ln = lamp(i, p); ln = ln if (np.array([1.7, 2.5])-lc)@ln > 0 else -ln
        for m in range(-6, 7):
            for a in np.linspace(-.4, .4, 5):
                for b in np.linspace(-.4, .4, 3):
                    q = lc+lt*b*lw; S0 = m*VAO+VAO/2+a*cl; v = pos-q; dz = s[:, None]-S0; r2 = (v**2).sum(1)[None]+dz**2+.02
                    E += np.clip(v@ln, 0, None)[None]*np.clip(-(v*n).sum(1), 0, None)[None]/r2**2/15
    B = E*0; D = E.copy(); A = T/NT*ds
    ft = (np.arange(-4*NS, 5*NS))*ds                          # rebatidas
    for it in range(4):
        rad = (D+B)*alb[None]/math.pi; N = np.zeros_like(E); Fk = []
        for j in range(NT):
            v = pos-pos[j]; ci = np.clip(-(v*n).sum(1), 0, None); cj = np.clip(v@n[j], 0, None); g = ci*cj
            r2 = (v**2).sum(1)[None]+ft[:, None]**2+.05; K = g[None]/r2**2*A; K = K.reshape(9, NS, NT).sum(0)
            N += np.real(np.fft.ifft(np.fft.fft(rad[:, j])[:, None]*np.fft.fft(K, axis=0), axis=0))
        B = N
    E = D+B; print('luz', E.min(), E.mean(), E.max(), 'rebatida', B.mean()); np.save(sys.argv[1], E.astype('f4'))
