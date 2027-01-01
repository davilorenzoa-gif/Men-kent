import cv2,numpy as np,sys,os,pickle
os.makedirs("cl",exist_ok=True);CAM=pickle.load(open("cam.pkl","rb"));from plano import S
PK={s[0]:s[3] for s in S};PK["mo"]="moff";PK["g2b"]="emvr";NE={"f8","g1","g2b"}
nomes=sys.argv[1:];sys.argv=[sys.argv[0],"2"];cw=os.getcwd();os.chdir("../../f1");sys.path.insert(0,".");import esr;os.chdir(cw)
for n in nomes:
    base,parte=(n.split(":")+[None])[:2];c=CAM[base]
    if parte: x,y=map(int,parte.split("-"));c=c[x-463:y-463]
    z=np.exp(c[:,3]);t=np.radians(np.abs(c[:,4]));e=540/z*(np.cos(t)+np.sin(t))*1.05+4
    v=cv2.VideoCapture(f"../pk/{PK[base]}.mp4");W,H=int(v.get(3)),int(v.get(4))
    if base=="b1":pass
    x0,x1=max(0,int((c[:,1]-e).min())),min(W,int((c[:,1]+e).max()));y0,y1=max(0,int((c[:,2]-e).min())),min(H,int((c[:,2]+e).max()))
    a,b=int(c[:,0].min())-1,int(c[:,0].max())+2;a=max(0,a);F=[];i=0
    while i<b+1 and v.grab():
        if i>=a:F.append((i,v.retrieve()[1][y0:y1,x0:x1]))
        i+=1
    m=[cv2.resize(f,(90,90),interpolation=3).astype(float) for _,f in F];d=[np.abs(p-q).mean() for p,q in zip(m,m[1:])];md=np.median(d) if d else 0;ki=[0]+[j+1 for j in range(len(d)) if d[j]>.3*md+.05]
    k=min(4,1.3334*float(np.percentile(z,60)));k=max(k,1.3334*.97)
    print(n,"recorte",x1-x0,y1-y0,"quadros",len(ki),"/",len(F),"x%.2f"%k,flush=True)
    for j in ki:
        i,f=F[j]
        if os.path.exists(f'cl/{base}_{i:05d}.jpg') and base=='mo': continue
        h=max(1,min(f.shape[:2]));g=f
        if k>1.36:
            r=min(1,k/4*(1.02 if base=='mo' else 1.0));r=(.31 if int((parte or '0-0').split('-')[0])<955 else .6) if base=='mo' else min(r,max(k/4*.8,(520*520/(f.shape[0]*f.shape[1]))**.5));u=esr.sr(cv2.resize(f,None,fx=r,fy=r,interpolation=3) if r<1 else f)
            o=(int(f.shape[1]*k),int(f.shape[0]*k));g=cv2.resize(u,o,interpolation=3 if u.shape[1]>o[0] else 2).astype(np.float32)*.82+cv2.resize(f,o,interpolation=2).astype(np.float32)*.18;g=np.uint8(np.clip(g,0,255))
        else: g=cv2.resize(f,None,fx=k,fy=k,interpolation=4)
        cv2.imwrite(f"cl/{base}_{i:05d}.jpg",g,[1,97])
    P=f"cl/{base}_{(parte or 'x').split('-')[0]}.pkl";pickle.dump(dict(t=[F[j][0] for j in ki],x0=x0,y0=y0,k=k),open(P,"wb"));print("PRONTO",n,flush=True)
