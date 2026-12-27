"""fino.py clipe...: pose sem deriva. Cada quadro casa direto com as duas chaves vizinhas (ECC afim), partindo da interpolação das elipses"""
import sys,os;sys.path.insert(0,'n');ks=sys.argv[1:];sys.argv=['x']
from clipes import *
from scipy.interpolate import PchipInterpolator as P
from scipy.ndimage import gaussian_filter1d as G
cv2.setNumThreads(1)
for k in ks:
    n=int(open(f's/{k}/n').read());K=sorted(CH_[k]);V=P(K,[[*CH_[k][j][0],*CH_[k][j][1:]] for j in K]);E0=np.linalg.inv(mapa(ELI[k]));S=256
    N=np.array([[S/3.2,0,S/2],[0,S/3.2,S/2],[0,0,1.]])
    def rec(j,A):x=cv2.resize(cv2.imread(f's/{k}/{j:03d}.png',0),(1080,1920),interpolation=3);return cv2.warpAffine(x,(N@np.linalg.inv(A))[:2],(S,S),flags=3,borderMode=1).astype(f32)/255
    el=lambda j:(lambda v:mapa(((v[0],v[1]),v[2],v[3],v[4])))(V(min(max(j,K[0]),K[-1])));R={j:rec(j,el(j)) for j in K};T=[];cc=[]
    for j in range(n):
        a=max([q for q in K if q<=j],default=K[0]);b=min([q for q in K if q>=j],default=K[-1]);A0=el(j);x=rec(j,A0);O=[]
        for q in {a,b}:
            try:
                c,w=cv2.findTransformECC(R[q],x,np.eye(2,3,dtype=f32),cv2.MOTION_AFFINE,(3,120,1e-5),None,7);w=np.vstack([w,[0,0,1]]);d=abs(w-np.eye(3));ok=d[:2,:2].max()<.18 and d[:2,2].max()<45
            except cv2.error:ok=False
            if ok:O.append((max(1e-3,1-abs(j-q)/max(b-a,1)),A0@np.linalg.inv(N)@w@N,c))
        cc.append(max([o[2] for o in O],default=0));T.append(sum(o[0]*o[1] for o in O)/sum(o[0] for o in O) if O else A0)
    T=G(np.array(T)@E0,.8,axis=0,mode='nearest');np.save(f'c/{k}_e.npy',T);r=[np.linalg.norm((t@mapa(ELI[k]))[:2,0]) for t in T];print(k,'casou',np.mean(np.array(cc)>.6).round(2),'raio',np.round(r[::max(1,n//10)]).tolist())
