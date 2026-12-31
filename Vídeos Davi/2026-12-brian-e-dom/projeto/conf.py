import cv2,numpy as np
g=lambda f:cv2.resize(cv2.cvtColor(f,6),(72,72),interpolation=3).astype(float)
c=cv2.VideoCapture("../e8/ref.mp4"); R=[g(c.read()[1]) for _ in range(603)]; v=cv2.VideoCapture("../brian-e-dom.mp4"); V=[]; T=[]
while 1:
    ok,f=v.read()
    if not ok: break
    V.append(g(f)); q=len(V)-1
    if q%10==0: T.append(cv2.putText(cv2.resize(f,(140,140),interpolation=3),str(q),(3,13),0,.42,(0,255,0),1))
while len(T)%14: T.append(T[0]*0)
cv2.imwrite("final.jpg",np.vstack([np.hstack(T[i:i+14]) for i in range(0,len(T),14)]))
print("quadros",len(V)); P=[i for i in range(1,1204) if np.abs(V[i]-V[i-1]).mean()<.05 and 5<V[i].mean()<245]; print("parados",P)
br=lambda L,k:{i for i,x in enumerate(L) if x.mean()>240}; print("brancos ref",sorted(br(R,0))); print("brancos novo ",sorted({i//2 for i in br(V,0)}))
pr=lambda L:{i for i,x in enumerate(L) if x.mean()<1.5}; print("pretos ref",sorted(pr(R))); print("pretos novo",sorted({i//2 for i in pr(V)}))
r=np.array([x.mean() for x in R]); w=np.array([(V[2*i].mean()+V[2*i+1].mean())/2 for i in range(603)]); s=slice(121,602); print("luz: correlacao",round(np.corrcoef(r[s],w[s])[0,1],2))
mr=np.array([np.abs(R[i]-R[i-1]).mean() for i in range(1,603)]); mv=np.array([np.abs(V[2*i]-V[2*i-2]).mean() for i in range(1,603)]); print("movimento: correlacao",round(np.corrcoef(mr[120:],mv[120:])[0,1],2))

from plano import S,BRANCO,PRETO
print("clarao fora do plano",{i//2 for i in br(V,0)}-set(BRANCO)-set(range(600,612)),"faltando",set(BRANCO)-{i//2 for i in br(V,0)})
d=np.array([0]+[np.abs(V[i]-V[i-1]).mean() for i in range(1,len(V))]); print("maior salto fora dos cortes",sorted([(round(d[i],0),i) for i in range(244,1200) if min(abs(i-2*c[0]) for c in S)>6 and min(abs(i//2-b) for b in BRANCO)>2])[-5:])
