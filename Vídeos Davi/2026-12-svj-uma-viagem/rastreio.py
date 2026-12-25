"""segue uma região do carro no clipe: x,y,escala por quadro. python3 tr.py"""
import cv2,numpy as np,json
from concurrent.futures import ProcessPoolExecutor as P
# nome:(clipe,quadro semente,ini,fim,caixa x0,y0,x1,y1)
A={'T1':('T',270,238,305,(120,980,1080,1640)),'T2':('T',195,163,235,(0,980,1080,1700)),'T4':('T',430,397,460,(0,1100,1020,1700)),'T5':('T',520,464,664,(260,1130,900,1500)),'Q1':('Q',14,0,87,(100,880,900,1500)),'Q2':('Q',92,90,249,(0,880,800,1400)),'R1':('R',400,334,479,(0,880,1040,1480)),'S5':('S',620,597,648,(0,480,1080,1560)),'S6':('S',690,669,709,(0,780,1080,1600))}
def f(k):
    d,s,a,b,(x0,y0,x1,y1)=A[k];g=lambda i:cv2.imread(f'f/{d}/{i:04d}.jpg',0);o={s:np.eye(3)}
    for st in(1,-1):
        M=np.eye(3);p=g(s);i=s
        while a<=i+st<=b:
            n=g(i+st);c=cv2.transform(np.float32([[[x0,y0],[x1,y0],[x1,y1],[x0,y1]]]),M[:2])[0];m=np.zeros_like(p);cv2.fillPoly(m,[np.int32(c)],255);q=cv2.goodFeaturesToTrack(p,400,.004,7,mask=m)
            if q is not None:
                r,k1,_=cv2.calcOpticalFlowPyrLK(p,n,q,None,winSize=(31,31),maxLevel=4);u=k1[:,0]==1;E,_=cv2.estimateAffinePartial2D(q[u],r[u],ransacReprojThreshold=2.5) if u.sum()>6 else(None,0)
                if E is not None:M=np.vstack([E,[0,0,1]])@M
            p=n;i+=st;o[i]=M.copy()
    return k,dict(d=d,s=s,a=a,b=b,M=[o[i][:2].tolist() for i in range(a,b+1)])
if __name__=='__main__':
    with P(4) as e:R=dict(e.map(f,A))
    json.dump(R,open('tr.json','w'));T=[]
    for k,v in R.items():
        i=[v['a'],(v['a']+v['s'])//2,(v['s']+v['b'])//2,v['b']];b=A[k][4]
        for j in i:
            im=cv2.imread(f"f/{v['d']}/{j:04d}.jpg");M=np.float32(v['M'][j-v['a']]);c=cv2.transform(np.float32([[[b[0],b[1]],[b[2],b[1]],[b[2],b[3]],[b[0],b[3]]]]),M)[0];cv2.polylines(im,[np.int32(c)],1,(0,255,255),5);cv2.putText(im,f'{k} {j}',(10,60),0,2,(0,255,0),4);T.append(cv2.resize(im,(170,302)))
    while len(T)%18:T.append(T[0]*0)
    cv2.imwrite('tr.jpg',np.vstack([np.hstack(T[i:i+18]) for i in range(0,len(T),18)]))
