"""tremida: quantas vezes a câmera inverte de direção (velocidade > 0,6 px a 270 de largura)"""
import cv2,numpy as np,sys
for f in sys.argv[1:]:
    c=cv2.VideoCapture(f);p=None;V=[];fps=c.get(5)
    while 1:
        o,a=c.read()
        if not o:break
        g=cv2.cvtColor(cv2.resize(a,(270,480),interpolation=3),6)
        if p is not None:
            q=cv2.goodFeaturesToTrack(p,200,.01,6);v=[0,0]
            if q is not None:
                r,s,_=cv2.calcOpticalFlowPyrLK(p,g,q,None,winSize=(21,21),maxLevel=3)
                if (s==1).sum()>8:v=np.median((r-q)[s==1],0)
            V.append(v)
        p=g
    V=np.array(V)[int(.7*fps):int(15.2*fps)]*fps/30;n=0
    for k in(0,1):
        x=V[:,k];x=x[np.abs(x)>.6];n+=(np.sign(x[1:])!=np.sign(x[:-1])).sum()
    print(f,'inversões de direção:',n)
