import cv2,numpy as np
from scipy.ndimage import binary_fill_holes
N=['1628840042765','1595854341625','1593560708920','1604382354936','1552539618','1594007654729']
enc={'1628840042765':.955,'1595854341625':.985,'1593560708920':.985,'1604382354936':.985,'1552539618':.985,'1594007654729':.985}
tiles=[]
for n in N:
    im=cv2.imread(f'cut/{n}.jpg');a=cv2.imread(f'cut/{n}.png',-1)
    H,W=im.shape[:2]
    if a.shape[:2]!=(H,W):
        # recorte vem cortado: acha por template
        r=cv2.matchTemplate(im,a[:,:,:3],cv2.TM_SQDIFF,mask=(a[:,:,3]>250).astype(np.uint8)*255) ;_,_,(x,y),_=cv2.minMaxLoc(r)
        m=np.zeros((H,W),np.uint8);m[y:y+a.shape[0],x:x+a.shape[1]]=a[:,:,3]
    else:m=a[:,:,3]
    m=binary_fill_holes(m>120).astype(np.uint8)
    K=int(min(H,W)*.16)|1;m=cv2.morphologyEx(cv2.copyMakeBorder(m,K,K,K,K,0),cv2.MORPH_OPEN,cv2.getStructuringElement(2,(K,K)))[K:-K,K:-K]
    c=max(cv2.findContours(m.copy(),0,1)[0],key=cv2.contourArea)[:,0].astype(np.float32)
    for _ in range(5):
        (cx,cy),(d1,d2),an=cv2.fitEllipse(c)
        t=np.deg2rad(an);q=(c-[cx,cy])@np.array([[np.cos(t),-np.sin(t)],[np.sin(t),np.cos(t)]])
        r=np.hypot(q[:,0]/d1*2,q[:,1]/d2*2);c=c[abs(r-np.median(r))<.045]
    if n=='1604382354936': cy-=31;d2*=.93;cx-=2;d1*=.99
    print(n,round(cx),round(cy),round(d1),round(d2),len(c))
    big=cv2.imread(f'g/{n}.jpg');f=big.shape[1]/W
    S=1500;yy,xx=np.mgrid[0:S,0:S];u=(xx-S/2)/(S/2)*1.02;v=(yy-S/2)/(S/2)*1.02
    # circulo -> elipse, sem girar a foto
    R=np.array([[np.cos(t),-np.sin(t)],[np.sin(t),np.cos(t)]]);M=R@np.diag([d1/2,d2/2])@R.T*enc[n]
    mx=(M[0,0]*u+M[0,1]*v+cx).astype(np.float32);my=(M[1,0]*u+M[1,1]*v+cy).astype(np.float32)
    o=cv2.remap(big,mx*f,my*f,cv2.INTER_LANCZOS4)
    if n=='1628840042765':
        h=cv2.cvtColor(o,cv2.COLOR_BGR2HSV).astype(np.float32);g=np.clip((h[...,0]-20)/12,0,1)*np.clip((110-h[...,0])/12,0,1);h[...,0]=h[...,0]*(1-g)+15*g;h[...,1]=h[...,1]*(1-g)+np.maximum(h[...,1],95)*g;o=cv2.cvtColor(np.clip(h,0,255).astype(np.uint8),cv2.COLOR_HSV2BGR)
    mm=cv2.remap(cv2.GaussianBlur(m*255,(0,0),1.5),mx,my,1)
    rr=np.hypot(u,v);al=np.clip((1-rr)*S*.5/1.5,0,1)*np.clip((mm/255.-.3)*2.2,0,1)
    out=np.dstack([o,(al*255).astype(np.uint8)]);cv2.imwrite(f'cut/p_{n}.png',out)
    b=np.full((S,S,3),(90,140,190),np.uint8);tiles.append(cv2.resize((o*al[...,None]+b*(1-al[...,None])).astype(np.uint8),(500,500)))
cv2.imwrite('limpas.jpg',np.vstack([np.hstack(tiles[:3]),np.hstack(tiles[3:])]))
