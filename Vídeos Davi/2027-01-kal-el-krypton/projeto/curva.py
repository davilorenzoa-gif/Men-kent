# curva da camera dele: zoom, giro e deslocamento quadro a quadro em volta de cada troca
import cv2,sys,numpy as np
p=sys.argv[1]; T=[float(x) for x in sys.argv[2:]]; v=cv2.VideoCapture(p); tiras=[]
for t in T:
    v.set(cv2.CAP_PROP_POS_MSEC,(t-.35)*1000); F=[]
    for _ in range(58):
        ok,f=v.read(); 
        if ok:F.append(cv2.resize(f,(360,360),interpolation=3))
    g=[cv2.cvtColor(f,6) for f in F]; L=[]
    for a,b in zip(g,g[1:]):
        q=cv2.goodFeaturesToTrack(a,250,.01,6)
        if q is None: L.append(None);continue
        n,st,e=cv2.calcOpticalFlowPyrLK(a,b,q,None,winSize=(31,31),maxLevel=4); k=st[:,0]==1
        M,i=cv2.estimateAffinePartial2D(q[k],n[k],ransacReprojThreshold=2) if k.sum()>8 else (None,None)
        if M is None or i.mean()<.35: L.append(None);continue
        c=M@[180,180,1]-180; L.append((np.hypot(M[0,0],M[1,0])*100-100,np.degrees(np.arctan2(M[1,0],M[0,0])),c[0]/3.6,c[1]/3.6))
    print(f'--- {p[:10]} {t}: por quadro (zoom%, giro graus, dx% dy% da tela)')
    print(' '.join(f'{j-21}:'+('X' if l is None else '%.1f/%.1f/%.1f,%.1f'%l) for j,l in enumerate(L) if j%2==0))
    tiras.append(np.hstack([cv2.resize(F[j],(150,150)) for j in range(8,8+17*2,2)]))
cv2.imwrite(sys.argv[1].split('/')[-1][:-4]+'_c.jpg',np.vstack(tiras))
