import subprocess,sys,os,cv2,numpy as np,shutil
d,qs,col=sys.argv[1],sys.argv[2],int(sys.argv[3]); o=[]
for x in qs.split(","):
    if "-" in x: a,b=x.split("-"); b,_,p=b.partition(":"); o+=list(range(int(a),int(b)+1,int(p or 1)))
    else: o.append(int(x))
shutil.rmtree(d,ignore_errors=True); os.makedirs(d); k=min(4,len(o)); P=[subprocess.Popen(["python3","edit.py","pv",d,",".join(map(str,o[i::k]))]) for i in range(k)]; [p.wait() for p in P]
w=1960//col; T=[cv2.putText(cv2.resize(cv2.imread(f"{d}/{q:04d}.png"),(w,w*5//4),interpolation=3),str(q),(6,18),0,.55,(0,255,0),1) for q in o]
while len(T)%col: T.append(T[0]*0)
cv2.imwrite(d+".jpg",np.vstack([np.hstack(T[i:i+col]) for i in range(0,len(T),col)]),[1,88])
