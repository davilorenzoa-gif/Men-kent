import cv2,numpy as np,json,sys
from multiprocessing import Pool
def run(a):
    d,i=a;cv2.setNumThreads(1);im=cv2.imread(f'{d}/{i:04d}.jpg');h,w=im.shape[:2];g=cv2.resize(im,(w//2,h//2))
    g=np.clip(255*(g/255.)**.6,0,255).astype(np.uint8)
    sm=cv2.resize(g,(48,48)).astype(int)
    D=cv2.FaceDetectorYN.create('m/yunet.onnx','',(w//2,h//2),.35);_,f=D.detect(g)
    if f is None:return i,None,sm
    f=f[np.argmax(f[:,2]*f[:,3]*f[:,14])]*1.;return i,(f[:14]*2).tolist()+[float(f[14])],sm
if __name__=='__main__':
    out={}
    for d,n in(('A',1094),('B',1727)):
        with Pool(4) as p:r=p.map(run,[(d,i) for i in range(1,n+1)],chunksize=20)
        df=[0]+[abs(r[j][2]-r[j-1][2]).mean() for j in range(1,n)]
        cuts=[r[j][0] for j in range(1,n) if df[j]>14 and df[j]>3*np.median(df[max(0,j-8):j+9])]
        out[d]=dict(cuts=cuts,f={x[0]:x[1] for x in r});print(d,cuts,sum(x[1] is None for x in r))
        c=[1]+cuts+[n+1]
        for a,b in zip(c,c[1:]):
            F=[out[d]['f'][i] for i in range(a,b) if out[d]['f'][i]]
            if not F:print(a,b,'none');continue
            F=np.array(F);ey=(F[:,4:6]+F[:,6:8])/2;dist=np.hypot(*(F[:,4:6]-F[:,6:8]).T)
            print(a,b-1,'n',len(F),'eye',ey.mean(0).round(),'sd',ey.std(0).round(1),'faceH',F[:,3].mean().round(),'d',dist.mean().round(),'sc',F[:,14].mean().round(2))
    json.dump(out,open('face.json','w'))
