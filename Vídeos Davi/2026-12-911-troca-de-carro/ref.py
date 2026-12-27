"""ref.py : caminho da câmera da referência (sem contar as letras), por quadro de 1/60 s -> c/ref.npy [x, y, giro, log zoom] por passo"""
import cv2,numpy as np
from multiprocessing import Pool
from scipy.ndimage import median_filter,gaussian_filter1d
def le(c):
    x=cv2.resize(cv2.imread(f'../r/{c+1:04d}.jpg'),(540,960),interpolation=3);b,g,r=[x[...,i].astype(int) for i in range(3)];m=((np.minimum(np.minimum(b,g),r)>236)|((r>120)&(r-np.maximum(b,g)>70))).astype(np.uint8)
    return cv2.cvtColor(x,6),255-255*cv2.dilate(m,np.ones((25,25),np.uint8))
def bloco(ab):
    a,b=ab;R=[];p=le(a)
    for c in range(a,b):
        n=le(min(c+1,1199));q=cv2.goodFeaturesToTrack(p[0],700,.004,8,mask=p[1]);v=[np.nan]*4+[0]
        if q is not None and len(q)>12:
            o,s,_=cv2.calcOpticalFlowPyrLK(p[0],n[0],q,None,winSize=(27,27),maxLevel=5);z,s2,_=cv2.calcOpticalFlowPyrLK(n[0],p[0],o,None,winSize=(27,27),maxLevel=5);k=(s[:,0]>0)&(s2[:,0]>0)&(np.hypot(*(z-q)[:,0].T)<1.5)
            if k.sum()>12:
                M,i=cv2.estimateAffinePartial2D(q[k],o[k],ransacReprojThreshold=2.,maxIters=4000)
                if M is not None:c_=M@[270,480,1];v=[(c_[0]-270)*2,(c_[1]-480)*2,np.degrees(np.arctan2(M[1,0],M[0,0])),np.log(np.hypot(M[0,0],M[1,0])),i.mean()]
        R.append(v);p=n
    return R
if __name__=='__main__':
    cv2.setNumThreads(1);L=[(i,min(i+75,1199)) for i in range(0,1199,75)]
    with Pool(4) as P:D=np.array(sum(P.map(bloco,L),[]))
    np.save('c/ref_cru.npy',D);V=D[:,:4].copy()
    for j in range(4):b=np.isnan(V[:,j]);V[b,j]=np.interp(np.flatnonzero(b),np.flatnonzero(~b),V[~b,j]) if b.any() else V[b,j]
    V=gaussian_filter1d(median_filter(V,(7,1)),1.6,axis=0);np.save('c/ref.npy',V);print(len(V),'sem medida',int(np.isnan(D[:,0]).sum()),'inl',np.nanmean(D[:,4]).round(2))
    from grafico import desenha;desenha([V*[1,1,1,100]],'../tr/ref.png')
