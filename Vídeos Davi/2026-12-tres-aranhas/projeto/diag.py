import cv2,numpy as np
cv2.setNumThreads(2);R=np.load("../orig270.npy",mmap_mode="r");v=cv2.VideoCapture("ar.mp4");N=[];T=[];i=0
while 1:
    ok,f=v.read()
    if not ok: break
    N.append(cv2.resize(f,(135,135),interpolation=3))
    if i%20==0: T.append(cv2.putText(cv2.resize(f,(126,126),interpolation=3),str(i),(3,14),0,.4,(0,255,0),1))
    i+=1
r=[cv2.resize(np.array(x),(135,135),interpolation=3) for x in R[:len(N)]];print("quadros",len(N),len(R))
D={}
for k,F in(("ref",r),("nosso",N)):
    G=[cv2.cvtColor(f,6).astype(float) for f in F];D[k]=dict(luz=np.array([g.mean() for g in G]),dif=np.array([0]+[np.abs(a-b).mean() for a,b in zip(G,G[1:])]),con=np.array([g.std() for g in G]),sat=np.array([cv2.cvtColor(f,40)[...,1].mean() for f in F]))
c=np.array([np.corrcoef(cv2.cvtColor(a,6).ravel(),cv2.cvtColor(b,6).ravel())[0,1] if a.std()>1 and b.std()>1 else 1 for a,b in zip(r,N)])
for m in("luz","dif","con","sat"): print(m,"corr %.3f"%np.corrcoef(D["ref"][m],D["nosso"][m])[0,1],"media ref %.2f nosso %.2f"%(D["ref"][m].mean(),D["nosso"][m].mean()))
from plano import S
P=[(s[0],s[1],s[2]) for s in S if s[0] not in("g1","f8")]+[("tv1",117,134),("dial",463,571),("dial2",571,761),("dial3",761,955),("voo",955,1330),("voo2",1330,1713),("caixas",1948,2027)]
print(" ".join(f"{n}:{c[a:b].mean():.2f}" for n,a,b in P))
dl=D["nosso"]["luz"]-D["ref"]["luz"];print("luz fora >9:",[(int(q),round(float(dl[q]),0)) for q in np.where(np.abs(dl)>9)[0]][::3])
dd=D["nosso"]["dif"]-D["ref"]["dif"];print("mov fora:",[(int(q),round(float(D['ref']['dif'][q]),1),round(float(D['nosso']['dif'][q]),1)) for q in np.where(np.abs(dd)>7)[0]])
p=[q for q in range(1,len(N)) if D["nosso"]["dif"][q]<.05 and D["ref"]["dif"][q]>.4];print("parados so no nosso",p)
while len(T)%15:T.append(T[0]*0)
cv2.imwrite("tudo.jpg",np.vstack([np.hstack(T[j:j+15]) for j in range(0,len(T),15)]))
