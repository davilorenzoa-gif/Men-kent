import numpy as np,cv2,json
P=np.fromfile("pk2.raw",np.uint8).reshape(-1,97,132).astype(np.int16)
d=np.abs(P[1:]-P[:-1]).mean((1,2)); 
cut=[0]
for i in range(len(d)):
    viz=np.median(d[max(0,i-12):i+13]); 
    if d[i]>9 and d[i]>5*viz+3 and i+1-cut[-1]>10: cut.append(i+1)
cut.append(len(P)); sh=[(a,b) for a,b in zip(cut[:-1],cut[1:])]
M=np.load("tempo.npz"); us=[]
for k in M: us.append((int(M[k].min()),int(M[k].max()),k))
im=[];n=0; json.dump(sh,open("sh.json","w"))
for i,(a,b) in enumerate(sh):
    u=[k for x,y,k in us if x<b and y>=a]
    f=cv2.imread(f"pf/{min((a+b)//12,2228):05d}.jpg"); f=cv2.resize(f,(190,190))
    cv2.putText(f,f"{i} {a}+{b-a}",(3,16),0,.48,(0,255,255),1); 
    if u: cv2.putText(f,"X "+",".join(u),(3,182),0,.55,(0,0,255),2)
    im.append(f)
while len(im)%12: im.append(im[0]*0)
print(len(sh)); cv2.imwrite("cat.jpg",np.vstack([np.hstack(im[i:i+12]) for i in range(0,len(im),12)]))
