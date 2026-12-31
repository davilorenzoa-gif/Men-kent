import cv2,numpy as np,sys,os
sys.path[:0]=[os.path.abspath("."),os.path.abspath("..")]; from plano import S,SS
sys.argv=[sys.argv[0],"2"]+sys.argv[1:]; os.chdir(".."); import esr
for n in sys.argv[2:]:
    s=[x for x in S if x[0]==n][0]; a=int(min(k[1] for k in s[4]))-1; b=int(max(k[1] for k in s[4]))+2; v=cv2.VideoCapture(f"pk/{s[3]}.mp4"); i=0; F=[]
    K=s[4]; fora=lambda i:not any(K[j][1]-1.5<=i<=K[j+1][1]+1.5 for j in range(0,len(K)-1) if K[j+1][0]-K[j][0]>2)
    while i<b:
        if not v.grab(): break
        if i>=a and not fora(i): F.append((i,v.retrieve()[1]))
        i+=1
    m=[cv2.resize(f,(90,90),interpolation=3).astype(float) for _,f in F]; d=[np.abs(x-y).mean() for x,y in zip(m,m[1:])]; md=np.median(d); ki=[0]+[j+1 for j in range(len(d)) if d[j]>.3*md+.05]
    O=np.lib.format.open_memmap(f"v2/cl/{n}.npy","w+",np.uint8,(len(ki),SS,SS,3))
    for j,k in enumerate(ki):
        f=F[k][1]; g=esr.sr(cv2.resize(f,(720,720),interpolation=3)); g=cv2.resize(g,(SS,SS),interpolation=3).astype(np.float32); o=cv2.resize(f,(SS,SS),interpolation=cv2.INTER_CUBIC).astype(np.float32); O[j]=np.clip(g*.85+o*.15,0,255)
        print(n,j,len(ki),flush=True) if j%10==0 else 0
    np.save(f"v2/cl/{n}_t.npy",np.array([F[k][0] for k in ki])); print("PRONTO",n,len(ki),flush=True)
