# folha: referencia em cima, nosso embaixo, mesmos tempos
import cv2,numpy as np,sys
o,arq,t0,t1,n=sys.argv[1],sys.argv[2],float(sys.argv[3]),float(sys.argv[4]),int(sys.argv[5])
R=cv2.VideoCapture('k/ref.mp4');M=cv2.VideoCapture(arq);fm=M.get(5);T=np.arange(t0,t1-1e-6,1/30.)[:int(sys.argv[6]) if len(sys.argv)>6 else None]
def pega(v,f):v.set(1,f);k,a=v.read();return cv2.resize(a,(118,210),interpolation=3) if k else np.zeros((210,118,3),np.uint8)
L=[]
for t in T:
    a=np.vstack([pega(R,round(t*30)),pega(M,round(t*fm)+(1 if fm>45 else 0))]);cv2.putText(a,f'{t:.2f}',(3,13),0,.42,(0,0,0),3);cv2.putText(a,f'{t:.2f}',(3,13),0,.42,(0,255,255),1);L.append(a)
while len(L)%n:L.append(L[0]*0)
cv2.imwrite(o,np.vstack([np.hstack(L[i:i+n]) for i in range(0,len(L),n)]),[1,90])
