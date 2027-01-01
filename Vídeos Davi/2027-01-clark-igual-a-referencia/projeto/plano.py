# plano.py : motor dos planos do refrao. camera (cam/t_<nome>.json) + residuo RAFT opcional + borrao de movimento real + LUT; campos de luz por cima (final.py)
import sys; sys.path.insert(0,'/tmp/claude-0/s/511899159780/scratchpad/src'); sys.path.insert(0,'/tmp/claude-0/s/511899159780/scratchpad/cam')
import numpy as np,cv2,json,os,functools
from scipy.interpolate import UnivariateSpline
S='/tmp/claude-0/s/511899159780/scratchpad/'
def pontos(nome): 
    """q, lnz, rot(graus), cx, cy (ponto da fonte que cai no centro 540,540), nota"""
    L=json.load(open(S+f'cam/t_{nome}.json')); O=[]
    for l in L:
        a,b,tx,ty=l[1:5]; z=np.hypot(a,b); A=np.array([[a,-b],[b,a]]); c=np.linalg.solve(A,np.array([539.5-tx,539.5-ty])); O.append([l[0],np.log(z),np.degrees(np.arctan2(b,a)),c[0],c[1],l[5]])
    return np.array(O)
class Cam:
    """curva de camera; z(t) etc por spline leve. s: tolerancia (px) da suavizacao"""
    def __init__(s,nome=None,P=None,tol=.35,q0=None,q1=None,peso=True):
        P=pontos(nome) if P is None else np.asarray(P,float); s.P=P; q=P[:,0]; w=np.clip(P[:,5],.05,1) if peso else np.ones(len(q)); esc=[1/540.,np.degrees(1/540.),1/np.exp(np.median(P[:,1])),1/np.exp(np.median(P[:,1]))]; s.f=[]
        for j in range(4): k=min(3,len(q)-1); s.f.append(UnivariateSpline(q,P[:,1+j],w=w/(esc[j]*tol),k=k,s=len(q)))
        s.q0,s.q1=q[0],q[-1]
    def __call__(s,t):
        # fora da faixa: extrapola reto
        o=[]
        for f in s.f:
            if t<s.q0: o.append(float(f(s.q0)+f(s.q0,1)*(t-s.q0)))
            elif t>s.q1: o.append(float(f(s.q1)+f(s.q1,1)*(t-s.q1)))
            else: o.append(float(f(t)))
        return o
    def inv(s,t):
        """matriz referencia(px 1080) -> fonte(px)"""
        l,r,cx,cy=s(t); z=np.exp(l); r=np.radians(r); c,n=np.cos(r)/z,np.sin(r)/z; return np.array([[c,n,cx-c*539.5-n*539.5],[-n,c,cy+n*539.5-c*539.5]])
def _img(p): 
    x=cv2.imread(S+p); return x
@functools.lru_cache(8)
def piram(p,e):
    """fonte p (caminho, k) borrada pro passo de escala e (4%)"""
    x=_img(p); s=float(np.exp(e*.04)); return x if s>.97 else cv2.GaussianBlur(x,(0,0),.5*np.sqrt(max(1/s**2-1,0)))
def vel(cam,t):
    """maior deslocamento na saida (px de 1080) em um quadro"""
    A=cam.inv(t-.5); B=cam.inv(t+.5); p=np.array([[0,0,1],[1079,0,1],[0,1079,1],[1079,1079,1],[539,539,1]],float).T; z=np.exp(cam(t)[0]); return float(np.abs((B-A)@p).max()*z)
def amostra(im,I,k,W,d=None,borda=cv2.BORDER_REFLECT_101,inter=cv2.INTER_LINEAR):
    """im (k px por px de captura) ; I 2x3 ref->captura ; d deslocamento extra na captura (W,W,2)"""
    s=W/1080; J=I.copy(); J[:,2]+=J[:,:2]@np.array([.5/s-.5,.5/s-.5]); J[:,:2]/=s; J=J*k; J[:,2]+=.5*k-.5
    if d is None: return cv2.warpAffine(im,J,(W,W),flags=inter|cv2.WARP_INVERSE_MAP,borderMode=borda)
    X,Y=np.meshgrid(np.arange(W,dtype=np.float32),np.arange(W,dtype=np.float32)); u=J[0,0]*X+J[0,1]*Y+J[0,2]+d[...,0]*k; v=J[1,0]*X+J[1,1]*Y+J[1,2]+d[...,1]*k; return cv2.remap(im,np.float32(u),np.float32(v),inter,borderMode=borda)
def borrado(im_fn,cam,t,W,ob=1.,maxn=48,passo=1.3):
    """media de sub-quadros ao longo do obturador ob (em quadros)"""
    v=vel(cam,t)*ob*W/1080; n=int(np.clip(np.ceil(v/passo),1,maxn)); A=0
    for j in range(n): A=A+im_fn(t+((j+.5)/n-.5)*ob).astype(np.float32)
    return A/n
