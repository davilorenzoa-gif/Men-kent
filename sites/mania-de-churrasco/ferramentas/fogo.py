"""Folhas de quadros do fogo (Mixkit 52304 e 48288, licença livre Mixkit). Só luminância: a cor vem da rampa no shader.
python3 fogo.py <pasta com os mp4> <saida tex/>"""
import sys,cv2,numpy as np
src,out=sys.argv[1:3]
def quadros(f,t0,fps,n,w,h):
    c=cv2.VideoCapture(f);F=c.get(5);r=[]
    for i in range(n):
        c.set(1,int((t0+i/fps)*F));ok,im=c.read();r.append(cv2.resize(im,(w,h),interpolation=cv2.INTER_AREA).max(2).astype(np.float32))
    return r
def folha(q,cols,nome,ql):
    h,w=q[0].shape;L=[np.hstack(q[i:i+cols]) for i in range(0,len(q),cols)]
    im=np.clip((np.vstack(L)-10)*255/245,0,255).astype(np.uint8);cv2.imwrite(f'{out}/{nome}.webp',im,[cv2.IMWRITE_WEBP_QUALITY,ql]);print(nome,im.shape)
N,E=36,8
q=quadros(f'{src}/52304.mp4',5,12,N+E,340,192)
for k in range(E):          # emenda: o fim entra no começo
    a=(k+1)/(E+1);q[k]=q[k]*a+q[N+k]*(1-a)
folha(q[:N],6,'fogo',58)
folha(quadros(f'{src}/48288.mp4',.55,7.5,25,400,225),5,'bola',52)
