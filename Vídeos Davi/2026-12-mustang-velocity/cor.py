import cv2,numpy as np
def liso(x,a,b):
    t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
Yl=np.array([.114,.587,.299],np.float32)
def limpa(a,m):
    ys,xs=np.where(m[::8,::8]>.5);h,w=a.shape[:2]
    if len(ys)<200:return a
    y0,y1,x0,x1=[int(v*8) for v in(ys.min(),ys.max(),xs.min(),xs.max())];y1=y0+int((y1-y0)*.31);xa=x0+int((x1-x0)*.12);xb=x0+int((x1-x0)*.80);r=a[y0:y1,xa:xb]
    k=int(w*.030)|1;g=cv2.cvtColor(r,6);ab=cv2.morphologyEx(g,cv2.MORPH_OPEN,np.ones((k,k),np.uint8));t=((g.astype(int)-ab>32)&(g>80)&(cv2.blur(ab,(k,k))<115)).astype(np.uint8)
    n,lb,st,_=cv2.connectedComponentsWithStats(cv2.dilate(t,np.ones((k//3|1,k//2|1),np.uint8)));z=np.zeros_like(t)
    for i in range(1,n):
        X,Y,WW,HH,A=st[i]
        if WW>.10*(x1-x0) and HH<.085*w and WW>2.2*HH and Y>0:z[lb==i]=1     # so a faixa de texto
    if not z.any():return a
    z=cv2.GaussianBlur(cv2.dilate(z,np.ones((k//2|1,k//2|1),np.uint8)).astype(np.float32),(0,0),k/6)[...,None]
    ab=np.dstack([cv2.GaussianBlur(cv2.morphologyEx(r[...,c],cv2.MORPH_OPEN,np.ones((k,k),np.uint8)),(0,0),k/4) for c in range(3)])
    a=a.copy();a[y0:y1,xa:xb]=(r*(1-z)+ab*z).astype(np.uint8);return a
def cor(a,m,esc=0.):
    """a uint8 BGR, m mascara 0..1 -> float 0..1. O preto do carro vira azul nos reflexos; ceu ciano; chao escuro."""
    h,w=a.shape[:2];x=a.astype(np.float32)/255;yy=np.linspace(0,1,h,dtype=np.float32)[:,None]
    q=cv2.resize(x,(w//6,h//6),interpolation=3);qb=cv2.GaussianBlur(q,(0,0),2.2);b=cv2.resize(qb,(w,h),interpolation=1)
    Lb=b@Yl;L=x@Yl;sat=x.max(2)-x.min(2)
    # ceu: claro, liso, acima do meio
    bm=cv2.GaussianBlur(x,(0,0),w/400)
    ceu=liso(Lb,.26,.42)*(1-liso(yy,.34,.46))*((1-liso(b[...,1]-b[...,0],.07,.14))*(1-liso(yy,.24,.31))+(1-liso(bm[...,1]-bm[...,0],.03,.09))*liso(yy,.24,.31))*(1-m)
    ceu*=liso(cv2.GaussianBlur(L,(0,0),w/900),.26,.44)
    s=cv2.GaussianBlur(x,(0,0),3);sl=s@Yl;sg=cv2.resize(cv2.GaussianBlur(cv2.resize(sl,(w//12,h//12),interpolation=3),(0,0),9),(w,h));n=liso(sl+1.1*(sl-sg),.42,1.02)
    T=np.array([[.60,.45,.09],[.95,.82,.30],[.97,.94,.84],[1.,1.,.985]],np.float32);k=np.array([0,.34,.70,1.])
    sk=np.stack([np.interp(n,k,T[:,c]) for c in range(3)],2).astype(np.float32)
    f=np.clip((x-.035)/.965,0,1)**1.42;l=f@Yl;f=l[...,None]+(f-l[...,None])*1.12;f*=np.array([1.06,1.0,.93],np.float32)
    verde=liso(x[...,1]-np.maximum(x[...,0],x[...,2]*.97),.0,.10);f*=1-verde[...,None]*np.array([.12,.40,.54],np.float32)
    baixo=liso(yy,.30,.50);cinza=(1-liso(sat,.20,.42))*baixo;f*=1-cinza[...,None]*np.array([.50,.52,.62],np.float32)
    f*=(1-.38*liso(yy,.58,1.))[...,None]
    f=f*(1-ceu[...,None])+sk*ceu[...,None]
    y=np.clip((L-.022-esc)/.56,0,1)**.66
    P=np.array([[.012,.004,.0],[.32,.135,.010],[.78,.41,.035],[.95,.72,.27],[1.,.95,.86]],np.float32);k=np.array([0,.25,.5,.75,1.])
    p=np.stack([np.interp(y,k,P[:,c]) for c in range(3)],2).astype(np.float32)
    qt=liso(x[...,2]-x[...,0],.08,.20)[...,None];p=p*(1-qt)+np.clip((x-.02)*1.4,0,1)*qt
    q=m[...,None];return np.clip(f*(1-q)+p*q,0,1).astype(np.float32)
if __name__=='__main__':
    import sys
    R=[]
    for n in sys.argv[2:]:
        a=cv2.imread(f'k/s/{n}.png');m=cv2.imread(f'k/k/{n}.png',0)/255.;R.append(cv2.resize((cor(a,m.astype(np.float32))*255).astype(np.uint8),(260,462),interpolation=3))
    while len(R)%7:R.append(R[0]*0)
    cv2.imwrite(sys.argv[1],np.vstack([np.hstack(R[i:i+7]) for i in range(0,len(R),7)]),[1,92])
