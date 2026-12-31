import cv2,numpy as np,shutil,os
if not os.path.exists("mb/B7o"): shutil.copytree("mb/B7","mb/B7o")
im=lambda i:np.uint8(255*(cv2.imread(f"cl/B7/{i:03d}.jpg",0)/255.)**.5); M={i:cv2.imread(f"mb/B7o/{i:03d}.png",0) for i in range(6,33)}
X,Y=np.meshgrid(np.arange(1080,dtype=np.float32),np.arange(1080,dtype=np.float32)); o=[]
for i,js in ((7,[8]),(6,[7]),(10,[9]),(11,[12]),(13,[12,14]),(17,[16]),(19,[20])):
    m=M[i].copy()
    for j in js:
        f=cv2.DISOpticalFlow_create(2).calc(im(i),im(j),None); w=cv2.remap(M[j],X+f[...,0],Y+f[...,1],1); w[:,:640]=0; w[800:]=0; m=np.maximum(m,w)
    m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((9,9))); m=cv2.medianBlur(m,9); m=np.maximum(m,M[i]*(X<700)).astype(np.uint8); M[i]=m; cv2.imwrite(f"mb/B7/{i:03d}.png",m)
for i in (6,7,8,10,11,12,13,14,17,18,19,20):
    a=cv2.imread(f"cl/B7/{i:03d}.jpg"); a=np.uint8(255*(a/255.)**.55); a[M[i]<128]=(a[M[i]<128]*.4+np.array([0,0,150])).clip(0,255); o.append(cv2.putText(cv2.resize(a[:700,540:],(300,389)),str(i),(4,20),0,.7,(0,255,0),1))
cv2.imwrite("mao.jpg",np.vstack([np.hstack(o[:6]),np.hstack(o[6:])]))
