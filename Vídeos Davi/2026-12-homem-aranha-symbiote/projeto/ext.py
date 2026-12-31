import cv2,os,sys
from plano import P
for k,(a,b,n,i,j,p) in P.items():
    if n!=sys.argv[1]: continue
    os.makedirs(f"cl/{k}",exist_ok=True); c=cv2.VideoCapture(f"pk/{n}.mp4"); q=0
    while q<=j:
        if not c.grab(): break
        if q>=i and (q-i)%p==0:
            f=c.retrieve()[1]
            if n=="bully": f=f[int(f.shape[0]*.336):int(f.shape[0]*.664)]
            if n=="nat": f=f[186:895,186:893]
            cv2.imwrite(f"cl/{k}/{(q-i)//p:03d}.jpg",f,[1,97])
        q+=1
