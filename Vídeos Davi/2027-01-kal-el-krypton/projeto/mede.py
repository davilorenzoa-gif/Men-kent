import cv2,sys,numpy as np; from roteiro import *
v=cv2.VideoCapture(sys.argv[1]);F=[]
while 1:
    ok,f=v.read()
    if not ok:break
    F.append(np.float32(cv2.resize(f,(90,90),interpolation=3)))
F=np.array(F);d=np.abs(np.diff(F,axis=0)).mean((1,2,3));print(len(F))
for s in S[:-1]:
    a,b=int(np.ceil(s['t0']*60)),int(np.ceil(s['t1']*60));m=d[a:b-1];n=len(m);t=lambda x,y:round(float(m[int(n*x):max(int(n*y),int(n*x)+1)].mean()),1)
    g=F[a:b].mean(3);print(f"{s['n']:10s} {s['t0']:6.2f} dur {n/60:.2f} ini/meio/fim",t(0,.2),t(.35,.65),t(.8,1),'luz',np.percentile(g,[5,50,95]).round().astype(int).tolist(),'troca em',int(a+np.argmax(d[max(0,a-8):a+8])-7) if a else 0,'corte',a)
print('calma',d[30:int(14.3*60)].mean().round(2),'refrao',d[865:1740].mean().round(2)); q=[i+1 for i in range(45,1744) if d[i]<.25]; print('parados',len(q),q[:30])
