# homog.py pasta_v captura saida : homografia de cada quadro do video -> captura 1920x1080; grava json
import cv2,sys,json,glob,os,numpy as np
from multiprocessing import Pool
cv2.setNumThreads(1); S='/tmp/claude-0/s/511899159780/scratchpad/'
pv,caps,sai=sys.argv[1:4]; caps=caps.split(','); hw=1080
cl=cv2.createCLAHE(3.,(8,8)); sf=cv2.SIFT_create(4000,contrastThreshold=.006)
def ft(x,k=1.):
    x=cv2.resize(x,None,fx=k,fy=k,interpolation=3 if k<1 else 2) if k!=1 else x; kp,d=sf.detectAndCompute(cl.apply(cv2.cvtColor(x,6)),None); d=d/(d.sum(1,keepdims=True)+1e-6); return np.float32([a.pt for a in kp])/k,np.sqrt(d).astype(np.float32)
K={c:ft(cv2.imread(S+f'fc/hd/{c}.jpg'),.6) for c in caps}
def um(p):
    k,d=ft(cv2.imread(p),1.2); b=None
    for c,(kk,dk) in K.items():
        M=d@dk.T; j=M.argmax(1); v1=M[np.arange(len(M)),j]; v2=np.partition(M,-2,axis=1)[:,-2]; g=(2-2*v1)<.64*(2-2*v2)
        if g.sum()<12: continue
        H,z=cv2.findHomography(k[g],kk[j[g]],cv2.RANSAC,3.5,maxIters=6000,confidence=.999)
        if H is None: continue
        n=int(z.sum())
        if b is None or n>b[1]: b=(c,n,H)
    return os.path.basename(p)[:-4],b
if __name__=='__main__':
    L=sorted(glob.glob(S+pv+'/*.jpg'))
    with Pool(4) as P: R=P.map(um,L,chunksize=4)
    json.dump({a:(None if b is None else [b[0],b[1],b[2].tolist()]) for a,b in R},open(S+sai,'w'))
    for a,b in R[::10]: print(a,None if b is None else (b[0][-4:],b[1],np.round(b[2][0],3),np.round(b[2][1],3)))
