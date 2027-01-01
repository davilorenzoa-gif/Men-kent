import numpy as np
from PIL import Image
# copas vistas de cima, ladrilho de 64 m: cor (luminância+matiz), altura/sombra no alfa; normal em outro arquivo
rng=np.random.default_rng(11);Z=1024;m=64
A=np.asarray(Image.open('atlas.webp').convert('RGBA')).astype(np.float32)/255;Nn=np.asarray(Image.open('atlas-n.webp').resize((2048,768),Image.BICUBIC).convert('RGB')).astype(np.float32)/255*2-1
C=np.zeros((Z,Z,3),np.float32)+np.array([.10,.13,.05]);H=np.zeros((Z,Z),np.float32);N=np.zeros((Z,Z,3),np.float32);N[...,2]=1
L=[]
for i in range(620): L.append((rng.uniform(1.6,4.6),rng.random()*Z,rng.random()*Z,rng.choice([3,4,5,6,7])))
L.sort()
for R,x,y,v in L:
    px=int(R*2*Z/m);a=rng.integers(0,4);f=rng.random()<.5
    cel=A[512:768,v*256:v*256+256];cn=Nn[512:768,v*256:v*256+256]
    im=np.asarray(Image.fromarray((cel*255).astype('uint8')).resize((px,px),Image.LANCZOS)).astype(np.float32)/255;nn=np.dstack([np.asarray(Image.fromarray(cn[...,k]).resize((px,px),Image.BILINEAR)) for k in range(3)])
    im=np.rot90(im,a);nn=np.rot90(nn,a).copy();
    for _ in range(a): nn[...,0],nn[...,1]=-nn[...,1].copy(),nn[...,0].copy()
    if f: im=im[:,::-1];nn=nn[:,::-1].copy();nn[...,0]*=-1
    yy,xx=np.mgrid[0:px,0:px];r=np.hypot(xx/px-.5,yy/px-.5)*2;dom=np.sqrt(np.clip(1-r*r*.9,0,1));h=R*(1+.9*dom)
    ix=(int(x)+xx)%Z;iy=(int(y)+yy)%Z;w=(im[...,3]>.35)&(h>H[iy,ix])
    t=np.array([1,1,1])*rng.uniform(.72,1.3)*np.array([rng.uniform(.9,1.2),1,rng.uniform(.75,1.05)])
    # domo + normal das folhas; borda escurece
    dn=np.dstack([(xx/px-.5)*1.7,-(yy/px-.5)*1.7,np.full_like(r,.8)]);q=nn*.55+dn;q/=np.linalg.norm(q,axis=-1,keepdims=True)
    c=im[...,:3]/np.maximum(im[...,:3].mean((0,1)),.01)*np.array([.30,.36,.16])
    C[iy[w],ix[w]]=(c*t*(.50+.60*dom)[...,None])[w];H[iy[w],ix[w]]=h[w];N[iy[w],ix[w]]=q[w]
occ=np.clip(H/7.5,0,1)
print('cobertura',(H>0).mean(),C.mean((0,1)))
O=np.dstack([np.clip(C*1.25,0,1)])
Image.fromarray((O*255).astype('uint8')).resize((768,768),Image.LANCZOS).save('copas.webp',quality=70,method=6)
Image.fromarray((np.clip(np.dstack([N[...,0]*.5+.5,N[...,1]*.5+.5,occ]),0,1)*255).astype('uint8')).resize((512,512),Image.LANCZOS).save('copas-n.webp',quality=66,method=6)
import os;print([os.path.getsize(f)//1000 for f in('copas.webp','copas-n.webp')]);Image.open('copas.webp').convert('RGB').save('t/copas.jpg')
