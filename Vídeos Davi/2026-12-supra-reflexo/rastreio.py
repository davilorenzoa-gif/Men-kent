"""segue o carro em cada trecho; saída tr.json em medidas de 1080x1920. python3 rastreio.py"""
import cv2,numpy as np,json
from concurrent.futures import ProcessPoolExecutor as P
# nome:(clipe,semente,ini,fim,caixa em 1080x1920)
A={'B':('O',140,92,160,(250,800,1000,1200)),'C':('O',1540,1517,1562,(0,850,1080,1600)),'D':('O',1300,1275,1331,(250,620,760,1350)),'E':('O',1090,1076,1112,(150,750,1000,1500)),'F':('P',262,256,314,(300,800,1000,1350)),'G':('P',160,140,178,(0,900,1080,1300)),'H':('P',100,80,118,(0,900,950,1350)),'I':('O',900,885,922,(0,700,1000,1250)),'J':('O',1035,1012,1062,(0,300,900,1500)),'L':('P',357,326,390,(330,680,780,1040)),'N':('O',1480,1457,1511,(100,700,1080,1400)),'K':('O',228,196,262,(30,850,820,1200))}
def f(k):
    d,s,a,b,X=A[k];q=720/1080 if d=='O' else 1;x0,y0,x1,y1=[v*q for v in X];g=lambda i:cv2.imread(f'f/{d}n/{i:04d}.jpg',0);o={s:np.eye(3)}
    for st in(1,-1):
        M=np.eye(3);p=g(s);i=s
        while a<=i+st<=b:
            n=g(i+st);c=cv2.transform(np.float32([[[x0,y0],[x1,y0],[x1,y1],[x0,y1]]]),M[:2])[0];m=np.zeros_like(p);cv2.fillPoly(m,[np.int32(c)],255);z=cv2.goodFeaturesToTrack(p,400,.004,6,mask=m)
            if z is not None:
                r,k1,_=cv2.calcOpticalFlowPyrLK(p,n,z,None,winSize=(31,31),maxLevel=4);u=k1[:,0]==1;E,_=cv2.estimateAffinePartial2D(z[u],r[u],ransacReprojThreshold=2.) if u.sum()>6 else(None,0)
                if E is not None:M=np.vstack([E,[0,0,1]])@M
            p=n;i+=st;o[i]=M.copy()
    R=[]
    for i in range(a,b+1):m=o[i][:2].copy();m[:,2]/=q;R.append(m.tolist())
    return k,dict(d=d,s=s,a=a,b=b,M=R)
if __name__=='__main__':
    with P(3) as e:R=dict(e.map(f,A))
    json.dump(R,open('tr.json','w'));T=[]
    for k,v in R.items():
        for j in(v['a'],v['s'],v['b']):
            im=cv2.resize(cv2.imread(f"f/{v['d']}n/{j:04d}.jpg"),(1080,1920));M=np.float32(v['M'][j-v['a']]);b=A[k][4];c=cv2.transform(np.float32([[[b[0],b[1]],[b[2],b[1]],[b[2],b[3]],[b[0],b[3]]]]),M)[0];cv2.polylines(im,[np.int32(c)],1,(0,255,255),6);cv2.putText(im,f'{k} {j}',(10,80),0,3,(0,255,0),5);T.append(cv2.resize(im,(160,284),interpolation=3))
    cv2.imwrite('tr.jpg',np.vstack([np.hstack(T[i:i+12]) for i in range(0,len(T),12)]))
