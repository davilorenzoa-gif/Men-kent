import cv2,os,sys,glob,numpy as np
from plano import C
for k in sys.argv[1:] or C:
    n,a,b,cx,_,u=C[k]; os.makedirs(f"cl/{k}",exist_ok=True); [os.remove(f) for f in glob.glob(f"cl/{k}/*")]; R=[]
    up=sorted(glob.glob(f"../e5/up/{u}/*.jpg")) if u else []
    if u and not up: up=sorted(glob.glob(f"../e5/cl/{u}/*.png"))
    if up: R=[cv2.imread(f) for f in up][:28]
    else:
        c=cv2.VideoCapture(f"../e5/pk/{n}.mp4"); c.set(1,a); p=None
        for i in range(a,b+1):
            f=c.read()[1]; h=f.shape[0]
            if n in("mc1","audr","bridge","pink"): f=f[int(h*.125):int(h*.835)]
            if n=="f7": f=f[138:942]
            if n=="kai": f=f[100:708] if k not in("branca",) else f[40:648]
            if p is not None and np.abs(f.astype(int)-p).mean()<.45: continue
            p=f.astype(int); R.append(f)
    # fica so com o maior trecho sem corte
    t=[cv2.resize(f,(64,36),interpolation=3).astype(float) for f in R]; D=np.array([0]+[np.abs(t[i]-t[i-1]).mean() for i in range(1,len(t))]); q=[0]+[i for i in range(1,len(t)) if D[i]>max(16,4.5*np.median(D[max(1,i-6):i+7]))]+[len(R)] if k not in("r34","veloc","salto","faisca","verde") else [0,len(R)]
    i=int(np.argmax(np.diff(q))); print(k,"cortes",q); R=R[q[i]:q[i+1]]
    if k=="faisca": R=R[:10]
    for j,f in enumerate(R):
        h,w=f.shape[:2]; tw=min(int(h*16/9),w); th=int(tw*9/16); x=int(min(max(cx*w-tw/2,0),w-tw)); y=(h-th)//2
        cv2.imwrite(f"cl/{k}/{j:03d}.jpg",cv2.resize(f[y:y+th,x:x+tw],(1920,1080),interpolation=4 if tw<1920 else 3),[1,96])
    print(k,len(R),(tw,th))
