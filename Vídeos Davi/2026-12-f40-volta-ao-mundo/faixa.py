import cv2,json,sys,os,glob,numpy as np
CX=json.load(open('caixa.json'));mod=sys.argv[1]
for n,a,b in(('auto',2,64),('ponte',0,53),('paris',6,50)):
    A=np.array(CX[n][a:b+1]);y0=max(0,A[:,2].min()-.05);y1=min(1,A[:,3].max()+.05);x0=max(0,A[:,0].min()-.04);x1=min(1,A[:,1].max()+.04);os.makedirs('ub/'+n,exist_ok=True);os.makedirs('up/'+n,exist_ok=True)
    for k in range(a,b+1):
        f=f'f/{n}/{k:04d}.jpg'
        if not os.path.exists(f):continue
        i=cv2.imread(f);h,w=i.shape[:2];c=i[int(y0*h):int(y1*h),int(x0*w):int(x1*w)]
        if mod=='corta':cv2.imwrite(f'ub/{n}/{k:04d}.png',cv2.resize(c,None,fx=403/w,fy=403/w,interpolation=cv2.INTER_AREA));continue
        g=cv2.imread(f'uc/{n}/{k:04d}.jpg');s=1440/w;o=cv2.resize(i,None,fx=s,fy=s,interpolation=cv2.INTER_CUBIC).astype(np.float32);Y,X=round(int(y0*h)*s),round(int(x0*w)*s);H,W=round(c.shape[0]*s),round(c.shape[1]*s);H=min(H,o.shape[0]-Y);W=min(W,1440-X);g=cv2.resize(g,(W,H),interpolation=cv2.INTER_AREA).astype(np.float32)
        q=np.minimum.outer(np.minimum(np.arange(H),np.arange(H)[::-1]),np.full(W,1e9))/45;r=np.minimum(np.arange(W),np.arange(W)[::-1])/45.
        if x0==0:r[:W//2]=9
        if x1==1:r[W//2:]=9
        m=np.clip(np.minimum(q,r),0,1)[...,None].astype(np.float32);z=o[Y:Y+H,X:X+W];o[Y:Y+H,X:X+W]=z*(1-m)+(g*.85+z*.15)*m;cv2.imwrite(f'up/{n}/{k:04d}.jpg',np.clip(o,0,255).astype(np.uint8),[1,95])
