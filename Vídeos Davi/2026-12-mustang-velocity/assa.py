# assa os quadros ja graduados: assa.py escala(0.5|1.5) arquivos...
import sys,os;sys.path.insert(0,'k')
import cv2,numpy as np
from cor import cor,liso,Yl
cv2.setNumThreads(1)
import json;PL=json.load(open('k/placa.json'));q=float(sys.argv[1]);d='k/gp' if q<1 else 'k/g';os.makedirs(d,exist_ok=True)
for f in sys.argv[2:]:
    n=os.path.basename(f)[:-4];g=f'{d}/{n}.jpg'
    if os.path.exists(g):continue
    a=cv2.imread(f'k/u/{n}.jpg') if q>1 and os.path.exists(f'k/u/{n}.jpg') else cv2.imread(f'k/s/{n}.png');sz=(int(1080*q),int(1920*q));a=cv2.resize(a,sz,interpolation=3) if a.shape[1]!=sz[0] else a
    if n[:2]=='09':a=cv2.convertScaleAbs(a,alpha=1.45)
    if n[:2] in PL:                         # placa vira azul escuro, igual a personalizada da referencia
        j=int(n[3:]);X,Y,LL,AA=[np.polyval(c,j) for c in PL[n[:2]]];z=np.zeros(a.shape[:2],np.float32);x0,y0,x1,y1=[int(v*q) for v in(X-5,Y-5,X+LL+5,Y+AA+5)] if q>1 or 1 else 0
        cv2.rectangle(z,(x0,y0),(x1,y1),1.,-1);z=cv2.GaussianBlur(z,(0,0),2*q)[...,None]
        c=np.linspace(26,12,a.shape[0],dtype=np.float32)[:,None,None];a=(a*(1-z)+(c+a*.03)*z).astype(np.uint8)
    m=cv2.imread(f'k/k/{n}.png',0)
    if n[:2]=='06':
        s=cv2.imread(f'k/s/{n}.png').astype(np.float32)/255;s=cv2.GaussianBlur(s,(0,0),3);L=s@Yl;y=np.linspace(0,1,1920)[:,None]
        z=((L<.50)&(y>.50)&(s.max(2)-s.min(2)<.14)).astype(np.uint8);z=cv2.morphologyEx(z,cv2.MORPH_OPEN,np.ones((25,25)));k,lb,st,_=cv2.connectedComponentsWithStats(z)
        if k>1:z=(lb==1+st[1:,4].argmax()).astype(np.uint8);z=cv2.morphologyEx(z,cv2.MORPH_CLOSE,np.ones((61,61)))
        u=np.maximum(m>128,z).astype(np.uint8)
        for r in range(int(1920*.585),1920):        # abaixo do aerofolio e tudo lataria, da borda esquerda ate o fim
            c=np.flatnonzero(u[r])
            if len(c):z[r,c[0]:]=1
        m=np.maximum(m,cv2.GaussianBlur(z.astype(np.float32),(0,0),3)*255)
    M=cv2.resize(cv2.erode(m.astype(np.float32),np.ones((5,5))),sz,interpolation=1)/255;M=np.clip((M-.30)/.65,0,1).astype(np.float32)
    cv2.imwrite(g,(cor(a,M)*255).astype(np.uint8),[1,95])
    if n[:2]=='06':cv2.imwrite(f'{d}/{n}_m.png',(M*255).astype(np.uint8))
