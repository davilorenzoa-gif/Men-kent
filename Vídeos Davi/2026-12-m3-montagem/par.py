import cv2,numpy as np,sys
r=np.load('e_r.npy')
def en(d,fs):
    p=None;o={}
    for f in fs:
        g=cv2.resize(cv2.imread(f'{d}/{f:05d}.png'),(108,192),interpolation=3).astype(int)
        if p is not None:o[f]=np.abs(g-p).mean()
        p=g
    return o
a,b=int(sys.argv[2]),int(sys.argv[3]);m=en(sys.argv[1],range(a,b,2));v=en('out3',range(a,b,2))
for k in range(-1,17):
    t0=0 if k<0 else 1.84+.8403*k;t1=1.84+.8403*(k+1);F=[f for f in m if t0*60<=f<t1*60]
    if len(F)<20:continue
    R=[r[f//2] for f in F if f//2<len(r)];A=np.array([m[f] for f in F]);B=np.array([v[f] for f in F]);R=np.array(R)
    print('%.2f-%.2f parado ref %d%% 3.0 %d%% 4.0 %d%% | med ref %.1f 3.0 %.1f 4.0 %.1f'%(t0,t1,*[100*(q<2).mean() for q in(R,B,A)],*[np.median(q) for q in(R,B,A)]))
