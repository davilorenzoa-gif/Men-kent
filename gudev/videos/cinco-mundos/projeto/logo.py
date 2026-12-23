# contornos do logo (img/logo.png) -> img/contornos.json, pro Blender extrudar
import cv2,json,numpy as np
im=cv2.imread('img/logo.png',-1);al=im[...,3];h=im[...,2].astype(int)-im[...,0];H,W=al.shape;R={'W':W,'H':H}
for n,ms in(('claro',(al>127)&(h<=60)),('laranja',(al>127)&(h>60))):
    g=cv2.GaussianBlur((ms*255).astype('u1'),(0,0),2);cs,_=cv2.findContours((g>127).astype('u1'),cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE);R[n]=[]
    for co in cs:
        if cv2.contourArea(co)<60:continue
        a=co[:,0].astype(float);a=np.stack([np.convolve(np.r_[a[-4:,i],a[:,i],a[:4,i]],np.ones(9)/9,'valid') for i in(0,1)],1);R[n].append(a[::4].round(2).tolist())
json.dump(R,open('img/contornos.json','w'));print({k:len(v) for k,v in R.items() if k in('claro','laranja')})
