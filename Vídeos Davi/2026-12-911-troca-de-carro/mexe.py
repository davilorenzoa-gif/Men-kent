"""mexe.py a.mp4 ref.mp4 : movimento medio (px/quadro em 1080) por trecho de 10 quadros, fluxo optico; e parcela que e so paralaxe (sobra depois de tirar a camera 2D)"""
import cv2,numpy as np,sys
from multiprocessing import Pool
def g(p):
    v=cv2.VideoCapture(p);o=[]
    while 1:
        k,x=v.read()
        if not k:return o
        o.append(cv2.cvtColor(cv2.resize(x,(180,320),interpolation=3),6))
def med(a):
    p=g(a);D=cv2.DISOpticalFlow_create(1);r=[];Y,X=np.mgrid[0:320:8,0:180:8];P=np.c_[X.ravel(),Y.ravel()].astype(np.float32)
    for x,y in zip(p,p[1:]):
        F=D.calc(x,y,None)[::8,::8].reshape(-1,2);A,_=cv2.estimateAffinePartial2D(P,P+F,ransacReprojThreshold=.4);s=F if A is None else P+F-(P@A[:,:2].T+A[:,2]);r.append((np.median(np.hypot(*F.T))*6,np.percentile(np.hypot(*s.T),80)*6))
    return np.array(r)
if __name__=='__main__':
    with Pool(2) as q:n,r=q.map(med,sys.argv[1:3])
    print('f      nosso  ref  | paralaxe nosso ref')
    for c in range(0,1190,20):
        a,b=n[c:c+20],r[c:c+20];print(c//2,*np.round([np.median(a[:,0]),np.median(b[:,0]),np.median(a[:,1]),np.median(b[:,1])],1),'<<' if np.median(a[:,0])<.55*np.median(b[:,0]) else '')
