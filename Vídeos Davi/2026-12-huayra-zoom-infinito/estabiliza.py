"""Trava cada plano no seu quadro de referência (a câmera do original balança; o portal precisa ficar parado)."""
import cv2,numpy as np,json
P={'frente':(230,170,338),'farol':(60,2,123),'tras':(650,560,760),'roda':(450,345,545),'tenda':(960,880,1084),'emblema':(1400,1310,1505),'castelo':(1600,1520,1690),'lanterna':(800,768,866)}
# região onde procurar pontos: só o carro, em volta do portal (as árvores e o castelo têm outra paralaxe e descolam o portal)
Z={'frente':(110,960,420,1290),'tras':(60,900,520,1330),'tenda':(230,880,800,1240),'castelo':(70,960,480,1300)}
R={}
def g(k,s=.5):return cv2.resize(cv2.imread(f'a/{k:05d}.jpg',0),None,fx=s,fy=s,interpolation=cv2.INTER_AREA)
for n,(r,a,b) in P.items():
    G=g(r);K=None
    if n in Z:x0,y0,x1,y1=[v//2 for v in Z[n]];K=np.zeros_like(G);K[y0:y1,x0:x1]=255
    p0=cv2.goodFeaturesToTrack(G,900,.004,5 if n in Z else 9,mask=K);M={r:np.eye(3)}
    for passo,fim in((2,b),(-2,a)):
        ant,p,q=G,p0.copy(),p0.copy()
        for k in range(r+passo,fim,passo):
            c=g(k);n2,st,_=cv2.calcOpticalFlowPyrLK(ant,c,p,None,winSize=(25,25),maxLevel=4);ok=st.ravel()==1;p,q=n2[ok],q[ok];ant=c
            A,_=cv2.estimateAffinePartial2D(p*2,q*2,ransacReprojThreshold=2.5);M[k]=np.vstack([A,[0,0,1]])
    R[n]={'ref':r,'m':{str(k):v[:2].tolist() for k,v in sorted(M.items())}};s=[np.hypot(v[0,0],v[1,0]) for v in M.values()];print(n,len(M),'escala %.3f-%.3f'%(min(s),max(s)),'desvio px',int(max(np.hypot(*(v@[540,960,1])[:2]-np.r_[540,960]) if 0 else np.linalg.norm((v@np.r_[540,960,1])[:2]-[540,960]) for v in M.values())))
json.dump(R,open('estab.json','w'))
