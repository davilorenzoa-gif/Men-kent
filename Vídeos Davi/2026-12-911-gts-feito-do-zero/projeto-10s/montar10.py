"""Final de 10 s: clipe do Davi (Google Flow, quadros em S/fl e ampliados em S/flup) + close da roda (comp.py).
python3 montar10.py S n N"""
import cv2, numpy as np, sys, os
S, n, N = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]); sys.argv = ['x', S, 'nada']; cv2.setNumThreads(1)
LISTA = [('f', i) for i in range(1, 75)]+[('f', i) for i in range(90, 146)]+[('B', i) for i in range(3, 47)]+[('f', i) for i in range(173, 241)]     # 242 quadros
CORTES = (74/24, 130/24, 174/24, 242/24)
def flow(i):
    a = cv2.resize(cv2.imread(f'{S}/fl/{i:04d}.png'), (1080, 1920), interpolation=cv2.INTER_CUBIC).astype('f4'); b = cv2.resize(cv2.imread(f'{S}/flup/{i:04d}.jpg'), (1080, 1920)).astype('f4'); return .35*a+.65*b
def lab(x): return cv2.cvtColor(np.clip(x, 0, 255).astype('f4')/255, cv2.COLOR_BGR2LAB)
def agua(t, f):
    """água que o pneu joga pra trás (gotas borradas pelo movimento + névoa) e farol na neblina; mesma conta em todo quadro"""
    import comp, tomadas as tm
    R, tv, F, (jx, jy, z) = tm.estado(S, t, f); r = np.random.default_rng(3); H, W = 1920, 1080
    def pj(P): q = P@R.T+tv; return np.stack([((q[:, 0]/q[:, 2]*F+672-jx)*z+W/2), ((q[:, 1]/q[:, 2]*F+378-jy)*z+H/2)], 1)
    gotas = np.zeros((H, W), 'f4'); nev = np.zeros((H//4, W//4), 'f4')
    N = 2600; vida = r.uniform(.10, .34, N); fase = r.random(N); vx = -r.uniform(5, 15, N); vy = r.normal(.5, .8, N); vz = r.gamma(2, .38, N); y0 = r.uniform(.78, .98, N); br = r.uniform(.25, 1, N)
    def pos(tt): return np.stack([.93+vx*tt, y0+vy*tt, .03+vz*tt-4.9*tt**2], 1)
    idade = ((f/24+fase*vida) % vida); a, b = pj(pos(idade)), pj(pos(idade+1/110)); k = (1-idade/vida)*br; ok = pos(idade)[:, 2] > 0
    for p, q, w, o in zip(a, b, k, ok):
        if o: cv2.line(gotas, tuple(int(v*8) for v in p), tuple(int(v*8) for v in q), float(w), 1, cv2.LINE_AA, 3)
    for p, w, o, o2 in zip(a, k, ok, idade):
        if o: cv2.circle(nev, (int(p[0]/4), int(p[1]/4)), 9, float(nev[min(max(int(p[1]/4), 0), H//4-1), min(max(int(p[0]/4), 0), W//4-1)]+w*.05*min(1, o2*14)), -1)
    nev = cv2.resize(cv2.GaussianBlur(nev, (0, 0), 20), (W, H)); gotas = cv2.GaussianBlur(gotas, (0, 0), 1.3)
    fa = pj(np.array([[1.98, .68, .70]]))[0]; dx, dy = comp.xx-fa[0], comp.yy-fa[1]; d = np.hypot(dx, dy); an = np.arctan2(dy, -dx); feixe = np.exp(-d/420)*np.exp(-((an-.10)/.42)**2)*np.clip(d/60, 0, 1)*.055+np.exp(-(d/170)**1.3)*.06
    return (gotas*.055+np.clip(nev*.45, 0, 1)*.055)[..., None]*np.array([1, .95, .86], 'f4')+feixe[..., None]*np.array([.72, .86, 1], 'f4')
def roda(i, efeito=True):
    import comp
    x = comp.final(comp.cena('B', i, 'B_60')+(agua('B', i) if efeito else 0))[..., ::-1]*255; L = lab(x)
    am = np.clip((L[..., 2]-16)/14, 0, 1); L[..., 1] -= am*9; L[..., 0] = np.clip(L[..., 0]*(1.05+.12*am)+2.2, 0, 100); L[..., 1] = L[..., 1]*.92-1.1; L[..., 2] = L[..., 2]*.78+.8      # aproxima a cor do clipe
    return cv2.GaussianBlur(cv2.cvtColor(L.astype('f4'), cv2.COLOR_LAB2BGR)*255, (0, 0), .6)
if __name__ == '__main__':
    os.makedirs(S+'/v', exist_ok=True)
    for g, (t, i) in enumerate(LISTA):
        if g % N != n: continue
        x = flow(i) if t == 'f' else roda(i); r = cv2.GaussianBlur(np.random.default_rng(g).standard_normal((1920, 1080)).astype('f4'), (0, 0), .8)*2.4
        cv2.imwrite(f'{S}/v/{g:04d}.png', np.clip(x+r[..., None]+.5, 0, 255).astype('u1'), [1, 1])
