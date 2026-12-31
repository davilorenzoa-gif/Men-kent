import cv2,numpy as np,sys
# folha de contato: um quadro a cada p, com numero
k,p,cw=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); c=cv2.VideoCapture(f"pk/{k}.mp4"); R=[];i=0;pg=0
def salva(R,pg):
    n=1960//cw
    while len(R)%n: R.append(R[0]*0)
    cv2.imwrite(f"cat_{k}_{pg}.jpg",np.vstack([np.hstack(R[j:j+n]) for j in range(0,len(R),n)]),[1,80])
while c.grab():
    if i%p==0:
        f=c.retrieve()[1]; h,w=f.shape[:2]; t=cv2.resize(f,(cw,int(cw*h/w)),interpolation=3); R.append(cv2.putText(t,str(i),(3,12),0,.42,(0,255,0),1))
        if len(R)==(1960//cw)*max(1,1700//t.shape[0]): salva(R,pg); R=[];pg+=1
    i+=1
if R: salva(R,pg)
