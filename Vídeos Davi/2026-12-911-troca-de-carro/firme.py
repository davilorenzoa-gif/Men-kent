"""firme.py clipe:j0 ... : refaz a pose do carro seguindo pontos da lataria (sem depender da caixa do recorte, que falha e vira tremida).
j0 = quadro da fonte em que a pose antiga estava boa (mantém a composição)"""
import sys,os;A=sys.argv[1:];sys.path.insert(0,'n');sys.argv=['x']
from clipes import *
from scipy.ndimage import gaussian_filter1d as G
cv2.setNumThreads(2)
for a in A:
    k,j0=a.split(':');j0=int(j0);n=int(open(f's/{k}/n').read());old=np.load(f'c/{k}_f.npy') if not os.path.exists(f'c/{k}_f0.npy') else np.load(f'c/{k}_f0.npy');np.save(f'c/{k}_f0.npy',old)
    g=[cv2.createCLAHE(3,(8,8)).apply(cv2.resize(cv2.imread(f's/{k}/{j:03d}.png',0),(1080,1920),interpolation=3)) for j in range(n)];ms=[cv2.erode((cv2.resize(cv2.imread(f's/{k}/{j:03d}_m.png',0),(1080,1920))>150).astype(np.uint8)*255,np.ones((25,25))) for j in range(n)]
    L=np.load(f'c/{k}_cx.npy')[j0];c0=np.array([(L[0]+L[1])/2,(L[2]+L[3])/2,1.]);P=[np.eye(3)]
    for j in range(1,n):
        p=cv2.goodFeaturesToTrack(g[j-1],600,.004,8,mask=ms[j-1]);o,s,_=cv2.calcOpticalFlowPyrLK(g[j-1],g[j],p,None,winSize=(31,31),maxLevel=4);r,t,_=cv2.calcOpticalFlowPyrLK(g[j],g[j-1],o,None,winSize=(31,31),maxLevel=4);ok=(s[:,0]>0)&(t[:,0]>0)&(np.hypot(*(p-r)[:,0].T)<1);M,_=cv2.estimateAffinePartial2D(p[ok],o[ok],ransacReprojThreshold=2.5,maxIters=3000);P.append(np.vstack([M,[0,0,1]])@P[-1])
    I=np.linalg.inv(P[j0]);V=[]
    for q in P:B=q@I;c=B@c0;V.append([c[0],c[1],np.log(np.hypot(B[0,0],B[1,0]))])
    V=G(np.array(V),3,axis=0,mode='nearest');T=np.array([np.array([[np.exp(z),0,x-np.exp(z)*c0[0]],[0,np.exp(z),y-np.exp(z)*c0[1]],[0,0,1.]])@old[j0] for x,y,z in V]);np.save(f'c/{k}_f.npy',T);ajusta(k)
    d=lambda T:np.abs(np.diff(np.log(T[:,0,0]),2)).max()*100;print(k,'tranco de zoom antes/depois %.2f %.2f'%(d(old),d(T)),'escala',np.round(T[::max(1,n//10),0,0],2).tolist(),flush=True)
