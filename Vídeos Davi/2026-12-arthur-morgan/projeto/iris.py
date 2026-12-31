"""segue a iris quadro a quadro (molde no quadro do meio) e grava olho.json"""
import cv2,json,glob,numpy as np
M={"S7":(12,.565,.239),"T7":(6,.479,.348)}; o={}
for k,(m,cx,cy) in M.items():
    F=[cv2.imread(f,0) for f in sorted(glob.glob(f"cl/{k}/*.jpg"))]; h,w=F[0].shape; x,y=int(cx*w),int(cy*h); a,b=int(.045*w),int(.03*h); T=F[m][y-b:y+b,x-a:x+a]; r=[]
    for f in F:
        e=int(.05*w); S=f[y-b-e:y+b+e,x-a-e:x+a+e]; s=cv2.matchTemplate(S,T,5); _,v,_,p=cv2.minMaxLoc(s); r.append(((x+p[0]-e)/w,(y+p[1]-e)/h,v))
    r=np.array(r); o[k]=[(i,round(q[0],4),round(q[1],4)) for i,q in enumerate(r)]; print(k,o[k][0],o[k][-1],"min",r[:,2].min().round(2))
json.dump(o,open("olho.json","w"))
