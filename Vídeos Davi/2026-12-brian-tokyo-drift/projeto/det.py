import cv2,numpy as np,sys
# det.py saida k:a:b:passo ...  (recorte quadrado do meio, sem tarja)
o=[];W=163
for s in sys.argv[2:]:
    k,a,b,p=s.split(":")[:4]; c=cv2.VideoCapture(f"pk/{k}.mp4"); c.set(1,int(a)); R=[]
    for i in range(int(a),int(b)):
        ok,f=c.read()
        if not ok: break
        if (i-int(a))%int(p): continue
        h,w=f.shape[:2]; 
        if w==1920: f=f[132:948]
        elif k=="fe2": f=f[500:1395,95:990]
        h,w=f.shape[:2]; f=cv2.resize(f,(int(w*126/h),126),interpolation=3); cv2.putText(f,f"{k}{i}",(3,12),0,.4,(0,255,0),1); R.append(f)
    n=max(1,1960//R[0].shape[1])
    while len(R)%n: R.append(R[0]*0)
    for j in range(0,len(R),n): r=np.hstack(R[j:j+n]); o.append(np.pad(r,((0,2),(0,1960-r.shape[1]),(0,0))))
cv2.imwrite(sys.argv[1],np.vstack(o))
