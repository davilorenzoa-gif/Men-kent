import cv2,sys,numpy as np
def E(p):
    c=cv2.VideoCapture(p);a=None;r=[0]
    while 1:
        o,f=c.read()
        if not o:break
        f=cv2.resize(f,(135,240),interpolation=cv2.INTER_AREA).astype(np.float32)
        if a is not None:r.append(np.abs(f-a).mean())
        a=f
    return np.array(r)
B=[.13,.28,.47,.61,.73,.83,.96,1.98]+[14.49-.5135*n for n in range(20,-1,-1)]
R=[E(p) for p in sys.argv[1:]]
for b in B:
    l=f'{b:6.2f}'
    for e in R:
        k=int(round(b*60));w=e[max(1,k-7):k+8];i=int(np.argmax(w));l+=f' | pico {(max(1,k-7)+i)/60*1000-b*1000:+5.0f} ms  forca {w.max()/np.median(e[max(1,k-20):k+21]):4.1f}x'
    print(l)
for p,e in zip(sys.argv[1:],R):print(p,'parados',int((e[1:870]<.15).sum()))
