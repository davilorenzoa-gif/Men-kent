"""dispersao da pele entre os planos: fonte x video final"""
import sys;sys.path.insert(0,'k')
import cv2,numpy as np,filme as M
from base import T,load
c=cv2.VideoCapture(sys.argv[1]);A=[];B=[]
def med(o):
    o=cv2.cvtColor(o.astype('f4')/255,cv2.COLOR_BGR2LAB).reshape(-1,3);g=(o[:,0]>np.percentile(o[:,0],45))&(o[:,1]>1)&(o[:,2]>1);return np.median(o[g] if g.sum()>40 else o,0)
for k,q in enumerate(M.L):
    n=q['n']
    if T[n] is None or n in('A8','A10','B27') or (n=='B6' and q['c0'][2]>1.2):continue
    f=int((M.T0[k]+M.T0[k+1])/2*60);i=min(int(M.C.pos(f/60,k)),len(T[n])-1);t=T[n][i];x=load(n,i);h,w=x.shape[:2]
    u=M.CUR[q['cur']](.5);z=q['c0']+(q['c1']-q['c0'])*u;s=1920/h*z[2];x0=np.clip(z[0]*w-1080/s/2,0,w-1080/s);y0=np.clip(z[1]*h-1920/s/2,0,h-1920/s)
    r=int(t[2]*.35);a=med(x[max(0,int(t[1]+t[2]*.12)-r):int(t[1]+t[2]*.12)+r,max(0,int(t[0])-r):int(t[0])+r])
    c.set(1,f);v=c.read()[1];X,Y,R=int((t[0]-x0)*s),int((t[1]+t[2]*.12-y0)*s),int(r*s);b=med(v[max(0,Y-R):Y+R,max(0,X-R):X+R]);A.append(a);B.append(b)
    print('%5.2f %-4s fonte L%2.0f a%4.1f b%4.1f -> L%2.0f a%4.1f b%4.1f'%(q['t'],n,*a,*b))
print('desvio fonte',np.std(A,0).round(1),'final',np.std(B,0).round(1))
