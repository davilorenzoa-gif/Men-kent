# laco fechado: registra o nosso quadro no da referencia e devolve a camera corrigida
import sys;ARGS=sys.argv[1:];sys.argv=["x"]
import cv2,numpy as np,pickle,edit as e
from multiprocessing import Pool
F=np.load("../orig270.npy",mmap_mode="r");FORA={"f3","f4","f5","g7","h9","f8","g1","g2b","mo"}
def pr(a,s): g=cv2.cvtColor(a,6).astype(np.float32);g=cv2.GaussianBlur(g,(0,0),s);d=cv2.GaussianBlur(g,(0,0),14);v=cv2.GaussianBlur((g-d)**2,(0,0),14);return (g-d)/np.sqrt(v+60)
SF=cv2.SIFT_create(700,contrastThreshold=.01)
def chute(A,R):
    try:
        k1,d1=SF.detectAndCompute(cv2.resize(cv2.cvtColor(R,6),(540,540)),None);k2,d2=SF.detectAndCompute(cv2.resize(cv2.cvtColor(A,6),(540,540)),None)
        g=[a for a,b in cv2.BFMatcher().knnMatch(d1,d2,k=2) if a.distance<.78*b.distance]
        if len(g)<8: return None
        T,I=cv2.estimateAffinePartial2D(np.float32([k1[x.queryIdx].pt for x in g])/2,np.float32([k2[x.trainIdx].pt for x in g])/2,ransacReprojThreshold=2.5)
        return T.astype(np.float32) if T is not None and I.sum()>7 else None
    except Exception: return None
def um(s):
    n,a,b=s[:3];a=e.CH.get(n,a);v=cv2.VideoCapture("ar.mp4");v.set(1,a);ini=e.INI[n];C=e.CAM[n];O=[];last=np.eye(2,3,dtype=np.float32)
    for q in range(a,b):
        A=cv2.resize(v.read()[1],(270,270),interpolation=3);R=np.array(F[q]);k=q-a if n in e.CH else 99;best=(-1,None)
        if k>=2:
            sg=2.2 if k<5 else 1.2;x,y=pr(A,sg),pr(R,sg)
            ch=chute(A,R) if k>=4 else None
            for T0 in([np.eye(2,3,dtype=np.float32),last]+([ch] if ch is not None else [])):
                try: cc,T=cv2.findTransformECC(y,x,T0.copy(),2,(3,40,1e-4),None,5)
                except cv2.error: continue
                if cc>best[0]: best=(cc,T)
            c0=float(np.corrcoef(x.ravel(),y.ravel())[0,1])
            T=best[1]
            if T is not None:
                sc=np.hypot(T[0,0],T[1,0]);an=abs(np.degrees(np.arctan2(T[1,0],T[0,0])))
                if best[0]>.45 and .7<sc<1.4 and an<12 and np.abs(T@[135,135,1]-135).max()<90:
                    # T leva ponto da referencia (270) pro nosso; novo M = T^-1 * M
                    p=e.par(n,q);_,d=e.cru(n,p[0]);M=e.mat(p,d,1080,*e.tranco(n,q));S=np.diag([.25,.25,1.]);S[0,2]=S[1,2]=-.375;H=np.linalg.inv(S)@np.linalg.inv(np.vstack([T,[0,0,1]]))@S@np.vstack([M,[0,0,1]])
                    kk=d["k"];l=e.lim(n);X0,Y0=d["x0"]+l[0]/kk,d["y0"]+l[1]/kk;c=np.linalg.inv(H)@[540,540,1]
                    lx=abs(e.par(n,q)[4]);O.append((q,X0+c[0]/kk,Y0+c[1]/kk,np.log(np.hypot(H[0,0],H[1,0])*kk),np.degrees(np.arctan2(H[1,0],H[0,0])),best[0],c0));last=T;continue
        last=np.eye(2,3,dtype=np.float32)
    return n,O
if __name__=="__main__":
    with Pool(4) as p: R=dict(p.map(um,[s for s in e.S if s[0] not in FORA],1))
    pickle.dump(R,open("fecha.pkl","wb"))
    for n,O in R.items(): print(n,len(O),"/",e.P[n][2]-e.CH.get(n,e.P[n][1]),"ecc %.2f antes %.2f"%(np.median([o[5] for o in O]),np.median([o[6] for o in O])) if O else "")
