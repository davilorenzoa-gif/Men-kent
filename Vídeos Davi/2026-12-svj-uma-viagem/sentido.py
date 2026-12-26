"""mede, em cada troca, se o movimento continua: velocidade de aproximação (zoom %/quadro) e de giro lateral (px/quadro) antes e depois do corte. python3 sentido.py video.mp4 t1 t2 ..."""
import cv2,sys,numpy as np
c=cv2.VideoCapture(sys.argv[1]);F=[]
while 1:
    o,a=c.read()
    if not o:break
    F.append(cv2.cvtColor(cv2.resize(a,(270,480),interpolation=cv2.INTER_AREA),6))
Y,X=np.mgrid[0:480,0:270].astype(np.float32);X-=135;Y-=240;D=cv2.DISOpticalFlow_create(1)
def mov(i):
    f=D.calc(F[i],F[i+1],None);g=cv2.magnitude(cv2.Sobel(F[i],5,1,0),cv2.Sobel(F[i],5,0,1));w=(g>np.percentile(g,60)).ravel()
    A=np.stack([X.ravel(),Y.ravel()],1)[w];z=np.linalg.lstsq(np.concatenate([np.c_[A[:,0],-A[:,1],np.ones(len(A)),np.zeros(len(A))],np.c_[A[:,1],A[:,0],np.zeros(len(A)),np.ones(len(A))]]),np.concatenate([f[...,0].ravel()[w],f[...,1].ravel()[w]]),rcond=None)[0];return z[0]*100,np.degrees(z[1]),z[2]*4
r=0
for t in map(float,sys.argv[2:]):
    k=int(round(t*60));k=max(range(max(1,k-3),min(len(F)-1,k+4)),key=lambda i:np.abs(F[i].astype(int)-F[i-1]).mean())
    a=np.median([mov(k-j) for j in(3,4,5)],0);b=np.median([mov(k+j) for j in(1,2,3)],0);i=int(np.argmax(np.abs(np.r_[a,b]).reshape(2,3)/[1,1,12],1)[0]);ok=a[i]*b[i]>0 or abs(b[i])<(.4,.4,5)[i];r+=ok
    print(f'{t:6.2f}s quadro {k}: zoom {a[0]:+5.1f} -> {b[0]:+5.1f} %/q | giro {a[1]:+5.1f} -> {b[1]:+5.1f} | lateral {a[2]:+5.0f} -> {b[2]:+5.0f} px/q  {"ok" if ok else "INVERTE em "+("zoom","giro","lateral")[i]}')
print(r,'de',len(sys.argv)-2,'continuam no mesmo sentido')
