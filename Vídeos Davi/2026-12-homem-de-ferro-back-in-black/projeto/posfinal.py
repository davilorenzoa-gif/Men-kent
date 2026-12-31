import cv2,numpy as np,json
from entrada import cor,COR,P
R=json.load(open("caminhos3d.json"));cap=cv2.VideoCapture("homem-de-ferro-back-in-black.mp4");al={}
for n,v in R.items():
    if COR.get(n)=='r':
        for d in(0,1,3,8): al.setdefault(v[0]+d,[]).append(n)
q=0
while 1:
    ok,f=cap.read(); q+=1
    if not ok: break
    if q in al:
        m=np.zeros((1080,1920),np.uint8); o=cv2.imread(f"rp/{q:04d}.jpg")
        for n in al[q]:
            import edit; M=edit.matriz(n,q); m=cv2.dilate((cv2.warpAffine(np.load(f"pl3/{n}.npy"),M,(1920,1080))>99).astype(np.uint8),np.ones((61,61)))
            a,b=cor(o,'r')*m,cor(f,'r')*m; bx=lambda z:[int(np.percentile(w,p)) for w in np.where(z)[::-1] for p in(2,98)] if z.sum()>300 else None
            print(n,q,"orig",bx(a),"nosso",bx(b))
