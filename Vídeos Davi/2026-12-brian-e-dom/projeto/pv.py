import subprocess,sys,cv2,numpy as np
r=[int(x) for x in sys.argv[2].split(",")]; n=int(sys.argv[3]); P=[subprocess.Popen(["python3","edit.py","pv",sys.argv[1],",".join(map(str,r[i::4]))]) for i in range(4)]; [p.wait() for p in P]; s=1960//n
T=[cv2.putText(cv2.resize(cv2.imread(f"{sys.argv[1]}/{x:04d}.jpg"),(s,s),interpolation=3),str(x),(4,20),0,.6,(0,255,0),2) for x in r]
while len(T)%n: T.append(T[0]*0)
cv2.imwrite(sys.argv[1]+".jpg",np.vstack([np.hstack(T[i:i+n]) for i in range(0,len(T),n)]),[1,88])
