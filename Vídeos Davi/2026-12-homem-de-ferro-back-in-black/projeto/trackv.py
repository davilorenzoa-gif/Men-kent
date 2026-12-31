import cv2,numpy as np,json
from multiprocessing import Pool
Q={"SACK":(155,196,'y'),"BACKV":(314,362,'y'),"HANGING":(587,612,'x'),"ABOUT":(613,625,'x'),"NEVER":(898,911,'x'),"DIE":(912,942,'x'),"NOVE":(982,1004,'y'),"LIVES":(1005,1043,'x'),"CATS":(1059,1083,'x'),"EYES":(1085,1123,'x')}
def g(z): return np.arctan(cv2.Sobel(z,cv2.CV_32F,1,0,ksize=3)*.25)
def job(a):
    n,f=a; m=np.load(f"pl2/V_{n}.npy"); m=cv2.resize(m,(960,540),interpolation=3).astype(np.float32)/255
    ys,xs=np.where(m>.5); x0,x1,y0,y1=max(0,xs.min()-4),xs.max()+5,max(0,ys.min()-4),ys.max()+5
    t=g(m*60)[y0:y1,x0:x1]
    im=cv2.imread(f"rp/{f:04d}.jpg"); z=cv2.resize(im.max(2) if n not in("NOVE","LIVES") else im[...,2]*2.0-im[...,1],(960,540),interpolation=3).astype(np.float32)
    ax=Q[n][2]; PX,PY=(480,8) if ax=='x' else (60,540)
    G=cv2.copyMakeBorder(g(z),PY,PY,PX,PX,cv2.BORDER_CONSTANT)[y0:y1+2*PY,x0:x1+2*PX]
    r=cv2.matchTemplate(G,t,cv2.TM_CCORR); r/=np.abs(t).sum(); _,s,_,(mx,my)=cv2.minMaxLoc(r)
    s2=lambda a,b,c:0 if abs(a-2*b+c)<1e-9 else .5*(a-c)/(a-2*b+c)
    dx=s2(r[my,mx-1],s,r[my,mx+1]) if 0<mx<r.shape[1]-1 else 0; dy=s2(r[my-1,mx],s,r[my+1,mx]) if 0<my<r.shape[0]-1 else 0
    return n,f,round(float(mx+dx-PX)*2,1),round(float(my+dy-PY)*2,1),round(float(s),2)
if __name__=="__main__":
    with Pool(4) as p:R=p.map(job,[(n,f) for n,(a,b,_) in Q.items() for f in range(a,b+1)],chunksize=6)
    o={n:[r[1:] for r in R if r[0]==n] for n in Q}; json.dump(o,open("trackv.json","w"))
    for n in o: print(n,' '.join(f"{f}:{x:.0f},{y:.0f}({s})" for f,x,y,s in o[n]))
