# tira do vídeo de referência, quadro a quadro: escala, giro, posição, desfoque (x e y) e luz de cada cena, em relação ao quadro mais nítido dela
import cv2,numpy as np,json,sys
from scipy.optimize import minimize
from multiprocessing import Pool
cv2.setNumThreads(1)
pts=np.load('ref/pts.npy');c=cv2.VideoCapture('ref/ref.mp4');R=[]
while 1:
    ok,f=c.read()
    if not ok:break
    R.append(f)
S=128
def prep(f): 
    f=f.copy(); f[520:,440:]=cv2.GaussianBlur(f[500:556,440:],(0,0),20)[:56] if False else f[520:,440:]
    return cv2.resize(f,(S,S),interpolation=3).astype(np.float32)
P=[prep(x) for x in R]
W=np.ones((S,S),np.float32);W[112:,96:]=0;W[45:62,:20]=0
def warp(im,s,r,dx,dy):
    M=cv2.getRotationMatrix2D((S/2-.5,S/2-.5),-r,s);M[0,2]+=dx*S;M[1,2]+=dy*S
    return cv2.warpAffine(im,M,(S,S),flags=1,borderMode=cv2.BORDER_REFLECT_101)
def bl(im,bx,by):
    bx,by=abs(bx),abs(by)
    if bx<.15 and by<.15:return im
    return cv2.GaussianBlur(im,(0,0),sigmaX=max(bx,.12),sigmaY=max(by,.12))
def custo(p,ref,al,full=False):
    s,r,dx,dy,bx,by=p
    if not .4<s<2 or abs(r)>40:return 1e4
    o=bl(warp(ref,s,r*10,dx,dy),bx*10,by*10); w=W[...,None]
    g=(o*al*w).sum()/((o*o*w).sum()+1)
    e=np.abs(o*g-al)*w; m=al.mean()+8
    c=np.minimum(e,m*.8).mean()/m
    return (c,g) if full else c+.004*(abs(bx)+abs(by))
def cena(a):
    nome,t0,t1=a; I=[i for i in range(len(R)) if t0-.005<=pts[i]<t1-.005]
    nit=[cv2.Laplacian(cv2.cvtColor(R[i],6),cv2.CV_64F).var() for i in I]; meio=I[len(I)//2]
    ref=P[meio];out={meio:[1,0,0,0,0,0,1,0]}
    for ordem in ([i for i in I if i>meio],[i for i in I if i<meio][::-1]):
        ant=np.array([1,0,0,0,.02,.02])
        for i in ordem:
            best=None
            ini=[ant,np.array([ant[0],ant[1],ant[2],ant[3],.3,.3]),np.array([ant[0]*.9,ant[1],ant[2],ant[3],.5,.4]),np.array([ant[0]*1.08,ant[1],ant[2],ant[3],.5,.4]),np.array([1,0,0,0,.8,.1])]
            for x0 in ini:
                sim=np.vstack([x0]+[x0+d for d in np.diag([.06,.25,.05,.05,.2,.2])])
                q=minimize(custo,x0,(ref,P[i]),method='Nelder-Mead',options=dict(maxiter=260,initial_simplex=sim,xatol=1e-3,fatol=1e-4))
                if best is None or q.fun<best.fun:best=q
            cc,g=custo(best.x,ref,P[i],True);x=best.x;ant=x
            out[i]=[float(x[0]),float(x[1]*10),float(x[2]),float(x[3]),float(abs(x[4])*10/S),float(abs(x[5])*10/S),float(g),float(cc)]
    return nome,[[float(pts[i])]+list(map(float,out[i])) for i in sorted(out)]
C=[('hit',3.57,4.02),('fus',4.38,4.93),('c0',4.93,5.60),('c1',5.60,6.30),('c2',6.33,7.00),('c3',7.0,7.73),('c4',7.73,8.43),('c5',8.43,9.10),('c6',9.10,9.83),('c7',9.83,10.53)]
if __name__=='__main__':
    with Pool(4) as p:r=dict(p.map(cena,C,1))
    json.dump(r,open('ref/mov.json','w'))
    for n in r:
        print('==',n,'  t  esc giro dx dy bx by luz erro')
        for l in r[n]:print(' '.join(f'{v:6.3f}' if k!=2 else f'{v:6.1f}' for k,v in enumerate(l)))
