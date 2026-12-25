"""Do recorte (m/<plano>/NNNN.png) tira a caixa do carro em cada quadro e suaviza: centro x, base y e largura -> caixa.json"""
import cv2,glob,json,os,numpy as np
from scipy.signal import savgol_filter
R={}
for d in sorted(glob.glob('m/*')):
    n=os.path.basename(d);N=len(glob.glob(f'f/{n}/*.jpg'));K=[];V=[]
    for f in sorted(glob.glob(d+'/*.png')):
        m=(cv2.imread(f,0)>128).astype(np.uint8);h,w=m.shape;m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((5,5),np.uint8));k,l,s,_=cv2.connectedComponentsWithStats(m)
        if k<2:continue
        j=1+s[1:,4].argmax();m=l==j;c=np.where(m.sum(0)>h*.012)[0];r=np.where(m.sum(1)>w*.03)[0]
        if len(c)<9 or len(r)<9:continue
        K.append(int(os.path.basename(f)[:4]));V.append((c[0]/w,c[-1]/w,r[0]/h,r[-1]/h))
    if len(K)<6:continue
    V=np.array(V);med=np.array([np.median(V[max(0,i-2):i+3],0) for i in range(len(V))]);x=np.arange(N);A=np.stack([np.interp(x,K,med[:,j]) for j in range(4)],1);L=min(N//2*2-1,31)
    A=savgol_filter(A,L,2,axis=0);R[n]=A.round(5).tolist();print(n,N,len(K),'larg %.2f->%.2f'%(A[0,1]-A[0,0],A[-1,1]-A[-1,0]),'centro %.2f->%.2f'%(A[0,:2].mean(),A[-1,:2].mean()),'base %.2f->%.2f'%(A[0,3],A[-1,3]))
json.dump(R,open('caixa.json','w'))
