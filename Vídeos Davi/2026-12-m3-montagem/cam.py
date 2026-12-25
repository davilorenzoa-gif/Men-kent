import numpy as np,json
from scipy.optimize import least_squares
W3=np.array([[-945,900,336],[-3736,888,338],[-945,810,0],[-3736,800,0],[-1400,700,985],[-1400,-700,985],[-2000,550,1385],[-2000,-550,1385],[-2700,0,1444],[-656,846,800],[-650,-846,790],[-60,0,230]],float)
P=np.array([[600,1200],[905,1125],[600,1287],[893,1181],[688,1030],[412,1006],[706,941],[510,930],[650,911],[566,1118],[203,1085],[330,1262]],float)
w=np.array([2,2,2,1.5,1,1,1.3,1.3,1,.8,.6,.5])
def cam(p):
    c=np.array(p[:3])*1000;t=np.array(p[3:6])*1000;f=p[6]*1000;z=t-c;z/=np.linalg.norm(z);x=np.cross(z,[0,0,1.]);x/=np.linalg.norm(x);y=np.cross(z,x);r=p[7];x,y=x*np.cos(r)+y*np.sin(r),-x*np.sin(r)+y*np.cos(r);return c,np.stack([x,y,z]),f
def proj(p,X):
    c,R,f=cam(p);q=(X-c)@R.T;return np.stack([540+f*q[:,0]/q[:,2],960+f*q[:,1]/q[:,2]],1)
best=None
for a in(20,30,40,50):
    for d in(5,8,12):
        c=[-2.4+d*np.cos(np.radians(a)),d*np.sin(np.radians(a)),1.6]
        r=least_squares(lambda p:((proj(p,W3)-P)*w[:,None]).ravel(),c+[-2.4,0,.3,1.4,0],loss='soft_l1',f_scale=8)
        if best is None or r.cost<best.cost:best=r
p=best.x;print(p.round(3),best.cost);print(np.c_[P,(proj(p,W3)-P).round(1)])
c,R,f=cam(p);json.dump(dict(c=(c/1000).tolist(),R=R.tolist(),f=f),open('cam.json','w'))
