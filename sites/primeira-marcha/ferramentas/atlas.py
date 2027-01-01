import os;os.environ['OPENCV_IO_ENABLE_OPENEXR']='1'
import cv2,numpy as np
from PIL import Image
import OpenEXR
def lexr(p):
    c=OpenEXR.File(p).channels()
    return (c['RGB'].pixels if 'RGB' in c else np.dstack([c[k].pixels for k in 'XYZ'])).astype(np.float32)
N=['capim','pampa','fern','isl2','isl1a','isl1b','small','jac'];c=256
A=np.zeros((3*c,8*c,4),np.float32);M=np.zeros((3*c,8*c,3),np.float32);M[...]=(.5,.5,1)
for i,n in enumerate(N):
    for j,e in enumerate((4,38,78)):
        im=np.asarray(Image.open(f'imp/{n}_{e}.png')).astype(np.float32)/255
        nn=lexr(f'imp/{n}_{e}_n0001.exr')
        R=np.array(open(f'imp/{n}_{e}.txt').read().split(),float).reshape(3,3);nn=nn@R.T.astype(np.float32);nn[nn[...,2]<0]*=-1
        nn/=np.maximum(np.linalg.norm(nn,axis=-1,keepdims=True),1e-4)
        a=im[...,3:];rgb=im[...,:3]
        # dilata a cor pra fora do recorte
        w=(a>.3).astype(np.float32);col=rgb*w;k=cv2.GaussianBlur(w,(0,0),9)[...,None]+1e-4;blur=cv2.GaussianBlur(col,(0,0),9)/k
        rgb=np.where(w>0,rgb,blur);nb=cv2.GaussianBlur(nn*w,(0,0),9)/k;nn=np.where(w>0,nn,nb)
        cell=cv2.resize(np.dstack([rgb,np.clip(a*1.35,0,1)]),(c,c),interpolation=cv2.INTER_AREA);cn=cv2.resize(nn*.5+.5,(c,c),interpolation=cv2.INTER_AREA)
        A[j*c:j*c+c,i*c:i*c+c]=cell;M[j*c:j*c+c,i*c:i*c+c]=cn
Image.fromarray((A*255).astype('uint8')).save('atlas.webp',quality=82,method=6,exact=True)
Image.fromarray((np.clip(M,0,1)*255).astype('uint8')).resize((1024,384),Image.LANCZOS).save('atlas-n.webp',quality=74,method=6)
def t(s,o,z=512,q=72): Image.open(f'tex/{s}.jpg').convert('RGB').resize((z,z),Image.LANCZOS).save(o,quality=q,method=6)
t('rock_face_03_Diffuse','rocha.webp');t('forest_ground_04_Diffuse','chao.webp',384,66);t('concrete_floor_worn_001_Diffuse','pista.webp')
# ruido tileavel: R fbm largo, G fbm fino
rng=np.random.default_rng(3)
def fbm(o0):
    f=np.fft.fftfreq(256)*256;r=np.hypot(*np.meshgrid(f,f));r[0,0]=1
    s=np.fft.fft2(rng.standard_normal((256,256)))*r**-1.55*(r>=o0);x=np.fft.ifft2(s).real;x=(x-x.mean())/x.std();return np.clip(x*.2+.5,0,1)
Image.fromarray((np.dstack([fbm(2),fbm(7),fbm(2)])*255).astype('uint8')).save('ruido.webp',quality=80,method=6)
for f in ('atlas','atlas-n','rocha','chao','pista','ruido'): print(f,os.path.getsize(f+'.webp')//1000)
im=Image.open('atlas.webp');b=Image.new('RGB',im.size,(70,90,120));b.paste(im,(0,0),im);b.save('atlas.jpg')
