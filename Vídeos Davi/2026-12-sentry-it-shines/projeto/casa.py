import numpy as np
P=np.fromfile("pk.raw",np.uint8).reshape(-1,96,96).astype(np.float32); O=np.fromfile("o.raw",np.uint8).reshape(-1,96,96).astype(np.float32)
def nrm(X): 
    X=X[:, ::2, ::2].reshape(len(X),-1); X=X-X.mean(1,keepdims=True); return X/(np.linalg.norm(X,axis=1,keepdims=True)+1e-6)
p=nrm(P)
o=nrm(O[:1442]); S=o@p.T; k=S.argmax(1); v=S.max(1); np.save("k.npy",k)
i=0
while i<1442:
    j=i
    while j+1<1442 and abs(int(k[j+1])-int(k[j]))<=12: j+=1
    if j-i>3: print(i,j,"pack",k[i],k[j],"vel %.2f"%((k[j]-k[i])/(j-i)),"corr %.3f"%v[i:j+1].mean(), "passos",np.unique(np.diff(k[i:j+1]),return_counts=True)[0][:9])
    i=j+1
