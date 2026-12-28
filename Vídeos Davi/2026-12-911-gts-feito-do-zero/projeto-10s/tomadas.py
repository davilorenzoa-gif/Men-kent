"""As tomadas. Cada uma parte da câmera REAL da foto (camF/camT) e faz um movimento pequeno, de carro de filmagem."""
import numpy as np, math
W, H, VEL = 1080, 1920, 25.0
sm = lambda x: (lambda t: t*t*(3-2*t))(min(1, max(0, x)))
# janela = (centro x, centro y, zoom) em pixels da foto; mov = deslocamento da câmera em metros (direita, cima, frente)
T = {
 'A': dict(foto='F', n=100, lado=1, s0=0., jan=((652, 330, 1.00), (650, 338, 1.07)), mov=((-.20, .02, -.35), (.22, -.02, .25))),
 'B': dict(foto='F', n=50, lado=1, s0=120., jan=((800, 440, 2.30), (770, 430, 2.45)), mov=((.10, 0, 0), (-.10, 0, .15))),
 'C': dict(foto='T', n=92, lado=-1, s0=300., jan=((575, 338, 1.15), (585, 322, 1.03)), mov=((.18, .0, .30), (-.18, .04, -.45))),
}
def foto(S, k):
    import os
    q = np.load(f'{S}/n/cam{k}.npy'); a = q[:3]; th = np.linalg.norm(a); u = a/th; K = np.array([[0, -u[2], u[1]], [u[2], 0, -u[0]], [-u[1], u[0], 0]]); R = np.eye(3)+math.sin(th)*K+(1-math.cos(th))*K@K; return R, q[3:6], q[6]
def andado(t, f): return T[t]['s0']+VEL*f/24
def lerp(a, b, u): return np.array(a, 'f8')+(np.array(b, 'f8')-np.array(a, 'f8'))*u
def estado(S, t, f):
    """R, tvec, foco e janela no quadro f"""
    d = T[t]; u = f/(d['n']-1); R, tv, F = foto(S, d['foto']); m = lerp(*d['mov'], u); jx, jy, z = lerp(*d['jan'], u)
    tr = (math.sin(f*.61)*.5+math.sin(f*1.43+1)*.3, math.sin(f*.83+2)*.5+math.sin(f*1.9)*.35)          # vibração do carro de filmagem
    jx += tr[0]*1.0/z; jy += tr[1]*1.5/z
    return R, tv-np.array([m[0], -m[1], m[2]]), F, (jx, jy, z)
def camera(S, t, f):
    R, tv, F, (jx, jy, z) = estado(S, t, f); M = np.eye(4); M[:3, :3] = R.T@np.diag([1, -1, -1]); M[:3, 3] = -R.T@tv
    return M, F*z/W*36, (jx-672)*z/W, -(jy-378)*z/W
