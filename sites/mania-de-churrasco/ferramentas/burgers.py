"""Recorta os burgers das fotos oficiais ampliadas (grabCut). Uso: python3 burgers.py <fotos/> <img/>"""
import cv2,numpy as np,glob,sys
from PIL import Image
E,S=sys.argv[1:3]  # pasta das fotos 1680x840, pasta de saida
from concurrent.futures import ProcessPoolExecutor as P
def f(p):
    im=cv2.imread(p);h,w=im.shape[:2];s=cv2.resize(im,(w//2,h//2),interpolation=cv2.INTER_AREA);H,W=s.shape[:2]
    m=np.full((H,W),cv2.GC_PR_BGD,np.uint8);n=p.split('/')[-1][:-4]
    r={'b-crispy':(105,10,330,205),'b-salad':(105,12,330,205),'b-cheese':(115,20,340,205),'b-bacon':(100,12,330,205),'b-bbq':(95,8,335,205),'b-egg':(100,10,310,200),'b-onion':(100,5,320,205),'b-classico':(100,10,320,205)}[n]
    a,b,c,d=[int(v*2) for v in r]
    m[:]=cv2.GC_BGD;m[b:d,a:c]=cv2.GC_PR_FGD
    cx=(a+c)//2;cv2.ellipse(m,(cx,b+(d-b)//2),(int((c-a)*.36),int((d-b)*.36)),0,0,360,cv2.GC_FGD,-1)
    cv2.grabCut(s,m,None,np.zeros((1,65)),np.zeros((1,65)),6,cv2.GC_INIT_WITH_MASK)
    M=((m==1)|(m==3)).astype(np.uint8)*255;M=cv2.morphologyEx(M,cv2.MORPH_OPEN,np.ones((9,9)));k,l,st,_=cv2.connectedComponentsWithStats(M);M=(l==1+st[1:,4].argmax()).astype(np.uint8)*255;M=cv2.morphologyEx(M,cv2.MORPH_CLOSE,np.ones((15,15)))
    M=cv2.GaussianBlur(cv2.resize(M,(w,h),interpolation=cv2.INTER_CUBIC),(0,0),4).astype(float);M=np.clip((M-140)*3.2,0,255).astype(np.uint8)
    ys,xs=np.where(M>4);o=np.dstack([im[:,:,::-1],M])[ys.min():ys.max()+1,xs.min():xs.max()+1]
    o=o[:int(len(o)*{'b-classico':.92,'b-salad':.985}.get(n,1))];i=Image.fromarray(o);i=i.resize((600,round(600*i.height/i.width)),Image.LANCZOS);i.save(f'{S}/{n}.webp',quality=80,method=6)
list(P(4).map(f,glob.glob(E+'/b-*.jpg')))
