import cv2,numpy as np,sys
A=dict(o1=("mc1",580),o2=("mc1",616),o3=("mc1",425),o4=("mc1",375),o5=("mc1",645),r1=("mc1",706),r2=("mc1",730),r3=("win",555),r4=("win",1300),r5=("mc1",898),r6=("mc1",2184),r7=("mc1",952),r8=("mc1",3100),r9=("win",1605),s1=("win",1490),s2=("ten",470),s3=("ten",560),s4=("f7",5700),s5=("fq",370),s6=("mc1",1945),s7=("mc1",1495),s8=("mc1",2385),
i1=("fq",6110),i2=("fq",7430),i3=("f7",5280),i4=("f7",5640),i5=("f7",5160),i6=("f7",1385),i7=("f7",1205),i8=("fq",7560),j0=("f7",5220),
j1=("f7",5460),j2=("f7",4390),j3=("f7",4500),j4=("f7",6070),j5=("f7",6190),j6=("f7",6245),j7=("f7",6560),j8=("f7",3910))
n=int(sys.argv[1]); cv2.setNumThreads(1)
for k in list(A)[n::4]:
    p,c=A[k]; v=cv2.VideoCapture(f"../e5/pk/{p}.mp4"); a=max(0,c-45); v.set(1,a); F=[]
    for i in range(90):
        ok,f=v.read()
        if not ok: break
        h=f.shape[0]; F.append(f if p=="fq" else f[int(.13*h):int(.83*h)])
    s=[cv2.resize(f,(64,36),interpolation=3).astype(float) for f in F]; d=np.array([0]+[np.abs(s[i]-s[i-1]).mean() for i in range(1,len(s))]); m=c-a; L=m; t=max(9,5*np.median(d))
    while L>0 and d[L]<t: L-=1
    R=m+1
    while R<len(F) and d[R]<t: R+=1
    print(k,p,a+L,a+R-1); T=[]
    for i in np.linspace(L,R-1,7).astype(int): x=cv2.resize(F[i],(280,130)); [cv2.line(x,(q*28,122),(q*28,130),(0,255,255),1) for q in range(1,10)]; T.append(cv2.putText(x,f"{k} {a+i}",(3,14),0,.45,(0,255,0),1))
    cv2.imwrite(f"t_{k}.jpg",np.hstack(T))
