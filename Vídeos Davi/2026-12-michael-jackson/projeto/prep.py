# recorta o trecho de cada plano, tira quadro repetido e guarda (npz) + curva de tom e recorte de pessoa
import cv2,numpy as np,sys
from plano import S
cv2.setNumThreads(1)
for n in sys.argv[1:]:
    s=[x for x in S if x[0]==n][0]; a=int(min(k[1] for k in s[4]))-3; b=int(max(k[1] for k in s[4]))+4
    v=cv2.VideoCapture(f"pk/{s[3]}.mp4"); i=0; F=[]
    while i<b:
        ok=v.grab()
        if not ok: break
        if i>=a:
            f=v.retrieve()[1]
            if f.shape[0]>f.shape[1]: 
                y=(f.shape[0]-f.shape[1])//2; f=f[y:y+f.shape[1]]
            F.append(f)
        i+=1
    sm=[cv2.resize(f,(90,90),interpolation=3).astype(float) for f in F]; d=[np.abs(x-y).mean() for x,y in zip(sm,sm[1:])]; md=np.median(d)
    # posição real: quadros repetidos viram um só, tempo redistribuído
    ki=[0]+[j+1 for j in range(len(d)) if d[j]>.3*md+.05]; 
    np.savez(f"cl/{n}.npz",F=np.stack([F[j] for j in ki]),t=np.array(ki)+a); print(n,F[0].shape,len(F),"unicos",len(ki),"cortes",[a+j+1 for j in range(len(d)) if d[j]>max(10,5*md)])
