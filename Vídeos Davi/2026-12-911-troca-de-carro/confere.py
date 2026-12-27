import cv2,numpy as np
def d(p):
    v=cv2.VideoCapture(p);o=[];a=None
    while 1:
        k,x=v.read()
        if not k:break
        x=cv2.resize(x,(108,192),interpolation=3).astype(np.float32)
        if a is not None:o.append(np.abs(x-a).mean())
        a=x
    return np.array(o)
n=d('911-troca-de-carro.mp4');r=d('v/7673600070226349345.mp4');m=min(len(n),len(r));n,r=n[:m],r[:m]
print('quadros',len(n)+1,'parados(<.05): nosso',(n<.05).sum(),'ref',(r<.05).sum());print('min',n.min().round(3),'maiores',[(i/2,round(float(n[i]),1),round(float(r[max(0,i-2):i+3].max()),1)) for i in np.argsort(-n)[:14]])
g=lambda x:np.convolve(np.log(x+.3),np.ones(5)/5,'same');print('correlacao do ritmo',np.corrcoef(g(n),g(r))[0,1].round(3))
