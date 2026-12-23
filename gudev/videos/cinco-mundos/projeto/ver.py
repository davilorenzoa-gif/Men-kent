# folha rápida dos EXR de teste: python3 ver.py <saida.png> <colunas> arquivos...
import os,OpenEXR
def lê(f):
    c=OpenEXR.File(f).channels();a=c.get('RGB',c.get('RGBA')).pixels.astype('f4') if ('RGB' in c or 'RGBA' in c) else __import__('numpy').stack([c[k].pixels for k in 'RGB'],-1);return a[...,2::-1]
import cv2,sys,numpy as np
def tom(a):a=np.maximum(a,0)*.9;return np.clip((a*(2.51*a+.03))/(a*(2.43*a+.59)+.14),0,1)**(1/2.2)
o,c=sys.argv[1],int(sys.argv[2]);I=[]
for f in sys.argv[3:]:
    a=tom(lê(f));a=(cv2.resize(a,(360,640),interpolation=cv2.INTER_AREA)*255).astype('u1').copy();cv2.putText(a,os.path.basename(f)[:-4],(8,20),0,.5,(255,255,255),1);I.append(a)
while len(I)%c:I.append(I[0]*0)
cv2.imwrite(o,np.vstack([np.hstack(I[i:i+c]) for i in range(0,len(I),c)]))
