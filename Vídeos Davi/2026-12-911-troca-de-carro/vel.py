"""vel.py saida clipe n... : elipse rastreada em cima dos quadros da fonte"""
import sys,os;sys.path.insert(0,'n')
from clipes import *
R=[]
for k in sys.argv[2:]:
    T=np.load(f'c/{k}_f.npy');n=len(T);L=[]
    D=None
    if os.path.exists(f'c/{k}_e.npy'):T=np.load(f'c/{k}_e.npy')
    elif k in CH_:
        K=sorted(CH_[k]);E0=np.linalg.inv(mapa(ELI[k]));D=[mapa(CH_[k][j])@E0@np.linalg.inv(T[min(j,n-1)]) for j in K];T=np.array([np.array([[np.interp(j,K,[d[a,b] for d in D]) for b in range(3)] for a in range(3)])@T[j] for j in range(n)])
    for j in np.linspace(n*.07,n*.93,6).astype(int):
        x=cv2.resize(cv2.imread(f's/{k}/{j:03d}.png'),(1080,1920),interpolation=2);A=T[j]@mapa(ELI[k]);t=np.linspace(0,2*np.pi,90);p=(A@np.c_[np.cos(t),np.sin(t),np.ones(90)].T)[:2].T;cv2.polylines(x,[np.int32(p*16)],True,(0,255,0),1,16,4);c=A[:2,2];X,Y=int(np.clip(c[0]-200,0,680)),int(np.clip(c[1]-200,0,1520));y=x[Y:Y+400,X:X+400]
        for g in range(0,400,50):cv2.putText(y,str(X+g),(g,10),0,.35,(0,0,255),1);cv2.putText(y,str(Y+g),(0,g+10),0,.35,(0,0,255),1);cv2.line(y,(g,0),(g,400),(0,200,200),1) if g%100==0 else 0;cv2.line(y,(0,g),(400,g),(0,200,200),1) if g%100==0 else 0
        cv2.putText(y,f'{k} {j}',(150,390),0,.7,(255,0,0),2);L.append(y)
    R.append(np.hstack(L))
cv2.imwrite(sys.argv[1],np.vstack(R))
