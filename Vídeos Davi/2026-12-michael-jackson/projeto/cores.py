import cv2,numpy as np
v=cv2.VideoCapture("../r6.mp4"); F=[v.read()[1] for _ in range(310)]; T=[1,4,10,18,28,40,52,64,75,84,91,96,99]; D={}
for n,qs,x in(("mira",range(20,150,10),.46),("azul",range(245,308,6),.47)):
    A=np.load(f"cl/{n}.npy",mmap_mode="r"); X=int(x*1440-540); s=np.concatenate([cv2.resize(np.array(A[i])[510:1400,X:X+1080],(180,150),interpolation=3).reshape(-1,3) for i in np.linspace(3,len(A)-4,10).astype(int)]).astype(float)
    r=np.concatenate([cv2.resize(F[q][330:872,24:696],(180,150),interpolation=3).reshape(-1,3) for q in qs]).astype(float)
    m=np.stack([s[:,0]*.45+s[:,1]*.55,s[:,1]*.9+s[:,2]*.1,s[:,1]*.72+s[:,2]*.28],1)
    for c in range(3): D[f"{n}{c}x"],D[f"{n}{c}y"]=np.percentile(m[:,c],T),np.percentile(r[:,c],T); print(n,c,D[f"{n}{c}x"].round(),D[f"{n}{c}y"].round())
np.savez("cores.npz",**D)
