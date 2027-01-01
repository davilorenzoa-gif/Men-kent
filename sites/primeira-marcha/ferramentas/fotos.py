import cv2,numpy as np,json
from PIL import Image
D='/home/user/Men-kent/sites/primeira-marcha/fotos/';im=lambda a:Image.fromarray(a[...,::-1].clip(0,255).astype('u1'))
a=cv2.imread('g13.jpg');H,W=a.shape[:2]
# postes: miolo branco estourado
m=(a.min(2)>150).astype('u1');m[:200]=0;n,_,st,ce=cv2.connectedComponentsWithStats(m);P=[(ce[i][0],ce[i][1],st[i][4]) for i in range(1,n) if st[i][4]>=5];P.sort(key=lambda p:-p[1]);print(len(P))
# mapa de tempo: cada ponto acende com o poste que manda nele, de baixo pra cima
w,h=480,320;y,x=np.mgrid[0:h,0:w]*4.;num=np.zeros((h,w));den=num+1e-9
best=np.full((h,w),9.)
for i,(px,py,_) in enumerate(P):
    d=np.hypot(x-px,(y-py)*1.25);best=np.minimum(best,i/len(P)*.8+d/900)
best=cv2.GaussianBlur((best.clip(0,1.3)/1.3*255).astype('f'),(0,0),1.5);Image.fromarray(best.astype('u1')).save(D+'noite-t.webp',quality=90)
f=a.astype('f')/255;l=f.mean(2,keepdims=True);ceu=np.clip((f[...,0]-f[...,2]-.03)/.06,0,1).astype('f');ceu[700:]=0;ceu=cv2.GaussianBlur(ceu,(0,0),3)[...,None];chao=np.minimum(l,.16)*np.array([.34,.22,.15])+np.array([.016,.010,.007]);ap=f*ceu+chao*(1-ceu)
im(ap*255).save(D+'noite-apagada.webp',quality=78,method=6)
b=im(ap*255).crop((430,0,1060,1280));b.save(D+'noite-apagada-c.webp',quality=74,method=6)
for k,s,q in(('noite','g13.jpg',80),('vale','g1.jpg',80),('curva','p25.png',82),('mirante','p17.png',82),('nuvem','g18.jpg',80)):
    i=cv2.imread(s)
    if k=='mirante': # tira o roxo da câmera
        f=i.astype('f');f*=np.array([1.0,1.045,.975]);i=f
    im(i).save(D+k+'.webp',quality=q,method=6);d=cv2.imread(f'd-{k}.png',0);Image.fromarray(cv2.GaussianBlur(d,(0,0),1.2)).save(D+k+'-d.webp',quality=70)
