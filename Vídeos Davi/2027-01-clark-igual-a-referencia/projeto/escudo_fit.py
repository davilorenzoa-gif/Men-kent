import sys; sys.path.insert(0,'/tmp/claude-0/s/511899159780/scratchpad/src')
from drop import *; from scipy.optimize import minimize
AM=cv2.imread(S+'svg/am.png',cv2.IMREAD_UNCHANGED)[...,0].astype(np.float32)/255; TD=cv2.imread(S+'svg/todo.png',cv2.IMREAD_UNCHANGED)[...,3].astype(np.float32)/255; k=4; AM=cv2.resize(cv2.GaussianBlur(AM,(0,0),2),None,fx=1/k,fy=1/k,interpolation=cv2.INTER_AREA); TD=cv2.resize(TD,None,fx=1/k,fy=1/k,interpolation=cv2.INTER_AREA); hT,wT=AM.shape   # 540x405 : 0.75 px por unidade do svg
SV=np.float32([[138,20],[582,20],[25,129],[695,129],[360,520]]); C4=np.float32([[25,20],[695,20],[695,520],[25,520]])
P0=np.float32([[466.5,439.2],[633.5,479.2],[428.4,466.5],[666.5,504.6],[520.5,634.8]])
def cant(H): return cv2.perspectiveTransform(C4[None],H)[0]
H0,_=cv2.findHomography(SV,P0,0); c0=cant(H0); Y,X=np.mgrid[0:hT,0:wT].astype(np.float32); U=np.stack([(X+.5)/.75,(Y+.5)/.75],-1); m=(cv2.erode(TD,np.ones((3,3)))>.9)
def pega(q,c,sg):
    H=cv2.getPerspectiveTransform(C4,np.float32(c)); M=cv2.perspectiveTransform(U,H); G=IM[q][sg]; return cv2.remap(G,M[...,0],M[...,1],1,borderMode=cv2.BORDER_REPLICATE)
IM={}
def carrega(q):
    r=ref(q); IM[q]={s:np.float32(cv2.GaussianBlur(r,(0,0),s)) for s in (1.,2.5)}
def custo(v,q,sg,c,cp,w):
    cc=c+v.reshape(4,2); z=pega(q,cc,sg); g,r=z[...,1],z[...,2]; ok=m&(r>120); 
    if ok.sum()<4000: return 9
    a=AM[ok]; b=g[ok]; a=a-a.mean(); b=b-b.mean(); return -float((a*b).sum()/np.sqrt((a*a).sum()*(b*b).sum()+1e-6))+w*float(((cc-cp)**2).mean())
def fit(q,c,cp,w=0.):
    carrega(q); v=np.zeros(8); 
    for sg in (2.5,1.): o=minimize(custo,v,args=(q,sg,c,cp,w),method='Powell',options=dict(maxiter=6,xtol=.02,ftol=1e-5)); v=o.x
    del IM[q]; return c+v.reshape(4,2),-o.fun
if __name__=='__main__':
    R={}; c,n=fit(1410,c0,c0); print(1410,round(n,3),c.round(1).tolist()); R[1410]=(c,n); a=c; b=None
    for q in range(1411,1470):
        pr=a if b is None else a+(a-b)*.8; x,n=fit(q,pr,pr,2e-5); b,a=a,x; R[q]=(x,n)
        if q%6==0: print(q,round(n,3),x.round(1).tolist(),flush=True)
    a=c;b=None
    for q in range(1409,1400,-1): pr=a if b is None else a+(a-b)*.8; x,n=fit(q,pr,pr,2e-5); b,a=a,x; R[q]=(x,n); print(q,round(n,3),x.round(1).tolist())
    json.dump({str(q):[R[q][0].tolist(),R[q][1]] for q in sorted(R)},open(S+'cam/escudo.json','w'))
