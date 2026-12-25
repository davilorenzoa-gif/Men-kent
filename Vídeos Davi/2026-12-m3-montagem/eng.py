"""engasgo: passo entre quadros vizinhos (60 qps). liso = passo parecido; engasgo = grande, pequeno, grande"""
import cv2,numpy as np,sys
d=sys.argv[1]
def gr(f):return cv2.cvtColor(cv2.resize(cv2.imread(f'{d}/{f:05d}.png'),(540,960),interpolation=3),6)
for n,a,b in(('montagem',24,100),('frente',125,155),('contorno',175,205),('capo',272,283),('tras3',296,306),('lanterna',375,395),('dupla1',480,505),('dupla2',535,548),('traseira',580,600),('roda',636,655),('farol',735,758),('clipe13',785,808),('clipe14',835,858),('clipe15',885,908)):
    G=[gr(f) for f in range(a,b)];v=[];s=[]
    for p,g in zip(G,G[1:]):
        q=cv2.goodFeaturesToTrack(p,250,.01,8);r,k,_=cv2.calcOpticalFlowPyrLK(p,g,q,None,winSize=(21,21),maxLevel=3);v.append(np.linalg.norm((r-q)[k==1],axis=1).mean())
    s=np.array([cv2.Laplacian(g,cv2.CV_32F).std() for g in G]);v=np.array(v);j=np.abs(v[1:-1]-(v[:-2]+v[2:])/2).mean();n2=np.abs(s[1:-1]-(s[:-2]+s[2:])/2).mean()/s.mean()
    print(f'{n:9s} passo {v.mean():.2f}px engasgo {100*j/v.mean():.0f}%  nitidez pulsa {100*n2:.0f}%')
