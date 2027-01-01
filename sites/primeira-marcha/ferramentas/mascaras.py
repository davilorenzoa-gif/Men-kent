# das texturas do modelo tira: pintura (máscara), cromo, e uma cor neutra; tudo em numpy
import cv2,numpy as np
for i,k in enumerate(['','_1','_2','_3']):
    a=cv2.imread(f'tex-Beetle_Fusca_Version_1_base_color{k}.png.png',-1);rgb=a[...,:3][...,::-1].astype('f')/255
    M=rgb.max(2);m=rgb.min(2);d=M-m;s=d/(M+1e-6);r,g,b=rgb[...,0],rgb[...,1],rgb[...,2]
    h=np.where(M==r,((g-b)/(d+1e-6))%6,np.where(M==g,(b-r)/(d+1e-6)+2,(r-g)/(d+1e-6)+4))/6
    ss=lambda a,b,x:np.clip((x-a)/(b-a),0,1)
    te=ss(.22,.36,s)*ss(.43,.47,h)*(1-ss(.56,.6,h))*(1-ss(.82,.9,M)); cz=(1-ss(.06,.12,s))*ss(.55,.62,M)*(1-ss(.86,.92,M))
    p=np.maximum(te,cz) if i==0 else te; cr=(1-ss(.1,.2,s))*ss(.6,.72,M)*(0 if i==0 else 1)
    cv2.imwrite(f'pm{i}.png',(np.dstack([p*0,cr,p])*255).astype('u1')); print(i,a.shape,round(float(p.mean()),3),round(float(cr.mean()),3),None if a.shape[2]<4 else np.unique(a[...,3]//32,return_counts=True))
e=cv2.imread('hd.exr',-1)if False else None
